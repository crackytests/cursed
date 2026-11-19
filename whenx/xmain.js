'use strict';
// ================= WHEN ON EARTH IS SPOOKY GHOST? — 68k-X port (1999, "PC-ENHANCED EDITION") =================
// The game is ../when/wcase.js (shared with the Game Boy cart); this file is the PC screen: a picture window, a face
// window, a status strip, the message window and the command window, all mouse- and keyboard-driven.
loadWM('whenx_meta');
const K = {
  field: hex('#101830'), field2: hex('#182448'), frame: hex('#80a0e0'), frame2: hex('#304880'), cap: hex('#ffe070'),
  txt: hex('#f0f0f0'), dim: hex('#7080b0'), sel: hex('#2040a0'), pink: hex('#ff70b0'), pink2: hex('#802050'), red: hex('#ff4040'),
  paper: hex('#f0e8d0'), ink: hex('#202040'), stamp: hex('#d02020'), grn: hex('#60e090'),
};
const WIN = { pic: { x: 16, y: 40, w: 480, h: 320, cap: 'PICTURE' }, port: { x: 512, y: 40, w: 240, h: 272, cap: 'FACE' },
  stat: { x: 512, y: 328, w: 240, h: 32 }, text: { x: 16, y: 386, w: 560, h: 112, cap: 'MESSAGE' }, cmd: { x: 592, y: 386, w: 160, h: 112, cap: 'COMMAND' } };
const VIEW = { pic: null, port: null, label: '', over: null, tint: 0, faxT: 0 };
const THUMB = {};
let busy = 0, dlg = null, card = null;
const menus = [];
function go(fn) { busy++; return Promise.resolve().then(fn).catch(e => console.error(e)).finally(() => busy--); }

// ---------- music (YM-style FM, same cue names as the Game Boy cart) ----------
const R = (s, n) => Array(n).fill(s).join(' ');
Object.assign(TRACKS, {
  wcase: { bpm: 112, ch: [
    { ins: 'brass', vol: .5, n: 'A4 - C5 - E5 - D#5 - D5 - - - C5 - A4 - - - G4 - A4 - - - - - - - - - - - E5 - G5 - F5 - E5 - D5 - C5 - B4 - G#4 - - - - - A4 - - - E4 - - - A4 - - -' },
    { ins: 'slap', vol: .8, n: 'A2 - C3 - E3 - G3 - F2 - A2 - C3 - E3 - D2 - F2 - A2 - C3 - E2 - G#2 - B2 - E3 - A2 - C3 - E3 - G3 - F2 - A2 - C3 - E3 - D2 - F2 - A2 - C3 - E2 - G#2 - B2 - E3 -' },
    { ins: 'epiano', vol: .3, n: R('- - A3 - - - C4 -', 8) },
    { drum: 1, vol: .5, n: 'k . h . s . h . k . h k s . h o' },
  ] },
  office: { bpm: 92, ch: [
    { ins: 'epiano', vol: .5, n: 'E5 - - - D5 - C5 - B4 - - - A4 - - - C5 - - - B4 - A4 - G#4 - - - - - - - E5 - - - F5 - E5 - D5 - - - C5 - - - B4 - C5 - D5 - E5 - - - - - - - - - - -' },
    { ins: 'bass', vol: .7, n: R('A2 - - - A2 - E2 -', 2) + ' ' + R('F2 - - - F2 - C3 -', 2) + ' ' + R('D2 - - - D2 - A2 -', 2) + ' ' + R('E2 - - - E2 - B2 -', 2) },
    { drum: 1, vol: .35, n: 'k . h . . . h . k . h . . . h h' },
  ] },
  gshow: { bpm: 150, ch: [
    { ins: 'brass', vol: .55, n: 'C5 - C5 - G4 - C5 - D#5 - D5 - C5 - - - A#4 - C5 - - - G4 - - - - - - - C5 - C5 - G4 - C5 - D#5 - F5 - G5 - - - F5 - D#5 - D5 - - - C5 - - - - - - -' },
    { ins: 'slap', vol: .8, n: R('C3 C3 G2 C3', 4) + ' ' + R('A#2 A#2 F2 A#2', 4) + ' ' + R('C3 C3 G2 C3', 4) + ' ' + R('G2 G2 D3 G2', 4) },
    { drum: 1, vol: .6, n: 'k . h k s . h . k k h . s . x .' },
  ] },
  grecep: { bpm: 70, ch: [
    { ins: 'epiano', vol: .55, n: 'G4 - - - B4 - D5 - F#5 - - - E5 - - - D5 - - - B4 - - - A4 - - - - - - - G4 - - - B4 - D5 - G5 - - - F#5 - E5 - D5 - - - - - - - - - - - - - - -' },
    { ins: 'pad', vol: .35, n: R('G3 - - - - - - -', 2) + ' ' + R('E3 - - - - - - -', 2) + ' ' + R('C3 - - - - - - -', 2) + ' ' + R('D3 - - - - - - -', 2) },
    { ins: 'bass', vol: .6, n: R('G2 - - - D3 - - -', 2) + ' ' + R('E2 - - - B2 - - -', 2) + ' ' + R('C2 - - - G2 - - -', 2) + ' ' + R('D2 - - - A2 - - -', 2) },
  ] },
  gend: { bpm: 76, ch: [
    { ins: 'bell', vol: .45, n: 'E5 - - - G5 - - - C6 - - - B5 - - - A5 - - - G5 - - - E5 - - - - - - - F5 - - - A5 - - - D6 - - - C6 - - - B5 - - - G5 - - - C6 - - - - - - -' },
    { ins: 'pad', vol: .35, n: R('C4 - - - - - - -', 2) + ' ' + R('A3 - - - - - - -', 2) + ' ' + R('F3 - - - - - - -', 2) + ' ' + R('G3 - - - - - - -', 2) },
  ] },
  gtitle: { bpm: 128, ch: [
    { ins: 'lead', vol: .55, n: 'E5 - G5 - A5 - - - B5 - A5 - G5 - E5 - D5 - E5 - - - - - G5 - - - E5 - A5 - - - C6 - B5 - A5 - G5 - A5 - - - E5 - - - - - - - - - - - - - - -' },
    { ins: 'slap', vol: .8, n: R('A2 A3 E3 A3', 4) + ' ' + R('F2 F3 C3 F3', 4) + ' ' + R('D2 D3 A2 D3', 4) + ' ' + R('E2 E3 B2 E3', 4) },
    { ins: 'organ', vol: .25, n: R('A4 - - - C5 - - -', 2) + ' ' + R('A4 - - - C5 - - -', 2) + ' ' + R('F4 - - - A4 - - -', 2) + ' ' + R('G#4 - - - B4 - - -', 2) },
    { drum: 1, vol: .6, n: 'k . h . s . h k k . h . s . h h' },
  ] },
});
Object.assign(SFX, {
  alert: () => { note(1320, .08, 'bell', AC.currentTime, sfxBus); note(1760, .14, 'bell', AC.currentTime + .08, sfxBus); },
  ding: () => { note(1047, .3, 'bell', AC.currentTime, sfxBus); note(1568, .5, 'bell', AC.currentTime + .1, sfxBus); },
  dingbad: () => { note(330, .25, 'brass', AC.currentTime, sfxBus); note(311, .5, 'brass', AC.currentTime + .2, sfxBus); },
  caught: () => [523, 659, 784, 1047].forEach((f, i) => note(f, .2, 'brass', AC.currentTime + i * .08, sfxBus)),
  ring: () => { for (let i = 0; i < 4; i++) tone(i & 1 ? 1300 : 1600, .07, { at: AC.currentTime + i * .08, vol: .2 }); },
  static: () => noise(.25, { bp: 2400, vol: .25 }),
});
const VOICE = { LINDA: [420, 30], 'SPOOKY GHOST': [240, 40] };

// ---------- pictures ----------
function makeThumbs() { // the dossier shows small mugshots of whoever still matches
  for (const s of SUSPECTS) { const p = PIC['mug_' + s.id]; if (!p) continue; const w = 64, h = 72, b = newBuf(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) b.d[y * w + x] = p.d[((y * p.h / h) | 0) * p.w + ((x * p.w / w) | 0)] || BLACK;
    THUMB[s.id] = b; }
}
function placeholder(w, label) { rectF(w.x, w.y, w.w, w.h, K.field2); dither(w.x, w.y, w.w, w.h, K.field, .5); ctext(label || '', w.y + w.h / 2 - 8, K.dim, 0, w.x + w.w / 2); }

// ---------- windows ----------
function frame9(w, cap) {
  rectF(w.x - 4, w.y - 4, w.w + 8, w.h + 8, K.frame2); frameR(w.x - 4, w.y - 4, w.w + 8, w.h + 8, K.frame); frameR(w.x - 1, w.y - 1, w.w + 2, w.h + 2, BLACK);
  if (cap) { const t = tw(cap) + 12; rectF(w.x - 4, w.y - 24, t, 20, K.frame2); frameR(w.x - 4, w.y - 24, t, 20, K.frame); text(cap, w.x + 2, w.y - 22, K.cap); }
}
function drawField() { cls(K.field); for (let y = 24; y < H; y += 4) dither(0, y, W, 1, K.field2, .5); }
function drawTop() {
  rectF(0, 0, W, 22, BLACK); rectF(0, 22, W, 1, K.frame);
  let x = text('WHEN ON EARTH IS SPOOKY GHOST?', 8, 3, K.cap); x = text(' ◆ ', x, 3, K.frame2);
  text(VIEW.label, x, 3, K.txt);
  const r = RANKS[rankOf()] + ' ' + (WMETA.name || ''); text(r, W - tw(r) - 8, 3, K.dim);
}
function drawPic() {
  const w = WIN.pic; frame9(w, CS && CS.at && VIEW.pic === 'bg_' + CS.at ? PLACE[CS.at].when : 'PICTURE');
  const p = VIEW.pic && PIC[VIEW.pic];
  if (p) blit(p, w.x, w.y, { clip: w }); else placeholder(w, VIEW.pic ? VIEW.pic.replace(/^bg_/, '').toUpperCase() : '');
  if (VIEW.tint) dither(w.x, w.y, w.w, w.h, K.red, .18);
  if (VIEW.over) VIEW.over(w);
}
function drawPort() {
  const w = WIN.port;
  if (VIEW.port) { frame9(w, VIEW.portCap || 'FACE'); const p = PIC[VIEW.port]; if (p) blit(p, w.x, w.y, { clip: w }); else placeholder(w, VIEW.port.toUpperCase()); return; }
  frame9(w, 'CASE'); rectF(w.x, w.y, w.w, w.h, BLACK);
  if (!CS) return;
  // the agency clock: a real dial, because the box art promised one
  const cx = w.x + 120, cy = w.y + 92, h = CS.h % 12 + (frame % 60) / 3600;
  for (let r = 64; r >= 60; r--) for (let a = 0; a < 6.283; a += .01) pset(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .89, r > 62 ? K.frame : K.frame2);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 - 1.571; rectF(cx + Math.cos(a) * 52 - 2, cy + Math.sin(a) * 46 - 2, 4, 4, K.cap); }
  const hand = (a, l, c) => { for (let k = 0; k < l; k++) rectF(cx + Math.cos(a) * k - 1, cy + Math.sin(a) * k * .89 - 1, 3, 3, c); };
  hand(h / 12 * 6.283 - 1.571, 30, K.txt); hand((CS.h % 1) * 6.283 - 1.571 + frame * .002, 46, K.dim);
  ctext(clockStr(CS.h), w.y + 170, K.txt, 0, cx); ctext('DUE: ' + (CS.due >= 168 ? 'NEXT ' : '') + clockStr(CS.due), w.y + 190, K.dim, 0, cx); if (CS.twist) ctext(CS.twist.tag, w.y + 8, K.red, 0, cx);
  const left = CS.due - CS.h; ctext(left + ' HOURS LEFT', w.y + 210, left < 24 ? K.red : K.grn, 0, cx);
  if (CS.warrant) { rectF(w.x + 24, w.y + 236, 192, 26, K.stamp); ctext('WARRANT SIGNED', w.y + 241, WHITE, 0, cx); }
  else ctext('NO WARRANT', w.y + 241, K.dim, 0, cx);
}
function drawStat() {
  const w = WIN.stat; rectF(w.x - 4, w.y - 4, w.w + 8, w.h + 8, K.frame2); frameR(w.x - 4, w.y - 4, w.w + 8, w.h + 8, K.frame); rectF(w.x, w.y, w.w, w.h, BLACK);
  if (CS) { let it = CS.item; while (tw('LOOT: ' + it) > w.w - 12) it = it.slice(0, -2) + '…'; text('LOOT: ' + it, w.x + 6, w.y + 8, K.cap); }
  else text('SOLVED ' + WMETA.solved + '   SHELF ' + WMETA.loot.length + '/' + ITEMS.length, w.x + 6, w.y + 8, K.dim);
}
function drawText() {
  const w = WIN.text; frame9(w, dlg && dlg.who ? dlg.who : 'MESSAGE'); rectF(w.x, w.y, w.w, w.h, BLACK);
  if (!dlg) return;
  let n = dlg.n | 0;
  dlg.lines.forEach((l, i) => { const s = [...l].slice(0, Math.max(0, n)).join(''); text(s, w.x + 12, w.y + 10 + i * 20, dlg.who ? K.txt : hex('#a0d8ff')); n -= [...l].length; });
  if (dlg.arrow && (frame >> 4) & 1) text('▼', w.x + w.w - 22, w.y + w.h - 22, K.cap);
}
const CMDS = ['INVESTIGATE', 'TRAVEL', 'DOSSIER', 'NOTES'];
function drawCmd() {
  const w = WIN.cmd; frame9(w, 'COMMAND'); rectF(w.x, w.y, w.w, w.h, BLACK);
  const m = menus.find(m => m.o.cmd);
  CMDS.forEach((c, i) => { const y = w.y + 8 + i * 25; if (m && m.i === i) rectF(w.x + 4, y - 2, w.w - 8, 22, K.sel); text(c, w.x + 14, y + 1, m ? K.txt : K.dim); });
}
function menuRect(m) {
  const wd = Math.max(...m.opts.map(s => tw(s))) + 44, hh = m.opts.length * 22 + 14;
  const x = m.o.side ? WIN.pic.x + WIN.pic.w - wd - 8 : WIN.pic.x + 10, y = Math.max(30, Math.min(WIN.text.y - hh - 12, WIN.pic.y + 10));
  return { x, y, w: wd, h: hh };
}
function drawMenus() {
  for (const m of menus) {
    if (m.o.cmd) continue;
    const r = menuRect(m); rectF(r.x + 6, r.y + 6, r.w, r.h, hex('#000000')); rectF(r.x, r.y, r.w, r.h, hex('#101830')); frameR(r.x, r.y, r.w, r.h, K.frame); frameR(r.x + 2, r.y + 2, r.w - 4, r.h - 4, K.frame2);
    m.opts.forEach((s, i) => { const y = r.y + 8 + i * 22; if (i === m.i) rectF(r.x + 6, y - 2, r.w - 12, 22, K.sel); text(i === m.i ? '▶' : ' ', r.x + 10, y + 1, K.cap); text(s, r.x + 28, y + 1, i === m.i ? WHITE : K.txt); });
  }
}
function drawCard() {
  if (!card) return;
  cls(card.pal === 'red' ? hex('#300810') : BLACK);
  const y0 = (H - card.lines.length * 28) / 2;
  card.lines.forEach((l, i) => l && ctext(l, y0 + i * 28, card.pal === 'red' ? hex('#ff9090') : K.txt));
}
function drawPointer() { if (!MOUSE.on) return; const x = MOUSE.x | 0, y = MOUSE.y | 0; for (let j = 0; j < 12; j++) { rectF(x, y + j, Math.max(1, j - (j >> 2)), 1, WHITE); pset(x + Math.max(1, j - (j >> 2)), y + j, BLACK); } }
function drawUI() {
  if (scene && scene.full) { if (scene.drawFull) scene.drawFull(); drawCard(); drawPointer(); return; }
  drawField(); drawTop(); drawPic(); drawPort(); drawStat(); drawText(); drawCmd(); drawMenus(); drawCard(); drawPointer();
}
scene = { draw() {} }; // everything is windows; drawUI paints them

// ---------- dialogue / menus (the shared game calls these) ----------
async function waitBtn() { await nextFrame(); while (!(pressed.a || pressed.b || MOUSE.click)) await nextFrame(); }
let SAYQ = Promise.resolve();
function say(s, who, o = {}) { const p = SAYQ.then(() => say1(s, who, o)); SAYQ = p.catch(() => {}); return p; }
async function say1(s, who, o) {
  if (who === 'LINDA') { VIEW.port = 'linda'; VIEW.portCap = 'CEO LINDA'; }
  if (who === 'SPOOKY GHOST') { VIEW.port = 'mug_prime'; VIEW.portCap = 'SPOOKY GHOST'; }
  const lines = wrapT(String(s), WIN.text.w - 30), v = VOICE[who] || [700, 160];
  for (let p = 0; p < lines.length; p += 5) {
    const pg = lines.slice(p, p + 5), total = pg.reduce((n, l) => n + [...l].length, 0);
    const d = dlg = { who, lines: pg, n: 0, arrow: 0 };
    await nextFrame();
    while (d.n < total) {
      if (pressed.a || pressed.b || MOUSE.click) { d.n = total; break; }
      const was = d.n | 0; d.n += 1.2;
      if ((d.n | 0) !== was && was % 3 === 0) sfx('blip', v);
      await nextFrame();
    }
    if (!o.keep || p + 5 < lines.length) { d.arrow = 1; await waitBtn(); sfx('tick'); }
  }
  if (!o.keep) dlg = null;
}
async function choose(opts, o = {}) {
  const m = { opts, i: 0, o };
  menus.push(m);
  await nextFrame();
  for (;;) {
    if (pressed.up) { m.i = (m.i + opts.length - 1) % opts.length; sfx('move'); }
    if (pressed.down) { m.i = (m.i + 1) % opts.length; sfx('move'); }
    if (MOUSE.wheel) { m.i = (m.i + opts.length + Math.sign(MOUSE.wheel)) % opts.length; sfx('move'); }
    let picked = pressed.a;
    // the mouse: hover moves the cursor, a click picks, a right click backs out
    const r = o.cmd ? { x: WIN.cmd.x, y: WIN.cmd.y + 6, w: WIN.cmd.w, h: opts.length * 25, step: 25 } : Object.assign(menuRect(m), { step: 22 });
    if (MOUSE.mv || MOUSE.click) { const k = Math.floor((MOUSE.y - r.y - (o.cmd ? 0 : 6)) / r.step); if (MOUSE.x >= r.x && MOUSE.x < r.x + r.w && k >= 0 && k < opts.length) { if (k !== m.i) sfx('move'); m.i = k; if (MOUSE.click) picked = true; } }
    if (picked) { sfx('ok'); break; }
    if ((pressed.b || MOUSE.rclick) && o.cancel) { m.i = -1; sfx('tick'); break; }
    await nextFrame();
  }
  menus.splice(menus.indexOf(m), 1);
  return m.i;
}
async function ask(q, who, opts) { await say(q, who, { keep: 1 }); const r = await choose(opts); dlg = null; return r; }
async function showCard(lines, t, o = {}) { card = Object.assign({ lines }, o); if (t) { for (let i = 0; i < t; i++) { if (i > 30 && (pressed.a || MOUSE.click)) break; await nextFrame(); } } else await waitBtn(); card = null; }

// ---------- the screens the shared game asks for ----------
const sheet = (w, fn) => { rectF(w.x + 20, w.y + 16, w.w - 40, w.h - 32, K.paper); frameR(w.x + 20, w.y + 16, w.w - 40, w.h - 32, K.ink); fn(w.x + 34, w.y + 28); };
const UI = {
  pos: { dossier: {}, trait: { side: 1 }, files: {}, travel: {}, witness: {}, signin: {}, next: {}, ending: {} },
  dark() { post.fade = 0; },
  place(p) { VIEW.pic = 'bg_' + p.id; VIEW.port = null; VIEW.over = null; VIEW.tint = 0; VIEW.label = p.name + ', ' + p.when; },
  async arrive(p, dark) { if (dark) post.fade = 1; UI.place(p); music('wcase'); await fadeIn(.06); },
  dossier(cnt) {
    VIEW.over = w => {
      rectF(w.x, w.y, w.w, w.h, K.paper); dither(w.x, w.y, w.w, w.h, hex('#e0d8c0'), .3);
      const ms = matches(CS.sel);
      text('MATCHES: ' + ms.length + (ms.length === 1 ? '  — SEND IT TO LINDA' : ''), w.x + 240, w.y + 8, ms.length === 1 ? K.stamp : K.ink);
      ms.slice(0, 15).forEach((s, i) => { const x = w.x + 248 + (i % 3) * 76, y = w.y + 32 + ((i / 3) | 0) * 56;
        if (THUMB[s.id]) blit(THUMB[s.id], x, y, { sx: 0, sy: 0, sw: 64, sh: 50 }); else rectF(x, y, 64, 50, K.dim); frameR(x - 1, y - 1, 66, 52, K.ink); });
      if (CS.warrant) { rectF(w.x + 248, w.y + w.h - 34, 220, 26, K.stamp); text('SIGNED: ' + SUS[CS.warrant].name, w.x + 256, w.y + w.h - 29, WHITE); }
    };
    VIEW.port = null;
  },
  files() { VIEW.over = w => { rectF(w.x, w.y, w.w, w.h, K.paper); text('THE FILES (' + SUSPECTS.length + ' GHOSTS ON RECORD)', w.x + 250, w.y + 8, K.ink); }; },
  file(s) {
    VIEW.port = 'mug_' + s.id; VIEW.portCap = s.name;
    VIEW.over = w => sheet(w, (x, y) => { text('PRETEND CO. AGENCY — SUSPECT FILE', x, y, K.ink); text(s.name, x, y + 26, K.stamp); TRAITS.forEach((t, k) => { text(t.name, x, y + 60 + k * 26, K.dim); text(s.t[k], x + 110, y + 60 + k * 26, K.ink); }); });
  },
  async fax(p) {
    music(null); sfx('ring'); VIEW.port = null; VIEW.label = 'NOW FAXING ' + (WMETA.name || 'AGENT') + ' TO ' + p.name;
    VIEW.pic = 'fax'; let t = 0;
    VIEW.over = w => { t++; for (let i = 0; i < 6; i++) { const y = w.y + ((t * 7 + i * 53) % w.h); rectF(w.x, y, w.w, 2, i & 1 ? K.txt : K.frame); }
      rectF(w.x + 60, w.y + w.h - 70, w.w - 120, 50, BLACK); frameR(w.x + 60, w.y + w.h - 70, w.w - 120, 50, K.frame);
      ctext(p.name, w.y + w.h - 64, K.cap, 0, w.x + w.w / 2); ctext(p.when, w.y + w.h - 42, K.txt, 0, w.x + w.w / 2); };
    for (let i = 0; i < 5; i++) { sfx('static'); await wait(16); }
    post.flash = .8; await wait(10);
    VIEW.over = null; music('wcase');
  },
  capture(p, s) { music('gshow'); VIEW.port = 'mug_' + s.id; VIEW.portCap = s.name; VIEW.tint = 1; post.flash = .6; post.shake = 3; go(async () => { await wait(24); post.shake = 0; }); },
  lounge(p, s) { VIEW.pic = 'lounge_ghost'; VIEW.port = 'mug_prime'; VIEW.portCap = 'SPOOKY GHOST'; VIEW.tint = 0; VIEW.over = null; },
  office(o = {}) { VIEW.pic = 'office'; VIEW.port = 'linda'; VIEW.portCap = 'CEO LINDA'; VIEW.over = null; VIEW.tint = 0; VIEW.label = 'PRETEND CO. AGENCY — 43RD FLOOR';
    if (o.photo === 'up') VIEW.over = w => { rectF(w.x + 300, w.y + 230, 40, 30, K.paper); frameR(w.x + 300, w.y + 230, 40, 30, BLACK); rectF(w.x + 306, w.y + 236, 28, 18, K.dim); }; },
  async card(lines, t, pal) { post.fade = 0; await showCard(lines, t, { pal }); },
  nameEntry,
};

// ---------- sign in: a real keyboard, finally ----------
async function nameEntry() {
  let name = '', done = false;
  const onKey = e => { if (e.key === 'Enter') done = true; else if (e.key === 'Backspace') name = name.slice(0, -1); else if (/^[a-zA-Z0-9 .\-]$/.test(e.key) && name.length < 12) name += e.key.toUpperCase(); };
  addEventListener('keydown', onKey);
  VIEW.over = w => sheet(w, (x, y) => { text('PRETEND CO. AGENCY — AGENT SIGN-IN', x, y, K.ink); text('TYPE YOUR NAME, THEN PRESS RETURN.', x, y + 40, K.dim);
    rectF(x, y + 80, 300, 30, WHITE); frameR(x, y + 80, 300, 30, K.ink); text(name + ((frame >> 4) & 1 ? '_' : ''), x + 8, y + 87, K.ink);
    text('(THE GAME BOY VERSION MADE YOU USE ARROWS.)', x, y + 130, K.dim); text('(WE HEARD YOU.)', x, y + 150, K.dim); });
  dlg = null;
  while (!done && !(pressed.a && !name)) await nextFrame();
  removeEventListener('keydown', onKey);
  VIEW.over = null; sfx('ok');
  return name.trim() || 'AGENT ' + (100 + rnd(900));
}

// ---------- boot / title ----------
async function boot() {
  fit(); requestAnimationFrame(loop);
  scene = { full: 1 }; card = { lines: ['68k-X', '', 'CLICK OR PRESS ANY KEY'] };
  while (!anyKey) await nextFrame();
  card = null;
  if (typeof Image !== 'undefined') { await loadPics(); makeThumbs(); }
  WMETA.boots++; saveWM();
  card = { lines: ['PRETEND CO.', '', 'PRESENTS'] }; sfx('ding'); await wait(90); card = null;
  title();
}
function title() {
  music('gtitle'); card = null;
  scene = { full: 1,
    update() { if (!busy && (pressed.a || MOUSE.click)) { sfx('ok'); go(async () => { scene = { draw() {} }; UI.office(); VIEW.label = 'SIGN IN'; if (await signIn()) await careerLoop(); post.fade = 0; title(); }); } },
    drawFull() {
      if (PIC.title) blit(PIC.title, 0, 0); else cls(K.field);
      darken(0, 0, W, 150, .45);
      bigText('WHEN ON EARTH IS', (W - tw('WHEN ON EARTH IS') * 2) / 2 | 0, 18, K.cap, 2, BLACK);
      bigText('SPOOKY GHOST?', (W - tw('SPOOKY GHOST?') * 3) / 2 | 0, 58, WHITE, 3, BLACK);
      ctext('スプーキー・ゴーストは いつ どこに？', 124, K.pink, BLACK);
      rectF(0, H - 64, W, 64, BLACK);
      if (!busy && (frame >> 5) & 1) ctext(WMETA.done ? 'HE IS STILL OUT THERE — CLICK TO START' : 'CLICK OR PRESS RETURN', H - 56, K.txt);
      ctext('PC-ENHANCED EDITION  ·  ' + PLACES.length + ' ERAS  ·  ' + SUSPECTS.length + ' GHOSTS  ·  FM SOUND        (C)1999 PRETEND CO.', H - 30, K.dim);
    } };
}
boot();
