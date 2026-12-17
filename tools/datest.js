// DEAD AIR headless test: node tools/datest.js
// builds a character, plays the main quest by teleporting between beats, fights, shops, travels; checks invariants.
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'deadair');
const store = {};
const ctx = { console, Math, Date, JSON, Set, Map, Uint8Array, Int8Array, Int16Array, Int32Array, Float32Array, Array, Object, String, Number, Error, globalThis: null,
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } };
ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['rng.js', 'data.js', 'people.js', 'world.js', 'game.js', '../js/town-wandering.js', 'sim.js', 'quests.js', 'town.js', 'court.js', 'life.js', 'guilds.js', 'ripple.js', 'stories.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
const run = s => vm.runInContext(s, ctx);
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else if (process.env.V) console.log('ok', m); };

// 1. world
run(`genWorld()`);
ok(run(`W.locs.length`) > 200, 'enough locations');
ok(run(`['hull','facility','stockroom','arrangement','relay','deep'].every(m => locBy(m))`), 'all MQ dungeons placed');
ok(run(`W.locs.every(l => W.land[cellIdx(l.cx,l.cy)] && !W.water[cellIdx(l.cx,l.cy)])`), 'locations on dry land');
ok(run(`REGIONS.every(R => capitalOf(R.id))`), 'every region has a capital');
// dungeons: all reachable, and how many needed the flat fallback
run(`globalThis.flatCount = 0; for (const l of W.locs.filter(l => l.kind === 'dungeon')) for (const sm of [false, true]) { const g = genDungeon(l, sm); if (!g) throw new Error('no dungeon ' + l.n); const d = stepBfs(g, Math.floor(g.start.x/4), Math.floor(g.start.z/4)); const t = g.targetPos; if (d[Math.floor(t.z/4)*g.w+Math.floor(t.x/4)] < 0) throw new Error('target unreachable ' + l.n); if (g.rooms.every(R => g.hgt[R.cy*g.w+R.cx] === 0)) flatCount++; }`);
console.log('dungeons ok; all-flat dungeons:', run('flatCount'), 'of', run(`W.locs.filter(l => l.kind === 'dungeon').length * 2`));
// interiors: start tile open, exit present
run(`for (const l of W.locs.filter(l => l.kind !== 'dungeon')) for (const B of genTown(l).blds) { const g = genInterior(l, B); if (g.solid[tileAt(g, g.start.x, g.start.z)]) throw new Error('interior start in wall ' + l.n + ' ' + B.n); for (const t of g.things) if (t.kind === 'npc' && g.solid[tileAt(g, t.x, t.z)]) throw new Error('npc in wall ' + B.type); }`);
ok(true, 'interiors ok');
// town doors must face open ground
run(`for (const l of W.locs.filter(l => l.kind !== 'dungeon')) { const T = genTown(l); for (const B of T.blds) { const dx=[0,1,0,-1][B.door], dz=[-1,0,1,0][B.door]; if (extBlock(B.dx+dx*2.2, B.dz+dz*2.2, .35)) throw new Error('door blocked ' + l.n + ' ' + B.n); } }`);
ok(true, 'building doors open onto streets');

// 2. character + start
run(`newGame(newCharacter({ name: 'Carl', race: 'visitor', cls: CLASSES[0], attrs: { str: 50, int: 55, wil: 50, agi: 55, end: 50, per: 45, spd: 60, luk: 50 } }))`);
ok(run(`S.kind`) === 'dun' && run(`W.locs[G.where.loc].mq`) === 'hull', 'starts in The Hull');
ok(run(`!!weaponOf(G.p)`), 'starts armed');
// walk around the hull a bit with the frame loop
run(`for (let i = 0; i < 300; i++) { IN.fwd = 1; IN.mx = (i % 50 === 0) ? 300 : 0; update(1/30); } IN.fwd = 0;`);
ok(run(`isFinite(S.player.x) && isFinite(S.player.y)`), 'movement stays finite');
ok(run(`!S.g.solid[tileAt(S.g, S.player.x, S.player.z)]`), 'player not inside a wall');
// combat: put a rat in front and swing until it dies
run(`for (const e of S.ents.slice()) S.ents.splice(S.ents.indexOf(e),1); S.player.x = S.g.start.x; S.player.z = S.g.start.z; S.player.y = tileFloor(S.g, S.player.x, S.player.z); S.player.yaw = 0; globalThis.rat = spawnMonster('rat', S.player.x, S.player.y, S.player.z - 1.5); rat.aggro = false; rat.para = 99;`);
run(`for (let i = 0; i < 2000 && !rat.dead; i++) { IN.attack = 1; update(1/30); G.p.hp = G.p.maxhp; G.p.fat = 100; }`);
ok(run(`rat.dead`), 'player can kill a rat');
// monster can hurt player
run(`globalThis.sp = spawnMonster('spider', S.player.x + 1, S.player.y, S.player.z); sp.aggro = true; globalThis.hp0 = G.p.hp; for (let i = 0; i < 600; i++) update(1/30);`);
ok(run(`G.p.hp < hp0 || sp.dead`), 'monsters fight back');
run(`G.p.hp = G.p.maxhp; for (const e of S.ents.slice()) S.ents.splice(S.ents.indexOf(e),1);`);
// spells
run(`G.p.spells.push(JSON.parse(JSON.stringify(SPELLS.find(s => s.id === 'fireball')))); G.p.mp = 999; globalThis.r2 = spawnMonster('rat', S.player.x, S.player.y, S.player.z - 4); r2.para = 99; S.player.pitch = 0; IN.cast = 'fireball'; for (let i = 0; i < 90; i++) update(1/30);`);
ok(run(`r2.dead || r2.hp < r2.maxhp`), 'fireball hits');
ok(run(`spellCost(SPELLS[0]) > 0 && spellCost(SPELLS[1]) > spellCost(SPELLS[0])`), 'spell costs scale');

// 3. leave the hull -> stage 1
run(`exitDungeon(); update(1/30)`);
ok(run(`S.kind`) === 'ext' && run(`G.mq.stage`) === 1, 'outside, stage 1');
ok(run(`!extBlock(S.player.x, S.player.z, .35)`), 'arrival spot is clear');
// travel
const ton = run(`capitalOf('tonopah').id`);
const plan = run(`JSON.stringify(travelPlan(W.locs[${ton}], { inns: true }))`); console.log('travel plan to Tonopah:', plan);
run(`G.p.gold = 5000; travelTo(W.locs[${ton}], { inns: true })`);
ok(run(`townHere() && townHere().id`) === ton, 'arrived in Tonopah');
// palace + regent
run(`{ const T = genTown(W.locs[${ton}]); enterBuilding(${ton}, T.blds.findIndex(b => b.type === 'palace')); }`);
const ruler = run(`S.ents.find(e => e.role === 'ruler')`);
ok(!!ruler, 'regent present');
run(`talkTo(S.ents.find(e => e.role === 'ruler'))`);
ok(run(`G.mq.stage`) === 2, 'stage 2 after regent');
// midnight in the street
run(`exitBuilding(); G.t = Math.ceil(G.t / MIN_DAY) * MIN_DAY + 30; for (let i = 0; i < 5; i++) update(1/30);`);
ok(run(`!!S.ents.find(e => e.role === 'ghost')`), 'ghost appears after midnight');
run(`talkTo(S.ents.find(e => e.role === 'ghost'))`);
ok(run(`G.mq.stage`) === 3, 'stage 3 after ghost');
// facility
run(`enterDungeon(locBy('facility').id)`);
ok(run(`S.items.some(i => i.items.some(x => x.n === 'The Last Tape'))`), 'tape placed');
ok(run(`!!S.ents.find(e => e.boss === 'Agent in Charge')`), 'facility boss placed');
run(`{ const pile = S.items.find(i => i.items.some(x => x.n === 'The Last Tape')); for (const it of pile.items) { addItem(G.p, it); onTakeQuestItem(it); } }`);
ok(run(`G.mq.stage`) === 4, 'stage 4 with tape');
run(`enterTownAt(${ton}); G.t = Math.ceil(G.t / MIN_DAY) * MIN_DAY + 30; for (let i = 0; i < 5; i++) update(1/30); talkTo(S.ents.find(e => e.role === 'ghost'))`);
ok(run(`G.mq.stage`) === 5, 'stage 5 after tape');
// the three crowns
for (const [rid, mq, item] of [['vegas', 'stockroom', "Queen Linda's Ledger"], ['elko', 'arrangement', 'The Second Helmet'], ['charleston', 'relay', null]]) {
  run(`{ const c = capitalOf('${rid}'); enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === 'palace')); talkTo(S.ents.find(e => e.role === 'ruler')); }`);
  run(`enterDungeon(locBy('${mq}').id)`);
  if (item) { ok(run(`S.items.some(i => i.items.some(x => x.n === ${JSON.stringify(item)}))`), mq + ' item placed'); run(`{ const pile = S.items.find(i => i.items.some(x => x.n === ${JSON.stringify(item)})); for (const it of pile.items) { addItem(G.p, it); onTakeQuestItem(it); } }`); }
  else { const b = run(`S.ents.find(e => e.boss === 'The Moderator')`); ok(!!b, 'moderator placed'); run(`killEnt(S.ents.find(e => e.boss === 'The Moderator'))`); }
  run(`{ const c = capitalOf('${rid}'); enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === 'palace')); talkTo(S.ents.find(e => e.role === 'ruler')); }`);
}
ok(run(`G.mq.stage`) === 6, 'stage 6 with three frequencies');
run(`enterDungeon(locBy('deep').id)`);
ok(run(`!!S.ents.find(e => e.role === 'engine')`), 'engine present');
run(`{ const pile = S.items.find(i => i.items.some(x => x.n === 'The Mic of Rhyolite')); for (const it of pile.items) { addItem(G.p, it); onTakeQuestItem(it); } }`);
ok(run(`G.mq.stage`) === 7, 'stage 7 with the mic');
const d = run(`talkTo(S.ents.find(e => e.role === 'engine'))`);
ok(d.opts && d.opts.length === 3, 'engine offers the choice');
// every ending reachable from stage 7 (each holder offers it)
for (const [where, id] of [['ghost', 'ghost'], ['tonopah', 'yoko'], ['vegas', 'linda'], ['elko', 'dyslexio'], ['charleston', 'pilot']]) {
  let dd;
  if (where === 'ghost') { run(`enterTownAt(${ton}); G.t = Math.ceil(G.t / MIN_DAY) * MIN_DAY + 30; for (let i = 0; i < 5; i++) update(1/30);`); dd = run(`talkTo(S.ents.find(e => e.role === 'ghost'))`); }
  else dd = run(`{ const c = capitalOf('${where}'); enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === 'palace')); talkTo(S.ents.find(e => e.role === 'ruler')); }`);
  ok(dd && dd.opts && dd.opts.length >= 2, 'ending offered: ' + id);
}
run(`EV.length = 0; talkTo(S.ents.find(e => e.role === 'ruler')).opts[0].f()`);
ok(run(`G.ended`) === 'pilot' && run(`EV.some(e => e.t === 'ending')`), 'ending fires');

// 4. guild quest loop
run(`{ G.ended = null; const c = capitalOf('tonopah'); const T = genTown(c); const bi = T.blds.findIndex(b => b.type === 'bouncers'); enterBuilding(c.id, bi); G.p.skills.longblade.v = 30; }`);
run(`{ const k = S.ents.find(e => e.role === 'keeper'); const d = talkTo(k); d.opts.find(o => o.n.startsWith('Join')).f(); const d2 = talkTo(k); const w = d2.opts.find(o => o.n === 'Ask for work').f(); w.opts[0].f(); }`);
ok(run(`G.quests.filter(q => q.state === 'active' && q.src === 'bouncers').length`) === 1, 'guild quest accepted');
const q = run(`JSON.stringify(G.quests.find(q => q.src === 'bouncers'))`); console.log('quest:', JSON.parse(q).title);
run(`{ const q = G.quests.find(q => q.src === 'bouncers'); if (q.dun !== undefined) { enterDungeon(q.dun); if (q.kind === 'fetch') { const pile = S.items.find(i => i.items.some(x => x.qid === q.id)); for (const it of pile.items) { addItem(G.p, it); onTakeQuestItem(it); } } if (q.kind === 'slay') killEnt(S.ents.find(e => e.qid === q.id)); if (q.kind === 'rescue') talkTo(S.ents.find(e => e.qid === q.id)).opts[0].f(); } }`);
run(`{ const q = G.quests.find(q => q.src === 'bouncers'); if (q.kind === 'deliver') { const o = W.locs[q.to.loc]; enterBuilding(o.id, q.to.b); talkTo(S.ents.find(e => e.role === 'recipient')).opts[0].f(); } else { enterBuilding(q.giver.loc, q.giver.b); talkTo(S.ents.find(e => e.role === 'keeper')); } }`);
ok(run(`G.quests.find(q => q.src === 'bouncers').state`) === 'done', 'guild quest completes');
// shop
run(`{ const c = capitalOf('tonopah'); const T = genTown(c); const bi = T.blds.findIndex(b => b.type === 'weapons'); enterBuilding(c.id, bi); const st = shopStock(S.o, S.B); globalThis.n0 = G.p.inv.length; buyItem(S.o, S.B, st[0], 1); }`);
ok(run(`G.p.inv.length`) > run(`n0`), 'buying works');
// save/load round trip
run(`saveGame(1)`); const before = run(`JSON.stringify({ t: G.t, gold: G.p.gold, inv: G.p.inv.length, w: G.where })`);
run(`G = null; loadGame(1)`); const after = run(`JSON.stringify({ t: G.t, gold: G.p.gold, inv: G.p.inv.length, w: G.where })`);
ok(before === after, 'save/load round trip');
// rest + level
run(`G.p.hp = 1; enterExterior(S.player ? S.player.x : 0, 0)`);
run(`{ const c = capitalOf('tonopah'); const bi = genTown(c).blds.findIndex(b => b.type === 'tavern'); enterBuilding(c.id, bi); G.room = { loc: c.id, b: bi, until: G.t + MIN_DAY }; G.p.hp = 1; rest(0, 'heal'); }`);
ok(run(`G.p.hp`) === run(`G.p.maxhp`), 'resting heals indoors');
run(`for (let i = 0; i < 2000; i++) useSkill('running', 1)`);
ok(run(`G.p.level`) > 1, 'skills level you up');
// people: archetype follows the region, the name follows the archetype, and they only know their own subjects
ok(run(`personName(800) === personName(800) && persona({ look: 800, role: 'commoner' }).A.id === 'rancher' && !persona({ look: 800, role: 'keeper' })`), 'personas are stable and only for street people');
ok(run(`!knowsTopic({ look: 800, role: 'commoner' }, 'under') && knowsTopic({ look: 802, role: 'commoner' }, 'under') && toneFit({ look: 802, role: 'commoner' }, 'polite') < 0 && toneFit({ look: 805, role: 'commoner' }, 'polite') > 0`), 'knowledge and tone differ by archetype');
ok(run(`RUMOR_TOPIC.length === RUMORS.length && ARCHETYPES.length === 8 && ARCHETYPES.every(A => A.knows.every(k => TOPICS[k]) && A.blds.every(b => BUILDINGS[b]) && A.sites.every(t => THEMES[t])) && REGIONS.every(R => CROWD[R.st])`), 'archetype tables refer to real things');
ok(run(`(() => { const r = makeRng(7), n = [0,0,0,0,0,0,0,0], v = REGIONS.findIndex(R => R.st === 'mining'); for (let i = 0; i < 800; i++) n[personLook(r, v) % 8]++; return n[6] > n[0] * 2; })()`), 'mining towns are full of miners');
ok(run(`(() => { const e = S.ents.find(e => e.role === 'commoner') || { n: 'X', look: 803, role: 'commoner' }; let d = commonTalk(e); for (const o of d.opts.filter(o => o.f)) { const r = o.f(); if (r && r.opts) for (const o2 of r.opts) if (o2.f && o2.n !== 'Back') o2.f(); } return true; })()`), 'every street talk branch runs');
// the wagon stores 750 kg you don't carry: stacks merge, worn and quest items stay on you, it refuses past the limit
{ const r = vm.runInContext(`(() => { const p = G.p, keepCart = p.cart, keepW = p.wagon; p.cart = 1; p.wagon = [];
  const a = mkMisc('herb_sage', 3), b = mkMisc('herb_sage', 2); addItem(p, a); const e0 = encumbrance(p);
  const r1 = toWagon(p, a), e1 = encumbrance(p); addItem(p, b); const r2 = toWagon(p, b === p.inv.find(i => i === b) ? b : p.inv.find(i => i.id === 'herb_sage'));
  const q = mkQuest('test paper', 'x', 'x'); addItem(p, q); const r3 = toWagon(p, q); removeItem(p, q);
  const heavy = mkMisc('tr_core', 400); addItem(p, heavy); const r4 = toWagon(p, heavy); removeItem(p, heavy);
  const st = p.wagon[0]; fromWagon(p, st); const back = p.inv.find(i => i.id === 'herb_sage'); const out = { e0, e1, r1, r2, r3, r4, stackN: st.n, back: back && back.n, left: p.wagon.length };
  removeItem(p, back); p.cart = keepCart; p.wagon = keepW; return out; })()`, ctx);
  ok(r.r1 === null && r.e1 < r.e0 && r.r2 === null && r.stackN === 5 && r.r3 && r.r4 && r.back === 5 && r.left === 0, 'wagon storage ' + JSON.stringify(r)); }
// the right-tone phrase shows once per conversation, not on every reply
{ const r = vm.runInContext(`(() => { const e = { look: 0, role: 'patron', n: 'x' }, P = persona(e), keep = TONE; TONE = Object.keys(P.A.tone).find(t => P.A.tone[t] > 0);
  e.warmed = 0; const a = says(e, 'one'), b = says(e, 'two'); e.warmed = 0; const c = says(e, 'three'); TONE = keep; return [P.A.warm, a, b, c]; })()`, ctx);
  ok(r[1] === r[0] + 'one' && r[2] === 'two' && r[3] === r[0] + 'three', 'tone phrase once per conversation ' + JSON.stringify(r)); }
// stagecoach: every stop has a line, the stop is in view from the gate, you ride it to the next town in real time, and you can hop off
{ const r = vm.runInContext(`(() => { const towns = W.locs.filter(isStopTown), lined = towns.filter(o => coachLines(o).length);
  const o = lined[0], L = coachLines(o)[0], C = coachStop(o); enterTownAt(o.id); S.player.x = C.x + 3; S.player.z = C.z; S.player.yaw = Math.atan2(1, 0); ACT = lookTarget();
  const seen = ACT && ACT.k; G.p.gold = 500; const g0 = G.p.gold, err = coachBoard(o, L); let n = 0, maxGap = 0, px = S.ride.x, pz = S.ride.z;
  while (S.ride && n++ < 20000) { update(1 / 30); if (!S.ride) break; maxGap = Math.max(maxGap, Math.hypot(S.ride.x - px, S.ride.z - pz)); px = S.ride.x; pz = S.ride.z; }
  const D = W.locs[L.to], end = coachStop(D), dEnd = Math.hypot(S.player.x - end.x, S.player.z - end.z), t = n / 30;
  coachBoard(D, coachLines(D)[0]); for (let i = 0; i < 90; i++) update(1 / 30); IN.jump = 1; update(1 / 30); const off = !S.ride, wet = heightAt(S.player.x, S.player.z) < -.5;
  coachBoard(D, coachLines(D)[0]); IN.use = 1; update(1 / 30); const dozed = !S.ride;
  return { towns: towns.length, lined: lined.length, lines: towns.reduce((a, o) => a + coachLines(o).length, 0), seen, err, paid: g0 - G.p.gold, t: Math.round(t), len: Math.round(L.R.L), dEnd: Math.round(dEnd), maxGap: +maxGap.toFixed(2), off, wet, dozed, where: placeName() }; })()`, ctx);
  ok(r.lined >= r.towns * .6 && r.seen === 'coach' && !r.err && r.paid > 0 && r.dEnd < 6 && r.maxGap < 1.5 && r.off && !r.wet && r.dozed, 'stagecoach ' + JSON.stringify(r)); }
console.log(fails ? fails + ' FAILURES' : 'ALL OK');
process.exit(fails ? 1 : 0);
