'use strict';
// ================= GATEBOX 2, PHASE 6: RULES =================
// Last jobs, spending, RERUN, gigs, trouble variants, and where everybody ends up. Content is in gbmore.js.
// gbsim/gbdeep/gbwide call in through GBM.* at named points. Browser/vm global.

const GBM = (() => {
  const R = W => simRng(W);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const N = (W, id) => (id && W.npcs[id]) || null;
  const aboutMe = (W, o) => GBL.mentions(W, o);
  const later = (W, k, days) => (W.cd[k] || -99) + days <= W.day; // has it been `days` since k last happened?

  function ensure(W) {
    const p = W.player;
    W.works = W.works || [];
    W.cd = W.cd || {};
    if (W.plan === undefined) W.plan = null;
    if (W.rerun === undefined) W.rerun = 12;
    p.comforts = p.comforts || [];
    p.bought = p.bought || [];
    p.rr = p.rr || { habit: 0, last: -9, glow: -9, uses: 0 };
  }
  const works = (W, id) => !!(W.works && W.works.includes(id));
  const comfort = (W, id) => !!(W.player.comforts && W.player.comforts.includes(id));
  const habit = W => (W.player.rr ? W.player.rr.habit : 0);

  // ---------- skill checks: a dose helps today, a habit hurts every day ----------
  const glowing = W => !!(W.player.rr && W.player.rr.glow === W.day);
  const checkBonus = W => (glowing(W) ? 10 : 0);
  function statAdj(W, s) {
    if (comfort(W, 'fish')) s.charm += 4;
    if (comfort(W, 'piano')) s.charm += 3;
    if (habit(W) >= 60 && !glowing(W)) { s.wit = Math.max(1, s.wit - 6); s.nerve = Math.max(1, s.nerve - 6); }
  }
  function withBonus(tpl, bonus) {
    return Object.assign({}, tpl, { choices: tpl.choices.map(c => c.check ? Object.assign({}, c, { check: Object.assign({}, c.check, { bonus }) }) : c) });
  }

  // ---------- last jobs ----------
  function reqs(W, id) {
    const p = W.player, s = effStats(W), out = [];
    const need = (label, ok) => out.push([label, !!ok]);
    const rep = (f, n, v) => need(`${n} rep ${v} (you: ${p.rep[f] || 0})`, (p.rep[f] || 0) >= v);
    const cr = v => need(`${v} Cr on hand (you: ${p.credits})`, p.credits >= v);
    const story = ids => {
      const n = ids.filter(i => W.arcsDone.includes(i) || p.lifeId === i).length;
      need(`Finish two stories from: ${ids.map(i => CITIZEN_MAP[i].short).join(', ')} (${Math.min(n, 2)}/2)`, n >= 2);
    };
    if (id !== 'survivor') need(`60 days in town (day ${Math.min(W.day, 60)})`, W.day >= 60);
    const aff = i => (N(W, i) ? N(W, i).pRel.aff : p.lifeId === i ? 100 : 0);
    if (id === 'syndicate') { rep('crime', 'Syndicate', 80); need(`Sin 50 (you: ${s.sin})`, s.sin >= 50); need(`10 jobs finished (you: ${p.completedContracts})`, p.completedContracts >= 10); story(['kiki', 'vex', 'niko', 'marrow']); cr(1500); }
    if (id === 'executive') { rep('corp', 'Corp', 80); need(`Compliance 85 (you: ${p.compliance})`, p.compliance >= 85); need('Live in the Spire Glass Suite', p.home === 'suite'); story(['linda', 'hector', 'gant']); cr(1000); }
    if (id === 'revolution') {
      const pals = Object.values(W.npcs).filter(n => ['rebel', 'union'].includes(n.faction) && n.pRel.aff >= 45).length;
      rep('rebel', 'Rebel', 80); need(`Unrest 45 (now: ${W.district.unrest})`, W.district.unrest >= 45); need(`3 Rebel or Guild friends at 45+ (you: ${pals})`, pals >= 3); story(['sera', 'dez', 'face', 'kuroda']); cr(1000);
    }
    if (id === 'guildmaster') {
      const n = W.works.filter(w => GBW.cityOf(WORKS.find(x => x.id === w).loc) === 1).length;
      rep('union', 'Guild', 80); need('A City One home above the Capsule, no debt', p.home !== 'capsule' && GBW.cityOf(GBD.homeLoc(W)) === 1 && p.debt === 0); need(`Pay for 2 City One works (you: ${n})`, n >= 2); story(['tama', 'kuroda', 'mina', 'carl', 'yoko', 'rosa']); cr(800);
    }
    if (id === 'conduit') { rep('occult', 'Conduit', 75); need(`Wit 65 (you: ${s.wit})`, s.wit >= 65); need('Bond 60 with Ghost or Face', aff('ghost') >= 60 || aff('face') >= 60); story(['ghost', 'face', 'null', 'yoko']); cr(900); }
    if (id === 'border_runner') { need(`Bond 75 with Kiki (you: ${aff('kiki')})`, aff('kiki') >= 75); need(`Nerve 55 (you: ${s.nerve})`, s.nerve >= 55); need(`Ride the interstate 4 times (you: ${p.deeds.trips || 0})`, (p.deeds.trips || 0) >= 4); story(['kiki', 'tico', 'rosa']); cr(1500); }
    if (id === 'franchise') {
      const pals = Object.values(W.npcs).filter(n => GBW.cityOf(n.home) === 2 && n.pRel.aff >= 55).length;
      need('Live in the Franchise Family Unit', p.home === 'unit'); need(`Bond 55 with three neighbors there (you: ${pals})`, pals >= 3); need('Pay for a City Two work', W.works.some(w => GBW.cityOf(WORKS.find(x => x.id === w).loc) === 2)); story(['lupe', 'june', 'hollis', 'della', 'benny']); cr(900);
    }
    if (id === 'survivor') need(`Live through the year (day ${Math.min(W.day, YEAR_DAYS)}/${YEAR_DAYS})`, W.day >= YEAR_DAYS);
    return out;
  }
  // A plan about the person you're playing isn't yours to run; their life has its own ending.
  const planOpen = (W, id) => !PLANS[id] || !aboutMe(W, PLANS[id].steps) && !aboutMe(W, PLANS[id].finale);
  const eligible = W => ENDINGS.map(e => e.id).filter(id => id !== 'pod_sedated' && planOpen(W, id) && reqs(W, id).every(r => r[1]));

  function begin(W, id) {
    if (W.pendingEvent || W.pendingCombat || W.trip || W.player.jailedDays > 0) return { ok: false, msg: 'Not right now.' };
    if (!eligible(W).includes(id)) return { ok: false, msg: 'You\'re not there yet.' };
    if (id === 'survivor') return startNye(W);
    if (W.plan) return { ok: false, msg: 'One big thing at a time.' };
    W.plan = { id, step: 0, pts: 0, next: W.day, tally: 0, stage: 0 };
    pushWire(W, `You've started something: ${PLANS[id].name}. It isn't the kind of thing you do in a day.`, 'player');
    return { ok: true, msg: `${PLANS[id].name}: ${stepInfo(W).text}` };
  }
  function drop(W) { W.plan = null; return { ok: true, msg: 'You let it go. For now, anyway.' }; }
  // What the plan needs next, and whether you can do it right here, right now.
  function stepInfo(W) {
    const t = W.plan; if (!t) return null;
    const P = PLANS[t.id], st = P.steps[t.step], at = st ? st.at : P.at, wait = t.next - W.day;
    const ready = wait <= 0 && W.player.loc === at && !W.player.jailedDays && !W.pendingEvent && !W.pendingCombat && !W.trip;
    const go = st ? st.go : 'TONIGHT\'S THE NIGHT';
    return { at, go, wait, ready, final: !st, text: wait > 0 ? `Lie low ${wait} more day${wait > 1 ? 's' : ''}, then ${LOC_MAP[at].name}.` : `Next: ${LOC_MAP[at].name}.` };
  }
  function startStep(W) {
    const i = stepInfo(W);
    if (!i || !i.ready) return { ok: false, msg: i ? i.text : 'Nothing planned.' };
    if (i.final) { W.plan.tally = 0; W.plan.stage = 0; W.plan.fighting = 0; stageScene(W); }
    else {
      const st = PLANS[W.plan.id].steps[W.plan.step];
      W.pendingEvent = GBW.scene(W, st, 'plan', { speaker: null });
    }
    return { ok: true };
  }
  // Preparation and people both count on the night.
  const nightBonus = W => W.plan.pts * 3 - 10 + W.player.crew.filter(id => N(W, id) && !N(W, id).jailedDays && !N(W, id).injuredDays).length * 5;
  // Which stats the night leans on, most-asked first
  const nightAsks = id => {
    const n = {};
    for (const f of PLANS[id].finale) for (const c of f.choices) if (c.check) for (const k of c.check.s) n[k] = (n[k] || 0) + 1;
    return Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 3);
  };
  function stageScene(W) {
    const P = PLANS[W.plan.id], st = P.finale[W.plan.stage];
    W.pendingEvent = GBW.scene(W, withBonus(Object.assign({ cg: P.cg }, st, { title: `${st.title} (${W.plan.stage + 1}/3)` }), nightBonus(W)), 'finale', { speaker: null });
  }
  const mood = (t, left) => t >= 4 ? 'You\'ve got this.' : t + left * 2 < 4 ? 'It\'s slipping.' : t >= 2 ? 'It\'s going okay.' : 'It could go either way.';
  function nextStage(W, say) {
    const t = W.plan, P = PLANS[t.id];
    t.stage++;
    if (t.stage < 3) { if (say) say.push(['', mood(t.tally, 3 - t.stage)]); stageScene(W); return; }
    if (t.tally >= 4) {
      const id = t.id;
      finish(W, id, P.win, P.cg, t.tally >= 6 ? 'It went better than anybody planned.' : 'It was close. It counts.');
      return;
    }
    if (say) say.push(['', P.lose]);
    GBD.applyFx(W, P.loseFx);
    pushWire(W, P.lose, 'player');
    t.pts = Math.max(2, t.pts - 1);
    t.next = W.day + 10; // regroup, then try the night again
    t.stage = 0;
  }
  function afterFight(W, B) {
    if (!W.plan || !W.plan.fighting || !B) return;
    W.plan.fighting = 0;
    if (B.outcome === 'win' || B.outcome === 'parley') W.plan.tally += 2;
    nextStage(W, null);
  }
  function finish(W, id, line, cg, how) {
    const p = W.player;
    p.endLine = line; p.endCg = cg; p.endHow = how || '';
    W.plan = null;
    sealEnding(W, id);
  }

  // ---------- New Year's Eve ----------
  function startNye(W) {
    W.nye = { stage: 0, picks: [] };
    W.flags.has_lover = W.player.lover ? 1 : 0;
    nyeScene(W);
    return { ok: true, msg: 'The last night of the year.' };
  }
  function nyeScene(W) {
    const st = NYE[W.nye.stage];
    W.pendingEvent = GBW.scene(W, Object.assign({}, st, { choices: st.choices.filter(c => !aboutMe(W, c)) }), 'nye', { speaker: null });
  }

  // ---------- the last day of a citizen's own life ----------
  function startLifeDay(W) {
    const all = Object.values(W.npcs).filter(n => !GBD.isFixed(n) && !n.jailedDays).sort((a, b) => b.pRel.aff - a.pRel.aff);
    if (all.length < 2) return finish(W, 'life_' + W.player.lifeId, GBL.LIVES[W.player.lifeId].end.epilogue, null, '');
    W.lifeDay = { a: all[0].id, b: all[all.length - 1].id, tally: 0, stage: 0 };
    lifeScene(W);
  }
  function lifeScene(W) {
    const d = W.lifeDay, amb = CITIZEN_MAP[W.player.lifeId].ambition.title;
    const crew = W.player.crew.length * 5;
    const st = JSON.parse(JSON.stringify(LIFE_DAY[d.stage]).split('$A').join(d.a).split('$B').join(d.b)
      .split('{A}').join(GBW.short(W, d.a)).split('{B}').join(GBW.short(W, d.b)).split('{AMB}').join(amb.replace(/"/g, '\'')));
    st.title += ` (${d.stage + 1}/3)`;
    W.pendingEvent = GBW.scene(W, withBonus(Object.assign({ cg: LOC_MAP[GBL.LIVES[W.player.lifeId].at].bg }, st), crew), 'lifeday', { speaker: d.stage === 1 ? d.b : d.a });
  }

  // ---------- RERUN ----------
  function useRerun(W) {
    const p = W.player, rr = p.rr, deep = rr.habit >= 45;
    const relief = Math.round(52 * (1 - rr.habit / 130));
    p.stress = clamp(p.stress - relief, 0, 100);
    p.auth = clamp(p.auth - 3, 0, 100);
    rr.habit = clamp(rr.habit + 14, 0, 100);
    rr.last = rr.glow = W.day;
    rr.uses++;
    if (rr.habit >= 40) W.flags.rr_washabit = 1;
    W.flags.rr_cleaned = 0;
    let msg = simPick(W, deep ? RERUN.thin : RERUN.use);
    if (deep && R(W) < 0.35) {
      const day = W.day;
      while (W.day === day) advanceSlot(W, { skipEvent: true });
      msg = RERUN.lost;
      pushWire(W, 'You lost the rest of the day to a Rerun.', 'player');
    }
    return { ok: true, msg };
  }
  const canHook = n => { const a = CITIZEN_MAP[n.id].age; return a >= 21 && a < 99 && !n.asleep && !GBD.isFixed(n) && !['face', 'ghost'].includes(n.id) && GBW.cityOf(n.home) === 1; };
  const hooked = W => Object.values(W.npcs).filter(n => n.hooked);
  function getClean(W, n, quiet) {
    n.hooked = 0;
    n.injuredDays = Math.max(n.injuredDays || 0, 3);
    n.stress = 30;
    if (!quiet) pushWire(W, `${n.short} is getting off Rerun. Three days with the door locked, then soup.`, 'life', 'clinic');
    GBD.story(W, 'rerun');
  }
  function rerunDay(W) {
    const p = W.player, rr = p.rr;
    if (rr.habit > 0 && rr.last < W.day - 1) {
      if (rr.habit >= 25) {
        p.stress = clamp(p.stress + Math.ceil(rr.habit / 9), 0, 100);
        p.hp = clamp(p.hp - 3, 5, p.maxHp);
        if (rr.last === W.day - 2) pushWire(W, RERUN.shakes, 'player');
      }
      rr.habit = Math.max(0, rr.habit - 4);
      if (!rr.habit && W.flags.rr_washabit) pushWire(W, RERUN.clean, 'player');
    }
    for (const n of hooked(W)) { n.credits = Math.max(0, n.credits - 12); n.ambitionProg = Math.max(0, n.ambitionProg - 1); }
    if (W.day % 7) return;
    // Weekly: it spreads, and it's good for the pod quota. That's the point of it.
    W.rerun = clamp(W.rerun + (W.flags.rr_shut ? -4 : W.flags.rr_mine ? 4 : 2), 0, 100);
    if (W.flags.rr_mine) { p.credits += 150; p.heat = clamp(p.heat + 4, 0, 100); pushWire(W, 'An envelope from the thin man: 150 Cr. It\'s warm.', 'crime'); }
    if (W.rerun >= 40) { W.district.podQuota = clamp(W.district.podQuota + 2, 0, 100); W.district.unrest = clamp(W.district.unrest - 2, 0, 100); }
    const pool = Object.values(W.npcs).filter(n => canHook(n) && !n.hooked && !n.jailedDays && !n.injuredDays);
    if (hooked(W).length < 4 && pool.length && R(W) < W.rerun / 160) {
      const n = simPick(W, pool);
      n.hooked = 1;
      pushWire(W, simPick(W, RERUN.hook).replace(/\{A\}/g, n.short), 'life', n.loc);
      GBD.story(W, 'rerun');
    } else if (hooked(W).length && R(W) < 0.2) getClean(W, simPick(W, hooked(W)));
  }
  // From the citizen screen: help them, or sell to them.
  const cleanCost = W => (works(W, 'beds') ? 80 : 160);
  function helpClean(W, id) {
    const n = N(W, id), cost = cleanCost(W);
    if (!n || !n.hooked) return { ok: false, msg: 'They don\'t need that.' };
    if (W.player.credits < cost) return { ok: false, msg: `Need ${cost} Cr.` };
    W.player.credits -= cost;
    getClean(W, n);
    shiftPlayerRel(W, id, 24, 24);
    GBD.deed(W, 'mercy');
    W.rerun = clamp(W.rerun - 3, 0, 100);
    return { ok: true, msg: `${n.short} calls you a lot of things on the way to the clinic. "Don't leave," is the last one.` };
  }
  function sellDose(W, id) {
    const n = N(W, id), p = W.player;
    if (!n || !n.hooked || !hasItem(W, 'rerun')) return { ok: false, msg: 'No sale.' };
    if (n.credits < 20) return { ok: false, msg: `${n.short} hasn't got anything left. You already have it.` };
    const pay = Math.min(110, n.credits);
    removeItem(W, 'rerun', 1);
    n.credits -= pay; p.credits += pay;
    p.stats.sin = clamp(p.stats.sin + 4, 0, 100);
    p.heat = clamp(p.heat + 5, 0, 100);
    p.rep.crime = clamp(p.rep.crime + 3, -100, 100);
    p.rep.union = clamp(p.rep.union - 3, -100, 100);
    shiftPlayerRel(W, id, 3, -10);
    W.rerun = clamp(W.rerun + 2, 0, 100);
    return { ok: true, msg: `${n.short} pays ${pay} without counting it. "You're a good friend," says ${n.short}, to the vial.` };
  }

  // ---------- spending ----------
  function buyWork(W, id) {
    const w = WORKS.find(x => x.id === id), p = W.player;
    if (!w || works(W, id)) return { ok: false, msg: 'Already built.' };
    if (GBW.cityOf(w.loc) !== GBW.cityOf(p.loc)) return { ok: false, msg: 'That\'s in the other city.' };
    if (p.credits < w.cost) return { ok: false, msg: `Need ${w.cost} Cr.` };
    p.credits -= w.cost;
    W.works.push(id);
    const f = W.district.locState[w.loc].owner;
    p.rep[f] = clamp((p.rep[f] || 0) + 6, -100, 100);
    if (N(W, w.who)) shiftPlayerRel(W, w.who, 18, 16);
    GBD.deed(W, 'mercy');
    pushWire(W, `${p.name} paid for it, so now there's this: ${w.name}, at ${LOC_MAP[w.loc].name}.`, 'player', w.loc);
    GBD.story(W, 'work', null, null, { t: w.name.toLowerCase().replace(/\b(tama|june)\b/g, c => c[0].toUpperCase() + c.slice(1)) });
    return { ok: true, msg: `${w.name}: built.`, title: w.name, cg: LOC_MAP[w.loc].bg, say: N(W, w.who) ? [[w.who, w.say]] : [['', 'It works. People stand around looking at it.']] };
  }
  function buyComfort(W, id) {
    const c = COMFORTS.find(x => x.id === id), p = W.player;
    if (!c || comfort(W, id)) return { ok: false, msg: 'You\'ve got one.' };
    if (p.credits < c.cost) return { ok: false, msg: `Need ${c.cost} Cr.` };
    p.credits -= c.cost;
    p.comforts.push(id);
    if (id === 'arm') { p.maxHp += 30; p.hp += 30; }
    pushWire(W, `You bought something for the place: ${c.name.toLowerCase()}.`, 'player');
    return { ok: true, msg: `${c.name}. It's yours. It moves when you move.` };
  }
  const nightCost = (W, x) => x.cost + (x.id === 'wake' ? 100 * (W.player.woken || 0) : 0);
  function nightOk(W, x) {
    const p = W.player;
    if (x.habit && !habit(W)) return 'You don\'t need it';
    if (x.once && p.bought.includes(x.id)) return 'Done';
    if (x.loc && p.loc !== x.loc) return `At ${LOC_MAP[x.loc].short}`;
    if (x.home && p.loc !== GBD.homeLoc(W)) return 'At home';
    if (x.needs && !comfort(W, x.needs)) return 'Needs a table';
    if (x.every && !later(W, 'n_' + x.id, x.every)) return `In ${W.cd['n_' + x.id] + x.every - W.day}d`;
    if (p.jailedDays > 0 || W.pendingEvent || W.trip) return 'Not now';
    return null;
  }
  function doNight(W, id) {
    const x = NIGHTS.find(n => n.id === id), p = W.player;
    const no = x ? nightOk(W, x) : 'No'; if (no) return { ok: false, msg: `${no}.` };
    const cost = nightCost(W, x);
    if (p.credits < cost) return { ok: false, msg: `Need ${cost} Cr.` };
    const friends = Object.values(W.npcs).filter(n => !GBD.isFixed(n) && !n.jailedDays && !n.injuredDays && GBW.cityOf(n.home) === GBW.cityOf(p.loc)).sort((a, b) => b.pRel.aff - a.pRel.aff);
    const here = citizensAt(W, p.loc).filter(n => !GBD.isFixed(n));
    if (id === 'round' && !here.length) return { ok: false, msg: 'There\'s nobody here to buy a round for.' };
    p.credits -= cost;
    W.cd['n_' + id] = W.day;
    let msg = '', say = null;
    if (id === 'round') {
      for (const n of here) shiftPlayerRel(W, n.id, 5, 3);
      p.stress = clamp(p.stress - 10, 0, 100);
      msg = `${here.length === 1 ? here[0].short + ' raises' : here.length + ' people raise'} a cup at you. For about a minute you're the best person anybody's ever met.`;
    } else if (id === 'rent') {
      const n = friends.slice().sort((a, b) => (a.credits - a.debt) - (b.credits - b.debt))[0];
      n.credits += 90; n.debt = Math.max(0, n.debt - 60);
      shiftPlayerRel(W, n.id, 14, 18);
      GBD.deed(W, 'mercy');
      msg = `Somebody paid ${n.short}'s rent. ${n.short} asks around about it for two days, and then just starts saying hi to you differently.`;
    } else if (id === 'cards') {
      W.pendingEvent = GBW.scene(W, NIGHT_SCENES.cards[simInt(W, NIGHT_SCENES.cards.length)], 'spend', { speaker: null });
      return { ok: true, scene: 1, msg: 'You sit down.' };
    } else if (id === 'dinner') {
      const g = friends.slice(0, 4);
      for (const n of g) shiftPlayerRel(W, n.id, 12, 10);
      for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) shiftRel(W, g[i].id, g[j].id, 6, 4);
      p.stress = clamp(p.stress - 30, 0, 100);
      advanceSlot(W, { skipEvent: true });
      msg = `${g.map(n => n.short).join(', ')}. Six chairs, so there's a coat on one and a pot on the other. Nobody leaves till the pot's empty, and somebody's washing up when you fall asleep.`;
    } else if (id === 'baths') {
      p.stress = 0; p.hp = p.maxHp; p.auth = clamp(p.auth - 3, 0, 100);
      advanceSlot(W, { skipEvent: true });
      msg = 'It\'s hot, it\'s clear, and it doesn\'t smell of anything. You cry a bit. The attendant says everybody does, the first time.';
    } else if (id === 'noodle') {
      p.bought.push(id);
      p.rep.union = clamp(p.rep.union + 8, -100, 100);
      p.stats.charm = clamp(p.stats.charm + 3, 0, 100);
      msg = `THE ${p.name}. It's got kelp and too much pepper. People order it. Somebody says it's "not bad," and you walk around the mall twice.`;
      pushWire(W, `There's a new bowl on the board at the mall counter: THE ${p.name}. Too much pepper.`, 'life', 'mall');
    } else if (id === 'board') {
      p.bought.push(id);
      p.stats.charm = clamp(p.stats.charm + 5, 0, 100);
      p.heat = clamp(p.heat + 10, 0, 100);
      for (const n of Object.values(W.npcs)) if (!GBD.isFixed(n)) shiftPlayerRel(W, n.id, 3, 0);
      msg = 'It\'s forty feet tall, and they got your nose wrong. You can see it from everywhere. You can\'t not see it from everywhere.';
      pushWire(W, `There's a forty-foot ${p.name} over the interstate. Nobody knows what it's advertising. It says "HI."`, 'life');
    } else if (id === 'wake') {
      p.woken = (p.woken || 0) + 1;
      W.district.podQuota = clamp(W.district.podQuota - 4, 0, 100);
      W.rerun = clamp(W.rerun - 2, 0, 100);
      p.rep.rebel = clamp(p.rep.rebel + 2, -100, 100);
      p.auth = clamp(p.auth + 2, 0, 100);
      GBD.deed(W, 'mercy');
      msg = WAKE_LINES[(p.woken - 1) % WAKE_LINES.length];
      pushWire(W, `Somebody bought out a pod contract. That's ${p.woken} now. Care is calling it "churn."`, 'player', 'pods');
    } else if (id === 'cot') {
      p.rr.habit = 0; p.rr.glow = -9; p.rr.last = -9;
      const d = W.day + 3;
      while (W.day < d && !p.ended) advanceSlot(W, { skipEvent: true });
      p.stress = clamp(p.stress + 15, 0, 95);
      p.auth = clamp(p.auth + 10, 0, 100);
      msg = 'Day one you\'re fine. Day two you\'re not. On day three Marrow slides a tin under the door and says "you\'re boring again. Congratulations."';
    }
    return { ok: true, msg, title: x.name, say: [['', msg]] };
  }

  // ---------- gigs ----------
  function gigs(W, n) {
    const city = GBW.inC2(W) ? 2 : 1;
    W.gigRecent = W.gigRecent || [];
    const locals = Object.values(W.npcs).filter(x => !x.jailedDays && !GBD.isFixed(x) && !x.asleep && GBW.cityOf(x.home) === city);
    const pool = GIGS.filter(g => (g.city || 1) === city && !W.gigRecent.includes(g.id) && !W.player.activeContracts.some(c => c.gig === g.id) && !aboutMe(W, g));
    const out = [];
    while (out.length < n && pool.length && locals.length) {
      const g = pool.splice(simInt(W, pool.length), 1)[0], who = simPick(W, locals);
      W.gigRecent.push(g.id);
      if (W.gigRecent.length > (city === 2 ? 1 : 7)) W.gigRecent.shift();
      out.push({ id: 'c' + (++W.contractSeq), kind: 'gig', gig: g.id, faction: who.faction, giverId: who.id, targetId: null, loc: g.loc,
        title: g.title, desc: g.post.split('{A}').join(who.short), pay: g.pay + simInt(W, 40), repGain: 8, heatGain: 0, expiresDay: W.day + 7 });
    }
    return out;
  }
  function startGig(W, c) {
    const g = GIGS.find(x => x.id === c.gig);
    if (!g) return { ok: false, msg: 'That one fell through.' };
    W.player.activeContracts = W.player.activeContracts.filter(x => x.id !== c.id);
    W.pendingEvent = GBW.scene(W, withBonus(GBW.bind(g, c.giverId, W), c.scouted ? 15 : 0), 'gig', { speaker: null, gig: c });
    return { ok: true, scene: 1, msg: g.title };
  }
  function settleGig(W, c, mult) {
    const p = W.player, pay = Math.round(c.pay * mult);
    p.credits += pay;
    if (mult > 0) {
      p.completedContracts++;
      p.rep[c.faction] = clamp((p.rep[c.faction] || 0) + jobRep(c.repGain, p.rep[c.faction] || 0), -100, 100);
      if (N(W, c.giverId)) shiftPlayerRel(W, c.giverId, mult >= 1 ? 10 : 3, 6);
      GBD.story(W, 'job', c.giverId);
    }
    pushWire(W, `"${c.title}": ${pay ? `+${pay} Cr` : 'no pay'}.`, 'player', p.loc);
    updatePlayerCareer(W);
    advanceSlot(W);
  }

  // ---------- trouble, less often and less the same ----------
  const freshest = (W, list, k) => { // the variant you saw longest ago, ties broken by the dice
    const seen = i => W.cd[`${k}_${i}`] || -99;
    const min = Math.min(...list.map(x => seen(x.id)));
    return simPick(W, list.filter(x => seen(x.id) === min));
  };
  // Returns true if a variant took over; false means use the classic scene. Classic is one of the rotation.
  function trouble(W, kind, copId) {
    const list = (kind === 'sweep' ? SWEEPS : RIOTS).filter(x => !aboutMe(W, x)).concat({ id: 'classic' });
    const v = freshest(W, list, kind);
    W.cd[`${kind}_${v.id}`] = W.day;
    W.cd[kind] = W.day;
    if (v.id === 'classic') return false;
    const cop = N(W, copId) ? copId : null;
    if (kind === 'sweep' && !cop) return false;
    W.pendingEvent = GBW.scene(W, kind === 'sweep' ? GBW.bind(v, cop, W) : v, kind, { speaker: kind === 'sweep' ? cop : null, npc: cop });
    return true;
  }

  // ---------- hooks ----------
  function cardOk(W, n, here) {
    if (n.hooked && !here.some(x => x.hooked)) return false;
    if (n.habitGe !== undefined && habit(W) < n.habitGe) return false;
    if (n.habitLt !== undefined && habit(W) >= n.habitLt) return false;
    if (n.rrGe !== undefined && W.rerun < n.rrGe) return false;
    if (n.crGe !== undefined && W.player.credits < n.crGe) return false;
    return true;
  }
  function fx(W, f, ctx) {
    const p = W.player;
    if (f.rr) W.rerun = clamp(W.rerun + f.rr, 0, 100);
    if (f.habit) p.rr.habit = clamp(p.rr.habit + f.habit, 0, 100);
    if (f.dose) addItem(W, 'rerun', f.dose);
    if (f.toss) p.inv = p.inv.filter(x => !(ITEM_MAP[x.id] && ITEM_MAP[x.id].illegal));
    if (f.getclean && N(W, ctx.npc) && R(W) < f.getclean) getClean(W, N(W, ctx.npc));
    if (f.tally && W.plan) W.plan.tally += f.tally;
    if (f.tally && W.lifeDay) W.lifeDay.tally += f.tally;
    if (f.finFight && W.plan) W.plan.fighting = 1;
    if (f.nye && W.nye) W.nye.picks.push(f.nye);
    if (f.lifeDay) W.lifeGo = 1;
    if (f.nyeGo) W.nyeGo = 1;
  }
  // `used` is the fx of whatever actually happened (the check's pass or fail side).
  function afterScene(W, ev, res, used) {
    const p = W.player, f = used || {};
    if (ev.kind === 'plan' && W.plan) {
      const t = W.plan;
      if (f.plan) {
        t.pts += f.plan; t.step++; t.next = W.day + 4;
        res.say.push(['', t.step < 3 ? `That's ${t.step} of 3. Lie low a few days.` : 'That\'s everything. Give it four days, then it\'s the night.']);
      } else { t.next = W.day + 3; res.say.push(['', 'Not today. Try again in three days.']); }
      advanceSlot(W, { skipEvent: true });
    } else if (ev.kind === 'finale' && W.plan) {
      if (W.plan.fighting && N(W, res.startCombat)) return;
      if (W.plan.fighting) { W.plan.fighting = 0; W.plan.tally += 1; res.startCombat = null; }
      nextStage(W, res.say);
    } else if (ev.kind === 'nye' && W.nye) {
      if (++W.nye.stage < NYE.length) nyeScene(W);
      else {
        const k = W.nye.picks;
        finish(W, 'survivor', k.includes('spark') ? 'Three, two, one. There\'s a small burn in the middle of your palm, and everybody\'s yelling.' : k.includes('faces') ? 'Three, two, one. They\'re all looking up. You\'re looking at them.' : 'Three, two, one. You hear your own voice in with the rest of them.', 'cg_newyear', '');
        W.nye = null;
      }
    } else if (ev.kind === 'lifeday' && W.lifeDay) {
      const d = W.lifeDay;
      if (++d.stage < 3) lifeScene(W);
      else {
        W.lifeDay = null;
        const L = GBL.LIVES[p.lifeId];
        if (d.tally >= 3) finish(W, 'life_' + p.lifeId, `${GBW.short(W, d.a)} is the first one clapping. ${GBW.short(W, d.b)} isn't clapping. ${GBW.short(W, d.b)} did come, though.`, LOC_MAP[L.at].bg, d.tally >= 6 ? 'It went better than anybody planned.' : '');
        else { p.lifeProg = 88; p.lifeOffered = null; res.say.push(['', 'Not today. It was close enough to see, though. You go home and start fixing the part that went wrong.']); }
      }
    } else if (ev.kind === 'gig') settleGig(W, ev.gig, f.mult || 0);
    else if (ev.kind === 'riot') GBD.story(W, 'riot');
    if (f.test) {
      const hot = habit(W) > 0;
      p.heat = clamp(p.heat + (hot ? 16 : -16), 0, 100);
      res.say.push(['', hot ? 'Gold. It comes up bright gold. That goes in your file, underlined.' : 'Clear. "Huh," they say, a bit disappointed, and give you a sticker.']);
    }
    if (W.lifeGo) { W.lifeGo = 0; startLifeDay(W); }
    if (W.nyeGo) { W.nyeGo = 0; startNye(W); }
  }
  function endOfDay(W) {
    const p = W.player, two = GBW.inC2(W);
    for (const c of COMFORTS) if (c.st && comfort(W, c.id)) p.stress = clamp(p.stress + c.st, 0, 100);
    if (comfort(W, 'locks')) p.heat = clamp(p.heat - 1, 0, 100);
    if (comfort(W, 'sky')) p.auth = clamp(p.auth + 1, 0, 100);
    if (comfort(W, 'cabinet')) {
      const pals = Object.values(W.npcs).filter(n => !GBD.isFixed(n) && !n.jailedDays && GBW.cityOf(n.home) === GBW.cityOf(GBD.homeLoc(W)));
      if (pals.length) shiftPlayerRel(W, simPick(W, pals).id, 2, 1);
    }
    if (works(W, 'pumps') && p.loc === GBD.homeLoc(W)) p.stress = clamp(p.stress - 2, 0, 100);
    if (works(W, 'beds')) p.hp = clamp(p.hp + 6, 1, p.maxHp);
    if (works(W, 'lawyer')) { p.heat = clamp(p.heat - 1, 0, 100); p.jailedDays = Math.min(p.jailedDays, 1); }
    if (works(W, 'room') && two) p.stress = clamp(p.stress - 3, 0, 100);
    if (W.day % 7 === 0) {
      const d = W.district;
      d.rationSupply = clamp(d.rationSupply + (works(W, 'burner') ? 2 : 0) + (works(W, 'press') ? 3 : 0), 10, 100);
      if (works(W, 'mast')) d.podQuota = clamp(d.podQuota - 2, 0, 100);
    }
    rerunDay(W);
  }
  function payAdd(W, a) {
    return (a.id === 'job_foundry' && works(W, 'press') ? 14 : 0) + (a.id === 'job_smuggle' && works(W, 'gate') ? 12 : 0) + (a.id === 'job_kitchen' && works(W, 'permit') ? 14 : 0);
  }
  // Repetition stops paying: reputation from ordinary shifts slows at 40 and again at 70, stats at 45, 65 and 80.
  const repGain = (v, now) => (v <= 0 || now < 40 ? v : now < 70 ? Math.max(1, Math.round(v / 2)) : 1);
  const jobRep = (v, now) => (v > 0 && now >= 50 ? Math.ceil(v / 3) : v); // Board jobs hold up better than shifts, but not forever
  const statGain = (W, v, now) => (now < 45 ? v : now < 65 ? Math.max(1, Math.floor(v / 2)) : R(W) < (now < 80 ? 0.4 : 0.15) ? 1 : 0);

  // ---------- where everybody ended up ----------
  function fates(W) {
    const p = W.player, used = new Set();
    const list = Object.values(W.npcs).filter(n => n.pRel.met && !GBD.isFixed(n));
    list.sort((a, b) => ((b.id === p.lover) - (a.id === p.lover)) || (p.crew.includes(b.id) - p.crew.includes(a.id)) || Math.abs(b.pRel.aff) - Math.abs(a.pRel.aff));
    return list.slice(0, 6).map(n => {
      const s = n.short, amb = CITIZEN_MAP[n.id].ambition.title;
      const t = n.id === p.lover ? [`${s} still steals the blanket. You've stopped fighting it. You bought a second blanket. ${s} has both.`, `${s} moved a toothbrush in and never brought it up. It's been there ever since.`]
        : n.hooked ? [`${s} is on a bench somewhere, watching somebody else's Saturday. You still go by, most weeks.`, `${s} says it's under control. ${s} says it about four seconds late.`]
        : n.jailedDays > 0 ? [`${s} heard about it in holding, through a wall, and laughed for a long time.`, `${s} got out in the spring and came straight to your door, hungry.`]
        : n.pRel.aff <= -40 ? [`${s} tells the story too. In ${s}'s version you're shorter, and you lose.`, `${s} has never forgiven you, and it's turned out to be a kind of hobby.`, `${s} crosses the street when you're coming. You've started waving. It makes ${s} so mad.`]
        : p.crew.includes(n.id) ? [`${s} was there for all of it, and describes it wrong, on purpose, every time.`, `${s} asked what's next before the first thing was even over.`]
        : W.arcsDone.includes(n.id) ? [`${s} got to the end of something, and you were standing there when it happened. That's most of a friendship.`, `${s} is doing okay. ${s} will tell you it's because of you. It's not. It's a little bit because of you.`]
        : n.ambitionCount > 0 ? [`${s} did it, by the way: "${amb}". Nobody made a big deal of it. You should ask about it.`, `${s} finally got there. "${amb}." It's smaller than it sounded. It's great.`]
        : n.credits < 60 ? [`${s} is still short on rent, and still pays for the tea. You've given up arguing.`, `${s} owes everybody, including you. It always comes back in soup.`]
        : [`${s} is still at it. Same shift, same stool. ${s} saves you a seat without saying so.`, `${s} says hi now. It took a year. It's a pretty good hi.`, `${s} asked somebody what your name was, and then used it. That's how it starts.`, `${s} still owes you a tea. You both keep not mentioning it, so there's a reason to stop by.`, `${s} told a stranger about you on the escalator. It was mostly accurate.`];
      const k = (n.id.charCodeAt(0) + n.id.length) % t.length;
      const key = t.map((x, j) => (k + j) % t.length).find(j => !used.has(t[j].split(s).join('*'))); // nobody ends up the same way twice, while there are ways left
      const text = t[key === undefined ? k : key];
      used.add(text.split(s).join('*'));
      return { id: n.id, text };
    });
  }
  function coda(W) {
    const p = W.player, out = [];
    if (p.endHow) out.push(p.endHow);
    if (W.works.length) out.push(`You left ${W.works.length === 1 ? 'one thing' : W.works.length + ' things'} standing that wasn't here before.`);
    if (habit(W) >= 40) out.push('There\'s a gold vial in your coat. You know it\'s there.');
    else if (W.flags.rr_cleaned) out.push('It\'s been a while since you needed somebody else\'s Saturday.');
    else if (W.flags.rr_shut) out.push('Nobody\'s sold a Rerun on the escalator in months.');
    if (p.woken) out.push(`${p.woken === 1 ? 'One person is' : p.woken + ' people are'} awake because you paid for it.`);
    if (p.comforts.includes('fish')) out.push('The fish is fine.');
    return out.join(' ');
  }

  return {
    ensure, works, comfort, habit, glowing, checkBonus, statAdj, reqs, planOpen, eligible, begin, drop, stepInfo, startStep, afterFight, startNye,
    useRerun, hooked, canHook, cleanCost, helpClean, sellDose, rerunDay, buyWork, buyComfort, nightOk, nightCost, nightAsks, doNight,
    gigs, startGig, trouble, later, cardOk, fx, afterScene, endOfDay, payAdd, repGain, jobRep, statGain, fates, coda,
  };
})();
DECK.push(...RERUN_CARDS, ...DECK_MORE);
