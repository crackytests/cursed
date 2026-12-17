// DEAD AIR life layer in real Chromium: a knocked-out townsperson lying in the street, a sleeper in bed, the alchemy bench
// window, a herb before/after picking, the SNEAK badge. Screenshots to OUT (default tools/shots/dalife); fails on page errors.
// usage: PLAYWRIGHT_PATH=<playwright> CHROME_PATH=<chrome.exe> node tools/dalifebrowser.js
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'shots', 'dalife'); fs.mkdirSync(out, { recursive: true });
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
  const ev = s => pg.evaluate(s), shot = async n => { await pg.waitForTimeout(700); await pg.screenshot({ path: path.join(out, n + '.png') }); console.log('shot', n); };
  await pg.waitForTimeout(1500);
  await ev(`UI.create(); UI.ccStep2(); UI.ccCustom(); UI.cc.cls = CLASSES[4]; UI.ccStep3(); UI.ccDone(); UI.close(); G.p.gold = 9999;`);
  // knocked out in the street
  await ev(`{ const c = capitalOf('tonopah'); travelTo(c, { inns: true }); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + MIN_DAY + 12 * 60; S.npcCell = -1; }`);
  await pg.waitForTimeout(1500);
  await ev(`{ const v = S.ents.find(e => e.role === 'commoner'); S.player.x = v.x; S.player.z = v.z + 3; S.player.yaw = 0; v.still = 1; damageEnt(v, 999, null, true); }`);
  await shot('1_knocked_out');
  // asleep in bed
  await ev(`{ const c = capitalOf('tonopah'), T = genTown(c); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + MIN_DAY + 2 * 60;
    const B = T.blds.find(B => B.type === 'house' && (townPeople(c)[B.i] || []).some(P => lifeState(P) === 'sleep')); enterBuilding(c.id, B.i);
    const e = S.ents.find(e => e.asleep), g = S.g; for (const [ox, oz] of [[0, 2.6], [0, -2.6], [2.6, 0], [-2.6, 0], [2, 2], [-2, 2]]) { const x = e.x + ox, z = e.z + oz; if (g.solid[tileAt(g, x, z)] || g.boxes.some(b => x > b.x0 - .4 && x < b.x1 + .4 && z > b.z0 - .4 && z < b.z1 + .4) || !los(x, z, e.x, e.z)) continue; S.player.x = x; S.player.z = z; S.player.yaw = Math.atan2(-(e.x - x), -(e.z - z)); break; } S.player.pitch = -.3; IN.sneak = 1; }`);
  await shot('2_asleep_sneaking');
  await ev(`IN.sneak = 0`);
  // the alchemy bench
  await ev(`{ const c = capitalOf('tonopah'), T = genTown(c); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + MIN_DAY + 10 * 60; enterBuilding(c.id, T.blds.find(b => b.type === 'alchemist').i);
    for (const id of ['herb_sage', 'herb_sage', 'herb_pear', 'herb_cap', 'tr_ecto']) addItem(G.p, mkMisc(id, 1)); const b = S.g.things.find(t => t.bench); S.player.x = b.x; S.player.z = b.z + 2.6; S.player.yaw = 0; S.player.pitch = -.35; window.__b = JSON.stringify({ b, room: S.g.rooms[1], boxes: S.g.boxes.length }); }`);
  console.log('bench', await ev('window.__b'));
  await shot('3_bench_world');
  await ev(`UI.bench('alchemy')`); await shot('4_bench_window'); await ev(`UI.close()`);
  await ev(`addItem(G.p, mkWeapon('longsword', 'iron')); addItem(G.p, mkMisc('scrap', 4)); UI.bench('anvil')`); await shot('5_anvil_window'); await ev(`UI.close()`);
  // a herb, before and after
  const h = await ev(`(() => { for (const l of W.locs.filter(l => l.kind === 'dungeon')) { const fl = floraFor(l.cx, l.cy), i = fl.findIndex(f => f.kind === 'juniper' || f.kind === 'cactus' || f.kind === 'mushroom'); if (i < 0) continue; const f = fl[i]; G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + MIN_DAY + 11 * 60; enterExterior(f.x, f.z + 4, 0); S.ents = []; S.player.yaw = 0; return f.kind; } })()`);
  await pg.waitForTimeout(1500); await shot('6_herb_before');
  await ev(`{ S.player.z -= 2.4; ACT = lookTarget(); window.__lbl = ACT && ACT.label; activate(); S.player.z += 2.4; }`);
  await pg.waitForTimeout(1200); await shot('7_herb_after');
  console.log('herb', h, 'label', await ev('window.__lbl'), 'picked', await ev(`JSON.stringify(G.picked)`));
  await ev(`{ const c = capitalOf('tonopah'), T = genTown(c); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + MIN_DAY + 21 * 60; enterBuilding(c.id, T.blds.find(b => b.type === 'nightshift').i); G.p.guilds.nightshift = { rank: 3, rep: 30 }; for (let i = 0; i < 2; i++) G.done.push('guild_nightshift_' + i); const k = S.ents.find(e => e.role === 'keeper'); UI.talk(talkTo(k)); }`);
  await shot('8_guild_hall');
  await ev(`{ const b = [...document.querySelectorAll('#win button')].find(b => /Guild business:/.test(b.textContent)); b && b.click(); }`); await shot('9_guild_rival_job'); await ev(`UI.close()`);
  // a named boss parleys; then an ending with its epilogue
  await ev(`{ const c = capitalOf('goldfield'); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + MIN_DAY * 2 + 12 * 60; if (clock().wd === 1) G.t += MIN_DAY; enterBuilding(c.id, palaceIdx(c)); talkTo(S.ents.find(e => e.role === 'ruler')).opts.find(o => o.n.startsWith('Ask about')).f().opts[0].f();
    const q = courtQuest('goldfield'); exitBuilding(); enterDungeon(q.dun); const b = S.ents.find(e => e.qid === q.id); S.ents = S.ents.filter(e => e === b); S.player.x = b.x; S.player.z = b.z + 2.4; S.player.y = b.y; S.player.yaw = 0; G.p.fx.light = { t: 999 }; }`);
  await pg.waitForTimeout(1200); await ev(`UI.talk(talkTo(S.ents[0]))`); await shot('10_parley'); await ev(`UI.close()`);
  await ev(`{ const b = S.ents[0]; damageEnt(b, 999, null, true); UI.talk(talkTo(b)); }`); await shot('11_beaten'); await ev(`UI.close()`);
  await ev(`{ G.deeds.push({ k: 'court', who: 'jackpot', reg: 0, t: G.t }, { k: 'spared', who: 'Big Earl, Bar-Brawl King', loc: 0, reg: 0, t: G.t }, { k: 'head', who: 'nightshift', reg: 0, t: G.t }, { k: 'banned', who: 'bouncers', reg: 0, t: G.t }); ending('g_nightshift'); }`);
  await pg.waitForTimeout(800); await shot('12_ending_epilogue');
  await ev(`[...document.querySelectorAll('#win button')].find(b => /What became/.test(b.textContent)).click()`); await pg.waitForTimeout(1500); await shot('13_slide1');
  await ev(`[...document.querySelectorAll('#win button')].find(b => /Continue/.test(b.textContent)).click()`); await pg.waitForTimeout(1500); await shot('14_slide2');
  console.log('slides', await ev(`JSON.stringify(G.epi.map(s => s[0]))`));
  console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 8).join('\n') : 'no page errors');
  await b.close(); server.close(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
