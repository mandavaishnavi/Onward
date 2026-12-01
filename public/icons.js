// Line icons (24x24, stroke) for tasks and habits, plus the small icons that stand in for emoji across the app.
// A task or habit stores the icon's name (like "drop"). Older items that stored an emoji keep working.
const P = {
  // Health
  drop: '<path d="M12 3s6 6.2 6 10.5A6 6 0 016 13.5C6 9.2 12 3 12 3z"/>',
  walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="M9 21l2.5-6-2-2 1-4 4 2 2 3M8 12l-2 3"/>',
  dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19c3-5 6-8 10-10"/>',
  heart: '<path d="M12 20s-7-4.5-8.5-9A4.5 4.5 0 0112 6.5 4.5 4.5 0 0120.5 11C19 15.5 12 20 12 20z"/>',
  pill: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>',
  tooth: '<path d="M8 4C5.5 4 4 6 4 8.5c0 2 1 3 1.5 5C6 16 6.5 20 8 20c1.5 0 1.5-4 4-4s2.5 4 4 4c1.5 0 2-4 2.5-6.5.5-2 1.5-3 1.5-5C20 6 18.5 4 16 4c-1.5 0-2.5.8-4 .8S9.5 4 8 4z"/>',
  moon: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
  bike: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-8h5l3 8M10 8H8M13 12H8"/>',
  shower: '<path d="M5 11a7 7 0 0114 0H5zM8 15v2M12 15v3M16 15v2"/>',
  // Mind
  book: '<path d="M4 5.5A2 2 0 016 4h13v15H6a2 2 0 00-2 2V5.5zM4 19.5A2 2 0 016 18h13"/>',
  pen: '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19l-4 1zM14 7l3 3"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  headphones: '<path d="M4 15v-3a8 8 0 0116 0v3M4 15a2 2 0 012-2h1v6H6a2 2 0 01-2-2zM20 15a2 2 0 00-2-2h-1v6h1a2 2 0 002-2z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  // Work
  laptop: '<rect x="5" y="5" width="14" height="10" rx="2"/><path d="M3 19h18"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 8l9 6 9-6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M3 13h18"/>',
  chart: '<path d="M5 20V11M11 20V4M17 20v-7M3 21h18"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9a2.5 2 0 00-2.5-1.5c-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2A2.5 2.5 0 019.5 15M12 6v1.5M12 16.5V18"/>',
  code: '<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.5a3.5 3.5 0 010 7M18 14.5c2 .8 3.5 2.7 3.5 5.5"/>',
  // Home
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM18.5 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z"/>',
  shirt: '<path d="M8 4L3 7l2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 01-8 0z"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2.5l2.3 11h10.4L20 8H6.5"/>',
  plant: '<path d="M12 21v-9M12 12c0-4 2.5-6 7-6 0 4-2.5 6-7 6zM12 15c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
  paw: '<circle cx="7" cy="10" r="1.8"/><circle cx="12" cy="7" r="1.8"/><circle cx="17" cy="10" r="1.8"/><path d="M12 12c-3 0-5 3-5 5 0 1.5 1.5 2 3 1.5 1.2-.4 1.8-.4 4 0 1.5.4 3-.2 3-1.5 0-2-2-5-5-5z"/>',
  home: '<path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>',
  wrench: '<path d="M14.5 6.5a4 4 0 005 5l-9 9a2.1 2.1 0 01-3-3l9-9a4 4 0 00-2-2z"/>',
  // Food
  utensils: '<path d="M7 3v8M4 3v5a3 3 0 006 0V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 7 0 2 1 3 3.5 3"/>',
  apple: '<path d="M12 7c-1-2-3-3-5-2.5C4.5 5 3.5 8 4 11c.5 4 3 9 5.5 9 1 0 1.5-.5 2.5-.5s1.5.5 2.5.5c2.5 0 5-5 5.5-9 .5-3-.5-6-3-6.5-2-.5-4 .5-5 2.5zM12 7c0-2 1-3.5 3-4"/>',
  coffee: '<path d="M5 9h11v6a5 5 0 01-5 5h-1a5 5 0 01-5-5V9zM16 10h1.5a2.5 2.5 0 010 5H16M8 3v2M12 3v2"/>',
  // Fun
  music: '<path d="M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z"/>',
  palette: '<path d="M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2-.5-1.2.2-2.5 1.7-2.5H17a4 4 0 004-4c0-5-4-9.5-9-9.5z"/><circle cx="8" cy="11" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="11" r="1"/>',
  gamepad: '<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M8 10.5v4M6 12.5h4M15.5 11.5h.01M18 13.5h.01"/>',
  camera: '<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4V8z"/><circle cx="12" cy="13" r="3.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  plane: '<path d="M21 3L3 10.5l7 2.5 2.5 7L21 3zM10 13l11-10"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>',
  flame: '<path d="M12 21c4 0 6.5-2.5 6.5-6 0-3-2-5-3.5-7-.5 2-1.5 3-3 3 0-3-1-5.5-3-8-1 4-4.5 6-4.5 11 0 4 2.5 7 7.500 7z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  list: '<path d="M9 4h6v3H9zM7 5.5H5.5A1.5 1.5 0 004 7v13a1.5 1.5 0 001.5 1.5h13A1.5 1.5 0 0020 20V7a1.5 1.5 0 00-1.5-1.5H17M8 12h8M8 16h5"/>',
  bell: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4l2-2zM10 21h4"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
  // small helpers used in place of emoji
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="12" cy="12" r="1"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 01-8 0V4zM8 6H4v1a4 4 0 004 4M16 6h4v1a4 4 0 01-4 4M12 13v4M8 20h8M10 17h4"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
  scale: '<path d="M12 4v16M6 20h12M5 7h14M5 7l-3 7a3 3 0 006 0L5 7zM19 7l-3 7a3 3 0 006 0l-3-7z"/>',
};
export const ICONS = P;
export const ICON_NAMES = Object.keys(P);
// Picker groups, each with the colour its icons wear.
export const ICON_GROUPS = [
  ["Health", "#2E9E93", "drop walk dumbbell leaf heart pill tooth moon bike shower"],
  ["Mind", "#7C68C4", "book pen bulb target headphones calendar"],
  ["Work", "#3F7FC8", "laptop mail phone briefcase chart coin code users"],
  ["Home", "#E09A2E", "sparkle shirt cart plant paw home wrench"],
  ["Food", "#E4705C", "utensils apple coffee"],
  ["Fun", "#C9538F", "music palette gamepad camera sun plane star flame bolt bell clock list check"],
].map(([n, c, l]) => [n, c, l.split(" ")]);
const COLOR = {};
for (const [, c, l] of ICON_GROUPS) for (const k of l) COLOR[k] = c;
// Emoji that older items (or the importers) stored, and the icon that now stands in for each.
const E = {
  "💧": "drop", "🏃": "walk", "🚶": "walk", "👣": "walk", "🏋️": "dumbbell", "🧘": "leaf", "🚴": "bike", "💊": "pill", "🦷": "tooth", "😴": "moon", "🛌": "moon", "🌙": "moon",
  "🚿": "shower", "🧴": "shower", "🩺": "heart", "❤️": "heart", "🙏": "heart", "📚": "book", "📖": "book", "✍️": "pen", "📝": "pen", "🧠": "bulb", "💡": "bulb", "🎯": "target",
  "🎧": "headphones", "📅": "calendar", "💻": "laptop", "📧": "mail", "✉️": "mail", "📞": "phone", "💼": "briefcase", "📊": "chart", "💰": "coin", "🧾": "coin", "🧹": "sparkle", "✨": "sparkle",
  "🧺": "shirt", "🍽️": "utensils", "🍳": "utensils", "🛒": "cart", "🌱": "plant", "🌿": "plant", "🐹": "paw", "🐶": "paw", "🐱": "paw", "🔧": "wrench", "🍎": "apple", "🥗": "apple",
  "☕": "coffee", "🍵": "coffee", "🎸": "music", "🎹": "music", "🎨": "palette", "🎮": "gamepad", "📷": "camera", "☀️": "sun", "🌤️": "sun", "🌇": "sun", "✈️": "plane", "⭐": "star",
  "🔥": "flame", "✅": "check", "⏱": "clock", "⏰": "clock", "🕰️": "clock", "🔔": "bell", "🚀": "bolt", "💪": "bolt", "🎉": "star", "📋": "list", "🗂": "list", "🎲": "dice",
  "🏆": "trophy", "🔒": "lock", "❄": "snow", "❄️": "snow", "⚖️": "scale",
};
export const EMO2KEY = E;
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const iconKey = (v) => (P[v] ? v : E[v] || "");
const svg = (k, cls) => '<svg class="' + (cls || "ico") + '" viewBox="0 0 24 24" aria-hidden="true">' + P[k] + "</svg>";
// A task or habit icon: a tinted circle with the line icon, or (bare) just the line icon in the surrounding colour.
export function iconHtml(v, bare) {
  if (!v) return "";
  const k = iconKey(v);
  if (!k) return bare ? esc(v) : '<span class="ic em">' + esc(v) + "</span>";
  return bare ? svg(k) : '<span class="ic" style="--ic:' + (COLOR[k] || "var(--accent)") + '">' + svg(k) + "</span>";
}
// Swaps the emoji the app itself writes into text (✨, 🔥, 🎯 …) for line icons. Names and notes you typed are left alone.
const RE = new RegExp(Object.keys(E).sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
const SKIP = "script,style,textarea,option,input,select,.ti,.step,.eyebrow,.tlb,.pt,.mtitle,.hint-raw,[contenteditable]";
function swap(t) {
  const s = t.nodeValue;
  if (!s || !RE.test(s)) { RE.lastIndex = 0; return; }
  RE.lastIndex = 0;
  const par = t.parentElement;
  if (par && par.closest(SKIP)) return;
  const f = document.createDocumentFragment();
  let last = 0, m;
  while ((m = RE.exec(s))) {
    if (m.index > last) f.append(s.slice(last, m.index));
    const w = document.createElement("span"); w.className = "ui"; w.innerHTML = svg(E[m[0]], "ico"); f.append(w);
    last = m.index + m[0].length;
  }
  if (last < s.length) f.append(s.slice(last));
  t.replaceWith(f);
}
export function decorate(root) {
  if (!root) return;
  if (root.nodeType === 3) return swap(root);
  if (root.nodeType !== 1 || root.closest(SKIP)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
  while (w.nextNode()) list.push(w.currentNode);
  list.forEach(swap);
}
export function startDecorating() {
  decorate(document.body);
  new MutationObserver((ms) => { for (const m of ms) m.addedNodes.forEach(decorate); }).observe(document.body, { childList: true, subtree: true });
}
