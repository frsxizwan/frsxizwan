/**
 * The rules and the scoring of SOC Sentinel (github.com/frsxizwan/soc-sentinel), as a small module for the game.
 * tests/night-shift.test.ts runs both on the same day of logs, so what counts as an attack here counts as one there.
 *
 * A record: { id, time (ms), user, ip, event, status, details, admin }, oldest first.
 */
const MIN = 60_000;
export const LIMIT = 5, WINDOW = 5 * MIN, TRAVEL = 10 * MIN;
const KEYWORDS = ["sudo", "root", "/etc/shadow", "unauthorized", "secure", "sam-registry", "passwords"];
const TOUCHES = ["command_execution", "file_access", "configuration_change"];

export function detect(records) {
  const alerts = [];
  const add = (kind, severity, actor, ip, logs) => alerts.push({ kind, severity, actor, ip, time: logs.at(-1).time, logs });
  const login = (r, status) => r.event === "login" && r.status === status;

  // many wrong passwords from one address: at one name, or at many
  records.forEach((now, i) => {
    if (!login(now, "failed")) return;
    const tries = records.slice(0, i + 1).filter((r) => r.ip === now.ip && login(r, "failed") && r.time >= now.time - WINDOW);
    if (tries.length < LIMIT) return;
    const known = ["BRUTE_FORCE", "BRUTE_FORCE_SUCCESS", "PASSWORD_SPRAY"];
    if (alerts.some((a) => known.includes(a.kind) && a.ip === now.ip && Math.abs(a.time - now.time) < WINDOW)) return;
    if (new Set(tries.map((r) => r.user)).size > 1) return add("PASSWORD_SPRAY", "HIGH", null, now.ip, tries);
    const inside = records.slice(i + 1).find((r) => r.time - now.time <= WINDOW && r.ip === now.ip && r.user === now.user && login(r, "success"));
    if (inside) add("BRUTE_FORCE_SUCCESS", "CRITICAL", now.user, now.ip, [...tries, inside]);
    else add("BRUTE_FORCE", "HIGH", now.user, now.ip, tries);
  });

  // one person in two places
  for (const user of new Set(records.map((r) => r.user))) {
    const logins = records.filter((r) => r.user === user && login(r, "success"));
    logins.slice(1).forEach((now, i) => {
      const before = logins[i];
      if (before.ip === now.ip || now.time - before.time > TRAVEL) return;
      if (alerts.some((a) => a.kind === "IMPOSSIBLE_TRAVEL" && a.actor === user && Math.abs(a.time - now.time) < TRAVEL)) return;
      add("IMPOSSIBLE_TRAVEL", "HIGH", user, now.ip, [before, now]);
    });
  }

  // somebody who is not an admin reaching for what only admins may touch
  for (const r of records)
    if (r.status === "failed" && TOUCHES.includes(r.event) && !r.admin && KEYWORDS.some((k) => r.details.toLowerCase().includes(k)))
      add("PRIVILEGE_ESCALATION", "MEDIUM", r.user, r.ip, [r]);

  // people logging in between two and six at night; machines may
  for (const r of records) {
    const at = new Date(r.time), hour = at.getUTCHours(), day = Math.floor(r.time / (24 * 60 * MIN));
    if (!login(r, "success") || hour < 2 || hour > 5 || /service|sync/i.test(r.user)) continue;
    if (alerts.some((a) => a.kind === "UNUSUAL_TIME" && a.actor === r.user && Math.floor(a.time / (24 * 60 * MIN)) === day)) continue;
    add("UNUSUAL_TIME", r.admin ? "HIGH" : "MEDIUM", r.user, r.ip, [r]);
  }
  return alerts.sort((a, b) => a.time - b.time);
}

const BASE = { LOW: 15, MEDIUM: 40, HIGH: 65, CRITICAL: 85 };
const office = (ip) => /^(192\.168|10|172\.16)\./.test(ip);
export const outside = (ip) => !office(ip);

/** 0 to 100: how bad it is, what they reached, who it is about, and whether they keep coming back. */
export function risk(alert, alerts = [alert]) {
  const again = Math.max(
    alert.actor ? alerts.filter((a) => a.actor === alert.actor).length : 0,
    alerts.filter((a) => a.ip === alert.ip).length,
  );
  return Math.min(100,
    BASE[alert.severity]
    + (alert.logs.some((r) => r.status === "success") ? 15 : 0)
    + (alert.logs.some((r) => r.admin) ? 10 : 0)
    + (outside(alert.ip) ? 8 : 0)
    + Math.min(15, 5 * (again - 1)));
}
