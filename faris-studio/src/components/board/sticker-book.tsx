"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { note, stickerFile, stickerSource, stickerGroups, stickers, type Sticker } from "@/content/stickers";
import { asset } from "@/lib/asset";
import { playSound } from "@/lib/sound";
import { useDialogPage } from "@/lib/use-hash-dialog";
import { SizedPicture, SPARE } from "./sized-picture";

const byId = new Map(stickers.map((s) => [s.id as string, s]));
const beside = (sticker: Sticker, by: number) => stickers[(stickers.indexOf(sticker) + by + stickers.length) % stickers.length]!;

/** The album: every sticker, page by page. */
function Album({ last, onPick }: { last: string; onPick: (sticker: Sticker) => void }) {
  return (
    <div className="s-album" data-panel>
      <h2 className="d-title"><span>My stickers</span></h2>
      <p>{note.text}</p>
      {stickerGroups.map((g) => (
        <section key={g.title} aria-label={g.title}>
          <h3>{g.title}</h3>
          <ul>
            {g.stickers.map(([id, name]) => {
              const s = byId.get(id)!;
              return (
                <li key={id}>
                  <button type="button" aria-label={name} autoFocus={id === last} data-sticker={id} onClick={() => onPick(s)}>
                    <Image src={asset(stickerFile(id, true))} alt="" width={s.size[0]} height={s.size[1]} unoptimized loading="lazy" draggable={false} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

const Arrow = ({ back = false }: { back?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={back ? "M15 4 7 12l8 8" : "m9 4 8 8-8 8"} /></svg>
);

/**
 * As large as the wood allows, but never larger than the sticker is sharp. board.css does that with the height that is really
 * left; the sums here come close, and only choose which copy to fetch: on a phone on its side, on a phone, and on the rest.
 */
function Large({ sticker, ...img }: { sticker: Sticker; alt: string; onLoad?: () => void }) {
  const [w, h] = sticker.size, ratio = w / h, px = stickerSource(sticker.id)?.originalSize[0] ?? w;
  const fit = (width: string, height: string) => `calc(${SPARE} * min(${width}, ${ratio.toFixed(3)} * ${height}, ${px}px))`;
  const sizes = [
    `(max-height: 560px) and (min-width: 600px) ${fit("50vw", "(100svh - 3.5rem)")}`,
    `(max-width: 599px) ${fit("100vw - 4.5rem", "(100svh - 22rem)")}`,
    fit("min(100vw - 4.5rem, 57rem)", "clamp(15rem, 58svh, 44rem)"),
  ].join(", ");
  return (
    <SizedPicture
      {...img}
      path={stickerFile(sticker.id)}
      sizes={sizes}
      width={w}
      height={h}
      style={{ "--ratio": ratio, "--px": `${px}px` } as CSSProperties}
    />
  );
}

/** One sticker, large, on the wood of the door it is stuck to. Leaf through with the buttons, the arrow keys or a swipe. */
function CloseUp({ sticker, onLeaf, onAll }: { sticker: Sticker; onLeaf: (to: Sticker) => void; onAll: () => void }) {
  const [loaded, setLoaded] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  // whoever opened this from a sticker or the album hears its name first
  useEffect(() => title.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
      e.preventDefault();
      onLeaf(beside(sticker, e.key === "ArrowRight" ? 1 : -1));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onLeaf, sticker]);

  const lift = (e: PointerEvent) => {
    const from = start.current;
    start.current = null;
    if (!from) return;
    const dx = e.clientX - from.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - from.y) * 1.5) onLeaf(beside(sticker, dx < 0 ? 1 : -1));
  };

  return (
    <div className="s-one" data-panel>
      <div
        className="s-wood"
        onPointerDown={(e) => (start.current = { x: e.clientX, y: e.clientY })}
        onPointerUp={lift}
        onPointerCancel={() => (start.current = null)}
      >
        <Large key={sticker.id} sticker={sticker} alt={`${sticker.name} sticker`} onLoad={() => setLoaded(sticker.id)} />
      </div>
      {/* the neighbours are fetched before anyone asks for them, but after the one people are waiting for */}
      {loaded === sticker.id ? <div hidden>{[1, -1].map((by) => <Large key={by} sticker={beside(sticker, by)} alt="" />)}</div> : null}
      <div className="s-label">
        <div>
          <h2 ref={title} tabIndex={-1} className="d-title"><span>{sticker.name}</span></h2>
          <p>{sticker.group}, {stickers.indexOf(sticker) + 1} of {stickers.length}</p>
          {stickerSource(sticker.id) && <p className="s-credit">{stickerSource(sticker.id)?.credit} · Personal collection; not endorsed or sponsored by the rights holder.</p>}
        </div>
        <div className="s-turn">
          <button type="button" aria-label="Previous sticker" onClick={() => onLeaf(beside(sticker, -1))}><Arrow back /></button>
          <button type="button" aria-label="Next sticker" onClick={() => onLeaf(beside(sticker, 1))}><Arrow /></button>
          <button type="button" className="d-tag" onClick={onAll}><span>All stickers</span></button>
        </div>
      </div>
    </div>
  );
}

export function StickerBook() {
  const { page, turn, swap, first } = useDialogPage();
  const sticker = byId.get(page);
  const [last, setLast] = useState("");
  /** Read out when leafing, because the focus then stays on the button. */
  const [heard, setHeard] = useState("");

  return (
    <>
      {sticker ? (
        <CloseUp
          sticker={sticker}
          onLeaf={(to) => {
            playSound("paper");
            setLast(to.id);
            setHeard(to.name);
            swap(to.id);
          }}
          onAll={() => {
            playSound("tap");
            setLast(sticker.id);
            first();
          }}
        />
      ) : (
        <Album
          last={last}
          onPick={(to) => {
            playSound("paper");
            setLast(to.id);
            setHeard("");
            turn(to.id);
          }}
        />
      )}
      <span className="sr-only" role="status">{heard}</span>
    </>
  );
}
