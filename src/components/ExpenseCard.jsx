import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { formatCurrency, formatRelativeDays } from "../utils/format";
import { categoryEmoji } from "../utils/category";
import { useAuth } from "../context/AuthContext";
import { useSplitActions } from "../hooks/useSplitActions";
import GlassCard from "./ui/GlassCard";
import Avatar from "./ui/Avatar";
import StatusBadge from "./ui/StatusBadge";
import Button from "./ui/Button";
import ConfirmModal from "./ui/ConfirmModal";
import NudgeModal from "./NudgeModal";

export default function ExpenseCard({ expense, groupId, index = 0, onSplitAccepted }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [expanded, setExpanded] = useState(false);

  const splits = expense.splits || [];
  const accepted = splits.filter((s) => s.status === "ACCEPTED").length;
  const total = splits.length;
  const pending = total - accepted;
  const settled = total > 0 && accepted === total;
  const amIPayer = expense.paidBy === user?.name;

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
    onAccepted: (splitId) => onSplitAccepted?.(expense.id, splitId),
  });

  return (
    <motion.div
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <GlassCard className="p-4">
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-xl">
            {categoryEmoji(expense.category)}
          </div>

          <div
            className="min-w-0 flex-1 cursor-pointer"
            onClick={() =>
              navigate(`/expenses/${expense.id}?groupId=${groupId}`, { state: { expense, groupId } })
            }
          >
            <p className="truncate font-semibold text-white">{expense.description}</p>
            <p className="text-xs text-white/50">
              Paid by <span className="font-medium text-white/70">{expense.paidBy}</span> ·{" "}
              {formatRelativeDays(expense.createdAt)}
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-1">
            <span className="font-bold text-white">{formatCurrency(expense.totalAmount)}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                settled ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"
              }`}
            >
              {settled ? "Settled" : `${accepted}/${total} paid`}
            </span>
          </div>
        </div>

        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-3 text-xs font-semibold text-brand-300 hover:text-brand-200 cursor-pointer"
        >
          {expanded ? "Hide Splits ▲" : `View Splits${pending ? ` (${pending} pending)` : ""} ▼`}
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 space-y-2 overflow-hidden"
            >
              {splits.map((split) => {
                const isMine = user?.id ? split.userId === user.id : false;
                const canAccept = isMine && split.status === "PENDING";
                const canNudge = amIPayer && !isMine && split.status === "PENDING";

                return (
                  <div
                    key={split.splitId}
                    className="flex flex-wrap items-center gap-3 rounded-xl bg-white/5 p-3"
                  >
                    <Avatar name={split.userName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">
                        {split.userName} {isMine && <span className="text-xs text-brand-300">(you)</span>}
                      </p>
                      <p className="text-xs text-white/50">{formatCurrency(split.amount)}</p>
                    </div>
                    <StatusBadge status={split.status} />
                    {canAccept && (
                      <Button
                        size="sm"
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
                      <Button size="sm" variant="secondary" onClick={() => requestNudge(split.splitId)}>
                        Send Nudge 👀
                      </Button>
                    )}
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>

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
    </motion.div>
  );
}
