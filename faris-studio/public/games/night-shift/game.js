import { sound } from "./check.js";
import { NIGHTS, START, END, kindsOn, nightOf } from "./night.js";
import { LIMIT, WINDOW, detect, outside, risk } from "./rules.js";
import { drawSky } from "./sky.js";
import { beep, setSound, soundOn } from "./sound.js";

const $ = (id) => document.getElementById(id);
const app = $("app"), sky = $("sky"), feed = $("feed"), rows = $("rows"), says = $("says"), kinds = $("kinds"), card = $("card");
const LIVES = 3, BEST = "faris-studio:night-shift";
const still = (() => {
  try {
    const own = localStorage.getItem("faris-studio:motion");
    if (own) return own === "reduced";
  } catch {
    /* fall through to what the system says */
  }
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
})();
if (still) document.documentElement.dataset.still = "";

/** What a player can call out. `rule` is what the tool looks for, `first` is the first thing to do about it. */
const KINDS = {
  BRUTE_FORCE: { name: "Brute force", rule: "One address, one name, 5 wrong passwords in 5 minutes.", first: "Block the address.", not: "The wrong passwords are all for the same name." },
  PRIVILEGE_ESCALATION: { name: "Off limits", rule: "Somebody who is not an admin tries sudo, or a file with root, secure or passwords in its name.", first: "Take that computer off the network.", not: "It is about a file, not about logging in." },
  PASSWORD_SPRAY: { name: "Spraying", rule: "One address, many names, 5 wrong passwords in 5 minutes.", first: "Block the address, then check every name it tried.", not: "Look at the names. They are all different." },
  IMPOSSIBLE_TRAVEL: { name: "Two places", rule: "One person logs in from two addresses within 10 minutes.", first: "Log that person out everywhere and change the password.", not: "Look at the two addresses, and the time between them." },
  UNUSUAL_TIME: { name: "Night login", rule: "A person logs in between 02:00 and 06:00. Machines may.", first: "Call them. Was it really them?", not: "Look at the clock." },
};
const nameOf = (kind) => (kind === "BRUTE_FORCE_SUCCESS" ? "BRUTE_FORCE" : kind);
const DAYS = ["Monday", "Tuesday", "Wednesday"];

const el = (tag, cls, text) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, text === undefined ? {} : { textContent: text });
const clock = (time) => new Date(time).toISOString().slice(11, 16);
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const lasting = (ms) => (ms < 90_000 ? `${Math.round(ms / 1000)} seconds` : `${Math.round(ms / 60_000)} minutes`);

const game = { night: 0, seed: 0, slow: false, total: 0, caught: 0, planned: 0, results: [], perfect: true };
/** The shift that is going on; null between shifts. */
let shift = null;

/* ---------- The log ---------- */

function addRow(line) {
  const li = el("li"), b = el("button");
  b.type = "button";
  const what = el("span", `w${line.status === "failed" ? " bad" : ""}`, line.details);
  b.append(el("span", "t", clock(line.time)), el("span", "n", line.user), el("span", "a", line.admin && line.user !== "admin" ? "admin" : ""), el("span", "ip", line.ip), what);
  b.addEventListener("click", () => (shift?.picked === line ? putBack() : pick(line)));
  li.append(b);
  li.dataset.id = line.id;
  line.li = li;
  place(li);
}

function addNote(text, good) {
  place(el("li", `note ${good ? "good" : "ill"}`, text));
}

/** Rows stay where they are while the page fills, and then it jumps up in one go. So nothing moves away under a finger. */
function place(li) {
  const last = rows.lastElementChild, view = feed.getBoundingClientRect();
  const watching = !last || last.getBoundingClientRect().top < view.bottom + 4;
  rows.append(li);
  if (watching) shift.jump = true;
  settle();
}
function settle() {
  if (!shift?.jump || shift.finger || shift.picked) return;
  const last = rows.lastElementChild?.getBoundingClientRect(), view = feed.getBoundingClientRect();
  if (last && last.bottom > view.bottom) feed.scrollTop += last.bottom - view.bottom + view.height * 0.42;
  shift.jump = false;
}
feed.addEventListener("pointerdown", () => shift && (shift.finger = true));
for (const e of ["pointerup", "pointercancel"]) addEventListener(e, () => {
  if (!shift) return;
  shift.finger = false;
  setTimeout(settle, 60);
});

/* ---------- Looking closer ---------- */

/** What the tool can tell about a line. Only facts; the call is the player's. */
function facts(line) {
  const seen = shift.seen, from = outside(line.ip) ? "outside the office" : "a desk in the office";
  const wrong = (r) => r.event === "login" && r.status === "failed";
  if (wrong(line)) {
    const tries = seen.filter((r) => wrong(r) && r.ip === line.ip), newest = tries.at(-1).time, close = tries.filter((r) => newest - r.time <= WINDOW);
    const names = new Set(close.map((r) => r.user)).size;
    return `${line.ip} is ${from}. ${count(close.length, "wrong password")} for ${count(names, "name")}${close.length > 1 ? ` in ${lasting(newest - close[0].time)}` : ""}.`;
  }
  if (line.event === "login") {
    const other = seen.filter((r) => r !== line && r.user === line.user && r.event === "login" && r.status === "success").sort((a, b) => Math.abs(a.time - line.time) - Math.abs(b.time - line.time))[0];
    const who = /service|sync/.test(line.user) ? `${line.user} is a machine.` : `${line.ip} is ${from}.`;
    if (!other) return `${line.user} logged in at ${clock(line.time)}, once tonight. ${who}`;
    return `${line.user} also logged in from ${other.ip === line.ip ? "the same address" : other.ip}, ${lasting(Math.abs(other.time - line.time))} ${other.time < line.time ? "earlier" : "later"}. ${who}`;
  }
  return `${line.user} is ${line.admin ? "an admin" : /service|sync/.test(line.user) ? "a machine" : "not an admin"}, at ${from}.`;
}

function pick(line) {
  if (!shift || shift.over) return;
  clearMarks();
  shift.picked = line;
  line.li.classList.add("pick");
  for (const r of shift.seen) if (r !== line && (r.ip === line.ip || r.user === line.user)) r.li.classList.add("kin");
  tell(facts(line));
  beep("pick");
  buttons(true);
}
function clearMarks() {
  for (const li of rows.querySelectorAll(".pick, .kin")) li.classList.remove("pick", "kin");
}
function putBack() {
  if (!shift?.picked) return;
  clearMarks();
  shift.picked = null;
  buttons(false);
  tell("");
  settle();
}
function tell(text, tone = "") {
  says.className = tone;
  says.textContent = text || (shift?.seen.length < 6 ? "Tap a line that looks wrong. Then say what it is." : "");
  if (text) $("live").textContent = text;
}
function buttons(live) {
  for (const b of kinds.children) b.disabled = !live;
}

/* ---------- Making the call ---------- */

const lines = (alert) => alert.logs.map((l) => l.id);
function call(kind) {
  const line = shift?.picked;
  if (!line || shift.over) return;
  putBack();
  const open = line.attack ? shift.open.get(line.group) : null;
  if (line.attack && shift.closed.has(line.group)) return tell("That one is already dealt with.");
  if (open && open.kind === kind) return caught(open);
  if (open) {
    open.guesses++;
    beep("soon");
    return tell(`Something is wrong there, but it is not ${KINDS[kind].name.toLowerCase()}. ${KINDS[open.kind].not}`, "ill");
  }
  if (line.attack) {
    beep("soon");
    const tries = shift.seen.filter((r) => r.group === line.group).length;
    return tell(line.status === "failed" ? `Good eye, but it is early. ${count(tries, "wrong password")} so far, and the rule needs ${LIMIT}.` : "Good eye, but nothing has happened yet. Keep watching.");
  }
  shift.hearts--;
  shift.wrong++;
  hearts();
  beep("wrong");
  tell(`False alarm. ${line.why ?? `${line.user} was only doing what people do.`}`, "ill");
  shift.results.push({ good: false, title: `False alarm at ${clock(line.time)}`, text: line.why ?? `${line.user}: ${line.details}.` });
  if (shift.hearts <= 0) finish(false);
}

function close(entry) {
  shift.open.delete(entry.group);
  shift.closed.add(entry.group);
  shift.queue = shift.queue.filter((l) => l.group !== entry.group);
  lamp();
}

function caught(entry) {
  const quick = Math.max(0, (entry.due - shift.now) / shift.window), points = Math.round(entry.risk * (0.6 + 0.4 * quick) * 0.75 ** entry.guesses);
  close(entry);
  shift.score += points;
  shift.caught++;
  $("score").textContent = game.total + shift.score;
  for (const r of shift.seen) if (r.group === entry.group) r.li.classList.add("stopped");
  addNote(`${KINDS[entry.kind].name} stopped. +${points}`, true);
  tell(`That is it. ${KINDS[entry.kind].first}`, "good");
  beep("caught");
  shift.results.push({ good: true, title: `${KINDS[entry.kind].name}, caught at ${clock(entry.last)}`, text: `Risk ${entry.risk} of 100. ${KINDS[entry.kind].first}` });
}

function missed(entry) {
  close(entry);
  if (shift.picked?.group === entry.group) putBack();
  // now the log shows what happens when nobody looks
  let time = shift.seen.at(-1).time;
  const next = shift.queue[0]?.time ?? END;
  for (const l of shift.after.filter((x) => x.group === entry.group)) {
    const line = { ...l, id: 1000 + shift.seen.length, time: (time = Math.min(next, time + 9_000)) };
    shift.seen.push(line);
    addRow(line);
  }
  addNote(`They got in. It was ${KINDS[entry.kind].name.toLowerCase()}.`, false);
  shift.hearts--;
  hearts();
  tell(`Missed: ${KINDS[entry.kind].rule}`, "ill");
  beep("missed");
  shift.results.push({ good: false, title: `${KINDS[entry.kind].name}, missed at ${clock(entry.last)}`, text: KINDS[entry.kind].rule });
  if (shift.hearts <= 0) finish(false);
}

/* ---------- The shift ---------- */

function hearts() {
  const box = $("hearts");
  box.replaceChildren(...Array.from({ length: LIVES }, (_, i) => el("i", i < shift.hearts ? "" : "gone")));
  box.setAttribute("aria-label", `${count(Math.max(0, shift.hearts), "life", "lives")} left`);
}
function lamp() {
  const on = NIGHTS[game.night].lamp && shift.open.size > 0;
  if (on && $("lamp").hidden) beep("lamp");
  $("lamp").hidden = !on;
}

function begin() {
  const plan = NIGHTS[game.night], all = nightOf(game.night, game.seed, sound);
  rows.replaceChildren();
  feed.scrollTop = 0;
  shift = {
    queue: all.filter((l) => !l.after), after: all.filter((l) => l.after), count: all.filter((l) => !l.after).length, seen: [], open: new Map(), closed: new Set(),
    now: 0, next: 500, beat: plan.beat * (game.slow ? 1.7 : 1), window: plan.window * (game.slow ? 2.4 : 1),
    hearts: LIVES, score: 0, caught: 0, wrong: 0, results: [], picked: null, over: false, jump: false, finger: false, paused: false,
  };
  const known = kindsOn(game.night).map((k, i) => {
    const b = el("button");
    b.type = "button";
    b.append(el("kbd", "", `${i + 1}`), KINDS[k].name);
    b.addEventListener("click", () => call(k));
    return b;
  });
  const leave = el("button", "leave", "Leave it");
  leave.type = "button";
  leave.addEventListener("click", putBack);
  kinds.replaceChildren(...known, leave);
  buttons(false);
  hearts();
  lamp();
  $("score").textContent = game.total;
  $("clock").textContent = clock(START);
  show("play");
  tell("");
  $("pause").blur();
}

function step(ms) {
  const s = shift;
  if (!s || s.over || s.paused) return;
  // while somebody is looking closer the log waits, and the attackers get a bit slower too
  s.now += s.picked ? ms * 0.55 : ms;
  if (!s.picked && s.now >= s.next && s.queue.length) {
    const line = s.queue.shift();
    s.seen.push(line);
    addRow(line);
    beep("line");
    $("clock").textContent = clock(line.time);
    s.next = s.now + s.beat * (1 - 0.22 * (1 - s.queue.length / s.count));
    if (s.seen.length === 6 && !says.className) tell("");
    alarm();
  }
  for (const entry of [...s.open.values()]) {
    if (s.now >= entry.due) missed(entry);
    else if (NIGHTS[game.night].hint && !entry.hinted && entry.due - s.now < s.window * 0.55) {
      entry.hinted = true;
      s.seen.filter((l) => l.group === entry.group).at(-1).li.classList.add("hint");
    }
    if (s.over) return;
  }
  if (!s.queue.length && !s.open.size && s.now > s.next + 900) finish(true);
}

/** Runs the rules over everything on screen, the way SOC Sentinel does, and starts the clock on whatever they find. */
function alarm() {
  const alerts = detect(shift.seen.filter((l) => l.id < 1000));
  for (const a of alerts) {
    const { group, attack } = a.logs[0];
    if (!attack || shift.closed.has(group) || shift.open.has(group)) continue;
    shift.open.set(group, { group, kind: nameOf(a.kind), risk: risk(a, alerts), last: a.time, due: shift.now + shift.window, ids: lines(a), guesses: 0 });
  }
  lamp();
}

function finish(made) {
  const s = shift;
  s.over = true;
  game.results = s.results;
  setTimeout(() => {
    if (shift !== s) return;
    shift = null;
    if (made) {
      game.total += s.score;
      game.caught += s.caught;
      game.planned += NIGHTS[game.night].attacks.length;
      if (s.wrong || s.caught < NIGHTS[game.night].attacks.length) game.perfect = false;
    }
    morning(made, s);
  }, made ? 500 : 1400);
}

/* ---------- The cards in between ---------- */

function show(screen) {
  app.dataset.screen = screen;
  if (screen === "play") return;
  card.scrollTop = 0;
  card.focus({ preventScroll: true });
}
const go = (text, act) => {
  const b = el("button", "go", text);
  b.type = "button";
  b.addEventListener("click", act);
  return b;
};
const switcher = (text, on, act) => {
  const b = el("button", "plain", text);
  b.type = "button";
  b.setAttribute("aria-pressed", String(on()));
  b.addEventListener("click", () => {
    act();
    b.setAttribute("aria-pressed", String(on()));
  });
  return b;
};
const switches = () => [
  switcher("Take it slow", () => game.slow, () => (game.slow = !game.slow)),
  switcher("Sound", soundOn, () => (setSound(!soundOn()), beep("pick"))),
];
const row = (...what) => {
  const d = el("div", "row");
  d.append(...what);
  return d;
};
const item = (title, text, cls, more) => {
  const li = el("li", cls);
  li.append(el("b", "", title), more ? ` ${text}` : el("small", "", text));
  return li;
};
const tool = () => {
  const a = el("a", "plain", "Open the real tool");
  a.href = "/soc-sentinel";
  a.target = "_blank";
  a.rel = "noopener";
  return a;
};
const best = () => {
  try {
    return Number(localStorage.getItem(BEST)) || 0;
  } catch {
    return 0;
  }
};
const fresh = () => (game.seed = Math.floor(Math.random() * 1e6) + 1);

function title() {
  Object.assign(game, { night: 0, total: 0, caught: 0, planned: 0, perfect: true });
  const top = best();
  card.replaceChildren(
    el("h1", "", "Night Shift"),
    el("p", "", "It is eleven at night and you are the only one awake. Somebody is trying to break in. Find them in the log before six in the morning."),
    row(go("Start", () => (fresh(), brief())), ...switches()),
    el("p", "quiet", `Three nights, about four minutes.${top ? ` Your best is ${top}.` : ""}`),
  );
  show("title");
}

function brief() {
  const n = game.night, known = kindsOn(n), before = n ? kindsOn(n - 1) : [], fresh = known.filter((k) => !before.includes(k));
  const list = el("ul");
  list.append(...fresh.map((k) => item(KINDS[k].name, KINDS[k].rule, "new")));
  const words = [
    "Tap a line that looks wrong, then say what it is. Not everything odd is an attack, and three mistakes send you home. When the lamp comes on, something is going on.",
    "Two new tricks tonight. Yesterday's are still around, and people still forget their passwords.",
    "One more trick, and the lamp is broken. You only have your eyes tonight.",
  ][n];
  card.replaceChildren(el("h2", "", `Night ${n + 1}, ${DAYS[n]}`), el("p", "", words), list, row(go("Start the shift", begin), ...switches()));
  show("brief");
}

function morning(made, s) {
  const n = game.night, planned = NIGHTS[n].attacks.length;
  const list = el("ul");
  list.append(...s.results.map((r) => item(r.title, r.text, r.good ? "good" : "ill")));
  if (made) beep("morning");
  if (made && n === NIGHTS.length - 1) return end(list);
  card.replaceChildren(
    el("h2", "", made ? "06:00. The sun is up." : "Sent home early"),
    el("p", "", made ? `You caught ${s.caught} of ${planned}. ${s.caught === planned && !s.wrong ? "Nobody noticed a thing, and that is the best kind of night." : "Have some breakfast."} ${s.score} points.` : "Three mistakes in one night. The boss says sleep, then try again."),
    list,
    made ? row(go("Next night", () => (game.night++, brief()))) : row(go("Try this night again", () => (fresh(), begin())), ...switches()),
  );
  show("morning");
}

function end(list) {
  const top = best(), record = game.total > top;
  if (record) try {
    localStorage.setItem(BEST, String(game.total));
  } catch {
    /* the best score then lasts for this visit only */
  }
  const share = game.caught / game.planned;
  const medal = game.perfect ? "Owl of the month" : share >= 0.8 ? "Wide awake" : share >= 0.5 ? "Awake, mostly" : "Needs more kopi";
  card.replaceChildren(
    el("h2", "", medal),
    el("p", "", `Three nights, ${game.caught} of ${game.planned} attacks caught, ${game.total} points.${record ? " That is your best so far." : ` Your best is ${top}.`}`),
    el("p", "", "The rules you used tonight are real. They come from SOC Sentinel, a tool I built that reads logs like these by itself."),
    row(go("Play again", title), tool()),
    list,
  );
  show("end");
}

function pause(on) {
  if (!shift || shift.over || shift.paused === on) return;
  shift.paused = on;
  if (!on) return show("play");
  const list = el("ul");
  list.append(...kindsOn(game.night).map((k) => item(KINDS[k].name, KINDS[k].rule, "new")));
  card.replaceChildren(el("h2", "", "Paused"), row(go("Go on", () => pause(false)), switcher("Sound", soundOn, () => setSound(!soundOn()))), list);
  show("pause");
}
$("pause").addEventListener("click", () => pause(true));
document.addEventListener("visibilitychange", () => document.hidden && pause(true));

/* ---------- Keys ---------- */

addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (app.dataset.screen === "pause" && (e.key === "Escape" || e.key === "p")) return pause(false);
  if (app.dataset.screen !== "play" || !shift) return;
  const all = [...rows.querySelectorAll("button")], at = all.indexOf(document.activeElement);
  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
    e.preventDefault();
    const to = all[at < 0 ? all.length - 1 : Math.max(0, Math.min(all.length - 1, at + (e.key === "ArrowUp" ? -1 : 1)))];
    to?.focus({ preventScroll: true });
    to?.scrollIntoView({ block: "nearest" });
  } else if (/^[1-9]$/.test(e.key)) {
    const kind = kindsOn(game.night)[Number(e.key) - 1];
    if (kind) call(kind);
  } else if (e.key === "Escape") {
    if (shift.picked) putBack();
    else pause(true);
  } else if (e.key === "p") pause(true);
});

/* ---------- Time ---------- */

let before = performance.now(), drawn = -1e9;
function frame(t) {
  const ms = Math.min(120, t - before);
  before = t;
  step(ms);
  const screen = app.dataset.screen, large = screen === "title" || screen === "end";
  if (t - drawn > (still ? 1000 : 120)) {
    drawn = t;
    const line = shift?.seen.at(-1);
    const p = screen === "end" || screen === "morning" ? 1 : line ? Math.min(1, (line.time - START) / (END - START)) : 0;
    drawSky(sky, p, still ? 0 : t, large);
  }
  requestAnimationFrame(frame);
}
title();
requestAnimationFrame(frame);

// for the tests: what is open right now, and a way not to wait for the clock
window.nightShift = {
  open: () => [...(shift?.open.values() ?? [])].map(({ kind, ids }) => ({ kind, id: ids.at(-1) })),
  look: () => shift?.seen.find((l) => l.why)?.id,
  skip: (ms) => { for (let i = 0; i < ms; i += 50) step(50); },
  seed: (n) => (game.seed = n),
};
