// Onward front end. No build step: plain modules, one render() per change.
// Data lives in localStorage as small records and syncs to the Worker when a
// sync key is set, so the app keeps working offline.
import { MIN, DAY, WD, MO, uid, tz, loc, dayKey, keyTs, addDays, fmtTime, fmtDay, fmtWhen,
  ord, cleanRep, occurrences, occFrom, repOver, repSkipped, step, repText, untilText, remText, fires, habitTimes, habitNeed, complete, taskLog, level, dayView } from "./shared.js";

import { ICON_GROUPS, EMO2KEY, iconKey, iconHtml, startDecorating } from "./icons.js";
import * as T from "./timer.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };

const DEF = { id: "settings", type: "settings", tzOff: -new Date().getTimezoneOffset(), alldayAt: "09:00",
  defOff: 0, defCh: ["push"], digestAt: "08:30", digestCh: ["push"], sound: true, haptic: true, bg: "", theme: "auto", tap: { label: "", value: 0 },
  dayStart: "08:00", dayEnd: "00:00", chime: 10, waterGoal: 2500, sleepGoal: 480, stepGoal: 8000, wUnit: "kg", wGoal: 0, waterRem: { on: false, from: "09:00", to: "21:00", every: 120, ch: ["push"] } };
const CHS = [["push", "🔔 Push"], ["alarm", "⏰ Alarm"], ["tg", "✈️ Telegram"], ["email", "✉️ Email"]];
const PRE = [0, 5, 10, 15, 30, 60, 120, 1440, 2880, 10080];
// The three tally-counter palettes, each with brown, teal, turquoise and olive added.
const PAL = [
  ["Pastels", ["#F6C7BD", "#F7DDA6", "#E5E5A8", "#C6E5B4", "#B4E1D8", "#BCD7F2", "#CEC8EF", "#F2C5DE", "#FFF3A3", "#FFFFFF", "#D8BBA4", "#8FC7C2", "#A5E8EC", "#C9CC9A"]],
  ["Medium", ["#ED9C8C", "#ECBC6A", "#C0CA76", "#8AC290", "#71C0B6", "#7EABDD", "#A598DA", "#DE8CB6", "#F7D54A", "#9AA5AF", "#B07F5C", "#3F9C96", "#45C7CF", "#8F9440"]],
  ["Deeper", ["#E4705C", "#E09A2E", "#9BAF45", "#4FA06B", "#2E9E93", "#3F7FC8", "#7C68C4", "#C9538F", "#F2BE00", "#15181C", "#7A4A2B", "#0F6E69", "#0E9AA7", "#5F6B1E"]],
  ["More colours", ["#C62828", "#E8590C", "#B8860B", "#7CB518", "#0B8A5F", "#29B6F6", "#3949AB", "#8E24AA", "#D81B60", "#FF6F91", "#5D4037", "#455A64", "#2B3A55", "#6B8E23"]],
];
const COLORS = PAL[1][1];
const GRIP = '<svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.8"/><circle cx="15" cy="6" r="1.8"/><circle cx="9" cy="12" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="9" cy="18" r="1.8"/><circle cx="15" cy="18" r="1.8"/></svg>';
const ICON_RULES = [
  ["water|drink|hydrat", "💧"], ["read|book|novel", "📚 📖"], ["study|learn|course|homework|revis|exam|class", "📖 🧠"],
  ["gym|workout|exercise|lift|weight|train", "🏋️"], ["run|jog|cardio", "🏃"], ["walk|steps|stroll|hike", "🚶"],
  ["yoga|stretch|meditat|mindful|breath", "🧘"], ["cycl|bike", "🚴"], ["swim", "🏊"], ["sleep|bed|nap|wake", "😴 🛌"],
  ["vitamin|pill|medic|tablet|supplement", "💊"], ["teeth|brush|floss", "🦷"], ["shower|bath|skin|face|cream|hair|groom", "🚿 🧴"],
  ["cook|meal|dinner|lunch|breakfast|eat|kitchen", "🍳 🍽️"], ["fruit|apple", "🍎"], ["salad|veg", "🥗"], ["coffee", "☕"], ["tea\\b", "🍵"],
  ["journal|diary|write|writing|blog|note", "✍️ 📝"], ["code|coding|program|leetcode|debug", "💻"], ["email|mail|inbox", "📧"],
  ["call|phone|mom|dad|family|friend", "📞"], ["budget|money|expense|saving|invest|bill|financ", "💰"],
  ["clean|tidy|vacuum|sweep|dust|declutter", "🧹"], ["laundry|clothes|wash", "🧺"], ["dish", "🍽️"], ["plant|garden", "🌱"],
  ["hamster", "🐹"], ["dog|puppy", "🐶"], ["cat\\b|kitten", "🐱"], ["guitar", "🎸"], ["piano|music|sing|practi[cs]e|instrument", "🎹"],
  ["draw|paint|sketch|art\\b", "🎨"], ["game|gaming", "🎮"], ["photo|camera", "📷"], ["sun|outside|outdoor|fresh air", "☀️"],
  ["pray|gratitude|thank", "🙏"], ["plan|schedule|calendar|review|todo", "📅"], ["doctor|checkup|health|weigh|blood", "🩺"], ["shop|grocer", "🛒"],
  ["vr\\b|virtual|headset|quest|unity", "🥽"], ["bottle|refill|flask", "🚰"],
  ["thesis|research|degree|lecture", "🎓 🔬"], ["lab|experiment|science|chem|physics", "🔬"], ["language|translate|duolingo|spanish|french|hindi|german|japanese", "🌍"],
  ["car\\b|drive|petrol|fuel", "🚗"], ["bus\\b|commute|train|metro", "🚌"], ["trek|mountain", "⛰️"], ["beach|vacation|holiday|trip", "🏖️"], ["cake|birthday|bake", "🎂"],
  ["wine|party|drinks", "🍷"], ["movie|film|netflix|watch", "🎬"], ["football|soccer|cricket|basketball|badminton|match|sport", "⚽"], ["podcast|record|interview", "🎤"],
  ["gift|present\\b", "🎁"], ["trash|garbage|\\bbin\\b", "🗑️"], ["parcel|courier|delivery|package", "📦"], ["office|campus", "🏢"], ["folder|organi[sz]e|files", "📁"],
  ["invoice|pay\\b|rent|card\\b", "💳"], ["submit|apply|application|send", "📤"], ["goal|milestone|deadline", "🚩"], ["startup|launch|ship|deploy", "🚀"], ["slides|deck|pitch|present", "🖥️"], ["smile|happy|mood", "😊"],
].map((r) => ({ re: new RegExp("\\b(?:" + r[0] + ")", "i"), icons: r[1].split(" ") }));
const EMOJI_GROUPS = [
  ["Health", "💧 🏃 🚶 🏋️ 🧘 🚴 🏊 💊 🦷 😴 🛌 🚿 🧴 🩺 ❤️"], ["Mind", "📚 📖 ✍️ 📝 🧠 🎯 💡 🎧 🙏 🔬 📅"], ["Work", "💻 📧 📞 💼 📊 💰 🧾"],
  ["Home", "🧹 🧺 🍽️ 🛒 🌱 🐹 🐶 🐱 🔧"], ["Food", "🍳 🥣 🍎 🥗 ☕ 🍵 🥦 🍞"], ["Fun", "🎸 🎹 🎨 🎮 📷 🎬 ☀️ 🌙 ✈️ ⭐ 🔥 ✅"],
];
function suggestIcons(name) {
  const out = [];
  if (!String(name || "").trim()) return out;
  for (const r of ICON_RULES) if (r.re.test(name)) for (const e of r.icons) { const k = iconKey(e); if (k && !out.includes(k)) out.push(k); }
  return out.slice(0, 5);
}
function firstGrapheme(str) {
  str = String(str || "").trim();
  try { if (Intl.Segmenter) { for (const g of new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(str)) return g.segment; return ""; } } catch (e) {}
  return Array.from(str).slice(0, 2).join("");
}
function rgbOf(hex) {
  let h = String(hex).replace("#", "");
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
}
const lumOf = (hex) => { const c = rgbOf(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
// Dark text on pale colours, white text on deep ones.
const inkOn = (hex) => (lumOf(hex) > 0.3 ? "#18212B" : "#FFFFFF");
// White and near-black habits would vanish against the card, so they are drawn with visible neighbours.
const calColor = (hex) => { if (!/^#[0-9a-f]{3,8}$/i.test(String(hex))) return "#71C0B6"; const L = lumOf(hex); return L > 0.85 ? "#C5CDD5" : L < 0.03 ? "#56626F" : hex; };
const blend = (top, under, a) => { const A = rgbOf(top), B = rgbOf(under); return "#" + [0, 1, 2].map((i) => pad(Math.round(B[i] + (A[i] - B[i]) * a).toString(16))).join(""); };
const cssHex = (name, dflt) => { const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v : dflt; };
// The average of some colours: how a day made of several lists and habits gets its own tint.
const mixCols = (a) => a.reduce((c, x, i) => (i ? blend(x, c, 1 / (i + 1)) : x), "");
// A day's colour deepens with how much of it is done, from a faint wash to the full colour.
function shade(base, lv) {
  if (lv <= 0) return null;
  const bg = lv >= 1 ? base : blend(base, cssHex("--card", "#FFFFFF"), 0.14 + 0.72 * lv);
  return { bg, ink: inkOn(bg) };
}
// Tally marks: four uprights and a slash per five.
function marks(v) {
  let groups = Math.floor(v / 5), h = "";
  const rem = v % 5, extra = Math.max(0, groups - 11);
  groups -= extra;
  const g = (n) => { const w = n === 5 ? 22 : (n - 1) * 5 + 4; let d = ""; for (let i = 0; i < Math.min(n, 4); i++) d += "M" + (2 + i * 5) + " 2V20"; return '<svg viewBox="0 0 ' + w + ' 22" style="width:' + w + 'px" aria-hidden="true"><path d="' + d + '"/>' + (n === 5 ? '<path d="M0 19L20 3"/>' : "") + "</svg>"; };
  if (extra) h += '<span class="more">+' + extra * 5 + "</span>";
  for (let i = 0; i < groups; i++) h += g(5);
  if (rem) h += g(rem);
  return '<span class="marks">' + h + "</span>";
}
// Accent colours you unlock by levelling up: [id, name, level, light-mode colour, dark-mode colour, light tint, dark tint]
const ACCENTS = [["teal", "Teal", 1, "#12594F", "#6FCBB8", "#E3F1EE", "#1D302D"], ["ocean", "Ocean", 2, "#1F5FA8", "#8AB8EE", "#E3EDF8", "#1C2A3B"], ["plum", "Plum", 3, "#6B3FA0", "#C3A6EE", "#EFE7F8", "#2A2238"],
  ["rose", "Rose", 5, "#A8325E", "#F0A3BF", "#F9E6ED", "#38202A"], ["forest", "Forest", 7, "#2F6B2A", "#9AD493", "#E6F2E4", "#1F301E"], ["ember", "Ember", 9, "#A84A14", "#F2B083", "#F8EADF", "#38271B"], ["ink", "Ink", 12, "#26313D", "#D5DEE8", "#E6EAEF", "#252C34"]];
const TITLES = ["Seedling", "Sprout", "Starter", "Mover", "Builder", "Steady", "In flow", "Trailblazer", "Unstoppable", "Legend"];
const ICON = {
  today: '<svg viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></svg>',
  tasks: '<svg viewBox="0 0 24 24"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  habits: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0114-5l2 2M20 4v5h-5M20 12a8 8 0 01-14 5l-2-2M4 20v-5h5"/></svg>',
  body: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.5-8.500-9A4.500 4.500 0 0112 6.500 4.500 4.500 0 0120.500 11C19 15.500 12 20 12 20z"/></svg>',
  wins: '<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
  line: '<svg viewBox="0 0 24 24"><path d="M12 3v18M12 7h6M12 12H6M12 17h6"/><circle cx="12" cy="7" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="17" r="1.2"/></svg>',
  focus: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3h.1a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8v.1a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
};

// ================= store + sync =================
const LS = "onward.db.v1";
let db = { recs: {}, dirty: {}, rev: 0 };
try { const r = JSON.parse(lsGet(LS)); if (r && r.recs) db = { recs: r.recs, dirty: r.dirty || {}, rev: r.rev || 0 }; } catch (e) {}
let key = lsGet("onward.key") || "";
let memo = null, saveT = 0, syncT = 0, syncing = false, dot = key ? "busy" : "";

function flush() { clearTimeout(saveT); saveT = 0; if (!lsSet(LS, JSON.stringify(db))) toast("Could not save. Browser storage is blocked or full."); }
function persist() { clearTimeout(saveT); saveT = setTimeout(flush, 200); }
function put(rec) {
  rec.u = Date.now(); db.recs[rec.id] = rec; db.dirty[rec.id] = 1; memo = null;
  persist(); clearTimeout(syncT); syncT = setTimeout(sync, 1200);
  return rec;
}
const del = (id) => { const r = db.recs[id]; if (r) put({ ...r, del: 1 }); };
const all = (type) => Object.values(db.recs).filter((r) => r.type === type && !r.del);
const set = () => ({ ...DEF, ...(db.recs.settings || {}) });
const O = () => tz(set());
const today = () => dayKey(Date.now(), O());
const items = () => all("item");
const lists = () => all("list").sort((a, b) => (a.ord || 0) - (b.ord || 0));
const habits = () => all("habit").sort((a, b) => (a.ord || 0) - (b.ord || 0));
const logs = () => all("log");
const all_ = all;
const hhmm = (ts) => { const d = loc(ts, O()); return pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()); };

async function api(path, body) {
  const res = await fetch(path, { method: body ? "POST" : "GET",
    headers: body ? { "x-key": key, "content-type": "application/json" } : { "x-key": key }, body: body ? JSON.stringify(body) : undefined });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(d.error || "The server answered " + res.status); e.status = res.status; throw e; }
  return d;
}
async function sync() {
  if (!key || syncing) return;
  if (!navigator.onLine) { setDot(""); return; }
  syncing = true; setDot("busy");
  try {
    for (let g = 0; g < 30; g++) {
      const ids = Object.keys(db.dirty).slice(0, 100), sent = {};
      const changes = ids.map((i) => db.recs[i]).filter(Boolean);
      for (const c of changes) sent[c.id] = c.u;
      const res = await api("/api/sync", { since: db.rev, changes });
      let changed = false;
      for (const r of res.recs) { const l = db.recs[r.id]; if (!l || r.u > l.u) { db.recs[r.id] = r; changed = true; } }
      for (const i of ids) if (!db.recs[i] || db.recs[i].u === sent[i]) delete db.dirty[i];
      db.rev = res.rev; memo = null; persist();
      if (changed) render();
      if (!res.more && !Object.keys(db.dirty).length) break;
    }
    setDot("on");
  } catch (e) { setDot(e.status === 401 || e.status === 503 ? "err" : ""); }
  syncing = false;
}
function setDot(d) { dot = d; const el = $("#top .dot"); if (el) el.className = "dot " + (key ? d : "off"); }

// AI suggestions run on the server (Cloudflare Workers AI) and only when a suggest button is tapped.
async function aiAsk(body) {
  if (!key) throw new Error("AI suggestions need sync turned on (Settings).");
  if (!navigator.onLine) throw new Error("You are offline, so AI suggestions are unavailable.");
  return api("/api/ai", body);
}

// ================= derived: XP, streaks, quests =================
function game() {
  if (memo) return memo;
  const o = O(), t = today(), active = new Set();
  let xp = 0;
  for (const l of logs()) { xp += l.xp || 0; active.add(dayKey(l.at, o)); }
  for (const h of all("habit")) for (const k in h.done || {}) if (h.done[k] > 0) active.add(k);
  // A missed day uses up a freeze instead of ending the streak. You start with
  // one freeze and earn another every 7 streak days (2 at most).
  let streak = 0, best = 0, freezes = 1;
  const frozen = new Set();
  if (active.size) {
    let k = [...active].sort()[0];
    for (let g = 0; k <= t && g < 6000; k = addDays(k, 1), g++) {
      if (active.has(k)) { streak++; if (streak % 7 === 0) freezes = Math.min(2, freezes + 1); }
      else if (k === t) { /* today still open */ }
      else if (set().rest && set().rest[k]) { /* a rest day: the streak neither grows nor breaks */ }
      else if (freezes > 0 && streak > 0) { freezes--; frozen.add(k); }
      else streak = 0;
      best = Math.max(best, streak);
    }
  }
  xp = Math.max(0, xp - (set().xpOff || 0)); // "Reset level and XP" hides everything earned before the reset
  return (memo = { xp, ...level(xp), streak, best, freezes, frozen });
}
const tagKey = (t) => String(t || "").trim().toLowerCase();
// Habits grouped by tag, A to Z, untagged last. The first spelling seen names the group.
function tagGroups(list) {
  const map = {}, keys = [];
  for (const c of list) { const k = tagKey(c.tag); if (!map[k]) { map[k] = { key: k, label: String(c.tag || "").trim(), tasks: [] }; keys.push(k); } map[k].tasks.push(c); }
  keys.sort((a, b) => (!a ? 1 : !b ? -1 : a.localeCompare(b)));
  return keys.map((k) => map[k]);
}
// A habit counts on a day from the day it was made, or on any earlier day that has a check-off.
const applies = (h, k) => k >= dayKey(h.created || 0, O()) || !!(h.done || {})[k];
// How done a day is across the given habits.
function dayInfo(list, k) {
  let applicable = 0, complete = 0, partial = 0, score = 0;
  for (const c of list) {
    if (!applies(c, k)) continue;
    applicable++;
    const n = (c.done || {})[k] || 0, f = c.freq || 1;
    if (c.tally) { const v = n / tallyMax(c); if (n >= f) complete++; partial += v - (n >= f ? 1 : 0); score += v; }
    else if (n >= f) { complete++; score++; } else if (n > 0) partial += n / f;
  }
  return { applicable, complete, ratio: applicable ? score / applicable : 0, frac: applicable ? (complete + partial) / applicable : 0, full: applicable > 0 && complete === applicable };
}
const tallyMax = (c) => Math.max(1, ...Object.values(c.done || {}).map(Number));
const dayLevel = (info) => (info.applicable > 1 ? info.ratio : info.frac);
// Current streak counts back from today, or from yesterday while today is still unfinished.
function calStats(list) {
  const t = today(), keys = new Set();
  let checks = 0, best = 0, run = 0, prev = null, cur = 0;
  for (const c of list) for (const k in c.done || {}) { keys.add(k); checks += c.done[k]; }
  const days = [...keys].filter((k) => dayInfo(list, k).full).sort(), S = new Set(days);
  for (const k of days) { run = prev && addDays(prev, 1) === k ? run + 1 : 1; best = Math.max(best, run); prev = k; }
  for (let k = S.has(t) ? t : addDays(t, -1); S.has(k); k = addDays(k, -1)) cur++;
  return { cur, best, days: days.length, total: checks };
}
const habitStats = (h) => calStats([h]);
const toMin = (v) => { const m = /^(\d{1,2}):(\d{2})$/.exec(v || ""); return m ? +m[1] * 60 + +m[2] : null; };
const minTo = (n) => { n = ((n % 1440) + 1440) % 1440; return pad(Math.floor(n / 60)) + ":" + pad(n % 60); };
// A habit's optional time slot: a start, plus an end (or the end worked out from its duration).
function habitSlot(h) {
  const a = toMin(h.start); if (a == null) return "";
  const e = toMin(h.end) != null ? h.end : h.dur ? minTo(a + h.dur) : "";
  return fmtT(h.start) + (e ? " – " + fmtT(e) : "");
}
const habitDone = (h, k) => ((h.done || {})[k] || 0) >= (h.freq || 1);
const startToday = () => keyTs(today(), O());

// ---------- "Meaning to" shelf: undated things kept off Today, offered back one a day ----------
const onShelf = (i) => !!i.shelf && !i.done && i.kind === "task";
function waited(it) {
  const d = Math.floor((Date.now() - (it.shelfAt || it.created || Date.now())) / DAY);
  return d < 1 ? "added today" : d < 14 ? "waited " + d + (d === 1 ? " day" : " days") : "waited " + Math.floor(d / 7) + " weeks";
}
// Today's single offer. Never-offered items come first, then the longest since last offered, quick ones before heavy ones.
function shelfOffer() {
  const t = today();
  if (lsGet("onward.shelfDay") === t) return null;
  const light = (i) => (i.energy === "low" || (i.est && i.est <= 15) ? 0 : 1);
  // Something shelved in the last day is left alone: you only just decided it could wait.
  const c = items().filter((i) => onShelf(i) && Date.now() - (i.shelfAt || i.created || 0) > 20 * 3600e3).sort((a, b) => (a.offAt || "").localeCompare(b.offAt || "") || light(a) - light(b) || (a.shelfAt || 0) - (b.shelfAt || 0));
  if (!c.length) return null;
  const it = c[0], age = Date.now() - (it.shelfAt || it.created || Date.now());
  return { it, ask: age > 30 * DAY && Date.now() - (it.askAt || 0) > 30 * DAY };
}
const shelfAnswered = () => lsSet("onward.shelfDay", today());

// Three small things for today, chosen so there is nothing to decide.
function quest() {
  const id = "q-" + today(), start = startToday(), t = today();
  const cur = db.recs[id] && !db.recs[id].del ? db.recs[id] : { id, type: "quest", picks: [], rot: 0 };
  const isDone = (p) => { const r = db.recs[p.ref]; return !!r && (p.t === "habit" ? !r.del && habitDone(r, t) : taskDoneToday(r)); };
  // Finished quests are locked in (even if the task is deleted afterwards). Every other slot is
  // chosen again from what matters most right now, so a task added later can still become a quest.
  const used = new Set(cur.picks.filter(isDone).map((p) => p.ref)), fresh = [];
  const open = items().filter((i) => i.kind === "task" && !i.done && !i.shelf);
  const turn = (arr) => { const n = arr.length ? (cur.rot || 0) % arr.length : 0; return arr.slice(n).concat(arr.slice(0, n)); }; // "Shuffle" moves along each list
  const due = turn(open.filter((i) => i.at != null && i.at < start + DAY).sort((a, b) => (b.pri || 0) - (a.pri || 0) || a.at - b.at));
  const easy = turn(open.filter((i) => (i.energy === "low" || (i.est && i.est <= 15)) && (i.at == null || i.at < start + DAY)).sort((a, b) => (a.est || 99) - (b.est || 99)));
  const old = turn(open.filter((i) => i.at == null).sort((a, b) => (b.pri || 0) - (a.pri || 0) || (a.created || 0) - (b.created || 0)));
  const hs = turn(habits().filter((h) => !habitDone(h, t)));
  const room = () => used.size < 3;
  const take = (arr, ty) => { const x = arr.find((i) => !used.has(i.id)); if (x && room()) { used.add(x.id); fresh.push({ ref: x.id, t: ty }); } };
  if (!cur.picks.some((p) => p.t === "habit" && isDone(p))) take(hs, "habit");
  take(due, "item"); take(easy, "item");
  for (const [arr, ty] of [[due, "item"], [old, "item"], [hs, "habit"]]) for (let g = 0; g < 3 && room(); g++) take(arr, ty); // fill whatever is still empty
  // Keep every quest in the slot it already had where possible, so the list does not jump around.
  const picks = [], stay = new Set(fresh.map((p) => p.ref));
  for (let k = 0; k < 3; k++) { const p = cur.picks[k]; if (p && (isDone(p) || stay.has(p.ref))) { picks[k] = p; stay.delete(p.ref); } }
  const rest = fresh.filter((p) => stay.has(p.ref));
  for (let k = 0; k < 3 && rest.length; k++) if (!picks[k]) picks[k] = rest.shift();
  const out = picks.filter(Boolean);
  if (JSON.stringify(out) === JSON.stringify(cur.picks)) return cur;
  return put({ ...cur, picks: out });
}
const taskDoneToday = (r) => { const o = O(), t = today(); return !!r.done || logs().some((l) => l.ref === r.id && l.k === "task" && dayKey(l.at, o) === t); };
function questState(p) {
  const r = db.recs[p.ref];
  if (!r) return { title: "", ok: true, gone: true };
  const title = r.title || r.name || "";
  if (r.del) return { title, ok: true, gone: true }; // finished today, then deleted: it still counts
  return { title, ok: p.t === "habit" ? habitDone(r, today()) : taskDoneToday(r) };
}
function checkQuests() {
  const t = today(), q = db.recs["q-" + t], pre = "qb-" + t + "-", live = (id) => db.recs[id] && !db.recs[id].del;
  if (!q || q.del) return;
  const ok = new Set();
  for (const p of q.picks) {
    const s = questState(p), id = pre + p.ref;
    if (!s.ok) continue;
    ok.add(p.ref);
    if (!live(id)) { put({ id, type: "log", k: "quest", title: "Quest: " + s.title, at: Date.now(), xp: 15 }); floatXp(15); }
  }
  // A quest that was unticked gives its bonus back, and leaves the Done list.
  for (const id in db.recs) if (id.startsWith(pre) && live(id) && !ok.has(id.slice(pre.length))) del(id);
  const allId = "qa-" + t, all3 = q.picks.length === 3 && ok.size === 3;
  if (all3 && !live(allId)) { put({ id: allId, type: "log", k: "quest", title: "All three quests", at: Date.now(), xp: 30 }); toast("All three quests done. +30 XP 🎉"); confetti(null, 40); }
  else if (!all3 && live(allId)) del(allId);
}

// ================= actions =================
function newItem(p = {}) {
  const s = set();
  return { id: uid(), type: "item", kind: "task", title: "", step: "", notes: "", list: "", tags: [], pri: 0, at: null, allDay: true,
    dur: 60, rep: null, rem: [], nag: 0, subs: [], est: 0, energy: "", done: null, created: Date.now(), ...p,
    ...(p.rem ? {} : { rem: p.at != null || p.withRem ? [{ id: uid(), off: s.defOff || 0, ch: [...(s.defCh || [])] }] : [] }), withRem: undefined };
}
function toggleTask(id, el) {
  const it = db.recs[id];
  if (!it) return;
  if (it.done) {
    put({ ...it, done: null });
    const l = logs().filter((x) => x.ref === id && x.k === "task").sort((a, b) => b.at - a.at)[0];
    if (l) del(l.id);
    return;
  }
  const before = game().L;
  if (timer().ref === id && timer().phase === "focus" && timer().status !== "idle") foEnd(false);
  const cur = db.recs[id], t = Date.now(), l = taskLog(cur, t, set()), prev = { ...cur };
  put(complete(cur, t, set())); put(l);
  celebrate(l.xp, el, before);
  let extra = "", hid = "";
  if (cur.est && (cur.spent || 0) >= 60) { // guess vs. tracked time, kept so future guesses get better
    const actual = Math.max(1, Math.round(cur.spent / 60));
    hid = put({ id: "h" + uid(), type: "hist", title: cur.title, est: cur.est, actual, at: t }).id;
    extra = " You guessed " + dur(cur.est) + " and tracked " + dur(actual) + ".";
  }
  if (nw.id === id) { nw = { id: "", why: "" }; saveNw(); }
  const endT = startToday() + DAY, left = items().filter((x) => x.kind === "task" && !x.done && x.id !== id && x.at != null && x.at < endT && !x.shelf).length;
  const quickLeft = items().filter((x) => x.kind === "task" && !x.done && x.id !== id && (x.energy === "low" || (x.est && x.est <= 15))).length, wasQuick = it.energy === "low" || (it.est && it.est <= 15);
  if (!left && (it.at != null && it.at < endT)) {
    setTimeout(() => { confetti(el, 60); beep([523, 659, 784, 1047]); buzz([30, 40, 30, 40, 60]); }, 250);
    toast("Day cleared. Everything due today is done 🎉", () => { put(prev); del(l.id); if (hid) del(hid); });
    return;
  }
  if (wasQuick && !quickLeft) { setTimeout(() => confetti(el, 40), 200); toast("Last quick win done. Nice momentum ⚡", () => { put(prev); del(l.id); if (hid) del(hid); }); return; }
  toast((l.shelf ? "Finally done. +" : l.late ? "Done. Late still counts. +" : "Done. +") + l.xp + " XP" + (l.shelf ? " (" + l.shelf + " for the wait)." : ".") + extra, () => { put(prev); del(l.id); if (hid) del(hid); });
}
// Undo today's completion. A repeating task goes back to the date it had before it was ticked.
function untickTask(id) {
  const it = db.recs[id], o = O(), t = today();
  if (!it) return;
  if (it.done) return toggleTask(id);
  const l = logs().filter((x) => x.ref === id && x.k === "task" && dayKey(x.at, o) === t).sort((a, b) => b.at - a.at)[0];
  if (!l) return;
  const was = l.was || {};
  put({ ...it, at: l.prev != null ? l.prev : it.at, cnt: Math.max(0, (it.cnt || 1) - 1), spent: (was.spent || 0) + (it.spent || 0), left: was.left || it.left || "", subs: was.subs || it.subs });
  del(l.id);
}
function tickHabit(id, d, el) {
  const h = db.recs[id], k = today(), done = { ...(h.done || {}) }, freq = h.freq || 1, o = O();
  const undo = () => {
    if (!done[k]) return;
    done[k]--; if (!done[k]) delete done[k];
    put({ ...h, done });
    const l = logs().filter((x) => x.ref === id && x.k === "habit" && dayKey(x.at, o) === k).sort((a, b) => b.at - a.at)[0];
    if (l) del(l.id);
  };
  if (d < 0) return undo();
  if (!h.tally && (done[k] || 0) >= freq) return freq === 1 ? undo() : toast("Already complete for today. Use − to undo one.");
  const before = game().L;
  done[k] = (done[k] || 0) + 1;
  put({ ...h, done });
  const xp = h.tally && done[k] > freq ? 1 : 5 + (done[k] >= freq ? 5 : 0);
  put({ id: "l" + uid(), type: "log", k: "habit", ref: id, title: h.name, at: Date.now(), xp });
  celebrate(xp, el, before, h.tally ? done[k] === freq : done[k] >= freq);
}

// "call mom tomorrow 5pm #home !high every week" -> fields
function parseQuick(text) {
  const o = O(), now = Date.now(), t = today(), r = { tags: [], pri: 0, dk: "", tm: "", rep: null };
  const W3 = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const nextWd = (d) => { let k = addDays(t, 1); while (new Date(k + "T00:00:00Z").getUTCDay() !== d) k = addDays(k, 1); return k; };
  let s = " " + text + " ";
  s = s.replace(/\s#([\p{L}\d_-]+)/gu, (m, g) => { r.tags.push(g.toLowerCase()); return " "; });
  s = s.replace(/\s!(high|medium|med|low|[123])(?=\s)/i, (m, g) => { g = g.toLowerCase(); r.pri = g === "high" || g === "3" ? 3 : g === "low" || g === "1" ? 1 : 2; return " "; });
  s = s.replace(/\s(someday|some day|meaning to)(?=\s)/i, () => { r.shelf = 1; return " "; });
  s = s.replace(/\s(every\s?day|daily)(?=\s)/i, () => { r.rep = { f: "d", n: 1 }; return " "; });
  s = s.replace(/\s(every\s+weekday|weekdays)(?=\s)/i, () => { r.rep = { f: "w", n: 1, days: [1, 2, 3, 4, 5] }; return " "; });
  s = s.replace(/\s(every\s+week|weekly)(?=\s)/i, () => { r.rep = { f: "w", n: 1 }; return " "; });
  s = s.replace(/\s(every\s+month|monthly)(?=\s)/i, () => { r.rep = { f: "m", n: 1 }; return " "; });
  s = s.replace(/\severy\s+(sun|mon|tue|wed|thu|fri|sat)[a-z]*(?=\s)/i, (m, g) => { const d = W3.indexOf(g.toLowerCase()); r.rep = { f: "w", n: 1, days: [d] }; r.dk = nextWd(d); return " "; });
  s = s.replace(/\sin\s+(\d+)\s*(minutes?|mins?|hours?|hrs?|h|days?|d|weeks?|w)(?=\s)/i, (m, n, u) => {
    u = u[0].toLowerCase(); n = +n;
    if (u === "m" || u === "h") { const ts = now + n * (u === "m" ? MIN : 60 * MIN), d = loc(ts, o); r.dk = dayKey(ts, o); r.tm = pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()); }
    else r.dk = addDays(t, n * (u === "w" ? 7 : 1));
    return " ";
  });
  const MONS = "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?";
  const monthNo = (w) => ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].indexOf(w.slice(0, 3).toLowerCase()) + 1;
  const ymd = (y, m, d) => y + "-" + pad(m) + "-" + pad(d);
  // A day and month with no year means the next time that date comes round.
  const dated = (m0, d, mo, y) => { d = +d; if (d < 1 || d > 31 || mo < 1 || mo > 12) return m0; let k = ymd(y || +t.slice(0, 4), mo, d); if (!y && k < t) k = ymd(+t.slice(0, 4) + 1, mo, d); r.dk = k; return " "; };
  s = s.replace(/\sday after tomorrow(?=\s)/i, () => { r.dk = addDays(t, 2); return " "; });
  s = s.replace(new RegExp("\\s(?:on\\s+|by\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(" + MONS + ")(?:\\s+(\\d{4}))?(?=\\s)", "i"), (m0, d, mo, y) => dated(m0, d, monthNo(mo), +y || 0));
  s = s.replace(new RegExp("\\s(?:on\\s+|by\\s+)?(" + MONS + ")\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?(?=\\s)", "i"), (m0, mo, d, y) => dated(m0, d, monthNo(mo), +y || 0));
  s = s.replace(/\s(?:on|by|due)\s+(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?(?=\s)/i, (m0, d, mo, y) => dated(m0, d, +mo, y ? (+y < 100 ? 2000 + +y : +y) : 0));
  s = s.replace(/\s(?:on|by)\s+(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)(?=\s)/i, (m0, d) => { // "on the 25th"; a bare "1st draft" is left alone
    d = +d; if (d < 1 || d > 31) return m0;
    let [Y, M] = t.split("-").map(Number), k = ymd(Y, M, d);
    if (k < t) { M++; if (M > 12) { M = 1; Y++; } k = ymd(Y, M, d); }
    r.dk = k; return " ";
  });
  s = s.replace(/\snext month(?=\s)/i, () => { const [Y, M, D] = t.split("-").map(Number), last = new Date(Date.UTC(Y, M + 1, 0)).getUTCDate(); r.dk = new Date(Date.UTC(Y, M, Math.min(D, last))).toISOString().slice(0, 10); return " "; });
  s = s.replace(/\s(?:this\s+)?weekend(?=\s)/i, () => { const wd = new Date(t + "T00:00:00Z").getUTCDay(); r.dk = addDays(t, wd === 0 || wd === 6 ? 0 : 6 - wd); return " "; });
  s = s.replace(/\s(today|tonight|tomorrow|tmrw|tmr|next week)(?=\s)/i, (m, g) => {
    g = g.toLowerCase();
    if (g === "today") r.dk = t; else if (g === "tonight") { r.dk = t; r.tm = r.tm || "20:00"; } else r.dk = addDays(t, g === "next week" ? 7 : 1);
    return " ";
  });
  s = s.replace(/\s(?:on\s+|next\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday|mon|tue|wed|thu|fri)(?=\s)/i, (m, g) => { r.dk = nextWd(W3.indexOf(g.slice(0, 3).toLowerCase())); return " "; });
  s = s.replace(/\s(?:at\s+)?(\d{1,2})(?::([0-5]\d))?\s*(am|pm)(?=\s)/i, (m, h, mi, ap) => { r.tm = pad((+h % 12) + (ap.toLowerCase() === "pm" ? 12 : 0)) + ":" + (mi || "00"); return " "; });
  const pmGuess = (h) => (h >= 1 && h <= 6 ? h + 12 : h); // "at 5" almost always means 5 in the evening
  if (!r.tm) s = s.replace(/\s(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)(?=\s)/, (m, h, mi) => { r.tm = pad(h.length === 1 ? pmGuess(+h) : +h) + ":" + mi; return " "; });
  // "at 5" counts only at the very end, so "look at 5 papers" is not read as a time.
  if (!r.tm) s = s.replace(/\sat\s+(\d{1,2})\s+$/i, (m0, h) => { h = +h; if (h > 23) return m0; r.tm = pad(pmGuess(h)) + ":00"; return " "; });
  if (!r.tm) s = s.replace(/\s(?:at\s+|in the\s+)?(noon|morning|afternoon|evening)(?=\s)/i, (m, g) => { r.tm = { noon: "12:00", morning: "09:00", afternoon: "15:00", evening: "18:00" }[g.toLowerCase()]; return " "; });
  if ((r.tm || r.rep) && !r.dk) { r.dk = t; if (r.tm && keyTs(t, o, ...r.tm.split(":").map(Number)) < now) r.dk = addDays(t, 1); }
  r.title = s.trim().replace(/\s+/g, " ");
  return r;
}
function quickFields(text, ctx) {
  const p = parseQuick(text), o = O(), f = { title: p.title, tags: p.tags, pri: p.pri, rep: p.rep };
  const dk = p.dk || ctx.dk || "";
  if (dk) {
    f.allDay = !p.tm;
    f.at = p.tm ? keyTs(dk, o, ...p.tm.split(":").map(Number)) : keyTs(dk, o);
  }
  if (f.rep && f.rep.f === "m" && f.at != null) f.rep.dom = loc(f.at, o).getUTCDate();
  if ((p.shelf || ctx.shelf) && f.at == null) { f.shelf = 1; f.shelfAt = Date.now(); }
  if (ctx.list) f.list = ctx.list;
  if (ctx.tag && !f.tags.includes(ctx.tag)) f.tags.push(ctx.tag);
  return f;
}
function quickPreview(text) {
  const p = parseQuick(text), o = O(), out = [];
  if (p.dk) out.push("📅 " + fmtDay(keyTs(p.dk, o), o, Date.now()) + (p.tm ? ", " + fmtTime(keyTs(p.dk, o, ...p.tm.split(":").map(Number)), o) : ""));
  if (p.shelf && !p.dk) out.push("🗂 Meaning to");
  if (p.rep) out.push("↻ " + repText(p.rep));
  if (p.pri) out.push(["", "Low", "Medium", "High"][p.pri] + " priority");
  for (const t of p.tags) out.push("#" + t);
  return out.join("  ·  ");
}

// ================= body: water, sleep, steps, weight =================
const BODY = { water: ["💧", "Water", "waterGoal"], sleep: ["😴", "Sleep", "sleepGoal"], steps: ["👣", "Steps", "stepGoal"], weight: ["⚖️", "Weight", ""] };
const BKEYS = ["water", "sleep", "steps", "weight"];
const bodyOn = (k) => { const r = db.recs["b-" + k]; return r && !r.del ? r : null; };
const bodyVal = (k, m) => { const r = bodyOn(k); return r && r[m] != null ? r[m] : null; };
const nf = (n) => Math.round(n).toLocaleString("en-IN");
const fmtSleep = (m) => Math.floor(m / 60) + "h" + (m % 60 ? " " + (m % 60) + "m" : "");
const lb = () => set().wUnit === "lb";
const toKg = (v) => (lb() ? v / 2.20462 : v);
const fmtW = (kg) => (Math.round((lb() ? kg * 2.20462 : kg) * 10) / 10) + " " + (lb() ? "lb" : "kg");
const bfmt = (m, v) => m === "water" ? nf(v) + " ml" : m === "sleep" ? fmtSleep(v) : m === "steps" ? nf(v) : fmtW(v);
function parseSleep(s) {
  s = String(s).trim().toLowerCase().replace(/\s+/g, ""); let m;
  if ((m = s.match(/^(\d{1,2}):(\d{2})$/))) return +m[1] * 60 + +m[2];
  if ((m = s.match(/^(\d+(?:\.\d+)?)h(?:ours?|rs?)?(?:(\d{1,2})m?(?:in)?)?$/))) return Math.round(+m[1] * 60 + (+m[2] || 0));
  if ((m = s.match(/^(\d+)m(?:in)?$/))) return +m[1];
  if ((m = s.match(/^(\d+(?:\.\d+)?)$/))) return Math.round(+m[1] < 24 ? +m[1] * 60 : +m[1]);
  return null;
}
function parseNum(s, m) {
  s = String(s).trim().toLowerCase().replace(/,/g, ""); let k = 1;
  if (m === "steps" && /k$/.test(s)) { k = 1000; s = s.slice(0, -1); }
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  return +s * k;
}
function bodyParse(m, s) {
  const v = m === "sleep" ? parseSleep(s) : parseNum(s, m);
  if (v == null || !(v > 0)) return null;
  if (m === "sleep") return v <= 1440 ? v : null;
  if (m === "water") return v <= 20000 ? Math.round(v) : null;
  if (m === "steps") return v <= 200000 ? Math.round(v) : null;
  const kg = toKg(v); return kg >= 20 && kg <= 400 ? Math.round(kg * 100) / 100 : null;
}
// Sets one reading for a day (null clears it). Reaching a goal is worth 5 XP, and drops back out if the number falls under it.
function bodySet(k, m, v) {
  const r = bodyOn(k), n = { ...(r || { id: "b-" + k, type: "body", day: k }) };
  if (v == null) delete n[m]; else n[m] = v;
  if (BKEYS.some((x) => n[x] != null)) put(n); else if (r) del(r.id);
  const s = set(), o = O();
  for (const x of ["water", "sleep", "steps"]) {
    const id = "bg-" + x + "-" + k, val = bodyVal(k, x), met = val != null && val >= s[BODY[x][2]], l = db.recs[id];
    if (met && (!l || l.del)) put({ id, type: "log", k: "bonus", title: BODY[x][1] + " goal reached", at: k === today() ? Date.now() : keyTs(k, o) + 12 * 3600e3, xp: 5 });
    else if (!met && l && !l.del) del(id);
  }
}
const bodyDays = (n) => { const o = O(), t = today(), out = []; for (let i = n - 1; i >= 0; i--) out.push(addDays(t, -i)); return out; };
const bodySeries = (m, n) => bodyDays(n).map((k) => [k, bodyVal(k, m)]);
function bodyAvg(m, n) { const v = bodySeries(m, n).map((x) => x[1]).filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; }
function bodyHit(m, n) { const g = set()[BODY[m][2]], d = bodySeries(m, n); return [d.filter((x) => x[1] != null && x[1] >= g).length, d.filter((x) => x[1] != null).length]; }
const shortDay = (k) => { const d = new Date(k + "T00:00:00Z"); return d.getUTCDate() + " " + MO[d.getUTCMonth()]; };

function bodyBars(m, n) {
  const g = set()[BODY[m][2]], d = bodySeries(m, n), W = 300, H = 96, bw = W / n, mx = Math.max(g, ...d.map((x) => x[1] || 0), 1) * 1.08, gy = H - (g / mx) * H;
  let s = '<svg class="bchart" viewBox="0 0 ' + W + " " + (H + 16) + '" role="img" aria-label="' + BODY[m][1] + ' over the last ' + n + ' days"><line x1="0" x2="' + W + '" y1="' + gy.toFixed(1) + '" y2="' + gy.toFixed(1) + '" class="bgoal"/>';
  d.forEach(([k, v], i) => {
    const x = i * bw + bw * 0.2, w = bw * 0.6;
    if (v != null) { const h = Math.max(2, (v / mx) * H); s += '<rect x="' + x.toFixed(1) + '" y="' + (H - h).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" class="' + (v >= g ? "bhit" : "bmiss") + '"><title>' + shortDay(k) + ": " + bfmt(m, v) + "</title></rect>"; }
    else s += '<rect x="' + x.toFixed(1) + '" y="' + (H - 2) + '" width="' + w.toFixed(1) + '" height="2" rx="1" class="bnone"/>';
  });
  s += '<text x="0" y="' + (H + 12) + '" class="blab">' + shortDay(d[0][0]) + '</text><text x="' + W + '" y="' + (H + 12) + '" text-anchor="end" class="blab">Today</text></svg>';
  return s + '<div class="bkey"><i class="bhit"></i> goal reached <i class="bmiss"></i> under <span class="bgl"></span> goal</div>';
}
function bodyLine(n) {
  const pts = bodySeries("weight", n).map(([k, v], i) => [i, v]).filter((p) => p[1] != null);
  if (pts.length < 2) return '<p class="hint">Log your weight on two different days to see the trend.</p>';
  const g = set().wGoal || 0, vs = pts.map((p) => p[1]).concat(g ? [g] : []), lo = Math.min(...vs), hi = Math.max(...vs), pad_ = Math.max(0.5, (hi - lo) * 0.15), a = lo - pad_, b = hi + pad_, W = 300, H = 96;
  const X = (i) => 6 + (i / (n - 1)) * (W - 12), Y = (v) => H - ((v - a) / (b - a)) * H;
  let s = '<svg class="bchart" viewBox="0 0 ' + W + " " + (H + 16) + '" role="img" aria-label="Weight over the last ' + n + ' days">';
  if (g) s += '<line x1="0" x2="' + W + '" y1="' + Y(g).toFixed(1) + '" y2="' + Y(g).toFixed(1) + '" class="bgoal"/>';
  s += '<polyline points="' + pts.map((p) => X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1)).join(" ") + '" class="bline"/>';
  for (const p of pts) s += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="3.2" class="bdot"><title>' + shortDay(addDays(today(), p[0] - (n - 1))) + ": " + fmtW(p[1]) + "</title></circle>";
  s += '<text x="0" y="' + (H + 12) + '" class="blab">' + shortDay(addDays(today(), -(n - 1))) + '</text><text x="' + W + '" y="' + (H + 12) + '" text-anchor="end" class="blab">Today</text></svg>';
  return s;
}
const lastWeight = (before) => { const ks = Object.values(db.recs).filter((r) => r.type === "body" && !r.del && r.weight != null && (!before || r.day < before)).sort((a, b) => (a.day < b.day ? 1 : -1)); return ks[0] || null; };

function bodyCard(m) {
  const s = set(), t = today(), v = bodyVal(t, m), g = s[BODY[m][2]], [ic, nm] = BODY[m];
  let top, ctl = "";
  if (m === "weight") {
    const cur = v != null ? { day: t, weight: v } : lastWeight(), prev = lastWeight(cur ? cur.day : t);
    top = cur ? "<b>" + fmtW(cur.weight) + "</b>" + (cur.day !== t ? ' <span class="muted">· ' + shortDay(cur.day) + "</span>" : "") : '<span class="muted">Not logged yet</span>';
    const sub = [];
    if (cur && prev) { const dl = cur.weight - prev.weight; sub.push((dl > 0 ? "+" : dl < 0 ? "−" : "±") + fmtW(Math.abs(dl)) + " since " + shortDay(prev.day)); }
    if (cur && s.wGoal) { const left = cur.weight - s.wGoal; sub.push(Math.abs(left) < 0.05 ? "At your target" : fmtW(Math.abs(left)) + (left > 0 ? " to go" : " under target")); }
    ctl = (sub.length ? '<div class="me">' + esc(sub.join(" · ")) + "</div>" : "") + '<div class="r2 bin"><input class="in" id="bwIn" inputmode="decimal" placeholder="Today, in ' + (lb() ? "lb" : "kg") + '" aria-label="Weight today"><button class="btn sm" data-a="bodyQuick" data-m="weight">Save</button></div>';
    return '<div class="card bd"><div class="bdh"><span class="bdi">' + ic + "</span><b>" + nm + '</b><button class="btn ghost sm" data-a="bodyHist" data-m="' + m + '">History ›</button></div><div class="bdv">' + top + "</div>" + ctl + "</div>";
  }
  const pct = v != null && g ? Math.min(100, Math.round((100 * v) / g)) : 0, avg = bodyAvg(m, 7), [hit, logged] = bodyHit(m, 7);
  top = v != null ? "<b>" + bfmt(m, v) + '</b> <span class="muted">/ ' + bfmt(m, g) + (v >= g ? " ✓" : "") + "</span>" : '<span class="muted">Goal ' + bfmt(m, g) + " · not logged yet</span>";
  const wr = m === "water" ? wrem() : null, sub0 = wr && wr.on ? "Reminders " + wr.from + "–" + wr.to + ", every " + wr.every / 60 + " h" + ". " : "";
  const sub = sub0 + (logged ? "7 days: goal " + hit + " of " + logged + " logged" + (avg != null ? " · avg " + bfmt(m, avg) : "") : "");
  if (m === "water") ctl = '<div class="r3"><button class="btn ghost sm" data-a="water" data-v="100">+100</button><button class="btn ghost sm" data-a="water" data-v="250">+250</button><button class="btn ghost sm" data-a="water" data-v="500">+500</button><button class="btn ghost sm" data-a="water" data-v="-100" aria-label="Undo 100 ml">−100</button></div>' +
    '<div class="r2 bin"><input class="in" id="bwaIn" inputmode="numeric" placeholder="Other amount, ml" aria-label="Other amount in ml"><button class="btn sm" data-a="water" data-v="custom">Add</button></div>';
  else if (m === "sleep") ctl = '<div class="r2 bin"><input class="in" id="bsIn" placeholder="Last night, e.g. 7:30 or 7.5" aria-label="Sleep last night"><button class="btn sm" data-a="bodyQuick" data-m="sleep">Save</button></div>';
  else ctl = '<div class="r2 bin"><input class="in" id="bpIn" inputmode="numeric" placeholder="Total so far today" aria-label="Steps today"><button class="btn sm" data-a="bodyQuick" data-m="steps">Save</button></div>';
  return '<div class="card bd"><div class="bdh"><span class="bdi">' + ic + "</span><b>" + nm + '</b><button class="btn ghost sm" data-a="bodyHist" data-m="' + m + '">History ›</button></div><div class="bdv">' + top + '</div><div class="bar"><i style="width:' + pct + '%"></i></div>' + (sub ? '<div class="me">' + esc(sub) + "</div>" : "") + ctl + "</div>";
}
function vBody() {
  return '<p class="hint" style="margin:2px 4px 10px">Type what you have. Reaching a goal gives 5 XP. Steps are entered by hand, as a web app cannot read your phone’s step counter.</p>' + BKEYS.map(bodyCard).join("") +
    '<button class="btn ghost pick" data-a="bodyGoals">Set goals and units</button>';
}
const bodyToday = () => {
  const t = today(), p = [];
  const w = bodyVal(t, "water"), sl = bodyVal(t, "sleep"), st = bodyVal(t, "steps"), wt = bodyVal(t, "weight");
  p.push("💧 " + (w != null ? nf(w) : "–"));
  return '<div class="card bdt"><button class="bdtl" data-a="tab" data-v="body" aria-label="Open the Body tab">' + p.join('<span class="dot"> · </span>') + ' <span class="muted">›</span></button><button class="btn soft sm" data-a="water" data-v="100" aria-label="Add 100 ml of water">+100 ml</button></div>';
};
function bodyHistBody(m) {
  const s = set(), g = s[BODY[m][2]], recs = Object.values(db.recs).filter((r) => r.type === "body" && !r.del && r[m] != null).sort((a, b) => (a.day < b.day ? 1 : -1)).slice(0, 40);
  let h = (m === "weight" ? bodyLine(Math.min(90, Math.max(7, Math.round((keyTs(today(), O()) - keyTs(((recs[recs.length - 1] || {}).day) || today(), O())) / DAY) + 1))) : bodyBars(m, 14));
  h += '<div class="r2 bin">' + pickField("date", 'id="bhDay"', today(), "Day", { max: today() }) + '<input class="in" id="bhVal" placeholder="' + (m === "weight" ? lb() ? "lb" : "kg" : m === "sleep" ? "7:30" : m === "water" ? "ml" : "steps") + '" aria-label="Value"><button class="btn sm" data-a="bodyAdd" data-m="' + m + '">Save</button></div>';
  h += '<p class="hint">Saving over a day replaces what was there.</p><div class="sec">Recent</div>';
  h += recs.length ? '<div class="card list">' + recs.map((r) => '<div class="row"><div class="rt"><div class="ti">' + shortDay(r.day) + " · " + bfmt(m, r[m]) + (m !== "weight" && r[m] >= g ? " ✓" : "") + '</div></div><button class="btn ghost sm" data-a="bodyDel" data-m="' + m + '" data-d="' + r.day + '" aria-label="Delete ' + shortDay(r.day) + '">✕</button></div>').join("") + "</div>" : '<div class="card empty">Nothing logged yet.</div>';
  return h;
}
function bodyGoalsBody() {
  const s = set();
  return '<span class="lab">Water goal, ml a day</span><input class="in" inputmode="numeric" data-c="bg" data-k="waterGoal" value="' + s.waterGoal + '">' +
    '<span class="lab" style="margin-top:12px">Sleep goal</span><select class="in" data-c="bg" data-k="sleepGoal">' + opts([360, 390, 420, 450, 480, 510, 540, 600].map((m) => [m, fmtSleep(m)]), s.sleepGoal) + "</select>" +
    '<span class="lab" style="margin-top:12px">Step goal a day</span><input class="in" inputmode="numeric" data-c="bg" data-k="stepGoal" value="' + s.stepGoal + '">' +
    '<span class="lab" style="margin-top:12px">Weight unit</span><select class="in" data-c="bg" data-k="wUnit">' + opts([["kg", "Kilograms"], ["lb", "Pounds"]], s.wUnit) + "</select>" +
    '<span class="lab" style="margin-top:12px">Target weight, optional (' + (lb() ? "lb" : "kg") + ')</span><input class="in" inputmode="decimal" data-c="bg" data-k="wGoal" placeholder="Leave empty for none" value="' + (s.wGoal ? Math.round((lb() ? s.wGoal * 2.20462 : s.wGoal) * 10) / 10 : "") + '">' +
    '<div class="sec">Water reminders</div>' + waterRemHtml() + '<div class="msg" id="mBg"></div>';
}
const wrem = () => ({ ...DEF.waterRem, ...(set().waterRem || {}) });
function waterRemHtml() {
  const w = wrem(), chs = [["push", "Push"], ["tg", "Telegram"], ["email", "Email"]];
  return '<select class="in" data-c="wr" data-k="on">' + opts([["0", "Off"], ["1", "On"]], w.on ? "1" : "0") + "</select>" +
    (w.on ? '<div class="r2" style="margin-top:12px"><div><span class="lab">From</span>' + pickField("time", 'data-c="wr" data-k="from"', w.from, "Water reminders from") + '</div><div><span class="lab">Until</span>' + pickField("time", 'data-c="wr" data-k="to"', w.to, "Water reminders until") + '</div></div>' +
    '<span class="lab" style="margin-top:12px">How often</span><select class="in" data-c="wr" data-k="every">' + opts([[60, "Every hour"], [90, "Every 1.5 hours"], [120, "Every 2 hours"], [180, "Every 3 hours"], [240, "Every 4 hours"]], w.every) + "</select>" +
    '<span class="lab" style="margin-top:12px">Send by</span><div class="chips">' + chs.map(([k, l]) => '<button class="chip" data-a="wrCh" data-v="' + k + '" aria-pressed="' + w.ch.includes(k) + '">' + l + "</button>").join("") + "</div>" +
    '<p class="hint" style="margin-top:8px">Stops for the day once you reach your water goal, and stays quiet during your quiet hours. Needs sync turned on.</p>' : "");
}
// ================= views =================
const ui = { tab: "today", filter: "inbox", q: "", month: today().slice(0, 7), sel: today(), calMode: "month", showDone: false,
  hcal: "all", hmonth: today().slice(0, 7), hSort: lsGet("onward.hsort") === "tag" ? "tag" : "manual", hFilter: "", selecting: false, selected: {}, collapsed: {}, foRef: "" };
const TABS = [["today", "Today"], ["tasks", "Tasks"], ["wins", "Quick wins", "Wins"], ["line", "Timeline", "Day"], ["cal", "Calendar", "Cal"], ["habits", "Habits"], ["body", "Body"], ["focus", "Focus"]];

const taskCol = (it) => { const L = listOf(it); return L ? L.color : /^#[0-9a-f]{6}$/i.test(it.color || "") ? it.color : cssHex("--accent", "#12594F"); };
const listOf = (it) => (it.list && db.recs[it.list] && !db.recs[it.list].del ? db.recs[it.list] : null);
// Task icon on the left (tapping the row opens the details) and a separate tick circle at the right end.
function taskIcon(it, cls) {
  const col = taskCol(it);
  return '<span class="' + cls + '" style="--hc:' + esc(col) + '">' + (it.icon ? iconHtml(it.icon, 1) : "") + "</span>";
}
function taskTick(it, cls) {
  return '<button class="' + cls + '" style="--hc:' + esc(taskCol(it)) + ";--ik:" + inkOn(taskCol(it)) + '" data-a="toggle" data-id="' + it.id + '" aria-pressed="' + !!it.done + '" aria-label="' + (it.done ? "Mark not done: " : "Mark done: ") + esc(it.title) + '"></button>';
}
// Done as far as today goes: finished, or a repeat that was ticked today and has moved on to a later day.
function doneForToday(it) {
  if (it.done) return true;
  return !!it.rep && it.at != null && it.at >= startToday() + DAY && taskDoneToday(it);
}
function row(it, opt = {}) {
  const o = O(), now = Date.now(), v = dayView(it, opt.occ != null ? opt.occ : it.at, o), at = v.at, meta = [], L = listOf(it);
  it = v.it; // a day moved on the timeline shows its own time
  const ticked = !!opt.today3 && !it.done && doneForToday(it);
  const late = it.kind === "task" && !it.done && at != null && at < (it.allDay ? startToday() : now);
  const endAt = it.kind === "event" && !it.allDay && it.dur && at != null ? at + it.dur * MIN : null;
  const endTxt = endAt == null ? "" : " – " + (dayKey(endAt, o) === dayKey(at, o) ? "" : fmtDay(endAt, o, now) + " ") + fmtTime(endAt, o);
  if (ticked) meta.push("Done today · next " + esc(fmtDay(it.at, o, now)));
  else if (at != null) meta.push('<span class="' + (late ? "late" : "") + '">' + esc((opt.timeOnly ? (it.allDay ? "All day" : fmtTime(at, o)) : fmtWhen({ at, allDay: it.allDay }, o, now)) + endTxt) + "</span>");
  if (onShelf(it)) meta.push("Meaning to · " + waited(it));
  if (it.kind === "event" && !it.allDay && it.dur) meta.push("⏱ " + dur(it.dur));
  if (it.rep) meta.push("↻ " + esc(repText(it.rep) + untilText(it.rep)));
  if (L && !opt.noList) meta.push('<span class="ldot" style="background:' + esc(L.color) + '"></span>' + esc(L.name));
  if (it.subs && it.subs.length) meta.push(it.subs.filter((s) => s.d).length + "/" + it.subs.length);
  if (it.est) meta.push("⏱ " + dur(it.est));
  if (it.kind === "task" && it.pri) meta.push('<span class="pri p' + it.pri + '">' + ["", "Low", "Medium", "High"][it.pri] + " priority</span>");
  for (const t of it.tags || []) meta.push('<span class="tag">#' + esc(t) + "</span>");
  const lead = it.kind === "event"
    ? '<span class="evbar" style="background:' + esc(taskCol(it)) + '"></span>'
    : taskIcon(it, "tico");
  const gr = opt.grip ? '<span class="grip" aria-label="Drag to reorder ' + esc(it.title) + '" role="button" tabindex="0" data-id="' + it.id + '">' + GRIP + "</span>" : "";
  const tickBtn = ticked ? '<button class="tick" style="--hc:' + esc(taskCol(it)) + ";--ik:" + inkOn(taskCol(it)) + '" data-a="untick" data-k="task" data-id="' + it.id + '" aria-pressed="true" aria-label="Mark not done: ' + esc(it.title) + '"></button>' : taskTick(it, "tick");
  return '<div class="row' + (it.kind === "task" && !opt.ghost && !ticked ? " task" : "") + (it.done || ticked ? " done" : "") + (opt.ghost ? " ghost" : "") + '" data-a="edit" data-id="' + it.id + '" role="button" tabindex="0">' + gr + lead +
    '<div class="rt"><div class="ti">' + esc(it.title) + "</div>" + (it.step && !it.done ? '<div class="st">→ ' + esc(it.step) + "</div>" : "") +
    (meta.length ? '<div class="me">' + meta.join(" · ") + "</div>" : "") + "</div>" + (it.kind === "task" && !opt.ghost ? tickBtn : "") + "</div>";
}
const quickAdd = (ph) => '<div class="card qa"><input id="qa" type="text" list="names" enterkeyhint="done" autocomplete="off" placeholder="' + esc(ph) +
  '" aria-label="Quick add"><button data-a="qaAdd" aria-label="Add">+</button></div><div class="qap" id="qap"></div>';
// A ticked-off circle in the Done lists. Tapping it undoes the tick.
const doneTick = (l) => { const r = db.recs[l.ref]; return r && !r.del && (l.k === "task" || l.k === "habit") ? '<button class="tick" style="--hc:var(--accent);--ik:var(--accent-ink)" data-a="untick" data-k="' + l.k + '" data-id="' + l.ref + '" aria-pressed="true" aria-label="Mark not done: ' + esc(l.title) + '"></button>' : '<button class="tick" style="--hc:var(--accent);--ik:var(--accent-ink)" data-a="logDel" data-id="' + l.id + '" aria-pressed="true" aria-label="Remove from today: ' + esc(l.title) + '"></button>'; };
const habitRow = (h, m = {}) => {
  const k = today(), n = (h.done || {})[k] || 0, freq = h.freq || 1, full = n >= freq, st = habitStats(h), col = calColor(h.color), times = habitTimes(h);
  const lead = m.selecting ? '<button class="chk sq" data-a="hSelect" data-id="' + h.id + '" aria-pressed="' + !!ui.selected[h.id] + '" aria-label="Select ' + esc(h.name) + '"></button>'
    : m.grip ? '<span class="grip" aria-label="Drag to reorder ' + esc(h.name) + '" role="button" tabindex="0" data-id="' + h.id + '">' + GRIP + "</span>" : "";
  return '<div class="hrow" data-id="' + h.id + '">' + lead + '<span class="tico" style="--hc:' + esc(col) + '" data-a="habitOpen" data-id="' + h.id + '" role="button" tabindex="-1">' + (h.icon ? iconHtml(h.icon, 1) : "") + "</span>" +
    '<div class="rt" data-a="habitOpen" data-id="' + h.id + '" role="button" tabindex="0"><div class="ti">' + esc(h.name) + '</div><div class="me">' +
    (st.cur ? "🔥 " + st.cur + " day" + (st.cur > 1 ? "s" : "") : "Start today") + (habitSlot(h) ? " · 🕒 " + esc(habitSlot(h)) : "") + (times.length && !habitSlot(h) ? " · " + esc(times.join(", ")) : "") + (h.dur ? " · ⏱ " + dur(h.dur) : "") +
    (h.tag && !m.noTag ? ' · <span class="tag">#' + esc(h.tag) + "</span>" : "") + "</div></div>" +
    (n > 0 && (freq > 1 || h.tally) ? '<button class="minus" data-a="habitMinus" data-id="' + h.id + '" aria-label="Undo one">−</button>' : "") +
    (m.selecting ? "" : '<button class="tick' + (h.tally ? " tally" : "") + '" style="--hc:' + esc(col) + ";--ik:" + inkOn(col) + '" data-a="habit" data-id="' + h.id + '" aria-pressed="' + full + '" aria-label="' + (h.tally ? "Add one to " : full ? "Undo " : "Check off ") + esc(h.name) + '">' + (h.tally ? "<b>" + (n || "+") + "</b>" : freq > 1 && !full ? "<b>" + n + "/" + freq + "</b>" : "") + "</button>") + "</div>";
};
// Manual order, or grouped under tag headings that fold away.
function habitList(hs, m = {}) {
  if (ui.hSort !== "tag") return hs.map((h) => habitRow(h, m)).join("");
  const t = today();
  return tagGroups(hs).map((g) => '<div class="ghead" data-a="hGroup" data-v="' + esc(g.key) + '" role="button" tabindex="0" aria-expanded="' + !ui.collapsed[g.key] + '"><b>' + (g.key ? "#" + esc(g.label) : "No tag") +
    "</b><span>" + g.tasks.filter((h) => habitDone(h, t)).length + "/" + g.tasks.length + " " + (ui.collapsed[g.key] ? "▸" : "▾") + "</span></div>" +
    (ui.collapsed[g.key] ? "" : g.tasks.map((h) => habitRow(h, { ...m, noTag: true })).join(""))).join("");
}
const byAt = (a, b) => (a.at == null) - (b.at == null) || a.at - b.at || (b.pri || 0) - (a.pri || 0);

// A day laid out by the clock: timed tasks and events as blocks sized by how long they take.
const real = (it) => (it.kind === "event" ? it.dur || 60 : it.est || 0);
const TLPX = 2; // pixels per minute: a block's top and bottom sit exactly on its start and end times
// Started before today and, by its length, still going now: it is not carried over yet.
function running(i) {
  if (i.done || i.at == null) return false;
  const v = dayView(i, i.at, O());
  return !v.it.allDay && v.at < startToday() && v.at + real(v.it) * MIN > Date.now();
}
// What began on an earlier day and runs past midnight into day k, with the minutes spent before and after it.
function carried(k, force) {
  const o = O(), from = keyTs(k, o), out = [], map = dayMap(from - 10 * DAY, from);
  for (const d in map) for (const x of map[d]) {
    if (x.it.allDay || (x.it.done && !force)) continue;
    const full = real(x.it), before = Math.round((from - x.occ) / MIN);
    if (full > before) out.push({ x, m: 0, len: Math.max(15, Math.min(full - before, 1440)), full, before, from: dayKey(x.occ, o), cont: true });
  }
  const pk = addDays(k, -1);
  for (const h0 of habits()) {
    const ov = (h0.ov || {})[pk], m0 = ov && ov.m != null ? ov.m : toMin(h0.start), full = (ov && ov.len) || h0.dur || 0;
    if (m0 == null || pk < dayKey(h0.created || 0, o) || m0 + full <= 1440) continue;
    out.push({ hb: h0, m: 0, len: Math.max(15, m0 + full - 1440), full, before: 1440 - m0, from: pk, start: m0, cont: true });
  }
  return out;
}
function timeline(list, k, force) {
  const o = O(), PX = TLPX, ev = [];
  for (const x of list) {
    if (x.it.allDay) continue;
    const d = loc(x.occ, o), m = d.getUTCHours() * 60 + d.getUTCMinutes(), len = Math.max(15, Math.min(x.it.kind === "event" ? x.it.dur || 60 : x.it.est || 30, 1440 - m));
    ev.push({ x, m, len });
  }
  for (const h0 of habits()) { // habits with a time slot sit on the timeline too, every day from the day they began
    const ov = (h0.ov || {})[k], m0 = ov && ov.m != null ? ov.m : toMin(h0.start);
    if (m0 == null || k < dayKey(h0.created || 0, o)) continue;
    const hb = ov ? { ...h0, start: minTo(m0), dur: ov.len || h0.dur, end: ov.len || h0.dur ? minTo(m0 + (ov.len || h0.dur)) : "" } : h0;
    ev.push({ hb, m: m0, len: Math.max(15, Math.min(hb.dur || 30, 1440 - m0)) });
  }
  for (const e of ev) { // the part up to midnight stays on this day; the rest shows on the next
    e.start = e.m; e.full = e.hb ? e.hb.dur || 0 : real(e.x.it); e.over = e.m + e.full > 1440;
  }
  const over = carried(k, force), t0 = loc(Date.now(), o), mins = t0.getUTCHours() * 60 + t0.getUTCMinutes();
  // Open at the morning, unless something from last night is still going.
  const first = k === today() && over.some((e) => e.len > mins) ? 0 : ev.length ? Math.min(...ev.map((e) => e.m)) : 480;
  ev.push(...over);
  if (!ev.length && !force) return "";
  ev.sort((a, b) => a.m - b.m);
  // Only blocks that actually overlap share columns; the rest keep the full width.
  for (let i = 0, ends = [], from = 0, maxEnd = -1; i <= ev.length; i++) {
    if (i === ev.length || ev[i].m >= maxEnd) { for (let j = from; j < i; j++) ev[j].lanes = ends.length; from = i; ends = []; maxEnd = -1; if (i === ev.length) break; }
    const e = ev[i]; let l = ends.findIndex((t) => t <= e.m); if (l < 0) l = ends.length; ends[l] = e.m + e.len; e.lane = l; maxEnd = Math.max(maxEnd, e.m + e.len);
  }
  const nd = loc(Date.now(), o), nowM = k === today() ? nd.getUTCHours() * 60 + nd.getUTCMinutes() : -1;
  let lo = Math.floor(Math.min(...ev.map((e) => e.m)) / 60) * 60, hi = Math.max(lo + 120, Math.ceil(Math.max(...ev.map((e) => e.m + e.len)) / 60) * 60);
  if (force) { lo = 0; hi = Math.max(ev.length ? hi : 1440, 1440); }
  let h = (force ? '<span id="tlTop" data-first="' + first + '"></span>' : "") + '<div class="tl" data-lo="' + lo + '" data-k="' + k + '" style="height:' + Math.round((hi - lo) * PX) + 'px">';
  for (let m = lo; m <= hi; m += 60) h += '<span class="tlh" style="top:' + Math.round((m - lo) * PX) + 'px">' + ((m / 60) % 12 || 12) + (m / 60 < 12 || m / 60 === 24 ? " AM" : " PM") + "</span>";
  // The drag handle sits where the block really ends, so the half that stops at midnight has none.
  const grip = (e, id) => (e.over ? "" : '<i class="tlr" data-id="' + id + '"' + (e.cont ? ' data-k="' + e.from + '" data-before="' + e.before + '"' : "") + ' aria-hidden="true"></i>');
  const clock = (min) => fmtT(minTo(min));
  for (const e of ev) {
    const startMin = e.cont ? 1440 - e.before % 1440 : e.start;
    const night = e.cont ? "until " + clock(e.m + e.len) + " · from " + (e.before > 1440 ? fmtDay(keyTs(e.from, o, 12), o, Date.now()) : clock(startMin)) : e.over ? clock(startMin) + " – " + clock(startMin + e.full) + " next day" : "";
    const cls = (e.len * PX < 56 ? " short" : "") + (e.cont ? " cont" : "");
    if (e.hb) {
      const hb = e.hb, col = calColor(hb.color), fin = ((hb.done || {})[k] || 0) >= (hb.freq || 1);
      h += '<div class="tlb habit' + cls + (fin ? " done" : "") + '" data-a="habitEdit" data-id="' + hb.id + '" role="button" tabindex="0" style="top:' + (Math.round((e.m - lo) * PX) + 1) + "px;height:" + (Math.round(e.len * PX) - 1) + "px;left:calc(" + (100 * e.lane) / e.lanes + "% + 3px);width:calc(" + 100 / e.lanes + "% - 8px);--c:" + esc(col) + '">' +
        (hb.icon ? '<span class="tlk ev">' + iconHtml(hb.icon, 1) + "</span>" : "") + '<div class="tlt"><b>' + esc(hb.name) + "</b><span>" + esc(night || habitSlot(hb) || fmtT(hb.start)) + " · habit</span></div>" +
        (k === today() && !e.cont ? '<button class="tick sm" style="--hc:' + esc(col) + ";--ik:" + inkOn(col) + '" data-a="habit" data-id="' + hb.id + '" aria-pressed="' + fin + '" aria-label="' + (fin ? "Undo " : "Check off ") + esc(hb.name) + '"></button>' : "") + grip(e, hb.id) + '</div>';
      continue;
    }
    const it = e.x.it, col = taskCol(it), t = fmtTime(e.x.occ, o);
    h += '<div class="tlb' + cls + (it.done ? " done" : "") + '" data-a="edit" data-id="' + it.id + '" role="button" tabindex="0" style="top:' + (Math.round((e.m - lo) * PX) + 1) + "px;height:" + (Math.round(e.len * PX) - 1) + "px;left:calc(" + (100 * e.lane) / e.lanes + "% + 3px);width:calc(" + 100 / e.lanes + "% - 8px);--c:" + esc(col) + '">' + (it.icon ? '<span class="tlk ev">' + iconHtml(it.icon, 1) + "</span>" : "") + '<div class="tlt"><b>' + esc(it.title) + "</b><span>" + (night || t + (real(it) ? " · " + dur(real(it)) : "")) + "</span></div>" + (it.kind === "task" ? taskTick(it, "tick sm") : "") + grip(e, it.id) + "</div>";
  }
  if (nowM >= lo && nowM <= hi) h += '<div class="tlnow" style="top:' + Math.round((nowM - lo) * PX) + 'px"></div>';
  return h + "</div>";
}
// Sunday and Monday: a look back at the last seven days. Shown once, then dismissed.
function recapCard() {
  const o = O(), t = today(), wd = loc(Date.now(), o).getUTCDay();
  if (wd !== 0 && wd !== 1) return "";
  const wk = wd === 0 ? t : addDays(t, -1);
  if (set().recapSeen === wk) return "";
  const days = Array.from({ length: 7 }, (_, i) => addDays(t, i - 7)), per = {};
  for (const d of days) per[d] = 0;
  let tasks = 0, xp = 0, checks = 0;
  for (const l of logs()) { const k = dayKey(l.at, o); if (per[k] !== undefined) { xp += l.xp || 0; if (l.k === "task") { tasks++; per[k]++; } } }
  for (const h of habits()) for (const d of days) checks += (h.done || {})[d] || 0;
  if (!tasks && !checks) return "";
  const mx = Math.max(1, ...days.map((d) => per[d])), best = days.reduce((a, d) => (per[d] > per[a] ? d : a), days[0]), g = game();
  return '<div class="card recap"><h3>Your week</h3><div class="rstats"><div><b>' + tasks + "</b><span>tasks done</span></div><div><b>" + checks + "</b><span>habit check-ins</span></div><div><b>" + xp + "</b><span>XP</span></div></div>" +
    '<div class="rbars" aria-hidden="true">' + days.map((d) => '<i style="height:' + Math.max(6, Math.round((per[d] / mx) * 100)) + '%"' + (d === best && per[d] ? ' class="top"' : "") + "><em>" + "SMTWTFS"[new Date(d + "T00:00:00Z").getUTCDay()] + "</em></i>").join("") + "</div>" +
    '<p class="hint">' + (per[best] ? "Best day: " + WD[new Date(best + "T00:00:00Z").getUTCDay()] + " with " + per[best] + (per[best] === 1 ? " task." : " tasks.") + " " : "") + (g.streak > 1 ? "Streak: " + g.streak + " days." : "A new week is a clean page.") + '</p>' +
    '<button class="btn ghost sm" data-a="recapSeen" data-v="' + wk + '">Got it</button></div>';
}
// Mornings: choose up to three things that would make today a good day.
function planCard(c) {
  const t = today(), hr = loc(Date.now(), O()).getUTCHours();
  if (set().planDay === t || hr >= 12 || !c.length) return "";
  const pk = ui.planPick || {}, n = Object.keys(pk).filter((k) => pk[k]).length;
  return '<div class="card plan"><h3>Plan your day</h3><p class="hint">Pick up to three things that would make today a good one.</p><div class="planopts">' +
    c.slice(0, 12).map((i) => '<button class="planopt" data-a="planPick" data-id="' + i.id + '" aria-pressed="' + !!pk[i.id] + '">' + taskIcon(i, "tico sm") + "<span>" + esc(i.title) + "</span></button>").join("") + "</div>" +
    '<div class="acts"><button class="btn sm" data-a="planSet"' + (n ? "" : " disabled") + ">Set my " + (n || "three") + '</button><button class="btn ghost sm" data-a="planSkip">Not today</button></div></div>';
}
function vToday() {
  const o = O(), t = today(), start = startToday(), end = start + DAY, its = items();
  const late = its.filter((i) => i.kind === "task" && !i.done && i.at != null && i.at < start && !running(i)).sort(byAt);
  const cur = [];
  for (const i of its) {
    if (i.done || i.at == null) continue;
    const add = (oc) => { const v = dayView(i, oc, o); cur.push({ it: v.it, occ: v.at }); };
    if (i.kind === "event") for (const oc of occurrences(i, o, start, end)) add(oc);
    else if (i.at >= start && i.at < end) add(i.at);
    if (running(i) && !cur.some((x) => x.it.id === i.id)) add(i.at);
  }
  cur.sort((a, b) => (a.it.tord ?? 1e9) - (b.it.tord ?? 1e9) || b.it.allDay - a.it.allDay || a.occ - b.occ);
  const hs = habits(), hd = hs.filter((h) => habitDone(h, t)).length;
  const done = logs().filter((l) => dayKey(l.at, o) === t).sort((a, b) => b.at - a.at);
  const q = quest();
  const dl = dayLeft();
  const tDone = done.filter((l) => l.k === "task").length, tLeft = late.length + cur.filter((x) => x.it.kind === "task").length, tot = tDone + tLeft + hs.length, got = tDone + hd, pct = tot ? Math.round((100 * got) / tot) : 0;
  const msg = !tot ? ["A clear day ✨", "Add one small thing, or just enjoy it."] : got === 0 ? ["Fresh day 🌱", tot + (tot === 1 ? " thing" : " things") + " on the list. One small start is enough."] : got >= tot ? ["All done today 🎉", "You earned the rest of the day."] : pct >= 50 ? ["Over halfway 🚀", got + " of " + tot + " done. Keep going."] : ["Good start 💪", got + " of " + tot + " done."];
  const hero = '<div class="card hero"><svg viewBox="0 0 64 64" role="img" aria-label="' + pct + ' percent done today"><circle class="rbg" cx="32" cy="32" r="26"/><circle class="rfg" cx="32" cy="32" r="26" stroke-dasharray="163.4" stroke-dashoffset="' + (163.4 * (1 - pct / 100)).toFixed(1) + '"/><text class="rt" x="32" y="37" text-anchor="middle">' + pct + "%</text></svg><div><b>" + msg[0] + "</b><span>" + esc(msg[1]) + "</span></div></div>";
  const planned = its.filter((i) => i.kind === "task" && i.plan === t), isRest = !!(set().rest && set().rest[t]);
  const lateV = late.filter((i) => i.plan !== t), curV = cur.filter((x) => x.it.plan !== t);
  let h = '<div class="dayleft"><span id="dayLab">' + esc(dl.label) + '</span><div class="bar"><i id="dayFill" style="width:' + dl.pct + '%"></i></div></div>' + hero + quickAdd("Add anything… try “call mom tomorrow 5pm”");
  if (isRest) h += '<div class="card restc"><b>Rest day</b><span>Your streak is safe today. Do something small only if you want to.</span><button class="link" data-a="rest">Undo</button></div>';
  h += recapCard();
  h += planCard([...late, ...cur.filter((x) => x.it.kind === "task").map((x) => x.it)].filter((i, n, a) => a.indexOf(i) === n && i.plan !== t));
  if (planned.length) h += '<div class="sec">Your 3 <span class="n">' + planned.filter(doneForToday).length + "/" + planned.length + '</span><button data-a="toLine">Put on timeline</button></div><div class="card list">' + planned.sort((a, b) => doneForToday(a) - doneForToday(b) || byAt(a, b)).map((i) => row(i, { today3: true })).join("") + "</div>";
  if (q.picks.length) {
    const st = q.picks.map(questState), n = st.filter((s) => s.ok).length;
    h += '<div class="card quests"><h3>🎯 Today’s quests <span>' + n + "/" + q.picks.length + ' · +15 XP each</span><button class="qshuf" data-a="questShuffle" aria-label="Swap the unfinished quests for different ones">↻</button></h3>' +
      q.picks.map((p, i) => '<div class="quest' + (st[i].ok ? " ok" : "") + '"><button class="qd" data-a="questTick" data-i="' + i + '" aria-pressed="' + st[i].ok + '"' + (st[i].gone ? " disabled" : "") + ' aria-label="' + (st[i].gone ? "Done and since deleted: " : st[i].ok ? "Mark not done: " : "Mark done: ") + esc(st[i].title) + '">' + (st[i].ok ? "✓" : "") +
      '</button><span class="qt" data-a="questOpen" data-i="' + i + '" role="button" tabindex="0">' + esc(st[i].title) + "</span></div>").join("") + "</div>";
  }
  h += '<button class="btn soft pick" data-a="pick">🎲 Can’t decide? Pick one for me</button>';
  const so = shelfOffer();
  if (so) h += '<div class="card shelfc"><p class="eyebrow">Meaning to · ' + waited(so.it) + '</p><h3>' + esc(so.it.title) + "</h3>" + (so.ask
    ? '<p class="hint">Still want this? Dropping it is a decision, not a failure.</p><div class="acts"><button class="btn sm" data-a="shKeep" data-id="' + so.it.id + '">Keep</button><button class="btn ghost sm" data-a="shSmall" data-id="' + so.it.id + '">Make it smaller</button><button class="btn ghost sm" data-a="shDrop" data-id="' + so.it.id + '">Drop</button></div>'
    : '<p class="hint">Want to do this one today? No is a fine answer.</p><div class="acts"><button class="btn sm" data-a="shToday" data-id="' + so.it.id + '">Today</button><button class="btn ghost sm" data-a="shNo" data-id="' + so.it.id + '">Not today</button><button class="btn ghost sm" data-a="shDrop" data-id="' + so.it.id + '">Let it go</button></div>') + "</div>";
  if (lateV.length) h += '<div class="sec">Carried over <span class="n">' + lateV.length + '</span><button data-a="lateToday">Move all to today</button></div><div class="card list">' + lateV.map((i) => row(i)).join("") + "</div>";
  h += '<div class="sec">Today <span class="n">' + (curV.length || "") + "</span></div>";
  h += curV.length ? '<div class="card list">' + curV.map((x) => row(x.it, { occ: x.occ, timeOnly: true, grip: curV.length > 1 })).join("") + "</div>"
    : '<div class="card empty">' + (late.length || done.length ? "✨ Nothing else scheduled today." : "🌿 A clear day. Add one small thing above, or let me pick.") + "</div>";
  if (hs.length) h += '<div class="sec">Habits <span class="n">' + hd + "/" + hs.length + '</span></div><div class="card list">' + habitList(hs, { grip: hs.length > 1 && ui.hSort !== "tag" }) + "</div>";
  if (done.length) {
    const xp = done.reduce((n, l) => n + (l.xp || 0), 0);
    h += '<div class="sec">Done today <span class="n">' + done.length + " · +" + xp + ' XP</span><button data-a="toggleDone">' + (ui.showDone ? "Hide" : "Show") + "</button></div>";
    if (ui.showDone) h += '<div class="card list">' + done.map((l) => '<div class="row done"><div class="rt"><div class="ti">' + esc(l.title) + '</div><div class="me">' + fmtTime(l.at, o) + " · +" + (l.xp || 0) + " XP</div></div>" + doneTick(l) + "</div>").join("") + "</div>";
  }
  if (!isRest) h += '<p class="hint restl"><button class="link" data-a="rest">Take a rest day</button> Keeps your streak safe. Two a week.</p>';
  h += bodyToday();
  const sunday = loc(Date.now(), o).getUTCDay() === 0, reviewed = !!db.recs["wr-" + weekStart(0)];
  h += '<button class="btn ' + (sunday && !reviewed ? "soft" : "ghost") + ' pick" data-a="review">📋 ' + (sunday && !reviewed ? "It’s Sunday. Do your weekly review" : "Weekly review") + "</button>";
  return h;
}

function filterName(f) {
  if (f.startsWith("list:")) { const L = db.recs[f.slice(5)]; return L && !L.del ? L.name : "List"; }
  if (f.startsWith("tag:")) return "#" + f.slice(4);
  return { inbox: "Inbox", all: "All", week: "Next 7 days", shelf: "Meaning to", quick: "Quick wins", done: "Completed" }[f] || "More";
}
function listsBody() {
  const f = ui.filter, its = items().filter((i) => !i.done);
  return '<div class="vopts">' + lists().map((l) => '<button class="vopt" data-a="viewPick" data-v="list:' + l.id + '" aria-pressed="' + (f === "list:" + l.id) + '"><i class="ldot" style="background:' + esc(l.color) + '"></i><span>' + esc(l.name) + "</span><em>" + its.filter((i) => i.list === l.id).length + "</em></button>").join("") +
    '<button class="vopt" data-a="listNew"><span>+ New list</span></button></div>';
}
function viewsBody() {
  const f = ui.filter, its = items().filter((i) => !i.done), tags = {};
  for (const i of its) for (const t of i.tags || []) tags[t] = (tags[t] || 0) + 1;
  const opt = (v, label, n, col) => '<button class="vopt" data-a="viewPick" data-v="' + esc(v) + '" aria-pressed="' + (f === v) + '">' + (col ? '<i class="ldot" style="background:' + esc(col) + '"></i>' : "") + "<span>" + label + "</span>" + (n != null ? "<em>" + n + "</em>" : "") + "</button>";
  const tk = Object.keys(tags).sort();
  let h = '<div class="vgrp">Views</div><div class="vopts">' + opt("shelf", "🕰️ Meaning to", its.filter(onShelf).length) + opt("done", "✅ Completed") + "</div>";
  if (tk.length) h += '<div class="vgrp">Tags</div><div class="vopts">' + tk.map((t) => opt("tag:" + t, "#" + esc(t), tags[t])).join("") + "</div>";
  return h;
}
function vTasks() {
  const o = O(), start = startToday(), f = ui.filter, its = items(), q = ui.q.trim().toLowerCase();
  const chip = (v, l) => '<button class="chip" data-a="filter" data-v="' + esc(v) + '" aria-pressed="' + (f === v) + '">' + esc(l) + "</button>";
  // Three everyday views up top; everything else (lists, tags, Meaning to, Quick wins, Completed) lives behind one button.
  const inList = f.startsWith("list:") && db.recs[f.slice(5)] && !db.recs[f.slice(5)].del, inMain = ["inbox", "all", "week"].includes(f);
  let h = '<div class="chips tviews">' + chip("inbox", "Inbox") + chip("all", "All") + chip("week", "Next 7 days") +
    '<button class="chip" data-a="listsMore" aria-pressed="' + !!inList + '" aria-haspopup="dialog">' + (inList ? esc(filterName(f)) : "Lists") + " ▾</button>" +
    '<button class="chip" data-a="viewMore" aria-pressed="' + (!inMain && !inList) + '" aria-haspopup="dialog">' + (inMain || inList ? "More" : esc(filterName(f))) + " ▾</button></div>";
  const lid = f.startsWith("list:") ? f.slice(5) : "", tag = f.startsWith("tag:") ? f.slice(4) : "";
  if (f !== "done") h += quickAdd(f === "shelf" ? "Something you keep meaning to do…" : lid && db.recs[lid] ? "Add to " + db.recs[lid].name + "…" : "Add a task…");
  if (f === "shelf") h += '<p class="hint" style="margin:2px 4px 0">No dates and no reminders here. Today offers you one of these a day, and saying no is fine.</p>';
  h += '<div class="tsearch"><input class="in" id="q" type="search" placeholder="Search" aria-label="Search tasks" value="' + esc(ui.q) + '"><button class="ib" data-a="dump" aria-label="Brain dump" title="Brain dump: empty your head into the Inbox">🧠</button></div>';
  if (lid && db.recs[lid]) h += '<div class="sec">' + esc(db.recs[lid].name) + '<button data-a="listEdit" data-id="' + lid + '">Edit list</button></div>';
  const nowTs = Date.now(), gone = (i) => i.kind === "event" && !i.rep && i.at != null && (i.allDay ? i.at + DAY : i.at + (i.dur || 60) * MIN) < nowTs;
  const eff = (i) => (i.kind === "event" && i.rep ? occFrom(i, o, start) : i.at);
  const gone0 = gone;
  const over = (i) => gone0(i) || (i.kind === "event" && !!i.rep && i.at != null && eff(i) == null);
  let arr = its.filter((i) => (f === "done" ? i.done || over(i) : !i.done && !over(i))).filter((i) =>
    f === "shelf" ? onShelf(i) : f === "inbox" ? !listOf(i) && !i.shelf : f === "week" ? eff(i) != null && eff(i) < start + 7 * DAY : f === "quick" ? i.kind === "task" && (i.energy === "low" || (i.est && i.est <= 15)) :
    lid ? i.list === lid : tag ? (i.tags || []).includes(tag) : true);
  if (q) arr = arr.filter((i) => (i.title + " " + (i.notes || "") + " " + (i.tags || []).join(" ")).toLowerCase().includes(q));
  if (!arr.length) return h + '<div class="card empty" style="margin-top:14px">' + (q ? "Nothing matches that search." : f === "done" ? "✅ Finished tasks will collect here." : f === "quick" ? "Tasks marked low energy or 15 minutes or less show up here." : f === "shelf" ? "Things you keep meaning to do, with no date in mind, live here. Add one above, or type “someday” in any quick add." : "🌿 Nothing here. Enjoy the quiet.") + "</div>";
  if (f === "done") return h + '<div class="card list" style="margin-top:14px">' + arr.sort((a, b) => (b.done || b.at) - (a.done || a.at)).slice(0, 200).map((i) => row(i)).join("") + "</div>";
  const names = ["Carried over", "Today", "Tomorrow", "Next 7 days", "Later", "No date", "Meaning to"], groups = names.map(() => []);
  for (const i of arr) { const at = eff(i); groups[at == null ? (i.shelf ? 6 : 5) : at < start ? 0 : at < start + DAY ? 1 : at < start + 2 * DAY ? 2 : at < start + 7 * DAY ? 3 : 4].push(i); }
  groups.forEach((g, n) => { if (g.length) h += '<div class="sec">' + names[n] + ' <span class="n">' + g.length + '</span></div><div class="card list">' + g.sort((a, b) => (eff(a) == null) - (eff(b) == null) || eff(a) - eff(b) || (b.pri || 0) - (a.pri || 0)).map((i) => row(i, { noList: !!lid, occ: eff(i) })).join("") + "</div>"; });
  return h;
}

// Quick wins: low-energy tasks and anything that takes 15 minutes or less, in a tab of their own.
function vWins() {
  const o = O(), arr = items().filter((i) => i.kind === "task" && !i.done && (i.energy === "low" || (i.est && i.est <= 15))).sort(byAt);
  const gone = logs().filter((l) => l.k === "task" && dayKey(l.at, o) === today()).length;
  let h = '<div class="card hero wins"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="rbg" cx="32" cy="32" r="26"/><path class="bolt" d="M35 14L22 34h9l-2 16 13-20h-9l2-16z"/></svg><div><b>Quick wins</b><span>Low-energy tasks, or ones that take 15 minutes or less. Tick one off to get moving.</span></div></div>';
  if (!arr.length) return h + '<div class="card empty" style="margin-top:14px">Nothing here yet. Give a task “Takes about 15 min” or set its energy to low and it shows up here.</div>';
  return h + '<div class="sec">Ready now <span class="n">' + arr.length + (gone ? " · " + gone + " done today" : "") + '</span></div><div class="card list">' + arr.map((i) => row(i)).join("") + "</div>";
}
// One day by the clock, with a week strip on top, in the style of a day planner.
function vLine() {
  const o = O(), t = today(), k = ui.lday || t, from = keyTs(k, o), to = from + DAY, list = dayMap(from, to)[k] || [];
  const wd = loc(from, o).getUTCDay(), w0 = from - wd * DAY, L = "SMTWTFS", cnt = (dk) => 0;
  const strip = Array.from({ length: 7 }, (_, i) => {
    const ts = w0 + i * DAY + 12 * 3600000, dk = dayKey(ts, o), d = loc(ts, o);
    return '<button class="wk' + (dk === t ? " today" : "") + '" data-a="lineDay" data-v="' + dk + '" aria-pressed="' + (dk === k) + '" aria-label="' + fmtDay(ts, o, Date.now()) + '"><i>' + L[d.getUTCDay()] + "</i><b>" + d.getUTCDate() + "</b></button>";
  }).join("");
  const timed = list.filter((x) => !x.it.allDay), allDay = list.filter((x) => x.it.allDay), tasks = list.filter((x) => x.it.kind === "task"), dn = tasks.filter((x) => x.it.done).length;
  let h = '<div class="lhead"><button class="ib" data-a="lineDay" data-v="' + dayKey(from - 12 * 3600000, o) + '" aria-label="Previous day">‹</button><div><b>' + (k === t ? "Today" : fmtDay(from + 12 * 3600000, o, Date.now())) + "</b><span>" +
    (tasks.length ? dn + " of " + tasks.length + " tasks done" : list.length ? list.length + " on the plan" : "Nothing planned") + '</span></div>' + (k !== t ? '<button class="btn ghost sm" data-a="lineDay" data-v="' + t + '">Today</button>' : "") +
    '<button class="ib" data-a="lineDay" data-v="' + dayKey(to + 12 * 3600000, o) + '" aria-label="Next day">›</button></div><div class="wkstrip">' + strip + "</div>";
  if (allDay.length) h += '<div class="sec">All day <span class="n">' + allDay.length + '</span></div><div class="card list">' + allDay.map((x) => row(x.it, { occ: x.occ, timeOnly: true, ghost: x.ghost })).join("") + "</div>";
  const tl = timeline(timed, k, true);
  const onRail = new Set(timed.map((x) => x.it.id));
  const mine = k === t ? items().filter((i) => i.kind === "task" && !i.done && !doneForToday(i) && (i.plan === t || (i.at != null && i.at < from)) && !running(i)) : [];
  const tray = [...tasks.filter((x) => !x.it.done && x.it.allDay).map((x) => x.it), ...mine, ...(k >= t ? items().filter((i) => i.kind === "task" && !i.done && i.at == null && !i.shelf).slice(0, 8) : [])]
    .filter((i, n, all_) => !onRail.has(i.id) && all_.findIndex((x) => x.id === i.id) === n);
  h += tray.length ? '<div class="sec">Drag onto the day <span class="n">' + tray.length + '</span></div><div class="tray">' + tray.map((i) => '<span class="trc" data-id="' + i.id + '" style="--hc:' + esc(taskCol(i)) + '">' + (i.icon ? iconHtml(i.icon, 1) : "") + esc(i.title) + "</span>").join("") + "</div>" : "";
  h += tl ? '<div class="sec">Schedule</div><div class="card tlc">' + tl + "</div>" : '<div class="card empty" style="margin-top:14px">' + "" + "</div>";
  return h;
}
function dayMap(from, to) {
  const o = O(), map = {};
  for (const it of items()) {
    if (it.at == null) continue;
    for (const occ of it.done ? (it.at >= from && it.at < to ? [it.at] : []) : occurrences(it, o, from, to)) {
      const v = dayView(it, occ, o);
      (map[dayKey(occ, o)] = map[dayKey(occ, o)] || []).push({ it: v.it, occ: v.at, ghost: it.kind === "task" && occ !== it.at });
    }
  }
  for (const k in map) map[k].sort((a, b) => b.it.allDay - a.it.allDay || a.occ - b.occ);
  return map;
}
// Tasks finished on each day, from the completion log (plus anything marked done that has no log).
function doneByDay() {
  const o = O(), out = {}, seen = new Set(), add = (k, x) => (out[k] = out[k] || []).push(x);
  for (const l of logs()) if (l.k === "task") { const k = dayKey(l.at, o); add(k, { ref: l.ref, title: l.title, at: l.at, xp: l.xp }); seen.add(l.ref + k); }
  for (const it of items()) if (it.kind === "task" && typeof it.done === "number" && !seen.has(it.id + dayKey(it.done, o))) add(dayKey(it.done, o), { ref: it.id, title: it.title, at: it.done, xp: 0 });
  return out;
}
// How much of one day is done, counting its tasks and habits together. Future days have nothing done yet.
function dayScore(k, hs, tdone, map) {
  const hi = k <= today() && hs.length ? dayInfo(hs, k) : null, d = (tdone[k] || []).length;
  const hTot = hi ? hi.applicable : 0, hDone = hi ? hi.frac * hi.applicable : 0, todo = (map[k] || []).filter((x) => x.it.kind === "task" && !x.it.done).length, tot = hTot + d + todo;
  const cols = (tdone[k] || []).map((x) => { const r = db.recs[x.ref]; return r && r.type === "item" ? taskCol(r) : cssHex("--accent", "#12594F"); });
  if (k <= today()) for (const c of hs) if (applies(c, k) && ((c.done || {})[k] || 0) > 0) cols.push(calColor(c.color));
  return { tot, got: d + (hi ? hi.complete : 0), lv: tot ? (hDone + d) / tot : 0, col: mixCols(cols) };
}
const hdRow = (c, k, act) => {
  const n = (c.done || {})[k] || 0, f = c.freq || 1, col = calColor(c.color), full = n >= f;
  return '<div class="hrow dh" data-a="habitEdit" data-id="' + c.id + '" role="button" tabindex="0"><span class="tico sm" style="--hc:' + esc(col) + '">' + (c.icon ? iconHtml(c.icon, 1) : "") + "</span>" +
    '<div class="rt"><div class="ti">' + esc(c.name) + "</div>" + (c.tag ? '<div class="me">#' + esc(c.tag) + "</div>" : "") + "</div>" +
    (c.tally && n > 0 ? '<button class="minus" data-a="hdMinus" data-k="' + k + '" data-id="' + c.id + '" aria-label="Take one off">−</button>' : "") + '<button class="tick sm' + (c.tally ? " tally" : "") + '" style="--hc:' + esc(col) + ";--ik:" + inkOn(col) + '" data-a="' + act + '" data-id="' + c.id + '" aria-pressed="' + full + '" aria-label="Change ' + esc(c.name) + ' for this day">' + (c.tally ? "<b>" + (n || "+") + "</b>" : f > 1 && !full ? "<b>" + n + "/" + f + "</b>" : "") + "</button></div>";
};
// The picked day: events, what is still to do, habits, and what got done.
function dayPanel(k, map, hs, tdone) {
  const o = O(), arr = map[k] || [], sc = dayScore(k, hs, tdone, map), here = k <= today() ? hs.filter((c) => applies(c, k)) : [];
  const events = arr.filter((x) => x.it.kind === "event"), todo = arr.filter((x) => x.it.kind === "task" && !x.it.done), dn = (tdone[k] || []).slice().sort((a, b) => b.at - a.at);
  const sec = (n, c) => '<div class="sec">' + n + ' <span class="n">' + c + "</span></div>", list = (a) => '<div class="card list">' + a.join("") + "</div>";
  const rows = (a) => list(a.map((x) => row(x.it, { occ: x.occ, timeOnly: true, ghost: x.ghost })));
  let h = "";
  if (sc.tot) h += '<div class="dsum"><span><b>' + sc.got + " of " + sc.tot + "</b> done · " + Math.round(sc.lv * 100) + '%</span><div class="bar"><i style="width:' + Math.round(sc.lv * 100) + '%"></i></div></div>';
  const tl = timeline(arr.filter((x) => !x.it.done), k);
  if (tl) h += '<div class="sec">Timeline</div><div class="card tlc">' + tl + "</div>";
  if (events.length) h += sec("Events", events.length) + rows(events);
  if (todo.length) h += sec("To do", todo.length) + rows(todo);
  if (here.length) h += sec("Habits", here.filter((c) => habitDone(c, k)).length + "/" + here.length) + list(here.map((c) => hdRow(c, k, "calHab"))) + '<p class="hint" style="margin:6px 4px 0">Tap the circle to change a habit for this day.</p>';
  if (dn.length) h += sec("Done", dn.length) + list(dn.map((l) => { const r = db.recs[l.ref], open = r && !r.del;
    return '<div class="row done"' + (open ? ' data-a="edit" data-id="' + l.ref + '" role="button" tabindex="0"' : "") + '><div class="rt"><div class="ti">' + esc(l.title) + '</div><div class="me">' + fmtTime(l.at, o) + (l.xp ? " · +" + l.xp + " XP" : "") + "</div></div>" + doneTick(l) + "</div>"; }));
  return h || '<div class="card empty">🌤️ Nothing on this day.</div>';
}
function vCal() {
  const o = O(), t = today(), [y, m] = ui.month.split("-").map(Number), first = ui.month + "-01", g = game(), hs = habits();
  const agenda = (k, map) => {
    const arr = map[k] || [];
    return arr.length ? '<div class="card list">' + arr.map((x) => row(x.it, { occ: x.occ, timeOnly: true, ghost: x.ghost })).join("") + "</div>" : "";
  };
  let h = '<div class="calhead"><h2>' + MO[m - 1] + " " + y + '</h2><button class="btn ghost sm" data-a="calMode">' + (ui.calMode === "month" ? "Week" : "Month") +
    '</button><button class="btn ghost sm" data-a="calNav" data-v="0">Today</button><button class="btn ghost sm" data-a="calNav" data-v="-1" aria-label="Previous">‹</button><button class="btn ghost sm" data-a="calNav" data-v="1" aria-label="Next">›</button></div>';
  if (ui.calMode === "week") {
    const s = addDays(ui.sel, -new Date(ui.sel + "T00:00:00Z").getUTCDay()), map = dayMap(keyTs(s, o), keyTs(s, o) + 7 * DAY);
    for (let i = 0; i < 7; i++) {
      const k = addDays(s, i);
      h += '<div class="sec">' + fmtDay(keyTs(k, o), o, Date.now()) + (k === t ? "" : "") + '<button data-a="calAdd" data-v="' + k + '">+ Add</button></div>' + (agenda(k, map) || '<div class="hint" style="padding:0 4px">Free</div>');
    }
    return h;
  }
  const startK = addDays(first, -new Date(first + "T00:00:00Z").getUTCDay()), from = keyTs(startK, o), map = dayMap(from, from + 42 * DAY);
  const tdone = doneByDay(), base = cssHex("--accent", "#12594F");
  h += '<div class="grid">' + WD.map((d) => '<div class="dow">' + d + "</div>").join("");
  for (let i = 0; i < 42; i++) {
    const k = addDays(startK, i), arr = (map[k] || []).filter((x) => !x.it.done), cls = ["day"], sc = dayScore(k, hs, tdone, map), sh = shade(sc.col || base, sc.lv);
    if (i >= 28 && i % 7 === 0 && k.slice(0, 7) !== ui.month) break;
    if (k.slice(0, 7) !== ui.month) cls.push("out");
    if (k === t) cls.push("today");
    if (g.frozen.has(k)) cls.push("frz");
    h += '<button class="' + cls.join(" ") + '" data-a="calSel" data-v="' + k + '" aria-pressed="' + (k === ui.sel) + '"' + (sh ? ' style="background:' + sh.bg + ";color:" + sh.ink + '"' : "") +
      ' aria-label="' + k + ", " + arr.length + " to do" + (sc.lv > 0 ? ", " + Math.round(sc.lv * 100) + " percent done" : "") + '"><span class="dn">' + Number(k.slice(8)) + "</span>" +
      '<span class="dots">' + arr.slice(0, 4).map((x) => { const L = listOf(x.it); return "<i" + (L ? ' style="background:' + esc(L.color) + '"' : "") + "></i>"; }).join("") + "</span>" +
      arr.slice(0, 3).map((x) => '<span class="mini">' + esc(x.it.title) + "</span>").join("") + "</button>";
  }
  h += "</div>";
  const lb = dayScore(ui.sel, hs, tdone, map).col || base;
  h += '<div class="legend"><span>0%</span><i style="background:linear-gradient(90deg,' + shade(lb, 0.01).bg + "," + lb + ')"></i><span>100%</span></div>' +
    '<p class="hint" style="margin-top:6px">Each day takes the colour of what was done on it, and gets deeper the more is done. A day gets deeper the more of its tasks and habits are done. Tap a day to see them.</p>';
  h += '<div class="sec">' + fmtDay(keyTs(ui.sel, o), o, Date.now()) + '<button data-a="calAdd" data-v="' + ui.sel + '">+ Event</button></div>' +
    quickAdd("Add on this day…") + '<div style="height:8px"></div>' + dayPanel(ui.sel, map, hs, tdone);
  return h;
}

// Which habits the habit calendar is showing: all, one tag, or a single habit.
// The habits the calendar tabs offer: the tag picked above the list, else the tag picked in the dropdown, else everything.
function hcVisible() {
  const all = habits();
  if (ui.hFilter) { const f = all.filter((x) => tagKey(x.tag) === ui.hFilter); if (f.length) return f; }
  if (ui.hcTag) { const f = all.filter((x) => tagKey(x.tag) === ui.hcTag); if (f.length) return f; ui.hcTag = ""; }
  return all;
}
function calPick() {
  const all = hcVisible();
  if (ui.hcal.startsWith("tag:")) { const v = all.filter((h) => tagKey(h.tag) === ui.hcal.slice(4)); if (v.length) return { list: v, single: null }; }
  else if (ui.hcal !== "all") { const h = all.find((x) => x.id === ui.hcal); if (h) return { list: [h], single: h }; }
  ui.hcal = "all";
  return { list: all, single: null };
}
function hCal() {
  const { list, single } = calPick(), st = calStats(list), t = today(), [y, m] = ui.hmonth.split("-").map(Number);
  const lead = new Date(ui.hmonth + "-01T00:00:00Z").getUTCDay(), dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const base = single ? calColor(single.color) : mixCols(list.map((c) => calColor(c.color))) || cssHex("--accent", "#12594F");
  const vis = hcVisible(), tagOpts = tagGroups(habits()).filter((g) => g.key), filt = ui.hFilter || ui.hcTag;
  const chip = (id, label) => '<button class="chip" data-a="hcal" data-v="' + esc(id) + '" aria-pressed="' + (ui.hcal === id) + '">' + esc(label) + "</button>";
  let h = '<div class="sec">Days' + (!ui.hFilter && tagOpts.length ? '<select class="in tagsel" data-c="hcTag" aria-label="Show only one tag in these tabs"><option value="">All tags</option>' + tagOpts.map((g) => '<option value="' + esc(g.key) + '"' + (ui.hcTag === g.key ? " selected" : "") + ">#" + esc(g.label) + "</option>").join("") + "</select>" : "") + '</div><div class="chips scroll" id="hcalChips">' + chip("all", filt ? "All #" + ((tagOpts.find((g) => g.key === filt) || {}).label || filt) : "All habits") +
    tagGroups(vis).map((g) => (g.key ? chip("tag:" + g.key, "#" + g.label) : "") + g.tasks.map((c) => chip(c.id, c.name || "Untitled")).join("")).join("") + "</div>";
  h += '<div class="stats s3">' + [["Current streak", st.cur], ["Max streak", st.best], ["Days completed", st.days]].map((x) => '<div class="card stat"><b>' + x[1] + "</b><span>" + x[0] + "</span></div>").join("") + "</div>";
  h += '<div class="tallyrow">' + marks(st.total) + "<span>" + st.total + (st.total === 1 ? " check-off" : " check-offs") + "</span></div>";
  h += '<div class="calhead"><button class="btn ghost sm" data-a="hMonth" data-v="-1" aria-label="Previous month">‹</button><button class="mtitle" data-a="hMonth" data-v="0" aria-label="Jump to this month">' + MO[m - 1] + " " + y +
    '</button><button class="btn ghost sm" data-a="hMonth" data-v="1" aria-label="Next month">›</button></div>';
  h += '<div class="grid">' + WD.map((d) => '<div class="dow">' + d[0] + "</div>").join("") + "<span></span>".repeat(lead);
  for (let d = 1; d <= dim; d++) {
    const k = ui.hmonth + "-" + pad(d), lv = dayLevel(dayInfo(list, k)), dcol = single ? "" : mixCols(list.filter((c) => applies(c, k) && ((c.done || {})[k] || 0) > 0).map((c) => calColor(c.color))), sh = shade(dcol || base, lv);
    h += '<button class="hday' + (k === t ? " today" : "") + '" ' + (k > t ? "disabled" : 'data-a="habitDay" data-v="' + k + '"') + (sh ? ' style="background:' + sh.bg + ";color:" + sh.ink + '"' : "") +
      ' aria-label="' + k + (lv > 0 ? ", " + Math.round(lv * 100) + " percent done" : "") + '">' + d + "</button>";
  }
  h += "</div>";
  if (!single || (single.freq || 1) > 1 || single.tally) h += '<div class="legend"><span>' + (single && single.tally ? "0" : "0%") + '</span><i style="background:linear-gradient(90deg,' + shade(base, 0.01).bg + "," + base + ')"></i><span>' + (single && single.tally ? tallyMax(single) : "100%") + "</span></div>";
  h += '<p class="hint" style="margin-top:8px">' + (single && single.tally ? "Tap a day to add one. Days are shaded against your highest day so far (" + tallyMax(single) + ")." : single ? ((single.freq || 1) > 1 ? "Tap a day to add a check-off. After the last one it clears. Paler days are partly done." : "Tap a day to mark it done, tap again to clear it.")
    : "A day gets deeper the more of its habits are done. Tap a day to see which ones.") + "</p>";
  return h;
}
function vHabits() {
  const all = habits(), t = today(), o = O(), s = set(), v = s.tap.value || 0, d = loc(Date.now(), o);
  let h = "";
  if (!all.length) h += '<div class="card empty" style="margin-top:8px">Habits are things you repeat daily: water, meds, a walk.<br>Each check-off adds to your streak and XP.</div>';
  else {
    let hs = all;
    if (ui.hFilter) { const f = all.filter((x) => tagKey(x.tag) === ui.hFilter); if (f.length) hs = f; else ui.hFilter = ""; }
    const dn = hs.filter((x) => habitDone(x, t)).length, tags = tagGroups(all).filter((g) => g.key), nSel = Object.keys(ui.selected).length;
    h += '<div class="card hsum"><div><b>' + WD[d.getUTCDay()] + " " + d.getUTCDate() + " " + MO[d.getUTCMonth()] + "</b><span>" + dn + " of " + hs.length + ' done</span></div><div class="bar"><i style="width:' + Math.round((100 * dn) / hs.length) + '%"></i></div></div>';
    h += '<div class="tools">' + (ui.selecting
      ? '<button class="btn ghost sm" data-a="hSelMode">Cancel</button><button class="btn ghost sm" data-a="hSelAll">Select all</button><span class="grow"></span><button class="btn danger sm" data-a="hSelDel"' + (nSel ? "" : " disabled") + ">Delete" + (nSel ? " " + nSel : "") + "</button>"
      : (all.length > 1 ? '<button class="btn ghost sm" data-a="hSort" aria-label="Change sort order">Sort: ' + (ui.hSort === "tag" ? "By tag" : "Manual") + '</button><span class="grow"></span><button class="btn ghost sm" data-a="hSelMode">Select</button>' : "")) + "</div>";
    if (tags.length) h += '<div class="chips scroll">' + [["", "All"]].concat(tags.map((g) => [g.key, "#" + g.label])).map(([k, l]) => '<button class="chip" data-a="hFilter" data-v="' + esc(k) + '" aria-pressed="' + (ui.hFilter === k) + '">' + esc(l) + "</button>").join("") + "</div>";
    h += '<div class="card list" id="hlist">' + habitList(hs, { selecting: ui.selecting, grip: ui.hSort === "manual" && !ui.hFilter && !ui.selecting && hs.length > 1 }) + "</div>";
  }
  h += '<button class="btn soft pick" data-a="habitNew">+ New habit</button>';
  if (all.length) h += hCal();
  const ne = all_("entry").length, hb = s.tap.habit && db.recs[s.tap.habit] && !db.recs[s.tap.habit].del ? s.tap.habit : "";
  h += '<div class="sec">Tap counter<button data-a="entries">Saved entries' + (ne ? " (" + ne + ")" : "") + '</button></div><div class="card tap">' +
    (all.length ? '<select class="in" data-c="tapHab" aria-label="What are you counting?"><option value="">Name it myself</option><option value="__new">+ Add habit</option>' + all.map((x) => '<option value="' + x.id + '"' + (hb === x.id ? " selected" : "") + ">Habit: " + esc(x.name) + "</option>").join("") + "</select>" : "") +
    (hb ? "" : '<input class="in" id="tapLabel" placeholder="What are you counting?" value="' + esc(s.tap.label || "") + '" aria-label="Counter label">') +
    '<button class="tapzone" data-a="tap" data-v="1" aria-label="Add one"><div class="num" id="tapNum">' + (hb ? (db.recs[hb].done || {})[t] || 0 : v) + "</div>" + marks(hb ? (db.recs[hb].done || {})[t] || 0 : v) + '<div class="hint">Tap anywhere here to add one</div></button>' +
    '<div class="r2"><button class="btn ghost" data-a="tap" data-v="-1" aria-label="Subtract one">−1</button>' + (hb ? "" : '<button class="btn" data-a="tapSave">Save</button>' + (v ? '<button class="btn ghost" data-a="tap" data-v="0">Reset</button>' : "")) + "</div></div>";
  return h;
}
// Day detail for the habit calendar: which habits were done that day, and a way to fix it.
let dayK = "";
function dayBody() {
  const { list } = calPick(), k = dayK, info = dayInfo(list, k), here = list.filter((c) => applies(c, k));
  const cnt = (c) => (c.done || {})[k] || 0;
  let h = '<p class="hint">' + (!info.applicable ? "No habits on this day." : info.applicable > 1 ? info.complete + " of " + info.applicable + " habits done · " + Math.round(info.ratio * 100) + "%" : info.complete ? "Done" : "Not done") + "</p>";
  for (const [name, arr] of [["Done", here.filter((c) => cnt(c) >= (c.freq || 1))], ["Partly done", here.filter((c) => cnt(c) > 0 && cnt(c) < (c.freq || 1))], ["Not done", here.filter((c) => !cnt(c))]]) {
    if (!arr.length) continue;
    h += '<div class="sec">' + name + ' <span class="n">' + arr.length + '</span></div><div class="card list">' + arr.map((c) => {
      return hdRow(c, k, "dayCycle");
    }).join("") + "</div>";
  }
  return h + (here.length ? '<p class="hint" style="margin-top:10px">Tap the circle to change a habit for this day.</p>' : "");
}
// One more check-off on a day; after the last one it clears. Today earns XP, past days are just corrections.
function cycleDay(id, k, el) {
  const h = db.recs[id], n = (h.done || {})[k] || 0, f = h.freq || 1;
  if (h.tally) { if (k === today()) tickHabit(id, 1, el); else put({ ...h, done: { ...(h.done || {}), [k]: n + 1 } }); return; }
  if (k === today()) { if (n < f) tickHabit(id, 1, el); else for (let i = 0; i < n; i++) tickHabit(id, -1); return; }
  const dn = { ...(h.done || {}) };
  if (n + 1 > f) delete dn[k]; else dn[k] = n + 1;
  put({ ...h, done: dn });
}

// ---------- Focus: the timer, and Now (one step at a time, from Foothold) ----------
let nw = { id: "", why: "" }, np = { panel: "", stuck: "", prompt: "", skip: [] }, wl = null;
try { nw = JSON.parse(lsGet("onward.now")) || nw; } catch (e) {}
const saveNw = () => lsSet("onward.now", JSON.stringify(nw));
const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600); return (h ? h + ":" : "") + pad(Math.floor((s % 3600) / 60)) + ":" + pad(s % 60); };
const dur = (m) => { m = Math.round(m); if (m < 60) return m + " min"; const h = Math.floor(m / 60), r = m % 60; return r ? h + " h " + r + " m" : h + " h"; };
const nowTask = () => { const it = db.recs[nw.id]; return it && !it.del && !it.done && it.kind === "task" ? it : null; };

// The timer is one synced record, so a reload, a locked phone or the other device all see the same thing.
const fcfg = () => ({ ...T.FOCUS_DEF, ...(set().focus || {}) });
const timer = () => { const r = db.recs.timer; return r && !r.del ? r : { ...T.idle(), id: "timer", type: "timer" }; };
const saveT_ = (st) => put({ ...st, id: "timer", type: "timer", del: 0 });
const named = (id) => { const r = db.recs[id]; return r && !r.del ? r.title || r.name || "" : ""; };
const foShown = () => { const s = timer(), now = Date.now(); return s.len ? mmss(T.remaining(s, now)) : mmss(Math.floor(T.elapsed(s, now) / 1000) * 1000); };
const wake = () => {
  try {
    const want = timer().status === "run" && fcfg().awake;
    if (want && navigator.wakeLock && !wl && !document.hidden) navigator.wakeLock.request("screen").then((l) => { wl = l; l.addEventListener("release", () => { wl = null; }); }).catch(() => {});
    else if (!want && wl) { wl.release(); wl = null; }
  } catch (e) {}
};

// Background sound, made on the spot so nothing has to be downloaded.
const NOISES = [["", "Off"], ["white", "White noise"], ["brown", "Deep noise"], ["rain", "Rain"], ["tick", "Ticking"]];
let noiseNow = "", noiseStop = null;
function noise(kind) {
  if (kind === noiseNow) return;
  if (noiseStop) noiseStop();
  noiseStop = null; noiseNow = kind;
  if (!kind) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    if (kind === "tick") { const id = setInterval(() => beep([1100], 0.03, 0.06, "square", true), 1000); noiseStop = () => clearInterval(id); return; }
    const rate = actx.sampleRate, buf = actx.createBuffer(1, rate * 2, rate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (kind === "brown") { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
    const src = actx.createBufferSource(), g = actx.createGain(), f = actx.createBiquadFilter();
    src.buffer = buf; src.loop = true; g.gain.value = kind === "brown" ? 0.25 : kind === "rain" ? 0.12 : 0.05;
    f.type = "lowpass"; f.frequency.value = kind === "rain" ? 2500 : 12000;
    src.connect(f); f.connect(g); g.connect(actx.destination); src.start();
    noiseStop = () => { try { src.stop(); } catch (e) {} };
  } catch (e) {}
}
const syncNoise = () => { const s = timer(); noise(s.status === "run" && s.phase === "focus" ? fcfg().noise : ""); };
const afterTimer = () => { wake(); syncNoise(); if (timer().status === "idle") document.title = "Onward"; };

// ---------- records ----------
const focusLogs = (ref) => logs().filter((l) => l.k === "focus" && (ref === undefined || l.ref === ref)).sort((a, b) => b.at - a.at);
const focusXp = (min) => Math.max(2, Math.round(min / 5) * 2);
const recStart = (l) => l.start || l.at - (l.min || 0) * MIN;
// A task's tracked time follows its records. A record from before the last tick of a repeat
// belongs to that earlier occurrence, so it must not count towards the next one.
function applySpent(ref, delta, when) {
  const it = db.recs[ref];
  if (!it || it.del || it.type !== "item" || !delta) return;
  const ticks = logs().filter((l) => l.ref === ref && l.k === "task").sort((a, b) => a.at - b.at);
  const closed = ticks.find((l) => l.at >= when);
  if (!closed || !it.rep) put({ ...it, spent: Math.max(0, (it.spent || 0) + delta) });
  // Unticking that occurrence later should bring back the corrected time, not the old one.
  if (closed && it.rep && closed.was) put({ ...closed, was: { ...closed.was, spent: Math.max(0, (closed.was.spent || 0) + delta) } });
  if (closed && it.est) { // keep guess vs. tracked for that occurrence in step
    const from = ticks.filter((l) => l.at < closed.at).map((l) => l.at).pop() || 0;
    const actual = focusLogs(ref).filter((l) => l.at > from && l.at <= closed.at).reduce((a, l) => a + (l.min || 0), 0);
    const h = all("hist").find((x) => x.at === closed.at);
    if (h) { if (actual) put({ ...h, actual }); else del(h.id); }
    else if (actual) put({ id: "h" + uid(), type: "hist", title: it.title, est: it.est, actual, at: closed.at });
  }
}
// Adds or changes one record. Everything that counts focus time reads from these.
function saveRecord(prev, next) {
  const min = Math.max(1, Math.round(next.min)), name = named(next.ref);
  const rec = put({ ...prev, ...next, id: (prev && prev.id) || next.id, type: "log", k: "focus", min, xp: focusXp(min), at: next.start + min * MIN, del: 0,
    title: "Focused " + min + " min" + (name ? ": " + name : "") });
  if (prev && prev.ref !== rec.ref) { applySpent(prev.ref, -prev.min * 60, prev.at); applySpent(rec.ref, min * 60, rec.at); }
  else applySpent(rec.ref, (min - (prev ? prev.min : 0)) * 60, prev ? prev.at : rec.at);
  checkQuests();
  return rec;
}
function deleteRecord(l) {
  del(l.id); applySpent(l.ref, -(l.min || 0) * 60, l.at); checkQuests();
}
// Turns a finished session into its record. The id comes from the session, so two devices
// that both see the end still make only one record, and a deleted one stays deleted.
function logSession(x) {
  const min = Math.round(x.ms / 60000), id = "lf-" + x.sid;
  if (min < 1 || db.recs[id]) return null;
  // Pauses are not focus time, so the record ends when it ended and is as long as the time actually focused.
  return saveRecord(null, { id, ref: x.ref, min, start: x.end - min * MIN, note: x.note, mode: x.mode, pomo: x.pomo ? 1 : 0 });
}

// ---------- running the timer ----------
let review = ""; // id of the record waiting to be shown
function afterSession(x, quiet) {
  const before = game().L, l = x && logSession(x);
  if (!l) { if (x && !quiet) toast("Under a minute, so nothing was recorded."); return null; }
  if (!quiet) { review = l.id; celebrate(l.xp, null, before, false); }
  return l;
}
function foStart(min, starter, mode) {
  const s = timer();
  if (s.status !== "idle" && s.phase === "focus") foEnd(true);
  const ref = nowTask() && ui.fv === "step" ? nw.id : ui.foRef != null ? ui.foRef : timer().ref;
  saveT_(T.start(timer(), { mode: mode === "sw" ? "sw" : "pomo", min: min || fcfg().pomo, ref: named(ref) ? ref : "", starter }, Date.now(), uid()));
  ui.fv = "timer"; ui.foRef = null; np.panel = ""; np.stuck = ""; beep([523]); afterTimer();
}
// quiet: another action ended the session, so do not pop the summary over it.
function foEnd(quiet) {
  const r = T.finish(timer(), Date.now(), fcfg());
  saveT_(r.state); afterTimer();
  return afterSession(r.session, quiet);
}
function openReview() {
  if (!review || !$("#sheet").hidden || !$("#ring").hidden || document.hidden) return;
  const l = db.recs[review]; review = "";
  if (l && !l.del) openRecord(l, true);
}
function foTick() {
  const s = timer(), now = Date.now(), r = T.tick(s, now, fcfg(), uid());
  if (r) {
    saveT_(r.state); afterTimer();
    const body = named(s.ref);
    beep([660, 880, 1100], 0.3, 0.5); buzz([300, 100, 300]);
    const title = r.ended === "break" ? "Break over" : r.ended === "cap" ? "Stopwatch stopped at 4 hours" : s.starter ? "2 minutes done" : "Focus done";
    try { if (document.hidden && "Notification" in window && Notification.permission === "granted") navigator.serviceWorker.ready.then((w) => w.showNotification(title, { body, tag: "timer", icon: "/icon-192.png" })); } catch (e) {}
    if (r.session) afterSession(r.session); else toast(title);
    render();
  } else if (s.status === "run") {
    const shown = foShown(), el = $("#clock"), ring = $("#fring"), hd = $("#hdt");
    if (el) el.textContent = shown;
    if (ring) ring.setAttribute("stroke-dashoffset", ringOffset(s, now));
    if (hd) hd.textContent = "⏱ " + shown;
    document.title = shown + " · Onward";
    const em = Math.floor(T.elapsed(s, now) / MIN), ck = +set().chime;
    if (s.phase === "focus" && ck > 0 && em > 0 && em % ck === 0 && ui.chimed !== s.sid + em) { ui.chimed = s.sid + em; beep([520], 0.3, 0.12); }
  }
  openReview();
}
// A timer left running by the old version is carried over once.
function migrateTimer() {
  let f = null;
  try { f = JSON.parse(lsGet("onward.focus")); } catch (e) {}
  if (!f) return;
  lsSet("onward.focus", "null");
  const now = Date.now(), ms = f.sw ? Math.min(T.SW_MAX, (f.acc || 0) + (f.start ? now - f.start : 0)) : f.ended ? 0 : f.min * MIN - Math.max(0, f.end ? f.end - now : f.left || 0);
  if (ms >= MIN) afterSession({ sid: uid(), ref: f.ref || "", ms, end: f.end ? Math.min(now, f.end) : now, note: "", mode: f.sw ? "sw" : "pomo", pomo: false }, true);
}
const foNote = (v) => { const s = timer(); if (s.status !== "idle") saveT_({ ...s, note: v.slice(0, 500) }); };

// ---------- the timer screen ----------
const R = 108, CIRC = 2 * Math.PI * R;
const ringOffset = (s, now) => (CIRC * (1 - (s.len ? T.remaining(s, now) / s.len : (T.elapsed(s, now) % 3600000) / 3600000))).toFixed(1);
const fpIcon = (r) => r.type === "habit"
  ? '<span class="fpi" style="background:' + calColor(r.color) + ";color:" + inkOn(calColor(r.color)) + '">' + (r.icon ? iconHtml(r.icon, 1) : "↻") + "</span>"
  : '<span class="fpi task" style="background:' + taskCol(r) + ";color:" + inkOn(taskCol(r)) + '">' + (r.icon ? iconHtml(r.icon, 1) : "✓") + "</span>";
function fpList(q) {
  const o = O(), now = Date.now(), start = startToday(), f = (name) => !q || name.toLowerCase().includes(q), sel = ui.foPickRef || "";
  const rowHtml = (id, icon, name, meta) => '<button class="fprow" data-a="foPickSet" data-id="' + id + '" aria-pressed="' + (sel === id) + '">' + icon + '<span class="pt"><b>' + esc(name) + "</b>" + (meta ? "<small>" + meta + "</small>" : "") + '</span><span class="fpk">' + (sel === id ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : "") + "</span></button>";
  const tk = items().filter((i) => i.kind === "task" && !i.done && !doneForToday(i) && f(i.title));
  const soon = tk.filter((i) => i.at != null && i.at < start + DAY).sort(byAt), later = tk.filter((i) => !(i.at != null && i.at < start + DAY)).sort(byAt).slice(0, 60);
  const meta = (i) => [i.at != null ? fmtWhen(i, o, now) : onShelf(i) ? "Meaning to" : "", listOf(i) ? listOf(i).name : "", i.est ? "~" + dur(i.est) : ""].filter(Boolean).map(esc).join(" · ");
  const hb = habits().filter((x) => f(x.name));
  let h = q ? "" : rowHtml("", '<span class="fpi none">⏱</span>', "Nothing specific", "Just time, not tied to anything");
  if (soon.length) h += '<div class="fpsec">Today and carried over</div>' + soon.map((i) => rowHtml(i.id, fpIcon(i), i.title, meta(i))).join("");
  if (hb.length) h += '<div class="fpsec">Habits</div>' + hb.map((x) => rowHtml(x.id, fpIcon(x), x.name, [x.tag ? "#" + esc(x.tag) : "", (x.freq || 1) > 1 ? x.freq + " times a day" : ""].filter(Boolean).join(" · "))).join("");
  if (later.length) h += '<div class="fpsec">Other tasks</div>' + later.map((i) => rowHtml(i.id, fpIcon(i), i.title, meta(i))).join("");
  return h || '<div class="empty">Nothing matches “' + esc(q) + "”.</div>";
}
function timerView() {
  const s = timer(), cfg = fcfg(), now = Date.now(), isIdle = s.status === "idle", brk = s.phase === "break";
  const ref = isIdle && !brk ? (ui.foRef != null ? ui.foRef : s.ref) : s.ref;
  const r = db.recs[ref], tgt = r && !r.del && (r.type === "habit" || !r.done) ? r : null;
  const mode = isIdle && !brk ? ui.fm || s.mode : s.mode;
  const shown = !isIdle ? foShown() : brk ? mmss(s.len) : mode === "sw" ? "00:00" : mmss(cfg.pomo * MIN);
  const label = brk ? (s.long ? "Long break" : "Short break") : s.status === "pause" ? "Paused" : s.status === "run" ? (s.len ? "Ends " + fmtTime(T.endAt(s), O()) : "Counting up") : mode === "sw" ? "Stopwatch" : "Pomodoro";
  let h = '<div class="fscreen' + (brk ? " brk" : "") + '">';
  if (isIdle && !brk) h += '<div class="seg" role="group" aria-label="Timer type"><button data-a="foMode" data-v="pomo" aria-pressed="' + (mode === "pomo") + '">Pomodoro</button><button data-a="foMode" data-v="sw" aria-pressed="' + (mode === "sw") + '">Stopwatch</button></div>';
  h += brk ? '<p class="ftask">Rest your eyes</p>' : '<button class="ftask" data-a="foPick">' + (tgt ? fpIcon(tgt) + "<span>" + esc(tgt.title || tgt.name) + "</span>" : "<span>Choose a task or habit</span>") + '<span class="chev">›</span></button>';
  h += '<div class="fdial"><svg viewBox="0 0 240 240" aria-hidden="true"><circle class="ftrack" cx="120" cy="120" r="' + R + '"/><circle class="fprog" id="fring" cx="120" cy="120" r="' + R + '" transform="rotate(-90 120 120)" stroke-dasharray="' + CIRC.toFixed(1) + '" stroke-dashoffset="' + (isIdle ? 0 : ringOffset(s, now)) + '"/></svg>' +
    '<div class="fread"><span id="clock" class="' + (shown.length > 5 ? "long" : "") + '">' + shown + "</span><small>" + label + "</small></div></div>";
  if (isIdle && !brk && mode === "pomo") h += '<div class="fstep"><button class="chip" data-a="foLen" data-v="-5" aria-label="5 minutes shorter">−5</button><input class="in mini" id="foLenN-' + cfg.pomo + '" data-c="foLenSet" type="number" min="1" max="600" inputmode="numeric" value="' + cfg.pomo + '" aria-label="Pomodoro length in minutes"><button class="chip" data-a="foLen" data-v="5" aria-label="5 minutes longer">+5</button></div>';
  if (!isIdle && s.len) h += '<div class="fstep"><button class="chip" data-a="foAdjust" data-v="-5">−5 min</button><button class="chip" data-a="foAdjust" data-v="-1">−1</button><button class="chip" data-a="foAdjust" data-v="1">+1</button><button class="chip" data-a="foAdjust" data-v="5">+5 min</button></div>';
  if (isIdle && brk) h += '<div class="facts"><button class="btn big" data-a="foBreak">Start break</button><button class="btn ghost" data-a="foSkip">Skip break</button></div>';
  else if (isIdle) h += '<div class="facts"><button class="btn big" data-a="foGoStart">Start</button><button class="link" data-a="foStarter">Just 2 minutes</button></div>';
  else if (brk) h += '<div class="facts"><button class="btn" data-a="foPause">' + (s.status === "run" ? "Pause" : "Resume") + '</button><button class="btn ghost" data-a="foSkip">End break</button></div>';
  else h += '<div class="facts"><button class="btn" data-a="foPause">' + (s.status === "run" ? "Pause" : "Resume") + '</button><button class="btn ghost" data-a="foFinish">Finish and record</button><button class="link danger" data-a="foDiscard">' + (ui.armDiscard === s.sid ? "Tap again to throw it away" : "Discard") + "</button></div>" +
    '<textarea class="in fnote" id="fnote-' + s.sid + '" rows="2" placeholder="Focus note: anything on your mind" aria-label="Focus note">' + esc(s.note) + "</textarea>";
  if (s.count) h += '<p class="hint fcount">' + s.count + (s.count === 1 ? " pomo" : " pomos") + " in this round · long break every " + cfg.every + "</p>";
  return h + "</div>";
}
function savedTimers() {
  const list = all("ftimer").sort((a, b) => (a.ord || 0) - (b.ord || 0));
  return '<div class="sec">My timers<button data-a="ftNew">+ Add</button></div>' + (list.length ? '<div class="card list">' + list.map((t) => {
    const r = db.recs[t.ref], total = focusLogs().filter((l) => (t.ref ? l.ref === t.ref : l.timer === t.id)).reduce((a, l) => a + (l.min || 0), 0);
    return '<div class="hrow dh" data-a="ftEdit" data-id="' + t.id + '" role="button" tabindex="0">' + (r && !r.del ? fpIcon(r) : '<span class="fpi none">⏱</span>') + '<div class="rt"><div class="ti">' + esc(t.name) + '</div><div class="me">' + (t.mode === "sw" ? "Stopwatch" : "Pomodoro " + dur(t.min)) + (total ? " · " + dur(total) + " so far" : "") + '</div></div><button class="btn soft sm" data-a="ftGo" data-id="' + t.id + '" aria-label="Start ' + esc(t.name) + '">▶</button></div>';
  }).join("") + "</div>" : '<p class="hint">Save the things you focus on often, and start them with one tap.</p>');
}
function recRow(l) {
  const o = O();
  return '<div class="hrow dh" data-a="recEdit" data-id="' + l.id + '" role="button" tabindex="0"><div class="rt"><div class="ti">' + esc(focusName(l)) + '</div><div class="me">' + fmtTime(recStart(l), o) + " to " + fmtTime(l.at, o) + (l.pomo ? " · pomo" : "") + (l.note ? " · " + esc(l.note) : "") + "</div></div><b>" + (l.min || 0) + ' min</b><span class="chev">›</span></div>';
}
function recordsBody() {
  const o = O(), now = Date.now(), L = focusLogs(ui.recRef);
  let h = '<button class="btn soft" style="width:100%" data-a="recAdd">+ Add a record</button>';
  if (!L.length) return h + '<div class="empty">No focus records yet.</div>';
  h += '<p class="hint" style="margin-top:8px">' + L.length + (L.length === 1 ? " record, " : " records, ") + dur(L.reduce((a, l) => a + (l.min || 0), 0)) + ". Tap one to change it.</p>";
  let day = "";
  for (const l of L.slice(0, 300)) {
    const k = dayKey(l.at, o);
    if (k !== day) {
      h += (day ? "</div>" : "") + '<div class="sec">' + fmtDay(l.at, o, now) + ' <span class="n">' + dur(L.filter((x) => dayKey(x.at, o) === k).reduce((a, x) => a + (x.min || 0), 0)) + '</span></div><div class="card list">';
      day = k;
    }
    h += recRow(l);
  }
  return h + "</div>" + (L.length > 300 ? '<p class="hint" style="margin-top:8px">Showing the latest 300.</p>' : "");
}
function openRecords(ref) { ui.recRef = ref; openSheet(ref ? "Focus: " + named(ref) : "Focus records", recordsBody(), null, "Close"); }

// One form for the summary at the end of a session, for changing a record and for adding one.
let rf = null;
function recordBody() {
  const l = rf.l, o = O();
  const tk = items().filter((i) => i.kind === "task" && (!i.done || i.id === rf.ref)).sort(byAt), hb = habits();
  const known = tk.some((i) => i.id === rf.ref) || hb.some((i) => i.id === rf.ref);
  const task = db.recs[rf.ref], canTick = task && !task.del && task.type === "item" && !task.done && !doneForToday(task);
  return (rf.end ? '<p class="ended">Recorded. Check the time below and change it if it is not right.</p>' : "") +
    '<div class="f"><label>Minutes focused</label><div class="fstep"><button class="chip" data-a="recStep" data-v="-5">−5</button><button class="chip" data-a="recStep" data-v="-1">−1</button><input class="in mini" id="recMin" type="number" min="1" max="1440" inputmode="numeric" value="' + rf.min + '" aria-label="Minutes focused"><button class="chip" data-a="recStep" data-v="1">+1</button><button class="chip" data-a="recStep" data-v="5">+5</button></div></div>' +
    '<div class="f"><label>Task or habit</label><select class="in" id="recRef" aria-label="Task or habit">' + opts([["", "Nothing specific"]].concat(known || !rf.ref ? [] : [[rf.ref, l ? focusName(l) : "Removed item"]], tk.map((i) => [i.id, i.title]), hb.map((i) => [i.id, "Habit: " + i.name])), rf.ref) + "</select></div>" +
    '<div class="f"><label>Started</label><div class="r2">' + pickField("date", 'data-r="date"', dayKey(rf.start, o), "Date", { max: today() }) + pickField("time", 'data-r="time"', hhmm(rf.start), "Start time") + "</div></div>" +
    '<div class="f"><label>Note</label><textarea class="in" id="recNote" rows="2" aria-label="Note">' + esc(rf.note) + "</textarea></div>" +
    '<div class="f r2"><button class="btn" data-a="closeSheet">Save</button>' + (l ? '<button class="btn danger" data-a="recDel">Delete record</button>' : '<button class="btn ghost" data-a="cancelSheet">Cancel</button>') + "</div>" +
    (rf.end && canTick ? '<div class="f"><button class="btn soft" style="width:100%" data-a="recTick">✓ Mark the task done</button></div>' : "") +
    (rf.end && timer().phase === "break" && timer().status === "idle" ? '<div class="f"><button class="btn ghost" style="width:100%" data-a="recBreak">Save and start the ' + dur(timer().len / MIN) + " break</button></div>" : "");
}
function openRecord(l, atEnd) {
  const min = l ? l.min : fcfg().pomo;
  rf = { l, end: !!atEnd, ref: l ? l.ref : ui.recRef || "", min, start: l ? recStart(l) : Date.now() - min * MIN, note: (l && l.note) || "" };
  openSheet(atEnd ? "Session done" : l ? "Edit record" : "Add record", recordBody(), saveRecordForm, "Save");
}
function saveRecordForm() {
  if (!rf || !$("#recMin")) return;
  const f = rf; rf = null;
  const o = O(), min = Math.round(+$("#recMin").value), d = $('#sheet [data-r="date"]').value, tm = $('#sheet [data-r="time"]').value, ref = $("#recRef").value, note = $("#recNote").value.trim();
  if (!(min >= 1 && min <= 1440)) return toast("Minutes must be from 1 to 1440, so nothing was changed.");
  // With the date and time left alone, the end stays put and a longer or shorter record moves its start.
  // That way correcting a session never pushes it past the moment it really ended.
  const start = d === dayKey(f.start, o) && tm === hhmm(f.start) ? f.start + (f.min - min) * MIN : keyTs(d, o, ...tm.split(":").map(Number));
  if (start > Date.now()) return toast("A record cannot start in the future, so nothing was changed.");
  const l = f.l ? db.recs[f.l.id] : null;
  if (l && l.min === min && l.ref === ref && (l.note || "") === note && recStart(l) === start) return;
  saveRecord(l, { id: "lf-" + uid(), ref, min, start, note });
}
function focusLine(it) {
  const L = focusLogs(it.id), m = L.reduce((a, l) => a + (l.min || 0), 0), p = L.filter((l) => l.pomo).length;
  return '<div class="f"><span class="lab">Focus</span><button class="btn ghost" style="width:100%" data-a="edRecords">' + (L.length ? (p ? p + (p === 1 ? " pomo · " : " pomos · ") : "") + dur(m) + " recorded ›" : "No focus recorded yet ›") + "</button></div>";
}
function focusSetBody() {
  const c = fcfg();
  const num = (k, label, lo, hi) => '<div class="f"><label>' + label + '</label><input class="in" type="number" inputmode="numeric" min="' + lo + '" max="' + hi + '" data-c="foCfg" data-k="' + k + '" value="' + c[k] + '" aria-label="' + label + '"></div>';
  const sw = (k, label) => '<div class="f"><label>' + label + '</label><select class="in" data-c="foCfg" data-k="' + k + '" aria-label="' + label + '">' + opts([["1", "On"], ["", "Off"]], c[k] ? "1" : "") + "</select></div>";
  return num("pomo", "Pomodoro, minutes", 1, 600) + num("short", "Short break, minutes (0 for no breaks)", 0, 120) + num("long", "Long break, minutes", 1, 120) + num("every", "Pomodoros before a long break", 1, 12) +
    sw("autoBreak", "Start the break by itself") + sw("autoPomo", "Start the next pomodoro by itself") + sw("awake", "Keep the screen on while timing") +
    '<div class="f"><label>Background sound</label><select class="in" data-c="foCfg" data-k="noise" aria-label="Background sound">' + opts(NOISES, c.noise) + "</select></div>";
}
function ftBody(t) {
  const tk = items().filter((i) => i.kind === "task" && !i.done).sort(byAt);
  return '<div class="f"><label>Name</label><input class="in" id="ftName" autocomplete="off" list="names" value="' + esc(t.name) + '" aria-label="Timer name"></div>' +
    '<div class="f"><label>Linked to</label><select class="in" id="ftRef" aria-label="Linked task or habit">' + opts([["", "Nothing"]].concat(tk.map((i) => [i.id, i.title]), habits().map((i) => [i.id, "Habit: " + i.name])), t.ref) + "</select></div>" +
    '<div class="f"><label>Type</label><select class="in" id="ftMode" aria-label="Timer type">' + opts([["pomo", "Pomodoro"], ["sw", "Stopwatch"]], t.mode) + "</select></div>" +
    '<div class="f"><label>Minutes (Pomodoro only)</label><input class="in" id="ftMin" type="number" min="1" max="600" inputmode="numeric" value="' + t.min + '" aria-label="Minutes"></div>' +
    '<div class="f r2"><button class="btn" data-a="closeSheet">Save</button>' + (t.id ? '<button class="btn danger" data-a="ftDel">Delete</button>' : '<button class="btn ghost" data-a="cancelSheet">Cancel</button>') + "</div>";
}
let ft = null;
function openFt(t) {
  ft = t || { id: "", name: "", ref: "", mode: "pomo", min: fcfg().pomo };
  openSheet(t ? "Edit timer" : "New timer", ftBody(ft), () => {
    if (!ft || !$("#ftName")) return;
    const ref = $("#ftRef").value, name = $("#ftName").value.trim() || named(ref);
    if (name) put({ ...ft, id: ft.id || "ft" + uid(), type: "ftimer", name, ref, mode: $("#ftMode").value, min: Math.min(600, Math.max(1, Math.round(+$("#ftMin").value) || fcfg().pomo)), ord: ft.ord || Date.now() });
    ft = null;
  }, "Save");
}

// ---------- Now: one step at a time ----------
// How much of your day is left, between the day start and end set in Settings.
function dayLeft() {
  const s = set(), d = new Date(), m = (x) => { const p = String(x || "0:0").split(":"); return +p[0] * 60 + (+p[1] || 0); };
  let n = d.getHours() * 60 + d.getMinutes(), a = m(s.dayStart), e = m(s.dayEnd), label, frac;
  if (e <= a) e += 1440;
  if (n < a && n + 1440 < e) n += 1440;
  if (n < a) { label = "day starts at " + ((Math.floor(a / 60) % 12) || 12) + ":" + pad(a % 60) + (a < 720 ? " AM" : " PM"); frac = 0; } else if (n >= e) { label = "past your day end"; frac = 1; } else { label = dur(e - n) + " left today"; frac = (n - a) / (e - a); }
  return { label: fmtTime(Date.now(), O()) + " · " + label, pct: Math.round(frac * 100) };
}
function setNow(id, why) {
  nw = { id, why: why || "" }; saveNw();
  np.panel = ""; np.stuck = "";
}
// Chooses for you and says why. "small" hands over the lightest thing on the list.
function pickFor(skip, mode) {
  const start = startToday(), c = items().filter((i) => i.kind === "task" && !i.done && !i.shelf && !skip.includes(i.id) && (i.at == null || i.at < start + DAY));
  if (!c.length) return null;
  const est = (x) => x.est || 9999, age = (a, b) => (a.created || 0) - (b.created || 0);
  if (mode !== "small") {
    const due = c.filter((i) => i.at != null).sort((a, b) => a.at - b.at || (b.pri || 0) - (a.pri || 0))[0];
    if (due) return { t: due, why: due.at < start ? "it has been waiting the longest" : "it is due today" };
    const st = c.find((i) => i.spent > 0 || i.left || (i.subs || []).some((x) => x.d));
    if (st) return { t: st, why: "you already started it" };
    const hi = c.filter((i) => i.pri).sort((a, b) => b.pri - a.pri)[0];
    if (hi) return { t: hi, why: "it is your highest priority" };
  }
  const t = c.slice().sort((a, b) => est(a) - est(b) || age(a, b))[0];
  return { t, why: mode === "small" ? "it is the smallest thing on your list" : t.est ? "it has the shortest guess on your list" : "it has waited longest on your list" };
}
function pickNow() {
  let p = pickFor(np.skip);
  if (!p && np.skip.length) { np.skip = []; p = pickFor([]); }
  if (!p) { toast("Nothing waiting. Add a task first."); return false; }
  np.skip.push(p.t.id); setNow(p.t.id, p.why);
  return true;
}
const openShrink = (prompt) => { np.panel = "shrink"; np.prompt = prompt; };
// Asks the AI for steps for the task on the Now view and shows them to accept or reject.
async function nowAi(kind) {
  const it = nowTask();
  if (!it) return;
  const cur = (it.subs || []).find((x) => !x.d), step = cur ? cur.t : it.step || it.title;
  np.panel = "ai"; np.ai = { kind, busy: true }; render();
  try {
    const r = await aiAsk(kind === "smaller" ? { kind, title: it.title, step } : { kind, title: it.title, notes: it.notes, steps: (it.subs || []).map((x) => x.t) });
    if (np.panel === "ai" && nw.id === it.id) np.ai = { kind, steps: r.steps.map((t) => ({ t, on: true })) };
  } catch (e) { if (np.panel === "ai") np.ai = { kind, err: e.message }; }
  render();
}
const STUCK = {
  start: { q: "I don’t know where to start", go: () => openShrink("What would your hands do first? Name something physical.") },
  big: { q: "It feels too big", go: () => openShrink("Cut off a piece you could finish in 2 minutes. What is it?") },
  need: { q: "I need something else first", go: () => openShrink("What has to happen first?") },
  dread: { q: "I’m dreading it", tip: "Do it badly on purpose for 2 minutes. A bad version counts, and you can stop when the timer ends.", btn: "Start 2 minutes", act: () => foStart(2, true) },
  boring: { q: "It’s boring", tip: "Race it. Guess how fast you can finish this step, then try to beat a 10 minute clock.", btn: "Start 10 minutes", act: () => foStart(10) },
  tired: { q: "I have no energy for this", tip: "Park it. Take the smallest thing on your list, or stop for now.", btn: "Give me something small", act: () => {
    const p = pickFor([nw.id], "small");
    if (!p) { toast("Nothing smaller on the list. Stopping is allowed."); np.panel = ""; np.stuck = ""; return; }
    setNow(p.t.id, p.why);
  } },
};
// The suggested guesses are yours to change: "Edit" lets you remove any of them or add your own.
const PRESET_DEF = { guesses: [5, 15, 30, 60, 120] };
const presets = (k) => (Array.isArray(set()[k]) ? set()[k] : PRESET_DEF[k]);
function presetRow(k, label, pick, inputId, goAction, goLabel) {
  const edit = ui.pe === k;
  return '<div class="commit"><span>' + label + "</span>" + presets(k).map((n) => edit
    ? '<button class="chip del" data-a="peDel" data-k="' + k + '" data-v="' + n + '" aria-label="Remove ' + dur(n) + '">' + dur(n) + " ×</button>"
    : '<button class="chip" data-a="' + pick + '" data-v="' + n + '">' + dur(n) + "</button>").join("") +
    '<input class="in mini" id="' + inputId + '" type="number" min="1" max="600" inputmode="numeric" placeholder="min" aria-label="' + (edit ? "A length to add, in minutes" : "Your own length in minutes") + '">' +
    (edit ? '<button class="chip" data-a="peAdd" data-k="' + k + '" data-i="' + inputId + '">Add</button><button class="link" data-a="peEdit" data-k="' + k + '">Done</button>'
      : '<button class="chip" data-a="' + goAction + '">' + goLabel + '</button><button class="link" data-a="peEdit" data-k="' + k + '">Edit</button>') + "</div>";
}
function stepActions() {
  const s = timer();
  return (s.status !== "idle" && s.ref === nw.id && s.phase === "focus"
    ? '<button class="btn big" data-a="foGo">Timer is on · ' + foShown() + " ›</button>"
    : '<button class="btn big" data-a="foStarter">Start with 2 minutes</button><div class="acts"><button class="btn ghost" data-a="stepFocus" data-v="pomo">▶ Pomodoro</button><button class="btn ghost" data-a="stepFocus" data-v="sw">▶ Stopwatch</button></div>') +
    '<div class="acts"><button class="btn soft" data-a="nwStepDone">Step done</button></div>';
}
function panelHtml() {
  const cancel = '<button class="link" data-a="nwClose">Cancel</button>';
  if (np.panel === "ai") {
    const a = np.ai || {}, again = '<button class="btn ghost" data-a="' + (a.kind === "smaller" ? "aiSmaller" : "aiSteps") + '">Try again</button>';
    if (a.busy) return '<div class="panel"><p class="q">✨ Thinking of small steps…</p><p class="hint">This usually takes a few seconds.</p>' + cancel + "</div>";
    if (a.err) return '<div class="panel"><p class="q">No suggestions this time</p><p class="hint">' + esc(a.err) + '</p><div class="acts">' + again + cancel + "</div></div>";
    return '<div class="panel"><p class="q">✨ Suggested ' + (a.kind === "smaller" ? "smaller steps" : "steps") + '</p><p class="hint" style="margin-bottom:8px">Tap any you don’t want. You can edit them later.</p>' +
      a.steps.map((x, i) => '<button class="aistep" data-a="aiToggle" data-i="' + i + '" aria-pressed="' + x.on + '"><span class="chk sq" aria-pressed="' + x.on + '"></span>' + esc(x.t) + "</button>").join("") +
      '<div class="acts"><button class="btn" data-a="aiAdd">Add ' + a.steps.filter((x) => x.on).length + " steps</button>" + again + cancel + "</div></div>";
  }
  if (np.panel === "shrink") return '<div class="panel"><label for="nwShrink">' + esc(np.prompt) + '</label><input class="in" id="nwShrink" type="text" autocomplete="off" placeholder="A smaller step"><div class="acts"><button class="btn" data-a="nwShrinkGo">Do this first</button><button class="btn soft" data-a="aiSmaller">✨ Suggest for me</button>' + cancel + "</div></div>";
  if (np.panel === "park") return '<div class="panel"><label for="nwPark">Where are you leaving off? (optional)</label><input class="in" id="nwPark" type="text" autocomplete="off" placeholder="A note for when you come back"><div class="acts"><button class="btn" data-a="nwParkGo">Park it</button>' + cancel + "</div></div>";
  if (np.panel === "stuck") {
    if (np.stuck) { const r = STUCK[np.stuck]; return '<div class="panel"><p class="q">' + esc(r.q) + "</p><p>" + esc(r.tip) + '</p><div class="acts"><button class="btn" data-a="nwTactic">' + esc(r.btn) + '</button><button class="link" data-a="nwStuck">Back</button></div></div>'; }
    return '<div class="panel"><p class="q">What is in the way?</p><div class="reasons">' + Object.keys(STUCK).map((k) => '<button class="btn ghost" data-a="nwReason" data-v="' + k + '">' + esc(STUCK[k].q) + "</button>").join("") + '</div><button class="link" data-a="nwClose">Never mind</button></div>';
  }
  return "";
}
const dumpForm = () => '<textarea class="in" id="dumpText" rows="5" placeholder="One thing per line. Messy is fine."></textarea><button class="btn" style="margin-top:8px" data-a="dumpGo">Add to my list</button>';
function guessHtml() {
  const hs = all("hist").sort((a, b) => a.at - b.at);
  let h = '<div class="sec">Guess vs. tracked time</div>';
  if (!hs.length) return h + '<p class="hint">Guess how long a task takes, run the timer while you do it, and finish it. Your real ratio shows up here.</p>';
  let e = 0, a = 0;
  for (const x of hs) { e += x.est; a += x.actual; }
  const r = a / e;
  return h + '<div class="card nowc"><p>Across ' + hs.length + (hs.length === 1 ? " task" : " tasks") + ", things took <b>" + r.toFixed(1) + "×</b> your guess." + (hs.length >= 3 && r > 1.15 ? " Multiply your next guess by " + r.toFixed(1) + "." : "") + "</p>" +
    hs.slice(-6).reverse().map((x) => '<p class="hint" style="margin-top:6px"><b>' + (x.actual / x.est).toFixed(1) + "×</b> " + esc(x.title) + ": guessed " + dur(x.est) + ", tracked " + dur(x.actual) + "</p>").join("") + "</div>";
}
function stepView() {
  const o = O(), t = today(), start = startToday(), it = nowTask();
  let h = "", tail = "";
  if (!it) {
    h += '<div class="card nowc"><p class="eyebrow">Right now</p><div class="inl"><input class="in" id="nwNew" type="text" autocomplete="off" placeholder="Something to do right now" aria-label="A quick task for right now"><button class="btn" data-a="nwNew">Start</button></div><p class="hint" style="margin-top:6px">No date or reminder. It is for this moment.</p></div>';
    const open = items().filter((i) => i.kind === "task" && !i.done && !i.shelf);
    if (!open.length) tail = '<div class="card nowc"><h1 class="step">Nothing on your list.</h1><p class="lede">Write down whatever is taking up space in your head. Sorting comes later.</p>' + dumpForm() + "</div>";
    else {
      let list = open.filter((i) => i.at != null && i.at < start + DAY).sort(byAt), from = "Today";
      if (!list.length) { list = open.filter((i) => i.at == null).sort((a, b) => (a.created || 0) - (b.created || 0)); from = "From your list, because today is empty"; }
      if (!list.length) { list = open.slice().sort(byAt); from = "Coming up"; }
      h += '<div class="card nowc"><h1 class="step">What now?</h1><p class="lede">Choosing is work too. Let the app choose, or tap one yourself.</p><button class="btn big" data-a="nwPick">Pick for me</button></div>' +
        '<div class="sec">' + from + '</div><div class="card list">' + list.slice(0, 6).map((x) => '<div class="row" data-a="nwSet" data-id="' + x.id + '" role="button" tabindex="0"><div class="rt"><div class="ti">' + esc(x.title) + "</div>" +
        (x.left || x.est || x.at != null ? '<div class="me">' + [x.at != null ? fmtWhen(x, o, Date.now()) : "", x.est ? "~" + dur(x.est) : "", x.left ? "left off: " + x.left : ""].filter(Boolean).map(esc).join(" · ") + "</div>" : "") + "</div></div>").join("") + "</div>";
    }
    const dl_ = logs().filter((l) => l.k === "task" && dayKey(l.at, o) === t && doneTick(l)).sort((a, b) => b.at - a.at).slice(0, 4);
    if (dl_.length) h += '<div class="sec">Done today · tap the circle to undo</div><div class="card list">' + dl_.map((l) => '<div class="row done"><div class="rt"><div class="ti">' + esc(l.title) + '</div><div class="me">' + fmtTime(l.at, o) + "</div></div>" + doneTick(l) + "</div>").join("") + "</div>";
  } else {
    const subs = it.subs || [], n = subs.length, dn = subs.filter((x) => x.d).length, st = subs.find((x) => !x.d) || (!n && it.step ? { t: it.step } : null);
    const park = '<button class="link" data-a="nwPark">Not now</button>';
    h += '<div class="card nowc"><button class="link back" data-a="nwBack">‹ Back</button><p class="eyebrow">' + iconHtml(it.icon) + esc(it.title) + "</p>";
    if (nw.why) h += '<p class="why">Picked because ' + esc(nw.why) + '. <button class="link" data-a="nwAnother">Pick another</button></p>';
    if (it.left) h += '<p class="leftoff"><b>Where you left off:</b> ' + esc(it.left) + "</p>";
    if (!st && !n) {
      h += '<h1 class="step">What would your hands do first?</h1><p class="lede">Name something physical and small, like opening the file or putting on shoes.</p>' +
        '<div class="inl"><input class="in" id="nwFirst" type="text" autocomplete="off" placeholder="First tiny step" aria-label="First tiny step"><button class="btn" data-a="nwFirst">Add</button></div>' +
        (np.panel ? "" : '<button class="btn soft" style="margin-top:10px;width:100%" data-a="aiSteps">✨ Break it down for me</button>') +
        '<div class="links"><button class="link" data-a="nwOne">It is one step. Just start.</button>' + park + '<button class="link" data-a="nwEdit">Edit task</button></div>' + (np.panel ? panelHtml() : "");
    } else if (!st) {
      h += '<h1 class="step">All steps done. Is the whole task finished?</h1><button class="btn big" data-a="nwFinish">Yes, finished</button>' +
        '<div class="inl"><input class="in" id="nwAdd" type="text" autocomplete="off" placeholder="Or add the next step" aria-label="Next step"><button class="btn ghost" data-a="nwAdd">Add</button></div><div class="links"><button class="link" data-a="aiSteps">✨ Suggest next steps</button>' + park + "</div>" + (np.panel ? panelHtml() : "");
    } else {
      let dots = "";
      for (const x of subs) dots += '<i class="' + (x.d ? "d" : x === st ? "c" : "") + '"></i>';
      h += '<h1 class="step">' + esc(st.t) + "</h1>" + (n ? '<p class="prog"><span>Step ' + (dn + 1) + " of " + n + '</span><span class="dots" aria-hidden="true">' + dots + "</span></p>" : "");
      h += np.panel ? panelHtml() : stepActions() + '<div class="links"><button class="link" data-a="nwShrink">Make it smaller</button><button class="link" data-a="nwStuck">I’m stuck</button><button class="link" data-a="aiSteps">✨ Suggest steps</button>' + park + '<button class="link" data-a="nwEdit">Edit task</button></div>';
    }
    h += it.est ? '<p class="guess"><span>Your guess: ' + dur(it.est) + " · tracked so far: " + dur((it.spent || 0) / 60) + '</span><button class="link" data-a="nwGuess" data-v="0">Change</button></p>'
      : '<div class="guess">' + presetRow("guesses", "Guess the whole task:", "nwGuess", "nwGuessN", "nwGuessC", "Set") + "</div>";
    if (n) h += '<details class="allsteps" id="allSteps"' + (ui.stepsOpen ? " open" : "") + "><summary>All steps (" + n + ")</summary><ol>" + subs.map((x) => '<li class="' + (x.d ? "d" : x === st ? "c" : "") + '">' + esc(x.t) + "</li>").join("") +
      '</ol><div class="inl"><input class="in" id="nwAdd" type="text" autocomplete="off" placeholder="Add a later step" aria-label="Add a later step"><button class="btn ghost" data-a="nwAdd">Add</button></div></details>';
    h += "</div>";
  }
  const steps = logs().filter((l) => l.k === "step" && dayKey(l.at, o) === t).length;
  if (steps) h += '<p class="hint" style="margin-top:12px"><button class="link" data-a="stLog">' + steps + (steps === 1 ? " step" : " steps") + " done today ›</button></p>";
  return h + (tail ? '<div style="height:14px"></div>' + tail : "");
}
function vFocus() {
  const view = ui.fv || "timer";
  let h = '<div class="seg top" role="group" aria-label="Focus view"><button data-a="fView" data-v="timer" aria-pressed="' + (view === "timer") + '">Timer</button><button data-a="fView" data-v="step" aria-pressed="' + (view === "step") + '">One step</button></div>';
  if (view === "step") return h + stepView();
  const o = O(), t = today(), L = focusLogs().filter((l) => dayKey(l.at, o) === t);
  h += '<div class="ftools"><button class="chip" data-a="foViz">Statistics</button><button class="chip" data-a="foLog">Records</button><button class="chip" data-a="foSet">Settings</button><button class="chip" data-a="foFull">Full screen</button></div>' + timerView();
  h += '<div class="sec">Today <span class="n">' + L.filter((l) => l.pomo).length + (L.filter((l) => l.pomo).length === 1 ? " pomo · " : " pomos · ") + dur(L.reduce((a, l) => a + (l.min || 0), 0)) + '</span><button data-a="recAdd">+ Add record</button></div>' +
    (L.length ? '<div class="card list">' + L.map(recRow).join("") + "</div>" : '<p class="hint">Nothing recorded yet today.</p>');
  return h + savedTimers();
}
function setFull(on) {
  if (document.body.classList.contains("zen") === on) return;
  document.body.classList.toggle("zen", on);
  if (on) pushLayer("zen", () => document.body.classList.remove("zen")); else dropLayer("zen");
}
// ---------- shell ----------
function drawTop() {
  const g = game(), o = O(), d = loc(Date.now(), o);
  const hr = d.getUTCHours(), pk = d.getUTCDate() % 3, pick = (a) => a[pk];
  const greet = hr < 5 ? pick(["🌙 Up late", "🌙 Night owl hours", "🌙 Still going"]) : hr < 12 ? pick(["☀️ Good morning", "☀️ Fresh start", "☀️ Morning"]) : hr < 17 ? pick(["🌤️ Good afternoon", "🌤️ Afternoon push", "🌤️ Keep it rolling"]) : hr < 21 ? pick(["🌇 Good evening", "🌇 Winding down", "🌇 Evening"]) : pick(["🌙 Good night", "🌙 Almost done for today", "🌙 Rest soon"]);
  const title = ui.tab === "today" ? WD[d.getUTCDay()] + " " + d.getUTCDate() + " " + MO[d.getUTCMonth()] : TABS.find((t) => t[0] === ui.tab)[1];
  const tmr = timer().status !== "idle" && ui.tab !== "focus" ? '<button class="hdt" id="hdt" data-a="foGo" aria-label="Go to the running timer">⏱ ' + foShown() + "</button>" : "";
  $("#top").innerHTML = '<div class="grow"><h1>' + title + '</h1><div class="sub">' + (tmr || greet + " · " + TITLES[Math.min(g.L, TITLES.length) - 1]) + "</div></div>" +
    '<span class="pill fire" title="Day streak. ❄ are streak freezes that cover a missed day."><span class="flame">🔥</span> ' + g.streak + (g.freezes ? " · ❄" + g.freezes : "") + "</span>" +
    '<div class="lvl" title="' + g.xp + ' XP in total"><b>Lv ' + g.L + "<span>" + g.cur + "/" + g.need + '</span></b><div class="bar"><i style="width:' + Math.round((100 * g.cur) / g.need) + '%"></i></div></div>' +
    '<button class="ib" data-a="settings" aria-label="Settings">' + ICON.gear + '<span class="dot ' + (key ? dot : "off") + '"></span></button>';
}
// Names of current and past tasks and habits, offered while typing a name.
function pastNames() {
  const seen = new Set(), out = [];
  for (const r of Object.values(db.recs).filter((x) => x.type === "item" || x.type === "habit").sort((a, b) => (b.u || 0) - (a.u || 0))) {
    const n = String(r.title || r.name || "").trim(), k = n.toLowerCase();
    if (n && !seen.has(k)) { seen.add(k); out.push(n); if (out.length >= 150) break; }
  }
  return out;
}
// In the Android app, a summary of today is handed to the home-screen widget.
let wgT = 0;
function pushWidget() {
  const W = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.OnwardWidget;
  if (!W) return;
  clearTimeout(wgT);
  wgT = setTimeout(() => {
    try {
      const o = O(), end = startToday() + DAY, left = items().filter((i) => i.kind === "task" && !i.done && !i.shelf && i.at != null && i.at < end).sort(byAt);
      const dn = logs().filter((l) => l.k === "task" && dayKey(l.at, o) === today()).length;
      W.set({ json: JSON.stringify({ done: dn, total: dn + left.length, tasks: left.slice(0, 5).map((i) => i.title) }) }).catch(() => {});
    } catch (e) {}
  }, 500);
}
function render() {
  if (drag || tld) { (drag || tld).stale = true; return; }
  pushWidget();
  $("#names").innerHTML = pastNames().map((n) => '<option value="' + esc(n) + '">').join("");
  const main = $("#main"), a = document.activeElement, keep = a && a.id && main.contains(a) ? { id: a.id, v: a.value, s: a.selectionStart } : null, y = main.scrollTop;
  const drafts = {};
  for (const el of $$("input[id], textarea[id], select[id], button[data-pk][id]", main)) if (el.type !== "search" && el.value !== "") drafts[el.id] = el.value;
  $("#nav").innerHTML = '<div class="brand">Onward</div>' + TABS.map(([k, l, sh]) => '<button data-a="tab" data-v="' + k + '"' + (ui.tab === k ? ' aria-current="page"' : "") + ">" + ICON[k] + (sh ? '<span class="lg">' + l + '</span><span class="sh">' + sh + "</span>" : "<span>" + l + "</span>") + "</button>").join("");
  drawTop();
  main.innerHTML = { today: vToday, tasks: vTasks, wins: vWins, line: vLine, cal: vCal, habits: vHabits, body: vBody, focus: vFocus }[ui.tab]();
  main.scrollTop = y;
  for (const id in drafts) { const el = document.getElementById(id); if (el && main.contains(el)) { el.value = drafts[id]; if (el.dataset.pk) pkLabel(el); } }
  if ($("#qa") && $("#qa").value) $("#qap").textContent = quickPreview($("#qa").value);
  paintSel();
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.value = keep.v; el.focus(); try { el.setSelectionRange(keep.s, keep.s); } catch (e) {} } }
}
const done = () => { checkQuests(); render(); };

// ================= sheets =================
// Every pop-up, the alarm screen, select mode and leaving the Today tab add one history entry,
// so the phone's back button undoes the top one instead of leaving the app.
const layers = [];
let ignorePop = 0, deferredPush = 0, popTimer = 0;
function pushLayer(kind, undo) {
  layers.push({ kind, undo });
  if (ignorePop > 0) { deferredPush++; return; }
  try { history.pushState({ layer: layers.length }, ""); } catch (e) {}
}
function flushPushes() {
  clearTimeout(popTimer);
  while (deferredPush > 0) { deferredPush--; try { history.pushState({ layer: layers.length }, ""); } catch (e) {} }
}
function dropLayer(kind) {
  for (let i = layers.length - 1; i >= 0; i--) {
    if (layers[i].kind !== kind) continue;
    layers.splice(i, 1);
    ignorePop++;
    clearTimeout(popTimer);
    popTimer = setTimeout(() => { ignorePop = 0; flushPushes(); }, 700);
    try { history.back(); } catch (e) { ignorePop--; }
    return;
  }
}
window.addEventListener("resize", () => closePick());
window.addEventListener("popstate", () => {
  closePick();
  if (ignorePop > 0) { ignorePop--; if (ignorePop === 0) flushPushes(); return; }
  const l = layers.pop();
  if (l) l.undo();
});
const hasLayer = (kind) => layers.some((l) => l.kind === kind);
function setTab(tab, dir) {
  if (tab === ui.tab) return;
  if (tab === "today") dropLayer("tab");
  else if (!hasLayer("tab")) pushLayer("tab", () => { ui.tab = "today"; render(); });
  if (ui.selecting) { ui.selecting = false; ui.selected = {}; dropLayer("select"); }
  ui.tab = tab; $("#main").scrollTop = 0; render(); $("#main").scrollTop = 0;
  if (tab === "line") { const t = $("#tlTop"), rail = $(".tl"); if (t && rail) { const mn = $("#main"), first = Math.min(+t.dataset.first, 480); mn.scrollTop = rail.getBoundingClientRect().top - mn.getBoundingClientRect().top + first * TLPX - 60; } }
  const m = $("#main");
  m.classList.remove("fwd", "back", "enter"); void m.offsetWidth; if (dir) m.classList.add(dir);
  m.classList.add("enter"); clearTimeout(enterT); enterT = setTimeout(() => m.classList.remove("enter"), 700);
}

let onSheetClose = null, enterT = 0;
function openSheet(title, body, onClose, btn) {
  $("#sheet").classList.remove("live");
  $("#sheet").innerHTML = '<div class="sh" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="shh"><h2>' + esc(title) +
    '</h2><button class="btn sm" data-a="closeSheet">' + (btn || "Done") + '</button></div><div class="shb">' + body + "</div></div>";
  $("#sheet").hidden = false; onSheetClose = onClose || null;
  if (!hasLayer("sheet")) pushLayer("sheet", () => closeSheet(false, true));
  const af = $("#sheet [autofocus]"); if (af) af.focus();
}
function closeSheet(skip, fromBack) {
  const f = onSheetClose; onSheetClose = null;
  if (f && !skip) f();
  $("#sheet").hidden = true; $("#sheet").innerHTML = "";
  if (!fromBack) dropLayer("sheet");
  done();
}
function setBody(html) {
  const b = $("#sheet .shb"), y = b.scrollTop, a = document.activeElement, open = $$("details", b).map((d) => d.open);
  const k = a && b.contains(a) && a.dataset.f ? '[data-f="' + a.dataset.f + '"]' + (a.dataset.i ? '[data-i="' + a.dataset.i + '"]' : "") : "";
  b.innerHTML = html;
  const ds = $$("details", b);
  if (ds.length === open.length) ds.forEach((d, i) => { d.open = open[i]; });
  b.scrollTop = y;
  if (k && $(k, b)) $(k, b).focus();
}
const chipBtn = (a, v, l, on, extra) => '<button class="chip" data-a="' + a + '" data-v="' + esc(v) + '" aria-pressed="' + !!on + '"' + (extra || "") + ">" + l + "</button>";
const opts = (arr, cur) => arr.map(([v, l]) => '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? " selected" : "") + ">" + esc(l) + "</option>").join("");
const chRow = (a, cur, extra) => '<div class="chips">' + CHS.map(([c, l]) => chipBtn(a, c, l, (cur || []).includes(c), extra)).join("") + "</div>";

// Plain-language reasons a chosen channel will not deliver yet, so a silent reminder is never a surprise.
function chProblems(chs) {
  const out = [], has = (c) => chs.includes(c);
  if (!chs.length) return out;
  if (!key) return ["Sync is off, so nothing can be sent while the app is closed. Only the in-app alarm will ring. Turn sync on in Settings."];
  if (!cfg) return out;
  if ((has("push") || has("alarm")) && !cfg.pushDevices) out.push("Push and Alarm: no device has notifications turned on yet.");
  if (has("tg") && !cfg.tgChat) out.push("Telegram: not linked yet.");
  if (has("email") && !(cfg.resendKey && cfg.emailTo)) out.push("Email: not set up yet.");
  return out.length ? out.concat("Fix these in Settings (gear icon).") : out;
}
const warn = (chs) => { const p = chProblems(chs); return p.length ? '<p class="warn">' + p.map(esc).join("<br>") + "</p>" : ""; };

// ---------- date and time pickers ----------
// The browser's own pop-up pickers can drop a half-chosen time when you click away, and that click can land on
// whatever is underneath. On a mouse screen these replace them: whatever you picked is kept, and a click
// outside only closes the pop-up. Touch screens keep their own pickers, which work well there.
const finePtr = () => { try { return matchMedia("(hover: hover) and (pointer: fine)").matches; } catch (e) { return false; } };
const fmtT = (v) => { const m = /^(\d{1,2}):(\d{2})$/.exec(v || ""); return m ? (m[1] % 12 || 12) + ":" + m[2] + " " + (m[1] < 12 ? "AM" : "PM") : ""; };
const fmtD = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ""); return m ? +m[3] + " " + MO[m[2] - 1] + " " + m[1] : ""; };
const PK_ICON = {
  time: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  date: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
};
const pkEmpty = (k) => "<em>" + (k === "time" ? "Set time" : "Set date") + "</em>";
// o.clear: offer a button that empties the field (its label is o.clearLabel). o.max: latest date allowed.
function pickField(kind, attrs, v, label, o = {}) {
  v = v || "";
  if (!finePtr()) return '<input class="in" type="' + kind + '" ' + attrs + (o.max ? ' max="' + o.max + '"' : "") + ' value="' + esc(v) + '" aria-label="' + esc(label) + '">';
  const txt = kind === "time" ? fmtT(v) : fmtD(v);
  return '<button type="button" class="in pk" data-a="pkOpen" data-pk="' + kind + '"' + (o.clear ? ' data-clr="1" data-clrl="' + esc(o.clearLabel || "Clear") + '"' : "") + (o.max ? ' data-max="' + o.max + '"' : "") +
    " " + attrs + ' value="' + esc(v) + '" aria-label="' + esc(label) + '" aria-haspopup="dialog"><span>' + (txt ? esc(txt) : pkEmpty(kind)) + "</span>" + PK_ICON[kind] + "</button>";
}
function pkLabel(b) { const t = b.dataset.pk === "time" ? fmtT(b.value) : fmtD(b.value); b.firstElementChild.innerHTML = t ? esc(t) : pkEmpty(b.dataset.pk); }
let pk = null;
const pkFind = (p) => (p.b.isConnected ? p.b : $(p.sel));
function openPick(b) {
  closePick();
  const kind = b.dataset.pk, v = b.value, t0 = today();
  pk = { b, kind, v, orig: v, clr: !!b.dataset.clr, clrl: b.dataset.clrl || "Clear", max: b.dataset.max || "",
    sel: "[data-pk]" + ["f", "i", "s", "k", "c"].map((n) => (b.dataset[n] != null ? "[data-" + n + '="' + b.dataset[n] + '"]' : "")).join("") + (b.id ? "#" + b.id : "") };
  if (kind === "time") {
    const m = /^(\d{1,2}):(\d{2})$/.exec(v), now = loc(Date.now(), O());
    pk.h = m ? +m[1] : now.getUTCHours(); pk.m = m ? +m[2] : Math.min(55, Math.round(now.getUTCMinutes() / 5) * 5);
  } else pk.my = (/^\d{4}-\d{2}/.test(v) ? v : t0).slice(0, 7);
  const back = document.createElement("div"), box = document.createElement("div");
  back.id = "pkback"; box.id = "pk"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", b.getAttribute("aria-label") || "Pick");
  back.appendChild(box); document.body.appendChild(back);
  pkDraw();
  const sel = $(".pki[aria-pressed=true], .pkd[aria-pressed=true]", box); if (sel) sel.focus({ preventScroll: true });
}
function pkDraw() {
  const box = $("#pk"); if (!box || !pk) return;
  const clr = pk.clr ? '<button class="btn ghost sm" data-a="pkClear">' + esc(pk.clrl) + "</button>" : "";
  if (pk.kind === "time") {
    const col = (t, arr, lab, cls) => '<div class="pkcol' + (cls || "") + '" role="group" aria-label="' + lab + '">' + arr.map(([n, l]) => '<button class="pki" data-a="pkT" data-t="' + t + '" data-v="' + n + '" aria-pressed="false">' + l + "</button>").join("") + "</div>";
    box.innerHTML = '<div class="pkt">' + col("h", [...Array(12)].map((_, i) => [i + 1, i + 1]), "Hour") + col("m", [...Array(60)].map((_, i) => [i, pad(i)]), "Minute") + col("a", [[0, "AM"], [1, "PM"]], "AM or PM", " ap") + "</div>" +
      '<div class="pkf">' + clr + '<span class="grow"></span><button class="btn sm" data-a="pkDone">Done</button></div>';
    pkMark();
  } else {
    const [y, m] = pk.my.split("-").map(Number), lead = new Date(pk.my + "-01T00:00:00Z").getUTCDay(), dim = new Date(Date.UTC(y, m, 0)).getUTCDate(), t = today();
    let g = WD.map((d) => '<span class="dw">' + d[0] + "</span>").join("") + "<span></span>".repeat(lead);
    for (let d = 1; d <= dim; d++) {
      const k = pk.my + "-" + pad(d);
      g += '<button class="pkd' + (k === t ? " today" : "") + '" data-a="pkD" data-v="' + k + '" aria-pressed="' + (k === pk.v) + '"' + (pk.max && k > pk.max ? " disabled" : "") + ' aria-label="' + esc(fmtD(k)) + '">' + d + "</button>";
    }
    box.innerHTML = '<div class="pkh"><button data-a="pkM" data-v="-1" aria-label="Previous month">‹</button><b>' + MO[m - 1] + " " + y + '</b><button data-a="pkM" data-v="1" aria-label="Next month">›</button></div><div class="pkg">' + g + "</div>" +
      '<div class="pkf"><button class="btn ghost sm" data-a="pkToday"' + (pk.max && t > pk.max ? " disabled" : "") + ">Today</button>" + clr + '<span class="grow"></span><button class="btn sm" data-a="pkDone">Close</button></div>';
  }
  const r = pk.b.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
  box.style.left = Math.min(Math.max(8, r.left), Math.max(8, innerWidth - w - 8)) + "px";
  box.style.top = (r.bottom + 6 + h > innerHeight - 8 ? (r.top - h - 6 >= 8 ? r.top - h - 6 : Math.max(8, innerHeight - h - 8)) : r.bottom + 6) + "px";
  $$(".pkcol", box).forEach((c) => { const x = $(".pki[aria-pressed=true]", c); if (x) c.scrollTop = x.offsetTop - (c.clientHeight - x.offsetHeight) / 2; });
}
function pkMark() {
  $$("#pk .pki").forEach((x) => {
    const n = +x.dataset.v, t = x.dataset.t;
    x.setAttribute("aria-pressed", String(t === "h" ? (pk.h % 12 || 12) === n : t === "m" ? pk.m === n : (pk.h >= 12 ? 1 : 0) === n));
  });
}
// Every pick shows in the field straight away; the form is told once, when the pop-up closes.
function closePick() {
  if (!pk) return;
  const p = pk; pk = null;
  const back = $("#pkback"); if (back) back.remove();
  const b = pkFind(p);
  if (!b) return;
  b.value = p.v; pkLabel(b);
  if (p.v !== p.orig) b.dispatchEvent(new Event("change", { bubbles: true }));
  try { b.focus({ preventScroll: true }); } catch (e) {}
}
function pkSetTime() {
  pk.v = pad(pk.h) + ":" + pad(pk.m);
  const b = pkFind(pk); if (b) { b.value = pk.v; pkLabel(b); }
  pkMark();
}
// A "New"-style button that can say which weekday the date falls on, for the repeat summary.
function edRepText() {
  if (!ed.rs) return "";
  const f = ed.rs === "c" ? ed.cu : ed.rs === "wd" ? "w" : ed.rs, rep = { f, n: ed.rs === "c" ? ed.cn : 1 };
  if (ed.rs === "wd") rep.days = [1, 2, 3, 4, 5];
  else if (f === "m" && ed.doms.length) rep.doms = ed.doms.slice().sort((a, b) => a - b);
  else if (f === "y" && ed.yd.length) rep.dates = ed.yd.slice().sort();
  else if (f === "w") { const d = ed.days.length ? ed.days.slice().sort() : /^\d{4}-\d{2}-\d{2}$/.test(ed.dk) ? [new Date(ed.dk + "T00:00:00Z").getUTCDay()] : []; if (d.length) rep.days = d; }
  let t = repText(rep);
  if (f === "m" && !ed.doms.length && /^\d{4}-\d{2}-\d{2}$/.test(ed.dk)) t += " on the " + (+ed.dk.slice(8)) + ordSuffix(+ed.dk.slice(8));
  return t + (ed.until ? untilText({ until: ed.until }) : ", with no end date");
}
const ordSuffix = (n) => ord(n).replace(/^\d+/, "");

// ---------- task / event editor ----------
let ed = null;
function editItem(id, preset) {
  const o = O(), ex = id && db.recs[id] && !db.recs[id].del ? db.recs[id] : null;
  const it = ex ? JSON.parse(JSON.stringify(ex)) : newItem({ withRem: true, ...(preset || {}) });
  const r = it.rep, wd5 = r && r.f === "w" && r.days && r.days.length === 5 && [1, 2, 3, 4, 5].every((x) => r.days.includes(x));
  ed = { it, isNew: !ex, dk: it.at != null ? dayKey(it.at, o) : "", tm: it.at != null && !it.allDay ? hhmm(it.at) : "",
    rs: !r ? "" : wd5 ? "wd" : (r.n || 1) > 1 ? "c" : r.f, cn: r ? r.n || 1 : 2, cu: r ? r.f : "d", days: r && r.days && !wd5 ? r.days.slice() : [], doms: r && r.doms ? r.doms.slice() : [], yd: r && r.dates ? r.dates.slice() : [], repTxt: "", until: r && r.until ? r.until : "" };
  openSheet(ex ? "Edit" : "New", edBody(), saveEd, "Save");
}
// The occurrence "Skip this one" would skip: a task's current date, or an event's next one.
function skipTarget(it) {
  if (!it.rep || it.at == null || it.done) return null;
  return it.kind === "event" ? occFrom(it, O(), Date.now()) : it.at;
}
function skipBtn() {
  if (ed.isNew) return "";
  const cur = db.recs[ed.it.id], at = cur ? skipTarget(cur) : null;
  return at == null ? "" : '<button class="btn ghost sm" style="margin-top:10px" data-a="edSkip">Skip just this one (' + esc(fmtDay(at, O(), Date.now())) + ")</button>";
}
const icBtn = (a, k, cur) => '<button class="icb" data-a="' + a + '" data-v="' + k + '" aria-pressed="' + (iconKey(cur) === k) + '" aria-label="Use the ' + k + ' icon">' + iconHtml(k) + "</button>";
const icSugs = (ai, name, cur) => [...new Set([...(ai || []).map((x) => iconKey(x)), ...suggestIcons(name)])].filter((k) => k && k !== iconKey(cur)).slice(0, 6);
const edSugHtml = () => icSugs(ed.ai, ed.it.title, ed.it.icon).map((k) => icBtn("edIcon", k, ed.it.icon)).join("");
// Chosen icon, a few suggestions, and a full set to browse. a: pick, ai: suggest, more: toggle the full set.
const iconPicker = (cur, sugs, a, ai, more, open, spanId) => '<div class="iconrow"><span class="icsel" aria-label="Chosen icon">' + (cur ? iconHtml(cur) : '<span class="ic none">–</span>') + '</span><span id="' + spanId + '">' + sugs + "</span>" +
  '<button class="btn ghost sm" data-a="' + ai + '" aria-label="Suggest icons with AI">✨ Suggest</button><button class="btn ghost sm" data-a="' + more + '">' + (open ? "Fewer" : "More") + "</button>" + (cur ? '<button class="btn ghost sm" data-a="' + a + '" data-v="">None</button>' : "") + "</div>" +
  (open ? ICON_GROUPS.map(([n, , l]) => '<div class="swl">' + n + '</div><div class="icgrid">' + l.map((k) => icBtn(a, k, cur)).join("") + "</div>").join("") : "");
function remRow(r, i) {
  const mode = r.at != null ? "x" : r._c || !PRE.includes(r.off) ? "c" : String(r.off), m = r.off || 0;
  const u = m && m % 10080 === 0 ? 10080 : m && m % 1440 === 0 ? 1440 : m && m % 60 === 0 ? 60 : 1;
  const dtl = (ts) => dayKey(ts, O()) + "T" + hhmm(ts);
  return '<div class="card rem"><div class="r2"><select class="in" data-c="remWhen" data-i="' + i + '" aria-label="When to remind">' +
    opts(PRE.map((p) => [p, remText({ off: p })]).concat([["c", "Custom…"], ["x", "At an exact date and time…"]]), mode) +
    '</select><button class="x" data-a="remDel" data-i="' + i + '" aria-label="Remove reminder">×</button></div>' +
    (mode === "c" ? '<div class="r2"><input class="in" type="number" min="1" inputmode="numeric" data-f="remN" data-i="' + i + '" value="' + (m / u || 20) + '" aria-label="How many"><select class="in" data-f="remU" data-i="' + i + '" aria-label="Unit">' +
      opts([[1, "minutes before"], [60, "hours before"], [1440, "days before"], [10080, "weeks before"]], u) + "</select></div>" : "") +
    (mode === "x" ? (finePtr() ? '<div class="r2">' + pickField("date", 'data-f="remAtD" data-i="' + i + '"', dayKey(r.at, O()), "Reminder date") + pickField("time", 'data-f="remAtT" data-i="' + i + '"', hhmm(r.at), "Reminder time") + "</div>"
      : '<div class="r2"><input class="in" type="datetime-local" data-f="remAt" data-i="' + i + '" value="' + dtl(r.at) + '" aria-label="Exact time"></div>') : "") +
    chRow("remCh", r.ch, ' data-i="' + i + '"') + "</div>";
}
// Event length: a preset, your own number of minutes, or the exact moment it ends. All three edit the same length.
function durBlock() {
  const it = ed.it, o = O(), st = keyTs(ed.dk, o, ...ed.tm.split(":").map(Number)), cur = it.dur || 60, en = st + cur * MIN, P = [15, 30, 45, 60, 90, 120, 180, 240], custom = ed.durC || !P.includes(cur);
  return '<select class="in" data-f="dur" data-c="edDur" style="margin-top:8px" aria-label="Length">' + opts(P.map((n) => [n, dur(n) + " long"]).concat([["c", "Custom…"]]), custom ? "c" : cur) + "</select>" +
    (custom ? '<input class="in" style="margin-top:8px" type="number" min="1" max="14400" inputmode="numeric" data-f="durN" data-c="edDurN" placeholder="Minutes" value="' + cur + '" aria-label="Length in minutes">' : "") +
    '<div class="r2" style="margin-top:8px;align-items:center"><span class="hint" style="flex:none">Ends on</span>' + pickField("date", 'data-f="ek" data-c="edEnd"', dayKey(en, o), "End date") + pickField("time", 'data-f="et" data-c="edEnd"', hhmm(en), "End time") + "</div>";
}
// Tags already in use, shown while the Tags field is focused. Tapping one adds it.
// Show only the suggested tags that match what is being typed after the last comma.
function filterTagSug(inp) {
  const box = $("#sheet .tagsug"); if (!box) return;
  const parts = inp.value.split(/[,\s]+/), frag = (/[,\s]$/.test(inp.value) ? "" : parts[parts.length - 1] || "").replace(/^#/, "").toLowerCase();
  const have = parts.slice(0, /[,\s]$/.test(inp.value) ? parts.length : -1).map((x) => x.replace(/^#/, "").toLowerCase());
  for (const b of $$(".chip", box)) { const t = b.dataset.v.toLowerCase(); b.hidden = !!(have.includes(t) || (frag && !t.includes(frag))); }
}
function tagSug(it) {
  const all = {}, mine = it.tags || [];
  for (const i of items()) for (const t of i.tags || []) all[t] = (all[t] || 0) + 1;
  const list = Object.keys(all).filter((t) => !mine.includes(t)).sort((a, b) => all[b] - all[a] || a.localeCompare(b)).slice(0, 14);
  return list.length ? '<div class="chips tagsug" aria-label="Your tags">' + list.map((t) => '<button class="chip" data-a="edTagAdd" data-v="' + esc(t) + '">#' + esc(t) + "</button>").join("") + "</div>" : "";
}
// List picker that shows each list's colour (a plain dropdown cannot).
function listDrop(it) {
  const L = listOf(it), dot = (c) => '<i class="ldot" style="background:' + esc(c) + '"></i>', opt = (v, label, c, on) => '<button class="vopt" data-a="edListPick" data-v="' + esc(v) + '" aria-pressed="' + on + '">' + (c ? dot(c) : '<i class="ldot none"></i>') + "<span>" + esc(label) + "</span></button>";
  return '<button class="pickbtn ldrop" data-a="edListOpen" aria-expanded="' + !!ed.lOpen + '" aria-haspopup="listbox">' + (ed.newList ? '<i class="ldot none"></i><span class="pt"><b>New list…</b></span>' : (L ? dot(L.color) : '<i class="ldot none"></i>') + '<span class="pt"><b>' + esc(L ? L.name : "Inbox") + '</b></span>') + '<span class="chev">' + (ed.lOpen ? "▾" : "›") + "</span></button>" +
    (ed.lOpen ? '<div class="vopts ldlist" role="listbox">' + opt("", "Inbox", "", !L && !ed.newList) + lists().map((l) => opt(l.id, l.name, l.color, !ed.newList && it.list === l.id)).join("") + '<button class="vopt" data-a="edListPick" data-v="__new"><span>+ New list…</span></button></div>' : "");
}
function edBody() {
  const it = ed.it, t = today(), ev = it.kind === "event", wk = ed.rs === "w" || (ed.rs === "c" && ed.cu === "w");
  return (!ev && !ed.isNew ? '<div class="r2" style="margin-bottom:10px"><button class="btn soft" data-a="edFocus" data-v="pomo">▶ Pomodoro</button><button class="btn soft" data-a="edFocus" data-v="sw">▶ Stopwatch</button></div>' : "") + '<input class="in title" data-f="title" list="names" autocomplete="off" placeholder="' + (ev ? "What’s happening?" : "What needs doing?") + '" value="' + esc(it.title) + '"' + (ed.isNew ? " autofocus" : "") + ">" +
    '<div style="margin-top:10px">' + iconPicker(it.icon, edSugHtml(), "edIcon", "edIconAi", "edIconMore", ed.icMore, "edSug") + "</div>" +
    (ev ? "" : '<div class="f"><input class="in" data-f="step" placeholder="Tiniest first step (optional), e.g. “open the doc”" value="' + esc(it.step || "") + '" aria-label="First tiny step"></div>') +
    '<div class="f chips">' + chipBtn("edKind", "task", "Task", !ev) + chipBtn("edKind", "event", "Event", ev) + "</div>" +
    '<div class="f"><label>When</label><div class="chips" style="margin-bottom:8px">' + [["", "No date"], [t, "Today"], [addDays(t, 1), "Tomorrow"], [addDays(t, 7), "Next week"]].map(([v, l]) => chipBtn("edDk", v, l, ed.dk === v && !(v === "" && it.shelf))).join("") + (ev ? "" : chipBtn("edShelf", "1", "Meaning to", !!it.shelf && !ed.dk)) +
    '</div><div class="r2">' + pickField("date", 'data-f="dk" data-c="redraw"', ed.dk, "Date", { clear: true, clearLabel: "No date" }) + pickField("time", 'data-f="tm" data-c="redraw"', ed.tm, "Time, leave empty for all day", { clear: true, clearLabel: "All day" }) + "</div>" +
    (ev && ed.tm && ed.dk ? durBlock() : "") +
    (ed.dk && !ed.tm ? '<p class="hint" style="margin-top:6px">No time set, so this is all day. Reminders count from ' + esc(set().alldayAt) + ".</p>" : "") + "</div>" +
    (ev ? "" : '<div class="f"><span class="lab">Takes about</span><select class="in" data-f="est" data-c="edEst" aria-label="Estimate">' + opts([[0, "Not sure"]].concat([...new Set([...presets("guesses"), ...(it.est ? [it.est] : [])])].sort((a, b) => a - b).map((n) => [n, dur(n)]), [["c", "Custom…"]]), ed.estC ? "c" : it.est || 0) + "</select>" +
    (ed.estC ? '<input class="in" style="margin-top:8px" type="number" min="1" max="6000" inputmode="numeric" data-f="estN" id="edEstN" placeholder="Minutes" value="' + (it.est || "") + '" aria-label="Your own estimate in minutes">' : "") + "</div>") +
    '<div class="f"><label>Repeat</label><select class="in" data-f="rs" data-c="redraw" aria-label="Repeat">' + opts([["", "Doesn’t repeat"], ["d", "Daily"], ["wd", "Weekdays (Mon to Fri)"], ["w", "Weekly"], ["m", "Monthly"], ["y", "Yearly"], ["c", "Custom…"]], ed.rs) + "</select>" +
    (ed.rs === "c" ? '<div class="r2" style="margin-top:8px"><input class="in" type="number" min="1" inputmode="numeric" data-f="cn" value="' + ed.cn + '" aria-label="Every how many"><select class="in" data-f="cu" data-c="redraw" aria-label="Unit">' + opts([["d", "days"], ["w", "weeks"], ["m", "months"], ["y", "years"]], ed.cu) + "</select></div>" : "") +
    (wk ? '<div class="chips" style="margin-top:8px">' + WD.map((d, i) => chipBtn("edWd", i, d, ed.days.includes(i))).join("") + "</div>" : "") +
    (ed.rs === "m" || (ed.rs === "c" && ed.cu === "m") ? '<div class="swl" style="margin-top:10px">On these dates of the month</div><div class="chips dgrid">' + [...Array(31)].map((_, i) => chipBtn("edDom", i + 1, i + 1, ed.doms.includes(i + 1))).join("") + '</div><p class="hint" style="margin-top:6px">Pick one or more. Pick none to use the date above. Short months use their last day.</p>' : "") +
    (ed.rs === "y" || (ed.rs === "c" && ed.cu === "y") ? '<div class="swl" style="margin-top:10px">On these dates of the year</div><div class="chips">' + ed.yd.slice().sort().map((x) => { const [m, d] = x.split("-").map(Number); return '<button class="chip" data-a="edYDel" data-v="' + x + '" aria-label="Remove ' + d + " " + MO[m - 1] + '">' + d + " " + MO[m - 1] + " ×</button>"; }).join("") + '</div><div class="r2" style="margin-top:8px"><select class="in" id="edYm" aria-label="Month">' + opts(MO.map((n, i) => [i + 1, n]), 1) + '</select><select class="in" id="edYd" aria-label="Day">' + opts([...Array(31)].map((_, i) => [i + 1, i + 1]), 1) + '</select><button class="btn soft" style="flex:none" data-a="edYAdd">Add date</button></div><p class="hint" style="margin-top:6px">Add as many as you like. Add none to use the date above.</p>' : "") +
    '<div class="r2" style="margin-top:10px"><input class="in" data-f="repTxt" id="edRepTxt" placeholder="Or describe it: every 2nd of January and March" value="' + esc(ed.repTxt || "") + '" aria-label="Describe how it repeats"><button class="btn ghost sm" style="flex:none" data-a="edRepAi">✨ Fill in</button></div><div class="msg" id="edRepMsg"></div>' +
    (ed.rs ? '<div class="r2" style="margin-top:8px;align-items:center"><span class="hint" style="flex:none">Ends on</span>' + pickField("date", 'data-f="until" data-c="redraw"', ed.until, "Repeat ends on, empty for never", { clear: true, clearLabel: "Never" }) + '</div><p class="hint" style="margin-top:6px">↻ ' + esc(edRepText()) + (ed.rs === "c" ? ".<br>Custom: pick how many days, weeks, months or years sit between repeats. With weeks you can also choose the days." : ".") + " Leave the end date empty to repeat forever.</p>" : "") +
    skipBtn() + "</div>" +
    '<div class="f"><label>Reminders</label>' + it.rem.map(remRow).join("") + '<button class="btn soft sm" data-a="remAdd">+ Add reminder</button>' +
    (it.rem.some((r) => r.at == null) && !ed.dk ? '<p class="hint" style="margin-top:6px">Pick a date above, or these reminders have nothing to count from.</p>' : "") +
    warn([...new Set(it.rem.flatMap((r) => r.ch))]) + "</div>" +
    (ev ? "" : '<div class="f"><label>If I ignore it</label><select class="in" data-f="nag" aria-label="Keep nudging">' + opts([[0, "Remind once"], [5, "Nudge every 5 min until done (up to 5 times)"], [10, "Nudge every 10 min until done (up to 5 times)"], [30, "Nudge every 30 min until done (up to 5 times)"]], it.nag || 0) + "</select></div>") +
    '<div class="f"><span class="lab">Colour</span>' + (listOf(it) ? '<p class="hint" style="margin:0"><i class="ldot" style="background:' + esc(listOf(it).color) + '"></i>Follows the list colour. Choose Inbox to pick your own.</p>' :
      swatches("edColor", it.color || "") + (it.color ? '<button class="btn ghost sm" data-a="edColorOff" style="margin-top:8px">Use default</button>' : "")) + "</div>" +
    '<div class="f"><span class="lab">List</span>' + listDrop(it) + "</div>" +
    (ed.newList ? '<div class="r2" style="margin-top:8px"><input class="in" id="edNewList" type="text" autocomplete="off" placeholder="Name of the new list" aria-label="Name of the new list"><button class="btn" style="flex:none" data-a="edListAdd">Create</button></div>' : "") +
    (ev ? "" : '<div class="f"><label>Priority</label><div class="chips">' + ["None", "Low", "Medium", "High"].map((l, i) => chipBtn("edPri", i, l, (it.pri || 0) === i)).join("") + "</div></div>" +
      '<div class="f"><label>Energy it needs</label><div class="chips">' + [["", "Not set"], ["low", "Low"], ["med", "Medium"], ["high", "High"]].map(([v, l]) => chipBtn("edEn", v, l, (it.energy || "") === v)).join("") + "</div></div>") +
    '<div class="f"><label>Tags</label><input class="in" data-f="tags" placeholder="home, study" value="' + esc((it.tags || []).join(", ")) + '" aria-label="Tags, separated by commas">' + tagSug(it) + "</div>" +
    (ev ? "" : '<div class="f"><label>Subtasks</label>' + it.subs.map((s, i) => '<div class="sub"><button class="chk" data-a="subT" data-i="' + i + '" aria-pressed="' + !!s.d + '" aria-label="Toggle subtask"></button><input class="in" type="text" data-f="sub" data-i="' + i + '" value="' + esc(s.t) + '" aria-label="Subtask"><button class="x" data-a="subDel" data-i="' + i + '" aria-label="Remove subtask">×</button></div>').join("") +
      '<div class="sub"><input class="in" type="text" id="subNew" data-f="subNew" placeholder="Add a step, then press Enter" aria-label="New subtask"><button class="btn soft sm" data-a="subAdd">Add</button></div>' +
      '<button class="btn ghost sm" data-a="edAi">✨ Suggest steps</button><div class="msg" id="edAiMsg"></div></div>') +
    (!ev && (it.left || it.spent) ? '<div class="f"><label>Where I left off</label><input class="in" data-f="left" value="' + esc(it.left || "") + '" aria-label="Where I left off">' + "</div>" : "") +
    (!ev && !ed.isNew ? focusLine(it) : "") +
    '<div class="f"><label>Notes</label><textarea class="in" data-f="notes" aria-label="Notes">' + esc(it.notes || "") + "</textarea></div>" +
    '<div class="f r2"><button class="btn" data-a="closeSheet">Save</button>' + (ed.isNew ? '<button class="btn ghost" data-a="cancelSheet">Cancel</button>' : '<button class="btn danger" data-a="delItem">Delete</button>') + "</div>" + (ed.isNew ? "" : '<div class="f"><button class="btn ghost sm" data-a="edDup">Duplicate</button></div>') +
    (ed.isNew ? "" : '<div class="links"><button class="link" data-a="cancelSheet">Discard my changes</button></div>');
}
function readForm() {
  if (!ed) return;
  const it = ed.it, o = O(), rdt = {};
  for (const el of $$("#sheet [data-f]")) {
    const f = el.dataset.f, v = el.value, i = +el.dataset.i;
    if (f === "list") { if (v !== "__new") it.list = v; }
    else if (f === "title" || f === "step" || f === "notes") it[f] = v;
    else if (f === "icon") it.icon = firstGrapheme(v);
    else if (f === "left") it.left = v;
    else if (f === "until") ed.until = v;
    else if (f === "repTxt") ed.repTxt = v;
    else if (f === "dk" || f === "tm" || f === "rs" || f === "cu") ed[f] = v;
    else if (f === "cn") ed.cn = Math.max(1, Math.floor(+v) || 1);
    else if (f === "dur") { if (v !== "c") it.dur = +v; }
    else if (f === "durN") { const n = Math.floor(+v); if (n >= 1) it.dur = Math.min(14400, n); }
    else if (f === "nag") it[f] = +v;
    else if (f === "est") { if (v !== "c") it.est = +v; }
    else if (f === "estN") { const n = Math.floor(+v); if (n >= 1) it.est = Math.min(6000, n); }
    else if (f === "tags") it.tags = [...new Set(v.split(/[,\s]+/).map((x) => x.replace(/^#/, "").trim().toLowerCase()).filter(Boolean))];
    else if (f === "sub" && it.subs[i]) it.subs[i].t = v;
    else if (f === "remN" && it.rem[i]) it.rem[i]._n = Math.max(1, Math.floor(+v) || 1);
    else if (f === "remU" && it.rem[i]) it.rem[i].off = (it.rem[i]._n || 1) * +v;
    else if (f === "remAt" && it.rem[i] && v) { const [d, tm] = v.split("T"); it.rem[i].at = keyTs(d, o, ...tm.split(":").map(Number)); }
    else if ((f === "remAtD" || f === "remAtT") && it.rem[i] && v) { const x = rdt[i] = rdt[i] || {}; x[f] = v; if (x.remAtD && x.remAtT) it.rem[i].at = keyTs(x.remAtD, o, ...x.remAtT.split(":").map(Number)); }
    else if (f === "subNew" && v.trim()) { it.subs.push({ id: uid(), t: v.trim(), d: 0 }); el.value = ""; }
  }
}
function saveEd() {
  if (!ed) return;
  readForm();
  const e = ed, it = e.it, o = O();
  ed = null;
  it.title = it.title.trim();
  if (!it.title) { if (!e.isNew) toast("The title was empty, so nothing was changed."); return; }
  it.subs = it.subs.filter((s) => s.t.trim());
  it.rem = it.rem.map((r) => (r.at != null ? { id: r.id, at: r.at, ch: r.ch } : { id: r.id, off: r.off || 0, ch: r.ch }));
  if (e.rs && !e.dk) e.dk = today();
  if (e.dk || it.kind === "event") it.shelf = 0;
  if (it.shelf && !it.shelfAt) it.shelfAt = Date.now();
  if (e.dk) {
    it.allDay = !e.tm;
    it.at = e.tm ? keyTs(e.dk, o, ...e.tm.split(":").map(Number)) : keyTs(e.dk, o);
  } else { it.at = null; it.allDay = true; }
  if (!e.rs) it.rep = null;
  else {
    const f = e.rs === "c" ? e.cu : e.rs === "wd" ? "w" : e.rs, rep = { f, n: e.rs === "c" ? e.cn : 1 };
    if (e.rs === "wd") rep.days = [1, 2, 3, 4, 5];
    else if (f === "w" && e.days.length) rep.days = e.days.slice().sort();
    if (f === "m") { rep.dom = loc(it.at, o).getUTCDate(); if (e.doms.length) rep.doms = e.doms.slice().sort((a, b) => a - b); }
    if (f === "y" && e.yd.length) rep.dates = e.yd.slice().sort();
    if ((rep.doms && !rep.doms.includes(loc(it.at, o).getUTCDate())) || (rep.dates && !rep.dates.includes(dayKey(it.at, o).slice(5)))) it.at = step(it.at - DAY, rep, o); // start on the first matching date
    if (rep.days) for (let g = 0; g < 7 && !rep.days.includes(loc(it.at, o).getUTCDay()); g++) it.at += DAY;
    if (e.until && e.until >= dayKey(it.at, o)) rep.until = e.until;
    it.rep = rep;
  }
  const was = db.recs[it.id], clock = (r) => (r.allDay || r.at == null ? "" : hhmm(r.at));
  if (was && it.ov && (clock(was) !== clock(it) || was.est !== it.est || was.dur !== it.dur)) delete it.ov;
  put(it);
}

// ---------- habit + list editors ----------
let hd = null;
function editHabit(id) {
  const ex = id && db.recs[id];
  hd = ex ? JSON.parse(JSON.stringify(ex)) : { id: uid(), type: "habit", name: "", icon: "", tag: ui.hFilter ? (habits().find((h) => tagKey(h.tag) === ui.hFilter) || {}).tag || "" : "",
    color: PAL[0][1][habits().length % PAL[0][1].length], freq: 1, done: {}, remCh: [...set().defCh], ord: Date.now(), created: Date.now(), isNew: 1 };
  hd.rems = habitTimes(hd); delete hd.remAt;
  openSheet(ex ? "Edit habit" : "New habit", hdBody(), saveHabit, "Save");
}
const sugHtml = () => icSugs(hd._ai, hd.name, hd.icon).map((k) => icBtn("hdIcon", k, hd.icon)).join("");
function hdBody() {
  const freq = hd.freq || 1, tags = (() => { const m = {}; for (const g of tagGroups(habits())) if (g.key) m[g.key] = g.label; for (const i of items()) for (const t of i.tags || []) if (!m[tagKey(t)]) m[tagKey(t)] = t; return Object.keys(m).filter((k) => k !== tagKey(hd.tag)).map((k) => m[k]); })();
  return '<input class="in title" data-f="name" id="hdName" list="names" autocomplete="off" placeholder="e.g. Drink water" value="' + esc(hd.name) + '"' + (hd.isNew ? " autofocus" : "") + ">" +
    '<div class="f"><label>Icon</label>' + iconPicker(hd.icon, sugHtml(), "hdIcon", "hdIconAi", "hdEmoji", hd._em, "hdSug") + "</div>" +
    '<div class="f"><label>Tag</label><input class="in" data-f="tag" autocomplete="off" placeholder="e.g. health, study" value="' + esc(hd.tag || "") + '" aria-label="Tag">' +
    (tags.length ? '<div class="chips tagsug" aria-label="Your tags">' + tags.map((t) => '<button class="chip" data-a="hdTag" data-v="' + esc(t) + '">#' + esc(t) + "</button>").join("") + "</div>" : "") + "</div>" +
    '<div class="f"><label>Times per day</label><div class="stepper"><button data-a="hdFreq" data-v="-1" aria-label="Fewer times">−</button><b>' + freq + '</b><button data-a="hdFreq" data-v="1" aria-label="More times">+</button><span class="hint">' +
    (freq === 1 ? "Once a day" : "Tap " + freq + " times to finish the day") + "</span></div></div>" +
    '<div class="f"><label>Counting</label><div class="chips">' + chipBtn("hdTally", "0", "Daily check-off", !hd.tally) + chipBtn("hdTally", "1", "Tally counter", !!hd.tally) + '</div><p class="hint" style="margin-top:6px">' + (hd.tally ? "Every tap adds one, with no daily limit. Your calendar shades each day against your highest day so far." : "Check it off once, or the number of times you set above.") + "</p></div>" +
    '<div class="f"><label>Takes about</label><select class="in" data-f="dur" data-c="hdDur" aria-label="How long it takes">' + opts([[0, "Not set"]].concat([...new Set([5, 10, 15, 20, 30, 45, 60, 90, 120, ...(hd.dur ? [+hd.dur] : [])])].sort((a, b) => a - b).map((n) => [n, dur(n)]), [["c", "Custom…"]]), hd._durC ? "c" : +hd.dur || 0) + "</select>" +
    (hd._durC ? '<input class="in" style="margin-top:8px" type="number" min="1" max="1440" inputmode="numeric" data-f="durN" id="hdDurN" placeholder="Minutes" value="' + (hd.dur || "") + '" aria-label="Your own duration in minutes">' : "") + "</div>" +
    '<div class="f"><label>Time slot (optional)</label><div class="r2"><div><span class="hint">Starts</span>' + pickField("time", 'data-f="start"', hd.start || "", "Start time", { clear: true, clearLabel: "No start" }) + '</div><div><span class="hint">Ends</span>' + pickField("time", 'data-f="end"', hd.end || "", "End time", { clear: true, clearLabel: "No end" }) + "</div></div>" +
      '<p class="hint" style="margin-top:6px">' + (hd.start && hd.end ? "Length: " + dur(((toMin(hd.end) - toMin(hd.start) + 1440) % 1440) || 1440) + "." : hd.start && hd.dur ? "Ends at " + fmtT(minTo(toMin(hd.start) + hd.dur)) + " from the duration above." : "Set a start, then either an end time or the duration above.") + "</p></div>" +
    '<div class="f"><label>Colour</label>' + swatches("hdColor", hd.color) + "</div>" +
    '<div class="f"><label>Reminders</label>' + hd.rems.map((t, i) => '<div class="r2" style="margin-bottom:8px;align-items:center">' + pickField("time", 'data-f="rem" data-i="' + i + '"', t, "Reminder " + (i + 1)) +
      '<button class="x" data-a="hdRemDel" data-i="' + i + '" aria-label="Remove reminder ' + (i + 1) + '">×</button></div>').join("") +
    (hd.rems.length < freq ? '<button class="btn soft sm" data-a="hdRemAdd">+ Add reminder time</button>' : "") +
    '<p class="hint" style="margin:6px 0 8px">' + (freq === 1 ? "One reminder a day." : "Up to " + freq + " reminders, one for each time.") + " A reminder is skipped once you are already that far along for the day.</p>" +
    (hd.rems.length ? chRow("hdCh", hd.remCh) + warn(hd.remCh || []) : "") + "</div>" +
    '<div class="f r2"><button class="btn" data-a="closeSheet">Save</button>' + (hd.isNew ? '<button class="btn ghost" data-a="cancelSheet">Cancel</button>' : '<button class="btn danger" data-a="hdDel">Delete</button>') + "</div>" +
    (hd.isNew ? "" : '<div class="f r2"><button class="btn ghost sm" data-a="hdDup">Duplicate</button><button class="btn ghost sm" data-a="hdClear">Clear today</button><button class="btn ghost sm" data-a="hdMove" data-v="-1">Move up</button><button class="btn ghost sm" data-a="hdMove" data-v="1">Move down</button></div>');
}
function readHd() {
  if (!hd) return;
  for (const el of $$("#sheet [data-f]")) {
    const f = el.dataset.f, v = el.value.trim();
    if (f === "dur") { if (v !== "c") hd.dur = +v; } else if (f === "durN") hd.dur = +v || 0;
    else if (f === "rem") hd.rems[+el.dataset.i] = v; else if (f === "icon") hd.icon = firstGrapheme(v); else hd[f] = v;
  }
}
function saveHabit() {
  if (!hd) return;
  readHd();
  const h = hd; hd = null;
  if (!h.name) return;
  if (h.isNew && !h.icon && !h._iconSet) h.icon = suggestIcons(h.name)[0] || "";
  h.rems = h.rems.filter(Boolean).sort().slice(0, h.freq || 1);
  if (toMin(h.start) == null) { delete h.start; delete h.end; }
  else if (toMin(h.end) == null) delete h.end;
  else h.dur = ((toMin(h.end) - toMin(h.start) + 1440) % 1440) || 1440;
  h.dur = +h.dur || 0; if (!h.dur) delete h.dur;
  if (!h.tally) delete h.tally;
  delete h.isNew; delete h._durC; delete h._em; delete h._iconSet; delete h._ai;
  const was = db.recs[h.id]; // a new everyday slot replaces any one-day changes
  if (was && h.ov && (was.start !== h.start || was.end !== h.end || was.dur !== h.dur)) delete h.ov;
  put(h);
}
// Colours you picked yourself on tasks, habits and lists (not in the suggested palettes), kept as a palette of their own.
function myColours(cur) {
  const std = new Set(PAL.flatMap((p) => p[1].map((c) => c.toLowerCase())) ), seen = new Set(), out = [];
  const add = (c) => { c = String(c || "").toLowerCase(); if (/^#[0-9a-f]{6}$/.test(c) && !std.has(c) && !seen.has(c)) { seen.add(c); out.push(c); } };
  add(cur);
  for (const r of Object.values(db.recs).filter((x) => !x.del).sort((a, b) => (b.u || 0) - (a.u || 0))) add(r.color);
  return out.slice(0, 14);
}
const swatches = (a, cur) => (myColours(cur).length ? [["My colours", myColours(cur)]] : []).concat(PAL).map(([name, cols]) => '<div class="swl">' + name + '</div><div class="sw">' + cols.map((c) => '<button data-a="' + a + '" data-v="' + c + '" style="background:' + c +
  '" aria-pressed="' + (c.toLowerCase() === String(cur).toLowerCase()) + '" aria-label="' + name + " colour " + c + '"></button>').join("") + "</div>").join("") +
  '<label class="custom"><input type="color" data-c="' + a + '" value="' + (/^#[0-9a-f]{6}$/i.test(cur) ? cur : "#71C0B6") + '" aria-label="Custom colour"><span class="hint">or pick your own</span></label>';
let ld = null;
function editList(id) {
  const ex = id && db.recs[id];
  ld = ex ? { ...ex } : { id: uid(), type: "list", name: "", color: COLORS[lists().length % COLORS.length], ord: Date.now(), isNew: 1 };
  const body = () => '<input class="in title" data-f="name" placeholder="e.g. Placements, Home, Research" value="' + esc(ld.name) + '"' + (ld.isNew ? " autofocus" : "") + '><div class="f"><label>Colour</label>' + swatches("ldColor", ld.color) + "</div>" +
    '<div class="f r2"><button class="btn" data-a="closeSheet">Save</button>' + (ld.isNew ? '<button class="btn ghost" data-a="cancelSheet">Cancel</button>' : '<button class="btn danger" data-a="ldDel">Delete list</button>') + "</div>" +
    (ld.isNew ? "" : '<p class="hint" style="margin-top:8px">Deleting a list keeps its tasks and moves them to the Inbox.</p>');
  ld.body = body;
  openSheet(ex ? "Edit list" : "New list", body(), () => {
    if (!ld) return;
    const l = ld; ld = null;
    l.name = ($("#sheet [data-f=name]") || {}).value.trim();
    if (!l.name) return;
    const isNew = l.isNew; delete l.isNew; delete l.body;
    put(l); if (isNew) ui.filter = "list:" + l.id;
  }, "Save");
}

// ---------- settings ----------
let cfg = null;
const sMsg = (id, text, cls) => { const el = document.getElementById(id); if (el) { el.textContent = text; el.className = "msg " + (cls || ""); } };
function statusHtml() {
  if (!key) return '<details class="card grp st"><summary>Reminder status</summary><p class="warn">Sync is off. The server does not know about your reminders, so push, Telegram and email cannot be sent. Only the in-app alarm rings, and only while the app is open.</p></details>';
  const c = cfg;
  if (!c) return '<details class="card grp st"><summary>Reminder status</summary><p class="hint">Checking the server…</p></details>';
  const o = O(), ago = (ts) => { const sec = Math.max(0, Math.round((c.now - ts) / 1000)); return sec < 90 ? sec + " s ago" : sec < 5400 ? Math.round(sec / 60) + " min ago" : Math.round(sec / 3600) + " h ago"; };
  const ok = (good, text) => '<div class="ln"><span class="' + (good ? "good" : "bad") + '">' + (good ? "✓" : "✗") + "</span>" + text + "</div>";
  const names = { push: "Push", alarm: "Alarm", tg: "Telegram", email: "Email", error: "Error" };
  let h = '<details class="card grp st"><summary>Reminder status</summary>' +
    ok(c.lastTick && c.now - c.lastTick < 3 * MIN, c.lastTick ? "Reminder clock last ran " + ago(c.lastTick) + (c.now - c.lastTick < 3 * MIN ? "" : ". It should run every minute.") : "Reminder clock has never run. In Cloudflare, open the Worker > Settings > Trigger Events and check a Cron Trigger (* * * * *) is listed.") +
    ok(c.pushDevices > 0, "Push and Alarm: " + (c.pushDevices ? c.pushDevices + " device" + (c.pushDevices === 1 ? "" : "s") + " registered" : "no device registered. Tap “Turn on push + alarm here” below.")) +
    ok(c.tgChat, "Telegram: " + (c.tgChat ? "linked" : c.tgToken ? "token saved, chat not linked" : "not set up")) +
    ok(c.resendKey && c.emailTo, "Email: " + (c.resendKey && c.emailTo ? "set to " + esc(c.emailTo) : "not set up")) +
    '<div class="ln"><span>•</span>' + c.queued + " reminder" + (c.queued === 1 ? "" : "s") + " queued" + (c.nextFire ? ", next " + fmtDay(c.nextFire, o, c.now) + " " + fmtTime(c.nextFire, o) : "") + "</div>";
  if ((c.sendLog || []).length) h += '<div class="swl">Recent deliveries</div>' + c.sendLog.map((l) => '<div class="ln sm"><span>' + fmtTime(l.at, o) + "</span><div><b>" + esc(l.title) + "</b><br>" +
    Object.keys(l.res || {}).map((k) => '<span class="' + (l.res[k] ? "bad" : "good") + '">' + (names[k] || k) + (l.res[k] ? " failed: " + esc(l.res[k]) : " sent") + "</span>").join("<br>") + "</div></div>").join("");
  return h + '<button class="btn ghost sm" style="margin-top:10px" data-a="cfgRefresh">Refresh</button></details>';
}
async function loadCfg() { if (!key) { cfg = null; return; } try { cfg = await api("/api/config"); } catch (e) {} }
function settingsBody() {
  const s = set(), perm = "Notification" in window ? Notification.permission : "unsupported";
  const c = cfg || {};
  return '<details class="card grp"><summary>Look and sound</summary><p class="hint" style="margin:0 0 6px">Theme and background are saved separately for this ' + (onLaptop() ? "laptop" : "phone") + '.</p><span class="lab">Theme</span><select class="in" data-s="theme">' + opts([["auto", "Match my device"], ["light", "Light"], ["cream", "Cream"], ["beige", "Beige"], ["dark", "Dark"]], lookVal(s, "theme")) + "</select>" +
    '<span class="lab" style="margin-top:12px">Accent colour</span><div class="accents">' + ACCENTS.map((a) => { const open = topLevel() >= a[2], on = (s.accent || "teal") === a[0];
      return '<button class="acc" data-a="accent" data-v="' + a[0] + '"' + (open ? "" : " disabled") + ' aria-pressed="' + on + '" aria-label="' + a[1] + (open ? "" : ", unlocks at level " + a[2]) + '"><i style="background:' + a[3] + '"></i><span>' + a[1] + "</span><em>" + (open ? (on ? "In use" : "Unlocked") : "🔒 Level " + a[2]) + "</em></button>"; }).join("") + "</div>" +
    '<p class="hint" style="margin-top:6px">You are level ' + game().L + ". New colours unlock as you level up.</p>" +
    '<span class="lab" style="margin-top:12px">Sounds</span><select class="in" data-s="sound">' + opts([["1", "On"], ["", "Off"]], s.sound ? "1" : "") + "</select>" +
    '<span class="lab" style="margin-top:12px">Vibration</span><select class="in" data-s="haptic">' + opts([["1", "On"], ["", "Off"]], s.haptic !== false ? "1" : "") + "</select>" +
    '<span class="lab" style="margin-top:12px">Background glow</span><select class="in" data-s="bg">' + opts([["", "Calm (default)"], ["aurora", "Aurora"], ["sunset", "Sunset"], ["forest", "Forest"], ["ocean", "Deep sea"], ["sand", "Sand"]], lookVal(s, "bg") || "") + "</select></details>" +
    '<details class="card grp"' + (key ? "" : " open") + "><summary>Sync between devices " + (key ? (dot === "err" ? "· key rejected" : "· connected") : "· off") + "</summary>" +
    '<p class="hint">Type the same key (your APP_KEY secret from Cloudflare) on your phone and laptop. Reminders need this to be on.</p>' +
    '<div class="r2" style="margin-top:8px"><input class="in" id="sKey" type="password" autocomplete="off" placeholder="Sync key" value="' + esc(key) + '"><button class="btn" style="flex:none" data-a="sKey">Save</button></div>' + (key ? '<div class="r2" style="margin-top:8px"><button class="btn ghost sm" data-a="syncNow">Sync now</button><button class="btn ghost sm" data-a="syncOff">Disconnect</button></div>' : "") + '<div class="msg" id="mKey"></div></details>' +

    '<details class="card grp" open><summary>Notifications on this device</summary>' +
    '<p class="hint">' + (perm === "granted" ? "Allowed in this browser." : perm === "denied" ? "Blocked. Allow notifications for this site in your browser settings, then come back." : perm === "unsupported" ? "This browser cannot show notifications." : "Not turned on yet.") +
    (c.pushDevices != null ? " " + c.pushDevices + " device" + (c.pushDevices === 1 ? "" : "s") + " registered." : "") + "</p>" +
    '<button class="btn" style="margin-top:8px" data-a="pushOn">Turn on push + alarm here</button><div class="msg" id="mPush"></div>' +
    '<span class="lab" style="margin-top:10px">Send a test</span><div class="chips">' + CHS.map(([k, l]) => '<button class="chip" data-a="test" data-v="' + k + '">' + l + '</button>').join("") + '</div><div class="msg" id="mTest"></div></details>' +

    '<details class="card grp"><summary>Telegram ' + (c.tgChat ? "· linked" : c.tgToken ? "· token saved, not linked" : "· not set up") + "</summary>" +
    '<p class="hint">1. In Telegram, message @BotFather, send /newbot and copy the token it gives you.<br>2. Paste the token here and save.<br>3. Open your new bot, press Start, then tap Link.</p>' +
    '<div class="r2" style="margin-top:8px"><input class="in" id="sTg" type="password" autocomplete="off" placeholder="' + (c.tgToken ? "Token saved. Paste to replace" : "Bot token") + '"><button class="btn" style="flex:none" data-a="tgSave">Save</button></div>' +
    '<button class="btn soft" style="margin-top:8px" data-a="tgLink">Link my chat</button><div class="msg" id="mTg"></div></details>' +

    '<details class="card grp"><summary>Email ' + (c.resendKey && c.emailTo ? "· " + esc(c.emailTo) : "· not set up") + "</summary>" +
    '<p class="hint">Email goes out through Resend (free tier). Create an account at resend.com, make an API key, and paste it here. Without your own domain, Resend only delivers to the address you signed up with.</p>' +
    '<input class="in" id="sRk" type="password" autocomplete="off" style="margin-top:8px" placeholder="' + (c.resendKey ? "API key saved. Paste to replace" : "Resend API key") + '">' +
    '<input class="in" id="sTo" type="email" style="margin-top:8px" placeholder="Send reminders to this address" value="' + esc(c.emailTo || "") + '">' +
    '<input class="in" id="sFrom" type="text" style="margin-top:8px" placeholder="From (optional, needs a verified domain)" value="' + esc(c.emailFrom || "") + '">' +
    '<button class="btn" style="margin-top:8px" data-a="mailSave">Save</button><div class="msg" id="mMail"></div></details>' +

    '<details class="card grp"><summary>Reminder defaults</summary>' +
    '<span class="lab">New items remind me</span><select class="in" data-s="defOff">' + opts(PRE.map((p) => [p, remText({ off: p })]), s.defOff) + "</select>" +
    '<span class="lab" style="margin-top:12px">Through</span>' + chRow("sDefCh", s.defCh) +
    '<span class="lab" style="margin-top:12px">All-day items count from</span>' + pickField("time", 'data-s="alldayAt"', s.alldayAt, "All-day items count from") + '' +
    '<span class="lab" style="margin-top:12px">Morning plan at</span>' + pickField("time", 'data-s="digestAt"', s.digestAt || "", "Morning plan time", { clear: true, clearLabel: "Turn off" }) + '<div style="height:8px"></div>' + chRow("sDigCh", s.digestCh) +
    '<p class="hint" style="margin-top:6px">One message a day with what is planned and what carried over. Clear the time to turn it off.</p>' +
    '<span class="lab" style="margin-top:12px">Quiet hours</span><div class="r2"><div><span class="hint">From</span>' + pickField("time", 'data-s="quietFrom"', s.quietFrom || "", "Quiet hours start", { clear: true }) + '</div><div><span class="hint">To</span>' + pickField("time", 'data-s="quietTo"', s.quietTo || "", "Quiet hours end", { clear: true }) + '</div></div>' +
    '<p class="hint" style="margin-top:6px">Reminders due in this window wait and arrive when it ends. Anything set as an Alarm still comes through. Clear both times to turn it off.</p></details>' +

    '<details class="card grp"><summary>My day and the timer</summary><div class="r2"><div><span class="lab">Day starts</span>' + pickField("time", 'data-s="dayStart"', s.dayStart, "Day starts") + '</div><div><span class="lab">Day ends</span>' + pickField("time", 'data-s="dayEnd"', s.dayEnd, "Day ends") + '</div></div>' +
    '<p class="hint" style="margin-top:6px">Sets the “left today” bar on the Today tab.</p><span class="lab" style="margin-top:12px">Chime while a timer runs</span><select class="in" data-s="chime">' + opts([[0, "Off"], [5, "Every 5 min"], [10, "Every 10 min"], [15, "Every 15 min"]], s.chime) + "</select></details>" +

    

    '<details class="card grp"><summary>Bring in my Tally counter data</summary>' +
    '<p class="hint">Your tally tasks become habits here, with every past check-off and streak kept. Safe to run twice.</p>' +
    '<input class="in" id="sTu" type="url" style="margin-top:8px" placeholder="Old app address, e.g. https://tallycounter.you.workers.dev">' +
    '<input class="in" id="sTk" type="password" autocomplete="off" style="margin-top:8px" placeholder="Old app sync key">' +
    '<button class="btn" style="margin-top:8px" data-a="tallyFetch">Import</button>' +
    '<p class="hint" style="margin-top:12px">Or, if the old app never used sync: open it on your laptop, press F12, paste <code>copy(localStorage.getItem("tallyCounter.v1"))</code> into the Console, then paste the result here.</p>' +
    '<textarea class="in" id="sTj" style="margin-top:8px" placeholder="Paste tally data"></textarea><button class="btn ghost" style="margin-top:8px" data-a="tallyPaste">Import pasted data</button><div class="msg" id="mTally"></div></details>' +

    '<details class="card grp"><summary>Bring in my Foothold data</summary><p class="hint">In Foothold, open Done > Settings > “Copy a backup”, then paste it here. Tasks, steps, guesses, tracked time and “where you left off” notes come across. Example tasks are skipped. Safe to run twice.</p>' +
    '<textarea class="in" id="sFh" style="margin-top:8px" placeholder="Paste the Foothold backup"></textarea><button class="btn" style="margin-top:8px" data-a="footholdPaste">Import</button><div class="msg" id="mFh"></div></details>' +

    '<details class="card grp"><summary>Backup and reset</summary><div class="r2"><button class="btn ghost" data-a="exportData">Download backup</button><label class="btn ghost" style="cursor:pointer">Restore backup<input type="file" id="sFile" accept="application/json,.json" hidden></label></div><div class="r2" style="margin-top:12px"><button class="btn ghost sm" data-a="xpReset">Reset level and XP</button><button class="btn danger sm" data-a="erase">Erase everything</button></div><div class="msg" id="mBak"></div></details>' + statusHtml();
}
async function openSettings() {
  openSheet("Settings", settingsBody(), null, "Close");
  await loadCfg();
  if (!$("#sheet").hidden && $("#sKey")) setBody(settingsBody());
}
function b64ToU8(s) { const b = atob(s.replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(b, (c) => c.charCodeAt(0)); }
async function pushOn() {
  if (!key) return sMsg("mPush", "Connect sync first (top section).", "bad");
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return sMsg("mPush", "This browser cannot receive push notifications. On Android use Chrome and install the app.", "bad");
  sMsg("mPush", "Asking for permission…");
  try {
    if ((await Notification.requestPermission()) !== "granted") return sMsg("mPush", "Notifications are blocked for this site. Allow them in the browser’s site settings.", "bad");
    const reg = await navigator.serviceWorker.ready, vk = (await api("/api/push/key")).key;
    const old = await reg.pushManager.getSubscription();
    if (old) await old.unsubscribe().catch(() => {});
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(vk) });
    await api("/api/push/sub", sub.toJSON());
    sMsg("mPush", "On. Tap “🔔 Push” below to send yourself a test.", "ok");
  } catch (e) { sMsg("mPush", "Could not turn on: " + e.message, "bad"); }
}
// ---------- weekly review ----------
const weekStart = (back) => addDays(today(), -new Date(today() + "T00:00:00Z").getUTCDay() - 7 * back);
let rvBack = 0;
function reviewBody() {
  const o = O(), t = today(), now = Date.now(), ws = weekStart(rvBack), from = keyTs(ws, o), to = from + 7 * DAY;
  const L = logs().filter((l) => l.at >= from && l.at < to), tasks = L.filter((l) => l.k === "task"), hab = L.filter((l) => l.k === "habit"), mins = L.filter((l) => l.k === "focus").reduce((a, l) => a + (l.min || 0), 0), xp = L.reduce((a, l) => a + (l.xp || 0), 0);
  const chip = (v, l) => '<button class="chip" data-a="rvWeek" data-v="' + v + '" aria-pressed="' + (rvBack === v) + '">' + l + "</button>";
  let h = '<div class="chips">' + chip(0, "This week") + chip(1, "Last week") + '</div><p class="hint" style="margin-top:8px">' + fmtDay(from, o, now) + " to " + fmtDay(to - DAY, o, now) + "</p>";
  h += '<div class="stats" style="grid-template-columns:repeat(2,1fr)">' + [[tasks.length, "Tasks done"], [hab.length, "Habit check-offs"], [dur(mins), "Focused"], ["+" + xp, "XP earned"]].map((x) => '<div class="card stat"><b>' + x[0] + "</b><span>" + x[1] + "</span></div>").join("") + "</div>";
  // tasks done per day: one series, one colour
  const per = Array.from({ length: 7 }, (_, i) => tasks.filter((l) => dayKey(l.at, o) === addDays(ws, i)).length), mx = Math.max(...per, 1);
  h += '<div class="card vz"><div class="wkbars">' + per.map((n, i) => '<div class="wkb" title="' + WD[i] + ": " + n + '"><em>' + (n || "") + '</em><i style="height:' + Math.round((60 * n) / mx) + 'px"></i><span>' + WD[i][0] + "</span></div>").join("") + '</div><p class="hint">Tasks finished each day.</p></div>';
  h += '<div class="sec">Wins</div>';
  if (!tasks.length) h += '<p class="hint">' + (rvBack ? "No tasks were ticked off that week." : "Nothing ticked off yet this week. One small thing still counts.") + "</p>";
  else h += '<div class="card list">' + tasks.slice().sort((a, b) => b.at - a.at).slice(0, 12).map((l) => '<div class="hrow"><div class="rt"><div class="ti">' + esc(l.title) + '</div><div class="me">' + fmtDay(l.at, o, now) + "</div></div></div>").join("") + "</div>" + (tasks.length > 12 ? '<p class="hint" style="margin-top:6px">and ' + (tasks.length - 12) + " more.</p>" : "");
  const hs = habits();
  if (hs.length) {
    const days = Math.min(7, Math.max(1, Math.floor((Math.min(now, to - 1) - from) / DAY) + 1));
    h += '<div class="sec">Habits</div><div class="card vz">' + hs.map((x) => { let n = 0; for (let i = 0; i < 7; i++) if (habitDone(x, addDays(ws, i))) n++;
      return '<div class="vrow"><span>' + iconHtml(x.icon) + esc(x.name) + '</span><i><b style="width:' + Math.round((100 * n) / days) + '%"></b></i><em>' + n + "/" + days + " days</em></div>"; }).join("") + "</div>";
  }
  const hist = all("hist").filter((x) => x.at >= from && x.at < to);
  if (hist.length) { let e = 0, a = 0; for (const x of hist) { e += x.est; a += x.actual; }
    h += '<div class="sec">Guess vs. tracked</div><p>Across ' + hist.length + (hist.length === 1 ? " task" : " tasks") + " this week, things took <b>" + (a / e).toFixed(1) + "×</b> your guess (" + dur(e) + " guessed, " + dur(a) + " tracked).</p>"; }
  if (!rvBack) {
    const late = items().filter((i) => i.kind === "task" && !i.done && i.at != null && i.at < startToday() && !running(i));
    if (late.length) h += '<div class="sec">Carried over</div><p>' + late.length + (late.length === 1 ? " task is" : " tasks are") + ' waiting from earlier days.</p><button class="btn ghost sm" style="margin-top:8px" data-a="rvLate">Move all to today</button>';
    const shelf = items().filter(onShelf).sort((a, b) => (a.shelfAt || 0) - (b.shelfAt || 0));
    h += '<div class="sec">Meaning to <span class="n">' + shelf.length + "</span></div>";
    if (!shelf.length) h += '<p class="hint">The shelf is empty.</p>';
    else h += '<div class="card list">' + shelf.map((i) => '<div class="hrow" style="flex-wrap:wrap"><div class="rt"><div class="ti">' + esc(i.title) + '</div><div class="me">' + waited(i) + '</div></div><div class="chips">' +
      [["today", "Today"], ["keep", "Keep"], ["drop", "Drop"]].map(([v, l]) => '<button class="chip" data-a="rvShelf" data-id="' + i.id + '" data-v="' + v + '">' + l + "</button>").join("") + "</div></div>").join("") + "</div>";
    const did = !!db.recs["wr-" + ws];
    h += '<div class="f"><button class="btn" style="width:100%" data-a="rvDone"' + (did ? " disabled" : "") + ">" + (did ? "Reviewed this week ✓" : "Finish review (+20 XP)") + "</button></div>";
  }
  return h;
}

// ---------- focus history and charts ----------
const focusName = (l) => { const r = db.recs[l.ref]; return r ? (r.title || r.name) : l.ref ? String(l.title || "").replace(/^Focused \d+ min:? ?/, "") || "Removed item" : "No specific task"; };
const focusTags = (l) => { const r = db.recs[l.ref]; return !r ? [] : r.type === "habit" ? (r.tag ? [tagKey(r.tag)] : []) : (r.tags || []).map(tagKey); };
function stLogBody() {
  const o = O(), L = logs().filter((l) => l.k === "step" && dayKey(l.at, o) === today()).sort((a, b) => b.at - a.at);
  if (!L.length) return '<div class="empty">No steps logged today.</div>';
  return '<p class="hint">Each step you finish adds a little XP. Remove one here if it was a mistake.</p><div class="card list">' + L.map((l) => {
    const r = db.recs[l.ref];
    return '<div class="hrow"><div class="rt"><div class="ti">' + esc(l.title) + '</div><div class="me">' + (r ? esc(r.title || r.name) + " · " : "") + fmtTime(l.at, o) + " · +" + (l.xp || 0) + ' XP</div></div><button class="x" data-a="stLogDel" data-id="' + l.id + '" aria-label="Delete this step">×</button></div>';
  }).join("") + "</div>";
}
const vz = { range: "week", kind: "all", tag: "", back: 0 };
function foVizBody() {
  const o = O(), t = today(), now = Date.now(), all = logs().filter((l) => l.k === "focus");
  const tags = [...new Set(all.flatMap(focusTags))].sort();
  if (vz.tag && !tags.includes(vz.tag)) vz.tag = "";
  let from, to, n, idx, lab, name, title;
  const back = vz.back;
  if (vz.range === "today") { const k = addDays(t, -back); from = keyTs(k, o); to = from + DAY; n = 24; title = fmtDay(from, o, now); idx = (l) => loc(l.at, o).getUTCHours(); lab = (i) => (i % 6 === 0 ? (i % 12 || 12) + (i < 12 ? "am" : "pm") : ""); name = (i) => (i % 12 || 12) + (i < 12 ? " am" : " pm") + " to " + ((i + 1) % 12 || 12) + ((i + 1) % 24 < 12 ? " am" : " pm"); }
  else if (vz.range === "week") { const k = addDays(t, -new Date(t + "T00:00:00Z").getUTCDay() - 7 * back); from = keyTs(k, o); to = from + 7 * DAY; n = 7; title = shortDay(k) + " to " + shortDay(addDays(k, 6)); idx = (l) => Math.floor((l.at - from) / DAY); lab = (i) => WD[i]; name = (i) => fmtDay(from + i * DAY, o, now); }
  else if (vz.range === "month") { const [y, m] = t.split("-").map(Number), first = new Date(Date.UTC(y, m - 1 - back, 1)), k = first.toISOString().slice(0, 10), mi = first.getUTCMonth(); n = new Date(Date.UTC(first.getUTCFullYear(), mi + 1, 0)).getUTCDate(); from = keyTs(k, o); to = from + n * DAY; title = MO[mi] + " " + first.getUTCFullYear(); idx = (l) => +dayKey(l.at, o).slice(8) - 1; lab = (i) => (i % 7 === 0 ? String(i + 1) : ""); name = (i) => i + 1 + " " + MO[mi]; }
  else { const y = +t.slice(0, 4) - back; from = keyTs(y + "-01-01", o); to = keyTs(y + 1 + "-01-01", o); n = 12; title = String(y); idx = (l) => +dayKey(l.at, o).slice(5, 7) - 1; lab = (i) => MO[i][0]; name = (i) => MO[i] + " " + y; }
  const L = all.filter((l) => l.at >= from && l.at < to).filter((l) => { const r = db.recs[l.ref]; return (vz.kind === "all" || (vz.kind === "task" ? r && r.type === "item" : r && r.type === "habit")) && (!vz.tag || focusTags(l).includes(vz.tag)); });
  const bins = Array.from({ length: n }, () => ({ min: 0, c: 0 })), by = {}, byTag = {}, byList = {};
  let total = 0;
  for (const l of L) {
    const b = bins[Math.min(n - 1, Math.max(0, idx(l)))], m = l.min || 0, nm = focusName(l);
    b.min += m; b.c++; total += m; by[nm] = (by[nm] || 0) + m;
    for (const g of focusTags(l)) byTag[g] = (byTag[g] || 0) + m;
    const r = db.recs[l.ref];
    if (r && r.type === "item") { const ln = listOf(r) ? listOf(r).name : "Inbox"; byList[ln] = (byList[ln] || 0) + m; }
  }
  const chip = (a, v, l, on) => '<button class="chip" data-a="' + a + '" data-v="' + esc(v) + '" aria-pressed="' + on + '">' + esc(l) + "</button>";
  const sum = (a) => a.reduce((x, l) => x + (l.min || 0), 0), now_ = all.filter((l) => dayKey(l.at, o) === t);
  let h = '<div class="ftiles">' + [[now_.filter((l) => l.pomo).length, "Pomos today"], [dur(sum(now_)), "Focus today"], [all.filter((l) => l.pomo).length, "Pomos in total"], [dur(sum(all)), "Focus in total"]].map(([v, l]) => '<div class="card"><b>' + v + "</b><span>" + l + "</span></div>").join("") + "</div>" +
    '<div class="chips">' + [["today", "Day"], ["week", "Week"], ["month", "Month"], ["year", "Year"]].map(([v, l]) => chip("vzRange", v, l, vz.range === v)).join("") + "</div>" +
    '<div class="vznav"><button class="chip" data-a="vzBack" data-v="1" aria-label="Earlier">‹</button><b>' + esc(title) + '</b><button class="chip" data-a="vzBack" data-v="-1" aria-label="Later"' + (back ? "" : " disabled") + ">›</button></div>" +
    '<div class="chips" style="margin-top:8px">' + [["all", "Everything"], ["task", "Tasks"], ["habit", "Habits"]].map(([v, l]) => chip("vzKind", v, l, vz.kind === v)).join("") + "</div>" +
    (tags.length ? '<div class="chips scroll" style="margin-top:8px">' + chip("vzTag", "", "All tags", !vz.tag) + tags.map((g) => chip("vzTag", g, "#" + g, vz.tag === g)).join("") + "</div>" : "");
  const active = bins.filter((b) => b.min).length, unit = vz.range === "today" ? "hour" : vz.range === "year" ? "month" : "day";
  h += '<div class="vzhero"><b>' + dur(total) + "</b><span>" + L.length + (L.length === 1 ? " session" : " sessions") + (active > 1 ? " · about " + dur(total / active) + " per active " + unit : "") + "</span></div>";
  // One series, so one colour. Thin bars with rounded tops on a baseline; the tallest bar carries the only value label.
  const W = 320, H = 150, padL = 4, padB = 18, padT = 16, max = Math.max(...bins.map((b) => b.min), 1), slot = (W - padL * 2) / n, bw = Math.max(2, Math.min(26, slot - 2)), top = bins.findIndex((b) => b.min === max && b.min > 0);
  let bars = "";
  bins.forEach((b, i) => {
    const x = padL + i * slot + (slot - bw) / 2, bh = b.min ? Math.max(2, ((H - padB - padT) * b.min) / max) : 0, y = H - padB - bh, r = Math.min(4, bw / 2, bh);
    if (bh) bars += '<path class="vbar" d="M' + x.toFixed(1) + " " + (H - padB) + "V" + (y + r).toFixed(1) + "q0 -" + r + " " + r + " -" + r + "h" + (bw - 2 * r).toFixed(1) + "q" + r + " 0 " + r + " " + r + "V" + (H - padB) + 'z"/>';
    if (i === top) bars += '<text class="vval" x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 4).toFixed(1) + '" text-anchor="middle">' + b.min + "</text>";
    if (lab(i)) bars += '<text class="vlab" x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle">' + lab(i) + "</text>";
    bars += '<rect class="vhit" x="' + (padL + i * slot).toFixed(1) + '" y="0" width="' + slot.toFixed(1) + '" height="' + (H - padB) + '" data-tip="' + esc(name(i) + ": " + (b.min ? dur(b.min) + ", " + b.c + (b.c === 1 ? " session" : " sessions") : "nothing logged")) + '" tabindex="0"/>';
  });
  h += '<div class="card vz"><svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Minutes focused per ' + unit + '"><line class="vgrid" x1="0" x2="' + W + '" y1="' + padT + '" y2="' + padT + '"/><line class="vbase" x1="0" x2="' + W + '" y1="' + (H - padB) + '" y2="' + (H - padB) + '"/>' + bars +
    '</svg><p class="hint" id="vzTip">' + (total ? "Tap a bar for its numbers. Minutes per " + unit + "." : "Nothing logged for this view yet.") + "</p></div>";
  const table = (title, obj) => {
    const rows = Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, 8), mx = rows.length ? rows[0][1] : 1;
    return rows.length ? '<div class="sec">' + title + '</div><div class="card vz">' + rows.map(([k, v]) => '<div class="vrow"><span>' + esc(k) + '</span><i><b style="width:' + Math.max(2, Math.round((100 * v) / mx)) + '%"></b></i><em>' + dur(v) + "</em></div>").join("") + "</div>" : "";
  };
  return h + table("By task or habit", by) + table("By list", byList) + table("By tag", Object.fromEntries(Object.entries(byTag).map(([k, v]) => ["#" + k, v]))) + guessHtml();
}
function importFoothold(d) {
  if (!d || !Array.isArray(d.tasks) || !d.settings) throw new Error("not a backup");
  const o = O(), t = today();
  let n = 0;
  for (const x of d.tasks) {
    const id = "f-" + x.id;
    if (x.example || !x.id || db.recs[id]) continue;
    const dk = (x.wake && x.wake > t ? x.wake : x.due) || (x.bucket === "today" ? t : "");
    const rep = x.repeat === "daily" ? { f: "d", n: 1 } : x.repeat === "weekdays" ? { f: "w", n: 1, days: [1, 2, 3, 4, 5] } : x.repeat === "weekly" ? { f: "w", n: 1 } : null;
    put(newItem({ id, title: String(x.title || "Untitled"), subs: (x.steps || []).map((y) => ({ id: uid(), t: String(y.text || ""), d: y.done ? 1 : 0 })), est: +x.est || 0, spent: +x.spent || 0, left: String(x.note || ""),
      at: dk ? keyTs(dk, o) : null, allDay: true, rep, done: x.doneAt || null, created: x.createdAt || Date.now(), rem: [] }));
    n++;
  }
  for (const h of d.history || []) { const id = "fh-" + h.at; if (h.at && h.est && !db.recs[id]) put({ id, type: "hist", title: String(h.title || ""), est: +h.est, actual: +h.actual || 1, at: h.at }); }
  const s = set(), fs = d.settings;
  put({ ...s, dayStart: fs.dayStart || s.dayStart, dayEnd: fs.dayEnd || s.dayEnd, chime: fs.check != null ? +fs.check : s.chime });
  return n;
}
function entriesBody() {
  const es = all("entry").sort((a, b) => b.at - a.at), o = O();
  if (!es.length) return '<div class="empty">Nothing saved yet. Use Save on the tap counter to keep a count here.</div>';
  return '<div class="card list">' + es.map((e) => '<div class="hrow"><div class="rt"><div class="ti">' + esc(e.name) + '</div><div class="me">' + fmtDay(e.at, o, Date.now()) + ", " + fmtTime(e.at, o) + (e.detail ? " · " + esc(e.detail) : "") +
    '</div></div><b style="font-size:20px">' + e.total + '</b><button class="x" data-a="entryDel" data-id="' + e.id + '" aria-label="Delete entry">×</button></div>').join("") + "</div>";
}
function importTally(d) {
  if (!d || !Array.isArray(d.counters)) throw new Error("That is not tally counter data.");
  let total = 0;
  const base = habits().length;
  d.counters.forEach((c, i) => {
    const freq = Math.min(50, Math.max(1, Math.floor(+c.freq) || 1)), src = c.done || c.days || {}, id = "t-" + String(c.id || i), ex = db.recs[id] && !db.recs[id].del ? db.recs[id] : null;
    const dn = { ...(ex ? ex.done : {}) };
    for (const k in src) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) continue;
      const n = typeof src[k] === "string" ? freq : Math.floor(+src[k]) || 0; // older saves stored a colour for a painted day
      if (n > 0) { dn[k] = Math.max(dn[k] || 0, Math.min(n, 999)); total += n; }
    }
    put({ id, type: "habit", name: String(c.name || "Untitled"), tag: String(c.tag || ""), color: /^#[0-9a-f]{3,8}$/i.test(c.color || "") ? c.color : COLORS[4],
      icon: c.icon === undefined ? suggestIcons(c.name)[0] || "" : firstGrapheme(c.icon), freq, done: dn, rems: ex ? habitTimes(ex) : [], remCh: ex ? ex.remCh : [], ord: ex ? ex.ord : base + i, created: Date.parse(c.createdAt) || Date.now() });
  });
  for (const e of Array.isArray(d.log) ? d.log : []) { // the old app's "Saved entries"
    const id = "te-" + String(e.id || "");
    if (e.id && !db.recs[id]) put({ id, type: "entry", name: String(e.name || "Count"), total: +e.total || 0, detail: String(e.detail || ""), at: Date.parse(e.at) || Date.now() });
  }
  if (d.tap && +d.tap.value > 0) { const s = set(); put({ ...s, tap: { label: s.tap.label || String(d.tap.label || ""), value: Math.max(s.tap.value || 0, +d.tap.value) } }); }
  if (total && !db.recs["l-tally-import"]) put({ id: "l-tally-import", type: "log", k: "bonus", title: "Brought over tally history", at: Date.now(), xp: Math.min(3000, total * 5) });
  return d.counters.length;
}

// ================= feedback: toast, sound, confetti, alarm =================
function toast(msg, undo) {
  const el = document.createElement("div");
  el.className = "tst"; el.textContent = msg;
  if (undo) { const b = document.createElement("button"); b.textContent = "Undo"; b.onclick = () => { undo(); el.remove(); done(); }; el.appendChild(b); }
  $("#toast").appendChild(el);
  while ($("#toast").children.length > 2) $("#toast").firstChild.remove();
  setTimeout(() => el.remove(), undo ? 6000 : 3500);
}
let actx = null;
function beep(freqs, len = 0.12, vol = 0.18, type = "sine", always = false) {
  if (!set().sound && !always) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    freqs.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * len;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + len + 0.02);
    });
  } catch (e) {}
}
function spot(el) {
  const r = el && el.isConnected ? el.getBoundingClientRect() : null;
  return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 };
}
function floatXp(xp, el) {
  const p = spot(el), d = document.createElement("div");
  d.className = "xp"; d.textContent = "+" + xp + " XP"; d.style.left = p.x + 14 + "px"; d.style.top = p.y - 14 + "px";
  $("#fx").appendChild(d); setTimeout(() => d.remove(), 1100);
}
function confetti(el, n = 16) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const p = spot(el);
  for (let i = 0; i < n; i++) {
    const c = document.createElement("i"), a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 90;
    c.className = "cf"; c.style.cssText = "left:" + p.x + "px;top:" + p.y + "px;background:" + COLORS[i % COLORS.length] + ";--dx:" + Math.cos(a) * d + "px;--dy:" + (Math.sin(a) * d + 40) + "px;--r:" + (Math.random() * 720 - 360) + "deg";
    $("#fx").appendChild(c); setTimeout(() => c.remove(), 950);
  }
}
function ripple(el) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const p = spot(el), d = document.createElement("i");
  d.className = "rp"; d.style.left = p.x + "px"; d.style.top = p.y + "px";
  $("#fx").appendChild(d); setTimeout(() => d.remove(), 650);
}
// Colour sweeps across the row from right to left, then the tick is applied.
let waving = false;
function waveThen(el, col, fn) {
  const host = el && el.closest && el.closest(".row,.hrow,.tlb");
  if (!host || waving || matchMedia("(prefers-reduced-motion: reduce)").matches) return fn();
  waving = true;
  const w = document.createElement("div");
  w.className = "wave"; w.style.setProperty("--wc", col);
  w.innerHTML = '<div class="wvin"><svg class="wvs" viewBox="0 0 28 100" preserveAspectRatio="none" aria-hidden="true"><path d="M28 0H14C8 12 20 24 14 36S8 60 14 72S20 90 14 100H28z"/></svg><i></i></div>';
  host.appendChild(w); buzz(8);
  setTimeout(() => { waving = false; fn(); }, 540);
}
const buzz = (ms) => { if (set().haptic !== false && navigator.vibrate) navigator.vibrate(ms); };
function celebrate(xp, el, levelBefore, big = true) {
  const p = spot(el); ripple(el);
  floatXp(xp, el); if (big) confetti(el);
  beep(big ? [523, 784] : [523]);
  buzz(big ? 30 : 12);
  const g = game();
  if (g.L > levelBefore) setTimeout(() => {
    confetti({ isConnected: true, getBoundingClientRect: () => ({ left: p.x, top: p.y, width: 1, height: 1 }) }, 60); beep([523, 659, 784, 1047]);
    const won = ACCENTS.filter((a) => a[2] > levelBefore && a[2] <= g.L && a[2] > (set().maxL || 1)).map((a) => a[1]);
    if (g.L > (set().maxL || 1)) put({ ...set(), maxL: g.L });
    if ($("#sheet").hidden) openSheet("Level up", '<div class="lvup"><div class="big">🏆</div><h2 style="font-size:26px;margin:6px 0">Level ' + g.L + '</h2><p class="hint">You are now “' + TITLES[Math.min(g.L, TITLES.length) - 1] + "”. Small steps got you here.</p>" +
      (won.length ? '<p style="margin-top:10px;font-weight:650">🎨 New accent colour unlocked: ' + won.join(", ") + '</p><p class="hint">Pick it in Settings > Look and sound.</p>' : "") + "</div>", null, "Nice");
    else toast("Level up! You reached level " + g.L + " 🏆");
  }, 350);
}

let ringT = 0, ringRec = null;
function ring(rec) {
  ringRec = rec;
  const o = O();
  $("#ring").innerHTML = '<div class="bell">⏰</div><h2>' + esc(rec.title || rec.name) + "</h2><p>" + esc(rec.type === "habit" ? "Habit check-in" : fmtWhen(rec, o, Date.now())) + (rec.step ? "<br>First step: " + esc(rec.step) : "") + "</p>" +
    (rec.kind === "event" ? "" : '<button class="btn" data-a="ringDone">Done ✓</button>') + '' + (rec.type === "item" ? '<button class="btn alt" data-a="ringSnooze">Snooze 10 min</button>' : "") + '<button class="btn alt" data-a="ringStop">Dismiss</button>';
  $("#ring").hidden = false;
  if (!hasLayer("ring")) pushLayer("ring", () => ringStop(true));
  clearInterval(ringT);
  // Full volume and a harsher tone, so it is as loud as the phone's media volume allows.
  const buzz = () => { beep([880, 1175, 880, 1175, 880, 1175], 0.2, 1, "square", true); if (navigator.vibrate) navigator.vibrate([500, 150, 500, 150, 500]); };
  buzz(); ringT = setInterval(buzz, 1500);
  setTimeout(() => { if (ringRec === rec) clearInterval(ringT); }, 5 * MIN);
}
function ringStop(fromBack) { clearInterval(ringT); ringRec = null; $("#ring").hidden = true; if (navigator.vibrate) navigator.vibrate(0); if (fromBack !== true) dropLayer("ring"); }
// While the app is open, an "alarm" reminder rings here even with no internet.
function checkAlarms() {
  const now = Date.now(), s = set();
  let rung = {};
  try { rung = JSON.parse(lsGet("onward.rung")) || {}; } catch (e) {}
  for (const k in rung) if (now - rung[k] > DAY) delete rung[k];
  for (const r of [...items(), ...habits()]) {
    for (const f of fires(r, s, now)) {
      const k = f.key + f.at, hi = /:h(\d+)$/.exec(f.key);
      if (hi && ((r.done || {})[today()] || 0) >= habitNeed(r, +hi[1])) continue;
      if (f.ch.includes("alarm") && f.at <= now && !rung[k]) { rung[k] = now; lsSet("onward.rung", JSON.stringify(rung)); ring(r); return; }
    }
  }
}

// ================= event handlers =================
const A = {
  tab(el) { setTab(el.dataset.v); },
  recapSeen(el) { put({ ...set(), recapSeen: el.dataset.v }); render(); },
  planPick(el) {
    const pk = (ui.planPick = ui.planPick || {}), id = el.dataset.id;
    if (!pk[id] && Object.values(pk).filter(Boolean).length >= 3) return toast("Three is plenty. Drop one to swap.");
    pk[id] = !pk[id]; render();
  },
  planSet() {
    const pk = ui.planPick || {}, t = today();
    for (const id of Object.keys(pk)) if (pk[id] && db.recs[id]) put({ ...db.recs[id], plan: t });
    put({ ...set(), planDay: t }); ui.planPick = {}; render(); toast("Your three are set. Put them on the timeline if you want times.");
  },
  planSkip() { put({ ...set(), planDay: today() }); ui.planPick = {}; render(); },
  rest() {
    const t = today(), r = { ...(set().rest || {}) };
    if (r[t]) delete r[t];
    else { if (Object.keys(r).filter((k) => k >= addDays(t, -6) && k <= t).length >= 2) return toast("Two rest days a week is the limit."); r[t] = 1; }
    put({ ...set(), rest: r }); render(); toast(r[t] ? "Rest day set. Your streak is safe." : "Rest day cancelled.");
  },
  lineDay(el) { ui.lday = el.dataset.v; render(); },
  toLine() { ui.lday = today(); setTab("line", "fwd"); $("#main").scrollTop = 0; },
  edColor(el) { readForm(); ed.it.color = el.dataset.v || el.value; setBody(edBody()); },
  edColorOff() { readForm(); delete ed.it.color; setBody(edBody()); },
  settings: () => openSettings(),
  closeSheet: () => closeSheet(),
  pkOpen(el) { openPick(el); },
  pkT(el) {
    if (!pk) return;
    const t = el.dataset.t, n = +el.dataset.v;
    if (t === "h") pk.h = (n % 12) + (pk.h >= 12 ? 12 : 0);
    else if (t === "m") pk.m = n;
    else pk.h = (pk.h % 12) + (n ? 12 : 0);
    pkSetTime();
  },
  pkD(el) { if (pk) { pk.v = el.dataset.v; closePick(); } },
  pkM(el) { if (!pk) return; const [y, m] = pk.my.split("-").map(Number); pk.my = new Date(Date.UTC(y, m - 1 + +el.dataset.v, 1)).toISOString().slice(0, 7); pkDraw(); },
  pkToday() { if (pk) { pk.v = today(); closePick(); } },
  pkClear() { if (pk) { pk.v = ""; closePick(); } },
  pkDone() { closePick(); },
  cancelSheet() { ed = hd = ld = null; closeSheet(true); },
  toggle(el) {
    const it = db.recs[el.dataset.id], go = () => { toggleTask(el.dataset.id, el); done(); };
    if (it && !it.done) waveThen(el, taskCol(it), go); else go();
  },
  logDel(el) {
    const l = db.recs[el.dataset.id];
    if (!l) return;
    const prev = { ...l }; del(l.id);
    toast("Removed.", () => put({ ...prev, del: 0 })); done();
  },
  untick(el) {
    const id = el.dataset.id;
    if (el.dataset.k === "habit") tickHabit(id, -1); else untickTask(id);
    toast("Marked not done."); done();
  },
  edit(el) { editItem(el.dataset.id); },
  qaAdd() {
    const inp = $("#qa"), text = inp.value.trim();
    if (!text) { editItem(null, ui.tab === "cal" ? { at: keyTs(ui.sel, O()) } : ui.tab === "tasks" && ui.filter === "shelf" ? { shelf: 1, rem: [] } : {}); return; }
    const f = ui.filter, ctx = ui.tab === "cal" ? { dk: ui.sel } : ui.tab === "tasks" ? { list: f.startsWith("list:") ? f.slice(5) : "", tag: f.startsWith("tag:") ? f.slice(4) : "", shelf: f === "shelf" } : {};
    const fields = quickFields(text, ctx);
    if (!fields.title) return;
    const old = Object.values(db.recs).filter((r) => r.type === "item" && String(r.title).toLowerCase() === fields.title.toLowerCase()).sort((a, b) => (b.u || 0) - (a.u || 0))[0];
    if (old) { // same name as before: start with the same list, tags, priority, estimate and steps
      if (!fields.list) fields.list = listOf(old) ? old.list : "";
      if (!fields.tags.length) fields.tags = [...(old.tags || [])];
      if (!fields.pri) fields.pri = old.pri || 0;
      Object.assign(fields, { est: old.est || 0, energy: old.energy || "", step: old.step || "", subs: (old.subs || []).map((x) => ({ id: uid(), t: x.t, d: 0 })) });
    }
    put(newItem(fields)); inp.value = ""; $("#qap").textContent = "";
    beep([660]); done(); $("#qa").focus();
  },
  pick() { if (pickNow()) { ui.fv = "step"; setTab("focus", "fwd"); } },
  questOpen(el) { const p = quest().picks[+el.dataset.i], r = p && db.recs[p.ref]; if (!r || r.del) return; if (p.t === "habit") { tickHabit(r.id, 1, el); done(); } else editItem(r.id); },
  questShuffle() {
    const q = quest(), was = JSON.stringify(q.picks);
    put({ ...q, rot: (q.rot || 0) + 1 });
    toast(JSON.stringify(quest().picks) === was ? "Nothing else to swap in right now." : "Swapped the unfinished quests."); done();
  },
  questTick(el) {
    const p = quest().picks[+el.dataset.i], r = p && db.recs[p.ref];
    if (!r || r.del) return;
    if (p.t === "habit") tickHabit(r.id, habitDone(r, today()) ? -1 : 1, el);
    else if (questState(p).ok) untickTask(r.id);
    else toggleTask(r.id, el);
    done();
  },
  lateToday() {
    const o = O(), now = Date.now(), t = today(), start = startToday();
    for (const i of items()) if (i.kind === "task" && !i.done && i.at != null && i.at < start && !running(i)) {
      const d = loc(i.at, o), at = i.allDay ? start : keyTs(t, o, d.getUTCHours(), d.getUTCMinutes());
      put(at > now || i.allDay ? { ...i, at } : { ...i, at: start, allDay: true });
    }
    toast("Fresh start. Everything is on today’s list."); done();
  },
  toggleDone() { ui.showDone = !ui.showDone; render(); },
  filter(el) { ui.filter = el.dataset.v; render(); },
  listsMore() { openSheet("Lists", listsBody(), null, "Close"); },
  viewMore() { openSheet("Show", viewsBody(), null, "Close"); },
  viewPick(el) { ui.filter = el.dataset.v; closeSheet(true); },
  listNew: () => editList(),
  listEdit: (el) => editList(el.dataset.id),
  ldColor(el) { ld.name = $("#sheet [data-f=name]").value; ld.color = el.dataset.v || el.value; setBody(ld.body()); },
  ldDel() { const id = ld.id; ld = null; closeSheet(true); for (const i of items()) if (i.list === id) put({ ...i, list: "" }); del(id); ui.filter = "inbox"; done(); },
  calNav(el) {
    const v = +el.dataset.v, t = today();
    if (ui.tab === "cal" && ui.calMode === "week") { ui.sel = v ? addDays(ui.sel, 7 * v) : t; ui.month = ui.sel.slice(0, 7); }
    else if (!v) { ui.month = t.slice(0, 7); ui.sel = t; }
    else { const [y, m] = ui.month.split("-").map(Number), d = new Date(Date.UTC(y, m - 1 + v, 1)); ui.month = d.toISOString().slice(0, 7); }
    render();
  },
  calMode() { ui.calMode = ui.calMode === "month" ? "week" : "month"; render(); },
  calSel(el) { ui.sel = el.dataset.v; ui.month = ui.sel.slice(0, 7); render(); },
  calAdd(el) { editItem(null, { kind: "event", at: keyTs(el.dataset.v, O()) }); },
  habit(el) {
    const h = db.recs[el.dataset.id], n = (h && (h.done || {})[today()]) || 0, go = () => { tickHabit(el.dataset.id, 1, el); done(); };
    if (h && n < (h.freq || 1) && n + 1 >= (h.freq || 1)) waveThen(el, calColor(h.color), go); else go();
  },
  habitMinus(el) { tickHabit(el.dataset.id, -1); done(); },
  habitOpen(el) { if (ui.selecting) return A.hSelect(el); if (ui.tab === "habits") return editHabit(el.dataset.id); ui.hcal = el.dataset.id; ui.hmonth = today().slice(0, 7); setTab("habits", "fwd"); },
  msCancel() { ui.msel = null; paintSel(); },
  msDel() {
    const prev = Object.keys(ui.msel || {}).map((id) => db.recs[id]).filter(Boolean);
    ui.msel = null; paintSel();
    if (!prev.length) return;
    for (const r of prev) del(r.id);
    toast("Deleted " + prev.length + (prev.length === 1 ? " item." : " items."), () => { for (const r of prev) put({ ...r, del: 0 }); });
    done();
  },
  tlDup(el) {
    const src = db.recs[el.dataset.id]; if (!src) return;
    const c = { ...JSON.parse(JSON.stringify(src)), id: uid(), created: Date.now() };
    if (src.type === "habit") { c.name = src.name + " (copy)"; c.done = {}; c.ord = Date.now(); }
    else { c.title = src.title + " (copy)"; c.done = null; c.spent = 0; c.cnt = 0; delete c.tord; c.rem = (c.rem || []).map((r) => ({ ...r, id: uid() })); c.subs = (c.subs || []).map((x) => ({ ...x, d: false })); }
    put(c); toast("Duplicated at the same time (held 5 seconds).", () => del(c.id)); done();
  },
  edDup() {
    const id = ed.it.id; closeSheet(false);
    const src = db.recs[id]; if (!src) return;
    const c = { ...JSON.parse(JSON.stringify(src)), id: uid(), title: src.title + " (copy)", done: null, created: Date.now(), spent: 0, cnt: 0, ord: undefined, tord: undefined };
    c.rem = (c.rem || []).map((r) => ({ ...r, id: uid() })); c.subs = (c.subs || []).map((x) => ({ ...x, d: false }));
    put(c); toast("Duplicated.", () => del(c.id)); editItem(c.id);
  },
  hdDup() {
    const id = hd.id; closeSheet(false);
    const src = db.recs[id]; if (!src) return;
    const c = { ...JSON.parse(JSON.stringify(src)), id: uid(), name: src.name + " (copy)", done: {}, created: Date.now(), ord: Date.now() };
    put(c); toast("Duplicated.", () => del(c.id)); editHabit(c.id);
  },
  lpEdit(el) { closeSheet(true); el.dataset.h === "1" ? editHabit(el.dataset.id) : editItem(el.dataset.id); },
  lpDel(el) {
    const id = el.dataset.id, prev = db.recs[id]; closeSheet(true);
    if (!prev) return;
    del(id); toast("Deleted.", () => put({ ...prev, del: 0 })); done();
  },
  tlEarly() { ui.tlEarly = !ui.tlEarly; render(); },
  hcal(el) { ui.hcal = el.dataset.v; render(); },
  hMonth(el) { const v = +el.dataset.v, [y, m] = ui.hmonth.split("-").map(Number); ui.hmonth = v ? new Date(Date.UTC(y, m - 1 + v, 1)).toISOString().slice(0, 7) : today().slice(0, 7); render(); },
  hSort() { ui.hSort = ui.hSort === "tag" ? "manual" : "tag"; lsSet("onward.hsort", ui.hSort); render(); },
  hFilter(el) { ui.hFilter = el.dataset.v; render(); },
  hGroup(el) { const k = el.dataset.v; ui.collapsed[k] = !ui.collapsed[k]; render(); },
  hSelMode() { ui.selecting = !ui.selecting; ui.selected = {}; if (ui.selecting) pushLayer("select", () => { ui.selecting = false; ui.selected = {}; render(); }); else dropLayer("select"); render(); },
  hSelect(el) { const id = el.dataset.id; if (ui.selected[id]) delete ui.selected[id]; else ui.selected[id] = 1; render(); },
  hSelAll() { const hs = habits().filter((h) => !ui.hFilter || tagKey(h.tag) === ui.hFilter), allOn = hs.every((h) => ui.selected[h.id]); ui.selected = {}; if (!allOn) for (const h of hs) ui.selected[h.id] = 1; render(); },
  hSelDel() {
    const prev = Object.keys(ui.selected).map((id) => db.recs[id]).filter(Boolean);
    for (const h of prev) del(h.id);
    ui.selecting = false; ui.selected = {}; dropLayer("select");
    toast("Deleted " + prev.length + (prev.length === 1 ? " habit." : " habits."), () => { for (const h of prev) put({ ...h, del: 0 }); });
    done();
  },
  calHab(el) { cycleDay(el.dataset.id, ui.sel, el); done(); },
  dayCycle(el) { cycleDay(el.dataset.id, dayK, el); checkQuests(); setBody(dayBody()); },
  tapSave() {
    const s = set();
    openSheet("Save this count", '<input class="in title" id="eName" placeholder="Entry name" value="' + esc(s.tap.label || "") + '" autofocus><p class="hint" style="margin-top:8px">Count: ' + (s.tap.value || 0) +
      '</p><div class="f r2"><button class="btn ghost" data-a="tapSaveGo" data-v="0">Save</button><button class="btn" data-a="tapSaveGo" data-v="1">Save and reset</button></div>', null, "Cancel");
  },
  tapSaveGo(el) {
    const s = set(), name = $("#eName").value.trim() || s.tap.label || "Count";
    put({ id: "e" + uid(), type: "entry", name, total: s.tap.value || 0, at: Date.now() });
    if (el.dataset.v === "1") put({ ...s, tap: { ...s.tap, value: 0 } });
    closeSheet(true); toast("Saved “" + name + "”.");
  },
  entries() { openSheet("Saved entries", entriesBody(), null, "Close"); },
  entryDel(el) { del(el.dataset.id); setBody(entriesBody()); },
  habitNew: () => editHabit(),
  habitEdit: (el) => editHabit(el.dataset.id),
  habitDay(el) {
    const { single } = calPick(), k = el.dataset.v;
    if (single) { cycleDay(single.id, k, el); return done(); }
    dayK = k;
    openSheet(fmtDay(keyTs(k, O()), O(), Date.now()), dayBody(), null, "Close");
  },
  hdColor(el) { readHd(); hd.color = el.dataset.v || el.value; setBody(hdBody()); },
  hdIcon(el) { readHd(); hd.icon = el.dataset.v; hd._iconSet = 1; setBody(hdBody()); },
  hdEmoji() { readHd(); hd._em = !hd._em; setBody(hdBody()); },
  hdTag(el) { readHd(); hd.tag = el.dataset.v; setBody(hdBody()); },
  hdFreq(el) { readHd(); hd.freq = Math.min(50, Math.max(1, (hd.freq || 1) + +el.dataset.v)); hd.rems = hd.rems.slice(0, hd.freq); setBody(hdBody()); },
  hdRemAdd() { readHd(); const last = hd.rems[hd.rems.length - 1], h = last ? Math.min(23, +last.split(":")[0] + 3) : 9; hd.rems.push(pad(h) + ":00"); if (!(hd.remCh || []).length) hd.remCh = ["push"]; setBody(hdBody()); },
  hdRemDel(el) { readHd(); hd.rems.splice(+el.dataset.i, 1); setBody(hdBody()); },
  hdClear() { const id = hd.id, n = (db.recs[id].done || {})[today()] || 0; for (let i = 0; i < n; i++) tickHabit(id, -1); hd.done = { ...(db.recs[id].done || {}) }; toast(n ? "Today cleared for this habit." : "Nothing to clear today."); },
  hdCh(el) { readHd(); const c = el.dataset.v; hd.remCh = (hd.remCh || []).includes(c) ? hd.remCh.filter((x) => x !== c) : [...(hd.remCh || []), c]; setBody(hdBody()); },
  hdDel() { const id = hd.id; hd = null; closeSheet(true); del(id); done(); },
  hdMove(el) {
    readHd();
    const hs = habits(), i = hs.findIndex((h) => h.id === hd.id), j = i + +el.dataset.v;
    if (i < 0 || j < 0 || j >= hs.length) return;
    [hs[i], hs[j]] = [hs[j], hs[i]];
    hs.forEach((h, n) => { if (h.id === hd.id) hd.ord = n; else if (h.ord !== n) put({ ...db.recs[h.id], ord: n }); });
    toast("Moved.");
  },
  tap(el) {
    const s = set(), v = +el.dataset.v, lab = $("#tapLabel") ? $("#tapLabel").value : s.tap.label;
    const hb = s.tap.habit && db.recs[s.tap.habit] && !db.recs[s.tap.habit].del ? s.tap.habit : "";
    if (hb) { if (v !== 0) tickHabit(hb, v, el); }
    else put({ ...s, tap: { label: lab, habit: "", value: v === 0 ? 0 : Math.max(0, (s.tap.value || 0) + v) } });
    if (v === 1) { beep([700], 0.05); if (navigator.vibrate) navigator.vibrate(10); }
    render();
  },
  nwPick() { pickNow(); render(); },
  nwAnother() { pickNow(); render(); },
  nwSet(el) { np.skip = []; setNow(el.dataset.id, ""); render(); },
  nwEdit() { editItem(nw.id); },
  nwClose() { np.panel = ""; np.stuck = ""; render(); },
  nwFirst() { const v = $("#nwFirst").value.trim(), it = nowTask(); if (!v || !it) return; put({ ...it, subs: [{ id: uid(), t: v, d: 0 }] }); render(); },
  nwOne() { const it = nowTask(); if (it) put({ ...it, subs: [{ id: uid(), t: it.title, d: 0 }] }); render(); },
  nwAdd() { const el = $("#nwAdd"), v = el.value.trim(), it = nowTask(); if (!v || !it) return; el.value = ""; put({ ...it, subs: [...(it.subs || []), { id: uid(), t: v, d: 0 }] }); render(); },
  nwStepDone(el) {
    const it = nowTask(); if (!it) return;
    const subs = (it.subs || []).map((x) => ({ ...x })), i = subs.findIndex((x) => !x.d), before = game().L;
    let text = "";
    if (i >= 0) { subs[i].d = 1; text = subs[i].t; } else if (it.step) { subs.push({ id: uid(), t: it.step, d: 1 }); text = it.step; } else return;
    put({ ...it, subs, step: i < 0 ? "" : it.step });
    put({ id: "l" + uid(), type: "log", k: "step", ref: it.id, title: text, at: Date.now(), xp: 2 });
    celebrate(2, el, before, false); done();
  },
  nwFinish(el) { const id = nw.id; toggleTask(id, el); nw = { id: "", why: "" }; saveNw(); np.skip = []; done(); },
  nwShrink() { openShrink("What is a smaller first piece of this?"); render(); const e = $("#nwShrink"); if (e) e.focus(); },
  nwShrinkGo() {
    const v = $("#nwShrink").value.trim(), it = nowTask(); if (!v || !it) return;
    const subs = (it.subs || []).slice(), i = subs.findIndex((x) => !x.d);
    if (!subs.length && it.step) subs.push({ id: uid(), t: it.step, d: 0 });
    subs.splice(i < 0 ? 0 : i, 0, { id: uid(), t: v, d: 0 });
    put({ ...it, subs, step: "" }); np.panel = ""; np.stuck = ""; render();
  },
  nwBack() { nw = { id: "", why: "" }; saveNw(); np.panel = ""; np.stuck = ""; render(); },
  nwNew() {
    const el = $("#nwNew"), title = el ? el.value.trim() : "";
    if (!title) { if (el) el.focus(); return; }
    const it = put(newItem({ title, at: null, allDay: true, rem: [] }));
    setNow(it.id, ""); render();
  },
  nwPark() { np.panel = "park"; render(); const e = $("#nwPark"); if (e) e.focus(); },
  nwParkGo() {
    const it = nowTask(), v = $("#nwPark").value.trim(); if (!it) return;
    if (timer().ref === it.id) foEnd(true);
    put({ ...db.recs[it.id], left: v }); np.skip = [it.id]; np.panel = ""; nw = { id: "", why: "" }; saveNw();
    toast("Parked: " + it.title + ". It will be here when you come back."); render();
  },
  nwStuck() { np.panel = "stuck"; np.stuck = ""; render(); },
  nwReason(el) { const r = STUCK[el.dataset.v]; if (r.go) { r.go(); render(); const e = $("#nwShrink"); if (e) e.focus(); } else { np.stuck = el.dataset.v; render(); } },
  nwTactic() { const r = STUCK[np.stuck]; np.panel = ""; np.stuck = ""; r.act(); render(); },
  nwGuess(el) { const it = nowTask(); if (it) put({ ...it, est: +el.dataset.v }); render(); },
  nwGuessC() {
    const el = $("#nwGuessN"), n = Math.floor(+el.value), it = nowTask();
    if (!(n >= 1 && n <= 6000)) return toast("Type your guess in minutes.");
    el.value = ""; if (it) put({ ...it, est: n }); render();
  },
  peEdit(el) { ui.pe = ui.pe === el.dataset.k ? "" : el.dataset.k; render(); },
  peDel(el) { const k = el.dataset.k; put({ ...set(), [k]: presets(k).filter((n) => n !== +el.dataset.v) }); render(); },
  peAdd(el) {
    const k = el.dataset.k, inp = document.getElementById(el.dataset.i), n = Math.floor(+inp.value);
    if (!(n >= 1 && n <= 600)) return toast("Type a length between 1 and 600 minutes.");
    inp.value = ""; put({ ...set(), [k]: [...new Set([...presets(k), n])].sort((a, b) => a - b) }); render();
    const again = document.getElementById(el.dataset.i); if (again) again.focus();
  },
  async aiSteps() { await nowAi("steps"); },
  async aiSmaller() { await nowAi("smaller"); },
  aiToggle(el) { const x = np.ai.steps[+el.dataset.i]; x.on = !x.on; render(); },
  aiAdd() {
    const it = nowTask(), a = np.ai, add = a.steps.filter((x) => x.on).map((x) => ({ id: uid(), t: x.t, d: 0 }));
    if (!it || !add.length) return;
    const subs = (it.subs || []).slice();
    if (a.kind === "smaller") { const i = subs.findIndex((x) => !x.d); if (!subs.length && it.step) subs.push({ id: uid(), t: it.step, d: 0 }); subs.splice(i < 0 ? 0 : i, 0, ...add); }
    else subs.push(...add);
    put({ ...it, subs, step: a.kind === "smaller" ? "" : it.step }); np.panel = ""; np.ai = null;
    toast("Added " + add.length + (add.length === 1 ? " step." : " steps.")); render();
  },
  async edAi() {
    readForm();
    const it = ed.it, id = it.id;
    if (!it.title.trim()) return sMsg("edAiMsg", "Give the task a name first.", "bad");
    sMsg("edAiMsg", "✨ Thinking of small steps…");
    try {
      const r = await aiAsk({ kind: "steps", title: it.title, notes: it.notes, steps: it.subs.map((x) => x.t) });
      if (!ed || ed.it.id !== id) return;
      readForm(); for (const t of r.steps) ed.it.subs.push({ id: uid(), t, d: 0 });
      setBody(edBody()); sMsg("edAiMsg", "Added " + r.steps.length + " suggested steps. Remove any you don’t want.", "ok");
    } catch (e) { sMsg("edAiMsg", e.message, "bad"); }
  },
  edIconMore() { readForm(); ed.icMore = !ed.icMore; setBody(edBody()); },
  edIcon(el) { readForm(); ed.it.icon = el.dataset.v; setBody(edBody()); },
  async edIconAi() {
    readForm();
    const id = ed.it.id;
    if (!ed.it.title.trim()) return;
    $("#edSug").innerHTML = '<span class="hint">✨ Thinking…</span>';
    try { const r = await aiAsk({ kind: "icons", what: "task", title: ed.it.title }); if (!ed || ed.it.id !== id) return; readForm(); ed.ai = r.icons; setBody(edBody()); }
    catch (e) { if (ed && $("#edSug")) $("#edSug").innerHTML = '<span class="hint">' + esc(e.message) + "</span>"; }
  },
  async hdIconAi() {
    readHd();
    const id = hd.id;
    if (!hd.name) return;
    $("#hdSug").innerHTML = '<span class="hint">✨ Thinking…</span>';
    try { const r = await aiAsk({ kind: "icons", what: "habit", title: hd.name }); if (!hd || hd.id !== id) return; readHd(); hd._ai = r.icons; setBody(hdBody()); }
    catch (e) { if (hd && $("#hdSug")) $("#hdSug").innerHTML = '<span class="hint">' + esc(e.message) + "</span>"; }
  },
  review() { rvBack = 0; openSheet("Weekly review", reviewBody(), null, "Close"); },
  rvWeek(el) { rvBack = +el.dataset.v; setBody(reviewBody()); },
  rvLate() { A.lateToday(); setBody(reviewBody()); },
  rvShelf(el) {
    const it = db.recs[el.dataset.id], v = el.dataset.v;
    if (v === "today") put({ ...it, shelf: 0, at: startToday(), allDay: true });
    else if (v === "keep") { put({ ...it, askAt: Date.now() }); toast("Kept on the shelf."); }
    else { del(it.id); toast("Let go. That was a decision, not a failure.", () => { put({ ...it, del: 0 }); if ($("#sheet .shb")) setBody(reviewBody()); }); }
    setBody(reviewBody());
  },
  rvDone(el) {
    const id = "wr-" + weekStart(0), before = game().L;
    if (db.recs[id]) return;
    put({ id, type: "log", k: "bonus", title: "Weekly review", at: Date.now(), xp: 20 });
    celebrate(20, el, before); closeSheet(true); toast("Review done. +20 XP");
  },
  stLog() { openSheet("Steps today", stLogBody(), null, "Close"); },
  stLogDel(el) { del(el.dataset.id); setBody(stLogBody()); render(); },
  vzRange(el) { vz.range = el.dataset.v; vz.back = 0; setBody(foVizBody()); },
  vzBack(el) { vz.back = Math.max(0, vz.back + +el.dataset.v); setBody(foVizBody()); },
  vzKind(el) { vz.kind = el.dataset.v; setBody(foVizBody()); },
  vzTag(el) { vz.tag = el.dataset.v; setBody(foVizBody()); },
  xpReset(el) {
    if (!el.dataset.armed) { el.dataset.armed = "1"; el.textContent = "Tap again to go back to level 1"; return; }
    const s = set(), prev = s.xpOff || 0, total = logs().reduce((a, l) => a + (l.xp || 0), 0);
    put({ ...s, xpOff: total, maxL: topLevel() }); closeSheet(true); // colours already unlocked stay unlocked
    toast("Level and XP reset. Your streak and history are kept.", () => put({ ...set(), xpOff: prev }));
  },
  dump() { openSheet("Brain dump", '<p class="hint" style="margin-bottom:8px">Write down whatever is taking up space in your head. Sorting comes later. Everything lands in your Inbox.</p>' + dumpForm(), null, "Close"); const e = $("#dumpText"); if (e) e.focus(); },
  dumpGo() {
    const lines = $("#dumpText").value.split(/\n+/).map((x) => x.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim()).filter(Boolean);
    if (!lines.length) return;
    for (const l of lines) put(newItem({ title: l }));
    if (!$("#sheet").hidden) closeSheet(true);
    toast("Added " + lines.length + (lines.length === 1 ? " task" : " tasks") + " to your Inbox."); done();
  },
  // editor
  edDom(el) { readForm(); const n = +el.dataset.v; ed.doms = ed.doms.includes(n) ? ed.doms.filter((x) => x !== n) : [...ed.doms, n]; setBody(edBody()); },
  edYAdd() { readForm(); const m = +$("#edYm").value, d = +$("#edYd").value, x = pad(m) + "-" + pad(d); if (!ed.yd.includes(x)) ed.yd.push(x); setBody(edBody()); },
  edYDel(el) { readForm(); ed.yd = ed.yd.filter((x) => x !== el.dataset.v); setBody(edBody()); },
  async edRepAi() {
    readForm();
    const txt = (ed.repTxt || "").trim(), cur = ed;
    if (!txt) return sMsg("edRepMsg", "Describe how it should repeat first.", "bad");
    sMsg("edRepMsg", "Working it out…");
    try {
      const r = await aiAsk({ kind: "repeat", text: txt }), rep = cleanRep(r.rep);
      if (!rep || ed !== cur) return;
      const wd5 = rep.f === "w" && rep.days && rep.days.length === 5 && [1, 2, 3, 4, 5].every((x) => rep.days.includes(x));
      ed.cu = rep.f; ed.cn = rep.n; ed.days = rep.f === "w" && rep.days && !wd5 ? rep.days : []; ed.doms = rep.doms || []; ed.yd = rep.dates || [];
      ed.rs = rep.n > 1 ? "c" : wd5 && rep.n === 1 ? "wd" : rep.f;
      setBody(edBody()); sMsg("edRepMsg", "Set to: " + edRepText() + ". Check it, then save.", "ok");
    } catch (e) { if (ed === cur) sMsg("edRepMsg", e.message, "bad"); }
  },
  edKind(el) { readForm(); ed.it.kind = el.dataset.v; setBody(edBody()); },
  edDk(el) { readForm(); ed.dk = el.dataset.v; ed.it.shelf = 0; if (!ed.dk) ed.tm = ""; setBody(edBody()); },
  edSkip() {
    const id = ed.it.id, o = O(), now = Date.now();
    closeSheet(); // keeps any edits made so far
    const it = db.recs[id], at = it ? skipTarget(it) : null;
    if (at == null) return;
    let next;
    if (it.kind === "event") { put({ ...it, skip: [...(it.skip || []), dayKey(at, o)] }); next = occFrom(db.recs[id], o, now); }
    else {
      next = step(at, it.rep, o);
      for (let g = 0; repSkipped(it, next, o) && g < 400; g++) next = step(next, it.rep, o);
      if (repOver(it, next, o)) { put({ ...it, done: now }); next = null; } else put({ ...it, at: next, subs: (it.subs || []).map((x) => ({ ...x, d: 0 })) });
    }
    toast("Skipped " + fmtDay(at, o, now) + (next != null ? ". Next: " + fmtDay(next, o, now) + "." : ". That was the last one."), () => put({ ...it }));
    done();
  },
  edTagAdd(el) {
    const inp = $('#sheet [data-f="tags"]'), done_ = /[,\s]$/.test(inp.value), cur = inp.value.split(/[,\s]+/).map((x) => x.replace(/^#/, "").trim()).filter(Boolean);
    if (!done_ && cur.length) cur.pop(); // the half-typed word is replaced by the chosen tag
    if (!cur.includes(el.dataset.v)) cur.push(el.dataset.v);
    inp.value = cur.join(", ") + ", "; el.hidden = true; inp.focus(); filterTagSug(inp);
  },
  hdTally(el) { readHd(); hd.tally = el.dataset.v === "1"; setBody(hdBody()); },
  hdMinus(el) {
    const id = el.dataset.id, k = el.dataset.k, h = db.recs[id];
    if (k === today()) tickHabit(id, -1);
    else { const dn = { ...(h.done || {}) }; if (dn[k] > 1) dn[k]--; else delete dn[k]; put({ ...h, done: dn }); }
    checkQuests(); if (el.closest("#sheet")) setBody(dayBody()); else done();
  },
  edListOpen() { readForm(); ed.lOpen = !ed.lOpen; setBody(edBody()); },
  edListPick(el) {
    readForm(); const v = el.dataset.v;
    if (v === "__new") ed.newList = true; else { ed.it.list = v; ed.newList = false; }
    ed.lOpen = false; setBody(edBody()); const n = $("#edNewList"); if (n) n.focus();
  },
  edListAdd() {
    const name = $("#edNewList").value.trim();
    if (!name) return;
    readForm();
    const same = lists().find((l) => l.name.toLowerCase() === name.toLowerCase());
    ed.it.list = same ? same.id : put({ id: uid(), type: "list", name, color: COLORS[lists().length % COLORS.length], ord: Date.now() }).id;
    ed.newList = false; ed.lOpen = false; setBody(edBody());
  },
  edShelf() { readForm(); ed.it.shelf = 1; ed.dk = ""; ed.tm = ""; ed.rs = ""; ed.it.rem = []; setBody(edBody()); },
  shToday(el) { const it = db.recs[el.dataset.id]; put({ ...it, shelf: 0, at: startToday(), allDay: true }); shelfAnswered(); toast("On today’s list. One small step is enough."); done(); },
  shNo(el) { put({ ...db.recs[el.dataset.id], offAt: today() }); shelfAnswered(); toast("No problem. It will wait."); render(); },
  shKeep(el) { put({ ...db.recs[el.dataset.id], offAt: today(), askAt: Date.now() }); shelfAnswered(); toast("Kept. It stays on the shelf."); render(); },
  shDrop(el) { const prev = db.recs[el.dataset.id]; del(prev.id); shelfAnswered(); toast("Let go. That was a decision, not a failure.", () => put({ ...prev, del: 0 })); done(); },
  shSmall(el) {
    const it = db.recs[el.dataset.id];
    put({ ...it, shelf: 0, at: startToday(), allDay: true, askAt: Date.now() }); shelfAnswered();
    np.skip = []; setNow(it.id, ""); ui.fv = "step";
    // With no steps yet, Now already asks for a first tiny step; otherwise open "make it smaller".
    if ((it.subs || []).length || it.step) openShrink("What is a smaller first piece of this?");
    setTab("focus", "fwd");
    const e = $("#nwShrink") || $("#nwFirst"); if (e) e.focus();
  },
  edWd(el) { readForm(); const d = +el.dataset.v; ed.days = ed.days.includes(d) ? ed.days.filter((x) => x !== d) : [...ed.days, d]; setBody(edBody()); },
  edPri(el) { readForm(); ed.it.pri = +el.dataset.v; setBody(edBody()); },
  edEn(el) { readForm(); ed.it.energy = el.dataset.v; setBody(edBody()); },
  remAdd() { readForm(); const s = set(); ed.it.rem.push({ id: uid(), off: ed.it.rem.length ? 10 : s.defOff || 0, ch: [...(s.defCh || ["push"])] }); setBody(edBody()); },
  remDel(el) { readForm(); ed.it.rem.splice(+el.dataset.i, 1); setBody(edBody()); },
  remCh(el) { readForm(); const r = ed.it.rem[+el.dataset.i], c = el.dataset.v; r.ch = r.ch.includes(c) ? r.ch.filter((x) => x !== c) : [...r.ch, c]; setBody(edBody()); },
  subT(el) { readForm(); const s = ed.it.subs[+el.dataset.i]; s.d = s.d ? 0 : 1; if (s.d) beep([600], 0.06); setBody(edBody()); },
  subDel(el) { readForm(); ed.it.subs.splice(+el.dataset.i, 1); setBody(edBody()); },
  subAdd() { readForm(); setBody(edBody()); const n = $("#subNew"); if (n) n.focus(); },
  delItem() { const it = ed.it; ed = null; closeSheet(true); const prev = db.recs[it.id]; del(it.id); toast("Deleted.", () => put({ ...prev, del: 0 })); done(); },
  // alarm
  ringDone() { const r = ringRec; ringStop(); if (r.type === "habit") tickHabit(r.id, 1, null); else if (db.recs[r.id] && !db.recs[r.id].done) toggleTask(r.id, null); done(); },
  ringSnooze() {
    const r = ringRec, at = Date.now() + 10 * MIN; ringStop();
    if (r.type === "item") put({ ...db.recs[r.id], rem: [...(db.recs[r.id].rem || []).filter((x) => x.id !== "snz"), { id: "snz", at, ch: ["push", "alarm"] }] });
    toast("Snoozed for 10 minutes.");
  },
  ringStop: () => ringStop(),
  // settings
  async sKey() {
    key = $("#sKey").value.trim(); lsSet("onward.key", key);
    if (!key) { setDot(""); return sMsg("mKey", "Sync is off. Everything stays on this device.", ""); }
    sMsg("mKey", "Checking…");
    try {
      await api("/api/config");
      for (let g = 0; syncing && g < 60; g++) await new Promise((r) => setTimeout(r, 150));
      for (const id in db.recs) db.dirty[id] = 1; // first connect: offer everything on this device to the server
      db.rev = 0; if (!db.recs.settings) put(set());
      await sync(); sMsg("mKey", "Connected. This device is now in sync.", "ok");
      cfg = await api("/api/config"); setBody(settingsBody());
    } catch (e) { setDot("err"); sMsg("mKey", e.status === 401 ? "That key was not accepted." : e.message, "bad"); }
  },
  accent(el) { put({ ...set(), accent: el.dataset.v }); applyTheme(); setBody(settingsBody()); render(); },
  pushOn: () => pushOn().then(loadCfg),
  async cfgRefresh() { await sync(); await loadCfg(); if ($("#sKey")) setBody(settingsBody()); },
  async syncNow() { sMsg("mKey", "Syncing…"); await sync(); sMsg("mKey", dot === "on" ? "Up to date." : "Could not reach the server.", dot === "on" ? "ok" : "bad"); },
  syncOff() { key = ""; lsSet("onward.key", ""); cfg = null; setDot(""); setBody(settingsBody()); sMsg("mKey", "Disconnected. Your data stays on this device.", ""); },
  erase(el) {
    if (!el.dataset.armed) { el.dataset.armed = "1"; el.textContent = "Tap again to erase everything, on every synced device"; return; }
    for (const r of Object.values(db.recs)) if (!r.del && r.id !== "settings") del(r.id);
    put({ ...DEF, tap: { label: "", value: 0 } }); applyTheme();
    nw = { id: "", why: "" }; saveNw(); noise(""); closeSheet(true); toast("Everything was erased.");
  },
  async test(el) {
    if (!key) return sMsg("mTest", "Connect sync first.", "bad");
    sMsg("mTest", "Sending…");
    try { const r = await api("/api/test", { ch: el.dataset.v }); sMsg("mTest", r.error ? "Did not send: " + r.error : "Sent. It should arrive within a few seconds.", r.error ? "bad" : "ok"); loadCfg(); }
    catch (e) { sMsg("mTest", e.message, "bad"); }
  },
  async tgSave() {
    try { cfg = await api("/api/config", { tgToken: $("#sTg").value }); sMsg("mTg", "Token saved. Now press Start in your bot, then tap Link.", "ok"); } catch (e) { sMsg("mTg", e.message, "bad"); }
  },
  async tgLink() {
    sMsg("mTg", "Looking for your message…");
    try { const r = await api("/api/tg/link", {}); cfg = await api("/api/config"); sMsg("mTg", "Linked to " + r.name + ". Send a Telegram test from the Notifications section.", "ok"); } catch (e) { sMsg("mTg", e.message, "bad"); }
  },
  async mailSave() {
    const b = { emailTo: $("#sTo").value, emailFrom: $("#sFrom").value };
    if ($("#sRk").value.trim()) b.resendKey = $("#sRk").value;
    try { cfg = await api("/api/config", b); sMsg("mMail", "Saved. Send an email test from the Notifications section.", "ok"); } catch (e) { sMsg("mMail", e.message, "bad"); }
  },
  sDefCh(el) { const s = set(), c = el.dataset.v; put({ ...s, defCh: s.defCh.includes(c) ? s.defCh.filter((x) => x !== c) : [...s.defCh, c] }); el.setAttribute("aria-pressed", set().defCh.includes(c)); },
  sDigCh(el) { const s = set(), c = el.dataset.v, cur = s.digestCh || []; put({ ...s, digestCh: cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c] }); el.setAttribute("aria-pressed", set().digestCh.includes(c)); },
  async tallyFetch() {
    if (!key) return sMsg("mTally", "Connect sync first, or use the paste option below.", "bad");
    sMsg("mTally", "Fetching…");
    try { const r = await api("/api/import-tally", { url: $("#sTu").value.trim(), key: $("#sTk").value.trim() }); const n = importTally(r.data); sMsg("mTally", "Imported " + n + " habits with their history.", "ok"); }
    catch (e) { sMsg("mTally", e.message, "bad"); }
  },
  tallyPaste() {
    try { const n = importTally(JSON.parse($("#sTj").value)); sMsg("mTally", "Imported " + n + " habits with their history.", "ok"); }
    catch (e) { sMsg("mTally", "Could not read that: " + e.message, "bad"); }
  },
  footholdPaste() {
    try { const n = importFoothold(JSON.parse($("#sFh").value)); sMsg("mFh", "Imported " + n + (n === 1 ? " task." : " tasks."), "ok"); }
    catch (e) { sMsg("mFh", "That text is not a Foothold backup. Paste the whole thing you copied.", "bad"); }
  },
  exportData() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "onward", at: Date.now(), recs: Object.values(db.recs) })], { type: "application/json" }));
    a.download = "onward-backup-" + today() + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
};
const C = {
  hdColor: (el) => A.hdColor(el),
  ldColor: (el) => A.ldColor(el),
  redraw() { readForm(); setBody(edBody()); },
  edDur(el) { readForm(); ed.durC = el.value === "c"; setBody(edBody()); const n = $('#sheet [data-f="durN"]'); if (n) n.focus(); },
  edDurN() { readForm(); setBody(edBody()); },
  edEnd() {
    readForm();
    const o = O(), v = (f) => ($('#sheet [data-f="' + f + '"]') || {}).value || "";
    if (ed.dk && ed.tm && v("ek") && v("et")) {
      const st = keyTs(ed.dk, o, ...ed.tm.split(":").map(Number)), en = keyTs(v("ek"), o, ...v("et").split(":").map(Number));
      if (en > st) ed.it.dur = Math.min(14400, Math.round((en - st) / MIN)); else toast("It has to end after it starts.");
    }
    setBody(edBody());
  },
  hdDur(el) { readHd(); hd._durC = el.value === "c"; setBody(hdBody()); const n = $("#hdDurN"); if (n) n.focus(); },
  tapHab(el) {
    const s = set(), id = el.value;
    if (id === "__new") { // a brand-new habit that counts every tap, linked once it is saved
      editHabit(); hd.tally = true; setBody(hdBody());
      const nid = hd.id, orig = onSheetClose;
      onSheetClose = () => { if (orig) orig(); const r = db.recs[nid]; if (r && !r.del) put({ ...set(), tap: { ...set().tap, habit: nid } }); render(); };
      render(); return;
    }
    if (id && !db.recs[id].tally) { put({ ...db.recs[id], tally: true }); toast("That habit now counts every tap, with no daily limit."); }
    put({ ...s, tap: { ...s.tap, habit: id } }); render();
  },
  hcTag(el) { ui.hcTag = el.value; ui.hcal = "all"; render(); },
  edEst(el) { readForm(); ed.estC = el.value === "c"; setBody(edBody()); const n = $("#edEstN"); if (n) n.focus(); },
  edColor(el) { A.edColor(el); },
  edList(el) { readForm(); ed.newList = el.value === "__new"; setBody(edBody()); const n = $("#edNewList"); if (n) n.focus(); },
  remWhen(el) {
    readForm();
    const r = ed.it.rem[+el.dataset.i], v = el.value;
    delete r.at; delete r._c;
    if (v === "c") { r._c = 1; if (!r.off) r.off = 20; }
    else if (v === "x") r.at = ed.dk ? keyTs(ed.dk, O(), ...(ed.tm || set().alldayAt).split(":").map(Number)) : Date.now() + 60 * MIN;
    else r.off = +v;
    setBody(edBody());
  },
};

// ---------- focus timer buttons ----------
Object.assign(A, {
  fView(el) { ui.fv = el.dataset.v; setFull(false); render(); },
  foGo() { ui.fv = "timer"; if (ui.tab === "focus") render(); else setTab("focus", "fwd"); },
  foMode(el) { ui.fm = el.dataset.v; render(); },
  foLen(el) { const c = fcfg(); put({ ...set(), focus: { ...c, pomo: Math.min(600, Math.max(1, c.pomo + +el.dataset.v)) } }); render(); },
  foGoStart() { const mode = ui.fm || timer().mode; foStart(0, false, mode); render(); },
  foStarter() { foStart(2, true); render(); },
  stepFocus(el) { foStart(0, false, el.dataset.v); render(); },
  foPause() { const s = timer(); saveT_(s.status === "run" ? T.pause(s, Date.now()) : T.resume(s, Date.now())); afterTimer(); render(); },
  foAdjust(el) { saveT_(T.adjust(timer(), +el.dataset.v, Date.now())); render(); },
  foFinish() { setFull(false); foEnd(false); render(); openReview(); },
  foDiscard() {
    const s = timer();
    if (ui.armDiscard !== s.sid) { ui.armDiscard = s.sid; return render(); }
    ui.armDiscard = ""; saveT_(T.idle(s)); afterTimer(); toast("Discarded. Nothing was recorded."); render();
  },
  foBreak() { saveT_(T.startBreak(timer(), Date.now())); afterTimer(); render(); },
  foSkip() { saveT_(T.idle(timer())); afterTimer(); render(); },
  foPick() { const s = timer(); ui.foPickRef = s.status === "idle" ? (ui.foRef != null ? ui.foRef : s.ref) : s.ref;
    openSheet("What are you focusing on?", '<input class="in" id="fpQ" type="search" autocomplete="off" placeholder="Search tasks and habits" aria-label="Search tasks and habits" style="margin-bottom:10px"><div class="fplist" id="fpList">' + fpList("") + "</div>", null, "Close"); },
  foPickSet(el) { const s = timer(), id = el.dataset.id; if (s.status === "idle") ui.foRef = id; else saveT_({ ...s, ref: id }); closeSheet(true); },
  foFull() { setFull(!document.body.classList.contains("zen")); },
  foSet() { openSheet("Focus settings", focusSetBody(), null, "Done"); },
  foViz() { vz.back = 0; openSheet("Focus statistics", foVizBody(), null, "Close"); },
  foLog() { openRecords(undefined); },
  recAdd() { if ($("#sheet").hidden) ui.recRef = undefined; else closeSheet(true); openRecord(null); },
  recEdit(el) { const l = db.recs[el.dataset.id]; if (!$("#sheet").hidden) closeSheet(true); openRecord(l); },
  recStep(el) { const i = $("#recMin"); i.value = Math.min(1440, Math.max(1, (Math.round(+i.value) || 0) + +el.dataset.v)); },
  recDel() { const l = db.recs[rf.l.id]; rf = null; closeSheet(true); deleteRecord(l); toast("Record deleted.", () => { put({ ...l, del: 0 }); applySpent(l.ref, l.min * 60, l.at); }); render(); },
  recTick() { const id = $("#recRef").value; closeSheet(); if (db.recs[id] && !db.recs[id].done) toggleTask(id, null); done(); },
  recBreak() { closeSheet(); saveT_(T.startBreak(timer(), Date.now())); ui.fv = "timer"; afterTimer(); render(); },
  edRecords() { const id = ed.it.id; closeSheet(); openRecords(id); },
  edFocus(el) { const id = ed.it.id, mode = el.dataset.v; closeSheet(); ui.fv = "timer"; ui.foRef = id; foStart(0, false, mode); setTab("focus", "fwd"); render(); },
  ftNew() { openFt(null); },
  ftEdit(el) { openFt(db.recs[el.dataset.id]); },
  ftDel() { const id = ft.id; ft = null; closeSheet(true); del(id); done(); },
  ftGo(el) { const t = db.recs[el.dataset.id]; ui.foRef = t.ref; foStart(t.min, false, t.mode); $("#main").scrollTop = 0; render(); },
});
Object.assign(C, {
  foLenSet(el) { const n = Math.round(+el.value); if (n >= 1 && n <= 600) put({ ...set(), focus: { ...fcfg(), pomo: n } }); render(); },
  foCfg(el) {
    const k = el.dataset.k, c = fcfg(), lim = { pomo: [1, 600], short: [0, 120], long: [1, 120], every: [1, 12] }[k];
    const v = lim ? Math.min(lim[1], Math.max(lim[0], Math.round(+el.value) || 0)) : k === "noise" ? el.value : !!el.value;
    put({ ...set(), focus: { ...c, [k]: v } }); if (lim) el.value = v; syncNoise(); wake(); render();
  },
});

document.addEventListener("click", (e) => {
  if (e.target.id === "pkback") { e.preventDefault(); return closePick(); } // a click outside only closes the picker
  if (e.target.id === "sheet") return closeSheet();
  const el = e.target.closest("[data-a]");
  if (el && A[el.dataset.a]) { if (el.tagName !== "LABEL") e.preventDefault(); A[el.dataset.a](el, e); }
});
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.dataset.c && C[el.dataset.c]) return C[el.dataset.c](el);
  if (el.dataset.s) {
    const k = el.dataset.s, v = k === "defOff" || k === "chime" ? +el.value : k === "sound" || k === "haptic" ? !!el.value : el.value;
    put({ ...set(), [k === "theme" || k === "bg" ? lookKey(k) : k]: v }); if (k === "theme" || k === "bg") applyTheme();
  }
  if (el.id === "tapLabel") { const s = set(); put({ ...s, tap: { ...s.tap, label: el.value } }); }
  if (el.id === "sFile" && el.files[0]) el.files[0].text().then((t) => {
    const d = JSON.parse(t);
    if (!d || d.app !== "onward" || !Array.isArray(d.recs)) throw new Error("not a Onward backup");
    for (const r of d.recs) if (r && r.id && r.type && (!db.recs[r.id] || db.recs[r.id].u < r.u)) put({ ...r });
    sMsg("mBak", "Restored " + d.recs.length + " records.", "ok");
  }).catch((err) => sMsg("mBak", "Could not restore: " + err.message, "bad"));
});
document.addEventListener("toggle", (e) => { if (e.target.id === "allSteps") ui.stepsOpen = e.target.open; }, true);
document.addEventListener("input", (e) => {
  if (e.target.id === "qa") $("#qap").textContent = quickPreview(e.target.value);
  if (e.target.id === "q") { ui.q = e.target.value; render(); }
  if (e.target.dataset && e.target.dataset.f === "tags") filterTagSug(e.target);
  if (hd && e.target.dataset && e.target.dataset.f === "tag") { const q = e.target.value.trim().replace(/^#/, "").toLowerCase(); for (const b of $$("#sheet .tagsug .chip")) b.hidden = !!(q && !b.dataset.v.toLowerCase().includes(q)); }
  if (e.target.id === "fpQ") $("#fpList").innerHTML = fpList(e.target.value.trim().toLowerCase());
  if (e.target.id.startsWith("fnote-")) foNote(e.target.value);
  if (e.target.id === "hdName" && hd) { hd.name = e.target.value; $("#hdSug").innerHTML = sugHtml(); }
  if (ed && e.target.dataset.f === "title" && $("#edSug")) { ed.it.title = e.target.value; $("#edSug").innerHTML = edSugHtml(); }
});
document.addEventListener("keydown", (e) => {
  const el = e.target;
  if (pk && (e.key === "Escape" || e.key === "Tab")) { if (e.key === "Escape") e.preventDefault(); closePick(); return; }
  if (e.key === "Enter" && el.id === "qa") { e.preventDefault(); A.qaAdd(); }
  else if (e.key === "Enter" && el.id === "subNew") { e.preventDefault(); A.subAdd(); }
  else if (e.key === "Enter" && (el.id === "hdName" || (el.dataset && el.dataset.f === "title"))) { e.preventDefault(); closeSheet(); }
  else if (e.key === "Enter" && { nwFirst: 1, nwAdd: 1, nwShrink: 1, nwPark: 1 }[el.id]) { e.preventDefault(); A[{ nwFirst: "nwFirst", nwAdd: "nwAdd", nwShrink: "nwShrinkGo", nwPark: "nwParkGo" }[el.id]](); }
  else if (e.key === "Enter" && el.id === "edRepTxt") { e.preventDefault(); A.edRepAi(); }
  else if (e.key === "Enter" && el.id === "nwNew") { e.preventDefault(); A.nwNew(); }
  else if (e.key === "Enter" && el.id === "edNewList") { e.preventDefault(); A.edListAdd(); }
  else if (e.key === "Enter" && el.id === "nwGuessN") {
    e.preventDefault();
    if (ui.pe === "guesses") A.peAdd({ dataset: { k: "guesses", i: el.id } }); else A.nwGuessC();
  }
  else if (e.key === "Enter" && ({ bwaIn: ["water", "custom"], bsIn: ["bodyQuick", "sleep"], bpIn: ["bodyQuick", "steps"], bwIn: ["bodyQuick", "weight"], bhVal: ["bodyAdd", ""] })[el.id]) {
    e.preventDefault(); const [f, v] = ({ bwaIn: ["water", "custom"], bsIn: ["bodyQuick", "sleep"], bpIn: ["bodyQuick", "steps"], bwIn: ["bodyQuick", "weight"], bhVal: ["bodyAdd", ""] })[el.id];
    A[f]({ dataset: { v, m: f === "bodyAdd" ? ui.bm : v } });
  }
  else if (e.key === "Enter" && el.id === "eName") { e.preventDefault(); A.tapSaveGo({ dataset: { v: "0" } }); }
  else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && el.classList && el.classList.contains("grip")) { e.preventDefault(); moveHabit(el.dataset.id, e.key === "ArrowUp" ? -1 : 1); }
  else if ((e.key === "Enter" || e.key === " ") && el.getAttribute && el.getAttribute("role") === "button") { e.preventDefault(); el.click(); }
  else if (e.key === "Escape" && !$("#sheet").hidden) closeSheet();
  else if ((e.key === "n" || e.key === "/") && !/INPUT|TEXTAREA|SELECT/.test(el.tagName) && $("#sheet").hidden && $("#qa")) { e.preventDefault(); $("#qa").focus(); }
});

// ---------- drag a habit by its grip to reorder ----------
let drag = null;
// Timeline: drag a block to move it, pull its bottom edge to change its length, or drag a chip from the tray onto the day.
let tld = null, tlEnd = 0;
const snap15 = (m) => Math.max(0, Math.min(1425, Math.round(m / 15) * 15));
function tlMinutes(rail, y) { const r = rail.getBoundingClientRect(); return snap15(+rail.dataset.lo + (y - r.top) / TLPX); }
// Habits and repeats change for the day being looked at only. Old days are dropped after two months.
function setDayOv(rec, k, change) {
  const prev = { ...rec }, keep = addDays(today(), -60), ov = {};
  for (const d in rec.ov || {}) if (d >= keep) ov[d] = rec.ov[d];
  ov[k] = { ...ov[k], ...change };
  put({ ...rec, ov });
  return () => put(prev);
}
const dayOnly = (k) => " on " + fmtDay(keyTs(k, O(), 12), O(), Date.now()) + " only";
function tlSetTime(id, k, min) {
  const it = db.recs[id], o = O();
  if (!it || (it.type !== "habit" && it.type !== "item")) return;
  const h = Math.floor(min / 60), m = min % 60, said = "Set for " + fmtT(minTo(min));
  if (it.type === "habit") return toast(said + dayOnly(k), setDayOv(it, k, { m: min }));
  const from = keyTs(k, o);
  if (it.rep) {
    if (occurrences(it, o, from, from + DAY).length) return toast(said + dayOnly(k), setDayOv(it, k, { m: min }));
    // The repeat was pushed to another day: bring this turn to the day it was dropped on, keeping its usual clock time.
    const d = loc(it.at, o), at = it.allDay ? from : keyTs(k, o, d.getUTCHours(), d.getUTCMinutes());
    const undo = () => put({ ...it });
    setDayOv({ ...it, at }, k, { m: min });
    return toast(said + dayOnly(k), undo);
  }
  const prev = { ...it };
  put({ ...it, at: keyTs(k, o, h, m), allDay: false, shelf: 0 });
  toast(said + " on " + fmtDay(keyTs(k, o, 12), o, Date.now()), () => put(prev));
}
function tlSetLen(id, len, k) {
  const it = db.recs[id];
  if (it && (it.type === "habit" || (it.type === "item" && it.rep))) return toast("Length set to " + dur(len) + dayOnly(k), setDayOv(it, k, { len }));
  if (!it || it.type !== "item") return;
  const prev = { ...it };
  put(it.kind === "event" ? { ...it, dur: len } : { ...it, est: len });
  toast("Length set to " + dur(len), () => put(prev));
}
function tlStart(e) {
  if (e.button > 0 || tld) return;
  const rz = e.target.closest(".tlr"), blk = e.target.closest(".tlb"), trc = e.target.closest(".trc");
  if (!rz && !blk && !trc) return;
  if (e.target.closest(".tick") || (!rz && blk && blk.classList.contains("cont"))) return;
  const rail = (blk || rz) ? e.target.closest(".tl") : $(".tl");
  if (!rail) return;
  const touch = e.pointerType === "touch";
  tld = { mode: rz ? "size" : blk ? "move" : "tray", el: blk || trc, rail, id: (rz || blk || trc).dataset.id, from: rz && rz.dataset.k, before: rz ? +rz.dataset.before || 0 : 0, x0: e.clientX, y0: e.clientY, lx: e.clientX, ly: e.clientY, sc0: $("#main").scrollTop, on: false, pid: e.pointerId, top0: blk ? parseFloat(blk.style.top) : 0, h0: blk ? parseFloat(blk.style.height) : 0, timer: 0 };
  if (tld.mode === "move") { const t1 = tld; t1.dupT = setTimeout(() => { if (tld === t1 && !t1.on) { tld = null; clearTimeout(t1.timer); t1.el.classList.remove("lift"); lpFired = true; buzz([20, 40, 20]); A.tlDup({ dataset: { id: t1.id } }); } }, 5000); }
  if (touch && tld.mode !== "size") { const t0 = tld; t0.timer = setTimeout(() => { if (tld === t0) { t0.armed = true; navigator.vibrate && buzz(15); t0.el.classList.add("lift"); } }, 320); } else tld.armed = true;
}
// Positions the dragged thing from the last pointer position, allowing for how far the page has scrolled since the drag began.
function tlApply() {
  const t = tld, dy = t.ly - t.y0 + ($("#main").scrollTop - t.sc0);
  if (t.mode === "move") t.el.style.top = Math.max(0, t.top0 + dy) + "px";
  else if (t.mode === "size") t.el.style.height = Math.max(22, t.h0 + dy) + "px";
  else { t.ghost.style.left = t.lx + 8 + "px"; t.ghost.style.top = t.ly - 14 + "px"; const r = t.rail.getBoundingClientRect(); t.over = t.ly >= r.top && t.ly <= r.bottom; t.ghost.classList.toggle("ok", t.over); }
}
// Keeps the page moving while a finger or the mouse sits near the top or bottom edge.
function tlScroll() {
  if (!tld || !tld.on) return;
  const main = $("#main"), r = main.getBoundingClientRect(), y = tld.ly, zone = 90;
  const v = y > r.bottom - zone ? Math.min(24, (y - (r.bottom - zone)) / 3 + 4) : y < r.top + zone ? -Math.min(24, (r.top + zone - y) / 3 + 4) : 0;
  if (v) { main.scrollTop += v; tlApply(); }
  tld.raf = requestAnimationFrame(tlScroll);
}
function tlMove(e) {
  if (!tld || e.pointerId !== tld.pid) return;
  tld.lx = e.clientX; tld.ly = e.clientY;
  const dy = e.clientY - tld.y0, dx = e.clientX - tld.x0;
  if (!tld.on) {
    if (Math.hypot(dx, dy) < 6) return;
    if (!tld.armed) { clearTimeout(tld.timer); clearTimeout(tld.dupT); tld = null; return; }
    clearTimeout(tld.dupT); tld.on = true; tld.el.classList.add("lift"); document.body.classList.add("tldrag");
    if (tld.mode === "tray") { const g = tld.ghost = tld.el.cloneNode(true); g.classList.add("ghostchip"); document.body.appendChild(g); }
    tld.raf = requestAnimationFrame(tlScroll);
  }
  e.preventDefault();
  tlApply();
}
function tlEndDrag(e, cancel) {
  if (!tld || (e && e.pointerId !== tld.pid)) return;
  const t = tld; tld = null; clearTimeout(t.timer); clearTimeout(t.dupT); cancelAnimationFrame(t.raf);
  t.el.classList.remove("lift"); document.body.classList.remove("tldrag"); if (t.ghost) t.ghost.remove();
  if (!t.on) { if (t.stale) render(); return; }
  tlEnd = Date.now();
  if (cancel) return render();
  const k = t.rail.dataset.k;
  if (t.mode === "move") tlSetTime(t.id, k, snap15(+t.rail.dataset.lo + parseFloat(t.el.style.top) / TLPX));
  else if (t.mode === "size") tlSetLen(t.id, t.before + Math.max(15, Math.round(parseFloat(t.el.style.height) / TLPX / 15) * 15), t.from || k);
  else if (t.over) tlSetTime(t.id, k, tlMinutes(t.rail, e.clientY));
  render();
}
document.addEventListener("pointerdown", tlStart);
document.addEventListener("pointerdown", (e) => { if (e.target.closest && e.target.closest(".tagsug")) e.preventDefault(); });
document.addEventListener("pointermove", tlMove, { passive: false });
document.addEventListener("pointerup", (e) => tlEndDrag(e, false));
document.addEventListener("pointercancel", (e) => tlEndDrag(e, true));
document.addEventListener("touchmove", (e) => { if (tld && tld.on) e.preventDefault(); }, { passive: false });
document.addEventListener("click", (e) => { if (Date.now() - tlEnd < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener("contextmenu", (e) => { if (tld || (e.target.closest && e.target.closest(".row.task, .hrow:not(.dh)"))) e.preventDefault(); });
// Hold a task or habit for a moment to get Edit / Delete.
let lp = null, lpFired = false;
document.addEventListener("pointerdown", (e) => {
  const row = e.target.closest && e.target.closest(".row.task, .hrow:not(.dh)");
  if (!row || row.classList.contains("done") || e.target.closest(".grip, .tick, .minus, .chk, .tlb") || ui.selecting || ui.msel || !$("#sheet").hidden || tld) return;
  const x0 = e.clientX, y0 = e.clientY, pid = e.pointerId;
  clearTimeout(lp && lp.t);
  lp = { x0, y0, pid, t: setTimeout(() => {
    lp = null; lpFired = true; buzz(15);
    ui.msel = { [row.dataset.id]: 1 }; paintSel();
  }, 550) };
});
const lpCancel = (e) => { if (lp && (!e || e.pointerId === lp.pid)) { clearTimeout(lp.t); lp = null; } };
document.addEventListener("pointermove", (e) => { if (lp && e.pointerId === lp.pid && Math.hypot(e.clientX - lp.x0, e.clientY - lp.y0) > 8) lpCancel(e); });
document.addEventListener("pointerup", (e) => { if (lpFired) { lpFired = false; tlEnd = Date.now(); } lpCancel(e); });
document.addEventListener("pointercancel", lpCancel);
function commitOrder(ids) { ids.forEach((id, n) => { const h = db.recs[id]; if (h && h.ord !== n) put({ ...h, ord: n }); }); }
function moveHabit(id, d) {
  const ids = habits().map((h) => h.id), i = ids.indexOf(id), j = i + d;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]]; commitOrder(ids); render();
  const g = $('.grip[data-id="' + id + '"]'); if (g) g.focus();
}
document.addEventListener("pointerdown", (e) => {
  const g = e.target.closest && e.target.closest(".grip");
  if (!g || drag) return;
  e.preventDefault();
  const row = g.closest(".hrow, .row");
  try { g.setPointerCapture(e.pointerId); } catch (err) {}
  drag = { row, y: e.clientY, pid: e.pointerId };
  row.classList.add("dragging");
  if (navigator.vibrate) navigator.vibrate(8);
});
document.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.pid) return;
  const row = drag.row, list = row.parentElement, main = $("#main"), r = main.getBoundingClientRect();
  let dy = e.clientY - drag.y;
  const next = row.nextElementSibling, prev = row.previousElementSibling;
  if (next && next.matches(".hrow, .row") && dy > next.offsetHeight / 2) { list.insertBefore(next, row); drag.y += next.offsetHeight; dy -= next.offsetHeight; }
  else if (prev && prev.matches(".hrow, .row") && dy < -prev.offsetHeight / 2) { list.insertBefore(row, prev); drag.y -= prev.offsetHeight; dy += prev.offsetHeight; }
  row.style.transform = "translateY(" + dy + "px)";
  // Nudge the page along when the finger nears the top or bottom edge.
  const edge = e.clientY < r.top + 50 ? -12 : e.clientY > r.bottom - 50 ? 12 : 0;
  if (edge) { const before = main.scrollTop; main.scrollTop += edge; drag.y -= main.scrollTop - before; }
});
function endDrag(e) {
  if (!drag || (e.pointerId != null && e.pointerId !== drag.pid)) return;
  const row = drag.row, habit = row.classList.contains("hrow"), ids = $$(habit ? ".hrow" : ".row", row.parentElement).map((x) => x.dataset.id);
  row.style.transform = ""; row.classList.remove("dragging");
  drag = null;
  if (habit) commitOrder(ids); else ids.forEach((id, n) => { const r = db.recs[id]; if (r && r.tord !== n) put({ ...r, tord: n }); });
  render();
}
document.addEventListener("pointerup", endDrag);
document.addEventListener("pointercancel", endDrag);

// ---------- swipe a task: right to tick it off, left to move it to tomorrow ----------
function postpone(id) {
  const it = db.recs[id], o = O();
  if (!it || it.done) return;
  const tom = addDays(today(), 1), d = it.at != null ? loc(it.at, o) : null;
  put({ ...it, shelf: 0, at: d && !it.allDay ? keyTs(tom, o, d.getUTCHours(), d.getUTCMinutes()) : keyTs(tom, o), allDay: it.at == null ? true : it.allDay });
  toast("Moved to tomorrow.", () => put({ ...it }));
  done();
}
let rsw = null;
$("#main").addEventListener("touchstart", (e) => {
  const row = e.target.closest(".row.task, .hrow:not(.dh)");
  rsw = row && !ui.selecting && !ui.msel && !e.target.closest(".grip") && e.touches.length === 1 && $("#sheet").hidden ? { row, x: e.touches[0].clientX, y: e.touches[0].clientY, on: false, dx: 0 } : null;
}, { passive: true });
$("#main").addEventListener("touchmove", (e) => {
  if (!rsw) return;
  const c = e.touches[0], dx = c.clientX - rsw.x, dy = c.clientY - rsw.y;
  if (!rsw.on) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { rsw = null; return; } // it is a scroll
    if (Math.abs(dx) < 14) return;
    rsw.on = true; rsw.row.classList.add("swiping");
  }
  rsw.dx = dx;
  rsw.row.style.transform = "translateX(" + dx + "px)";
  rsw.row.dataset.sw = dx > 90 ? "done" : dx < -90 ? "later" : "";
}, { passive: true });
const endRowSwipe = (commit) => {
  if (!rsw) return;
  const { row, dx, on } = rsw;
  rsw = null;
  if (!on) return;
  row.classList.remove("swiping"); row.style.transform = ""; delete row.dataset.sw;
  if (!commit) return;
  if (row.classList.contains("hrow")) { if (dx > 90) { tickHabit(row.dataset.id, 1, row.querySelector(".tick")); done(); } }
  else if (dx > 90) { toggleTask(row.dataset.id, row.querySelector(".tick")); done(); }
  else if (dx < -90) postpone(row.dataset.id);
};
$("#main").addEventListener("touchend", () => endRowSwipe(true), { passive: true });
$("#main").addEventListener("touchcancel", () => endRowSwipe(false), { passive: true });

// ---------- swipe left or right to change section ----------
let sw = null;
$("#main").addEventListener("touchstart", (e) => {
  const t = e.target;
  sw = e.touches.length === 1 && $("#sheet").hidden && !drag && !ui.selecting && !t.closest(".chips.scroll, input, textarea, select, .grip, .row.task, .hrow")
    ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
}, { passive: true });
$("#main").addEventListener("touchend", (e) => {
  if (!sw) return;
  const c = e.changedTouches[0], dx = c.clientX - sw.x, dy = c.clientY - sw.y;
  sw = null;
  if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
  const j = TABS.findIndex((t) => t[0] === ui.tab) + (dx < 0 ? 1 : -1);
  if (j >= 0 && j < TABS.length) setTab(TABS[j][0], dx < 0 ? "fwd" : "back");
}, { passive: true });

const showTip = (e) => { const el = e.target.closest && e.target.closest("[data-tip]"), out = $("#vzTip"); if (el && out) { out.textContent = el.dataset.tip; $$(".vhit.on").forEach((x) => x.classList.remove("on")); el.classList.add("on"); } };
document.addEventListener("pointerover", showTip);
document.addEventListener("focusin", showTip);
document.addEventListener("click", showTip);

// ================= boot =================
const topLevel = () => Math.max(game().L, set().maxL || 1); // the highest level ever reached, so a reset does not lock colours again
const onLaptop = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
// The theme and background are kept separately for a laptop and a phone, so each can look different.
const lookKey = (k) => (onLaptop() ? k + "L" : k);
const lookVal = (s, k) => (s[lookKey(k)] !== undefined ? s[lookKey(k)] : s[k]);
function applyTheme() {
  const s = set(), t = lookVal(s, "theme"), bgv = lookVal(s, "bg"), root = document.documentElement;
  if (t === "auto") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", t);
  if (bgv) root.setAttribute("data-bg", bgv); else root.removeAttribute("data-bg");
  const dark = t === "dark" || (t === "auto" && matchMedia("(prefers-color-scheme: dark)").matches), a = ACCENTS.find((x) => x[0] === s.accent);
  if (!a || a[0] === "teal") for (const v of ["--accent", "--accent-ink", "--soft"]) root.style.removeProperty(v);
  else { root.style.setProperty("--accent", dark ? a[4] : a[3]); root.style.setProperty("--accent-ink", dark ? "#0E1418" : "#FFFFFF"); root.style.setProperty("--soft", dark ? a[6] : a[5]); }
}
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { applyTheme(); render(); });
function openFromLink(id, alarm) {
  const r = db.recs[id];
  if (!r || r.del) return;
  if (alarm) ring(r); else if (r.type === "item") editItem(id); else { ui.hcal = id; setTab("habits"); }
}
applyTheme();
if (db.recs.settings && db.recs.settings.tzOff !== DEF.tzOff) put({ ...set(), tzOff: DEF.tzOff });
render();
window.addEventListener("pagehide", () => { if (saveT) flush(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { if (saveT) flush(); } else { sync(); render(); foTick(); wake(); } });
window.addEventListener("online", sync);
setInterval(() => { if (!document.hidden) sync(); }, 60000);
setInterval(foTick, 500);
migrateTimer();
foTick();
setInterval(checkAlarms, 10000);
let lastDay = today();
setInterval(() => {
  if (today() !== lastDay) { lastDay = today(); memo = null; render(); }
  const lab = $("#dayLab"); if (lab) { const dl = dayLeft(); lab.textContent = dl.label; $("#dayFill").style.width = dl.pct + "%"; }
}, 30000);
wake();
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
  navigator.serviceWorker.addEventListener("message", (e) => {
    const d = e.data || {};
    if (d.sync) sync();
    if (d.open) sync().then(() => openFromLink(d.open, d.alarm));
  });
}
Object.assign(A, {
  water(el) {
    const t = today(), cur = bodyVal(t, "water") || 0;
    let n = el.dataset.v === "custom" ? parseNum(($("#bwaIn") || {}).value || "", "water") : +el.dataset.v;
    if (!n) return toast("Type an amount in ml.", null);
    const next = Math.max(0, cur + n), c = $("#bwaIn"); if (c) c.value = "";
    bodySet(t, "water", next || null);
    done();
  },
  bodyQuick(el) {
    const m = el.dataset.m, inp = $({ water: "#bwaIn", sleep: "#bsIn", steps: "#bpIn", weight: "#bwIn" }[m]), v = bodyParse(m, inp ? inp.value : "");
    if (v == null) return toast(m === "sleep" ? "Try 7:30 or 7.5." : "That doesn’t look like a number I can use.", null);
    inp.value = ""; bodySet(today(), m, v); done();
  },
  bodyHist(el) { ui.bm = el.dataset.m; openSheet(BODY[ui.bm][1] + " history", bodyHistBody(ui.bm), null, "Close"); },
  bodyAdd(el) {
    const m = el.dataset.m, d = $("#bhDay").value, v = bodyParse(m, $("#bhVal").value);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > today()) return toast("Pick a day up to today.", null);
    if (v == null) return toast("That doesn’t look like a number I can use.", null);
    bodySet(d, m, v); setBody(bodyHistBody(m)); render(); $("#bhVal").value = "";
  },
  bodyDel(el) { bodySet(el.dataset.d, el.dataset.m, null); setBody(bodyHistBody(el.dataset.m)); render(); },
  wrCh(el) {
    const w = wrem(), c = el.dataset.v, ch = w.ch.includes(c) ? w.ch.filter((x) => x !== c) : w.ch.concat(c);
    if (!ch.length) return toast("Pick at least one way to be reminded.", null);
    put({ ...set(), waterRem: { ...w, ch } }); setBody(bodyGoalsBody());
  },
  bodyGoals() { openSheet("Body goals", bodyGoalsBody(), null, "Done"); },
});
C.wr = (el) => {
  const k = el.dataset.k, w = wrem(); let v = el.value;
  if (k === "on") v = v === "1"; else if (k === "every") v = +v;
  const n = { ...w, [k]: v };
  if (n.on && !(n.from < n.to)) { toast("“Until” has to be later than “From”.", null); return setBody(bodyGoalsBody()); }
  put({ ...set(), waterRem: n }); setBody(bodyGoalsBody()); render();
};
C.bg = (el) => {
  const k = el.dataset.k, s = set(); let v;
  if (k === "wUnit") v = el.value === "lb" ? "lb" : "kg";
  else if (k === "sleepGoal") v = +el.value;
  else if (k === "wGoal") { const x = parseNum(el.value, "w"); v = el.value.trim() === "" ? 0 : x != null && toKg(x) >= 20 && toKg(x) <= 400 ? Math.round(toKg(x) * 100) / 100 : s.wGoal; }
  else { const x = parseNum(el.value, "n"); v = x && x >= 100 && x <= 200000 ? Math.round(x) : s[k]; }
  put({ ...s, [k]: v }); setBody(bodyGoalsBody()); render();
};

startDecorating();
sync().then(loadCfg).then(() => {
  const p = new URLSearchParams(location.search);
  if (p.get("open")) openFromLink(p.get("open"), p.get("alarm"));
  // Long-press shortcuts on the app icon.
  const go = p.get("do");
  if (go === "add") editItem(null);
  else if (go === "timer") setTab("focus");
  else if (go === "dump") A.dump();
  // Text or a link shared to Onward from another app becomes an Inbox task straight away.
  const st = (p.get("title") || "").trim(), sx = (p.get("text") || "").trim(), su = (p.get("url") || "").trim();
  if (st || sx || su) {
    const lines = (sx || st || su).split(/\n+/).map((x) => x.trim()).filter(Boolean), link = su || ((sx.match(/https?:\/\/\S+/) || [])[0] || "");
    const title = (st && st !== link ? st : lines[0] || link).replace(/https?:\/\/\S+/g, "").trim().slice(0, 140) || link.slice(0, 140);
    const notes = [sx && sx !== title ? sx : "", link && !sx.includes(link) ? link : ""].filter(Boolean).join("\n");
    const it = put(newItem({ title, notes }));
    toast("Added to your Inbox: " + title.slice(0, 40), null); done(); editItem(it.id);
  }
  if (location.search) history.replaceState(null, "", "/");
});

// While "Look and sound" is open, the sheet drops to a short panel and the backdrop clears, so the changes show live behind it.
document.addEventListener("toggle", (e) => {
  const d = e.target, sh = $("#sheet");
  if (!sh || sh.hidden || !d.matches || !d.matches("details.grp") || !sh.contains(d)) return;
  const sm = d.querySelector("summary");
  if (sm && sm.textContent.trim() === "Look and sound") sh.classList.toggle("live", d.open);
}, true);

// ---------- hold a row to select several, then delete them together ----------
function paintSel() {
  for (const r of $$(".picked")) r.classList.remove("picked");
  let bar = $("#selbar");
  const ids = ui.msel ? Object.keys(ui.msel) : [];
  if (!ui.msel) { if (bar) bar.remove(); return; }
  for (const id of ids) for (const r of $$('.row.task[data-id="' + id + '"], .hrow:not(.dh)[data-id="' + id + '"]')) r.classList.add("picked");
  if (!bar) { bar = document.createElement("div"); bar.id = "selbar"; document.body.appendChild(bar); }
  bar.innerHTML = '<span>' + ids.length + ' selected</span><button class="btn ghost sm" data-a="msCancel">Cancel</button><button class="btn danger sm" data-a="msDel"' + (ids.length ? "" : " disabled") + ">Delete</button>";
}
document.addEventListener("click", (e) => {
  if (!ui.msel || Date.now() - tlEnd < 350) return;
  const row = e.target.closest && e.target.closest(".row.task, .hrow:not(.dh)");
  if (!row || e.target.closest("#selbar")) return;
  e.preventDefault(); e.stopPropagation();
  const id = row.dataset.id;
  if (ui.msel[id]) delete ui.msel[id]; else ui.msel[id] = 1;
  paintSel();
}, true);
