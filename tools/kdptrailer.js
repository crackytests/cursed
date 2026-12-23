// KING OF WARDRAGON PASS (kdp/) — Official Moebius x Enki Bilal Graphic-Novel Trailer Generator
// Captures real live gameplay + smooth Ken Burns art plates at 1280x720 30fps in Chromium,
// synthesizes a studio-grade 48kHz stereo Franco-Belgian cosmic desert-synth soundtrack & cued SFX
// via OfflineAudioContext, and muxes into H.264 + AAC MP4 at:
//   - kdp/trailer.mp4
//   - trailer/king-of-wardragon-pass-trailer.mp4
// Plus 4x4 visual contact sheets at:
//   - trailer/kdp-contact-sheet.jpg
//   - tools/shots/kdp_trailer_contact.jpg
//
// Run: node tools/kdptrailer.js
'use strict';
const path = require('path');
const fs = require('fs');
const os = require('os');
const http = require('http');
const { execFileSync } = require('child_process');

const pwPath = process.env.PLAYWRIGHT_PATH
  || (fs.existsSync('J:/games/trine_star_saga/node_modules/playwright-core') ? 'J:/games/trine_star_saga/node_modules/playwright-core' : 'playwright');
const { chromium } = require(pwPath);
const chromePath = process.env.CHROME_PATH
  || (fs.existsSync('C:/Users/jeremy/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe')
    ? 'C:/Users/jeremy/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe' : undefined);

const root = path.resolve(__dirname, '..');
const OUT_KDP = path.join(root, 'kdp', 'trailer.mp4');
const OUT_COL = path.join(root, 'trailer', 'king-of-wardragon-pass-trailer.mp4');
const SHEET_COL = path.join(root, 'trailer', 'kdp-contact-sheet.jpg');
const SHEET_SHOTS = path.join(root, 'tools', 'shots', 'kdp_trailer_contact.jpg');
const FR = path.join(os.tmpdir(), 'kdptrailer_frames');
const FPS = 30;

fs.rmSync(FR, { recursive: true, force: true });
fs.mkdirSync(FR, { recursive: true });
fs.mkdirSync(path.dirname(OUT_COL), { recursive: true });
fs.mkdirSync(path.dirname(SHEET_SHOTS), { recursive: true });

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.json': 'application/json', '.jpg': 'image/jpeg', '.webp': 'image/webp'
};
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.resolve(root, '.' + rel);
  if (!f.startsWith(root)) return res.writeHead(403).end();
  if (rel.endsWith('/')) f = path.join(f, 'index.html');
  fs.readFile(f, (e, b) => {
    if (e) return res.writeHead(404).end();
    res.setHeader('Content-Type', MIME[path.extname(f)] || 'application/octet-stream');
    res.end(b);
  });
});

// 15-shot 54.0s storyboard blending sweeping Ken Burns Moebius/Bilal paintings with live interactive gameplay
const SHOTS = [
  // 0: Opening Panoramic World Hook (3.0s)
  {
    sec: 3.0, fin: 20, sfx: 'boom',
    art: { img: 'img/title_keyart.png', s0: 1.04, s1: 1.15, x0: -1.5, x1: 1.5, y0: 0.5, y1: -1.0 },
    card: { pos: 'low', eyebrow: 'PRETEND CO. CHRONICLE SERIES · 1999 · POST-WAR WAR WORLD', main: 'CENTURIES AFTER THE WAR ENDED EVERYTHING.', sub: 'A KING OF DRAGON PASS CHRONICLE IN THE WORLD OF CHROME FORCE' }
  },
  // 1: The Sleeping Wardragon Hook (3.4s)
  {
    sec: 3.4, flash: 1, sfx: 'wardragon',
    art: { img: 'img/ev_wardragon.png', s0: 1.03, s1: 1.16, x0: 1.2, x1: -1.6, y0: 1.0, y1: -1.0 },
    card: { pos: 'low', eyebrow: 'THE NORTHERN TRENCH', main: 'FOUR EMPIRES FELL OVER ONE FREE SOUL.', sub: 'THEIR WELDED FINAL WEAPON ONLY SLEEPS.' }
  },
  // 2: Live 7-Myth Clan Creation (3.4s)
  {
    sec: 3.4, flash: 1, sfx: 'page',
    card: { pos: 'top', eyebrow: 'ANCESTRAL MEMORY', main: 'SHAPE YOUR CLAN ACROSS 7 BEFORE-TIME MYTHS' },
    setup: `
      window.__trArt(null);
      KDPDBG.app.ui.startCreation();
    `,
    tick: `
      if (f === 48) {
        const b = document.querySelector('#view-create .choice-btn[data-cidx="0"]');
        if (b) b.click();
      }
      if (f === 78) {
        const b = document.querySelector('#view-create .choice-btn[data-cidx="0"]');
        if (b) b.style.borderColor = '#b85838';
      }
    `
  },
  // 3: Live Signal-Rib Hold Panorama + Building Construction (3.8s)
  {
    sec: 3.8, flash: 1, sfx: 'chime', midSfx: { at: 1.9, name: 'chime' },
    card: { pos: 'top', eyebrow: 'SIGNAL-RIB HOLD', main: 'LEAD A POST-WAR CLAN INSIDE THE RIBS OF A FALLEN TITAN' },
    setup: `
      window.__trArt(null);
      KDPDBG.app.startPreset('preset_signal');
      const s = KDPDBG.sim().state;
      s.goods = 128; s.fame = 48; s.magic = 9;
      KDPDBG.app.ui.activeTab = 'hold';
      KDPDBG.app.ui.renderAll();
    `,
    tick: `
      if (f === 36) {
        KDPDBG.sim().setWorkAllocation({ food: 55, goods: 20, patrol: 15, build: 10 });
        KDPDBG.app.ui.renderHold();
      }
      if (f === 58) {
        KDPDBG.sim().buildStructure('kiln');
        KDPDBG.app.ui.toast('Constructed Glassworks Kiln inside Signal-Rib Hold!');
        KDPDBG.app.ui.renderAll();
      }
    `
  },
  // 4: Live 7-Seat Clan Ring (3.4s)
  {
    sec: 3.4, flash: 1, sfx: 'page',
    card: { pos: 'top', eyebrow: 'THE SEVEN-SEAT RING', main: '14 ORIGINAL NOTABLES · EVERY VOICE HAS AN AGENDA' },
    setup: `
      window.__trArt(null);
      document.getElementById('toast').classList.add('hidden');
      KDPDBG.app.ui.switchTab('ring');
    `,
    tick: `
      if (f === 48) {
        KDPDBG.sim().setChief('kestrel');
        KDPDBG.app.ui.renderRing();
      }
    `
  },
  // 5: Live Illustrated Pass Map with Trade & Tribe Routes (4.2s)
  {
    sec: 4.2, flash: 1, sfx: 'chime',
    card: { pos: 'top', eyebrow: 'WARDRAGON PASS ATLAS', main: '8 RIVAL CLANS · 6 FRONTIER RUINS · ONE FRACTURED PASS' },
    setup: `
      window.__trArt(null);
      const s = KDPDBG.sim().state;
      s.neighbors.glassreach.tradeRoute = true;
      s.neighbors.roost.tradeRoute = true;
      s.neighbors.choir.inTribe = true;
      s.neighbors.ossuary.mood = 38;
      KDPDBG.app.ui.selectedMapTarget = { kind: 'neighbor', id: 'glassreach' };
      KDPDBG.app.ui.switchTab('map');
    `,
    tick: `
      if (f === 34) { KDPDBG.app.ui.selectedMapTarget = { kind: 'neighbor', id: 'ossuary' }; KDPDBG.app.ui.renderMap(); }
      if (f === 68) { KDPDBG.app.ui.selectedMapTarget = { kind: 'neighbor', id: 'choir' }; KDPDBG.app.ui.renderMap(); }
      if (f === 98) { KDPDBG.app.ui.selectedMapTarget = { kind: 'site', id: 'site_trench' }; KDPDBG.app.ui.renderMap(); }
    `
  },
  // 6: Live Interactive Council Event & 7-Adviser Debate (4.4s)
  {
    sec: 4.4, flash: 1, sfx: 'page',
    midSfx: { at: 1.2, name: 'voice1' },
    midSfx2: { at: 2.5, name: 'voice2' },
    card: { pos: 'top', eyebrow: 'COUNCIL DELIBERATION', main: 'CONSULT YOUR SEVEN ADVISERS ON EVERY DILEMMA' },
    setup: `
      window.__trArt(null);
      const sim = KDPDBG.sim();
      sim.state.activeEvent = null;
      // Trigger the iconic Rose-Haired Defector event!
      const evDef = window.KDP_EVENTS.EVENTS.find(e => e.id === 'ev_bioroid_birthday');
      const advice = {};
      sim.ringNobles().forEach(n => { advice[n.id] = window.KDP_EVENTS.generateRingAdvice(evDef, n, sim.state); });
      sim.state.activeEvent = {
        id: evDef.id, title: evDef.title, category: evDef.category, img: evDef.img,
        domain: evDef.domain, expertId: 'coraline', prompt: evDef.prompt(sim.state),
        choices: evDef.choices.map((c, idx) => ({ idx, label: c.label, short: c.short, stance: c.stance })),
        advice, resolved: false, outcomeText: ''
      };
      KDPDBG.app.ui.selectedEventSpeaker = 'coraline';
      KDPDBG.app.ui.renderAll();
    `,
    tick: `
      if (f === 36) { KDPDBG.app.ui.selectedEventSpeaker = 'shroud'; KDPDBG.app.ui.renderModals(); }
      if (f === 75) { KDPDBG.app.ui.selectedEventSpeaker = 'vesper'; KDPDBG.app.ui.renderModals(); }
      if (f === 106) { KDPDBG.sim().resolveEventChoice(0); KDPDBG.app.ui.renderAll(); }
    `
  },
  // 7: Painted World Faction Montage — 4x0.8s rapid cuts (3.2s)
  {
    sec: 3.2, flash: 1, sfx: 'boom',
    montage: [
      { img: 'img/ev_horde.png',     s0: 1.04, s1: 1.12, x0: -1.0, x1: 1.0 },
      { img: 'img/ev_spooky.png',    s0: 1.04, s1: 1.12, x0: 1.0,  x1: -1.0 },
      { img: 'img/ev_optimizer.png', s0: 1.04, s1: 1.12, x0: -1.0, x1: 1.0 },
      { img: 'img/ev_tycoon.png',    s0: 1.04, s1: 1.12, x0: 1.0,  x1: -1.0 }
    ],
    card: { pos: 'low', eyebrow: 'SURVIVORS OF THE WAR', main: 'BIOROIDS · ASTRAL SPIRITS · ASSESSORS · FOUNDRY LORDS' }
  },
  // 8: Live Diplomacy -> Grand Tribal Moot Report (3.4s)
  {
    sec: 3.4, flash: 1, sfx: 'page', midSfx: { at: 1.7, name: 'chime' },
    card: { pos: 'top', eyebrow: 'DIPLOMACY & MOOTS', main: 'FORGE ALLIANCES · TRADE FAVORS · UNITE A TRIBE' },
    setup: `
      window.__trArt(null);
      const sim = KDPDBG.sim();
      sim.state.activeEvent = null;
      sim.state.lastReport = null;
      sim.state.actionsLeft = 2;
      sim.state.fame = 65;
      sim.state.neighbors.glassreach.mood = 52;
      sim.state.neighbors.roost.mood = 58;
      sim.state.neighbors.choir.mood = 48;
      KDPDBG.app.ui.switchTab('diplo');
    `,
    tick: `
      if (f === 50) {
        KDPDBG.sim().callTribalMoot('Signal-Rib Concord');
        KDPDBG.app.ui.renderAll();
      }
    `
  },
  // 9: Live War & Raids -> Cavalry Charge Battle Report (3.8s)
  {
    sec: 3.8, flash: 1, sfx: 'horn', midSfx: { at: 1.7, name: 'clash' },
    card: { pos: 'top', eyebrow: 'CHROME CAVALRY WARFARE', main: 'PLAN RAIDS & BATTLES · RIDE AGAINST IRONMANE' },
    setup: `
      window.__trArt(null);
      const sim = KDPDBG.sim();
      sim.state.lastReport = null;
      sim.state.actionsLeft = 2;
      sim.state.lancers = 44;
      sim.state.magic = 6;
      KDPDBG.app.ui.warCfg = { targetId: 'ironmane', kind: 'battle', lancers: 38, foot: 45, commanderId: 'kestrel', magic: 2, maneuver: 'charge', objective: 'steeds' };
      KDPDBG.app.ui.switchTab('war');
    `,
    tick: `
      if (f === 50) {
        const sim = KDPDBG.sim();
        sim.launchRaid(KDPDBG.app.ui.warCfg);
        if (sim.state.lastReport) sim.state.lastReport.title = 'VICTORY — IRONMANE RIDERS';
        KDPDBG.app.ui.renderAll();
      }
    `
  },
  // 10: Live Interactive Before-Time Heroquest (4.2s)
  {
    sec: 4.2, flash: 1, sfx: 'astral', midSfx: { at: 2.3, name: 'chime' },
    card: { pos: 'top', eyebrow: 'INTERACTIVE HEROQUESTS', main: 'STEP INTO BEFORE-TIME TO CLAIM MYTHIC BOONS' },
    setup: `
      window.__trArt(null);
      const sim = KDPDBG.sim();
      sim.state.lastReport = null;
      sim.state.actionsLeft = 2;
      sim.state.magic = 8;
      sim.state.knownMyths = ['hq_door', 'hq_sheet', 'hq_garden', 'hq_cathedral', 'hq_forge', 'hq_route'];
      KDPDBG.app.ui.hqCfg = { mythId: 'hq_door', heroId: 'vesper', magic: 3 };
      KDPDBG.app.ui.switchTab('myth');
    `,
    tick: `
      if (f === 36) {
        KDPDBG.sim().startHeroquest('hq_door', 'vesper', 3);
        KDPDBG.app.ui.renderAll();
      }
      if (f === 86) {
        KDPDBG.sim().resolveHeroquestChoice(0);
        KDPDBG.app.ui.renderAll();
      }
    `
  },
  // 11: Surreal Astral Heroquest Art Montage — 4x0.8s sweeps (3.2s)
  {
    sec: 3.2, flash: 1, sfx: 'astral',
    montage: [
      { img: 'img/hq_sheet.png',     s0: 1.03, s1: 1.13, x0: -1.0, x1: 1.0 },
      { img: 'img/hq_garden.png',    s0: 1.03, s1: 1.13, x0: 1.0,  x1: -1.0 },
      { img: 'img/hq_cathedral.png', s0: 1.03, s1: 1.13, x0: -1.0, x1: 1.0 },
      { img: 'img/hq_route.png',     s0: 1.03, s1: 1.13, x0: 1.0,  x1: -1.0 }
    ],
    card: { pos: 'low', eyebrow: '6 PLAYABLE MYTH-WALKS', main: 'RE-ENACT THE OLD MYTHS — OR DARE TO REWRITE THEM' }
  },
  // 12: Live Dead-Air Sacred Time Magic Ritual (2.8s)
  {
    sec: 2.8, flash: 1, sfx: 'chime',
    card: { pos: 'top', eyebrow: '5 SEASONS · SACRED TIME', main: 'ALLOCATE SIGNAL MAGIC IN DEAD-AIR SEASON' },
    setup: `
      window.__trArt(null);
      const sim = KDPDBG.sim();
      sim.state.activeHQ = null;
      sim.state.season = 4;
      sim.state.pendingDeadAir = true;
      sim.state.magic = 10;
      KDPDBG.app.ui.deadAirDraft = { harvest: 2, herds: 1, war: 1, diplomacy: 2, trade: 1, craft: 1, heroquest: 1, mysteries: 0 };
      KDPDBG.app.ui.renderAll();
    `,
    tick: `
      if (f === 28) { KDPDBG.app.ui.deadAirDraft.heroquest = 2; KDPDBG.app.ui.renderModals(); }
      if (f === 54) { KDPDBG.app.ui.deadAirDraft.mysteries = 1; KDPDBG.app.ui.renderModals(); }
    `
  },
  // 13: Sovereign Endings Tease — 3x1.0s widescreen sweeps (3.0s)
  {
    sec: 3.0, flash: 1, sfx: 'boom',
    montage: [
      { img: 'img/end_signal.png', s0: 1.02, s1: 1.11, x0: -1.0, x1: 1.0 },
      { img: 'img/end_iron.png',   s0: 1.02, s1: 1.11, x0: 1.0,  x1: -1.0 },
      { img: 'img/end_myth.png',   s0: 1.02, s1: 1.11, x0: -1.0, x1: 1.0 }
    ],
    card: { pos: 'low', eyebrow: '42 BESPOKE PAINTINGS · 4 PLAYABLE ENDINGS', main: 'CLAIM THE CROWN OF WARDRAGON PASS' }
  },
  // 14: Grand Finale Title Card Slam & Fade Out (4.8s)
  {
    sec: 4.8, flash: 1, sfx: 'finale', fout: 42,
    art: { img: 'img/title_keyart.png', s0: 1.13, s1: 1.01, x0: 1.0, x1: 0, y0: -0.8, y1: 0 },
    card: {
      pos: 'finale',
      eyebrow: 'PRETEND CO. CHRONICLE SERIES · 1999 · POST-WAR WAR WORLD',
      main: 'KING OF WARDRAGON PASS',
      sub: '42 ILLUSTRATIONS · 14 ADVISERS · 6 HEROQUESTS · PLAY OFFLINE AT kdp/index.html'
    }
  }
];

let totalFrames = 0;
for (const s of SHOTS) {
  s.n = Math.round(s.sec * FPS);
  s.startSec = totalFrames / FPS;
  totalFrames += s.n;
}
const TOTAL_SEC = totalFrames / FPS;

// Inject Franco-Belgian Bande Dessinee Trailer Overlay + Full-Bleed Ken Burns Canvas Layer
const OVERLAY_SETUP = () => {
  const st = document.createElement('style');
  st.textContent = `
    #tr-art-wrap {
      position: fixed; inset: 0; z-index: 150;
      background: #121820;
      overflow: hidden;
      display: none;
    }
    #tr-art-wrap img {
      position: absolute; inset: 0;
      width: 100%; height: 100%;
      object-fit: cover;
      transform-origin: center center;
    }
    #tr-art-wrap .vig {
      position: absolute; inset: 0;
      background:
        radial-gradient(ellipse at center, rgba(12,18,26,0.02) 45%, rgba(12,18,26,0.52) 100%),
        linear-gradient(180deg, rgba(14,20,28,0.18) 0%, rgba(14,20,28,0.0) 32%, rgba(14,20,28,0.0) 58%, rgba(14,20,28,0.88) 100%);
      pointer-events: none;
    }
    /* Subtle Franco-Belgian graphic-novel ink frame border */
    #tr-frame {
      position: fixed; inset: 0; z-index: 260; pointer-events: none;
      border: 6px solid #161d26;
      box-shadow: inset 0 0 0 2px rgba(232, 195, 115, 0.55);
    }
    #tr-ui {
      position: fixed; inset: 0; z-index: 250; pointer-events: none; overflow: hidden;
    }
    #tr-ui .cap {
      position: absolute; left: 0; right: 0; text-align: center;
      display: none;
    }
    #tr-ui .cap.top {
      top: 10px;
    }
    #tr-ui .cap.top .box {
      display: inline-block;
      background: rgba(24, 32, 44, 0.94);
      border: 2px solid #e8c373;
      border-bottom: 3px solid #b85838;
      padding: 6px 20px 7px;
      box-shadow: 4px 4px 0 rgba(10,14,20,0.65);
    }
    #tr-ui .cap.low {
      bottom: 24px;
      padding: 0 32px;
    }
    #tr-ui .cap.low .box {
      display: inline-block;
      background: rgba(21, 28, 38, 0.92);
      border: 2px solid #e8c373;
      border-top: 3px solid #5bb5c6;
      padding: 12px 28px 13px;
      box-shadow: 6px 6px 0 rgba(8,12,18,0.72);
    }
    #tr-ui .cap.finale {
      top: 50%; transform: translateY(-50%);
      padding: 0 40px;
    }
    #tr-ui .cap.finale .box {
      display: inline-block;
      background: rgba(19, 26, 36, 0.90);
      border: 3px solid #e8c373;
      outline: 2px solid #121820;
      padding: 22px 46px 24px;
      box-shadow: 0 18px 50px rgba(0,0,0,0.75);
    }
    #tr-ui .eyebrow {
      font-family: Consolas, "Courier New", monospace;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.20em;
      color: #5bb5c6;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    #tr-ui .main {
      font-family: "Palatino Linotype", "Book Antiqua", Georgia, serif;
      font-size: 20px;
      font-weight: 700;
      letter-spacing: 0.05em;
      color: #f5edd9;
      text-shadow: 1px 2px 0 rgba(10,14,20,0.85);
    }
    #tr-ui .cap.low .main { font-size: 25px; color: #f7efdc; }
    #tr-ui .cap.finale .main {
      font-size: 46px;
      letter-spacing: 0.07em;
      color: #f4d284;
      line-height: 1.08;
      margin: 4px 0 8px;
    }
    #tr-ui .sub {
      font-family: Consolas, "Courier New", monospace;
      font-size: 12px;
      letter-spacing: 0.14em;
      color: #e8c373;
      margin-top: 5px;
    }
    #tr-ui .fl { position: absolute; inset: 0; background: #f5edd8; opacity: 0; }
    #tr-ui .fade { position: absolute; inset: 0; background: #0c1016; opacity: 0; }
  `;
  document.head.appendChild(st);

  const art = document.createElement('div');
  art.id = 'tr-art-wrap';
  art.innerHTML = '<img id="tr-art-img" alt=""><div class="vig"></div>';
  document.body.appendChild(art);

  const fr = document.createElement('div');
  fr.id = 'tr-frame';
  document.body.appendChild(fr);

  const ui = document.createElement('div');
  ui.id = 'tr-ui';
  ui.innerHTML = '<div class="cap"><div class="box"><div class="eyebrow"></div><div class="main"></div><div class="sub"></div></div></div><div class="fl"></div><div class="fade"></div>';
  document.body.appendChild(ui);

  window.__trArt = (spec, prog) => {
    const img = document.getElementById('tr-art-img');
    if (!spec) {
      art.style.display = 'none';
      return;
    }
    art.style.display = 'block';
    if (img.getAttribute('src') !== spec.img) img.setAttribute('src', spec.img);
    const t = Math.max(0, Math.min(1, prog || 0));
    const s = (spec.s0 || 1.03) + ((spec.s1 || 1.12) - (spec.s0 || 1.03)) * t;
    const x = (spec.x0 || 0) + ((spec.x1 || 0) - (spec.x0 || 0)) * t;
    const y = (spec.y0 || 0) + ((spec.y1 || 0) - (spec.y0 || 0)) * t;
    img.style.transform = `scale(${s.toFixed(4)}) translate(${x.toFixed(3)}%, ${y.toFixed(3)}%)`;
  };

  window.__trOverlay = (s, f) => {
    const cap = ui.querySelector('.cap');
    if (s.card) {
      cap.style.display = 'block';
      cap.className = 'cap ' + (s.card.pos || 'top');
      ui.querySelector('.eyebrow').textContent = s.card.eyebrow || '';
      ui.querySelector('.eyebrow').style.display = s.card.eyebrow ? 'block' : 'none';
      ui.querySelector('.main').textContent = s.card.main || '';
      ui.querySelector('.sub').textContent = s.card.sub || '';
      ui.querySelector('.sub').style.display = s.card.sub ? 'block' : 'none';
      const fadeIn = Math.min(1, f / 8);
      const slide = (1 - fadeIn) * 8;
      cap.style.opacity = String(fadeIn);
      cap.style.marginTop = s.card.pos === 'top' ? `${-slide}px` : '0px';
    } else {
      cap.style.display = 'none';
    }
    ui.querySelector('.fl').style.opacity = s.flash ? String(Math.max(0, 0.55 - f * 0.11)) : '0';
    const finA = s.fin ? Math.max(0, 1 - f / s.fin) : 0;
    const foutA = s.fout ? Math.max(0, 1 - (s.n - 1 - f) / s.fout) : 0;
    ui.querySelector('.fade').style.opacity = String(Math.max(finA, foutA));
  };
};

// Studio-Grade OfflineAudioContext Trailer Soundtrack Renderer (48kHz stereo WAV)
// Evokes 1970s Franco-Belgian cosmic desert synth (Moebius / Vangelis / Fantastic Planet):
// warm Dorian brass-string pads, crystalline chimes, desert wind, war horns, astral arpeggios,
// and exact frame-synced SFX hits!
async function renderTrailerWav(pg, totalSec, cues, outWavPath) {
  const b64 = await pg.evaluate(async ({ totalSec, cues }) => {
    const sr = 48000;
    const len = Math.ceil((totalSec + 0.5) * sr);
    const ctx = new OfflineAudioContext(2, len, sr);

    const master = ctx.createGain();
    master.gain.value = 0.85;
    master.connect(ctx.destination);

    // Simple synthetic stereo delay reverb bus for grand desert-canyon space
    const revIn = ctx.createGain();
    revIn.gain.value = 0.34;
    const d1 = ctx.createDelay(1.0); d1.delayTime.value = 0.27;
    const d2 = ctx.createDelay(1.0); d2.delayTime.value = 0.41;
    const fb1 = ctx.createGain(); fb1.gain.value = 0.38;
    const fb2 = ctx.createGain(); fb2.gain.value = 0.34;
    const rflt = ctx.createBiquadFilter(); rflt.type = 'lowpass'; rflt.frequency.value = 2600;
    const panL = ctx.createStereoPanner(); panL.pan.value = -0.65;
    const panR = ctx.createStereoPanner(); panR.pan.value = 0.65;

    revIn.connect(rflt);
    rflt.connect(d1); d1.connect(fb1); fb1.connect(d1); d1.connect(panL); panL.connect(master);
    rflt.connect(d2); d2.connect(fb2); fb2.connect(d2); d2.connect(panR); panR.connect(master);

    function synthNote(t, freq, dur, opts = {}) {
      if (t >= totalSec + 0.2 || !freq) return;
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      const pan = ctx.createStereoPanner();
      osc.type = opts.type || 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      if (opts.detune) osc.detune.setValueAtTime(opts.detune, t);
      if (opts.freqEnd) osc.frequency.exponentialRampToValueAtTime(opts.freqEnd, t + dur);

      flt.type = opts.fltType || 'lowpass';
      flt.frequency.setValueAtTime(opts.cut || 2200, t);
      if (opts.cutEnd) flt.frequency.exponentialRampToValueAtTime(opts.cutEnd, t + dur);
      flt.Q.value = opts.q || 1.2;

      const atk = opts.atk || 0.03;
      const vol = opts.vol || 0.12;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      pan.pan.value = opts.pan || 0;
      osc.connect(flt); flt.connect(g); g.connect(pan);
      pan.connect(master);
      if (opts.wet !== false) pan.connect(revIn);
      osc.start(t);
      osc.stop(t + dur + 0.06);
    }

    // Shared noise buffer for wind, drums, page turns, and clashes
    const nBuf = ctx.createBuffer(1, sr * 4, sr);
    const nData = nBuf.getChannelData(0);
    for (let i = 0; i < nData.length; i++) nData[i] = Math.random() * 2 - 1;

    function noiseHit(t, dur, vol, hp, lp, panVal) {
      if (t >= totalSec + 0.2) return;
      const src = ctx.createBufferSource();
      src.buffer = nBuf;
      src.loop = true;
      let node = src;
      if (hp) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; node.connect(f); node = f; }
      if (lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; node.connect(f); node = f; }
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const pan = ctx.createStereoPanner(); pan.pan.value = panVal || 0;
      node.connect(g); g.connect(pan); pan.connect(master); pan.connect(revIn);
      src.start(t); src.stop(t + dur + 0.05);
    }

    // 1. Subtle continuous desert breeze drone across the trailer
    {
      const src = ctx.createBufferSource();
      src.buffer = nBuf; src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 2.8;
      const g = ctx.createGain(); g.gain.value = 0.022;
      src.connect(bp); bp.connect(g); g.connect(master);
      src.start(0); src.stop(totalSec + 0.2);
    }

    // 2. Main 54s D-Dorian Cinematic Trailer Composition!
    // Progression: Dm9 -> C6 -> Bbmaj7 -> A7sus4 -> Gm9 -> Am7 -> Bbmaj7 -> C -> Dm (Heroic swell!)
    const chords = [
      // t, dur, bass, notes, intensity
      [0.0,  3.2, 73.42,  [146.83, 220.00, 261.63, 329.63], 0.7],  // Dm9 (Opening Vista)
      [3.2,  3.2, 58.27,  [116.54, 174.61, 220.00, 293.66], 0.85], // Bbmaj7 (Wardragon)
      [6.4,  3.4, 65.41,  [130.81, 196.00, 261.63, 329.63], 0.75], // C (Clan Creation)
      [9.8,  3.8, 73.42,  [146.83, 220.00, 293.66, 349.23], 0.85], // Dm (Signal-Rib Hold)
      [13.6, 3.4, 87.31,  [174.61, 220.00, 261.63, 329.63], 0.82], // Fmaj7 (Clan Ring)
      [17.0, 4.2, 65.41,  [130.81, 196.00, 246.94, 329.63], 0.90], // Cmaj7 (Pass Map)
      [21.2, 4.4, 73.42,  [146.83, 220.00, 261.63, 349.23], 0.82], // Dm7 (Council Event)
      [25.6, 3.2, 58.27,  [116.54, 174.61, 233.08, 293.66], 1.00], // Bb (Faction Montage)
      [28.8, 3.4, 65.41,  [130.81, 196.00, 261.63, 329.63], 0.95], // C (Tribal Moot)
      [32.2, 3.8, 73.42,  [146.83, 220.00, 293.66, 349.23], 1.15], // Dm (War & Raids!)
      [36.0, 4.2, 98.00,  [196.00, 246.94, 293.66, 392.00], 1.00], // G (Astral Heroquest!)
      [40.2, 3.2, 87.31,  [174.61, 220.00, 293.66, 392.00], 1.05], // F6/9 (Heroquest Montage!)
      [43.4, 2.8, 110.00, [164.81, 220.00, 293.66, 329.63], 0.92], // A7sus4 (Dead-Air)
      [46.2, 3.0, 65.41,  [130.81, 196.00, 261.63, 392.00], 1.15], // C (Endings Tease!)
      [49.2, 4.8, 73.42,  [146.83, 220.00, 293.66, 369.99, 440.00], 1.25] // D MAJOR PICARDY FINALE!!
    ];

    for (const [t, dur, bass, notes, inten] of chords) {
      // Warm detuned Vangelis/Moebius brass-pad bed
      synthNote(t, bass, dur + 0.5, { type: 'sawtooth', vol: 0.13 * inten, cut: 340, cutEnd: 560, atk: 0.35, detune: -5, pan: -0.15 });
      synthNote(t, bass, dur + 0.5, { type: 'triangle', vol: 0.14 * inten, cut: 420, atk: 0.25, detune: 5, pan: 0.15 });
      notes.forEach((n, idx) => {
        const p = (idx % 2 === 0 ? -0.45 : 0.45);
        synthNote(t, n, dur + 0.6, { type: 'sawtooth', vol: 0.048 * inten, cut: 780, cutEnd: 1750, atk: 0.45, detune: idx * 3 - 4, pan: p });
        synthNote(t, n * 2, dur + 0.4, { type: 'sine', vol: 0.025 * inten, cut: 2800, atk: 0.55, pan: -p });
      });
    }

    // 3. Driving Cosmic Sequencer Pulse & Dorian Lead Motif
    const step = 0.25; // 120 BPM 8th-note pulse
    const motif = [293.66, 0, 349.23, 440, 0, 523.25, 493.88, 440, 392, 0, 329.63, 293.66, 0, 261.63, 293.66, 329.63];
    const astralArp = [440, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25];
    for (let i = 0; i * step < totalSec - 1.2; i++) {
      const t = i * step;
      // Start soft rhythmic pulse at 6.4s, ramp up at 25.6s, drop to pure shimmer at 43.4s, peak at 46.2s
      if (t >= 6.4 && t < 43.4) {
        const heavy = (t >= 25.6 && t < 36.0);
        if (i % 4 === 0) {
          // Deep desert frame-drum thump
          synthNote(t, 68, 0.26, { type: 'sine', freqEnd: 34, vol: heavy ? 0.28 : 0.16, atk: 0.006, wet: false });
        }
        if (heavy && i % 4 === 2) {
          noiseHit(t, 0.14, 0.11, 900, 4200, 0);
        }
        if (i % 2 === 1) {
          noiseHit(t, 0.04, heavy ? 0.045 : 0.024, 5200, 12000, (i % 4 === 1 ? -0.3 : 0.3));
        }
      }
      // Heroic pulse during final build (46.2 - 49.2)
      if (t >= 46.2 && t < 49.2 && i % 2 === 0) {
        synthNote(t, 76, 0.24, { type: 'sine', freqEnd: 36, vol: 0.30, atk: 0.005, wet: false });
      }
      // Dorian crystalline lead chime melody
      if (t < 36.0 && i % 2 === 0) {
        const m = motif[(i / 2) % motif.length];
        if (m) {
          synthNote(t, m, 0.58, { type: 'triangle', vol: 0.068, cut: 2400, atk: 0.015, pan: (i % 4 === 0 ? -0.25 : 0.25) });
        }
      }
      // Surreal sparkling Heroquest astral arpeggio (36.0 - 46.2)
      if (t >= 36.0 && t < 46.2) {
        const a = astralArp[i % astralArp.length];
        synthNote(t, a, 0.48, { type: 'sine', vol: 0.065, atk: 0.012, pan: Math.sin(i * 0.7) * 0.55 });
      }
    }

    // 4. Exact Frame-Synced Cinematic Cues & Game SFX!
    for (const c of cues) {
      const t = c.t;
      if (c.sfx === 'boom') {
        synthNote(t, 92, 1.4, { type: 'sine', freqEnd: 32, vol: 0.38, atk: 0.01 });
        noiseHit(t, 0.5, 0.12, 80, 700, 0);
      } else if (c.sfx === 'wardragon') {
        // Low ominous metallic dragon brass braaam
        synthNote(t, 58.27, 2.2, { type: 'sawtooth', vol: 0.22, cut: 280, cutEnd: 880, atk: 0.18, detune: -10 });
        synthNote(t, 87.31, 2.1, { type: 'sawtooth', vol: 0.14, cut: 320, cutEnd: 740, atk: 0.22, detune: 8 });
      } else if (c.sfx === 'page') {
        noiseHit(t, 0.14, 0.10, 1400, 5200, 0.1);
        synthNote(t, 380, 0.12, { type: 'triangle', vol: 0.07, atk: 0.01 });
      } else if (c.sfx === 'chime') {
        [440, 554.37, 659.25, 880].forEach((f, idx) => {
          synthNote(t + idx * 0.07, f, 0.75, { type: 'sine', vol: 0.09, atk: 0.01, pan: (idx - 1.5) * 0.3 });
        });
      } else if (c.sfx === 'voice1') {
        synthNote(t, 310, 0.09, { type: 'sine', vol: 0.12, atk: 0.01 });
        synthNote(t + 0.07, 350, 0.09, { type: 'sine', vol: 0.10, atk: 0.01 });
      } else if (c.sfx === 'voice2') {
        synthNote(t, 520, 0.09, { type: 'sine', vol: 0.12, atk: 0.01 });
        synthNote(t + 0.07, 585, 0.09, { type: 'sine', vol: 0.10, atk: 0.01 });
      } else if (c.sfx === 'horn') {
        synthNote(t, 146.83, 0.95, { type: 'sawtooth', vol: 0.18, cut: 900, cutEnd: 1500, atk: 0.06, detune: -6 });
        synthNote(t, 220.00, 0.95, { type: 'sawtooth', vol: 0.14, cut: 1000, cutEnd: 1600, atk: 0.08, detune: 6 });
      } else if (c.sfx === 'clash') {
        synthNote(t, 110, 0.65, { type: 'sine', freqEnd: 38, vol: 0.34, atk: 0.005 });
        noiseHit(t, 0.32, 0.22, 600, 6800, 0);
        synthNote(t + 0.04, 1480, 0.35, { type: 'triangle', vol: 0.09, atk: 0.005 });
      } else if (c.sfx === 'astral') {
        [587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
          synthNote(t + idx * 0.06, f, 1.1, { type: 'sine', vol: 0.085, atk: 0.02, pan: (idx % 2 ? 0.5 : -0.5) });
        });
      } else if (c.sfx === 'finale') {
        // Grand coronation brass & bell slam!
        synthNote(t, 73.42, 3.8, { type: 'sine', freqEnd: 55, vol: 0.38, atk: 0.01 });
        [293.66, 369.99, 440, 587.33, 880].forEach((f, idx) => {
          synthNote(t + idx * 0.05, f, 3.4, { type: 'triangle', vol: 0.09, atk: 0.04, pan: (idx - 2) * 0.25 });
        });
      }
    }

    const rendered = await ctx.startRendering();
    // Encode 48kHz stereo 16-bit PCM WAV
    const chL = rendered.getChannelData(0);
    const chR = rendered.getChannelData(1);
    const nSamp = rendered.length;
    const buf = new ArrayBuffer(44 + nSamp * 4);
    const dv = new DataView(buf);
    const wrStr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    wrStr(0, 'RIFF'); dv.setUint32(4, 36 + nSamp * 4, true); wrStr(8, 'WAVE');
    wrStr(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true);
    wrStr(36, 'data'); dv.setUint32(40, nSamp * 4, true);
    let p = 44;
    for (let i = 0; i < nSamp; i++) {
      const l = Math.max(-1, Math.min(1, chL[i]));
      const r = Math.max(-1, Math.min(1, chR[i]));
      dv.setInt16(p, l < 0 ? l * 0x8000 : l * 0x7fff, true); p += 2;
      dv.setInt16(p, r < 0 ? r * 0x8000 : r * 0x7fff, true); p += 2;
    }
    const u8 = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < u8.length; i += 32768) bin += String.fromCharCode(...u8.subarray(i, i + 32768));
    return btoa(bin);
  }, { totalSec, cues });

  fs.writeFileSync(outWavPath, Buffer.from(b64, 'base64'));
}

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const b = await chromium.launch({ headless: true, executablePath: chromePath });
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [];
  pg.on('pageerror', e => errs.push('PAGEERR: ' + e.message));
  pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE: ' + m.text()); });

  await pg.goto(`http://127.0.0.1:${port}/kdp/index.html`, { waitUntil: 'networkidle' });
  await pg.evaluate(OVERLAY_SETUP);

  // Preload all trailer images in browser cache so every montage cut is instant (0 flicker!)
  const preloadList = [
    'img/title_keyart.png', 'img/tula_panorama.png', 'img/pass_map.png',
    'img/ev_wardragon.png', 'img/ev_horde.png', 'img/ev_spooky.png', 'img/ev_optimizer.png', 'img/ev_tycoon.png',
    'img/ev_raid.png', 'img/ev_moot.png', 'img/hq_door.png', 'img/hq_sheet.png', 'img/hq_garden.png',
    'img/hq_cathedral.png', 'img/hq_route.png', 'img/end_signal.png', 'img/end_iron.png', 'img/end_myth.png'
  ];
  await pg.evaluate(urls => Promise.all(urls.map(u => new Promise(res => {
    const i = new Image(); i.onload = i.onerror = res; i.src = u;
  }))), preloadList);

  const cues = [];
  let fi = 0;
  const t0 = Date.now();
  console.log(`=== KING OF WARDRAGON PASS TRAILER (${SHOTS.length} shots, ${totalFrames} frames @ ${FPS}fps = ${TOTAL_SEC.toFixed(1)}s) ===`);

  try {
    for (let i = 0; i < SHOTS.length; i++) {
      const s = SHOTS[i];
      if (s.sfx) cues.push({ t: s.startSec, sfx: s.sfx });
      if (s.midSfx) cues.push({ t: s.startSec + s.midSfx.at, sfx: s.midSfx.name });
      if (s.midSfx2) cues.push({ t: s.startSec + s.midSfx2.at, sfx: s.midSfx2.name });
      if (s.montage) {
        const subLen = s.sec / s.montage.length;
        for (let m = 1; m < s.montage.length; m++) {
          cues.push({ t: s.startSec + m * subLen, sfx: 'page' });
        }
      }

      if (s.setup) await pg.evaluate(s.setup);
      for (let f = 0; f < s.n; f++) {
        await pg.evaluate(({ s, f, tickSrc }) => {
          if (tickSrc) { (new Function('f', tickSrc))(f); }
          if (s.art) {
            window.__trArt(s.art, f / Math.max(1, s.n - 1));
          } else if (s.montage) {
            const per = s.n / s.montage.length;
            const idx = Math.min(s.montage.length - 1, Math.floor(f / per));
            const subF = f - idx * per;
            window.__trArt(s.montage[idx], subF / Math.max(1, per - 1));
            // Subtle flash on each montage cut
            s = Object.assign({}, s, { flash: subF < 5 ? 1 : 0 });
            window.__trOverlay(s, subF < 5 ? subF : f);
            return;
          }
          window.__trOverlay(s, f);
        }, { s: { art: s.art, montage: s.montage, card: s.card, flash: s.flash, fin: s.fin, fout: s.fout, n: s.n }, f, tickSrc: s.tick || '' });

        await pg.screenshot({
          path: path.join(FR, String(fi++).padStart(5, '0') + '.jpg'),
          type: 'jpeg',
          quality: 92
        });
      }
      console.log(`  shot ${String(i).padStart(2, '0')}: ${s.n}f (${(fi / FPS).toFixed(1)}s video, ${((Date.now() - t0) / 1000).toFixed(0)}s elapsed)`);
    }

    if (!errs.length) {
      const wavPath = path.join(FR, 'score.wav');
      console.log(`Synthesizing 48kHz stereo Moebius/Bilal desert-synth trailer soundtrack (${TOTAL_SEC.toFixed(1)}s, ${cues.length} cues)...`);
      await renderTrailerWav(pg, TOTAL_SEC, cues, wavPath);
      console.log(`  rendered score.wav (${(fs.statSync(wavPath).size / 1e6).toFixed(2)} MB)`);

      const fadeOutStart = Math.max(0, TOTAL_SEC - 2.0);
      console.log('Encoding 1280x720 30fps H.264 + AAC MP4 via ffmpeg...');
      execFileSync('ffmpeg', [
        '-y', '-loglevel', 'error',
        '-framerate', String(FPS),
        '-i', path.join(FR, '%05d.jpg'),
        '-i', wavPath,
        '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p',
        '-af', `loudnorm=I=-14,afade=t=out:st=${fadeOutStart.toFixed(2)}:d=2.0`,
        '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k',
        '-t', TOTAL_SEC.toFixed(2),
        '-movflags', '+faststart',
        OUT_KDP
      ], { stdio: 'inherit' });
      fs.copyFileSync(OUT_KDP, OUT_COL);

      const mb = (fs.statSync(OUT_KDP).size / 1e6).toFixed(2);
      console.log(`WROTE: ${OUT_KDP} (${mb} MB, ${TOTAL_SEC.toFixed(1)}s)`);
      console.log(`WROTE: ${OUT_COL}`);

      // Generate 4x4 visual contact sheet (16 evenly spaced frames across the 54s trailer!)
      execFileSync('ffmpeg', [
        '-y', '-loglevel', 'error',
        '-i', OUT_KDP,
        '-vf', `fps=16/${TOTAL_SEC.toFixed(2)},scale=320:180,tile=4x4`,
        '-frames:v', '1',
        SHEET_SHOTS
      ], { stdio: 'inherit' });
      fs.copyFileSync(SHEET_SHOTS, SHEET_COL);
      console.log(`WROTE CONTACT SHEET: ${SHEET_COL}`);
    }
  } catch (e) {
    errs.push('TRAILER ERR: ' + e.stack);
  } finally {
    await b.close();
    server.close();
    fs.rmSync(FR, { recursive: true, force: true });
  }

  console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'TRAILER COMPLETE: 0 ERRORS!');
  if (errs.length) process.exit(1);
})();
