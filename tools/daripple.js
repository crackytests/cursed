// DEAD AIR ripples (deadair/ripple.js): parley, spare/kill outcomes, and how the world plays them back: rumours, recognition,
// people who come back, ruler follow-ups, capital moods, guild dues, the Mic going to a guild, the epilogue.
// usage: node tools/daripple.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'deadair'), store = {};
const ctx = { console, Math, Date, JSON, Set, Map, Uint8Array, Int8Array, Int16Array, Int32Array, Float32Array, Array, Object, String, Number, Error,
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } };
ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['rng.js', 'data.js', 'people.js', 'world.js', 'game.js', '../js/town-wandering.js', 'sim.js', 'quests.js', 'town.js', 'court.js', 'life.js', 'guilds.js', 'ripple.js', 'stories.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
const run = s => vm.runInContext('{;' + s + '\n}', ctx);
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
run(`globalThis.BAD = new RegExp('undefined|NaN|[{]D[}]|[[]object');
  genWorld(); newGame(newCharacter({ name: 'Ripple', race: 'basin', cls: CLASSES[1], attrs: { str: 60, int: 60, wil: 60, agi: 60, end: 60, per: 60, spd: 60, luk: 60 } })); G.p.gold = 5000;
  globalThis.noon = () => { G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + MIN_DAY * (clock().wd === 0 ? 2 : 1) + 12 * 60; if (clock().wd === 1) G.t += MIN_DAY; };
  globalThis.court = rid => { noon(); const c = capitalOf(rid); enterBuilding(c.id, palaceIdx(c)); return talkTo(S.ents.find(e => e.role === 'ruler')); };
  globalThis.take = rid => { const d = court(rid), a = d.opts.find(o => o.n.startsWith('Ask about')).f(); a.opts[0].f(); return courtQuest(rid); };
  globalThis.inDun = q => { exitBuilding(); enterDungeon(q.dun); return S.ents.find(e => e.qid === q.id || (q.guard && e.boss === q.guard[1])); };
  globalThis.handIn = rid => { const d = court(rid); return d.text; };`);

// ---------- parley, spare, kill ----------
run(`globalThis.q1 = take('winnemucca'); globalThis.b1 = inDun(q1); S.player.x = b1.x; S.player.z = b1.z + 5; S.player.y = b1.y; for (let i = 0; i < 20; i++) updateActors(.05);`);
ok(run(`b1.parley && !b1.aggro && LOG.some(l => /Focus groups prefer my jaw/.test(l.s))`), 'a named human boss stops and hails you instead of attacking');
const BAD = /undefined|NaN|\{D\}|\[object/;
const pt = run(`(() => { S.player.z = b1.z + 2.2; S.player.x = b1.x; S.player.yaw = 0; ACT = lookTarget(); EV.length = 0; activate(); return EV.some(e => e.t === 'talk' && e.e === b1) ? talkTo(b1).opts.map(o => o.n).join(' | ') : 'no talk'; })()`);
ok(/Etiquette.*Streetwise.*gold.*Draw steel/.test(pt), `E on them opens a parley: ${pt}`);
run(`G.p.gold = 5000; const d = talkTo(b1); d.opts.find(o => /gold/.test(o.n)).f();`);
ok(run(`q1.got && q1.how === 'bought' && !S.ents.includes(b1) && G.p.gold < 5000`), 'pay them off: they leave and the job counts');
const r1 = run(`(() => { const rep = G.p.rep[capitalOf('winnemucca').reg] || 0; globalThis.rep0 = rep; const d = court('winnemucca'); return d.opts[0].f().text; })()`); // HU-MAN asks for a name first; his reaction comes with it
ok(/didn't break him|backup/.test(r1) && run(`(G.p.rep[capitalOf('winnemucca').reg] || 0) >= rep0 + 3`) && !BAD.test(r1), 'the ruler reacts to how it was done, and your standing rises');
run(`globalThis.q2 = take('goldfield'); globalThis.b2 = inDun(q2); damageEnt(b2, 999, null, true);`);
ok(run(`b2.down > 0 && S.ents.includes(b2)`), 'beat a named boss: they go down');
const dt2 = run(`(() => { S.player.x = b2.x; S.player.z = b2.z + 1.5; S.player.yaw = 0; ACT = lookTarget(); EV.length = 0; activate(); const d = talkTo(b2); return d.opts.map(o => o.n).join(' | '); })()`);
ok(/Get out of here.*pockets.*Finish/.test(dt2), `and you decide: ${dt2}`);
run(`talkTo(b2).opts[1].f();`);
ok(run(`q2.got && q2.how === 'robbed'`), 'rob them and let them go: the job counts');
ok(/clean about it/.test(run(`handIn('goldfield')`)), 'Mr. White hears you were clean about it');
run(`globalThis.q3 = take('pyramid'); globalThis.b3 = inDun(q3); killEnt(b3); globalThis.g3 = G.p.gold;`);
const r3 = run(`handIn('pyramid')`);
ok(/bounty of \d+ gold/.test(r3) && run(`G.p.gold - g3`) > 350, `kill them: the reward plus a bounty (${run('G.p.gold - g3')} gold)`);
run(`G.p.skills.etiquette.v = 100; G.p.attrs.per = 100; globalThis.q4 = take('jackpot'); globalThis.b4 = inDun(q4); let tries = 0; while (S.ents.includes(b4) && tries++ < 20) { b4.tried = {}; b4.parley = 1; b4.aggro = false; talkTo(b4).opts[0].f(); }`);
ok(run(`!S.ents.includes(b4) && q4.how === 'talked'`), 'talk the Pan Handler down (Etiquette)');
run(`const pile = S.items.find(p => p.items.some(i => i.qid === q4.id)); const it = pile.items.find(i => i.qid === q4.id); pile.items.splice(pile.items.indexOf(it), 1); addItem(G.p, it); onTakeQuestItem(it);`);
ok(/second chances/.test(run(`handIn('jackpot')`)), 'the Pan comes home without a fight, and JB approves');

// ---------- the world plays it back ----------
ok(run(`G.deeds.map(d => d.k).join()`).includes('bought'), `the record: ${run("G.deeds.map(d => d.k + ':' + d.who).join(', ')")}`);
run(`G.t += 3 * MIN_DAY; noon(); const c = capitalOf('jackpot'); enterBuilding(c.id, genTown(c).blds.find(b => b.type === 'tavern').i); globalThis.ph = S.ents.find(e => e.role === 'returned'); globalThis.gp = G.p.gold;`);
ok(run(`ph && ph.n === 'The Pan Handler' && ph.spr === 'm_thug'`), 'days later, the Pan Handler is washing dishes in the Jackpot tavern (and looks like himself)');
const back1 = run(`talkTo(ph).text`), back2 = run(`talkTo(ph).text`);
ok(/dishes/.test(back1) && run(`G.p.gold - gp`) === 120 && back2 !== back1 && !/receive/.test(back2), 'he thanks you with the crew\'s stash, once; after that he just chats');
ok(run(`!(() => { const c = capitalOf('pyramid'); enterBuilding(c.id, genTown(c).blds.find(b => b.type === 'tavern').i); return S.ents.some(e => e.role === 'returned'); })()`), 'the dead don\'t come back');
run(`globalThis.n0 = G.p.inv.length; globalThis.f1 = court('jackpot').text; globalThis.f2 = court('jackpot').text;`);
ok(run(`/foil-wrapped/.test(f1) && !/foil-wrapped/.test(f2) && G.p.inv.length > n0`), 'go back to JB a few days on: a follow-up and a slice of the first lasagna (once)');
run(`noon(); enterTownAt(capitalOf('jackpot').id); LOG.length = 0; spawnTownsfolk();`);
ok(run(`LOG.some(l => /smells of lasagna/.test(l.s))`), 'walking into Jackpot: the town has changed its mood');
const rumors = run(`(() => { const out = new Set(); for (let i = 0; i < 200; i++) out.add(rumor({ look: i * 7 })); return [...out].filter(s => /Pan|lasagna|Earl|Winnemucca|stunt|Mr. White|denim/.test(s)).join(' || '); })()`);
ok(rumors.length > 0, `townsfolk pass on what you did: ${rumors.slice(0, 160)}...`);
const rec = run(`(() => { for (let i = 0; i < 40; i++) { const e = { id: 'x' + i, type: 'npc', role: 'commoner', look: 1000 + i * 13, n: 'Townie ' + i, x: S.player.x, z: S.player.z }; const d = commonTalk(e); if (/You're the one who/.test(d.text)) return d.text; } return null; })()`);
ok(!!rec && /brought the Founding Pan home|walk|talked|paid|ground/.test(rec), `strangers recognise you, and give you something: ${rec && rec.slice(0, 110)}`);
run(`G.deeds.push({ k: 'murder', who: 'Ned Pratt', loc: capitalOf('jackpot').id, reg: capitalOf('jackpot').reg, t: G.t }); G.recog = {};`);
const scared = run(`(() => { for (let i = 0; i < 40; i++) { const e = { id: 'y' + i, type: 'npc', role: 'commoner', look: 5000 + i * 13, n: 'Townie ' + i, x: S.player.x, z: S.player.z }; const d = commonTalk(e); if (/killed Ned Pratt/.test(d.text)) return hasGrudge(e); } return null; })()`);
ok(scared === true, 'a murder follows you too: people go pale and want nothing to do with you');

// ---------- guilds: dues, the Mic, the endings ----------
run(`noon(); const c = capitalOf('tonopah'), B = genTown(c).blds.find(b => b.type === 'bouncers'); G.p.guilds.bouncers = { rank: 5, rep: 60 }; G.dues = {}; enterBuilding(c.id, B.i); globalThis.kp = S.ents.find(e => e.role === 'keeper'); globalThis.gd = G.p.gold;`);
run(`talkTo(kp).opts.find(o => /dues/.test(o.n)).f();`);
ok(run(`G.p.gold - gd === 200 && !talkTo(kp).opts.some(o => /dues/.test(o.n))`), 'the head of a guild collects 200 gold a week in dues');
run(`G.mq.stage = 5;`);
const pitch = run(`talkTo(kp).opts.find(o => /Mic of Rhyolite/.test(o.n)).f().text`);
ok(/Door policy/.test(pitch), 'during the Mic hunt, your guild makes its pitch');
run(`G.mq.stage = 7; addItem(G.p, mkQuest('The Mic of Rhyolite', 'mq', 'It hums.')); G.deeds.push({ k: 'head', who: 'bouncers', reg: 0, t: G.t }); EV.length = 0; const d = talkTo(kp).opts.find(o => /Mic of Rhyolite/.test(o.n)).f(); d.opts[0].f();`);
ok(run(`G.ended === 'g_bouncers' && EV.some(e => e.t === 'ending' && e.id === 'g_bouncers')`), 'hand it over: the DOOR POLICY ending');
const slides = JSON.parse(run(`JSON.stringify(G.epi)`)), epi = slides.map(s => s[1]).join('\n');
ok(/Founding Pan every Sunday/.test(epi) && /washed dishes in Jackpot/.test(epi) && /Mr. White|denim/.test(epi) && /ramp at Pyramid rotted/.test(epi) && /Union Boss/.test(epi) && /lock their doors/.test(epi) && !BAD.test(epi), `the ending has a "what became of them" slide for everyone you met (${slides.length} slides)`);
const prompts = new Set([...fs.readFileSync(path.join(__dirname, 'dagen.js'), 'utf8').matchAll(/^  (ep_\w+):/gm)].map(m => m[1]));
ok(slides.every(([img]) => prompts.has(img)), `every slide has a painting: ${slides.map(s => s[0]).join(' ')}`);
const every = JSON.parse(run(`JSON.stringify([...Object.keys(RIPCOURT).flatMap(r => [courtSlide(r, {}), courtSlide(r, { hugh: 1, reelWatched: 1, pumpkinSanta: 1 })]), ...Object.values(EPKEY).flatMap(k => ['ep_' + k + '_s', 'ep_' + k + '_k']), ...Object.keys(RIPGUILD).flatMap(g => ['ep_head_' + g, 'ep_banned_' + g]), 'ep_murder', 'ep_ko'])`));
ok(every.every(k => prompts.has(k)) && Object.keys(run(`JSON.stringify(EPKEY)`) && JSON.parse(run(`JSON.stringify(EPKEY)`))).length === Object.keys(JSON.parse(run(`JSON.stringify(Object.keys(NAMED))`))).length, `all ${new Set(every).size} possible slides have prompts`);
ok(run(`ENDINGS.g_bouncers.s`).indexOf('WHAT BECAME') < 0, 'the ending text itself stays clean (the slides carry the epilogue)');
ok(run(`['g_studio', 'g_temple', 'g_bouncers', 'g_nightshift'].every(k => ENDINGS[k] && ENDINGS[k].s.length > 300)`), 'all four guild endings are written');
console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
