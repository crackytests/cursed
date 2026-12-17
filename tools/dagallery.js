// DEAD AIR in Chromium: draw every monster, cast member, NPC look, decoration and texture; open every window. Same env as dabrowser.js.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'shots', 'da'); fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
const server = http.createServer((req, res) => { let f = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!f.startsWith(root)) { res.writeHead(403).end(); return; } fs.readFile(f, (e, b) => { if (e) { res.writeHead(404).end(); return; } res.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream'); res.end(b); }); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  pg.on('pageerror', e => errs.push('PAGEERR ' + e.message)); pg.on('console', m => { if (m.type() === 'error' && !/404|fonts/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await pg.addInitScript(() => { window.BOT = 1; });
  await pg.goto('http://127.0.0.1:' + server.address().port + '/deadair/index.html'); await pg.waitForTimeout(600);
  const shot = async n => { await pg.waitForTimeout(150); await pg.screenshot({ path: path.join(out, n + '.png') }); };
  const ev = s => pg.evaluate(s);
  const problems = [];
  // textures: none fall through to the magenta default
  const magenta = await ev(`(() => { const names = [...new Set([...Object.values(THEMES).flatMap(T => [T.wall, T.floor, T.ceil]), 'adobe','plaster','stone','timber','roof','roof2','roof3','ground','cobble','door','dungeondoor','window','windowlit','counter','cloth','shelf','altar','wall','wood','flag'])]; return names.filter(n => { const d = tex(n).getContext('2d').getImageData(0, 0, 64, 64).data; let m = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 40 && d[i + 2] > 200) m++; return m > 1000; }); })()`);
  if (magenta.length) problems.push('magenta textures: ' + magenta.join(', '));
  // sprites: every sheet has visible pixels in every frame
  const empty = await ev(`(() => { genWorld(); const bad = []; const check = (k, c) => { const x = c.getContext('2d'); for (let f = 0; f < 4; f++) { const d = x.getImageData(f * c.width / 4, 0, c.width / 4, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; if (n < 20) bad.push(k + ' frame ' + f); } };
    for (const k of Object.keys(MONSTERS)) check('mon ' + k, entSheet({ type: 'mon', kind: k }));
    for (const k of Object.keys(DECO)) check('deco ' + k, sheet('d:' + k, (q, f) => DECO[k](q, f)));
    for (const k of Object.keys(CAST)) check('cast ' + k, sheet('c:' + k, CAST[k], k === 'engine' ? 2 : 1));
    for (const role of ['commoner', 'guard', 'keeper', 'courtier', 'patron', 'resident', 'member', 'trainer', 'captive', 'recipient']) for (let l = 0; l < 6; l++) check('npc ' + role, entSheet({ type: 'npc', role, look: l * 977 }));
    for (const r of RACES) { const c = playerPortrait({ race: r.id }); if (!c.width) bad.push('portrait ' + r.id); }
    for (const id of Object.keys(WEAPONS)) for (const m of MATERIALS) weaponArt(mkWeapon(id, m.id), '#c89870'); weaponArt(null, '#c89870');
    return bad; })()`);
  if (empty.length) problems.push('empty sprite frames: ' + empty.join(', '));
  // a line-up of every monster in a lit dungeon
  await ev(`UI.create(); UI.ccStep3(); UI.ccDone(); UI.close(); enterDungeon(locBy('deep').id); G.p.fx.light = { t: 9999 }; G.p.hp = G.p.maxhp = 99999;`);
  await pg.waitForTimeout(400);
  const kinds = Object.keys(await ev(`MONSTERS`));
  for (let i = 0; i < kinds.length; i += 4) {
    await ev(`(() => { const g = S.g, R = g.rooms.slice().sort((a, b) => b.w * b.h - a.w * a.h)[0]; S.ents = []; S.items = []; const pl = S.player; pl.x = (R.cx + .5) * 4; pl.z = (R.y + R.h - .5) * 4; pl.y = tileFloor(g, pl.x, pl.z); pl.yaw = 0; pl.pitch = 0;
      ${JSON.stringify(kinds.slice(i, i + 4))}.forEach((k, j) => { const e = spawnMonster(k, pl.x - 3 + j * 2, pl.y, pl.z - 5); e.para = 9999; e.state = 'idle'; }); })()`);
    for (let f = 0; f < 3; f++) await ev(`RENDER.step(1/30)`);
    await shot('gal_mon_' + i);
  }
  // NPC line-up in a palace (rulers have their own art)
  for (const rid of ['tonopah', 'vegas', 'elko', 'charleston', 'ely']) { await ev(`{ const c = capitalOf('${rid}'); enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === 'palace')); S.player.z = S.g.start.z - 3; }`); for (let f = 0; f < 3; f++) await ev(`RENDER.step(1/30)`); await shot('gal_palace_' + rid); }
  // every building interior type
  const btypes = ['tavern', 'general', 'armorer', 'weapons', 'alchemist', 'bank', 'temple', 'studio', 'bouncers', 'nightshift', 'house'];
  for (const t of btypes) { await ev(`{ const c = capitalOf('tonopah'); enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === '${t}')); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + 12 * 60; }`); for (let f = 0; f < 3; f++) await ev(`RENDER.step(1/30)`); await shot('gal_int_' + t); }
  // every window
  const wins = [`UI.inv()`, `UI.sheet()`, `UI.automap()`, `UI.journal('quests')`, `UI.journal('log')`, `UI.journal('notes')`, `UI.spells()`, `UI.spellshop()`, `UI.spellmaker()`, `UI.menu()`, `UI.enh()`, `UI.help()`, `UI.loadMenu()`,
    `UI.rest()`, `(() => { const c = capitalOf('tonopah'), T = genTown(c), B = T.blds.find(b => b.type === 'weapons'); UI.shop(c, B, 'buy', {}); })()`, `(() => { const c = capitalOf('tonopah'), B = genTown(c).blds.find(b => b.type === 'weapons'); UI.shop(c, B, 'sell', {}); })()`,
    `(() => { const c = capitalOf('tonopah'), B = genTown(c).blds.find(b => b.type === 'armorer'); G.p.inv[0].cond = 20; UI.shop(c, B, 'repair', {}); })()`, `UI.loot({ items: randomLoot(makeRng(5), 5, 4), gold: 30 })`, `UI.read('A letter', MQ_TEXT.letter0)`,
    `UI.arrest()`, `UI.ending('face')`, `UI.dead()`, `(() => { enterTownAt(capitalOf('tonopah').id); UI.tm = null; UI.travel(); UI.tm.sel = locBy('deep').id; UI.travel(); })()`, `(() => { UI.tm.zoom = 3; UI.tm.fx = .5; UI.tm.fy = .55; UI.travel(); })()`, `UI.automap()`];
  for (let i = 0; i < wins.length; i++) {
    await ev(`G.dead = 0; G.ended = null; UI.close(); ${wins[i]}`); const open = await ev(`UI.open() && document.querySelector('#win .panel') !== null`);
    if (!open) problems.push('window did not open: ' + wins[i]); await shot('gal_win_' + String(i).padStart(2, '0'));
    const bad = await ev(`/undefined|NaN|\\[object/.test(document.querySelector('#win').innerText)`); if (bad) problems.push('bad text in window: ' + wins[i] + ' :: ' + (await ev(`document.querySelector('#win').innerText.match(/.{0,40}(undefined|NaN|\\[object).{0,40}/)[0]`)));
  }
  // night and day in each climate
  for (const cl of Object.keys(await ev(`CLIMATE`))) for (const h of [12, 22]) { await ev(`UI.close(); { const o = W.locs.find(l => l.kind === 'town' && REGIONS[l.reg].cl === '${cl}'); enterTownAt(o.id); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + ${h} * 60; S.player.yaw = 0; }`); for (let f = 0; f < 6; f++) await ev(`RENDER.step(1/30)`); await shot(`gal_town_${cl}_${h}`); }
  // named places, day and night
  const places = [['vegas_day', `capitalOf('vegas').id`, 12, 0], ['vegas_night', `capitalOf('vegas').id`, 22, 0], ['tonopah', `capitalOf('tonopah').id`, 17, 0], ['caliente', `capitalOf('caliente').id`, 21, 0],
    ['rhyolite', `capitalOf('rhyolite').id`, 16, 0], ['elko', `capitalOf('elko').id`, 19, 0], ['tahoe', `capitalOf('tahoe').id`, 12, 0], ['caterpillar', `W.locs.find(l => l.odd === 'caterpillar').id`, 18, 0], ['diner', `W.locs.find(l => l.odd === 'diner').id`, 20, 0]];
  for (const [n, loc, h] of places) { await ev(`UI.close(); G.p.fx = {}; enterTownAt(${loc}); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + ${h} * 60; S.player.yaw = 0; S.player.z -= 14; S.npcCell = -1;`); for (let f = 0; f < 8; f++) await ev(`RENDER.step(1/30)`); await shot('gal_place_' + n); }
  await ev(`UI.close(); { const d = W.locs.find(l => l.odd === 'diner'); enterBuilding(d.id, 0); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + 18 * 60; }`); for (let f = 0; f < 4; f++) await ev(`RENDER.step(1/30)`); await shot('gal_place_diner_inside');
  await ev(`{ const c = capitalOf('vegas'); enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === 'palace')); }`); for (let f = 0; f < 4; f++) await ev(`RENDER.step(1/30)`); await shot('gal_place_vegas_casino');
  // an open highway, then the same with Desert Smoke
  await ev(`{ const R = W.roads[5], t = .5; enterExterior(R.ax + (R.bx - R.ax) * t, R.az + (R.bz - R.az) * t); S.player.yaw = Math.atan2(-(R.bx - R.ax), -(R.bz - R.az)); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + 18.5 * 60; }`); for (let f = 0; f < 10; f++) await ev(`RENDER.step(1/30)`); await shot('gal_place_highway');
  await ev(`G.p.fx.smoke = { t: 99 };`); for (let f = 0; f < 4; f++) await ev(`RENDER.step(1/30)`); await shot('gal_place_highway_smoke');
  await ev(`UI.cards(MQ_TEXT.intro, () => {})`); await shot('gal_card_intro');
  console.log(problems.length ? problems.join('\n') : 'no visual problems'); console.log(errs.length ? errs.slice(0, 10).join('\n') : 'no errors');
  await b.close(); server.close();
})();
