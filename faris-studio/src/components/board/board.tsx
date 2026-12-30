"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { artSize, boardItems, type BoardItem, type DialogId } from "@/content/board";
import { site } from "@/content/site";
import { useReducedMotionPreference } from "@/lib/motion-preference";
import { playSound, setSoundOn, useSoundOn } from "@/lib/sound";
import { useHashDialog } from "@/lib/use-hash-dialog";
import { MotionToggle } from "../motion-toggle";
import { Bowl } from "./bowl";
import { BoardDialog } from "./dialogs";
import { useRing } from "./use-ring";

type Stage = "wait" | "dim" | "lit";
interface Bubble {
  key: number;
  text: string;
  style: CSSProperties;
  flip: { wide: boolean; tall: boolean };
}

/** Speech bubble position: beside the item, turned inwards near the right edge. */
function bubbleFor(item: Pick<BoardItem, "art" | "wide" | "tall">, text: string, key: number): Bubble {
  const [iw, ih] = artSize(item.art);
  const at = (p: BoardItem["wide"], limit: number) => {
    if (!p) return { x: 0, y: 0, flip: false };
    const [x, y, w] = p, flip = x + w > limit;
    return { x: x + w * (flip ? 0.3 : 0.7), y: y + ((w * ih) / iw) * 0.45, flip };
  };
  const wide = at(item.wide, 1000), tall = at(item.tall, 200);
  return { key, text, flip: { wide: wide.flip, tall: tall.flip }, style: { "--x": wide.x, "--y": wide.y, "--mx": tall.x, "--my": tall.y } as CSSProperties };
}

function Pinned({ item, onOpen, onQuip }: { item: BoardItem; onOpen: (id: DialogId) => void; onQuip: (item: BoardItem, text: string) => void }) {
  const [w, h] = artSize(item.art);
  const { action, wide, tall } = item;
  const cls = `b-item${item.late ? " b-late" : ""}${tall ? "" : " b-wide-only"}`;
  const style = {
    "--x": wide?.[0] ?? 0, "--y": wide?.[1] ?? 0, "--w": wide?.[2] ?? 0,
    "--mx": tall?.[0] ?? 0, "--my": tall?.[1] ?? 0, "--mw": tall?.[2] ?? 0,
    "--r": `${item.rotate ?? 0}deg`, zIndex: item.z ?? 1,
  } as CSSProperties;
  const img = <Image src={`/board/${item.art}.webp`} alt="" width={w} height={h} unoptimized loading="eager" draggable={false} />;

  if (action.type === "none") return <span aria-hidden="true" className={cls} style={style}>{img}</span>;
  if (action.type === "link")
    return action.external ? (
      <a href={action.href} target="_blank" rel="noopener noreferrer" aria-label={`${item.label}, opens in a new tab`} className={cls} style={style} data-item={item.art}>{img}</a>
    ) : (
      <Link href={action.href} aria-label={item.label} className={cls} style={style} data-item={item.art}>{img}</Link>
    );
  return (
    <button
      type="button"
      aria-label={item.label}
      aria-haspopup={action.type === "dialog" ? "dialog" : undefined}
      className={cls}
      style={style}
      data-item={item.art}
      onClick={() => (action.type === "dialog" ? onOpen(action.id) : onQuip(item, action.text))}
    >
      {img}
    </button>
  );
}

export function Board() {
  const reduced = useReducedMotionPreference();
  const soundOn = useSoundOn();
  const room = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage>("wait");
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const bubbleTimer = useRef(0);
  const { current, open, close } = useHashDialog();
  const { ringing, stop } = useRing({ busy: current !== null, enabled: stage === "lit" && !reduced });

  // 1. blank  2. the room in shade  3. the sun comes in
  useEffect(() => {
    let dead = false;
    const timers: number[] = [];
    const wait = (ms: number) => new Promise<void>((ok) => timers.push(window.setTimeout(ok, ms)));
    const images = [...(room.current?.querySelectorAll("img") ?? [])].map((i) => i.decode().catch(() => undefined));
    const settled = Promise.race([Promise.all([...images, reduced ? undefined : wait(450)]), wait(5_000)]);
    void settled.then(async () => {
      if (dead) return;
      if (!reduced) {
        setStage("dim");
        await wait(1_050);
      }
      if (!dead) setStage("lit");
    });
    return () => {
      dead = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [reduced]);

  const say = useCallback((item: Pick<BoardItem, "art" | "wide" | "tall">, text: string) => {
    window.clearTimeout(bubbleTimer.current);
    setBubble((b) => bubbleFor(item, text, (b?.key ?? 0) + 1));
    bubbleTimer.current = window.setTimeout(() => setBubble(null), 2_200);
  }, []);
  useEffect(() => () => window.clearTimeout(bubbleTimer.current), []);

  const show = useCallback(
    (id: DialogId) => {
      stop();
      playSound(id === "contact" ? "pickup" : "paper");
      setBubble(null);
      open(id);
    },
    [open, stop],
  );

  const onFed = useCallback(
    (times: number) => {
      const text = times === 1 ? "Nom." : times === 4 ? "One more." : times === 7 ? "He's full." : null;
      if (text) say({ art: "bowl-back", wide: [1150, 588, 212], tall: [262, 704, 116] }, text);
    },
    [say],
  );

  const [pw, ph] = artSize("phone"), [cw, ch] = artSize("contact");
  const [bw, bh] = artSize("board-wide"), [tw, th] = artSize("board-tall");

  return (
    <div ref={room} className="b-room" data-stage={stage}>
      <div className="b-wall" aria-hidden="true" />
      <main id="main" tabIndex={-1} className="b-stage">
        <h1 className="sr-only">
          {site.name}: {site.roles.join(", ")}
        </h1>
        <div className="b-desk" aria-hidden="true" />
        <Image src="/board/board-wide.webp" alt="" width={bw} height={bh} unoptimized loading="eager" className="b-board b-board-wide" />
        <Image src="/board/board-tall.webp" alt="" width={tw} height={th} unoptimized loading="eager" className="b-board b-board-tall" />
        {boardItems.map((item, i) => (
          <Pinned key={`${item.art}-${i}`} item={item} onOpen={show} onQuip={say} />
        ))}
        <button type="button" className="b-phone b-late" data-ringing={ringing} aria-label="Contact me" aria-haspopup="dialog" onClick={() => show("contact")}>
          <Image src="/board/phone.webp" alt="" width={pw} height={ph} unoptimized loading="eager" />
          <Image src="/board/contact.webp" alt="" width={cw} height={ch} unoptimized loading="eager" className="b-phone-note" />
        </button>
        <Bowl paused={current !== null} onFed={onFed} />
      </main>
      <div className="b-leaf" aria-hidden="true"><div /></div>
      <div className="b-dim" aria-hidden="true" />
      <div className="b-light" aria-hidden="true" />
      <div className="b-over">
        {bubble ? (
          <span key={bubble.key} aria-hidden="true" className="b-bubble" data-flip={bubble.flip.wide} data-flip-tall={bubble.flip.tall} style={bubble.style}>
            <span>{bubble.text}</span>
          </span>
        ) : null}
        <span className="sr-only" role="status">{bubble?.text ?? ""}</span>
        <footer className="b-foot">
          <p>© {new Date().getFullYear()} All Rights Reserved</p>
          <div>
            <button type="button" className="switch" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}>Sound</button>
            <MotionToggle />
          </div>
        </footer>
      </div>
      <div className="b-cover" aria-hidden="true"><p>© {new Date().getFullYear()} All Rights Reserved</p></div>
      {current ? <BoardDialog key={current} id={current} onClose={close} go={show} /> : null}
    </div>
  );
}
