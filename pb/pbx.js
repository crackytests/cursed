'use strict';
// ================= 68k-X HI-RES ENGINE (768x512, 16 colors a picture out of 4096) =================
// The adventure-game mode of the 68k-X: 768x512 shown at 4:3, so every pixel is a little taller than wide (1.125),
// 12-bit color, ordered-dither gradients, the 16-dot Japanese PC font, keyboard + mouse + pad, async scripting.
const W = 768, H = 512;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const IMGD = ctx.createImageData(W, H), OUT = new Uint32Array(IMGD.data.buffer);
const SCREEN = new Uint32Array(W * H);
let FB = SCREEN, FW = W, FH = H;
const q4 = v => Math.round(Math.max(0, Math.min(255, v)) / 255 * 15) * 17;
const rgb = (r, g, b) => ((255 << 24) | (q4(b) << 16) | (q4(g) << 8) | q4(r)) >>> 0;
const hex = h => rgb(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16));
const chan = c => [c & 255, (c >> 8) & 255, (c >> 16) & 255];
const mix = (a, b, k) => { const x = chan(a), y = chan(b); return rgb(x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k); };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = n => (Math.random() * n) | 0;
const pick = a => a[rnd(a.length)];
const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const post = { fade: 0, flash: 0, shake: 0, tint: 0, wobble: 0 };
let frame = 0;
const DBG = {};

function fit() {
  const s = Math.min(innerWidth / 4, innerHeight / 3), w = Math.floor(s * 4), h = Math.floor(s * 3);
  const wrap = document.getElementById('wrap'); wrap.style.width = w + 'px'; wrap.style.height = h + 'px';
  const g = document.getElementById('grid'), px = h / H;
  g.style.backgroundImage = px >= 1.6 ? 'repeating-linear-gradient(0deg, rgba(0,0,0,.2) 0 1px, transparent 1px ' + px + 'px)' : 'none';
}
addEventListener('resize', fit);

// ---------- render targets / buffers ----------
function target(buf, w, h) { FB = buf; FW = w; FH = h; }
function screenTarget() { FB = SCREEN; FW = W; FH = H; }
const newBuf = (w, h) => ({ d: new Uint32Array(w * h), w, h });
function offscreen(w, h, fn) { const b = newBuf(w, h); target(b.d, w, h); try { fn(); } finally { screenTarget(); } return b; }
function blit(b, x, y, o = {}) { // o: flip, sx/sy/sw/sh source rect, clip {x,y,w,h}
  x |= 0; y |= 0; const sx = o.sx | 0, sy = o.sy | 0, sw = o.sw || b.w, sh = o.sh || b.h, c = o.clip;
  const X0 = c ? Math.max(0, c.x) : 0, Y0 = c ? Math.max(0, c.y) : 0, X1 = c ? Math.min(FW, c.x + c.w) : FW, Y1 = c ? Math.min(FH, c.y + c.h) : FH;
  for (let j = 0; j < sh; j++) { const yy = y + j; if (yy < Y0 || yy >= Y1) continue; const row = (sy + j) * b.w;
    for (let i = 0; i < sw; i++) { const xx = x + i; if (xx < X0 || xx >= X1) continue; const v = b.d[row + (o.flip ? sx + sw - 1 - i : sx + i)]; if (v) FB[yy * FW + xx] = v; } }
}

// ---------- drawing ----------
function cls(c = 0xff000000) { FB.fill(c >>> 0); }
function pset(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < FW && y < FH) FB[y * FW + x] = c; }
function rectF(x, y, w, h, c) { x |= 0; y |= 0; const x1 = Math.min(FW, x + w), a = Math.max(0, x); if (x1 <= a) return; for (let j = Math.max(0, y); j < Math.min(FH, y + h); j++) FB.fill(c, j * FW + a, j * FW + x1); }
function frameR(x, y, w, h, c) { rectF(x, y, w, 1, c); rectF(x, y + h - 1, w, 1, c); rectF(x, y, 1, h, c); rectF(x + w - 1, y, 1, h, c); }
function lineF(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) | 0; for (let i = 0; i <= n; i++) pset(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); }
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(x & 3) + ((y & 3) << 2)] / 16;
function gradV(x, y, w, h, c0, c1, steps = 8) {
  for (let j = 0; j < h; j++) { const s = (j / Math.max(1, h - 1)) * steps, i = Math.floor(s), f = s - i, a = mix(c0, c1, i / steps), b = mix(c0, c1, Math.min(steps, i + 1) / steps);
    for (let k = 0; k < w; k++) pset(x + k, y + j, f > bay(x + k, y + j) ? b : a); }
}
function dither(x, y, w, h, c, lvl) { // 2-color screentone: lvl 0..1 of pixels painted (the PC-98 "half-tone")
  for (let j = Math.max(0, y); j < Math.min(FH, y + h); j++) for (let i = Math.max(0, x); i < Math.min(FW, x + w); i++) if (bay(i, j) < lvl) FB[j * FW + i] = c;
}
function darken(x, y, w, h, k) { // fade a region toward black with a dither, keeping the palette honest
  for (let j = Math.max(0, y); j < Math.min(FH, y + h); j++) for (let i = Math.max(0, x); i < Math.min(FW, x + w); i++) if (bay(i, j) < k) FB[j * FW + i] = 0xff000000;
}

// ---------- 16-dot font ----------
const LH = 18; // line height
function glyph(ch, x, y, c) { const g = FONT16[ch] || FONT16['?']; const w = g[0];
  for (let j = 0; j < 16; j++) { const r = g[j + 1]; if (r) for (let i = 0; i < w; i++) if (r & (1 << (w - 1 - i))) pset(x + i, y + j, c); } return w; }
const gw = ch => (FONT16[ch] || FONT16['?'])[0];
const tw = s => { let n = 0; for (const ch of String(s)) n += gw(ch); return n; };
const WHITE = hex('#f0f0f0'), BLACK = hex('#000000');
function text(s, x, y, c = WHITE, sh = 0) { let xx = x; for (const ch of String(s)) { if (sh) glyph(ch, xx + 1, y + 1, sh); xx += glyph(ch, xx, y, c); } return xx; }
const ctext = (s, y, c, sh, cx = W / 2) => text(s, (cx - tw(s) / 2) | 0, y, c, sh);
function bigText(s, x, y, c, k = 2, sh = 0) { // scaled glyphs for title cards
  let xx = x; for (const ch of String(s)) { const g = FONT16[ch] || FONT16['?'], w = g[0];
    for (let j = 0; j < 16; j++) for (let i = 0; i < w; i++) if (g[j + 1] & (1 << (w - 1 - i))) { if (sh) rectF(xx + i * k + k, y + j * k + k, k, k, sh); rectF(xx + i * k, y + j * k, k, k, c); }
    xx += w * k; } return xx;
}
function wrapT(s, px) { // wrap to a pixel width; Japanese wraps per character
  const out = [];
  for (const para of String(s).split('\n')) { let line = '';
    for (const w of para.split(/(?<= )/)) { if (tw(line + w.trimEnd()) > px && line) { out.push(line.trimEnd()); line = ''; }
      if (tw(w) > px) { for (const ch of w) { if (tw(line + ch) > px) { out.push(line); line = ''; } line += ch; } } else line += w; }
    out.push(line.trimEnd()); }
  return out;
}

// ---------- pictures (decoded once from pbimg.js) ----------
const PIC = {};
function loadPics() {
  return Promise.all(Object.entries(typeof IMGDATA === 'undefined' ? {} : IMGDATA).map(([k, src]) => new Promise(res => {
    const im = new Image(); im.onload = () => {
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, im.width, im.height).data, b = newBuf(im.width, im.height);
      for (let i = 0; i < b.d.length; i++) b.d[i] = d[i * 4 + 3] < 128 ? 0 : ((255 << 24) | (d[i * 4 + 2] << 16) | (d[i * 4 + 1] << 8) | d[i * 4]) >>> 0;
      PIC[k] = b; res(); };
    im.onerror = () => res(); im.src = src; })));
}

// ---------- present ----------
function present() {
  const f = post.fade, fl = post.flash, sh = post.shake ? rnd(post.shake * 2 + 1) - post.shake : 0, tr = post.tint ? chan(post.tint) : null, wb = post.wobble;
  for (let y = 0; y < H; y++) { const off = sh + (wb ? Math.round(Math.sin(y * .05 + frame * .15) * wb) : 0);
    for (let x = 0; x < W; x++) {
      let c = SCREEN[y * W + clamp(x + off, 0, W - 1)];
      if (f > 0 || fl > 0 || tr) {
        if (f > 0 && f < 1 && bay(x, y) < f) c = 0xff000000; // the fade is a dither, like the hardware palette fades looked when stepped
        else if (f >= 1) c = 0xff000000;
        let r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        if (tr) { r = r * .6 + tr[0] * .4; g = g * .6 + tr[1] * .4; b = b * .6 + tr[2] * .4; }
        if (fl > 0) { r += (255 - r) * fl; g += (255 - g) * fl; b += (255 - b) * fl; }
        c = ((255 << 24) | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0; }
      OUT[y * W + x] = c; } }
  ctx.putImageData(IMGD, 0, 0);
}

// ---------- input: keyboard, pad, mouse ----------
const KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
  KeyZ: 'a', Space: 'a', Enter: 'a', KeyX: 'b', Escape: 'b', Backspace: 'b', KeyC: 'c', Tab: 'c' };
const BTNS = ['up', 'down', 'left', 'right', 'a', 'b', 'c'];
const held = {}, pressed = {}, kb = {}, rep = {}, tap = {};
const MOUSE = { x: -1, y: -1, click: 0, rclick: 0, on: 0, mv: 0, wheel: 0 };
const MRAW = { click: 0, rclick: 0, mv: 0, wheel: 0 }; // events land here; step() hands them to MOUSE for exactly one frame
let anyKey = false;
addEventListener('keydown', e => {
  anyKey = true; if (typeof audioInit === 'function') audioInit();
  if (e.code === 'KeyF') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }
  const k = KEYMAP[e.code]; if (k) { if (!e.repeat) tap[k] = 1; kb[k] = 1; e.preventDefault(); }
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) kb[k] = 0; });
addEventListener('blur', () => { for (const k in kb) kb[k] = 0; });
{
  const pos = e => { const r = cv.getBoundingClientRect(); MOUSE.x = (e.clientX - r.left) / r.width * W; MOUSE.y = (e.clientY - r.top) / r.height * H; MOUSE.on = 1; MRAW.mv = 1; };
  cv.addEventListener('mousemove', pos);
  cv.addEventListener('mousedown', e => { pos(e); anyKey = true; if (typeof audioInit === 'function') audioInit(); if (e.button === 2) MRAW.rclick = 1; else MRAW.click = 1; e.preventDefault(); });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { MRAW.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
}
function pollInput() {
  const gp = {}, pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const p of pads) { if (!p) continue; const b = i => p.buttons[i] && p.buttons[i].pressed;
    if (b(0)) gp.a = 1; if (b(1)) gp.b = 1; if (b(2) || b(3) || b(9)) gp.c = 1;
    if (b(12) || p.axes[1] < -.5) gp.up = 1; if (b(13) || p.axes[1] > .5) gp.down = 1; if (b(14) || p.axes[0] < -.5) gp.left = 1; if (b(15) || p.axes[0] > .5) gp.right = 1;
    if (BTNS.some(k => gp[k])) { anyKey = true; if (typeof audioInit === 'function') audioInit(); } }
  for (const k of BTNS) { const t = tap[k]; tap[k] = 0; const h = !!(kb[k] || gp[k]); pressed[k] = (h && !held[k]) || !!t;
    if (h && ['up', 'down', 'left', 'right'].includes(k)) { rep[k] = (rep[k] || 0) + 1; if (rep[k] > 18 && rep[k] % 4 === 0) pressed[k] = true; } else rep[k] = 0; // held arrows repeat
    held[k] = h; }
}
const hit = (x, y, w, h) => MOUSE.on && MOUSE.x >= x && MOUSE.x < x + w && MOUSE.y >= y && MOUSE.y < y + h;

// ---------- loop / async ----------
let scene = null, waiters = [];
const nextFrame = () => new Promise(r => waiters.push(r));
async function wait(n) { while (n-- > 0) await nextFrame(); }
let lastT = performance.now(), acc = 0;
function step() {
  for (const k in MRAW) { MOUSE[k] = MRAW[k]; MRAW[k] = 0; }
  pollInput(); frame++;
  if (post.flash > 0) post.flash = Math.max(0, post.flash - .06);
  if (scene && scene.update) scene.update();
  const w = waiters; waiters = []; w.forEach(r => r());
}
function render() { screenTarget(); if (scene && scene.draw) scene.draw(); else cls(); if (typeof drawUI === 'function') drawUI(); present(); }
function loop(t) {
  acc = Math.min(acc + (t - lastT), 50); lastT = t;
  if (acc >= 16) { acc -= 16.667; step(); render(); }
  requestAnimationFrame(loop);
}
function run(fn) { return Promise.resolve().then(fn).catch(e => console.error(e)); }
async function fadeTo(v, sp = .05) { while (Math.abs(post.fade - v) > .001) { post.fade = v > post.fade ? Math.min(v, post.fade + sp) : Math.max(v, post.fade - sp); await nextFrame(); } post.fade = v; }
const fadeOut = sp => fadeTo(1, sp), fadeIn = sp => fadeTo(0, sp);

function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function fetchStore(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
