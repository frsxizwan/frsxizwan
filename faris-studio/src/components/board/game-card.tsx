"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { startOf, systems, type ArcadeGame, type System } from "@/content/arcade";
import { GameBox } from "./game-box";
import { asset } from "@/lib/asset";

/** Where the console's buttons are on a keyboard. */
const keys: Record<System, string> = {
  nes: "X and Z for the buttons",
  snes: "X, Z, S and A for the buttons",
  gb: "X and Z for the buttons",
  gba: "X and Z for the buttons",
  segaMD: "S, X and Z for A, B and C",
  segaMS: "X and Z for the buttons",
  segaGG: "X and Z for the buttons",
  n64: "T, F, G and H for the stick, X and S for A and B",
  psx: "X, Z, S and A for the buttons",
};

const facts = (g: ArcadeGame) =>
  (
    [
      ["Developer", g.developer],
      ["Publisher", g.publisher],
      ["Released", g.released],
      ["Genre", g.genre],
      ["Platforms", g.platforms ?? (g.system && systems[g.system])],
    ] as const
  ).filter(([, value]) => value);

/** Sends the address of this page to the phone's share sheet, or copies it. */
function Share({ title }: { title: string }) {
  const [said, setSaid] = useState("");
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
      setSaid("Link copied");
    } catch (e) {
      // closing the share sheet is not a failure
      if (!(e instanceof DOMException && e.name === "AbortError")) setSaid("Copy the link from the address bar");
    }
  };
  return (
    <>
      <span role="status" className="g-said">{said}</span>
      <button type="button" className="g-small" aria-label={`Share ${title}`} onClick={share}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 10.7l7-4M8.5 13.3l7 4" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="5.5" r="3" /><circle cx="18" cy="18.5" r="3" /></svg>
      </button>
    </>
  );
}

/** One game taken off the shelf: the box to turn around, how to play it, pictures and facts. */
export function GameCard({ game, focusPlay, onPlay, onBack }: { game: ArcadeGame; focusPlay: boolean; onPlay: (src: string) => void; onBack: () => void }) {
  const card = useRef<HTMLElement>(null);
  const play = useRef<HTMLButtonElement>(null);
  const photos = useRef<HTMLUListElement>(null);
  const start = startOf(game);
  // on the card twice, and the width of the glass shows one of them
  const credit = game.credit ? (
    <p className="g-credit">
      Made by {game.credit.by}.{" "}
      {game.credit.licence ? (
        <>
          Shared under <a href={game.credit.licence.href} target="_blank" rel="noopener noreferrer">{game.credit.licence.name}<span className="sr-only"> (opens in a new tab)</span></a>.{" "}
        </>
      ) : null}
      <a href={game.credit.href} target="_blank" rel="noopener noreferrer">Support them on their page<span className="sr-only"> (opens in a new tab)</span></a>
    </p>
  ) : null;

  useEffect(() => {
    // back from playing: ready for another go. Otherwise start reading at the top.
    (focusPlay ? play.current : card.current)?.focus({ preventScroll: !focusPlay });
  }, [focusPlay]);

  return (
    <article ref={card} tabIndex={-1} className="g-card" aria-label={game.title}>
      <div className="g-tools">
        <Share title={game.title} />
        <button type="button" className="g-small" aria-label="Back to the shelf" onClick={onBack}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
        </button>
      </div>
      <div className="g-show">
        <GameBox game={game} />
        {game.photos?.length ? (
          <button type="button" className="g-jump" onClick={() => photos.current?.scrollIntoView({ block: "start" })}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4" /><circle cx="15.5" cy="8.5" r="1.5" /></svg>
            Photos
          </button>
        ) : null}
        {credit}
      </div>
      <div className="g-about">
        <h2>{game.title}</h2>
        {start?.on === "monitor" ? (
          <button ref={play} type="button" className="g-play" onClick={() => onPlay(start.src)}>{start.own ? "Play your own copy" : "Play"}</button>
        ) : start ? (
          <a className="g-play" href={start.src} target="_blank" rel="noopener noreferrer">Play<span className="sr-only"> {game.title} (opens in a new tab)</span></a>
        ) : null}
        {start?.on === "monitor" && start.own ? (
          <p className="g-hint">
            {game.from ? (
              <>
                The game file comes from its maker: <a href={game.from} target="_blank" rel="noopener noreferrer">download it on their page<span className="sr-only"> (opens in a new tab)</span></a>, then press Play here and choose it. It stays on your device.
              </>
            ) : (
              "This one is not mine to give away. If you own it, choose your game file: it stays on your device."
            )}
          </p>
        ) : null}
        {game.system ? <p className="g-hint g-keys">Arrow keys to move, {keys[game.system]}, Enter to start. On a phone, buttons appear on the screen.</p> : null}
        {game.note ? <p className="g-hint">{game.note}</p> : null}
        {credit}
        {start ? null : <p className="g-hint">Only on my shelf, not playable here.</p>}
      </div>
      <dl className="g-facts">
        {facts(game).map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <section className="g-synopsis">
        <h3>Synopsis</h3>
        <p>{game.synopsis}</p>
      </section>
      {game.photos?.length ? (
        <ul ref={photos} className="g-photos">
          {game.photos.map((p) => (
            <li key={p.src}><Image src={asset(p.src)} alt={p.alt} width={720} height={540} unoptimized /></li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
