"use client";

import { useSyncExternalStore } from "react";
import { asset } from "@/lib/asset";

/** Sound effects: small files, quarter volume, one on/off switch that is remembered. */
export type SoundName = "ring" | "pickup" | "tap" | "paper" | "reveal" | "boot" | "hop" | "door" | "shut";

const KEY = "faris-studio:sound";
const VOLUME = 0.25;
const cache = new Map<SoundName, HTMLAudioElement>();
const listeners = new Set<() => void>();

const read = () => {
  try {
    return window.localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
};

const element = (name: SoundName) => {
  let el = cache.get(name);
  if (!el) {
    el = new Audio(asset(`/audio/${name}.mp3`));
    el.volume = VOLUME;
    cache.set(name, el);
  }
  return el;
};

export function playSound(name: SoundName, { loop = false } = {}) {
  if (!read()) return;
  const el = element(name);
  el.loop = loop;
  el.currentTime = 0;
  // Browsers refuse audio before the first tap or key press; that is fine, the page works without it.
  void el.play().catch(() => undefined);
}

export function stopSound(name: SoundName) {
  const el = cache.get(name);
  if (!el) return;
  el.pause();
  el.currentTime = 0;
}

export function setSoundOn(on: boolean) {
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* storage unavailable: the switch then lasts for this visit only */
  }
  if (!on) for (const name of cache.keys()) stopSound(name);
  listeners.forEach((l) => l());
}

export function useSoundOn() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => true,
  );
}
