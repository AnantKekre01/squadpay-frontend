import { useState } from "react";
import { acceptSplit } from "../api/expenses";
import { getNudge } from "../api/ai";
import { extractErrorMessage } from "../api/client";
import { notify } from "../utils/toast";
import { celebrate } from "../utils/confetti";

export function useSplitActions({ onAccepted } = {}) {
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [accepting, setAccepting] = useState(false);
  const [nudgeTarget, setNudgeTarget] = useState(null);

  function requestAccept({ splitId, amount, payerName }) {
    setConfirmTarget({ splitId, amount, payerName });
  }

  async function confirmAccept() {
    if (!confirmTarget) return;
    const { splitId } = confirmTarget;
    setAccepting(true);
    try {
      await acceptSplit(splitId);
      notify.success("Split accepted and settled! 🎉");
      celebrate();
      onAccepted?.(splitId);
      setConfirmTarget(null);
    } catch (err) {
      notify.error(extractErrorMessage(err));
    } finally {
      setAccepting(false);
    }
  }

  async function requestNudge(splitId) {
    setNudgeTarget({ splitId, loading: true, message: null });
    try {
      const message = await getNudge(splitId);
      setNudgeTarget({ splitId, loading: false, message });
    } catch (err) {
      notify.error(extractErrorMessage(err));
      setNudgeTarget(null);
    }
  }

  return {
    confirmTarget,
    accepting,
    requestAccept,
    confirmAccept,
    closeConfirm: () => setConfirmTarget(null),
    nudgeTarget,
    requestNudge,
    closeNudge: () => setNudgeTarget(null),
  };
}
