"use client";

import { useCallback, useSyncExternalStore } from "react";
import { dialogIds, type DialogId } from "@/content/board";

/**
 * The open dialog lives in the URL hash (/#nexus), so it can be linked to and the phone's back button closes it.
 * A dialog can have pages of its own after a slash: /#pc is the shelf in the retro PC, /#pc/tahoo is one game on it,
 * /#stickers is the album and /#stickers/koi one sticker in it.
 *
 * Every page that is opened from here adds a step to the history. Its number is kept in the history entry itself, so it
 * stays right whichever way people go back.
 */
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

const hash = () => window.location.hash.slice(1).split("/");
const read = (): DialogId | null => {
  const id = hash()[0]!;
  return (dialogIds as readonly string[]).includes(id) ? (id as DialogId) : null;
};
const readPage = () => hash()[1] ?? "";

interface Step {
  /** How many pages of dialogs were opened to get here. */
  steps?: number;
  /** The page before this one is the first page of the same dialog. */
  fromFirst?: boolean;
}
const state = () => (window.history.state ?? {}) as Step;
const steps = () => state().steps ?? 0;
const push = (to: string, fromFirst = false) => window.history.pushState({ ...window.history.state, steps: steps() + 1, fromFirst } satisfies Step, "", to);
const path = (id: string, page = "") => (page ? `#${id}/${page}` : `#${id}`);
const replace = (to: string) => window.history.replaceState(window.history.state, "", to);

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

  const open = useCallback((id: DialogId, page = "") => {
    if (read()) replace(path(id, page));
    else push(path(id, page));
    notify();
  }, []);

  /** `base` is the hash to leave behind when there is no earlier page to go back to, after opening a shared link. */
  const close = useCallback((base = "") => {
    if (!read()) return;
    const leave = () => {
      if (!read()) return;
      replace(window.location.pathname + window.location.search + base);
      notify();
    };
    const back = steps();
    if (!back) return leave();
    // the page we land on can still be a dialog, when that is where the shared link led
    window.addEventListener("popstate", leave, { once: true });
    window.history.go(-back);
  }, []);

  return { current, open, close };
}

/** The page inside the open dialog, "" for its first one. */
export function useDialogPage() {
  const page = useSyncExternalStore(subscribe, readPage, () => "");

  /** Opens a page; the back button returns to the one before. */
  const turn = useCallback((to: string) => {
    push(path(hash()[0]!, to), !readPage());
    notify();
  }, []);

  /** Shows another page in place of this one, as in leafing through pictures: the back button still leaves them all. */
  const swap = useCallback((to: string) => {
    replace(path(hash()[0]!, to));
    notify();
  }, []);

  /** The first page, also for people who came straight to this one and have never seen it. */
  const first = useCallback(() => {
    if (!readPage()) return;
    if (state().fromFirst) window.history.back();
    else {
      push(path(hash()[0]!));
      notify();
    }
  }, []);

  const back = useCallback(() => {
    if (!readPage()) return;
    if (steps()) window.history.back();
    else {
      // a shared link led straight to this page, so there is no first page behind it yet
      replace(`#${hash()[0]}`);
      notify();
    }
  }, []);

  return { page, turn, swap, first, back };
}
