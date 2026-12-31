"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { artSize } from "@/content/board";
import { CUPBOARD, doors, insideSpots, mirror, note, panel, stickerFile, stickersOn, type Box, type Side, type Sticker, type StickerId } from "@/content/stickers";
import { asset } from "@/lib/asset";
import { playSound } from "@/lib/sound";
import { Bubble, useBubble } from "./bubble";

/** Pictures that have to be there before the cover lifts, for people who come straight to the cupboard. */
export const cupboardPictures = ["panel", ...doors.map((d) => d.side)].map((n) => `/board/cupboard-${n}.webp`);

const place = ([x, y, w, h]: Box) => ({ "--x": x, "--y": y, "--w": w, "--h": h }) as CSSProperties;

/** The sticker itself is part of the door's picture. Its own cut-out only shows when the mouse or the keyboard is on it, coming loose. */
function OnDoor({ sticker, onOpen }: { sticker: Sticker; onOpen: (id: StickerId) => void }) {
  return (
    <button
      type="button"
      className="c-sticker"
      aria-label={`Sticker: ${sticker.name}`}
      aria-haspopup="dialog"
      data-sticker={sticker.id}
      style={{ ...place(sticker.hit), "--sx": sticker.box[0], "--sy": sticker.box[1], "--sw": sticker.box[2], "--sh": sticker.box[3], "--pic": `url("${asset(stickerFile(sticker.id, true))}")`, zIndex: sticker.layer } as CSSProperties}
      onClick={() => onOpen(sticker.id)}
    >
      <span aria-hidden="true" />
    </button>
  );
}

function Door({ door, show, onSticker, onAlbum, say }: { door: (typeof doors)[number]; show: boolean; onSticker: (id: StickerId) => void; onAlbum: () => void; say: (text: string, side: Side, box: Box) => void }) {
  const [open, setOpen] = useState(false);
  const handle = useRef<HTMLButtonElement>(null), shut = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);
  const { side, box } = door;

  const turn = (to: boolean) => {
    playSound(to ? "door" : "shut");
    moved.current = true;
    setOpen(to);
  };
  // the button that was used turns away with the door, so the focus goes to the one that undoes it
  useEffect(() => {
    if (moved.current) (open ? shut : handle).current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div className="c-door" data-side={side} data-open={open} style={place(box)}>
      <div id={`cupboard-${side}`} className="c-inside" inert={!open}>
        {show ? <Image src={asset(`/board/cupboard-inside-${side}.webp`)} alt="" width={box[2]} height={box[3]} unoptimized loading="lazy" draggable={false} /> : null}
        {insideSpots.filter((s) => s.side === side).map((s) => (
          <button
            key={s.id}
            type="button"
            className="c-at c-spot"
            aria-label={s.label}
            aria-haspopup={s.text ? undefined : "dialog"}
            data-spot={s.id}
            style={place(s.box)}
            onClick={() => (s.text ? say(s.text, side, s.box) : onAlbum())}
          />
        ))}
        <button ref={shut} type="button" className="c-shut" aria-label={`Close the ${door.label}`} style={place([door.handle[0], door.handle[1], 0, 0])} onClick={() => turn(false)}>
          <span>Close</span>
        </button>
      </div>
      <div className="c-leaf" data-hinge={door.hinge} inert={open}>
        <div className="c-front">
          {show ? <Image src={asset(`/board/cupboard-${side}.webp`)} alt="" width={artSize(`cupboard-${side}`)[0]} height={artSize(`cupboard-${side}`)[1]} unoptimized loading="lazy" draggable={false} /> : null}
          {side === "middle" ? <button type="button" className="c-at c-spot" aria-label={mirror.label} data-spot="mirror" style={place(mirror.box)} onClick={() => say(mirror.text, side, mirror.box)} /> : null}
          {stickersOn(side).map((s) => <OnDoor key={s.id} sticker={s} onOpen={onSticker} />)}
          {side === "right" ? (
            <div className="c-note">
              <h2>{note.title}</h2>
              <p>{note.text}</p>
              <p>{note.hint}</p>
            </div>
          ) : null}
          {door.lock ? <span className="c-lock" aria-hidden="true" style={place([...door.lock, 0, 0])} /> : null}
          <button ref={handle} type="button" className="c-handle" aria-label={`Open the ${door.label}`} aria-expanded={open} aria-controls={`cupboard-${side}`} style={place([...door.handle, 0, 0])} onClick={() => turn(true)}>
            <span aria-hidden="true" />
          </button>
        </div>
        <div className="c-back" aria-hidden="true" />
      </div>
    </div>
  );
}

interface CupboardProps {
  /** Pictures are fetched once the board is ready and there is time, or when somebody comes here. */
  show: boolean;
  onSticker: (id: StickerId) => void;
  onAlbum: () => void;
  onBoard: (e: MouseEvent<HTMLAnchorElement>) => void;
}

/** Faris's own cupboard, to the left of the board. Every sticker on it can be opened, and so can its three doors. */
export function Cupboard({ show, onSticker, onAlbum, onBoard }: CupboardProps) {
  const { said, say, hush } = useBubble();
  const [sw, sh] = artSize("toboard-right"), [pw, ph] = artSize("cupboard-panel");

  const speak = (text: string, side: Side, [x, y, w]: Box) => {
    const [dx, dy] = doors.find((d) => d.side === side)!.box, flip = side === "right";
    // on a phone a door is as wide as the screen, so the bubble starts near the edge it grows away from
    const at = (part: number) => ({ x: dx + x + w * (flip ? 1 - part : part), y: dy + y + 60, flip });
    say(text, at(0.6), at(0.2));
  };
  const open = (id: StickerId) => {
    hush();
    onSticker(id);
  };

  return (
    <section id="cupboard" tabIndex={-1} aria-label="Sticker cupboard" className="b-view c-view">
      <div className="b-wall" aria-hidden="true" />
      <div className="c-floor" aria-hidden="true" />
      {doors.map((d) => <span key={d.side} className="c-stop" data-stop="cupboard" data-door={d.side} style={place(d.box)} aria-hidden="true" />)}
      <div className="c-cup" style={{ "--w": CUPBOARD.width, "--h": CUPBOARD.height } as CSSProperties}>
        <div className="c-crown" aria-hidden="true" />
        <div className="c-at c-panel" style={place(panel)}>
          {show ? <Image src={asset("/board/cupboard-panel.webp")} alt="" width={pw} height={ph} unoptimized loading="lazy" draggable={false} /> : null}
          {stickersOn("panel").map((s) => <OnDoor key={s.id} sticker={s} onOpen={open} />)}
        </div>
        {doors.map((d) => (
          <Door
            key={d.side}
            door={d}
            show={show}
            say={speak}
            onSticker={open}
            onAlbum={() => {
              hush();
              onAlbum();
            }}
          />
        ))}
        <Bubble said={said} />
      </div>
      <div className="c-signs">
        <a href="#board" className="c-sign" data-item="toboard-right" aria-label="Back to the board" onClick={onBoard}>
          <Image src={asset("/board/toboard-right.webp")} alt="" width={sw} height={sh} unoptimized draggable={false} />
        </a>
      </div>
      <div className="b-dim" aria-hidden="true" />
    </section>
  );
}
