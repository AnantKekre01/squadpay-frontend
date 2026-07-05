import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import Avatar from "./ui/Avatar";
import TypewriterText from "./TypewriterText";
import { logExpense } from "../api/expenses";
import { extractErrorMessage } from "../api/client";
import { notify } from "../utils/toast";
import { categoryEmoji } from "../utils/category";
import { formatCurrency } from "../utils/format";
import { useAuth } from "../context/AuthContext";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-brand-400 focus:bg-white/[0.07]";

const STEPS = { FORM: "form", SUBMITTING: "submitting", RESULT: "result" };
const SPLIT_TYPES = { EQUAL: "EQUAL", CUSTOM: "CUSTOM" };

export default function LogExpenseModal({ open, onClose, groupId, members = [], memberCount = 1, onLogged }) {
  const { user } = useAuth();
  const [step, setStep] = useState(STEPS.FORM);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [splitType, setSplitType] = useState(SPLIT_TYPES.EQUAL);
  const [customAmounts, setCustomAmounts] = useState({});
  const [result, setResult] = useState(null);

  const count = members.length || memberCount || 1;
  const perHead = amount ? (Number(amount) / Math.max(count, 1)).toFixed(2) : "0.00";

  const customTotal = useMemo(
    () => Object.values(customAmounts).reduce((sum, v) => sum + (Number(v) || 0), 0),
    [customAmounts]
  );
  const customMatches = amount && Math.abs(customTotal - Number(amount)) < 0.01;

  useEffect(() => {
    if (!open) return;
    // seed custom split inputs with an equal starting point whenever members/amount change
    if (members.length && amount && Number(amount) > 0) {
      setCustomAmounts((prev) => {
        if (Object.keys(prev).length) return prev;
        const even = (Number(amount) / members.length).toFixed(2);
        const seeded = {};
        members.forEach((m) => {
          seeded[m.id] = even;
        });
        return seeded;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, members.length]);

  function reset() {
    setStep(STEPS.FORM);
    setDescription("");
    setAmount("");
    setSplitType(SPLIT_TYPES.EQUAL);
    setCustomAmounts({});
    setResult(null);
  }

  function close() {
    reset();
    onClose();
  }

  function isFormValid() {
    if (!description.trim() || !amount || Number(amount) < 1) return false;
    if (splitType === SPLIT_TYPES.CUSTOM) {
      if (!members.length) return false;
      return customMatches;
    }
    return true;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!isFormValid()) return;

    setStep(STEPS.SUBMITTING);
    try {
      const payload = {
        groupId,
        description: description.trim(),
        totalAmount: Number(amount),
        splitType,
      };
      if (splitType === SPLIT_TYPES.CUSTOM) {
        payload.customSplits = members
          .filter((m) => Number(customAmounts[m.id]) > 0)
          .map((m) => ({ userId: m.id, amount: Number(customAmounts[m.id]) }));
      }
      const expense = await logExpense(payload);
      setResult(expense);
      setStep(STEPS.RESULT);
    } catch (err) {
      notify.error(extractErrorMessage(err));
      setStep(STEPS.FORM);
    }
  }

  function finish() {
    onLogged?.(result);
    close();
  }

  return (
    <Modal open={open} onClose={close} title={step === STEPS.RESULT ? undefined : "Log an expense"}>
      <AnimatePresence mode="wait">
        {step === STEPS.FORM && (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-white/50">
                Who is paying?
              </label>
              <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <Avatar name={user?.name} size="sm" />
                <span className="text-sm font-semibold text-white">{user?.name} (you)</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-white/50">
                What was it for?
              </label>
              <input
                className={inputClass}
                placeholder="Dinner at Domino's"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-white/50">
                Total amount (₹)
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                className={inputClass}
                placeholder="800"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setCustomAmounts({});
                }}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-white/50">
                Split type
              </label>
              <div className="flex rounded-xl border border-white/10 bg-white/5 p-1">
                {[
                  { key: SPLIT_TYPES.EQUAL, label: "Equal Split" },
                  { key: SPLIT_TYPES.CUSTOM, label: "Custom Split" },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSplitType(opt.key)}
                    className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
                      splitType === opt.key ? "bg-white/10 text-white" : "text-white/50 hover:text-white/80"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {splitType === SPLIT_TYPES.EQUAL && amount && Number(amount) > 0 && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="text-sm text-white/50"
              >
                That's <span className="font-semibold text-brand-300">{formatCurrency(perHead)}</span> per
                person across {count} member{count === 1 ? "" : "s"}.
              </motion.p>
            )}

            {splitType === SPLIT_TYPES.CUSTOM && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="space-y-2.5"
              >
                {members.length === 0 ? (
                  <p className="text-sm text-white/50">No members found for this group.</p>
                ) : (
                  members.map((m) => (
                    <div key={m.id} className="flex items-center gap-3">
                      <Avatar name={m.name} size="sm" />
                      <span className="flex-1 truncate text-sm font-medium text-white/80">{m.name}</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="w-28 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-brand-400"
                        value={customAmounts[m.id] ?? ""}
                        onChange={(e) =>
                          setCustomAmounts((prev) => ({ ...prev, [m.id]: e.target.value }))
                        }
                      />
                    </div>
                  ))
                )}

                {amount && Number(amount) > 0 && (
                  <p className={`text-sm font-semibold ${customMatches ? "text-emerald-300" : "text-rose-400"}`}>
                    Running total: {formatCurrency(customTotal)} / {formatCurrency(amount)}
                    {!customMatches && " — doesn't match yet"}
                  </p>
                )}
              </motion.div>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={!isFormValid()}>
              Log Expense
            </Button>
          </motion.form>
        )}

        {step === STEPS.SUBMITTING && (
          <motion.div
            key="submitting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center gap-4 py-10"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
              className="text-4xl"
            >
              🤖
            </motion.div>
            <p className="text-sm text-white/60">AI is categorizing your expense…</p>
          </motion.div>
        )}

        {step === STEPS.RESULT && result && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6 py-2 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-3xl"
            >
              ✅
            </motion.div>

            <div>
              <p className="text-sm text-white/50">Expense logged</p>
              <p className="text-xl font-bold text-white">{result.description}</p>
              <p className="text-2xl font-black text-gradient">{formatCurrency(result.totalAmount)}</p>
            </div>

            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2">
              <span className="text-xl">{categoryEmoji(result.category)}</span>
              <span className="text-sm text-white/70">AI category:</span>
              <TypewriterText
                text={result.category}
                className="text-sm font-bold text-brand-300"
              />
            </div>

            <Button className="w-full" size="lg" onClick={finish}>
              View Split Details
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}
