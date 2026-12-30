"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { artSize } from "@/content/board";
import { useReducedMotionPreference } from "@/lib/motion-preference";
import { playSound } from "@/lib/sound";
import { asset } from "@/lib/asset";

/** Widths the photo passes through on its way from pixel art to the real thing. */
const STEPS = [56, 80, 112, 190, 340];

export function PixelPortrait() {
  const reduced = useReducedMotionPreference();
  const [real, setReal] = useState(false);
  const [mid, setMid] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const timer = useRef(0);
  const [w, h] = artSize("faris");

  const show = useCallback(
    (toReal: boolean) => {
      window.clearTimeout(timer.current);
      const c = canvas.current, img = photo.current, ctx = c?.getContext("2d");
      if (reduced || !c || !ctx || !img?.naturalWidth) {
        setMid(false);
        setReal(toReal);
        return;
      }
      if (toReal) playSound("reveal");
      else playSound("paper");
      const order = toReal ? STEPS : [...STEPS].reverse();
      const next = (i: number) => {
        const size = order[i];
        if (!size) {
          setReal(toReal);
          setMid(false);
          return;
        }
        c.width = size;
        c.height = Math.round((size * h) / w);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        setMid(true);
        timer.current = window.setTimeout(() => next(i + 1), 95);
      };
      next(0);
    },
    [h, reduced, w],
  );

  // Pixels first, then the real face: that is the joke.
  useEffect(() => {
    timer.current = window.setTimeout(() => show(true), 950);
    return () => window.clearTimeout(timer.current);
  }, [show]);

  return (
    <button type="button" className="d-portrait" aria-pressed={real} onClick={() => show(!real)} data-testid="portrait" data-real={real}>
      <span className="d-portrait-frame">
        <Image ref={photo} src={asset("/board/faris.webp")} alt="Faris Izwan in a dark suit and teal tie" width={w} height={h} unoptimized loading="eager" />
        <Image src={asset("/board/faris-pixels.png")} alt="" width={40} height={51} unoptimized loading="eager" className="d-pixels" hidden={real || mid} />
        <canvas ref={canvas} aria-hidden="true" className="d-pixels" hidden={!mid} />
        <span aria-hidden="true" className="d-hud">
          {real ? "That's me" : "Player 1"}
        </span>
      </span>
      <span className="d-hand">{real ? "Tap for pixels" : "Tap to see me"}</span>
    </button>
  );
}
