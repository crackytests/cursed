// GATEBOX: LIFE IN THE UNDERCITY (gatebox/) — Headless Simulation, Content & Harmony Verification Suite
// Usage: node tools/gbtest.js   (or four at once: PART=0/4, 1/4, 2/4, 3/4)
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const vm = require('vm');
const ROOT = path.join(__dirname, '..');
// Load the game exactly like the browser does: plain scripts sharing one global scope.
const ctx = { console, Math, JSON, Date };
vm.createContext(ctx);
for (const f of ['gbdata.js', 'gbsim.js', 'gbstory.js', 'gbshow.js', 'gbdeep.js', 'gbstory2.js', 'gbtalk.js', 'gbwide.js', 'gblife.js', 'gbmore.js', 'gbmore2.js', 'gbcombat.js']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'gatebox', f), 'utf8'), ctx, { filename: f });
}
const D = vm.runInContext('({ ORIGINS, LOCATIONS, LOC_MAP, CITIZENS, CITIZEN_MAP, ITEMS, ITEM_MAP, ACTIVITIES, ACT_MAP, HOUSING, ENDINGS, FACTIONS })', ctx);
const S = vm.runInContext(`({ createWorld, advanceSlot, resolveEventChoice, socialAction, addItem, hasItem, runScheduleDay,
  buyItem, useOrEquipItem, upgradeHousing, payDebt, acceptContract, resolveContract, eligibleEndings, sealEnding,
  serializeWorld, deserializeWorld, travelTo, citizensAt, tickNPCs, endOfDaySettlement, canDoActivity, refreshBoard,
  itemPrice, executeActivity, eligibleEndings })`, ctx);
const C = vm.runInContext('({ startSkirmish, combatPlayerAction, closeCombat })', ctx);
const G = vm.runInContext('({ GBD, GBW, ARCS, WITNESS, PAIR_SCENES, FACE_SHOW, TITLES, MERCY_LINES, OMENS, RIVALS, DECK, FRONTS, ROAD, C2_ARRIVE, KFC_ARRIVE })', ctx);
const N = D.CITIZENS.length;

// 68k-X font metrics, for "does it fit" checks
const fctx = { Object };
vm.createContext(fctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'gatebox', 'gbfont.js'), 'utf8') + '; globalThis.__F = FONT16;', fctx);
const F = fctx.__F;
const tw = s => { let n = 0; for (const ch of String(s)) n += (F[ch] || F['?'])[0]; return n; };
const wrapT = (s, px) => {
  const out = [];
  for (const para of String(s).split('\n')) {
    let line = '';
    for (const w of para.split(/(?<= )/)) {
      if (tw(line + w.trimEnd()) > px && line) { out.push(line.trimEnd()); line = ''; }
      line += w;
    }
    out.push(line.trimEnd());
  }
  return out;
};

// Pick what a cautious player would: first option they can see and afford, else let Mercy pick.
function settle(W) {
  let guard = 0;
  while (W.pendingEvent && guard++ < 6) {
    const ev = W.pendingEvent;
    const rows = G.GBD.visibleChoices(W, ev).filter(r => !r.hidden && !r.locked && !(r.ch.reqCredits > W.player.credits) && !(r.ch.fx && r.ch.fx.end) && r.ch.effect !== 'foreclose_pod');
    const r = rows.length ? S.resolveEventChoice(W, rows[0].i) : S.resolveEventChoice(W, Math.max(0, G.GBD.careIdx(ev)), true);
    if (!r.ok) W.pendingEvent = null;
    if (W.pendingCombat) {
      while (!W.pendingCombat.done) C.combatPlayerAction(W, W.pendingCombat, 'strike');
      C.closeCombat(W);
    }
  }
}

let pass = 0, seq = 0;
const [PI, PN] = (process.env.PART || '0/1').split('/').map(Number); // PART=0/4 .. 3/4: run a quarter each, at the same time
function test(name, fn) {
  if (seq++ % PN !== PI) return;
  fn();
  pass++;
  console.log(`  PASS  ${name}`);
}

console.log('=== GATEBOX: LIFE IN THE UNDERCITY — HEADLESS VERIFICATION ===');

// 1. Packed 68k-X Art Assets
test('All 58 source PNGs + 88 packed 68k-X dithered assets exist in gatebox/img & gbimg.js', () => {
  const srcDir = path.join(ROOT, 'gatebox', 'src');
  const imgDir = path.join(ROOT, 'gatebox', 'img');
  const srcs = fs.existsSync(srcDir) && fs.readdirSync(srcDir).filter(f => f.endsWith('.png')); // the originals stay off git
  const imgs = fs.readdirSync(imgDir).filter(f => f.endsWith('.png'));
  if (srcs) assert(srcs.length >= 58, `Expected >=58 src PNGs, got ${srcs.length}`);
  assert(imgs.length >= 88, `Expected >=88 packed PNGs, got ${imgs.length}`);
  const imgJs = fs.readFileSync(path.join(ROOT, 'gatebox', 'gbimg.js'), 'utf8');
  for (const loc of D.LOCATIONS) assert(imgJs.includes(loc.bg + ':'), `Missing ${loc.bg} in gbimg.js`);
  for (const cit of D.CITIZENS) {
    assert(imgJs.includes('p_' + cit.portrait + ':'), `Missing p_${cit.portrait}`);
    assert(imgJs.includes('pt_' + cit.portrait + ':'), `Missing pt_${cit.portrait}`);
  }
  const used = new Set(['bg_title', 'cg_riot', 'cg_heist', 'cg_boardroom', 'cg_awakening', 'cg_alley', 'cg_witness', 'cg_broadcast', 'bg_tenement_care', 'cg_front', 'bg_i80', 'cg_kfc_city']);
  for (const a of Object.values(G.ARCS)) for (const st of a.beats) for (const b of [].concat(st)) if (b.cg) used.add(b.cg);
  for (const c of [...G.DECK, G.C2_ARRIVE, G.KFC_ARRIVE]) if (c.cg) used.add(c.cg);
  for (const r of Object.values(G.RIVALS)) used.add('p_' + r.pic), used.add('pt_' + r.pic);
  const FB = vm.runInContext('CG_FALLBACK', ctx); // art that isn't painted yet falls back to a picture that is
  for (const cg of used) {
    assert(imgJs.includes(cg + ':') || imgJs.includes(FB[cg] + ':'), `Missing ${cg}`);
  }
});

// 2. Data integrity
test('Data tables: 5 origins, 14 places in 2 cities, 25 citizens, 22 items, 19 activities, 5 homes (+4 life homes), 9 endings', () => {
  assert.strictEqual(D.ORIGINS.length, 5);
  assert.strictEqual(D.LOCATIONS.length, 14);
  assert.strictEqual(D.LOCATIONS.filter(l => l.city === 2).length, 6);
  assert.strictEqual(D.CITIZENS.length, 25);
  assert.strictEqual(D.ITEMS.length, 22);
  assert.strictEqual(D.ACTIVITIES.length, 19);
  assert.strictEqual(D.HOUSING.filter(h => !h.life).length, 5);
  assert.strictEqual(D.HOUSING.filter(h => h.life).length, 4);
  assert.strictEqual(D.ENDINGS.length, 9);
  for (const c of D.CITIZENS) {
    const city = loc => D.LOC_MAP[loc].city || 1;
    assert(c.schedule.every(l => city(l) === city(c.home)), `${c.id} commutes between cities`);
  }
  for (const l of D.LOCATIONS) {
    for (const iid of l.shop) assert(D.ITEM_MAP[iid], `Bad shop item ${iid} in ${l.id}`);
  }
  for (const c of D.CITIZENS) {
    assert(D.FACTIONS[c.faction], `Bad faction ${c.faction} on ${c.id}`);
    assert.strictEqual(c.schedule.length, 4, `Schedule must have 4 slots on ${c.id}`);
    for (const locId of c.schedule) assert(D.LOC_MAP[locId], `Bad schedule loc ${locId} on ${c.id}`);
    if (!c.fixed) for (const k of ['broke', 'stressed', 'driven']) assert(c.talk && c.talk[k], `${c.id} missing talk.${k}`);
    if (!c.fixed) for (const k of ['angry', 'tender', 'beg', 'owed']) assert(c.say && c.say[k], `${c.id} missing say.${k}`);
  }
});

// 3. All 5 origins instantiate cleanly
test('All 5 Lunatic Dawn II starting origins create valid worlds', () => {
  for (const o of D.ORIGINS) {
    const W = S.createWorld({ originId: o.id, name: 'TESTER', seed: 42 });
    assert.strictEqual(W.player.originId, o.id);
    assert.strictEqual(W.player.credits, o.credits);
    assert.strictEqual(Object.keys(W.npcs).length, N);
    assert(W.board.length >= 5, 'Initial contract board populated');
  }
});

// 4. Autonomous 60-Day Living-District Simulation
test('60-day autonomous AI simulation: NPCs move, earn/spend, shift relationships, spread rumors & trigger milestones', () => {
  const W = S.createWorld({ originId: 'drifter', seed: 2039 });
  const initCredits = Object.fromEntries(Object.values(W.npcs).map(n => [n.id, n.credits]));
  const initRels = JSON.stringify(W.rel);
  const initWireLen = W.wire.length;
  let milestones = 0;
  let eventsTriggered = 0;

  for (let i = 0; i < 60 * 4; i++) {
    S.advanceSlot(W);
    W.pendingShow = null;
    if (W.pendingEvent) {
      eventsTriggered++;
      settle(W);
    }
  }

  // Verify real autonomous life occurred!
  const changedWallets = Object.values(W.npcs).filter(n => n.credits !== initCredits[n.id]).length;
  assert(changedWallets >= 14, `Expected >=14 NPCs to have changed wallets, got ${changedWallets}`);
  assert.notStrictEqual(JSON.stringify(W.rel), initRels, 'Pairwise 16x16 NPC relationships evolved');
  assert(W.wire.length > initWireLen, 'Undercity Wire recorded live events');
  milestones = Object.values(W.npcs).reduce((s, n) => s + n.ambitionCount, 0);
  assert(milestones >= 3, `Expected >=3 autonomous NPC ambition milestones, got ${milestones}`);
  assert(eventsTriggered >= 2, `Expected >=2 emergent AI Director events over 60 days, got ${eventsTriggered}`);
  const infSum = Object.values(W.district.influence).reduce((a, b) => a + b, 0);
  assert(infSum >= 98 && infSum <= 102, `Faction influence normalized (~100), got ${infSum}`);
  console.log(`        -> 60d stats: changedWallets=${changedWallets}/${N}, milestones=${milestones}, emergentEvents=${eventsTriggered}, rumors=${W.rumors.length}`);
});

// 5. Gunparade March Social Verbs
test('Gunparade March social verbs: chat, gossip, gift, loan, bribe, extort, recruit, romance', () => {
  const W = S.createWorld({ originId: 'drifter', seed: 777 });
  W.player.credits = 500;
  S.addItem(W, 'gordita_pack', 2);

  // Chat & Gossip with Kiki
  const rChat = S.socialAction(W, 'kiki', 'chat');
  assert(rChat.ok, 'chat succeeded');
  const aff1 = W.npcs.kiki.pRel.aff;
  assert(aff1 > 0, 'chat raised affinity');

  const rGossip = S.socialAction(W, 'kiki', 'gossip');
  assert(rGossip.ok, 'gossip succeeded');

  // Favorite Gift (+18 Aff!)
  const rGift = S.socialAction(W, 'kiki', 'gift', 'gordita_pack');
  assert(rGift.ok, 'gift succeeded');
  assert(W.npcs.kiki.pRel.aff >= aff1 + 18, 'loved gift gave +18 affinity');

  // Recruit & Romance once high affinity
  W.npcs.kiki.pRel.aff = 65;
  const rRec = S.socialAction(W, 'kiki', 'recruit');
  assert(rRec.ok && W.player.crew.includes('kiki'), 'recruited Kiki to crew');

  const rRom = S.socialAction(W, 'kiki', 'romance');
  assert(rRom.ok && W.player.lover === 'kiki' && W.npcs.kiki.pRel.tag === 'LOVER', 'formed LOVER bond');

  // Bribe Officer Gant lowers Heat
  W.player.heat = 40;
  const rBribe = S.socialAction(W, 'gant', 'bribe');
  assert(rBribe.ok && W.player.heat === 22, 'bribing Gant reduced Heat by 18');

  // Loan to broke Mina
  W.npcs.mina.credits = 20;
  const rLoan = S.socialAction(W, 'mina', 'loan');
  assert(rLoan.ok && W.npcs.mina.pRel.owedToPlayer === 75, 'lent 60 Cr to Mina');

  // Bail out jailed NPC
  W.npcs.niko.jailedDays = 3;
  const rBail = S.socialAction(W, 'niko', 'bail');
  assert(rBail.ok && W.npcs.niko.jailedDays === 0, 'bailed Niko out of holding');
});

// 6. Princess Maker 2 Weekly Schedule Planner
test('Princess Maker 2 7-day weekly schedule planner executes jobs, training & rest cleanly', () => {
  const W = S.createWorld({ originId: 'mechanic', seed: 101 });
  W.player.schedule = ['job_foundry', 'job_clinic', 'study_tech', 'job_foundry', 'job_clinic', 'rest_bunk', 'rest_tape'];
  const startDay = W.day;
  const startChrome = W.player.stats.chrome;
  for (let d = 0; d < 7; d++) {
    const step = S.runScheduleDay(W, d);
    assert(step.res.ok, `Day ${d + 1} executed`);
    settle(W);
  }
  assert.strictEqual(W.day, startDay + 7, 'Advanced exactly 7 days');
  assert(W.player.stats.chrome > startChrome, 'Training & shifts raised Chrome');
});

// 7. Lunatic Dawn II Contracts, Market, Gear, Housing & Debt
test('Lunatic Dawn II dynamic contracts, market economy, gear equip, housing upgrade & debt repayment', () => {
  const W = S.createWorld({ originId: 'drifter', seed: 303 });
  W.player.credits = 600;
  W.player.loc = 'mall';

  const buyR = S.buyItem(W, 'chitin_coat');
  assert(buyR.ok && S.hasItem(W, 'chitin_coat') === 1, 'Bought Chitin Coat');
  const eqR = S.useOrEquipItem(W, 'chitin_coat');
  assert(eqR.ok && W.player.equip.armor === 'chitin_coat', 'Equipped Chitin Coat');

  const homeR = S.upgradeHousing(W, 'storefront');
  assert(homeR.ok && W.player.home === 'storefront', 'Upgraded to Buried Mall Loft');

  const debtR = S.payDebt(W, 60);
  assert(debtR.ok && W.player.debt === 0, 'Paid off starting debt');

  // Accept & complete a dynamic contract
  const c0 = W.board.find(c => c.kind === 'deliver' || c.kind === 'rally' || c.kind === 'audit');
  assert(c0, 'Found contract on board');
  const acc = S.acceptContract(W, c0.id);
  assert(acc.ok, 'Accepted contract');
  const targetLoc = c0.targetId ? W.npcs[c0.targetId].loc : c0.loc;
  W.player.loc = targetLoc;
  const comp = S.resolveContract(W, c0.id);
  assert(comp.ok && W.player.completedContracts === 1, 'Completed dynamic contract');
});

// 8. Tactical Squad Skirmish (Victory, Parley & Persistent Fallout)
test('Tactical Squad Skirmish: Strike, Chrome Tech, Crewmate Assist, Parley & Injury Fallout', () => {
  const W = S.createWorld({ originId: 'runner', seed: 505 });
  W.npcs.kiki.pRel.aff = 60;
  S.socialAction(W, 'kiki', 'recruit');
  W.player.equip.weapon = 'auto_pistol';
  W.player.equip.armor = 'chitin_coat';
  W.player.stats.grit = 55;

  const B = C.startSkirmish(W, 'vex');
  assert.strictEqual(B.allies.length, 2, 'Player + Kiki crew entered combat');
  assert.strictEqual(B.foes.length, 2, 'Vex brought backup enforcer vs 2-person crew');

  let turns = 0;
  while (!B.done && turns < 20) {
    const act = (turns % 3 === 1 && B.allies[0].sp >= 12) ? 'tech' : 'strike';
    C.combatPlayerAction(W, B, act);
    turns++;
  }
  assert(B.done && B.outcome === 'win', `Expected victory, got ${B.outcome}`);
  assert(W.npcs.vex.injuredDays === 3 && W.npcs.vex.loc === 'clinic', 'Defeated Vex sent to Dr. Marrow Clinic');
  C.closeCombat(W);

  // Also test Parley win!
  W.player.stats.charm = 90;
  W.player.stats.nerve = 80;
  const B2 = C.startSkirmish(W, 'carl');
  B2.foes[0].hp = 20;
  C.combatPlayerAction(W, B2, 'parley');
  assert(B2.done && B2.outcome === 'parley', `Expected parley resolution, got ${B2.outcome}`);
  C.closeCombat(W);
});

// 9. Multi-Axis Endings & Save/Load Serialization
test('All major career endings qualify & seal cleanly + Save/Load round-trip', () => {
  const checks = [
    ['syndicate', W => { W.player.rep.crime = 82; W.player.credits = 1600; W.player.stats.sin = 55; W.player.completedContracts = 10; W.arcsDone.push('vex'); }],
    ['executive', W => { W.player.rep.corp = 82; W.player.compliance = 90; W.player.credits = 1000; W.player.home = 'suite'; W.arcsDone.push('linda'); }],
    ['revolution', W => { W.player.rep.rebel = 82; W.district.unrest = 65; W.player.credits = 1000; W.arcsDone.push('sera'); for (const n of Object.values(W.npcs)) n.pRel.aff = 50; }],
    ['guildmaster', W => { W.player.rep.union = 82; W.player.home = 'storefront'; W.player.debt = 0; W.player.credits = 900; W.works = ['pumps', 'burner']; W.arcsDone.push('tama'); }],
    ['conduit', W => { W.player.rep.occult = 78; W.player.stats.wit = 68; W.npcs.ghost.pRel.aff = 60; W.player.credits = 900; W.arcsDone.push('null'); }],
    ['border_runner', W => { W.npcs.kiki.pRel.aff = 80; W.player.credits = 1500; W.player.stats.nerve = 58; W.player.deeds.trips = 4; W.arcsDone.push('kiki'); }],
    ['survivor', W => { W.day = 336; }],
  ];
  for (const [eid, setup] of checks) {
    const W = S.createWorld({ originId: 'drifter', seed: 99 });
    W.day = 60; W.arcsDone = D.CITIZENS.map(c => c.id);
    setup(W);
    const elig = S.eligibleEndings(W);
    assert(elig.includes(eid), `Expected ${eid} to be eligible, got [${elig.join(', ')}]`);
    const sealed = S.sealEnding(W, eid);
    assert.strictEqual(sealed.id, eid);
    const round = S.deserializeWorld(S.serializeWorld(W));
    assert.strictEqual(round.player.endingId, eid);
    assert.strictEqual(Object.keys(round.npcs).length, N);
  }
});

// 10. Pixel-width text bounds check (zero citizen bio/dossier overflow on 768x512 68k-X font)
test(`All ${N} citizen bios, ambitions, roles & location labels fit inside 68k-X UI panels`, () => {
  for (const c of D.CITIZENS) {
    const bioLns = wrapT(c.bio, 516);
    assert(bioLns.length <= 2, `Citizen ${c.id} bio wrapped to ${bioLns.length} lines (>2)`);
    assert(222 + tw(`AMBITION: ${c.ambition.title} (100%)`) <= 558, `Citizen ${c.id} ambition overlaps bar`);
  }
  for (const l of D.LOCATIONS) {
    assert(508 + tw(`LOC: ${l.short}`) <= 744, `Location ${l.id} short label overflows Citizens dossier`);
  }
});

// 11. FM Synth Track Loop & Harmony Audit
test('All 6 X68000 FM tracks have aligned loop lengths and clean harmony', () => {
  const coreSrc = fs.readFileSync(path.join(ROOT, 'gatebox', 'gbcore.js'), 'utf8');
  const TRACKS = {};
  const ctx = {
    hex: () => 0, addEventListener: () => {}, TRACKS, FM_TONE: null,
    note: () => {}, noise: () => {}, tone: () => {},
  };
  vm.createContext(ctx);
  vm.runInContext(coreSrc, ctx);
  const PC = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const midi = k => { const m = /^([A-G]#?)(\d)$/.exec(k); return m ? (+m[2] + 1) * 12 + PC[m[1]] : null; };

  const names = Object.keys(TRACKS);
  assert.strictEqual(names.length, 6, '6 FM tracks defined');
  for (const nm of names) {
    const tr = TRACKS[nm];
    const lens = tr.ch.map(c => c.n.trim().split(/\s+/).length);
    const maxL = Math.max(...lens);
    assert(lens.every(l => maxL % l === 0), `Track ${nm} has mismatched channel loops: ${lens.join('/')}`);
    // Check semitone clashes across melodic voices
    const mel = tr.ch.filter(c => !c.drum).map(c => {
      const toks = c.n.trim().split(/\s+/);
      const map = [];
      for (let i = 0; i < toks.length; i++) {
        if (toks[i] === '-' || toks[i] === '.') continue;
        let len = 1; while (i + len < toks.length && toks[i + len] === '-') len++;
        map[i] = [toks[i], len];
      }
      return { len: toks.length, map };
    });
    let clash = 0, sound = 0;
    for (let s = 0; s < maxL; s++) {
      const active = [];
      for (const c of mel) {
        for (let b = 0; b < 16; b++) {
          const e = c.map[((s - b) % c.len + c.len) % c.len];
          if (e) { if (e[1] > b) active.push(midi(e[0])); break; }
        }
      }
      if (active.length < 2) continue;
      sound++;
      let bad = false;
      for (let i = 0; i < active.length; i++) for (let j = i + 1; j < active.length; j++) {
        const d = Math.abs(active[i] - active[j]) % 12;
        if (d === 1 || d === 11) bad = true;
      }
      if (bad) clash++;
    }
    const pct = sound ? (clash / sound * 100) : 0;
    assert(pct < 12, `Track ${nm} has too many semitone clashes (${pct.toFixed(1)}%)`);
  }
});


// ================= GATEBOX 2 =================
const FX_KEYS = new Set(['cost', 'cr', 'debt', 'heat', 'stress', 'hp', 'comp', 'auth', 'st', 'rep', 'aff', 'rel', 'npc', 'd', 'inf', 'item', 'owed', 'flag', 'deed', 'jail', 'rumor', 'wire', 'fight', 'end', 'menu', 'cargo', 'trip', 'rival', 'front', 'frontGo',
  'plan', 'tally', 'finFight', 'nye', 'lifeDay', 'nyeGo', 'rr', 'habit', 'dose', 'toss', 'getclean', 'mult', 'test']);
const NEED_KEYS = new Set(['aff', 'day', 'amb', 'flag', 'nflag', 'rep', 'd', 'dlt', 'authLt', 'authGe', 'push', 'careN', 'anyN', 'own', 'item', 'comp', 'faff', 'loc', 'slot', 'here', 'menuLt', 'debtGe', 'hooked', 'habitGe', 'habitLt', 'rrGe', 'crGe']);
const beatsOf = a => a.beats.flatMap(st => [].concat(st));

test('Every citizen has a story; every beat is well-formed, speakers exist, effects & needs use known keys', () => {
  for (const c of D.CITIZENS) assert(G.ARCS[c.id], `No arc for ${c.id}`);
  for (const [id, a] of Object.entries(G.ARCS)) {
    assert(D.CITIZEN_MAP[id], `Arc for unknown citizen ${id}`);
    for (const b of beatsOf(a)) {
      assert(b.title && b.pages.length && b.choices.length >= 2, `${id}: thin beat ${b.title}`);
      for (const k of Object.keys(b.need || {})) assert(NEED_KEYS.has(k), `${id} ${b.title}: need key ${k}`);
      for (const [sp] of b.pages) assert(sp === '' || sp === 'P' || D.CITIZEN_MAP[sp], `${id}: bad speaker ${sp}`);
      assert(b.choices.filter(c => c.care).length <= 1, `${id} ${b.title}: >1 care choice`);
      for (const ch of b.choices) {
        const outs = ch.check ? [ch.check.pass, ch.check.fail] : [{ fx: ch.fx, say: ch.say }];
        for (const o of outs) {
          for (const k of Object.keys(o.fx || {})) assert(FX_KEYS.has(k), `${id} "${ch.t}": fx key ${k}`);
          for (const [sp] of o.say || []) assert(sp === '' || sp === 'P' || D.CITIZEN_MAP[sp], `${id}: bad say speaker ${sp}`);
          for (const who of Object.keys(Object.assign({}, (o.fx || {}).aff, (o.fx || {}).npc))) assert(D.CITIZEN_MAP[who], `${id}: fx names ${who}`);
        }
        for (const k of Object.keys(ch.need || {})) assert(NEED_KEYS.has(k), `${id} "${ch.t}": need key ${k}`);
      }
    }
  }
});

test('Story text fits the scene box (6 lines narration / 5 spoken at 700px) and choice rows (680px)', () => {
  const fill = s => s.replace(/\{P\}/g, 'WWWWWWWWWWWW');
  for (const [id, a] of Object.entries(G.ARCS)) for (const b of beatsOf(a)) {
    for (const [sp, t] of b.pages) assert(wrapT(fill(t), 700).length <= (sp ? 5 : 6), `${id} "${b.title}" page too long: ${t.slice(0, 50)}`);
    for (const ch of b.choices) assert(tw(`[4] ${ch.t} (999 Cr) [LONG SHOT]`) <= 680, `${id}: choice label too wide: ${ch.t}`);
    const outs = b.choices.flatMap(ch => ch.check ? [ch.check.pass, ch.check.fail] : [ch]);
    for (const o of outs) for (const [, t] of o.say || []) assert(wrapT(fill(t), 516).length <= 4, `${id}: aftermath line too long: ${t.slice(0, 50)}`);
    assert(tw(`★ ${b.title}`) <= 470, `${id}: title too wide ${b.title}`);
  }
  for (const t of G.TITLES) assert(tw(`• ${t.hint}`) <= 290, `title hint too wide: ${t.hint}`);
  for (const c of D.CITIZENS) for (const t of Object.values(c.say)) assert(wrapT(t, 700).length <= 5, `${c.id} say line too long`);
});

test(`Every story can be seen through to its end (all ${N}), and endings are recorded`, () => {
  const W = S.createWorld({ originId: 'drifter', seed: 919 });
  W.player.credits = 5000;
  W.district.podQuota = 60;
  W.player.compliance = 60;
  W.player.deeds.push = 12;
  W.player.ownedHomes.push('storefront');
  S.addItem(W, 'forged_stamp', 1);
  const GB = G.GBD;
  for (const id of Object.keys(G.ARCS)) {
    for (let step = 0; step < 6 && !W.arcsDone.includes(id); step++) {
      W.day += 3;
      for (const n of Object.values(W.npcs)) { n.pRel.aff = 90; n.ambitionProg = 95; n.jailedDays = 0; n.injuredDays = 0; }
      const b = GB.currentBeat(W, id);
      assert(b, `${id}: no beat available at step ${W.arcs[id] ? W.arcs[id].s : 0}`);
      W.player.loc = b.at === 'home' ? GB.homeLoc(W) : W.npcs[id].loc;
      W.pendingEvent = null;
      const ev = GB.startArc(W, id);
      assert(ev, `${id}: beat "${b.title}" would not start`);
      const rows = GB.visibleChoices(W, ev).filter(r => !r.locked && !(r.ch.fx && r.ch.fx.end) && !(r.ch.check && (r.ch.check.pass.fx || {}).end));
      // Prefer the choice that opens later variants (sets a flag), else the first one.
      const pick = rows.find(r => r.ch.fx && r.ch.fx.flag) || rows[0];
      const res = S.resolveEventChoice(W, pick.i);
      assert(res.ok, `${id}: choice failed ${res.msg}`);
      assert(!W.player.ended, `${id}: a safe choice ended the game`);
    }
    assert(W.arcsDone.includes(id), `${id}: story did not finish`);
  }
  assert.strictEqual(W.arcsDone.length, N);
  assert(W.flags.mercy_free, 'Mercy can be unplugged on the learning path');
  assert(W.player.titles.includes('somebody'), 'SOMEBODY title earned from finished stories');
});

test('Scenes you walk in on come from the live web and use both people\'s own lines', () => {
  const W = S.createWorld({ originId: 'drifter', seed: 31 });
  const loc = W.player.loc;
  let ev = null;
  for (let i = 0; i < 80 && !ev; i++) {
    W.npcs.kiki.loc = loc; W.npcs.yoko.loc = loc;
    for (const n of Object.values(W.npcs)) if (n.id !== 'kiki' && n.id !== 'yoko' && n.id !== 'mercy') n.loc = 'spire';
    W.rel['kiki:yoko'] = { aff: -70, trust: 10, tag: 'ENEMY' };
    W.pendingEvent = null;
    ev = G.GBD.rollWitness(W);
  }
  assert(ev && ev.kind === 'witness' && ev.wk === 'feud', 'feud scene fired');
  const lines = ev.pages.map(p => p[1]);
  assert(lines.includes(D.CITIZEN_MAP.kiki.say.angry) && lines.includes(D.CITIZEN_MAP.yoko.say.angry), 'used both angry lines');
  assert(!lines.join(' ').includes('{'), 'no unfilled template slots');
  const before = W.npcs.kiki.pRel.aff;
  const r = S.resolveEventChoice(W, 0);
  assert(r.ok && W.npcs.kiki.pRel.aff > before, 'stepping in for Kiki raised Kiki');
});

test('FACE AT 1AM: every line fits, every bit has a question and answers that do something, guests are real', () => {
  const B = vm.runInContext('SHOW_BITS', ctx), fill = t => t.replace(/\{\w\}/g, 'Linda-09');
  const fits = (t, id) => assert(wrapT(fill(t), 640).length <= 4, `${id} too long: ${t.slice(0, 50)}`);
  for (const [k, list] of Object.entries(G.FACE_SHOW)) for (const t of list) fits(t, k);
  for (const k of ['open', 'close']) assert(G.FACE_SHOW[k].length >= 10, k);
  assert(B.length >= 36 && new Set(B.map(b => b.id)).size === B.length, `${B.length} bits`);
  for (const b of B) {
    assert(tw(fill(b.h)) <= 560, b.id); fits(b.q, b.id);
    assert.strictEqual(b.a.length, 3, b.id);
    for (const k of Object.keys(b.need || {})) assert(k === 'omen' || NEED_KEYS.has(k), `${b.id} need ${k}`);
    if (b.need && b.need.omen) assert(G.OMENS.some(o => o.id === b.need.omen), b.id);
    for (const [sp, t] of [...b.l, ...b.a.flatMap(a => a.say)]) { assert(sp === 'face' || sp === 'caller' || D.CITIZEN_MAP[sp], `${b.id} ${sp}`); fits(t, b.id); }
    for (const a of b.a) {
      assert(tw(`[3] ${a.t} (999 Cr)`) <= 680, a.t);
      assert(a.say.length && Object.keys(a.fx).length, `${b.id} "${a.t}"`);
      for (const k of Object.keys(a.fx)) assert(FX_KEYS.has(k), `${b.id} fx ${k}`);
      for (const id of Object.keys(a.fx.aff || {})) assert(D.CITIZEN_MAP[id], `${b.id} aff ${id}`);
    }
  }
});

test('FACE AT 1AM airs about once a week, reports the week, fills names, takes your answer once, and does not repeat', () => {
  const W = S.createWorld({ originId: 'drifter', seed: 12 });
  W.today = [];
  assert(G.GBD.buildShow(W).news.length === 2, 'a quiet week still has a show');
  W.flags.face_callins = 1;
  S.refreshBoard(W);
  W.today = [{ k: 'arrest', a: 'gant', b: 'vex', loc: 'mall', day: W.day }, { k: 'arrest', a: 'gant', b: 'kiki', day: W.day }, { k: 'romance', a: 'kiki', b: 'niko', day: W.day }];
  const show = G.GBD.buildShow(W);
  assert.strictEqual(show.news.length, 3, 'opening, one arrest, one romance');
  assert(!JSON.stringify(show).match(/\{[A-Z]\}/), 'all slots filled');
  assert(show.callin && W.board.find(c => c.id === show.callin), 'call-in points at a posted job');
  W.player.credits = 500;
  assert(G.GBD.answerShow(W, 0).ok && !G.GBD.answerShow(W, 1).ok, 'one answer per show');
  assert.strictEqual(S.deserializeWorld(S.serializeWorld(W)).lastShow.ans, 0);
  // A year of it
  const W2 = S.createWorld({ originId: 'drifter', seed: 13 }), days = [], bits = [], opens = [];
  let last = null;
  for (let i = 0; i < 4 * 336; i++) {
    S.advanceSlot(W2);
    if (W2.pendingShow && W2.pendingShow !== last) { last = W2.pendingShow; days.push(last.day); opens.push(last.news[0][1]); if (last.bit) bits.push(last.bit.id); G.GBD.answerShow(W2, i % 3); }
    W2.pendingShow = null; settle(W2); W2.player.ended = false;
  }
  console.log(`        -> ${days.length} shows in a year, ${new Set(bits).size} different bits`);
  assert(days.length >= 45 && days.length <= 75, `${days.length} shows in a year`);
  for (let i = 1; i < days.length; i++) assert(days[i] - days[i - 1] >= 4, 'never two close together');
  assert.strictEqual(new Set(bits.slice(0, 20)).size, 20, 'twenty shows, twenty different bits');
  assert(new Set(opens.slice(0, 10)).size === 10, 'ten shows, ten different openings');
  // A save with an old nightly show in it
  W.lastShow = W.pendingShow = { day: 1, lines: ['hi'], callin: null };
  const O = S.deserializeWorld(S.serializeWorld(W));
  assert(!O.pendingShow && !O.lastShow);
});

test('Contract approaches: scout, pay the patrol, cover the debt, file it blank, sell out', () => {
  const W = S.createWorld({ originId: 'drifter', seed: 404 });
  W.player.credits = 800;
  const take = kind => {
    S.refreshBoard(W);
    const c = W.board.find(x => x.kind === kind);
    if (!c) return null;
    S.acceptContract(W, c.id);
    W.player.loc = c.targetId ? W.npcs[c.targetId].loc : c.loc;
    return c;
  };
  const d = take('deliver');
  assert(d, 'deliver posted');
  const ap = G.GBD.approaches(W, d).map(a => a.id);
  assert(ap.includes('scout') && ap.includes('bribe') && ap.includes('sellout'), `deliver approaches: ${ap}`);
  const slot = W.slot;
  assert(S.resolveContract(W, d.id, 'scout').ok && d.scouted && W.slot !== slot, 'scouting costs a slot');
  W.player.loc = d.targetId ? W.npcs[d.targetId].loc : d.loc;
  const giverAff = W.npcs[d.giverId].pRel.aff, cr = W.player.credits;
  const r = S.resolveContract(W, d.id, 'sellout');
  assert(r.ok && W.player.credits === cr + Math.round(d.pay * 1.2), 'Compliance paid 1.2x');
  assert(W.npcs[d.giverId].pRel.aff <= giverAff - 25, 'the client knows');
  assert((W.player.deeds.snitch || 0) >= 1, 'sell-out counts as a snitch deed');
  let col = null;
  for (let i = 0; i < 20 && !col; i++) { for (const n of Object.values(W.npcs)) if (!n.asleep && n.id !== 'mercy') n.debt = 70; col = take('collect'); }
  assert(col, 'collect posted');
  const tgt = W.npcs[col.targetId], t0 = tgt.pRel.aff;
  assert(S.resolveContract(W, col.id, 'cover').ok && tgt.pRel.aff > t0 && (W.player.deeds.mercy || 0) >= 1, 'covering the debt is a mercy');
});

test('GateBox Care: Mercy filters options as Authorship drops, PUSH BACK restores them, asking her costs Authorship', () => {
  const W = S.createWorld({ originId: 'drifter', seed: 55 });
  const ev = { id: 'ev_x', title: 'T', body: 'B', choices: [
    { label: 'a', effect: 'noop' }, { label: 'b', effect: 'noop' }, { label: 'c', effect: 'noop', care: 1 }, { label: 'd', effect: 'noop' }] };
  const hidden = () => G.GBD.visibleChoices(W, ev).filter(v => v.hidden).length;
  W.player.auth = 90; assert.strictEqual(hidden(), 0, 'tier 0 shows all');
  W.player.auth = 50; assert.strictEqual(hidden(), 1, 'tier 1 hides one');
  W.player.auth = 20; assert.strictEqual(hidden(), 2, 'tier 2 shows rec + one');
  W.player.auth = 5;  assert.strictEqual(hidden(), 3, 'tier 3 shows only rec');
  W.pendingEvent = ev;
  assert(!S.resolveEventChoice(W, 0).ok, 'hidden option refused');
  const st = W.player.stress;
  assert(G.GBD.pushBack(W).ok && hidden() === 0 && W.player.stress === st + 20, 'push back reveals all, costs stress');
  assert(S.resolveEventChoice(W, 0).ok, 'then you can pick it');
  W.player.auth = 80;
  W.pendingEvent = { id: 'ev_y', title: 'T', body: 'B', choices: ev.choices.map(c => Object.assign({}, c)) };
  S.resolveEventChoice(W, 2, true);
  assert.strictEqual(W.player.auth, 75, 'asking Mercy costs 5 Authorship');
  // Every legacy event with a care pick marks exactly one
  const src = fs.readFileSync(path.join(ROOT, 'gatebox', 'gbsim.js'), 'utf8');
  assert(!/label: '[^']*\(\+\d/.test(src) && !/label: `[^`]*\(\+\d/.test(src), 'no stat numbers left in event labels');
});

test('Mercy lives in your home, covers short rent for Authorship, cannot be fought, and greets by Authorship', () => {
  const W = S.createWorld({ originId: 'drifter', seed: 66 });
  for (let i = 0; i < 12; i++) { S.advanceSlot(W); W.pendingShow = null; settle(W); }
  assert.strictEqual(W.npcs.mercy.loc, G.GBD.homeLoc(W), 'Mercy stays home');
  assert.strictEqual(C.startSkirmish(W, 'mercy'), null, 'no fighting Mercy');
  W.player.credits = 0; W.player.debt = 0;
  const a0 = W.player.auth;
  W.day = 13; W.slot = 3; W.pendingEvent = null;
  S.advanceSlot(W);   // day 14: rent
  assert.strictEqual(W.player.debt, 0, 'no rent debt; Mercy paid');
  assert(W.player.auth <= a0 - 8, 'stipend cost Authorship');
  W.player.mercyRent = false; W.player.credits = 0;
  W.day = 20; W.slot = 3; W.pendingEvent = null;
  S.advanceSlot(W);
  assert(W.player.debt > 0, 'told her no: rent goes on the debt');
  const r = S.socialAction(W, 'mercy', 'extort');
  assert(!r.ok && !r.startCombat, 'Mercy declines extortion');
});

test('Dez is asleep on paper: never arrested, no heat, until his Form 9-A goes through', () => {
  const W = S.createWorld({ originId: 'drifter', seed: 77 });
  let jailed = 0;
  for (let i = 0; i < 4 * 30; i++) {
    W.npcs.dez.heat = 90; W.npcs.dez.ambitionProg = 10;
    W.npcs.gant.loc = W.npcs.dez.loc;
    S.tickNPCs(W);
    if (W.npcs.dez.jailedDays > 0) jailed++;
  }
  assert.strictEqual(jailed, 0, 'scanners skip a sleeper');
  S.endOfDaySettlement(W);
  assert.strictEqual(W.npcs.dez.heat, 0, 'heat zeroed for sleepers');
});

test('WANTED at 70 heat and BARRED at -30 rep close shops and jobs', () => {
  const W = S.createWorld({ originId: 'drifter', seed: 88 });
  W.player.credits = 999;
  W.player.loc = 'spire';
  W.player.heat = 75;
  assert.strictEqual(G.GBD.shopState(W, 'spire'), 'WANTED');
  const spireItem = D.LOC_MAP.spire.shop[0];
  if (spireItem) assert(!S.buyItem(W, spireItem).ok, 'Spire will not sell to WANTED');
  const spireJob = D.ACTIVITIES.find(a => a.cat === 'job' && a.loc === 'spire');
  if (spireJob) assert(!S.canDoActivity(W, spireJob.id).ok, 'Spire will not hire WANTED');
  W.player.heat = 0;
  W.player.rep.crime = -40;
  assert.strictEqual(G.GBD.shopState(W, 'baja'), 'BARRED');
});

test('Crew loyalty falls when you hurt their people, and they leave with a cut at zero', () => {
  const W = S.createWorld({ originId: 'drifter', seed: 99 });
  W.npcs.kiki.pRel.aff = 60;
  assert(S.socialAction(W, 'kiki', 'recruit').ok && W.npcs.kiki.loyal === 6, 'recruit starts at 6');
  W.player.credits = 1000;
  for (let d = 0; d < 3; d++) { W.player.rep.crime -= 10; G.GBD.endOfDay(W); }
  assert(!W.player.crew.includes('kiki'), 'Kiki walked');
  assert(W.player.credits < 1000, 'and took a cut');
});

test('Old saves upgrade: new citizens, Authorship, story state appear on load', () => {
  const W = S.createWorld({ originId: 'drifter', seed: 111 });
  const old = JSON.parse(S.serializeWorld(W));
  for (const id of ['rosa', 'dez', 'mercy', 'della', 'hollis', 'lupe', 'benny', 'tico', 'june']) delete old.npcs[id];
  delete old.omens; delete old.rival; delete old.front; delete old.trip; delete old.player.menu;
  delete old.player.auth; delete old.player.deeds; delete old.player.titles;
  delete old.arcs; delete old.arcsDone; delete old.flags; delete old.today; old.ver = 1;
  const W2 = S.deserializeWorld(JSON.stringify(old));
  assert.strictEqual(Object.keys(W2.npcs).length, N);
  assert.strictEqual(W2.player.auth, 100);
  assert(W2.arcs && W2.arcsDone && W2.flags && W2.ver === 2, 'deep state present');
  assert(W2.omens.length === 2 && W2.rival && W2.player.menu === 50, 'year and City Two state present');
  for (let i = 0; i < 8; i++) { S.advanceSlot(W2); W2.pendingShow = null; settle(W2); }
});

test('A long life with all systems on stays healthy (6 seeds x 120 days)', () => {
  let shows = 0, arcs = 0, scenes = 0, cards = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const W = S.createWorld({ originId: D.ORIGINS[seed % 5].id, seed });
    for (let i = 0; i < 4 * 120 && !W.player.ended; i++) {
      if (i % 3 === 0) S.travelTo(W, D.LOCATIONS[(i * 7 + seed) % 8].id); else S.advanceSlot(W);
      if (W.pendingShow) { shows++; W.pendingShow = null; }
      if (W.pendingEvent) { if (W.pendingEvent.kind === 'arc') arcs++; if (W.pendingEvent.kind === 'witness') scenes++; if (W.pendingEvent.kind === 'card') cards++; }
      settle(W);
      if (i % 9 === 0) { const n = S.citizensAt(W, W.player.loc).find(x => x.id !== 'mercy'); if (n) S.socialAction(W, n.id, 'chat'); }
    }
    assert(Object.values(W.npcs).every(n => Number.isFinite(n.credits) && Number.isFinite(n.pRel.aff)), 'no NaN in the web');
    assert(Number.isFinite(W.player.auth) && W.player.auth >= 0 && W.player.auth <= 100, 'authorship in range');
    assert(S.deserializeWorld(S.serializeWorld(W)), 'save round-trips');
  }
  assert(shows > 100 && arcs > 30 && scenes > 20 && cards > 30, `shows=${shows} arcs=${arcs} scenes=${scenes} cards=${cards}`);
  console.log(`        -> 720 days: shows=${shows}, story beats=${arcs}, scenes=${scenes}, little things=${cards}`);
});

// ================= PHASES 3–4 =================
const GW = G.GBW;
// Resolve whatever scene is up with the first choice you can see that isn't "cancel" or an ending.
function pickFirst(W, pred = () => true) {
  const ev = W.pendingEvent;
  const rows = G.GBD.visibleChoices(W, ev).filter(r => !r.hidden && !r.locked && !(r.ch.fx && (r.ch.fx.trip === 'cancel' || r.ch.fx.end)) && !(r.ch.reqCredits > W.player.credits) && pred(r.ch));
  const r = S.resolveEventChoice(W, (rows[0] || { i: Math.max(0, G.GBD.careIdx(ev)) }).i, !rows.length);
  assert(r.ok, `choice failed in ${ev.id}: ${r.msg}`);
  return r;
}

test('Phase 3–4 content is well-formed and fits: 10 omens, 3 rivals, 40+ little things, 5 fronts, 12 road legs', () => {
  assert.strictEqual(G.OMENS.length, 10);
  assert.strictEqual(Object.keys(G.RIVALS).length, 3);
  assert(G.DECK.length >= 40, `deck has ${G.DECK.length}`);
  assert(G.DECK.filter(c => c.city === 2).length >= 10, 'City Two has its own cards');
  assert.strictEqual(G.FRONTS.length, 5);
  assert.strictEqual(G.ROAD.length, 12);
  const ids = new Set();
  const fill = t => t.replace(/\{P\}/g, 'WWWWWWWWWWWW').replace(/\{A\}/g, 'Linda-09');
  const spk = sp => sp === '' || sp === 'P' || sp === 'R' || sp === '$A' || D.CITIZEN_MAP[sp];
  for (const c of [...G.DECK, ...G.ROAD, Object.assign({ id: 'c2arrive' }, G.C2_ARRIVE), Object.assign({ id: 'kfc' }, G.KFC_ARRIVE)]) {
    assert(!ids.has(c.id), `duplicate ${c.id}`); ids.add(c.id);
    for (const k of Object.keys(c.need || {})) assert(NEED_KEYS.has(k), `${c.id}: need key ${k}`);
    assert(c.choices.filter(ch => ch.care).length <= 1, `${c.id}: >1 care choice`);
    assert(tw(`★ ${fill(c.title)}`) <= 470, `${c.id}: title too wide`);
    for (const [sp, t] of c.pages) { assert(spk(sp), `${c.id}: speaker ${sp}`); assert(wrapT(fill(t), 700).length <= (sp ? 5 : 6), `${c.id}: page too long`); }
    for (const ch of c.choices) {
      assert(tw(`[4] ${fill(ch.t)} (999 Cr) [LONG SHOT]`) <= 680, `${c.id}: choice too wide ${ch.t}`);
      for (const k of Object.keys(ch.need || {})) assert(NEED_KEYS.has(k), `${c.id}: choice need ${k}`);
      for (const o of ch.check ? [ch.check.pass, ch.check.fail] : [ch]) {
        for (const k of Object.keys(o.fx || {})) assert(FX_KEYS.has(k), `${c.id}: fx key ${k}`);
        for (const who of Object.keys(Object.assign({}, (o.fx || {}).aff, (o.fx || {}).npc))) assert(who === '$A' || D.CITIZEN_MAP[who], `${c.id}: fx names ${who}`);
        for (const [sp, t] of o.say || []) { assert(spk(sp), `${c.id}: say speaker ${sp}`); assert(wrapT(fill(t), 516).length <= 4, `${c.id}: aftermath too long`); }
        for (const it of Object.keys((o.fx || {}).item || {})) assert(D.ITEM_MAP[it], `${c.id}: item ${it}`);
      }
    }
  }
  for (const f of G.FRONTS) {
    assert(D.CITIZEN_MAP[f.a] && D.CITIZEN_MAP[f.b], `${f.id}: leaders`);
    for (const t of [f.call, f.day]) assert(wrapT(t, 700).length <= 6, `${f.id}: text too long`);
    for (const o of [f.winA, f.winB]) assert(wrapT(o.wire + ' Your side didn\'t.', 516).length <= 4, `${f.id}: outcome too long`);
  }
  for (const r of Object.values(G.RIVALS)) {
    for (const t of [r.intro, ...r.meet, r.win, r.lose, r.pact, r.leave]) assert(wrapT(t, 700).length <= 5, `${r.short}: line too long`);
    for (const l of r.locs) assert(D.LOC_MAP[l] && !D.LOC_MAP[l].city, `${r.short}: works ${l}`);
  }
  for (const o of G.OMENS) assert(wrapT(o.desc, 328).length <= 3, `omen ${o.id} desc too long`);
});

test('Omens: two a year, different by seed, they move prices and pay, and a new year rolls new ones and a new rival', () => {
  const sets = new Set();
  for (let seed = 1; seed <= 20; seed++) sets.add(S.createWorld({ seed }).omens.slice().sort().join('+'));
  assert(sets.size >= 8, `only ${sets.size} omen pairs over 20 seeds`);
  const W = S.createWorld({ seed: 5 });
  W.player.loc = 'mall';
  W.omens = ['road', 'lonely'];
  const base = S.itemPrice(W, 'mall_ramen', 'mall'), baseVhs = S.itemPrice(W, 'leno_vhs', 'mall', true);
  W.omens = ['famine', 'leno'];
  assert(S.itemPrice(W, 'mall_ramen', 'mall') > base, 'famine raises food prices');
  assert(S.itemPrice(W, 'leno_vhs', 'mall', true) > baseVhs * 1.7, 'tape craze doubles what tapes sell for');
  W.omens = ['flood', 'boom'];
  W.player.loc = 'baja';
  const r = S.executeActivity(W, 'job_smuggle', { noAdvance: true });
  W.omens = ['road', 'lonely'];
  const r2 = S.executeActivity(W, 'job_smuggle', { noAdvance: true });
  assert(r.payDelta >= r2.payDelta + 20, `wet year + boom pays more (${r.payDelta} vs ${r2.payDelta})`);
  const rival0 = W.rival.id, y0 = W.year;
  W.day = 336; W.slot = 3; W.pendingEvent = null;
  S.advanceSlot(W);
  assert.strictEqual(W.year, y0 + 1, 'new year');
  assert(W.rival.id !== rival0, 'new rival');
  assert(W.today.some(s => s.k === 'omen'), 'Face announces the omens');
});

test('The other hustler takes jobs off the Board; you can take them back, beat them, or split it', () => {
  const W = S.createWorld({ seed: 77 });
  const rv = W.rival;
  rv.power = 60;
  for (let i = 0; i < 4 * 40 && !rv.stolen.length; i++) { W.player.loc = 'tenement'; S.advanceSlot(W); W.pendingEvent = null; W.pendingShow = null; }
  assert(rv.stolen.length, 'stole a job');
  for (const k of Object.keys(W.player.stats)) W.player.stats[k] = 95;
  W.player.loc = rv.loc; rv.lastMet = 0;
  const ev = GW.startRival(W);
  assert(ev && ev.kind === 'rival' && ev.pic === G.RIVALS[rv.id].pic, 'rival scene with their portrait');
  const n0 = W.board.length;
  pickFirst(W, ch => ch.t === 'Take a job back.');
  assert.strictEqual(W.board.length, n0 + 1, 'job back on the Board');
  rv.power = 10; rv.lastMet = 0; W.player.loc = rv.loc;
  GW.startRival(W);
  pickFirst(W, ch => ch.t === 'Settle it outside.');
  assert(rv.gone, 'rival left the district');
  assert(W.wire.some(w => w.text === G.RIVALS[rv.id].leave), 'their leaving made the wire');
  const W2 = S.createWorld({ seed: 78 });
  W2.rival.aff = 20; W2.player.loc = W2.rival.loc;
  GW.startRival(W2);
  pickFirst(W2, ch => ch.t === 'Split the board with them.');
  assert(W2.rival.pact, 'partners');
  W2.day = 13; W2.slot = 3; S.advanceSlot(W2);
  assert(W2.wire.some(w => /sent your cut: 25 Cr/.test(w.text)), 'weekly cut paid');
});

test('The deck: never one of the last 8, only this city\'s cards, and {A} is somebody standing there', () => {
  const W = S.createWorld({ seed: 9 });
  const seen = [];
  for (let i = 0; i < 80; i++) {
    W.pendingEvent = null;
    W.player.loc = D.LOCATIONS[i % 8].id;
    W.slot = i % 4;
    for (const n of Object.values(W.npcs)) if (n.id !== 'mercy' && i % 3 === 0) n.loc = W.player.loc;
    const ev = GW.rollCard(W);
    if (!ev) continue;
    const c = G.DECK.find(x => x.id === ev.card);
    assert(!c.city, `City Two card ${c.id} in City One`);
    assert(!/\$A|\{A\}/.test(JSON.stringify(ev)), `${c.id}: unbound $A`);
    if (c.need && c.need.here) assert(W.npcs[ev.npc] && W.npcs[ev.npc].loc === W.player.loc, `${c.id}: {A} isn't here`);
    assert(!seen.slice(-8).includes(c.id), `${c.id} repeated inside 8`);
    seen.push(c.id);
    pickFirst(W);
  }
  assert(new Set(seen).size >= 20, `only ${new Set(seen).size} different cards`);
  W.pendingEvent = null; W.player.loc = 'blocks';
  for (let i = 0; i < 12; i++) { W.pendingEvent = null; const ev = GW.rollCard(W); if (ev) assert(G.DECK.find(x => x.id === ev.card).city === 2, 'City Two card in City Two'); }
});

test('Fronts: called a week ahead, people pick sides by faction and love, your crew follows you, the day settles it', () => {
  const W = S.createWorld({ seed: 21 });
  W.player.loc = 'mall';
  for (let i = 0; i < 4 * 200 && !W.front; i++) { S.advanceSlot(W, { skipEvent: true }); W.pendingShow = null; }
  assert(W.front, 'a front got called');
  const f = W.front, def = G.FRONTS.find(x => x.id === f.id);
  assert.strictEqual(f.day - W.day, 7, 'a week ahead');
  assert(f.A.includes(def.a) && f.B.includes(def.b), 'leaders on their own sides');
  W.pendingEvent = null;
  const call = GW.rollFront(W);
  assert(call && call.kind === 'fcall', 'you get asked');
  const friend = Object.values(W.npcs).find(n => !n.asleep && !G.GBD.isFixed(n) && n.id !== def.a && n.id !== def.b && D.CITIZEN_MAP[n.id].home && !D.LOC_MAP[D.CITIZEN_MAP[n.id].home].city && !f.A.includes(n.id));
  W.player.crew = [friend.id];
  pickFirst(W, ch => ch.fx && ch.fx.front === 'a');
  assert(W.front.side === 'a' && W.front.A.includes(friend.id), 'your crew follows you');
  const d0 = JSON.stringify(W.district);
  W.day = W.front.day; W.slot = 1; W.pendingEvent = null;
  const ev = GW.rollFront(W);
  assert(ev && ev.kind === 'front', 'the day comes');
  const r = pickFirst(W, ch => ch.t === 'Hold the line.');
  assert(!W.front, 'front settled');
  assert(r.say.some(([, t]) => t.includes('Your side')), 'you hear how your side did');
  assert(JSON.stringify(W.district) !== d0, 'the district changed');
  assert(W.today.some(s => s.k === 'front'), 'Face hears about it');
  assert((W.player.deeds.fronts || 0) === 1, 'deed');
  // Missed fronts still happen
  const W2 = S.createWorld({ seed: 22 });
  W2.front = { id: 'strike', day: W2.day, side: null, called: true, A: [], B: [] };
  W2.slot = 3; S.advanceSlot(W2, { skipEvent: true });
  assert(!W2.front && W2.wire.some(w => /Foundry|belt/.test(w.text)), 'front settles without you');
});

test('Interstate 80: Kiki\'s van to City Two and back, cargo pays, City Two has its own board, jobs and allotment', () => {
  const W = S.createWorld({ seed: 33 });
  W.player.loc = 'baja'; W.player.credits = 300; W.npcs.kiki.pRel.aff = 30;
  assert(GW.roads(W).some(r => r.kind === 'out'), 'the road leaves from the Sluice');
  assert.strictEqual(GW.fare(W), W.omens.includes('road') ? 0 : 0, 'friends ride free');
  W.npcs.kiki.pRel.aff = 0;
  if (!W.omens.includes('road')) assert.strictEqual(GW.fare(W), 60, 'strangers pay a fare');
  W.npcs.kiki.pRel.aff = 30;
  assert(GW.startTrip(W, 'out').ok);
  pickFirst(W, ch => ch.t === 'Carry crates for her.');
  assert.strictEqual(W.trip.cargo, 4);
  let legs = 0;
  while (W.pendingEvent && W.pendingEvent.kind === 'road') { legs++; pickFirst(W, ch => !(ch.fx && ch.fx.cargo < 0) && !(ch.check)); }
  assert.strictEqual(legs, 3, 'three legs of road');
  assert.strictEqual(W.player.loc, 'lot', 'arrived at Lot 3');
  assert(W.wire.some(w => /Lot 3/.test(w.text)), 'arrival on the wire');
  assert(W.pendingEvent && W.pendingEvent.kind === 'c2intro', 'Della meets you');
  pickFirst(W);
  assert(GW.inC2(W), 'in City Two');
  assert(W.board.length && W.board.every(c => D.LOC_MAP[D.CITIZEN_MAP[c.giverId].home].city === 2), 'City Two board');
  assert(!S.canDoActivity(W, 'job_foundry').ok && S.canDoActivity(W, 'job_window').ok, 'this city\'s jobs only');
  assert(W.player.schedule.includes('job_window'), 'City Two week loaded');
  assert(!S.travelTo(W, 'mall').ok, 'can\'t walk to the other city');
  const m0 = W.player.menu;
  S.executeActivity(W, 'job_window', { noAdvance: true });
  assert(W.player.menu > m0, 'window shift raises standing');
  W.player.loc = 'blocks';
  S.executeActivity(W, 'job_kitchen', { noAdvance: true });
  assert(W.player.menu < m0 + 4, 'Lupe\'s kitchen lowers it');
  W.player.menu = 60; W.player.stress = 50; W.player.heat = 0;
  W.slot = 3; S.advanceSlot(W, { skipEvent: true });
  assert(W.player.stress < 50 + 2, 'allotment eases the day');
  W.player.menu = 10; W.player.stress = 50; W.slot = 3; S.advanceSlot(W, { skipEvent: true });
  assert(W.wire.some(w => /bad beep/.test(w.text)), 'low standing: no dinner');
  assert(S.itemPrice(W, 'gordita_pack', 'boulevard') < S.itemPrice(W, 'gordita_pack', 'baja') * 0.5, 'gorditas are normal there');
  // The chicken city
  W.pendingEvent = null; W.player.loc = 'lot';
  assert(GW.startTrip(W, 'kfc').ok);
  while (W.pendingEvent && W.pendingEvent.kind === 'road') pickFirst(W, ch => !ch.check);
  assert(W.pendingEvent && W.pendingEvent.kind === 'kfc', 'the chicken city');
  pickFirst(W);
  assert(W.flags.kfc_done && W.player.loc === 'lot', `rumor settled, back at Lot 3 (${W.player.loc})`);
  assert(W.today.some(s => s.k === 'kfc') || (W.lastShow && JSON.stringify(W.lastShow).includes('chicken')), 'Face hears about the chicken');
  // Home again
  W.pendingEvent = null;
  assert(GW.startTrip(W, 'home').ok);
  while (W.pendingEvent && W.pendingEvent.kind === 'road') pickFirst(W, ch => !ch.check);
  assert.strictEqual(W.player.loc, 'baja', 'back at the Sluice');
  assert(W.player.schedule.includes('job_foundry'), 'City One week restored');
});

test('A life on Gordita Boulevard: lease in City Two only, three friends and a work there, and the ending opens', () => {
  const W = S.createWorld({ seed: 44 });
  W.player.credits = 2000;
  assert(!S.upgradeHousing(W, 'unit').ok, 'can\'t sign for City Two from City One');
  W.player.loc = 'blocks'; W.player.scheduleCity = 2;
  assert(!S.upgradeHousing(W, 'storefront').ok, 'can\'t sign for City One from City Two');
  assert(S.upgradeHousing(W, 'unit').ok, 'moved into a Family Unit');
  assert.strictEqual(G.GBD.homeLoc(W), 'blocks');
  assert(!S.eligibleEndings(W).includes('franchise'));
  W.npcs.june.pRel.aff = 60; W.npcs.lupe.pRel.aff = 60; W.npcs.hollis.pRel.aff = 60;
  W.player.credits = 3000; W.works.push('room'); W.arcsDone.push('june', 'lupe'); W.day = 60;
  assert(S.eligibleEndings(W).includes('franchise'), 'ending opens');
});

test('Every box a player reads fits: greetings, places, endings, shop, last pages above choices', () => {
  const fit = (t, px, n, lab) => assert(wrapT(t, px).length <= n, `${lab} (${wrapT(t, px).length}/${n}): ${String(t).slice(0, 60)}`);
  const rumor = ' [RUMOR LEARNED: Linda-09 roughed up Kiki in BAJA SLUICE.]';
  for (const c of D.CITIZENS) for (const t of [...Object.values(c.lines || {}), ...Object.values(c.talk || {})]) fit(t + rumor, 708, 4, c.id + ' greeting');
  for (const l of D.LOCATIONS) { fit(l.desc, 210, 5, 'map ' + l.id); fit(l.desc, 728, 2, 'hub ' + l.id); }
  for (const e of D.ENDINGS) { fit(e.summary, 312, 3, 'chronicle ' + e.id); fit('Path: ' + e.reqText, 312, 3, 'path ' + e.id); }
  for (const o of D.ORIGINS) fit(o.desc, 222, 4, 'origin ' + o.id);
  for (const h of D.HOUSING) fit(h.desc, 560, 2, 'housing ' + h.id);
  for (const it of D.ITEMS) fit(it.desc, 580, 2, 'item ' + it.id);
  const fill = t => String(t).replace(/\{\w\}/g, 'Linda-09');
  const last = (id, sc) => {
    const pg = sc.pages || [['', sc.body]], [sp, t] = pg[pg.length - 1];
    fit(fill(t), 700, Math.floor((484 - (sc.choices || []).length * 26 - 294) / 20) - (sp ? 1 : 0), id + ' last page');
  };
  for (const [id, a] of Object.entries(G.ARCS)) for (const b of a.beats.flat()) last(id, b);
  for (const c of [...G.DECK, ...G.ROAD, G.C2_ARRIVE, G.KFC_ARRIVE]) last(c.id || 'arrive', c);
});

test('Every citizen is whole: role, real faction, real places, a combat block, all five lines', () => {
  for (const c of D.CITIZENS) {
    for (const k of ['name', 'short', 'role', 'bio', 'portrait', 'col']) assert(c[k], `${c.id}.${k}`);
    assert(D.FACTIONS[c.faction], `${c.id} faction ${c.faction}`);
    for (const l of [c.home, c.work, c.hangout, ...c.schedule]) assert(D.LOC_MAP[l], `${c.id} place ${l}`);
    assert(c.combat && c.combat.hp > 0 && c.combat.skill, `${c.id} combat`);
    for (const k of ['stranger', 'warm', 'ally', 'rival', 'lover']) assert(c.lines[k], `${c.id}.lines.${k}`);
    for (const i of c.likes) assert(D.ITEM_MAP[i], `${c.id} likes ${i}`);
  }
});

test('More to say: every citizen has extra lines that fit, name real neighbors, and rotate', () => {
  const T = vm.runInContext('TALK', ctx);
  const rumor = ' [RUMOR LEARNED: Linda-09 roughed up Kiki in BAJA SLUICE.]';
  for (const c of D.CITIZENS) {
    if (c.id === 'mercy') continue;
    const t = T[c.id];
    assert(t, `${c.id} has more lines`);
    for (const k of ['stranger', 'warm', 'ally', 'lover', 'rival']) assert(t[k] && t[k].length, `${c.id}.${k}`);
    for (const id of Object.keys(t.about || {})) {
      assert(D.CITIZEN_MAP[id] && id !== c.id, `${c.id} talks about ${id}`);
      assert.strictEqual(G.GBW.cityOf(D.CITIZEN_MAP[id].home), G.GBW.cityOf(c.home), `${c.id} and ${id} live in the same city`);
    }
    const all = [...['stranger', 'warm', 'ally', 'lover', 'rival'].flatMap(k => t[k]), t.night, ...Object.values(t.about || {})].filter(Boolean);
    for (const line of all) assert(wrapT(line + rumor, 708).length <= 4, `${c.id} line too long: ${line.slice(0, 50)}`);
  }
  // Ten chats with Kiki in a row: at least five different things said, no line twice in a row
  const W = S.createWorld({ seed: 70 });
  const k = W.npcs.kiki; W.player.loc = k.loc; k.pRel.aff = 30;
  const said = [];
  for (let i = 0; i < 10; i++) { W.player.loc = k.loc; said.push(S.socialAction(W, 'kiki', 'chat').msg); k.pRel.aff = 30; }
  assert(new Set(said).size >= 5, `variety: ${new Set(said).size}`);
  for (let i = 1; i < said.length; i++) assert.notStrictEqual(said[i], said[i - 1], 'no repeat back to back');
  // Someone standing next to you gets mentioned
  let hit = false;
  for (let i = 0; i < 16 && !hit; i++) { S.advanceSlot(W, { skipEvent: true }); W.npcs.gant.loc = k.loc = W.player.loc; W.npcs.gant.jailedDays = 0; W.pendingEvent = null; hit = /Gant.s pretending/.test(vm.runInContext("npcGreeting", ctx)(W, k)); }
  assert(hit, 'Kiki mentions Gant when he is there');
});

test('Everybody lives here: every citizen is a life that starts, works, fits, and can end', () => {
  const L = vm.runInContext('({ LIVES, GBL, ENDING_MAP, relKey, rollEmergentEvent })', ctx);
  const fit = (t, px, n, lab) => assert(wrapT(t, px).length <= n, `${lab} (${wrapT(t, px).length}/${n}): ${String(t).slice(0, 60)}`);
  assert.strictEqual(Object.keys(L.LIVES).length, N, 'a life for everybody');
  let roles = 0, done = 0;
  for (const c of D.CITIZENS) {
    const id = c.id, life = L.LIVES[id];
    assert(life && D.LOC_MAP[life.at], `${id} has a life at a real place`);
    assert.strictEqual(life.jobs.length, 3, `${id} has three role scenes`);
    fit(life.end.epilogue, 664, 5, `${id} epilogue`);
    for (const j of life.jobs) {
      fit(j.pages[0][1], 700, Math.floor((484 - j.choices.length * 26 - 294) / 20) - (j.pages[0][0] ? 1 : 0), `${id} role page`);
      const js = JSON.stringify(j);
      assert(!js.includes(`["${id}",`) && !js.includes(`"${id}":`), `${id}'s own scene doesn't need ${id}`);
      for (const m of js.matchAll(/\["(\w+)",/g)) assert(D.CITIZEN_MAP[m[1]], `${id} scene speaker ${m[1]}`);
    }
    const W = S.createWorld({ seed: 500 + roles, lifeId: id });
    const p = W.player;
    assert.strictEqual(p.lifeId, id);
    assert(!W.npcs[id], `${id} is you, not a neighbor`);
    assert(!Object.keys(W.rel).some(k => k.split(':').includes(id)), `${id} has no web row left`);
    assert.strictEqual(G.GBW.cityOf(p.loc), G.GBW.cityOf(c.home), `${id} starts in their own city`);
    assert.strictEqual(p.careerTitle, life.title || c.role);
    assert(W.pendingEvent && W.pendingEvent.id === 'life_intro', `${id} intro`);
    if (id === 'mercy') assert(W.flags.mercy_free, 'Mercy starts free');
    settle(W);
    // Four months of that life: the role each day it's possible, then the planned week
    const start = p.lifeProg;
    for (let d = 0; d < 120 && !p.ended; d++) {
      if (!p.jailedDays && G.GBW.cityOf(p.loc) === G.GBW.cityOf(life.at)) { p.loc = life.at; }
      const r = L.GBL.canRole(W);
      if (r && r.ok) { assert(L.GBL.startRole(W).ok); assert.strictEqual(W.pendingEvent.kind, 'role'); roles++; settle(W); }
      for (let k = 0; k < 4 && !p.ended; k++) { S.advanceSlot(W); settle(W); }
      assert(!W.npcs[id], `${id} never comes back as a neighbor`);
    }
    assert(p.lifeProg > start || p.lifeProg === 100, `${id} ambition moves (${start} -> ${p.lifeProg})`);
    // Make it come true and close the book
    p.ended = false; p.lifeProg = 100; p.lifeOffered = null; p.debt = 0; p.stress = 20; W.pendingEvent = null; W.pendingCombat = null; W.trip = null; p.jailedDays = 0;
    L.rollEmergentEvent(W);
    assert(W.pendingEvent && W.pendingEvent.id === 'life_done', `${id} life ending offered`);
    p.auth = 100; S.resolveEventChoice(W, 0);
    for (let i = 0; i < 3; i++) { assert.strictEqual(W.pendingEvent.kind, 'lifeday', `${id} last day`); assert(!/\{[A-Z]+\}|\$[AB]/.test(JSON.stringify(W.pendingEvent)), `${id} last day filled in`); W.lifeDay.tally = 6; S.resolveEventChoice(W, 1); }
    assert(p.ended && p.endingId === 'life_' + id && L.ENDING_MAP[p.endingId].title === life.end.title, `${id} sealed`);
    done++;
    // A save of a life loads back as that life
    const W2 = S.deserializeWorld(S.serializeWorld(W));
    assert(!W2.npcs[id] && W2.player.lifeId === id, `${id} save keeps the life`);
  }
  console.log(`        -> ${done} lives sealed, ${roles} role scenes played`);
  // Kiki drives her own van, free, with a friend riding along
  const K = S.createWorld({ seed: 9, lifeId: 'kiki' }); settle(K);
  K.player.loc = 'baja';
  assert.strictEqual(G.GBW.fare(K), 0);
  assert(G.GBW.startTrip(K, 'out').ok && K.trip.driver !== 'kiki' && K.npcs[K.trip.driver], 'shotgun is a real neighbor');
});

// ================= PHASE 6 =================
const M = vm.runInContext('({ GBM, GBL, PLANS, NYE, LIFE_DAY, WORKS, COMFORTS, NIGHTS, NIGHT_SCENES, GIGS, SWEEPS, RIOTS, RERUN, RERUN_CARDS, DECK_MORE, PIC_FALLBACK: CG_FALLBACK, executeActivity })', ctx);

test('Phase 6 scenes are well-formed and fit: last jobs, New Year, gigs, trouble, Rerun, cards', () => {
  const fit = (t, px, n, lab) => assert(wrapT(fill(t), px).length <= n, `${lab} (${wrapT(fill(t), px).length}/${n}): ${String(t).slice(0, 60)}`);
  const fill = s => String(s).replace(/\{P\}/g, 'WWWWWWWWWWWW').replace(/\{AMB\}/g, 'Citywide Truth Signal').replace(/\{\w\}/g, 'Linda-09');
  const all = [...M.NYE, ...M.LIFE_DAY, ...M.GIGS, ...M.SWEEPS, ...M.RIOTS, ...M.RERUN_CARDS, ...M.DECK_MORE, ...M.NIGHT_SCENES.cards];
  for (const [id, P] of Object.entries(M.PLANS)) {
    assert.strictEqual(P.steps.length, 3); assert.strictEqual(P.finale.length, 3); assert(D.LOC_MAP[P.at], id);
    fit(P.win, 664, 4, id + ' win'); fit(P.lose, 516, 4, id + ' lose');
    all.push(...P.steps, ...P.finale);
    for (const f of P.finale) assert(f.choices.some(c => !c.check && !c.fx.cost), `${id} ${f.title}: always a way through`);
    for (const f of P.finale) for (const c of f.choices) if (c.check) assert(c.check.pass.fx.tally === 2, `${id} "${c.t}" pass counts`);
    for (const s of P.steps) { assert(D.LOC_MAP[s.at]); assert(tw('★ ' + s.go) <= 236, s.go); for (const c of s.choices) assert((c.fx || c.check.pass.fx).plan, `${id} "${c.t}" moves the plan`); }
  }
  for (const b of all) {
    const id = b.id || b.title;
    for (const [sp] of [...b.pages, ...b.choices.flatMap(c => c.check ? [...c.check.pass.say, ...c.check.fail.say] : c.say)]) assert(!sp || /^\$[AB]$/.test(sp) || D.CITIZEN_MAP[sp], `${id} speaker ${sp}`);
    for (const k of Object.keys(b.need || {})) assert(NEED_KEYS.has(k), `${id} need ${k}`);
    b.pages.forEach(([sp, t], i) => fit(t, 700, i < b.pages.length - 1 ? (sp ? 5 : 6) : Math.floor((484 - b.choices.length * 26 - 294) / 20) - (sp ? 1 : 0), id + ' page'));
    assert(tw(`★ ${fill(b.title)} (3/3)`) <= 470, id + ' title');
    assert(b.choices.filter(c => c.care).length <= 1, id + ' care');
    for (const c of b.choices) {
      assert(tw(`[4] ${fill(c.t)} (999 Cr) [LONG SHOT]`) <= 680, `${id} label ${c.t}`);
      for (const o of c.check ? [c.check.pass, c.check.fail] : [c]) {
        for (const k of Object.keys(o.fx || {})) assert(FX_KEYS.has(k), `${id} "${c.t}" fx ${k}`);
        for (const [, t] of o.say || []) fit(t, 516, 4, `${id} say`);
      }
    }
    const cg = b.cg; if (cg) { const js2 = fs.readFileSync(path.join(ROOT, 'gatebox', 'gbimg.js'), 'utf8'); assert(js2.includes(cg + ':') || js2.includes(M.PIC_FALLBACK[cg] + ':'), `${id} picture ${cg}`); }
  }
  for (const x of [...M.WORKS, ...M.COMFORTS, ...M.NIGHTS]) { fit(x.desc, 236, 2, x.id); assert(tw(x.name) <= 236, x.name); if (x.say) fit(x.say, 516, 4, x.id + ' say'); }
  for (const t of [...M.RERUN.use, ...M.RERUN.thin, M.RERUN.lost, ...vm.runInContext('WAKE_LINES', ctx)]) fit(t, 516, 4, 'rerun');
  assert.strictEqual(new Set(G.DECK.map(c => c.id)).size, G.DECK.length, 'card ids are unique');
  for (const g of M.GIGS) fit(g.post, 276, 4, g.id + ' post');
});

test('A last job: needs, three places days apart, a night in three parts; losing sets you back, winning ends it', () => {
  for (const id of Object.keys(M.PLANS)) for (const win of [false, true]) {
    const W = S.createWorld({ seed: 300 }), p = W.player; settle(W);
    assert(!M.GBM.begin(W, id).ok, `${id} not on day one`);
    p.credits = 9000; p.home = id === 'franchise' ? 'unit' : 'suite'; p.debt = 0; p.compliance = 95; W.district.unrest = 70; W.works = M.WORKS.map(w => w.id);
    W.day = 60; p.completedContracts = 12; p.deeds.trips = 5; W.arcsDone = D.CITIZENS.map(c => c.id);
    for (const k in p.rep) p.rep[k] = 90; for (const k in p.stats) p.stats[k] = 100;
    for (const n of Object.values(W.npcs)) { n.pRel.aff = 80; n.pRel.met = true; }
    assert(M.GBM.begin(W, id).ok, `${id} starts`);
    if (!win) for (const k in p.stats) p.stats[k] = 1;
    for (let i = 0; i < 3; i++) {
      W.pendingEvent = null; W.pendingCombat = null; p.jailedDays = 0; p.stress = 10; p.hp = p.maxHp;
      const inf = M.GBM.stepInfo(W);
      if (i) assert(inf.wait > 0 && !M.GBM.startStep(W).ok, `${id} has to wait`);
      W.day = W.plan.next; p.loc = inf.at;
      assert(M.GBM.startStep(W).ok, `${id} step ${i}`);
      const c = W.pendingEvent.choices.findIndex(c => !c.check && !(c.fx.fight));
      assert(S.resolveEventChoice(W, c).ok);
      assert.strictEqual(W.plan.step, i + 1);
    }
    W.pendingEvent = null; W.pendingCombat = null; p.jailedDays = 0; W.day = W.plan.next; p.loc = M.PLANS[id].at; p.stress = 10; p.hp = p.maxHp;
    assert(M.GBM.startStep(W).ok);
    for (let i = 0; i < 3; i++) {
      const ch = W.pendingEvent.choices;
      p.auth = 100;
      const k = win ? ch.findIndex(c => c.check) : ch.findIndex(c => c.care);
      assert(S.resolveEventChoice(W, k).ok, `${id} stage ${i}`);
    }
    if (win) { assert(p.ended && p.endingId === id && p.endLine, `${id} won`); assert(M.GBM.fates(W).length === 6); for (const f of M.GBM.fates(W)) assert(wrapT(f.text, 266).length <= 5, `fate fits: ${f.text}`); }
    else if (!p.ended) assert(W.plan && W.plan.next === W.day + 10, `${id} lost, can regroup`);
    else assert(id === 'executive', `${id} can't be won by letting Mercy choose`);
  }
});

test('A fight can settle a stage of the night', () => {
  const W = S.createWorld({ seed: 5 }); settle(W);
  W.plan = { id: 'syndicate', step: 3, pts: 6, next: W.day, tally: 2, stage: 2 };
  W.player.loc = 'baja'; W.pendingEvent = null; W.player.jailedDays = 0;
  assert(M.GBM.startStep(W).ok); W.plan.tally = 2; W.plan.stage = 2;
  W.pendingEvent.choices = M.PLANS.syndicate.finale[2].choices;
  const r = S.resolveEventChoice(W, 0);
  assert.strictEqual(r.startCombat, 'vex');
  C.startSkirmish(W, 'vex'); W.pendingCombat.done = true; W.pendingCombat.outcome = 'win'; C.closeCombat(W);
  assert(W.player.ended && W.player.endingId === 'syndicate');
});

test('Rerun: works, then works less, hooks you, hurts to quit, can be cured; it spreads and can be stopped', () => {
  const W = S.createWorld({ seed: 8 }), p = W.player; settle(W);
  S.addItem(W, 'rerun', 12);
  const drop = () => { p.stress = 100; W.pendingEvent = null; S.useOrEquipItem(W, 'rerun'); return 100 - p.stress; };
  W.npcs.niko.loc = p.loc; assert(!S.socialAction(W, 'niko', 'gift', 'rerun').ok, 'not a present');
  const first = drop();
  assert(M.GBM.checkBonus(W) === 10 && p.rr.habit === 14);
  for (let i = 0; i < 4; i++) { p.rr.habit += 14; }
  const w0 = p.stats.wit; p.rr.habit = 70; p.rr.glow = -1;
  const later = Math.round(52 * (1 - 70 / 130)); assert(later < first, 'tolerance');
  p.stress = 10; p.rr.last = W.day - 3; M.GBM.rerunDay(W);
  assert(p.stress > 10 && p.rr.habit === 66, 'going without hurts, and works');
  p.loc = 'clinic'; p.credits = 1000; p.jailedDays = 0; W.pendingEvent = null;
  assert(M.GBM.doNight(W, 'cot').ok && p.rr.habit === 0, 'three days on the cot');
  W.rerun = 100; let n = 0;
  for (let i = 1; i <= 20; i++) { W.day = i * 7; W.rerun = 100; M.GBM.rerunDay(W); n = Math.max(n, M.GBM.hooked(W).length); }
  assert(n >= 1, 'neighbors get hooked');
  for (const x of M.GBM.hooked(W)) assert(D.CITIZEN_MAP[x.id].age >= 21, 'adults only');
  const who = M.GBM.hooked(W)[0] || W.npcs.kiki; who.hooked = 1; p.credits = 500;
  assert(M.GBM.helpClean(W, who.id).ok && !who.hooked);
});

test('Money has somewhere to go: every work, comfort and night out can be bought and does something', () => {
  const W = S.createWorld({ seed: 21 }), p = W.player; settle(W);
  for (const w of M.WORKS) { p.credits = w.cost; p.loc = w.loc; assert(M.GBM.buyWork(W, w.id).ok, w.id); assert(p.credits === 0 && !M.GBM.buyWork(W, w.id).ok); }
  for (const c of M.COMFORTS) { p.credits = c.cost; assert(M.GBM.buyComfort(W, c.id).ok, c.id); }
  for (const x of M.NIGHTS) {
    W.pendingEvent = null; W.pendingShow = null; W.pendingCombat = null; p.jailedDays = 0; p.credits = x.cost; p.loc = x.loc || G.GBD.homeLoc(W); p.rr.habit = 50;
    if (x.id === 'round') W.npcs.yoko.loc = p.loc;
    assert(M.GBM.doNight(W, x.id).ok, x.id);
  }
  const total = [...M.WORKS, ...M.COMFORTS].reduce((a, x) => a + x.cost, 0);
  assert(total > 12000, `enough to soak up a year (${total})`);
  assert(S.deserializeWorld(S.serializeWorld(W)).works.length === M.WORKS.length);
});

test('Gigs are on the Board, open into a scene, and pay by what you choose; trouble rotates and rests', () => {
  const W = S.createWorld({ seed: 63 }), p = W.player; settle(W);
  S.refreshBoard(W);
  assert.strictEqual(W.board.filter(c => c.kind === 'gig').length, 2);
  for (let i = 0; i < 12; i++) {
    W.pendingEvent = null; W.pendingCombat = null; W.pendingShow = null; p.jailedDays = 0; S.refreshBoard(W);
    const c = W.board.find(c => c.kind === 'gig'); assert(!c.desc.includes('{'));
    p.activeContracts = [c]; p.loc = c.loc; const n = p.completedContracts;
    assert(S.resolveContract(W, c.id).ok && W.pendingEvent.kind === 'gig', c.gig);
    const ch = W.pendingEvent.choices.findIndex(x => !x.check && x.fx.mult >= 1);
    if (ch >= 0) { p.credits = 200; S.resolveEventChoice(W, ch); assert(p.completedContracts === n + 1 && !p.activeContracts.length, c.gig); }
  }
  const seen = new Set();
  for (let i = 0; i < 12; i++) { W.pendingEvent = null; M.GBM.trouble(W, 'sweep', 'gant'); seen.add(W.pendingEvent ? W.pendingEvent.title : 'classic'); W.day++; }
  assert.strictEqual(seen.size, M.SWEEPS.length + 1, 'every kind of sweep turns up before any repeats');
});

test('A save from before Phase 6 loads and plays on', () => {
  const W = S.createWorld({ seed: 71 });
  for (const k of ['works', 'cd', 'plan', 'rerun', 'gigRecent']) delete W[k];
  for (const k of ['comforts', 'bought', 'rr']) delete W.player[k];
  const O = S.deserializeWorld(S.serializeWorld(W));
  for (let i = 0; i < 40; i++) { settle(O); S.advanceSlot(O); }
  assert(O.player.rr && O.works && O.rerun !== undefined);
});

console.log(`\nALL ${pass} HEADLESS CHECKS PASSED (0 FAIL)`);
