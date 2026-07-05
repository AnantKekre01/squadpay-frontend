import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { getGroupInsights, getMonthlySummary } from "../api/ai";
import { getGroupExpenses } from "../api/expenses";
import { getGroup } from "../api/groups";
import { extractErrorMessage } from "../api/client";
import { notify } from "../utils/toast";
import { useAuth } from "../context/AuthContext";
import PageTransition from "../components/layout/PageTransition";
import GlassCard from "../components/ui/GlassCard";
import Spinner from "../components/ui/Spinner";
import FlipInsightCard from "../components/FlipInsightCard";
import SpendingChart from "../components/SpendingChart";
import EmptyState from "../components/ui/EmptyState";

function parseInsights(raw) {
  if (!raw) return null;
  const cleaned = raw
    .trim()
    .replace(/^```json/i, "")
    .replace(/^```/, "")
    .replace(/```$/, "")
    .trim();
  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === "object") return parsed;
  } catch {
    // not JSON — fall through
  }
  return { raw: cleaned };
}

export default function InsightsPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [groupName, setGroupName] = useState("");
  const [insights, setInsights] = useState(null);
  const [summary, setSummary] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [groupRes, insightsRaw, expenses] = await Promise.all([
        getGroup(groupId),
        getGroupInsights(groupId),
        getGroupExpenses(groupId),
      ]);
      setGroupName(groupRes.name);
      setInsights(parseInsights(insightsRaw));

      const totals = {};
      expenses.forEach((e) => {
        const key = e.category || "Other";
        totals[key] = (totals[key] || 0) + Number(e.totalAmount);
      });
      setChartData(Object.entries(totals).map(([category, amount]) => ({ category, amount })));

      if (user?.id) {
        getMonthlySummary(user.id)
          .then(setSummary)
          .catch(() => setSummary(null));
      }
    } catch (err) {
      notify.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [groupId, user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  const insightList = useMemo(() => {
    if (!insights?.insights) return [];
    return Array.isArray(insights.insights) ? insights.insights : [];
  }, [insights]);

  return (
    <PageTransition>
      <div className="mx-auto max-w-3xl space-y-6 pb-10">
        <button
          onClick={() => navigate(-1)}
          className="text-sm font-medium text-white/50 hover:text-white cursor-pointer"
        >
          ← Back to {groupName || "group"}
        </button>

        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">✨ AI Insights</h1>
          <p className="mt-1 text-white/50">What your squad's spending says about you.</p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center gap-3 py-16">
            <Spinner className="h-8 w-8" />
            <p className="text-sm text-white/50">🤖 AI is analyzing your squad's spending…</p>
          </div>
        ) : !insights ? (
          <GlassCard className="p-4">
            <EmptyState icon="🔮" title="No insights yet" subtitle="Log a few expenses first." />
          </GlassCard>
        ) : insights.raw ? (
          <GlassCard className="p-6">
            <p className="text-white/70">{insights.raw}</p>
          </GlassCard>
        ) : (
          <>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <GlassCard strong className="animated-gradient relative overflow-hidden p-6 text-center sm:p-8">
                <div className="absolute inset-0 bg-black/25" />
                <div className="relative z-10">
                  <p className="text-xs font-semibold uppercase tracking-widest text-white/60">
                    Squad Personality
                  </p>
                  <p className="mt-2 text-3xl font-black text-white sm:text-4xl">
                    {insights.personality}
                  </p>
                  {insights.banker && (
                    <p className="mt-3 text-sm text-white/70">
                      🏦 Group banker:{" "}
                      <span className="font-semibold text-white">{insights.banker}</span>
                    </p>
                  )}
                </div>
              </GlassCard>
            </motion.div>

            {chartData.length > 0 && (
              <GlassCard className="p-5 sm:p-6">
                <h2 className="mb-4 text-lg font-bold text-white">Spending by category</h2>
                <SpendingChart data={chartData} />
              </GlassCard>
            )}

            {insightList.length > 0 && (
              <div>
                <h2 className="mb-4 text-lg font-bold text-white">Fun Insights</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {insightList.map((text, i) => (
                    <FlipInsightCard key={i} text={text} index={i} />
                  ))}
                </div>
              </div>
            )}

            {insights.summary && (
              <GlassCard className="p-5 sm:p-6">
                <h2 className="mb-2 text-lg font-bold text-white">Group Summary</h2>
                <p className="text-sm leading-relaxed text-white/70">{insights.summary}</p>
              </GlassCard>
            )}
          </>
        )}

        {summary && (
          <GlassCard className="p-5 sm:p-6">
            <h2 className="mb-2 text-lg font-bold text-white">📊 Your Monthly Recap</h2>
            <p className="text-sm leading-relaxed text-white/70">{summary}</p>
          </GlassCard>
        )}
      </div>
    </PageTransition>
  );
}
