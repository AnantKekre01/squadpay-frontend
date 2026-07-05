import { motion } from "framer-motion";

export default function EmptyState({ icon, title, subtitle, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center gap-3 py-16 text-center"
    >
      <div className="text-5xl">{icon}</div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      {subtitle && <p className="max-w-xs text-sm text-white/50">{subtitle}</p>}
      {action && <div className="mt-2">{action}</div>}
    </motion.div>
  );
}
