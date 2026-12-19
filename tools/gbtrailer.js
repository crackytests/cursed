// GATEBOX: LIFE IN THE UNDERCITY (gatebox/)
// Official 1994 68k-X / Nirasawa × Kishiro × Otomo Living-World Sandbox RPG Trailer Generator
// Captures real 1280x720 30fps gameplay inside an authentic riveted X68000 CRT telemetry frame +
// full-bleed 16-color ordered-Bayer dithered CG & 16-citizen portrait showcases, synthesizes a
// 48kHz stereo YM2151 FM × dark cyberpunk OVA soundtrack via OfflineAudioContext, and muxes to:
//   - gatebox/trailer.mp4
//   - trailer/gatebox-life-in-the-undercity-trailer.mp4
// Plus 4x4 visual contact sheets at:
//   - trailer/gb-contact-sheet.jpg
//   - tools/shots/gb_trailer_contact.jpg
//
// Run: node tools/gbtrailer.js
'use strict';
const path = require('path');
const fs = require('fs');
const os = require('os');
const http = require('http');
const { execFileSync } = require('child_process');

const pwPath = process.env.PLAYWRIGHT_PATH
  || (fs.existsSync('C:/Users/jeremy/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright')
    ? 'C:/Users/jeremy/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright' : 'playwright');
const { chromium } = require(pwPath);

const root = path.resolve(__dirname, '..');
const OUT_GAME = path.join(root, 'gatebox', 'trailer.mp4');
const OUT_COL = path.join(root, 'trailer', 'gatebox-life-in-the-undercity-trailer.mp4');
const SHEET_COL = path.join(root, 'trailer', 'gb-contact-sheet.jpg');
const SHEET_SHOTS = path.join(root, 'tools', 'shots', 'gb_trailer_contact.jpg');
const FR = path.join(os.tmpdir(), 'gbtrailer_frames');
const FPS = 30;

fs.rmSync(FR, { recursive: true, force: true });
fs.mkdirSync(FR, { recursive: true });
fs.mkdirSync(path.dirname(OUT_COL), { recursive: true });
fs.mkdirSync(path.dirname(SHEET_SHOTS), { recursive: true });

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.json': 'application/json', '.jpg': 'image/jpeg', '.webp': 'image/webp',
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

// 14-shot 51.6s storyboard fusing 68k-X 16-color ordered Bayer dithered art & live gameplay
const SHOTS = [
  // 0: Cold Open — Megacity Undercity Canyon (3.4s)
  {
    sec: 3.4, fin: 18, sfx: 'taiko',
    art: { img: 'img/bg_title.png', s0: 1.04, s1: 1.15, x0: -1.4, x1: 1.0, y0: 2.2, y1: -1.6 },
    card: {
      pos: 'low',
      jp: 'ゲートボックス ～地下都市の生活～ // 68k-X',
      eyebrow: 'PRETEND CO. · 1994 · 768×512 16-COLOR ORDERED DITHER',
      main: 'EVERYONE IN DISTRICT 09 HAS A LIFE, A DEBT & AN AMBITION.',
      sub: 'GUNPARADE MARCH  ×  LUNATIC DAWN II  ×  PRINCESS MAKER 2',
    },
  },

  // 1: Live 68k-X Title Screen -> 5 Origins Character Creator (3.6s)
  {
    sec: 3.6, flash: 1, sfx: 'comms', midSfx: { at: 1.1, name: 'scan' }, midSfx2: { at: 2.3, name: 'scan' },
    card: {
      pos: 'top',
      eyebrow: 'NO SCRIPTED RAILS · 5 STARTING ORIGINS',
      main: 'CRIMINAL · WORKER · REVOLUTIONARY · CORPORATE EXECUTIVE',
    },
    setup: `
      window.__trArt(null);
      window.__trPair(null);
      UI.setMode('title');
    `,
    tick: `
      if (f === 30) { UI.openCreate(); UI.createOrigin = 'mechanic'; UI.createPortrait = 'player_tech'; UI.createName = 'KAI'; }
      if (f === 58) { UI.createOrigin = 'clerk'; UI.createPortrait = 'player_drifter'; }
      if (f === 84) { UI.createOrigin = 'runner'; UI.createPortrait = 'player_tech'; }
    `,
  },

  // 2: 8 Vertical Undercity Zones Fast-Cut 68k-X Art Tour (4.0s = 0.5s each)
  {
    sec: 4.0, flash: 1, sfx: 'taiko',
    montage: [
      { img: 'img/bg_tenement.png', s0: 1.03, s1: 1.10, x0: -0.6, x1: 0.6, y0: 0, y1: -0.4, tag: 'TIER -1 // CAPSULE STACKS — DRIPPING CONCRETE BUNKS & WEEKLY RENT' },
      { img: 'img/bg_mall.png',     s0: 1.03, s1: 1.10, x0: 0.6, x1: -0.6, y0: 0, y1: -0.4, tag: 'TIER  0 // BURIED PROTOTYPE MALL — NOODLE COUNTERS & SCRAP STALLS' },
      { img: 'img/bg_foundry.png',  s0: 1.03, s1: 1.10, x0: -0.6, x1: 0.6, y0: 0, y1: -0.4, tag: 'TIER  0 // CONDUIT FOUNDRY — RAT-PROTEIN LINES & UNION STRIKES' },
      { img: 'img/bg_baja.png',     s0: 1.03, s1: 1.10, x0: 0.6, x1: -0.6, y0: 0, y1: -0.4, tag: 'TIER -1 // KIKI\'S SMUGGLER SLUICE — INTERSTATE 80 TO TACO-HUT CITY' },
      { img: 'img/bg_clinic.png',   s0: 1.03, s1: 1.10, x0: -0.6, x1: 0.6, y0: 0, y1: -0.4, tag: 'TIER  0 // DR. MARROW\'S RIPPER-WARD — BONE-SERVO CYBERWARE' },
      { img: 'img/bg_vault.png',    s0: 1.03, s1: 1.10, x0: 0.6, x1: -0.6, y0: 0, y1: -0.4, tag: 'TIER -2 // SUB-CONDUIT VAULT — ORIGINAL FACE & THE RED CURSE' },
      { img: 'img/bg_pods.png',     s0: 1.03, s1: 1.10, x0: 0, x1: 0, y0: 0.8, y1: -0.8,      tag: 'TIER +1 // MIDDLE LAYER POD-CATHEDRAL — DREAMING MAINFRAME' },
      { img: 'img/bg_spire.png',    s0: 1.03, s1: 1.10, x0: 0, x1: 0, y0: 0.6, y1: -0.6,      tag: 'TIER +2 // LOWER SPIRE GATE — COMMISSIONER LINDA-09 COMPLIANCE' },
    ],
    card: {
      pos: 'low',
      eyebrow: '8 INTERCONNECTED VERTICAL STRATA · MEGA CITY ONE · AD. 2039',
      main: 'FROM THE FLOODED RED VAULT TO THE EXECUTIVE SPIRE',
    },
  },

  // 3: Live Vertical Cutaway District Map (3.2s)
  {
    sec: 3.2, flash: 1, sfx: 'compile', midSfx: { at: 1.0, name: 'scan' }, midSfx2: { at: 2.1, name: 'travel' },
    card: {
      pos: 'top',
      eyebrow: 'VERTICAL CUTAWAY DISTRICT MAP',
      main: 'TRACK LIVE FACTION CONTROL & WHERE ALL 16 CITIZENS ARE RIGHT NOW',
    },
    setup: `
      window.__trArt(null);
      window.__trPair(null);
      UI.createOrigin = 'runner';
      UI.createPortrait = 'player_tech';
      UI.createName = 'KAI';
      UI.startNewGame();
      UI.setMode('map');
      UI.mapSel = 'tenement';
    `,
    tick: `
      if (f === 26) { UI.mapSel = 'mall'; }
      if (f === 52) { UI.mapSel = 'pods'; }
      if (f === 76) { UI.mapSel = 'spire'; }
    `,
  },

  // 4: Live Buried Prototype Mall Hub & Autonomous Population (3.6s)
  {
    sec: 3.6, flash: 1, sfx: 'travel', midSfx: { at: 1.8, name: 'day' },
    card: {
      pos: 'top',
      eyebrow: '4-SLOT AUTONOMOUS WORLD CLOCK',
      main: 'YOUR CHARACTER IS JUST ONE INHABITANT IN A LIVING DISTRICT',
    },
    setup: `
      window.__trArt(null);
      window.__trPair(null);
      G.player.loc = 'mall';
      G.npcs.kiki.loc = 'mall'; G.npcs.ghost.loc = 'mall'; G.npcs.yoko.loc = 'mall'; G.npcs.carl.loc = 'mall'; G.npcs.tama.loc = 'mall';
      UI.herePage = 0;
      UI.setToast("Buried Prototype Mall — steam rises from Oba-chan Tama's noodle counter.", C.hi);
      UI.setMode('hub');
    `,
    tick: `
      if (f === 54) {
        advanceSlot(G, { skipEvent: true });
        UI.setToast('Evening shift hits — residents move across the district on their own!', C.cyn);
      }
    `,
  },

  // 5: Live Gunparade March Resident Interaction Screen (3.8s)
  {
    sec: 3.8, flash: 1, sfx: 'comms', midSfx: { at: 1.3, name: 'heart' }, midSfx2: { at: 2.5, name: 'cash' },
    card: {
      pos: 'top',
      eyebrow: 'GUNPARADE MARCH SOCIAL VERBS & 16×16 SOCIAL WEB',
      main: 'CHAT · GOSSIP · GIFT · LEND · BRIBE · EXTORT · RECRUIT · ROMANCE',
    },
    setup: `
      window.__trArt(null);
      window.__trPair(null);
      G.player.credits = 380;
      addItem(G, 'gordita_pack', 2);
      UI.openNPC('kiki');
    `,
    tick: `
      if (f === 28) { UI.doSocial('kiki', 'gift', 'gordita_pack'); }
      if (f === 56) { UI.openNPC('ghost'); UI.doSocial('ghost', 'chat'); }
      if (f === 86) { UI.openNPC('linda'); UI.doSocial('linda', 'bribe'); }
    `,
  },

  // 6: All 16 Autonomous Citizens Portrait Showcase (4.8s = 8 dramatic pairs @ 0.6s each!)
  {
    sec: 4.8, flash: 1, sfx: 'taiko',
    pairs: [
      { bg: 'img/bg_baja.png',     l: 'img/p_kiki.png',   r: 'img/p_carl.png',   lt: 'KIKI BAJA · FOOD SMUGGLER',        rt: 'CARL DENTON · "HUMAN" COURIER' },
      { bg: 'img/bg_vault.png',    l: 'img/p_ghost.png',  r: 'img/p_face.png',   lt: 'SPOOKY GHOST · ECTO-AUTOMATON',    rt: 'ORIGINAL FACE · CRT BROADCASTER' },
      { bg: 'img/bg_clinic.png',   l: 'img/p_yoko.png',   r: 'img/p_marrow.png', lt: 'EARLY YOKO · PROTOTYPE ANDROID',   rt: 'DR. MARROW · RIPPER-DOC' },
      { bg: 'img/bg_foundry.png',  l: 'img/p_kuroda.png', r: 'img/p_mina.png',   lt: 'FOREMAN KURODA · UNION IRON-JAW',  rt: 'MINA KUJO · RATION ASSEMBLER' },
      { bg: 'img/bg_mall.png',     l: 'img/p_vex.png',    r: 'img/p_niko.png',   lt: 'VEX "RUST-KNIFE" · SCRAP BOSS',    rt: 'NIKO "WIRE" · POD SPLICER' },
      { bg: 'img/bg_mall.png',     l: 'img/p_sera.png',   r: 'img/p_tama.png',   lt: 'SERA VOSS · REVOLUTIONARY',        rt: 'OBA-CHAN TAMA · NOODLE QUEEN' },
      { bg: 'img/bg_spire.png',    l: 'img/p_linda.png',  r: 'img/p_hector.png', lt: 'LINDA-09 · SPIRE DIRECTOR',        rt: 'HECTOR VANCE · CORP AUDITOR' },
      { bg: 'img/bg_pods.png',     l: 'img/p_gant.png',   r: 'img/p_null.png',   lt: 'OFFICER GANT · RIOT PATROL',       rt: 'BROTHER NULL · CONDUIT MYSTIC' },
    ],
    card: {
      pos: 'low',
      eyebrow: '16 AUTONOMOUS CITIZENS · 16-COLOR KEYED 68k-X PORTRAITS',
      main: 'FRIENDSHIPS, ROMANCES, DEBTS, ARRESTS & DEFECTIONS EMERGE LIVE',
    },
  },

  // 7: Live Princess Maker 2 Weekly Schedule Planner Executing! (3.8s)
  {
    sec: 3.8, flash: 1, sfx: 'compile', midSfx: { at: 1.2, name: 'day' }, midSfx2: { at: 2.4, name: 'cash' },
    card: {
      pos: 'top',
      eyebrow: 'PRINCESS MAKER 2 WEEKLY SCHEDULE PLANNER',
      main: 'SCHEDULE SHIFTS, TRAINING, SMUGGLING & REST — WATCH THE WEEK UNFOLD',
    },
    setup: `
      window.__trArt(null);
      window.__trPair(null);
      G.player.schedule = ['job_smuggle', 'study_pit', 'job_foundry', 'study_tech', 'job_smuggle', 'rest_bunk', 'rest_tape'];
      UI.schedRun = null;
      UI.setMode('schedule');
    `,
    tick: `
      if (f === 26) { UI.startScheduleRun(); }
      if (f === 40 || f === 54 || f === 68 || f === 82 || f === 96) {
        if (G.pendingEvent) resolveEventChoice(G, G.pendingEvent.choices.length - 1);
        UI.stepScheduleRun();
      }
    `,
  },

  // 8: Live Lunatic Dawn II Dynamic Contracts, Contraband Market & Housing (3.6s)
  {
    sec: 3.6, flash: 1, sfx: 'cash', midSfx: { at: 1.5, name: 'scan' }, midSfx2: { at: 2.6, name: 'cash' },
    card: {
      pos: 'top',
      eyebrow: 'DYNAMIC FIXER CONTRACTS · CYBERWARE · 4 HOUSING TIERS',
      main: 'COLLECT REAL NPC DEBTS, SMUGGLE GORDITAS & UPGRADE YOUR QUARTERS',
    },
    setup: `
      window.__trArt(null);
      window.__trPair(null);
      UI.schedRun = null;
      G.pendingEvent = null;
      G.player.credits = 640;
      G.player.loc = 'mall';
      UI.setMode('contracts');
    `,
    tick: `
      if (f === 22 && G.board.length) { UI.takeContract(G.board[0].id); }
      if (f === 46) { UI.mktTab = 'shop'; UI.setMode('market'); }
      if (f === 78) { UI.mktTab = 'home'; UI.doHousing('storefront'); }
    `,
  },

  // 9: Live 16-Citizen Directory, Rumor Mill & Autonomous Wire (3.4s)
  {
    sec: 3.4, flash: 1, sfx: 'scan', midSfx: { at: 1.2, name: 'comms' }, midSfx2: { at: 2.3, name: 'scan' },
    card: {
      pos: 'top',
      eyebrow: '16×16 SOCIAL WEB · RUMOR MILL · UNDERCITY WIRE',
      main: 'EVERY DEAL, BRAWL, ROMANCE & ARREST ECHOES ACROSS THE DISTRICT',
    },
    setup: `
      window.__trArt(null);
      window.__trPair(null);
      for (let k = 0; k < 20; k++) advanceSlot(G, { skipEvent: true });
      UI.citTab = 'list';
      UI.citSel = 'kiki';
      UI.setMode('citizens');
    `,
    tick: `
      if (f === 34) { UI.citSel = 'vex'; }
      if (f === 64) { UI.citTab = 'wire'; }
    `,
  },

  // 10: Emergent AI Story Director Flashpoints — Buried Mall Riot + Heist + Alley (4.0s)
  {
    sec: 4.0, flash: 1, sfx: 'alarm', midSfx: { at: 1.8, name: 'taiko' }, midSfx2: { at: 2.9, name: 'hit' },
    card: {
      pos: 'top',
      eyebrow: 'EMERGENT AI STORY DIRECTOR',
      main: 'RIOTS, COMPLIANCE SWEEPS & CONVOY HEISTS SPARK ORGANICALLY',
    },
    setup: `
      window.__trArt(null);
      window.__trPair(null);
      G.pendingEvent = {
        id: 'ev_riot', title: 'EMERGENT FLASHPOINT: BURIED MALL RIOT', cg: 'cg_riot',
        speaker: 'sera', speaker2: 'gant',
        body: "Unrest hit 78%! Barrel fires roar beneath the Buried Mall escalators as Sera Voss's workers lock shields against Officer Gant's riot line while sparks rain from overhead conduits.",
        choices: [
          { label: "Stand behind Sera's Barricade (+14 Rebel, +12 Heat)", effect: 'riot_rebel', a: 'sera' },
          { label: 'Help Officer Gant Restore Order (+14 Corp, +85 Cr)', effect: 'riot_corp' },
          { label: 'Loot Cracked Corporate Crates (+140 Cr, +10 Sin, +12 Heat)', effect: 'riot_loot' },
          { label: 'Pull Wounded Neighbors to Safety (+12 Union, +8 Aff Tama)', effect: 'riot_help' },
        ],
      };
      UI.setMode('hub');
    `,
    tick: `
      if (f === 60) {
        G.pendingEvent = null;
        window.__trArt({ img: 'img/cg_heist.png', s0: 1.04, s1: 1.13, x0: -1.0, x1: 1.0, y0: 0, y1: -0.5, tag: 'MIDNIGHT TACO-HUT CONVOY AMBUSH // INTERSTATE 80 SLUICE' }, 0);
      } else if (f > 60 && f < 90) {
        window.__trArt({ img: 'img/cg_heist.png', s0: 1.04, s1: 1.13, x0: -1.0, x1: 1.0, y0: 0, y1: -0.5, tag: 'MIDNIGHT TACO-HUT CONVOY AMBUSH // INTERSTATE 80 SLUICE' }, (f - 60) / 30);
      } else if (f >= 90) {
        window.__trArt({ img: 'img/cg_alley.png', s0: 1.04, s1: 1.13, x0: 1.0, x1: -1.0, y0: 0.4, y1: -0.5, tag: 'RIVAL CONFRONTATION // SUB-BASEMENT DRAINAGE ALLEY' }, (f - 90) / 30);
      }
    `,
  },

  // 11: Live Tactical Squad Skirmish (Player + Kiki Baja vs Vex + Ganger!) (4.0s)
  {
    sec: 4.0, flash: 1, sfx: 'hit', midSfx: { at: 1.1, name: 'shock' }, midSfx2: { at: 2.4, name: 'hit' },
    card: {
      pos: 'top',
      eyebrow: 'RECRUIT CREWMATES · TURN-BASED SQUAD SKIRMISH',
      main: 'STRIKE · CHROME ARC-SURGE · OR PARLEY FOES DOWN MID-FIGHT',
    },
    setup: `
      window.__trArt(null);
      window.__trPair(null);
      G.pendingEvent = null;
      G.player.equip.weapon = 'auto_pistol';
      G.player.equip.armor = 'chitin_coat';
      G.player.stats.grit = 46; G.player.stats.chrome = 42;
      if (!G.player.crew.includes('kiki')) G.player.crew.push('kiki');
      startSkirmish(G, 'vex');
    `,
    tick: `
      if (f === 28) { UI.doCombat('strike'); }
      if (f === 64) { UI.doCombat('tech'); }
      if (f === 96) { UI.doCombat('strike'); }
    `,
  },

  // 12: District Faction Power & 8 Multi-Axis Life Endings (3.6s)
  {
    sec: 3.6, flash: 1, sfx: 'taiko', midSfx: { at: 1.3, name: 'chime' }, midSfx2: { at: 2.4, name: 'chime' },
    card: {
      pos: 'low',
      eyebrow: '5 FACTIONS · 8 LIFE ENDINGS + ENDLESS SANDBOX MODE',
      main: 'RULE THE SYNDICATE · ASCEND THE SPIRE · WAKE THE PODS',
    },
    setup: `
      window.__trArt(null);
      window.__trPair(null);
      closeCombat(G);
      G.player.rep.rebel = 72; G.district.unrest = 64;
      G.player.rep.crime = 66; G.player.credits = 920; G.player.stats.sin = 52;
      UI.setMode('district');
    `,
    tick: `
      if (f === 40) {
        window.__trArt({ img: 'img/cg_boardroom.png', s0: 1.03, s1: 1.12, x0: -0.8, x1: 0.8, y0: 0, y1: -0.6, tag: 'ENDING // SPIRE EXECUTIVE DIRECTOR' }, 0);
      } else if (f > 40 && f < 74) {
        window.__trArt({ img: 'img/cg_boardroom.png', s0: 1.03, s1: 1.12, x0: -0.8, x1: 0.8, y0: 0, y1: -0.6, tag: 'ENDING // SPIRE EXECUTIVE DIRECTOR' }, (f - 40) / 34);
      } else if (f >= 74) {
        window.__trArt({ img: 'img/cg_awakening.png', s0: 1.03, s1: 1.12, x0: 0.8, x1: -0.8, y0: 0.5, y1: -0.5, tag: 'ENDING // ARCHITECT OF THE FREE SUMP' }, (f - 74) / 34);
      }
    `,
  },

  // 13: Final 68k-X Title Card & Call-to-Play (3.0s)
  {
    sec: 3.0, flash: 1, fout: 24, sfx: 'finale',
    art: { img: 'img/bg_title.png', s0: 1.13, s1: 1.02, x0: 0.8, x1: 0, y0: -1.0, y1: 0.4 },
    card: {
      pos: 'center',
      jp: 'ゲートボックス ～地下都市の生活～',
      eyebrow: 'PRETEND CO. · 68k-X HOME COMPUTER · 1994',
      main: 'GATEBOX: LIFE IN THE UNDERCITY',
      sub: '16 AI CITIZENS · 8 DISTRICTS · 50 DITHERED 68k-X ASSETS · GATEBOX/INDEX.HTML',
    },
  },
];

let acc = 0;
for (const s of SHOTS) {
  s.n = Math.round(s.sec * FPS);
  s.startSec = acc;
  acc += s.sec;
}
const TOTAL_SEC = acc;
const totalFrames = SHOTS.reduce((a, s) => a + s.n, 0);

// Inject crisp 1994 X68000 side telemetry wings, pixel-exact art plate viewer, dual-portrait showcase & OVA caption cards
const OVERLAY_SETUP = () => {
  const st = document.createElement('style');
  st.textContent = `
    html, body { background: #06080c !important; overflow: hidden !important; }
    #wrap {
      box-shadow: 0 0 0 2px #788c9c, 0 0 0 4px #080a0e, 0 0 0 6px #405060, 0 0 42px rgba(240,160,48,0.22);
      z-index: 10;
    }
    /* Riveted 1994 X68000 industrial telemetry side bezels (flanking the 960x720 4:3 game canvas inside 1280x720) */
    #tr-bezel {
      position: fixed; inset: 0; z-index: 5; pointer-events: none;
      background:
        repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 1px, transparent 1px 3px),
        radial-gradient(circle at 50% 50%, #141a24 0%, #07090e 82%);
    }
    #tr-bezel .wing {
      position: absolute; top: 0; bottom: 0; width: 152px;
      padding: 18px 12px; box-sizing: border-box;
      font-family: Consolas, 'Courier New', monospace;
      display: flex; flex-direction: column; justify-content: space-between;
      border-right: 2px solid #2b3848;
      background: linear-gradient(180deg, rgba(16,20,28,0.92), rgba(8,10,14,0.96));
    }
    #tr-bezel .wing.right {
      right: 0; left: auto; border-right: none; border-left: 2px solid #2b3848;
      text-align: right;
    }
    #tr-bezel .k-vert {
      writing-mode: vertical-rl; text-orientation: upright;
      font-family: 'MS Gothic', 'Meiryo', sans-serif;
      font-size: 16px; font-weight: 900; letter-spacing: 5px;
      color: #f0a030; opacity: 0.72; text-shadow: 0 0 10px rgba(240,160,48,0.35);
      margin: 12px auto;
    }
    #tr-bezel .blk {
      border: 1px solid #405060; background: rgba(10,14,20,0.88);
      padding: 7px 8px; margin-bottom: 8px;
    }
    #tr-bezel .lbl { font-size: 9px; letter-spacing: 1.5px; color: #8894a0; }
    #tr-bezel .val { font-size: 12px; font-weight: 800; color: #48e888; margin-top: 2px; }
    #tr-bezel .val.amb { color: #f0a030; }
    #tr-bezel .val.cyn { color: #40d8d0; }
    #tr-bezel .hz {
      height: 8px; margin: 6px 0;
      background: repeating-linear-gradient(-45deg, #f0a030 0 6px, #10141c 6px 12px);
      opacity: 0.75;
    }

    /* Full-bleed 16-color ordered Bayer dithered art showcase */
    #tr-art {
      position: fixed; inset: 0; z-index: 6000; display: none;
      background: #05070b; overflow: hidden;
    }
    #tr-art img {
      width: 100%; height: 100%; object-fit: cover; display: block;
      image-rendering: pixelated; image-rendering: crisp-edges;
      transform-origin: center center;
    }
    #tr-art::after {
      content: ""; position: absolute; inset: 0; pointer-events: none;
      background: repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 1px, transparent 1px 3px);
    }
    #tr-art .plate-tag {
      position: absolute; top: 14px; left: 16px; z-index: 10;
      font-family: Consolas, monospace; font-size: 12px; font-weight: 800;
      letter-spacing: 1.6px; color: #ffe070;
      background: rgba(8, 10, 14, 0.90); padding: 5px 12px;
      border-left: 4px solid #f0a030; border-right: 2px solid #48e888;
      border-top: 1px solid #405060; border-bottom: 1px solid #405060;
    }

    /* Dual 16-color keyed portrait showcase */
    #tr-pair {
      position: fixed; inset: 0; z-index: 6100; display: none;
      background: #05070b; overflow: hidden;
    }
    #tr-pair .pbg {
      position: absolute; inset: 0; width: 100%; height: 100%;
      object-fit: cover; filter: brightness(0.45) contrast(1.08);
      image-rendering: pixelated; transform: scale(1.06);
    }
    #tr-pair .p-slot {
      position: absolute; bottom: 122px; width: 440px; height: 500px;
      display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
    }
    #tr-pair .p-slot.left { left: 130px; }
    #tr-pair .p-slot.right { right: 130px; }
    #tr-pair .p-slot img {
      height: 438px; width: auto; image-rendering: pixelated;
      filter: drop-shadow(0 8px 18px rgba(0,0,0,0.9));
    }
    #tr-pair .p-slot.right img { transform: scaleX(-1); }
    #tr-pair .p-name {
      margin-top: 8px; padding: 5px 14px;
      font-family: Consolas, monospace; font-size: 13px; font-weight: 900; letter-spacing: 1.4px;
      color: #ffe070; background: rgba(10,14,20,0.94);
      border: 1px solid #f0a030; border-left: 5px solid #48e888;
    }
    #tr-pair::after {
      content: ""; position: absolute; inset: 0; pointer-events: none;
      background: repeating-linear-gradient(0deg, rgba(0,0,0,0.20) 0 1px, transparent 1px 3px);
    }

    /* Broadcast Caption & Cut-Flash Layer */
    #tr-ui { position: fixed; inset: 0; z-index: 9000; pointer-events: none; }
    #tr-ui .tc {
      position: absolute; top: 14px; right: 16px;
      font-family: Consolas, monospace; font-size: 11px; font-weight: 800;
      color: #48e888; letter-spacing: 1.5px;
      background: rgba(8, 10, 14, 0.88); padding: 4px 10px;
      border-right: 4px solid #f0a030; border-top: 1px solid #405060; border-bottom: 1px solid #405060;
    }
    #tr-ui .cap { position: absolute; left: 0; right: 0; text-align: center; display: none; }
    #tr-ui .cap.top { top: 48px; padding: 0 28px; }
    #tr-ui .cap.low {
      bottom: 14px; padding: 14px 36px 16px;
      background: linear-gradient(0deg, rgba(6,8,12,0.96), rgba(6,8,12,0.82) 76%, transparent);
    }
    #tr-ui .cap.center {
      top: 50%; transform: translateY(-50%);
      padding: 28px 40px;
      background: linear-gradient(90deg, transparent, rgba(8,10,16,0.95) 12%, rgba(8,10,16,0.95) 88%, transparent);
      border-top: 3px solid #f0a030; border-bottom: 3px solid #48e888;
    }
    #tr-ui .jp {
      font-family: 'MS Gothic', 'Impact', Consolas, monospace; font-size: 18px; font-weight: 900;
      letter-spacing: 3px; color: #f0a030; margin-bottom: 4px; text-shadow: 0 2px 10px #000;
    }
    #tr-ui .eyebrow {
      font-family: Consolas, monospace; font-size: 11.5px; font-weight: 800;
      letter-spacing: 2.2px; color: #48e888; margin-bottom: 5px; text-shadow: 0 2px 6px #000;
    }
    #tr-ui .main {
      display: inline-block; font-family: 'Impact', 'Arial Black', Consolas, sans-serif;
      font-size: 24px; font-weight: 900; letter-spacing: 1.5px;
      color: #f4f0e4; background: rgba(10, 14, 20, 0.94);
      border-left: 5px solid #f0a030; border-right: 5px solid #48e888;
      border-top: 1px solid #788c9c; border-bottom: 1px solid #788c9c;
      padding: 6px 20px; box-shadow: 0 6px 24px rgba(0,0,0,0.85);
      text-shadow: 0 2px 8px #000;
    }
    #tr-ui .cap.center .main {
      font-size: 38px; padding: 8px 24px; color: #ffe070; background: transparent;
      border: none; box-shadow: none; letter-spacing: 2.4px;
    }
    #tr-ui .cap.low .main { font-size: 26px; padding: 6px 22px; }
    #tr-ui .sub {
      font-family: Consolas, monospace; font-size: 12px; font-weight: 800;
      letter-spacing: 1.8px; color: #40d8d0; margin-top: 8px; text-shadow: 0 2px 8px #000;
    }
    #tr-ui .fl { position: absolute; inset: 0; background: #f0a030; opacity: 0; }
    #tr-ui .fade { position: absolute; inset: 0; background: #040508; opacity: 0; }
  `;
  document.head.appendChild(st);

  const bezel = document.createElement('div');
  bezel.id = 'tr-bezel';
  bezel.innerHTML = `
    <div class="wing left">
      <div>
        <div class="blk"><div class="lbl">HARDWARE</div><div class="val amb">68k-X HI-RES</div></div>
        <div class="blk"><div class="lbl">VIDEO MODE</div><div class="val">768×512 · 16C</div></div>
        <div class="blk"><div class="lbl">SOUND CHIP</div><div class="val cyn">YM2151 FM</div></div>
        <div class="hz"></div>
      </div>
      <div class="k-vert">ゲートボックス地下都市</div>
      <div>
        <div class="hz"></div>
        <div class="blk"><div class="lbl">SETTING</div><div class="val amb">CITY ONE · D09</div></div>
        <div class="blk"><div class="lbl">YEAR</div><div class="val">AD. 2039</div></div>
      </div>
    </div>
    <div class="wing right">
      <div>
        <div class="blk"><div class="lbl">PUBLISHER</div><div class="val amb">PRETEND CO.</div></div>
        <div class="blk"><div class="lbl">SIM ENGINE</div><div class="val">16 AI LIVES</div></div>
        <div class="blk"><div class="lbl">SOCIAL GRAPH</div><div class="val cyn">16×16 MATRIX</div></div>
        <div class="hz"></div>
      </div>
      <div class="k-vert">完全自律都市生活</div>
      <div>
        <div class="hz"></div>
        <div class="blk"><div class="lbl">ENDINGS</div><div class="val amb">8 + ENDLESS</div></div>
        <div class="blk"><div class="lbl">FORMAT</div><div class="val">FLOPPY / HDD</div></div>
      </div>
    </div>
  `;
  document.body.appendChild(bezel);

  const art = document.createElement('div');
  art.id = 'tr-art';
  art.innerHTML = '<img alt=""><div class="plate-tag" style="display:none"></div>';
  document.body.appendChild(art);

  const pair = document.createElement('div');
  pair.id = 'tr-pair';
  pair.innerHTML = `
    <img class="pbg" alt="">
    <div class="p-slot left"><img class="pl" alt=""><div class="p-name pnl"></div></div>
    <div class="p-slot right"><img class="pr" alt=""><div class="p-name pnr"></div></div>
  `;
  document.body.appendChild(pair);

  const ui = document.createElement('div');
  ui.id = 'tr-ui';
  ui.innerHTML = `
    <div class="tc">68k-X // D09 // 00:00:00</div>
    <div class="cap"><div class="jp"></div><div class="eyebrow"></div><div class="main"></div><div class="sub"></div></div>
    <div class="fl"></div>
    <div class="fade"></div>
  `;
  document.body.appendChild(ui);

  window.__trArt = (spec, t) => {
    if (!spec) { art.style.display = 'none'; return; }
    art.style.display = 'block';
    const img = art.querySelector('img');
    if (img.getAttribute('src') !== spec.img) img.setAttribute('src', spec.img);
    const s = (spec.s0 || 1.03) + ((spec.s1 || 1.12) - (spec.s0 || 1.03)) * (t || 0);
    const x = (spec.x0 || 0) + ((spec.x1 || 0) - (spec.x0 || 0)) * (t || 0);
    const y = (spec.y0 || 0) + ((spec.y1 || 0) - (spec.y0 || 0)) * (t || 0);
    img.style.transform = `scale(${s.toFixed(4)}) translate(${x.toFixed(3)}%, ${y.toFixed(3)}%)`;
    const tag = art.querySelector('.plate-tag');
    if (spec.tag) { tag.style.display = 'block'; tag.textContent = spec.tag; }
    else tag.style.display = 'none';
  };

  window.__trPair = (spec, t) => {
    if (!spec) { pair.style.display = 'none'; return; }
    pair.style.display = 'block';
    const pbg = pair.querySelector('.pbg');
    if (pbg.getAttribute('src') !== spec.bg) pbg.setAttribute('src', spec.bg);
    const pl = pair.querySelector('.pl');
    const pr = pair.querySelector('.pr');
    if (pl.getAttribute('src') !== spec.l) pl.setAttribute('src', spec.l);
    if (pr.getAttribute('src') !== spec.r) pr.setAttribute('src', spec.r);
    pair.querySelector('.pnl').textContent = spec.lt;
    pair.querySelector('.pnr').textContent = spec.rt;
    const ease = Math.min(1, (t || 0) * 3.5);
    const off = (1 - ease) * 32;
    pair.querySelector('.p-slot.left').style.transform = `translateX(${(-off).toFixed(1)}px)`;
    pair.querySelector('.p-slot.right').style.transform = `translateX(${off.toFixed(1)}px)`;
  };

  window.__trOverlay = (s, f, globalFi) => {
    const sec = Math.floor(globalFi / 30);
    const fr = globalFi % 30;
    ui.querySelector('.tc').textContent = `68k-X // D09 // 00:${String(sec).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;

    const cap = ui.querySelector('.cap');
    if (s.card) {
      cap.style.display = 'block';
      cap.className = 'cap ' + (s.card.pos || 'top');
      const jp = ui.querySelector('.jp');
      jp.textContent = s.card.jp || '';
      jp.style.display = s.card.jp ? 'block' : 'none';
      const eb = ui.querySelector('.eyebrow');
      eb.textContent = s.card.eyebrow || '';
      eb.style.display = s.card.eyebrow ? 'block' : 'none';
      ui.querySelector('.main').textContent = s.card.main || '';
      const sub = ui.querySelector('.sub');
      sub.textContent = s.card.sub || '';
      sub.style.display = s.card.sub ? 'block' : 'none';
      cap.style.opacity = String(Math.min(1, f / 5));
    } else {
      cap.style.display = 'none';
    }
    ui.querySelector('.fl').style.opacity = s.flash ? String(Math.max(0, 0.42 - f * 0.10)) : '0';
    const finA = s.fin ? Math.max(0, 1 - f / s.fin) : 0;
    const foutA = s.fout ? Math.max(0, 1 - (s.n - 1 - f) / s.fout) : 0;
    ui.querySelector('.fade').style.opacity = String(Math.max(finA, foutA));
  };
};

// Studio-Grade 48kHz Stereo 1994 X68000 YM2151 FM × Dark Cyberpunk OVA Trailer Score
async function renderTrailerWav(pg, totalSec, cues, outWavPath) {
  const b64 = await pg.evaluate(async ({ totalSec, cues }) => {
    const sr = 48000;
    const len = Math.ceil((totalSec + 0.5) * sr);
    const ctx = new OfflineAudioContext(2, len, sr);

    const master = ctx.createGain();
    master.gain.value = 0.86;
    master.connect(ctx.destination);

    // Dark subterranean stereo slapback & plate reverb
    const revIn = ctx.createGain(); revIn.gain.value = 0.38;
    const d1 = ctx.createDelay(1.0); d1.delayTime.value = 0.225;
    const d2 = ctx.createDelay(1.0); d2.delayTime.value = 0.345;
    const fb1 = ctx.createGain(); fb1.gain.value = 0.42;
    const fb2 = ctx.createGain(); fb2.gain.value = 0.38;
    const rflt = ctx.createBiquadFilter(); rflt.type = 'lowpass'; rflt.frequency.value = 2800;
    const panL = ctx.createStereoPanner(); panL.pan.value = -0.72;
    const panR = ctx.createStereoPanner(); panR.pan.value = 0.72;
    revIn.connect(rflt);
    rflt.connect(d1); d1.connect(fb1); fb1.connect(d1); d1.connect(panL); panL.connect(master);
    rflt.connect(d2); d2.connect(fb2); fb2.connect(d2); d2.connect(panR); panR.connect(master);

    // 2-Operator YM2151 FM Synth voice!
    function fmNote(t, freq, dur, opts = {}) {
      if (t >= totalSec + 0.2 || !freq) return;
      const car = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modG = ctx.createGain();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      const pan = ctx.createStereoPanner();

      const ratio = opts.ratio || 2.0;
      const idx = opts.index !== undefined ? opts.index : 2.6;
      car.type = opts.type || 'sine';
      mod.type = 'sine';
      car.frequency.setValueAtTime(freq, t);
      mod.frequency.setValueAtTime(freq * ratio, t);
      if (opts.detune) { car.detune.setValueAtTime(opts.detune, t); mod.detune.setValueAtTime(opts.detune, t); }
      if (opts.freqEnd) {
        car.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), t + dur);
        mod.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd * ratio), t + dur);
      }

      modG.gain.setValueAtTime(freq * idx, t);
      modG.gain.exponentialRampToValueAtTime(Math.max(1, freq * idx * (opts.mdecay || 0.14)), t + Math.max(0.05, dur));
      mod.connect(modG);
      modG.connect(car.frequency);

      flt.type = opts.fltType || 'lowpass';
      flt.frequency.setValueAtTime(opts.cut || 3400, t);
      if (opts.cutEnd) flt.frequency.exponentialRampToValueAtTime(opts.cutEnd, t + dur);
      flt.Q.value = opts.q || 1.3;

      const atk = opts.atk || 0.012;
      const vol = opts.vol || 0.12;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      pan.pan.value = opts.pan || 0;
      car.connect(flt); flt.connect(g); g.connect(pan);
      pan.connect(master);
      if (opts.wet !== false) pan.connect(revIn);
      mod.start(t); car.start(t);
      mod.stop(t + dur + 0.06); car.stop(t + dur + 0.06);
    }

    const nBuf = ctx.createBuffer(1, sr * 4, sr);
    const nData = nBuf.getChannelData(0);
    for (let i = 0; i < nData.length; i++) nData[i] = Math.random() * 2 - 1;

    function noise(t, dur, vol, hp, lp, panVal, wet) {
      if (t >= totalSec + 0.2) return;
      const src = ctx.createBufferSource();
      src.buffer = nBuf; src.loop = true;
      let chain = src;
      if (hp) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; chain.connect(f); chain = f; }
      if (lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; chain.connect(f); chain = f; }
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + Math.min(0.01, dur * 0.2));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const pan = ctx.createStereoPanner(); pan.pan.value = panVal || 0;
      chain.connect(g); g.connect(pan); pan.connect(master);
      if (wet !== false) pan.connect(revIn);
      src.start(t); src.stop(t + dur + 0.05);
    }

    // D Minor / Dorian Gritty 1994 X68000 Cyberpunk Progression (matches gbcore.js title key!)
    const chords = [
      [0.0,  3.4, 73.42, [293.66, 349.23, 440.00, 587.33], 0.90], // Dm9 (Cold Open Canyon)
      [3.4,  3.6, 58.27, [233.08, 293.66, 349.23, 523.25], 0.94], // Bbmaj9 (5 Origins)
      [7.0,  4.0, 65.41, [261.63, 329.63, 392.00, 587.33], 1.05], // Cadd9 (8 Vertical Zones)
      [11.0, 3.2, 55.00, [220.00, 261.63, 329.63, 440.00], 1.06], // Am7 (District Cutaway Map)
      [14.2, 3.6, 73.42, [293.66, 349.23, 440.00, 523.25], 1.12], // Dm7 (Live Mall Hub)
      [17.8, 3.8, 58.27, [233.08, 293.66, 349.23, 440.00], 1.12], // Bbmaj7 (Social Interaction)
      [21.6, 4.8, 65.41, [261.63, 329.63, 392.00, 523.25], 1.22], // C (16 Citizens Portrait Showcase!)
      [26.4, 3.8, 73.42, [293.66, 349.23, 440.00, 587.33], 1.15], // Dm (PM2 Weekly Planner)
      [30.2, 3.6, 58.27, [233.08, 293.66, 392.00, 523.25], 1.16], // Bb6/9 (Contracts & Market)
      [33.8, 3.4, 55.00, [220.00, 277.18, 329.63, 493.88], 1.24], // A7b9 tension (Wire & Rumors)
      [37.2, 4.0, 73.42, [293.66, 349.23, 440.00, 659.25], 1.38], // Dm RIOT DROP!
      [41.2, 4.0, 58.27, [233.08, 293.66, 349.23, 587.33], 1.40], // Bb SQUAD COMBAT!
      [45.2, 3.6, 65.41, [261.63, 329.63, 392.00, 587.33], 1.32], // C -> 8 Endings!
      [48.8, 3.0, 73.42, [293.66, 369.99, 440.00, 587.33, 880.00], 1.42], // D MAJOR X68000 FINALE!
    ];

    for (const [t, dur, bass, notes, inten] of chords) {
      fmNote(t, bass, dur + 0.35, { type: 'sawtooth', ratio: 1, index: 2.2, vol: 0.14 * inten, cut: 380, cutEnd: 740, atk: 0.14, pan: -0.15 });
      fmNote(t, bass * 2, dur + 0.25, { type: 'triangle', ratio: 2, index: 1.4, vol: 0.09 * inten, cut: 560, atk: 0.10, pan: 0.15 });
      notes.forEach((n, idx) => {
        const p = idx % 2 === 0 ? -0.55 : 0.55;
        fmNote(t, n, dur + 0.45, { type: 'sawtooth', ratio: 2, index: 0.9, fltType: 'bandpass', q: 1.9, cut: n * 1.5, vol: 0.048 * inten, atk: 0.26, detune: idx * 3 - 5, pan: p });
      });
    }

    // 128 BPM 8th-note FM sequencer grid
    const step = 0.234;
    const bellMel = [587.33, 0, 659.25, 880.00, 0, 783.99, 659.25, 0, 587.33, 0, 523.25, 0, 440.00, 523.25, 587.33, 0];
    const fmArp = [293.66, 349.23, 440.00, 523.25, 587.33, 523.25, 440.00, 392.00];
    const slapBass = [73.42, 73.42, 146.83, 73.42, 87.31, 73.42, 110.00, 98.00];
    const battleLead = [587.33, 0, 659.25, 698.46, 0, 880.00, 783.99, 698.46, 659.25, 0, 587.33, 523.25, 0, 440.00, 523.25, 587.33];

    for (let i = 0; i * step < totalSec - 1.2; i++) {
      const t = i * step;
      const combat = t >= 37.2 && t < 45.2;
      const active = t >= 7.0 && t < 48.2;

      // Nocturnal YM2151 FM bells on Cold Open & Finale
      if (t < 11.0 || t >= 45.2) {
        if (i % 2 === 0) {
          const bf = bellMel[(i / 2) % bellMel.length];
          if (bf) fmNote(t, bf, 0.95, { ratio: 3.5, index: 3.4, mdecay: 0.04, vol: 0.075, cut: 4400, atk: 0.005, pan: Math.sin(i) * 0.45 });
        }
      }

      if (active) {
        // Metallic FM slap bass
        const bf = slapBass[i % slapBass.length];
        if (i % 2 === 0 || combat) {
          fmNote(t, bf, 0.21, { ratio: 2, index: combat ? 4.8 : 3.2, mdecay: 0.06, vol: combat ? 0.13 : 0.085, cut: 1400, atk: 0.004, wet: false });
        }
        // Pulsing cyberpunk FM arpeggio
        fmNote(t, fmArp[i % fmArp.length], 0.18, { ratio: 1, index: 1.8, mdecay: 0.12, vol: combat ? 0.048 : 0.036, cut: 3100, atk: 0.006, pan: Math.sin(i * 0.7) * 0.52 });

        // Kick, Snare, Crisp Hi-Hat
        if (i % 4 === 0 || (combat && (i % 8 === 3 || i % 8 === 6))) {
          fmNote(t, 112, 0.20, { ratio: 1, index: 0.6, freqEnd: 36, vol: combat ? 0.34 : 0.22, atk: 0.003, wet: false });
        }
        if ((combat || t >= 14.2) && i % 4 === 2) {
          noise(t, 0.14, combat ? 0.17 : 0.10, 1200, 6800, 0, true);
          fmNote(t, 210, 0.08, { ratio: 1, index: 1.2, freqEnd: 92, vol: 0.11, atk: 0.003, wet: false });
        }
        if (i % 2 === 1) {
          noise(t, 0.038, combat ? 0.055 : 0.032, 7400, 14500, (i % 4 === 1 ? -0.35 : 0.35), false);
        }
        // Searing FM Brass/Lead on Riot & Squad Combat!
        if (combat && i % 2 === 0) {
          const lf = battleLead[(i / 2) % battleLead.length];
          if (lf) {
            fmNote(t, lf, 0.36, { type: 'sawtooth', ratio: 1, index: 2.6, vol: 0.072, cut: 3200, atk: 0.01, detune: -4, pan: -0.25 });
            fmNote(t, lf * 0.5, 0.34, { type: 'square', ratio: 2, index: 1.5, vol: 0.036, cut: 1600, atk: 0.01, detune: 4, pan: 0.25 });
          }
        }
      }
    }

    // Synced SFX cues
    for (const c of cues) {
      const t = c.t;
      if (c.sfx === 'taiko') {
        fmNote(t, 88, 1.1, { ratio: 1, index: 1.4, freqEnd: 28, vol: 0.42, atk: 0.005 });
        noise(t, 0.42, 0.18, 90, 900, 0, true);
      } else if (c.sfx === 'comms') {
        fmNote(t, 880, 0.06, { ratio: 2, index: 2.0, vol: 0.11, atk: 0.004 });
        fmNote(t + 0.07, 1320, 0.10, { ratio: 2, index: 2.0, vol: 0.11, atk: 0.004 });
      } else if (c.sfx === 'scan') {
        fmNote(t, 1046, 0.05, { ratio: 3.5, index: 2.5, vol: 0.08, atk: 0.003 });
      } else if (c.sfx === 'travel') {
        noise(t, 0.20, 0.14, 400, 1800, 0, true);
        fmNote(t, 180, 0.18, { ratio: 1, index: 1.5, freqEnd: 320, vol: 0.12, atk: 0.005 });
      } else if (c.sfx === 'day') {
        fmNote(t, 440, 0.08, { ratio: 1, index: 2.0, vol: 0.11, atk: 0.004 });
        fmNote(t + 0.06, 587.33, 0.12, { ratio: 1, index: 2.0, vol: 0.11, atk: 0.004 });
      } else if (c.sfx === 'cash') {
        fmNote(t, 1046.5, 0.07, { ratio: 3.5, index: 3.5, vol: 0.12, atk: 0.003 });
        fmNote(t + 0.06, 1568, 0.14, { ratio: 3.5, index: 3.5, vol: 0.12, atk: 0.003 });
      } else if (c.sfx === 'heart') {
        [587.33, 739.99, 880.00, 1174.66].forEach((f, idx) => fmNote(t + idx * 0.06, f, 0.22, { ratio: 1, index: 1.8, vol: 0.09, atk: 0.005 }));
      } else if (c.sfx === 'compile') {
        [440, 587.33, 659.25, 880].forEach((f, idx) => fmNote(t + idx * 0.05, f, 0.20, { ratio: 2, index: 2.2, vol: 0.10, atk: 0.005, pan: (idx - 1.5) * 0.25 }));
      } else if (c.sfx === 'alarm') {
        fmNote(t, 587.33, 0.14, { type: 'square', ratio: 1, index: 2.5, vol: 0.16, atk: 0.003 });
        fmNote(t + 0.15, 440.00, 0.18, { type: 'square', ratio: 1, index: 2.5, vol: 0.16, atk: 0.003 });
      } else if (c.sfx === 'hit') {
        fmNote(t, 175, 0.14, { type: 'sawtooth', ratio: 1, index: 3.0, freqEnd: 46, vol: 0.26, atk: 0.003 });
        noise(t, 0.16, 0.22, 600, 4200, 0, true);
      } else if (c.sfx === 'shock') {
        [520, 780, 1140, 1520].forEach((f, idx) => fmNote(t + idx * 0.03, f, 0.08, { type: 'square', ratio: 2, index: 3.5, vol: 0.13, atk: 0.002 }));
        noise(t, 0.20, 0.18, 1800, 9500, 0, true);
      } else if (c.sfx === 'chime') {
        [587.33, 739.99, 880.00, 1174.66].forEach((f, idx) => fmNote(t + idx * 0.08, f, 1.1, { ratio: 3.5, index: 3.0, vol: 0.08, atk: 0.008, pan: (idx - 1.5) * 0.28 }));
      } else if (c.sfx === 'finale') {
        fmNote(t, 73.42, 3.0, { ratio: 1, index: 1.5, freqEnd: 36.71, vol: 0.44, atk: 0.008 });
        [293.66, 369.99, 440.00, 587.33, 739.99, 880.00].forEach((f, idx) => {
          fmNote(t + idx * 0.05, f, 2.8, { ratio: 2, index: 2.0, vol: 0.085, atk: 0.015, pan: (idx - 2.5) * 0.22 });
        });
      }
    }

    const rendered = await ctx.startRendering();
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
  const b = await chromium.launch({
    headless: true,
    args: ['--autoplay-policy=no-user-gesture-required'],
  });
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [];
  pg.on('pageerror', e => errs.push('PAGEERR: ' + e.message));
  pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE: ' + m.text()); });
  pg.on('response', r => { if (r.status() >= 400) errs.push(`HTTP ${r.status()}: ${r.url()}`); });

  await pg.goto(`http://127.0.0.1:${port}/gatebox/index.html`, { waitUntil: 'networkidle' });
  await pg.waitForTimeout(400);
  await pg.evaluate(OVERLAY_SETUP);

  // Preload all 32 16-color dithered PNGs from gatebox/img/ so zero frames ever flash blank
  const preloadList = fs.readdirSync(path.join(root, 'gatebox', 'img'))
    .filter(x => x.endsWith('.png') && !x.startsWith('pt_'))
    .map(x => 'img/' + x);
  await pg.evaluate(urls => Promise.all(urls.map(u => new Promise(res => {
    const i = new Image(); i.onload = i.onerror = res; i.src = u;
  }))), preloadList);

  const cues = [];
  let fi = 0;
  const t0 = Date.now();
  console.log(`=== GATEBOX: LIFE IN THE UNDERCITY — 68k-X TRAILER (${SHOTS.length} shots, ${totalFrames}f @ ${FPS}fps = ${TOTAL_SEC.toFixed(1)}s) ===`);

  try {
    for (let i = 0; i < SHOTS.length; i++) {
      const s = SHOTS[i];
      if (s.sfx) cues.push({ t: s.startSec, sfx: s.sfx });
      if (s.midSfx) cues.push({ t: s.startSec + s.midSfx.at, sfx: s.midSfx.name });
      if (s.midSfx2) cues.push({ t: s.startSec + s.midSfx2.at, sfx: s.midSfx2.name });
      if (s.montage) {
        const subLen = s.sec / s.montage.length;
        for (let m = 1; m < s.montage.length; m++) cues.push({ t: s.startSec + m * subLen, sfx: 'scan' });
      }
      if (s.pairs) {
        const subLen = s.sec / s.pairs.length;
        for (let m = 1; m < s.pairs.length; m++) cues.push({ t: s.startSec + m * subLen, sfx: 'scan' });
      }

      if (s.setup) await pg.evaluate(s.setup);
      for (let f = 0; f < s.n; f++) {
        await pg.evaluate(({ s, f, tickSrc, gfi }) => {
          if (tickSrc) (new Function('f', tickSrc))(f);
          // Step & render our 68k-X framebuffer explicitly at exact 30fps sync!
          if (typeof step === 'function' && typeof render === 'function') {
            step();
            render();
          }
          if (s.art) {
            window.__trPair(null);
            window.__trArt(s.art, f / Math.max(1, s.n - 1));
          } else if (s.montage) {
            window.__trPair(null);
            const per = s.n / s.montage.length;
            const idx = Math.min(s.montage.length - 1, Math.floor(f / per));
            const subF = f - idx * per;
            window.__trArt(s.montage[idx], subF / Math.max(1, per - 1));
            window.__trOverlay(Object.assign({}, s, { flash: subF < 3 ? 1 : 0 }), subF < 3 ? subF : f, gfi);
            return;
          } else if (s.pairs) {
            window.__trArt(null);
            const per = s.n / s.pairs.length;
            const idx = Math.min(s.pairs.length - 1, Math.floor(f / per));
            const subF = f - idx * per;
            window.__trPair(s.pairs[idx], subF / Math.max(1, per - 1));
            window.__trOverlay(Object.assign({}, s, { flash: subF < 3 ? 1 : 0 }), subF < 3 ? subF : f, gfi);
            return;
          }
          window.__trOverlay(s, f, gfi);
        }, {
          s: { art: s.art, montage: s.montage, pairs: s.pairs, card: s.card, flash: s.flash, fin: s.fin, fout: s.fout, n: s.n },
          f, tickSrc: s.tick || '', gfi: fi,
        });

        await pg.screenshot({
          path: path.join(FR, String(fi++).padStart(5, '0') + '.jpg'),
          type: 'jpeg',
          quality: 92,
        });
      }
      console.log(`  shot ${String(i).padStart(2, '0')}: ${s.n}f (${(fi / FPS).toFixed(1)}s video, ${((Date.now() - t0) / 1000).toFixed(0)}s elapsed)`);
    }

    if (!errs.length) {
      const wavPath = path.join(FR, 'score.wav');
      console.log(`Synthesizing 48kHz stereo 1994 X68000 YM2151 FM soundtrack (${TOTAL_SEC.toFixed(1)}s, ${cues.length} cues)...`);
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
        OUT_GAME,
      ], { stdio: 'inherit' });
      fs.copyFileSync(OUT_GAME, OUT_COL);

      const mb = (fs.statSync(OUT_GAME).size / 1e6).toFixed(2);
      console.log(`WROTE: ${OUT_GAME} (${mb} MB, ${TOTAL_SEC.toFixed(1)}s)`);
      console.log(`WROTE: ${OUT_COL}`);

      execFileSync('ffmpeg', [
        '-y', '-loglevel', 'error',
        '-i', OUT_GAME,
        '-vf', `fps=16/${TOTAL_SEC.toFixed(2)},scale=320:180,tile=4x4`,
        '-frames:v', '1',
        SHEET_SHOTS,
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
