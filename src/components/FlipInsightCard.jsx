import { motion } from "framer-motion";

export default function FlipInsightCard({ text, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, rotateY: -90 }}
      animate={{ opacity: 1, rotateY: 0 }}
      transition={{ delay: 0.15 * index, duration: 0.5, ease: "easeOut" }}
      style={{ perspective: 800, transformStyle: "preserve-3d" }}
      className="glass rounded-2xl p-5"
    >
      <p className="text-sm leading-relaxed text-white/80">{text}</p>
    </motion.div>
  );
}
