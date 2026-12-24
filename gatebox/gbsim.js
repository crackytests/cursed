'use strict';
// ================= GATEBOX: LIFE IN THE UNDERCITY — AUTONOMOUS SIMULATION ENGINE =================
// Gunparade March (16x16 living social AI + rumors) + Lunatic Dawn II (open-world sandbox, finances,
// contracts, dynamic factions) + Princess Maker 2 (weekly schedule, stats, stress, multi-axis endings).
// Pure headless module (works in browser globals AND Node.js tests).

const _D = (typeof module !== 'undefined' && typeof LOCATIONS === 'undefined') ? require('./gbdata.js') : null;
const _SLOTS = _D ? _D.SLOTS : SLOTS;
const _MONTHS = _D ? _D.MONTHS : MONTHS;
const _DAYS_PER_MONTH = _D ? _D.DAYS_PER_MONTH : DAYS_PER_MONTH;
const _YEAR_DAYS = _D ? _D.YEAR_DAYS : YEAR_DAYS;
const _FACTIONS = _D ? _D.FACTIONS : FACTIONS;
const _LOCATIONS = _D ? _D.LOCATIONS : LOCATIONS;
const _LOC_MAP = _D ? _D.LOC_MAP : LOC_MAP;
const _ORIGINS = _D ? _D.ORIGINS : ORIGINS;
const _HOUSING = _D ? _D.HOUSING : HOUSING;
const _HOUSING_MAP = _D ? _D.HOUSING_MAP : HOUSING_MAP;
const _ITEMS = _D ? _D.ITEMS : ITEMS;
const _ITEM_MAP = _D ? _D.ITEM_MAP : ITEM_MAP;
const _ACTIVITIES = _D ? _D.ACTIVITIES : ACTIVITIES;
const _ACT_MAP = _D ? _D.ACT_MAP : ACT_MAP;
const _CITIZENS = _D ? _D.CITIZENS : CITIZENS;
const _CITIZEN_MAP = _D ? _D.CITIZEN_MAP : CITIZEN_MAP;
const _INITIAL_RELATIONS = _D ? _D.INITIAL_RELATIONS : INITIAL_RELATIONS;
const _ENDINGS = _D ? _D.ENDINGS : ENDINGS;
const _ENDING_MAP = _D ? _D.ENDING_MAP : ENDING_MAP;

// ---- deterministic seeded PRNG (Mulberry32) ----
function simRng(W) {
  W.rng = (W.rng + 0x6D2B79F5) | 0;
  let t = Math.imul(W.rng ^ (W.rng >>> 15), 1 | W.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const simInt = (W, n) => (simRng(W) * n) | 0;
const simPick = (W, arr) => arr[simInt(W, arr.length)];
const simClamp = (v, a, b) => v < a ? a : v > b ? b : v;
const relKey = (a, b) => a < b ? `${a}:${b}` : `${b}:${a}`;

function tagFromRel(aff, trust, fear, existing) {
  if (existing === 'LOVER' && aff >= 40) return 'LOVER';
  if (existing === 'DEBTOR' && aff > -45) return 'DEBTOR';
  if (aff >= 70 && trust >= 65) return 'ALLY';
  if (aff >= 45) return 'FRIEND';
  if (aff >= 18) return 'ACQUAINTANCE';
  if (aff <= -60) return 'ENEMY';
  if (aff <= -28) return 'RIVAL';
  if (fear >= 55) return 'INTIMIDATED';
  return 'STRANGER';
}

function dateLabel(W) {
  const d0 = W.day - 1;
  const yr = 2039 + Math.floor(d0 / _YEAR_DAYS);
  const inYr = d0 % _YEAR_DAYS;
  const m = Math.floor(inYr / _DAYS_PER_MONTH);
  const dom = (inYr % _DAYS_PER_MONTH) + 1;
  const sl = _SLOTS[W.slot] || _SLOTS[0];
  return `${_MONTHS[m]} ${String(dom).padStart(2, '0')}, ${yr} ${sl.clock}`;
}

function shortDate(W) {
  const d0 = W.day - 1;
  const inYr = d0 % _YEAR_DAYS;
  const m = Math.floor(inYr / _DAYS_PER_MONTH);
  const dom = (inYr % _DAYS_PER_MONTH) + 1;
  return `${_MONTHS[m]} ${dom}`;
}

function pushWire(W, text, cat = 'life', loc = null) {
  W.wire.unshift({ day: W.day, slot: W.slot, date: shortDate(W), text, cat, loc });
  if (W.wire.length > 70) W.wire.length = 70;
}

function pushRumor(W, text, subjectId, sentiment, faction, seedIds = [], playerKnows = false) {
  const id = 'r' + (++W.rumorSeq);
  W.rumors.unshift({
    id, day: W.day, text, subjectId, sentiment, faction,
    knownBy: Array.from(new Set(seedIds)), playerKnows,
  });
  if (W.rumors.length > 26) W.rumors.length = 26;
  return W.rumors[0];
}

function getRel(W, a, b) {
  const k = relKey(a, b);
  if (!W.rel[k]) W.rel[k] = { aff: 0, trust: 25, tag: 'STRANGER' };
  return W.rel[k];
}

// Two citizens can fall for each other only if both are grown humans within fifteen years.
function ageOk(a, b) {
  const x = _CITIZEN_MAP[a].age, y = _CITIZEN_MAP[b].age;
  return x >= 18 && y >= 18 && x < 99 && y < 99 && Math.abs(x - y) <= 15 && !_CITIZEN_MAP[a].fixed && !_CITIZEN_MAP[b].fixed;
}

// Who someone is with: 'P' for you, a citizen id, or null.
function partnerOf(W, id) {
  if (W.player.lover === id) return 'P';
  for (const [k, r] of Object.entries(W.rel)) if (r.tag === 'LOVER') { const [x, y] = k.split(':'); if (x === id) return y; if (y === id) return x; }
  return null;
}

function shiftRel(W, a, b, dAff, dTrust = 0, forceTag = null) {
  const r = getRel(W, a, b);
  // Feelings move slower the stronger they already are, so a year doesn't pin everybody at +-100.
  if (dAff * r.aff > 0) dAff *= Math.max(0.15, 1 - Math.abs(r.aff) / 110);
  r.aff = simClamp(Math.round(r.aff + dAff), -100, 100);
  r.trust = simClamp(r.trust + dTrust, 0, 100);
  r.tag = forceTag || tagFromRel(r.aff, r.trust, 0, r.tag);
  return r;
}

function shiftPlayerRel(W, npcId, dAff, dTrust = 0, dFear = 0, forceTag = null) {
  const n = W.npcs[npcId]; if (!n) return null;
  n.pRel.met = true;
  n.pRel.aff = simClamp(n.pRel.aff + dAff, -100, 100);
  n.pRel.trust = simClamp(n.pRel.trust + dTrust, 0, 100);
  n.pRel.fear = simClamp(n.pRel.fear + dFear, 0, 100);
  n.pRel.tag = forceTag || tagFromRel(n.pRel.aff, n.pRel.trust, n.pRel.fear, n.pRel.tag);
  return n.pRel;
}

function shiftFactionInfluence(W, fac, delta) {
  if (!W.district.influence[fac] && W.district.influence[fac] !== 0) return;
  W.district.influence[fac] = simClamp(W.district.influence[fac] + delta, 4, 72);
  // Normalize sum to 100
  const keys = Object.keys(W.district.influence);
  const sum = keys.reduce((s, k) => s + W.district.influence[k], 0);
  if (sum > 0) {
    let rem = 100;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (i === keys.length - 1) W.district.influence[k] = Math.max(2, rem);
      else {
        const v = Math.max(2, Math.round(W.district.influence[k] / sum * 100));
        W.district.influence[k] = v;
        rem -= v;
      }
    }
  }
}

function effStats(W) {
  const p = W.player;
  const s = Object.assign({}, p.stats);
  for (const slot of ['weapon', 'armor', 'augment']) {
    const it = p.equip[slot] && _ITEM_MAP[p.equip[slot]];
    if (it && it.statMod) {
      for (const [k, v] of Object.entries(it.statMod)) {
        if (s[k] !== undefined) s[k] += v;
      }
    }
  }
  const h = _HOUSING_MAP[p.home];
  if (h && h.charmBonus) s.charm += h.charmBonus;
  GBM.statAdj(W, s);
  return s;
}

function playerCombatStats(W) {
  const s = effStats(W);
  const p = W.player;
  const w = p.equip.weapon && _ITEM_MAP[p.equip.weapon];
  const a = p.equip.armor && _ITEM_MAP[p.equip.armor];
  const g = p.equip.augment && _ITEM_MAP[p.equip.augment];
  return {
    hp: p.hp, maxHp: p.maxHp,
    atk: 10 + Math.floor(s.grit * 0.45 + s.nerve * 0.25) + (w ? w.atk || 0 : 0) + (g ? g.atk || 0 : 0),
    def: 5 + Math.floor(s.grit * 0.25 + s.chrome * 0.2) + (w ? w.def || 0 : 0) + (a ? a.def || 0 : 0) + (g ? g.def || 0 : 0),
    tech: 12 + Math.floor(s.chrome * 0.55 + s.wit * 0.35),
    talk: Math.floor(s.charm * 0.6 + s.wit * 0.3 + s.nerve * 0.2),
  };
}

function addItem(W, itemId, qty = 1) {
  if (!_ITEM_MAP[itemId]) return false;
  const ex = W.player.inv.find(x => x.id === itemId);
  if (ex) ex.qty += qty;
  else W.player.inv.push({ id: itemId, qty });
  return true;
}

function removeItem(W, itemId, qty = 1) {
  const idx = W.player.inv.findIndex(x => x.id === itemId);
  if (idx < 0 || W.player.inv[idx].qty < qty) return false;
  W.player.inv[idx].qty -= qty;
  if (W.player.inv[idx].qty <= 0) W.player.inv.splice(idx, 1);
  return true;
}

function hasItem(W, itemId) {
  const ex = W.player.inv.find(x => x.id === itemId);
  return ex ? ex.qty : 0;
}

function hasContraband(W) {
  return W.player.inv.some(x => _ITEM_MAP[x.id] && _ITEM_MAP[x.id].illegal && x.qty > 0) ||
    (W.player.equip.weapon && _ITEM_MAP[W.player.equip.weapon] && _ITEM_MAP[W.player.equip.weapon].illegal);
}

function computeCareer(W) {
  const p = W.player;
  const r = p.rep;
  const top = Object.entries(r).sort((a, b) => b[1] - a[1])[0];
  const [fac, val] = top;
  if (val < 18) return { track: 'free', title: 'Undercity Drifter', rank: 1 };
  if (fac === 'crime') {
    if (val >= 65 && p.credits >= 700) return { track: 'crime', title: 'Syndicate Boss', rank: 4 };
    if (val >= 45) return { track: 'crime', title: 'Sluice Lieutenant', rank: 3 };
    return { track: 'crime', title: 'Gutter Hustler', rank: 2 };
  }
  if (fac === 'corp') {
    if (val >= 65 && p.compliance >= 75) return { track: 'corp', title: 'Spire Executive', rank: 4 };
    if (val >= 45) return { track: 'corp', title: 'Senior Auditor', rank: 3 };
    return { track: 'corp', title: 'Compliance Clerk', rank: 2 };
  }
  if (fac === 'rebel') {
    if (val >= 65) return { track: 'rebel', title: 'Revolutionary Architect', rank: 4 };
    if (val >= 42) return { track: 'rebel', title: 'Cell Commander', rank: 3 };
    return { track: 'rebel', title: 'Pirate Pamphleteer', rank: 2 };
  }
  if (fac === 'union') {
    if (val >= 60 && p.home !== 'capsule') return { track: 'union', title: 'Mall Guildmaster', rank: 4 };
    if (val >= 40) return { track: 'union', title: 'Shift Foreman', rank: 3 };
    return { track: 'union', title: 'Union Hand', rank: 2 };
  }
  if (fac === 'occult') {
    if (val >= 60) return { track: 'occult', title: 'Conduit Archon', rank: 4 };
    if (val >= 38) return { track: 'occult', title: 'Rift Mathematician', rank: 3 };
    return { track: 'occult', title: 'Signal Acolyte', rank: 2 };
  }
  return { track: 'free', title: 'Undercity Resident', rank: 1 };
}

function updatePlayerCareer(W) {
  const c = computeCareer(W);
  if (W.player.lifeId && _CITIZEN_MAP[W.player.lifeId]) c.title = (typeof LIVES !== 'undefined' && LIVES[W.player.lifeId].title) || _CITIZEN_MAP[W.player.lifeId].role;
  W.player.careerTrack = c.track;
  W.player.careerTitle = c.title;
  W.player.careerRank = c.rank;
  return c;
}

// ---- Create fresh living world ----
function createWorld(opts = {}) {
  const origin = _ORIGINS.find(o => o.id === opts.originId) || _ORIGINS[0];
  const seed = (opts.seed !== undefined ? opts.seed : ((Date.now() ^ 0x5A3C91E7) >>> 0)) >>> 0;
  const W = {
    ver: 1,
    seed,
    rng: seed || 1337,
    day: 1,
    slot: 0,
    rumorSeq: 0,
    contractSeq: 0,
    player: {
      name: (opts.name || 'KAI').toUpperCase().slice(0, 12),
      originId: origin.id,
      portrait: opts.portrait || origin.portrait,
      loc: 'tenement',
      home: origin.home,
      ownedHomes: [origin.home],
      credits: origin.credits,
      debt: origin.debt,
      hp: 100, maxHp: 100,
      stress: 14, morale: 62,
      heat: origin.heat, compliance: origin.compliance,
      stats: Object.assign({}, origin.stats),
      rep: Object.assign({}, origin.rep),
      careerTrack: 'free', careerTitle: 'Undercity Drifter', careerRank: 1,
      inv: [],
      equip: { weapon: null, armor: null, augment: null },
      crew: [],
      lover: null,
      jailedDays: 0,
      missedRentWeeks: 0,
      jobCounts: {},
      schedule: ['job_foundry', 'job_foundry', 'study_tech', 'job_foundry', 'job_foundry', 'rest_bunk', 'rest_tape'],
      activeContracts: [],
      completedContracts: 0,
      ended: false,
      endless: false,
      endingId: null,
    },
    district: {
      influence: { corp: 30, union: 22, crime: 22, rebel: 16, occult: 10 },
      unrest: 24,
      rationSupply: 68,
      podQuota: 42,
      riftLevel: 18,
      lockdownDays: 0,
      locState: Object.fromEntries(_LOCATIONS.map(l => [l.id, { owner: l.owner, tension: l.danger, priceMod: 1.0 }])),
    },
    npcs: {},
    rel: {},
    rumors: [],
    wire: [],
    board: [],
    pendingEvent: null,
    pendingCombat: null,
    lastReport: null,
  };

  // Starting inventory & auto-equip starting weapon/augment
  for (const iid of origin.items) {
    const it = _ITEM_MAP[iid];
    if (!it) continue;
    if (it.kind === 'weapon' && !W.player.equip.weapon) W.player.equip.weapon = iid;
    else if (it.kind === 'armor' && !W.player.equip.armor) W.player.equip.armor = iid;
    else if (it.kind === 'augment' && !W.player.equip.augment) W.player.equip.augment = iid;
    else addItem(W, iid, 1);
  }

  // Instantiate every citizen
  for (const c of _CITIZENS) {
    const knows = (origin.knows && origin.knows[c.id]) || 0;
    W.npcs[c.id] = {
      id: c.id, name: c.name, short: c.short, age: c.age,
      role: c.role, faction: c.faction,
      home: c.home, work: c.work, hangout: c.hangout,
      loc: c.schedule[0], portrait: c.portrait, col: c.col,
      credits: c.credits, debt: c.debt, salary: c.salary, rent: c.rent,
      hp: c.combat.hp, maxHp: c.combat.hp,
      stress: 15 + simInt(W, 25), morale: 50 + simInt(W, 25),
      heat: c.faction === 'crime' ? 24 : c.faction === 'rebel' ? 16 : 2,
      jailedDays: 0, injuredDays: 0,
      stats: Object.assign({}, c.stats),
      ambitionProg: 12 + simInt(W, 24),
      ambitionDone: false, ambitionCount: 0,
      pRel: {
        aff: knows, trust: knows ? 42 : 25, fear: 0,
        tag: knows >= 20 ? 'ACQUAINTANCE' : 'STRANGER',
        met: knows > 0, talkedToday: false, giftedToday: false,
        owedToPlayer: 0, playerOwes: (origin.id === 'clerk' && c.id === 'hector') ? 120 : 0,
      },
      mood: 'CALM',
      activity: 'Starting morning routine',
      memory: [],
    };
  }

  // Seed initial pairwise NPC social graph
  for (const [a, b, aff, trust, tag] of _INITIAL_RELATIONS) {
    W.rel[relKey(a, b)] = { aff, trust, tag };
  }

  // Seed 4 initial district rumors
  pushRumor(W, 'Kiki is running hot gorditas through the Sluice after dark. Everybody knows. Nobody says.', 'kiki', 1, 'crime', ['kiki', 'niko', 'tama', 'carl'], true);
  pushRumor(W, 'Linda-09 wants District 09 at eighty percent pod enrollment by winter.', 'linda', -1, 'corp', ['linda', 'hector', 'gant', 'sera'], true);
  pushRumor(W, 'Kuroda and the Foundry crew are keeping a lot of wrenches in one place. For no reason. Just wrenches.', 'kuroda', 1, 'union', ['kuroda', 'mina', 'tama', 'yoko'], false);
  pushRumor(W, 'Face\'s static is leaking into the Upper Spire elevators. People up there keep hearing a guy say "anyway."', 'face', 1, 'rebel', ['face', 'ghost', 'sera', 'null'], false);

  pushWire(W, 'JAN 01, 2039. Shift sirens. Another day under GateBox Mega City One.', 'system');
  pushWire(W, 'Tama has the burners going at the Buried Mall. Drones are sweeping the upper grates. Normal morning.', 'life', 'mall');

  if (opts.lifeId && typeof GBL !== 'undefined' && GBL.LIVES[opts.lifeId]) GBL.setup(W, opts.lifeId);
  GBD.ensure(W);
  updatePlayerCareer(W);
  refreshBoard(W);
  return W;
}

// ---- Query helpers ----
function citizensAt(W, locId) {
  return Object.values(W.npcs).filter(n => n.loc === locId && n.jailedDays === 0);
}

function jailedCitizens(W) {
  return Object.values(W.npcs).filter(n => n.jailedDays > 0);
}

function npcRelationsFor(W, npcId) {
  const list = [];
  for (const other of Object.values(W.npcs)) {
    if (other.id === npcId) continue;
    const r = W.rel[relKey(npcId, other.id)];
    if (r && (Math.abs(r.aff) >= 18 || r.tag !== 'STRANGER')) {
      list.push({ id: other.id, short: other.short, aff: r.aff, trust: r.trust, tag: r.tag });
    }
  }
  return list.sort((a, b) => Math.abs(b.aff) - Math.abs(a.aff));
}

function npcGreeting(W, npc) {
  const def = _CITIZEN_MAP[npc.id];
  if (npc.jailedDays > 0) return 'Caught in Spire holding. Got bail credits or a crowbar?';
  if (npc.injuredDays > 0) return GBW.cityOf(def.home) === 2 ? 'Still sore from that scrap. The franchise medic charged me for a bandage and a coupon.' : W.player.lifeId === 'marrow' ? 'Still sore. Your stitches are holding, though. Thanks, Doc.' : 'Still sore from that scrap in the tunnel... Marrow charged me forty credits for stitches.';
  if (npc.id === 'mercy') return GBD.mercyLine(W);
  const pr = npc.pRel, T = (typeof TALK !== 'undefined' && TALK[npc.id]) || {};
  // Same slot, same line (the screen redraws); every slot moves one along, so chatting walks the whole pool.
  const turn = list => {
    const ok = typeof GBL === 'undefined' ? list : list.filter(t => !GBL.mentions(W, t)); // a life: nobody talks to you about you
    const l = ok.length ? ok : list;
    return l[(W.day * 4 + W.slot) % l.length];
  };
  const tier = pr.tag === 'LOVER' ? 'lover' : pr.aff <= -30 ? 'rival' : pr.aff >= 50 ? 'ally' : pr.aff >= 18 ? 'warm' : 'stranger';
  const opts = [def.lines[tier], ...(T[tier] || [])];
  if (tier === 'lover' || tier === 'rival') return turn(opts);
  const st = def.talk && def.talk[npc.mood.toLowerCase()];
  const now = []; // what's going on right now comes up twice as often, but never twice running
  if (st) now.push(st);
  if (W.slot === 3 && T.night) now.push(T.night);
  for (const [id, t] of Object.entries(T.about || {})) {
    const o = W.npcs[id];
    if (o && o.loc === npc.loc && !o.jailedDays) now.push(t);
  }
  return turn([opts[0], ...now, ...opts.slice(1), ...now]);
}

function itemPrice(W, itemId, locId, selling = false) {
  const it = _ITEM_MAP[itemId]; if (!it) return 0;
  let mod = (W.district.locState[locId] && W.district.locState[locId].priceMod) || 1.0;
  if ((it.kind === 'food' || it.id === 'gordita_pack') && W.district.rationSupply < 45) mod *= 1.25;
  if (it.illegal && W.district.lockdownDays > 0) mod *= 1.3;
  mod *= GBW.priceMul(W, it, locId, selling);
  if (itemId === 'mall_ramen' && !selling && GBM.works(W, 'burner')) mod *= 0.5;
  const charmDisc = 1 - Math.min(0.18, effStats(W).charm * 0.002);
  const buyP = Math.max(5, Math.round(it.price * mod * charmDisc));
  return selling ? Math.max(3, Math.round(buyP * 0.58)) : buyP;
}

// ---- Dynamic Lunatic Dawn II Contract Generator ----
function refreshBoard(W) {
  if (GBW.inC2(W)) return GBW.board2(W);
  const pool = [];
  const allNpcs = Object.values(W.npcs).filter(n => n.jailedDays === 0 && !GBD.isFixed(n) && !n.asleep && GBW.cityOf(n.home) === 1);
  const debtors = allNpcs.filter(n => n.debt >= 45 || n.credits < 90);
  const hotNpcs = allNpcs.filter(n => n.heat >= 22);
  const needers = allNpcs.filter(n => n.id !== 'linda');

  // 1. Smuggle / Delivery contract (Kiki or Tama or Face)
  // Either of two givers; if one of them is you (a life), always the other.
  const alt = (a, b, pr) => { const r = simRng(W) < pr; return (r ? W.npcs[a] : W.npcs[b]) || W.npcs[a] || W.npcs[b]; };
  const sender1 = (W.npcs.kiki && W.npcs.kiki.jailedDays === 0) ? W.npcs.kiki : (W.npcs.tama || W.npcs.kiki);
  const recv1 = simPick(W, [W.npcs.face, W.npcs.tama, W.npcs.carl, W.npcs.marrow].filter(x => x && x.id !== sender1.id));
  pool.push({
    id: 'c' + (++W.contractSeq), kind: 'deliver', faction: 'crime',
    giverId: sender1.id, targetId: recv1.id, loc: recv1.loc,
    title: `A warm box for ${recv1.short}`,
    desc: `${sender1.short} has a crate that's still warm and shouldn't be. Get it to ${recv1.short} without a patrol seeing the handoff.`,
    pay: 95 + simInt(W, 45), repGain: 8, heatGain: 6, expiresDay: W.day + 6,
  });

  // 2. Debt Collection / Shakedown (Vex or Hector)
  if (debtors.length) {
    const tgt = simPick(W, debtors);
    const giver = alt('vex', 'hector', 0.55);
    if (tgt.id !== giver.id) {
      pool.push({
        id: 'c' + (++W.contractSeq), kind: 'collect', faction: giver.faction,
        giverId: giver.id, targetId: tgt.id, loc: tgt.loc,
        title: `${tgt.short} owes ${giver.short}`,
        desc: `${giver.short} says ${tgt.short} owes about ${Math.max(40, tgt.debt)} Cr. Talk it out, lean on them, or find some other way.`,
        pay: 110 + simInt(W, 50), repGain: 9, heatGain: giver.faction === 'crime' ? 7 : -2, expiresDay: W.day + 6,
      });
    }
  }

  // 3. Compliance Investigation / Audit (Linda-09 or Officer Gant)
  const giverA = alt('linda', 'gant', 0.6);
  const suspects = hotNpcs.filter(n => n.id !== giverA.id);
  if (suspects.length) {
    const suspect = simPick(W, suspects);
    const giver = giverA;
    pool.push({
      id: 'c' + (++W.contractSeq), kind: 'audit', faction: 'corp',
      giverId: giver.id, targetId: suspect.id, loc: suspect.loc,
      title: `Write up ${suspect.short}`,
      desc: `${giver.short} wants somebody to "verify" ${suspect.short}'s street activity at ${_LOC_MAP[suspect.loc].short}. It's a report. It's also a name on a list.`,
      pay: 120 + simInt(W, 55), repGain: 10, heatGain: -6, expiresDay: W.day + 6,
    });
  }

  // 4. Revolutionary Agitation / Union Defense (Sera or Kuroda)
  const rGiver = alt('sera', 'kuroda', 0.5);
  const rLoc = simPick(W, ['foundry', 'mall', 'pods']);
  pool.push({
    id: 'c' + (++W.contractSeq), kind: 'rally', faction: rGiver.faction,
    giverId: rGiver.id, targetId: null, loc: rLoc,
    title: rGiver.faction === 'rebel' ? `Flyers at ${_LOC_MAP[rLoc].short}` : `Hold the floor at ${_LOC_MAP[rLoc].short}`,
    desc: `${rGiver.short} needs somebody who can talk to get up on a crate at ${_LOC_MAP[rLoc].name} and keep people there till the shift bell.`,
    pay: 85 + simInt(W, 40), repGain: 10, heatGain: rGiver.faction === 'rebel' ? 6 : 1, expiresDay: W.day + 6,
  });

  // 5. High-Stakes Pod/Conduit Splicing Heist (Niko or Dr. Marrow or Ghost)
  const hGiver = simPick(W, [W.npcs.niko, W.npcs.marrow, W.npcs.ghost].filter(Boolean));
  const hLoc = hGiver.id === 'ghost' ? 'vault' : 'pods';
  pool.push({
    id: 'c' + (++W.contractSeq), kind: 'splice', faction: hGiver.faction,
    giverId: hGiver.id, targetId: null, loc: hLoc,
    title: hGiver.id === 'ghost' ? 'Fix the chalk in the Vault' : 'Tap a pod node',
    desc: `${hGiver.short} needs steady hands in ${_LOC_MAP[hLoc].name}. It pays well because it goes wrong a lot.`,
    pay: 145 + simInt(W, 65), repGain: 11, heatGain: hLoc === 'pods' ? 9 : 2, expiresDay: W.day + 7,
  });

  // 6. Personal Supply Favor (bring favorite item!)
  const fTgt = simPick(W, needers);
  const fDef = _CITIZEN_MAP[fTgt.id];
  const wantItem = simPick(W, fDef.likes);
  const wIt = _ITEM_MAP[wantItem];
  if (wIt) {
    pool.push({
      id: 'c' + (++W.contractSeq), kind: 'favor', faction: fTgt.faction,
      giverId: fTgt.id, targetId: fTgt.id, itemId: wantItem, loc: fTgt.loc,
      title: `Bring ${wIt.short} to ${fTgt.short}`,
      desc: `${fTgt.short} has been thinking about ${wIt.name} all week. Bring one by in person.`,
      pay: Math.round(wIt.price * 1.65) + 35, repGain: 6, heatGain: 0, expiresDay: W.day + 7,
    });
  }

  // Two of the six are gigs: jobs that turn into something once you get there.
  while (pool.length > 4) pool.splice(simInt(W, pool.length), 1);
  W.board = pool.concat(GBM.gigs(W, 2));
}

function acceptContract(W, cid) {
  if (W.player.activeContracts.length >= 3) return { ok: false, msg: 'Max 3 active contracts at once.' };
  const idx = W.board.findIndex(c => c.id === cid);
  if (idx < 0) return { ok: false, msg: 'Contract no longer posted.' };
  const c = W.board.splice(idx, 1)[0];
  W.player.activeContracts.push(c);
  pushWire(W, `You took contract: "${c.title}" (${c.pay} Cr) from ${W.npcs[c.giverId].short}.`, 'player');
  return { ok: true, msg: `Accepted: ${c.title}`, contract: c };
}

function resolveContract(W, cid, method = 'standard') {
  const idx = W.player.activeContracts.findIndex(c => c.id === cid);
  if (idx < 0) return { ok: false, msg: 'Contract not found.' };
  const c = W.player.activeContracts[idx];
  const p = W.player;
  const s = effStats(W);
  const giver = W.npcs[c.giverId];
  const tgt = c.targetId ? W.npcs[c.targetId] : null;

  // Location / target presence check
  const neededLoc = tgt ? tgt.loc : c.loc;
  if (p.loc !== neededLoc) {
    return { ok: false, msg: `Go to ${_LOC_MAP[neededLoc].name} to complete "${c.title}".` };
  }
  if (c.kind === 'favor' && !hasItem(W, c.itemId)) {
    return { ok: false, msg: `You need ${_ITEM_MAP[c.itemId].name} in your pack.` };
  }
  if (c.kind === 'gig' && method === 'standard') return GBM.startGig(W, c);
  if (method !== 'standard' && method !== 'muscle') {
    const r = GBD.runApproach(W, c, method);
    if (r) return r;
  }
  const bonus = (c.scouted ? 15 : 0) + (c.bribed ? 20 : 0);

  // Skill check for risky splice / rally / collect
  let success = true;
  let note = '';
  if (c.kind === 'favor') {
    removeItem(W, c.itemId, 1);
    shiftPlayerRel(W, c.targetId, 20, 14);
    note = `${tgt.short} lights up seeing ${_ITEM_MAP[c.itemId].short}!`;
  } else if (c.kind === 'deliver') {
    const roll = s.nerve + simInt(W, 35) + bonus;
    if (W.district.lockdownDays > 0 && !c.bribed && roll < 38) {
      p.heat = simClamp(p.heat + 10, 0, 100);
      note = `Spire patrol spotted the handoff! Still delivered to ${tgt.short}, +10 Heat.`;
    } else {
      shiftPlayerRel(W, tgt.id, 10, 8);
      note = `Clean handoff to ${tgt.short} in ${_LOC_MAP[p.loc].short}.`;
    }
  } else if (c.kind === 'collect') {
    if (method === 'muscle') {
      if (s.grit + s.nerve + simInt(W, 25) + bonus >= tgt.stats.grit + 20) {
        shiftPlayerRel(W, tgt.id, -22, -12, 24);
        tgt.debt = Math.max(0, tgt.debt - 50);
        p.stats.sin = simClamp(p.stats.sin + 4, 0, 100);
        note = `You leaned hard on ${tgt.short} and recovered the debt in full.`;
      } else {
        success = false;
        p.hp = Math.max(12, p.hp - 18);
        shiftPlayerRel(W, tgt.id, -25, -15);
        note = `${tgt.short} fought back and slipped away! You took 18 damage.`;
      }
    } else {
      if (s.charm + s.wit + simInt(W, 30) + bonus >= 36) {
        shiftPlayerRel(W, tgt.id, -4, 4);
        tgt.debt = Math.max(0, tgt.debt - 50);
        note = `You talked ${tgt.short} into a clean settlement without bloodshed.`;
      } else {
        success = false;
        note = `${tgt.short} stalled you out. Try higher Charm or use Muscle.`;
      }
    }
  } else if (c.kind === 'audit') {
    shiftPlayerRel(W, tgt.id, -18, -14, 10);
    tgt.heat = simClamp(tgt.heat + 12, 0, 100);
    p.compliance = simClamp(p.compliance + 8, 0, 100);
    note = `Filed compliance dossier on ${tgt.short} with ${giver.short}.`;
  } else if (c.kind === 'rally') {
    const score = s.charm + s.wit + simInt(W, 30) + bonus;
    W.district.unrest = simClamp(W.district.unrest + (c.faction === 'rebel' ? 7 : 3), 0, 100);
    shiftFactionInfluence(W, c.faction, 3);
    note = score >= 45
      ? `Your voice carried across ${_LOC_MAP[p.loc].short}! Crowd morale surged.`
      : `You passed out leaflets before patrols arrived.`;
  } else if (c.kind === 'splice') {
    const score = s.chrome + s.wit + simInt(W, 30) + bonus;
    if (score >= 46) {
      p.stats.chrome = simClamp(p.stats.chrome + 2, 0, 100);
      note = `Clean splice! Bypassed neural alarms and extracted data intact.`;
    } else {
      p.hp = Math.max(10, p.hp - 16);
      p.heat = simClamp(p.heat + 12, 0, 100);
      note = `Feedback arc! You got the payload out, but took 16 shock damage & +12 Heat.`;
    }
  }

  if (!success) {
    p.stress = simClamp(p.stress + 8, 0, 100);
    advanceSlot(W);
    return { ok: false, msg: note };
  }

  W.player.activeContracts.splice(idx, 1);
  if (c.faction === 'corp' && GBD.hasTitle(W, 'company')) c.pay = Math.round(c.pay * 1.15);
  p.credits += c.pay;
  GBD.story(W, 'job', c.giverId);
  p.completedContracts++;
  p.rep[c.faction] = simClamp((p.rep[c.faction] || 0) + GBM.jobRep(c.repGain, p.rep[c.faction] || 0), -100, 100);
  p.heat = simClamp(p.heat + (c.heatGain || 0), 0, 100);
  p.stress = simClamp(p.stress + 6, 0, 100);
  shiftPlayerRel(W, c.giverId, 12, 10);
  shiftFactionInfluence(W, c.faction, 2);
  pushWire(W, `Contract complete: "${c.title}" (+${c.pay} Cr, +${c.repGain} ${_FACTIONS[c.faction].short}).`, 'player', p.loc);
  updatePlayerCareer(W);
  advanceSlot(W);
  return { ok: true, msg: `${note} Earned ${c.pay} Cr!` };
}

// ---- Player Direct Activity (Work / Study / Rest) ----
function canDoActivity(W, actId) {
  const a = _ACT_MAP[actId]; if (!a) return { ok: false, reason: 'Unknown activity' };
  const p = W.player, s = effStats(W);
  if (p.jailedDays > 0) return { ok: false, reason: 'In Spire holding' };
  if ((a.city || 1) !== GBW.cityOf(p.loc)) return { ok: false, reason: 'Other city' };
  if (a.pay < 0 && p.credits < -a.pay && !(a.cat === 'study' && GBM.works(W, 'school'))) return { ok: false, reason: `Need ${-a.pay} Cr` };
  if (a.cat === 'job' && a.loc) {
    const st = GBD.shopState(W, a.loc);
    if (st) return { ok: false, reason: st === 'WANTED' ? 'WANTED: they won\'t hire you' : 'BARRED: they won\'t hire you' };
  }
  if (a.req) {
    if (a.req.chrome && s.chrome < a.req.chrome) return { ok: false, reason: `Need Chrome ${a.req.chrome}` };
    if (a.req.compliance && p.compliance < a.req.compliance) return { ok: false, reason: `Need Comp ${a.req.compliance}` };
    if (a.req.maxHeat !== undefined && p.heat > a.req.maxHeat) return { ok: false, reason: `Heat must be <= ${a.req.maxHeat}` };
  }
  return { ok: true };
}

function executeActivity(W, actId, opts = {}) {
  const a = _ACT_MAP[actId]; if (!a) return { ok: false, msg: 'Unknown activity.' };
  const chk = canDoActivity(W, actId);
  if (!chk.ok) return { ok: false, msg: chk.reason };
  const p = W.player;
  const s = effStats(W);
  if (a.loc && !opts.keepLoc) p.loc = a.loc;

  // Performance scaling (Princess Maker 2 satisfaction: higher stats = bigger pay/bonus!)
  let bonusPay = 0;
  const counts = (p.jobCounts[actId] = (p.jobCounts[actId] || 0) + 1);
  if (a.cat === 'job') {
    const mastery = Math.min(24, Math.floor(counts * 2));
    const statBonus = Math.floor((a.career === 'corp' ? s.charm : a.career === 'crime' ? s.nerve : a.career === 'rebel' ? s.wit : s.grit) * 0.25);
    bonusPay = mastery + statBonus;
    if (W.district.rationSupply < 40 && actId === 'job_smuggle') bonusPay += 18;
  }

  // Crew companion perk
  let crewBonus = 0;
  for (const cid of p.crew) {
    const cn = W.npcs[cid];
    if (cn && cn.jailedDays === 0 && cn.injuredDays === 0) crewBonus += (cn.loyal || 0) >= 8 ? 12 : 6;
  }

  const school = a.cat === 'study' && GBM.works(W, 'school');
  const payDelta = school ? 0 : a.pay + (a.pay > 0 ? bonusPay + crewBonus + GBW.payAdd(W, a) + GBM.payAdd(W, a) : 0);
  p.credits = Math.max(0, p.credits + payDelta);
  const stressDelta = a.stress + (p.stress > 75 && a.stress > 0 ? 4 : 0) + GBW.stressAdd(W, a) - (a.cat === 'rest' && GBM.comfort(W, 'vcr') ? 6 : 0);
  if (a.menu && !(actId === 'job_kitchen' && GBM.works(W, 'permit'))) p.menu = simClamp(p.menu + a.menu, 0, 100);
  p.stress = simClamp(p.stress + stressDelta, 0, 100);
  p.hp = simClamp(p.hp + (a.hp || 0), 5, p.maxHp);
  p.heat = simClamp(p.heat + (a.heat || 0), 0, 100);
  p.compliance = simClamp(p.compliance + (a.compliance || 0), 0, 100);

  const statDeltas = {};
  for (const [k, v] of Object.entries(a.stats || {})) {
    const mult = p.stress >= 85 ? 0.5 : 1;
    const d = GBM.statGain(W, Math.max(1, Math.round(v * mult)) + (school ? 1 : 0), p.stats[k] || 0);
    p.stats[k] = simClamp((p.stats[k] || 0) + d, 0, 100);
    statDeltas[k] = d;
  }
  for (const [f, v] of Object.entries(a.rep || {})) {
    p.rep[f] = simClamp((p.rep[f] || 0) + GBM.repGain(v, p.rep[f] || 0), -100, 100);
    if (v > 0) shiftFactionInfluence(W, f, 0.5);
  }

  // Affect District metrics realistically
  if (actId === 'job_foundry') W.district.rationSupply = simClamp(W.district.rationSupply + 2, 10, 100);
  if (actId === 'job_smuggle') W.district.rationSupply = simClamp(W.district.rationSupply + 1, 10, 100);
  if (actId === 'job_pamphlet') W.district.unrest = simClamp(W.district.unrest + 3, 0, 100);
  if (actId === 'job_audit') W.district.unrest = simClamp(W.district.unrest - 2, 0, 100);
  if (actId === 'job_pod') W.district.podQuota = simClamp(W.district.podQuota + 2, 0, 100);
  if (actId === 'job_skim') { W.rerun = simClamp(W.rerun + 3, 0, 100); if (simRng(W) < 0.5) addItem(W, 'rerun', 1); }
  if (actId === 'study_occult') W.district.riftLevel = simClamp(W.district.riftLevel + 2, 0, 100);

  // Coworkers present at the location notice you working!
  const coworkers = citizensAt(W, p.loc);
  for (const cw of coworkers) {
    if (a.career && cw.faction === a.career) shiftPlayerRel(W, cw.id, 3, 2);
  }

  updatePlayerCareer(W);
  if (!opts.silent) {
    pushWire(W, `${a.name}: ${payDelta >= 0 ? '+' : ''}${payDelta} Cr, Stress ${stressDelta >= 0 ? '+' : ''}${stressDelta}.`, 'player', p.loc);
  }
  if (!opts.noAdvance) advanceSlot(W, { skipEvent: !!opts.skipEvent });

  return {
    ok: true, actId, name: a.name, payDelta, stressDelta, hpDelta: a.hp || 0,
    statDeltas, msg: `${a.name} complete (${payDelta >= 0 ? '+' : ''}${payDelta} Cr).`,
  };
}

// ---- Princess Maker 2 Weekly Schedule Day Step ----
function runScheduleDay(W, schedIndex) {
  const actId = W.player.schedule[schedIndex % 7] || 'rest_bunk';
  const chk = canDoActivity(W, actId);
  const chosenId = chk.ok ? actId : (GBW.inC2(W) ? 'rest_blocks' : 'rest_bunk');
  let r1 = executeActivity(W, chosenId, { silent: true, noAdvance: true });
  if (!r1.ok) {
    // In holding, or can't even afford the rest: the day happens to you.
    const p = W.player;
    if (p.jailedDays > 0) r1 = { ok: true, name: 'Spire holding', payDelta: 0, statDeltas: {}, msg: 'Another day on a clean cot.' };
    else {
      const home = GBD.homeLoc(W);
      if (GBW.cityOf(home) === GBW.cityOf(p.loc)) p.loc = home;
      p.stress = simClamp(p.stress - 8, 0, 100);
      r1 = { ok: true, name: 'Lay low (broke)', payDelta: 0, statDeltas: {}, msg: 'You lie down at home. It costs nothing. It feels like it.' };
    }
  }
  // Advance 1 full day (4 slots) of autonomous district simulation, checking for emergent drama at day's end
  advanceSlot(W, { skipEvent: true });
  advanceSlot(W, { skipEvent: true });
  advanceSlot(W, { skipEvent: true });
  advanceSlot(W, { skipEvent: false });
  return {
    day: W.day,
    fallback: !chk.ok,
    fallbackReason: chk.reason || null,
    res: r1,
    interrupted: !!W.pendingEvent,
  };
}

// ---- Gunparade March Direct Social Actions ----
function socialAction(W, npcId, verb, extra = null) {
  const n = W.npcs[npcId];
  if (!n) return { ok: false, msg: 'Citizen not found.' };
  const p = W.player;
  const s = effStats(W);
  const def = _CITIZEN_MAP[npcId];
  if (npcId === 'mercy') {
    const r = GBD.mercySocial(W, verb);
    if (r) return r;
  }

  if (verb === 'chat') {
    const facBonus = (p.rep[n.faction] || 0) >= 20 ? 4 : (p.rep[n.faction] || 0) <= -20 ? -3 : 0;
    const gain = Math.max(2, 4 + Math.floor(s.charm / 15) + facBonus + (n.pRel.talkedToday ? -3 : 2) + (GBD.hasTitle(W, 'neighbor') ? 2 : 0) + (GBD.hasTitle(W, 'somebody') ? 2 : 0));
    n.pRel.talkedToday = true;
    shiftPlayerRel(W, npcId, gain, Math.max(1, Math.floor(gain * 0.7)));
    p.stress = simClamp(p.stress - 3, 0, 100);
    // Chance to learn a rumor they know!
    let rumorLearned = null;
    const unknown = W.rumors.find(r => !r.playerKnows && r.knownBy.includes(npcId));
    if (unknown) {
      unknown.playerKnows = true;
      rumorLearned = unknown.text;
    }
    const line = npcGreeting(W, n);
    advanceSlot(W, { skipEvent: true });
    return {
      ok: true,
      msg: `${n.short}: "${line}"${rumorLearned ? ' [RUMOR LEARNED: ' + rumorLearned + ']' : ''}`,
      delta: `+${gain} Aff`,
    };
  }

  if (verb === 'gossip') {
    // Trade district rumor — raises affinity & shifts their opinion of a rumor's subject!
    const known = W.rumors.filter(r => r.playerKnows && r.subjectId !== npcId);
    const r = known.length ? simPick(W, known) : null;
    const theirUnk = W.rumors.find(x => !x.playerKnows && x.knownBy.includes(npcId));
    if (theirUnk) theirUnk.playerKnows = true;
    let extraMsg = '';
    if (r) {
      if (!r.knownBy.includes(npcId)) r.knownBy.push(npcId);
      if (r.subjectId && W.npcs[r.subjectId]) {
        shiftRel(W, npcId, r.subjectId, r.sentiment * 8, r.sentiment * 4);
        extraMsg = ` ${n.short}'s view of ${W.npcs[r.subjectId].short} shifted!`;
      }
      shiftPlayerRel(W, npcId, 6 + Math.floor(s.wit / 20), 4);
      p.stats.charm = simClamp(p.stats.charm + 1, 0, 100);
    } else {
      shiftPlayerRel(W, npcId, 4, 3);
    }
    advanceSlot(W, { skipEvent: true });
    return {
      ok: true,
      msg: r
        ? `You traded word with ${n.short}: "${r.text}"${extraMsg}`
        : `You swapped Undercity rumors with ${n.short}.${theirUnk ? ' Learned: ' + theirUnk.text : ''}`,
    };
  }

  if (verb === 'gift') {
    if (extra === 'rerun') return { ok: false, msg: 'That\'s not a present.' };
    const iid = extra;
    const it = _ITEM_MAP[iid];
    if (!it || !hasItem(W, iid)) return { ok: false, msg: 'You do not have that item.' };
    removeItem(W, iid, 1);
    const loved = def.likes.includes(iid) || (it.giftTags && it.giftTags.some(t => def.traits.includes(t)));
    const gain = loved ? 18 : 8;
    n.pRel.giftedToday = true;
    shiftPlayerRel(W, npcId, gain, loved ? 12 : 5);
    n.morale = simClamp(n.morale + (loved ? 16 : 8), 0, 100);
    n.stress = simClamp(n.stress - 10, 0, 100);
    pushWire(W, `You gifted ${it.name} to ${n.short} (${loved ? 'LOVED IT' : 'appreciated'}).`, 'player', p.loc);
    return { ok: true, msg: loved ? `${n.short} loved the ${it.short}! (+${gain} Affinity)` : `${n.short} thanked you for the ${it.short}. (+${gain} Affinity)` };
  }

  if (verb === 'loan') {
    // Lend 60 Cr to a broke NPC, OR ask a rich friend for 80 Cr!
    if (n.credits < 110 || n.debt > 40) {
      if (p.credits < 60) return { ok: false, msg: 'Need 60 Cr to lend.' };
      p.credits -= 60;
      n.credits += 60;
      n.debt = Math.max(0, n.debt - 40);
      n.pRel.owedToPlayer += 75;
      shiftPlayerRel(W, npcId, 16, 18);
      pushWire(W, `You lent 60 Cr to ${n.short} (owes 75 Cr).`, 'player', p.loc);
      return { ok: true, msg: `${n.short} gratefully takes the 60 Cr loan (+16 Aff, +18 Trust).` };
    } else if (n.pRel.aff >= 30 && n.credits >= 150) {
      n.credits -= 80;
      p.credits += 80;
      p.debt += 90;
      n.pRel.playerOwes += 90;
      shiftPlayerRel(W, npcId, -2, -4);
      pushWire(W, `You borrowed 80 Cr from ${n.short} (+90 Cr Debt).`, 'player', p.loc);
      return { ok: true, msg: `${n.short} fronted you 80 Cr. Don't forget to pay it back.` };
    }
    return { ok: false, msg: `${n.short} isn't looking to borrow or lend right now (need Aff >= 30 to borrow).` };
  }

  if (verb === 'bribe') {
    const cost = p.heat >= 70 ? 110 : 55;
    if (p.credits < cost) return { ok: false, msg: `Need ${cost} Cr to bribe.` };
    p.credits -= cost;
    n.credits += cost;
    if (n.faction === 'corp') {
      p.heat = simClamp(p.heat - 18, 0, 100);
      p.compliance = simClamp(p.compliance + 5, 0, 100);
      shiftPlayerRel(W, npcId, 8, 4);
      pushWire(W, `You slipped ${n.short} 55 Cr to scrub your Compliance Heat (-18 Heat).`, 'player', p.loc);
      return { ok: true, msg: `${n.short} pocketed 55 Cr and erased 18 Heat from your ledger.` };
    }
    shiftPlayerRel(W, npcId, 12, 5);
    p.rep[n.faction] = simClamp((p.rep[n.faction] || 0) + 4, -100, 100);
    return { ok: true, msg: `${n.short} greased the wheels for 55 Cr (+12 Aff, +4 ${_FACTIONS[n.faction].short}).` };
  }

  if (verb === 'extort') {
    const power = s.grit + s.nerve + simInt(W, 25) + (GBD.hasTitle(W, 'shake') ? 10 : 0);
    const resist = n.stats.grit + n.stats.nerve;
    p.stats.sin = simClamp(p.stats.sin + 6, 0, 100);
    p.heat = simClamp(p.heat + 10, 0, 100);
    p.rep.crime = simClamp(p.rep.crime + 4, -100, 100);
    p.rep.union = simClamp(p.rep.union - 4, -100, 100);
    if (power >= resist) {
      const take = Math.min(n.credits, 40 + simInt(W, 55));
      n.credits = Math.max(0, n.credits - take);
      p.credits += take;
      shiftPlayerRel(W, npcId, -28, -20, 26);
      pushRumor(W, `${p.name} shook down ${n.short} for ${take} Cr in ${_LOC_MAP[p.loc].short}!`, null, -1, 'crime', [npcId], true);
      pushWire(W, `You extorted ${take} Cr from ${n.short}! (+10 Heat, +6 Sin)`, 'crime', p.loc);
      GBD.deed(W, 'extort');
      advanceSlot(W, { skipEvent: true });
      return { ok: true, msg: `${n.short} backed down and handed over ${take} Cr! (+10 Heat)` };
    }
    shiftPlayerRel(W, npcId, -35, -25, 0);
    return { ok: false, startCombat: npcId, msg: `${n.short} refused to bend — weapons drawn!` };
  }

  if (verb === 'recruit') {
    const inCrew = p.crew.indexOf(npcId);
    if (inCrew >= 0) {
      p.crew.splice(inCrew, 1);
      return { ok: true, msg: `${n.short} stepped back from your active crew.` };
    }
    if (p.crew.length >= 2) return { ok: false, msg: 'Crew full (max 2 partners). Dismiss someone first.' };
    if (n.pRel.aff < 38) return { ok: false, msg: `Need Affinity >= 38 to recruit ${n.short} (currently ${n.pRel.aff}).` };
    if (n.id === 'face') return { ok: false, msg: 'Original Face is bolted to the Vault CRT stack (helps via broadcast!).' };
    p.crew.push(npcId);
    n.loyal = 6;
    shiftPlayerRel(W, npcId, 6, 8);
    pushWire(W, `${n.short} joined ${p.name}'s Undercity crew!`, 'player', p.loc);
    return { ok: true, msg: `${n.short} joined your crew! (+6 job bonus & fights beside you!)` };
  }

  if (verb === 'romance') {
    if (n.pRel.aff < 58) return { ok: false, msg: `Build Affinity to 58+ first (${n.short} is at ${n.pRel.aff}).` };
    if (p.lifeId && !ageOk(p.lifeId, npcId)) return { ok: false, msg: `${n.short} is a friend. That's what it is.` };
    if (p.lover && p.lover !== npcId && W.npcs[p.lover]) {
      const ex = W.npcs[p.lover];
      shiftPlayerRel(W, ex.id, -35, -30, 0, 'RIVAL');
      pushRumor(W, `${p.name} broke ${ex.short}'s heart for ${n.short}!`, npcId, -1, n.faction, [ex.id, npcId], true);
    }
    const was = partnerOf(W, npcId);
    if (was && was !== 'P' && W.npcs[was]) {
      shiftRel(W, npcId, was, -30, -20, 'STRANGER');
      getRel(W, npcId, was).tag = tagFromRel(getRel(W, npcId, was).aff, getRel(W, npcId, was).trust, 0, null);
      pushWire(W, `${n.short} ended things with ${W.npcs[was].short}. Everybody has an opinion about why. Most of them say your name.`, 'romance', p.loc);
    }
    p.lover = npcId;
    shiftPlayerRel(W, npcId, 16, 18, 0, 'LOVER');
    p.stress = simClamp(p.stress - 22, 0, 100);
    p.morale = simClamp(p.morale + 18, 0, 100);
    pushWire(W, `You and ${n.short} are together now. People noticed before you did.`, 'romance', p.loc);
    GBD.story(W, 'romance', p.name, npcId);
    return { ok: true, msg: `${n.short}: "${def.lines.lover}" (Partner Bond Formed!)` };
  }

  if (verb === 'bail') {
    if (n.jailedDays <= 0) return { ok: false, msg: `${n.short} is not in holding.` };
    const bail = GBD.hasTitle(W, 'bail') ? 80 : 110;
    if (p.credits < bail) return { ok: false, msg: `Need ${bail} Cr for Spire bail.` };
    p.credits -= bail;
    GBD.deed(W, 'bail');
    n.jailedDays = 0;
    n.heat = Math.max(0, n.heat - 20);
    n.loc = n.home;
    shiftPlayerRel(W, npcId, 28, 25);
    pushWire(W, `You bailed ${n.short} out of Spire holding.`, 'player', 'spire');
    return { ok: true, msg: `Bailed ${n.short} out of holding! (+28 Affinity, +25 Trust)` };
  }

  if (verb === 'confront') {
    if (n.jailedDays > 0) return { ok: false, msg: `${n.short} is behind the holding-cell door. Not here.` };
    shiftPlayerRel(W, npcId, -20, -15);
    return { ok: true, startCombat: npcId, msg: `You step into ${n.short}'s path — fight starts!` };
  }

  return { ok: false, msg: 'Unknown social verb.' };
}

// ---- Shopping, Equipping, Using Items, Housing & Debt ----
function buyItem(W, itemId) {
  const it = _ITEM_MAP[itemId]; if (!it) return { ok: false, msg: 'Unknown item.' };
  const shut = GBD.shopState(W, W.player.loc);
  if (shut) return { ok: false, msg: shut === 'WANTED' ? 'WANTED. Nobody here will sell to you.' : 'BARRED. They won\'t serve you here.' };
  const price = itemPrice(W, itemId, W.player.loc, false);
  if (W.player.credits < price) return { ok: false, msg: `Need ${price} Cr.` };
  W.player.credits -= price;
  addItem(W, itemId, 1);
  return { ok: true, msg: `Bought ${it.name} for ${price} Cr.` };
}

function sellItem(W, itemId) {
  const it = _ITEM_MAP[itemId]; if (!it || !hasItem(W, itemId)) return { ok: false, msg: 'Not in inventory.' };
  const price = itemPrice(W, itemId, W.player.loc, true);
  removeItem(W, itemId, 1);
  W.player.credits += price;
  return { ok: true, msg: `Sold ${it.name} for ${price} Cr.` };
}

function useOrEquipItem(W, itemId) {
  const it = _ITEM_MAP[itemId]; if (!it || !hasItem(W, itemId)) return { ok: false, msg: 'Item not found.' };
  const p = W.player;
  if (itemId === 'rerun') { removeItem(W, itemId, 1); return GBM.useRerun(W); }
  if (it.kind === 'weapon' || it.kind === 'armor' || it.kind === 'augment') {
    const prev = p.equip[it.kind];
    removeItem(W, itemId, 1);
    if (prev) addItem(W, prev, 1);
    p.equip[it.kind] = itemId;
    return { ok: true, msg: `Equipped ${it.name}.` };
  }
  removeItem(W, itemId, 1);
  if (it.hp) p.hp = simClamp(p.hp + it.hp, 1, p.maxHp);
  if (it.stress) p.stress = simClamp(p.stress + it.stress * (itemId === 'leno_vhs' && GBM.comfort(W, 'vcr') ? 2 : 1), 0, 100);
  if (it.heatClear) p.heat = simClamp(p.heat - it.heatClear, 0, 100);
  return { ok: true, msg: `Used ${it.name}.${it.heatClear ? ' -' + it.heatClear + ' Heat!' : ''}` };
}

function upgradeHousing(W, homeId) {
  const h = _HOUSING_MAP[homeId]; if (!h) return { ok: false, msg: 'Unknown lease.' };
  const p = W.player;
  if (p.home === homeId) return { ok: false, msg: 'Already living here.' };
  if (GBW.cityOf(h.loc) !== GBW.cityOf(p.loc)) return { ok: false, msg: 'You have to be in that city to sign for it.' };
  const owned = p.ownedHomes.includes(homeId);
  if (!owned && p.credits < h.buy) return { ok: false, msg: `Need ${h.buy} Cr deposit.` };
  if (!owned) {
    p.credits -= h.buy;
    p.ownedHomes.push(homeId);
  }
  p.home = homeId;
  p.stress = simClamp(p.stress - 12, 0, 100);
  pushWire(W, `You moved into ${h.name} (Rent ${h.rent} Cr/week).`, 'player');
  updatePlayerCareer(W);
  return { ok: true, msg: `Moved into ${h.name}!` };
}

function payDebt(W, amount = 50) {
  const p = W.player;
  if (p.debt <= 0) return { ok: false, msg: 'You are debt-free!' };
  const pay = Math.min(amount, p.debt, p.credits);
  if (pay <= 0) return { ok: false, msg: 'Not enough credits.' };
  p.credits -= pay;
  p.debt -= pay;
  p.compliance = simClamp(p.compliance + 3, 0, 100);
  return { ok: true, msg: `Paid ${pay} Cr toward debt (${p.debt} Cr remaining).` };
}

// ---- Autonomous NPC AI Simulation (runs every time period!) ----
function tickNPCs(W) {
  const all = Object.values(W.npcs);
  const byLoc = Object.fromEntries(_LOCATIONS.map(l => [l.id, []]));

  // 1. Every NPC evaluates needs, finances, relationships, ambition & chooses a location!
  for (const n of all) {
    const def = _CITIZEN_MAP[n.id];
    if (n.jailedDays > 0) {
      n.loc = 'spire';
      n.mood = 'JAILED';
      n.activity = `Spire Holding (${n.jailedDays}d left)`;
      continue;
    }
    const two = GBW.cityOf(n.home) === 2;
    if (n.injuredDays > 0) {
      n.loc = two ? n.home : 'clinic';
      n.mood = 'INJURED';
      n.activity = two ? `Laid up at home (${n.injuredDays}d)` : `Recovering in Ripper-Ward (${n.injuredDays}d)`;
      byLoc[n.loc].push(n);
      continue;
    }

    if (def.fixed) {
      n.loc = GBD.homeLoc(W);
      n.activity = GBD.mercyActivity(W);
      n.mood = 'CALM';
      continue;
    }
    let targetLoc = def.schedule[W.slot] || n.work;
    let act = 'Going about daily routine';

    if (n.id === 'face') {
      targetLoc = 'vault';
      act = 'Broadcasting pirate telemetry';
    } else if (n.stress >= 72) {
      const fun = two ? 'plaza' : 'mall';
      targetLoc = n.credits >= 25 ? fun : n.home;
      n.stress = simClamp(n.stress - 22, 0, 100);
      if (targetLoc === fun) n.credits = Math.max(0, n.credits - 18);
      act = targetLoc === fun ? (two ? 'Unwinding on a plaza bench' : 'Unwinding over hot noodles') : 'Catching restless sleep';
    } else if (n.credits < 40 && n.stats.sin >= 30 && simRng(W) < 0.55) {
      targetLoc = simPick(W, two ? ['lot', 'boulevard', 'blocks'] : ['mall', 'baja', 'foundry']);
      act = 'Looking for a quick hustle';
    } else if (n.credits < 45) {
      targetLoc = n.work;
      const wage = Math.round(n.salary * 0.45);
      n.credits += wage;
      n.stress = simClamp(n.stress + 8, 0, 100);
      act = `Pulling overtime shift (+${wage} Cr)`;
    } else if (n.id === 'gant' && W.district.lockdownDays > 0) {
      targetLoc = simPick(W, ['mall', 'baja', 'foundry']);
      act = 'Running Compliance lockdown sweep';
    } else {
      // Standard shift / ambition / social pull
      const r = simRng(W);
      if (r < 0.48) {
        const wage = Math.round(n.salary * 0.35);
        n.credits += wage;
        n.stress = simClamp(n.stress + 5, 0, 100);
        n.ambitionProg = simClamp(n.ambitionProg + 1 + simInt(W, 3), 0, 100);
        const workVerb = {
          kiki: 'Loading Baja cargo', ghost: 'Chalking rift math', face: 'Broadcasting static',
          yoko: 'Tuning mall relays', carl: 'Hauling dock parcels', linda: 'Signing pod quotas',
          marrow: 'Wiring servo limbs', kuroda: 'Running slurry press', vex: 'Collecting turf cut',
          sera: 'Printing flyers', hector: 'Auditing tax ledgers', tama: 'Serving hot ramen',
          niko: 'Splicing pod lines', gant: 'Patrolling girders', mina: 'Canning protein tins',
          null: 'Listening to pipes', rosa: 'Cooking at a borrowed burner', dez: 'Pulling a double he isn\'t paid for',
          della: 'Answering three phones', hollis: 'Running the bottling line', lupe: 'Cooking behind tinfoil',
          benny: 'Working the 2 AM window', tico: 'Restocking forty-one pockets', june: 'Taping a neighbor',
        };
        act = workVerb[n.id] || 'Working local shift';
      } else if (r < 0.78) {
        // Social pull toward a friend, lover, or rival
        const rels = npcRelationsFor(W, n.id);
        const pickR = rels.length ? simPick(W, rels.slice(0, 4)) : null;
        if (pickR && W.npcs[pickR.id] && W.npcs[pickR.id].jailedDays === 0 && GBW.cityOf(W.npcs[pickR.id].loc) === GBW.cityOf(n.home)) {
          targetLoc = W.npcs[pickR.id].loc;
          act = pickR.aff >= 30 ? `Visiting ${pickR.short}` : `Watching ${pickR.short}`;
        } else {
          targetLoc = n.hangout;
          act = `Hanging around ${_LOC_MAP[targetLoc].short}`;
        }
      } else {
        targetLoc = n.hangout;
        n.ambitionProg = simClamp(n.ambitionProg + 4, 0, 100);
        act = `Pursuing: ${def.ambition.title}`;
      }
    }

    // Pay off own debt if flush
    if (n.debt > 0 && n.credits > n.debt + 80) {
      n.credits -= n.debt;
      n.debt = 0;
    }
    // Repay player if they owe player and have money
    if (n.pRel.owedToPlayer > 0 && n.credits >= n.pRel.owedToPlayer + 50 && simRng(W) < 0.25) {
      const repay = n.pRel.owedToPlayer;
      n.credits -= repay;
      n.pRel.owedToPlayer = 0;
      W.player.credits += repay;
      shiftPlayerRel(W, n.id, 6, 8);
      pushWire(W, `${n.short} repaid your loan in full (+${repay} Cr)!`, 'life', targetLoc);
    }

    n.loc = targetLoc;
    n.activity = act;
    n.mood = n.stress >= 68 ? 'STRESSED' : n.credits < 35 ? 'BROKE' : n.morale >= 72 ? 'ELATED' : n.ambitionProg >= 80 ? 'DRIVEN' : 'CALM';
    byLoc[targetLoc].push(n);
  }

  // 2. Autonomous Pairwise NPC-to-NPC Encounters across locations!
  let interactions = 0;
  const locKeys = Object.keys(byLoc);
  for (let pass = 0; pass < 6 && interactions < 4; pass++) {
    const lid = simPick(W, locKeys);
    const group = byLoc[lid];
    if (!group || group.length < 2) continue;
    const a = simPick(W, group);
    const others = group.filter(x => x.id !== a.id);
    if (!others.length) continue;
    const b = simPick(W, others);
    const rel = getRel(W, a.id, b.id);
    interactions++;

    // Case A: Compliance Patrol Arrest Sweep!
    if ((a.id === 'gant' || a.id === 'linda') && b.heat >= 48 && b.faction !== 'corp' && !b.asleep) {
      const caught = simRng(W) < (W.district.lockdownDays > 0 ? 0.65 : 0.35);
      if (caught) {
        b.jailedDays = 3;
        b.loc = 'spire';
        b.heat = Math.max(10, b.heat - 25);
        shiftRel(W, a.id, b.id, -22, -18);
        W.district.unrest = simClamp(W.district.unrest + 5, 0, 100);
        shiftFactionInfluence(W, 'corp', 2);
        pushWire(W, `${a.short} walked ${b.short} up to Spire holding from ${_LOC_MAP[lid].short}.`, 'corp', lid);
        GBD.story(W, 'arrest', a.id, b.id, { loc: lid });
        pushRumor(W, `${a.short} hauled ${b.short} up to Spire holding.`, b.id, -1, 'corp', [a.id, b.id], W.player.loc === lid);
        continue;
      }
    }

    // Case B: Criminal Extortion or Bitter Rivalry Brawl!
    if ((rel.aff <= -42 && simRng(W) < 0.45) || (a.stats.sin >= 42 && a.faction === 'crime' && b.credits >= 85 && rel.aff < 15 && simRng(W) < 0.35)) {
      const aWin = (a.stats.grit + a.stats.nerve + simInt(W, 25)) >= (b.stats.grit + b.stats.nerve + simInt(W, 25));
      if (aWin) {
        const loot = Math.min(b.credits, 25 + simInt(W, 45));
        b.credits = Math.max(0, b.credits - loot);
        a.credits += loot;
        a.heat = simClamp(a.heat + 8, 0, 100);
        b.stress = simClamp(b.stress + 16, 0, 100);
        if (simRng(W) < 0.35) b.injuredDays = 2;
        shiftRel(W, a.id, b.id, -16, -12);
        a.activity = `Shook down ${b.short}`;
        b.activity = `Bruised after clashing with ${a.short}`;
        pushWire(W, `${a.short} cornered ${b.short} at ${_LOC_MAP[lid].short} and walked off with ${loot} Cr.`, 'crime', lid);
        GBD.story(W, 'brawl', a.id, b.id, { loc: lid });
        pushRumor(W, `${a.short} roughed up ${b.short} in ${_LOC_MAP[lid].short}.`, a.id, -1, 'crime', [a.id, b.id], W.player.loc === lid);
      } else {
        a.stress = simClamp(a.stress + 12, 0, 100);
        b.morale = simClamp(b.morale + 10, 0, 100);
        shiftRel(W, a.id, b.id, -12, -8);
        pushWire(W, `${b.short} didn't let ${a.short} take anything at ${_LOC_MAP[lid].short}. Good for ${b.short}.`, 'life', lid);
      }
      continue;
    }

    // Case C: Mutual Loan between Friends
    if (rel.aff >= 30 && a.credits >= 180 && b.credits < 55) {
      a.credits -= 50;
      b.credits += 50;
      b.stress = simClamp(b.stress - 12, 0, 100);
      shiftRel(W, a.id, b.id, 10, 12);
      pushWire(W, `${a.short} spotted ${b.short} 50 Cr for rent.`, 'life', lid);
      GBD.story(W, 'loan', a.id, b.id);
      continue;
    }

    // Case D: Faction Recruitment / Ideological Shift!
    if (a.faction !== b.faction && rel.aff >= 42 && (a.id === 'sera' || a.id === 'linda' || a.id === 'vex' || a.id === 'kuroda' || a.id === 'null') && (b.id === 'mina' || b.id === 'carl' || b.id === 'hector' || b.id === 'gant' || b.id === 'rosa' || b.id === 'dez') && simRng(W) < 0.14) {
      const oldFac = b.faction;
      b.faction = a.faction;
      shiftFactionInfluence(W, a.faction, 3);
      shiftRel(W, a.id, b.id, 14, 15, 'ALLY');
      pushWire(W, `${b.short} is with the ${_FACTIONS[a.faction].short} now, not the ${_FACTIONS[oldFac].short}. ${a.short} talked them into it.`, a.faction, lid);
      GBD.story(W, 'defect', a.id, b.id, { f: a.faction });
      pushRumor(W, `${b.short} switched sides and joined ${_FACTIONS[a.faction].name}!`, b.id, 1, a.faction, [a.id, b.id], W.player.loc === lid);
      continue;
    }

    // Case E: Romance Formation!
    if (rel.aff >= 62 && rel.tag !== 'LOVER' && a.id !== 'face' && b.id !== 'face' && a.id !== 'tama' && b.id !== 'tama' && !partnerOf(W, a.id) && !partnerOf(W, b.id) && ageOk(a.id, b.id) && simRng(W) < 0.18) {
      shiftRel(W, a.id, b.id, 12, 14, 'LOVER');
      a.morale = simClamp(a.morale + 18, 0, 100);
      b.morale = simClamp(b.morale + 18, 0, 100);
      pushWire(W, `${a.short} and ${b.short} were seen together under the ${_LOC_MAP[lid].short.replace(/^THE /, '')} lights. Like, together together.`, 'romance', lid);
      GBD.story(W, 'romance', a.id, b.id);
      pushRumor(W, `Word is ${a.short} and ${b.short} are secretly seeing each other.`, a.id, 1, a.faction, [a.id, b.id], W.player.loc === lid);
      continue;
    }

    // Case F: Gossip & Rumor Propagation + Bonding!
    const shareRumor = W.rumors.find(r => r.knownBy.includes(a.id) && !r.knownBy.includes(b.id));
    if (shareRumor) {
      shareRumor.knownBy.push(b.id);
      if (shareRumor.subjectId && shareRumor.subjectId !== b.id && W.npcs[shareRumor.subjectId]) {
        shiftRel(W, b.id, shareRumor.subjectId, shareRumor.sentiment * 5, shareRumor.sentiment * 2);
      }
    }
    const sameFac = a.faction === b.faction;
    const dAff = sameFac ? 5 : (rel.aff < -10 ? -4 : 3);
    shiftRel(W, a.id, b.id, dAff, sameFac ? 4 : 2);
    a.activity = dAff > 0 ? `Talking with ${b.short}` : `Tense words with ${b.short}`;
  }

  // 3. Autonomous NPC Ambition Completion Milestones!
  for (const n of all) {
    if (n.ambitionProg >= 100 && n.jailedDays === 0 && !GBD.isFixed(n)) {
      n.ambitionProg = 15;
      n.ambitionDone = true;
      n.ambitionCount++;
      const def = _CITIZEN_MAP[n.id];
      shiftFactionInfluence(W, n.faction, 5);
      GBD.story(W, 'milestone', n.id, null, { t: def.ambition.title });
      if (n.id === 'kiki') {
        W.district.rationSupply = simClamp(W.district.rationSupply + 18, 10, 100);
        n.credits += 180;
        pushWire(W, `Kiki got a whole convoy through the Sluice. There are gorditas in places that haven't had gorditas in years.`, 'crime', 'baja');
        pushRumor(W, 'Kiki flooded the Undercity with gorditas. Like, flooded.', 'kiki', 1, 'crime', ['kiki', 'tama', 'carl'], true);
      } else if (n.id === 'linda') {
        W.district.podQuota = simClamp(W.district.podQuota + 14, 0, 100);
        W.district.lockdownDays = Math.max(W.district.lockdownDays, 3);
        pushWire(W, `Linda-09 locked the district down for three days and raised the pod quota. The memo says "for everyone's comfort."`, 'corp', 'spire');
        pushRumor(W, 'Linda-09 ordered sweeps through the Buried Mall.', 'linda', -1, 'corp', ['linda', 'gant', 'hector'], true);
      } else if (n.id === 'kuroda') {
        W.district.unrest = simClamp(W.district.unrest + 14, 0, 100);
        W.district.rationSupply = simClamp(W.district.rationSupply - 10, 10, 100);
        pushWire(W, `Kuroda stopped the Foundry belt. The whole line sat down. Nothing gets canned until somebody upstairs comes down and talks.`, 'union', 'foundry');
        pushRumor(W, 'Kuroda shut the canning belt off until GateBox comes to the table.', 'kuroda', 1, 'union', ['kuroda', 'mina', 'tama'], true);
      } else if (n.id === 'sera' || n.id === 'face') {
        W.district.unrest = simClamp(W.district.unrest + 15, 0, 100);
        W.district.podQuota = simClamp(W.district.podQuota - 10, 0, 100);
        pushWire(W, `${n.short} got onto the Spire loudspeakers for eleven minutes. Half the district heard it. The other half heard about it.`, 'rebel', 'vault');
        pushRumor(W, `${n.short}'s broadcast woke up half of District 09.`, n.id, 1, 'rebel', ['sera', 'face', 'ghost'], true);
      } else if (n.id === 'vex') {
        n.credits += 220;
        W.district.locState.mall.priceMod = 1.15;
        pushWire(W, `Vex's Rust-Claws are charging a toll on the Buried Mall escalators. The escalators don't work. The toll does.`, 'crime', 'mall');
        pushRumor(W, 'Vex is charging every stall in the Buried Mall extra. For "protection."', 'vex', -1, 'crime', ['vex', 'tama', 'gant'], true);
      } else if (n.id === 'null' || n.id === 'ghost') {
        const d = n.id === 'null' ? 16 : -14;
        W.district.riftLevel = simClamp(W.district.riftLevel + d, 0, 100);
        pushWire(W, n.id === 'null' ? 'Null opened the crack in the Vault a little wider. He says it listens better now.' : 'Ghost re-chalked the whole Vault floor. The crack is quieter. He wants you to know it was hard.', 'occult', 'vault');
      } else if (n.id === 'rosa') {
        W.district.rationSupply = simClamp(W.district.rationSupply + 6, 10, 100);
        pushWire(W, `Rosa's dish with no name sold out before noon. Nobody can say what's in it. Everybody went back.`, 'union', 'mall');
      } else if (n.id === 'dez') {
        n.asleep = false;
        pushWire(W, `Dez got somebody at the Spire to stamp Form 9-A. He's awake on paper now. He framed the receipt.`, 'rebel', 'spire');
      } else {
        n.credits += 120;
        n.morale = simClamp(n.morale + 20, 0, 100);
        pushWire(W, `${n.short} did it: "${def.ambition.title}." Good for ${n.short}.`, n.faction, n.loc);
      }
    }
  }
}

// ---- Daily & Weekly Settlement ----
function endOfDaySettlement(W) {
  const p = W.player;
  const h = _HOUSING_MAP[p.home];
  p.stress = simClamp(p.stress + (h ? h.stressDay : 2), 0, 100);
  p.heat = simClamp(p.heat - (1 + (h ? h.heatDecay : 0)), 0, 100);
  p.hp = simClamp(p.hp + 6, 1, p.maxHp);

  if (p.jailedDays > 0) {
    p.jailedDays--;
    p.stress = simClamp(p.stress + 6, 0, 100);
    if (p.jailedDays === 0) {
      const home = GBD.homeLoc(W);
      p.loc = GBW.cityOf(home) === 1 ? home : 'baja';
      pushWire(W, GBW.cityOf(home) === 1 ? 'They let you out of holding. You walk home the long way.' : 'They let you out of holding. You walk down to the Sluice. Home is up the interstate.', 'corp');
    }
  }
  if (W.district.lockdownDays > 0) W.district.lockdownDays--;
  W.district.locState.mall.priceMod = Math.max(1.0, W.district.locState.mall.priceMod - 0.03);

  // NPC daily countdowns & daily meal/rent cycle
  for (const n of Object.values(W.npcs)) {
    n.pRel.talkedToday = false;
    n.pRel.giftedToday = false;
    if (n.jailedDays > 0) {
      n.jailedDays--;
      if (n.jailedDays === 0) { n.loc = n.home; pushWire(W, `${n.short} was released from Spire holding.`, 'life'); }
    }
    if (n.injuredDays > 0) {
      n.injuredDays--;
      if (n.injuredDays === 0) n.hp = n.maxHp;
    }
    n.credits = Math.max(0, n.credits - 8); // daily food
    if (W.day % 7 === 0) {
      if (n.credits >= n.rent) n.credits -= n.rent;
      else { n.debt += (n.rent - n.credits); n.credits = 0; n.stress = simClamp(n.stress + 14, 0, 100); }
    }
  }

  // Refresh dynamic contracts every 3 days & prune expired ones
  p.activeContracts = p.activeContracts.filter(c => c.expiresDay >= W.day);
  if (W.day % 3 === 1) refreshBoard(W);

  // Weekly Rent & Debt Interest (every 7 days!)
  if (W.day % 7 === 0) {
    const rent = h ? h.rent : 35;
    if (p.credits >= rent) {
      p.credits -= rent;
      p.missedRentWeeks = 0;
      pushWire(W, `Rent paid: ${rent} Cr for ${h.name}.`, 'system');
    } else if (GBD.rentHook(W, rent)) {
      p.credits = 0;
    } else {
      const shortfall = rent - p.credits;
      p.credits = 0;
      p.debt += shortfall + 15;
      p.missedRentWeeks++;
      p.stress = simClamp(p.stress + 14, 0, 100);
      p.compliance = simClamp(p.compliance - 6, 0, 100);
      pushWire(W, `You missed rent by ${shortfall} Cr. Late fee went on the debt. It's ${p.debt} Cr now.`, 'crime');
    }
    if (p.debt > 0) {
      const interest = Math.max(5, Math.round(p.debt * 0.08));
      p.debt += interest;
    }
  }

  // Burnout Collapse check (Princess Maker 2 stress threshold!)
  if (p.stress >= 100) {
    p.stress = 62;
    p.hp = Math.max(20, p.hp - 25);
    const fee = Math.min(p.credits, 55);
    p.credits -= fee;
    if (fee < 55) p.debt += (55 - fee);
    const c2 = GBW.inC2(W);
    if (!p.jailedDays) p.loc = c2 ? 'blocks' : 'clinic';
    const tabS = fee < 55 ? ', most of it to your tab' : '';
    if (p.jailedDays) pushWire(W, `You hit the floor of the holding cell. The Spire medic took 55 Cr${tabS} and said "drink water." Rest.`, 'corp', p.loc);
    else pushWire(W, c2 ? `You hit the floor. A franchise medic patched you up and billed 55 Cr${fee < 55 ? ', most of it to your tab' : ''}. Rest. Before the menu decides for you.`
      : `You hit the floor. Marrow patched you up and charged 55 Cr${fee < 55 ? ', most of it on your tab' : ''}. Rest, man. Before the pods decide for you.`, 'crime', p.loc);
  }
  GBD.endOfDay(W);
  GBW.endOfDay(W);
  GBM.endOfDay(W);
}

// ---- Story director: picks what happens next from the live sim ----
function rollEmergentEvent(W) {
  if (W.pendingEvent || W.pendingCombat || W.player.jailedDays > 0 || W.player.ended || W.lifeDay || W.nye) return null;
  const p = W.player;
  const here = citizensAt(W, p.loc).filter(n => !GBD.isFixed(n));

  // 1. Foreclosure (the quiet bad ending)
  if ((p.debt >= 520 && p.missedRentWeeks >= 3) || (p.stress >= 92 && p.debt >= 320)) {
    W.pendingEvent = {
      id: 'ev_pod_collector', title: 'GATEBOX CARE: A TRANSFER VOUCHER', cg: 'bg_pods', speaker: 'linda',
      body: `Two Care attendants are outside your door with a warm pod voucher and very kind faces. You owe ${p.debt} Cr. Linda-09 is on a little screen between them. "You don't have to keep doing this, ${p.name}. Let us take care of it."`,
      choices: [
        { label: 'Go out the fire chute.', effect: 'foreclose_run' },
        { label: 'Pay for an extension.', reqCredits: 150, effect: 'foreclose_pay' },
        { label: 'Go with them. (ENDING)', effect: 'foreclose_pod', care: 1 },
      ],
    };
    return W.pendingEvent;
  }

  // 2. A life's ambition comes true, then a whole year
  if (typeof GBL !== 'undefined' && GBL.rollDone(W)) return W.pendingEvent;
  if (W.day >= _YEAR_DAYS && !p.ended && !p.endless) {
    const best = evaluateBestEnding(W);
    W.pendingEvent = {
      id: 'ev_year_end', title: 'NEW YEAR, 2040', cg: best.cg, speaker: p.lifeId === 'face' ? null : 'face',
      body: `A whole year. ${['face', 'ghost'].includes(p.lifeId) ? 'Every screen in the Vault says 2040 in big chalk-white letters.' : 'Face is on every screen in the Vault with a cardboard sign that says 2040, which he can\'t hold, so Ghost is holding it.'} ${best.id === 'survivor' ? 'Everybody\'s going out. This could be where your story stops, or it could just be a Wednesday.' : `The way your year adds up: ${best.title}.`}${W.plan ? ` You've still got ${PLANS[W.plan.id].name} on your mind.` : ''}`,
      choices: [
        best.id === 'survivor' ? { label: 'Go out. See the year off. (ENDING)', effect: 'nye' } : { label: `Close the book: ${best.title}`, effect: 'trigger_ending', endingId: best.id },
        { label: 'Stay in. There\'s more to do.', effect: 'go_endless' },
      ],
    };
    return W.pendingEvent;
  }

  // 3. Mercy at home, then somebody's story
  if (GBD.rollMercy(W)) return W.pendingEvent;
  if (GBD.rollArc(W)) return W.pendingEvent;
  if (GBW.rollFront(W)) return W.pendingEvent;
  const c2 = GBW.inC2(W);

  // 4. Ration riot
  const me = p.lifeId;
  if (!c2 && me !== 'gant' && W.district.unrest >= 68 && GBM.later(W, 'riot', 16) && simRng(W) < 0.42) {
    if (GBM.trouble(W, 'riot')) return W.pendingEvent;
    const rebel = (W.npcs.sera && W.npcs.sera.jailedDays === 0) ? W.npcs.sera : (W.npcs.kuroda || W.npcs.sera);
    W.pendingEvent = {
      id: 'ev_riot', title: 'THE MALL GOT LOUD', cg: 'cg_riot', speaker: rebel.id, speaker2: 'gant',
      body: `Barrel fires under the escalators. ${rebel.short}'s people are locking shields, and Gant's line is coming down the ramp in no particular hurry. Somebody is throwing ration tins. They're full, which is the scary part.`,
      choices: [
        { label: `Stand with ${rebel.short}.`, effect: 'riot_rebel', a: rebel.id },
        { label: 'Help Gant clear the floor.', effect: 'riot_corp', care: 1 },
        { label: 'Grab what fell off the crates.', effect: 'riot_loot' },
        { label: 'Get people out of the smoke.', effect: 'riot_help' },
      ],
    };
    return W.pendingEvent;
  }

  // 5. Compliance sweep (WANTED makes it likelier and pricier)
  const wanted = p.heat >= 70;
  if (!c2 && GBM.later(W, 'sweep', p.heat >= 70 ? 5 : 9) && (p.heat >= 48 || (hasContraband(W) && W.district.lockdownDays > 0)) && p.loc !== GBD.homeLoc(W) && simRng(W) < (wanted ? 0.55 : 0.36) + GBW.sweepAdd(W) - (GBM.works(W, 'gate') ? 0.1 : 0)) {
    const cop = (W.npcs.gant && W.npcs.gant.jailedDays === 0) ? W.npcs.gant : (W.npcs.hector || W.npcs.gant);
    if (GBM.trouble(W, 'sweep', cop.id)) return W.pendingEvent;
    W.pendingEvent = {
      id: 'ev_sweep', title: wanted ? 'WANTED: COMPLIANCE SWEEP' : 'COMPLIANCE SWEEP', cg: 'bg_spire', speaker: cop.id,
      body: `A light pins you against a wet girder. ${cop.short} steps through the steam with a scanner. It beeps the bad beep. "Pockets. Or we can do this upstairs."`,
      choices: [
        { label: 'Slip them something.', reqCredits: wanted ? 150 : 75, effect: 'sweep_bribe', a: cop.id },
        { label: 'Talk your way out.', effect: 'sweep_talk', a: cop.id },
        { label: 'Run for it.', effect: 'sweep_fight', a: cop.id },
        { label: 'Go quietly.', effect: 'sweep_jail', a: cop.id, care: 1 },
      ],
    };
    return W.pendingEvent;
  }

  // 6. Something you walk in on
  if (GBD.rollWitness(W)) return W.pendingEvent;

  // 7. Somebody who hasn't forgotten
  const rivalHere = here.find(n => n.pRel.aff <= -42 && n.id !== 'face');
  if (rivalHere && simRng(W) < 0.35) {
    W.pendingEvent = {
      id: 'ev_rival', title: `${rivalHere.short.toUpperCase()} REMEMBERS`, cg: 'cg_alley', speaker: rivalHere.id,
      body: `${rivalHere.short} is waiting by the coolant pipe like they've been there a while. "You thought I forgot what you did. I didn't forget."`,
      choices: [
        { label: 'Fight.', effect: 'rival_fight', a: rivalHere.id },
        { label: 'Pay them off.', reqCredits: 80, effect: 'rival_pay', a: rivalHere.id, care: 1 },
        { label: 'Stare them down.', effect: 'rival_talk', a: rivalHere.id },
      ],
    };
    return W.pendingEvent;
  }

  // 8. A neighbor comes up short
  const brokeHere = here.find(n => (n.credits < 60 || n.debt >= 55) && n.pRel.aff >= 5 && !n.asleep);
  if (brokeHere && simRng(W) < 0.28) {
    W.pendingEvent = {
      id: 'ev_plea', title: `${brokeHere.short.toUpperCase()} IS SHORT`, cg: _LOC_MAP[p.loc].bg, speaker: brokeHere.id,
      body: `${brokeHere.short} catches your sleeve under the lamp. "Rent came. I came up short. I hate asking. I'm asking. Sixty, till next week?"`,
      choices: [
        { label: 'Lend it.', reqCredits: 60, effect: 'plea_lend', a: brokeHere.id },
        { label: 'Just give it to them.', reqCredits: 60, effect: 'plea_gift', a: brokeHere.id },
        { label: 'Cut them in on something shady.', effect: 'plea_hustle', a: brokeHere.id },
        { label: 'Sorry. I can\'t.', effect: 'plea_refuse', a: brokeHere.id, care: 1 },
      ],
    };
    return W.pendingEvent;
  }

  // 9. The other hustler, then the deck
  if (GBW.rollRival(W)) return W.pendingEvent;
  if (simRng(W) < 0.22 && GBW.rollCard(W)) return W.pendingEvent;

  // 10. The odd night
  if (simRng(W) < 0.16) {
    if (W.district.riftLevel >= 36 && (p.loc === 'vault' || p.loc === 'pods') && me !== 'ghost' && me !== 'null') {
      W.pendingEvent = {
        id: 'ev_rift', title: 'THE CRACK GOES RED', cg: 'cg_awakening', speaker: 'ghost', speaker2: 'null',
        body: `The crack in the Vault wall goes red. Not glowing, exactly. More like blushing. Ghost is chalking fast. Null has his ear on the floor and his eyes closed.`,
        choices: [
          { label: 'Help Ghost close it.', effect: 'rift_seal', care: 1 },
          { label: 'Use it to wake two sleepers.', effect: 'rift_wake' },
          { label: 'Skim what leaks out.', effect: 'rift_harvest' },
        ],
      };
      return W.pendingEvent;
    }
    if (p.rep.corp >= 28 && p.compliance >= 55 && p.loc === 'spire' && me !== 'linda') {
      W.pendingEvent = {
        id: 'ev_corp_pitch', title: 'BEHIND THE GLASS', cg: 'cg_boardroom', speaker: 'linda',
        body: `Linda-09 has you up behind the glass. "I'll be direct. Two names from the Sluice, and your file goes to a different drawer. A nicer drawer. It's fine if you need a second."`,
        choices: [
          { label: 'Give her the names.', effect: 'corp_snitch', care: 1 },
          { label: 'Offer her something better.', effect: 'corp_deal' },
          { label: 'Say no, politely.', effect: 'corp_refuse' },
        ],
      };
      return W.pendingEvent;
    }
    if (p.loc === 'baja' && W.npcs.kiki && W.npcs.kiki.jailedDays === 0) {
      W.pendingEvent = {
        id: 'ev_convoy', title: 'KIKI\'S VAN', cg: 'cg_heist', speaker: 'kiki',
        body: `Headlights through the fog. Kiki's van fishtails into the Sluice with the back doors already open, crates steaming. Sirens somewhere behind her. Not close. Yet.`,
        choices: [
          { label: 'Help unload.', effect: 'convoy_help' },
          { label: 'Buy some off the back.', reqCredits: 45, effect: 'convoy_buy' },
          { label: 'Call it in.', effect: 'convoy_rat', care: 1 },
        ],
      };
      return W.pendingEvent;
    }
  }
  return null;
}

function resolveEventChoice(W, choiceIdx, viaMercy = false) {
  const ev = W.pendingEvent;
  if (!ev) return { ok: false, msg: 'No active event.' };
  if (ev.kind) return GBD.resolveScene(W, ev, choiceIdx, viaMercy);
  const ch = ev.choices[choiceIdx];
  if (!ch) return { ok: false, msg: 'Invalid choice.' };
  const vis = GBD.visibleChoices(W, ev)[choiceIdx];
  if (vis && vis.hidden && !viaMercy) return { ok: false, msg: 'Mercy filtered that one. Push back first.' };
  const p = W.player;
  const s = effStats(W);
  if (ch.reqCredits && p.credits < ch.reqCredits) return { ok: false, msg: `Need ${ch.reqCredits} Cr.` };
  W.pendingEvent = null;
  GBD.careAccount(W, ev, choiceIdx, viaMercy);
  const nm = id => (W.npcs[id] ? W.npcs[id].short : id);
  let msg = 'Okay.';
  let startCombat = null;

  switch (ch.effect) {
    case 'foreclose_run':
      p.heat = simClamp(p.heat + 15, 0, 100);
      p.hp = Math.max(15, p.hp - 15);
      p.missedRentWeeks = 1;
      msg = 'You go down the fire chute in your socks. They don\'t chase you. They don\'t have to. They have your address.';
      break;
    case 'foreclose_pay':
      p.credits -= 150;
      p.debt = Math.max(0, p.debt - 150);
      p.missedRentWeeks = 0;
      msg = 'You pay. The attendants smile, fold up the voucher, and say they\'ll see you soon. They mean it nicely.';
      break;
    case 'foreclose_pod':
      sealEnding(W, 'pod_sedated');
      msg = 'The pod is warm. It smells like a clean towel.';
      break;
    case 'trigger_ending':
      sealEnding(W, ch.endingId);
      msg = `The book closes: ${_ENDING_MAP[ch.endingId].title}`;
      break;
    case 'nye':
      GBM.startNye(W);
      msg = 'You find your good coat. You have a good coat now.';
      break;
    case 'go_endless':
      p.endless = true;
      msg = 'Okay. Another year, then. Face takes the sign down. Ghost keeps it.';
      break;
    case 'riot_rebel':
      p.rep.rebel = simClamp(p.rep.rebel + 14, -100, 100);
      p.rep.corp = simClamp(p.rep.corp - 12, -100, 100);
      p.heat = simClamp(p.heat + 12, 0, 100);
      shiftPlayerRel(W, ch.a, 16, 12);
      shiftFactionInfluence(W, 'rebel', 6);
      W.district.unrest = simClamp(W.district.unrest - 18, 10, 100);
      GBD.story(W, 'riot');
      msg = `You hold the line next to ${nm(ch.a)} until Gant's people get bored and go home. That counts as winning down here.`;
      break;
    case 'riot_corp':
      p.rep.corp = simClamp(p.rep.corp + 14, -100, 100);
      p.rep.rebel = simClamp(p.rep.rebel - 14, -100, 100);
      p.credits += 85;
      p.compliance = simClamp(p.compliance + 10, 0, 100);
      shiftPlayerRel(W, 'gant', 14, 12);
      shiftPlayerRel(W, 'linda', 12, 10);
      shiftFactionInfluence(W, 'corp', 6);
      W.district.unrest = simClamp(W.district.unrest - 26, 5, 100);
      GBD.story(W, 'riot');
      msg = 'You help Gant clear the floor. He pays you out of an envelope. People you know watch you take it.';
      break;
    case 'riot_loot':
      p.credits += 140;
      p.stats.sin = simClamp(p.stats.sin + 10, 0, 100);
      p.heat = simClamp(p.heat + 12, 0, 100);
      p.rep.crime = simClamp(p.rep.crime + 10, -100, 100);
      W.district.unrest = simClamp(W.district.unrest - 12, 10, 100);
      GBD.story(W, 'riot');
      msg = 'You crack a Spire lockbox in the smoke. Nobody sees. Somebody always sees.';
      break;
    case 'riot_help':
      p.rep.union = simClamp(p.rep.union + 12, -100, 100);
      shiftPlayerRel(W, 'tama', 10, 10);
      shiftPlayerRel(W, 'mina', 10, 10);
      W.district.unrest = simClamp(W.district.unrest - 16, 10, 100);
      GBD.deed(W, 'mercy');
      GBD.story(W, 'riot');
      msg = 'You drag people into Tama\'s back room until there\'s no more room. Tama starts handing out tea like it\'s a regular Tuesday.';
      break;
    case 'sweep_bribe':
      p.credits -= ch.reqCredits;
      W.npcs[ch.a].credits += ch.reqCredits;
      p.heat = simClamp(p.heat - 20, 0, 100);
      msg = `${nm(ch.a)} pockets it and lowers the scanner. "I didn't see you. You're very hard to see."`;
      break;
    case 'sweep_talk':
      if (s.charm + p.compliance * 0.4 + simInt(W, 25) >= 48) {
        p.heat = simClamp(p.heat - 10, 0, 100);
        msg = 'You talk about the weather. There is no weather down here. It works anyway.';
      } else {
        p.credits = Math.max(0, p.credits - 40);
        p.heat = simClamp(p.heat - 12, 0, 100);
        msg = 'They don\'t buy it. You get a fine and a printed receipt, which is somehow the worst part.';
      }
      break;
    case 'sweep_fight':
      startCombat = ch.a;
      p.heat = simClamp(p.heat + 15, 0, 100);
      msg = `You run. ${nm(ch.a)} is faster than they look.`;
      break;
    case 'sweep_jail':
      p.credits = Math.max(0, p.credits - 45);
      p.heat = simClamp(p.heat - 30, 0, 100);
      p.jailedDays = 2;
      p.loc = 'spire';
      msg = 'Two days in holding. The cots are clean. Mostly.';
      break;
    case 'rival_fight':
      startCombat = ch.a;
      msg = `Okay. You and ${nm(ch.a)}. Right here.`;
      break;
    case 'rival_pay':
      p.credits -= 80;
      W.npcs[ch.a].credits += 80;
      shiftPlayerRel(W, ch.a, 18, 8);
      msg = `${nm(ch.a)} counts it twice and walks off. Not friends. Not this, anymore.`;
      break;
    case 'rival_talk':
      if (s.nerve + s.charm + simInt(W, 25) >= W.npcs[ch.a].stats.nerve + 24) {
        shiftPlayerRel(W, ch.a, 8, 4, 12);
        msg = `You don't blink. ${nm(ch.a)} does. They back off into the steam.`;
      } else {
        startCombat = ch.a;
        msg = `${nm(ch.a)} laughs at you, which is fair, and swings.`;
      }
      break;
    case 'plea_lend':
      p.credits -= 60;
      W.npcs[ch.a].credits += 60;
      W.npcs[ch.a].debt = Math.max(0, W.npcs[ch.a].debt - 40);
      W.npcs[ch.a].pRel.owedToPlayer += 75;
      shiftPlayerRel(W, ch.a, 18, 20);
      GBD.story(W, 'loan', p.name, ch.a);
      msg = `${nm(ch.a)} takes it with both hands. "Next week. With extra. I'll write it down so I can't pretend."`;
      break;
    case 'plea_gift':
      p.credits -= 60;
      W.npcs[ch.a].credits += 60;
      W.npcs[ch.a].debt = Math.max(0, W.npcs[ch.a].debt - 50);
      shiftPlayerRel(W, ch.a, 26, 22);
      p.rep.union = simClamp(p.rep.union + 10, -100, 100);
      GBD.deed(W, 'mercy');
      msg = `"It's not a loan," you say. ${nm(ch.a)} doesn't say anything for a while. That's the thank you.`;
      break;
    case 'plea_hustle':
      p.credits += 60;
      W.npcs[ch.a].credits += 60;
      p.heat = simClamp(p.heat + 8, 0, 100);
      p.rep.crime = simClamp(p.rep.crime + 6, -100, 100);
      shiftPlayerRel(W, ch.a, 12, 10);
      msg = `You and ${nm(ch.a)} flip a crate of salvage that wasn't exactly yours. Rent's paid. Both of you.`;
      break;
    case 'plea_refuse':
      shiftPlayerRel(W, ch.a, -5, -4);
      msg = `${nm(ch.a)} nods like they expected it, and walks back out into the drip.`;
      break;
    case 'rift_seal':
      W.district.riftLevel = simClamp(W.district.riftLevel - 16, 0, 100);
      p.rep.occult = simClamp(p.rep.occult + 12, -100, 100);
      p.stats.wit = simClamp(p.stats.wit + 3, 0, 100);
      shiftPlayerRel(W, 'ghost', 12, 12);
      msg = 'You hold the chalk while Ghost does the math. It closes. He wants you to tell everyone how calm he was.';
      break;
    case 'rift_wake':
      W.district.podQuota = simClamp(W.district.podQuota - 8, 0, 100);
      p.rep.rebel = simClamp(p.rep.rebel + 14, -100, 100);
      p.heat = simClamp(p.heat + 8, 0, 100);
      shiftPlayerRel(W, 'sera', 10, 10);
      msg = 'Two pods on Tier 4 pop open. Two people sit up and ask what year it is. You tell them. They take it okay.';
      break;
    case 'rift_harvest':
      p.credits += 130;
      p.heat = simClamp(p.heat + 10, 0, 100);
      shiftPlayerRel(W, 'null', 10, 8);
      msg = 'You catch what leaks out in a ration tin. Marrow will buy it. You don\'t ask what for.';
      break;
    case 'corp_snitch':
      p.credits += 160;
      p.rep.corp = simClamp(p.rep.corp + 16, -100, 100);
      p.rep.crime = simClamp(p.rep.crime - 18, -100, 100);
      p.compliance = simClamp(p.compliance + 12, 0, 100);
      shiftPlayerRel(W, 'linda', 16, 12);
      shiftPlayerRel(W, 'kiki', -22, -20);
      GBD.deed(W, 'snitch');
      msg = 'You give her two names. She writes them down in very neat handwriting. "Thank you. It\'s fine."';
      break;
    case 'corp_deal':
      p.credits += 80;
      p.rep.corp = simClamp(p.rep.corp + 10, -100, 100);
      p.rep.union = simClamp(p.rep.union + 10, -100, 100);
      W.district.rationSupply = simClamp(W.district.rationSupply + 10, 10, 100);
      msg = 'You talk her into a ration pilot with the Guild instead. She says no twice and then says "fine." It\'s a yes.';
      break;
    case 'corp_refuse':
      p.stats.nerve = simClamp(p.stats.nerve + 3, 0, 100);
      p.rep.rebel = simClamp(p.rep.rebel + 6, -100, 100);
      shiftPlayerRel(W, 'linda', -6, -4);
      msg = 'You keep your neighbors\' names to yourself. She nods, like that was also useful.';
      break;
    case 'convoy_help':
      p.credits += 110;
      addItem(W, 'gordita_pack', 1);
      p.heat = simClamp(p.heat + 8, 0, 100);
      p.rep.crime = simClamp(p.rep.crime + 10, -100, 100);
      shiftPlayerRel(W, 'kiki', 14, 14);
      msg = 'You get the last crate under the tarp as the sirens go by. Kiki throws you a gordita without looking.';
      break;
    case 'convoy_buy':
      p.credits -= 45;
      addItem(W, 'gordita_pack', 2);
      addItem(W, 'leno_vhs', 1);
      shiftPlayerRel(W, 'kiki', 8, 6);
      msg = 'Two gordita packs and a VHS tape she says is "a classic." It\'s a talk show. It\'s a classic.';
      break;
    case 'convoy_rat':
      p.credits += 120;
      p.rep.corp = simClamp(p.rep.corp + 12, -100, 100);
      p.compliance = simClamp(p.compliance + 10, 0, 100);
      shiftPlayerRel(W, 'kiki', -28, -25);
      if (W.npcs.kiki) W.npcs.kiki.heat = simClamp(W.npcs.kiki.heat + 25, 0, 100);
      GBD.deed(W, 'snitch');
      msg = 'You call it in. Kiki gets away. Kiki also saw you on the phone.';
      break;
    default:
      msg = 'You slip back into the steam.';
  }

  pushWire(W, msg, 'event', p.loc);
  updatePlayerCareer(W);
  return { ok: true, msg, startCombat };
}

// ---- Time Advancement Core ----
function advanceSlot(W, opts = {}) {
  W.slot++;
  if (W.slot >= _SLOTS.length) {
    W.slot = 0;
    W.day++;
    endOfDaySettlement(W);
  }
  tickNPCs(W);
  if (W.slot === 3 && !W.player.ended && GBD.showDue(W)) GBD.buildShow(W);
  if (!opts.skipEvent) rollEmergentEvent(W);
  return { day: W.day, slot: W.slot, event: W.pendingEvent };
}

function travelTo(W, locId) {
  if (!_LOC_MAP[locId]) return { ok: false, msg: 'Unknown district.' };
  if (W.player.jailedDays > 0) return { ok: false, msg: 'Cannot travel while in Spire holding.' };
  if (W.player.loc === locId) return { ok: true, msg: `Already in ${_LOC_MAP[locId].name}.` };
  if (GBW.cityOf(locId) !== GBW.cityOf(W.player.loc)) return { ok: false, msg: 'That\'s in the other city. Take the road.' };
  W.player.loc = locId;
  // Moving across the district takes 1 slot so the whole city moves around you!
  advanceSlot(W);
  return { ok: true, msg: `Arrived at ${_LOC_MAP[locId].name}.` };
}

// ---- Multi-Axis Life & District Endings (Princess Maker 2 + Lunatic Dawn II!) ----
// What each one needs, and the job you pull to get it, live in gbmore2.js (GBM.reqs / GBM.begin).
function eligibleEndings(W) { return GBM.eligible(W); }

function evaluateBestEnding(W) {
  const p = W.player;
  if (p.debt >= 500 && p.stress >= 85) return _ENDING_MAP.pod_sedated;
  return _ENDING_MAP.survivor;
}

function sealEnding(W, endingId) {
  const e = _ENDING_MAP[endingId] || _ENDING_MAP.survivor;
  W.player.ended = true;
  W.player.endingId = e.id;
  pushWire(W, `CHRONICLE SEALED: ${e.title}`, 'system');
  return e;
}

// ---- Serialization (Save / Load) ----
function serializeWorld(W) {
  return JSON.stringify(W);
}

function deserializeWorld(raw) {
  const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!obj || !obj.player || !obj.npcs) return null;
  GBD.ensure(obj);
  // Older saves could pile up couples; keep each person's strongest one that's allowed.
  const taken = new Set([obj.player.lover]);
  for (const [k, r] of Object.entries(obj.rel).filter(([, r]) => r.tag === 'LOVER').sort((x, y) => y[1].aff - x[1].aff)) {
    const [x, y] = k.split(':');
    if (taken.has(x) || taken.has(y) || !_CITIZEN_MAP[x] || !_CITIZEN_MAP[y] || !ageOk(x, y)) r.tag = tagFromRel(r.aff, r.trust, 0, null);
    else { taken.add(x); taken.add(y); }
  }
  updatePlayerCareer(obj);
  return obj;
}

if (typeof module !== 'undefined') {
  module.exports = {
    createWorld, simRng, simInt, simPick, simClamp, relKey, dateLabel, shortDate,
    pushWire, pushRumor, getRel, shiftRel, shiftPlayerRel, shiftFactionInfluence,
    effStats, playerCombatStats, addItem, removeItem, hasItem, hasContraband,
    computeCareer, updatePlayerCareer, citizensAt, jailedCitizens, npcRelationsFor,
    npcGreeting, itemPrice, refreshBoard, acceptContract, resolveContract,
    canDoActivity, executeActivity, runScheduleDay, socialAction,
    buyItem, sellItem, useOrEquipItem, upgradeHousing, payDebt,
    tickNPCs, endOfDaySettlement, rollEmergentEvent, resolveEventChoice,
    advanceSlot, travelTo, eligibleEndings, evaluateBestEnding, sealEnding,
    serializeWorld, deserializeWorld,
  };
}
