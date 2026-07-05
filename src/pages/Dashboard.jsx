import { useEffect, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { getMyGroups } from "../api/groups";
import { getWalletBalance, getPendingSplits, getSplitsOwedToMe } from "../api/expenses";
import { extractErrorMessage } from "../api/client";
import { notify } from "../utils/toast";
import { useAuth } from "../context/AuthContext";
import PageTransition from "../components/layout/PageTransition";
import GlassCard from "../components/ui/GlassCard";
import AnimatedCounter from "../components/ui/AnimatedCounter";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import { SkeletonCard } from "../components/ui/Skeleton";
import GroupCard from "../components/GroupCard";
import CreateGroupModal from "../components/CreateGroupModal";
import { formatCurrency } from "../utils/format";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wallet, setWallet] = useState(null);
  const [groups, setGroups] = useState([]);
  const [pendingSplits, setPendingSplits] = useState([]);
  const [owedToMe, setOwedToMe] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState("create");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [walletRes, groupsRes, pendingRes, owedRes] = await Promise.all([
        getWalletBalance(),
        getMyGroups(),
        getPendingSplits().catch(() => []),
        getSplitsOwedToMe().catch(() => []),
      ]);
      setWallet(walletRes);
      setGroups(groupsRes);
      setPendingSplits(pendingRes || []);
      setOwedToMe(owedRes || []);
    } catch (err) {
      notify.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const refreshInterval = setInterval(() => {
      getWalletBalance().then(setWallet).catch(() => {});
    }, 30000);
    return () => clearInterval(refreshInterval);
  }, []);

  const youOwe = useMemo(
    () => pendingSplits.reduce((sum, s) => sum + Number(s.amount || 0), 0),
    [pendingSplits]
  );
  const youAreOwed = useMemo(
    () => owedToMe.reduce((sum, s) => sum + Number(s.amount || 0), 0),
    [owedToMe]
  );
  const pendingCountByGroup = useMemo(() => {
    const map = {};
    pendingSplits.forEach((s) => {
      map[s.groupId] = (map[s.groupId] || 0) + 1;
    });
    return map;
  }, [pendingSplits]);

  function openModal(tab) {
    setModalTab(tab);
    setModalOpen(true);
  }

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Hey {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-white/50">Here's what's happening with your squads.</p>
        </div>

        {/* You owe / You are owed summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <GlassCard className="border border-rose-500/20 bg-rose-500/5 p-5">
              <p className="text-sm font-medium text-white/60">You owe</p>
              {loading ? (
                <div className="mt-2 h-9 w-32 skeleton rounded-lg" />
              ) : (
                <p className="mt-1 text-3xl font-black text-rose-300">{formatCurrency(youOwe)} total</p>
              )}
              <p className="mt-1 text-xs text-white/40">
                {pendingSplits.length} split{pendingSplits.length === 1 ? "" : "s"} waiting on you
              </p>
            </GlassCard>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <GlassCard className="border border-emerald-500/20 bg-emerald-500/5 p-5">
              <p className="text-sm font-medium text-white/60">You are owed</p>
              {loading ? (
                <div className="mt-2 h-9 w-32 skeleton rounded-lg" />
              ) : (
                <p className="mt-1 text-3xl font-black text-emerald-300">{formatCurrency(youAreOwed)} total</p>
              )}
              <p className="mt-1 text-xs text-white/40">
                {owedToMe.length} split{owedToMe.length === 1 ? "" : "s"} waiting on others
              </p>
            </GlassCard>
          </motion.div>
        </div>

        {/* Wallet balance card */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard
            strong
            className="animated-gradient relative overflow-hidden p-6 sm:p-8"
          >
            <div className="absolute inset-0 bg-black/25" />
            <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-medium text-white/70">Wallet Balance</p>
                {loading ? (
                  <div className="mt-2 h-10 w-40 skeleton rounded-lg" />
                ) : (
                  <AnimatedCounter
                    value={wallet?.balance ?? 0}
                    className="mt-1 block text-4xl font-black text-white sm:text-5xl"
                  />
                )}
              </div>
              <Button variant="secondary" onClick={() => navigate("/wallet")}>
                💳 Load Money
              </Button>
            </div>
          </GlassCard>
        </motion.div>

        {/* Prominent squad actions */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Button size="lg" className="w-full py-5 text-base" onClick={() => openModal("create")}>
            🏠 Create New Squad
          </Button>
          <Button
            size="lg"
            variant="secondary"
            className="w-full py-5 text-base"
            onClick={() => openModal("join")}
          >
            🔗 Join with Invite Code
          </Button>
        </div>

        {/* Groups */}
        <div>
          <h2 className="mb-4 text-lg font-bold text-white">Your Squads</h2>

          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : groups.length === 0 ? (
            <GlassCard className="p-4">
              <EmptyState
                icon="🎈"
                title="No squads yet"
                subtitle="Create a squad or join one with an invite code to start splitting expenses."
                action={<Button onClick={() => openModal("create")}>Create your first squad</Button>}
              />
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {groups.map((group, i) => (
                <GroupCard
                  key={group.id}
                  group={group}
                  index={i}
                  pendingCount={pendingCountByGroup[group.id] || 0}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <CreateGroupModal
        open={modalOpen}
        initialTab={modalTab}
        onClose={() => setModalOpen(false)}
        onGroupReady={(group, meta) => {
          setGroups((prev) => [group, ...prev.filter((g) => g.id !== group.id)]);
          if (!meta?.silent) navigate(`/groups/${group.id}`);
        }}
      />
    </PageTransition>
  );
}
