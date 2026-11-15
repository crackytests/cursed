'use strict';
// ================= CHROME FORCE EXTENDED -- the interface, brought up to the battle art =================
// Windows are bevelled chrome with a gold hairline and riveted corners over a dithered deep-blue fill (the Mega Drive way:
// a few fixed blues, mixed by an ordered dither, never a smooth gradient). Bars are bevelled tubes. The diamond menu,
// item lists, the map cursor and the menu pointer use one painted icon sheet (cfebspr.js UICON, from tools/cfegen.js).
// panel() and bar() replace the engine's and cfeui's (later declarations win), so every window in the game changes at once.

// ---------- windows ----------
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const WIN = { top: [40, 60, 150], bot: [10, 16, 56], out: hex('#05081a'), hi: hex('#d4ddff'), hi2: hex('#8a9ad6'), lo: hex('#2c3670'), lo2: hex('#161d4a'), gold: hex('#f8d850'), gold2: hex('#a87a20') };
const WINSTEPS = [...Array(6)].map((_, i) => { const t = i / 5; return rgb(...WIN.top.map((v, k) => v + (WIN.bot[k] - v) * t)); });
function panel(x, y, w, h) {
  x |= 0; y |= 0; if (w < 8 || h < 8) { rectF(x, y, w, h, WINSTEPS[3]); return; }
  for (let j = 4; j < h - 4; j++) { // the fill: six fixed blues, dithered into each other down the window
    const yy = y + j; if (yy < 0 || yy >= H) continue;
    const v = (j - 4) / Math.max(1, h - 9) * 5, i = Math.min(4, v | 0), f = v - i, A = WINSTEPS[i], Bc = WINSTEPS[i + 1];
    for (let k = 4; k < w - 4; k++) { const xx = x + k; if (xx < 0 || xx >= W) continue; FB[yy * W + xx] = BAYER[(yy & 3) * 4 + (xx & 3)] < f ? Bc : A; }
  }
  // the frame: an outline, a two-step chrome bevel lit from the top left, a gold hairline inside
  frameRect(x, y, w, h, WIN.out);
  rectF(x + 1, y + 1, w - 2, 1, WIN.hi); rectF(x + 1, y + 1, 1, h - 2, WIN.hi); rectF(x + 1, y + h - 2, w - 2, 1, WIN.lo2); rectF(x + w - 2, y + 1, 1, h - 2, WIN.lo2);
  rectF(x + 2, y + 2, w - 4, 1, WIN.hi2); rectF(x + 2, y + 2, 1, h - 4, WIN.hi2); rectF(x + 2, y + h - 3, w - 4, 1, WIN.lo); rectF(x + w - 3, y + 2, 1, h - 4, WIN.lo);
  rectF(x + 3, y + 3, w - 6, 1, WIN.gold2); rectF(x + 3, y + 3, 1, h - 6, WIN.gold2); rectF(x + 3, y + h - 4, w - 6, 1, WIN.out); rectF(x + w - 4, y + 3, 1, h - 6, WIN.out);
  for (const [cx, cy] of [[x + 1, y + 1], [x + w - 4, y + 1], [x + 1, y + h - 4], [x + w - 4, y + h - 4]]) { // gold rivets in the corners
    rectF(cx, cy, 3, 3, WIN.gold2); pset(cx, cy, WIN.gold); pset(cx + 1, cy, WIN.gold); pset(cx, cy + 1, WIN.gold); pset(cx + 2, cy + 2, WIN.out);
  }
}
// ---------- bars: a recessed trough with a lit tube in it ----------
function bar(x, y, w, v, m, c) {
  const n = Math.round(w * Math.max(0, Math.min(1, v / Math.max(1, m))));
  rectF(x - 1, y - 1, w + 2, 5, WIN.out); rectF(x, y, w, 3, hex('#182040')); rectF(x, y + 2, w, 1, hex('#0e1430'));
  if (n > 0) { rectF(x, y, n, 1, mix(c, WHITE, .45)); rectF(x, y + 1, n, 1, c); rectF(x, y + 2, n, 1, mix(c, BLACK, .35)); }
  for (let k = 8; k < w; k += 8) pset(x + k, y + 2, WIN.out);
}

// ---------- the painted icons ----------
const ICON_NAMES = ['attack', 'magic', 'item', 'stay', 'search', 'cursor', 'saber', 'lance', 'rail', 'staff', 'claw', 'axe', 'gun', 'ring', 'medkit', 'chip', 'wing', 'ether', 'vial', 'rain', 'coin', 'scroll', 'star', 'skull'];
const UIC = {};
function uicon(name, small) {
  if (typeof UICON === 'undefined' || !UICON[name]) return null;
  const k = name + (small ? 's' : 'b'); if (UIC[k]) return UIC[k];
  const o = UICON[name][small ? 's' : 'b'], n = o.n, by = unb64(o.d), s = { w: n, h: n, d: new Uint8Array(n * n) };
  for (let i = 0; i < n * n; i++) s.d[i] = i & 1 ? by[i >> 1] & 15 : by[i >> 1] >> 4;
  return (UIC[k] = { s, P: [0, ...o.p.map(hex)] });
}
function drawIcon(name, x, y, small) { const ic = uicon(name, small); if (ic) { draw(ic.s, x, y, ic.P); return true; } return false; }
function itemIcon(id) {
  const d = ITEMS[id]; if (!d) return null;
  if (d.k !== 'use') return { saber: 'saber', lance: 'lance', rail: 'rail', staff: 'staff', claw: 'claw', axe: 'axe', gun: 'gun', ring: 'ring' }[d.k] || 'item';
  return { heal: 'medkit', healall: 'rain', stat: 'chip', level: 'star', mov: 'chip', cure: 'vial', recall: 'wing', mp: 'ether' }[d.fx] || 'item';
}
function drawCursorAt(x, y) { // the pointing gauntlet, bobbing; the old '>' if the sheet is missing
  if (!drawIcon('cursor', x - 3 + ((frame >> 3) & 1), y - 2, true)) text('>', x, y, UI.name);
}

// ---------- the diamond menu (the original's four icons around the unit) ----------
function drawDiamond(D, cxm, cym) {
  panel(cxm - 56, cym - 44, 112, 90);
  D.items.forEach(([k, dx, dy], i) => {
    const x = cxm - 14 + dx * 32, y = cym - 14 + dy * 28, sel = i === D.sel, bob = sel && (frame >> 3) & 1 ? -1 : 0;
    rectF(x - 1, y - 1 + bob, 30, 30, WIN.out); rectF(x, y + bob, 28, 28, sel ? WIN.gold2 : WIN.lo2); rectF(x + 1, y + 1 + bob, 26, 26, sel ? hex('#3a2c10') : hex('#0e1430'));
    if (sel) { rectF(x, y + bob, 28, 1, WIN.gold); rectF(x, y + bob, 1, 28, WIN.gold); }
    if (!drawIcon(k === 'stay' ? 'stay' : k, x + 2, y + 2 + bob)) draw(ICON[k], x + 2, y + 2 + bob, ICONPAL);
  });
  const lab = D.items[D.sel][0].toUpperCase(), lw = lab.length * 6 + 20; panel(cxm - (lw >> 1), cym - 64, lw, 18); ctext(lab, cym - 58, UI.name);
}
// ---------- the map cursor: gold brackets with a dark edge, breathing ----------
function drawMapCursor(x, y) {
  const o = (frame >> 3) & 1, g = WIN.gold, d = WIN.out;
  for (const [ax, ay, sx, sy] of [[x - o, y - o, 1, 1], [x + 15 + o, y - o, -1, 1], [x - o, y + 15 + o, 1, -1], [x + 15 + o, y + 15 + o, -1, -1]]) {
    for (let i = -1; i <= 5; i++) { pset(ax + i * sx, ay - sy, d); pset(ax - sx, ay + i * sy, d); }
    for (let i = 0; i < 5; i++) { pset(ax + i * sx, ay, g); pset(ax, ay + i * sy, g); pset(ax + i * sx, ay + sy, i < 4 ? WIN.gold2 : d); pset(ax + sx, ay + i * sy, i < 4 ? WIN.gold2 : d); }
  }
}
// ---------- the member's own painted battle sprite on the status screen ----------
function drawStatusSprite(r, cx, footY, clipTop) {
  if (typeof hasSheet !== 'function') return;
  const u = { side: 'ally', art: HEROES[r.id].art, cls: r.cls }; if (!hasSheet(u)) return;
  const { s, P } = unitSheet(u, 'idle'), x0 = Math.round(cx - s.w / 2), y0 = footY - s.h;
  for (let j = -3; j <= 3; j++) { const w = Math.round(Math.sqrt(1 - j * j / 10) * s.w * .34); rectA(cx - w, footY - 2 + j, w * 2, 1, BLACK, .35); }
  for (let j = Math.max(0, clipTop - y0); j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.d[j * s.w + i]; if (c) pset(x0 + i, y0 + j, P[c]); }
}
