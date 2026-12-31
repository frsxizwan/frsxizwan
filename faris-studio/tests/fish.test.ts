import { afterEach, describe, expect, it, vi } from "vitest";
import { createFish } from "@/components/board/fish";

/** Runs the fish on a made-up screen and clock, and counts the food pellets it still draws. */
function bowl() {
  let now = 0, step: FrameRequestCallback | null = null, pellets = 0;
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => ((step = f), 1));
  vi.stubGlobal("cancelAnimationFrame", () => (step = null));
  vi.spyOn(performance, "now").mockImplementation(() => now);
  const ctx = new Proxy({} as Record<string, unknown>, {
    get: (own, key: string) => own[key] ?? (key === "fillRect" ? () => (pellets += 1) : () => undefined),
    set: (own, key: string, value) => ((own[key] = value), true),
  });
  const fish = createFish({ width: 220, height: 196, getContext: () => ctx } as unknown as HTMLCanvasElement, { still: false });
  fish.resume();
  const swim = (seconds: number) => {
    for (let i = 0; i < seconds * 60; i++) {
      now += 1000 / 60;
      pellets = 0;
      step?.(now);
    }
    return pellets;
  };
  return { fish, swim };
}

describe("the fish", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("draws food while there is some", () => {
    const { fish, swim } = bowl();
    fish.feed(150);
    expect(swim(0.05)).toBe(1);
  });

  it("finds food wherever it falls, also right above its back", () => {
    const hungry: string[] = [];
    for (const wait of [0.2, 1, 2.3, 4, 6.5, 9]) {
      for (let x = 46; x <= 154; x += 4) {
        const { fish, swim } = bowl();
        swim(wait);
        fish.feed(x);
        if (swim(7)) hungry.push(`food at ${x} after ${wait}s`);
      }
    }
    expect(hungry).toEqual([]);
  });
});
