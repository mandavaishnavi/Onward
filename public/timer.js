// The focus timer as a small state machine with no screen code in it.
// Every function takes the current state and the time, and returns a new state,
// so a locked phone, a reload or a second device can never make it drift:
// elapsed time is always worked out from timestamps, never counted tick by tick.

export const SW_MAX = 4 * 3600e3; // a forgotten stopwatch stops here
export const FOCUS_DEF = { pomo: 25, short: 5, long: 15, every: 4, autoBreak: false, autoPomo: false, noise: "", awake: true };

export const idle = (prev = {}) => ({
  status: "idle", phase: "focus", mode: prev.mode || "pomo", ref: prev.ref || "", sid: "", len: 0, acc: 0, from: 0,
  start: 0, note: "", starter: false, count: prev.count || 0, long: false,
});

export const elapsed = (s, now) => {
  const e = (s.acc || 0) + (s.status === "run" ? Math.max(0, now - s.from) : 0);
  return s.len ? Math.min(e, s.len) : Math.min(e, SW_MAX);
};
export const remaining = (s, now) => (s.len ? s.len - elapsed(s, now) : 0);
// The moment a running countdown (or a forgotten stopwatch) reaches its end.
export const endAt = (s) => (s.status === "run" ? s.from + (s.len || SW_MAX) - (s.acc || 0) : 0);

export function start(s, { mode = "pomo", min = 25, ref = "", starter = false }, now, sid) {
  return { ...idle(s), status: "run", mode, ref, sid, starter, len: mode === "sw" ? 0 : min * 60000, from: now, start: now };
}
export const pause = (s, now) => (s.status !== "run" ? s : { ...s, status: "pause", acc: elapsed(s, now), from: 0 });
export const resume = (s, now) => (s.status !== "pause" ? s : { ...s, status: "run", from: now });
// Lengthen or shorten a countdown while it runs. At least one minute always stays.
export function adjust(s, min, now) {
  if (s.status === "idle" || !s.len) return s;
  return { ...s, len: Math.max(elapsed(s, now) + 60000, s.len + min * 60000) };
}

const session = (s, end, ms, full) => ({
  sid: s.sid, ref: s.ref, mode: s.mode, start: s.start, end, ms, note: s.note || "", starter: !!s.starter,
  pomo: full && s.mode === "pomo" && !s.starter,
});
const breakState = (s, cfg, count) => {
  const long = count > 0 && count % Math.max(1, cfg.every) === 0;
  return { ...idle(s), count, phase: "break", long, len: (long ? cfg.long : cfg.short) * 60000 };
};
const running = (s, now) => ({ ...s, status: "run", from: now, start: now, acc: 0 });

// Stop now. A focus phase hands back the session to record; a break records nothing.
export function finish(s, now, cfg) {
  if (s.status === "idle") return { state: idle(s), session: null };
  if (s.phase === "break") return { state: idle(s), session: null };
  const ms = elapsed(s, now), full = !!s.len && ms >= s.len;
  const count = s.count + (full && !s.starter ? 1 : 0);
  const next = s.mode === "pomo" && full && !s.starter && cfg.short > 0 ? breakState(s, cfg, count) : { ...idle(s), count };
  const end = s.status === "run" ? Math.min(now, endAt(s)) : now;
  return { state: next, session: session(s, end, ms, full) };
}

// Called often. Does nothing until a phase has run out.
// Auto-start only follows on when the app was there to see the end (within 90 s):
// otherwise a phone left in a pocket would invent sessions nobody did.
export function tick(s, now, cfg, sid) {
  if (s.status !== "run" || now < endAt(s)) return null;
  const at = endAt(s), fresh = now - at < 90000;
  if (s.phase === "break") {
    let state = idle(s);
    if (cfg.autoPomo && fresh) state = start(state, { mode: "pomo", min: cfg.pomo, ref: s.ref }, now, sid);
    return { state, session: null, ended: "break" };
  }
  const r = finish(s, at, cfg);
  if (r.state.phase === "break" && cfg.autoBreak && fresh) r.state = running(r.state, now);
  return { ...r, ended: s.len ? "focus" : "cap" };
}
export const startBreak = (s, now) => (s.phase === "break" && s.status === "idle" ? running(s, now) : s);
