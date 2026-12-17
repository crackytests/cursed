'use strict';
/**
 * CARL DENTON: DEUS EX NEVADA — 3D EDITION — Official 1280x720 30fps Trailer Generator
 *
 * Captures deterministic frame-by-frame WebGL + HUD footage directly from dx3d/
 * using Playwright + Chromium (SwiftShader) with a crisp 2D cinematic overlay
 * (BIOS boot, lower-third title plates, painted anime cast dossier, glitch twist,
 * and final title slam), synthesizes an original 48kHz stereo Deus Ex-inspired
 * cyberpunk soundtrack + frame-synced SFX via OfflineAudioContext, and encodes
 * H.264/AAC MP4 + 4x4 visual contact sheet via ffmpeg.
 *
 * Usage:
 *   PREVIEW=1 node tools/dx3dtrailer.js      # Fast 2-frame-per-shot framing audit sheet
 *   node tools/dx3dtrailer.js                # Full 1280x720 30fps trailer + soundtrack + contact sheet
 *   ONLY=4,10 node tools/dx3dtrailer.js      # Re-render specific shot indices only
 *   PREVIEW=1 STILLS=1 node tools/dx3dtrailer.js  # Store screenshots: the preview frames without the trailer overlay, to trailer/stills/dx3d/<shot>-<k>.jpg
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DX3D_DIR = path.join(ROOT, 'dx3d');
const FRAMES_DIR = path.join(DX3D_DIR, '.tmp_trailer_frames');
const PREVIEW_DIR = path.join(DX3D_DIR, '.tmp_trailer_preview');
const WAV_PATH = path.join(FRAMES_DIR, 'soundtrack.wav');

const OUT_MP4_MAIN = path.join(DX3D_DIR, 'trailer.mp4');
const OUT_MP4_COPY = path.join(ROOT, 'trailer', 'deus-ex-nevada-3d-trailer.mp4');
const OUT_CONTACT_MAIN = path.join(ROOT, 'trailer', 'dx3d-contact-sheet.jpg');
const OUT_CONTACT_TOOLS = path.join(ROOT, 'tools', 'shots', 'dx3d_trailer_contact.jpg');
const OUT_PREVIEW_SHEET = path.join(ROOT, 'tools', 'shots', 'dx3d_preview_sheet.jpg');

const WIDTH = 1280;
const HEIGHT = 720;
const FPS = 30;
const PREVIEW = process.env.PREVIEW === '1', STILLS = process.env.STILLS === '1';
const STILLS_DIR = path.join(ROOT, 'trailer', 'stills', 'dx3d');
const ONLY = process.env.ONLY
  ? new Set(process.env.ONLY.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !Number.isNaN(n)))
  : null;

function resolvePlaywright() {
  const candidates = [
    'C:/Users/jeremy/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright',
    'playwright',
  ];
  for (const c of candidates) {
    try { return require(c); } catch (_) {}
  }
  throw new Error('Could not resolve playwright module.');
}

function resolveBin(name) {
  const winPath = `C:/ffmpeg/bin/${name}.exe`;
  if (fs.existsSync(winPath)) return winPath;
  return name;
}

const FFMPEG = resolveBin('ffmpeg');
const FFPROBE = resolveBin('ffprobe');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};

function startStaticServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(ROOT, urlPath.replace(/^\/+/, ''));
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

// ============================================================================
// SHOT STORYBOARD (~58.4 seconds total at 30fps = ~1752 frames)
// ============================================================================
const SHOTS = [
  { id: 'boot',               dur: 3.1 }, // 0: FATCO Agent Terminal BIOS boot
  { id: 'mall_statue',        dur: 3.3 }, // 1: Mall Island — Statue of Linda-ty + Yoko Infolink
  { id: 'fatco_face',         dur: 2.9 }, // 2: FATCO HQ — Director Face CRT wall + Stealth Pistol
  { id: 'lot_stealth',        dur: 3.0 }, // 3: The Lot — Neon street, A.S.S. hovercraft, Eye Glow & Riot Prod zap
  { id: 'blimp_drop',         dur: 3.7 }, // 4: THE DROP — Hangar Three crashed Pretend Co. blimp + Shotgun firefight
  { id: 'akiba_rain',         dur: 3.0 }, // 5: Akihabara — Rainy neon Chuo-dori + Dragon's Bong
  { id: 'gatebox_lab',        dur: 3.0 }, // 6: Gatebox Tower — Clone tanks, Bioroids, Dragon's Bong -> Plasma Rifle
  { id: 'vegas_strip_hero',   dur: 4.5 }, // 7: NEW LAS VEGAS STRIP — Spooky Sands + Pyramid skybeam + Welcome Arch + Vegas Vic + Eiffel + Jumbotron!
  { id: 'vegas_strip_venues', dur: 4.2 }, // 8: NEW EXPANDED STRIP — Stardust Motel open-air pool -> Velvet Mirage Lounge (Lola) -> Pyramid Museum heist!
  { id: 'spooky_vegas',       dur: 3.2 }, // 9: Las Vegas — Spooky Sands casino slots -> Spooky Ghost on stage
  { id: 'dossier',            dur: 3.0 }, // 10: Painted Anime Cast Dossier Flash (4 dual-portrait beats)
  { id: 'twist_linda',        dur: 3.8 }, // 11: THE TWIST — Species Review Glitch + Pink Tower Penthouse + Old Face
  { id: 'hoover_dam',         dur: 3.5 }, // 12: Hoover Dam — G.E.P. Gun rocket blast vs Mall Walker
  { id: 'turbine_run',        dur: 3.1 }, // 13: Turbine Gallery — High-speed tactical rifle shootout
  { id: 'below_core',         dur: 3.9 }, // 14: Below Nevada — The Core & Helios/Pee Kid Pod final choice
  { id: 'title_slam',         dur: 7.2 }, // 15: Final Title Slam over blazing neon Las Vegas Strip + Carl/Face/Linda wings + deadpan stinger
];

// Precompute start/end times for music & SFX alignment
let _acc = 0;
for (const s of SHOTS) {
  s.t0 = _acc;
  s.frames = Math.round(s.dur * FPS);
  s.dur = s.frames / FPS;
  _acc += s.dur;
  s.t1 = _acc;
}
const TOTAL_SEC = _acc;
const TOTAL_FRAMES = SHOTS.reduce((a, s) => a + s.frames, 0);

// ============================================================================
// BROWSER-SIDE TRAILER DRIVER (injected into dx3d/index.html)
// ============================================================================
function installTrailerDriver() {
  const W = 1280, H = 720;
  let ov = document.getElementById('tr-overlay');
  if (!ov) {
    ov = document.createElement('canvas');
    ov.id = 'tr-overlay';
    ov.width = W;
    ov.height = H;
    Object.assign(ov.style, {
      position: 'fixed', left: '0', top: '0', width: '100vw', height: '100vh',
      pointerEvents: 'none', zIndex: '9999',
    });
    document.body.appendChild(ov);
  }
  const ox = ov.getContext('2d');

  // Cache HTMLImageElements for all painted portraits
  const PORT_CACHE = {};
  function getPortImg(key) {
    if (PORT_CACHE[key]) return PORT_CACHE[key];
    const src = typeof portraitSrc === 'function' ? portraitSrc(key) : '';
    if (!src) return null;
    const im = new Image();
    im.src = src;
    PORT_CACHE[key] = im;
    return im;
  }
  for (const k of ['CARL', 'YOKO', 'FACE', 'LINDA', 'JB', 'ROBOCOP', 'TAKAHASHI', 'GHOST', 'OLDFACE', 'HELIOS', 'IDOL', 'PILOTX', 'LOLA']) {
    getPortImg(k);
  }

  const easeOut = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
  const easeInOut = t => {
    t = Math.max(0, Math.min(1, t));
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // Neutralize map-entry hijacks (auto-infolinks, auto-conversations, frob prompts) during deterministic trailer playback
  if (typeof window !== 'undefined') {
    window.__ORIG_INFOLINK = typeof infolink === 'function' ? infolink : null;
    try { infolink = () => Promise.resolve(); } catch (_) {}
    try { startConv = async () => {}; } catch (_) {}
    try { vignette = async () => {}; } catch (_) {}
    try { findFrob = () => null; } catch (_) {}
  }

  function setHudVisible(vis) {
    const hud = document.getElementById('hud');
    if (hud) hud.style.visibility = vis ? 'visible' : 'hidden';
  }

  function cleanReset() {
    window.BOT = 1;
    if (typeof UI !== 'undefined' && UI.close) UI.close();
    if (typeof CV !== 'undefined') { CV.active = 0; CV.who = null; CV.vignette = null; }
    if (typeof G !== 'undefined') {
      G.mode = 'game';
      G.ui = null;
      G.cut = 0;
      G.deathShown = 0;
      G.msg = [];
    }
    if (typeof FROB !== 'undefined') { try { FROB = null; } catch (_) {} }
    const eye = document.getElementById('eye');
    if (eye) eye.classList.remove('on');
    const win = document.getElementById('win');
    if (win) win.hidden = true;
    const co = document.getElementById('conv-overlay');
    if (co) co.hidden = true;
    if (typeof post !== 'undefined') { post.fade = 0; post.flash = 0; post.shake = 0; }
    if (typeof IL !== 'undefined') { IL.q = []; IL.cur = null; }
    if (typeof OPT !== 'undefined') {
      OPT.haze = 1;
      OPT.palette = 0;
      OPT.headbob = 1;
      OPT.fov = 76;
      OPT.chat = 1;
    }
  }

  function healCarl() {
    if (!P) return;
    P.dead = 0;
    P.parts = { head: 100, torso: 100, armL: 100, armR: 100, legL: 100, legR: 100 };
    P.bio = 100;
    P.breath = 100;
    P.drunk = 0;
    P.high = 0;
    P.cough = 0;
    P.bleed = 0;
    P.reloadT = 0;
    P.fireT = 0;
    P.zoom = 0;
    P.binoc = 0;
    P.carry = null;
    P.drone = null;
    P.busy = null;
    P.crouch = 0;
  }

  function equipLoadout(heldId, extras = []) {
    P.inv = [];
    P.belt = Array(10).fill(null);
    P.cred = 420;
    P.ammo = {
      '10mm': 48, '762': 90, 'shell': 24, '3006': 16,
      'rocket': 6, 'plasma': 48, 'prodcell': 16, 'dart': 12,
    };
    const kit = [
      heldId, 'w_pistol', 'w_shotgun', 'w_rifle', 'w_bong',
      'w_plasma', 'w_gep', 'w_prod', 'medkit', 'biocell',
      ...extras,
    ];
    const seen = new Set();
    let slot = 1;
    for (const id of kit) {
      if (!id || seen.has(id) || !ITEMS[id]) continue;
      seen.add(id);
      const it = giveItem(id, id === 'medkit' || id === 'biocell' ? 4 : 1, true);
      if (it && slot <= 10) {
        P.belt[slot % 10] = it.uid;
        slot++;
      }
      if (it && ITEMS[id].weapon) {
        const w = WPN[ITEMS[id].weapon];
        if (w && w.clip) it.clip = w.clip;
      }
    }
    P.held = P.inv.find(it => it.id === heldId) || P.inv[0] || null;
    P.augs = { light: 2, infolink: 1, silent: 2, ballistic: 2, speed: 2, target: 2 };
    P.augOn = {};
  }

  function swapWeapon(id) {
    const it = P.inv.find(x => x.id === id);
    if (it) {
      P.held = it;
      P.swing = null;
      P.reloadT = 0;
    }
  }

  function seedChat(entries, viewers = 88) {
    if (typeof CHATLOG === 'undefined') return;
    CHATLOG.length = 0;
    G.viewers = viewers;
    const cols = ['#ff8080', '#80ff80', '#80c0ff', '#ffd060', '#ff80ff', '#80ffff', '#ffa060'];
    entries.forEach(([u, s], i) => {
      CHATLOG.push({ u, s, c: cols[(u.length * 5 + i * 3) % cols.length], t: G.t, f: frame });
    });
  }

  function say(who, text) {
    if (typeof IL === 'undefined') return;
    IL.q = [];
    IL.cur = { who, s: text, n: 0, t: 0, r: () => {}, o: { keep: 1 } };
  }

  function advanceIl(charsPerFrame = 2.4) {
    if (typeof IL !== 'undefined' && IL.cur) {
      IL.cur.n = Math.min(IL.cur.s.length, (IL.cur.n || 0) + charsPerFrame);
      IL.cur.t = 0; // never auto-dismiss mid-shot
    }
  }

  function clearIl() {
    if (typeof IL !== 'undefined') { IL.q = []; IL.cur = null; }
  }

  function enterMap(mapId, x, y, lookX, lookY, pitch = 0) {
    cleanReset();
    healCarl();
    // Fresh clean copy of map so dead NPCs / broken doors reset between shots
    if (typeof MAPS_BUILT !== 'undefined' && MAPS_BUILT[mapId]) delete MAPS_BUILT[mapId];
    gotoMap(mapId);
    cleanReset();
    healCarl();
    P.x = x;
    P.y = y;
    P.zHeight = 0;
    P.eyeH = 1.55;
    P.vy = 0;
    P.ground = true;
    const dxAng = Math.atan2(lookY - y, lookX - x);
    P.aim = dxAng;
    P.face = dxAng;
    P.yaw = yawFromDxAng(dxAng);
    P.pitch = pitch;
    if (P.map) {
      P.map.alarm = 0;
      P.map.fx = [];
      P.map.proj = [];
      if (P.map.trigs) P.map.trigs = [];
      if (P.map.d && P.map.d.trigs) P.map.d.trigs = [];
    }
    if (window.RENDER3D && RENDER3D.rebuild) RENDER3D.rebuild();
  }

  function poseCam(x, y, lookX, lookY, pitch = 0, bobPhase = 0, bobAmp = 0) {
    P.x = x;
    P.y = y;
    P.zHeight = 0;
    P.eyeH = 1.55;
    const dxAng = Math.atan2(lookY - y, lookX - x);
    P.aim = dxAng;
    P.face = dxAng;
    P.yaw = yawFromDxAng(dxAng);
    P.pitch = pitch;
    P.bobT = bobPhase;
    P.bobAmt = bobAmp;
    P.moving = bobAmp > 0.05 ? 1 : 0;
    P.hurtT = 0;
    G.godmode = 1;
    healCarl();
    if (typeof G !== 'undefined') G.msg = [];
    if (typeof CV !== 'undefined') { CV.active = 0; }
    const co = document.getElementById('conv-overlay');
    if (co) co.hidden = true;
    if (P.map) {
      // Keep hostile NPCs alive and lively without killing Carl
      for (const e of P.map.ents) {
        if (e.k === 'npc' && e.hp !== undefined && e.hp < 20 && !e.dead) e.hp = 20;
      }
    }
  }

  function triggerWeaponFx(kind, tx, ty, tz = 1.35) {
    const M = P.map;
    if (!M) return;
    const wp = P.held && ITEMS[P.held.id] && ITEMS[P.held.id].weapon ? WPN[ITEMS[P.held.id].weapon] : null;
    const style = typeof viewStyleFor === 'function' ? viewStyleFor(wp, P.held ? P.held.id : null) : 'pistol';
    const mx = P.x + Math.cos(P.aim) * 0.55;
    const my = P.y + Math.sin(P.aim) * 0.55;
    const mz = P.eyeH - 0.12;

    if (kind === 'prod') {
      P.swing = { weapon: P.held, style: 'thrust', t: 0, dur: 0.24, bow: false };
      M.fx.push({ flash: 1, col: '#48e8ff', x: mx, y: my, z3: mz, t: 6, t0: 6, r: 14 });
      M.fx.push({ spark: 1, x: P.x + Math.cos(P.aim) * 1.6, y: P.y + Math.sin(P.aim) * 1.6, z3: 1.25, t: 10, t0: 10 });
      post.shake = Math.max(post.shake || 0, 0.25);
    } else if (kind === 'shotgun') {
      P.swing = { weapon: P.held, style: 'shotgun', t: 0, dur: 0.24, bow: true };
      M.fx.push({ flash: 1, col: '#ffd060', x: mx, y: my, z3: mz, t: 5, t0: 5, r: 18 });
      for (let k = -2; k <= 2; k++) {
        const jx = tx + (Math.random() - 0.5) * 0.9;
        const jy = ty + (Math.random() - 0.5) * 0.9;
        const jz = tz + (Math.random() - 0.5) * 0.5;
        M.fx.push({ tracer: 1, x: mx, y: my, z3: mz, x2: jx, y2: jy, z3_2: jz, t: 5, t0: 5 });
        M.fx.push({ spark: 1, x: jx, y: jy, z3: jz, t: 9, t0: 9 });
      }
      post.shake = Math.max(post.shake || 0, 0.65);
    } else if (kind === 'rifle') {
      P.swing = { weapon: P.held, style: 'smg', t: 0, dur: 0.16, bow: true };
      M.fx.push({ flash: 1, col: '#ffc850', x: mx, y: my, z3: mz, t: 4, t0: 4, r: 16 });
      M.fx.push({ tracer: 1, x: mx, y: my, z3: mz, x2: tx, y2: ty, z3_2: tz, t: 4, t0: 4 });
      M.fx.push({ spark: 1, x: tx, y: ty, z3: tz, t: 8, t0: 8 });
      post.shake = Math.max(post.shake || 0, 0.32);
    } else if (kind === 'bong') {
      P.swing = { weapon: P.held, style: 'slash', t: 0, dur: 0.26, bow: false };
      M.fx.push({ flash: 1, col: '#48ff98', x: mx, y: my, z3: mz, t: 6, t0: 6, r: 12 });
      M.fx.push({ gas: 1, col: '#68ffa8', x: P.x + Math.cos(P.aim) * 1.4, y: P.y + Math.sin(P.aim) * 1.4, r: 0.8, t: 22, t0: 22 });
      post.shake = Math.max(post.shake || 0, 0.25);
    } else if (kind === 'plasma') {
      P.swing = { weapon: P.held, style: 'rifle', t: 0, dur: 0.20, bow: true };
      M.fx.push({ flash: 1, col: '#38ff90', x: mx, y: my, z3: mz, t: 5, t0: 5, r: 18 });
      M.fx.push({ tracer: 1, x: mx, y: my, z3: mz, x2: tx, y2: ty, z3_2: tz, t: 6, t0: 6 });
      M.fx.push({ boom: 1, col: '#38ff90', x: tx, y: ty, z3: tz, r: 1.5, t: 14, t0: 14 });
      M.fx.push({ spark: 1, x: tx, y: ty, z3: tz, t: 10, t0: 10 });
      post.shake = Math.max(post.shake || 0, 0.45);
    } else if (kind === 'rocket') {
      P.swing = { weapon: P.held, style: 'rifle', t: 0, dur: 0.28, bow: true };
      M.fx.push({ flash: 1, col: '#ff9030', x: mx, y: my, z3: mz, t: 6, t0: 6, r: 22 });
      M.fx.push({ tracer: 1, x: mx, y: my, z3: mz, x2: tx, y2: ty, z3_2: tz, t: 8, t0: 8 });
      M.fx.push({ boom: 1, col: '#ff7018', x: tx, y: ty, z3: tz, r: 3.1, t: 20, t0: 20 });
      M.fx.push({ boom: 1, col: '#ffe070', x: tx, y: ty, z3: tz + 0.3, r: 1.9, t: 14, t0: 14 });
      for (let i = 0; i < 6; i++) {
        M.fx.push({ spark: 1, x: tx + (Math.random() - 0.5) * 2.2, y: ty + (Math.random() - 0.5) * 2.2, z3: tz + Math.random() * 1.4, t: 14, t0: 14 });
      }
      post.shake = Math.max(post.shake || 0, 1.25);
      post.flash = Math.max(post.flash || 0, 0.28);
    }
  }

  // ---- Overlay drawing primitives ----
  function clearOv() { ox.clearRect(0, 0, W, H); }

  function drawVignette(alpha = 0.42) {
    const g = ox.createRadialGradient(W * 0.5, H * 0.5, H * 0.36, W * 0.5, H * 0.5, W * 0.72);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(2,5,12,${alpha})`);
    ox.fillStyle = g;
    ox.fillRect(0, 0, W, H);
  }

  function drawScanlines(alpha = 0.08) {
    ox.fillStyle = `rgba(0,0,0,${alpha})`;
    for (let y = 0; y < H; y += 3) ox.fillRect(0, y, W, 1);
  }

  function drawFade(alpha, col = '#02040a') {
    if (alpha <= 0.005) return;
    ox.save();
    ox.globalAlpha = clamp(alpha, 0, 1);
    ox.fillStyle = col;
    ox.fillRect(0, 0, W, H);
    ox.restore();
  }

  function drawFlash(alpha, col = '#ffffff') {
    if (alpha <= 0.005) return;
    ox.save();
    ox.globalAlpha = clamp(alpha, 0, 1);
    ox.fillStyle = col;
    ox.fillRect(0, 0, W, H);
    ox.restore();
  }

  // Crisp Deus Ex lower-left cybernetic caption plate (sits cleanly above quick belt at y=552..634, zero HUD overlap!)
  function drawLowerPlate(kicker, headline, t, accent = '#48d8ff') {
    const inA = easeOut(clamp(t / 0.14, 0, 1));
    const outA = easeOut(clamp((1 - t) / 0.12, 0, 1));
    const a = Math.min(inA, outA);
    if (a <= 0.01) return;

    const slide = (1 - inA) * 28;
    const x = 22 - slide;
    const y = 550;

    ox.save();
    ox.globalAlpha = a;

    ox.font = '700 15px "Consolas", monospace';
    const kw = ox.measureText(kicker).width;
    ox.font = '700 28px "Consolas", monospace';
    const hw = ox.measureText(headline).width;
    const bw = Math.max(kw, hw) + 46;
    const bh = 74;

    // Angled cybernetic backing
    ox.fillStyle = 'rgba(5, 11, 24, 0.86)';
    ox.beginPath();
    ox.moveTo(x, y);
    ox.lineTo(x + bw, y);
    ox.lineTo(x + bw - 14, y + bh);
    ox.lineTo(x, y + bh);
    ox.closePath();
    ox.fill();

    // Glowing accent bar + border
    ox.fillStyle = accent;
    ox.fillRect(x, y, 5, bh);
    ox.strokeStyle = 'rgba(88, 196, 255, 0.55)';
    ox.lineWidth = 1.5;
    ox.stroke();

    // Kicker (gold / cyan)
    ox.font = '700 15px "Consolas", monospace';
    ox.fillStyle = accent;
    ox.textAlign = 'left';
    ox.fillText(kicker, x + 16, y + 25);

    // Main punchline
    ox.font = '700 28px "Consolas", monospace';
    ox.fillStyle = '#f0f8ff';
    ox.shadowColor = 'rgba(0,0,0,0.85)';
    ox.shadowBlur = 8;
    ox.fillText(headline, x + 16, y + 58);
    ox.restore();
  }

  // Shot 0: FATCO Agent Terminal BIOS Boot
  function drawBootOverlay(t) {
    ox.save();
    ox.fillStyle = 'rgba(3, 7, 16, 0.90)';
    ox.fillRect(0, 0, W, H);

    // Subtle cyber grid
    ox.strokeStyle = 'rgba(56, 148, 220, 0.11)';
    ox.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { ox.beginPath(); ox.moveTo(x, 0); ox.lineTo(x, H); ox.stroke(); }
    for (let y = 0; y < H; y += 40) { ox.beginPath(); ox.moveTo(0, y); ox.lineTo(W, y); ox.stroke(); }

    // Terminal frame
    const bx = 110, by = 96, bw = W - 220, bh = H - 192;
    ox.fillStyle = 'rgba(5, 13, 28, 0.95)';
    ox.fillRect(bx, by, bw, bh);
    ox.strokeStyle = '#3c88cc';
    ox.lineWidth = 2;
    ox.strokeRect(bx, by, bw, bh);

    // Header bar
    ox.fillStyle = '#10284a';
    ox.fillRect(bx, by, bw, 42);
    ox.font = '700 18px "Consolas", "Share Tech Mono", monospace';
    ox.fillStyle = '#58e8ff';
    ox.textAlign = 'left';
    ox.fillText('FATCO AGENT TERMINAL // NEVADA SECTOR v2.000', bx + 20, by + 27);
    ox.textAlign = 'right';
    ox.fillStyle = '#ffd24a';
    ox.fillText('CLEARANCE: LEVEL 4', bx + bw - 20, by + 27);

    const lines = [
      { t0: 0.05, col: '#58e8ff', s: '> INITIALIZING NEURAL INFOLINK...         [ OK ]' },
      { t0: 0.17, col: '#e8f4ff', s: '> AGENT ID:   CARL DENTON (BADGE #00420)' },
      { t0: 0.30, col: '#48ff98', s: '> SPECIES:    HUMAN  [STAMPED · VERIFIED]' },
      { t0: 0.44, col: '#e8f4ff', s: '> DEPLOYMENT: MALL ISLAND — STATUE OF LINDA-TY' },
      { t0: 0.58, col: '#ffd24a', s: '> MISSION:    STOP THE P.P.F. · FIND THE PARCEL' },
      { t0: 0.72, col: '#ff5888', s: '> NOTICE:     SPECIES REVIEW STATUS... PENDING' },
    ];

    ox.textAlign = 'left';
    ox.font = '700 22px "Consolas", "Courier New", monospace';
    lines.forEach((ln, idx) => {
      if (t < ln.t0) return;
      const p = clamp((t - ln.t0) / 0.14, 0, 1);
      const count = Math.floor(ln.s.length * p);
      const txt = ln.s.slice(0, count);
      const ly = by + 108 + idx * 58;
      ox.fillStyle = ln.col;
      ox.fillText(txt, bx + 28, ly);
      if (p < 1) {
        const w2 = ox.measureText(txt).width;
        ox.fillStyle = '#ffd24a';
        ox.fillRect(bx + 32 + w2, ly - 19, 12, 24);
      }
    });

    // Carl portrait inset top-right of terminal (strictly right of all terminal text!)
    const carlIm = getPortImg('CARL');
    if (carlIm && carlIm.complete && carlIm.naturalWidth && t > 0.18) {
      const pa = easeOut(clamp((t - 0.18) / 0.12, 0, 1));
      ox.save();
      ox.globalAlpha = pa;
      const px = bx + bw - 216, py = by + 64, pw = 186, ph = 224;
      ox.fillStyle = '#071222';
      ox.fillRect(px, py, pw, ph);
      ox.drawImage(carlIm, px + 5, py + 5, pw - 10, ph - 10);
      ox.strokeStyle = '#58e8ff';
      ox.lineWidth = 2;
      ox.strokeRect(px, py, pw, ph);
      ox.restore();
    }

    // Stamped badge slam below Carl portrait at t >= 0.40
    if (t >= 0.40) {
      const sp = easeOut(clamp((t - 0.40) / 0.10, 0, 1));
      ox.save();
      ox.translate(bx + bw - 134, by + bh - 110);
      ox.rotate(-0.12);
      const sc = lerp(1.8, 1.0, sp);
      ox.scale(sc, sc);
      ox.globalAlpha = sp * 0.94;
      ox.strokeStyle = '#48ff98';
      ox.lineWidth = 4;
      ox.strokeRect(-114, -34, 228, 68);
      ox.fillStyle = 'rgba(18, 76, 46, 0.36)';
      ox.fillRect(-114, -34, 228, 68);
      ox.font = '700 20px "Consolas", monospace';
      ox.fillStyle = '#48ff98';
      ox.textAlign = 'center';
      ox.fillText('VERIFIED HUMAN', 0, -2);
      ox.font = '700 14px "Consolas", monospace';
      ox.fillStyle = '#b8ffda';
      ox.fillText('FATCO BUREAU STAMP', 0, 20);
      ox.restore();
    }

    drawScanlines(0.14);
    if (t < 0.08) drawFade(1 - t / 0.08);
    if (t > 0.90) drawFade((t - 0.90) / 0.10);
    ox.restore();
  }

  // Shot 8: Painted Cast Dossier Flash (4 dual-portrait beats)
  function drawDossierOverlay(t) {
    const pairs = [
      {
        left:  { k: 'CARL',      name: 'CARL DENTON',    role: 'SPECIES: HUMAN (STAMPED)', col: '#48ff98' },
        right: { k: 'YOKO',      name: 'YOKO',           role: 'FATCO TACTICAL OPS',       col: '#68b8ff' },
        tag: 'FILE 01 // FIELD OPERATIVES',
      },
      {
        left:  { k: 'FACE',      name: 'DIRECTOR FACE',  role: 'FATCO DIRECTORATE',        col: '#ff48ff' },
        right: { k: 'LINDA',     name: 'CEO LINDA',      role: 'GATEBOX / MALLJESTIC',     col: '#ff70b8' },
        tag: 'FILE 02 // THE CONSPIRACY',
      },
      {
        left:  { k: 'JB',        name: 'JB GARFIELD',    role: 'NOIR DETECTIVE',           col: '#ffa848' },
        right: { k: 'ROBOCOP',   name: 'ROBO MALL COP',  role: 'HEAVY PATROL UNIT',        col: '#60b0ff' },
        tag: 'FILE 03 // NEVADA SECTOR',
      },
      {
        left:  { k: 'TAKAHASHI', name: 'TAKAHASHI',      role: 'AKIBA STREET TECH',        col: '#48f0d8' },
        right: { k: 'GHOST',     name: 'SPOOKY GHOST',   role: 'SPOOKY SANDS PROPRIETOR',  col: '#d8d8ff' },
        tag: 'FILE 04 // WILD CARDS',
      },
    ];
    const idx = Math.min(3, Math.floor(t * 4));
    const lt = (t * 4) - idx;
    const pair = pairs[idx];
    const snap = easeOut(clamp(lt / 0.18, 0, 1));

    ox.save();
    ox.fillStyle = 'rgba(4, 8, 18, 0.93)';
    ox.fillRect(0, 0, W, H);

    // Diagonal accent stripes
    ox.strokeStyle = 'rgba(72, 180, 255, 0.10)';
    ox.lineWidth = 2;
    for (let x = -H; x < W + H; x += 48) {
      ox.beginPath(); ox.moveTo(x, 0); ox.lineTo(x + H * 0.45, H); ox.stroke();
    }

    // Header bar
    ox.fillStyle = 'rgba(14, 34, 68, 0.92)';
    ox.fillRect(0, 28, W, 46);
    ox.fillStyle = '#ffd24a';
    ox.fillRect(0, 72, W, 2);
    ox.font = '700 20px "Share Tech Mono", monospace';
    ox.fillStyle = '#58e8ff';
    ox.textAlign = 'left';
    ox.fillText('FATCO PERSONNEL DOSSIER // 37 PAINTED PORTRAITS', 44, 58);
    ox.textAlign = 'right';
    ox.fillStyle = '#ffd24a';
    ox.fillText(pair.tag, W - 44, 58);

    const drawCard = (side, spec) => {
      const dir = side === 0 ? -1 : 1;
      const offset = (1 - snap) * 70 * dir;
      const cx = side === 0 ? 116 + offset : W - 116 - 460 + offset;
      const cy = 122;
      const cw = 460, ch = 516;

      ox.save();
      ox.fillStyle = 'rgba(8, 16, 34, 0.94)';
      ox.fillRect(cx, cy, cw, ch);
      ox.strokeStyle = spec.col;
      ox.lineWidth = 2.5;
      ox.strokeRect(cx, cy, cw, ch);

      // Painted portrait (preserving crisp aspect)
      const im = getPortImg(spec.k);
      const px = cx + 62, py = cy + 26, pw = 336, ph = 376;
      ox.fillStyle = '#040812';
      ox.fillRect(px, py, pw, ph);
      if (im && im.complete && im.naturalWidth) {
        ox.drawImage(im, px, py, pw, ph);
      }
      ox.strokeStyle = 'rgba(255,255,255,0.28)';
      ox.lineWidth = 1.5;
      ox.strokeRect(px, py, pw, ph);

      // Nameplate
      ox.fillStyle = spec.col;
      ox.fillRect(cx, cy + ch - 96, 6, 96);
      ox.textAlign = 'center';
      ox.font = '700 36px "Consolas", monospace';
      ox.fillStyle = '#f4faff';
      ox.fillText(spec.name, cx + cw / 2, cy + ch - 52);
      ox.font = '700 16px "Consolas", monospace';
      ox.fillStyle = spec.col;
      ox.fillText(spec.role, cx + cw / 2, cy + ch - 20);
      ox.restore();
    };

    drawCard(0, pair.left);
    drawCard(1, pair.right);

    // Center divider diamond
    ox.fillStyle = '#ffd24a';
    ox.beginPath();
    ox.moveTo(W / 2, H / 2 - 26);
    ox.lineTo(W / 2 + 22, H / 2);
    ox.lineTo(W / 2, H / 2 + 26);
    ox.lineTo(W / 2 - 22, H / 2);
    ox.closePath();
    ox.fill();

    // Subtle white strobe on beat cut
    if (lt < 0.10) drawFlash((1 - lt / 0.10) * 0.25, '#88e8ff');
    drawScanlines(0.10);
    ox.restore();
  }

  // Shot 9: Species Review Glitch Overlay
  function drawTwistGlitch(t) {
    if (t < 0.18 || (t > 0.44 && t < 0.52)) {
      const intensity = t < 0.18 ? (1 - t / 0.18) : 0.7;
      ox.save();
      for (let i = 0; i < 16; i++) {
        const gy = ((i * 73 + Math.floor(t * 240) * 19) % H);
        const gh = 6 + (i % 5) * 8;
        ox.fillStyle = i % 3 === 0 ? `rgba(255,48,140,${0.32 * intensity})`
          : i % 3 === 1 ? `rgba(64,255,140,${0.25 * intensity})`
          : `rgba(80,210,255,${0.28 * intensity})`;
        ox.fillRect(0, gy, W, gh);
      }
      if (t < 0.15) {
        ox.fillStyle = 'rgba(20, 4, 16, 0.85)';
        ox.fillRect(0, H / 2 - 68, W, 136);
        ox.strokeStyle = '#ff4090';
        ox.lineWidth = 3;
        ox.strokeRect(180, H / 2 - 58, W - 360, 116);
        ox.textAlign = 'center';
        ox.font = '700 22px "Share Tech Mono", monospace';
        ox.fillStyle = '#ff4898';
        ox.fillText('!! SIGNAL INTERRUPT // SPECIES REVIEW OVERRIDE !!', W / 2, H / 2 - 14);
        ox.font = '400 44px "VT323", monospace';
        ox.fillStyle = '#ffffff';
        ox.fillText('IT IS NOT THE YEAR 2000.', W / 2, H / 2 + 36);
      }
      ox.restore();
    }
  }

  // Shot 15: Final Title Card Slam + Portrait Wings + Stinger over blazing neon Vegas Strip
  function drawFinalTitle(t) {
    ox.save();
    // Rich dark navy-violet gradient vignette letting the blazing Vegas neon shine softly behind the title!
    const bgA = lerp(0.40, 0.70, easeOut(clamp(t / 0.25, 0, 1)));
    ox.fillStyle = `rgba(5, 8, 20, ${bgA})`;
    ox.fillRect(0, 0, W, H);

    // Cinema bars
    ox.fillStyle = '#02040a';
    ox.fillRect(0, 0, W, 46);
    ox.fillRect(0, H - 46, W, 46);
    ox.fillStyle = 'rgba(72, 216, 255, 0.45)';
    ox.fillRect(0, 46, W, 2);
    ox.fillRect(0, H - 48, W, 2);

    // Radial neon cyber glow behind title
    const rg = ox.createRadialGradient(W / 2, H * 0.44, 24, W / 2, H * 0.44, 440);
    rg.addColorStop(0, 'rgba(64, 210, 255, 0.26)');
    rg.addColorStop(0.55, 'rgba(255, 198, 64, 0.08)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ox.fillStyle = rg;
    ox.fillRect(0, 48, W, H - 96);

    // Side painted portrait wings (Carl left, Director Face & CEO Linda right — generous 800px center corridor!)
    if (t >= 0.24) {
      const wa = easeOut(clamp((t - 0.24) / 0.16, 0, 1));
      const slide = (1 - wa) * 55;
      ox.save();
      ox.globalAlpha = wa * 0.94;
      const drawWing = (key, x, y, w, h, col, label) => {
        ox.fillStyle = 'rgba(6, 12, 26, 0.94)';
        ox.fillRect(x, y, w, h);
        const im = getPortImg(key);
        if (im && im.complete && im.naturalWidth) ox.drawImage(im, x + 4, y + 4, w - 8, h - 26);
        ox.strokeStyle = col;
        ox.lineWidth = 2;
        ox.strokeRect(x, y, w, h);
        ox.fillStyle = col;
        ox.font = '700 12px "Consolas", monospace';
        ox.textAlign = 'center';
        ox.fillText(label, x + w / 2, y + h - 8);
      };
      drawWing('CARL',  30 - slide, 212, 168, 224, '#48ff98', 'CARL DENTON');
      drawWing('FACE',  W - 198 + slide, 118, 168, 206, '#ff48ff', 'DIRECTOR FACE');
      drawWing('LINDA', W - 198 + slide, 344, 168, 206, '#ff70b8', 'CEO LINDA');
      ox.restore();
    }

    // Eyebrow
    if (t >= 0.06) {
      const ea = easeOut(clamp((t - 0.06) / 0.10, 0, 1));
      ox.save();
      ox.globalAlpha = ea;
      ox.textAlign = 'center';
      ox.font = '700 18px "Consolas", monospace';
      ox.fillStyle = '#58e8ff';
      ox.fillText('PRETEND SOFT  //  FIRST-PERSON 3D EDITION', W / 2, 174);
      ox.restore();
    }

    // Main title SLAM at t = 0.12 (auto-fit cleanly inside 760px center zone!)
    if (t >= 0.12) {
      const sp = easeOut(clamp((t - 0.12) / 0.11, 0, 1));
      const sc = lerp(1.45, 1.0, sp);
      ox.save();
      ox.translate(W / 2, 290);
      ox.scale(sc, sc);
      ox.textAlign = 'center';

      // Chromatic split shimmer on slam
      const split = (1 - sp) * 12 + Math.sin(t * 24) * 0.8;
      ox.font = '900 84px "Consolas", "Impact", monospace';
      ox.fillStyle = 'rgba(72, 232, 255, 0.55)';
      ox.fillText('DEUS EX NEVADA', -split, 0);
      ox.fillStyle = 'rgba(255, 64, 160, 0.45)';
      ox.fillText('DEUS EX NEVADA', split, 0);

      // Gold-white gradient core
      const tg = ox.createLinearGradient(0, -70, 0, 14);
      tg.addColorStop(0, '#ffffff');
      tg.addColorStop(0.45, '#ffe888');
      tg.addColorStop(1, '#ffb830');
      ox.fillStyle = tg;
      ox.shadowColor = 'rgba(72, 216, 255, 0.72)';
      ox.shadowBlur = 24;
      ox.fillText('DEUS EX NEVADA', 0, 0);
      ox.restore();

      // Flash right on impact
      if (t >= 0.12 && t < 0.20) {
        drawFlash((1 - (t - 0.12) / 0.08) * 0.55, '#c8f4ff');
      }
    }

    // Subtitle badge: CARL DENTON · 3D EDITION
    if (t >= 0.25) {
      const sa = easeOut(clamp((t - 0.25) / 0.12, 0, 1));
      ox.save();
      ox.globalAlpha = sa;
      const bw = 460, bh = 44, bx = W / 2 - bw / 2, by = 326;
      ox.fillStyle = 'rgba(14, 34, 68, 0.92)';
      ox.fillRect(bx, by, bw, bh);
      ox.strokeStyle = '#ffd24a';
      ox.lineWidth = 2;
      ox.strokeRect(bx, by, bw, bh);
      ox.textAlign = 'center';
      ox.font = '700 22px "Consolas", monospace';
      ox.fillStyle = '#ffd24a';
      ox.fillText('CARL DENTON  ·  3D EDITION', W / 2, by + 29);
      ox.restore();
    }

    // Feature bullet strip (sized strictly inside 760px center zone)
    if (t >= 0.38) {
      const fa = easeOut(clamp((t - 0.38) / 0.14, 0, 1));
      ox.save();
      ox.globalAlpha = fa;
      ox.textAlign = 'center';
      ox.font = '700 22px "Consolas", monospace';
      ox.fillStyle = '#d8f0ff';
      ox.fillText('9 HUBS · 38 MAPS · 25 WEAPONS · 18 AUGS · 4 ENDINGS', W / 2, 434);

      ox.font = '700 15px "Consolas", monospace';
      ox.fillStyle = '#7cb8e8';
      ox.fillText('FIRST-PERSON IMMERSIVE SIM · EXPANDED LAS VEGAS STRIP · SYNTH SOUNDTRACK', W / 2, 470);
      ox.restore();
    }

    // Deadpan stinger
    if (t >= 0.58) {
      const stA = easeOut(clamp((t - 0.58) / 0.12, 0, 1));
      ox.save();
      ox.globalAlpha = stA;
      const bw = 560, bh = 52, bx = W / 2 - bw / 2, by = 526;
      ox.fillStyle = 'rgba(10, 38, 28, 0.90)';
      ox.fillRect(bx, by, bw, bh);
      ox.strokeStyle = '#48ff98';
      ox.lineWidth = 2;
      ox.strokeRect(bx, by, bw, bh);
      ox.textAlign = 'center';
      ox.font = '700 19px "Consolas", monospace';
      ox.fillStyle = '#48ff98';
      ox.fillText('SPECIES: HUMAN (STAMPED)  //  PLAY FREE NOW', W / 2, by + 33);
      ox.restore();
    }

    drawScanlines(0.08);
    if (t > 0.90) drawFade((t - 0.90) / 0.10);
    ox.restore();
  }

  // ---- Shot setup & per-frame choreography ----
  let shotFlags = {};
  function resetFlags() { shotFlags = {}; }
  function once(key, cond, fn) {
    if (cond && !shotFlags[key]) { shotFlags[key] = 1; fn(); }
  }

  window.TR = {
    enterShot(shotId) {
      resetFlags();
      clearOv();
      setHudVisible(!['boot', 'dossier', 'title_slam'].includes(shotId));
      if (shotId === 'boot') {
        enterMap('mall_island', 35.5, 38.0, 34.5, 19.5, 0.14);
        equipLoadout('w_pistol');
        OPT.chat = 0;
      } else if (shotId === 'mall_statue') {
        enterMap('mall_island', 35.5, 38.8, 34.5, 19.5, 0.14);
        equipLoadout('w_pistol');
        seedChat([
          ['mallrat', 'welcome to mall island'],
          ['trueHUMAN', 'carl is human confirmed'],
          ['mr_white_fan', 'bro its in 3D now'],
          ['pilotXfan', 'look at the statue'],
        ], 74);
        say('YOKO', 'Welcome to Mall Island, Carl. Try not to draw attention. You are officially human.');
      } else if (shotId === 'fatco_face') {
        enterMap('fatco_hq', 30.2, 9.8, 30.0, 1.5, 0.13);
        equipLoadout('w_spistol');
        seedChat([
          ['facewatcher', 'director face is watching'],
          ['vent_crawler', 'every room has a vent'],
          ['notacop', 'do not check the vents'],
        ], 92);
        say('FACE', 'Good work, Denton. Ignore the rumors about the Parcel. And stay out of the vents.');
      } else if (shotId === 'lot_stealth') {
        enterMap('lot_streets', 24.5, 35.5, 30.5, 33.2, 0.04);
        equipLoadout('w_prod');
        P.augOn.light = 1;
        P.augOn.silent = 1;
        seedChat([
          ['stealthonly', 'eye glow + run silent'],
          ['ASS_spotter', 'is that the A.S.S. craft'],
          ['pacifist_run', 'nonlethal king'],
        ], 108);
        clearIl();
      } else if (shotId === 'blimp_drop') {
        enterMap('air_hangar', 16.5, 27.8, 32.0, 12.0, 0.15);
        equipLoadout('w_shotgun');
        seedChat([
          ['mr_white_fan', 'THE BLIMP!!'],
          ['lurker_420', 'bro its massive in 3D'],
          ['denial_main', 'aim for the head carl'],
          ['chaos_carl', 'SHOTGUN TIME'],
        ], 146);
      } else if (shotId === 'akiba_rain') {
        enterMap('akiba_streets', 32.0, 25.0, 62.0, 31.0, 0.01);
        equipLoadout('w_bong');
        seedChat([
          ['bongripper', 'THE DRAGONS BONG'],
          ['lurker_420', 'akihabara in the rain'],
          ['gatebox_gal', 'check the arcade row'],
          ['aug_enjoyer', '420 aug'],
        ], 178);
        say('TAKAHASHI', 'Carl! Red Chat and the Lurkers are fighting over the Dragon\'s Bong!');
      } else if (shotId === 'gatebox_lab') {
        enterMap('gatebox_tower', 15.5, 11.2, 10.5, 2.5, 0.04);
        equipLoadout('w_bong');
        P.augOn.ballistic = 1;
        seedChat([
          ['linda_stan', 'WHY ARE THERE 33 TANKS'],
          ['chaos_carl', 'SWITCH TO PLASMA'],
          ['jc_d', 'what a shame'],
        ], 204);
        clearIl();
      } else if (shotId === 'vegas_strip_hero') {
        enterMap('vegas_strip', 54.0, 23.0, 34.0, 14.0, 0.14);
        equipLoadout('w_spistol');
        OPT.chat = 0; // Unobstructed edge-to-edge widescreen neon Strip spectacle!
        // Keep boulevard guards composed during scenic Strip showcase
        if (P.map) {
          for (const e of P.map.ents) {
            if (e.k === 'npc' && (e.team === 'mj' || e.team === 'miws')) { e.state = 'idle'; e.sus = 0; e.viewR = 1; }
          }
        }
        clearIl();
      } else if (shotId === 'vegas_strip_venues') {
        enterMap('vegas_motel', 18.5, 24.5, 18.5, 8.0, 0.07);
        equipLoadout('w_spistol');
        seedChat([
          ['mallrat', 'STARDUST MOTEL POOL!!'],
          ['spookyfan', 'VELVET MIRAGE + LOLA'],
          ['chaos_carl', 'PYRAMID MUSEUM HEIST'],
        ], 244);
        clearIl();
      } else if (shotId === 'spooky_vegas') {
        enterMap('spooky_sands', 14.0, 38.0, 10.5, 22.5, 0.02);
        equipLoadout('w_rifle');
        seedChat([
          ['housewins', 'VEGAS BABY'],
          ['spookyfan', 'SPOOKY GHOST ON STAGE'],
          ['ghostposting', 'play blackjack carl'],
        ], 256);
        clearIl();
      } else if (shotId === 'dossier') {
        enterMap('fatco_hq', 30.5, 14.0, 30.0, 1.5, 0.05);
        OPT.chat = 0;
        clearIl();
      } else if (shotId === 'twist_linda') {
        enterMap('idol_apt', 24.5, 14.5, 19.5, 4.5, 0.03);
        equipLoadout('w_pistol');
        OPT.chat = 0;
        say('OLDFACE', 'Carl... it is not the year 2000. Everything you were briefed on is a prop.');
      } else if (shotId === 'hoover_dam') {
        enterMap('dam_top', 37.0, 20.5, 22.5, 20.5, 0.05);
        equipLoadout('w_gep');
        P.augOn.ballistic = 1;
        seedChat([
          ['chaos_carl', 'GEP GUN!!'],
          ['dentonDenton', 'stick with the prod? NO'],
          ['area51fun', 'MALL WALKER AHEAD'],
        ], 276);
        clearIl();
      } else if (shotId === 'turbine_run') {
        enterMap('dam_inside', 10.5, 12.2, 24.5, 9.2, 0.02);
        equipLoadout('w_rifle');
        P.augOn.light = 1;
        P.augOn.speed = 1;
        seedChat([
          ['mr_white_fan', 'MAN IN WHITE SUIT!'],
          ['denial_main', 'clean headshot'],
          ['stealthonly', 'so much for pacifist'],
        ], 298);
        clearIl();
      } else if (shotId === 'below_core') {
        enterMap('below_core', 31.5, 13.0, 31.5, 20.5, 0.05);
        // Open central sanctuary doorway cleanly so camera glides inside toward the glowing pod
        if (P.map && P.map.doors) {
          for (const k in P.map.doors) { P.map.doors[k].open = 1; P.map.doors[k].o = 1; }
        }
        equipLoadout('w_plasma');
        OPT.chat = 0;
        say('HELIOS', 'The parcel has arrived, Carl Denton. Choose what Nevada becomes.');
      } else if (shotId === 'title_slam') {
        enterMap('vegas_strip', 52.0, 21.8, 78.0, 18.5, 0.16);
        if (P.map) {
          for (const e of P.map.ents) {
            if (e.k === 'npc' && (e.team === 'mj' || e.team === 'miws')) { e.state = 'idle'; e.sus = 0; e.viewR = 1; }
          }
        }
        equipLoadout('w_pistol');
        P.held = null;
        OPT.chat = 0;
        clearIl();
      }
      // Step 2 frames to warm Three.js lighting/textures
      RENDER3D.step(1 / 30);
      RENDER3D.step(1 / 30);
    },

    stepShot(shotId, frameIdx, totalFrames) {
      const t = totalFrames > 1 ? frameIdx / (totalFrames - 1) : 0;
      const e = easeInOut(t);
      clearOv();

      if (shotId === 'boot') {
        poseCam(35.5, 38.0 - e * 1.5, 34.5, 19.5, 0.14 + e * 0.04, t * 4, 0.15);
        RENDER3D.step(1 / 30);
        drawBootOverlay(t);
      } else if (shotId === 'mall_statue') {
        const y = lerp(38.8, 31.8, e);
        const x = 35.5 + Math.sin(t * Math.PI) * 0.9;
        poseCam(x, y, 34.5, 19.5, lerp(0.11, 0.21, e), t * 14, 0.75);
        advanceIl(2.2);
        RENDER3D.step(1 / 30);
        drawVignette(0.32);
        drawLowerPlate('MALL ISLAND · NEVADA', 'THE YEAR IS 2000 (PROBABLY)', t, '#58e8ff');
        if (t < 0.08) drawFade(1 - t / 0.08);
      } else if (shotId === 'fatco_face') {
        const y = lerp(9.8, 4.6, e);
        const x = lerp(30.6, 30.0, e);
        poseCam(x, y, 30.0, 1.5, lerp(0.11, 0.16, e), t * 12, 0.65);
        advanceIl(2.3);
        RENDER3D.step(1 / 30);
        drawVignette(0.34);
        drawLowerPlate('FATCO HEADQUARTERS', 'TRUST THE DIRECTOR', t, '#ff68ff');
      } else if (shotId === 'lot_stealth') {
        const x = lerp(24.5, 28.2, e);
        const y = lerp(35.5, 34.4, e);
        poseCam(x, y, 30.8, 33.2, 0.04 + Math.sin(t * Math.PI) * 0.03, t * 12, 0.65);
        once('prod1', t >= 0.45, () => triggerWeaponFx('prod', 29.2, 33.6, 1.3));
        once('prod2', t >= 0.74, () => triggerWeaponFx('prod', 29.6, 33.4, 1.3));
        RENDER3D.step(1 / 30);
        drawVignette(0.34);
        drawLowerPlate('THE LOT · STEALTH & AUGS', 'EVERY ROOM HAS A VENT', t, '#48ff98');
        if (t > 0.92) drawFlash((t - 0.92) / 0.08 * 0.65, '#90f0ff');
      } else if (shotId === 'blimp_drop') {
        // HERO SHOT: sweeping dolly across Hangar Three revealing our full 3D crashed Pretend Co. blimp!
        const x = lerp(16.0, 38.5, e);
        const y = lerp(28.0, 26.2, e);
        const lookX = lerp(31.0, 33.5, e);
        const lookY = lerp(12.0, 12.5, e);
        const pitch = lerp(0.14, 0.19, Math.sin(t * Math.PI * 0.85));
        poseCam(x, y, lookX, lookY, pitch, t * 16, 0.85);
        once('shot1', t >= 0.28, () => triggerWeaponFx('shotgun', 25.5, 25.0, 1.4));
        once('shot2', t >= 0.62, () => triggerWeaponFx('shotgun', 36.0, 21.5, 1.6));
        RENDER3D.step(1 / 30);
        drawVignette(0.28);
        if (t < 0.09) drawFlash((1 - t / 0.09) * 0.55, '#ffe898');
        drawLowerPlate('HANGAR THREE · CRASH SITE', '25 FIRST-PERSON WEAPONS', t, '#ffd24a');
      } else if (shotId === 'akiba_rain') {
        const x = lerp(32.0, 52.0, e);
        const y = 25.0 + Math.sin(t * Math.PI) * 0.9;
        poseCam(x, y, x + 18.0, y + 6.0, 0.01, t * 14, 0.75);
        advanceIl(2.4);
        once('bong1', t >= 0.52, () => triggerWeaponFx('bong', x + 2.5, y + 0.8, 1.3));
        RENDER3D.step(1 / 30);
        drawVignette(0.30);
        drawLowerPlate('AKIHABARA · NEON RAIN', '9 HUBS · 38 INTERCONNECTED MAPS', t, '#58e8ff');
      } else if (shotId === 'gatebox_lab') {
        const x = lerp(15.5, 24.0, e);
        const y = lerp(11.2, 9.4, e);
        poseCam(x, y, lerp(10.5, 17.0, e), 2.5, 0.04, t * 14, 0.80);
        once('gb_bong', t >= 0.14, () => triggerWeaponFx('bong', 13.0, 6.5, 1.3));
        once('gb_swap', t >= 0.36, () => swapWeapon('w_plasma'));
        once('gb_pl1', t >= 0.44, () => triggerWeaponFx('plasma', 18.5, 3.8, 1.3));
        once('gb_pl2', t >= 0.72, () => triggerWeaponFx('plasma', 21.5, 6.5, 1.35));
        RENDER3D.step(1 / 30);
        drawVignette(0.30);
        drawLowerPlate('GATEBOX TOWER · CLONE LABS', 'SHOOT, SNEAK, HACK, OR TALK', t, '#ff70b8');
      } else if (shotId === 'vegas_strip_hero') {
        // HERO TWO-BEAT LAS VEGAS STRIP NEON SPECTACLE!
        if (t < 0.52) {
          const lt = easeInOut(t / 0.52);
          const x = lerp(54.0, 41.5, lt);
          const y = lerp(23.2, 21.6, lt);
          poseCam(x, y, lerp(36.0, 22.0, lt), lerp(14.5, 16.5, lt), lerp(0.15, 0.17, lt), t * 14, 0.65);
        } else {
          const lt = easeInOut((t - 0.52) / 0.48);
          const x = lerp(49.5, 68.0, lt);
          const y = lerp(20.8, 21.8, lt);
          poseCam(x, y, lerp(78.0, 92.0, lt), lerp(19.5, 17.5, lt), lerp(0.15, 0.18, lt), t * 15, 0.70);
        }
        RENDER3D.step(1 / 30);
        if (t < 0.07) drawFlash((1 - t / 0.07) * 0.40, '#ff70d0');
        if (t >= 0.52 && t < 0.59) drawFlash((1 - (t - 0.52) / 0.07) * 0.48, '#58f4ff');
        drawVignette(0.24);
        drawLowerPlate('LAS VEGAS · THE STRIP', 'NEON · CASINOS · CURFEW', t, '#ff58c8');
      } else if (shotId === 'vegas_strip_venues') {
        // THREE-BEAT EXPANDED STRIP VENUES: Stardust Motel -> Velvet Mirage (Lola) -> Pyramid Museum Heist!
        if (t < 0.34) {
          const lt = easeInOut(t / 0.34);
          poseCam(18.5, lerp(24.5, 18.2, lt), 18.5, 6.5, lerp(0.06, 0.10, lt), t * 14, 0.65);
          RENDER3D.step(1 / 30);
          drawVignette(0.28);
          drawLowerPlate('THE STARDUST MOTEL', 'OPEN-AIR POOL · ELVIS FEUD · VIP PASS', t / 0.34, '#48f4ff');
        } else if (t < 0.67) {
          once('vv_lounge', true, () => {
            enterMap('vegas_lounge', 16.5, 25.5, 20.5, 16.5, 0.02);
            equipLoadout('w_spistol');
            say('LOLA', 'Malljestic locked my Order Stage Ledger in the backroom. Check the vent behind the bar.');
          });
          const lt = easeInOut((t - 0.34) / 0.33);
          poseCam(lerp(15.5, 19.8, lt), lerp(25.5, 19.6, lt), 20.5, 16.0, 0.03, t * 14, 0.65);
          advanceIl(3.1);
          RENDER3D.step(1 / 30);
          if (t < 0.39) drawFlash((1 - (t - 0.34) / 0.05) * 0.40, '#ff68c8');
          drawVignette(0.28);
          drawLowerPlate('THE VELVET MIRAGE LOUNGE', 'PLAYABLE SLOTS · NEW HEISTS & LORE', (t - 0.34) / 0.33, '#ff68c8');
        } else {
          once('vv_pyr', true, () => {
            enterMap('vegas_pyramid', 21.5, 28.5, 21.5, 14.0, 0.04);
            equipLoadout('w_rifle');
            clearIl();
          });
          const lt = easeInOut((t - 0.67) / 0.33);
          poseCam(lerp(21.5, 21.5, lt), lerp(28.5, 20.8, lt), 21.5, 14.0, 0.04, t * 18, 0.85);
          once('vp_r1', t >= 0.77, () => triggerWeaponFx('rifle', 21.5, 19.5, 1.45));
          once('vp_r2', t >= 0.87, () => triggerWeaponFx('rifle', 21.5, 15.0, 1.50));
          RENDER3D.step(1 / 30);
          if (t < 0.72) drawFlash((1 - (t - 0.67) / 0.05) * 0.40, '#ffe066');
          drawVignette(0.28);
          drawLowerPlate('THE PYRAMID OF PRETEND', 'MUSEUM OF MAGIC · CURFEW COMMAND', (t - 0.67) / 0.33, '#ffd24a');
        }
      } else if (shotId === 'spooky_vegas') {
        // Two-beat Vegas showcase: Casino slots/tables -> cut to Spooky Ghost floating on stage!
        if (t < 0.50) {
          const lt = easeInOut(t / 0.50);
          poseCam(lerp(13.5, 18.5, lt), lerp(38.0, 30.0, lt), 10.5, 22.0, 0.03, t * 14, 0.75);
        } else {
          once('ghost_cut', true, () => {
            P.augOn.light = 1; // illuminate Spooky Ghost & grand piano brightly!
            say('GHOST', 'Welcome to the Spooky Sands, baby. The house always haunts.');
          });
          const lt = easeInOut((t - 0.50) / 0.50);
          poseCam(lerp(14.5, 11.2, lt), lerp(12.2, 9.2, lt), 9.5, 7.5, 0.05, t * 12, 0.55);
          advanceIl(2.8);
        }
        RENDER3D.step(1 / 30);
        if (t >= 0.50 && t < 0.56) drawFlash((1 - (t - 0.50) / 0.06) * 0.35, '#ff88b8');
        drawVignette(0.30);
        drawLowerPlate('LAS VEGAS · THE SPOOKY SANDS', 'THE HOUSE ALWAYS HAUNTS', t, '#ffd24a');
      } else if (shotId === 'dossier') {
        poseCam(30.5, 14.0, 30.0, 1.5, 0.05, 0, 0);
        RENDER3D.step(1 / 30);
        drawDossierOverlay(t);
      } else if (shotId === 'twist_linda') {
        const x = lerp(24.5, 21.5, e);
        const y = lerp(14.5, 8.2, e);
        poseCam(x, y, 19.5, 4.5, 0.04, t * 10, 0.55);
        advanceIl(2.1);
        RENDER3D.step(1 / 30);
        drawVignette(0.38);
        drawTwistGlitch(t);
        if (t >= 0.22) {
          drawLowerPlate('SPECIES REVIEW // OVERRIDE', 'EVERYTHING IS A PROP', (t - 0.22) / 0.78, '#ff4898');
        }
      } else if (shotId === 'hoover_dam') {
        const x = lerp(37.0, 29.2, e);
        const y = lerp(20.6, 19.8, e);
        poseCam(x, y, 22.5, 20.5, 0.05, t * 14, 0.75);
        once('gep1', t >= 0.34, () => triggerWeaponFx('rocket', 22.8, 20.5, 1.6));
        once('gep2', t >= 0.72, () => triggerWeaponFx('rocket', 25.8, 21.2, 1.4));
        RENDER3D.step(1 / 30);
        drawVignette(0.28);
        drawLowerPlate('HOOVER DAM · HEAVY ARSENAL', 'AUGMENTATIONS · SKILLS · CHAOS', t, '#ff9838');
      } else if (shotId === 'turbine_run') {
        const x = lerp(10.5, 25.5, e);
        const y = 12.2 + Math.sin(t * Math.PI * 2) * 0.45;
        poseCam(x, y, x + 12.0, 9.2, 0.03, t * 20, 0.95);
        once('r1', t >= 0.16, () => triggerWeaponFx('rifle', 24.5, 13.5, 1.55));
        once('r2', t >= 0.26, () => triggerWeaponFx('rifle', 24.5, 12.8, 1.65));
        once('r3', t >= 0.36, () => triggerWeaponFx('rifle', 28.0, 10.5, 1.50));
        once('r4', t >= 0.62, () => triggerWeaponFx('rifle', 36.0, 10.2, 1.50));
        once('r5', t >= 0.72, () => triggerWeaponFx('rifle', 40.0, 10.8, 1.55));
        RENDER3D.step(1 / 30);
        drawVignette(0.32);
        drawLowerPlate('TURBINE GALLERY · FULL 3D', 'HEADSHOTS · LOCKPICKS · VENTS', t, '#58e8ff');
      } else if (shotId === 'below_core') {
        const y = lerp(13.0, 18.2, e);
        const x = 31.5 + Math.sin(t * Math.PI) * 0.45;
        poseCam(x, y, 31.5, 20.5, lerp(0.04, 0.11, e), t * 10, 0.45);
        advanceIl(2.0);
        RENDER3D.step(1 / 30);
        drawVignette(0.38);
        drawLowerPlate('BELOW NEVADA · THE CORE', 'FOUR ENDINGS · ONE CHOICE', t, '#ffe066');
        if (t > 0.90) drawFade((t - 0.90) / 0.10);
      } else if (shotId === 'title_slam') {
        const cx = lerp(51.0, 63.5, e);
        const cy = lerp(21.8, 20.8, e);
        poseCam(cx, cy, lerp(78.0, 92.0, e), lerp(18.5, 17.5, e), lerp(0.15, 0.19, e), 0, 0);
        RENDER3D.step(1 / 30);
        drawFinalTitle(t);
      }
    },
  };
}

// ============================================================================
// ORIGINAL 48kHz STEREO DEUS EX CYBERPUNK SOUNDTRACK + FRAME-SYNCED SFX
// Rendered deterministically in-browser via OfflineAudioContext
// ============================================================================
async function synthesizeSoundtrackWav(page, totalSec, shotsMeta) {
  const wavBase64 = await page.evaluate(async ({ totalSec, shots }) => {
    const SR = 48000;
    const len = Math.ceil((totalSec + 0.3) * SR);
    const ctx = new OfflineAudioContext(2, len, SR);

    // Master bus: warm saturation + subtle stereo delay + compressor
    const master = ctx.createGain();
    master.gain.value = 0.85;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 14;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    comp.release.value = 0.14;
    master.connect(comp);
    comp.connect(ctx.destination);

    // Stereo slapback/cyber-reverb bus
    const verbIn = ctx.createGain();
    verbIn.gain.value = 0.26;
    const dL = ctx.createDelay(0.5); dL.delayTime.value = 0.245;
    const dR = ctx.createDelay(0.5); dR.delayTime.value = 0.368;
    const fL = ctx.createBiquadFilter(); fL.type = 'lowpass'; fL.frequency.value = 2600;
    const fR = ctx.createBiquadFilter(); fR.type = 'lowpass'; fR.frequency.value = 2200;
    const fbL = ctx.createGain(); fbL.gain.value = 0.34;
    const fbR = ctx.createGain(); fbR.gain.value = 0.34;
    const merger = ctx.createChannelMerger(2);
    verbIn.connect(dL); dL.connect(fL); fL.connect(fbL); fbL.connect(dR); fL.connect(merger, 0, 0);
    verbIn.connect(dR); dR.connect(fR); fR.connect(fbR); fbR.connect(dL); fR.connect(merger, 0, 1);
    merger.connect(master);

    // Noise buffer
    const nBuf = ctx.createBuffer(1, SR * 2, SR);
    const nd = nBuf.getChannelData(0);
    let seed = 1337;
    for (let i = 0; i < nd.length; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      nd[i] = (seed / 4294967296) * 2 - 1;
    }

    const midi = n => 440 * Math.pow(2, (n - 69) / 12);
    const shotMap = {};
    for (const s of shots) shotMap[s.id] = s;

    const BPM = 122;
    const BEAT = 60 / BPM;
    const STEP = BEAT / 4; // 16th note
    const DROP_T = shotMap.blimp_drop.t0;     // 13.6s
    const TWIST_T = shotMap.twist_linda.t0;   // 31.1s
    const CLIMAX_T = shotMap.hoover_dam.t0;   // 35.2s
    const END_T = shotMap.title_slam.t0;      // 46.6s

    // ---- Synth voices ----
    function playBrassPad(t, dur, notes, gain = 0.14, cutoff = 1600) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + Math.min(0.45, dur * 0.3));
      g.gain.setValueAtTime(gain * 0.85, t + dur - 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.12);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(cutoff * 0.55, t);
      lp.frequency.linearRampToValueAtTime(cutoff, t + Math.min(0.6, dur * 0.4));
      lp.frequency.exponentialRampToValueAtTime(cutoff * 0.45, t + dur);
      lp.Q.value = 1.6;
      lp.connect(g);
      g.connect(master);
      g.connect(verbIn);

      for (const n of notes) {
        for (const det of [-8, 8]) {
          const o = ctx.createOscillator();
          o.type = 'sawtooth';
          o.frequency.setValueAtTime(midi(n), t);
          o.detune.value = det;
          o.connect(lp);
          o.start(t);
          o.stop(t + dur + 0.15);
        }
      }
    }

    function playBass(t, dur, note, gain = 0.28, bright = 900) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(midi(note), t);
      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(midi(note - 12), t);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(bright, t);
      lp.frequency.exponentialRampToValueAtTime(160, t + dur);
      lp.Q.value = 4.2;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      o.connect(lp);
      lp.connect(g);
      const sg = ctx.createGain(); sg.gain.value = 0.55;
      sub.connect(sg); sg.connect(g);
      g.connect(master);

      o.start(t); o.stop(t + dur + 0.03);
      sub.start(t); sub.stop(t + dur + 0.03);
    }

    function playArp(t, dur, note, gain = 0.11, pan = 0) {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.setValueAtTime(midi(note), t);
      const bp = ctx.createBiquadFilter();
      bp.type = 'lowpass';
      bp.frequency.setValueAtTime(3400, t);
      bp.frequency.exponentialRampToValueAtTime(520, t + dur);
      bp.Q.value = 3.0;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const p = ctx.createStereoPanner(); p.pan.value = pan;
      o.connect(bp); bp.connect(g); g.connect(p); p.connect(master); p.connect(verbIn);
      o.start(t); o.stop(t + dur + 0.02);
    }

    function playLead(t, dur, note, gain = 0.13) {
      const o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.setValueAtTime(midi(note), t);
      const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.setValueAtTime(midi(note + 12), t);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2800; lp.Q.value = 2.0;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.03);
      g.gain.setValueAtTime(gain * 0.8, t + dur * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
      o1.connect(lp);
      const g2 = ctx.createGain(); g2.gain.value = 0.35; o2.connect(g2); g2.connect(lp);
      lp.connect(g); g.connect(master); g.connect(verbIn);
      o1.start(t); o1.stop(t + dur + 0.12);
      o2.start(t); o2.stop(t + dur + 0.12);
    }

    function playKick(t, gain = 0.52) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(145, t);
      o.frequency.exponentialRampToValueAtTime(38, t + 0.11);
      const g = ctx.createGain();
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 0.26);
    }

    function playSnare(t, gain = 0.28) {
      const ns = ctx.createBufferSource(); ns.buffer = nBuf;
      const hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 1850; hp.Q.value = 0.8;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(gain, t);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
      ns.connect(hp); hp.connect(ng); ng.connect(master); ng.connect(verbIn);
      ns.start(t); ns.stop(t + 0.19);

      const o = ctx.createOscillator(); o.type = 'triangle';
      o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(110, t + 0.08);
      const og = ctx.createGain(); og.gain.setValueAtTime(gain * 0.65, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      o.connect(og); og.connect(master);
      o.start(t); o.stop(t + 0.11);
    }

    function playHat(t, open = false, gain = 0.085) {
      const ns = ctx.createBufferSource(); ns.buffer = nBuf;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7400;
      const g = ctx.createGain();
      const d = open ? 0.15 : 0.045;
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      ns.connect(hp); hp.connect(g); g.connect(master);
      ns.start(t); ns.stop(t + d + 0.01);
    }

    // ---- Iconic Deus Ex D-minor chord progression (4-bar loop: Dm -> Bb -> Gm -> A7) ----
    const CHORDS = [
      { root: 38, pad: [50, 57, 62, 65, 69], arp: [62, 65, 69, 72, 69, 65, 62, 57] }, // Dm9
      { root: 34, pad: [46, 53, 58, 62, 65], arp: [58, 62, 65, 69, 65, 62, 58, 53] }, // Bbmaj7
      { root: 43, pad: [43, 50, 55, 58, 62], arp: [55, 58, 62, 65, 62, 58, 55, 50] }, // Gm7
      { root: 45, pad: [45, 52, 57, 61, 64], arp: [57, 61, 64, 67, 64, 61, 57, 52] }, // A7
    ];

    // Iconic UNATCO/Cyberpunk lead motif (16 steps per bar)
    const MOTIF = [
      [0, 74, 3], [4, 72, 2], [6, 69, 2], [8, 70, 4], [12, 69, 4],
      [0, 65, 3], [4, 69, 3], [8, 74, 4], [12, 72, 4],
      [0, 70, 3], [4, 69, 3], [8, 67, 4], [12, 65, 4],
      [0, 64, 3], [4, 67, 3], [8, 69, 4], [12, 73, 4],
    ];

    const BAR_DUR = BEAT * 4;
    const totalBars = Math.ceil(END_T / BAR_DUR);

    for (let bar = 0; bar < totalBars; bar++) {
      const bt = bar * BAR_DUR;
      if (bt >= END_T - 0.1) break;
      const ch = CHORDS[bar % 4];
      const inAct1 = bt < DROP_T - 0.2;
      const inDrop = bt >= DROP_T - 0.2 && bt < TWIST_T - 0.2;
      const inTwist = bt >= TWIST_T - 0.2 && bt < CLIMAX_T - 0.2;
      const inClimax = bt >= CLIMAX_T - 0.2;

      // Pad chords
      if (inAct1) {
        playBrassPad(bt, BAR_DUR * 0.98, ch.pad, 0.12, 1250);
      } else if (inDrop) {
        playBrassPad(bt, BAR_DUR * 0.96, ch.pad, 0.15, 2200);
      } else if (inTwist) {
        playBrassPad(bt, BAR_DUR * 0.96, [ch.pad[0], ch.pad[1], ch.pad[3] + 1], 0.11, 1050);
      } else if (inClimax) {
        playBrassPad(bt, BAR_DUR * 0.98, [...ch.pad, ch.pad[2] + 12], 0.17, 2900);
      }

      // 16th-note grid per bar
      for (let st = 0; st < 16; st++) {
        const t = bt + st * STEP;
        if (t >= END_T) break;

        if (inAct1) {
          // Moody Deus Ex pulsing sonar bass + sparse metallic hats
          if (st % 4 === 0) playBass(t, STEP * 2.4, ch.root, 0.19, 480);
          if (st % 2 === 0 && bt >= 3.0) playArp(t, STEP * 1.4, ch.arp[(st / 2) % 8], 0.065, st % 4 === 0 ? -0.35 : 0.35);
          if (bt >= 6.8 && st % 4 === 2) playHat(t, false, 0.055);
          if (bt >= 10.2 && (st === 0 || st === 10)) playKick(t, 0.34);
        } else if (inDrop || inClimax) {
          // Full Cyberpunk Breakbeat (Deus Ex Hong Kong / Area 51 energy!)
          const kickPattern = inClimax ? [0, 3, 6, 8, 10, 14] : [0, 6, 10];
          const snarePattern = [4, 12];
          if (kickPattern.includes(st)) playKick(t, inClimax ? 0.56 : 0.50);
          if (snarePattern.includes(st)) playSnare(t, inClimax ? 0.32 : 0.27);
          if (st === 15 && (bar % 2 === 1)) playSnare(t, 0.16);
          playHat(t, st === 14 || st === 6, st % 2 === 0 ? 0.085 : 0.05);

          // Acid 16th bassline
          const bassOct = (st % 4 === 2 || st === 11) ? 12 : 0;
          if ([0, 2, 3, 6, 8, 10, 11, 14].includes(st)) {
            playBass(t, STEP * 1.35, ch.root + bassOct, inClimax ? 0.28 : 0.25, inClimax ? 1450 : 1100);
          }
          // Stereo synth arp
          playArp(t, STEP * 1.15, ch.arp[st % 8] + (inClimax && st % 4 === 3 ? 12 : 0), 0.085, (st % 2 ? 0.42 : -0.42));
        } else if (inTwist) {
          // Half-time ominous pulse during Species Review twist
          if (st === 0) playKick(t, 0.42);
          if (st === 8) playSnare(t, 0.20);
          if (st % 2 === 0) playArp(t, STEP * 1.5, ch.arp[(st / 2) % 8] + 12, 0.07, Math.sin(st) * 0.5);
          if (st === 0 || st === 8) playBass(t, STEP * 4, ch.root, 0.24, 650);
        }
      }

      // Soaring synth lead during Drop & Climax
      if (inDrop || inClimax) {
        const barIdx = bar % 4;
        const barNotes = barIdx === 0 ? MOTIF.slice(0, 5)
          : barIdx === 1 ? MOTIF.slice(5, 9)
          : barIdx === 2 ? MOTIF.slice(9, 13)
          : MOTIF.slice(13);
        for (const [st, note, sdur] of barNotes) {
          const nt = bt + st * STEP;
          if (nt < END_T) playLead(nt, sdur * STEP * 0.92, note + (inClimax ? 12 : 0), inClimax ? 0.12 : 0.10);
        }
      }
    }

    // ---- Frame-Synced SFX Cues ----
    function sfxImpact(t, gain = 0.65, pitch0 = 95, dur = 1.6) {
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(pitch0, t);
      o.frequency.exponentialRampToValueAtTime(28, t + dur * 0.85);
      const g = ctx.createGain();
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + dur + 0.05);

      const ns = ctx.createBufferSource(); ns.buffer = nBuf;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2200, t); lp.frequency.exponentialRampToValueAtTime(140, t + dur * 0.7);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(gain * 0.55, t);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.75);
      ns.connect(lp); lp.connect(ng); ng.connect(master); ng.connect(verbIn);
      ns.start(t); ns.stop(t + dur);
    }

    function sfxInfolink(t) {
      [880, 1175, 1568].forEach((f, i) => {
        const o = ctx.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(f, t + i * 0.055);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.14, t + i * 0.055);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.055 + 0.12);
        o.connect(g); g.connect(master); g.connect(verbIn);
        o.start(t + i * 0.055); o.stop(t + i * 0.055 + 0.14);
      });
    }

    function sfxZap(t) {
      const o = ctx.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(920, t); o.frequency.exponentialRampToValueAtTime(180, t + 0.22);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.24, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 0.26);
    }

    function sfxGun(t, heavy = false) {
      const ns = ctx.createBufferSource(); ns.buffer = nBuf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.setValueAtTime(heavy ? 650 : 1400, t); bp.Q.value = 0.7;
      const g = ctx.createGain();
      g.gain.setValueAtTime(heavy ? 0.52 : 0.28, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (heavy ? 0.34 : 0.14));
      ns.connect(bp); bp.connect(g); g.connect(master); g.connect(verbIn);
      ns.start(t); ns.stop(t + (heavy ? 0.36 : 0.16));
      playKick(t, heavy ? 0.58 : 0.26);
    }

    function sfxPlasma(t) {
      const o = ctx.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(1400, t); o.frequency.exponentialRampToValueAtTime(190, t + 0.25);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 3;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(bp); bp.connect(g); g.connect(master); g.connect(verbIn);
      o.start(t); o.stop(t + 0.30);
    }

    function sfxWhoosh(t) {
      const ns = ctx.createBufferSource(); ns.buffer = nBuf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.setValueAtTime(280, t); bp.frequency.exponentialRampToValueAtTime(1900, t + 0.18); bp.Q.value = 2.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.28, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      ns.connect(bp); bp.connect(g); g.connect(master);
      ns.start(t); ns.stop(t + 0.26);
    }

    function sfxGlitch(t) {
      for (let i = 0; i < 6; i++) {
        const o = ctx.createOscillator(); o.type = 'square';
        o.frequency.setValueAtTime(180 + (i * 317) % 1100, t + i * 0.045);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.24, t + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.045 + 0.04);
        o.connect(g); g.connect(master);
        o.start(t + i * 0.045); o.stop(t + i * 0.045 + 0.042);
      }
      sfxImpact(t, 0.55, 110, 0.9);
    }

    // Schedule exact shot SFX
    // Shot 0: boot terminal blips + VERIFIED HUMAN stamp
    for (let i = 0; i < 6; i++) {
      const bt = 0.2 + i * 0.42;
      const o = ctx.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(640 + i * 70, bt);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.06, bt); g.gain.exponentialRampToValueAtTime(0.0001, bt + 0.04);
      o.connect(g); g.connect(master); o.start(bt); o.stop(bt + 0.05);
    }
    sfxImpact(shotMap.boot.t0 + shotMap.boot.dur * 0.40, 0.34, 150, 0.35);

    // Shot 1 & 2: Infolink chimes
    sfxInfolink(shotMap.mall_statue.t0 + 0.15);
    sfxInfolink(shotMap.fatco_face.t0 + 0.15);

    // Shot 3: Riot Prod zaps
    sfxZap(shotMap.lot_stealth.t0 + shotMap.lot_stealth.dur * 0.45);
    sfxZap(shotMap.lot_stealth.t0 + shotMap.lot_stealth.dur * 0.74);

    // Shot 4: THE DROP impact + Shotgun blasts!
    sfxImpact(shotMap.blimp_drop.t0, 0.72, 110, 1.5);
    sfxGun(shotMap.blimp_drop.t0 + shotMap.blimp_drop.dur * 0.28, true);
    sfxGun(shotMap.blimp_drop.t0 + shotMap.blimp_drop.dur * 0.62, true);

    // Shot 5: Akihabara Infolink + Dragon's Bong slash
    sfxInfolink(shotMap.akiba_rain.t0 + 0.15);
    sfxWhoosh(shotMap.akiba_rain.t0 + shotMap.akiba_rain.dur * 0.52);

    // Shot 6: Gatebox Tower Dragon's Bong + Plasma shots
    sfxWhoosh(shotMap.gatebox_lab.t0 + shotMap.gatebox_lab.dur * 0.14);
    sfxPlasma(shotMap.gatebox_lab.t0 + shotMap.gatebox_lab.dur * 0.44);
    sfxPlasma(shotMap.gatebox_lab.t0 + shotMap.gatebox_lab.dur * 0.72);

    // Shot 7: NEW Las Vegas Strip Hero Spectacle — neon drop + mid-shot flash cut
    sfxImpact(shotMap.vegas_strip_hero.t0, 0.62, 118, 1.15);
    sfxWhoosh(shotMap.vegas_strip_hero.t0 + shotMap.vegas_strip_hero.dur * 0.50);
    sfxImpact(shotMap.vegas_strip_hero.t0 + shotMap.vegas_strip_hero.dur * 0.52, 0.52, 130, 0.75);

    // Shot 8: NEW Expanded Vegas Venues (Stardust -> Velvet Mirage Lola -> Pyramid Museum rifle shots)
    sfxWhoosh(shotMap.vegas_strip_venues.t0 + shotMap.vegas_strip_venues.dur * 0.34);
    sfxInfolink(shotMap.vegas_strip_venues.t0 + shotMap.vegas_strip_venues.dur * 0.37);
    sfxWhoosh(shotMap.vegas_strip_venues.t0 + shotMap.vegas_strip_venues.dur * 0.67);
    sfxGun(shotMap.vegas_strip_venues.t0 + shotMap.vegas_strip_venues.dur * 0.77, false);
    sfxGun(shotMap.vegas_strip_venues.t0 + shotMap.vegas_strip_venues.dur * 0.87, false);

    // Shot 9: Vegas Spooky Ghost cut
    sfxInfolink(shotMap.spooky_vegas.t0 + shotMap.spooky_vegas.dur * 0.50);

    // Shot 8: Cast dossier 4 crisp beat hits
    for (let i = 0; i < 4; i++) {
      sfxImpact(shotMap.dossier.t0 + i * (shotMap.dossier.dur / 4), 0.36, 160 + i * 15, 0.28);
    }

    // Shot 9: Species Review Glitch Tear + Old Face Infolink
    sfxGlitch(shotMap.twist_linda.t0 + 0.04);
    sfxInfolink(shotMap.twist_linda.t0 + 0.75);

    // Shot 10: Hoover Dam G.E.P. Gun Rockets!
    sfxImpact(shotMap.hoover_dam.t0, 0.60, 105, 1.0);
    sfxImpact(shotMap.hoover_dam.t0 + shotMap.hoover_dam.dur * 0.34, 0.78, 120, 1.25);
    sfxImpact(shotMap.hoover_dam.t0 + shotMap.hoover_dam.dur * 0.72, 0.72, 115, 1.15);

    // Shot 11: Turbine Gallery rifle bursts
    for (const frac of [0.16, 0.26, 0.36, 0.62, 0.72]) {
      sfxGun(shotMap.turbine_run.t0 + shotMap.turbine_run.dur * frac, false);
    }

    // Shot 12: Below Core Helios Infolink
    sfxInfolink(shotMap.below_core.t0 + 0.25);

    // Shot 13: Final Title Card Slam + lush Deus Ex D-minor resolution chord!
    const slamT = shotMap.title_slam.t0 + shotMap.title_slam.dur * 0.12;
    sfxImpact(slamT, 0.85, 105, 2.6);
    playBrassPad(slamT, 5.4, [38, 50, 57, 62, 65, 69, 74], 0.22, 2600);
    // Final stinger chime
    const stingerT = shotMap.title_slam.t0 + shotMap.title_slam.dur * 0.58;
    sfxInfolink(stingerT);

    const rendered = await ctx.startRendering();
    // Encode 16-bit PCM stereo WAV
    const numCh = 2;
    const samples = rendered.length;
    const buf = new ArrayBuffer(44 + samples * numCh * 2);
    const dv = new DataView(buf);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    dv.setUint32(4, 36 + samples * numCh * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, numCh, true);
    dv.setUint32(24, SR, true);
    dv.setUint32(28, SR * numCh * 2, true);
    dv.setUint16(32, numCh * 2, true);
    dv.setUint16(34, 16, true);
    writeStr(36, 'data');
    dv.setUint32(40, samples * numCh * 2, true);
    const L = rendered.getChannelData(0);
    const R = rendered.getChannelData(1);
    let off = 44;
    for (let i = 0; i < samples; i++) {
      const vl = Math.max(-1, Math.min(1, L[i]));
      const vr = Math.max(-1, Math.min(1, R[i]));
      dv.setInt16(off, (vl < 0 ? vl * 0x8000 : vl * 0x7fff) | 0, true); off += 2;
      dv.setInt16(off, (vr < 0 ? vr * 0x8000 : vr * 0x7fff) | 0, true); off += 2;
    }
    const bytes = new Uint8Array(buf);
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }, { totalSec, shots: shotsMeta });

  fs.mkdirSync(path.dirname(WAV_PATH), { recursive: true });
  fs.writeFileSync(WAV_PATH, Buffer.from(wavBase64, 'base64'));
  console.log(`Soundtrack synthesized: ${WAV_PATH} (${(fs.statSync(WAV_PATH).size / 1048576).toFixed(2)} MB)`);
}

function runCmd(bin, args, label) {
  const res = spawnSync(bin, args, { stdio: 'pipe', encoding: 'utf8' });
  if (res.status !== 0) {
    console.error(`${label} FAILED (exit ${res.status}):\n${res.stderr}`);
    process.exit(1);
  }
  return res.stdout;
}

async function main() {
  const { chromium } = resolvePlaywright();
  const { server, baseUrl } = await startStaticServer();
  let browser = null;
  const pageErrors = [];

  try {
    console.log(`DX3D Trailer Generator — ${SHOTS.length} shots, ${TOTAL_FRAMES} frames (${TOTAL_SEC.toFixed(2)}s @ ${FPS}fps) [mode=${PREVIEW ? 'PREVIEW' : ONLY ? 'ONLY' : 'FULL'}]`);
    browser = await chromium.launch({
      headless: true,
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--ignore-gpu-blocklist',
        '--autoplay-policy=no-user-gesture-required',
      ],
    });
    const context = await browser.newContext({
      viewport: { width: WIDTH, height: HEIGHT },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    page.on('pageerror', err => pageErrors.push(String(err)));
    page.on('console', msg => {
      if (msg.type() === 'error') pageErrors.push('console.error: ' + msg.text());
    });

    // Deterministic rAF freeze + BOT mode before any game script executes
    await page.addInitScript(() => {
      window.BOT = 1;
      const origRAF = window.requestAnimationFrame.bind(window);
      window.__TR_FREEZE = false;
      window.requestAnimationFrame = cb => {
        if (window.__TR_FREEZE) return 0;
        return origRAF(cb);
      };
    });

    // Fulfill external Google Fonts cleanly with empty CSS so headless capture has 0 network errors
    await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await page.route('https://fonts.gstatic.com/**', r => r.fulfill({ status: 200, contentType: 'font/woff2', body: '' }));

    await page.goto(`${baseUrl}/dx3d/index.html?map=mall_island`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => {
      return Boolean(
        typeof RENDER3D !== 'undefined' &&
        typeof MAPS !== 'undefined' &&
        typeof P !== 'undefined' && P && P.map &&
        typeof PORT_EL !== 'undefined' &&
        typeof WPN_IMG !== 'undefined'
      );
    }, { timeout: 25000 });

    // Trigger preload of all Codex weapon viewmodels and wait for painted portraits + weapons to decode
    await page.evaluate(async () => {
      if (typeof preloadCodexWeapons === 'function') preloadCodexWeapons();
      if (typeof loadPortraits3D === 'function') loadPortraits3D();
      const imgs = [
        ...Object.values(typeof WPN_IMG !== 'undefined' ? WPN_IMG : {}),
        ...Object.values(typeof PORT_EL !== 'undefined' ? PORT_EL : {}),
      ];
      await Promise.all(imgs.map(im => new Promise(res => {
        if (!im || im.complete) return res();
        im.addEventListener('load', res, { once: true });
        im.addEventListener('error', res, { once: true });
        setTimeout(res, 2500);
      })));
      window.__TR_FREEZE = true;
    });

    // Install trailer choreography + 2D overlay driver
    await page.evaluate(installTrailerDriver);
    await page.waitForTimeout(150);

    if (PREVIEW) {
      fs.rmSync(PREVIEW_DIR, { recursive: true, force: true });
      fs.mkdirSync(PREVIEW_DIR, { recursive: true });
      const shotImgs = [];
      for (let si = 0; si < SHOTS.length; si++) {
        const s = SHOTS[si];
        await page.evaluate(id => window.TR.enterShot(id), s.id);
        const sampleFracs = s.id === 'spooky_vegas' ? [0.25, 0.78]
          : s.id === 'vegas_strip_hero' ? [0.26, 0.78]
          : s.id === 'vegas_strip_venues' ? [0.18, 0.52, 0.85]
          : s.id === 'dossier' ? [0.12, 0.62]
          : s.id === 'title_slam' ? [0.35, 0.75]
          : [0.32, 0.74];
        for (let k = 0; k < sampleFracs.length; k++) {
          const fi = Math.round(sampleFracs[k] * (s.frames - 1));
          // Step a few ticks up to target so FX / Infolink populate accurately
          const startStep = Math.max(0, fi - 12);
          for (let f = startStep; f <= fi; f++) {
            await page.evaluate(({ id, f, n }) => window.TR.stepShot(id, f, n), { id: s.id, f, n: s.frames });
          }
          if (STILLS) {  // the game's own frame: hide the trailer's caption overlay
            if (['boot', 'dossier', 'title_slam'].includes(s.id)) continue;
            await page.evaluate(() => { const o = document.getElementById('tr-overlay'); if (o) o.style.display = 'none'; });
            fs.mkdirSync(STILLS_DIR, { recursive: true });
            await page.screenshot({ path: path.join(STILLS_DIR, `${s.id}-${k}.jpg`), type: 'jpeg', quality: 95 });
            continue;
          }
          const outP = path.join(PREVIEW_DIR, `p_${String(shotImgs.length).padStart(2, '0')}.jpg`);
          await page.screenshot({ path: outP, type: 'jpeg', quality: 88 });
          shotImgs.push(outP);
        }
        console.log(`Preview shot ${si} (${s.id}) captured.`);
      }
      if (STILLS) { console.log(`Stills written: ${STILLS_DIR}`); return; }
      fs.mkdirSync(path.dirname(OUT_PREVIEW_SHEET), { recursive: true });
      runCmd(FFMPEG, [
        '-y',
        '-i', path.join(PREVIEW_DIR, 'p_%02d.jpg'),
        '-vf', 'scale=480:270,tile=4x9:padding=4:margin=4:color=0x08101e',
        '-q:v', '3',
        OUT_PREVIEW_SHEET,
      ], 'Preview sheet');
      fs.rmSync(PREVIEW_DIR, { recursive: true, force: true });
      console.log(`Preview contact sheet written: ${OUT_PREVIEW_SHEET}`);
      if (pageErrors.length) console.error('Page errors:', pageErrors);
      return;
    }

    // FULL / ONLY capture mode
    if (!ONLY) {
      fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
    }
    fs.mkdirSync(FRAMES_DIR, { recursive: true });

    let globalFrame = 0;
    const tStart = Date.now();
    for (let si = 0; si < SHOTS.length; si++) {
      const s = SHOTS[si];
      if (ONLY && !ONLY.has(si)) {
        globalFrame += s.frames;
        continue;
      }
      const s0 = Date.now();
      await page.evaluate(id => window.TR.enterShot(id), s.id);
      for (let fi = 0; fi < s.frames; fi++) {
        await page.evaluate(({ id, fi, n }) => window.TR.stepShot(id, fi, n), { id: s.id, fi, n: s.frames });
        const fp = path.join(FRAMES_DIR, `f_${String(globalFrame).padStart(5, '0')}.jpg`);
        await page.screenshot({ path: fp, type: 'jpeg', quality: 92 });
        globalFrame++;
      }
      const sec = ((Date.now() - s0) / 1000).toFixed(1);
      console.log(`Shot ${String(si).padStart(2, '0')}/${SHOTS.length - 1} [${s.id}] — ${s.frames}f rendered in ${sec}s (${globalFrame}/${TOTAL_FRAMES})`);
    }
    console.log(`All frames captured in ${((Date.now() - tStart) / 1000).toFixed(1)}s. Page errors: ${pageErrors.length}`);
    if (pageErrors.length) {
      console.error('PAGE ERRORS DETECTED:\n' + pageErrors.slice(0, 10).join('\n'));
    }

    // Synthesize 48kHz stereo soundtrack + SFX
    await synthesizeSoundtrackWav(page, TOTAL_SEC, SHOTS.map(s => ({ id: s.id, t0: s.t0, dur: s.dur })));

    // Encode final H.264 + loudnorm AAC MP4
    fs.mkdirSync(path.dirname(OUT_MP4_MAIN), { recursive: true });
    fs.mkdirSync(path.dirname(OUT_MP4_COPY), { recursive: true });
    console.log('Encoding H.264 / AAC MP4...');
    runCmd(FFMPEG, [
      '-y',
      '-framerate', String(FPS),
      '-i', path.join(FRAMES_DIR, 'f_%05d.jpg'),
      '-i', WAV_PATH,
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '19',
      '-pix_fmt', 'yuv420p',
      '-r', String(FPS),
      '-c:a', 'aac',
      '-b:a', '192k',
      '-ar', '48000',
      '-ac', '2',
      '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
      '-shortest',
      '-movflags', '+faststart',
      OUT_MP4_MAIN,
    ], 'MP4 encode');

    fs.copyFileSync(OUT_MP4_MAIN, OUT_MP4_COPY);
    console.log(`MP4 written:\n  ${OUT_MP4_MAIN}\n  ${OUT_MP4_COPY}`);

    // Generate 4x4 contact sheet (16 evenly spaced frames)
    fs.mkdirSync(path.dirname(OUT_CONTACT_MAIN), { recursive: true });
    fs.mkdirSync(path.dirname(OUT_CONTACT_TOOLS), { recursive: true });
    const step = Math.max(1, Math.floor(TOTAL_FRAMES / 16));
    runCmd(FFMPEG, [
      '-y',
      '-i', OUT_MP4_MAIN,
      '-vf', `select='not(mod(n\\,${step}))',scale=480:270,tile=4x4:padding=4:margin=4:color=0x060b16`,
      '-frames:v', '1',
      '-q:v', '2',
      OUT_CONTACT_MAIN,
    ], 'Contact sheet');
    fs.copyFileSync(OUT_CONTACT_MAIN, OUT_CONTACT_TOOLS);
    console.log(`Contact sheet written:\n  ${OUT_CONTACT_MAIN}\n  ${OUT_CONTACT_TOOLS}`);

    // Verify metadata via ffprobe
    const probe = runCmd(FFPROBE, [
      '-v', 'error',
      '-show_entries', 'format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels',
      '-of', 'json',
      OUT_MP4_MAIN,
    ], 'ffprobe');
    console.log('ffprobe verification:\n' + probe.trim());

    // Clean up temporary frame folder
    fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
    console.log('Temporary frame directory cleaned up.');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
