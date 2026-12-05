// Logic shared by the app (browser) and the Worker (server): dates, repeats,
// reminder times, completing a task, XP. Keeping it in one file means the phone,
// the laptop and the server always agree on when something is due.
//
// "Local" time uses a fixed UTC offset in minutes east of UTC (India = 330).
// The app saves the device's offset into settings.tzOff. There is no daylight
// saving handling, which is correct for India.

export const MIN = 60000, DAY = 86400000;
export const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const tz = (set) => (set && Number.isFinite(set.tzOff) ? set.tzOff : 330);
// A Date whose UTC fields read as local wall-clock time.
export const loc = (ts, off) => new Date(ts + off * MIN);
export const dayKey = (ts, off) => loc(ts, off).toISOString().slice(0, 10);
export function keyTs(key, off, h = 0, m = 0) {
  const [y, mo, d] = key.split("-").map(Number);
  return Date.UTC(y, mo - 1, d, h, m) - off * MIN;
}
export function addDays(key, n) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
const hm = (s, dflt) => {
  const p = String(s || dflt).split(":").map(Number);
  return [p[0] || 0, p[1] || 0];
};

export function fmtTime(ts, off) {
  const d = loc(ts, off);
  let h = d.getUTCHours();
  const ap = h < 12 ? "AM" : "PM";
  h = h % 12 || 12;
  return h + ":" + String(d.getUTCMinutes()).padStart(2, "0") + " " + ap;
}
export function fmtDay(ts, off, now) {
  const k = dayKey(ts, off), t = dayKey(now, off);
  if (k === t) return "Today";
  if (k === addDays(t, 1)) return "Tomorrow";
  if (k === addDays(t, -1)) return "Yesterday";
  const d = loc(ts, off);
  const yr = d.getUTCFullYear() !== loc(now, off).getUTCFullYear() ? " " + d.getUTCFullYear() : "";
  return WD[d.getUTCDay()] + " " + d.getUTCDate() + " " + MO[d.getUTCMonth()] + yr;
}
export function fmtWhen(it, off, now) {
  if (it.at == null) return "";
  return fmtDay(it.at, off, now) + (it.allDay ? "" : ", " + fmtTime(it.at, off));
}

// ---------- repeats ----------
// rep = { f: "d"|"w"|"m"|"y", n: every n, days: [0-6] for weekly, dom: day of month anchor }
export function step(ts, rep, off) {
  const d = loc(ts, off), n = Math.max(1, rep.n || 1);
  if (rep.f === "d") return ts + n * DAY;
  if (rep.f === "w") {
    const days = rep.days && rep.days.length ? rep.days : [d.getUTCDay()];
    for (let i = 1; i <= 7; i++) {
      if (days.includes((d.getUTCDay() + i) % 7)) {
        const wrapped = d.getUTCDay() + i >= 7; // crossed into a new week
        return ts + i * DAY + (wrapped ? (n - 1) * 7 * DAY : 0);
      }
    }
  }
  const H = d.getUTCHours(), Mi = d.getUTCMinutes();
  if (rep.f === "m" && rep.doms && rep.doms.length) { // several dates in a month, e.g. the 1st and the 15th
    const doms = rep.doms.slice().sort((a, b) => a - b), y = d.getUTCFullYear(), m = d.getUTCMonth(), cd = d.getUTCDate();
    const at = (mm, dm) => Date.UTC(y, mm, Math.min(dm, new Date(Date.UTC(y, mm + 1, 0)).getUTCDate()), H, Mi) - off * MIN;
    for (const dm of doms) if (Math.min(dm, new Date(Date.UTC(y, m + 1, 0)).getUTCDate()) > cd) return at(m, dm);
    return at(m + n, doms[0]);
  }
  if (rep.f === "y" && rep.dates && rep.dates.length) { // several dates in a year, e.g. 2 Jan and 2 Mar
    const ds = rep.dates.map((x) => x.split("-").map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1]), y = d.getUTCFullYear(), cm = d.getUTCMonth() + 1, cd = d.getUTCDate();
    const at = (yy, x) => Date.UTC(yy, x[0] - 1, Math.min(x[1], new Date(Date.UTC(yy, x[0], 0)).getUTCDate()), H, Mi) - off * MIN;
    for (const x of ds) if (x[0] > cm || (x[0] === cm && Math.min(x[1], new Date(Date.UTC(y, x[0], 0)).getUTCDate()) > cd)) return at(y, x);
    return at(y + n, ds[0]);
  }
  const dom = rep.dom || d.getUTCDate();
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + n * (rep.f === "y" ? 12 : 1);
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return Date.UTC(y, m, Math.min(dom, last), d.getUTCHours(), d.getUTCMinutes()) - off * MIN;
}
// First occurrence strictly after `after`, always moving at least one step.
export function nextOcc(at, rep, off, after) {
  let cur = at, g = 0;
  do { cur = step(cur, rep, off); } while (cur <= after && g++ < 4000);
  return cur;
}
// A repeat can stop on a date (rep.until, a day key) and single dates can be skipped (it.skip, day keys).
export const repOver = (it, ts, off) => !!(it.rep && it.rep.until && dayKey(ts, off) > it.rep.until);
export const repSkipped = (it, ts, off) => !!(it.skip && it.skip.length && it.skip.includes(dayKey(ts, off)));
// Every occurrence start inside [from, to).
export function occurrences(it, off, from, to) {
  if (it.at == null) return [];
  if (!it.rep) return it.at >= from && it.at < to ? [it.at] : [];
  const out = [];
  let cur = it.at, g = 0;
  while (cur < to && g++ < 4000) {
    if (repOver(it, cur, off)) break;
    if (cur >= from && !repSkipped(it, cur, off)) out.push(cur);
    cur = step(cur, it.rep, off);
  }
  return out;
}
// The first occurrence at or after `from`, or null when the repeat has ended before then.
export function occFrom(it, off, from) {
  if (it.at == null || !it.rep) return it.at;
  let cur = it.at, g = 0;
  while ((cur < from || repSkipped(it, cur, off)) && g++ < 4000) cur = step(cur, it.rep, off);
  return repOver(it, cur, off) ? null : cur;
}
export const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
// Makes a repeat safe to use, e.g. when it came from the AI. Returns null if it is nonsense.
export function cleanRep(r) {
  if (!r || !["d", "w", "m", "y"].includes(r.f)) return null;
  const ints = (a, lo, hi) => [...new Set((Array.isArray(a) ? a : []).map(Number).filter((x) => Number.isInteger(x) && x >= lo && x <= hi))].sort((a, b) => a - b);
  const out = { f: r.f, n: Math.min(99, Math.max(1, Math.floor(Number(r.n)) || 1)) };
  if (r.f === "w") { const d = ints(r.days, 0, 6); if (d.length) out.days = d; }
  if (r.f === "m") { const d = ints(r.doms, 1, 31); if (d.length) out.doms = d; }
  if (r.f === "y") {
    const d = [...new Set((Array.isArray(r.dates) ? r.dates : []).map(String).filter((x) => { const m = /^(\d{2})-(\d{2})$/.exec(x); return m && +m[1] >= 1 && +m[1] <= 12 && +m[2] >= 1 && +m[2] <= 31; }))].sort();
    if (d.length) out.dates = d;
  }
  return out;
}
export function repText(rep) {
  if (!rep) return "";
  const n = rep.n || 1;
  if (rep.f === "w" && rep.days && rep.days.length) {
    if (rep.days.length === 5 && [1, 2, 3, 4, 5].every((x) => rep.days.includes(x))) return "Weekdays";
    if (rep.days.length === 7) return "Daily";
    return (n > 1 ? "Every " + n + " weeks on " : "Weekly on ") + rep.days.slice().sort().map((x) => WD[x]).join(", ");
  }
  const unit = { d: "day", w: "week", m: "month", y: "year" }[rep.f];
  if (rep.f === "m" && rep.doms && rep.doms.length) return (n > 1 ? "Every " + n + " months" : "Monthly") + " on the " + rep.doms.slice().sort((a, b) => a - b).map(ord).join(", ");
  if (rep.f === "y" && rep.dates && rep.dates.length) return (n > 1 ? "Every " + n + " years" : "Yearly") + " on " + rep.dates.slice().sort().map((x) => { const [m, d] = x.split("-").map(Number); return d + " " + MO[m - 1]; }).join(", ");
  return n > 1 ? "Every " + n + " " + unit + "s" : { d: "Daily", w: "Weekly", m: "Monthly", y: "Yearly" }[rep.f];
}
export function untilText(rep) {
  if (!rep || !rep.until) return "";
  const [y, m, d] = rep.until.split("-").map(Number);
  return " until " + d + " " + MO[m - 1];
}

// ---------- one day of a repeat, changed on its own ----------
// ov = { "YYYY-MM-DD": { m: minutes after midnight, len: minutes } }. The series itself is not touched.
// Returns the record and start time as they should look on the day of `ts`.
export function dayView(rec, ts, off) {
  const k = ts != null && dayKey(ts, off), ov = rec.rep && rec.ov && rec.ov[k];
  if (!ov) return { it: rec, at: ts };
  const it = { ...rec };
  let at = ts;
  if (ov.m != null) { at = keyTs(k, off, Math.floor(ov.m / 60), ov.m % 60); it.allDay = false; }
  if (ov.len) it[rec.kind === "event" ? "dur" : "est"] = ov.len;
  return { it, at };
}

// ---------- quiet hours ----------
// When `now` falls inside the quiet window, returns the moment it ends; otherwise 0.
export function quietUntil(set, now) {
  const f = set && set.quietFrom, t = set && set.quietTo;
  if (!f || !t || f === t) return 0;
  const o = tz(set), d = loc(now, o), n = d.getUTCHours() * 60 + d.getUTCMinutes(), [fh, fm] = hm(f), [th, tm] = hm(t), a = fh * 60 + fm, b = th * 60 + tm;
  if (!(a < b ? n >= a && n < b : n >= a || n < b)) return 0;
  const k = dayKey(now, o), end = keyTs(k, o, th, tm);
  return end > now ? end : keyTs(addDays(k, 1), o, th, tm);
}

// ---------- water reminders ----------
// Reminders are spread evenly from "from" to "to". Returns the slot that is due right now
// (so the server can send each slot once), or null. A slot older than 15 minutes is dropped
// rather than sent late, and nothing is sent in quiet hours.
export function waterDue(set, now, have) {
  const w = set && set.waterRem;
  if (!w || !w.on || !(w.ch || []).length) return null;
  const o = tz(set), k = dayKey(now, o), [fh, fm] = hm(w.from || "09:00"), [th, tm] = hm(w.to || "21:00");
  const every = Math.min(480, Math.max(30, Number(w.every) || 120)) * MIN, a = keyTs(k, o, fh, fm), b = keyTs(k, o, th, tm);
  if (!(a < b) || now < a || now > b) return null;
  const n = Math.floor((now - a) / every), at = a + n * every;
  if (now - at > 15 * MIN || quietUntil(set, now)) return null;
  const goal = Number(set.waterGoal) || 2500;
  if (have >= goal) return null;
  return { key: k + ":" + n, ch: w.ch, body: (have > 0 ? Math.round(have).toLocaleString("en-IN") + " of " + goal.toLocaleString("en-IN") + " ml so far. " : "Nothing logged yet today. ") + "Have a glass, then tap to log it." };
}

// ---------- reminders ----------
// The moment reminders count back from. All-day items use the "all-day reminder time".
export function baseTime(at, allDay, set) {
  if (!allDay) return at;
  const o = tz(set), [h, m] = hm(set.alldayAt, "09:00");
  return keyTs(dayKey(at, o), o, h, m);
}
export function remText(r) {
  if (r.at != null) return "At a set time";
  const m = r.off || 0;
  if (m === 0) return "At time of event";
  if (m % 10080 === 0) return m / 10080 + (m === 10080 ? " week" : " weeks") + " before";
  if (m % 1440 === 0) return m / 1440 + (m === 1440 ? " day" : " days") + " before";
  if (m % 60 === 0) return m / 60 + (m === 60 ? " hour" : " hours") + " before";
  return m + " min before";
}
// A habit done n times a day can have up to n reminder times, earliest first.
export const habitTimes = (h) => (Array.isArray(h.rems) ? h.rems : h.remAt ? [h.remAt] : [])
  .filter(Boolean).slice(0, Math.max(1, h.freq || 1)).sort();
// Reminder number i (from 0) is pointless once this many check-offs are already in today.
export function habitNeed(h, i) {
  const n = habitTimes(h).length || 1, f = h.freq || 1;
  return Math.min(f, Math.ceil(((i + 1) * f) / n));
}
// Upcoming reminder moments for one record. Anything more than 2 minutes in the
// past is skipped, so editing an old task never re-sends an old reminder.
// Repeating events and habits return their next two occurrences so the chain
// never breaks.
export function fires(rec, set, now) {
  const o = tz(set), out = [], floor = now - 2 * MIN;
  if (!rec || rec.del) return out;
  if (rec.type === "timer") { // a push when the countdown ends, for when the app is closed
    if (rec.status === "run" && rec.len) {
      const at = rec.from + rec.len - (rec.acc || 0);
      if (at > floor) out.push({ key: "timer:end", at, ch: ["push"], nag: 0 });
    }
    return out;
  }
  if (rec.type === "item") {
    if (rec.done) return out;
    for (const r of rec.rem || []) {
      if (!r.ch || !r.ch.length) continue;
      const nag = rec.kind === "task" ? rec.nag || 0 : 0;
      if (r.at != null) { // a reminder at an exact moment works even with no due date
        if (r.at > floor) out.push({ key: rec.id + ":" + r.id, at: r.at, ch: r.ch, nag });
        continue;
      }
      if (rec.at == null) continue;
      const rolling = rec.kind === "event" && rec.rep;
      let occ = rec.at, found = 0, g = 0;
      while (g++ < 4000) {
        if (repOver(rec, occ, o)) break;
        if (!repSkipped(rec, occ, o)) {
          const v = dayView(rec, occ, o), at = baseTime(v.at, v.it.allDay, set) - (r.off || 0) * MIN;
          if (at > floor) { out.push({ key: rec.id + ":" + r.id, at, ch: r.ch, nag }); found++; }
        }
        if (!rolling || found >= 2) break;
        occ = step(occ, rec.rep, o);
      }
    }
  } else if (rec.type === "habit") {
    const times = habitTimes(rec);
    if (rec.arch || !times.length || !(rec.remCh || []).length) return out;
    times.forEach((tm, i) => {
      const [h, m] = hm(tm, "09:00");
      let k = dayKey(now, o), n = 0;
      for (let j = 0; j < 3 && n < 2; j++, k = addDays(k, 1)) {
        const at = keyTs(k, o, h, m);
        if (at > floor) { out.push({ key: rec.id + ":h" + i, at, ch: rec.remCh, nag: 0 }); n++; }
      }
    });
  }
  return out;
}

// ---------- completing + XP ----------
export const xpFor = (it) => 10 + 5 * (it.pri || 0) + ({ med: 5, high: 10 }[it.energy] || 0);

// Returns the task as it should be after being ticked off. A repeating task
// moves to its next date; a one-off task is marked done.
export function complete(it, now, set) {
  const o = tz(set), n = { ...it, u: now };
  if (it.rep && it.at != null) {
    const after = it.allDay ? Math.max(it.at, keyTs(dayKey(now, o), o) - 1) : Math.max(it.at, now);
    let next = nextOcc(it.at, it.rep, o, after), g = 0;
    while (repSkipped(it, next, o) && g++ < 400) next = step(next, it.rep, o);
    if (repOver(it, next, o)) { n.done = now; return n; } // that was the last one
    n.at = next;
    n.subs = (it.subs || []).map((s) => ({ ...s, d: 0 }));
    n.cnt = (it.cnt || 0) + 1;
    n.spent = 0; n.left = ""; // tracked time and the "where I left off" note start fresh
  } else n.done = now;
  return n;
}
// The log entry that records a completion (and carries its XP).
export function taskLog(it, now, set) {
  const o = tz(set);
  const late = it.at != null && it.at < keyTs(dayKey(now, o), o);
  // Something from the "Meaning to" shelf earns more the longer it waited: 5, plus 2 a week, up to 25.
  const shelf = it.shelfAt ? Math.min(25, 5 + 2 * Math.floor((now - it.shelfAt) / (7 * DAY))) : 0;
  return { id: "l" + uid(), type: "log", k: "task", ref: it.id, title: it.title, at: now, u: now,
    xp: xpFor(it) + (late ? 5 : 0) + shelf, late: late ? 1 : 0, shelf, prev: it.rep ? it.at : null,
    was: it.rep ? { spent: it.spent || 0, left: it.left || "", subs: it.subs || [] } : null };
}
export function level(xp) {
  let L = 1;
  while (xp >= 50 * L * (L + 1)) L++;
  return { L, cur: xp - 50 * L * (L - 1), need: 100 * L };
}
