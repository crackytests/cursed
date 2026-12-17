'use strict';
// ================= DEUS EX NEVADA 3D: core shim & x68 offscreen buffer bridge =================
// Provides the exact buffer/math/state globals expected by ../dx/dxart.js, dxitems.js, dxaugs.js,
// dxai.js, dxcast.js, dxstory.js, and dxh1..dxh10.js so all 10 hubs & 35 maps run natively in 3D.

const W = 512, H = 256, VH = 176;
const TW = 24, TH = 12, WALLH = 18;
const DT = 1 / 60;
const TILE = 2.4; // 1 DX map tile = 2.4 metres in Three.js 3D space

// ---------- color + math helpers ----------
const q4 = v => Math.round(Math.max(0, Math.min(255, v)) / 255 * 15) * 17;
const rgb = (r, g, b) => ((255 << 24) | (q4(b) << 16) | (q4(g) << 8) | q4(r)) >>> 0;
const hex = h => rgb(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16));
const chan = c => [c & 255, (c >> 8) & 255, (c >> 16) & 255];
const cssOf = c => {
  if (typeof c === 'string') return c;
  const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
  return `rgb(${r},${g},${b})`;
};
const hexIntOf = c => {
  if (typeof c === 'string') return parseInt(c.replace('#', ''), 16) || 0xffffff;
  const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
  return (r << 16) | (g << 8) | b;
};
const mix = (a, b, k) => {
  const x = chan(a), y = chan(b);
  return rgb(x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k);
};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = n => (Math.random() * n) | 0;
const pick = a => a[rnd(a.length)];
const hash = (x, y, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
function hash32(s) {
  s = String(s); let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
function srand(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}
function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.int = n => (r() * n) | 0;
  r.pick = a => a[r.int(a.length)];
  r.chance = p => r() < p;
  return r;
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
const lerp = (a, b, k) => a + (b - a) * k;
// DX 2D angle (0=East, +PI/2=South, -PI/2=North) <-> Three.js camera yaw (0=North/-Z, +left, -right)
const dxAngFromYaw = yaw => -yaw - Math.PI / 2;
const yawFromDxAng = ang => -ang - Math.PI / 2;

// ---------- headless x68 offscreen pixel buffers (used by dxart.js, dxitems.js, dxcast.js) ----------
const SCREEN = new Uint32Array(W * H);
let FB = SCREEN, FW = W, FH = H;
function target(buf, w, h) { FB = buf; FW = w; FH = h; }
function screenTarget() { FB = SCREEN; FW = W; FH = H; }
const newBuf = (w, h) => ({ d: new Uint32Array(w * h), w, h });
function offscreen(w, h, fn) {
  const b = newBuf(w, h); target(b.d, w, h);
  try { fn(); } finally { screenTarget(); }
  return b;
}
function blit(b, x, y, flip, y1 = 1e9) {
  if (!b) return; x |= 0; y |= 0;
  for (let j = 0; j < b.h; j++) {
    const yy = y + j; if (yy < 0 || yy >= FH || yy >= y1) continue;
    for (let i = 0; i < b.w; i++) {
      const c = b.d[j * b.w + (flip ? b.w - 1 - i : i)]; if (!c) continue;
      const xx = x + i; if (xx >= 0 && xx < FW) FB[yy * FW + xx] = c;
    }
  }
}
function copyBuf(b, x, y) {
  for (let j = 0; j < b.h; j++) {
    const yy = y + j; if (yy < 0 || yy >= FH) continue;
    FB.set(b.d.subarray(j * b.w, j * b.w + Math.min(b.w, FW - x)), yy * FW + x);
  }
}
function cls(c = 0xff000000) { FB.fill(c >>> 0); }
function pset(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < FW && y < FH) FB[y * FW + x] = c; }
function pget(x, y) { x |= 0; y |= 0; return x >= 0 && y >= 0 && x < FW && y < FH ? FB[y * FW + x] : 0; }
function rectF(x, y, w, h, c) {
  x |= 0; y |= 0; const x1 = Math.min(FW, x + w), a = Math.max(0, x);
  if (x1 <= a) return;
  for (let j = Math.max(0, y); j < Math.min(FH, y + h); j++) FB.fill(c, j * FW + a, j * FW + x1);
}
function frameR(x, y, w, h, c) { rectF(x, y, w, 1, c); rectF(x, y + h - 1, w, 1, c); rectF(x, y, 1, h, c); rectF(x + w - 1, y, 1, h, c); }
function lineF(x0, y0, x1, y1, c, th = 1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) | 0;
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (th === 1) pset(x, y, c); else rectF(x - th / 2, y - th / 2, th, th, c);
  }
}
function ellF(cx, cy, rx, ry, c) {
  for (let y = Math.floor(-ry); y <= ry; y++) {
    const w = rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)));
    rectF(cx - w, cy + y, w * 2, 1, c);
  }
}
function polyF(pts, c) {
  let y0 = 1e9, y1 = -1e9;
  for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let y = Math.floor(y0); y <= y1; y++) {
    const xs = [], yy = y + .5;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) rectF(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1, c);
  }
}
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function gradV(x, y, w, h, c0, c1, steps = 8) {
  for (let j = 0; j < h; j++) {
    const s = (j / Math.max(1, h - 1)) * steps, i = Math.floor(s), f = s - i;
    const a = mix(c0, c1, i / steps), b = mix(c0, c1, Math.min(steps, i + 1) / steps);
    for (let k = 0; k < w; k++) pset(x + k, y + j, f * 16 > B4[((x + k) & 3) + (((y + j) & 3) << 2)] ? b : a);
  }
}
function rectA(x, y, w, h, c, a) {
  const [r, g, b] = chan(c); x |= 0; y |= 0;
  for (let j = Math.max(0, y); j < Math.min(FH, y + h); j++) {
    for (let i = Math.max(0, x); i < Math.min(FW, x + w); i++) {
      const p = FB[j * FW + i], [pr, pg, pb] = chan(p);
      FB[j * FW + i] = rgb(pr + (r - pr) * a, pg + (g - pg) * a, pb + (b - pb) * a);
    }
  }
}
function glow(cx, cy, r, c, a = 1) {
  const [cr, cg, cb] = chan(c);
  for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(FH, cy + r); y++) {
    for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(FW, cx + r); x++) {
      const d = Math.hypot(x - cx, y - cy) / r; if (d >= 1) continue;
      const k = (1 - d) * (1 - d) * a, p = FB[y * FW + x], [pr, pg, pb] = chan(p);
      const t = (B4[(x & 3) + ((y & 3) << 2)] / 16 - .5) * 17;
      FB[y * FW + x] = rgb(pr + cr * k + t, pg + cg * k + t, pb + cb * k + t);
    }
  }
}
function blob(cx, cy, rx, ry, tones, o = {}) {
  const L = o.light || [-.5, -.6, .62], n = tones.length, rimL = o.rimL, rimR = o.rimR;
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry, d = nx * nx + ny * ny; if (d > 1) continue;
      const nz = Math.sqrt(1 - d), I = clamp(nx * L[0] + ny * L[1] + nz * L[2], 0, 1) * (n - 1), i = Math.floor(I), f = I - i;
      let c = tones[Math.min(n - 1, f * 16 > B4[(x & 3) + ((y & 3) << 2)] ? i + 1 : i)];
      if (d > .86 && nz < .42) { if (rimL && nx < 0) c = rimL; else if (rimR && nx > 0) c = rimR; }
      pset(x, y, c);
    }
  }
}

// 5x7 font (needed by dxart.js, dxitems.js, dxcast.js when drawing icons/portraits/props)
const FONT = {};
(() => {
  const src = {
    A:'0E11111F111111',B:'1E11111E11111E',C:'0E11101010110E',D:'1C12111111121C',E:'1F10101E10101F',F:'1F10101E101010',
    G:'0E11101711110F',H:'1111111F111111',I:'0E04040404040E',J:'0702020202120C',K:'11121418141211',L:'1010101010101F',
    M:'111B1515111111',N:'11111915131111',O:'0E11111111110E',P:'1E11111E101010',Q:'0E11111115120D',R:'1E11111E141211',
    S:'0F10100E01011E',T:'1F040404040404',U:'1111111111110E',V:'11111111110A04',W:'1111111515150A',X:'11110A040A1111',
    Y:'1111110A040404',Z:'1F01020408101F',
    0:'0E11131519110E',1:'040C040404040E',2:'0E11010204081F',3:'1F02040201110E',4:'02060A121F0202',5:'1F101E0101110E',
    6:'0608101E11110E',7:'1F010204080808',8:'0E11110E11110E',9:'0E11110F01020C',
    '.':'00000000000C0C',',':'000000000C0408','!':'04040404040004','?':'0E110102040004',"'":'0C040800000000',
    '-':'0000001F000000',':':'000C0C000C0C00',';':'000C0C000C0408','/':'00010204081000','(':'02040808080402',')':'08040202020408',
    '"':'0A0A0A00000000','>':'080C0E0F0E0C08','<':'02060E1E0E0602','*':'0004150E150400','+':'0004041F040400',
    '=':'00001F001F0000','#':'0A0A1F0A1F0A0A','&':'0C121408151209','_':'0000000000001F','%':'18190204081303',
    '~':'00000815020000','@':'000A1F1F0E0400','^':'040E1F04040404','$':'040F140E051E04','—':'0000001F000000',
    a:'00000E010F110F',b:'10101619111916',c:'00000E1110110E',d:'01010D1311130D',e:'00000E111F100E',f:'0609081C080808',g:'000F11110F010E',h:'10101619111111',i:'04000C0404040E',j:'0200060202120C',k:'10101214181412',l:'0C04040404040E',
    m:'00001A15151111',n:'00001619111111',o:'00000E1111110E',p:'00001E111E1010',q:'00000F110F0101',r:'00001619101010',s:'00000F100E011E',t:'08081C08080906',u:'0000111111130D',v:'00001111110A04',w:'0000111115150A',x:'0000110A040A11',y:'000011110F010E',z:'00001F0204081F',
    '[':'0E08080808080E',']':'0E02020202020E','|':'04040404040404','{':'06040408040406','}':'0C04040204040C','\\':'10100804020101',
  };
  for (const k in src) { const h = src[k], r = []; for (let i = 0; i < 7; i++) r.push(parseInt(h.substr(i * 2, 2), 16)); FONT[k] = r; }
})();
function glyph(ch, x, y, c) { const g = FONT[ch]; if (!g) return; for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (g[j] & (16 >> i)) pset(x + i, y + j, c); }
const WHITE = hex('#f4f0ff'), BLACK = hex('#06040c');
function text(s, x, y, c = WHITE, sh = BLACK) { s = String(s); let xx = x; for (const ch of s) { if (sh) glyph(ch, xx + 1, y + 1, sh); glyph(ch, xx, y, c); xx += 6; } }
const tw = s => String(s).length * 6;
const ctext = (s, y, c, sh, cx = W / 2) => text(s, (cx - tw(s) / 2) | 0, y, c, sh);
function wrapT(s, n) {
  const out = [];
  for (const para of String(s).split('\n')) {
    let line = '';
    for (const w of para.split(' ')) {
      if (line && (line + ' ' + w).length > n) { out.push(line); line = w; }
      else line = line ? line + ' ' + w : w;
    }
    out.push(line);
  }
  return out;
}

// Convert any x68 offscreen buffer into an HTMLCanvasElement (caching on the buffer)
function bufToCanvas(b, flip = false) {
  if (!b) return null;
  const key = flip ? '_cvF' : '_cv';
  if (b[key]) return b[key];
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = b.w; c.height = b.h;
  const x = c.getContext('2d'), img = x.createImageData(b.w, b.h), u32 = new Uint32Array(img.data.buffer);
  if (!flip) u32.set(b.d);
  else {
    for (let j = 0; j < b.h; j++) {
      const r = j * b.w;
      for (let i = 0; i < b.w; i++) u32[r + i] = b.d[r + (b.w - 1 - i)];
    }
  }
  x.putImageData(img, 0, 0);
  return b[key] = c;
}
function bufToDataURL(b) {
  if (!b) return '';
  if (b._url) return b._url;
  const c = bufToCanvas(b);
  return b._url = c ? c.toDataURL() : '';
}

// ---------- storage (isolated dx3d_* namespace so original dx/ saves stay untouched) ----------
function _skey(k) { return k.startsWith('dx_') ? 'dx3d_' + k.slice(3) : k.startsWith('dx3d_') ? k : 'dx3d_' + k; }
function store(k, v) { try { localStorage.setItem(_skey(k), JSON.stringify(v)); } catch {} }
function fetchStore(k) { try { const s = localStorage.getItem(_skey(k)); return s ? JSON.parse(s) : null; } catch { return null; } }

// ---------- options (saved) ----------
const OPT_DEFAULT = {
  mouselook: 1, invert: 0, sens: 1, fov: 74, headbob: 1,
  haze: 1, retro: 0, palette: 0,
  visuals: 1, bloom: 1, particles: 1, lighting: 1,
  cones: 0, chat: 1, crosshair: 1, diff: 1, textSpeed: 1,
  music: 1, sfx: 1, autoaim: 0,
};
const OPT = Object.assign({}, OPT_DEFAULT, fetchStore('dx3d_opt') || {});
function saveOpt() {
  store('dx3d_opt', OPT);
  if (typeof musBus !== 'undefined' && musBus) musBus.gain.value = OPT.music ? .32 : 0;
  if (typeof sfxBus !== 'undefined' && sfxBus) sfxBus.gain.value = OPT.sfx ? .35 : 0;
  if (window.RENDER3D && window.RENDER3D.retro) window.RENDER3D.retro();
}

// ---------- timing, post effects, async frame driver ----------
const post = { fade: 0, flash: 0, shake: 0, tint: 0 };
let frame = 0, scene = null, waiters = [], busy = 0;
const nextFrame = () => new Promise(r => waiters.push(r));
async function wait(n) { while (n-- > 0) await nextFrame(); }
function flushWaiters() { const w = waiters; waiters = []; for (let i = 0; i < w.length; i++) w[i](); }
function run(fn) { busy++; return Promise.resolve().then(fn).catch(e => console.error(e)).finally(() => busy--); }
async function fadeTo(v, sp = .06) {
  while (Math.abs(post.fade - v) > .01) {
    post.fade = v > post.fade ? Math.min(v, post.fade + sp) : Math.max(v, post.fade - sp);
    await nextFrame();
  }
  post.fade = v;
}
const fadeOut = sp => fadeTo(1, sp || .06);
const fadeIn = sp => fadeTo(0, sp || .06);

// ---------- input latches (updated every simulation tick by render3d.js) ----------
const KD = {}, KT = {};
let FT = {};
const IN = { mx: 0, my: 0, tl: 0, tr: 0, wheel: 0, attack: 0, attackHeld: 0, use: 0, jump: 0, zoomHeld: 0 };
const MOUSE = { x: 256, y: 128, on: 0, down: 0, rdown: 0, click: 0, rclick: 0, wheel: 0, moved: 0 };
const key = c => !!KD[c];
const tap = c => !!FT[c];
const tapAny = (...cs) => cs.some(c => FT[c]);
function beginInputFrame() {
  FT = {};
  for (const k in KT) { FT[k] = 1; delete KT[k]; }
}
function clearHeldInput() {
  for (const k in KD) KD[k] = 0;
  IN.tl = IN.tr = IN.attack = IN.attackHeld = IN.use = IN.jump = IN.zoomHeld = 0;
  MOUSE.down = MOUSE.rdown = 0;
}

// Wrap sfx() so OPT.sfx mutes cleanly
{
  const _sfx = sfx;
  sfx = function (n, a) { if (OPT.sfx && AC && SFX[n]) SFX[n](a); };
}

// ---------- global game state ----------
const G = { map: null, mapId: '', t: 0, paused: 0, mode: 'title', diff: 1, cam: { x: 0, y: 0 }, msg: [], hub: '', hubIdx: 0, viewers: 1, ui: 0, cut: 0, cutBars: 0, lastTitle: '' };
let F = {};
const MAPS = {}, CONV = {}, HUBS = {}, TEXTS = {}, MAIL = {};
let P = null;
let SEEN = {};
const MAPSTATE = {};
function flag(k, v) { if (v === undefined) return F[k]; F[k] = v; return v; }
const fmtc = n => 'P$' + Math.round(n);
