"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

/** Where a speech bubble points, in board units; `flip` turns it to the left near the right edge. */
export interface Spot {
  x: number;
  y: number;
  flip: boolean;
}
interface Said {
  key: number;
  text: string;
  wide: Spot;
  tall: Spot;
}

const LASTS = 2_200;

export function useBubble() {
  const [said, setSaid] = useState<Said | null>(null);
  const timer = useRef(0);
  const hush = useCallback(() => {
    window.clearTimeout(timer.current);
    setSaid(null);
  }, []);
  const say = useCallback((text: string, wide: Spot, tall: Spot) => {
    window.clearTimeout(timer.current);
    setSaid((b) => ({ key: (b?.key ?? 0) + 1, text, wide, tall }));
    timer.current = window.setTimeout(() => setSaid(null), LASTS);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return { said, say, hush };
}

const EDGE = 8;

/** What the bubble points at can be close to an edge of the screen: then the words move inwards, and the tail stays where it was. */
function keepOnScreen(words: HTMLSpanElement | null) {
  if (!words) return;
  // the parent has no size and no animation, it is the spot itself
  const spot = words.parentElement!.getBoundingClientRect(), screen = document.documentElement.clientWidth;
  const left = spot.left + words.offsetLeft, right = left + words.offsetWidth, top = spot.top - words.offsetHeight;
  const dx = left < EDGE ? EDGE - left : Math.min(0, screen - EDGE - right);
  words.style.setProperty("--dx", `${spot.left < 0 || spot.left > screen ? 0 : dx}px`);
  words.style.setProperty("--dy", `${Math.max(0, EDGE - top)}px`);
}

export function Bubble({ said }: { said: Said | null }) {
  return (
    <div className="b-over">
      {said ? (
        <span
          key={said.key}
          aria-hidden="true"
          className="b-bubble"
          data-flip={said.wide.flip}
          data-flip-tall={said.tall.flip}
          style={{ "--x": said.wide.x, "--y": said.wide.y, "--mx": said.tall.x, "--my": said.tall.y } as CSSProperties}
        >
          <span ref={keepOnScreen}>{said.text}</span>
        </span>
      ) : null}
      <span className="sr-only" role="status">{said?.text ?? ""}</span>
    </div>
  );
}
