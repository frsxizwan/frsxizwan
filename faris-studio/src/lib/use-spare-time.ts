"use client";

import { useEffect, useState } from "react";

/** Only some browsers can tell. The others count as fast. */
const slowOrMetered = () => {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(c?.saveData) || /(^|-)[23]g$/.test(c?.effectiveType ?? "");
};

/**
 * False while the board is getting ready. True when it is done and the browser has a moment, or at once when `now` is set.
 * On a slow connection, or with data saving on, it only becomes true through `now`. Once true it stays true.
 */
export function useSpareTime(ready: boolean, now: boolean) {
  const [spare, setSpare] = useState(false);
  if (now && !spare) setSpare(true);
  useEffect(() => {
    if (!ready || spare || slowOrMetered()) return;
    if (!window.requestIdleCallback) {
      const timer = window.setTimeout(() => setSpare(true), 600);
      return () => window.clearTimeout(timer);
    }
    const id = window.requestIdleCallback(() => setSpare(true), { timeout: 2_000 });
    return () => window.cancelIdleCallback(id);
  }, [ready, spare]);
  return spare || now;
}
