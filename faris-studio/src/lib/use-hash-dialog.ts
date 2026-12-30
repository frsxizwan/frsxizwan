"use client";

import { useCallback, useSyncExternalStore } from "react";
import { dialogIds, type DialogId } from "@/content/board";

/**
 * The open dialog lives in the URL hash (/#nexus), so it can be linked to and the phone's back button closes it.
 */
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
let pushed = false;

const read = (): DialogId | null => {
  const id = window.location.hash.slice(1);
  return (dialogIds as readonly string[]).includes(id) ? (id as DialogId) : null;
};

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("popstate", cb);
  window.addEventListener("hashchange", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("popstate", cb);
    window.removeEventListener("hashchange", cb);
  };
};

export function useHashDialog() {
  const current = useSyncExternalStore(subscribe, read, () => null);

  const open = useCallback((id: DialogId) => {
    if (read()) window.history.replaceState(window.history.state, "", `#${id}`);
    else {
      window.history.pushState(window.history.state, "", `#${id}`);
      pushed = true;
    }
    notify();
  }, []);

  /** `base` is the hash to leave behind when there is no earlier page to go back to, after opening a shared link. */
  const close = useCallback((base = "") => {
    if (!read()) return;
    if (pushed) {
      pushed = false;
      window.history.back();
    } else {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search + base);
      notify();
    }
  }, []);

  return { current, open, close };
}
