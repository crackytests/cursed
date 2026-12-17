// DEAD AIR guild stories (deadair/guilds.js): each guild's four jobs open by rank, play through end to end, pay a unique piece
// at the end, and the third job bans the rival guild for good. usage: node tools/daguildtest.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'deadair'), store = {};
const ctx = { console, Math, Date, JSON, Set, Map, Uint8Array, Int8Array, Int16Array, Int32Array, Float32Array, Array, Object, String, Number, Error,
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } };
ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['rng.js', 'data.js', 'people.js', 'world.js', 'game.js', '../js/town-wandering.js', 'sim.js', 'quests.js', 'town.js', 'court.js', 'life.js', 'guilds.js', 'ripple.js', 'stories.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
const run = s => vm.runInContext('{;' + s + '\n}', ctx);
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
const BAD = /undefined|NaN|\{D\}|\[object/;
run(`globalThis.fresh = () => { newGame(newCharacter({ name: 'Guild', race: 'basin', cls: CLASSES[1], attrs: { str: 60, int: 60, wil: 60, agi: 60, end: 60, per: 60, spd: 60, luk: 60 } })); G.p.gold = 5000; for (const s in G.p.skills) G.p.skills[s].v = 70; };
  globalThis.BAD = new RegExp('undefined|NaN|[{]D[}]|[[]object'); genWorld(); fresh(); globalThis.town = capitalOf('tonopah');
  globalThis.hall = gid => { const T = genTown(town), B = T.blds.find(b => b.type === GUILDS[gid].bld); G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + MIN_DAY + 20 * 60; enterBuilding(town.id, B.i); return S.ents.find(e => e.role === 'keeper'); };
  globalThis.opt = (d, re) => d.opts.find(o => re.test(o.n));
  globalThis.talkHall = gid => { const k = hall(gid); return talkTo(k); };
  // finish whatever the active story job is, the way a player would: walk in, take/kill/free, walk out
  globalThis.playJob = q => { exitBuilding(); enterDungeon(q.dun);
    if (q.kind === 'fetch') { const pile = S.items.find(p => p.items.some(i => i.qid === q.id)); if (!pile) return 'no pile'; const it = pile.items.find(i => i.qid === q.id); pile.items.splice(pile.items.indexOf(it), 1); addItem(G.p, it); onTakeQuestItem(it); if (q.guard && !S.ents.some(e => e.boss === q.guard[1])) return 'no guard'; return q.got ? 'took ' + it.n : 'not got'; }
    if (q.kind === 'slay') { const b = S.ents.find(e => e.qid === q.id); if (!b) return 'no boss'; killEnt(b); return q.got ? 'killed ' + b.boss : 'not got'; }
    const c = S.ents.find(e => e.role === 'captive' && e.qid === q.id); if (!c) return 'no captive'; talkTo(c).opts[0].f(); return q.rescued ? 'freed ' + c.n : 'not freed'; };`);

for (const [gid, rival] of [['studio', 'temple'], ['temple', 'studio'], ['bouncers', 'nightshift'], ['nightshift', 'bouncers']]) {
  run(`fresh(); globalThis.GID = '${gid}'; globalThis.RIV = '${rival}';`);
  // join the rival first, so the ban has something to take away
  run(`{ const d = talkHall(RIV); opt(d, /^Join/).f(); }`);
  ok(run(`!!G.p.guilds[RIV]`), `${gid}: (joined the rival, ${rival}, to have something to lose)`);
  run(`{ const d = talkHall(GID); opt(d, /^Join/).f(); }`);
  ok(run(`G.p.guilds[GID] && G.p.guilds[GID].rank === 0`), `${gid}: joined at the bottom`);
  ok(run(`/Guild business \\(from/.test(talkHall(GID).opts.map(o => o.n).join('|'))`), `${gid}: the first job is offered only from rank 1 (shown as locked)`);
  for (let i = 0; i < 4; i++) {
    run(`G.p.guilds[GID].rank = Math.max(G.p.guilds[GID].rank, ${i + 1});`);
    const ask = run(`(() => { const d = talkHall(GID), o = opt(d, /^Guild business:/); if (!o) return 'NO OPTION: ' + d.opts.map(o => o.n).join('|'); const a = o.f(); globalThis.A = a; return a.text; })()`);
    ok(!/^NO OPTION/.test(ask) && !BAD.test(ask) && ask.length > 80, `${gid} ${i + 1}: offered at rank ${i + 1}`);
    const warn = run(`A.opts[0].n`);
    ok(i === 2 ? new RegExp('lose the').test(warn) : !/lose the/.test(warn), `${gid} ${i + 1}: ${i === 2 ? 'the rival job warns you: "' + warn + '"' : 'no warning needed'}`);
    run(`A.opts[0].f(); globalThis.q = gsActive(GID);`);
    ok(run(`!!q && q.step === ${i} && !BAD.test(q.title)`), `${gid} ${i + 1}: accepted: ${run('q && q.title')}`);
    const got = run(`playJob(q)`);
    ok(/^(took|killed|freed)/.test(got), `${gid} ${i + 1}: the dungeon has it (${got})`);
    const g0 = run(`G.p.gold`);
    const done = run(`(() => { const d = talkHall(GID), o = opt(d, /^Report:/); if (!o) return 'NO REPORT'; return o.f().text; })()`);
    ok(done !== 'NO REPORT' && !BAD.test(done) && run(`q.state`) === 'done' && run(`G.p.gold`) > g0, `${gid} ${i + 1}: reported, paid ${run('G.p.gold') - g0}`);
    ok(!run(`G.p.inv.some(i => i.qid === q.id)`), `${gid} ${i + 1}: the quest item is handed over`);
    if (i === 2) {
      ok(run(`gsBanned(RIV) && !G.p.guilds[RIV]`), `${gid}: the ${rival} has thrown you out`);
      const banOpts = run(`talkHall(RIV).opts.map(o => o.n).join('|')`), banText = run(`talkHall(RIV).text`);
      ok(banOpts === 'Goodbye', `${gid}: and its hall turns you away: "${banText.slice(0, 70)}..."`);
    }
  }
  ok(run(`G.p.guilds[GID].rank === GUILDS[GID].ranks.length - 1`), `${gid}: made head of the guild (${run('GUILDS[GID].ranks[G.p.guilds[GID].rank]')})`);
  ok(run(`G.p.inv.some(i => i.title)`), `${gid}: unique reward: ${run(`itemName(G.p.inv.find(i => i.title))`)}`);
  ok(!run(`opt(talkHall(GID), /^Guild business/)`), `${gid}: nothing more to offer afterwards`);
}
// the pair is exclusive: once banned you cannot start the rival's story
run(`fresh(); { const d = talkHall('temple'); opt(d, /^Join/).f(); } gsBan('temple');`);
ok(run(`!opt(talkHall('temple'), /^(Join|Guild business)/)`), 'banned: the rival cannot be joined again');
run(`fresh(); { const d = talkHall('nightshift'); opt(d, /^Join/).f(); } G.p.guilds.nightshift.rank = 1; opt(talkHall('nightshift'), /^Guild business:/).f().opts[0].f(); gsBan('nightshift');`);
ok(run(`G.quests.filter(q => q.side === 'guild_nightshift').every(q => q.state === 'failed')`), 'banned mid-job: that guild\'s job is void');
console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
