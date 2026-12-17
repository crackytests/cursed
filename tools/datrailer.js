// DEAD AIR trailer: steps the real game frame by frame through scripted shots, screenshots each frame, cuts a soundtrack
// from the game's own music files with ffmpeg and muxes both.   (shape copied from tools/tktrailer.js)
//   PLAYWRIGHT_PATH=<playwright> node tools/datrailer.js      -> deadair/trailer.mp4
//   ONLY=3,4 node tools/datrailer.js   -> just those shots, frames only (look at FRAMES dir), no encode
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..'), OUT = process.env.OUT || path.join(root, 'deadair', 'trailer.mp4');
const FR = process.env.FRAMES || path.join(os.tmpdir(), 'datrailer'), FPS = 30, S1 = 45; // S1 = one quick cut
const only = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR, { recursive: true });

// stand in front of a cast ruler in their palace
const court = (reg, en, sub) => ({ n: S1 + 15, flash: 1, pre: 8, setup: `TR.court('${reg}')`, each: `TR.hold()`, card: { pos: 'low', en, sub } });
// n frames; pre = unrecorded warm-up frames; setup runs once, each per frame with (f, t = f/n)
// card {en, sub, pos:'mid'|'low'|'top', from, to}; img = illustration; lb = letterbox; hud:0 hides the HUD
// flash = white pop on the cut; fin/fout = fade from/to black; song = [file, offset s] starts here
const SHOTS = [
  { n: 90, black: 1, fin: 20, fout: 20, song: ['da_title', 0], card: { en: 'PRETEND CO.', sub: 'PRESENTS' } },
  { n: 135, img: 'il_intro1', fin: 12, card: { pos: 'low', en: 'NEVADA, 1996. US-95, SOMEWHERE PAST MILE MARKER NOTHING.' } },
  { n: 120, img: 'il_intro2', card: { pos: 'low', en: 'A HITCHHIKER WITH RABBIT EARS HANDS YOU SOMETHING FOR THE ROAD.' } },
  { n: 120, img: 'il_wake', fout: 10, card: { pos: 'low', en: 'YOU ONLY TAKE ONE PULL.' } },
  // --- the drop: the Great Basin ---
  { n: S1 * 2, song: ['da_combat', 0], flash: 1, setup: `TR.go('vegas', 22)`, each: `IN.fwd = 1; S.player.yaw = TR.yaw + Math.sin(t * 3) * .2` },
  { n: S1 * 2, flash: 1, hud: 0, lb: 1, setup: `TR.go('jackpot', 17, -8)`, each: `S.player.eye = 1.6 + 30 * t * t; S.player.pitch = -.45 * t; S.player.yaw = TR.yaw + t * .5` },
  { n: S1, flash: 1, setup: `TR.go('ely', 21)`, each: `IN.fwd = 1; S.player.yaw = TR.yaw - .2 + t * .4` },
  { n: S1, flash: 1, setup: `TR.go('caliente', 19)`, each: `IN.fwd = 1; S.player.yaw = TR.yaw + .3 - t * .6` },
  { n: S1, flash: 1, setup: `TR.go('elko', 12)`, each: `IN.fwd = 1; IN.run = 1` },
  { n: S1 * 2, flash: 1, hud: 0, lb: 1, setup: `TR.go('tonopah', 7, -10)`, each: `S.player.eye = 25 + 10 * t; S.player.pitch = -.3; S.player.yaw = TR.yaw + 1 - t * 1.2`, card: { en: '17 REALMS.', sub: 'NO TWO TOWNS ALIKE.' } },
  // --- the cast ---
  { n: 50, flash: 1, hud: 0, black: 1, card: { en: 'THE CAST RUNS THE COUNTRY NOW.' } },
  court('jackpot', 'BARON JB GARFIELD', 'CLOSED MONDAYS'),
  court('ely', 'THE PUMPKIN KING', 'MARGRAVE OF ELY. IT IS ALWAYS NEARLY CHRISTMAS.'),
  court('pyramid', 'COUNT BRUCE', 'YES, A SHARK. YES, IN A TUB.'),
  court('winnemucca', 'DUKE HU-MAN', 'A NORMAL HUMAN, THE MOST POPULAR KIND'),
  court('caliente', 'DUKE ROSCOE NINE-PLANETS', '"TAKE ME TO YOUR LEADER." HE IS THE LEADER.'),
  court('austin', 'THE CHAT OF AUSTIN', 'CHAT DECIDES'),
  court('lovelock', 'BOY-BARON PEE KID', 'ARE THERE BATHROOMS WHERE YOU\'RE FROM?'),
  // --- under the desert ---
  { n: S1 * 2, flash: 1, pre: 6, setup: `TR.dun('crypt', ['skeleton', 'zombie', 'skeleton'], 4.5)`, each: `IN.attack = 1; if (f < 14) IN.fwd = 1`, card: { pos: 'top', en: 'IT GOES DOWN FOREVER.', to: 60 } },
  { n: S1 * 2, flash: 1, pre: 6, setup: `TR.dun('lab', ['imp', 'hackmage', 'imp'], 8)`, each: `if (f === 8 || f === 50) castSpell('fireball'); if (f === 28 || f === 70) castSpell('spark')` },
  { n: S1 * 2, flash: 1, pre: 6, setup: `TR.dun('mine', ['golem', 'thug', 'thug'], 6)`, each: `IN.attack = 1; if (f < 20) IN.fwd = 1`, card: { pos: 'top', en: 'SIDE QUESTS FOR EVERY CROWN. NO DEADLINES.' } },
  { n: S1 * 2, flash: 1, fout: 10, setup: `TR.go('rhyolite', 23)`, each: `IN.fwd = 1; S.player.yaw = TR.yaw + Math.sin(t * 2) * .3`, card: { pos: 'low', en: 'SOMEBODY HAS TO FILL THE DEAD AIR.', from: 20 } },
  // --- logo ---
  { n: 180, song: ['da_end_finale', 0], flash: 1, fout: 45, end: 1, setup: `UI.title()`, card: { pos: 'low', en: 'SEVEN ENDINGS.  ONE GREAT BASIN.', from: 50 } },
];

// page side: virtual clock, overlay, shot helpers
const INIT = () => { window.BOT = 1; let VT = 0; performance.now = () => VT; window.requestAnimationFrame = () => 0; window.__vt = ms => { VT += ms; }; };
const PAGE = () => {
  const st = document.createElement('style'); st.textContent = `
#tr { position: absolute; inset: 0; z-index: 9; pointer-events: none; overflow: hidden; font-family: Georgia, 'Times New Roman', serif; }
#tr .bg { position: absolute; inset: 0; background: #000 center/cover no-repeat; display: none; }
#tr .lb { position: absolute; left: 0; right: 0; height: 11vh; background: #000; display: none; } #tr .lb.b { bottom: 0; }
#tr .txt { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); text-align: center; color: #fff; }
#tr .txt.low { top: auto; bottom: 7vh; transform: none; background: linear-gradient(0deg, rgba(0,0,0,0), rgba(0,0,0,.75) 25%, rgba(0,0,0,.75) 75%, rgba(0,0,0,0)); padding: 20px 0; }
#tr .txt.top { top: 4vh; transform: none; }
#tr .en { font-size: 64px; letter-spacing: 8px; color: #f3d48a; text-shadow: 3px 3px 0 #000, 0 0 24px rgba(200,60,255,.55); padding: 0 5vw; }
#tr .sub { font-size: 28px; letter-spacing: 6px; color: #e8d8ff; margin-top: 10px; text-shadow: 2px 2px 0 #000; padding: 0 5vw; }
#tr .low .en, #tr .top .en { font-size: 36px; letter-spacing: 4px; } #tr .low .sub { font-size: 22px; }
#tr .fade { position: absolute; inset: 0; background: #000; opacity: 0; } #tr .fl { position: absolute; inset: 0; background: #fff; opacity: 0; }
body.trend .menu { visibility: hidden; } body.nohud #hud { visibility: hidden; }`; document.head.append(st);
  const el = document.createElement('div'); el.id = 'tr'; el.innerHTML = '<div class="bg"></div><div class="lb"></div><div class="lb b"></div><div class="txt"><div class="en"></div><div class="sub"></div></div><div class="fl"></div><div class="fade"></div>';
  document.getElementById('stage').append(el); const q = s => el.querySelector(s);
  window.TR = {
    e: null, yaw: 0,
    clean() { LOG.length = 0; Object.assign(IN, { fwd: 0, back: 0, left: 0, right: 0, run: 0, attack: 0 }); },
    calm() { S.ents = S.ents.filter(e => e.type !== 'mon'); },
    // arrive at a capital's gate at hour h, walked `inn` metres in (negative = back out for a wide look)
    go(id, h, inn = 10) {
      UI.close(); G.p.gold = 9999; const c = capitalOf(id); travelTo(c, { inns: true });
      G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + MIN_DAY + h * 60; this.calm();
      const pl = S.player; pl.x -= Math.sin(pl.yaw) * inn; pl.z -= Math.cos(pl.yaw) * inn; pl.y = genTown(c).y; pl.pitch = 0; pl.eye = 1.6; this.yaw = pl.yaw; this.clean();
    },
    // into the palace, the ruler a couple of metres ahead
    court(reg) {
      UI.close(); const c = capitalOf(reg); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + MIN_DAY * (clock().wd === 0 ? 2 : 1) + 12 * 60; if (clock().wd === 1) G.t += MIN_DAY;
      enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === 'palace')); this.e = S.ents.find(e => e.role === 'ruler');
      const pl = S.player; pl.pitch = -.05; this.at = { x: pl.x - Math.sin(pl.yaw) * 2.4, z: pl.z - Math.cos(pl.yaw) * 2.4 }; this.hold(); this.clean();
    },
    hold() { if (this.e) Object.assign(this.e, this.at); },
    // a dungeon of this theme, facing down its longest open run, with company
    dun(theme, mons, dist = 5) {
      UI.close(); enterDungeon(W.locs.find(l => l.theme === theme && !l.mq).id); const pl = S.player, g = S.g; G.p.fx.light = { t: 999 }; G.p.mp = 999; G.p.spells = SPELLS.slice();
      const run = yaw => { let n = 0; while (n < 12 && !tileBlocked(g, tileAt(g, pl.x - Math.sin(yaw) * (n + 1), pl.z - Math.cos(yaw) * (n + 1)), pl.y)) n++; return n; };
      const yaw = [0, 1, 2, 3].map(i => i * Math.PI / 2).sort((a, b) => run(b) - run(a))[0], d = Math.min(dist, run(yaw) - .5); pl.yaw = yaw; pl.pitch = 0;
      this.calm();
      mons.forEach((k, i) => { const dd = Math.max(1.5, d - i * 1.4), x = pl.x - Math.sin(yaw) * dd, z = pl.z - Math.cos(yaw) * dd; const m = spawnMonster(k, x, tileFloor(g, x, z), z, { aggro: true }); m.hp = m.maxhp = m.hp * 3 + 30; });
      this.clean();
    },
    over(s, f) {
      const c = s.card, on = c && f >= (c.from || 0) && f < (c.to ?? 1e9), k = Math.min(1, (c ? f - (c.from || 0) : 0) / 6);
      q('.bg').style.display = s.img || s.black ? 'block' : 'none'; q('.bg').style.backgroundImage = s.img ? `url(spr/${s.img}.png)` : 'none';
      q('.bg').style.transform = s.img ? `scale(${1.04 + .08 * f / s.n}) translate(${-1.2 * f / s.n}%, ${.8 * f / s.n}%)` : '';
      for (const b of el.querySelectorAll('.lb')) b.style.display = s.lb ? 'block' : 'none';
      const t = q('.txt'); t.style.display = on ? 'block' : 'none'; t.className = 'txt ' + (c?.pos || '');
      if (on) { q('.en').textContent = c.en || ''; q('.sub').textContent = c.sub || ''; t.style.opacity = k; t.style.scale = c.pos ? 1 : 1.3 - .3 * k; }
      q('.fl').style.opacity = s.flash ? Math.max(0, .8 - f * .2) : 0;
      q('.fade').style.opacity = Math.max(s.fin ? 1 - f / s.fin : 0, s.fout ? 1 - (s.n - 1 - f) / s.fout : 0, 0);
      document.body.classList.toggle('nohud', s.hud === 0); document.body.classList.toggle('trend', !!s.end);
    },
    step(ms, game) { if (G) G.p.hp = Math.max(G.p.hp, 40); __vt(ms); if (game) RENDER.step(ms / 1000); },
  };
};

const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png' };
const server = http.createServer((req, res) => { let rel; try { rel = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; } const f = path.resolve(root, '.' + rel); if (!f.startsWith(root)) { res.writeHead(403).end(); return; } fs.readFile(f, (e, b) => { if (e) { res.writeHead(404).end(); return; } res.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream'); res.end(b); }); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  pg.on('pageerror', e => errs.push('PAGEERR ' + e.message + '\n' + e.stack)); pg.on('console', m => { if (m.type() === 'error' && !/404|fonts|music/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await pg.addInitScript(INIT);
  await pg.goto('http://127.0.0.1:' + server.address().port + '/deadair/index.html', { waitUntil: 'load' });
  await pg.evaluate(PAGE); await pg.waitForTimeout(2000); // sprites
  await pg.evaluate(`OPTS.music = 0; UI.create(); UI.ccStep2(); UI.ccCustom(); UI.cc.cls = CLASSES[4]; UI.ccStep3(); UI.ccDone(); UI.close();`);
  let fi = 0; const cues = [], t0 = Date.now();
  try {
    for (const [i, s] of SHOTS.entries()) {
      if (only && !only.includes(i)) continue;
      const game = !(s.img || s.black || s.end);
      if (s.song) cues.push({ t: fi / FPS, song: s.song });
      if (s.setup) await pg.evaluate(s.setup);
      for (let k = 0; k < (game ? s.pre ?? 24 : 2); k++) await pg.evaluate(game => { TR.step(0, game); if (game) RENDER.step(1 / 30); TR.clean(); }, game);
      for (let f = 0; f < s.n; f++) {
        await pg.evaluate(([s, f, game]) => { if (game) TR.clean(); if (game && s.each) new Function('f', 't', s.each)(f, f / s.n); TR.step(1000 / 30, game); TR.over(s, f); }, [s, f, game]);
        await pg.screenshot({ path: path.join(FR, String(fi++).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 93 });
      }
      console.log(`shot ${i}: ${s.n}f, total ${(fi / FPS).toFixed(1)}s, ${((Date.now() - t0) / 1000).toFixed(0)}s elapsed`);
    }
    if (!only && !errs.length) {
      // soundtrack: each cue plays its track from its offset until the next cue, with a short crossfade-ish dip
      const dur = fi / FPS, ins = [], parts = [];
      cues.forEach((c, i) => { const len = (cues[i + 1]?.t ?? dur) - c.t; ins.push('-i', path.join(root, 'deadair', 'music', c.song[0] + '.ogg'));
        parts.push(`[${i + 1}:a]atrim=start=${c.song[1]}:duration=${len.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.08,afade=t=out:st=${Math.max(0, len - .25).toFixed(3)}:d=0.25[a${i}]`); });
      const fo = Math.max(0, dur - 2.5), filt = parts.join(';') + ';' + cues.map((_, i) => `[a${i}]`).join('') + `concat=n=${cues.length}:v=0:a=1,loudnorm=I=-14,afade=t=out:st=${fo}:d=2.5[aout]`;
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(FR, '%05d.jpg'), ...ins, '-filter_complex', filt, '-map', '0:v', '-map', '[aout]',
        '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', String(dur), '-movflags', '+faststart', OUT], { stdio: 'inherit' });
      console.log('wrote', OUT, (fs.statSync(OUT).size / 1e6).toFixed(1) + ' MB', dur.toFixed(1) + 's');
    }
  } catch (e) { errs.push('STEP ' + e.stack); }
  console.log(errs.length ? errs.join('\n') : 'no errors', '· frames in', FR); await b.close(); server.close(); process.exit(errs.length ? 1 : 0);
})();
