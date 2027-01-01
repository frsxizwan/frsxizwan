"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";

/** Three views side by side: the sticker cupboard, the board, and the play room. */
export type View = "cupboard" | "board" | "play";
const HASH: Record<View, string> = { cupboard: "#cupboard", board: "", play: "#play" };

/** The view a hash belongs to. A dialog that is pinned on the board says nothing, so the view stays as it is. */
export const viewOf = (hash: string): View | null => {
  if (hash === "" || hash === "#board") return "board";
  if (hash === "#play" || /^#pc(\/|$)/.test(hash)) return "play";
  if (hash === "#cupboard" || /^#stickers(\/|$)/.test(hash)) return "cupboard";
  return null;
};
export const hashOf = (view: View) => HASH[view];

const dialogOpen = () => document.querySelector("dialog[open]") !== null;
const url = (view: View) => window.location.pathname + window.location.search + hashOf(view);

/** A place where the scroller comes to rest. A view has one, or several when it is wider than the window (`data-stop`). */
interface Stop {
  el: HTMLElement;
  view: View;
  left: number;
}
const stopsOf = (pan: HTMLElement): Stop[] => {
  const zero = pan.getBoundingClientRect().left - pan.scrollLeft, end = pan.scrollWidth - pan.clientWidth;
  return [...pan.querySelectorAll<HTMLElement>("[data-stop]")]
    .filter((el) => el.offsetWidth > 0)
    .map((el) => ({ el, view: el.dataset.stop as View, left: Math.max(0, Math.min(end, el.getBoundingClientRect().left - zero)) }))
    .sort((a, b) => a.left - b.left);
};
const nearest = (stops: Stop[], left: number) => stops.reduce((a, b) => (Math.abs(b.left - left) < Math.abs(a.left - left) ? b : a));
/** Where you walk into a view: the stop on the side of the board, which is where everything starts. */
const entrance = (stops: Stop[], view: View) => {
  const board = stops.find((s) => s.view === "board")?.left ?? 0, own = stops.filter((s) => s.view === view);
  return own.length ? nearest(own, board) : undefined;
};

/**
 * The views sit in a native scroller that snaps, so a finger or a trackpad swipes between them without any script.
 * This hook adds what the browser does not: dragging with a mouse, arrow keys, links, and an address that follows along.
 */
export function useRooms(reduced: boolean) {
  const pan = useRef<HTMLElement>(null);
  const [view, setView] = useState<View>("board");
  /** Halfway through a swipe, with two stops on screen. */
  const [between, setBetween] = useState(false);
  /** Some of the cupboard is on screen, or about to be. */
  const [atCupboard, setAtCupboard] = useState(false);
  /** Where we are, once the scroller has been placed for the first time. */
  const now = useRef<Pick<Stop, "el" | "view"> | null>(null);
  /** Where a smooth scroll is heading, so a second press of the arrow key goes on from there. */
  const target = useRef<HTMLElement | null>(null);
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
    target.current = null;
    const at = (now.current = nearest(stopsOf(el), el.scrollLeft));
    const said = viewOf(window.location.hash);
    if (said && said !== at.view && !dialogOpen()) window.history.replaceState(window.history.state, "", url(at.view));
  }, []);

  const settleSoon = useCallback(() => {
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(settle, 160);
  }, [settle]);

  const scrollTo = useCallback(
    (to: Stop | undefined, instant = false) => {
      if (!to) return;
      target.current = instant ? null : to.el;
      pan.current?.scrollTo({ left: to.left, behavior: instant || reduced ? "instant" : "smooth" });
    },
    [reduced],
  );

  /** Walk to a view from a link. That leaves a step in the history, so the back button returns. */
  const go = useCallback(
    (to: View) => {
      if (viewOf(window.location.hash) !== to) window.history.pushState(window.history.state, "", url(to));
      if (pan.current) scrollTo(entrance(stopsOf(pan.current), to));
      document.getElementById(to)?.focus({ preventScroll: true });
    },
    [scrollTo],
  );

  /** One stop to the left (-1) or to the right (1) of where we are, or of where we are already heading. */
  const step = useCallback(
    (by: -1 | 1) => {
      const el = pan.current;
      if (!el) return;
      const stops = stopsOf(el), from = stops.find((s) => s.el === target.current) ?? nearest(stops, el.scrollLeft), to = stops[stops.indexOf(from) + by];
      if (!to) return;
      scrollTo(to);
      if (to.view !== from.view) document.getElementById(to.view)?.focus({ preventScroll: true });
    },
    [scrollTo],
  );

  // Follow the scroller, and keep the same place in view when the window changes size
  useEffect(() => {
    const el = pan.current;
    if (!el) return;
    const read = () => {
      const stops = stopsOf(el), at = nearest(stops, el.scrollLeft), board = stops.find((s) => s.view === "board")?.left ?? 0;
      now.current = at;
      setView(at.view);
      setAtCupboard(board - el.scrollLeft > el.clientWidth * 0.01);
      setBetween(Math.abs(at.left - el.scrollLeft) > el.clientWidth * 0.01);
      settleSoon();
    };
    const size = new ResizeObserver(() => {
      const stops = stopsOf(el), was = now.current;
      scrollTo(stops.find((s) => s.el === was?.el) ?? entrance(stops, was?.view ?? viewOf(window.location.hash) ?? "board"), true);
      read();
    });
    size.observe(el);
    el.addEventListener("scroll", read, { passive: true });
    return () => {
      window.clearTimeout(settleTimer.current);
      size.disconnect();
      el.removeEventListener("scroll", read);
    };
  }, [scrollTo, settleSoon]);

  useEffect(() => {
    const back = () => {
      const to = viewOf(window.location.hash);
      if (to && to !== now.current?.view && pan.current) scrollTo(entrance(stopsOf(pan.current), to));
    };
    const key = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || dialogOpen()) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("popstate", back);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("popstate", back);
      window.removeEventListener("keydown", key);
    };
  }, [scrollTo, step]);

  const release = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    dragged.current = true;
    window.setTimeout(() => (dragged.current = false), 0);
    const dx = e.clientX - d.x, stops = stopsOf(e.currentTarget), from = stops.indexOf(nearest(stops, d.left));
    scrollTo((Math.abs(dx) < 90 ? undefined : stops[from + (dx < 0 ? 1 : -1)]) ?? stops[from]);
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

  return { pan, view, between, atCupboard, go, settle, panProps };
}
