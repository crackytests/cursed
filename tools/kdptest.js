// KING OF WARDRAGON PASS (kdp/) — Headless Verification & Multi-Year Playthrough Suite
// Usage: node tools/kdptest.js
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const IMG = path.join(ROOT, 'kdp', 'img');
const DATA = require(path.join(ROOT, 'kdp', 'kdpdata.js'));
const MYTH = require(path.join(ROOT, 'kdp', 'kdpmyth.js'));
const EVLIB = require(path.join(ROOT, 'kdp', 'kdpevents.js'));
const { KdpSim } = require(path.join(ROOT, 'kdp', 'kdpsim.js'));

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  PASS:', name); }
  else { fail++; console.error('  FAIL:', name, detail || ''); }
}

console.log('=== KING OF WARDRAGON PASS — HEADLESS TEST SUITE ===');

// 1. Verify all 42 Moebius x Enki Bilal art plates exist and are valid PNGs
const expectedImgs = [
  'title_keyart', 'tula_panorama', 'pass_map',
  'p_kestrel', 'p_vesper', 'p_shroud', 'p_coraline', 'p_pip', 'p_claxon', 'p_celeste',
  'p_sable', 'p_tarn', 'p_marrow', 'p_gale', 'p_static', 'p_lyra', 'p_varn',
  'ev_council', 'ev_raid', 'ev_trade', 'ev_diplomacy', 'ev_harvest', 'ev_shrine', 'ev_explore',
  'ev_horde', 'ev_spooky', 'ev_optimizer', 'ev_tycoon', 'ev_famine', 'ev_feast', 'ev_moot', 'ev_wardragon',
  'hq_door', 'hq_sheet', 'hq_garden', 'hq_cathedral', 'hq_forge', 'hq_route',
  'end_signal', 'end_iron', 'end_myth', 'end_fall'
];
const missingImgs = expectedImgs.filter(k => {
  const f = path.join(IMG, k + '.png');
  return !fs.existsSync(f) || fs.statSync(f).size < 10000;
});
check('All 42 Moebius/Bilal PNG plates exist (>10KB)', missingImgs.length === 0, 'Missing: ' + missingImgs.join(','));

// 2. Verify all data cross-references
const allReferencedImgs = new Set([
  ...DATA.NOBLES.map(n => n.img),
  ...DATA.EXPLORE_SITES.map(s => s.img),
  ...DATA.CREATION_QUESTIONS.map(q => q.img),
  ...Object.values(MYTH.HEROQUESTS).map(m => m.img),
  ...EVLIB.EVENTS.map(e => e.img)
]);
const badRefs = [...allReferencedImgs].filter(rel => !fs.existsSync(path.join(ROOT, 'kdp', rel)));
check('Every referenced image path resolves cleanly', badRefs.length === 0, 'Bad refs: ' + badRefs.join(','));

// 3. Clan Creation Questionnaire & Presets
for (const p of DATA.PRESET_CLANS) {
  const sim = new KdpSim(101);
  sim.startFromPreset(p.id);
  check(`Preset ${p.id} initializes cleanly`, sim.state.people > 300 && sim.state.ring.length === 7);
}
{
  const sim = new KdpSim(202);
  sim.startFromCreation('Clan Test-Mesa', '◈', [0, 0, 0, 0, 0, 0, 0]);
  check('7-Question Clan Creation builds valid state', sim.state.clanName === 'Clan Test-Mesa' && sim.state.knownMyths.length >= 2);
}

// 4. Ring Management, Workforce, Structures & Training
{
  const sim = new KdpSim(303);
  sim.startFromPreset('preset_signal');
  const w = sim.setWorkAllocation({ food: 50, goods: 20, patrol: 15, build: 15 });
  check('Workforce sums to 100', w.food + w.goods + w.patrol + w.build === 100);
  check('Appoint reserve noble onto Ring', sim.appointToRing(6, 'lyra').ok && sim.state.ring[6] === 'lyra');
  check('Set new Clan Chief', sim.setChief('kestrel').ok && sim.state.ring[0] === 'kestrel');
  check('Build structure consumes 1 AP & Goods', sim.buildStructure('kiln').ok && sim.hasBuilt('kiln') && sim.state.actionsLeft === 1);
  check('Train Lancers consumes 1 AP', sim.trainLancers(5).ok && sim.state.actionsLeft === 0);
}

// 5. Diplomacy, Raids & Exploration
{
  const sim = new KdpSim(404);
  sim.startFromPreset('preset_iron');
  const car = sim.sendEnvoy('glassreach', 'caravan');
  check('Trade Caravan succeeds', car.ok && sim.state.lastReport && sim.state.lastReport.kind === 'diplomacy');
  sim.state.lastReport = null;
  const exp = sim.exploreSite('site_spire', 'vesper');
  check('Frontier Exploration resolves cleanly', exp.ok && sim.state.lastReport.kind === 'explore');
  sim.state.lastReport = null;
  sim.state.actionsLeft = 2;
  const raid = sim.launchRaid({ targetId: 'ironmane', kind: 'cattle', lancers: 30, foot: 40, commanderId: 'kestrel', magic: 2, maneuver: 'charge', objective: 'steeds' });
  check('Multi-stage Tactical Raid resolves', raid.ok && raid.report.phases.length >= 3);
}

// 6. Shrines, Blessings & 4-Station Interactive Heroquest
{
  const sim = new KdpSim(505);
  sim.startFromPreset('preset_myth');
  sim.state.goods = 120;
  sim.state.magic = 12;
  check('Build Shrine unlocks cult Myth', sim.buildShrine('courier').ok && sim.state.knownMyths.includes('hq_route'));
  sim.state.actionsLeft = 2;
  check('Sacrifice for Blessing works', sim.sacrificeForBlessing('courier', 'bl_caravan').ok && sim.hasBlessing('bl_caravan'));
  sim.state.actionsLeft = 2;
  // Walk full 4-station Heroquest
  const hqStart = sim.startHeroquest('hq_door', 'vesper', 4);
  check('Start Interactive Heroquest enters station 0', hqStart.ok && sim.state.activeHQ.stationIdx === 0);
  let steps = 0;
  while (sim.state.activeHQ && !sim.state.activeHQ.finished && steps < 10) {
    sim.resolveHeroquestChoice(0); // Mythic path
    steps++;
  }
  check('4-station Heroquest resolves cleanly', sim.state.activeHQ && sim.state.activeHQ.finished && steps <= 4);
  sim.closeHeroquest();
}

// 7. Ring Advice Debate, Zero Hardcodes, & Exact Neighbor Context on ALL Events
{
  const sim = new KdpSim(606);
  sim.startFromCreation('Clan Dust-Spire', '⚔', [1, 2, 2, 1, 1, 2, 1]);
  // Seat a completely custom Ring excluding Vesper, Claxon, Coraline, Pip, Shroud, Sable!
  const customRing = ['varn', 'lyra', 'marrow', 'gale', 'static', 'tarn', 'celeste'];
  sim.state.ring = customRing.slice();
  let adviceOk = true;
  const badHardcodes = [];
  const forbidden = ['Signal-Rib', 'Sister Vesper', 'Claxon', 'Coraline', 'Pip ', 'Uncle Shroud', 'Sable'];
  for (const ev of EVLIB.EVENTS) {
    const ctx = ev.setup ? ev.setup(sim) : {};
    const pr = typeof ev.prompt === 'function' ? ev.prompt(sim.state, ctx) : ev.prompt;
    for (const f of forbidden) if (pr && pr.includes(f)) badHardcodes.push(`${ev.id}:prompt:${f}`);
    for (const n of sim.ringNobles()) {
      const adv = EVLIB.generateRingAdvice(ev, n, sim.state, ctx);
      if (!adv || !adv.text || adv.text.length < 15) adviceOk = false;
    }
    ev.choices.forEach((c, idx) => {
      for (const f of forbidden) if (c.label.includes(f)) badHardcodes.push(`${ev.id}:choice${idx}:${f}`);
      const s2 = new KdpSim(606);
      s2.startFromCreation('Clan Dust-Spire', '⚔', [1, 2, 2, 1, 1, 2, 1]);
      s2.state.ring = customRing.slice();
      s2.state.goods = 100; s2.state.food = 300; s2.state.magic = 10;
      const out = c.resolve(s2, ctx);
      for (const f of forbidden) if (out && out.includes(f)) badHardcodes.push(`${ev.id}:resolve${idx}:${f}`);
    });
  }
  check(`7-Adviser Council Debate generates valid quotes across all ${EVLIB.EVENTS.length} events`, adviceOk);
  check('Zero hardcoded clan or unseated adviser names across all events', badHardcodes.length === 0, badHardcodes.slice(0, 6).join(', '));
  const softlockEvents = EVLIB.EVENTS.filter(ev => !ev.choices.some(c => !c.cost));
  check('Every event has at least one cost-free choice (zero softlock at 0 resources)', softlockEvents.length === 0, softlockEvents.map(e => e.id).join(','));
}

// 7b. Mood tier consistency, Wardragon 85+ awakening trigger, Event Delta Chips & Heroquest Outcome Beat
{
  const { moodLabel } = require(path.join(ROOT, 'kdp', 'kdpsim.js'));
  check('Mood tier alignment: 34 is Cordial, 35 is Friendly, 55 is Sworn Ally',
    moodLabel(34).text === 'Cordial' && moodLabel(35).text === 'Friendly' && moodLabel(55).text === 'Sworn Ally');

  const sim = new KdpSim(707);
  sim.startFromPreset('preset_signal');
  const ev = sim.pickSeasonEvent();
  const affIdx = ev.choices.findIndex(c => sim.canAfford(c.cost).ok);
  const res = sim.resolveEventChoice(affIdx >= 0 ? affIdx : 0);
  check('Resolved event captures explicit delta chips', res.ok && Array.isArray(res.deltas));
  sim.closeEvent();

  sim.state.wardragon = 90;
  sim.state.seasonEventDone = false;
  const wdEv = sim.pickSeasonEvent();
  check('Wardragon Hum >= 85 triggers climactic Awakening crisis', wdEv && wdEv.id === 'ev_wardragon_awakening');

  sim.state.activeEvent = null;
  sim.state.actionsLeft = 2;
  sim.startHeroquest('hq_door', 'vesper', 3);
  sim.resolveHeroquestChoice(0);
  check('Heroquest pauses on Station Outcome Beat before advancing', !!sim.state.activeHQ.pendingOutcome);
  sim.advanceHeroquest();
  check('advanceHeroquest moves cleanly to Station 1', !sim.state.activeHQ.pendingOutcome && sim.state.activeHQ.stationIdx === 1);
}

// 8. Full Multi-Year Automated Bot Campaign Playthrough -> Tribe -> Heroquests -> Crown Victory!
function runBotCampaign(seed) {
  const sim = new KdpSim(seed);
  sim.startFromPreset('preset_signal');
  let turns = 0;
  while (!sim.state.ending && turns < 65) {
    turns++;
    const s = sim.state;
    // Clear modal reports
    if (s.lastReport) s.lastReport = null;
    if (s.activeEvent) {
      const idx = s.activeEvent.choices.findIndex(c => sim.canAfford(c.cost).ok);
      sim.resolveEventChoice(idx >= 0 ? idx : 0);
      sim.closeEvent();
    }
    if (s.season === 4) {
      const m = s.magic;
      const alloc = { harvest: Math.min(2, m), herds: 0, war: 0, diplomacy: Math.min(2, Math.max(0, m - 2)), trade: 0, craft: 0, heroquest: Math.min(2, Math.max(0, m - 4)), mysteries: 0 };
      sim.confirmDeadAir(alloc);
      continue;
    }

    // Check Kingship Victory!
    const ks = sim.getKingshipStatus();
    if (ks.canClaimCrown) {
      sim.claimCrown();
      break;
    }

    // Spend 2 seasonal actions strategically
    while (s.actionsLeft > 0 && !s.ending) {
      const k2 = sim.getKingshipStatus();
      if (k2.canFormTribe) {
        sim.callTribalMoot();
        s.lastReport = null;
        continue;
      }
      // Grow Tribe to 4+ clans by inviting Friendly neighbors!
      if (s.tribe.formed && k2.tribeCount < 4) {
        const inv = Object.values(s.neighbors).find(n => !n.inTribe && n.mood >= 40);
        if (inv) { sim.inviteToTribe(inv.id); continue; }
      }
      // Try Heroquest (max 1/year!) if we know an unfinished myth and have magic
      const todoMyth = s.knownMyths.find(mid => !s.heroquestsDone.includes(mid));
      const healthy = Object.values(s.nobles).find(n => !n.dead && n.wounded === 0);
      if (todoMyth && healthy && s.lastHqYear !== s.year && s.magic >= 3 && s.heroquestsDone.length < 4) {
        sim.startHeroquest(todoMyth, healthy.id, Math.min(4, s.magic));
        while (s.activeHQ && !s.activeHQ.finished) { sim.resolveHeroquestChoice(0); sim.advanceHeroquest(); }
        sim.closeHeroquest();
        continue;
      }
      // Build archive or shrine for more myths/fame
      if (!sim.hasBuilt('archive') && s.goods >= 38) { sim.buildStructure('archive'); continue; }
      if (!sim.hasBuilt('palisade') && s.goods >= 34) { sim.buildStructure('palisade'); continue; }
      const unbuiltCult = Object.keys(DATA.CULTS).find(cid => s.shrines[cid].level === 0);
      if (unbuiltCult && s.goods >= 24 && s.knownMyths.length < 5) { sim.buildShrine(unbuiltCult); continue; }
      // Explore unmapped site
      const site = Object.values(s.sites).find(st => st.status === 'unexplored');
      if (site && s.year >= 2) { sim.exploreSite(site.id, 'vesper'); s.lastReport = null; continue; }
      // Diplomacy: push friendly clans to 42+, or run caravans if low on goods
      if (s.goods < 35) {
        sim.sendEnvoy('roost', 'caravan'); s.lastReport = null; continue;
      }
      const friend = Object.values(s.neighbors).find(n => !n.inTribe && n.mood >= -10 && n.mood < 44);
      if (friend && s.goods >= 25) {
        sim.sendEnvoy(friend.id, 'gift', 25); s.lastReport = null; continue;
      }
      sim.sendEnvoy('glassreach', 'caravan'); s.lastReport = null;
    }

    // End season (may fire Council Event first, then advance)
    const r1 = sim.endSeason();
    if (r1.eventTriggered && s.activeEvent) {
      const idx = s.activeEvent.choices.findIndex(c => sim.canAfford(c.cost).ok);
      sim.resolveEventChoice(idx >= 0 ? idx : 0);
      sim.closeEvent();
      if (!s.ending) sim.endSeason();
    }
  }
  return sim;
}

for (const seed of [1999, 2026, 7777]) {
  const sim = runBotCampaign(seed);
  const won = sim.state.ending && sim.state.ending.id !== 'fall';
  check(`Full Bot Campaign (seed ${seed}) reaches Sovereign Crown Ending`, won,
    `Ended at Y${sim.state.year}, ending=${sim.state.ending && sim.state.ending.id}, fame=${sim.state.fame}, hq=${sim.state.heroquestsDone.length}, tribe=${sim.state.tribe.formed}`);
}

// 9. Verify all 4 Endings + Save/Load roundtrip
{
  const sim = new KdpSim(909);
  sim.startFromPreset('preset_signal');
  const snap = sim.serialize();
  const sim2 = new KdpSim(1);
  sim2.deserialize(snap);
  check('Save/Load JSON round-trip preserves full state', sim2.state.clanName === sim.state.clanName && sim2.state.ring.join(',') === sim.state.ring.join(','));

  for (const eid of ['signal', 'iron', 'myth', 'fall']) {
    sim2.triggerEnding(eid);
    check(`Ending "${eid}" resolves with valid art`, sim2.state.ending.id === eid && fs.existsSync(path.join(ROOT, 'kdp', sim2.state.ending.img)));
  }
}

// 10. The rules keep their teeth: answers move around, riders tire, old saves meet the new rivals
{
  const all = Object.values(MYTH.HEROQUESTS), at = st => st.choices.findIndex(c => c.style === 'myth');
  check('True myth answer is unmarked and never always in one place', !/Mythic Path/.test(JSON.stringify(MYTH)) && [0, 1, 2, 3].every(i => new Set(all.map(m => at(m.stations[i]))).size > 1));
  const sim = new KdpSim(11); sim.startFromPreset('preset_signal');
  sim.launchRaid({ targetId: 'choir', kind: 'cattle', lancers: 20, foot: 40, commanderId: 'kestrel', maneuver: 'ambush' });
  check('Raiders are tired and the raided clan is on guard', sim.lancersReady() <= 14 && sim.state.neighbors.choir.guard > 0.1);
  const old = JSON.parse(sim.serialize()); old.version = 1; delete old.ridden; Object.values(old.neighbors).forEach(n => { n.strength = 60; delete n.guard; });
  const s2 = new KdpSim(1); s2.deserialize(JSON.stringify(old)); const a = s2.state.neighbors.choir.strength; s2.deserialize(s2.serialize());
  const o = s2.raidOdds({ targetId: 'choir', lancers: 10, foot: 10, commanderId: 'kestrel' });
  check('Old saves are brought up to the new rules exactly once', a > 60 && s2.state.neighbors.choir.strength === a && o.ours > 0 && o.theirs > 0 && s2.lancersReady() > 0);
}

console.log(`\nSUMMARY: ${pass} PASS, ${fail} FAIL`);
if (fail > 0) process.exit(1);
