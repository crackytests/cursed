// DEAD AIR: the provincial courts. Every capital has its own plan, each of the twelve cast rulers talks in their own voice,
// and each side quest plays through: accept -> dungeon has the target -> finish it -> hand in -> paid + unique reward.
// usage: node tools/dacourttest.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'deadair'), store = {};
const ctx = { console, Math, Date, JSON, Set, Map, Uint8Array, Int8Array, Int16Array, Int32Array, Float32Array, Array, Object, String, Number, Error,
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } };
ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['rng.js', 'data.js', 'people.js', 'world.js', 'game.js', '../js/town-wandering.js', 'sim.js', 'quests.js', 'town.js', 'court.js', 'life.js', 'guilds.js', 'ripple.js', 'stories.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
const run = s => vm.runInContext(s, ctx);
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
run(`genWorld(); newGame(newCharacter({ name: 'Court', race: 'basin', cls: CLASSES[1], attrs: { str: 60, int: 60, wil: 60, agi: 60, end: 60, per: 60, spd: 60, luk: 60 } })); G.p.gold = 0;
  globalThis.walkText = (d, seen = new Set(), depth = 0) => { if (!d || depth > 3) return ''; let s = d.text || ''; for (const o of d.opts || []) { if (!o.f || seen.has(o.n) || /Accept|do it|Not now|Decline|POLL|GET|kill|rescue|Hugh|HU-MAN|Watch|Keep|Halloween/.test(o.n)) continue; seen.add(o.n); s += walkText(o.f(), seen, depth + 1); } return s; };`);
// towns: the capitals all look different
const sig = run(`JSON.stringify(W.locs.filter(l => l.capital).map(l => { const T = genTown(l); return T.lay + ':' + T.props.map(p => p.k).sort().join('+') + ':' + (T.walls ? T.walls.kind : '-'); }))`);
ok(new Set(JSON.parse(sig)).size === JSON.parse(sig).length, 'every capital has its own plan + landmarks: ' + JSON.parse(sig).join(' '));
ok(run(`(() => { const L = W.locs.filter(l => l.kind === 'town' || l.kind === 'village'); const s = new Set(L.map(l => { const T = genTown(l); return T.lay + T.entry + (T.walls ? 1 : 0) + T.props.map(p => p.k).join(); })); return s.size > L.length * .3; })()`), 'ordinary towns vary (layout, orientation, walls, landmarks)');
ok(run(`W.locs.filter(l => l.kind !== 'dungeon' && l.kind !== 'oddity').every(l => { enterTownAt(l.id); const p = S.player, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw); for (let s = 0; s < 34; s += 1) if (extBlock(p.x + fx * s, p.z + fz * s, .5)) { console.log('blocked way in:', l.n, genTown(l).lay, s); return false; } return true; })`), 'arrival point outside every town is clear');
const BAD = /undefined|NaN|\[object|\{D\}/;
for (const rid of run(`Object.keys(COURT)`)) {
  run(`globalThis.R0 = '${rid}'; globalThis.cap = capitalOf(R0); G.quests = []; G.p.inv = G.p.inv.filter(i => i.k !== 'quest'); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + MIN_DAY * (clock().wd === 0 ? 2 : 1) + 12 * 60; if (clock().wd === 1) G.t += MIN_DAY;
    enterBuilding(cap.id, palaceIdx(cap)); globalThis.ruler = S.ents.find(e => e.role === 'ruler');`);
  ok(run(`!!ruler && GEN_NAME_OK(ruler)`.replace('GEN_NAME_OK(ruler)', `REGIONS[cap.reg].c === '${rid === 'winnemucca' ? 'human' : ''}' || !!REGIONS[cap.reg].c`)), `${rid}: ruler is in the palace (${run('ruler && ruler.n')})`);
  const txt = run(`walkText(talkTo(ruler))`);
  ok(txt.length > 400 && !BAD.test(txt), `${rid}: talk reads clean (${txt.length} chars)`);
  const D = run(`(() => { const d = talkTo(ruler), a = d.opts.find(o => o.n.startsWith('Ask about')); const d2 = a.f(); if (BAD.test(d2.text)) return 'BAD ' + d2.text; d2.opts[0].f(); const q = courtQuest(R0); return q ? q.kind + ' @ ' + W.locs[q.dun].n : 'no quest'; })()`.replace('BAD.test', '/undefined|NaN|\\{D\\}/.test'));
  ok(/^(fetch|slay|rescue) @ /.test(D), `${rid}: quest accepted (${D})`);
  run(`globalThis.q = courtQuest(R0); exitBuilding(); enterDungeon(q.dun);`);
  const got = run(`(() => {
    if (q.kind === 'fetch') { const pile = S.items.find(p => p.items.some(i => i.qid === q.id)); if (!pile) return 'no pile'; const it = pile.items.find(i => i.qid === q.id); pile.items.splice(pile.items.indexOf(it), 1); addItem(G.p, it); onTakeQuestItem(it);
      if (q.guard && !S.ents.some(e => e.boss === q.guard[1])) return 'no guard'; return q.got ? 'took ' + it.n : 'not got'; }
    if (q.kind === 'slay') { const b = S.ents.find(e => e.qid === q.id); if (!b) return 'no boss'; killEnt(b); return q.got ? 'killed ' + b.boss : 'not got'; }
    const c = S.ents.find(e => e.role === 'captive' && e.qid === q.id); if (!c) return 'no captive'; const d = talkTo(c); if (/undefined/.test(d.text)) return 'bad captive text'; d.opts[0].f(); return q.rescued ? 'freed ' + c.n : 'not freed'; })()`);
  ok(/^(took|killed|freed)/.test(got), `${rid}: dungeon has the target and it can be finished (${got})`);
  const g0 = run('G.p.gold'), n0 = run('G.p.inv.length');
  run(`enterBuilding(cap.id, palaceIdx(cap)); globalThis.ruler = S.ents.find(e => e.role === 'ruler');`);
  const end = run(`(() => { const d = talkTo(ruler); if (/undefined|NaN/.test(d.text)) return 'BAD ' + d.text; const r = d.opts[0].f(); return (r && r.text || '').slice(0, 60); })()`);
  ok(run(`q.state`) === 'done' && run('G.p.gold') > g0 && run('G.p.inv.length') >= n0, `${rid}: handed in, paid ${run('G.p.gold') - g0} + ${run(`itemName(G.p.inv[G.p.inv.length - 1])`)}`);
  ok(!run(`G.p.inv.some(i => i.qid === q.id)`), `${rid}: quest item taken back`);
  const after = run(`talkTo(ruler).text`); ok(!BAD.test(after) && after.length > 20, `${rid}: talks normally afterwards`);
}
run(`G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY; while (clock().wd !== 1) G.t += MIN_DAY; G.t += 12 * 60; enterBuilding(capitalOf('jackpot').id, palaceIdx(capitalOf('jackpot')));`);
ok(/MONDAY/.test(run(`talkTo(S.ents.find(e => e.role === 'ruler')).text`)), 'JB does not work Mondays');
ok(run(`G.mq.flags.hugh ? talkTo((enterBuilding(capitalOf('winnemucca').id, palaceIdx(capitalOf('winnemucca'))), S.ents.find(e => e.role === 'ruler'))).title === 'Duke Hugh' : true`), 'HU-MAN keeps the name you gave him');
ok(run(`talkTo((enterBuilding(capitalOf('vegas').id, palaceIdx(capitalOf('vegas'))), S.ents.find(e => e.role === 'ruler'))).title === 'Queen Linda'`), 'story rulers still talk through the main quest');
console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
