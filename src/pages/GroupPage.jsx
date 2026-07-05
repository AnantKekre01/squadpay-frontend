import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { getGroup } from "../api/groups";
import { getGroupExpenses } from "../api/expenses";
import { getGroupFacts } from "../api/ai";
import { extractErrorMessage } from "../api/client";
import { notify } from "../utils/toast";
import PageTransition from "../components/layout/PageTransition";
import GlassCard from "../components/ui/GlassCard";
import EmptyState from "../components/ui/EmptyState";
import Avatar from "../components/ui/Avatar";
import { SkeletonList } from "../components/ui/Skeleton";
import MemberAvatarRow from "../components/MemberAvatarRow";
import ExpenseCard from "../components/ExpenseCard";
import LogExpenseModal from "../components/LogExpenseModal";

export default function GroupPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [facts, setFacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [groupRes, expensesRes, factsRes] = await Promise.all([
        getGroup(groupId),
        getGroupExpenses(groupId),
        getGroupFacts(groupId).catch(() => []),
      ]);
      setGroup(groupRes);
      setExpenses(expensesRes.slice().reverse());
      setFacts(factsRes || []);
    } catch (err) {
      notify.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    load();
  }, [load]);

  function copyInvite() {
    navigator.clipboard.writeText(group.inviteCode);
    setCopied(true);
    notify.success("Invite code copied!");
    setTimeout(() => setCopied(false), 1500);
  }

  function handleSplitAccepted(expenseId, splitId) {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === expenseId
          ? { ...e, splits: e.splits.map((s) => (s.splitId === splitId ? { ...s, status: "ACCEPTED" } : s)) }
          : e
      )
    );
  }

  const members = group?.memberDetails?.length
    ? group.memberDetails
    : [...(group?.members || [])].map((n) => ({ name: n }));

  return (
    <PageTransition>
      <div className="space-y-6 pb-24">
        {loading ? (
          <div className="glass rounded-2xl p-6 space-y-4">
            <div className="skeleton h-6 w-48 rounded-lg" />
            <div className="skeleton h-4 w-32 rounded-lg" />
          </div>
        ) : (
          <GlassCard className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-white">{group.name}</h1>
                <p className="mt-1 text-sm text-white/50">
                  Created by <span className="font-medium text-white/70">{group.createdBy}</span>
                </p>
              </div>
              <button
                onClick={() => navigate(`/groups/${groupId}/insights`)}
                className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-semibold text-white/80 hover:bg-white/10 transition-colors cursor-pointer"
              >
                🤖 AI Insights
              </button>
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-white/40">
                Share this code with friends to invite them
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="rounded-lg bg-white/10 px-3 py-1.5 font-mono text-lg font-bold tracking-widest text-white">
                  {group.inviteCode}
                </span>
                <button
                  onClick={copyInvite}
                  className="rounded-xl bg-gradient-to-r from-brand-500 to-brand-700 px-3.5 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-900/40 cursor-pointer"
                >
                  {copied ? "✓ Copied!" : "📋 Copy Code"}
                </button>
              </div>
            </div>

            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/40">
                Members ({members.length})
              </p>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {members.map((m, i) => (
                  <li
                    key={m.id ?? m.name ?? i}
                    className="flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2"
                  >
                    <Avatar name={m.name} size="sm" />
                    <span className="truncate text-sm font-medium text-white/80">{m.name}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/40">
                👥 Member Facts · hover an avatar to view or add
              </p>
              <MemberAvatarRow
                members={members}
                facts={facts}
                groupId={groupId}
                onFactAdded={(fact) => setFacts((prev) => [...prev, fact])}
              />
            </div>
          </GlassCard>
        )}

        <div>
          <h2 className="mb-4 text-lg font-bold text-white">Expenses</h2>
          {loading ? (
            <SkeletonList count={4} />
          ) : expenses.length === 0 ? (
            <GlassCard className="p-4">
              <EmptyState
                icon="🧾"
                title="No expenses yet"
                subtitle="Log your first shared expense and SquadPay will split it automatically."
              />
            </GlassCard>
          ) : (
            <div className="space-y-3">
              {expenses.map((expense, i) => (
                <ExpenseCard
                  key={expense.id}
                  expense={expense}
                  groupId={groupId}
                  index={i}
                  onSplitAccepted={handleSplitAccepted}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
        onClick={() => setModalOpen(true)}
        className="fixed bottom-6 right-6 z-30 flex items-center gap-2 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 px-5 py-3.5 text-sm font-bold text-white shadow-2xl shadow-brand-900/50 cursor-pointer sm:px-6 sm:py-4 sm:text-base"
        aria-label="Log expense"
      >
        ➕ Log Expense
      </motion.button>

      <LogExpenseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        groupId={Number(groupId)}
        members={members}
        memberCount={members.length || 1}
        onLogged={(expense) => {
          setExpenses((prev) => [expense, ...prev]);
          navigate(`/expenses/${expense.id}?groupId=${groupId}`, { state: { expense, groupId } });
        }}
      />
    </PageTransition>
  );
}
