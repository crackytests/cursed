// DEAD AIR: the Gothic layer (deadair/life.js + sim.js). Schedules, reactions, knockouts, monster manners, herbs, trophies, benches.
// usage: node tools/dalifetest.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'deadair'), store = {};
const ctx = { console, Math, Date, JSON, Set, Map, Uint8Array, Int8Array, Int16Array, Int32Array, Float32Array, Array, Object, String, Number, Error,
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } };
ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['rng.js', 'data.js', 'people.js', 'world.js', 'game.js', '../js/town-wandering.js', 'sim.js', 'quests.js', 'town.js', 'court.js', 'life.js', 'guilds.js', 'ripple.js', 'stories.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
const run = s => vm.runInContext('{;' + s + '\n}', ctx); // a block, so each step's consts stay local // a block, so each step's consts stay local
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
run(`genWorld(); newGame(newCharacter({ name: 'Life', race: 'basin', cls: CLASSES[1], attrs: { str: 60, int: 60, wil: 60, agi: 60, end: 60, per: 60, spd: 60, luk: 60 } }));
  globalThis.at = (day, h) => { G.t = day * MIN_DAY + h * 60; };
  globalThis.said = re => LOG.some(l => re.test(l.s));
  globalThis.tick = (secs, dt = .1) => { for (let t = 0; t < secs; t += dt) { lifeTick(dt); updateActors(dt); } };
  globalThis.town = capitalOf('tonopah'); globalThis.T = genTown(town); globalThis.reg = town.reg;
  globalThis.clean = () => { LOG.length = 0; G.p.crime = {}; G.grudge = {}; G.p.sheathed = true; IN.sneak = 0; };`);

// ---------- 1. routines ----------
ok(run(`G.p.sheathed`) === true, 'new characters start with the weapon away');
const P = run(`(() => { for (const P of townFolk(town)) for (let d = 10; d < 40; d++) { if (lifeState(P, d * MIN_DAY + 12 * 60) === 'street' && lifeState(P, d * MIN_DAY + 2 * 60) === 'sleep') { globalThis.P = P; globalThis.D = d; return P.n + ' day ' + d; } } return null; })()`);
ok(!!P, `a townsperson with a working day: ${P}`);
run(`at(D, 12); enterTownAt(town.id); spawnTownsfolk();`);
ok(run(`S.ents.some(e => e.pid === P.pid)`), 'noon: they are out in the street');
run(`enterBuilding(town.id, P.house)`);
ok(!run(`S.ents.some(e => e.pid === P.pid)`), 'noon: their house is empty of them');
run(`at(D, 2); enterBuilding(town.id, P.house)`);
ok(run(`(() => { const e = S.ents.find(e => e.pid === P.pid); return e && e.asleep && S.g.things.some(t => t.what === 'bed' && Math.hypot(t.x - e.x, t.z - e.z) < .1); })()`), '2am: they are home, asleep in bed');
run(`at(D, 2); enterTownAt(town.id); spawnTownsfolk();`);
ok(run(`!S.ents.some(e => e.pid === P.pid) && S.ents.filter(e => e.role === 'guard').length === 3`), '2am: the street has the night watch, not them');
const tav = run(`(() => { for (const Q of townFolk(town)) for (let d = 10; d < 40; d++) if (lifeState(Q, d * MIN_DAY + 20 * 60) === 'tavern') { at(d, 20); enterBuilding(town.id, T.blds.find(b => b.type === 'tavern').i); return S.ents.some(e => e.pid === Q.pid && e.role === 'patron') ? Q.n : 'missing'; } return 'nobody'; })()`);
ok(tav !== 'missing' && tav !== 'nobody', `8pm: the evening crowd is in the tavern (${tav})`);
run(`at(D, 21); enterBuilding(town.id, T.blds.find(b => b.type === 'bank').i)`);
ok(!run(`S.ents.some(e => e.role === 'keeper')`), 'after closing the bank is unattended');
run(`at(D, 10); enterBuilding(town.id, T.blds.find(b => b.type === 'bank').i)`);
ok(run(`S.ents.some(e => e.role === 'keeper')`), 'during hours the banker is in');
// walking home: just before their evening switch, then let it happen
const home = run(`(() => { for (const Q of townFolk(town)) for (let d = 10; d < 60; d++) { const a = d * MIN_DAY + 17 * 60; if (lifeState(Q, a) === 'street' && lifeState(Q, a + 90) === 'home') { G.t = a; enterTownAt(town.id); spawnTownsfolk(); const e = S.ents.find(e => e.pid === Q.pid); if (!e) continue; G.t = a + 90; streetSchedule(); if (!e.goal) return 'no goal'; const door = doorOut(T.blds[Q.house]); for (let i = 0; i < 4000 && S.ents.includes(e); i++) npcTick(e, .1); return S.ents.includes(e) ? 'still walking ' + Math.hypot(e.x - door.x, e.z - door.z).toFixed(1) + 'm out' : 'home'; } } return 'nobody'; })()`);
ok(home === 'home', `when the day ends they walk to their own door and go in (${home})`);

// ---------- 2. reactions ----------
run(`clean(); at(D, 12); enterTownAt(town.id); spawnTownsfolk(); globalThis.guard = S.ents.find(e => e.role === 'guard'); S.ents = S.ents.filter(e => e === guard); guard.still = 1; S.player.x = guard.x + 3; S.player.z = guard.z; S.player.y = guard.y;`);
run(`tick(14)`);
ok(!run(`said(/weapon/i)`) && !run(`G.p.crime[reg]`), 'sheathed: the guard leaves you be');
run(`clean(); G.p.sheathed = false; tick(4)`);
ok(run(`said(/Put that weapon away/)`), 'blade out near a guard: a warning');
run(`tick(10)`);
ok(run(`said(/Last warning/) && G.p.crime[reg] > 0 && S.ents.some(e => e.kind === 'guard' && e.arrest)`), 'still out after the last warning: a crime, and the watch comes');
run(`clean(); at(D, 12); enterTownAt(town.id); spawnTownsfolk(); G.p.sheathed = false; globalThis.folk = S.ents.find(e => e.role === 'commoner'); globalThis.d0 = talkTo(folk);`);
ok(run(`/You put your weapon away/.test(d0.text) && G.p.sheathed`), 'talking with a blade out: "put that away", and you do');
// someone else's house by day
const dayHome = run(`(() => { for (const B of T.blds.filter(b => b.type === 'house')) for (const Q of townPeople(town)[B.i]) if (lifeState(Q, D * MIN_DAY + 12 * 60) === 'home') { at(D, 12); enterBuilding(town.id, B.i); return Q.n; } return null; })()`);
ok(!!dayHome, `a resident home at noon (${dayHome})`);
run(`clean(); const R = S.ents.find(e => e.role === 'resident'); S.player.x = R.x; S.player.z = R.z + 2; tick(1)`);
ok(run(`said(/house|Out!|Get out/)`), 'walk into their house: "what are you doing in my house?"');
run(`tick(36)`);
ok(run(`said(/I said get out/) && G.p.crime[reg] > 0`), 'stay anyway: they call the guard');
// waking a sleeper
run(`clean(); at(D, 2); enterBuilding(town.id, P.house); globalThis.sl = S.ents.find(e => e.pid === P.pid); S.player.x = sl.x + 1.5; S.player.z = sl.z; const d = talkTo(sl); d.opts[0].f();`);
ok(run(`!sl.asleep && G.p.crime[reg] > 0 && hasGrudge(sl)`), 'wake someone in their bed: thief!, guards, and a grudge');
run(`clean(); IN.sneak = 1; for (let i = 0; i < 200; i++) sleeperTick(.5); globalThis.sl2 = S.ents.find(e => e.type === 'npc' && e.asleep);`);
// ---------- 3. knockouts ----------
run(`clean(); at(D, 12); enterTownAt(town.id); spawnTownsfolk(); globalThis.v = S.ents.find(e => e.role === 'commoner'); S.player.x = v.x; S.player.z = v.z + 1.4; S.player.yaw = 0; damageEnt(v, 999, null, true);`);
ok(run(`S.ents.includes(v) && v.down > 0 && said(/goes down/) && hasGrudge(v)`), 'beaten in a fist or sword fight: they go down, not die, and remember');
ok(run(`lookTarget().k === 'body' && /unconscious/.test(lookTarget().label) && v.pocket && v.pocket.gold > 0`), 'a downed body can be looted (their pocket)');
run(`tick(41)`);
ok(run(`v.down === 0 && v.hp > 0 && S.ents.includes(v)`), 'after a while they come to');
ok(run(`/remember|Get away|Not a chance|Keep walking|scream/.test(talkTo(v).text)`), 'and want nothing to do with you');
run(`G.p.gold = 500; const d = talkTo(v).opts[0].f();`);
ok(run(`!hasGrudge(v) && G.p.gold === 460`), 'an apology and 40 gold square it');
run(`damageEnt(v, 999, null, true); LOG.length = 0; S.player.x = v.x; S.player.z = v.z + 1.4; S.player.yaw = 0; meleeHit('slash');`);
ok(run(`!S.ents.includes(v) && said(/You finish/)`), 'strike a downed person again: you finish them');
run(`globalThis.w = S.ents.find(e => e.role === 'commoner' && e !== v); damageEnt(w, 999)`);
ok(run(`!S.ents.includes(w)`), 'arrows and spells still kill outright');
run(`enterTownAt(locBy('facility').id); globalThis.b = spawnMonster('thug', S.player.x + 2, S.player.y, S.player.z); damageEnt(b, 999, null, true);`);
ok(run(`b.down > 0 && S.ents.includes(b)`), 'armed humans (White Suits) can be knocked out too');
run(`globalThis.c = spawnMonster('coyote', S.player.x + 2, S.player.y, S.player.z); damageEnt(c, 999, null, true);`);
ok(run(`!S.ents.includes(c)`), 'beasts are never knocked out');

// ---------- 4. monster manners ----------
run(`at(D, 23); enterTownAt(locBy('facility').id); S.ents = []; IN.sneak = 0; globalThis.pl = S.player;
  globalThis.open = (dist) => { for (let a = 0; a < 6.28; a += .2) { const x = pl.x + Math.sin(a) * dist, z = pl.z + Math.cos(a) * dist; let clear = true; for (let s = 0; s <= dist; s += .5) if (extBlock(pl.x + Math.sin(a) * s, pl.z + Math.cos(a) * s, .4) || !walkableCell(pl.x + Math.sin(a) * s, pl.z + Math.cos(a) * s)) clear = false; if (clear && los(pl.x, pl.z, x, z)) return [x, z, a]; } return null; };`);
const sp = run(`(() => { const o = open(10); if (!o) return null; globalThis.cy = spawnMonster('coyote', o[0], heightAt(o[0], o[1]), o[1]); globalThis.ang = o[2]; cy.still = 1; return 1; })()`);
ok(!!sp, 'found open ground for a coyote');
run(`LOG.length = 0; updateActors(.05)`);
ok(run(`cy.threat > 0 && !cy.aggro && said(/bares its teeth/)`), 'a beast that spots you bares its teeth first');
run(`pl.x -= Math.sin(ang) * 12; pl.z -= Math.cos(ang) * 12; for (let i = 0; i < 20; i++) updateActors(.05);`);
ok(run(`cy.threat === 0 && !cy.aggro`), 'back off and it lets you go');
run(`pl.x = cy.x - Math.sin(ang) * 4; pl.z = cy.z - Math.cos(ang) * 4; for (let i = 0; i < 3; i++) updateActors(.05);`);
ok(run(`cy.aggro`), 'come close and it charges');
run(`S.ents = []; globalThis.pk = [0, 1, 2].map(i => spawnMonster('coyote', pl.x + 30 + i * 2, pl.y, pl.z + 30, { pack: 'p1' })); alertMon(pk[0]);`);
ok(run(`pk.every(e => e.aggro)`), 'one of a pack attacks, the pack attacks');
run(`G.p.skills.stealth.v = 60;`);
const ranges = run(`(() => { const e = { kind: 'coyote' }; IN.sneak = 0; const a = noticeRange(e); IN.sneak = 1; const b = noticeRange(e); e.asleep = 1; const c = noticeRange(e); IN.sneak = 0; const d2 = noticeRange(e); return [a, b, c, d2].map(x => x.toFixed(1)).join(' / '); })()`);
const [rA, rB, rC, rD] = ranges.split(' / ').map(Number);
ok(rB < rA * .5 && rC < 1.5 && rD > rC * 2, `stealth: notice range awake ${rA}m, sneaking ${rB}m, asleep+sneaking ${rC}m, asleep ${rD}m`);
run(`S.ents = []; const o = open(3); globalThis.zz = spawnMonster('rogue', o[0], heightAt(o[0], o[1]), o[1]); zz.asleep = true; zz.still = 1; IN.sneak = 1; for (let i = 0; i < 20; i++) updateActors(.05);`);
ok(run(`zz.asleep && !zz.aggro`), 'sneak past a sleeper at 3m: it sleeps on');
run(`IN.sneak = 0; for (let i = 0; i < 3; i++) updateActors(.05);`);
ok(run(`!zz.asleep && zz.aggro`), 'stomp past it: it wakes');
const sleepers = run(`(() => { let n = 0, all = 0; for (const l of W.locs.filter(l => l.kind === 'dungeon').slice(0, 12)) { enterDungeon(l.id); all += S.ents.filter(e => e.type === 'mon').length; n += S.ents.filter(e => e.asleep).length; } return n + '/' + all; })()`);
ok(+sleepers.split('/')[0] > 0, `some dungeon monsters are found asleep (${sleepers})`);
run(`enterTownAt(locBy('facility').id); S.ents = []; G.p.sheathed = true; IN.attack = 1; SWING = null; update(.016);`);
ok(run(`G.p.sheathed === false && !SWING`), 'attacking with the weapon away draws it');

// ---------- 5. herbs, trophies, benches ----------
const herb = run(`(() => { for (let k = 0; k < W.locs.length; k++) { const l = W.locs[k]; if (l.kind !== 'dungeon') continue; const fl = floraFor(l.cx, l.cy); const i = fl.findIndex(f => HERBS[f.kind]); if (i < 0) continue; const f = fl[i]; enterExterior(f.x, f.z + 1.2, 0); S.ents = []; S.player.yaw = 0; return f.kind + ' at ' + l.n; } return null; })()`);
ok(!!herb, `a wild plant to pick: ${herb}`);
const n0 = run(`G.p.inv.length`);
run(`globalThis.A = lookTarget(); ACT = A; activate();`);
ok(run(`A && A.k === 'herb' && G.p.inv.some(i => i.id === HERBS[A.h.kind])`), 'E on it: you gather the herb');
ok(run(`herbPicked(A.h.ci, A.h.cj, A.h.i, A.h) && !herbsNear(A.h.x, A.h.z, .5).some(h => h.i === A.h.i)`), 'picked clean (and hidden from the terrain)');
run(`G.t += 6 * MIN_DAY`);
ok(run(`!herbPicked(A.h.ci, A.h.cj, A.h.i, A.h)`), 'it grows back in a few days');
run(`S.items = []; const c = spawnMonster('coyote', S.player.x + 1, S.player.y, S.player.z); killEnt(c);`);
ok(run(`S.items.some(p => p.items.some(i => i.id === 'tr_pelt'))`), 'a dead coyote leaves a pelt');
run(`G.p.skills.medical.v = 100; G.p.skills.mysticism.v = 100; G.p.attrs.int = 80; G.p.attrs.str = 80;
  G.p.inv = G.p.inv.filter(i => !/^herb_|^potion_heal/.test(i.id)); for (const id of ['herb_sage', 'herb_sage', 'herb_pear']) addItem(G.p, mkMisc(id, 1));
  globalThis.br = brew(ALCHEMY[0]);`);
ok(run(`countItem('herb_sage') === 0 && countItem('herb_pear') === 0 && (countItem('potion_heal') === 1 || /curdles/.test(br))`), `alchemy: ${run('br')}`);
run(`globalThis.sw = mkWeapon('longsword', 'iron'); addItem(G.p, sw); addItem(G.p, mkMisc('scrap', 3)); globalThis.tm = temper(sw);`);
ok(run(`sw.mat === 'steel' && countItem('scrap') === 2`), `anvil: ${run('tm')}`);
run(`sw.cond = 40; globalThis.md = mend(sw);`);
ok(run(`sw.cond === 100 && countItem('scrap') === 1`), `anvil: ${run('md')}`);
ok(run(`!!temperCost(mkWeapon('dagger', 'platinum')).need.tr_core && temperCost(mkArmor('helm', 'leather')) === null`), 'platinum and up needs a golem core; leather cannot be tempered');
run(`addItem(G.p, mkMisc('tr_pelt', 2)); let r; for (let i = 0; i < 5 && !sw.ench; i++) { addItem(G.p, mkMisc('tr_pelt', 2)); r = inscribe(sw, 'tr_pelt'); } globalThis.ins = r;`);
ok(run(`sw.ench === 'fort_agi'`), `enchanting: ${run('ins')}`);
run(`addItem(G.p, mkMisc('potion_str', 1)); useItem(G.p, G.p.inv.find(i => i.id === 'potion_str')); addItem(G.p, mkMisc('potion_invis', 1)); useItem(G.p, G.p.inv.find(i => i.id === 'potion_invis'));`);
ok(run(`G.p.fx.fortify && G.p.fx.fortify.mag === 10 && G.p.fx.invis`), 'the new elixirs work (strength, invisibility)');
const benches = run(`(() => { const out = {}; for (const B of T.blds) { const g = genInterior(town, B), b = g.things.find(t => t.bench); if (b) out[B.type] = b.bench; } return JSON.stringify(out); })()`);
ok(/alchemist":"alchemy/.test(benches) && /weapons":"anvil/.test(benches) && /studio":"enchant/.test(benches), `workshops have benches: ${benches}`);
run(`at(D, 10); enterBuilding(town.id, T.blds.find(b => b.type === 'alchemist').i); const b = S.g.things.find(t => t.bench); S.player.x = b.x; S.player.z = b.z + 1.6; S.player.yaw = 0; EV.length = 0; ACT = lookTarget(); activate();`);
ok(run(`ACT && ACT.k === 'bench' && EV.some(e => e.t === 'bench' && e.kind === 'alchemy')`), 'E at the alchemy bench opens it');
console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
