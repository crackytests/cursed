// DEAD AIR: play out of The Hull through the real frame loop in Chromium. Same env as dabrowser.js. CLS=<class index> SEEDS=<runs>
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'shots', 'da'); fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
const server = http.createServer((req, res) => { let rel; try { rel = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; } let f = path.resolve(root, '.' + rel); if (!f.startsWith(root)) { res.writeHead(403).end(); return; } if (rel.endsWith('/')) f = path.join(f, 'index.html'); fs.readFile(f, (e, b) => { if (e) { res.writeHead(404).end(); return; } res.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream'); res.end(b); }); });
const BOT = () => {
  window.botStep = () => {
    const g = S.g, pl = S.player, p = G.p;
    if (UI.open()) UI.close();
    if (p.hp < p.maxhp * .35) { const pot = p.inv.find(i => i.id === 'potion_heal'); if (pot) useItem(p, pot); else if (p.spells.some(s => s.id === 'heal') && p.mp > 20) IN.cast = 'heal'; }
    const face = (x, z) => { pl.yaw = Math.atan2(-(x - pl.x), -(z - pl.z)); pl.pitch = 0; };
    const mons = S.ents.filter(e => e.type === 'mon' && !e.dead).map(e => ({ e, d: Math.hypot(e.x - pl.x, e.z - pl.z) })).filter(o => o.d < 3.2 && los(pl.x, pl.z, o.e.x, o.e.z)).sort((a, b) => a.d - b.d);
    if (mons.length) { face(mons[0].e.x, mons[0].e.z); IN.fwd = mons[0].d > 2 ? 1 : 0; IN.attack = 1; return 'fight'; }
    const ex = g.things.find(t => t.kind === 'exit');
    const k = tileAt(g, ex.x, ex.z), d = stepBfs(g, k % g.w, (k / g.w) | 0, .6), here = tileAt(g, pl.x, pl.z), x = here % g.w, y = (here / g.w) | 0;
    if (Math.hypot(ex.x - pl.x, ex.z - pl.z) < 2.8 || d[here] === 0) { face(ex.x, ex.z); IN.fwd = Math.hypot(ex.x - pl.x, ex.z - pl.z) > 1.5 ? 1 : 0; IN.use = 1; return 'exit'; }
    let best = null; for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (y + oy) * g.w + x + ox; if (d[n] >= 0 && Math.abs(g.hgt[n] - g.hgt[here]) <= .6 && (best === null || d[n] < d[best])) best = n; }
    if (best === null) return 'lost';
    const D = doorAt(g, best), cx = ((best % g.w) + .5) * g.T, cz = (((best / g.w) | 0) + .5) * g.T;
    if (D && !D.open) { face(cx, cz); IN.fwd = 0; if (D.lock && Math.random() < .5) IN.attack = 1; else IN.use = 1; if (D.lock && Math.random() < .02) { p.spells.push(JSON.parse(JSON.stringify(SPELLS.find(s => s.id === 'open')))); } return 'door'; }
    // aim at the next tile centre, or the one after when already centred
    face(cx, cz); IN.fwd = 1; return 'walk';
  };
};
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errs = []; let fails = 0;
  for (let run = 0; run < +(process.env.SEEDS || 3); run++) {
    const pg = await b.newPage({ viewport: { width: 960, height: 600 } });
    pg.on('pageerror', e => errs.push('PAGEERR ' + e.message + '\n' + e.stack)); pg.on('console', m => { if (m.text().startsWith('POS')) console.log(m.text()); if (m.type() === 'error' && !/404|fonts/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await pg.addInitScript(() => { window.BOT = 1; }); await pg.addInitScript(BOT);
    await pg.goto('http://127.0.0.1:' + server.address().port + '/deadair/index.html', { waitUntil: 'load' }); await pg.waitForTimeout(500);
    const cls = (+(process.env.CLS || 0) + run) % 8;
    await pg.evaluate(`UI.create(); UI.cc.cls = CLASSES[${cls}]; UI.cc.name = 'Bot${run}'; UI.ccStep3(); UI.ccDone(); UI.close();`);
    const r = await pg.evaluate(`(() => { const t0 = performance.now(); let last = '', stuck = 0, lx = 0, lz = 0, i = 0; const tally = {};
      for (; i < 30 * 600; i++) { if (S.kind === 'ext' || G.dead) break; const s = botStep(); tally[s] = (tally[s] || 0) + 1; RENDER.step(1 / 30);
        if (i % 900 === 0) console.log("POS", i, S.player.x.toFixed(1), S.player.z.toFixed(1), S.player.y.toFixed(2), S.player.yaw.toFixed(2), IN.fwd, tileAt(S.g,S.player.x,S.player.z)); if (i % 90 === 0) { const mv = Math.hypot(S.player.x - lx, S.player.z - lz); if (mv < .3 && s === 'walk') { stuck++; S.player.yaw += Math.PI / 2; } lx = S.player.x; lz = S.player.z; } }
      return { out: S.kind === 'ext', dead: !!G.dead, secs: (i / 30).toFixed(0), hp: G.p.hp + '/' + G.p.maxhp, kills: G.p.kills, lvl: G.p.level, stuck, tally: JSON.stringify(tally), stage: G.mq.stage, ms: ((performance.now() - t0) / i).toFixed(1), cls: G.p.cls.n }; })()`);
    console.log('run', run, JSON.stringify(r));
    if (!r.out && !r.dead) fails++;
    await pg.screenshot({ path: path.join(out, 'hull_run' + run + '.png'), timeout: 5000 }).catch(() => {});
    await pg.close();
  }
  console.log(errs.length ? errs.slice(0, 5).join('\n') : 'no errors', fails ? fails + ' runs stuck' : 'all runs finished');
  await b.close(); server.close();
})();
