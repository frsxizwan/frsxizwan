"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { artSize } from "@/content/board";
import { useReducedMotionPreference } from "@/lib/motion-preference";
import { playSound } from "@/lib/sound";
import { createFish } from "./fish";
import { asset } from "@/lib/asset";

/** `paused` rests the fish while a dialog covers it, so the blur behind the dialog is not redrawn every frame. */
export function Bowl({ paused, onFed }: { paused: boolean; onFed: (times: number) => void }) {
  const reduced = useReducedMotionPreference();
  const canvas = useRef<HTMLCanvasElement>(null);
  const fish = useRef<ReturnType<typeof createFish> | null>(null);
  const fed = useRef(0);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const [w, h] = artSize("bowl-back");

  useEffect(() => {
    if (!canvas.current) return;
    const f = createFish(canvas.current, { still: reduced });
    fish.current = f;
    return () => f.pause();
  }, [reduced]);

  useEffect(() => {
    if (paused) fish.current?.pause();
    else fish.current?.resume();
  }, [paused, reduced]);

  const tap = (e: MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const key = e.detail === 0; // pressed from the keyboard
    const x = key ? 0.5 : (e.clientX - box.left) / box.width;
    const y = key ? 0.45 : (e.clientY - box.top) / box.height;
    playSound("tap");
    fish.current?.feed(x * 220);
    fed.current += 1;
    const id = fed.current;
    setRipples((r) => [...r.slice(-3), { id, x, y }]);
    window.setTimeout(() => setRipples((r) => r.filter((v) => v.id !== id)), 600);
    onFed(id);
  };

  return (
    <button type="button" className="b-bowl b-late" aria-label="Feed the fish" onClick={tap}>
      <Image src={asset("/board/bowl-back.webp")} alt="" width={w} height={h} unoptimized loading="eager" fetchPriority="low" />
      <canvas ref={canvas} width={w} height={h} aria-hidden="true" />
      <Image src={asset("/board/bowl-front.webp")} alt="" width={w} height={h} unoptimized loading="eager" fetchPriority="low" />
      {ripples.map((r) => (
        <span key={r.id} aria-hidden="true" className="b-ripple" style={{ left: `${r.x * 100}%`, top: `${r.y * 100}%` }} />
      ))}
    </button>
  );
}
