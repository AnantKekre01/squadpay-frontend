import { useEffect, useState } from "react";
import { getPendingSplits } from "../api/expenses";
import { useAuth } from "../context/AuthContext";

export function usePendingSplitsCount() {
  const { isAuthenticated } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      setCount(0);
      return;
    }

    let cancelled = false;
    function refresh() {
      getPendingSplits()
        .then((splits) => {
          if (!cancelled) setCount(splits?.length || 0);
        })
        .catch(() => {});
    }

    refresh();
    const interval = setInterval(refresh, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isAuthenticated]);

  return count;
}
