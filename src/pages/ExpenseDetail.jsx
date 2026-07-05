import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { getGroupExpenses } from "../api/expenses";
import { extractErrorMessage } from "../api/client";
import { notify } from "../utils/toast";
import { useAuth } from "../context/AuthContext";
import { useSplitActions } from "../hooks/useSplitActions";
import PageTransition from "../components/layout/PageTransition";
import GlassCard from "../components/ui/GlassCard";
import Avatar from "../components/ui/Avatar";
import StatusBadge from "../components/ui/StatusBadge";
import Button from "../components/ui/Button";
import ConfirmModal from "../components/ui/ConfirmModal";
import NudgeModal from "../components/NudgeModal";
import { formatCurrency, formatDate } from "../utils/format";
import { categoryEmoji } from "../utils/category";

export default function ExpenseDetail() {
  const { expenseId } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const groupId = searchParams.get("groupId") || location.state?.groupId;
  const [expense, setExpense] = useState(location.state?.expense || null);
  const [loading, setLoading] = useState(!location.state?.expense);

  const load = useCallback(async () => {
    if (!groupId) return;
    setLoading(true);
    try {
      const expenses = await getGroupExpenses(groupId);
      const found = expenses.find((e) => String(e.id) === String(expenseId));
      setExpense(found || null);
    } catch (err) {
      notify.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [groupId, expenseId]);

  useEffect(() => {
    load();
  }, [load]);

  const {
    confirmTarget,
    accepting,
    requestAccept,
    confirmAccept,
    closeConfirm,
    nudgeTarget,
    requestNudge,
    closeNudge,
  } = useSplitActions({
    onAccepted: (splitId) =>
      setExpense((prev) => ({
        ...prev,
        splits: prev.splits.map((s) => (s.splitId === splitId ? { ...s, status: "ACCEPTED" } : s)),
      })),
  });

  if (loading) {
    return (
      <PageTransition>
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="skeleton h-40 w-full rounded-2xl" />
          <div className="skeleton h-24 w-full rounded-2xl" />
          <div className="skeleton h-24 w-full rounded-2xl" />
        </div>
      </PageTransition>
    );
  }

  if (!expense) {
    return (
      <PageTransition>
        <div className="mx-auto max-w-md py-20 text-center">
          <p className="text-white/60">Couldn't find this expense.</p>
          <Button className="mt-4" onClick={() => navigate(-1)}>
            Go back
          </Button>
        </div>
      </PageTransition>
    );
  }

  const amIPayer = expense.paidBy === user?.name;

  return (
    <PageTransition>
      <div className="mx-auto max-w-2xl space-y-6">
        <button
          onClick={() => navigate(-1)}
          className="text-sm font-medium text-white/50 hover:text-white cursor-pointer"
        >
          ← Back
        </button>

        <GlassCard strong className="p-6 text-center sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-3xl">
            {categoryEmoji(expense.category)}
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-white">{expense.description}</h1>
          <p className="mt-1 text-sm text-white/50">
            {expense.groupName} · {formatDate(expense.createdAt)}
          </p>
          <p className="mt-4 text-4xl font-black text-gradient">
            {formatCurrency(expense.totalAmount)}
          </p>
          <p className="mt-2 text-sm text-white/60">
            Paid by <span className="font-semibold text-white">{expense.paidBy}</span>
          </p>
          <span className="mt-3 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/70">
            {expense.category}
          </span>
        </GlassCard>

        <div>
          <h2 className="mb-3 text-lg font-bold text-white">
            Split between {expense.splits?.length ?? 0} people
          </h2>
          <div className="space-y-3">
            {expense.splits?.map((split, i) => {
              const isMine = user?.id ? split.userId === user.id : false;
              const canAccept = isMine && split.status === "PENDING";
              const canNudge = amIPayer && !isMine && split.status === "PENDING";

              return (
                <motion.div
                  key={split.splitId}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <GlassCard className="p-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={split.userName} />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-white">
                          {split.userName} {isMine && <span className="text-xs text-brand-300">(you)</span>}
                        </p>
                        <p className="text-sm text-white/50">{formatCurrency(split.amount)}</p>
                      </div>
                      <StatusBadge status={split.status} />
                    </div>

                    <AnimatePresence>
                      {(canAccept || canNudge) && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-3 flex gap-2 overflow-hidden"
                        >
                          {canAccept && (
                            <Button
                              size="sm"
                              className="flex-1"
                              onClick={() =>
                                requestAccept({
                                  splitId: split.splitId,
                                  amount: split.amount,
                                  payerName: expense.paidBy,
                                })
                              }
                            >
                              Accept & Pay {formatCurrency(split.amount)}
                            </Button>
                          )}
                          {canNudge && (
                            <Button
                              size="sm"
                              variant="secondary"
                              className="flex-1"
                              onClick={() => requestNudge(split.splitId)}
                            >
                              Send Nudge 👀
                            </Button>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>
        </div>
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

      <NudgeModal
        open={Boolean(nudgeTarget)}
        onClose={closeNudge}
        loading={nudgeTarget?.loading}
        message={nudgeTarget?.message}
      />
    </PageTransition>
  );
}
