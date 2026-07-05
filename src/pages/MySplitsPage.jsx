import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { getPendingSplits } from "../api/expenses";
import { extractErrorMessage } from "../api/client";
import { notify } from "../utils/toast";
import { useSplitActions } from "../hooks/useSplitActions";
import PageTransition from "../components/layout/PageTransition";
import GlassCard from "../components/ui/GlassCard";
import EmptyState from "../components/ui/EmptyState";
import Button from "../components/ui/Button";
import ConfirmModal from "../components/ui/ConfirmModal";
import { SkeletonList } from "../components/ui/Skeleton";
import { formatCurrency } from "../utils/format";

export default function MySplitsPage() {
  const navigate = useNavigate();
  const [splits, setSplits] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getPendingSplits();
      setSplits(res || []);
    } catch (err) {
      notify.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const { confirmTarget, accepting, requestAccept, confirmAccept, closeConfirm } = useSplitActions({
    onAccepted: (splitId) => setSplits((prev) => prev.filter((s) => s.splitId !== splitId)),
  });

  return (
    <PageTransition>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">My Splits</h1>
          <p className="mt-1 text-white/50">Every pending split across all your squads, oldest first.</p>
        </div>

        {loading ? (
          <SkeletonList count={4} />
        ) : splits.length === 0 ? (
          <GlassCard className="p-4">
            <EmptyState
              icon="🎉"
              title="You're all settled up!"
              subtitle="No pending splits across any of your squads."
            />
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {splits.map((split, i) => (
              <motion.div
                key={split.splitId}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <GlassCard className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        onClick={() => navigate(`/groups/${split.groupId}`)}
                        className="text-xs font-semibold uppercase tracking-wide text-brand-300 hover:text-brand-200 cursor-pointer"
                      >
                        {split.groupName}
                      </button>
                      <p className="mt-1 truncate font-semibold text-white">{split.description}</p>
                      <p className="text-xs text-white/50">
                        Paid by <span className="font-medium text-white/70">{split.paidBy}</span> ·{" "}
                        {split.daysPending === 0
                          ? "Today"
                          : `${split.daysPending} day${split.daysPending === 1 ? "" : "s"} pending`}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-lg font-bold text-white">{formatCurrency(split.amount)}</span>
                      <Button
                        size="sm"
                        onClick={() =>
                          requestAccept({
                            splitId: split.splitId,
                            amount: split.amount,
                            payerName: split.paidBy,
                          })
                        }
                      >
                        Accept & Pay
                      </Button>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(confirmTarget)}
        onClose={closeConfirm}
        title="Confirm payment"
        message={
          confirmTarget &&
          `Accept and pay ${formatCurrency(confirmTarget.amount)} to ${confirmTarget.payerName}? This will debit your wallet.`
        }
        confirmLabel="Accept & Pay"
        loading={accepting}
        onConfirm={confirmAccept}
      />
    </PageTransition>
  );
}
