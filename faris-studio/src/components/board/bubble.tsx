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
          <span>{said.text}</span>
        </span>
      ) : null}
      <span className="sr-only" role="status">{said?.text ?? ""}</span>
    </div>
  );
}
