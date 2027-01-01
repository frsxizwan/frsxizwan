"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { artSize, boardItems, type BoardItem, type DialogId } from "@/content/board";
import { site } from "@/content/site";
import { useReducedMotionPreference } from "@/lib/motion-preference";
import { playSound, setSoundOn, useSoundOn } from "@/lib/sound";
import { useHashDialog } from "@/lib/use-hash-dialog";
import { hashOf, useRooms, viewOf, type View } from "@/lib/use-rooms";
import { useSpareTime } from "@/lib/use-spare-time";
import { MotionToggle } from "../motion-toggle";
import { Bowl } from "./bowl";
import { Bubble, useBubble, type Spot } from "./bubble";
import { Cupboard } from "./cupboard";
import { BoardDialog } from "./dialogs";
import { PlayRoom, playPictures } from "./play-room";
import { useRing } from "./use-ring";
import { asset } from "@/lib/asset";

type Stage = "wait" | "dim" | "lit";
type Pin = Pick<BoardItem, "art" | "wide" | "tall">;

/** Speech bubble position: beside the item, turned inwards near the right edge. */
function beside({ art, wide, tall }: Pin): [Spot, Spot] {
  const [iw, ih] = artSize(art);
  const at = (p: BoardItem["wide"], limit: number) => {
    if (!p) return { x: 0, y: 0, flip: false };
    const [x, y, w] = p, flip = x + w > limit;
    return { x: x + w * (flip ? 0.3 : 0.7), y: y + ((w * ih) / iw) * 0.45, flip };
  };
  return [at(wide, 1000), at(tall, 200)];
}

interface PinnedProps {
  item: BoardItem;
  onOpen: (id: DialogId) => void;
  onQuip: (item: BoardItem, text: string) => void;
  onPlay: (e: MouseEvent<HTMLAnchorElement>) => void;
}

function Pinned({ item, onOpen, onQuip, onPlay }: PinnedProps) {
  const [w, h] = artSize(item.art);
  const { action, wide, tall } = item;
  const cls = `b-item${item.late ? " b-late" : ""}${tall ? "" : " b-wide-only"}${wide ? "" : " b-tall-only"}`;
  const style = {
    "--x": wide?.[0] ?? 0, "--y": wide?.[1] ?? 0, "--w": wide?.[2] ?? 0,
    "--mx": tall?.[0] ?? 0, "--my": tall?.[1] ?? 0, "--mw": tall?.[2] ?? 0,
    "--r": `${item.rotate ?? 0}deg`, zIndex: item.z ?? 1,
  } as CSSProperties;
  // what is only on the other board is never shown here, and a lazy picture that is not shown is not downloaded
  const img = <Image src={asset(`/board/${item.art}.webp`)} alt="" width={w} height={h} unoptimized loading={wide && tall ? "eager" : "lazy"} fetchPriority={item.late ? "low" : "auto"} draggable={false} />;

  if (action.type === "none") return <span aria-hidden="true" className={cls} style={style}>{img}</span>;
  if (action.type === "room") return <a href="#play" aria-label={item.label} className={cls} style={style} data-item={item.art} onClick={onPlay}>{img}</a>;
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
  const { said, say: speak, hush } = useBubble();
  const { current, open, close } = useHashDialog();
  const { pan, view, between, atCupboard, go, settle, panProps } = useRooms(reduced);
  const near = useSpareTime(stage === "lit", view !== "board" || between);
  /** The cupboard is the heaviest thing here, so it is only fetched for people who go there, from the moment they reach for its sign. */
  const [wanted, setWanted] = useState(false);
  if (atCupboard && !wanted) setWanted(true);
  const reach = () => setWanted(true);
  const { ringing, stop } = useRing({ busy: current !== null || view !== "board", enabled: stage === "lit" && !reduced });

  // 1. blank  2. the room in shade  3. the sun comes in
  useEffect(() => {
    let dead = false;
    const timers: number[] = [];
    const wait = (ms: number) => new Promise<void>((ok) => timers.push(window.setTimeout(ok, ms)));
    // only what people land on has to be ready, and only what they can see of it; the rest loads behind it
    const first = viewOf(window.location.hash) ?? "board";
    const onScreen = (i: HTMLImageElement) => [...i.getClientRects()].some((r) => r.right > 0 && r.left < window.innerWidth);
    const pictures = async (): Promise<HTMLImageElement[]> => {
      if (first === "play") return playPictures().map((src) => Object.assign(new window.Image(), { src: asset(src) }));
      if (first === "board") return [...(room.current?.querySelectorAll<HTMLImageElement>("#board img") ?? [])].filter((i) => i.getClientRects().length);
      // the cupboard's are put in the page as soon as the scroller stands in front of it
      for (;;) {
        const found = [...(room.current?.querySelectorAll<HTMLImageElement>("#cupboard :is(.c-panel, .c-front) img") ?? [])];
        if (found.length || dead) return found.filter(onScreen);
        await wait(16);
      }
    };
    const ready = (some: HTMLImageElement[]) => Promise.all(some.map((i) => i.decode().catch(() => undefined)));
    // what pops up with the light has until then
    const pops = (i: HTMLImageElement) => i.closest(".b-late") !== null;
    const all = pictures(), early = all.then((some) => ready(some.filter((i) => !pops(i)))), late = all.then((some) => ready(some.filter(pops)));
    // the blank wall is only held for people whose page was there at once
    const enough = wait(5_000);
    void (async () => {
      await Promise.race([Promise.all([early, reduced ? late : wait(Math.max(0, 750 - performance.now()))]), enough]);
      if (dead) return;
      if (!reduced) {
        setStage("dim");
        await Promise.all([wait(1_050), Promise.race([late, enough])]);
      }
      if (!dead) setStage("lit");
    })();
    return () => {
      dead = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [reduced]);

  const say = useCallback((item: Pin, text: string) => speak(text, ...beside(item)), [speak]);

  const show = useCallback(
    (id: DialogId, page?: string) => {
      stop();
      playSound(id === "contact" ? "pickup" : id === "pc" ? "boot" : "paper");
      hush();
      settle();
      open(id, page);
    },
    [hush, open, settle, stop],
  );

  /** Signs and the GAMES note are plain links, so they also work before the script has loaded. */
  const walk = useCallback(
    (to: View) => (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      stop();
      playSound("tap");
      go(to);
    },
    [go, stop],
  );

  const onFed = useCallback(
    (times: number) => {
      const text = times === 1 ? "Nom." : times === 4 ? "One more." : times === 7 ? "He's full." : null;
      if (text) say({ art: "bowl-back", wide: [1150, 588, 212], tall: [262, 704, 116] }, text);
    },
    [say],
  );

  const [pw, ph] = artSize("phone"), [cw, ch] = artSize("contact");
  const [bw, bh] = artSize("board-wide"), [tw, th] = artSize("board-tall"), [sw, sh] = artSize("toplay"), [lw, lh] = artSize("tostickers");

  return (
    <div ref={room} className="b-room" data-stage={stage} data-view={view} data-between={between} data-cupboard={wanted}>
      <main id="main" ref={pan} tabIndex={-1} className="b-pan" {...panProps}>
        <h1 className="sr-only">
          {site.name}: {site.roles.join(", ")}
        </h1>
        <section id="board" tabIndex={-1} aria-label="Pinboard" className="b-view" data-stop="board" data-moving={view === "board" || between}>
          <div className="b-wall" aria-hidden="true" />
          <div className="b-stage">
            <div className="b-desk" aria-hidden="true" />
            <picture>
              <source media="(max-aspect-ratio: 1/1)" srcSet={asset("/board/board-tall.webp")} width={tw} height={th} />
              <img src={asset("/board/board-wide.webp")} alt="" width={bw} height={bh} fetchPriority="high" className="b-board" />
            </picture>
            {boardItems.map((item, i) => (
              <Pinned key={`${item.art}-${i}`} item={item} onOpen={show} onQuip={say} onPlay={walk("play")} />
            ))}
            <button type="button" className="b-phone b-late" data-ringing={ringing} aria-label="Contact me" aria-haspopup="dialog" onClick={() => show("contact")}>
              <Image src={asset("/board/phone.webp")} alt="" width={pw} height={ph} unoptimized loading="eager" fetchPriority="low" />
              <Image src={asset("/board/contact.webp")} alt="" width={cw} height={ch} unoptimized loading="eager" fetchPriority="low" className="b-phone-note" />
            </button>
            <Bowl paused={current !== null || (view !== "board" && !between)} onFed={onFed} />
            <a href="#play" className="b-item b-late b-toplay" data-item="toplay" aria-label="To the play room" onClick={walk("play")} style={{ "--x": 1300, "--y": 236, "--w": 130, "--mx": 285, "--my": 654, "--mw": 98, zIndex: 9 } as CSSProperties}>
              <Image src={asset("/board/toplay.webp")} alt="" width={sw} height={sh} unoptimized loading="eager" fetchPriority="low" draggable={false} />
            </a>
            <a href="#cupboard" className="b-item b-late b-tostickers" data-item="tostickers" aria-label="To my sticker cupboard" onClick={walk("cupboard")} onPointerEnter={reach} onFocus={reach} style={{ "--x": 26, "--y": 378, "--w": 130, "--mx": 8, "--my": 652, "--mw": 98, zIndex: 9 } as CSSProperties}>
              <Image src={asset("/board/tostickers.webp")} alt="" width={lw} height={lh} unoptimized loading="eager" fetchPriority="low" draggable={false} />
            </a>
          </div>
          <div className="b-leaf" aria-hidden="true"><div /></div>
          <div className="b-dim" aria-hidden="true" />
          <div className="b-light" aria-hidden="true" />
          <Bubble said={said} />
        </section>
        <PlayRoom show={near} awake={stage === "lit" && current === null && (view === "play" || between)} onPc={() => show("pc")} onBoard={walk("board")} />
        {/* last in the page and first on screen: the board stays the first thing people meet */}
        <Cupboard fetch={wanted ? "all" : near ? "blur" : "nothing"} onSticker={(id) => show("stickers", id)} onAlbum={() => show("stickers")} onBoard={walk("board")} />
      </main>
      <div className="b-over">
        <footer className="b-foot">
          <p>© {site.copyrightYear} All Rights Reserved</p>
          <div>
            <button type="button" className="switch" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}>Sound</button>
            <MotionToggle />
          </div>
        </footer>
      </div>
      <div className="b-cover" aria-hidden="true"><p>© {site.copyrightYear} All Rights Reserved</p></div>
      {current ? <BoardDialog key={current} id={current} onClose={() => close(hashOf(view))} go={(id) => show(id)} /> : null}
    </div>
  );
}
