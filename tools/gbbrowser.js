// GATEBOX: LIFE IN THE UNDERCITY — Real-Browser Playwright Chromium E2E & Visual Screenshot Audit (file://)
// Usage: node tools/gbbrowser.js
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const PW = process.env.PLAYWRIGHT_PATH || 'C:/Users/jeremy/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright';
const { chromium } = require(PW);

const ROOT = path.join(__dirname, '..');
const SHOTS = path.join(ROOT, 'gatebox', 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  const errs = [];
  page.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE: ' + m.text()); });

  const url = 'file:///' + path.resolve(ROOT, 'gatebox', 'index.html').replace(/\\/g, '/');
  await page.goto(url);
  await page.waitForTimeout(550);

  const clickG = async (gx, gy) => {
    const box = await page.locator('#c').boundingBox();
    const x = box.x + (gx / 768) * box.width;
    const y = box.y + (gy / 512) * box.height;
    await page.mouse.move(x, y);
    await page.mouse.click(x, y);
    await page.waitForTimeout(140);
  };
  // Get past whatever the sim put in front of us: aftermath cards, scenes, fights, the show.
  const clear = () => page.evaluate(() => {
    for (let i = 0; i < 12; i++) {
      if (UI.after) { UI.closeAfter(); continue; }
      if (G.pendingCombat) { while (!G.pendingCombat.done) combatPlayerAction(G, G.pendingCombat, 'flee'); UI.finishSkirmish(); continue; }
      if (G.pendingEvent) { const r = eventRows(G, G.pendingEvent).find(x => !x.hidden && !(x.ch.reqCredits > G.player.credits)); UI.chooseEvent(r ? r.i : 0, !r); continue; }
      if (G.pendingShow) { UI.closeShow(); continue; }
      break;
    }
  });
  const shot = async name => {
    await page.waitForTimeout(100);
    await page.screenshot({ path: path.join(SHOTS, name) });
    console.log('  SHOT ', name);
  };

  // 1. Boot -> Title
  await clickG(384, 256);
  await page.waitForTimeout(200);
  let mode = await page.evaluate(() => UI.mode);
  assert.strictEqual(mode, 'title', 'Boot -> Title');
  await shot('01_title.png');

  // 2. Open How To Play and return
  await clickG(150, 338); // HOW TO PLAY
  assert.strictEqual(await page.evaluate(() => UI.mode), 'help');
  await clickG(620, 432); // BACK
  assert.strictEqual(await page.evaluate(() => UI.mode), 'title');

  // 3. New Life -> Character Creation (pick Runner origin, switch portrait, start)
  await clickG(150, 200); // NEW LIFE
  assert.strictEqual(await page.evaluate(() => UI.mode), 'create');
  await clickG(140, 320); // Sluice Gutter-Runner (4th card)
  await shot('02_create.png');
  await clickG(612, 472); // BEGIN LIFE IN DISTRICT 09
  await page.waitForTimeout(200);
  assert.strictEqual(await page.evaluate(() => UI.mode), 'hub');
  assert.strictEqual(await page.evaluate(() => G.player.originId), 'runner');

  // 4. Open Vertical District Map & travel to Buried Prototype Mall
  await page.keyboard.press('Digit1');
  await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => UI.mode), 'map');
  await shot('06_map.png');
  // Click Buried Mall node (select) then Travel button
  await page.evaluate(() => { UI.mapSel = 'mall'; });
  await page.waitForTimeout(80);
  await clickG(640, 430); // TRAVEL TO BURIED MALL
  await page.waitForTimeout(160);
  await clear();
  assert.strictEqual(await page.evaluate(() => G.player.loc), 'mall');
  await shot('03_hub_mall.png');

  // 5. Interact with a citizen present at Mall (or open Kiki/Tama)
  const firstNpc = await page.evaluate(() => {
    const h = citizensAt(G, G.player.loc).filter(n => n.id !== 'mercy');
    return h.length ? h[0].id : 'tama';
  });
  await page.evaluate(id => UI.openNPC(id), firstNpc);
  await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => UI.mode), 'npc');
  await clickG(112, 390); // CHAT (+AFF)
  await page.waitForTimeout(150);
  await shot('04_npc_interact.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(120);

  // 6. Princess Maker 2 Weekly Schedule Planner
  await page.keyboard.press('Digit2');
  await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => UI.mode), 'schedule');
  await shot('05_schedule.png');
  await clickG(600, 470); // EXECUTE 7-DAY SCHEDULE
  await page.waitForTimeout(250);
  await clickG(640, 470); // FAST-FORWARD WEEK
  await page.waitForTimeout(200);
  // If emergent event interrupted, resolve it and finish week
  while (await page.evaluate(() => !!G.pendingEvent || (UI.schedRun && !UI.schedRun.done))) {
    if (await page.evaluate(() => !!G.pendingEvent || !!UI.after)) {
      await clear();
    } else {
      await page.evaluate(() => UI.fastForwardSchedule());
    }
    await page.waitForTimeout(120);
  }
  const dayAfterWeek = await page.evaluate(() => G.day);
  assert(dayAfterWeek >= 8, `Expected day >= 8 after weekly schedule, got ${dayAfterWeek}`);
  await page.evaluate(() => { UI.schedRun = null; UI.setMode('hub'); });
  await clear();
  await page.waitForTimeout(120);

  // 7. Citizens Directory (19 lives)
  await page.keyboard.press('Digit6');
  await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => UI.mode), 'citizens');
  await shot('07_citizens.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);

  // 8. Contracts Board
  await clear();
  await page.keyboard.press('Digit4');
  await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => UI.mode), 'contracts');
  await clickG(700, 118); // TAKE first contract
  await page.waitForTimeout(120);
  assert.strictEqual(await page.evaluate(() => G.player.activeContracts.length), 1);
  await shot('08_contracts.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);

  // 9. Market & Gear
  await page.keyboard.press('Digit5');
  await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => UI.mode), 'market');
  await shot('09_market.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);

  // 10. District Balance & Legacy Endings
  await page.keyboard.press('Digit7');
  await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => UI.mode), 'district');
  await shot('10_district.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);

  // 11. Save & Reload Continue verification
  await page.evaluate(() => UI.saveAuto());
  const savedDay = await page.evaluate(() => G.day);
  await page.reload();
  await page.waitForTimeout(450);
  await clickG(384, 256); // Boot -> Title
  await page.waitForTimeout(150);
  await clickG(150, 246); // CONTINUE
  await page.waitForTimeout(200);
  await clear();
  assert.strictEqual(await page.evaluate(() => UI.mode), 'hub');
  assert.strictEqual(await page.evaluate(() => G.day), savedDay, 'Reloaded exact saved day via CONTINUE');

  // 12. Visual Capture of Emergent Flashpoint Event (cg_riot + dual portraits), Tactical Squad Skirmish, & Ending Epilogue
  await page.evaluate(() => {
    G.pendingEvent = {
      id: 'ev_riot', title: 'THE MALL GOT LOUD', cg: 'cg_riot',
      speaker: 'sera', speaker2: 'gant',
      body: 'Barrel fires under the escalators. Sera\'s people are locking shields, and Gant\'s line is coming down the ramp in no particular hurry. Somebody is throwing ration tins. They\'re full, which is the scary part.',
      choices: [
        { label: 'Stand with Sera.', effect: 'riot_rebel', a: 'sera' },
        { label: 'Help Gant clear the floor.', effect: 'riot_corp', care: 1 },
        { label: 'Grab what fell off the crates.', effect: 'riot_loot' },
        { label: 'Get people out of the smoke.', effect: 'riot_help' },
      ],
    };
  });
  await shot('12_event.png');
  await page.keyboard.press('Digit1'); // Resolve riot event!
  await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => G.pendingEvent), null);
  assert(await page.evaluate(() => !!UI.after), 'aftermath card follows a choice');
  await shot('14_aftermath.png');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(120);
  assert(await page.evaluate(() => !UI.after), 'Enter closes the aftermath card');

  // GATEBOX 2: a story beat, paged, with Mercy filtering at low Authorship
  await page.evaluate(() => {
    const n = G.npcs.kiki; n.pRel.aff = 40; n.jailedDays = 0; n.injuredDays = 0;
    G.arcs.kiki = { s: 1, last: -9 }; G.player.loc = n.loc; G.player.auth = 30;
    GBD.startArc(G, 'kiki');
  });
  await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => G.pendingEvent && G.pendingEvent.kind), 'arc');
  await shot('15_story_page.png');
  await page.keyboard.press('Enter'); await page.waitForTimeout(80);
  await page.keyboard.press('Enter'); await page.waitForTimeout(80);
  await page.keyboard.press('Enter'); await page.waitForTimeout(120);
  await shot('16_story_mercy_filtered.png');
  assert(await page.evaluate(() => eventRows(G, G.pendingEvent).some(r => r.hidden)), 'Mercy hides options at 30 Authorship');
  await page.keyboard.press('KeyP'); await page.waitForTimeout(120);
  assert(await page.evaluate(() => eventRows(G, G.pendingEvent).every(r => !r.hidden)), 'PUSH BACK shows everything');
  await shot('17_story_pushed_back.png');
  await page.keyboard.press('Digit1'); await page.waitForTimeout(150);
  await shot('18_story_aftermath.png');
  await clear();

  // A scene you walk in on
  await page.evaluate(() => {
    const L = G.player.loc;
    for (const n of Object.values(G.npcs)) if (n.id !== 'mercy') n.loc = 'spire';
    G.npcs.vex.jailedDays = G.npcs.yoko.jailedDays = 0;
    G.npcs.vex.loc = L; G.npcs.yoko.loc = L; G.rel['vex:yoko'] = { aff: -70, trust: 5, tag: 'ENEMY' };
    for (let i = 0; i < 80 && !G.pendingEvent; i++) GBD.rollWitness(G);
  });
  await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => G.pendingEvent && G.pendingEvent.kind), 'witness');
  await shot('19_witness.png');
  await clear();

  // FACE AT 1AM
  await page.evaluate(() => {
    G.today = [{ k: 'arrest', a: 'gant', b: 'vex', loc: 'mall' }, { k: 'romance', a: 'kiki', b: 'niko' }, { k: 'snitch' }].map(s => Object.assign(s, { day: G.day }));
    G.bits = SHOW_BITS.map(b => b.id).filter(b => b !== 'toll'); // the escalator argument
    G.flags.face_callins = 1;
    GBD.buildShow(G);
  });
  await page.waitForTimeout(150);
  assert(await page.evaluate(() => !!G.pendingShow), 'the show is on');
  await shot('20_face_at_1am.png');
  for (let i = 0; i < 12 && await page.evaluate(() => !!G.pendingShow); i++) {
    const k = await page.evaluate(() => { const scr = showScreens(G.pendingShow); return scr[Math.min(UI.showPg, scr.length - 1)].kind; });
    await shot(`20_show_${i}_${k}.png`);
    await page.keyboard.press(k === 'ask' ? '2' : 'Enter'); await page.waitForTimeout(100);
  }
  assert(await page.evaluate(() => !G.pendingShow && G.lastShow.ans === 1), 'you answered him, and Enter ends the show');

  // Contract approach picker
  await page.evaluate(() => {
    UI.setMode('contracts');
    let c = G.player.activeContracts[0];
    if (!c) { refreshBoard(G); acceptContract(G, G.board[0].id); c = G.player.activeContracts[0]; }
    G.player.loc = c.targetId ? G.npcs[c.targetId].loc : c.loc;
    UI.pickApproach(c.id);
  });
  await page.waitForTimeout(150);
  await shot('21_approaches.png');
  await page.keyboard.press('Escape'); await page.waitForTimeout(80);

  // YOU
  await page.evaluate(() => { UI.setMode('hub'); G.player.deeds.mercy = 3; GBD.updateTitles(G); });
  await page.keyboard.press('Digit9');
  await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => UI.mode), 'you');
  await shot('22_you.png');
  await page.keyboard.press('Escape'); await page.waitForTimeout(80);

  // Mercy at home, low Authorship
  await page.evaluate(() => { G.player.loc = GBD.homeLoc(G); G.player.auth = 20; UI.openNPC('mercy'); });
  await page.waitForTimeout(150);
  await shot('23_mercy.png');
  await page.keyboard.press('Escape'); await page.waitForTimeout(80);
  await shot('24_hub_home_care.png');

  // ---- Phases 3–4 ----
  const evShot = async name => { await page.evaluate(() => { UI.evPage = 99; }); await page.waitForTimeout(120); await shot(name); };
  const drive = () => page.evaluate(() => { for (let i = 0; i < 8 && G.pendingEvent && G.pendingEvent.kind === 'road'; i++) { const ok = x => !x.hidden && !x.locked && !x.ch.check && !(x.ch.fx && x.ch.fx.trip === 'cancel'); if (!eventRows(G, G.pendingEvent).some(ok)) UI.pushBack(); const r = eventRows(G, G.pendingEvent).find(ok); UI.chooseEvent(r ? r.i : 0); if (UI.after) UI.closeAfter(); } });
  // The other hustler at the Board
  await clear();
  await page.evaluate(() => { G.rival.gone = false; G.rival.loc = G.player.loc = RIVALS[G.rival.id].locs[0]; G.rival.lastMet = 0; UI.setMode('hub'); });
  await page.waitForTimeout(150);
  await shot('25_hub_rival.png');
  await page.evaluate(() => UI.meetRival());
  await evShot('26_rival.png');
  await clear();
  // A little thing from the deck
  await page.evaluate(() => { G.player.loc = 'mall'; G.slot = 1; G.deckRecent = []; for (let i = 0; i < 20 && !G.pendingEvent; i++) GBW.rollCard(G); UI.evPage = 0; });
  assert(await page.evaluate(() => G.pendingEvent && G.pendingEvent.kind === 'card'), 'a card');
  await evShot('27_card.png');
  await clear();
  // A front: called, the year screen, the day
  await page.evaluate(() => { G.pendingEvent = null; G.front = { id: 'sweep', day: G.day + 7, side: null, called: false, A: [], B: [] }; GBW.joinFront(G, 'out'); G.front.called = false; GBW.rollFront(G); UI.evPage = 0; });
  assert(await page.evaluate(() => G.pendingEvent && G.pendingEvent.kind === 'fcall'), 'front called');
  await evShot('28_front_call.png');
  await clear();
  await page.evaluate(() => UI.setMode('year'));
  await page.waitForTimeout(150);
  await shot('29_year.png');
  await page.evaluate(() => { G.day = G.front.day; G.slot = 1; G.pendingEvent = null; GBW.rollFront(G); UI.evPage = 0; UI.setMode('hub'); });
  assert(await page.evaluate(() => G.pendingEvent && G.pendingEvent.kind === 'front'), 'front day');
  await evShot('30_front_day.png');
  await clear();
  // Interstate 80
  await page.evaluate(() => { G.player.loc = 'baja'; G.player.credits += 200; G.npcs.kiki.pRel.aff = 40; UI.setMode('hub'); });
  await page.waitForTimeout(150);
  await shot('31_hub_road.png');
  await page.evaluate(() => UI.takeRoad('out'));
  await evShot('32_road_depart.png');
  await page.evaluate(() => { UI.chooseEvent(0); if (UI.after) UI.closeAfter(); });
  assert(await page.evaluate(() => G.pendingEvent && G.pendingEvent.kind === 'road'), 'on the road');
  await evShot('33_road_leg.png');
  await drive();
  assert(await page.evaluate(() => G.pendingEvent && G.pendingEvent.kind === 'c2intro'), 'Della meets you');
  await evShot('34_c2_arrive.png');
  await clear();
  assert.strictEqual(await page.evaluate(() => GBW.cityOf(G.player.loc)), 2);
  await page.evaluate(() => { G.player.loc = 'boulevard'; UI.setMode('hub'); });
  await page.waitForTimeout(150);
  await shot('35_hub_boulevard.png');
  await page.evaluate(() => UI.setMode('map')); await page.waitForTimeout(150);
  await shot('36_map_city2.png');
  await page.evaluate(() => UI.setMode('schedule')); await page.waitForTimeout(150);
  await shot('37_schedule_city2.png');
  await page.evaluate(() => { UI.setMode('market'); UI.mktTab = 'home'; }); await page.waitForTimeout(150);
  await shot('38_market_city2.png');
  await page.evaluate(() => { UI.setMode('hub'); G.player.loc = 'lot'; G.pendingEvent = null; UI.takeRoad('kfc'); });
  await drive();
  assert(await page.evaluate(() => G.pendingEvent && G.pendingEvent.kind === 'kfc'), 'the chicken city: ' + await page.evaluate(() => JSON.stringify([G.pendingEvent && G.pendingEvent.id, !!G.pendingCombat, !!UI.after, G.player.loc, G.trip, UI.toast])));
  await evShot('39_kfc.png');
  await clear();
  await page.evaluate(() => { G.player.loc = 'blocks'; G.npcs.june.loc = 'blocks'; UI.openNPC('june'); });
  await page.waitForTimeout(150);
  await shot('40_npc_june.png');
  await page.evaluate(() => { UI.setMode('hub'); G.player.loc = 'lot'; G.pendingEvent = null; UI.takeRoad('home'); });
  await drive();
  await clear();
  assert.strictEqual(await page.evaluate(() => G.player.loc), 'baja', 'home again');

  // Tactical Squad Skirmish with Kiki Baja as crewmate vs Vex!
  await page.evaluate(() => {
    if (!G.player.crew.includes('kiki')) G.player.crew.push('kiki');
    startSkirmish(G, 'vex');
  });
  await page.waitForTimeout(150);
  await clickG(518, 348); // STRIKE
  await page.waitForTimeout(150);
  await shot('11_combat.png');
  await page.evaluate(() => { closeCombat(G); });

  // Ending Epilogue visual verification
  await page.evaluate(() => { G.player.endLine = PLANS.revolution.win; G.player.endCg = PLANS.revolution.cg; sealEnding(G, 'revolution'); UI.setMode('ending'); });
  await page.waitForTimeout(180);
  assert.strictEqual(await page.evaluate(() => UI.mode), 'ending');
  await shot('13_ending.png');

  // Phase 6: last jobs, spending, Rerun, gigs
  await page.evaluate(() => { UI.endPage = 1; }); await page.waitForTimeout(120); await shot('56_ending_epilogue.png');
  await page.evaluate(() => { G.player.ended = false; G.pendingEvent = null; G.pendingShow = null; UI.after = null; G.player.credits = 9000; G.player.loc = 'baja'; G.player.rr.habit = 62; UI.setMode('district'); });
  await page.waitForTimeout(120); await shot('57_district.png');
  await page.evaluate(() => { UI.planSel = 'syndicate'; UI.setMode('plan'); }); await page.waitForTimeout(120); await shot('58_plan_needs.png');
  await page.evaluate(() => { G.plan = { id: 'syndicate', step: 1, pts: 2, next: G.day, tally: 0, stage: 0 }; }); await page.waitForTimeout(120); await shot('59_plan_running.png');
  await page.evaluate(() => UI.setMode('hub')); await page.waitForTimeout(120); await shot('60_hub_step.png');
  await page.evaluate(() => UI.doPlanStep()); await evShot('61_plan_scene.png');
  await page.evaluate(() => { G.pendingEvent = null; G.plan.step = 3; G.plan.next = G.day; UI.doPlanStep(); }); await evShot('62_finale.png');
  await page.evaluate(() => { G.pendingEvent = null; G.plan = null; UI.setMode('market'); UI.mktTab = 'shop'; }); await page.waitForTimeout(120); await shot('63_shop6.png');
  for (const t of ['works', 'home', 'night']) { await page.evaluate(t => { UI.mktTab = 'spend'; UI.spendTab = t; }, t); await page.waitForTimeout(120); await shot('64_spend_' + t + '.png'); }
  await page.evaluate(() => { addItem(G, 'rerun', 2); G.npcs.kiki.hooked = 1; G.npcs.kiki.jailedDays = 0; G.npcs.kiki.loc = 'baja'; UI.npcId = 'kiki'; UI.setMode('npc'); }); await page.waitForTimeout(120); await shot('65_hooked.png');
  await page.evaluate(() => { UI.setMode('work'); }); await page.waitForTimeout(120); await shot('66_work.png');
  await page.evaluate(() => { UI.setMode('help'); UI.helpPage = 4; }); await page.waitForTimeout(120); await shot('67_help.png');

  // Phase 5: everybody lives here
  await page.evaluate(() => { const m = loadMeta(); m.lives = ['kiki', 'face', 'mercy', 'della', 'tama']; store(META_KEY, m); UI.openCreate(); });
  await page.waitForTimeout(150);
  await shot('41_create_lives_button.png');
  await clickG(309, 473);
  assert.strictEqual(await page.evaluate(() => UI.mode), 'lives');
  await page.evaluate(() => { UI.lifeSel = 'kiki'; });
  await shot('42_lives_kiki.png');
  await page.evaluate(() => { UI.lifeSel = 'gant'; });
  await shot('43_lives_locked.png');
  await clickG(612, 473);
  assert.strictEqual(await page.evaluate(() => UI.mode), 'lives', 'a locked life does not start');
  await page.evaluate(() => { UI.lifeSel = 'kiki'; });
  await clickG(612, 473);
  assert.strictEqual(await page.evaluate(() => G.player.lifeId), 'kiki');
  assert(await page.evaluate(() => !G.npcs.kiki && G.pendingEvent && G.pendingEvent.id === 'life_intro'), 'Kiki is you');
  await evShot('44_life_intro.png');
  await clear();
  await page.evaluate(() => { G.player.loc = 'baja'; UI.setMode('hub'); });
  await page.waitForTimeout(150);
  await shot('45_life_hub_role.png');
  await clickG(126, 230);
  assert(await page.evaluate(() => G.pendingEvent && G.pendingEvent.kind === 'role'), 'the role button opens a role scene');
  await evShot('46_role_scene.png');
  await page.evaluate(() => UI.chooseEvent(1));
  await shot('47_role_after.png');
  await clear();
  assert(await page.evaluate(() => GBL.canRole(G).ok === false), 'once a day');
  await page.evaluate(() => { UI.setMode('citizens'); UI.citTab = 'list'; });
  await page.waitForTimeout(150);
  await shot('48_life_citizens.png');
  for (const [id, n] of [['face', '49_face_hub.png'], ['mercy', '50_mercy_hub.png'], ['della', '51_della_hub.png']]) {
    await page.evaluate(id => { UI.startLife(id); }, id);
    await clear();
    await page.evaluate(() => { G.player.loc = GBL.life(G).at; UI.setMode('hub'); });
    await page.waitForTimeout(150);
    await shot(n);
  }
  await page.evaluate(() => { G.player.lifeProg = 100; G.player.lifeOffered = null; G.pendingEvent = null; rollEmergentEvent(G); });
  assert(await page.evaluate(() => G.pendingEvent && G.pendingEvent.id === 'life_done'), 'Della\'s memo comes true');
  await evShot('52_life_done.png');
  await page.evaluate(() => { UI.chooseEvent(0); UI.closeAfter(); });
  await evShot('52b_life_day.png');
  for (let i = 0; i < 3; i++) await page.evaluate(() => { G.lifeDay.tally = 6; UI.chooseEvent(1); UI.closeAfter(); });
  await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => UI.mode), 'ending');
  await shot('53_life_ending.png');
  await page.evaluate(() => { UI.endPage = 2; });
  await page.waitForTimeout(150);
  await shot('55_fates.png');
  await page.evaluate(() => UI.setMode('chronicle'));
  await page.waitForTimeout(150);
  await shot('54_chronicle_lives.png');
  assert(await page.evaluate(() => loadMeta().endings.includes('life_della')), 'the life is recorded');

  assert.strictEqual(errs.length, 0, 'Expected zero page/console errors, got: ' + errs.join(' | '));
  console.log('\nBROWSER E2E & VISUAL VERIFICATION ALL PASS (0 ERRORS, 54 SHOTS IN gatebox/shots/)');
  await browser.close();
})().catch(e => {
  console.error('BROWSER AUDIT FAILED:', e);
  process.exit(1);
});
