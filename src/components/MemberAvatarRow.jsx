import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Avatar from "./ui/Avatar";
import { addMemberFact } from "../api/ai";
import { extractErrorMessage } from "../api/client";
import { notify } from "../utils/toast";

function MemberChip({ member, facts, groupId, onFactAdded }) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newFact, setNewFact] = useState("");
  const [saving, setSaving] = useState(false);

  const memberFacts = facts.filter((f) => f.aboutUser === member.name);

  async function submitFact(e) {
    e.preventDefault();
    if (!newFact.trim() || !member.id) return;
    setSaving(true);
    try {
      const fact = await addMemberFact({
        groupId,
        aboutUserId: member.id,
        fact: newFact.trim(),
      });
      onFactAdded?.(fact);
      setNewFact("");
      setAdding(false);
      notify.success("Fun fact added!");
    } catch (err) {
      notify.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        setOpen(false);
        setAdding(false);
      }}
    >
      <Avatar name={member.name} ring />

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="glass-strong absolute left-1/2 top-full z-20 mt-2 w-56 -translate-x-1/2 rounded-xl p-3 text-left shadow-2xl"
          >
            <p className="mb-1.5 text-sm font-bold text-white">{member.name}</p>

            {memberFacts.length > 0 ? (
              <ul className="mb-2 space-y-1">
                {memberFacts.slice(0, 3).map((f) => (
                  <li key={f.id} className="text-xs text-white/60">
                    ✨ {f.fact}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mb-2 text-xs text-white/40">No fun facts yet.</p>
            )}

            {member.id ? (
              adding ? (
                <form onSubmit={submitFact} className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <input
                    autoFocus
                    value={newFact}
                    onChange={(e) => setNewFact(e.target.value)}
                    placeholder="Add a fun fact…"
                    className="w-full rounded-lg border border-white/10 bg-white/10 px-2 py-1 text-xs text-white placeholder-white/30 outline-none focus:border-brand-400"
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="shrink-0 rounded-lg bg-brand-600 px-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
                  >
                    {saving ? "…" : "Add"}
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setAdding(true)}
                  className="text-xs font-semibold text-brand-300 hover:text-brand-200 cursor-pointer"
                >
                  + Add fun fact
                </button>
              )
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function MemberAvatarRow({ members, facts, groupId, onFactAdded }) {
  return (
    <div className="flex flex-wrap gap-4">
      {members.map((m, i) => (
        <MemberChip
          key={m.id ?? m.name ?? i}
          member={m}
          facts={facts}
          groupId={groupId}
          onFactAdded={onFactAdded}
        />
      ))}
    </div>
  );
}
