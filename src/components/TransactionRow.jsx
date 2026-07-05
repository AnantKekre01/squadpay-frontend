import { motion } from "framer-motion";
import { formatCurrency, formatDate } from "../utils/format";
import GlassCard from "./ui/GlassCard";

export default function TransactionRow({ tx, index = 0 }) {
  const isCredit = tx.type === "CREDIT";
  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
    >
      <GlassCard className="flex items-center gap-4 p-4">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${
            isCredit ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"
          }`}
        >
          {isCredit ? "↓" : "↑"}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                isCredit ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"
              }`}
            >
              {tx.type}
            </span>
            <p className="truncate text-sm font-medium text-white">
              {tx.description || (isCredit ? "Wallet credit" : "Wallet debit")}
            </p>
          </div>
          <p className="mt-1 text-xs text-white/40">{formatDate(tx.createdAt)}</p>
        </div>
        <span className={`shrink-0 font-bold ${isCredit ? "text-emerald-300" : "text-rose-300"}`}>
          {isCredit ? "+" : "−"}
          {formatCurrency(tx.amount)}
        </span>
      </GlassCard>
    </motion.div>
  );
}
