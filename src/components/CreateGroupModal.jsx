import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import { createGroup, joinGroup } from "../api/groups";
import { extractErrorMessage } from "../api/client";
import { notify } from "../utils/toast";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-brand-400 focus:bg-white/[0.07]";

export default function CreateGroupModal({ open, onClose, onGroupReady, initialTab = "create" }) {
  const [tab, setTab] = useState(initialTab);
  const [name, setName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [createdGroup, setCreatedGroup] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  function close() {
    if (createdGroup) {
      onGroupReady?.(createdGroup);
    }
    setName("");
    setInviteCode("");
    setTab(initialTab);
    setCreatedGroup(null);
    setCopied(false);
    onClose();
  }

  function copyCode() {
    navigator.clipboard.writeText(createdGroup.inviteCode);
    setCopied(true);
    notify.success("Invite code copied!");
    setTimeout(() => setCopied(false), 1500);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (tab === "create") {
        const group = await createGroup(name.trim());
        notify.success(`"${group.name}" created!`);
        setCreatedGroup(group);
        onGroupReady?.(group, { silent: true });
      } else {
        const group = await joinGroup(inviteCode.trim());
        notify.success(`Joined "${group.name}"!`);
        close();
        onGroupReady?.(group);
      }
    } catch (err) {
      notify.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  if (createdGroup) {
    return (
      <Modal open={open} onClose={close} title="Squad created! 🎉">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 text-center">
          <p className="text-white/70">
            Share this invite code with friends so they can join{" "}
            <span className="font-semibold text-white">{createdGroup.name}</span>.
          </p>
          <div className="mx-auto flex max-w-xs items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
            <span className="font-mono text-2xl font-black tracking-widest text-white">
              {createdGroup.inviteCode}
            </span>
          </div>
          <Button className="w-full" size="lg" onClick={copyCode}>
            {copied ? "✓ Copied!" : "📋 Copy Invite Code"}
          </Button>
          <button
            onClick={close}
            className="text-sm font-medium text-white/50 hover:text-white cursor-pointer"
          >
            Go to squad →
          </button>
        </motion.div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={close} title="Start a squad">
      <div className="mb-5 flex rounded-xl border border-white/10 bg-white/5 p-1">
        {["create", "join"].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
              tab === t ? "bg-white/10 text-white" : "text-white/50 hover:text-white/80"
            }`}
          >
            {t === "create" ? "Create Group" : "Join with Code"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {tab === "create" ? (
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-white/50">
              Group name
            </label>
            <input
              className={inputClass}
              placeholder="Hostel Squad 🏠"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>
        ) : (
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-white/50">
              Invite code
            </label>
            <input
              className={`${inputClass} uppercase tracking-widest`}
              placeholder="A1B2C3D4"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              autoFocus
            />
          </div>
        )}

        <Button
          type="submit"
          className="w-full"
          loading={loading}
          disabled={tab === "create" ? !name.trim() : !inviteCode.trim()}
        >
          {tab === "create" ? "Create Group" : "Join Group"}
        </Button>
      </form>
    </Modal>
  );
}
