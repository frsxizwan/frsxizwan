import { detect } from "./rules.js";
import { NIGHTS } from "./night.js";

/** True when the rules find exactly the planned attacks in a night: none missing, none too many, none under another name. */
export function sound(lines, n) {
  const seen = detect(lines.filter((l) => !l.after)), planned = [...NIGHTS[n].attacks].sort().join();
  return seen.map((a) => a.kind).sort().join() === planned && seen.every((a) => a.logs.every((l) => l.attack === a.kind && l.group === a.logs[0].group));
}
