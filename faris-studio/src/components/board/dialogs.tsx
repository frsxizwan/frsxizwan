"use client";

import Image from "next/image";
import { useId, useLayoutEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { aboutCard, artPhotos, artSize, elsewhere, lifePhotos, me, showcases, startStory, workPhotos, type DialogId, type Photo, type Run, type Showcase } from "@/content/board";
import { site } from "@/content/site";
import { useReducedMotionPreference } from "@/lib/motion-preference";
import { playSound } from "@/lib/sound";
import { Tag } from "../tag";
import { RetroPc } from "./pc";
import { PixelPortrait } from "./pixel-portrait";
import { StickerBook } from "./sticker-book";
import { asset } from "@/lib/asset";

const EXIT = 280;

/** A native modal dialog: the browser handles focus, Escape and everything behind it. */
function Sheet({ id, label, onClose, children }: { id: DialogId; label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [leaving, setLeaving] = useState(false);
  const reduced = useReducedMotionPreference();

  // Layout effect: on the way out the dialog must close while still in the page, so focus returns to the pinned item.
  useLayoutEffect(() => {
    const el = ref.current, from = document.activeElement;
    if (el && !el.open) el.showModal();
    return () => {
      el?.close();
      // the back button can lead to an address with a view in it, and browsers then put the focus on that view a moment later
      if (from instanceof HTMLElement && from !== document.body)
        window.requestAnimationFrame(() => {
          if (document.activeElement?.classList.contains("b-view")) from.focus({ preventScroll: true });
        });
    };
  }, []);

  const leave = () => {
    if (leaving) return;
    if (reduced) return onClose();
    setLeaving(true);
    window.setTimeout(onClose, EXIT);
  };
  const outside = (e: MouseEvent<HTMLDialogElement>) => {
    if (!(e.target as HTMLElement).closest("[data-panel]")) leave();
  };

  return (
    <dialog
      ref={ref}
      aria-label={label}
      data-dialog={id}
      data-leaving={leaving}
      className="d"
      onClick={outside}
      onCancel={(e) => {
        e.preventDefault();
        leave();
      }}
    >
      <button type="button" className="d-close" aria-label="Close" onClick={leave} data-panel>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
      </button>
      <div className="d-stage">{children}</div>
    </dialog>
  );
}

const Rich = ({ runs }: { runs: Run[] }) => (
  <p>
    {runs.map((r, i) => (typeof r === "string" ? r : <strong key={i} className={`tone-${r[1]}`}>{r[0]}</strong>))}
  </p>
);

function ProjectDialog({ item }: { item: Showcase }) {
  const { image } = item;
  return (
    <div className="d-pair">
      <figure className="d-polaroid" data-panel>
        <Image src={asset(image.src)} alt={image.alt} width={image.width} height={image.height} unoptimized loading="eager" />
        <figcaption className="d-hand">{item.caption}</figcaption>
      </figure>
      <div className="d-paper" data-panel>
        <p className="d-kind">{item.kind}</p>
        <h2 className="d-title"><span>{item.title}</span></h2>
        {item.body.map((runs, i) => <Rich key={i} runs={runs} />)}
        <div className="d-actions">
          {item.links.map((l) => <Tag key={l.href} href={l.href} quiet={!l.primary}>{l.label}</Tag>)}
        </div>
      </div>
    </div>
  );
}

function PlayerCard() {
  const [flipped, setFlipped] = useState(false);
  return (
    <button
      type="button"
      className="d-card"
      aria-pressed={flipped}
      aria-label={flipped ? "Player card, showing the photo. Flip back to the drawing" : "Player card, showing a drawing of Faris. Flip to the photo it came from"}
      onClick={() => {
        playSound("paper");
        setFlipped((v) => !v);
      }}
    >
      <span className="d-card-inner">
        <Image src={asset("/photos/avatar.webp")} alt="" width={640} height={960} unoptimized loading="eager" />
        <Image src={asset("/photos/avatar-real.webp")} alt="" width={640} height={960} unoptimized loading="eager" className="d-card-back" />
      </span>
    </button>
  );
}

function MeDialog({ go }: { go: (id: DialogId) => void }) {
  return (
    <div className="d-pair d-me">
      <div data-panel><PixelPortrait /></div>
      <div className="d-paper" data-panel>
        <h2 className="d-title"><span>{me.greeting}</span></h2>
        <p className="d-hire">{site.openTo}</p>
        <dl className="d-lines">
          {me.lines.map((l) => (
            <div key={l.title}>
              <dt>{l.title}</dt>
              <dd>{l.text}</dd>
            </div>
          ))}
        </dl>
        <div className="d-actions">
          <button type="button" className="d-tag" onClick={() => go("life")}><span>See my photos</span></button>
          <button type="button" className="d-tag d-tag-quiet" onClick={() => go("contact")}><span>Say hi</span></button>
        </div>
        <PlayerCard />
      </div>
    </div>
  );
}

function AboutDialog({ go }: { go: (id: DialogId) => void }) {
  return (
    <div className="d-paper d-about" data-panel>
      <h2 className="d-title"><span>{aboutCard.title}</span></h2>
      {aboutCard.body.map((runs, i) => <Rich key={i} runs={runs} />)}
      <ul className="d-roles">
        {site.roles.map((r) => <li key={r}>{r}</li>)}
      </ul>
      <div className="d-actions">
        <button type="button" className="d-tag" onClick={() => go("start")}><span>How I started</span></button>
        <button type="button" className="d-tag d-tag-quiet" onClick={() => go("art")}><span>See my art</span></button>
        {site.resumePdf ? <Tag href={site.resumePdf} quiet>Resume</Tag> : null}
        <Tag href="/everything" quiet>Everything</Tag>
      </div>
    </div>
  );
}

function Clip({ photo }: { photo: Photo }) {
  const reduced = useReducedMotionPreference();
  return (
    <video src={asset(photo.video!)} poster={asset(photo.src)} aria-label={photo.alt} width={800} height={1000} muted loop playsInline autoPlay={!reduced} controls={reduced} preload="metadata" />
  );
}

function Gallery({ title, photos }: { title: string; photos: Photo[] }) {
  return (
    <div className="d-gallery">
      <h2 className="d-title" data-panel><span>{title}</span></h2>
      <ul tabIndex={0} aria-label={`${title}: photos`}>
        {photos.map((p) => (
          <li key={p.src} data-landscape={p.size && p.size[0] > p.size[1] ? true : undefined}>
            <figure className="d-polaroid" data-panel>
              {p.video ? <Clip photo={p} /> : <Image src={asset(p.src)} alt={p.alt} width={p.size?.[0] ?? 800} height={p.size?.[1] ?? 1000} unoptimized />}
              <figcaption>{p.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StartDialog({ go }: { go: (id: DialogId) => void }) {
  const { photo, lines, title } = startStory;
  return (
    <div className="d-pair">
      <figure className="d-polaroid" data-panel>
        <Image src={asset(photo.src)} alt={photo.alt} width={photo.size![0]} height={photo.size![1]} unoptimized loading="eager" />
        <figcaption className="d-hand">{photo.caption}</figcaption>
      </figure>
      <div className="d-paper" data-panel>
        <h2 className="d-title"><span>{title}</span></h2>
        <dl className="d-lines">
          {lines.map((l) => (
            <div key={l.title}>
              <dt>{l.title}</dt>
              <dd>{l.text}</dd>
            </div>
          ))}
        </dl>
        <div className="d-actions">
          <button type="button" className="d-tag" onClick={() => go("pc")}><span>Play a game</span></button>
          <button type="button" className="d-tag d-tag-quiet" onClick={() => go("art")}><span>See my art</span></button>
        </div>
      </div>
    </div>
  );
}

function LinksDialog() {
  return (
    <div className="d-tear" data-panel>
      <h2 className="d-hand">Find me on</h2>
      <ul>
        {elsewhere.map((l) => {
          const mail = l.href.startsWith("mailto:");
          return (
            <li key={l.label}>
              <a href={l.href} {...(mail ? {} : { target: "_blank", rel: "noopener noreferrer" })}>
                <strong>{l.label}</strong>
                <span>{l.detail}</span>
                {mail ? null : <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ContactDialog() {
  const field = useId();
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const [w, h] = artSize("handset");
  const send = (e: FormEvent) => {
    e.preventDefault();
    window.location.href = `mailto:${site.links.email}?subject=${encodeURIComponent("Hi Faris")}&body=${encodeURIComponent(text.trim())}`;
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.links.email);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="d-contact">
      <Image src={asset("/board/handset.webp")} alt="" width={w} height={h} unoptimized loading="eager" className="d-handset" />
      <div className="d-talk">
        <form className="d-bubble" onSubmit={send} data-panel>
          <h2 className="d-title"><span>Contact me</span></h2>
          <p className="d-hire">{site.openTo}</p>
          <label htmlFor={field}>Got an idea, a job or just a hello?</label>
          <textarea id={field} rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Hey Faris, I saw your board and..." required />
          <button type="submit" className="d-tag"><span>Write the email</span></button>
          <p className="d-note">Opens your email app with this message ready to send.</p>
        </form>
        <div className="d-bubble d-bubble-dark" data-panel>
          <p>
            Or write to me at <a href={`mailto:${site.links.email}`} data-testid="email-link">{site.links.email}</a>
          </p>
          <button type="button" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
          <span className="sr-only" role="status">{copied ? "Email address copied" : ""}</span>
        </div>
      </div>
    </div>
  );
}

export function BoardDialog({ id, onClose, go }: { id: DialogId; onClose: () => void; go: (id: DialogId) => void }) {
  const project = showcases.find((s) => s.id === id);
  if (project) return <Sheet id={id} label={project.title} onClose={onClose}><ProjectDialog item={project} /></Sheet>;
  if (id === "me") return <Sheet id={id} label="About Faris" onClose={onClose}><MeDialog go={go} /></Sheet>;
  if (id === "about") return <Sheet id={id} label={aboutCard.title} onClose={onClose}><AboutDialog go={go} /></Sheet>;
  if (id === "work") return <Sheet id={id} label="At work" onClose={onClose}><Gallery title="At work" photos={workPhotos} /></Sheet>;
  if (id === "life") return <Sheet id={id} label="Off the clock" onClose={onClose}><Gallery title="Off the clock" photos={lifePhotos} /></Sheet>;
  if (id === "art") return <Sheet id={id} label="My art" onClose={onClose}><Gallery title="My art" photos={artPhotos} /></Sheet>;
  if (id === "start") return <Sheet id={id} label={startStory.title} onClose={onClose}><StartDialog go={go} /></Sheet>;
  if (id === "links") return <Sheet id={id} label="Find me on" onClose={onClose}><LinksDialog /></Sheet>;
  if (id === "pc") return <Sheet id={id} label="Retro PC: my game shelf" onClose={onClose}><RetroPc /></Sheet>;
  if (id === "stickers") return <Sheet id={id} label="My stickers" onClose={onClose}><StickerBook /></Sheet>;
  return <Sheet id="contact" label="Contact me" onClose={onClose}><ContactDialog /></Sheet>;
}
