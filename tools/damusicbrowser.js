// DEAD AIR soundtrack in real Chromium: the right cue plays in each kind of place, from the .ogg files (not the fallback sequencer).
// usage: PLAYWRIGHT_PATH=<playwright> node tools/damusicbrowser.js
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => { const f = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404).end(); return; }
  const size = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(req.headers.range || ''), a = m ? +m[1] : 0, z = m && m[2] ? +m[2] : size - 1;
  res.writeHead(m ? 206 : 200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Content-Length': z - a + 1, ...(m ? { 'Content-Range': `bytes ${a}-${z}/${size}` } : {}) });
  fs.createReadStream(f, { start: a, end: z }).pipe(res); });
let fails = 0; const ok = (c, s) => { console.log((c ? 'OK   ' : 'FAIL ') + s); if (!c) fails++; };
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('response', r => { if (r.status() === 404 && !/favicon/.test(r.url())) errs.push('404 ' + r.url()); }); pg.on('console', m => { if (m.type() === 'error' && !/fonts|404/.test(m.text())) errs.push(m.text()); });
  await pg.addInitScript(() => { window.BOT = 1; });
  await pg.goto('http://127.0.0.1:' + server.address().port + '/deadair/index.html', { waitUntil: 'load' });
  await pg.waitForTimeout(1000); await pg.mouse.click(640, 400);
  const ev = s => pg.evaluate(s);
  const check = async (what, want) => { await pg.waitForTimeout(2500); const [t, p0, seq] = await ev(`[AUDIO.track, AUDIO.pos, AUDIO.seq]`); await pg.waitForTimeout(800); const p1 = await ev(`AUDIO.pos`);
    ok(t === want && p1 > p0 && !seq, `${what}: ${t} playing from file (${p1.toFixed(1)}s)${seq ? ' FALLBACK ' + seq : ''}`); };
  await check('title', 'da_title');
  await ev(`UI.create(); UI.ccStep2(); UI.ccCustom(); UI.cc.cls = CLASSES[4]; UI.ccStep3(); UI.ccDone(); UI.close(); S.ents = S.ents.filter(e => e.type !== 'mon'); FIGHT_T = 0`); await check('The Hull', 'da_mq_hull');
  await ev(`exitDungeon(); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + 11 * 60; S.ents = S.ents.filter(e => e.type !== 'mon'); FIGHT_T = 0;`); await check('Pyramid by day', 'da_region_lodge');
  await ev(`const t = capitalOf('tonopah'); G.p.gold = 5000; travelTo(t, { inns: true }); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + 12 * 60;`); await check('Tonopah by day', 'da_region_mining');
  await ev(`{ const c = capitalOf('tonopah'); enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === 'tavern')); }`); await check('a tavern', 'da_tavern');
  await ev(`exitBuilding(); { const c = capitalOf('vegas'); travelTo(c, { inns: true }); enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === 'palace')); }`); await check("Queen Linda's palace", 'da_mq_court_linda');
  await ev(`exitBuilding(); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + 23 * 60;`); await check('Vegas at night', 'da_night');
  await ev(`travelTo(capitalOf('tonopah'), { inns: true }); G.t = Math.ceil(G.t / MIN_DAY) * MIN_DAY + 60;`); await check('Tonopah after midnight', 'da_mq_midnight');
  await ev(`enterDungeon(locBy('facility').id)`); await check('Old Facility 12', 'da_mq_facility');
  await pg.waitForFunction(() => isFinite(AUDIO._top().duration)); await ev(`AUDIO._top().currentTime = AUDIO._top().duration - 3`); await pg.waitForTimeout(6000); await check('Old Facility 12 after the loop seam', 'da_mq_facility');
  await ev(`exitDungeon()`); await check('back outside at night: a track heard earlier still plays from file', 'da_night');
  await ev(`enterDungeon(locBy('facility').id)`); await check('Old Facility 12 again', 'da_mq_facility');
  await ev(`{ const pl = S.player; spawnMonster('thug', pl.x + 2, pl.y, pl.z + 2, { aggro: true }); }`); await check('a main-quest fight', 'da_boss');
  await ev(`ending('ghost')`); await check('THE FINALE ending', 'da_end_finale');
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); server.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
