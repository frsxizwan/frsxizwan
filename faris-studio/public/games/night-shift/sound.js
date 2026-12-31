/** Small beeps, made on the spot. The switch is the same one as on the board. */
const KEY = "faris-studio:sound";
let ctx = null, on = true;
try {
  on = localStorage.getItem(KEY) !== "off";
} catch {
  /* no storage: sound is on for this visit */
}
export const soundOn = () => on;
export function setSound(to) {
  on = to;
  try {
    localStorage.setItem(KEY, to ? "on" : "off");
  } catch {
    /* lasts for this visit only */
  }
}
const TUNES = {
  line: [[1300, 0, 0.014, 0.012]],
  pick: [[620, 0, 0.05, 0.05]],
  caught: [[523, 0, 0.08, 0.07], [659, 0.08, 0.08, 0.07], [988, 0.16, 0.2, 0.07]],
  wrong: [[170, 0, 0.16, 0.08], [130, 0.14, 0.22, 0.08]],
  soon: [[440, 0, 0.07, 0.05], [392, 0.09, 0.1, 0.05]],
  missed: [[392, 0, 0.12, 0.08], [311, 0.12, 0.12, 0.08], [208, 0.24, 0.35, 0.08]],
  lamp: [[740, 0, 0.08, 0.04], [740, 0.16, 0.08, 0.04]],
  morning: [[392, 0, 0.16, 0.06], [494, 0.14, 0.16, 0.06], [587, 0.28, 0.16, 0.06], [784, 0.42, 0.5, 0.06]],
};
export function beep(name) {
  if (!on) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    for (const [hz, after, long, loud] of TUNES[name]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + after;
      o.type = "square";
      o.frequency.value = hz;
      g.gain.setValueAtTime(loud, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + long);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + long + 0.02);
    }
  } catch {
    /* no sound here; the game works without it */
  }
}
