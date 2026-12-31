/** Writes the log of a night: what people normally do, the attacks, and the things that only look like one. */
const MIN = 60_000;
/** 23:00 in the evening. The date does not matter, the hour does. */
export const START = Date.UTC(2026, 6, 1, 23), END = START + 7 * 60 * MIN;
const TWO = START + 180 * MIN;

export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PEOPLE = ["aina", "hafiz", "mei.ling", "kumar", "siti", "daniel", "priya", "boon", "farah", "jason"];
const ADMINS = ["rosnah", "victor"];
const MACHINES = ["backup_service", "mail_service", "clock_sync"];
const home = Object.fromEntries([...PEOPLE, ...ADMINS, ...MACHINES].map((n, i) => [n, `192.168.10.${21 + i * 7}`]));
const isAdmin = (n) => ADMINS.includes(n) || n === "admin";

/** Things that happen every night. */
const CALM = [
  "opened nasi_lemak_recipe.pdf", "printed 40 pages, again", "opened q3_plan.xlsx", "saved holiday_photos.zip", "opened cat_video.mp4", "renamed final.doc to final_final.doc",
  "opened lunch_order.txt", "saved karaoke_list.txt", "opened durian_season.jpg", "opened team_photo.png", "saved slides_v9.pptx", "opened meeting_notes.txt",
];
const LATE = ["copied 1,204 files to the backup", "sent the 3 a.m. report", "checked the disks, all fine", "set the clock right by 0.2 seconds", "deleted 312 old emails"];
const GRAB = ["sudo cat /etc/shadow", "open passwords.xlsx", "sudo rm audit.log", "open root_keys.txt", "copy secure_payroll.db"];
const ADMIN_WORK = ["ran sudo apt update", "ran sudo restart printer", "opened passwords.xlsx", "ran sudo df -h"];

/** What each night brings. `look` are the ones that only look like an attack. */
export const NIGHTS = [
  { attacks: ["BRUTE_FORCE", "PRIVILEGE_ESCALATION", "BRUTE_FORCE"], look: ["forgot", "admin"], calm: 17, beat: 1450, window: 15_000, lamp: true, hint: true },
  { attacks: ["PASSWORD_SPRAY", "IMPOSSIBLE_TRAVEL", "BRUTE_FORCE", "PASSWORD_SPRAY"], look: ["forgot", "drive", "admin", "forgot"], calm: 19, beat: 1250, window: 13_000, lamp: true, hint: false },
  { attacks: ["IMPOSSIBLE_TRAVEL", "BRUTE_FORCE", "UNUSUAL_TIME", "PASSWORD_SPRAY", "PRIVILEGE_ESCALATION", "UNUSUAL_TIME"], look: ["forgot", "drive", "machine", "slow", "admin"], calm: 22, beat: 1080, window: 11_000, lamp: false, hint: false },
];

/** The rules a player knows on night `n`: the ones that night and the nights before can bring. */
export const kindsOn = (n) => [...new Set(NIGHTS.slice(0, n + 1).flatMap((x) => x.attacks))];

function write(n, rnd) {
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const between = (a, b) => a + rnd() * (b - a);
  const plan = NIGHTS[n], lines = [], free = [...PEOPLE].sort(() => rnd() - 0.5), used = new Set();
  /** Somebody who has nothing else going on tonight, so two stories never mix. */
  const someone = () => free.pop() ?? pick(PEOPLE);
  const stranger = () => {
    let ip;
    do ip = `${pick(["203.0.113", "198.51.100", "192.0.2"])}.${Math.floor(between(3, 250))}`; while (used.has(ip));
    used.add(ip);
    return ip;
  };
  let group = 0;
  const say = (time, user, ip, event, status, details, more = {}) => lines.push({ time: Math.round(time), user, ip, event, status, details, admin: isAdmin(user), ...more });
  const login = (time, user, ip, ok, more) => say(time, user, ip, "login", ok ? "success" : "failed", ok ? "logged in" : "wrong password", more);
  const file = (time, user, details, more) => say(time, user, more?.ip ?? home[user], "file_access", "success", details, more);

  // one slot each, in turn, so that they never overlap; what may only happen late goes last
  const late = (k) => (k === "UNUSUAL_TIME" || k === "machine" ? 1 : 0), early = (k) => (k === "IMPOSSIBLE_TRAVEL" || k === "drive" || k === "forgot" ? 1 : 0);
  const jobs = [...plan.attacks.map((k) => ({ k, attack: true })), ...plan.look.map((k) => ({ k, attack: false }))]
    .map((j) => ({ ...j, order: rnd() + late(j.k) * 2 - early(j.k) }))
    .sort((a, b) => a.order - b.order);
  const first = jobs.filter((j) => !late(j.k)), last = jobs.filter((j) => late(j.k));
  const eve = jobs.filter((j) => early(j.k)).length;
  const slot = (list, i, from, to) => from + ((i + between(0.1, 0.35)) * (to - from)) / list.length;
  const at = (j) => {
    if (late(j.k)) return slot(last, last.indexOf(j), TWO + 95 * MIN, END - 30 * MIN);
    const i = first.indexOf(j);
    // people only log in before two; whatever needs no login can go on after that
    return i < eve ? slot(first.slice(0, eve), i, START + 12 * MIN, TWO - 20 * MIN) : slot(first.slice(eve), i - eve, TWO - 8 * MIN, last.length ? TWO + 90 * MIN : END - 50 * MIN);
  };

  for (const job of jobs) {
    const g = ++group, t = at(job), tag = { group: g, attack: job.attack ? job.k : null };
    const spread = (count, gap) => Array.from({ length: count }, (_, i) => t + i * gap + between(0, gap * 0.5));
    if (job.k === "BRUTE_FORCE") {
      const ip = stranger(), user = rnd() < 0.5 ? "admin" : someone();
      spread(8, 24_000).forEach((x) => login(x, user, ip, false, tag));
      login(t + 215_000, user, ip, true, { ...tag, after: true });
      file(t + 230_000, user, "copied everything in /customers", { ...tag, ip, after: true });
    } else if (job.k === "PASSWORD_SPRAY") {
      const ip = stranger(), names = [...PEOPLE, ...ADMINS].sort(() => rnd() - 0.5).slice(0, 8);
      spread(8, 24_000).forEach((x, i) => login(x, names[i], ip, false, tag));
      login(t + 215_000, names[0], ip, true, { ...tag, after: true });
      file(t + 230_000, names[0], "emailed the staff list to a stranger", { ...tag, ip, after: true });
    } else if (job.k === "IMPOSSIBLE_TRAVEL") {
      const user = someone(), ip = stranger();
      login(t, user, home[user], true, tag);
      login(t + between(3.5, 8.5) * MIN, user, ip, true, tag);
      file(t + 10 * MIN, user, "downloaded customer_list.xlsx", { ...tag, ip, after: true });
    } else if (job.k === "PRIVILEGE_ESCALATION") {
      const user = someone(), what = pick(GRAB);
      say(t, user, home[user], "command_execution", "failed", `tried to ${what}`, tag);
      file(t + 4 * MIN, user, "found another way to the same file", { ...tag, after: true });
    } else if (job.k === "UNUSUAL_TIME") {
      const user = someone(), ip = stranger();
      login(t, user, ip, true, tag);
      file(t + 5 * MIN, user, "downloaded payroll.xlsx", { ...tag, ip, after: true });
    } else if (job.k === "forgot") {
      const user = someone(), tries = 2 + Math.floor(rnd() * 3);
      const why = { ...tag, why: `${user} forgot the password, and then remembered it. That was ${tries} wrong ones, and the rule needs 5.` };
      Array.from({ length: tries }, (_, i) => login(t + i * 22_000, user, home[user], false, why));
      login(t + tries * 22_000 + 9_000, user, home[user], true, why);
    } else if (job.k === "slow") {
      // five and more, but never five within five minutes. Late at night, so the last one does not get in
      const user = someone(), why = { ...tag, why: `${user} got it wrong 5 times, but slowly. The rule needs 5 in 5 minutes.` };
      for (let i = 0; i < 5; i++) login(t + i * 95_000, user, home[user], false, why);
    } else if (job.k === "drive") {
      const user = someone(), gap = Math.round(between(24, 32));
      const why = { ...tag, why: `${user} left the office and logged in from home ${gap} minutes later. That is a normal drive.` };
      login(t, user, home[user], true, why);
      login(t + gap * MIN, user, stranger(), true, why);
    } else if (job.k === "admin") {
      const user = pick(ADMINS), why = { ...tag, why: `${user} is an admin, and this is the job.` };
      say(t, user, home[user], "command_execution", "success", pick(ADMIN_WORK), why);
    } else if (job.k === "machine") {
      const user = pick(MACHINES), why = { ...tag, why: `${user} is a machine. It never sleeps, so it may log in at night.` };
      login(t, user, home[user], true, why);
    }
  }

  // ordinary life: spread over the night, and a few lines in the middle of every attack so nobody can tell by the rhythm
  const busy = jobs.map((j) => lines.find((l) => l.group === jobs.indexOf(j) + 1).time);
  const quiet = (time) => {
    const more = { group: 0, attack: null };
    if (time > TWO || rnd() < 0.62) {
      const user = time > TWO && rnd() < 0.7 ? pick(MACHINES) : pick(PEOPLE);
      return file(time, user, MACHINES.includes(user) ? pick(LATE) : pick(CALM), more);
    }
    // only people without a story of their own log in, always from their own desk
    const user = pick(free.length ? free : ADMINS);
    login(time, user, home[user], true, more);
  };
  for (let i = 0; i < plan.calm; i++) quiet(START + ((i + rnd()) * (END - START)) / plan.calm);
  for (const t of busy) for (let i = 0; i < 2; i++) quiet(t + between(20, 130) * 1000);
  return lines.sort((a, b) => a.time - b.time).map((l, i) => ({ id: i + 1, ...l }));
}

/** The same seed writes the same night. `check` has the last word: a night that breaks its own plan is written again. */
export function nightOf(n, seed, check) {
  for (let i = 0; ; i++) {
    const lines = write(n, seeded(seed * 1009 + n * 101 + i * 7919));
    if (i > 50 || check(lines, n)) return lines;
  }
}
