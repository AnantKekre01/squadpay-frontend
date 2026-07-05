import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { getWalletBalance, getWalletTransactions } from "../api/expenses";
import { createWalletLoadOrder } from "../api/wallet";
import { extractErrorMessage } from "../api/client";
import { notify } from "../utils/toast";
import { celebrate } from "../utils/confetti";
import { loadRazorpayScript } from "../hooks/useRazorpay";
import { useAuth } from "../context/AuthContext";
import PageTransition from "../components/layout/PageTransition";
import GlassCard from "../components/ui/GlassCard";
import AnimatedCounter from "../components/ui/AnimatedCounter";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import { SkeletonList } from "../components/ui/Skeleton";
import TransactionRow from "../components/TransactionRow";
import { formatCurrency } from "../utils/format";

const QUICK_AMOUNTS = [100, 500, 1000, 2000];

export default function WalletPage() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState("500");
  const [paying, setPaying] = useState(false);
  const pollRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [walletRes, txRes] = await Promise.all([
        getWalletBalance(),
        getWalletTransactions().catch(() => []),
      ]);
      setWallet(walletRes);
      setTransactions(txRes || []);
    } catch (err) {
      notify.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    return () => clearInterval(pollRef.current);
  }, [load]);

  useEffect(() => {
    const refreshInterval = setInterval(() => {
      getWalletBalance().then(setWallet).catch(() => {});
    }, 30000);
    return () => clearInterval(refreshInterval);
  }, []);

  function pollForCredit(previousBalance) {
    let attempts = 0;
    pollRef.current = setInterval(async () => {
      attempts += 1;
      try {
        const fresh = await getWalletBalance();
        if (Number(fresh.balance) > Number(previousBalance)) {
          clearInterval(pollRef.current);
          setWallet(fresh);
          celebrate();
          notify.success("Wallet credited! 💰");
          getWalletTransactions().then(setTransactions).catch(() => {});
          setPaying(false);
        } else if (attempts >= 10) {
          clearInterval(pollRef.current);
          setPaying(false);
        }
      } catch {
        clearInterval(pollRef.current);
        setPaying(false);
      }
    }, 2000);
  }

  async function handleLoadMoney() {
    const value = Number(amount);
    if (!value || value < 1) {
      notify.error("Enter a valid amount");
      return;
    }

    setPaying(true);
    try {
      const [order, scriptReady] = await Promise.all([
        createWalletLoadOrder(value),
        loadRazorpayScript(),
      ]);

      if (!scriptReady) {
        notify.error("Couldn't load payment gateway. Please try again.");
        setPaying(false);
        return;
      }

      const previousBalance = wallet?.balance ?? 0;

      const rzp = new window.Razorpay({
        key: order.razorpayKeyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "SquadPay",
        description: "Wallet top-up",
        theme: { color: "#8b3dff" },
        prefill: { name: user?.name, email: user?.email },
        handler: () => {
          notify.success("Payment successful! Updating your wallet…");
          pollForCredit(previousBalance);
        },
        modal: {
          ondismiss: () => setPaying(false),
        },
      });

      rzp.on("payment.failed", () => {
        notify.error("Payment failed. Please try again.");
        setPaying(false);
      });

      rzp.open();
    } catch (err) {
      notify.error(extractErrorMessage(err));
      setPaying(false);
    }
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-2xl space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">Wallet</h1>
          <p className="mt-1 text-white/50">Load money and track your squad settlements.</p>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard strong className="animated-gradient relative overflow-hidden p-6 sm:p-8">
            <div className="absolute inset-0 bg-black/25" />
            <div className="relative z-10">
              <p className="text-sm font-medium text-white/70">Current Balance</p>
              {loading ? (
                <div className="mt-2 h-10 w-40 skeleton rounded-lg" />
              ) : (
                <AnimatedCounter
                  value={wallet?.balance ?? 0}
                  className="mt-1 block text-4xl font-black text-white sm:text-5xl"
                />
              )}
            </div>
          </GlassCard>
        </motion.div>

        <GlassCard className="p-6">
          <h2 className="mb-4 text-lg font-bold text-white">Load Money</h2>

          <div className="mb-4 flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((v) => (
              <button
                key={v}
                onClick={() => setAmount(String(v))}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                  String(v) === amount
                    ? "bg-gradient-to-r from-brand-500 to-brand-700 text-white"
                    : "border border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
                }`}
              >
                {formatCurrency(v)}
              </button>
            ))}
          </div>

          <div className="flex gap-3">
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-brand-400"
              placeholder="Enter amount"
            />
            <Button loading={paying} onClick={handleLoadMoney} size="lg">
              Add Money
            </Button>
          </div>
        </GlassCard>

        <div>
          <h2 className="mb-4 text-lg font-bold text-white">Transaction History</h2>
          {loading ? (
            <SkeletonList count={4} />
          ) : transactions.length === 0 ? (
            <GlassCard className="p-4">
              <EmptyState
                icon="📜"
                title="No transactions yet"
                subtitle="Load money to get started"
              />
            </GlassCard>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx, i) => (
                <TransactionRow key={tx.id} tx={tx} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
