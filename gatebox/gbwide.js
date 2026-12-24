'use strict';
// ================= GATEBOX 2, PHASES 3–4: RULES =================
// Omens, the rival hustler, the deck, fronts (Phase 3); the road, City Two, menu standing (Phase 4).
// Content is in gbstory2.js. gbsim/gbdeep call in through GBW.* at named points. Browser/vm global.

const GBW = (() => {
  const R = W => simRng(W);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const N = (W, id) => (id && W.npcs[id]) || null;
  const cityOf = loc => (LOC_MAP[loc] && LOC_MAP[loc].city) || 1;
  const inC2 = W => cityOf(W.player.loc) === 2;
  const homeCity = n => cityOf((CITIZEN_MAP[n.id] || n).home);
  const RV = W => (W.rival && !W.rival.gone ? W.rival : null);
  const short = (W, id) => id === 'R' ? (W.rival ? RIVALS[W.rival.id].short : '') : N(W, id) ? N(W, id).short : CITIZEN_MAP[id] ? CITIZEN_MAP[id].short : String(id || '');
  const lifeHas = (W, o) => typeof GBL !== 'undefined' && GBL.mentions(W, o);
  const omens = W => (W.omens || []).map(id => OMENS.find(o => o.id === id)).filter(Boolean);
  const FD = id => FRONTS.find(f => f.id === id);
  // Bind a template to one citizen: '$A' ids and '{A}' names.
  const bind = (o, id, W) => id ? JSON.parse(JSON.stringify(o).split('$A').join(id).split('{A}').join(short(W, id))) : o;
  const names = (W, ids) => ids.length ? ids.slice(0, 6).map(id => short(W, id)).join(', ') + (ids.length > 6 ? ` +${ids.length - 6}` : '') : 'nobody yet';
  const C2_WEEK = ['job_window', 'job_bottling', 'study_june', 'job_window', 'job_kitchen', 'rest_blocks', 'rest_blocks'];

  // Turn a content template ({title, cg, pages, choices:[{t,...}]}) into a pending scene.
  function scene(W, tpl, kind, extra = {}) {
    return Object.assign({
      id: `${kind}_${W.day}_${W.slot}`, kind, title: tpl.title, cg: tpl.cg || LOC_MAP[W.player.loc].bg,
      pages: tpl.pages, body: tpl.pages.map(x => x[1]).join(' '),
      choices: tpl.choices.map(c => Object.assign({}, c, { label: c.t, reqCredits: (c.fx && c.fx.cost) || 0 }, c.check ? { odds: GBD.odds(W, c.check) } : {})),
    }, extra);
  }

  // ---------- state ----------
  function ensure(W) {
    const p = W.player;
    if (p.menu === undefined) p.menu = 50;
    if (!p.scheduleCity) p.scheduleCity = 1;
    W.deckRecent = W.deckRecent || [];
    if (W.deckSeen === undefined) W.deckSeen = 0;
    if (W.front === undefined) W.front = null;
    if (W.trip === undefined) W.trip = null;
    if (W.gbwAuth === undefined) W.gbwAuth = p.auth;
    for (const [a, b, aff, trust, tag] of INITIAL_RELATIONS) if (!W.rel[relKey(a, b)] && N(W, a) && N(W, b)) W.rel[relKey(a, b)] = { aff, trust, tag };
    if (!W.omens) newYear(W);
  }

  // ---------- omens & the year ----------
  function newYear(W) {
    const pool = OMENS.slice(), pick = [];
    while (pick.length < 2) pick.push(pool.splice(simInt(W, pool.length), 1)[0]);
    W.omens = pick.map(o => o.id);
    W.year = (W.year || 2038) + 1;
    for (const o of pick) for (const [k, v] of Object.entries(o.start || {})) W.district[k] = clamp(W.district[k] + v, k === 'rationSupply' ? 10 : 0, 100);
    const ids = Object.keys(RIVALS).filter(id => !W.rival || W.rival.id !== id);
    const id = simPick(W, ids);
    W.rival = { id, power: 20, loc: RIVALS[id].locs[0], aff: 0, stolen: [], pact: false, gone: false, met: false, lastMet: 0 };
    W.deckRecent = [];
    W.deckSeen = 0;
    const t = pick.map(o => o.name).join(' and ');
    GBD.story(W, 'omen', null, null, { t });
    pushWire(W, `${W.year}: ${t}.`, 'system');
  }
  function priceMul(W, it, locId, selling) {
    let m = 1;
    for (const o of omens(W)) {
      if (o.price && o.price.all) m *= o.price.all;
      if (o.price && o.price.food && it.kind === 'food') m *= o.price.food;
      if (selling && o.sell && o.sell[it.id]) m *= o.sell[it.id];
    }
    if (cityOf(locId) === 2) {
      if (it.c2) m *= it.c2;
      if (!selling && it.kind === 'food' && W.player.menu >= 70) m *= 0.8;
    }
    const rv = RV(W);
    if (!selling && rv && !rv.pact && rv.power >= 70 && RIVALS[rv.id].locs[0] === locId) m *= 1.15;
    return m;
  }
  function payAdd(W, a) {
    if (a.cat !== 'job') return 0;
    return omens(W).reduce((s, o) => s + ((o.pay && o.pay[a.id]) || 0) + (o.payAll || 0), 0);
  }
  const stressAdd = (W, a) => omens(W).reduce((s, o) => s + ((o.rest && o.rest[a.id]) || 0), 0);
  const sweepAdd = W => omens(W).reduce((s, o) => s + (o.sweep || 0), 0);

  function endOfDay(W) {
    const p = W.player;
    if (W.day > 1 && (W.day - 1) % YEAR_DAYS === 0) newYear(W);
    for (const o of omens(W)) {
      if (o.heatDay) p.heat = clamp(p.heat + o.heatDay, 0, 100);
      if (o.weekly && W.day % 7 === 0) for (const [k, v] of Object.entries(o.weekly)) W.district[k] = clamp(W.district[k] + v, 0, 100);
      if (o.careMul && p.auth < W.gbwAuth) p.auth = clamp(p.auth - Math.round((W.gbwAuth - p.auth) * (o.careMul - 1)), 0, 100);
    }
    W.gbwAuth = p.auth;
    rivalTick(W);
    frontTick(W);
    if (inC2(W)) allotment(W);
  }

  // ---------- the other hustler ----------
  function rivalTick(W) {
    const rv = RV(W); if (!rv) return;
    const def = RIVALS[rv.id];
    rv.loc = simPick(W, def.locs);
    // Your finished jobs are jobs they didn't get.
    const done = W.player.completedContracts - (rv.cc === undefined ? W.player.completedContracts : rv.cc);
    rv.cc = W.player.completedContracts;
    if (done > 0 && !rv.pact) rivalFx(W, { power: -2 * done });
    if (rv.gone) return;
    if (W.day % 7 === 0) rv.power = clamp(rv.power + 1, 0, 100);
    if (rv.pact) {
      if (W.day % 7 === 0) { W.player.credits += 25; pushWire(W, `${def.short} sent your cut: 25 Cr.`, 'player'); }
      return;
    }
    if (inC2(W)) return;
    const cand = W.board.filter(c => !c.callin);
    if (cand.length && R(W) < 0.15 + rv.power / 400) {
      const c = simPick(W, cand);
      W.board = W.board.filter(x => x !== c);
      rv.stolen.push(c);
      if (rv.stolen.length > 3) rv.stolen.shift();
      rv.power = clamp(rv.power + 1, 0, 100);
      pushWire(W, `${def.short} took "${c.title}" off the Fixer Board before you got there.`, 'crime');
      GBD.story(W, 'rival', null, null, { t: `${def.short} took ${short(W, c.giverId)}'s job` });
    }
  }
  function rivalEvent(W) {
    const rv = RV(W), def = RIVALS[rv.id];
    rv.lastMet = W.day;
    const first = !rv.met;
    rv.met = true;
    const dc = 36 + Math.round(rv.power / 4);
    const choices = [{ t: 'Talk.', fx: { rival: { aff: 8 } }, say: [['R', meetLine(W, def)]] }];
    if (rv.stolen.length) choices.push({ t: 'Take a job back.', check: { s: ['charm', 'wit'], dc,
      pass: { fx: { rival: { power: -12, give: 1 } }, say: [['', `You get to the client first and remind them who they asked. The job is yours again.`]] },
      fail: { fx: { rival: { power: 2 }, stress: 6 }, say: [['R', def.lose]] } } });
    choices.push({ t: 'Settle it outside.', check: { s: ['grit', 'nerve'], dc,
      pass: { fx: { rival: { power: -20 }, heat: 4 }, say: [['', `It's short. ${def.short} gets up slower than you do. Everybody at the Board saw.`]] },
      fail: { fx: { hp: -14, rival: { power: 2 } }, say: [['R', def.lose]] } } });
    if (rv.aff >= 16 && !rv.pact) choices.push({ t: 'Split the board with them.', fx: { rival: { pact: 1 } }, say: [['R', def.pact]] });
    choices.push({ t: 'Walk away.', care: 1, fx: {}, say: [['', `You leave the Board to ${def.short}. For today.`]] });
    return (W.pendingEvent = scene(W, {
      title: `${def.short.toUpperCase()}, AT THE BOARD`, cg: LOC_MAP[W.player.loc].bg,
      pages: first ? [['', def.intro], ['R', def.meet[0]]] : [['R', meetLine(W, def)]], choices,
    }, 'rival', { pic: def.pic, speaker: null }));
  }
  const meetLine = (W, def) => { const ok = def.meet.filter(l => !lifeHas(W, l)); return simPick(W, ok.length ? ok : def.meet); };
  function rollRival(W) {
    const rv = RV(W);
    if (!rv || inC2(W) || rv.loc !== W.player.loc || rv.lastMet === W.day || R(W) > 0.3) return null;
    return rivalEvent(W);
  }
  function startRival(W) {
    const rv = RV(W);
    if (!rv || W.pendingEvent || rv.loc !== W.player.loc || rv.lastMet === W.day) return null;
    return rivalEvent(W);
  }
  function rivalFx(W, o) {
    const rv = RV(W); if (!rv) return;
    const def = RIVALS[rv.id];
    if (o.aff) rv.aff += o.aff;
    if (o.pact) rv.pact = true;
    if (o.give && rv.stolen.length) {
      const c = rv.stolen.pop();
      c.expiresDay = W.day + 5;
      W.board.push(c);
    }
    if (o.power) rv.power = clamp(rv.power + o.power, 0, 100);
    if (rv.power <= 0) {
      rv.gone = true;
      GBD.deed(W, 'rivals');
      pushWire(W, def.leave, 'player');
      GBD.story(W, 'rival', null, null, { t: `${def.short} is gone` });
    }
  }

  // ---------- the deck ----------
  function cardOk(W, c, here) {
    const n = c.need || {}, p = W.player;
    if ((c.city || 1) !== cityOf(p.loc) || lifeHas(W, c)) return false;
    if (n.loc && !n.loc.includes(p.loc)) return false;
    if (n.slot && !n.slot.includes(W.slot)) return false;
    if (n.here && !here.length) return false;
    if (n.menuLt !== undefined && p.menu >= n.menuLt) return false;
    if (n.debtGe !== undefined && p.debt < n.debtGe) return false;
    return GBM.cardOk(W, n, here) && GBD.needOk(W, n, null);
  }
  function weight(W, c) {
    let w = c.w || 1;
    for (const t of c.tags || []) for (const o of omens(W)) if (o.tags && o.tags[t]) w *= o.tags[t];
    return w;
  }
  function drawCard(W, c) {
    const here = citizensAt(W, W.player.loc).filter(n => !GBD.isFixed(n) && !n.asleep);
    const on = here.filter(n => n.hooked);
    const a = c.need && c.need.hooked ? simPick(W, on).id : c.need && c.need.here ? simPick(W, here).id : null;
    W.deckRecent.push(c.id);
    if (W.deckRecent.length > 8) W.deckRecent.shift();
    W.deckSeen++;
    return (W.pendingEvent = scene(W, bind(c, a, W), 'card', { id: 'card_' + c.id, card: c.id, npc: a, speaker: a }));
  }
  function rollCard(W) {
    const here = citizensAt(W, W.player.loc).filter(n => !GBD.isFixed(n) && !n.asleep);
    const pool = DECK.filter(c => !W.deckRecent.includes(c.id) && cardOk(W, c, here));
    if (!pool.length) return null;
    const ws = pool.map(c => weight(W, c));
    let r = R(W) * ws.reduce((s, w) => s + w, 0), i = 0;
    while (i < pool.length - 1 && r >= ws[i]) r -= ws[i++];
    return drawCard(W, pool[i]);
  }

  // ---------- fronts ----------
  function signups(W) {
    const f = W.front, def = FD(f.id), p = W.player;
    f.A = []; f.B = [];
    for (const n of Object.values(W.npcs)) {
      if (GBD.isFixed(n) || n.asleep || n.jailedDays > 0 || homeCity(n) !== 1) continue;
      if (n.id === def.a) { f.A.push(n.id); continue; }
      if (n.id === def.b) { f.B.push(n.id); continue; }
      let s = (def.facA.includes(n.faction) ? 30 : 0) - (def.facB.includes(n.faction) ? 30 : 0);
      s += (getRel(W, n.id, def.a).aff - getRel(W, n.id, def.b).aff) * 0.5;
      if (f.side && n.pRel.aff >= 40) s += f.side === 'a' ? 25 : -25;
      if (f.side && p.crew.includes(n.id)) s += f.side === 'a' ? 60 : -60;
      if (s >= 12) f.A.push(n.id); else if (s <= -12) f.B.push(n.id);
    }
  }
  function frontTick(W) {
    const f = W.front;
    if (f) {
      if (W.day > f.day) resolveFront(W, null);
      else signups(W);
      return;
    }
    if (W.day < 12 || W.day - (W.frontLast || 0) < 28 || R(W) > 0.12) return;
    const live = x => N(W, x.a) && N(W, x.b) && !N(W, x.a).jailedDays && !N(W, x.b).jailedDays && !lifeHas(W, x);
    const pref = omens(W).map(o => o.front).filter(id => id && live(FD(id)));
    const def = pref.length && R(W) < 0.6 ? FD(simPick(W, pref)) : simPick(W, FRONTS.filter(live));
    if (!def) return;
    W.front = { id: def.id, day: W.day + 7, side: null, called: false, A: [], B: [] };
    signups(W);
    pushWire(W, `${def.name} in seven days: ${short(W, def.a)} against ${short(W, def.b)}. People are picking sides.`, 'system');
  }
  function strength(W, ids, facs) {
    let s = 0;
    for (const id of ids) { const n = N(W, id); s += (n.stats.grit + n.stats.nerve) / 10; }
    for (const fc of facs) s += (W.district.influence[fc] || 0) / 5;
    return s;
  }
  function resolveFront(W, mine) {
    const f = W.front, def = FD(f.id), p = W.player;
    signups(W);
    W.front = null;
    W.frontLast = W.day;
    if (mine && mine.talk) {
      W.district.unrest = clamp(W.district.unrest - 10, 0, 100);
      for (const id of [...f.A, ...f.B]) shiftPlayerRel(W, id, 2, 2);
      pushWire(W, `${def.name}: nobody won. ${p.name} talked both lines into going home.`, 'system');
      GBD.story(W, 'front', def.a, def.b, { t: `${def.name}, which ended in a truce` });
      return { win: null, lines: [['', `It takes an hour of talking. Nobody wins. Both lines go home. Tomorrow nobody's sure what happened, which down here counts as peace.`]] };
    }
    const side = mine ? mine.side : null;
    let a = strength(W, f.A, def.facA) + simInt(W, 10), b = strength(W, f.B, def.facB) + simInt(W, 10);
    if (side === 'a') a += 12 + (mine.push || 0);
    if (side === 'b') b += 12 + (mine.push || 0);
    const winA = a >= b, out = winA ? def.winA : def.winB;
    GBD.applyFx(W, out.fx);
    for (const id of winA ? f.A : f.B) N(W, id).morale = clamp(N(W, id).morale + 10, 0, 100);
    for (const id of winA ? f.B : f.A) N(W, id).stress = clamp(N(W, id).stress + 10, 0, 100);
    if (side) {
      for (const id of side === 'a' ? f.A : f.B) shiftPlayerRel(W, id, 6, 4);
      for (const id of side === 'a' ? f.B : f.A) shiftPlayerRel(W, id, -5, -3);
      for (const fc of side === 'a' ? def.facA : def.facB) p.rep[fc] = clamp((p.rep[fc] || 0) + 6, -100, 100);
      for (const fc of side === 'a' ? def.facB : def.facA) p.rep[fc] = clamp((p.rep[fc] || 0) - 4, -100, 100);
      GBD.deed(W, 'fronts');
    }
    pushWire(W, out.wire, 'system');
    GBD.story(W, 'front', winA ? def.a : def.b, winA ? def.b : def.a, { t: def.name });
    const mineWon = side && (side === 'a') === winA;
    return { win: winA ? 'a' : 'b', lines: [['', out.wire + (side ? (mineWon ? ' Your side held.' : ' Your side didn\'t.') : '')]] };
  }
  function callEvent(W) {
    const f = W.front, def = FD(f.id);
    f.called = true;
    const join = k => [['', `You're with ${short(W, def[k])}. Word gets around by morning. Some people you like are on the other side.`]];
    return (W.pendingEvent = scene(W, {
      title: `${def.name}: IN SEVEN DAYS`, cg: 'cg_front',
      pages: [['', def.call], ['', `Right now, with ${short(W, def.a)}: ${names(W, f.A)}. With ${short(W, def.b)}: ${names(W, f.B)}.`]],
      choices: [
        { t: `${def.labelA}.`, fx: { front: 'a' }, say: join('a') },
        { t: `${def.labelB}.`, fx: { front: 'b' }, say: join('b') },
        { t: 'Stay out of it.', care: 1, fx: { front: 'out' }, say: [['', `You stay out of it. People notice who stays out of it. Nobody says anything yet.`]] },
      ],
    }, 'fcall', { speaker: def.a, speaker2: def.b }));
  }
  function dayEvent(W) {
    const f = W.front, def = FD(f.id);
    f.fired = true;
    signups(W);
    const mine = f.side === 'a' ? def.a : f.side === 'b' ? def.b : null;
    const choices = mine ? [
      { t: 'Hold the line.', check: { s: ['grit', 'nerve'], dc: 50,
        pass: { fx: { frontGo: { push: 15 } }, say: [['', `You plant your feet next to ${short(W, mine)}. People on your side see you do it and plant theirs.`]] },
        fail: { fx: { frontGo: { push: -4 }, hp: -12 }, say: [['', `Somebody's shield catches your jaw. You stay up. Mostly.`]] } } },
      { t: 'Talk both lines down.', check: { s: ['charm', 'wit'], dc: 60,
        pass: { fx: { frontGo: { talk: 1 }, deed: 'mercy' }, say: [['', `You walk into the middle. Everybody stops to see what the idiot in the middle is going to say.`]] },
        fail: { fx: { frontGo: {}, stress: 8 }, say: [['', `Nobody listens. You get back to your side before it starts.`]] } } },
      { t: 'Walk away.', care: 1, fx: { frontGo: { side: 'out' } }, say: [['', `You walk away. Your side watches you go.`]] },
    ] : [
      { t: `Stand with ${short(W, def.a)}.`, fx: { frontGo: { side: 'a' } }, say: [['', `You step in behind ${short(W, def.a)}'s line.`]] },
      { t: `Stand with ${short(W, def.b)}.`, fx: { frontGo: { side: 'b' } }, say: [['', `You step in behind ${short(W, def.b)}'s line.`]] },
      { t: 'Get people out of the way.', fx: { frontGo: { side: 'out' }, deed: 'mercy', stress: 6 }, say: [['', `You spend the whole thing pulling kids and old people out of the middle. Nobody thanks you. Everybody saw.`]] },
      { t: 'Stay home.', care: 1, fx: { frontGo: { side: 'out' } }, say: [['', `You hear it from your bunk. Then you hear about it.`]] },
    ];
    return (W.pendingEvent = scene(W, {
      title: def.name, cg: 'cg_front',
      pages: [['', def.day], ['', `With ${short(W, def.a)}: ${names(W, f.A)}. With ${short(W, def.b)}: ${names(W, f.B)}.${mine ? ` You said you'd be with ${short(W, mine)}.` : ''}`]],
      choices,
    }, 'front', { speaker: def.a, speaker2: def.b }));
  }
  function rollFront(W) {
    const f = W.front;
    if (!f || inC2(W) || W.trip) return null;
    if (!f.called) return callEvent(W);
    if (W.day === f.day && W.slot >= 1 && !f.fired) return dayEvent(W);
    return null;
  }
  function joinFront(W, side) {
    if (!W.front) return { ok: false, msg: 'Nothing is coming.' };
    W.front.side = side === 'out' ? null : side;
    W.front.called = true;
    signups(W);
    const def = FD(W.front.id);
    return { ok: true, msg: side === 'out' ? 'You\'re staying out of it.' : `You're with ${short(W, def[side])}.` };
  }

  // ---------- the road ----------
  const fare = W => (W.player.lifeId === 'kiki' || omens(W).some(o => o.fare0) || (N(W, 'kiki') && N(W, 'kiki').pRel.aff >= 25)) ? 0 : 60;
  // Playing Kiki: it's your van, and somebody from home rides shotgun.
  const driverOf = W => W.player.lifeId !== 'kiki' ? 'kiki' : ['carl', 'tama', 'mina', 'rosa', 'niko'].find(id => N(W, id) && !N(W, id).jailedDays) || null;
  function roads(W) {
    const p = W.player, out = [];
    if (p.loc === 'baja') out.push({ kind: 'out', label: 'THE ROAD: CITY TWO' });
    if (p.loc === 'lot') out.push({ kind: 'home', label: 'THE ROAD: CITY ONE' });
    if (p.loc === 'lot' && !W.flags.kfc_done && p.lifeId !== 'tico') out.push({ kind: 'kfc', label: 'THE CHICKEN CITY' });
    return out;
  }
  function canTrip(W, kind) {
    if (W.pendingEvent || W.trip || W.player.jailedDays > 0) return { ok: false, msg: 'Not right now.' };
    if (kind === 'kfc') return W.flags.kfc_done ? { ok: false, msg: 'You already settled that rumor.' } : { ok: true };
    if (W.player.lifeId === 'kiki') return driverOf(W) ? { ok: true } : { ok: false, msg: 'Nobody to ride shotgun tonight.' };
    const k = N(W, 'kiki');
    if (!k || k.jailedDays > 0) return { ok: false, msg: 'Kiki is in holding. No van tonight.' };
    return { ok: true };
  }
  function startTrip(W, kind) {
    const c = canTrip(W, kind); if (!c.ok) return c;
    const driver = kind === 'kfc' ? 'tico' : driverOf(W);
    W.trip = { kind, driver, leg: 0, legs: kind === 'kfc' ? 2 : 3, cargo: 0, used: [] };
    const cost = kind === 'kfc' ? 0 : fare(W);
    const pay = cost ? { cost } : {};
    const mine = driver !== 'kiki' && kind !== 'kfc';
    const tpl = mine ? {
      title: kind === 'out' ? 'YOUR VAN, CITY TWO' : 'YOUR VAN, BACK DOWN', cg: 'bg_i80',
      pages: [['', `Your van, your road. ${short(W, driver)} is in the passenger seat with the map upside down, asking which way is west.`]],
      choices: [
        { t: 'Load the crates.', fx: { cargo: 4 }, say: [[driver, `They're warm. Why are they warm? Okay. Not asking.`]] },
        { t: 'Just drive.', fx: {}, say: [['', `Windows down. ${short(W, driver)} picks the radio station and you let them.`]] },
        { t: 'Not tonight.', care: 1, fx: { trip: 'cancel' }, say: [['', `The van can wait. It's good at waiting.`]] } ],
    } : kind === 'kfc' ? {
      title: 'TICO\'S COUSIN\'S TRUCK', cg: 'bg_lot',
      pages: [['tico', `Two hours west. Don't touch the radio, it's held on with gum. If the chicken's microwaved, I'll eat my jacket. All forty-one pockets.`]],
      choices: [
        { t: 'Get in.', fx: {}, say: [['tico', `Seatbelt's decorative. Hold the door.`]] },
        { t: 'Not today.', care: 1, fx: { trip: 'cancel' }, say: [['tico', `Truck's here whenever.`]] } ],
    } : {
      title: kind === 'out' ? 'SHOTGUN TO CITY TWO' : 'BACK DOWN THE INTERSTATE', cg: 'bg_i80',
      pages: [['kiki', kind === 'out'
        ? `Shotgun's open. I'm running crates up to ${W.player.lifeId === 'tico' ? 'City Two' : 'Tico'}. Three, four hours if the road's nice. It's never nice.${cost ? ` Seat's ${cost}. Friends ride free. We're not there yet.` : ''}`
        : `Heading back down tonight with ${W.player.lifeId === 'tico' ? 'your sauce' : 'Tico\'s heat'} in the floor. You coming?${cost ? ` Seat's ${cost}.` : ''}`]],
      choices: [
        { t: 'Carry crates for her.', fx: Object.assign({ cargo: 4 }, pay), say: [['kiki', `Don't open them. They're just food. They're always just food.`]] },
        { t: 'Just ride.', fx: Object.assign({}, pay), say: [['kiki', `Feet off the dash. I mean it. Okay, one foot.`]] },
        { t: 'Not tonight.', care: 1, fx: { trip: 'cancel' }, say: [['kiki', `Your loss. More gordita for me.`]] } ],
    };
    W.pendingEvent = scene(W, tpl, 'road', { speaker: driver });
    return { ok: true };
  }
  function legEvent(W) {
    const t = W.trip;
    const kikiOnly = ['dust', 'flat', 'night', 'billboard', 'stars'];
    let pool = ROAD.filter(l => !t.used.includes(l.id) && (t.driver === 'kiki' || !kikiOnly.includes(l.id)) && !lifeHas(W, l));
    if (!pool.length) pool = ROAD.filter(l => !kikiOnly.includes(l.id) && !lifeHas(W, l));
    const leg = simPick(W, pool);
    t.used.push(leg.id);
    return (W.pendingEvent = scene(W, Object.assign({ cg: 'bg_i80' }, bind(leg, t.driver, W)), 'road', { id: `road_${t.leg}_${leg.id}`, npc: t.driver, speaker: t.driver }));
  }
  function swapSchedule(W, city) {
    const p = W.player;
    if (p.scheduleCity === city) return;
    const keep = p.schedule;
    p.schedule = p.scheduleAway || (city === 2 ? C2_WEEK.slice() : ['job_foundry', 'job_foundry', 'study_tech', 'job_foundry', 'job_foundry', 'rest_bunk', 'rest_tape']);
    p.scheduleAway = keep;
    p.scheduleCity = city;
  }
  function arrive(W, res) {
    const t = W.trip, p = W.player;
    W.trip = null;
    if (t.kind === 'kfc') {
      W.pendingEvent = scene(W, KFC_ARRIVE, 'kfc', { speaker: null });
      return;
    }
    const dest = t.kind === 'out' ? 'lot' : 'baja';
    const pay = t.cargo * (25 + omens(W).reduce((s, o) => s + (o.cargo || 0), 0));
    p.loc = dest;
    swapSchedule(W, cityOf(dest));
    if (pay) {
      p.credits += pay;
      p.rep.crime = clamp((p.rep.crime || 0) + 3, -100, 100);
      shiftPlayerRel(W, t.driver, 6, 4);
    }
    advanceSlot(W, { skipEvent: true });
    refreshBoard(W);
    GBD.story(W, 'road');
    GBD.deed(W, 'trips');
    const own = t.driver !== 'kiki';
    pushWire(W, dest === 'lot' ? (own ? 'You parked the van at Drive-Thru Lot 3.' : 'You got off Kiki\'s van at Drive-Thru Lot 3.') + ' City Two smells like a fryer that never turns off.' : (own ? 'You parked the van in the Sluice.' : 'Kiki dropped you at the Sluice.') + ' City One smells like rain and rust. Home, kind of.', 'player', dest);
    (res.say = res.say || []).push(['', (dest === 'lot' ? `The road ends at a parking lot on the edge of a purple city.` : `The road ends at the Sluice, in the rain.`) + (pay ? (own ? ` The crates sell for ${pay} Cr.` : ` Kiki pays you ${pay} Cr for the crates.`) : '')]);
    if (dest === 'lot' && !W.flags.c2_seen) {
      W.flags.c2_seen = 1;
      W.pendingEvent = scene(W, C2_ARRIVE, 'c2intro', { speaker: 'della' });
    }
  }

  // ---------- City Two: the allotment ----------
  function allotment(W) {
    const p = W.player;
    if (p.heat >= 50) p.menu = clamp(p.menu - 2, 0, 100);
    if (p.menu >= 30) {
      p.hp = clamp(p.hp + 10, 1, p.maxHp);
      p.stress = clamp(p.stress - (p.menu >= 70 ? 12 : 6), 0, 100);
      p.compliance = clamp(p.compliance + 1, 0, 100);
      if (W.day % 3 === 0) pushWire(W, p.menu >= 70 ? 'Allotment: the combo upgrade. It\'s genuinely good. That\'s the problem.' : 'Allotment: two tacos and a gordita. Same as yesterday.', 'life', p.loc);
    } else {
      p.stress = clamp(p.stress + 6, 0, 100);
      pushWire(W, 'Your allotment card beeped the bad beep. No dinner from the window tonight.', 'corp', p.loc);
    }
  }

  // City Two's Fixer Board: same kinds of work, different people.
  function board2(W) {
    const pool = [], ok = id => N(W, id) && N(W, id).jailedDays === 0;
    const add = c => pool.push(Object.assign({ id: 'c' + (++W.contractSeq), expiresDay: W.day + 6 }, c));
    const locals = Object.values(W.npcs).filter(n => homeCity(n) === 2 && n.jailedDays === 0);
    const others = id => locals.filter(n => n.id !== id && n.id !== 'della');
    if (ok('tico') && others('tico').length) {
      const r = simPick(W, others('tico'));
      add({ kind: 'deliver', faction: 'crime', giverId: 'tico', targetId: r.id, loc: r.loc, title: `Heat for ${r.short}`,
        desc: `Tico has a jar of something unlicensed for ${r.short}. Get it there without a checkpoint seeing it.`, pay: 80 + simInt(W, 40), repGain: 7, heatGain: 5 });
    }
    const owing = locals.filter(n => n.id !== 'della' && n.debt >= 30);
    if (ok('della') && owing.length) {
      const t = simPick(W, owing);
      add({ kind: 'collect', faction: 'corp', giverId: 'della', targetId: t.id, loc: t.loc, title: `${t.short}'s allotment arrears`,
        desc: `Della says ${t.short} is behind on "allotment adjustments." She'd rather you talk to them than the system did.`, pay: 90 + simInt(W, 40), repGain: 8, heatGain: -2 });
    }
    const hot = locals.filter(n => n.id !== 'della' && n.heat >= 15);
    if (ok('della') && hot.length) {
      const t = simPick(W, hot);
      add({ kind: 'audit', faction: 'corp', giverId: 'della', targetId: t.id, loc: t.loc, title: `Inspect ${t.short}`,
        desc: `Della needs a "community wellness check" on ${t.short}. It's a report. In this city, reports go to the window.`, pay: 100 + simInt(W, 40), repGain: 9, heatGain: -5 });
    }
    if (ok('hollis')) {
      const l = simPick(W, ['bottling', 'plaza']);
      add({ kind: 'rally', faction: 'union', giverId: 'hollis', targetId: null, loc: l, title: `Names for the list at ${LOC_MAP[l].short}`,
        desc: `Hollis needs someone who can talk to get people at ${LOC_MAP[l].name} to put their real names on a real list.`, pay: 80 + simInt(W, 35), repGain: 9, heatGain: 2 });
    }
    if (ok('benny')) add({ kind: 'splice', faction: 'occult', giverId: 'benny', targetId: null, loc: 'lot', title: 'Fix the speaker post',
      desc: `Benny's speaker post is crackling wrong. He needs steady hands and a car battery at Lot 3. It pays because it shocks people.`, pay: 110 + simInt(W, 45), repGain: 9, heatGain: 1 });
    const fan = simPick(W, locals.filter(n => n.id !== 'della'));
    const want = fan && simPick(W, CITIZEN_MAP[fan.id].likes);
    if (want && ITEM_MAP[want]) add({ kind: 'favor', faction: fan.faction, giverId: fan.id, targetId: fan.id, itemId: want, loc: fan.loc,
      title: `Bring ${ITEM_MAP[want].short} to ${fan.short}`, desc: `${fan.short} has been thinking about ${ITEM_MAP[want].name} all week. Bring one by.`,
      pay: Math.round(ITEM_MAP[want].price * 1.65) + 35, repGain: 6, heatGain: 0 });
    while (pool.length > 5) pool.splice(simInt(W, pool.length), 1);
    W.board = pool.concat(GBM.gigs(W, 1));
  }

  // ---------- hooks from gbdeep ----------
  // Extra effect keys for scenes: menu, cargo, trip, rival, front, frontGo.
  function fx(W, f) {
    const p = W.player;
    if (f.menu) p.menu = clamp(p.menu + f.menu, 0, 100);
    if (f.cargo && W.trip) W.trip.cargo = Math.max(0, W.trip.cargo + f.cargo);
    if (f.trip === 'cancel' && W.trip) W.trip.cancel = 1;
    if (f.trip === 'kfc') W.tripNext = 'kfc';
    if (f.rival) rivalFx(W, f.rival);
    if (f.front && W.front) joinFront(W, f.front);
    if (f.frontGo) W.frontGo = f.frontGo;
  }
  // After a scene resolves: chain road legs, settle fronts, start trips.
  function afterScene(W, ev, res) {
    if (ev.kind === 'road') {
      const t = W.trip; if (!t) return;
      if (t.cancel) { W.trip = null; return; }
      t.leg++;
      if (t.leg <= t.legs) {
        advanceSlot(W, { skipEvent: true });
        if (!W.player.ended) legEvent(W);
      } else arrive(W, res);
    } else if (ev.kind === 'kfc') {
      W.flags.kfc_done = 1;
      GBD.story(W, 'kfc');
      advanceSlot(W, { skipEvent: true });
      advanceSlot(W, { skipEvent: true });
      res.say.push(['', `Tico's cousin drives you back to Lot 3 with the windows down. The truck smells like chicken for a week.`]);
    } else if (ev.kind === 'front' && W.front) {
      const go = W.frontGo || {};
      W.frontGo = null;
      const side = go.side === 'out' ? null : go.side || W.front.side;
      const r = resolveFront(W, { side, push: go.push || 0, talk: !!go.talk });
      res.say.push(...r.lines);
      res.msg = r.lines[r.lines.length - 1][1];
    }
    if (W.tripNext && !W.pendingEvent) {
      const k = W.tripNext;
      W.tripNext = null;
      startTrip(W, k);
    }
  }

  return {
    cityOf, inC2, ensure, newYear, omens, priceMul, payAdd, stressAdd, sweepAdd, endOfDay,
    rollRival, startRival, rollCard, drawCard, rollFront, joinFront, resolveFront,
    roads, canTrip, startTrip, fare, board2, fx, afterScene, scene, bind, short,
  };
})();
