"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import { artSize } from "@/content/board";
import { kidFrames, kidLines, playArt, playSpots, type Box, type Pose } from "@/content/playroom";
import { useReducedMotionPreference } from "@/lib/motion-preference";
import { quadMatrix, type Point } from "@/lib/quad";
import { playSound } from "@/lib/sound";
import { createAttract } from "./attract";
import { Bubble, useBubble, type Spot } from "./bubble";
import { Later } from "./later";
import { asset } from "@/lib/asset";

const TALL = "(max-aspect-ratio: 1/1)";
const { wide, tall } = playArt;

/** Position in board units for both layouts; the CSS picks the one that fits the window. */
const place = (w: readonly number[] | null, t: readonly number[] | null) =>
  ({
    "--x": w?.[0] ?? 0, "--y": w?.[1] ?? 0, "--w": w?.[2] ?? 0, "--h": w?.[3] ?? 0,
    "--mx": t?.[0] ?? 0, "--my": t?.[1] ?? 0, "--mw": t?.[2] ?? 0, "--mh": t?.[3] ?? 0,
  }) as CSSProperties;

/** The bubble points at the upper part of a thing, and leans inwards when the thing is near the right edge. */
const beside = (box: readonly number[] | null, limit: number): Spot => {
  if (!box) return { x: 0, y: 0, flip: false };
  const [x, y, w, h] = box as Box, flip = x + w * 0.7 > limit;
  return { x: x + w * (flip ? 0.3 : 0.7), y: y + Math.min(h * 0.3, 60), flip };
};

/** Pictures that have to be there before the cover lifts, for people who come straight to the play room. */
export const playPictures = () => ["play", "kid", "pc"].map((n) => `/board/${n}-${window.matchMedia(TALL).matches ? "tall" : "wide"}.webp`);

/** One picture for wide windows, one for phones; the browser only fetches the one it needs. */
const Art = ({ name, show }: { name: string; show: boolean }) => (
  <Later show={show}>
    <picture>
      <source media={TALL} srcSet={asset(`/board/${name}-tall.webp`)} />
      <img src={asset(`/board/${name}-wide.webp`)} alt="" draggable={false} decoding="async" />
    </picture>
  </Later>
);

/** Kid Faris: leans, blinks and cheers along with the game, and waves when someone says hi. */
function useKid(moving: boolean) {
  const el = useRef<HTMLButtonElement>(null);
  const cheerUntil = useRef(0);
  const waveUntil = useRef(0);
  const waveTimer = useRef(0);

  const pose = useCallback((p: Pose) => {
    if (!el.current || el.current.dataset.pose === p) return;
    el.current.dataset.pose = p;
    el.current.style.setProperty("--f", String(kidFrames.indexOf(p)));
  }, []);

  useEffect(() => {
    if (!moving) return;
    let lean: Pose = "play", nextLean = 0, nextBlink = performance.now() + 1_500, blinkUntil = 0;
    const timer = window.setInterval(() => {
      const t = performance.now();
      if (t > nextLean) {
        lean = (["play", "left", "play", "right"] as const)[Math.floor(Math.random() * 4)]!;
        nextLean = t + 500 + Math.random() * 1_100;
      }
      if (t > nextBlink) {
        blinkUntil = t + 140;
        nextBlink = t + 2_200 + Math.random() * 2_600;
      }
      pose(t < waveUntil.current ? "wave" : t < cheerUntil.current ? "jump" : t < blinkUntil ? "blink" : lean);
    }, 70);
    return () => window.clearInterval(timer);
  }, [moving, pose]);
  useEffect(() => () => window.clearTimeout(waveTimer.current), []);

  const cheer = useCallback(() => {
    cheerUntil.current = performance.now() + 620;
  }, []);
  const wave = useCallback(() => {
    waveUntil.current = performance.now() + 2_000;
    pose("wave");
    window.clearTimeout(waveTimer.current);
    waveTimer.current = window.setTimeout(() => pose("play"), 2_050);
  }, [pose]);
  return { el, cheer, wave };
}

/** The live picture on the monitor, bent onto the drawn screen. */
function Screen({ moving, onCheer }: { moving: boolean; onCheer: () => void }) {
  const reduced = useReducedMotionPreference();
  const holder = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<ReturnType<typeof createAttract> | null>(null);

  useLayoutEffect(() => {
    const el = holder.current, pc = el?.parentElement;
    if (!el || !pc) return;
    const fit = () => {
      const art = window.matchMedia(TALL).matches ? tall : wide;
      const [px, py, pw] = art.pc as Box, u = pc.clientWidth / pw;
      const [a, b, c, d] = art.screen.map(([x, y]) => [(x! - px) * u, (y! - py) * u] as Point) as [Point, Point, Point, Point];
      el.style.transform = `matrix3d(${quadMatrix(160, 120, [a, b, c, d]).join(",")})`;
      el.style.visibility = "visible";
    };
    const size = new ResizeObserver(fit);
    size.observe(pc);
    return () => size.disconnect();
  }, []);

  useEffect(() => {
    if (!canvas.current) return;
    const g = createAttract(canvas.current, { still: reduced, onCheer });
    game.current = g;
    return () => g.pause();
  }, [reduced, onCheer]);
  useEffect(() => {
    if (moving) game.current?.resume();
    else game.current?.pause();
  }, [moving, reduced]);

  return (
    <span ref={holder} className="p-screen" aria-hidden="true">
      <canvas ref={canvas} width={160} height={120} />
    </span>
  );
}

export function PlayRoom({ show, awake, onPc, onBoard }: { show: boolean; awake: boolean; onPc: () => void; onBoard: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  const reduced = useReducedMotionPreference();
  const moving = awake && !reduced;
  const { el: kid, cheer, wave } = useKid(moving);
  const { said, say, hush } = useBubble();
  const line = useRef(0);
  const [sw, sh] = artSize("toboard");

  const greet = () => {
    playSound("hop");
    wave();
    say(kidLines[line.current++ % kidLines.length]!, { x: wide.kid[0]! + 205, y: wide.kid[1]! + 62, flip: false }, { x: tall.kid[0]! + 116, y: tall.kid[1]! + 30, flip: false });
  };

  return (
    <section id="play" tabIndex={-1} aria-label="Play room" className="b-view p-view" data-stop="play" data-moving={moving}>
      <div className="b-stage">
        <div className="p-at" style={place([-wide.stage[0]!, -wide.stage[1]!, ...wide.size], [-tall.stage[0]!, -tall.stage[1]!, ...tall.size])}>
          <Art name="play" show={show} />
        </div>
        <span className="p-at p-fan" aria-hidden="true" style={place([25, 192, 197, 190], null)} />

        <a href="#board" className="b-item p-sign" style={place([44, 66, 126], [14, 22, 96])} onClick={onBoard} aria-label="Back to the board">
          <Image src={asset("/board/toboard.webp")} alt="" width={sw} height={sh} unoptimized draggable={false} />
        </a>
        {playSpots.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-label={s.label}
            data-spot={s.id}
            className={`p-at p-spot${s.wide ? "" : " p-tall-only"}${s.tall ? "" : " b-wide-only"}`}
            style={place(s.wide, s.tall)}
            onClick={() => say(s.text, beside(s.wide, 1040), beside(s.tall, 225))}
          />
        ))}

        <button ref={kid} type="button" data-spot="kid" aria-label="Kid Faris, playing a game" className="p-at p-kid" style={place(wide.kid, tall.kid)} onClick={greet}>
          <Art name="kid" show={show} />
        </button>
        <button
          type="button"
          data-spot="pc"
          aria-label="Retro PC: pick a game"
          aria-haspopup="dialog"
          className="p-at p-pc"
          style={place(wide.pc, tall.pc)}
          onClick={() => {
            hush();
            onPc();
          }}
        >
          <Art name="pc" show={show} />
          <Screen moving={moving} onCheer={cheer} />
        </button>
        <span className="p-at p-glow" aria-hidden="true" style={place([690, 40, 680, 600], [40, 310, 420, 380])} />
      </div>
      <div className="p-post" aria-hidden="true" />
      <div className="b-dim" aria-hidden="true" />
      <Bubble said={said} />
    </section>
  );
}
