'use strict';
// ================= GATEBOX: LIFE IN THE UNDERCITY — 68k-X PALETTE, WIDGETS, BLITTER & FM AUDIO =================

const C = {};
for (const [k, v] of Object.entries({
  blk:  '#000000',
  ink:  '#080a0e',
  pnl:  '#10141c',
  pnl2: '#1a2230',
  pnl3: '#243040',
  fr:   '#405060',
  fr2:  '#788c9c',
  bone: '#e8e4d4',
  wht:  '#f0f0f0',
  dim:  '#8894a0',
  gry:  '#505860',
  amb:  '#f0a030',
  org:  '#f06820',
  hi:   '#ffe070',
  grn:  '#48e888',
  dgrn: '#184028',
  cyn:  '#40d8d0',
  blu:  '#5898f0',
  red:  '#e84040',
  dred: '#481418',
  mag:  '#e858a8',
  pur:  '#9870d8',
})) C[k] = hex(v);

const hx = h => hex(h);

let HOT = [];
let KP = {};
let CHARQ = [];
addEventListener('keydown', e => {
  KP[e.code] = 1;
  if (e.key && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) CHARQ.push(e.key);
});

function clearHot() { HOT = []; }

function panel(x, y, w, h, c = C.pnl, border = C.fr2) {
  rectF(x, y, w, h, c);
  frameR(x, y, w, h, border);
  frameR(x + 1, y + 1, w - 2, h - 2, C.blk);
  frameR(x + 2, y + 2, w - 4, h - 4, C.fr);
  // Corner rivets for Nirasawa/Otomo industrial hardware feel
  pset(x + 3, y + 3, border);
  pset(x + w - 4, y + 3, border);
  pset(x + 3, y + h - 4, border);
  pset(x + w - 4, y + h - 4, border);
}

function ditherPanel(x, y, w, h, c = C.ink, lvl = 0.78, border = C.fr2) {
  dither(x, y, w, h, c, lvl);
  frameR(x, y, w, h, border);
  frameR(x + 1, y + 1, w - 2, h - 2, C.blk);
  frameR(x + 2, y + 2, w - 4, h - 4, C.fr);
}

function btn(x, y, w, h, label, fn, o = {}) {
  const dis = !!o.dis;
  const on = !dis && hit(x, y, w, h);
  const bg = dis ? C.ink : on ? (o.hbg || C.pnl3) : o.sel ? C.pnl2 : (o.bg || C.pnl);
  const br = dis ? C.gry : (on || o.sel) ? (o.hbr || C.amb) : (o.br || C.fr2);
  rectF(x, y, w, h, bg);
  frameR(x, y, w, h, br);
  if (!dis && (on || o.sel)) frameR(x + 1, y + 1, w - 2, h - 2, C.org);
  else frameR(x + 1, y + 1, w - 2, h - 2, C.blk);
  const col = dis ? C.gry : (on ? C.hi : (o.col || C.bone));
  if (o.align === 'left') text(label, x + 8, y + ((h - 16) >> 1), col, C.blk);
  else ctext(label, y + ((h - 16) >> 1), col, C.blk, x + (w >> 1));
  if (o.badge) text(o.badge, x + w - tw(o.badge) - 6, y + ((h - 16) >> 1), dis ? C.gry : (o.badgeCol || C.amb), C.blk);
  if (!dis) HOT.push({ x, y, w, h, fn });
}

function addHot(x, y, w, h, fn) {
  HOT.push({ x, y, w, h, fn });
}

function processClicks() {
  if (!MOUSE.click) return false;
  for (let i = HOT.length - 1; i >= 0; i--) {
    const b = HOT[i];
    if (MOUSE.x >= b.x && MOUSE.x < b.x + b.w && MOUSE.y >= b.y && MOUSE.y < b.y + b.h) {
      gbsfx('tick');
      b.fn();
      return true;
    }
  }
  return false;
}

function bar(x, y, w, h, v, col, back = C.ink) {
  rectF(x, y, w, h, back);
  const fw = Math.round(w * clamp(v, 0, 1));
  if (fw > 0) rectF(x, y, fw, h, col);
  frameR(x, y, w, h, C.gry);
}

function truncText(s, maxPx) {
  s = String(s || '');
  if (tw(s) <= maxPx) return s;
  while (s.length > 1 && tw(s + '..') > maxPx) s = s.slice(0, -1);
  return s + '..';
}

function drawWrapped(s, x, y, maxPx, maxLines, col = C.bone, sh = C.blk, lh = 18) {
  const lines = wrapT(s, maxPx);
  const n = Math.min(lines.length, maxLines);
  for (let i = 0; i < n; i++) {
    let ln = lines[i];
    if (i === n - 1 && lines.length > n) ln = truncText(ln, maxPx);
    text(ln, x, y + i * lh, col, sh);
  }
  return n;
}

// ---- Extended Sprite & Portrait Blitter ----
function blitEx(b, x, y, o = {}) {
  if (!b) return;
  x |= 0; y |= 0;
  const sx = o.sx | 0, sy = o.sy | 0, sw = o.sw || b.w, sh = o.sh || b.h, c = o.clip;
  const X0 = c ? Math.max(0, c.x) : 0, Y0 = c ? Math.max(0, c.y) : 0;
  const X1 = c ? Math.min(FW, c.x + c.w) : FW, Y1 = c ? Math.min(FH, c.y + c.h) : FH;
  for (let j = 0; j < sh; j++) {
    const yy = y + j;
    if (yy < Y0 || yy >= Y1) continue;
    const row = (sy + j) * b.w;
    for (let i = 0; i < sw; i++) {
      const xx = x + i;
      if (xx < X0 || xx >= X1) continue;
      let v = b.d[row + (o.flip ? sx + sw - 1 - i : sx + i)];
      if (!v) continue;
      if (o.flash) v = mix(v, C.wht, 0.72);
      else if (o.dim) v = mix(v, C.blk, 0.55);
      else if (o.shade) v = mix(v, C.ink, 0.8);
      FB[yy * FW + xx] = v;
    }
  }
}

function drawPortrait(id, x, y, o = {}) {
  const key = (o.small ? 'pt_' : 'p_') + id;
  const p = PIC[key] || PIC['p_' + id];
  if (p) {
    blitEx(p, x, y, o);
    return true;
  }
  // Clean 68k-X fallback silhouette if gbimg.js is not loaded
  const w = o.small ? 52 : 168, h = o.small ? 64 : 212;
  rectF(x + 4, y + 4, w - 8, h - 8, C.pnl2);
  frameR(x + 4, y + 4, w - 8, h - 8, C.fr2);
  ctext(String(id || '?').slice(0, 6).toUpperCase(), y + (h >> 1) - 8, C.amb, C.blk, x + (w >> 1));
  return false;
}

// ---- Painted 768x512 16-color Background + Ambient Undercity Pixel FX ----
function drawBG(bgKey, t = 0) {
  const pic = PIC[bgKey] || PIC['bg_' + bgKey] || PIC[CG_FALLBACK[bgKey]];
  if (pic) {
    blit(pic, 0, 0);
  } else {
    gradV(0, 0, W, H, C.ink, C.pnl2, 10);
  }

  // Subtle 68k-X live atmospheric particles layered cleanly over the dithered art
  if (bgKey === 'bg_baja' || bgKey === 'cg_heist' || bgKey === 'cg_alley') {
    // Diagonal cyberpunk rain streaks
    for (let i = 0; i < 28; i++) {
      const rx = ((hash(i, 11) * W + t * 1.4) % W + W) % W | 0;
      const ry = ((hash(i, 23) * H + t * 5.2) % H + H) % H | 0;
      const col = i % 3 === 0 ? C.cyn : C.fr2;
      pset(rx, ry, col);
      pset(rx - 1, ry + 2, col);
      pset(rx - 2, ry + 4, C.gry);
    }
  } else if (bgKey === 'bg_foundry' || bgKey === 'cg_riot') {
    // Rising orange welding / barricade embers
    for (let i = 0; i < 24; i++) {
      const rx = (hash(i, 7) * W + Math.sin(t * 0.04 + i) * 14) | 0;
      const ry = ((hash(i, 19) * H - t * (0.9 + hash(i, 3) * 1.2)) % H + H) % H | 0;
      const col = i & 1 ? C.hi : C.org;
      pset(rx, ry, col);
      if (i % 4 === 0) pset(rx + 1, ry, C.amb);
    }
  } else if (bgKey === 'bg_vault' || bgKey === 'bg_pods' || bgKey === 'cg_awakening') {
    // Drifting conduit static & cryogenic motes
    for (let i = 0; i < 22; i++) {
      const rx = (hash(i, 5) * W + Math.sin(t * 0.025 + i * 2) * 12) | 0;
      const ry = ((hash(i, 13) * H - t * (0.4 + hash(i, 2) * 0.6)) % H + H) % H | 0;
      const col = bgKey === 'bg_vault' ? (i % 5 === 0 ? C.red : C.grn) : C.cyn;
      pset(rx, ry, col);
    }
  } else if (bgKey === 'bg_title' || bgKey === 'bg_mall') {
    // Rising sodium steam motes
    for (let i = 0; i < 18; i++) {
      const rx = (hash(i, 31) * W + Math.sin(t * 0.02 + i) * 10) | 0;
      const ry = ((hash(i, 41) * H - t * 0.5) % H + H) % H | 0;
      pset(rx, ry, i % 3 === 0 ? C.amb : C.dim);
    }
  }
}

// ---- Sound Effects & 6 Original X68000 FM Synth Tracks ----
FM_TONE = { low: 2.5, high: -1.5, lp: 9200, room: 0.16, gain: 0.92 };

const GBFX = {
  tick:   () => note(1560, 0.03, 'pluck', AC.currentTime, sfxBus),
  ok:     () => { note(880, 0.06, 'bell', AC.currentTime, sfxBus); note(1320, 0.11, 'bell', AC.currentTime + 0.055, sfxBus); },
  deny:   () => { note(165, 0.08, 'bass', AC.currentTime, sfxBus); note(130, 0.12, 'bass', AC.currentTime + 0.07, sfxBus); },
  coin:   () => { note(1046, 0.05, 'bell', AC.currentTime, sfxBus); note(1568, 0.12, 'bell', AC.currentTime + 0.05, sfxBus); },
  travel: () => { noise(0.18, { bp: 700, vol: 0.25 }); tone(180, 0.16, { type: 'triangle', slide: 1.5, vol: 0.2 }); },
  hit:    () => { tone(160, 0.09, { type: 'sawtooth', slide: 0.35, vol: 0.3 }); noise(0.1, { lp: 900, vol: 0.35 }); },
  shock:  () => { for (let i = 0; i < 4; i++) tone(420 + i * 260, 0.04, { type: 'square', vol: 0.22, delay: i * 0.03 }); noise(0.16, { bp: 2200, vol: 0.3 }); },
  heart:  () => { note(659, 0.08, 'epiano', AC.currentTime, sfxBus); note(880, 0.08, 'epiano', AC.currentTime + 0.07, sfxBus); note(1046, 0.16, 'epiano', AC.currentTime + 0.14, sfxBus); },
  alarm:  () => { tone(587, 0.12, { type: 'square', vol: 0.22 }); tone(440, 0.15, { type: 'square', vol: 0.22, delay: 0.13 }); },
  day:    () => { note(440, 0.06, 'epiano', AC.currentTime, sfxBus); note(523, 0.08, 'epiano', AC.currentTime + 0.06, sfxBus); },
};

function gbsfx(k) {
  if (typeof AC !== 'undefined' && AC && GBFX[k]) GBFX[k]();
}

const SQS = s => s.replace(/\s+/g, ' ').trim();
// All tracks use exact 32-step loops across every channel with consonant minor-pentatonic / Dorian voicings.
Object.assign(TRACKS, {
  title: {
    bpm: 90,
    ch: [
      { ins: 'bass',   vol: 0.85, n: SQS('D2 . . D2 . . A1 . D2 . . D2 . . C2 . A#1 . . A#1 . . F2 . A1 . . A1 . . E2 .') },
      { ins: 'pad',    vol: 0.32, n: SQS('D3 - - - - - - - F3 - - - - - - - D3 - - - - - - - A3 - - - - - - -') },
      { ins: 'bell',   vol: 0.36, n: SQS('A4 . . . F4 . . . D5 . . . C5 . . . A#4 . . . F4 . . . A4 . . . E4 . . .') },
      { drum: 1,       vol: 0.55, n: SQS('k . . . . . h . s . . . . . h . k . . . . . h . s . . . . . h h') },
    ],
  },
  undercity: {
    bpm: 102,
    ch: [
      { ins: 'bass',   vol: 0.82, n: SQS('E2 . E2 . G2 . . E2 A2 . A2 . G2 . E2 . C2 . C2 . G2 . . C2 B1 . B1 . D2 . E2 .') },
      { ins: 'epiano', vol: 0.40, n: SQS('E4 . . G4 . . B4 . A4 . . G4 . . E4 . G4 . . E4 . . C4 . D4 . . B3 . . . .') },
      { ins: 'pad',    vol: 0.24, n: SQS('B3 - - - - - - - C4 - - - - - - - G3 - - - - - - - B3 - - - - - - -') },
      { drum: 1,       vol: 0.58, n: SQS('k . h . s . h . k . h k s . h . k . h . s . h . k . h k s . h h') },
    ],
  },
  vault: {
    bpm: 84,
    ch: [
      { ins: 'bass',   vol: 0.72, n: SQS('A1 - - - . . E2 . A1 - - - . . G2 . F1 - - - . . C2 . E1 - - - . . B1 .') },
      { ins: 'pad',    vol: 0.34, n: SQS('E3 - - - - - - - A3 - - - - - - - C3 - - - - - - - E3 - - - - - - -') },
      { ins: 'bell',   vol: 0.32, n: SQS('E5 . . . . . C5 . A4 . . . . . . . F5 . . . . . C5 . B4 . . . . . . .') },
      { drum: 1,       vol: 0.32, n: SQS('k . . . h . . . . . . . h . . . k . . . h . . . s . . . h . . .') },
    ],
  },
  spire: {
    bpm: 110,
    ch: [
      { ins: 'slap',   vol: 0.72, n: SQS('C2 . C2 . G2 . . C2 D#2 . D#2 . G2 . . D#2 F2 . F2 . C3 . . F2 G2 . G2 . D2 . G2 .') },
      { ins: 'brass',  vol: 0.36, n: SQS('G4 - - . C5 - - . A#4 - - . G4 - - . F4 - - . G4 - - . D4 - - . G4 - - .') },
      { ins: 'epiano', vol: 0.28, n: SQS('C4 . G4 . D#4 . G4 . D#4 . G4 . A#4 . G4 . F4 . C5 . G#4 . C5 . G4 . D5 . B4 . G4 .') },
      { drum: 1,       vol: 0.52, n: SQS('k . h . s . h . k . h . s . h h k . h . s . h . k . h k s . h .') },
    ],
  },
  combat: {
    bpm: 136,
    ch: [
      { ins: 'bass',   vol: 0.90, n: SQS('E2 E2 . E2 G2 . E2 . A2 A2 . A2 G2 . E2 . C2 C2 . C2 D2 . D2 . B1 B1 . B1 D2 . E2 .') },
      { ins: 'brass',  vol: 0.44, n: SQS('E4 - . E4 G4 - . . A4 - . G4 E4 - . . C4 - . D4 E4 - G4 . B4 - . A4 G4 - E4 .') },
      { ins: 'lead',   vol: 0.34, n: SQS('B4 . E5 . B4 . G4 . A4 . C5 . B4 . G4 . G4 . C5 . A4 . D5 . B4 . G4 . E4 . G4 .') },
      { drum: 1,       vol: 0.80, n: SQS('k . h . s . h k k . h . s . h . k . h . s . h k k h s h s . h x') },
    ],
  },
  ending: {
    bpm: 86,
    ch: [
      { ins: 'epiano', vol: 0.48, n: SQS('C4 . E4 . G4 . B4 . A3 . C4 . E4 . G4 . F3 . A3 . C4 . E4 . G3 . B3 . D4 . G4 .') },
      { ins: 'pad',    vol: 0.36, n: SQS('E4 - - - - - - - C4 - - - - - - - A3 - - - - - - - B3 - - - - - - -') },
      { ins: 'bell',   vol: 0.32, n: SQS('G5 . . . . . E5 . C5 . . . . . . . A4 . . . . . C5 . D5 . . . . . . .') },
      { drum: 1,       vol: 0.28, n: SQS('k . . . h . . . s . . . h . . . k . . . h . . . s . . . h . . .') },
    ],
  },
});

function pickLocationMusic(locId) {
  if (locId === 'spire' || locId === 'window' || locId === 'boulevard') return 'spire';
  if (locId === 'lot') return 'vault';
  if (locId === 'vault' || locId === 'pods' || locId === 'clinic') return 'vault';
  return 'undercity';
}
