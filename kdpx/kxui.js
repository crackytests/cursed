'use strict';
// ================= KING OF WARDRAGON PASS (68k-X): the console screen =================
// One full-screen picture at a time, one text box, big type. Everything works from a pad: arrows, A, B (and C to re-read).
// Mouse and the number keys work too, so a choice can be called out loud by its number.
const C = { txt: hex('#fff4dd'), dim: hex('#a8a4a0'), gold: hex('#ffcc55'), gold2: hex('#996622'), ink: hex('#110f1c'), blk: BLACK, cyan: hex('#77eedd'), red: hex('#ff7755'), red2: hex('#882222'), grn: hex('#99ee77'), sel: hex('#994422'), navy: hex('#1a2038'), blue: hex('#335577') };
const OPT = Object.assign({ speed: 1, mute: 0 }, fetchStore('kdpx_opt') || {});
const V = { bg: null, prev: null, k: 1, wave: 0, bust: null, bt: 0, bar: 0, over: null, chips: null, chipT: 0, low: 0, weather: null, card: null, toast: null };
let T = null; const MENUS = []; let NUM = 0;
addEventListener('keydown', e => { if (/^Digit[1-9]$/.test(e.code) && !e.repeat) NUM = +e.code[5]; });

// ---------- type ----------
const gly = (F, ch) => F.g[ch] || F.g['?'];
const txw = (s, f = 'M') => { const F = FONTS[f]; let n = 0; for (const ch of String(s)) n += gly(F, ch)[0]; return n; };
function raw(s, x, y, c, f, k = 1) { // c: a colour, or a function of the glyph row (gradients)
  const F = FONTS[f]; x |= 0; y |= 0;
  for (const ch of String(s)) { const g = gly(F, ch), x0 = x + g[1] * k;
    for (let j = 0; j < F.h; j++) { const r = g[j + 2]; if (!r) continue; const col = typeof c === 'function' ? c(j / F.h) : c;
      for (let i = 0; i < 31; i++) if (r & (1 << (30 - i))) { if (k === 1) pset(x0 + i, y + j, col); else rectF(x0 + i * k, y + j * k, k, k, col); } }
    x += g[0] * k; }
  return x;
}
function tx(s, x, y, c = C.txt, f = 'M') { raw(s, x + 1, y + 1, C.blk, f); return raw(s, x, y, c, f); }
function txo(s, x, y, c = C.txt, f = 'M', k = 1) { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [2, 2], [1, 2]]) raw(s, x + a * k, y + b * k, C.ink, f, k); return raw(s, x, y, c, f, k); } // outlined, for text on a picture
const txc = (s, cx, y, c, f, k = 1) => txo(s, cx - txw(s, f) * k / 2, y, c, f, k);
function wrapF(s, w, f = 'M') { const out = [];
  for (const para of String(s).split('\n')) { let line = ''; for (const wd of para.split(' ')) { const t = line ? line + ' ' + wd : wd; if (line && txw(t, f) > w) { out.push(line); line = wd; } else line = t; } out.push(line); }
  return out; }
const fitF = (s, w, f) => { s = String(s); if (txw(s, f) <= w) return s; while (s && txw(s + '…', f) > w) s = s.slice(0, -1); return s.trimEnd() + '…'; };

// ---------- windows ----------
function half(x, y, w, h, tint = 0x24120c) { // the 68k-X "half-bright" window: the picture shows through at a quarter
  x |= 0; y |= 0; for (let j = Math.max(0, y); j < Math.min(FH, y + h); j++) for (let i = j * FW + Math.max(0, x), e = j * FW + Math.min(FW, x + w); i < e; i++) FB[i] = (((FB[i] >>> 2) & 0x3f3f3f) + tint | 0xff000000) >>> 0; }
function win(x, y, w, h, cap) {
  half(x, y, w, h); frameR(x, y, w, h, C.ink); frameR(x + 1, y + 1, w - 2, h - 2, C.gold); frameR(x + 2, y + 2, w - 4, h - 4, C.gold2);
  if (cap) { const n = txw(cap) + 22; rectF(x + 10, y - 13, n, 25, C.ink); rectF(x + 11, y - 12, n - 2, 23, C.gold2); rectF(x + 12, y - 11, n - 4, 21, C.navy); tx(cap, x + 21, y - 12, C.gold); } }
const box = () => V.low ? { x: 8, y: 420, w: 752, h: 88 } : { x: 8, y: 374, w: 752, h: 132 };

// ---------- pictures ----------
const keyOf = p => /([a-z_]+)\.png$/.exec(p)[1];
function bg(name, o = {}) { if (V.bg !== name) { V.prev = o.cut ? null : V.bg; V.bg = name; V.k = o.cut ? 1 : 0; } V.wave = o.wave || 0; V.weather = o.weather || null; }
function paint(name, k) {
  const p = PIC[name]; if (!p) { if (k >= 1) cls(C.navy); return; }
  const oy = p.h < H ? 34 : 0; if (k >= 1 && p.h < H) cls(C.ink);
  for (let y = 0; y < p.h; y++) { const sh = V.wave ? Math.round(Math.sin(y * .035 + frame * .03) * V.wave + Math.sin(y * .011 - frame * .017) * V.wave) : 0, row = y * p.w, o = (y + oy) * W;
    if (k >= 1 && !sh) FB.set(p.d.subarray(row, row + W), o);
    else for (let x = 0; x < W; x++) if (k >= 1 || bay(x, y) < k) FB[o + x] = p.d[row + clamp(x + sh, 0, W - 1)]; }
}
function weather() { // cheap hardware-sprite style weather over the hold
  const t = frame, w = V.weather; if (!w) return;
  if (w === 'static') for (let i = 0; i < 70; i++) { const s = 2 + hash(i, 1) * 4, x = (hash(i, 2) * 900 + t * s) % 900 - 60, y = 60 + hash(i, 3) * 380 + Math.sin(t * .03 + i) * 6; rectF(x, y, 3 + s * 2, 1, i & 1 ? hex('#ffeebb') : hex('#ddaa77')); }
  if (w === 'signal') for (let i = 0; i < 5; i++) { const x = (hash(i, 4) * 900 + t * .8) % 900 - 40, y = 60 + hash(i, 5) * 80 + Math.sin(t * .02 + i) * 8, f = Math.sin(t * .15 + i * 2) * 3; lineF(x - 5, y - f, x, y, C.ink); lineF(x, y, x + 5, y - f, C.ink); }
  if (w === 'harvest') for (let i = 0; i < 46; i++) { const x = (hash(i, 6) * 768 + Math.sin(t * .01 + i) * 40 + 768) % 768, y = 430 - ((hash(i, 7) * 400 + t * (.2 + hash(i, 8) * .4)) % 400); if ((t + i * 13) % 90 < 60) rectF(x, y, 2, 2, i % 3 ? hex('#ffdd66') : hex('#ffaa33')); }
  if (w === 'frost') for (let i = 0; i < 170; i++) { const s = 1 + hash(i, 9) * 3, x = ((hash(i, 10) * 800 - t * s) % 800 + 800) % 800 - 16, y = (hash(i, 11) * 440 + t * s * .8) % 440; rectF(x, y, s > 2.6 ? 3 : 2, s > 2.6 ? 3 : 1, WHITE); }
  if (w === 'deadair') for (let i = 0; i < 60; i++) { const y = 36 + hash(i, 12) * 110; if ((t + i * 17) % 120 < 70) pset(hash(i, 13) * 768, y, WHITE); if (i < 14) { const yy = 380 - ((hash(i, 14) * 330 + t * .5) % 330); rectF(60 + hash(i, 15) * 650 + Math.sin(t * .02 + i) * 9, yy, 2, 3, C.gold); } }
  for (let i = 0; i < 16; i++) { const a = (t * .7 + i * 9) % 60; if (a < 44) rectF(378 + Math.sin(i * 7 + t * .05) * 7 + a * .7, 82 - a, 3, 3, a < 14 ? hex('#ffee88') : a < 28 ? hex('#ffbb33') : C.cyan); } // sparks off the beacon
}
function drawBust() {
  if (!V.bust) return; const p = PIC['b_' + V.bust]; if (!p) return;
  const e = Math.min(1, V.bt / 12), talk = T && T.who && T.n < T.total && (frame >> 3) & 1; blit(p, W - 14 - p.w + (1 - e) * (1 - e) * 120, box().y + 2 - p.h + (talk ? 2 : 0) + 2, { clip: { x: 0, y: 34, w: W, h: box().y - 32 } }); }
function bust(id) { if (V.bust !== id) { V.bust = id; V.bt = 0; } }
scene = { draw() { if (V.k < 1) { if (V.prev) paint(V.prev, 1); else cls(C.ink); paint(V.bg, V.k); } else paint(V.bg, 1); weather(); drawBust(); if (V.over) V.over(); },
  update() { NUMF = NUM; NUM = 0; V.bt++; V.chipT++; V.k = Math.min(1, V.k + .045); if (V.toast && V.toast.t > 0) V.toast.t--; if (V.card) V.card.t++; if (V.tick) V.tick();
    const s = V.bar && G.sim.state; if (s) for (const [k] of RES) { if (SHOWN[k] === undefined) SHOWN[k] = s[k]; const d = s[k] - SHOWN[k]; if (d) SHOWN[k] += Math.abs(d) < 1 ? d : Math.sign(d) * Math.max(1, Math.abs(d) * .12 | 0); }
    if (T && T.n < T.total) { const was = T.n | 0; T.n = Math.min(T.total, T.n + [1, 2, 6][OPT.speed]); if ((was / 5 | 0) !== (T.n / 5 | 0)) sfx('blip', T.voice); } } };
let NUMF = 0;

// ---------- the bar, the box, the menus ----------
const RES = [['people', 'FOLK'], ['lancers', 'LANCERS'], ['steeds', 'STEEDS'], ['food', 'FOOD'], ['goods', 'GOODS'], ['magic', 'SIGNAL'], ['clanMood', 'MOOD'], ['fame', 'FAME']];
const SHOWN = {}; // the numbers roll toward the truth, so a change is something you see happen
function drawBar(s) {
  rectF(0, 0, W, 34, C.ink); rectF(0, 33, W, 1, C.gold2); rectF(0, 0, 128, 33, hex(KDP_DATA.SEASONS[s.season].color));
  tx(KDP_DATA.SEASONS[s.season].short, 8, 1, WHITE, 'S'); tx('YEAR ' + s.year, 8, 15, C.gold, 'S');
  for (let i = 0; i < s.maxActions; i++) { const on = i < s.actionsLeft, x = 86 + i * 18; raw(on ? '♦' : '◇', x, 5, on ? C.gold : C.ink, 'M'); }
  RES.forEach(([k, n], i) => { const x = 138 + i * 79, v = s[k], now = SHOWN[k] === undefined ? v : SHOWN[k], d = v - now;
    const low = (k === 'food' && v < s.people * .25) || (k === 'clanMood' && v < 32);
    raw(n, x, -1, C.dim, 'S'); tx(Math.round(now), x, 11, d > 0 ? C.grn : d < 0 || low ? C.red : C.txt, 'M'); });
}
function drawText() {
  if (!T) return; const b = box(); win(b.x, b.y, b.w, b.h, T.name); let n = T.n | 0;
  T.lines.forEach((l, i) => { if (n > 0) tx(l.slice(0, n), b.x + 18, b.y + (V.low ? 14 : 12) + i * (V.low ? 22 : 23), T.who ? C.txt : hex('#ddeeff')); n -= l.length; });
  if (T.wait && T.n >= T.total && (frame >> 4) & 1) tx('▼', b.x + b.w - 28, b.y + b.h - 26, C.gold);
}
function drawMenu(m) {
  win(m.x, m.y, m.w, m.h, m.o.cap); let y = m.y + 14 - m.scroll; const top = m.y + 8, bot = m.y + m.h - 6;
  m.rows.forEach((r, i) => { const it = m.items[i];
    if (y >= top - 4 && y + r.h <= bot + 6) { if (i === m.i) { rectF(m.x + 6, y - 2, m.w - 12, r.h - 2, C.sel); rectF(m.x + 6, y - 2, 3, r.h - 2, C.gold); }
      const c = it.dis ? C.dim : it.col || C.txt; if (m.o.num) tx(i + 1, m.x + 14, y, C.gold); r.lines.forEach((l, j) => tx(l, m.x + (m.o.num ? 34 : 16), y + j * 22, c));
      const rt = it.get ? it.get() : it.r; if (it.bar) { const bx = m.x + m.w - 196; rectF(bx, y + 4, 122, 13, C.ink); rectF(bx + 1, y + 5, 120 * it.bar(), 11, i === m.i ? C.gold : C.cyan); }
      if (rt !== undefined && rt !== '') { const s = it.step && i === m.i && !it.bar ? '← ' + rt + ' →' : String(rt); tx(s, m.x + m.w - 16 - txw(s), y, it.rc || (it.dis ? C.dim : C.gold)); } }
    r.y = y; y += r.h; });
  if (m.scroll > 0) tx('▲', m.x + m.w / 2 - 8, m.y - 10, C.gold); if (m.full - m.scroll > m.h) tx('▼', m.x + m.w / 2 - 8, m.y + m.h - 16, C.gold);
}
function drawUI() {
  const s = G.sim && G.sim.state; if (V.bar && s) drawBar(s);
  drawText(); if (V.top) V.top(); for (const m of MENUS) if (!m.hide) drawMenu(m);
  if (V.chips) { let x = 14, y = 48; V.chips.forEach((c, i) => { const w = txw(c.text) + 20; if (x + w > 450) { x = 14; y += 32; } if (V.chipT > i * 6) { const up = Math.max(0, 10 - (V.chipT - i * 6)); rectF(x, y + up, w, 28, C.ink); rectF(x + 1, y + 1 + up, w - 2, 26, c.good ? hex('#225544') : C.red2); tx(c.text, x + 10, y + 2 + up, c.good ? C.grn : hex('#ffbbaa')); } x += w + 6; }); }
  if (V.toast && V.toast.t > 0) { const ls = V.toast.ls, w = Math.max(...ls.map(l => txw(l))) + 40, y = 44 - Math.max(0, 10 - V.toast.t) * 8; win((W - w) / 2, y, w, ls.length * 23 + 16); ls.forEach((l, i) => tx(l, (W - txw(l)) / 2, y + 8 + i * 23, V.toast.bad ? C.red : C.gold)); }
  if (V.card) { const c = V.card, e = Math.min(1, c.t / 14), h = (c.big ? 118 : 104) * e; half(0, 210 - h / 2, W, h); rectF(0, 210 - h / 2, W, 2, C.gold); rectF(0, 210 + h / 2, W, 2, C.gold);
    if (e >= 1) { txc(c.sub, W / 2, 210 - h / 2 + 10, C.cyan, 'M'); const k = c.big ? 2 : 1; txc(c.title, W / 2, c.big ? 192 : 198, g => mix(WHITE, C.gold, g), 'L', k); } }
  if (MOUSE.on) { const x = MOUSE.x | 0, y = MOUSE.y | 0; for (let j = 0; j < 14; j++) { rectF(x, y + j, Math.max(1, j - (j >> 2)) + 1, 1, C.ink); if (j > 1 && j < 13) rectF(x + 1, y + j, Math.max(1, j - (j >> 2)) - 1, 1, WHITE); } }
}

// ---------- talking ----------
const ok = () => pressed.a || MOUSE.click;
function put(s, who) { // set the box text without waiting for a button
  const n = who && G.sim && G.sim.state && G.sim.state.nobles[who]; const lines = Array.isArray(s) ? s : wrapF(s, box().w - 40).slice(0, V.low ? 3 : 5);
  T = { lines, n: 0, total: lines.reduce((a, l) => a + l.length, 0), who, name: n ? n.name : who || null, voice: n ? [n.voice[0], 30] : [620, 60], wait: 0 }; return T; }
function hint(s, name) { put(s || ''); T.n = T.total; T.name = name || null; }
async function say(s, who) {
  const all = wrapF(s, box().w - 40), k = V.low ? 3 : 5; if (who && G.sim.state && G.sim.state.nobles[who]) bust(who);
  for (let p = 0; p < all.length; p += k) { const t = put(all.slice(p, p + k), who); t.wait = 1; await nextFrame();
    while (t.n < t.total) { if (ok() || pressed.b) t.n = t.total; await nextFrame(); }
    while (!(ok() || pressed.b)) await nextFrame(); sfx('tick'); }
  T = null;
}
function toast(s, bad) { V.toast = { ls: wrapF(s, 560), t: 90 + s.length * 1.6, bad }; }
async function card(sub, title, big) { V.card = { sub, title, big, t: 0 }; for (let i = 0; i < 150; i++) { await nextFrame(); if (i > 20 && (ok() || pressed.b)) break; } V.card = null; await nextFrame(); }

// ---------- one menu for everything ----------
// item: { t: label, r: right-hand text, info: box text, dis, why: reason it's greyed out } or, for a dial, { t, get, step(dir), bar, info }.
// o: { cap, x, y, w, num, on(i), lr(dir), start, keep } -> index, or -1 for B
async function menu(items, o = {}) {
  const nw = o.num ? 34 : 16, w = o.w || Math.min(480, Math.max(o.cap ? txw(o.cap) + 50 : 0, ...items.map(it => txw(it.t) + nw + 24 + (it.r !== undefined ? txw(it.r) + 20 : 0) + (it.bar ? 210 : it.get ? 170 : 0))));
  const rows = items.map(it => { const lines = wrapF(it.t, w - nw - 14 - (it.r !== undefined ? txw(it.r) + 12 : it.bar ? 190 : it.get ? 150 : 0)); return { lines, h: lines.length * 22 + 5 }; });
  const full = rows.reduce((a, r) => a + r.h, 0) + 22, x = o.x === undefined ? 14 : o.x, y = o.y || 54, h = Math.min(full, (o.bottom || box().y - 8) - y);
  const m = { items, rows, o, x, y, w, h, full, i: clamp(o.start || 0, 0, items.length - 1), scroll: 0 }; MENUS.push(m);
  const show = () => { let a = 0; for (let i = 0; i < m.i; i++) a += rows[i].h; m.scroll = full <= h ? 0 : clamp(m.scroll, a + rows[m.i].h + 22 - h, a); const it = items[m.i]; if (o.on) o.on(m.i); if (it.info !== undefined) hint(typeof it.info === 'function' ? it.info() : it.info, o.name && o.name(m.i)); };
  const go = i => { m.i = (i + items.length) % items.length; sfx('move'); show(); };
  const turn = d => { const it = items[m.i]; if (it.step) { it.step(d); sfx('tick'); show(); } else if (o.lr) o.lr(d); };
  show(); await nextFrame(); let r;
  for (;;) {
    if (pressed.up) go(m.i - 1); if (pressed.down) go(m.i + 1); if (MOUSE.wheel) go(m.i + MOUSE.wheel);
    if (pressed.left) turn(-1); if (pressed.right) turn(1);
    let pick = pressed.a; if (NUMF && NUMF <= items.length && o.num) { if (m.i !== NUMF - 1) go(NUMF - 1); pick = true; }
    if ((MOUSE.mv || MOUSE.click) && hit(x, y, w, h)) { const k = rows.findIndex(q => MOUSE.y >= q.y - 2 && MOUSE.y < q.y + q.h - 2); if (k >= 0) { if (k !== m.i) go(k); if (MOUSE.click) { if (items[k].step) turn(MOUSE.x < x + w - 100 ? -1 : 1); else pick = true; } } }
    if (pick) { const it = items[m.i]; if (it.dis) { sfx('bad'); toast(it.why || 'Not now.', 1); } else if (!it.step) { sfx('ok'); r = m.i; break; } else turn(1); }
    if ((pressed.b || MOUSE.rclick) && !o.nob) { sfx('tick'); r = -1; break; }
    await nextFrame();
  }
  MENUS.splice(MENUS.indexOf(m), 1); await nextFrame(); return r;
}
const yes = async (a, b, o = {}) => (await menu([{ t: a }, { t: b }], Object.assign({ x: 250, y: 200, bottom: 400 }, o))) === 0;
// arrows move between points on a picture: the nearest one in that direction
function steer(pts, i, dx, dy) { let best = -1, bd = 1e9; const a = pts[i]; pts.forEach((p, k) => { if (k === i) return; const x = p.x - a.x, y = p.y - a.y, f = x * dx + y * dy, s = Math.abs(x * dy - y * dx); if (f > 4 && f + s * 2 < bd) { bd = f + s * 2; best = k; } }); return best < 0 ? i : best; }
const dirs = () => pressed.left ? [-1, 0] : pressed.right ? [1, 0] : pressed.up ? [0, -1] : pressed.down ? [0, 1] : null;
