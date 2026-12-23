// KING OF WARDRAGON PASS (68k-X): real-Chromium check. Drives the game through its own input layer, many frames per tick.
// usage: node tools/kdpxtest.js shots   -> one screenshot of every scene in tools/shots/kdpx_*.png
//        node tools/kdpxtest.js real | perf   -> opened from disk with real keys and sound | milliseconds a frame
//        node tools/kdpxtest.js play [seed=1] [secs=50]   -> a button-pushing bot plays whole reigns; fails on any error, stall or overflowing text
'use strict';
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('J:/games/trine_star_saga/node_modules/playwright-core');
const exe = process.env.CHROME_PATH || 'C:/Users/jeremy/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe';
const mode = process.argv[2] || 'shots', arg = Object.fromEntries(process.argv.slice(3).map(s => s.split('='))), root = path.resolve(__dirname, '..'), out = path.join(__dirname, 'shots');
fs.mkdirSync(out, { recursive: true });
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); fs.readFile(f, (e, b) => { if (e) return r.writeHead(404).end(); r.setHeader('Content-Type', { '.html': 'text/html', '.js': 'text/javascript' }[path.extname(f)] || 'application/octet-stream'); r.end(b); }); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const br = await chromium.launch({ headless: true, executablePath: fs.existsSync(exe) ? exe : undefined }), pg = await br.newPage({ viewport: { width: 1024, height: 768 } }), errs = [];
  pg.on('pageerror', e => errs.push('PAGE ' + e.stack)); pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); }); pg.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  if (mode === 'real') { // as the user runs it: from disk, real time, real keys, sound on
    await pg.goto('file:///' + path.join(root, 'kdpx/index.html').replace(/\\/g, '/')); const key = async (k, ms = 260) => { await pg.keyboard.press(k); await pg.waitForTimeout(ms); };
    await pg.waitForFunction(() => PIC.title && Object.keys(PIC).length === Object.keys(IMGDATA).length); await key('z', 900); await key('ArrowDown'); await key('z', 500); await key('z', 1500);
    for (let i = 0; i < 14 && !(await pg.evaluate(() => !!V.top)); i++) await key('z', 450);
    const f0 = await pg.evaluate(() => frame); await pg.waitForTimeout(3000); const r = await pg.evaluate(f0 => ({ fps: (frame - f0) / 3, audio: AC && AC.state, track: curName, inHold: !!V.top, clan: S() && S().clanName }), f0);
    await key('ArrowLeft'); await key('z', 700); const m = await pg.evaluate(() => MENUS.map(m => m.o.cap)); console.log(r, m); if (!r.inHold || r.fps < 55 || r.audio !== 'running' || !m.length) errs.push('REAL run is off'); await pg.screenshot({ path: path.join(out, 'kdpx_real.png') });
    await br.close(); console.log(errs.length ? 'FAIL ' + errs.join('\n') : 'PASS: no errors'); process.exit(errs.length ? 1 : 0); }
  await pg.goto(`http://127.0.0.1:${server.address().port}/kdpx/index.html`);
  await pg.evaluate(async seed => {
    const mt = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    window.loop = () => {}; let a = seed; window.rnd01 = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.F = async (n, k) => { if (k) tap[k] = 1; for (let i = 0; i < n; i++) { step(); await mt(); } };           // run n frames, tapping k on the first
    window.look = () => { render(); };
    window.pass = async (stop, max = 400) => { for (let i = 0; i < max && !stop(); i++) await F(3, 'a'); if (!stop()) throw new Error('stuck: ' + JSON.stringify({ T: T && T.lines, m: MENUS.map(m => m.items.map(i => i.t)) })); };
    while (!PIC.title || Object.keys(PIC).length < Object.keys(IMGDATA).length) await new Promise(r => setTimeout(r, 50));
    anyKey = true; OPT.speed = 2; OPT.mute = 1; await F(40);
  }, +(arg.seed || 1));
  const shot = async n => { await pg.evaluate(() => look()); await pg.screenshot({ path: path.join(out, `kdpx_${n}.png`) }); console.log('shot', n); };
  const E = (f, x) => pg.evaluate(f, x);
  try {
    if (mode === 'perf') { const ms = await E(async () => { G.sim.startFromPreset('preset_signal'); V.bar = 1; const o = {}; for (const [n, f] of [['hold', () => { bg('hold_frost', { weather: 'frost' }); V.k = 1; bust('kestrel'); put('Hear me plainly. '.repeat(18), 'kestrel'); T.n = T.total; }], ['myth', () => bg('hq_door', { wave: 2.5 })]]) { f(); V.k = 1; const t = performance.now(); for (let i = 0; i < 120; i++) render(); o[n] = ((performance.now() - t) / 120).toFixed(2) + ' ms a frame'; } return o; }); console.log(ms); }
    else if (mode === 'shots') {
      await shot('01_title');
      await E(async () => { G.quit = 0; tap.a = 1; await F(4); }); await E(async () => { await pass(() => MENUS.length && MENUS[0].o.num); }); await shot('02_create');
      // straight into a reign, then set each scene up through the sim
      const start = () => E(async () => { localStorage.clear(); location.hash = Math.random(); G.sim = new KDP_SIM.KdpSim(7); G.sim.startFromPreset('preset_signal'); S().flags.kx_hello = 1; fresh(); MENUS.length = 0; waiters = []; V.over = V.top = V.tick = V.card = V.toast = V.chips = null; V.k = 1; T = null; post.shake = post.tint = 0; reign().catch(e => console.error(e)); });
      const spot = async (i, f = 40) => E(async ([i, f]) => { await pass(() => V.low && !V.card && V.over); G.spot = i; await F(f, 'a'); }, [i, f]);
      await start(); await E(async () => { await F(60); }); await shot('03_season'); await E(async () => { await pass(() => !V.card); await F(30); }); await shot('04_hold');
      for (const [i, n] of [[0, '05_hall'], [1, '06_shrines'], [2, '07_library'], [3, '08_map'], [4, '09_corrals'], [5, '10_works'], [6, '11_labour']]) {
        await start(); await spot(i); await shot(n);
        if (i === 0) { await E(() => F(40, 'a')); await shot('05b_ring'); } if (i === 1) { await E(async () => { await F(40, 'a'); await F(30, 'a'); }); await shot('06b_prepare'); } if (i === 2) { await E(() => F(40, 'a')); await shot('07b_crown'); }
        if (i === 3) { await E(() => F(30, 'a')); await shot('08b_clan'); await E(async () => { await F(10, 'a'); await F(110); }); await shot('08c_report'); } if (i === 4) { await E(() => F(40, 'a')); await shot('09b_plan'); } }
      await start(); await spot(7); await shot('12_event'); await E(async () => { await pass(() => T && T.who); await F(40); }); await shot('13_council'); await E(async () => { await F(10, 'right'); await F(30, 'down'); }); await shot('13b_council');
      await E(async () => { await F(5, 'a'); await F(5, 'a'); await F(80, 'a'); }); await shot('14_outcome');
      for (const w of [1, 0]) { await start(); await E(async w => { await F(5); const s = S(); s.neighbors.ironmane.strength = w ? 20 : 300; const cfg = { targetId: w ? 'ironmane' : 'glassreach', kind: 'battle', lancers: 30, foot: 40, commanderId: 'kestrel', magic: 0, maneuver: 'charge', objective: 'steeds' }; if (!w) s.neighbors.glassreach.strength = 300; act(() => G.sim.launchRaid(cfg), { report: { cfg } }); MENUS.length = 0; V.card = null; waiters = []; reign(); await F(150); }, w); if (w) await shot('15_march');
        await E(async () => { await F(4, 'a'); await F(4, 'a'); await F(140); }); await shot(w ? '16_clash' : '16b_clash'); await E(() => F(90)); await shot(w ? '17_result' : '17b_result'); }
      await start(); await E(async () => { await F(5); const s = S(); s.heroquestsDone = []; G.sim.startHeroquest('hq_door', 'varn', 2); waiters = []; V.over = null; reign(); await pass(() => MENUS.length); await F(20); }); await shot('18_myth'); await E(async () => { await F(60, 'a'); }); await shot('19_myth_result');
      for (const n of [1, 2, 3]) { await start(); await E(async n => { await F(5); S().season = n; waiters = []; V.over = null; reign(); await F(20); await pass(() => !V.card && V.over); await F(40); }, n); await shot('2' + n + '_season'); }
      await start(); await E(async () => { await F(5); S().season = 4; waiters = []; V.over = null; reign(); await pass(() => MENUS.length); await F(20); }); await shot('24_deadair');
      for (const e of ['signal', 'fall']) { await start(); await E(async e => { await F(5); G.sim.triggerEnding(e); waiters = []; V.over = null; reign(); await F(110); }, e); await shot('25_end_' + e); }
    } else {
      const r = await E(async secs => { // mostly sensible button mashing: random moves, and A far more often than B
        const seen = {}, t0 = performance.now(); let presses = 0, reigns = 0, last = '', same = 0, most = 0, over = []; const cnt = k => seen[k] = (seen[k] || 0) + 1, end0 = ending; 
        const mark = () => { const s = S(); if (V.over && V.low && SPOTS[G.spot]) cnt('hold/map'); for (const m of MENUS) { cnt('menu:' + (m.o.cap || m.items[0].t)); if (m.x < 0 || m.x + m.w > W || m.y + m.h > H) over.push('menu off screen ' + m.items[0].t); for (const [i, q] of m.rows.entries()) for (const l of q.lines) if (txw(l) > m.w) over.push('wide row ' + l); }
          if (T) for (const l of T.lines) if (txw(l) > box().w - 20) over.push('wide text ' + l); if (T && T.lines.length > (V.low ? 3 : 5)) over.push('tall text ' + T.lines[0]); if (V.card && txw(V.card.title, 'L') * (V.card.big ? 2 : 1) > W - 8) over.push('wide card ' + V.card.title); if (s && s.year > most) most = s.year; if (s && s.ending) cnt('ending:' + s.ending.id); if (V.over === drawBattle) cnt('battle'); };
        while (performance.now() - t0 < secs * 1000) {
          const s = S(); if (!s && !MENUS.length) reigns++; const q = rnd01(); let k = q < .62 ? 'a' : q < .7 ? 'b' : ['up', 'down', 'left', 'right'][rnd01() * 4 | 0];
          if (MENUS.some(m => m.items.some(i => i.t === 'QUIT TO TITLE')) && k === 'a') k = 'b'; if (V.over && V.low && s && !MENUS.length && rnd01() < .25 && !G.quit) G.spot = 7;
          await F(4, k); presses++; if (presses % 25 === 0) look(); mark(); const now = JSON.stringify([s && s.year, s && s.season, s && s.actionsLeft, T && T.lines[0], G.spot, MENUS.map(m => m.i), V.bg, G.mapId]); same = now === last ? same + 1 : 0; last = now; if (same > 150) throw new Error('stall at ' + now); }
        return { presses, most, seen, over: [...new Set(over)], state: S() && { y: S().year, fame: S().fame, people: S().people } }; }, +(arg.secs || 50));
      console.log(JSON.stringify(r, null, 1)); if (r.most < 2 || !r.seen.battle) errs.push('BOT saw too little: year ' + r.most); if (r.over.length) errs.push('LAYOUT ' + r.over.slice(0, 8).join(' | '));
    }
  } catch (e) { errs.push('TEST ' + e.message); await shot('fail').catch(() => {}); }
  await br.close(); server.close(); console.log(errs.length ? 'FAIL\n' + [...new Set(errs)].slice(0, 12).join('\n') : 'PASS: no errors'); process.exit(errs.length ? 1 : 0);
})();
