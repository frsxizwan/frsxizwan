"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { playSound, stopSound } from "@/lib/sound";

const KEY = "faris-studio:rang";
const WAIT = 10_000;
const LENGTH = 7_600;

/**
 * The phone rings once per visitor, ten seconds after their first tap or key press.
 * It stops when answered, when a dialog is open, when the tab is hidden, and by itself after four rings.
 */
export function useRing({ busy, enabled }: { busy: boolean; enabled: boolean }) {
  const [ringing, setRinging] = useState(false);
  const isBusy = useRef(busy);

  const stop = useCallback(() => {
    stopSound("ring");
    setRinging(false);
  }, []);

  useEffect(() => {
    isBusy.current = busy;
  }, [busy]);

  useEffect(() => {
    if (!enabled) return;
    try {
      if (window.localStorage.getItem(KEY)) return;
    } catch {
      return;
    }
    let timer = 0;
    const ring = () => {
      if (isBusy.current || document.hidden) {
        timer = window.setTimeout(ring, 2_000);
        return;
      }
      try {
        window.localStorage.setItem(KEY, "1");
      } catch {
        /* rings again next visit */
      }
      playSound("ring", { loop: true });
      setRinging(true);
      timer = window.setTimeout(stop, LENGTH);
    };
    const arm = () => {
      window.removeEventListener("pointerdown", arm);
      window.removeEventListener("keydown", arm);
      timer = window.setTimeout(ring, WAIT);
    };
    window.addEventListener("pointerdown", arm);
    window.addEventListener("keydown", arm);
    window.addEventListener("blur", stop);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", arm);
      window.removeEventListener("keydown", arm);
      window.removeEventListener("blur", stop);
      stopSound("ring");
    };
  }, [enabled, stop]);

  return { ringing: ringing && !busy, stop };
}
