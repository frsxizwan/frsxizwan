import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import expected from "./fixtures/soc-sentinel-alerts.json";
// @ts-expect-error -- plain browser modules, shared with the game as they are
import { sound } from "../public/games/night-shift/check.js";
// @ts-expect-error -- see above
import { END, NIGHTS, START, kindsOn, nightOf } from "../public/games/night-shift/night.js";
// @ts-expect-error -- see above
import { detect, risk } from "../public/games/night-shift/rules.js";

interface Line { id: number; time: number; user: string; ip: string; event: string; status: string; details: string; admin: boolean; group: number; attack: string | null; after?: boolean; why?: string }
interface Alert { kind: string; actor: string | null; ip: string; time: number; logs: Line[] }

describe("Night Shift", () => {
  it("uses the rules and scores of SOC Sentinel: same day of logs, same alerts", () => {
    const [, ...rows] = readFileSync(join(__dirname, "fixtures/soc-sentinel-day.csv"), "utf8").trim().split(/\r?\n/);
    const records = rows
      .map((row, i) => {
        const [time, user, ip, event, status, ...rest] = row.split(","), admin = rest.pop()!;
        return { id: i + 1, time: Date.parse(time!), user, ip, event, status, details: rest.join(",").replace(/^"|"$/g, ""), admin: /^(true|1)$/i.test(admin.trim()) };
      })
      .sort((a, b) => a.time - b.time);
    const alerts: Alert[] = detect(records);
    const seen = alerts.map((a) => ({ category: a.kind, actor: a.actor ?? "MULTIPLE_ACCOUNTS", ip: a.ip, score: risk(a, alerts), logs: a.logs.map((l) => l.id) }));
    const byScore = (a: { score: number; logs: number[] }, b: { score: number; logs: number[] }) => b.score - a.score || a.logs[0]! - b.logs[0]!;
    const wanted = expected.map(({ category, actor, ip, score, logs }) => ({ category, actor, ip, score, logs }));
    expect(seen.sort(byScore)).toEqual(wanted.sort(byScore));
  });

  it("teaches at most two new rules a night, and all of them by the last", () => {
    expect(NIGHTS.map((_: unknown, n: number) => kindsOn(n).length)).toEqual([2, 4, 5]);
  });

  for (const n of [0, 1, 2])
    it(`night ${n + 1}: 300 different nights hold exactly the planned attacks, and nothing that only looks like one counts`, () => {
      const plan = NIGHTS[n];
      for (let seed = 1; seed <= 300; seed++) {
        const lines: Line[] = nightOf(n, seed, sound);
        expect(sound(lines, n), `seed ${seed}`).toBe(true);
        expect(lines.every((l, i) => l.id === i + 1 && l.time >= START && l.time < END && (i === 0 || l.time >= lines[i - 1]!.time)), `order, seed ${seed}`).toBe(true);
        // a false alarm can always be explained, and nobody asks for a reason that is not there
        expect(lines.filter((l) => l.group && !l.attack).every((l) => l.why), `reasons, seed ${seed}`).toBe(true);
        expect(new Set(lines.filter((l) => l.attack).map((l) => l.group)).size).toBe(plan.attacks.length);
      }
    });

  it("is the same night for the same seed, and another one for the next", () => {
    expect(nightOf(2, 7, sound)).toEqual(nightOf(2, 7, sound));
    expect(nightOf(2, 7, sound)).not.toEqual(nightOf(2, 8, sound));
  });

  it("rarely has to write a night twice", () => {
    let thrown = 0;
    for (let seed = 1; seed <= 200; seed++) for (const n of [0, 1, 2]) nightOf(n, seed, (lines: Line[], k: number) => sound(lines, k) || (thrown++, false));
    expect(thrown / 600).toBeLessThan(0.5);
  });
});
