import { motion } from "framer-motion";
import Modal from "./ui/Modal";
import Spinner from "./ui/Spinner";

export default function NudgeModal({ open, onClose, loading, message }) {
  return (
    <Modal open={open} onClose={onClose} title="👀 Nudge">
      {loading ? (
        <div className="flex flex-col items-center gap-3 py-8">
          <Spinner className="h-8 w-8" />
          <p className="text-sm text-white/50">AI is crafting a nudge…</p>
        </div>
      ) : (
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-brand-500/10 p-4 text-sm leading-relaxed text-brand-100"
        >
          {message}
        </motion.p>
      )}
    </Modal>
  );
}
