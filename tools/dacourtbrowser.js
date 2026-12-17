// DEAD AIR towns + courts in real Chromium: walks into every capital from its gate by day, looks around, then visits each
// cast ruler in their palace and opens the talk window. Screenshots to OUT (default tools/shots/dacourt); fails on page errors.
// usage: PLAYWRIGHT_PATH=<playwright> node tools/dacourtbrowser.js [only=jackpot,vegas]
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const args = Object.fromEntries(process.argv.slice(2).map(s => s.split('=')));
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'shots', 'dacourt'); fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => { const f = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/404|fonts/.test(m.text())) errs.push(m.text()); });
  await pg.addInitScript(() => { window.BOT = 1; });
  await pg.goto('http://127.0.0.1:' + server.address().port + '/deadair/index.html', { waitUntil: 'load' });
  const ev = s => pg.evaluate(s), shot = async n => { await pg.waitForTimeout(400); await pg.screenshot({ path: path.join(out, n + '.png') }); };
  await pg.waitForTimeout(1500);
  await ev(`UI.create(); UI.ccStep2(); UI.ccCustom(); UI.cc.cls = CLASSES[4]; UI.ccStep3(); UI.ccDone(); UI.close(); G.p.gold = 99999;`);
  const rids = args.only ? args.only.split(',') : await ev(`REGIONS.map(R => R.id)`);
  for (const rid of rids) {
    // arrive at the gate by day, walk a few metres in so the street fills the view
    await ev(`{ const c = capitalOf('${rid}'); travelTo(c, { inns: true }); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + MIN_DAY + 11 * 60; S.ents = S.ents.filter(e => e.type !== 'mon'); const T = genTown(c), d = [[0, -1], [1, 0], [0, 1], [-1, 0]][T.entry]; S.player.x -= d[0] * 14; S.player.z -= d[1] * 14; S.player.y = T.y; }`);
    await pg.waitForTimeout(2500); await shot(rid + '_1_gate');
    await ev(`S.player.yaw += 2.4`); await pg.waitForTimeout(900); await shot(rid + '_2_turn');
    if (await ev(`!!REGIONS.find(R => R.id === '${rid}').c && !REGIONS.find(R => R.id === '${rid}').mq`)) {
      await ev(`{ const c = capitalOf('${rid}'); enterBuilding(c.id, palaceIdx(c)); UI.talk(talkTo(S.ents.find(e => e.role === 'ruler'))); }`);
      await pg.waitForTimeout(800); await shot(rid + '_3_court'); await ev(`UI.close()`);
      await ev(`exitBuilding()`);
    }
    console.log('visited', rid);
  }
  console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 8).join('\n') : 'no page errors');
  await b.close(); server.close(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
