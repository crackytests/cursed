'use strict';
// ================= KING OF WARDRAGON PASS (68k-X): the scenes =================
// The game itself is ../kdp/kdpsim.js + kdpevents.js + kdpmyth.js + kdpdata.js, shared untouched with the desktop version.
// reign() looks at the sim's state and stages whatever it says is happening, so a save made anywhere resumes in the right scene.
const DATA = KDP_DATA, MYTH = KDP_MYTH.HEROQUESTS, SAVE = 'kdpx_saves_v1';
const G = { sim: new KDP_SIM.KdpSim(), spot: 0, mapId: 'glassreach', seenSeason: null };
const S = () => G.sim.state, SK = DATA.SKILL_LABELS, moodOf = n => KDP_SIM.moodLabel(n.mood).text;
const signed = n => (n > 0 ? '+' : '') + n, plain = s => s.replace(/ \(Mythic Path\)| \(Improvise\)/g, '');
const pend = () => { const s = S(); return !s || s.ending || s.activeHQ || s.activeEvent || s.lastReport || G.quit; };

// ---------- saves ----------
const slots = () => fetchStore(SAVE) || {};
function save(key = 'auto') { const s = S(); if (!s) return; const st = slots(); st[key] = { savedAt: Date.now(), clanName: s.clanName, year: s.year, fame: s.fame, payload: G.sim.serialize() }; store(SAVE, st); }
function load(key) { const e = slots()[key]; if (!e) return false; try { G.sim = new KDP_SIM.KdpSim(); G.sim.deserialize(e.payload); fresh(); return true; } catch (x) { return false; } }
function fresh() { for (const k in SHOWN) delete SHOWN[k]; G.spot = 0; G.seenSeason = null; G.quit = 0; }

// ---------- actions: do it, show what changed ----------
const snap = () => Object.fromEntries(RES.map(([k]) => [k, S()[k]]).concat([['wardragon', S().wardragon]]));
function chips(before) { const N = { people: 'Folk', lancers: 'Lancers', steeds: 'Steeds', food: 'Food', goods: 'Goods', magic: 'Signal', clanMood: 'Mood', fame: 'Fame', wardragon: 'Wardragon Hum' };
  return Object.keys(N).filter(k => S()[k] !== before[k]).map(k => { const d = S()[k] - before[k]; return { text: `${signed(d)} ${N[k]}`, good: k === 'wardragon' ? d < 0 : d > 0 }; }); }
function act(fn, o = {}) { // fn: a sim call returning { ok, msg }
  const b = snap(), r = fn(); if (!r.ok) { sfx('bad'); toast(r.msg.replace(' — click End Season', '. Call the council to end the season'), 1); return r; }
  const s = S(); if (s.lastReport) Object.assign(s.lastReport, { chips: chips(b) }, o.report); else { sfx('ding'); toast(r.msg); }
  save(); return r;
}
const spent = () => S().actionsLeft <= 0;
const noAct = 'Both of this season\'s actions are spent. End the season.';
const gate = (...tests) => { const f = [[spent(), noAct], ...tests].find(t => t[0]); return f ? { dis: 1, why: f[1] } : {}; };

// ---------- the reign ----------
async function reign() {
  for (;;) { const s = S(); if (!s || G.quit) return; V.bar = 1; V.low = 0; V.chips = V.over = V.top = V.tick = null;
    if (s.ending) return ending();
    if (s.activeHQ) await heroquest();
    else if (s.activeEvent) await council();
    else if (s.lastReport) { await report(s.lastReport); s.lastReport = null; save(); }
    else if (s.season === 4) await deadAir();
    else await hold(); }
}

// ---------- the hold: seven places and a season to end ----------
const SPOTS = [
  { x: 223, y: 196, t: 'COUNCIL HALL', go: ring, info: s => `The seven who advise you. Seat them, change your chief, or call the clans together. ${s.tribe.formed ? 'The ' + s.tribe.name + ' stands.' : 'No tribe has been founded yet.'}` },
  { x: 377, y: 122, t: 'SIGNAL BEACON', go: shrines, info: () => 'Shrines, blessings and the old myths. Walk one, once a year, and bring its power home.' },
  { x: 517, y: 252, t: 'SCRIPTORIUM', go: library, info: () => 'The clan saga, the myth library, and how far you are from the crown.' },
  { x: 695, y: 226, t: 'THE GATE', go: passMap, info: () => 'The Pass. Envoys, caravans, treaties and expeditions all leave from here.' },
  { x: 631, y: 344, t: 'CHROME CORRALS', go: corrals, info: s => `${s.lancers} lancers${s.ridden ? ` (${G.sim.lancersReady()} rested)` : ''} and ${s.steeds} steeds. Plan a raid, or outfit more riders.` },
  { x: 318, y: 330, t: 'WORKSHOPS', go: works, info: () => 'Raise new buildings for the hold. Each one takes an action and a pile of Goods.' },
  { x: 74, y: 246, t: 'TERRACES', go: labour, info: s => larder(s) + ' Decide who farms, who salvages, who keeps watch. Changing the work is free.' },
  { x: 690, y: 464, t: 'END' }];
// food left after eating through to the next harvest, at today's numbers
const larder = s => { let need = 0; for (let i = s.season; i !== 2 && i < 8; i = (i + 1) % 4) need += G.sim.foodNeed(DATA.SEASONS[i].id) - G.sim.forage(DATA.SEASONS[i].id);
  return s.season === 2 ? 'The harvest comes in this season.' : s.food >= need ? `We hold ${s.food} Food. It should last to the harvest.` : `We hold ${s.food} Food and need ${need} before the harvest. We will go hungry.`; };
const seasonBg = () => { const id = DATA.SEASONS[S().season].id; bg('hold_' + id, { weather: id }); };
async function hold() {
  const s = S(), seas = DATA.SEASONS[s.season]; bust(null); V.low = 1; seasonBg(); music(seas.id === 'frost' ? 'frost' : 'hold');
  const tag = s.year + seas.id; if (G.seenSeason !== tag) { G.seenSeason = tag; sfx('season'); await card('YEAR ' + s.year, seas.name.toUpperCase(), 1); if (s.year === 1 && s.season === 0 && !s.flags.kx_hello) { s.flags.kx_hello = 1; await hello(); } }
  let done = null;
  V.over = () => SPOTS.forEach((p, k) => { if (p.t === 'END') return; const on = k === G.spot, w = txw(p.t, 'S') + 16, x = clamp(p.x - w / 2, 4, W - w - 4), y = p.y - (on ? 6 + Math.abs(Math.sin(frame * .08)) * 5 : 0);
    rectF(x, y - 10, w, 20, on ? C.gold : C.ink); rectF(x + 1, y - 9, w - 2, 18, on ? C.sel : C.navy); tx(p.t, x + 8, y - 8, on ? WHITE : C.gold, 'S'); if (on) for (let j = 0; j < 8; j++) rectF(p.x - 7 + j, y + 10 + j, 15 - j * 2, 1, C.gold); });
  V.top = () => { const on = G.spot === 7, t = s.seasonEventDone ? 'END SEASON' : 'CALL COUNCIL', u = s.actionsLeft ? s.actionsLeft + ' action' + (s.actionsLeft > 1 ? 's' : '') + ' left' : 'actions spent';
    rectF(588, 432, 162, 64, on ? C.gold : C.gold2); rectF(590, 434, 158, 60, on ? C.sel : C.navy); tx(t, 669 - txw(t) / 2, 440, on ? WHITE : C.gold); tx(u, 669 - txw(u, 'S') / 2, 468, on ? C.txt : C.dim, 'S'); };
  const show = () => { const p = SPOTS[G.spot]; T = { lines: wrapF(p.t === 'END' ? (s.seasonEventDone ? `The council has met. End the ${seas.name} and let the work of the hold run its course.` : 'A matter waits for the council. Hear it, then finish what you like before the season ends.') : p.info(s), 540).slice(0, 3), n: 1e4, total: 0, name: null }; };
  show(); await nextFrame();
  while (!done) {
    const d = dirs(); if (d) { const n = steer(SPOTS, G.spot, d[0], d[1]); if (n !== G.spot) { G.spot = n; sfx('move'); show(); } }
    let pick = pressed.a; if (MOUSE.mv || MOUSE.click) { const k = SPOTS.findIndex(p => p.t === 'END' ? hit(588, 432, 162, 64) : hit(p.x - 60, p.y - 24, 120, 46)); if (k >= 0) { if (k !== G.spot) { G.spot = k; sfx('move'); show(); } if (MOUSE.click) pick = true; } }
    if (pressed.b || MOUSE.rclick) { sfx('ok'); V.over = V.top = null; await system(); return; }
    if (pick) { sfx('ok'); V.over = V.top = null; T = null; if (G.spot === 7) await endSeason(); else { V.low = 0; await SPOTS[G.spot].go(); } return; }
    await nextFrame(); }
}
async function hello() {
  const s = S(), c = s.ring[0]; V.low = 0;
  await say(`Chief of ${s.clanName}. The beacon is lit and the ribs are quiet. Here is how we live now.`, c);
  await say('Each season gives you two actions. Then the council meets, the season turns, and in the fifth season, Dead-Air, we share out our Signal for the year.', c);
  await say('To wear the crown of the Pass: a tribe of four clans, three myths walked, two hundred and fifty Fame. And let that thing in the northern Trench go on sleeping.', c);
  bust(null); V.low = 1; }
async function endSeason() {
  const s = S(), sim = G.sim; if (s.seasonEventDone && s.actionsLeft > 0) { V.low = 1; hint(`You still have ${s.actionsLeft} action${s.actionsLeft > 1 ? 's' : ''} this season.`); if (!(await yes('END THE SEASON', 'NOT YET'))) return; }
  const b = snap(), r = sim.endSeason(); if (!r.ok) { sfx('bad'); toast(r.msg, 1); return; }
  save(); if (r.eventTriggered || s.ending) return;
  V.low = 0; sfx('page'); if (s.lastReport) s.lastReport.raid = 1;
  V.chips = chips(b); V.chipT = 0; await say(r.seasonSummary.filter(l => !/^(DEFENSE|RAIDED)/.test(l)).join('\n')); V.chips = null; save();
}
async function system() {
  V.low = 1; const i = await menu([{ t: 'SAVE', info: 'Write the saga down in one of three folios. The game also saves by itself.' }, { t: 'LOAD', info: 'Open an earlier folio.' }, { t: 'HOW TO RULE', info: 'The rules, short.' },
    { t: 'TEXT SPEED', get: () => ['CALM', 'BRISK', 'INSTANT'][OPT.speed], step: d => { OPT.speed = (OPT.speed + d + 3) % 3; store('kdpx_opt', OPT); }, info: 'How fast people talk.' },
    { t: 'SOUND', get: () => OPT.mute ? 'OFF' : 'ON', step: () => { OPT.mute ^= 1; store('kdpx_opt', OPT); volume(); }, info: 'Music and effects.' }, { t: 'QUIT TO TITLE', info: 'The saga is saved first.' }], { cap: 'PAUSE', x: 234, y: 96, w: 300 });
  if (i === 0) await folio(1); if (i === 1 && await folio(0)) return; if (i === 2) await guide(); if (i === 5) { save(); G.quit = 1; } }
function volume() { if (AC) master.gain.value = OPT.mute ? 0 : .55; }
async function folio(writing) {
  const st = slots(), keys = writing ? ['slot1', 'slot2', 'slot3'] : ['auto', 'slot1', 'slot2', 'slot3'], N = { auto: 'AUTOSAVE', slot1: 'FOLIO I', slot2: 'FOLIO II', slot3: 'FOLIO III' };
  const i = await menu(keys.map(k => ({ t: N[k], r: st[k] ? `${st[k].clanName}, Year ${st[k].year}` : 'empty', dis: !writing && !st[k], why: 'That folio is empty.', info: st[k] ? `Fame ${st[k].fame}. Written ${new Date(st[k].savedAt).toLocaleString()}.` : 'Nothing written here yet.' })), { cap: writing ? 'SAVE' : 'LOAD', x: 150, y: 110, w: 470 });
  if (i < 0) return false; if (!writing) { if (load(keys[i])) return true; sfx('bad'); toast('That folio could not be read.', 1); return false; }
  if (st[keys[i]] && !(await yes('WRITE OVER IT', 'KEEP IT'))) return false; save(keys[i]); sfx('ding'); toast('Written down.'); return true; }
async function guide() { V.low = 0;
  for (const t of ['A year has four working seasons and one sacred one. You get two actions in each working season: build, trade, raid, explore, treat with a clan, honour a shrine, or walk a myth.',
    'Every season the council meets over some new trouble. Look left and right to hear all seven of your ring. The gold star marks whoever knows the subject best. They do not always agree, and the expert is not always right.',
    'Myths have an old, true way of being walked, and guessing rarely finds it. The library in the Scriptorium tells you how each story goes. Choose what the story chose. You may walk one a year, and each gives a lasting power.',
    'For the crown: found a tribe and bring it to four clans, walk three myths, reach 250 Fame, and keep the Wardragon\'s hum under 78.',
    'The Pass will not wait for you. Folk and steeds eat every season, some harvests fail, and hoards rot in Frost. Rivals grow stronger each year, and a clan you have raided will be ready next time.']) await say(t); }

// ---------- terraces, workshops, corrals ----------
async function labour() {
  const s = S(), dial = (k, t, info) => ({ t, get: () => s.work[k] + '%', bar: () => s.work[k] / 80, step: d => { s.work = G.sim.setWorkAllocation({ ...s.work, [k]: s.work[k] + d * 5 }, k); }, info });
  await menu([dial('food', 'FARMING', 'Feeds the hold. The big harvest comes in Salvage Season, so farm hard before it.'), dial('goods', 'SALVAGE', 'Goods every season, for building, gifts and offerings.'), dial('patrol', 'WATCH', 'Guards on the canyon rim. They count when someone raids you.'), dial('build', 'HERDS', 'Tends the chrome steeds, so the herd grows faster in Static and Signal seasons.'), { t: 'DONE', info: 'Back to the hold.' }], { cap: 'WHO DOES WHAT', w: 460 }); save(); }
async function works() {
  let at = 0; while (!pend()) { const s = S(), L = Object.values(s.structures), cost = st => G.sim.hasBlessing('bl_masonry') ? Math.round(st.cost * .8) : st.cost;
    at = await menu(L.map(st => st.built ? { t: st.name, r: 'BUILT', rc: C.grn, info: `${st.effect} Costs ${st.upkeep} Goods a season to keep.`, dis: 1, why: 'Already standing.' } : { t: st.name, r: cost(st) + ' GOODS', info: `${st.effect} Costs ${st.upkeep} Goods a season to keep.`, ...gate([s.goods < cost(st), `That needs ${cost(st)} Goods. You have ${s.goods}.`]) }), { cap: 'RAISE A BUILDING', w: 460, start: at });
    if (at < 0) return; act(() => G.sim.buildStructure(L[at].id)); } }
async function corrals() {
  while (!pend()) { const s = S(); const i = await menu([{ t: 'PLAN A RAID', info: 'Pick a clan, a captain and a plan. Raids win steeds, Goods and Fame, and enemies.', ...gate() }, { t: 'OUTFIT 5 LANCERS', r: '15 GOODS', info: `You have ${s.lancers}. Each needs a steed from the corral.`, ...gate([s.goods < 15, 'That needs 15 Goods.']) }], { cap: 'CHROME CORRALS', w: 380 });
    if (i < 0) return; if (i === 1) act(() => G.sim.trainLancers(5)); else await planRaid(); } }
const KINDS = [['cattle', 'STEED RAID', 'Quick and light. The defenders are at their weakest.'], ['skirmish', 'SALVAGE RAID', 'A straight fight for whatever is in the sheds.'], ['battle', 'FULL BATTLE', 'Their whole strength against yours. Most Fame, most hatred, and it stirs the Wardragon.']];
const MOVES = [['charge', 'CHARGE', 'Hits hardest and bleeds hardest.'], ['ambush', 'AMBUSH', 'Strong, and it spares your riders.'], ['maneuver', 'MANEUVER', 'Steady: a little stronger, a little safer.'], ['skirmish', 'SKIRMISH', 'Few losses, but a softer blow.'], ['parley', 'PROBE', 'Mostly talk. Hardly anyone dies, and you will probably lose.']];
const AIMS = [['steeds', 'THEIR STEEDS', 'Drive the herd home.'], ['goods', 'THEIR GOODS', 'Empty the stores. (A steed raid always goes for the herd.)'], ['casualties', 'THEIR STRENGTH', 'Break their fighters, so they are weaker from now on.']];
async function planRaid(target) {
  const s = S(), rested = G.sim.lancersReady(), ids = Object.keys(s.neighbors), lead = G.sim.ringNobles().slice().sort((a, b) => b.stats.war - a.stats.war), maxF = Math.floor(s.people * .35), maxM = Math.min(3, s.magic);
  const c = { t: Math.max(0, ids.indexOf(target || ids.slice().sort((a, b) => s.neighbors[a].mood - s.neighbors[b].mood)[0])), k: 0, m: 1, o: 0, c: 0, l: Math.min(rested, Math.max(10, Math.round(rested * .7))), f: Math.floor(s.people * .2), g: 0 };
  const cyc = (k, L) => d => { c[k] = (c[k] + d + L.length) % L.length; }, num = (k, hi, by) => d => { c[k] = clamp(c[k] + d * by, 0, hi); };
  const foe = () => s.neighbors[ids[c.t]], plan = () => ({ targetId: ids[c.t], kind: KINDS[c.k][0], lancers: c.l, foot: c.f, commanderId: lead[c.c].id, magic: c.g, maneuver: MOVES[c.m][0], objective: AIMS[c.o][0] });
  bg('field'); bust(lead[0].id);
  for (;;) { const i = await menu([
    { t: 'AGAINST', get: () => foe().name, step: cyc('t', ids), info: () => `${foe().name}: ${moodOf(foe())}, strength ${foe().strength}. ${foe().desc}` },
    { t: 'KIND', get: () => KINDS[c.k][1], step: cyc('k', KINDS), info: () => KINDS[c.k][2] }, { t: 'CAPTAIN', get: () => lead[c.c].name, step: d => { cyc('c', lead)(d); bust(lead[c.c].id); }, info: () => `${lead[c.c].name}, ${lead[c.c].role}. Combat ${lead[c.c].stats.war} of 5. "${lead[c.c].motto}"` },
    { t: 'LANCERS', get: () => c.l, bar: () => c.l / Math.max(1, rested), step: num('l', rested, 2), info: () => `${c.l} of ${rested} rested lancers. Whoever rides cannot guard the hold this season.` }, { t: 'FOOT', get: () => c.f, bar: () => c.f / maxF, step: num('f', maxF, 4), info: () => `${c.f} of ${maxF} who can be spared from the terraces.` },
    { t: 'SIGNAL', get: () => c.g, step: num('g', maxM, 1), info: () => `Burn Signal for luck and terror. You hold ${s.magic}.` }, { t: 'OPENING', get: () => MOVES[c.m][1], step: cyc('m', MOVES), info: () => MOVES[c.m][2] }, { t: 'TAKE', get: () => AIMS[c.o][1], step: cyc('o', AIMS), info: () => AIMS[c.o][2] },
    { t: 'SOUND THE HORNS', r: '', col: C.gold, info: () => { const o = G.sim.raidOdds(plan()), q = o.ours / o.theirs; return `Our force: about ${Math.round(o.ours)}. Theirs: about ${Math.round(o.theirs)}${foe().guard > .1 ? ', and they are on guard' : ''}. ${q > 1.35 ? 'Your captain likes these odds.' : q > .95 ? 'It could go either way.' : 'Your captain is very quiet.'}`; } }], { cap: 'THE RAID', w: 452, y: 50 });
    if (i < 0) { bust(null); seasonBg(); return; }
    if (c.l + c.f < 10) { sfx('bad'); toast('Send at least ten.', 1); continue; }
    const cfg = plan();
    act(() => G.sim.launchRaid(cfg), { report: { cfg } }); return; }
}

// ---------- what came of it ----------
async function report(r) {
  const s = S(), ch = r.chips || []; T = null;
  if (r.kind === 'battle') return battle({ foe: r.cfg ? r.cfg.targetId : 'ironmane', win: r.win, lancers: r.cfg ? r.cfg.lancers : 16, foot: r.cfg ? r.cfg.foot : 16, lost: r.stats.lLoss + r.stats.pLoss, phases: r.phases, chips: ch });
  if (r.kind === 'defense' || r.kind === 'raid') { const f = Object.values(s.neighbors).find(n => r.title.toUpperCase().includes(n.name.toUpperCase())); await wait(10); sfx('horn'); await card('RIDERS ON THE CANYON RIM', 'WE ARE RAIDED', 1);
    return battle({ foe: f ? f.id : 'ironmane', win: r.kind === 'defense', lancers: s.lancers, foot: Math.round(s.work.patrol * 1.4), lost: r.kind === 'defense' ? 0 : 4, phases: [`${f ? f.name : 'Raiders'} come down on ${s.clanName} out of the dust.`, r.text], chips: ch, head: 'THE HOLD', lossWord: 'THEY GOT AWAY' }); }
  bg(r.pic || keyOf(r.img)); music('hold'); bust(null); if (r.kind !== 'diplomacy' || /barred|laughed/.test(r.text)) sfx(r.ok === false || /barred|laughed|fell one/.test(r.text) ? 'lose' : 'win'); else sfx('ding');
  await wait(24); V.chips = ch; V.chipT = 0; await card(r.kind === 'explore' ? 'THE EXPEDITION RETURNS' : r.kind === 'moot' ? 'THE CLANS GATHER' : 'WORD FROM THE ROAD', fitF(r.title.replace(/^(Expedition|Envoy to|TRIBE FORMED):? ?/, ''), 720, 'L')); await say(r.text); V.chips = null; }

// ---------- the map of the Pass ----------
async function passMap() {
  const px = o => o.x * .768, py = o => 34 + o.y * .683;
  while (!pend()) { const s = S(); V.low = 1; bg('pass_map'); bust(null);
    const pins = Object.values(s.neighbors).map(n => ({ n, id: n.id, x: px(n), y: py(n) })).concat(Object.values(s.sites).map(n => ({ n, site: 1, id: n.id, x: px(n), y: py(n) }))); let i = Math.max(0, pins.findIndex(p => p.id === G.mapId)); const home = { x: px(DATA.HOME_COORD), y: py(DATA.HOME_COORD) };
    V.over = () => {
      for (const p of pins) if (!p.site && (p.n.tradeRoute || p.n.inTribe)) { const n = Math.hypot(p.x - home.x, p.y - home.y); for (let k = 0; k < n; k += 7) { const f = (k + frame * .4 % 7) / n; rectF(home.x + (p.x - home.x) * f - 1, home.y + (p.y - home.y) * f - 1, 4, 3, p.n.inTribe ? C.cyan : C.gold); } }
      const disc = (x, y, r, c, e) => { for (let j = -r; j <= r; j++) { const w = Math.sqrt(r * r - j * j) * 1.12; rectF(x - w, y + j, w * 2, 1, e); if (Math.abs(j) < r - 2) { const q = Math.sqrt((r - 2) ** 2 - j * j) * 1.12; rectF(x - q, y + j, q * 2, 1, c); } } };
      const label = (t, x, y, c) => { const w = txw(t, 'S') + 10; x = clamp(x - w / 2, 2, W - w - 2); rectF(x, y, w, 16, C.ink); tx(t, x + 5, y, c, 'S'); };
      disc(home.x, home.y, 15, hex('#cc5533'), C.gold); raw(s.emblem, home.x - txw(s.emblem) / 2, home.y - 13, WHITE, 'M'); label(s.clanName, home.x, home.y + 17, C.gold);
      pins.forEach((p, k) => { const on = k === i, x = p.x, y = p.y; if (p.site) { const d = p.n.status === 'surveyed', r = on ? 13 : 10; for (let j = -r; j <= r; j++) rectF(x - (r - Math.abs(j)), y + j, (r - Math.abs(j)) * 2 + 1, 1, Math.abs(j) > r - 2 ? C.gold : d ? hex('#447755') : C.navy); raw('?', x - 4, y - 8, d ? C.ink : C.gold, 'S'); }
        else { const e = p.n.inTribe ? C.cyan : p.n.mood <= -20 ? C.red : p.n.mood >= 35 ? C.grn : C.txt; disc(x, y, on ? 16 : 13, hex(p.n.color), e); raw(p.n.banner, x - txw(p.n.banner) / 2, y - 13, WHITE, 'M'); }
        if (on) { const r = 21 + Math.sin(frame * .12) * 3 | 0; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { rectF(x + a * r - (a > 0 ? 7 : 0), y + b * r, 8, 2, WHITE); rectF(x + a * r, y + b * r - (b > 0 ? 7 : 0), 2, 8, WHITE); } } });
      pins.forEach((p, k) => { if (!p.site || k === i) label(p.n.name, p.x, p.y + 18, k === i ? WHITE : p.n.mood <= -20 ? C.red : C.txt); }); };
    const show = () => { const p = pins[i], n = p.n; G.mapId = p.id; T = { n: 1e4, total: 0, name: n.name, lines: p.site ? wrapF(n.desc, 710).slice(0, 2).concat(n.status === 'surveyed' ? 'Mapped.' : `Unexplored. Danger ${n.difficulty} of 5.`) : [`${n.region}.   ${moodOf(n)} (${n.mood})${n.feud ? '.   AT FEUD' : ''}`, `Strength ${n.strength}.   Wealth ${n.wealth}.   Owes us ${n.favors} favour${n.favors === 1 ? '' : 's'}.`, `${n.traits.join(', ')}.${n.tradeRoute ? '   Trade route open.' : ''}${n.inTribe ? '   One of our tribe.' : ''}`] }; };
    show(); await nextFrame(); let go = 0;
    while (!go) { const d = dirs(); if (d) { const k = steer(pins, i, d[0], d[1]); if (k !== i) { i = k; sfx('move'); show(); } } if (MOUSE.wheel) { i = (i + MOUSE.wheel + pins.length) % pins.length; show(); }
      if (MOUSE.mv || MOUSE.click) { const k = pins.findIndex(p => Math.hypot(MOUSE.x - p.x, MOUSE.y - p.y) < 18); if (k >= 0) { if (k !== i) { i = k; sfx('move'); show(); } if (MOUSE.click) go = 1; } }
      if (pressed.a) go = 1; if (pressed.b || MOUSE.rclick) { sfx('tick'); V.over = null; return; } await nextFrame(); }
    sfx('ok'); if (pins[i].site) await siteMenu(pins[i].n); else await clanMenu(pins[i].n, pins[i].x < W / 2); }
}
async function siteMenu(st) {
  if (st.status === 'surveyed') { V.over = null; V.low = 0; bg(keyOf(st.img)); await say(st.rewards.lore); return; }
  V.over = null; V.low = 0; bg(keyOf(st.img)); const L = G.sim.ringNobles().slice().sort((a, b) => Math.max(b.stats.lore, b.stats.craft, b.stats.war) - Math.max(a.stats.lore, a.stats.craft, a.stats.war));
  const i = await menu(L.map(n => ({ t: n.name, r: String(Math.max(n.stats.lore, n.stats.craft, n.stats.war)), info: `${n.role}. Lore ${n.stats.lore}, Craft ${n.stats.craft}, Combat ${n.stats.war}: the best of the three is what counts. Danger here is ${st.difficulty}.`, ...gate() })), { cap: 'WHO LEADS THEM?', w: 330, on: k => bust(L[k].id) });
  if (i >= 0) act(() => G.sim.exploreSite(st.id, L[i].id)); }
async function clanMenu(n, left) {
  const s = S(), send = (m, amt, pic) => () => act(() => G.sim.sendEnvoy(n.id, m, amt), { report: { pic } }), poor = g => [s.goods < g, `That needs ${g} Goods. You have ${s.goods}.`];
  const L = [
    [{ t: 'SEND A CARAVAN', r: '+GOODS', info: 'Trade for a season. Profit depends on your best bargainer.', ...gate() }, send('caravan', 0, 'ev_trade')],
    [{ t: 'MODEST GIFT', r: '15 GOODS', info: 'A polite present. They will like us somewhat better.', ...gate(poor(15)) }, send('gift', 15)], [{ t: 'LAVISH GIFT', r: '25 GOODS', info: 'They will like us a good deal better, and owe us a favour.', ...gate(poor(25)) }, send('gift', 25, 'ev_feast')],
    !n.tradeRoute && [{ t: 'OPEN A TRADE ROUTE', r: '18 GOODS', info: 'Goods every season from now on. They must be at 10 or better.', ...gate([n.mood < 10, `They are at ${n.mood}. They will sign at 10.`], poor(18)) }, send('route', 0, 'ev_trade')],
    [{ t: 'CALL IN A FAVOUR', r: String(n.favors), info: 'They send 45 Food and 20 Goods, and the debt is paid.', ...gate([n.favors <= 0, 'They owe us nothing.']) }, send('favor', 0, 'ev_harvest')],
    [{ t: 'SWEAR ALLIANCE', info: 'Fame, a favour, and a firm friend. They must be Friendly (35).', ...gate([n.mood < 35, `They are at ${n.mood}. They will swear at 35.`]) }, send('ally')],
    s.tribe.formed && !n.inTribe && [{ t: 'INVITE TO THE TRIBE', col: C.gold, info: `Bring them into the ${s.tribe.name}. They must be at 40.`, ...gate([n.mood < 40, `They are at ${n.mood}. They will join at 40.`]) }, () => act(() => G.sim.inviteToTribe(n.id))],
    (n.feud || n.mood < 0) && [{ t: 'SETTLE THE FEUD', r: '22 GOODS', info: 'Pay for the dead and close the matter.', ...gate(poor(22)) }, send('feud')],
    [{ t: 'DEMAND TRIBUTE', info: 'Goods now, resentment later. If they are not afraid of us, they will laugh.', ...gate() }, send('tribute', 0, 'ev_raid')], [{ t: 'RAID THEM', col: C.red, info: `Their strength is ${n.strength}.`, ...gate() }, async () => { V.over = null; V.low = 0; await planRaid(n.id); }],
    [{ t: 'WHO ARE THEY?', info: 'Ask your lawspeakers.' }, async () => { V.low = 0; await say(n.desc, G.sim.ringLeaderFor('lore').id); bust(null); }]].filter(Boolean);
  const i = await menu(L.map(l => l[0]), { cap: n.name, w: 376, x: left ? 378 : 14, y: 50 }); if (i >= 0) { V.over = L[i][0].t === 'WHO ARE THEY?' ? V.over : null; await L[i][1](); } }

// ---------- the council hall ----------
const stats = (n, x, y) => { win(x, y, 176, 162); DATA.SKILL_KEYS.forEach((k, i) => { const v = n.stats[k], yy = y + 12 + i * 23; tx(SK[k], x + 12, yy + 3, C.dim, 'S'); for (let j = 0; j < 5; j++) rectF(x + 100 + j * 13, yy + 5, 10, 11, j < v ? (v >= 4 ? C.gold : C.cyan) : C.ink); }); };
const about = n => `${n.role}, ${n.age}. Follows ${DATA.CULTS[n.patron].name.replace(/\.$/, '')}.${n.wounded ? ' WOUNDED.' : ''}${n.hqDone ? ` Has walked ${n.hqDone} myth${n.hqDone > 1 ? 's' : ''}.` : ''} "${n.motto}"`;
async function ring() {
  while (!pend()) { const s = S(), k = G.sim.getKingshipStatus(); bg('council'); music('council'); bust(null); V.over = null;
    const i = await menu([{ t: 'THE RING OF SEVEN', info: 'See who sits, change who sits, or name another chief. Free.' },
      s.tribe.formed ? { t: 'THE ' + s.tribe.name.toUpperCase(), r: `${k.tribeCount} CLANS`, info: `${s.tribe.members.map(id => s.neighbors[id].name).join(', ')}. Invite more from the map.`, dis: 1, why: 'The tribe is already founded.' } : { t: 'CALL A TRIBAL MOOT', info: `Found a tribe. You need three Friendly clans (you have ${k.friendlyCount}) and 55 Fame (you have ${s.fame}).`, ...gate([!k.canFormTribe, `Friendly clans: ${k.friendlyCount} of 3. Fame: ${s.fame} of 55.`]) },
      { t: 'CLAIM THE CROWN', col: C.gold, info: `Tribe ${k.tribeFormed ? k.tribeCount : 0} of 4 clans. Myths ${k.heroquests} of 3. Fame ${k.fame} of 250. Wardragon hum ${k.wardragon}, must be under 78.`, dis: !k.canClaimCrown, why: 'Not yet, Chief. The Scriptorium keeps the count.' }], { cap: 'COUNCIL HALL', w: 390 });
    if (i < 0) return; if (i === 0) await seats(); if (i === 1) act(() => G.sim.callTribalMoot()); if (i === 2 && await yes('TAKE THE CROWN', 'WAIT')) { G.sim.claimCrown(); save(); } } }
async function seats() {
  let at = 0; for (;;) { const s = S(), L = s.ring.map(id => s.nobles[id]); let cur = L[at] || L[0]; const show = A => { V.over = () => stats(cur, 292, 54); return i => { cur = A[i]; bust(cur.id); }; };
    at = await menu(L.map((n, i) => ({ t: (i ? '' : '♛ ') + n.name, info: about(n), col: n.wounded ? C.red : undefined })), { cap: 'THE RING', w: 270, start: Math.max(0, at), on: show(L) }); if (at < 0) { V.over = null; return; }
    const n = L[at], j = await menu([{ t: 'MAKE CHIEF', info: `${n.name} would speak for the clan.`, dis: !at, why: 'Already chief.' }, { t: 'GIVE THE SEAT AWAY', info: 'Choose somebody else from the hold.' }, { t: 'LISTEN', info: 'Hear them out.' }], { x: 292, y: 232, w: 250 });
    if (j === 0) { act(() => G.sim.setChief(n.id)); at = 0; } if (j === 2) await say(n.bio + '\n"' + n.motto + '"', n.id);
    if (j === 1) { const R = Object.values(s.nobles).filter(x => !x.dead && !s.ring.includes(x.id)), k = await menu(R.map(x => ({ t: x.name, info: about(x), col: x.wounded ? C.red : undefined })), { cap: 'WAITING', w: 270, on: show(R) }); if (k >= 0) act(() => G.sim.appointToRing(at, R[k].id)); } } }

// ---------- the season's trouble, and seven opinions ----------
async function council() {
  const s = S(), sim = G.sim, ev = s.activeEvent, pic = keyOf(ev.img); bust(null); V.over = null; T = null;
  if (!ev.resolved) {
    bg(pic); music('council'); sfx('page'); await wait(26); await card(ev.category.toUpperCase(), fitF(ev.title, 720, 'L')); await say(ev.prompt); bg('council');
    const R = sim.ringNobles(), votes = ev.choices.map(c => R.filter(n => ev.advice[n.id] && ev.advice[n.id].recommendIdx === c.idx).length); let a = Math.max(0, R.findIndex(n => n.id === ev.expertId)), c = 0;
    let f = 'M', lh = 21, rows; const lay = () => { rows = ev.choices.map(ch => wrapF(ch.label, 384, f)); return rows.reduce((h, r) => h + r.length * lh + 6, 0) + 14; }; let hh = lay(); if (hh > 246) { f = 'S'; lh = 16; hh = lay(); }
    const adv = () => ev.advice[R[a].id] || { text: 'You decide, Chief.', recommendIdx: -1 }, speak = () => { bust(R[a].id); put(adv().text, R[a].id); if (R[a].id === ev.expertId) T.name += ' ★'; }; speak();
    const face = i => 12 + i * 63;
    const paintIt = () => { win(8, 42, 472, hh); let y = 50; rows.forEach((r, i) => { const h = r.length * lh + 4, af = sim.canAfford(ev.choices[i].cost).ok; ev.choices[i].y = y; ev.choices[i].h = h; if (i === c) { rectF(14, y - 1, 460, h, C.sel); rectF(14, y - 1, 3, h, C.gold); } tx(i + 1, 24, y, C.gold, f); r.forEach((l, j) => tx(l, 42, y + j * lh, af ? C.txt : C.dim, f)); raw(String(votes[i]), 456, y, votes[i] ? C.cyan : C.dim, f); if (adv().recommendIdx === i) raw('★', 434 + (f === 'S' ? 4 : 0), y, C.gold, f === 'M' ? 'S' : f); y += h + 2; });
      R.forEach((n, i) => { const x = face(i), on = i === a, yy = on ? 290 : 298; rectF(x - 3, yy - 3, 60, 62, on ? C.gold : n.id === ev.expertId ? C.gold2 : C.ink); const p = PIC['f_' + n.id]; if (p) blit(p, x, yy, { sx: 5, sw: 54 }); if (n.id === ev.expertId) txo('★', x + 36, yy - 2, C.gold, 'S'); }); };
    V.over = paintIt; await nextFrame();
    for (;;) {
      if (pressed.left || pressed.right) { a = (a + (pressed.right ? 1 : -1) + R.length) % R.length; sfx('move'); speak(); } if (pressed.up || pressed.down) { c = (c + (pressed.down ? 1 : -1) + rows.length) % rows.length; sfx('move'); }
      let pick = pressed.a; if (NUMF && NUMF <= rows.length) { c = NUMF - 1; pick = true; T.n = T.total; }
      if (MOUSE.click) { const i = R.findIndex((n, k) => hit(face(k) - 3, 288, 60, 70)), k = ev.choices.findIndex(h => hit(10, h.y, 468, h.h)); if (i >= 0) { a = i; sfx('move'); speak(); } else if (k >= 0) { if (k === c) pick = true; c = k; } else T.n = T.total; }
      if (pressed.c) { V.over = null; bust(null); bg(pic); await say(ev.prompt); bg('council'); V.over = paintIt; speak(); }
      if (pick) { if (T.n < T.total) T.n = T.total; else { const af = sim.canAfford(ev.choices[c].cost); if (!af.ok) { sfx('bad'); toast(af.missing, 1); } else { sfx('ok'); if (await yes('SO ORDERED', 'LET ME THINK', { x: 130, y: 150 })) break; } } }
      await nextFrame(); }
    V.over = null; bust(null); T = null; sim.resolveEventChoice(ev.choices[c].idx); sfx('page'); save(); }
  bg(pic); await wait(16); V.chips = ev.deltas; V.chipT = 0; sfx(ev.deltas.filter(d => !d.good).length > ev.deltas.length / 2 ? 'lose' : 'ding'); await say(ev.outcomeText); V.chips = null; sim.closeEvent(); G.spot = 7; save();
}

// ---------- shrines and the myths ----------
async function shrines() {
  let at = 0; while (!pend()) { const s = S(), L = Object.values(DATA.CULTS); bg('shrine'); music('myth'); bust(null);
    at = await menu([{ t: 'WALK A MYTH', r: `${s.heroquestsDone.length} DONE`, col: C.gold, info: s.lastHqYear === s.year ? 'Somebody has already walked this year. The way opens again after Dead-Air.' : 'Send one of your nobles into the Before-Time.' }].concat(L.map(c => { const sh = s.shrines[c.id]; return { t: c.name, r: ['NO SHRINE', 'SHRINE', 'TEMPLE'][sh.level], rc: sh.level ? C.grn : C.dim, info: `${c.epithet}. ${c.domain}. ${c.desc}` }; })), { cap: 'SIGNAL BEACON', w: 410, start: at });
    if (at < 0) return; if (at === 0) await chooseMyth(); else await shrine(L[at - 1]); } }
async function shrine(c) {
  while (!pend()) { const s = S(), sh = s.shrines[c.id], cost = sh.level ? 36 : 22, poor = g => [s.goods < g, `That needs ${g} Goods. You have ${s.goods}.`], none = [!sh.level, 'Raise a shrine to them first.'];
    const i = await menu([sh.level > 1 ? { t: 'GREAT TEMPLE', r: 'BUILT', rc: C.grn, dis: 1, why: 'It cannot get any greater.', info: 'It gives 2 Signal every Dead-Air.' } : { t: sh.level ? 'RAISE A TEMPLE' : 'RAISE A SHRINE', r: cost + ' GOODS', info: 'Two Signal now, one more every Dead-Air, some Fame, and you learn their myth.', ...gate(poor(cost)) },
      { t: 'MAKE AN OFFERING', r: '14 GOODS', info: `Gives ${2 + Math.max(1, sh.level)} Signal.`, ...gate(none, poor(14)) }].concat(c.blessings.map(b => sh.blessings.includes(b.id) ? { t: b.name, r: 'HELD', rc: C.grn, dis: 1, why: 'That blessing is already ours.', info: b.desc } : { t: b.name, r: b.cost + ' GOODS', info: b.desc + ' Permanent.', ...gate(none, poor(b.cost)) })), { cap: c.name, w: 400 });
    if (i < 0) return; act(() => i === 0 ? G.sim.buildShrine(c.id) : i === 1 ? G.sim.sacrificeForMagic(c.id) : G.sim.sacrificeForBlessing(c.id, c.blessings[i - 2].id)); } }
async function chooseMyth() {
  for (;;) { const s = S(), L = KDP_MYTH.MYTH_ORDER.map(id => MYTH[id]), i = await menu(L.map(m => { const k = s.knownMyths.includes(m.id), d = s.heroquestsDone.includes(m.id); return { t: k ? m.name : '? ? ?', r: d ? 'WALKED' : '', rc: C.grn, info: k ? `Gives ${m.boon.name}: ${m.boon.desc} It asks for ${SK[m.primarySkill]} and ${SK[m.secondarySkill]}.` : `Not remembered yet. Raise a shrine to ${DATA.CULTS[m.cult].name}, explore, or put Signal into Mysteries.`, dis: !k, why: 'Nobody here remembers that one.' }; }), { cap: 'THE BEFORE-TIME', w: 480, on: k => bg(s.knownMyths.includes(L[k].id) ? L[k].id : 'shrine', { wave: s.knownMyths.includes(L[k].id) ? 1.5 : 0 }) });
    if (i < 0) return; const m = L[i], fit = n => n.stats[m.primarySkill] * 2 + n.stats[m.secondarySkill] + (n.patron === m.cult ? 1.5 : 0), H = Object.values(s.nobles).filter(n => !n.dead && !n.wounded).sort((a, b) => fit(b) - fit(a)); if (!H.length) { toast('Everyone is hurt.', 1); continue; }
    let h = 0, g = Math.min(2, s.magic); bust(H[0].id);
    for (;;) { const j = await menu([{ t: 'READ THE STORY', info: 'Do this first. The story tells you how it is meant to go.' }, { t: 'WHO WALKS', get: () => H[h].name, step: d => { h = (h + d + H.length) % H.length; bust(H[h].id); }, info: () => `${SK[m.primarySkill]} ${H[h].stats[m.primarySkill]}, ${SK[m.secondarySkill]} ${H[h].stats[m.secondarySkill]}. ${H[h].patron === m.cult ? 'This is their own god\'s story.' : H[h].role + '.'}` }, { t: 'SIGNAL', get: () => g, step: d => { g = clamp(g + d, 0, Math.min(5, s.magic)); }, info: () => `Every point steadies the walker. You hold ${s.magic}.` },
        { t: 'STEP THROUGH', col: C.gold, info: 'Two setbacks and they are thrown out, wounded.', ...gate([s.heroquestsDone.includes(m.id), 'That power is already ours.'], [s.lastHqYear === s.year, 'One walk a year. Wait for Dead-Air.']) }], { cap: 'PREPARE', w: 420 });
      if (j < 0) { bust(null); break; } if (j === 0) { bust(null); for (const p of m.loreText) await say(p); bust(H[h].id); } if (j === 3) { act(() => { const r = G.sim.startHeroquest(m.id, H[h].id, g); return { ...r, msg: r.msg || 'The curtain opens.' }; }); V.toast = null; return; } } } }
async function heroquest() {
  const s = S(), q = s.activeHQ, m = MYTH[q.mythId], hero = s.nobles[q.heroId]; bg(m.id, { wave: 2.5 }); music('myth'); V.chips = null; bust(null);
  const lamps = () => { win(8, 42, 210, 34); tx('RESOLVE', 20, 47, C.dim); for (let i = 0; i < q.maxResolve; i++) raw(i < q.resolve ? '♦' : '◇', 118 + i * 28, 46, i < q.resolve ? C.cyan : C.dim, 'M'); }; V.over = lamps;
  if (q.stationIdx === 0 && !q.pendingOutcome && !q.finished) { post.flash = .8; sfx('astral'); await card('THE BEFORE-TIME', fitF(m.name, 720, 'L')); }
  while (!q.finished || q.pendingOutcome) {
    if (!q.pendingOutcome) { const st = m.stations[q.stationIdx]; bust(null); await card(`STATION ${q.stationIdx + 1} OF ${m.stations.length}`, fitF(st.title.replace(/^Station \w+ — /, ''), 720, 'L')); await say(st.prompt); bust(hero.id);
      const i = await menu(st.choices.map(c => ({ t: plain(c.label), info: `${SK[c.skill]}. ${hero.name} has ${hero.stats[c.skill]}; this asks for ${c.diff}. What did the story do?` })), { w: 440, y: 88, num: 1, nob: 1 });
      const r = G.sim.resolveHeroquestChoice(i); save(); post.flash = r.passed ? .7 : 0; if (!r.passed) { post.shake = 5; post.tint = hex('#ff3322'); } sfx(r.passed ? 'astral' : 'lose'); await wait(16); post.shake = 0; post.tint = 0; }
    const o = q.pendingOutcome; V.chips = o.bonusChips.map(t => ({ text: t, good: o.passed })); V.chipT = 0; V.over = null; await say(o.text); V.chips = null; V.over = lamps; G.sim.advanceHeroquest(); }
  V.over = null; bust(hero.id); if (q.won) { music(null); sfx('win'); post.flash = 1; await card(m.name.toUpperCase().length > 40 ? 'THE MYTH IS WALKED' : m.name.toUpperCase(), m.boon.name.toUpperCase(), txw(m.boon.name.toUpperCase(), 'L') < 370); await say(`${hero.name} comes home with ${m.boon.name}. ${m.boon.desc}`); }
  else { sfx('lose'); await card('CAST BACK', 'THE STORY REFUSED THEM'); await say(`The static tears ${hero.name} out of the Before-Time. They wake on the shrine floor, hurt, and will need three seasons to mend.`); }
  bust(null); G.sim.closeHeroquest(); save(); }

// ---------- the scriptorium ----------
async function library() {
  while (!pend()) { const s = S(), k = G.sim.getKingshipStatus(); bust(null); bg('ev_spooky'); V.over = null; const i = await menu([{ t: 'THE ROAD TO THE CROWN', info: 'What the Pass asks of its king.' }, { t: 'THE CLAN SAGA', info: 'Everything that has happened, newest first.' }, { t: 'THE MYTH LIBRARY', info: 'Read the old stories before you try to walk them.' }, { t: 'POWERS WE HOLD', r: String(s.boons.length), info: 'What the myths have given us.', dis: !s.boons.length, why: 'None yet. Walk a myth.' }], { cap: 'SCRIPTORIUM', w: 400 });
    if (i < 0) return;
    if (i === 0) { const R = [['A TRIBE OF FOUR CLANS', k.tribeFormed ? k.tribeCount : 0, 4], ['THREE MYTHS WALKED', k.heroquests, 3], ['250 FAME', k.fame, 250]], hum = k.wardragon;
      V.over = () => { win(100, 60, 568, 268, 'THE ROAD TO THE CROWN'); R.forEach(([t, v, n], j) => { const y = 88 + j * 54, d = v >= n; tx((d ? '★ ' : '') + t, 122, y, d ? C.gold : C.txt); tx(`${v} / ${n}`, 646 - txw(`${v} / ${n}`), y, d ? C.gold : C.dim); rectF(122, y + 26, 524, 12, C.ink); rectF(123, y + 27, 522 * Math.min(1, v / n), 10, d ? C.gold : C.cyan); }); const y = 250; tx('THE WARDRAGON SLEEPS', 122, y, hum < 78 ? C.txt : C.red); tx(`HUM ${hum}`, 646 - txw(`HUM ${hum}`), y, hum < 55 ? C.dim : C.red); rectF(122, y + 26, 524, 12, C.ink); rectF(123, y + 27, 522 * hum / 100, 10, hum < 55 ? C.grn : hum < 78 ? C.gold : C.red); rectF(123 + 522 * .78, y + 23, 2, 18, WHITE); };
      await say(k.canClaimCrown ? 'It is done. Go to the Council Hall and claim it.' : hum >= 55 ? 'The hum is climbing. Raise it past 78 and nobody will be crowned. Shrines, myths and mercy bring it down.' : k.tribeFormed ? 'The tribe is founded. Keep inviting friends from the map, and keep walking.' : `Three Friendly clans and 55 Fame will let you call a moot. You have ${k.friendlyCount} and ${s.fame}.`); V.over = null; }
    if (i === 1) for (let p = 0; p < s.chronicle.length; p++) { const e = s.chronicle[p]; const b = box(); T = null; hint(e.text, `YEAR ${e.year}, ${e.season}`); T.wait = 1; await nextFrame(); while (!(ok() || pressed.b || pressed.down || pressed.up)) await nextFrame(); if (pressed.b) break; if (pressed.up) p = Math.max(-1, p - 2); sfx('page'); }
    if (i === 2) { const L = KDP_MYTH.MYTH_ORDER.map(id => MYTH[id]), j = await menu(L.map(m => { const kn = s.knownMyths.includes(m.id); return { t: kn ? m.name : '? ? ?', dis: !kn, why: 'Lost, for now.', info: kn ? m.subtitle.replace(' (え)', '') : `A shrine to ${DATA.CULTS[m.cult].name} would bring it back.` }; }), { cap: 'THE MYTH LIBRARY', w: 480 }); if (j >= 0) { bg(L[j].id, { wave: 1.5 }); await wait(20); for (const p of L[j].loreText) await say(p); } }
    if (i === 3) for (const b of s.boons) { const m = Object.values(MYTH).find(x => x.boon.id === b); bg(m.id); await say(`${m.boon.name}. ${m.boon.desc}`); } } }

// ---------- Dead-Air ----------
async function deadAir() {
  const s = S(), K = [['harvest', 'HARVEST', 'More food when Salvage Season comes.'], ['herds', 'STEEDS', 'The chrome herd grows faster.'], ['war', 'WAR', 'Raiders and defenders both fight harder.'], ['diplomacy', 'FRIENDSHIP', 'Envoys do better. At 2, every clan warms to us.'], ['trade', 'TRADE', 'Fatter caravans.'], ['craft', 'CRAFT', 'More Goods each season.'], ['heroquest', 'THE WALK', 'Steadies whoever walks a myth this year.'], ['mysteries', 'MYSTERIES', 'At 2, a lost myth may come back to us.']];
  bust(null); V.low = 0; bg('hold_deadair', { weather: 'deadair' }); music('deadair'); sfx('season'); await card(`THE END OF YEAR ${s.year}`, 'DEAD-AIR', 1);
  const seer = G.sim.ringLeaderFor('signal').id; await say('Every radio in the Pass has gone to white noise. This is when we share out the Signal. What we feed tonight will be strong all year.', seer);
  const d = {}; let left = s.magic; K.forEach(([k]) => { const v = left > 0 && k !== 'heroquest' && k !== 'mysteries' ? 1 : 0; d[k] = v; left -= v; }); const pool = () => s.magic - Object.values(d).reduce((a, b) => a + b, 0); bust(null);
  V.over = () => { win(500, 54, 254, 92, 'SIGNAL LEFT'); txc(String(pool()), 627, 74, C.cyan, 'L', 2); };
  for (;;) { const i = await menu(K.map(([k, t, info]) => ({ t, get: () => '♦'.repeat(d[k]) + '◇'.repeat(5 - d[k]), step: x => { if (x > 0 ? d[k] < 5 && pool() > 0 : d[k] > 0) d[k] += x; }, info })).concat({ t: 'LET THE YEAR TURN', col: C.gold, info: () => `You keep ${pool()} Signal in hand for walks, raids and bad days.` }), { cap: 'THE SHARING', w: 420, nob: 1 }); if (i === K.length) break; }
  V.over = null; const b = snap(), r = G.sim.confirmDeadAir(d); if (!r.ok) { sfx('bad'); toast(r.msg, 1); return; }
  save(); sfx('astral'); V.chips = chips(b).filter(c => !/Signal/.test(c.text)); V.chipT = 0; const seerNow = G.sim.ringLeaderFor('lore').id; await say(r.omen, seerNow); V.chips = null; bust(null); G.spot = 0; save(); }

// ---------- endings ----------
async function ending() {
  const s = S(), e = s.ending, fall = e.id === 'fall'; V.bar = 0; V.low = 0; bust(null); music(fall ? 'fall' : 'ending'); bg(keyOf(e.img)); await wait(70); sfx(fall ? 'lose' : 'win');
  await card(e.subtitle.split(' · ')[0].toUpperCase(), e.title.replace('KING OF WARDRAGON PASS: ', '')); await say(e.summary);
  V.over = () => { win(134, 92, 500, 186, s.clanName.toUpperCase()); [['YEARS', s.year], ['FAME', s.fame], ['MYTHS WALKED', `${s.heroquestsDone.length} of 6`], ['CLANS IN THE TRIBE', s.tribe.formed ? 1 + s.tribe.members.length : 1], ['RAIDS WON', s.stats.raidsWon]].forEach(([k, v], i) => { tx(k, 160, 118 + i * 30, C.dim); tx(v, 608 - txw(v), 118 + i * 30, C.gold); }); };
  await say(fall ? 'The beacon is dark. Someone will light another.' : 'So it was written down, and so it is told.'); V.over = null; save(); G.quit = 1; }

// ---------- a new clan ----------
const NAMES = ['Clan Signal-Rib', 'Clan Long-Antenna', 'Clan Red-Visor', 'Clan Glass-Hoof', 'Clan Good-Reception', 'Clan Quiet-Dial', 'Clan Borrowed-Horse', 'Clan Last-Exit'];
async function create() {
  const Q = DATA.CREATION_QUESTIONS, ans = []; V.bar = 0; V.low = 0; V.over = null; music('myth');
  for (let i = 0; i < Q.length;) { const q = Q[i]; bg(keyOf(q.img)); bust(null); await card('BEFORE YOU WERE CHIEF', q.title.replace(/^[IV]+\. /, '')); await say(q.prompt);
    const c = await menu(q.choices.map(x => ({ t: x.label, info: x.hint })), { w: 480, num: 1 }); if (c < 0) { if (!i) return false; i--; continue; } ans[i++] = c; }
  bg('hold_static', { weather: 'static' }); let nm = 0, em = 0, own = ''; const name = () => own || NAMES[nm];
  for (;;) { const i = await menu([{ t: 'NAME', get: name, step: d => { own = ''; nm = (nm + d + NAMES.length) % NAMES.length; }, info: 'Left and right for the old names.' }, { t: 'TYPE A NAME', info: 'If there is a keyboard in the house.' }, { t: 'BANNER', get: () => DATA.CLAN_EMBLEMS[em], step: d => { em = (em + d + 8) % 8; }, info: 'The mark on your lances.' }, { t: 'LIGHT THE BEACON', col: C.gold, info: () => `${name()} begins its first year.` }], { cap: 'YOUR CLAN', w: 440, y: 70 });
    if (i < 0) return false; if (i === 1) own = await typeName(name()); if (i === 3) { G.sim = new KDP_SIM.KdpSim(); G.sim.startFromCreation(name(), DATA.CLAN_EMBLEMS[em], ans); fresh(); save(); return true; } } }
async function typeName(was) {
  let s = '', done = 0; const key = e => { e.stopImmediatePropagation(); e.preventDefault(); if (e.key === 'Enter') done = 1; else if (e.key === 'Escape') done = 2; else if (e.key === 'Backspace') s = s.slice(0, -1); else if (/^[\w '.\-]$/.test(e.key) && s.length < 20) s += e.key; }; addEventListener('keydown', key, true);
  V.over = () => { win(134, 170, 500, 74, 'TYPE, THEN RETURN'); tx(s + ((frame >> 4) & 1 ? '_' : ''), 160, 196, C.gold, 'L'); }; hint('Return to accept. Escape to keep the old one.'); while (!done && !pressed.b) await nextFrame(); removeEventListener('keydown', key, true); V.over = null; await nextFrame(); return done === 1 && s.trim() ? s.trim() : was; }

// ---------- title ----------
async function title() {
  G.quit = 0; G.sim.state = null; V.bar = 0; V.low = 0; bust(null); T = null; V.chips = null; bg('title'); music('title'); const met = fetchStore('kdp_meta_v1') || { endings: [] };
  const logo = () => { const g = a => mix(hex('#fff8dd'), hex('#ee9933'), a); txo('KING OF', 40, 48, g, 'L'); txo('WARDRAGON', 38, 74, g, 'L', 2); txo('PASS', 38, 134, g, 'L', 2); txo('68k-X EDITION', 210, 162, C.cyan, 'M'); if (met.endings.length) txo(`CROWNS SEEN  ${'★'.repeat(met.endings.length)}${'○'.repeat(4 - met.endings.length)}`, 40, 484, C.gold, 'S'); }; V.over = logo;
  for (;;) { const st = slots(), any = Object.keys(st).length; T = null;
    const i = await menu([{ t: 'CONTINUE', dis: !st.auto, why: 'No saga to continue.' }, { t: 'NEW CLAN' }, { t: 'QUICK START' }, { t: 'LOAD', dis: !any, why: 'Nothing saved yet.' }, { t: 'HOW TO RULE' }], { x: 40, y: 212, w: 210, start: st.auto ? 0 : 1, bottom: 480, nob: 1 });
    if (i === 0 && load('auto')) return; if (i === 1) { if (await create()) return; bg('title'); music('title'); V.over = logo; } if (i === 3 && await folio(0)) return; if (i === 4) { await guide(); V.low = 0; }
    if (i === 2) { const P = DATA.PRESET_CLANS, j = await menu(P.map(p => ({ t: p.name, info: `${p.tagline}. ${p.desc}` })), { cap: 'QUICK START', w: 280, x: 40, y: 212 }); if (j >= 0) { G.sim = new KDP_SIM.KdpSim(); G.sim.startFromPreset(P[j].id); fresh(); save(); return; } } } }

(async () => {
  fit(); requestAnimationFrame(loop); V.over = () => { cls(C.ink); txc('68k-X', W / 2, 200, C.txt, 'L', 2); if ((frame >> 5) & 1) txc('PRESS A BUTTON', W / 2, 290, C.gold, 'M'); };
  await loadPics(); while (!anyKey) await nextFrame(); volume(); sfx('ok'); V.over = null; await nextFrame();
  for (;;) { await title(); V.over = null; await reign(); }
})().catch(e => console.error(e));
