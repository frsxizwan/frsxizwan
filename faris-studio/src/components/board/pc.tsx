"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { arcade, drives, runsInside, type ArcadeGame } from "@/content/arcade";
import { playSound } from "@/lib/sound";

const Floppy = () => (
  <svg viewBox="0 0 16 12" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="#0b1c2c" d="M0 0h16v12H0z" />
    <path fill="#3fb0a4" d="M3 1h9v1h1v9H3z" />
    <path fill="#dff7ea" d="M5 1h5v3H5zM5 6h6v4H5z" />
    <path fill="#0b1c2c" d="M8 1h1v2H8zM6 7h4v1H6zM6 9h3v0H6z" />
  </svg>
);

/** The monitor, close up. Lists every game in src/content/arcade.ts; games in public/games/ run right here on the glass. */
export function RetroPc() {
  const [seen, setSeen] = useState<ArcadeGame | undefined>(arcade[0]);
  const [running, setRunning] = useState<ArcadeGame | null>(null);
  /** The game that was just ejected gets the focus back. */
  const [last, setLast] = useState<string | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const empty = Math.max(0, drives - arcade.length);

  useEffect(() => {
    frame.current?.focus();
  }, [running]);

  const start = (game: ArcadeGame) => {
    playSound("boot");
    setLast(game.id);
    setRunning(game);
  };

  return (
    <div className="pc" data-panel>
      <div className="pc-case">
        <div className="pc-glass" data-running={running !== null}>
          {running ? (
            <iframe ref={frame} src={running.href} title={running.title} allow="autoplay; fullscreen; gamepad" />
          ) : (
            <div className="pc-menu">
              <h2>Pick a game</h2>
              <div className="pc-seen" aria-hidden="true">
                {seen?.picture ? <Image key={seen.id} src={seen.picture} alt="" width={128} height={96} unoptimized loading="eager" /> : <Floppy />}
                <p>{seen?.blurb}</p>
              </div>
              <ol>
                {arcade.map((g) => {
                  const watch = { onPointerEnter: () => setSeen(g), onFocus: () => setSeen(g) };
                  const row = (
                    <>
                      <strong>{g.title}</strong>
                      <span className="sr-only">. {g.blurb}</span>
                    </>
                  );
                  return (
                    <li key={g.id}>
                      {runsInside(g) ? (
                        <button type="button" autoFocus={g.id === last} {...watch} onClick={() => start(g)}>{row}</button>
                      ) : (
                        <a href={g.href} target="_blank" rel="noopener noreferrer" {...watch}>
                          {row}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      )}
                    </li>
                  );
                })}
                {Array.from({ length: empty }, (_, i) => <li key={`empty-${i}`} className="pc-empty">Insert disk</li>)}
              </ol>
              <p className="pc-tip">More games coming soon<span className="pc-caret" aria-hidden="true" /></p>
            </div>
          )}
          <div className="pc-lines" aria-hidden="true" />
        </div>
        <div className="pc-chin">
          <span className="pc-badge">Faris 486</span>
          {running ? (
            <>
              <a href={running.href} target="_blank" rel="noopener noreferrer">Full size<span className="sr-only"> (opens in a new tab)</span></a>
              <button type="button" onClick={() => setRunning(null)}>Eject</button>
            </>
          ) : null}
          <span className="pc-led" aria-hidden="true" />
        </div>
      </div>
      <div className="pc-foot" aria-hidden="true" />
    </div>
  );
}
