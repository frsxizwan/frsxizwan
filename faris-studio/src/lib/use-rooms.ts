"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";

/** Two views side by side: the board, and the play room to its right. */
export type View = "board" | "play";
const INDEX: Record<View, number> = { board: 0, play: 1 };

/** The view a hash belongs to. A dialog that is pinned on the board says nothing, so the view stays as it is. */
export const viewOf = (hash: string): View | null => (hash === "" || hash === "#board" ? "board" : hash === "#play" || /^#pc(\/|$)/.test(hash) ? "play" : null);
export const hashOf = (view: View) => (view === "play" ? "#play" : "");

const dialogOpen = () => document.querySelector("dialog[open]") !== null;
/** The view that fills most of the window. */
const seen = (el: HTMLElement): View => (el.scrollLeft / (el.clientWidth || 1) > 0.5 ? "play" : "board");
const url = (view: View) => window.location.pathname + window.location.search + hashOf(view);

/**
 * The views sit in a native scroller that snaps, so a finger or a trackpad swipes between them without any script.
 * This hook adds what the browser does not: dragging with a mouse, arrow keys, links, and an address that follows along.
 */
export function useRooms(reduced: boolean) {
  const pan = useRef<HTMLElement>(null);
  const [view, setView] = useState<View>("board");
  /** Both views are on screen, halfway through a swipe. */
  const [between, setBetween] = useState(false);
  const now = useRef<View>("board");
  const settleTimer = useRef(0);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  /**
   * Makes the address match what is on screen. It runs shortly after a swipe, and has to run before a dialog opens too:
   * closing one goes back to this address. Looks at the scroller itself, whose scroll event may still be on its way.
   */
  const settle = useCallback(() => {
    const el = pan.current;
    if (!el) return;
    delete el.dataset.dragging;
    now.current = seen(el);
    const said = viewOf(window.location.hash);
    if (said && said !== now.current && !dialogOpen()) window.history.replaceState(window.history.state, "", url(now.current));
  }, []);

  const settleSoon = useCallback(() => {
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(settle, 160);
  }, [settle]);

  const scrollTo = useCallback(
    (to: View, instant = false) => {
      const el = pan.current;
      el?.scrollTo({ left: INDEX[to] * el.clientWidth, behavior: instant || reduced ? "instant" : "smooth" });
    },
    [reduced],
  );

  /** Walk to a view from a link or a key. A link leaves a step in the history, so the back button returns. */
  const go = useCallback(
    (to: View, { step = false } = {}) => {
      if (step && viewOf(window.location.hash) !== to) window.history.pushState(window.history.state, "", url(to));
      scrollTo(to);
      document.getElementById(to)?.focus({ preventScroll: true });
    },
    [scrollTo],
  );

  // Follow the scroller, and keep the same view when the window changes size
  useEffect(() => {
    const el = pan.current;
    if (!el) return;
    now.current = viewOf(window.location.hash) ?? now.current;
    const read = () => {
      const at = el.scrollLeft / (el.clientWidth || 1);
      now.current = seen(el);
      setView(now.current);
      setBetween(at > 0.01 && at < 0.99);
      settleSoon();
    };
    const size = new ResizeObserver(() => {
      el.scrollTo({ left: INDEX[now.current] * el.clientWidth, behavior: "instant" });
      read();
    });
    size.observe(el);
    el.addEventListener("scroll", read, { passive: true });
    return () => {
      window.clearTimeout(settleTimer.current);
      size.disconnect();
      el.removeEventListener("scroll", read);
    };
  }, [settleSoon]);

  useEffect(() => {
    const back = () => {
      const to = viewOf(window.location.hash);
      if (to && to !== now.current) scrollTo(to);
    };
    const key = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || dialogOpen()) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const to: View = e.key === "ArrowRight" ? "play" : "board";
      if (to !== now.current) go(to);
    };
    window.addEventListener("popstate", back);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("popstate", back);
      window.removeEventListener("keydown", key);
    };
  }, [go, scrollTo]);

  const release = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    dragged.current = true;
    window.setTimeout(() => (dragged.current = false), 0);
    const dx = e.clientX - d.x, from: View = d.left > e.currentTarget.clientWidth / 2 ? "play" : "board";
    scrollTo(Math.abs(dx) < 90 ? from : dx < 0 ? "play" : "board");
    settleSoon();
  };

  const panProps = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType === "mouse" && e.button === 0) drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const d = drag.current, el = e.currentTarget;
      if (!d) return;
      const dx = e.clientX - d.x;
      if (!d.moved) {
        if (Math.abs(dx) < 8) return;
        d.moved = true;
        el.setPointerCapture(e.pointerId);
        el.dataset.dragging = "true";
      }
      el.scrollLeft = d.left - dx;
    },
    onPointerUp: release,
    onPointerCancel: release,
    // letting go after a drag is not a click on whatever is under the mouse
    onClickCapture: (e: MouseEvent<HTMLElement>) => {
      if (!dragged.current) return;
      e.preventDefault();
      e.stopPropagation();
    },
    onDragStart: (e: { preventDefault: () => void }) => e.preventDefault(),
  };

  return { pan, view, between, go, settle, panProps };
}
