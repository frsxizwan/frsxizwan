"use client";

import Image from "next/image";
import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { ArcadeGame } from "@/content/arcade";
import { asset } from "@/lib/asset";

/** The front of the box, or a plain one with the title on it when there is no picture yet. */
export const Cover = ({ game }: { game: ArcadeGame }) =>
  game.cover ? (
    <Image src={asset(game.cover)} alt="" width={480} height={640} unoptimized loading="eager" draggable={false} className="g-cover" />
  ) : (
    <span className="g-cover g-plain" style={{ "--c": game.color ?? "#1f5f5a" } as CSSProperties}>
      <span>{game.title}</span>
    </span>
  );

const REST = { x: -8, y: -32 };

/** The whole box in 3D. Drag it, or use the arrow keys, to see the sides and the back. */
export function GameBox({ game }: { game: ArcadeGame }) {
  const stage = useRef<HTMLDivElement>(null);
  const turn = useRef({ ...REST });
  const held = useRef<{ x: number; y: number } | null>(null);

  const set = (x: number, y: number) => {
    turn.current = { x: Math.max(-60, Math.min(60, x)), y };
    stage.current?.style.setProperty("--rx", `${turn.current.x}deg`);
    stage.current?.style.setProperty("--ry", `${turn.current.y}deg`);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    held.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.held = "true";
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const from = held.current;
    if (!from) return;
    set(turn.current.x - (e.clientY - from.y) * 0.4, turn.current.y + (e.clientX - from.x) * 0.6);
    held.current = { x: e.clientX, y: e.clientY };
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    held.current = null;
    delete e.currentTarget.dataset.held;
  };
  const key = (e: KeyboardEvent) => {
    const by = { ArrowLeft: [0, -30], ArrowRight: [0, 30], ArrowUp: [15, 0], ArrowDown: [-15, 0] }[e.key];
    if (!by) return;
    e.preventDefault();
    set(turn.current.x + by[0]!, turn.current.y + by[1]!);
  };

  return (
    <>
      <div
        ref={stage}
        className="g-stage"
        role="group"
        tabIndex={0}
        aria-label={`The box of ${game.title}. Drag it or use the arrow keys to turn it around.`}
        style={{ "--c": game.color ?? "#1f5f5a", "--n": game.title.length } as CSSProperties}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      >
        <div className="g-box" aria-hidden="true">
          <Cover game={game} />
          <div className="g-side g-back">
            <strong>{game.title}</strong>
            {game.photos?.[0] ? <Image src={asset(game.photos[0].src)} alt="" width={320} height={240} unoptimized loading="eager" draggable={false} /> : null}
            <p>{game.synopsis}</p>
          </div>
          <div className="g-side g-left"><span>{game.title}</span></div>
          <div className="g-side g-right"><span>{game.title}</span></div>
          <div className="g-side g-top" />
          <div className="g-side g-bottom" />
        </div>
      </div>
      <button type="button" className="g-reset" onClick={() => set(REST.x, REST.y)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6M4.6 10a8 8 0 1 1-.4 4.5" /></svg>
        Reset<span className="sr-only"> the box</span>
      </button>
    </>
  );
}
