// DEAD AIR real-Chromium check: PLAYWRIGHT_PATH=<playwright> CHROME_PATH=<chrome.exe> node tools/dabrowser.js
// boots the title, makes a character, visits dungeon/overworld/town/interior/night, opens every window, screenshots to OUT.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'shots', 'da'); fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png' };
const server = http.createServer((req, res) => { let rel; try { rel = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; } let f = path.resolve(root, '.' + rel); if (!f.startsWith(root)) { res.writeHead(403).end(); return; } if (rel.endsWith('/')) f = path.join(f, 'index.html'); fs.readFile(f, (e, b) => { if (e) { res.writeHead(404).end(); return; } res.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream'); res.end(b); }); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: +(process.env.VW || 1280), height: +(process.env.VH || 800) } }), errs = [];
  pg.on('pageerror', e => errs.push('PAGEERR ' + e.message + '\n' + e.stack)); pg.on('console', m => { if (m.type() === 'error' && !/404|fonts/.test(m.text())) errs.push('CONSOLE ' + m.text()); else if (process.env.LOGS) console.log('LOG', m.text()); });
  await pg.addInitScript(() => { window.BOT = 1; });
  await pg.goto('http://127.0.0.1:' + server.address().port + '/deadair/index.html', { waitUntil: 'load' });
  const shot = async n => { await pg.waitForTimeout(350); await pg.screenshot({ path: path.join(out, n + '.png') }); console.log('shot', n); };
  const ev = s => pg.evaluate(s);
  const frames = async (n = 20) => { await pg.waitForTimeout(n * 25); };
  try {
    await frames(40); await shot('01_title');
    await ev(`UI.create()`); await shot('02_create');
    await ev(`UI.ccStep2()`); await ev(`UI.ccCustom()`); await shot('03_custom');
    await ev(`UI.cc.cls = CLASSES[4]; UI.ccStep3()`); await shot('04_attrs');
    await ev(`UI.ccDone(); UI.close()`); await frames(30); await shot('05_hull');
    await ev(`IN.fwd = 1`); await frames(40); await ev(`IN.fwd = 0; IN.attack = 1`); await frames(6); await shot('06_hull_swing');
    await ev(`UI.automap()`); await shot('07_automap'); await ev(`UI.close()`);
    await ev(`exitDungeon(); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + 11 * 60;`); await frames(60); await shot('08_outside');
    await ev(`const t = capitalOf('tonopah'); G.p.gold = 5000; travelTo(t, { inns: true }); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + 12 * 60; S.player.z -= 70; S.player.yaw = 0;`); await frames(80); await shot('09_tonopah');
    await ev(`S.player.yaw = Math.PI * .75`); await frames(30); await shot('10_tonopah_turn');
    await ev(`UI.automap()`); await shot('11_townmap'); await ev(`UI.close()`);
    await ev(`{ const c = capitalOf('tonopah'); enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === 'palace')); }`); await frames(30); await shot('12_palace');
    await ev(`UI.talk(talkTo(S.ents.find(e => e.role === 'ruler')))`); await shot('13_regent');
    await ev(`UI.close(); { const c = capitalOf('tonopah'); enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === 'tavern')); }`); await frames(30); await shot('14_tavern');
    await ev(`UI.talk(talkTo(S.ents.find(e => e.role === 'keeper')))`); await shot('15_keeper');
    await ev(`UI.close(); { const p = S.ents.find(e => e.role === 'patron'); if (p) UI.talk(talkTo(p)); }`); await shot('15b_patron');
    await ev(`{ const p = S.ents.find(e => e.role === 'patron'); if (p) { const d = commonTalk(p); UI.talk(d.opts.find(o => o.n === 'Who are you?').f()); } }`); await shot('15c_patron_who');
    await ev(`UI.close(); exitBuilding(); G.t = Math.ceil(G.t / MIN_DAY) * MIN_DAY + 60;`); await frames(60); await shot('16_night_ghost');
    await ev(`const g = S.ents.find(e => e.role === 'ghost'); if (g) UI.talk(talkTo(g))`); await shot('17_ghost_talk'); await ev(`UI.close()`);
    await ev(`UI.inv()`); await shot('18_inv'); await ev(`UI.sheet()`); await shot('19_sheet'); await ev(`UI.travel()`); await shot('20_travel'); await ev(`UI.journal()`); await shot('21_journal'); await ev(`UI.close()`);
    await ev(`enterDungeon(locBy('facility').id); G.p.fx.light = { t: 999 };`); await frames(40); await shot('22_facility');
    await ev(`S.player.x = S.g.targetPos.x; S.player.z = S.g.targetPos.z + 4; S.player.y = tileFloor(S.g, S.player.x, S.player.z); S.player.yaw = 0;`); await frames(20); await shot('23_facility_target');
    await ev(`enterDungeon(W.locs.find(l => l.theme === 'crypt' && !l.mq).id)`); await frames(40); await shot('24_crypt');
    await ev(`OPTS.retro = 1; RENDER.retro(); enterDungeon(W.locs.find(l => l.theme === 'mine').id)`); await frames(40); await shot('25_mine_retro');
    await ev(`OPTS.retro = 0; RENDER.retro(); UI.enh()`); await shot('26_enhancements'); await ev(`UI.close()`);
    await ev(`{ const c = capitalOf('vegas'); enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === 'palace')); G.mq.stage = 5; UI.talk(talkTo(S.ents.find(e => e.role === 'ruler'))); }`); await shot('27_linda');
    await ev(`UI.close(); { const c = capitalOf('elko'); enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === 'palace')); UI.talk(talkTo(S.ents.find(e => e.role === 'ruler'))); }`); await shot('28_dyslexio');
    await ev(`UI.close(); { const c = capitalOf('charleston'); enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === 'palace')); UI.talk(talkTo(S.ents.find(e => e.role === 'ruler'))); }`); await shot('29_pilotx');
    await ev(`UI.close(); G.mq.stage = 6; enterDungeon(locBy('deep').id); S.player.x = S.g.targetPos.x; S.player.z = S.g.targetPos.z + 5; S.player.y = tileFloor(S.g, S.player.x, S.player.z); S.player.yaw = 0; G.p.fx.light = { t: 999 };`); await frames(40); await shot('30_engine');
    await ev(`const o = W.locs.find(l => l.kind === 'town' && REGIONS[l.reg].cl === 'pine'); enterTownAt(o.id); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + 17 * 60; S.player.yaw = 0;`); await frames(80); await shot('31_pine_town');
    const perf = await ev(`(() => { const t0 = performance.now(); for (let i = 0; i < 30; i++) RENDER.step(1/30); return ((performance.now() - t0) / 30).toFixed(1); })()`); console.log('ms/frame (swiftshader):', perf);
  } catch (e) { errs.push('STEP ' + e.stack); }
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close(); server.close();
})();
