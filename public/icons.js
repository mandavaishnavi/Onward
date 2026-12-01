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
  // more
  bed: '<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5"/><circle cx="7" cy="11" r="1.5"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  yoga: '<circle cx="12" cy="5" r="2"/><path d="M12 8v5M5 11l7 2 7-2M8 21l4-8 4 8"/>',
  swim: '<circle cx="16" cy="6" r="1.8"/><path d="M4 18c2 0 2-1.5 4-1.5S10 18 12 18s2-1.5 4-1.5S18 18 20 18M7 14l4-4 3 2 3-3"/>',
  brain: '<path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 3 3 3 0 001.5 2.6A3 3 0 007 18a3 3 0 005 1V5a2 2 0 00-3-1zM15 4a3 3 0 013 3 3 3 0 012 3 3 3 0 01-1.5 2.6A3 3 0 0117 18a3 3 0 01-5 1"/>',
  graduation: '<path d="M2 9l10-5 10 5-10 5L2 9zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22 9v6"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 18a2 2 0 001.8 3h11.4a2 2 0 001.8-3L14 9V3M7.5 15h9"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  presentation: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8M7 12l3-3 2 2 4-4"/>',
  file: '<path d="M6 3h8l5 5v13H6V3zM14 3v5h5M9 13h6M9 17h6"/>',
  folder: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',
  building: '<path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h2M8 12h2M8 16h2"/>',
  send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z"/>',
  bath: '<path d="M3 12h18v3a5 5 0 01-5 5H8a5 5 0 01-5-5v-3zM6 12V6a2 2 0 013.5-1.3M7 20l-1 2M17 20l1 2"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',
  package: '<path d="M3 7l9-4 9 4v10l-9 4-9-4V7zM3 7l9 4 9-4M12 11v10"/>',
  gift: '<rect x="3" y="9" width="18" height="4" rx="1"/><path d="M5 13v8h14v-8M12 9v12M12 9c-3 0-5-1-5-3s3-2 5 3c2-5 5-5 5-3s-2 3-5 3"/>',
  cake: '<path d="M4 20h16v-6H4zM4 14c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2M12 12V8M12 5.5c.7-.8.7-1.5 0-2.5-.7 1-.7 1.7 0 2.5z"/>',
  pot: '<path d="M4 10h16v7a3 3 0 01-3 3H7a3 3 0 01-3-3v-7zM2 10h20M8 6c0-1.5 1-1.5 1-3M12 6c0-1.5 1-1.5 1-3M16 6c0-1.5 1-1.5 1-3"/>',
  wine: '<path d="M8 3h8l-1 7a3 3 0 01-6 0L8 3zM12 13v8M8 21h8"/>',
  film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M12 8l3 2-1 4h-4l-1-4 3-2zM12 3v5M21 10h-6M18 19l-4-5M6 19l4-5M3 10h6"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14a4 4 0 008 0M9 9.5h.01M15 9.5h.01"/>',
  gem: '<path d="M6 4h12l4 5-10 12L2 9l4-5zM2 9h20M9 4l3 5 3-5M12 21L9 9M12 21l3-12"/>',
  rocket: '<path d="M12 3c4 2 6 6 5 11l-3 3h-4l-3-3c-1-5 1-9 5-11zM9 17l-2 4 4-2M15 17l2 4-4-2"/><circle cx="12" cy="10" r="1.5"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  car: '<path d="M5 16v-5l2-5h10l2 5v5M3 16h18v3H3zM7 13h.01M17 13h.01"/>',
  bus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 21v-3M16 21v-3M8 15h.01M16 15h.01"/>',
  pin: '<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  mountain: '<path d="M3 20l6-11 4 7 3-4 5 8H3z"/>',
  umbrella: '<path d="M12 3a9 9 0 019 9H3a9 9 0 019-9zM12 12v8a2 2 0 004 0"/>',
  cloud: '<path d="M7 18a4 4 0 010-8 5 5 0 019.5-1A4.5 4.5 0 0117 18H7z"/>',
  vr: '<path d="M3 9a2 2 0 012-2h14a2 2 0 012 2v6a2 2 0 01-2 2h-3.5l-1.5-2.5h-5L8.5 17H5a2 2 0 01-2-2V9z"/><path d="M12 7v3.5"/>',
  broom: '<path d="M16 3l-3 8M8 11h8l2 4-1 6H7l-1-6 2-4zM10 15v6M14 15v6"/>',
  washer: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 8h16M7 5.5h.01M10 5.5h.01"/><circle cx="12" cy="14.5" r="4"/><path d="M9.5 14c1-1 2-1 3 0s2 1 2.5 0"/>',
  bottle: '<path d="M10 2h4v3l1.5 2.5V20a2 2 0 01-2 2h-3a2 2 0 01-2-2V7.5L10 5V2zM8.5 12h7M8.5 16h7"/>',
  bookopen: '<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>',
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
  ["Health", "#2E9E93", "drop walk dumbbell leaf heart pill tooth moon bike shower bed yoga eye swim scale bottle"],
  ["Mind", "#7C68C4", "book pen bulb target headphones calendar brain graduation flask globe bookopen"],
  ["Work", "#3F7FC8", "laptop mail phone briefcase chart coin code users presentation file folder card building send"],
  ["Home", "#E09A2E", "sparkle shirt cart plant paw home wrench bath trash key package gift broom washer"],
  ["Food", "#E4705C", "utensils apple coffee cake pot wine"],
  ["Travel", "#3A9BB0", "plane car bus pin mountain umbrella cloud"],
  ["Fun", "#C9538F", "music palette gamepad camera sun star flame bolt bell clock list check film ball mic smile gem rocket flag vr"],
].map(([n, c, l]) => [n, c, l.split(" ")]);
const COLOR = {};
for (const [, c, l] of ICON_GROUPS) for (const k of l) COLOR[k] = c;
// Emoji that older items (or the importers) stored, and the icon that now stands in for each.
const E = {
  "💧": "drop", "🏃": "walk", "🚶": "walk", "👣": "walk", "🏋️": "dumbbell", "🧘": "leaf", "🚴": "bike", "💊": "pill", "🦷": "tooth", "😴": "moon", "🛌": "moon", "🌙": "moon",
  "🚿": "shower", "🧴": "shower", "🩺": "heart", "❤️": "heart", "🙏": "heart", "📚": "book", "📖": "bookopen", "✍️": "pen", "📝": "pen", "🧠": "brain", "💡": "bulb", "🎯": "target",
  "🎧": "headphones", "📅": "calendar", "💻": "laptop", "📧": "mail", "✉️": "mail", "📞": "phone", "💼": "briefcase", "📊": "chart", "💰": "coin", "🧾": "coin", "🧹": "broom", "✨": "sparkle",
  "🧺": "washer", "🍽️": "utensils", "🍳": "utensils", "🛒": "cart", "🌱": "plant", "🌿": "plant", "🐹": "paw", "🐶": "paw", "🐱": "paw", "🔧": "wrench", "🍎": "apple", "🥗": "apple",
  "☕": "coffee", "🍵": "coffee", "🎸": "music", "🎹": "music", "🎨": "palette", "🎮": "gamepad", "📷": "camera", "☀️": "sun", "🌤️": "sun", "🌇": "sun", "✈️": "plane", "⭐": "star",
  "🔥": "flame", "✅": "check", "⏱": "clock", "⏰": "clock", "🕰️": "clock", "🔔": "bell", "🚀": "rocket", "💪": "bolt", "🎉": "star", "📋": "list", "🗂": "list", "🎲": "dice",
  "🛏️": "bed", "🏊": "swim", "👁": "eye", "👁️": "eye", "🧘‍♀️": "yoga", "🎓": "graduation", "🔬": "flask", "🧪": "flask", "🌍": "globe", "🖥️": "presentation", "📄": "file", "📁": "folder", "💳": "card", "🏢": "building", "📤": "send", "🛁": "bath", "🗑️": "trash", "🔑": "key", "📦": "package", "🎁": "gift", "🎂": "cake", "🍲": "pot", "🍷": "wine", "🎬": "film", "⚽": "ball", "🎤": "mic", "😊": "smile", "💎": "gem", "🚩": "flag", "🚗": "car", "🚌": "bus", "📍": "pin", "⛰️": "mountain", "🥾": "mountain", "🏖️": "umbrella", "☁️": "cloud",
  "🥽": "vr", "🚰": "bottle", "🍶": "bottle", "🏆": "trophy", "🔒": "lock", "❄": "snow", "❄️": "snow", "⚖️": "scale",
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
