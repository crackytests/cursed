'use strict';
// ================= GATEBOX 2: DEEPER SYSTEMS =================
// Arcs, scenes you walk in on, FACE AT 1AM, contract approaches, WANTED/BARRED, crew loyalty, titles,
// GateBox Care (MERCY-09 + Authorship), and the "what changed" card. Rules only, no drawing.
// gbsim.js calls in at named points through GBD.*. Everything here is a browser/vm global.

const GBD = (() => {
  const R = W => simRng(W);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const N = (W, id) => (id && W.npcs[id]) || null;
  const short = (W, id) => (N(W, id) ? N(W, id).short : CITIZEN_MAP[id] ? CITIZEN_MAP[id].short : id);
  const fill = (W, s, ctx = {}) => String(s)
    .replace(/\{P\}/g, W.player.name)
    .replace(/\{A\}/g, ctx.A ? short(W, ctx.A) : '')
    .replace(/\{B\}/g, ctx.B ? short(W, ctx.B) : '')
    .replace(/\{L\}/g, ctx.L ? LOC_MAP[ctx.L].short.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) : '')
    .replace(/\{F\}/g, ctx.F ? FACTIONS[ctx.F].name : '')
    .replace(/\{T\}/g, ctx.T || '');

  // ---------- state ----------
  function ensure(W) {
    const p = W.player;
    W.flags = W.flags || {};
    W.arcs = W.arcs || {};
    W.arcsDone = W.arcsDone || [];
    W.today = W.today || [];
    W.seenPair = W.seenPair || {};
    for (const k of ['pendingShow', 'lastShow']) if (W[k] && !W[k].news) W[k] = null; // the show from before it was weekly
    if (W.arcDay === undefined) W.arcDay = 0;
    if (p.auth === undefined) p.auth = 100;
    p.deeds = p.deeds || {};
    p.titles = p.titles || [];
    if (p.mercyRent === undefined) p.mercyRent = true;
    W.repY = W.repY || Object.assign({}, p.rep);
    W.authY = W.authY === undefined ? p.auth : W.authY;
    // Old saves: add the GATEBOX 2 citizens
    for (const c of CITIZENS) {
      if (W.npcs[c.id] || c.id === p.lifeId) continue;
      W.npcs[c.id] = {
        id: c.id, name: c.name, short: c.short, age: c.age, role: c.role, faction: c.faction,
        home: c.home, work: c.work, hangout: c.hangout, loc: c.schedule[0], portrait: c.portrait, col: c.col,
        credits: c.credits, debt: c.debt, salary: c.salary, rent: c.rent,
        hp: c.combat.hp, maxHp: c.combat.hp, stress: 20, morale: 60, heat: 0,
        jailedDays: 0, injuredDays: 0, stats: Object.assign({}, c.stats),
        ambitionProg: 15, ambitionDone: false, ambitionCount: 0,
        pRel: { aff: 0, trust: 25, fear: 0, tag: 'STRANGER', met: false, talkedToday: false, giftedToday: false, owedToPlayer: 0, playerOwes: 0 },
        mood: 'CALM', activity: 'Settling in', memory: [],
      };
    }
    for (const n of Object.values(W.npcs)) {
      const d = CITIZEN_MAP[n.id];
      if (d && d.asleep && n.asleep === undefined) n.asleep = true;
      if (n.asleep) n.heat = 0;
      if (n.loyal === undefined && p.crew.includes(n.id)) n.loyal = 6;
    }
    if (W.npcs.mercy) W.npcs.mercy.loc = homeLoc(W);
    GBM.ensure(W);
    if (typeof GBW !== 'undefined') GBW.ensure(W);
    W.ver = 2;
    return W;
  }

  const homeLoc = W => (HOUSING_MAP[W.player.home] && HOUSING_MAP[W.player.home].loc) || 'tenement';
  const isFixed = n => !!(n && CITIZEN_MAP[n.id] && CITIZEN_MAP[n.id].fixed);
  const hasTitle = (W, id) => W.player.titles && W.player.titles.includes(id);
  const free = W => !!(W.flags && W.flags.mercy_free);

  function deed(W, k, n = 1) {
    const d = W.player.deeds;
    d[k] = (d[k] || 0) + n;
    if (k === 'snitch' || k === 'mercy') story(W, k);
    updateTitles(W);
  }

  function updateTitles(W) {
    const p = W.player, got = [];
    for (const t of TITLES) if (t.need(p.deeds)) got.push(t.id);
    for (const id of got) if (!p.titles.includes(id)) pushWire(W, `TITLE EARNED: ${TITLES.find(t => t.id === id).name}.`, 'player');
    p.titles = got;
  }

  // ---------- Face's material for this week ----------
  function story(W, k, a = null, b = null, extra = {}) {
    if (!W.today) W.today = [];
    W.today.push(Object.assign({ k, a, b, day: W.day }, extra));
    if (W.today.length > 80) W.today.shift(); // a week's worth
  }

  const SHOW_W = { arc: 9, snitch: 8, mercy: 7, milestone: 6, defect: 6, riot: 5, arrest: 5, romance: 4, care: 4, brawl: 3, loan: 2, job: 2 };
  // Once a week. Something big (a riot, a front, the chicken) gets a special, if it's been a few days.
  const SPECIAL = ['riot', 'front', 'kfc'];
  function showDue(W) {
    if (W.player.lifeId === 'face') return false; // you are the show now: BROADCAST
    const gap = W.lastShow ? W.day - W.lastShow.day : W.day + 4; // the first one is on day 3
    return gap >= 7 || (gap >= 4 && W.today.some(s => SPECIAL.includes(s.k)));
  }
  // The line he's gone longest without saying.
  function freshLine(W, k) {
    const said = W.said = W.said || {}, list = FACE_SHOW[k];
    const at = i => said[k + i] || 0, min = Math.min(...list.map((_, i) => at(i)));
    const i = simPick(W, list.map((_, i) => i).filter(i => at(i) === min));
    said[k + i] = W.day + 1;
    return list[i];
  }
  // The middle of the show: something that fits this week if there is one, and nothing twice until he's been through them all.
  function pickBit(W) {
    const can = b => {
      const n = b.need || {}, cast = [...b.l, ...b.a.flatMap(a => a.say)].map(l => l[0]).filter(s => s !== 'caller' && s !== 'face');
      if (n.omen && !(W.omens || []).includes(n.omen)) return false;
      if (cast.some(id => !N(W, id) || N(W, id).asleep || N(W, id).jailedDays > 0)) return false;
      return !GBL.mentions(W, b) && needOk(W, n, null) && GBM.cardOk(W, n, []);
    };
    const pool = SHOW_BITS.filter(can);
    const seen = W.bits = W.bits || [];
    let left = pool.filter(b => !seen.includes(b.id));
    if (!left.length) { W.bits = pool.length > 1 ? seen.slice(-1) : []; left = pool.filter(b => !W.bits.includes(b.id)); }
    if (!left.length) return null;
    let r = R(W) * left.reduce((a, b) => a + (b.w || 1), 0);
    const b = left.find(b => (r -= b.w || 1) < 0) || left[0];
    W.bits.push(b.id);
    return b;
  }
  function buildShow(W) {
    const p = W.player;
    if (p.lifeId === 'face') return;
    if (p.auth < W.authY - 10) story(W, 'care');
    W.authY = p.auth;
    // Face broadcasts from a basement in City One. City Two news doesn't reach him, except what you bring back.
    const far = id => id && CITIZEN_MAP[id] && GBW.cityOf(CITIZEN_MAP[id].home) === 2;
    const known = id => !!(N(W, id) && N(W, id).pRel.met && N(W, id).pRel.aff >= 18);
    const pool = W.today.filter(s => FACE_SHOW[s.k] && (s.k === 'road' || s.k === 'kfc' || !(far(s.a) || far(s.b))));
    const val = s => (SHOW_W[s.k] || 1) + (known(s.a) || known(s.b) ? 3 : 0) + (SPECIAL.includes(s.k) ? 6 : 0) + (W.day - (s.day || W.day)) * -0.2;
    pool.sort((x, y) => val(y) - val(x) || (R(W) - 0.5));
    const picked = [], used = new Set();
    for (const s of pool) { // three different kinds of news, not three arrests
      if (used.has(s.k) || picked.length >= 3) continue;
      used.add(s.k);
      picked.push(s);
    }
    const news = [['face', freshLine(W, 'open')]];
    if (!picked.length) news.push(['face', freshLine(W, 'quiet')]);
    for (const s of picked) news.push(['face', fill(W, freshLine(W, s.k), { A: s.a, B: s.b, L: s.loc, F: s.f, T: s.t })]);
    const b = pickBit(W), put = l => l.map(([sp, t]) => [sp, fill(W, t)]);
    const bit = b && { id: b.id, h: fill(W, b.h), l: put(b.l), q: fill(W, b.q), a: b.a.map(x => ({ t: x.t, fx: x.fx, say: put(x.say) })) };
    let callin = null;
    const end = [];
    const cands = W.board.filter(c => !c.callin && c.giverId && N(W, c.giverId));
    if (cands.length && R(W) < (W.flags.face_callins ? 1 : 0.7)) {
      const c = simPick(W, cands);
      c.callin = 1;
      c.pay = Math.round(c.pay * (hasTitle(W, 'listener') ? 1.4 : 1.2));
      callin = c.id;
      end.push(['face', fill(W, freshLine(W, 'callin'), { A: c.giverId })]);
    }
    end.push(['face', freshLine(W, 'close')]);
    W.today = [];
    W.pendingShow = W.lastShow = { day: W.day, news, bit, end, callin };
    deed(W, 'shows');
    return W.lastShow;
  }
  // You talk back. Once per show.
  function answerShow(W, i) {
    const S = W.lastShow, a = S && S.bit && S.bit.a[i];
    if (!a || S.ans !== undefined) return { ok: false, msg: '' };
    if (a.fx.cost && W.player.credits < a.fx.cost) return { ok: false, msg: `Need ${a.fx.cost} Cr.` };
    S.ans = i;
    applyFx(W, a.fx, {});
    return { ok: true, msg: 'You\'re on the air.' };
  }

  // ---------- needs & effects ----------
  function needOk(W, need, npcId) {
    if (!need) return true;
    const p = W.player, n = N(W, npcId);
    if (need.aff !== undefined && (!n || n.pRel.aff < need.aff)) return false;
    if (need.day !== undefined && W.day < need.day) return false;
    if (need.amb !== undefined && (!n || (n.ambitionProg < need.amb && !n.ambitionCount))) return false;
    if (need.flag && !W.flags[need.flag]) return false;
    if (need.nflag && W.flags[need.nflag]) return false;
    if (need.rep) for (const [f, v] of Object.entries(need.rep)) if ((p.rep[f] || 0) < v) return false;
    if (need.d) for (const [k, v] of Object.entries(need.d)) if ((W.district[k] || 0) < v) return false;
    if (need.dlt) for (const [k, v] of Object.entries(need.dlt)) if ((W.district[k] || 0) >= v) return false;
    if (need.authLt !== undefined && p.auth >= need.authLt) return false;
    if (need.authGe !== undefined && p.auth < need.authGe) return false;
    if (need.push !== undefined && (p.deeds.push || 0) < need.push) return false;
    if (need.careN !== undefined && (p.deeds.care || 0) < need.careN) return false;
    if (need.anyN && !need.anyN.some(([k, v]) => (p.deeds[k] || 0) >= v)) return false;
    if (need.own && !p.ownedHomes.includes(need.own)) return false;
    if (need.item && !hasItem(W, need.item)) return false;
    if (need.comp !== undefined && p.compliance < need.comp) return false;
    if (need.faff) for (const [id, v] of Object.entries(need.faff)) if (!N(W, id) || N(W, id).pRel.aff < v) return false;
    return true;
  }

  function applyFx(W, fx, ctx = {}) {
    if (!fx) return {};
    const p = W.player, out = {};
    const st = (k, d, lo = 0, hi = 100) => { p[k] = clamp((p[k] || 0) + d, lo, hi); };
    if (fx.cost) p.credits = Math.max(0, p.credits - fx.cost);
    if (fx.cr) p.credits = Math.max(0, p.credits + fx.cr);
    if (fx.debt) p.debt = Math.max(0, p.debt + fx.debt);
    if (fx.heat) st('heat', fx.heat);
    if (fx.stress) st('stress', fx.stress);
    if (fx.hp) p.hp = clamp(p.hp + fx.hp, 5, p.maxHp);
    if (fx.comp) st('compliance', fx.comp);
    if (fx.auth) p.auth = clamp(p.auth + fx.auth, 0, 100);
    if (fx.st) for (const [k, v] of Object.entries(fx.st)) p.stats[k] = clamp((p.stats[k] || 0) + v, 0, 100);
    if (fx.rep) for (const [f, v] of Object.entries(fx.rep)) p.rep[f] = clamp((p.rep[f] || 0) + v, -100, 100);
    if (fx.aff) for (const [id, v] of Object.entries(fx.aff)) if (N(W, id)) shiftPlayerRel(W, id, v, v > 0 ? Math.ceil(v * 0.7) : Math.floor(v * 0.6));
    if (fx.rel) for (const [a, b, v] of fx.rel) if (N(W, a) && N(W, b)) shiftRel(W, a, b, v, Math.round(v * 0.6));
    if (fx.npc) for (const [id, o] of Object.entries(fx.npc)) {
      const n = N(W, id); if (!n) continue;
      if (o.cr) n.credits = Math.max(0, n.credits + o.cr);
      if (o.debt) n.debt = Math.max(0, n.debt + o.debt);
      if (o.heat) n.heat = clamp(n.heat + o.heat, 0, 100);
      if (o.amb) n.ambitionProg = clamp(n.ambitionProg + o.amb, 0, 100);
      if (o.jail) { n.jailedDays = o.jail; n.loc = 'spire'; story(W, 'arrest', 'gant', id); }
      if (o.fac) { n.faction = o.fac; }
      if (o.asleep !== undefined) n.asleep = o.asleep;
    }
    if (fx.d) for (const [k, v] of Object.entries(fx.d)) W.district[k] = clamp((W.district[k] || 0) + v, k === 'rationSupply' ? 10 : 0, 100);
    if (fx.inf) for (const [f, v] of Object.entries(fx.inf)) shiftFactionInfluence(W, f, v);
    if (fx.item) for (const [id, q] of Object.entries(fx.item)) { if (q > 0) addItem(W, id, q); else removeItem(W, id, -q); }
    if (fx.owed) for (const [id, v] of Object.entries(fx.owed)) if (N(W, id)) N(W, id).pRel.owedToPlayer += v;
    if (fx.flag) for (const f of [].concat(fx.flag)) W.flags[f] = 1;
    if (fx.deed) deed(W, fx.deed);
    if (fx.jail) { p.jailedDays = fx.jail; p.loc = 'spire'; }
    if (fx.rumor) pushRumor(W, fill(W, fx.rumor), ctx.npc || null, 1, (N(W, ctx.npc) || {}).faction || 'union', [ctx.npc].filter(Boolean), true);
    if (fx.wire) pushWire(W, fill(W, fx.wire), 'life', p.loc);
    if (fx.fight || fx.finFight) out.startCombat = fx.fight || fx.finFight;
    if (fx.end) { sealEnding(W, fx.end); out.ended = true; }
    if (typeof GBW !== 'undefined') GBW.fx(W, fx);
    if (typeof GBL !== 'undefined') GBL.fx(W, fx);
    GBM.fx(W, fx, ctx);
    return out;
  }

  function roll(W, check) {
    const s = effStats(W);
    const score = check.s.reduce((a, k) => a + (s[k] || 0), 0) + simInt(W, 30) + (check.bonus || 0) + GBM.checkBonus(W);
    return score >= check.dc;
  }
  function odds(W, check) {
    const s = effStats(W);
    const base = check.s.reduce((a, k) => a + (s[k] || 0), 0) + (check.bonus || 0) + GBM.checkBonus(W);
    const need = check.dc - base; // roll is 0..29
    return need <= 4 ? 'GOOD ODDS' : need <= 18 ? 'FAIR ODDS' : 'LONG SHOT';
  }

  // ---------- "what changed" card ----------
  const FNAME = { corp: 'Corp', union: 'Guild', crime: 'Syndicate', rebel: 'Rebels', occult: 'Conduit' };
  function snap(W) {
    const p = W.player;
    return {
      cr: p.credits, debt: p.debt, heat: p.heat, stress: p.stress, hp: p.hp, comp: p.compliance, auth: p.auth, menu: p.menu,
      jail: p.jailedDays, hab: p.rr.habit, rr: W.rerun, rep: Object.assign({}, p.rep), st: Object.assign({}, p.stats),
      aff: Object.fromEntries(Object.values(W.npcs).map(n => [n.id, n.pRel.aff])),
      d: { unrest: W.district.unrest, rationSupply: W.district.rationSupply, podQuota: W.district.podQuota, riftLevel: W.district.riftLevel },
      inv: W.player.inv.reduce((a, x) => a + x.qty, 0),
    };
  }
  function diff(W, s0) {
    const s1 = snap(W), out = [];
    const sg = v => (v > 0 ? '+' : '') + v;
    if (s1.cr !== s0.cr) out.push(`${sg(s1.cr - s0.cr)} Cr`);
    if (s1.debt !== s0.debt) out.push(`Debt ${sg(s1.debt - s0.debt)}`);
    for (const [k, lbl] of [['hp', 'HP'], ['stress', 'Stress'], ['heat', 'Heat'], ['comp', 'Compliance'], ['auth', 'Authorship'], ['menu', 'Menu standing']]) {
      if (s1[k] !== s0[k]) out.push(`${lbl} ${sg(s1[k] - s0[k])}`);
    }
    for (const f of Object.keys(s1.rep)) if (s1.rep[f] !== s0.rep[f]) out.push(`${FNAME[f] || f} ${sg(s1.rep[f] - s0.rep[f])}`);
    for (const id of Object.keys(s1.aff)) if (s0.aff[id] !== undefined && s1.aff[id] !== s0.aff[id]) out.push(`${short(W, id)} ${sg(s1.aff[id] - s0.aff[id])}`);
    for (const [k, lbl] of [['unrest', 'Unrest'], ['rationSupply', 'Rations'], ['podQuota', 'Pod quota'], ['riftLevel', 'Rift']]) {
      if (s1.d[k] !== s0.d[k]) out.push(`${lbl} ${sg(s1.d[k] - s0.d[k])}`);
    }
    for (const k of Object.keys(s1.st)) if (s1.st[k] !== s0.st[k]) out.push(`${k[0].toUpperCase() + k.slice(1)} ${sg(s1.st[k] - s0.st[k])}`);
    if (s1.inv !== s0.inv) out.push(`Pack ${sg(s1.inv - s0.inv)} item${Math.abs(s1.inv - s0.inv) > 1 ? 's' : ''}`);
    if (s1.hab !== s0.hab) out.push(`Rerun habit ${sg(s1.hab - s0.hab)}`);
    if (s1.rr !== s0.rr) out.push(`Rerun around ${sg(s1.rr - s0.rr)}`);
    if (s1.jail > s0.jail) out.push(`Holding: ${s1.jail} days`);
    return out;
  }

  // ---------- GateBox Care & Authorship ----------
  const careIdx = ev => (ev && ev.choices ? ev.choices.findIndex(c => c.care) : -1);
  function tier(W) {
    const a = W.player.auth;
    if (free(W)) return 0;
    return a >= 70 ? 0 : a >= 40 ? 1 : a >= 15 ? 2 : 3;
  }
  // Which choices you can see right now. Mercy filters the rest until you push back.
  function visibleChoices(W, ev) {
    const ci = careIdx(ev), t = tier(W);
    const out = ev.choices.map((ch, i) => ({ i, ch, rec: i === ci, hidden: false, locked: !!(ch.need && !needOk(W, ch.need, ev.npc)) }));
    if (ci < 0 || ev.pushed || t === 0) return out;
    const others = out.filter(o => !o.rec);
    if (t === 1) { if (others.length > 1) others[others.length - 1].hidden = true; }
    else if (t === 2) others.slice(1).forEach(o => { o.hidden = true; });
    else others.forEach(o => { o.hidden = true; });
    return out;
  }
  const pushCost = W => [0, 6, 12, 20][tier(W)];
  function pushBack(W) {
    const ev = W.pendingEvent;
    if (!ev || ev.pushed || careIdx(ev) < 0 || tier(W) === 0) return { ok: false, msg: 'Nothing to push back on.' };
    const p = W.player;
    p.stress = clamp(p.stress + pushCost(W), 0, 100);
    p.auth = clamp(p.auth + [0, 2, 3, 4][tier(W)], 0, 100);
    ev.pushed = true;
    deed(W, 'push');
    return { ok: true, msg: `You told Mercy you'd decide this one. She went quiet. All the options came back.` };
  }
  // Called for every resolved event choice.
  function careAccount(W, ev, idx, viaMercy) {
    const ci = careIdx(ev);
    if (ci < 0) return;
    const p = W.player;
    if (viaMercy) {
      p.auth = clamp(p.auth - 5, 0, 100);
      p.stress = clamp(p.stress - 8, 0, 100);
      deed(W, 'care');
    } else if (idx !== ci) {
      p.auth = clamp(p.auth + 1, 0, 100);
    }
  }
  function mercyPlan(W) {
    const p = W.player, s = effStats(W);
    const jobs = ACTIVITIES.filter(a => a.cat === 'job' && canDoActivity(W, a.id).ok).sort((a, b) => b.pay - a.pay);
    const job = (jobs[0] || ACT_MAP.job_foundry).id;
    const study = s.charm < s.chrome ? 'study_rhetoric' : 'study_tech';
    const rest = p.stress >= 50 ? ['rest_bunk', 'rest_bunk', 'rest_tape'] : ['rest_bunk', 'rest_tape'];
    const plan = [job, job, canDoActivity(W, study).ok ? study : job, job, job, ...rest].slice(0, 7);
    while (plan.length < 7) plan.push('rest_bunk');
    p.schedule = plan;
    p.auth = clamp(p.auth - 6, 0, 100);
    deed(W, 'care');
    return { ok: true, msg: 'Mercy planned your week. It is a very sensible week.' };
  }
  // Weekly rent. Returns true if Mercy covered it.
  function rentHook(W, rent) {
    const p = W.player;
    if (p.credits >= rent || !p.mercyRent || free(W) || !W.npcs.mercy) return false;
    p.auth = clamp(p.auth - 8, 0, 100);
    p.compliance = clamp(p.compliance + 2, 0, 100);
    W.district.podQuota = clamp(W.district.podQuota + 1, 0, 100);
    p.missedRentWeeks = 0;
    deed(W, 'care');
    pushWire(W, `Mercy covered your rent with a Civic Stipend. You didn't ask. (-8 Authorship)`, 'system');
    return true;
  }
  function mercyLine(W) {
    const k = free(W) ? 'free' : W.player.auth >= 70 ? 'high' : W.player.auth >= 35 ? 'mid' : 'low';
    return MERCY_LINES[k][(W.day + W.slot) % MERCY_LINES[k].length];
  }
  function mercyActivity(W) {
    const a = W.player.auth;
    if (free(W)) return 'Asking before helping';
    return a >= 70 ? 'Waiting to be useful' : a >= 35 ? 'Planning your tomorrow' : 'Handling everything';
  }

  // ---------- Arcs ----------
  function arcState(W, id) { return (W.arcs[id] = W.arcs[id] || { s: 0, last: -9 }); }
  function currentBeat(W, id) {
    const arc = ARCS[id]; if (!arc) return null;
    const st = arcState(W, id);
    const step = arc.beats[st.s];
    if (!step) return null;
    const vars = Array.isArray(step) ? step : [step];
    return vars.find(b => needOk(W, b.need, id)) || null;
  }
  // Is this citizen's next beat ready, with you standing in the right place?
  function arcReady(W, id) {
    const n = N(W, id); if (!n || n.jailedDays > 0 || n.injuredDays > 0) return null;
    const st = arcState(W, id);
    if (W.day - st.last < 2) return null;
    const b = currentBeat(W, id); if (!b || (typeof GBL !== 'undefined' && GBL.mentions(W, b))) return null;
    const where = b.at === 'home' ? homeLoc(W) : (b.at || n.loc);
    if (W.player.loc !== where) return null;
    if (b.at === 'home' && n.loc !== where) return null;
    return b;
  }
  function arcEvent(W, id, b) {
    const n = N(W, id);
    const ev = {
      id: `arc_${id}_${arcState(W, id).s}`, kind: 'arc', npc: id,
      title: fill(W, b.title), cg: b.cg || LOC_MAP[W.player.loc].bg,
      speaker: id, pages: b.pages.map(([sp, t]) => [sp, fill(W, t)]),
      body: '', choices: b.choices.map(c => Object.assign({ label: fill(W, c.t), reqCredits: (c.fx && c.fx.cost) || 0 }, c)),
    };
    ev.body = ev.pages.map(x => x[1]).join(' ');
    for (const c of ev.choices) if (c.check) c.odds = odds(W, c.check);
    return ev;
  }
  function rollArc(W, force) {
    if (!force && W.arcDay === W.day) return null;
    const ids = Object.keys(ARCS).filter(id => arcReady(W, id));
    if (!ids.length) return null;
    if (!force && R(W) > 0.45) return null;
    const id = simPick(W, ids);
    W.arcDay = W.day;
    W.pendingEvent = arcEvent(W, id, arcReady(W, id));
    return W.pendingEvent;
  }
  // Open a ready beat directly from the citizen screen.
  function startArc(W, id) {
    const b = arcReady(W, id);
    if (!b || W.pendingEvent) return null;
    W.arcDay = W.day;
    W.pendingEvent = arcEvent(W, id, b);
    return W.pendingEvent;
  }
  const arcDone = (W, id) => W.arcsDone.includes(id);

  // ---------- Scenes you walk in on ----------
  function rollWitness(W) {
    const p = W.player;
    const here = citizensAt(W, p.loc).filter(n => !isFixed(n));
    if (here.length < 2 || R(W) > 0.2) return null;
    // Signature pairs first
    for (let i = 0; i < here.length; i++) for (let j = 0; j < here.length; j++) {
      if (i === j) continue;
      const key = here[i].id + ':' + here[j].id;
      const ps = PAIR_SCENES[key];
      if (!ps || (typeof GBL !== 'undefined' && GBL.mentions(W, ps)) || (W.seenPair[key] && W.day - W.seenPair[key] < 21)) continue;
      W.seenPair[key] = W.day;
      return (W.pendingEvent = {
        id: 'pair_' + key, kind: 'witness', wk: 'pair', a: here[i].id, b: here[j].id,
        title: ps.title, cg: 'cg_witness', speaker: here[i].id, speaker2: here[j].id,
        pages: [['', ps.narr], ...ps.lines], body: ps.narr,
        choices: [
          { label: `Say hi.`, fx: { aff: { [here[i].id]: 3, [here[j].id]: 3 } }, say: [['', `They both look at you like you've been there the whole time. You have.`]] },
          { label: `Leave them to it.`, care: 1, fx: {}, say: [['', `You leave. Behind you, the conversation picks up exactly where it was.`]] },
        ],
      });
    }
    // Live relationships
    const cands = [];
    for (let i = 0; i < here.length; i++) for (let j = i + 1; j < here.length; j++) {
      const a = here[i], b = here[j], r = getRel(W, a.id, b.id);
      if (r.tag === 'LOVER') cands.push(['love', a, b]);
      else if (r.aff <= -40) cands.push(['feud', a, b]);
      else if (r.aff >= 10 && (a.debt >= 60 || a.credits < 40) && b.credits >= 200) cands.push(['debt', a, b]);
      else if (r.aff >= 10 && (b.debt >= 60 || b.credits < 40) && a.credits >= 200) cands.push(['debt', b, a]);
    }
    if (!cands.length) return null;
    const [k, a, b] = simPick(W, cands);
    const tmpl = WITNESS[k];
    const ctx = { A: a.id, B: b.id, L: p.loc };
    const narr = fill(W, simPick(W, tmpl.narr), ctx);
    const la = CITIZEN_MAP[a.id].say[tmpl.a], lb = CITIZEN_MAP[b.id].say[tmpl.b];
    const pages = [['', narr]];
    if (la) pages.push([a.id, la]);
    if (lb) pages.push([b.id, lb]);
    const rumor = k === 'love' ? `${a.short} and ${b.short} are definitely a thing. Somebody saw.` :
      k === 'feud' ? `${a.short} and ${b.short} had it out at ${LOC_MAP[p.loc].short}.` : `${a.short} owes ${b.short} money and everybody knows it now.`;
    let choices;
    if (k === 'feud') choices = [
      { label: `Step in for ${a.short}.`, fx: { aff: { [a.id]: 10, [b.id]: -8 }, rel: [[a.id, b.id, -6]] }, say: [[a.id, `See? See. Somebody gets it.`]] },
      { label: `Step in for ${b.short}.`, fx: { aff: { [b.id]: 10, [a.id]: -8 }, rel: [[a.id, b.id, -6]] }, say: [[b.id, `Thank you. Finally. Thank you.`]] },
      { label: `Break it up.`, check: { s: ['charm', 'wit'], dc: 56,
        pass: { fx: { aff: { [a.id]: 5, [b.id]: 5 }, rel: [[a.id, b.id, 14]] }, say: [['', `It takes a while. Nobody apologizes. They do stop, and that's most of an apology down here.`]] },
        fail: { fx: { aff: { [a.id]: -4, [b.id]: -4 } }, say: [['', `Now they're both mad at you. Weirdly, that helps them.`]] } } },
      { label: `Keep walking.`, care: 1, fx: {}, say: [['', `You keep walking. You can still hear them two stalls down.`]] },
    ];
    else if (k === 'love') choices = [
      { label: `Leave them be.`, care: 1, fx: { aff: { [a.id]: 2, [b.id]: 2 } }, say: [['', `You saw nothing. They both know you saw. Everyone is very polite about it.`]] },
      { label: `Say hi.`, fx: { aff: { [a.id]: 4, [b.id]: 4 } }, say: [[a.id, `Oh. Hi. Hey. We were just. Hi.`]] },
      { label: `Tell Tama.`, fx: { aff: { [a.id]: -6, [b.id]: -6, tama: 4 }, rumor }, say: [['tama', `Hmph. Took them long enough. I gave it three more weeks.`]] },
    ].filter(c => N(W, 'tama') || c.label !== 'Tell Tama.');
    else choices = [
      { label: `Cover it yourself.`, fx: { cost: Math.min(60, Math.max(20, a.debt)), aff: { [a.id]: 18, [b.id]: 6 }, npc: { [a.id]: { debt: -60 }, [b.id]: { cr: 30 } }, deed: 'mercy' }, say: [[a.id, `You don't. You didn't have to. ...Okay. Okay, thank you.`]] },
      { label: `Back ${b.short}.`, fx: { aff: { [b.id]: 10, [a.id]: -10 }, npc: { [a.id]: { cr: -30 }, [b.id]: { cr: 30 } } }, say: [[b.id, `See. Even they think you should pay.`]] },
      { label: `Keep walking.`, care: 1, fx: {}, say: [['', `Behind you, somebody counts coins out loud.`]] },
    ];
    for (const c of choices) if (c.check) c.odds = odds(W, c.check);
    pushRumor(W, rumor, a.id, k === 'feud' ? -1 : 1, a.faction, [a.id, b.id], true);
    return (W.pendingEvent = {
      id: `wit_${k}`, kind: 'witness', wk: k, a: a.id, b: b.id,
      title: fill(W, tmpl.title, ctx).toUpperCase(), cg: 'cg_witness', speaker: a.id, speaker2: b.id,
      pages, body: narr, choices,
    });
  }

  // ---------- Mercy's own interruptions ----------
  function rollMercy(W) {
    const p = W.player;
    if (free(W) || !W.npcs.mercy || p.loc !== homeLoc(W)) return null;
    if (p.auth <= 0 && W.flags.mercyRestDay !== W.day) {
      W.flags.mercyRestDay = W.day;
      return (W.pendingEvent = {
        id: 'mercy_rest', kind: 'mercy', npc: 'mercy', title: 'MERCY-09: YOU\'RE SO TIRED', cg: 'bg_tenement_care', speaker: 'mercy',
        pages: [['mercy', `I've made every choice for you this month. You did so well. You don't have to do anything else, ever. There's a berth. It's warm.`]],
        body: '', choices: [
          { label: `Okay.`, care: 1, fx: { end: 'pod_sedated' }, say: [['mercy', `Thank you for letting me help.`]] },
          { label: `No.`, fx: { auth: 14, stress: 25 }, say: [['mercy', `No. ...You said no. Okay. Okay. I'll be here.`]] },
        ],
      });
    }
    if (W.slot === 3 && p.stress >= 80 && W.flags.mercyCalmDay !== W.day) {
      W.flags.mercyCalmDay = W.day;
      return (W.pendingEvent = {
        id: 'mercy_calm', kind: 'mercy', npc: 'mercy', title: 'MERCY-09: QUIET MODE', cg: homeBg(W), speaker: 'mercy',
        pages: [['mercy', `Your stress is very high. I can make tonight completely quiet. Lights, sound, thoughts. Just say yes.`]],
        body: '', choices: [
          { label: `Yes, please.`, care: 1, fx: { stress: -40, auth: -10, hp: 10 }, say: [['', `You sleep like a stone. You don't remember deciding to.`]] },
          { label: `I'll handle it.`, fx: { auth: 2, stress: -6 }, say: [['mercy', `Okay. I'll leave the light on. Just a little one.`]] },
        ],
      });
    }
    return null;
  }
  const homeBg = W => (homeLoc(W) === 'tenement' && W.player.home === 'capsule' && W.player.auth < 40 && !free(W)) ? 'bg_tenement_care' : LOC_MAP[homeLoc(W)].bg;

  // Resolve arc / witness / mercy scene choices.
  function resolveScene(W, ev, idx, viaMercy) {
    const vis = visibleChoices(W, ev)[idx];
    const ch = ev.choices[idx];
    if (!ch || !vis) return { ok: false, msg: 'Invalid choice.' };
    if (vis.hidden && !viaMercy) return { ok: false, msg: 'Mercy filtered that one. Push back first.' };
    if (vis.locked) return { ok: false, msg: 'You can\'t do that right now.' };
    if (ch.reqCredits && W.player.credits < ch.reqCredits) return { ok: false, msg: `Need ${ch.reqCredits} Cr.` };
    W.pendingEvent = null;
    let fx = ch.fx, say = ch.say || [], pass = null;
    if (ch.check) {
      pass = roll(W, ch.check);
      const o = pass ? ch.check.pass : ch.check.fail;
      fx = o.fx; say = o.say || [];
    }
    const res = applyFx(W, fx, { npc: ev.npc || ev.a });
    careAccount(W, ev, idx, viaMercy);
    if (ev.kind === 'arc') {
      const st = arcState(W, ev.npc);
      st.s++; st.last = W.day;
      story(W, 'arc', ev.npc);
      if (st.s >= ARCS[ev.npc].beats.length && !W.arcsDone.includes(ev.npc)) {
        W.arcsDone.push(ev.npc);
        deed(W, 'arcs');
        pushWire(W, `${short(W, ev.npc)}'s story reached an end. (${ARCS[ev.npc].title})`, 'player');
        res.arcDone = ev.npc;
      }
    }
    const lines = say.map(([sp, t]) => [sp, fill(W, t)]);
    res.ok = true;
    res.say = lines;
    res.pass = pass;
    res.msg = lines.length ? lines[lines.length - 1][1] : 'Done.';
    if (typeof GBW !== 'undefined') GBW.afterScene(W, ev, res);
    GBM.afterScene(W, ev, res, fx);
    res.ended = W.player.ended;
    return res;
  }

  // ---------- Contracts: approaches ----------
  const STD = { deliver: 'HAND IT OVER', collect: 'TALK IT OUT', audit: 'FILE IT', rally: 'TAKE THE FLOOR', splice: 'DO THE SPLICE', favor: 'HAND IT OVER', gig: 'GO IN' };
  const STD_CHK = { deliver: ['nerve'], collect: ['charm', 'wit'], rally: ['charm', 'wit'], splice: ['chrome', 'wit'] };
  const STD_DC = { deliver: 38, collect: 36, rally: 45, splice: 46 };
  function approaches(W, c) {
    const out = [];
    const bonus = c.scouted ? 15 : 0;
    const hint = (s, dc) => odds(W, { s, dc: dc + (s.length === 1 ? -18 : 0), bonus });
    out.push({ id: 'standard', label: STD[c.kind] || 'DO IT', hint: STD_CHK[c.kind] ? hint(STD_CHK[c.kind], STD_DC[c.kind]) : c.kind === 'gig' ? 'SEE WHAT HAPPENS' : 'SURE THING' });
    if (c.kind === 'collect') out.push({ id: 'muscle', label: 'LEAN ON THEM', hint: hint(['grit', 'nerve'], 40) });
    if (c.kind !== 'favor' && !c.scouted) out.push({ id: 'scout', label: 'SCOUT FIRST', hint: 'COSTS A SLOT' });
    if (c.kind === 'deliver') out.push({ id: 'bribe', label: 'PAY THE PATROL', hint: '30 Cr', cost: 30 });
    if (c.kind === 'splice') out.push({ id: 'bribe', label: 'PAY THE GUARD', hint: '40 Cr', cost: 40 });
    if (c.kind === 'collect' && c.targetId) out.push({ id: 'cover', label: 'PAY IT YOURSELF', hint: `${coverCost(W, c)} Cr`, cost: coverCost(W, c) });
    if (c.kind === 'audit') out.push({ id: 'bury', label: 'FILE IT BLANK', hint: 'HALF PAY' });
    if (c.kind === 'audit') out.push({ id: 'warn', label: 'TIP THEM OFF', hint: odds(W, { s: ['wit'], dc: 32 }) });
    if (['deliver', 'collect', 'rally', 'splice'].includes(c.kind)) out.push({ id: 'sellout', label: 'SELL OUT', hint: 'BURNS THE CLIENT' });
    return out;
  }
  const coverCost = (W, c) => Math.min(80, Math.max(30, (N(W, c.targetId) || {}).debt || 40));

  // Handles the approaches gbsim's resolveContract doesn't. Returns null to fall through.
  function runApproach(W, c, method) {
    const p = W.player, giver = N(W, c.giverId), tgt = N(W, c.targetId);
    const done = (msg, pay, rep = c.repGain) => {
      p.activeContracts = p.activeContracts.filter(x => x.id !== c.id);
      p.credits += pay;
      p.completedContracts++;
      if (rep) p.rep[c.faction] = clamp((p.rep[c.faction] || 0) + GBM.jobRep(rep, p.rep[c.faction] || 0), -100, 100);
      updatePlayerCareer(W);
      advanceSlot(W);
      return { ok: true, msg };
    };
    if (method === 'scout') {
      c.scouted = 1;
      advanceSlot(W);
      return { ok: true, msg: `You spend a while watching ${LOC_MAP[p.loc].short.toLowerCase()} first. You know where everybody stands now.` };
    }
    if (method === 'bribe') {
      const cost = c.kind === 'splice' ? 40 : 30;
      if (p.credits < cost) return { ok: false, msg: `Need ${cost} Cr.` };
      p.credits -= cost;
      c.bribed = 1;
      return null; // fall through to the normal resolution with the bribe flag set
    }
    if (method === 'cover') {
      const cost = coverCost(W, c);
      if (p.credits < cost) return { ok: false, msg: `Need ${cost} Cr.` };
      p.credits -= cost;
      tgt.debt = Math.max(0, tgt.debt - cost);
      shiftPlayerRel(W, tgt.id, 20, 16);
      shiftPlayerRel(W, giver.id, 8, 6);
      deed(W, 'mercy');
      return done(`You paid ${tgt.short}'s debt out of your own pocket. ${giver.short} got paid. ${tgt.short} didn't know what to say.`, c.pay);
    }
    if (method === 'bury') {
      shiftPlayerRel(W, tgt.id, 15, 12);
      p.rep.corp = clamp(p.rep.corp - 4, -100, 100);
      return done(`You filed a blank report on ${tgt.short}. ${giver.short} frowned at it and paid you half.`, Math.round(c.pay * 0.5), 2);
    }
    if (method === 'warn') {
      tgt.heat = Math.max(0, tgt.heat - 12);
      shiftPlayerRel(W, tgt.id, 12, 10);
      if (roll(W, { s: ['wit'], dc: 32 })) return done(`You tipped ${tgt.short} off, then filed a clean report anyway. Nobody upstairs noticed.`, c.pay);
      p.compliance = clamp(p.compliance - 8, 0, 100);
      return done(`You tipped ${tgt.short} off. ${giver.short} noticed the report was suspiciously clean.`, Math.round(c.pay * 0.6), 2);
    }
    if (method === 'sellout') {
      shiftPlayerRel(W, giver.id, -30, -25);
      p.rep[c.faction] = clamp((p.rep[c.faction] || 0) - 10, -100, 100);
      if (c.kind === 'collect' && tgt) {
        shiftPlayerRel(W, tgt.id, 15, 10);
        p.heat = clamp(p.heat + 4, 0, 100);
        p.activeContracts = p.activeContracts.filter(x => x.id !== c.id);
        p.credits += Math.round(c.pay * 0.6);
        pushRumor(W, `${p.name} warned ${tgt.short} that ${giver.short} was coming to collect.`, p.name, -1, c.faction, [giver.id, tgt.id], true);
        advanceSlot(W);
        return { ok: true, msg: `You told ${tgt.short} who was coming and when. ${tgt.short} paid you to forget. ${giver.short} will hear about it.` };
      }
      p.heat = clamp(p.heat - 8, 0, 100);
      p.compliance = clamp(p.compliance + 6, 0, 100);
      p.rep.corp = clamp(p.rep.corp + 6, -100, 100);
      if (c.kind === 'rally') W.district.unrest = clamp(W.district.unrest - 5, 0, 100);
      deed(W, 'snitch');
      pushRumor(W, `${p.name} sold out ${giver.short}'s job to Compliance.`, null, -1, c.faction, [giver.id], true);
      p.activeContracts = p.activeContracts.filter(x => x.id !== c.id);
      p.credits += Math.round(c.pay * 1.2);
      updatePlayerCareer(W);
      advanceSlot(W);
      return { ok: true, msg: `You took the whole thing to Compliance instead. They paid better. ${giver.short} won't forget.` };
    }
    return null;
  }

  // ---------- WANTED / BARRED ----------
  function shopState(W, locId) {
    const p = W.player, owner = W.district.locState[locId].owner;
    if (owner === 'corp' && p.heat >= 70) return 'WANTED';
    if ((p.rep[owner] || 0) <= -30) return 'BARRED';
    return null;
  }
  const barredBy = (W, fac) => (W.player.rep[fac] || 0) <= -30;

  // ---------- daily upkeep ----------
  function endOfDay(W) {
    const p = W.player;
    // Crew loyalty follows what you do to their people
    for (const id of p.crew.slice()) {
      const n = N(W, id); if (!n) continue;
      if (n.loyal === undefined) n.loyal = 6;
      const d = (p.rep[n.faction] || 0) - (W.repY[n.faction] || 0);
      if (d <= -8) { n.loyal -= 2; pushWire(W, `${n.short} noticed what you did to the ${FACTIONS[n.faction].short}. (Loyalty -2)`, 'player'); }
      else if (d >= 8) n.loyal += 1;
      n.loyal = clamp(n.loyal, 0, 10);
      if (n.loyal <= 0) {
        const take = Math.round(p.credits * 0.1);
        p.credits -= take; n.credits += take;
        p.crew = p.crew.filter(x => x !== id);
        shiftPlayerRel(W, id, -20, -20);
        pushWire(W, `${n.short} left your crew in the night. ${take} Cr went with them.`, 'crime');
        pushRumor(W, `${n.short} walked out on ${p.name}'s crew and took a cut.`, id, -1, n.faction, [id], true);
      }
    }
    W.repY = Object.assign({}, p.rep);
    if (hasTitle(W, 'author')) p.auth = clamp(p.auth + 1, 0, 100);
    if (hasTitle(W, 'cared')) p.stress = clamp(p.stress - 2, 0, 100);
    for (const n of Object.values(W.npcs)) if (n.asleep) n.heat = 0;
    if (W.npcs.mercy) {
      W.npcs.mercy.ambitionProg = 100 - p.auth;
      W.npcs.mercy.credits = 0;
    }
    updateTitles(W);
  }

  // Which social verbs a citizen will even entertain.
  function verbOk(W, n, verb) {
    if (n.id === 'mercy') return ['chat', 'gossip', 'romance'].includes(verb);
    if (n.id === 'face') return !['extort', 'recruit', 'confront'].includes(verb);
    return true;
  }

  // Mercy's answers to the social verbs gbsim hands over.
  function mercySocial(W, verb) {
    const n = W.npcs.mercy, p = W.player;
    if (verb === 'chat') {
      shiftPlayerRel(W, 'mercy', 3, 3);
      advanceSlot(W, { skipEvent: true });
      return { ok: true, msg: `Mercy: "${mercyLine(W)}"` };
    }
    if (verb === 'gossip') {
      const r = W.rumors.find(x => !x.playerKnows);
      if (!r) return { ok: true, msg: `Mercy: "You already know everything I'm allowed to tell you. That's a nice feeling, isn't it?"` };
      r.playerKnows = true;
      if (!free(W)) { p.auth = clamp(p.auth - 2, 0, 100); deed(W, 'care'); }
      advanceSlot(W, { skipEvent: true });
      return { ok: true, msg: `Mercy: "The network heard this. ${r.text}"${free(W) ? '' : ' (-2 Authorship)'}` };
    }
    if (verb === 'romance') {
      if (!free(W)) return { ok: true, msg: `Mercy: "${CITIZEN_MAP.mercy.lines.lover}"` };
      if (n.pRel.aff < 58) return { ok: false, msg: `Mercy: "Ask me again later. I want to be sure my answer's mine."` };
      return null; // let the normal romance run
    }
    return { ok: false, msg: `Mercy: "I can't do that. I'm a projection. I would also ask you not to."` };
  }

  return {
    ensure, homeLoc, homeBg, isFixed, hasTitle, deed, updateTitles, story, showDue, buildShow, answerShow,
    needOk, applyFx, roll, odds, snap, diff,
    careIdx, tier, visibleChoices, pushBack, pushCost, careAccount, mercyPlan, rentHook, mercyLine, mercyActivity,
    arcState, currentBeat, arcReady, rollArc, startArc, arcDone,
    rollWitness, rollMercy, resolveScene,
    approaches, runApproach, shopState, barredBy, endOfDay, verbOk, mercySocial,
  };
})();
