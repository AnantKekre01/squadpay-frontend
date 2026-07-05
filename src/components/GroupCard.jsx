import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Avatar from "./ui/Avatar";
import GlassCard from "./ui/GlassCard";
import { notify } from "../utils/toast";

const GRADIENTS = [
  "from-brand-600/40 to-fuchsia-600/20",
  "from-cyan-600/30 to-brand-700/30",
  "from-amber-500/25 to-brand-700/30",
  "from-emerald-500/20 to-brand-800/30",
];

export default function GroupCard({ group, index = 0, pendingCount = 0 }) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const members = group.memberDetails?.length ? group.memberDetails : [...(group.members || [])].map((n) => ({ name: n }));
  const gradient = GRADIENTS[index % GRADIENTS.length];

  function copyInvite(e) {
    e.stopPropagation();
    navigator.clipboard.writeText(group.inviteCode);
    setCopied(true);
    notify.success("Invite code copied!");
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
    >
      <GlassCard
        hover
        onClick={() => navigate(`/groups/${group.id}`)}
        className={`group relative cursor-pointer overflow-hidden bg-gradient-to-br ${gradient} p-5`}
      >
        {pendingCount > 0 && (
          <span className="absolute right-3 top-3 z-10 rounded-full bg-amber-500/90 px-2.5 py-1 text-[10px] font-bold text-white shadow-lg">
            {pendingCount} pending split{pendingCount === 1 ? "" : "s"}
          </span>
        )}

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold text-white">{group.name}</h3>
            <p className="mt-0.5 text-xs text-white/50">
              {members.length} member{members.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-black/10 px-3 py-2">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-white/40">Invite Code:</span>
          <span className="flex-1 truncate font-mono text-xs font-semibold tracking-wider text-white/80">
            {group.inviteCode}
          </span>
          <div className="group/tip relative">
            <button
              onClick={copyInvite}
              className="rounded-lg bg-white/10 px-2 py-1 text-[10px] font-semibold text-white/80 hover:bg-white/20 transition-colors cursor-pointer"
            >
              📋 Copy
            </button>
            {copied && (
              <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-black/80 px-2 py-1 text-[10px] font-semibold text-white">
                Copied!
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex -space-x-2.5">
            {members.slice(0, 4).map((m, i) => (
              <div key={i} title={m.name}>
                <Avatar name={m.name} size="sm" ring />
              </div>
            ))}
            {members.length > 4 && (
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-[10px] font-semibold text-white ring-2 ring-canvas"
                title={members.slice(4).map((m) => m.name).join(", ")}
              >
                +{members.length - 4}
              </div>
            )}
          </div>
          <span className="text-sm font-medium text-white/60 transition-transform group-hover:translate-x-1">
            View →
          </span>
        </div>
      </GlassCard>
    </motion.div>
  );
}
