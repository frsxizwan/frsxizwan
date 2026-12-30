"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { arcade, type ArcadeGame } from "@/content/arcade";
import { playSound } from "@/lib/sound";
import { useDialogPage } from "@/lib/use-hash-dialog";
import { Cover } from "./game-box";
import { GameCard } from "./game-card";

function Shelf({ last, onPick }: { last: string; onPick: (game: ArcadeGame) => void }) {
  return (
    <div className="g-shelf">
      <h2 className="sr-only">My game shelf</h2>
      <ul>
        {arcade.map((g) => (
          <li key={g.id}>
            <button type="button" aria-label={g.title} autoFocus={g.id === last} onClick={() => onPick(g)}>
              <Cover game={g} />
              <span className="g-tag" style={{ "--n": (g.short ?? g.title).length } as CSSProperties}>{g.short ?? g.title}</span>
            </button>
          </li>
        ))}
        <li className="g-soon"><span>More games soon</span></li>
      </ul>
    </div>
  );
}

/** The monitor, close up: a shelf with every game in src/content/arcade.ts. Take a box out, turn it around, play it right here. */
export function RetroPc() {
  const { page, turn, back } = useDialogPage();
  const game = arcade.find((g) => g.id === page);
  /** What is on the glass, and which game it belongs to: going back in the browser also switches it off. */
  const [running, setRunning] = useState<{ id: string; src: string } | null>(null);
  const [ejected, setEjected] = useState(false);
  const [last, setLast] = useState("");
  const frame = useRef<HTMLIFrameElement>(null);
  const on = running && running.id === game?.id ? running : null;

  useEffect(() => {
    if (on) frame.current?.focus();
  }, [on]);

  const pick = (g: ArcadeGame) => {
    playSound("paper");
    setLast(g.id);
    setRunning(null);
    setEjected(false);
    turn(g.id);
  };

  return (
    <div className="pc" data-panel>
      <div className="pc-case">
        <div className="pc-glass" data-running={on !== null}>
          {on && game ? (
            <iframe
              ref={frame}
              src={on.src}
              title={game.title}
              allow="autoplay; fullscreen; gamepad"
              // someone else's player may run, but may not send visitors away from this page or open windows
              sandbox={on.src.startsWith("https://") ? "allow-scripts allow-same-origin allow-pointer-lock" : undefined}
            />
          ) : game ? (
            <GameCard
              key={game.id}
              game={game}
              focusPlay={ejected}
              onBack={() => {
                playSound("tap");
                setLast(game.id);
                back();
              }}
              onPlay={(src) => {
                playSound("boot");
                setRunning({ id: game.id, src });
              }}
            />
          ) : (
            <Shelf last={last} onPick={pick} />
          )}
          <div className="pc-lines" aria-hidden="true" />
        </div>
        <div className="pc-chin">
          <span className="pc-badge">Faris 486</span>
          {on ? (
            <>
              <a href={on.src} target="_blank" rel="noopener noreferrer">Full size<span className="sr-only"> (opens in a new tab)</span></a>
              <button
                type="button"
                onClick={() => {
                  setEjected(true);
                  setRunning(null);
                }}
              >
                Eject
              </button>
            </>
          ) : null}
          <span className="pc-led" aria-hidden="true" />
        </div>
      </div>
      <div className="pc-foot" aria-hidden="true" />
    </div>
  );
}
