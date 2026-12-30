"use client";

import { setReducedMotion, useReducedMotionPreference } from "@/lib/motion-preference";

export function MotionToggle() {
  const reduced = useReducedMotionPreference();
  return (
    <button type="button" className="switch" aria-pressed={reduced} onClick={() => setReducedMotion(!reduced)}>
      Reduce motion
    </button>
  );
}
