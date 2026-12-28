import { useEffect, useState } from "react";

/** Most answers come sooner, and then showing that something loads would only flicker. */
const patienceMs = 400;

/** Whether something has been going on for longer than a moment. */
export function useIsSlow(isWaiting: boolean): boolean {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!isWaiting) return;
    const timer = window.setTimeout(() => setIsSlow(true), patienceMs);
    return () => {
      window.clearTimeout(timer);
      setIsSlow(false);
    };
  }, [isWaiting]);

  return isSlow;
}
