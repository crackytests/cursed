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

function shiftRel(W, a, b, dAff, dTrust = 0, forceTag = null) {
  const r = getRel(W, a, b);
  r.aff = simClamp(r.aff + dAff, -100, 100);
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

  // Instantiate all 16 autonomous inhabitants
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
  pushRumor(W, 'Kiki Baja is running hot Taco-Hut Gorditas through the Sluice after dark.', 'kiki', 1, 'crime', ['kiki', 'niko', 'tama', 'carl'], true);
  pushRumor(W, 'Commissioner Linda-09 wants District 09 Pod-Enrollment up to 80% before winter.', 'linda', -1, 'corp', ['linda', 'hector', 'gant', 'sera'], true);
  pushRumor(W, 'Foreman Kuroda and the Foundry crew are quietly stockpiling wrenches for a strike.', 'kuroda', 1, 'union', ['kuroda', 'mina', 'tama', 'yoko'], false);
  pushRumor(W, 'Static from Original Face\'s vault is bleeding into Upper Spire elevator speakers.', 'face', 1, 'rebel', ['face', 'ghost', 'sera', 'null'], false);

  pushWire(W, 'JAN 01, 2039: Shift sirens wail across District 09. Another day beneath GateBox Mega City One.', 'system');
  pushWire(W, 'Oba-chan Tama fires up the Buried Mall noodle burners while Spire drones sweep the upper grates.', 'life', 'mall');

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
  if (npc.injuredDays > 0) return 'Still sore from that scrap in the tunnel... Marrow charged me forty credits for stitches.';
  const pr = npc.pRel;
  if (pr.tag === 'LOVER') return def.lines.lover;
  if (pr.aff <= -30) return def.lines.rival;
  if (pr.aff >= 50) return def.lines.ally;
  if (pr.aff >= 18) return def.lines.warm;
  return def.lines.stranger;
}

function itemPrice(W, itemId, locId, selling = false) {
  const it = _ITEM_MAP[itemId]; if (!it) return 0;
  let mod = (W.district.locState[locId] && W.district.locState[locId].priceMod) || 1.0;
  if ((it.kind === 'food' || it.id === 'gordita_pack') && W.district.rationSupply < 45) mod *= 1.25;
  if (it.illegal && W.district.lockdownDays > 0) mod *= 1.3;
  const charmDisc = 1 - Math.min(0.18, effStats(W).charm * 0.002);
  const buyP = Math.max(5, Math.round(it.price * mod * charmDisc));
  return selling ? Math.max(3, Math.round(buyP * 0.58)) : buyP;
}

// ---- Dynamic Lunatic Dawn II Contract Generator ----
function refreshBoard(W) {
  const pool = [];
  const allNpcs = Object.values(W.npcs).filter(n => n.jailedDays === 0);
  const debtors = allNpcs.filter(n => n.debt >= 45 || n.credits < 90);
  const hotNpcs = allNpcs.filter(n => n.heat >= 22);
  const needers = allNpcs.filter(n => n.id !== 'linda');

  // 1. Smuggle / Delivery contract (Kiki or Tama or Face)
  const sender1 = W.npcs.kiki.jailedDays === 0 ? W.npcs.kiki : W.npcs.tama;
  const recv1 = simPick(W, [W.npcs.face, W.npcs.tama, W.npcs.carl, W.npcs.marrow].filter(x => x.id !== sender1.id));
  pool.push({
    id: 'c' + (++W.contractSeq), kind: 'deliver', faction: 'crime',
    giverId: sender1.id, targetId: recv1.id, loc: recv1.loc,
    title: `Hot Parcel for ${recv1.short}`,
    desc: `${sender1.short} needs an unmarked thermal crate slipped to ${recv1.name} without alerting Spire patrols.`,
    pay: 95 + simInt(W, 45), repGain: 8, heatGain: 6, expiresDay: W.day + 6,
  });

  // 2. Debt Collection / Shakedown (Vex or Hector)
  if (debtors.length) {
    const tgt = simPick(W, debtors);
    const giver = simRng(W) < 0.55 ? W.npcs.vex : W.npcs.hector;
    if (tgt.id !== giver.id) {
      pool.push({
        id: 'c' + (++W.contractSeq), kind: 'collect', faction: giver.faction,
        giverId: giver.id, targetId: tgt.id, loc: tgt.loc,
        title: `Collect Ledger from ${tgt.short}`,
        desc: `${giver.short} says ${tgt.name} owes ${Math.max(40, tgt.debt)} Cr. Persuade, settle, or collect by muscle.`,
        pay: 110 + simInt(W, 50), repGain: 9, heatGain: giver.faction === 'crime' ? 7 : -2, expiresDay: W.day + 6,
      });
    }
  }

  // 3. Compliance Investigation / Audit (Linda-09 or Officer Gant)
  if (hotNpcs.length) {
    const suspect = simPick(W, hotNpcs);
    const giver = simRng(W) < 0.6 ? W.npcs.linda : W.npcs.gant;
    pool.push({
      id: 'c' + (++W.contractSeq), kind: 'audit', faction: 'corp',
      giverId: giver.id, targetId: suspect.id, loc: suspect.loc,
      title: `Compliance Audit: ${suspect.short}`,
      desc: `${giver.short} wants field verification on ${suspect.name}'s street heat (${suspect.heat}) at ${_LOC_MAP[suspect.loc].short}.`,
      pay: 120 + simInt(W, 55), repGain: 10, heatGain: -6, expiresDay: W.day + 6,
    });
  }

  // 4. Revolutionary Agitation / Union Defense (Sera or Kuroda)
  const rGiver = simRng(W) < 0.5 ? W.npcs.sera : W.npcs.kuroda;
  const rLoc = simPick(W, ['foundry', 'mall', 'pods']);
  pool.push({
    id: 'c' + (++W.contractSeq), kind: 'rally', faction: rGiver.faction,
    giverId: rGiver.id, targetId: null, loc: rLoc,
    title: rGiver.faction === 'rebel' ? `Drop Flyers at ${_LOC_MAP[rLoc].short}` : `Union Watch at ${_LOC_MAP[rLoc].short}`,
    desc: `${rGiver.short} asks you to hold the floor and rally workers at ${_LOC_MAP[rLoc].name}.`,
    pay: 85 + simInt(W, 40), repGain: 10, heatGain: rGiver.faction === 'rebel' ? 6 : 1, expiresDay: W.day + 6,
  });

  // 5. High-Stakes Pod/Conduit Splicing Heist (Niko or Dr. Marrow or Ghost)
  const hGiver = simPick(W, [W.npcs.niko, W.npcs.marrow, W.npcs.ghost]);
  const hLoc = hGiver.id === 'ghost' ? 'vault' : 'pods';
  pool.push({
    id: 'c' + (++W.contractSeq), kind: 'splice', faction: hGiver.faction,
    giverId: hGiver.id, targetId: null, loc: hLoc,
    title: hGiver.id === 'ghost' ? 'Recalibrate Red-Rift Sigil' : 'Tap Middle Layer Pod-Node',
    desc: `${hGiver.short} needs skilled Chrome/Wit hands inside ${_LOC_MAP[hLoc].name}. High risk, strong payout.`,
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
      desc: `${fTgt.name} is craving ${wIt.name}. Deliver one in person for credits and major Affinity.`,
      pay: Math.round(wIt.price * 1.65) + 35, repGain: 6, heatGain: 0, expiresDay: W.day + 7,
    });
  }

  W.board = pool.slice(0, 6);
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

  // Skill check for risky splice / rally / collect
  let success = true;
  let note = '';
  if (c.kind === 'favor') {
    removeItem(W, c.itemId, 1);
    shiftPlayerRel(W, c.targetId, 20, 14);
    note = `${tgt.short} lights up seeing ${_ITEM_MAP[c.itemId].short}!`;
  } else if (c.kind === 'deliver') {
    const roll = s.nerve + simInt(W, 35);
    if (W.district.lockdownDays > 0 && roll < 38) {
      p.heat = simClamp(p.heat + 10, 0, 100);
      note = `Spire patrol spotted the handoff! Still delivered to ${tgt.short}, +10 Heat.`;
    } else {
      shiftPlayerRel(W, tgt.id, 10, 8);
      note = `Clean handoff to ${tgt.short} in ${_LOC_MAP[p.loc].short}.`;
    }
  } else if (c.kind === 'collect') {
    if (method === 'muscle') {
      if (s.grit + s.nerve + simInt(W, 25) >= tgt.stats.grit + 20) {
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
      if (s.charm + s.wit + simInt(W, 30) >= 36) {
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
    const score = s.charm + s.wit + simInt(W, 30);
    W.district.unrest = simClamp(W.district.unrest + (c.faction === 'rebel' ? 7 : 3), 0, 100);
    shiftFactionInfluence(W, c.faction, 3);
    note = score >= 45
      ? `Your voice carried across ${_LOC_MAP[p.loc].short}! Crowd morale surged.`
      : `You passed out leaflets before patrols arrived.`;
  } else if (c.kind === 'splice') {
    const score = s.chrome + s.wit + simInt(W, 30);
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
  p.credits += c.pay;
  p.completedContracts++;
  p.rep[c.faction] = simClamp((p.rep[c.faction] || 0) + c.repGain, -100, 100);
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
  if (a.pay < 0 && p.credits < -a.pay) return { ok: false, reason: `Need ${-a.pay} Cr` };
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
    if (cn && cn.jailedDays === 0 && cn.injuredDays === 0) crewBonus += 6;
  }

  const payDelta = a.pay + (a.pay > 0 ? bonusPay + crewBonus : 0);
  p.credits = Math.max(0, p.credits + payDelta);
  const stressDelta = a.stress + (p.stress > 75 && a.stress > 0 ? 4 : 0);
  p.stress = simClamp(p.stress + stressDelta, 0, 100);
  p.hp = simClamp(p.hp + (a.hp || 0), 5, p.maxHp);
  p.heat = simClamp(p.heat + (a.heat || 0), 0, 100);
  p.compliance = simClamp(p.compliance + (a.compliance || 0), 0, 100);

  const statDeltas = {};
  for (const [k, v] of Object.entries(a.stats || {})) {
    const mult = p.stress >= 85 ? 0.5 : 1;
    const d = Math.max(1, Math.round(v * mult));
    p.stats[k] = simClamp((p.stats[k] || 0) + d, 0, 100);
    statDeltas[k] = d;
  }
  for (const [f, v] of Object.entries(a.rep || {})) {
    p.rep[f] = simClamp((p.rep[f] || 0) + v, -100, 100);
    if (v > 0) shiftFactionInfluence(W, f, 0.5);
  }

  // Affect District metrics realistically
  if (actId === 'job_foundry') W.district.rationSupply = simClamp(W.district.rationSupply + 2, 10, 100);
  if (actId === 'job_smuggle') W.district.rationSupply = simClamp(W.district.rationSupply + 1, 10, 100);
  if (actId === 'job_pamphlet') W.district.unrest = simClamp(W.district.unrest + 3, 0, 100);
  if (actId === 'job_audit') W.district.unrest = simClamp(W.district.unrest - 2, 0, 100);
  if (actId === 'job_pod') W.district.podQuota = simClamp(W.district.podQuota + 2, 0, 100);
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
  const chosenId = chk.ok ? actId : 'rest_bunk';
  const r1 = executeActivity(W, chosenId, { silent: true, noAdvance: true });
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

  if (verb === 'chat') {
    const facBonus = (p.rep[n.faction] || 0) >= 20 ? 4 : (p.rep[n.faction] || 0) <= -20 ? -3 : 0;
    const gain = Math.max(2, 4 + Math.floor(s.charm / 15) + facBonus + (n.pRel.talkedToday ? -3 : 2));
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
    if (p.credits < 55) return { ok: false, msg: 'Need 55 Cr to bribe.' };
    p.credits -= 55;
    n.credits += 55;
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
    const power = s.grit + s.nerve + simInt(W, 25);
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
    shiftPlayerRel(W, npcId, 6, 8);
    pushWire(W, `${n.short} joined ${p.name}'s Undercity crew!`, 'player', p.loc);
    return { ok: true, msg: `${n.short} joined your crew! (+6 job bonus & fights beside you!)` };
  }

  if (verb === 'romance') {
    if (n.pRel.aff < 58) return { ok: false, msg: `Build Affinity to 58+ first (${n.short} is at ${n.pRel.aff}).` };
    if (p.lover && p.lover !== npcId && W.npcs[p.lover]) {
      const ex = W.npcs[p.lover];
      shiftPlayerRel(W, ex.id, -35, -30, 0, 'RIVAL');
      pushRumor(W, `${p.name} broke ${ex.short}'s heart for ${n.short}!`, npcId, -1, n.faction, [ex.id, npcId], true);
    }
    p.lover = npcId;
    shiftPlayerRel(W, npcId, 16, 18, 0, 'LOVER');
    p.stress = simClamp(p.stress - 22, 0, 100);
    p.morale = simClamp(p.morale + 18, 0, 100);
    pushWire(W, `You and ${n.short} became partners in the neon shadows of District 09.`, 'romance', p.loc);
    return { ok: true, msg: `${n.short}: "${def.lines.lover}" (Partner Bond Formed!)` };
  }

  if (verb === 'bail') {
    if (n.jailedDays <= 0) return { ok: false, msg: `${n.short} is not in holding.` };
    if (p.credits < 110) return { ok: false, msg: 'Need 110 Cr for Spire bail.' };
    p.credits -= 110;
    n.jailedDays = 0;
    n.heat = Math.max(0, n.heat - 20);
    n.loc = n.home;
    shiftPlayerRel(W, npcId, 28, 25);
    pushWire(W, `You posted 110 Cr bail to spring ${n.short} from Spire holding!`, 'player', 'spire');
    return { ok: true, msg: `Bailed ${n.short} out of holding! (+28 Affinity, +25 Trust)` };
  }

  if (verb === 'confront') {
    shiftPlayerRel(W, npcId, -20, -15);
    return { ok: true, startCombat: npcId, msg: `You step into ${n.short}'s path — fight starts!` };
  }

  return { ok: false, msg: 'Unknown social verb.' };
}

// ---- Shopping, Equipping, Using Items, Housing & Debt ----
function buyItem(W, itemId) {
  const it = _ITEM_MAP[itemId]; if (!it) return { ok: false, msg: 'Unknown item.' };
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
  if (it.kind === 'weapon' || it.kind === 'armor' || it.kind === 'augment') {
    const prev = p.equip[it.kind];
    removeItem(W, itemId, 1);
    if (prev) addItem(W, prev, 1);
    p.equip[it.kind] = itemId;
    return { ok: true, msg: `Equipped ${it.name}.` };
  }
  removeItem(W, itemId, 1);
  if (it.hp) p.hp = simClamp(p.hp + it.hp, 1, p.maxHp);
  if (it.stress) p.stress = simClamp(p.stress + it.stress, 0, 100);
  if (it.heatClear) p.heat = simClamp(p.heat - it.heatClear, 0, 100);
  return { ok: true, msg: `Used ${it.name}.${it.heatClear ? ' -' + it.heatClear + ' Heat!' : ''}` };
}

function upgradeHousing(W, homeId) {
  const h = _HOUSING_MAP[homeId]; if (!h) return { ok: false, msg: 'Unknown lease.' };
  const p = W.player;
  if (p.home === homeId) return { ok: false, msg: 'Already living here.' };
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
    if (n.injuredDays > 0) {
      n.loc = 'clinic';
      n.mood = 'INJURED';
      n.activity = `Recovering in Ripper-Ward (${n.injuredDays}d)`;
      byLoc.clinic.push(n);
      continue;
    }

    let targetLoc = def.schedule[W.slot] || n.work;
    let act = 'Going about daily routine';

    if (n.id === 'face') {
      targetLoc = 'vault';
      act = 'Broadcasting pirate telemetry';
    } else if (n.stress >= 72) {
      targetLoc = n.credits >= 25 ? 'mall' : n.home;
      n.stress = simClamp(n.stress - 22, 0, 100);
      if (targetLoc === 'mall') n.credits = Math.max(0, n.credits - 18);
      act = targetLoc === 'mall' ? 'Unwinding over hot noodles' : 'Catching restless sleep';
    } else if (n.credits < 40 && n.stats.sin >= 30 && simRng(W) < 0.55) {
      targetLoc = simPick(W, ['mall', 'baja', 'foundry']);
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
          null: 'Listening to pipes',
        };
        act = workVerb[n.id] || 'Working local shift';
      } else if (r < 0.78) {
        // Social pull toward a friend, lover, or rival
        const rels = npcRelationsFor(W, n.id);
        const pickR = rels.length ? simPick(W, rels.slice(0, 4)) : null;
        if (pickR && W.npcs[pickR.id] && W.npcs[pickR.id].jailedDays === 0) {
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
    if ((a.id === 'gant' || a.id === 'linda') && b.heat >= 48 && b.faction !== 'corp') {
      const caught = simRng(W) < (W.district.lockdownDays > 0 ? 0.65 : 0.35);
      if (caught) {
        b.jailedDays = 3;
        b.loc = 'spire';
        b.heat = Math.max(10, b.heat - 25);
        shiftRel(W, a.id, b.id, -22, -18);
        W.district.unrest = simClamp(W.district.unrest + 5, 0, 100);
        shiftFactionInfluence(W, 'corp', 2);
        pushWire(W, `${a.short} arrested ${b.short} in ${_LOC_MAP[lid].short} for contraband violations!`, 'corp', lid);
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
        pushWire(W, `${a.short} cornered ${b.short} in ${_LOC_MAP[lid].short} and took ${loot} Cr!`, 'crime', lid);
        pushRumor(W, `${a.short} roughed up ${b.short} in ${_LOC_MAP[lid].short}.`, a.id, -1, 'crime', [a.id, b.id], W.player.loc === lid);
      } else {
        a.stress = simClamp(a.stress + 12, 0, 100);
        b.morale = simClamp(b.morale + 10, 0, 100);
        shiftRel(W, a.id, b.id, -12, -8);
        pushWire(W, `${b.short} fought off ${a.short}'s ambush in ${_LOC_MAP[lid].short}!`, 'life', lid);
      }
      continue;
    }

    // Case C: Mutual Loan between Friends
    if (rel.aff >= 30 && a.credits >= 180 && b.credits < 55) {
      a.credits -= 50;
      b.credits += 50;
      b.stress = simClamp(b.stress - 12, 0, 100);
      shiftRel(W, a.id, b.id, 10, 12);
      pushWire(W, `${a.short} fronted ${b.short} 50 Cr to cover capsule rent.`, 'life', lid);
      continue;
    }

    // Case D: Faction Recruitment / Ideological Shift!
    if (a.faction !== b.faction && rel.aff >= 42 && (a.id === 'sera' || a.id === 'linda' || a.id === 'vex' || a.id === 'kuroda' || a.id === 'null') && (b.id === 'mina' || b.id === 'carl' || b.id === 'hector' || b.id === 'gant') && simRng(W) < 0.14) {
      const oldFac = b.faction;
      b.faction = a.faction;
      shiftFactionInfluence(W, a.faction, 3);
      shiftRel(W, a.id, b.id, 14, 15, 'ALLY');
      pushWire(W, `SHIFT: ${a.short} convinced ${b.short} to defect from ${_FACTIONS[oldFac].short} to ${_FACTIONS[a.faction].short}!`, a.faction, lid);
      pushRumor(W, `${b.short} switched sides and joined ${_FACTIONS[a.faction].name}!`, b.id, 1, a.faction, [a.id, b.id], W.player.loc === lid);
      continue;
    }

    // Case E: Romance Formation!
    if (rel.aff >= 62 && rel.tag !== 'LOVER' && a.id !== 'face' && b.id !== 'face' && a.id !== 'tama' && b.id !== 'tama' && simRng(W) < 0.18) {
      shiftRel(W, a.id, b.id, 12, 14, 'LOVER');
      a.morale = simClamp(a.morale + 18, 0, 100);
      b.morale = simClamp(b.morale + 18, 0, 100);
      pushWire(W, `ROMANCE: ${a.short} and ${b.short} were spotted together under the ${_LOC_MAP[lid].short} lanterns.`, 'romance', lid);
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
    if (n.ambitionProg >= 100 && n.jailedDays === 0) {
      n.ambitionProg = 15;
      n.ambitionDone = true;
      n.ambitionCount++;
      const def = _CITIZEN_MAP[n.id];
      shiftFactionInfluence(W, n.faction, 5);
      if (n.id === 'kiki') {
        W.district.rationSupply = simClamp(W.district.rationSupply + 18, 10, 100);
        n.credits += 180;
        pushWire(W, `MILESTONE: Kiki Baja smashed a fresh Taco-Hut convoy through the Sluice! Rations surge.`, 'crime', 'baja');
        pushRumor(W, 'Kiki Baja flooded the Undercity with cheap Gorditas and Baja Blast!', 'kiki', 1, 'crime', ['kiki', 'tama', 'carl'], true);
      } else if (n.id === 'linda') {
        W.district.podQuota = simClamp(W.district.podQuota + 14, 0, 100);
        W.district.lockdownDays = Math.max(W.district.lockdownDays, 3);
        pushWire(W, `MILESTONE: Commissioner Linda-09 imposed a 3-day Compliance Lockdown & raised Pod Quotas!`, 'corp', 'spire');
        pushRumor(W, 'Linda-09 ordered riot sweeps across the Buried Mall.', 'linda', -1, 'corp', ['linda', 'gant', 'hector'], true);
      } else if (n.id === 'kuroda') {
        W.district.unrest = simClamp(W.district.unrest + 14, 0, 100);
        W.district.rationSupply = simClamp(W.district.rationSupply - 10, 10, 100);
        pushWire(W, `MILESTONE: Foreman Kuroda pulled a Foundry slow-down strike demanding living wages!`, 'union', 'foundry');
        pushRumor(W, 'Kuroda halted the Foundry canning belt until GateBox negotiates.', 'kuroda', 1, 'union', ['kuroda', 'mina', 'tama'], true);
      } else if (n.id === 'sera' || n.id === 'face') {
        W.district.unrest = simClamp(W.district.unrest + 15, 0, 100);
        W.district.podQuota = simClamp(W.district.podQuota - 10, 0, 100);
        pushWire(W, `MILESTONE: ${n.short} hijacked the Spire loudspeakers with an uncensored Free-Sump broadcast!`, 'rebel', 'vault');
        pushRumor(W, `${n.short}'s pirate broadcast woke up half of District 09!`, n.id, 1, 'rebel', ['sera', 'face', 'ghost'], true);
      } else if (n.id === 'vex') {
        n.credits += 220;
        W.district.locState.mall.priceMod = 1.15;
        pushWire(W, `MILESTONE: Vex's Rust-Claws seized toll rights on the Buried Mall escalators!`, 'crime', 'mall');
        pushRumor(W, 'Vex is charging every stall in the Buried Mall extra protection money.', 'vex', -1, 'crime', ['vex', 'tama', 'gant'], true);
      } else if (n.id === 'null' || n.id === 'ghost') {
        const d = n.id === 'null' ? 16 : -14;
        W.district.riftLevel = simClamp(W.district.riftLevel + d, 0, 100);
        pushWire(W, `MILESTONE: ${n.short} ${n.id === 'null' ? 'pried open a crimson tremor in' : 're-stabilized the chalk geometry of'} the Red Conduit!`, 'occult', 'vault');
      } else {
        n.credits += 120;
        n.morale = simClamp(n.morale + 20, 0, 100);
        pushWire(W, `MILESTONE: ${n.name} achieved "${def.ambition.title}"!`, n.faction, n.loc);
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
      p.loc = 'tenement';
      pushWire(W, 'Released from Spire holding back to the Capsule Stacks.', 'corp');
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
      pushWire(W, `WEEKLY RENT PAID: -${rent} Cr for ${h.name}.`, 'system');
    } else {
      const shortfall = rent - p.credits;
      p.credits = 0;
      p.debt += shortfall + 15;
      p.missedRentWeeks++;
      p.stress = simClamp(p.stress + 14, 0, 100);
      p.compliance = simClamp(p.compliance - 6, 0, 100);
      pushWire(W, `RENT MISSED! Short ${shortfall} Cr (+15 late fee added to Debt: ${p.debt} Cr).`, 'crime');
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
    p.loc = 'clinic';
    pushWire(W, `BURNOUT COLLAPSE! Dr. Marrow patched you up (-${fee} Cr). Rest before Spire pods claim you!`, 'crime', 'clinic');
  }
}

// ---- Emergent AI Story Director (synthesizes unscripted drama from live sim state!) ----
function rollEmergentEvent(W) {
  if (W.pendingEvent || W.pendingCombat || W.player.jailedDays > 0) return null;
  const p = W.player;
  const here = citizensAt(W, p.loc);

  // Priority 1: Foreclosure / Sedation Crisis (Bad Ending risk if deeply indebted & stressed!)
  if ((p.debt >= 520 && p.missedRentWeeks >= 3) || (p.stress >= 92 && p.debt >= 320)) {
    W.pendingEvent = {
      id: 'ev_pod_collector', title: 'GATEBOX CARE FORECLOSURE', cg: 'bg_pods',
      speaker: 'linda',
      body: `Compliance attendants wait outside your door with a glowing sleeping-pod transfer voucher. Your debt sits at ${p.debt} Cr and your vitals show severe exhaustion. "Let GateBox take care of everything, ${p.name}."`,
      choices: [
        { label: 'Resist & Run into the Alleys (+15 Heat, -15 HP)', effect: 'foreclose_run' },
        { label: 'Pay Emergency 150 Cr Extension', reqCredits: 150, effect: 'foreclose_pay' },
        { label: 'Surrender to the Middle Layer Pod (Ending)', effect: 'foreclose_pod' },
      ],
    };
    return W.pendingEvent;
  }

  // Priority 2: Year-End Legacy Check (Day >= 336, if not yet in endless mode)
  if (W.day >= _YEAR_DAYS && !p.ended && !p.endless) {
    const best = evaluateBestEnding(W);
    W.pendingEvent = {
      id: 'ev_year_end', title: 'NEW YEAR 2040 — DISTRICT RECKONING', cg: best.cg,
      speaker: 'face',
      body: `A full year in District 09 has turned. Original Face's CRT flickers across the basement pipes as the 2040 shift siren wails. Your current legacy points to: ${best.title}. Seal your chronicle now, or keep living free in endless sandbox mode?`,
      choices: [
        { label: `Seal Chronicle: ${best.title}`, effect: 'trigger_ending', endingId: best.id },
        { label: 'Keep Living in Endless Sandbox Mode', effect: 'go_endless' },
      ],
    };
    return W.pendingEvent;
  }

  // Priority 3: District Flashpoint — Ration Riot!
  if (W.district.unrest >= 68 && simRng(W) < 0.42) {
    const rebel = W.npcs.sera.jailedDays === 0 ? W.npcs.sera : W.npcs.kuroda;
    W.pendingEvent = {
      id: 'ev_riot', title: 'EMERGENT FLASHPOINT: BURIED MALL RIOT', cg: 'cg_riot',
      speaker: rebel.id, speaker2: 'gant',
      body: `Unrest hit ${W.district.unrest}%! Barrel fires roar beneath the Buried Mall escalators as ${rebel.name}'s workers lock shields against Officer Gant's riot line while sparks rain from overhead conduits.`,
      choices: [
        { label: `Stand behind ${rebel.short}'s Barricade (+14 Rebel, +12 Heat)`, effect: 'riot_rebel', a: rebel.id },
        { label: 'Help Officer Gant Restore Order (+14 Corp, +85 Cr)', effect: 'riot_corp' },
        { label: 'Loot Cracked Corporate Crates (+140 Cr, +10 Sin, +12 Heat)', effect: 'riot_loot' },
        { label: 'Pull Wounded Neighbors to Safety (+12 Union, +8 Aff Tama)', effect: 'riot_help' },
      ],
    };
    return W.pendingEvent;
  }

  // Priority 4: High-Heat Compliance Ambush!
  if ((p.heat >= 48 || (hasContraband(W) && W.district.lockdownDays > 0)) && p.loc !== 'tenement' && simRng(W) < 0.36) {
    const cop = W.npcs.gant.jailedDays === 0 ? W.npcs.gant : W.npcs.hector;
    W.pendingEvent = {
      id: 'ev_sweep', title: 'COMPLIANCE PATROL SWEEP', cg: 'bg_spire',
      speaker: cop.id,
      body: `Halogen beams pin you against a dripping girder. ${cop.name} steps through the steam scanning your resident chip. "Street Heat ${p.heat}. Empty your pockets or come quietly to Spire holding."`,
      choices: [
        { label: 'Slip a 75 Cr Bribe (-20 Heat)', reqCredits: 75, effect: 'sweep_bribe', a: cop.id },
        { label: 'Talk Your Way Out (Charm/Compliance Check)', effect: 'sweep_talk', a: cop.id },
        { label: 'Fight Through the Patrol! (Skirmish)', effect: 'sweep_fight', a: cop.id },
        { label: 'Submit to 2 Days Holding (-30 Heat, -45 Cr fine)', effect: 'sweep_jail', a: cop.id },
      ],
    };
    return W.pendingEvent;
  }

  // Priority 5: Emergent Overheard Street Clash between 2 REAL NPCs at your location!
  if (here.length >= 2 && simRng(W) < 0.34) {
    // Prefer a pair with strong rivalry or tension
    let pair = null;
    for (let i = 0; i < here.length && !pair; i++) {
      for (let j = i + 1; j < here.length && !pair; j++) {
        const r = getRel(W, here[i].id, here[j].id);
        if (r.aff <= -25) pair = [here[i], here[j]];
      }
    }
    if (pair) {
      const [a, b] = pair;
      W.pendingEvent = {
        id: 'ev_clash', title: `STREET DRAMA: ${a.short.toUpperCase()} vs ${b.short.toUpperCase()}`, cg: 'cg_alley',
        speaker: a.id, speaker2: b.id,
        body: `Sparks fly in ${_LOC_MAP[p.loc].name}! ${a.name} (${_FACTIONS[a.faction].short}) has ${b.name} (${_FACTIONS[b.faction].short}) backed against a rusted bulkhead over unpaid favors and turf.`,
        choices: [
          { label: `Back ${a.short} (+15 Aff ${a.short}, -14 Aff ${b.short})`, effect: 'clash_back', a: a.id, b: b.id },
          { label: `Defend ${b.short} (+15 Aff ${b.short}, -14 Aff ${a.short})`, effect: 'clash_back', a: b.id, b: a.id },
          { label: 'Mediate a Truce (Wit/Charm Check, +10 Both)', effect: 'clash_mediate', a: a.id, b: b.id },
          { label: 'Slip Past in the Steam (Stay Neutral)', effect: 'noop' },
        ],
      };
      return W.pendingEvent;
    }
  }

  // Priority 6: Rival Confrontation!
  const rivalHere = here.find(n => n.pRel.aff <= -42 && n.id !== 'face');
  if (rivalHere && simRng(W) < 0.35) {
    W.pendingEvent = {
      id: 'ev_rival', title: `GUTTER AMBUSH: ${rivalHere.name.toUpperCase()}`, cg: 'cg_alley',
      speaker: rivalHere.id,
      body: `${rivalHere.name} steps out from behind a venting coolant pipe, blocking your exit. "You thought I forgot what you pulled? Pay up or bleed right here."`,
      choices: [
        { label: 'Stand Your Ground & Fight! (Skirmish)', effect: 'rival_fight', a: rivalHere.id },
        { label: 'Pay 80 Cr Blood-Money (+16 Aff)', reqCredits: 80, effect: 'rival_pay', a: rivalHere.id },
        { label: 'Intimidate or Smooth-Talk Out', effect: 'rival_talk', a: rivalHere.id },
      ],
    };
    return W.pendingEvent;
  }

  // Priority 7: Desperate Neighbor / Opportunity Pitch (emerges from real NPC debt or high affinity!)
  const brokeHere = here.find(n => (n.credits < 60 || n.debt >= 55) && n.pRel.aff >= 5);
  if (brokeHere && simRng(W) < 0.28) {
    W.pendingEvent = {
      id: 'ev_plea', title: `${brokeHere.short.toUpperCase()}'S LATE-NIGHT PLEA`, cg: _LOC_MAP[p.loc].bg,
      speaker: brokeHere.id,
      body: `${brokeHere.name} catches your sleeve in the dim lamp-glow. "Rent hit hard — I'm down to ${brokeHere.credits} Cr with ${brokeHere.debt} Cr hanging over me. Spot me 60 credits till next week?"`,
      choices: [
        { label: 'Lend 60 Cr (+18 Aff, +20 Trust, Repays 75 Cr)', reqCredits: 60, effect: 'plea_lend', a: brokeHere.id },
        { label: 'Gift 60 Cr Free (+26 Aff, +10 Union)', reqCredits: 60, effect: 'plea_gift', a: brokeHere.id },
        { label: 'Offer Them a Shady Cut (+60 Cr Both, +8 Heat)', effect: 'plea_hustle', a: brokeHere.id },
        { label: 'Sorry, Tight on Cash Myself (-5 Aff)', effect: 'plea_refuse', a: brokeHere.id },
      ],
    };
    return W.pendingEvent;
  }

  // Priority 8: Midnight Smuggler Heist / Spire Opportunity / Pod Glitch
  if (simRng(W) < 0.16) {
    if (W.district.riftLevel >= 36 && (p.loc === 'vault' || p.loc === 'pods')) {
      W.pendingEvent = {
        id: 'ev_rift', title: 'RED-CONDUIT HARMONIC SURGE', cg: 'cg_awakening',
        speaker: 'ghost', speaker2: 'null',
        body: `Crimson static ripples across the wet concrete as the Red Curse bleeds upward into the Middle Layer pod lines. Spooky Ghost chalks frantic equations while Brother Null listens raptly.`,
        choices: [
          { label: 'Stabilize Chalk Grid with Ghost (+12 Occult, +10 Ghost)', effect: 'rift_seal' },
          { label: 'Tap the Surge to Wake Two Sleepers (+14 Rebel, -8 PodQuota)', effect: 'rift_wake' },
          { label: 'Harvest Spliced Pod-Data (+130 Cr, +10 Heat, +8 Null)', effect: 'rift_harvest' },
        ],
      };
      return W.pendingEvent;
    }
    if (p.rep.corp >= 28 && p.compliance >= 55 && p.loc === 'spire') {
      W.pendingEvent = {
        id: 'ev_corp_pitch', title: 'SPIRE EXECUTIVE BRIEFING', cg: 'cg_boardroom',
        speaker: 'linda',
        body: `Commissioner Linda-09 summons you behind the obsidian glass. "District 09 is noisy, ${p.name}. Give me the names of two active smugglers and your corporate dossier moves to the Executive Fast-Track."`,
        choices: [
          { label: 'Sell Out the Sluice Network (+160 Cr, +16 Corp, -18 Crime)', effect: 'corp_snitch' },
          { label: 'Negotiate a Fair-Ration Pilot (+10 Corp, +10 Union, +80 Cr)', effect: 'corp_deal' },
          { label: 'Decline Politely (+8 Nerve, +6 Rebel)', effect: 'corp_refuse' },
        ],
      };
      return W.pendingEvent;
    }
    if (p.loc === 'baja' && W.npcs.kiki.jailedDays === 0) {
      W.pendingEvent = {
        id: 'ev_convoy', title: 'MIDNIGHT TACO-HUT CONVOY', cg: 'cg_heist',
        speaker: 'kiki',
        body: `Headlights slice the fog outside the blast doors! Kiki Baja's armored van skids into the Sluice steaming with hot Gordita crates and Baja Blast drums — with Spire interceptor sirens distant behind her.`,
        choices: [
          { label: 'Help Unload & Hide the Cargo (+110 Cr, +12 Kiki, +1 Gordita)', effect: 'convoy_help' },
          { label: 'Buy Discount Hot Crates (-45 Cr -> 2 Gorditas + 1 VHS)', reqCredits: 45, effect: 'convoy_buy' },
          { label: 'Tip Off Compliance Quietly (+120 Cr, +12 Corp, -25 Kiki)', effect: 'convoy_rat' },
        ],
      };
      return W.pendingEvent;
    }
  }
  return null;
}

function resolveEventChoice(W, choiceIdx) {
  const ev = W.pendingEvent;
  if (!ev) return { ok: false, msg: 'No active event.' };
  const ch = ev.choices[choiceIdx];
  if (!ch) return { ok: false, msg: 'Invalid choice.' };
  const p = W.player;
  const s = effStats(W);
  if (ch.reqCredits && p.credits < ch.reqCredits) return { ok: false, msg: `Need ${ch.reqCredits} Cr.` };

  W.pendingEvent = null;
  let msg = 'Situation resolved.';
  let startCombat = null;

  switch (ch.effect) {
    case 'foreclose_run':
      p.heat = simClamp(p.heat + 15, 0, 100);
      p.hp = Math.max(15, p.hp - 15);
      p.missedRentWeeks = 1;
      msg = 'You bolted down the fire chute into the steam! (+15 Heat, -15 HP)';
      break;
    case 'foreclose_pay':
      p.credits -= 150;
      p.debt = Math.max(0, p.debt - 150);
      p.missedRentWeeks = 0;
      msg = 'Paid 150 Cr emergency debt relief. Foreclosure halted.';
      break;
    case 'foreclose_pod':
      sealEnding(W, 'pod_sedated');
      msg = 'You stepped into the warm chrysalis pod.';
      break;
    case 'trigger_ending':
      sealEnding(W, ch.endingId);
      msg = `Chronicle sealed: ${_ENDING_MAP[ch.endingId].title}`;
      break;
    case 'go_endless':
      p.endless = true;
      msg = 'Entered Endless Sandbox Mode — live as long as you wish in District 09!';
      break;
    case 'riot_rebel':
      p.rep.rebel = simClamp(p.rep.rebel + 14, -100, 100);
      p.rep.corp = simClamp(p.rep.corp - 12, -100, 100);
      p.heat = simClamp(p.heat + 12, 0, 100);
      shiftPlayerRel(W, ch.a, 16, 12);
      shiftFactionInfluence(W, 'rebel', 6);
      W.district.unrest = simClamp(W.district.unrest - 18, 10, 100);
      msg = 'You held the Mall barricade beside the workers! Rebel influence surged.';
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
      msg = 'Helped Officer Gant disperse the riot (+85 Cr, +14 Corp).';
      break;
    case 'riot_loot':
      p.credits += 140;
      p.stats.sin = simClamp(p.stats.sin + 10, 0, 100);
      p.heat = simClamp(p.heat + 12, 0, 100);
      p.rep.crime = simClamp(p.rep.crime + 10, -100, 100);
      W.district.unrest = simClamp(W.district.unrest - 12, 10, 100);
      msg = 'Cracked corporate ration lockboxes in the smoke (+140 Cr, +10 Sin).';
      break;
    case 'riot_help':
      p.rep.union = simClamp(p.rep.union + 12, -100, 100);
      shiftPlayerRel(W, 'tama', 10, 10);
      shiftPlayerRel(W, 'mina', 10, 10);
      W.district.unrest = simClamp(W.district.unrest - 16, 10, 100);
      msg = 'Pulled choked neighbors into Tama\'s back room (+12 Guild).';
      break;
    case 'sweep_bribe':
      p.credits -= 75;
      W.npcs[ch.a].credits += 75;
      p.heat = simClamp(p.heat - 20, 0, 100);
      msg = `${W.npcs[ch.a].short} pocketed 75 Cr and lowered the scanner (-20 Heat).`;
      break;
    case 'sweep_talk':
      if (s.charm + p.compliance * 0.4 + simInt(W, 25) >= 48) {
        p.heat = simClamp(p.heat - 10, 0, 100);
        msg = 'Calm poise worked — the patrol waved you through (-10 Heat).';
      } else {
        p.credits = Math.max(0, p.credits - 40);
        p.heat = simClamp(p.heat - 12, 0, 100);
        msg = 'They didn\'t buy it: 40 Cr compliance fine issued.';
      }
      break;
    case 'sweep_fight':
      startCombat = ch.a;
      p.heat = simClamp(p.heat + 15, 0, 100);
      msg = `Resisted arrest! Combat with ${W.npcs[ch.a].name}!`;
      break;
    case 'sweep_jail':
      p.credits = Math.max(0, p.credits - 45);
      p.heat = simClamp(p.heat - 30, 0, 100);
      p.jailedDays = 2;
      p.loc = 'spire';
      msg = 'Spent 2 days in Spire holding (-45 Cr fine, -30 Heat).';
      break;
    case 'clash_back':
      shiftPlayerRel(W, ch.a, 15, 12);
      shiftPlayerRel(W, ch.b, -14, -10);
      shiftRel(W, ch.a, ch.b, -10, -8);
      p.rep[W.npcs[ch.a].faction] = simClamp((p.rep[W.npcs[ch.a].faction] || 0) + 5, -100, 100);
      msg = `You sided with ${W.npcs[ch.a].short} against ${W.npcs[ch.b].short}!`;
      break;
    case 'clash_mediate':
      if (s.charm + s.wit + simInt(W, 25) >= 44) {
        shiftPlayerRel(W, ch.a, 10, 10);
        shiftPlayerRel(W, ch.b, 10, 10);
        shiftRel(W, ch.a, ch.b, 18, 12);
        msg = `Masterful mediation! ${W.npcs[ch.a].short} and ${W.npcs[ch.b].short} cooled off.`;
      } else {
        shiftPlayerRel(W, ch.a, -5, -4);
        shiftPlayerRel(W, ch.b, -5, -4);
        msg = 'Neither listened — both stormed off muttering at you.';
      }
      break;
    case 'rival_fight':
      startCombat = ch.a;
      msg = `You squared up against ${W.npcs[ch.a].name}!`;
      break;
    case 'rival_pay':
      p.credits -= 80;
      W.npcs[ch.a].credits += 80;
      shiftPlayerRel(W, ch.a, 18, 8);
      msg = `Paid 80 Cr to bury the hatchet with ${W.npcs[ch.a].short}.`;
      break;
    case 'rival_talk':
      if (s.nerve + s.charm + simInt(W, 25) >= W.npcs[ch.a].stats.nerve + 24) {
        shiftPlayerRel(W, ch.a, 8, 4, 12);
        msg = `You stared ${W.npcs[ch.a].short} down until they backed off into the fog.`;
      } else {
        startCombat = ch.a;
        msg = `${W.npcs[ch.a].short} laughed and lunged!`;
      }
      break;
    case 'plea_lend':
      p.credits -= 60;
      W.npcs[ch.a].credits += 60;
      W.npcs[ch.a].debt = Math.max(0, W.npcs[ch.a].debt - 40);
      W.npcs[ch.a].pRel.owedToPlayer += 75;
      shiftPlayerRel(W, ch.a, 18, 20);
      msg = `Lent 60 Cr to ${W.npcs[ch.a].short} (+18 Aff, +20 Trust).`;
      break;
    case 'plea_gift':
      p.credits -= 60;
      W.npcs[ch.a].credits += 60;
      W.npcs[ch.a].debt = Math.max(0, W.npcs[ch.a].debt - 50);
      shiftPlayerRel(W, ch.a, 26, 22);
      p.rep.union = simClamp(p.rep.union + 10, -100, 100);
      msg = `Gifted 60 Cr free to ${W.npcs[ch.a].short}! They won't forget this.`;
      break;
    case 'plea_hustle':
      p.credits += 60;
      W.npcs[ch.a].credits += 60;
      p.heat = simClamp(p.heat + 8, 0, 100);
      p.rep.crime = simClamp(p.rep.crime + 6, -100, 100);
      shiftPlayerRel(W, ch.a, 12, 10);
      msg = `You and ${W.npcs[ch.a].short} pulled a fast salvage flip (+60 Cr each, +8 Heat).`;
      break;
    case 'plea_refuse':
      shiftPlayerRel(W, ch.a, -5, -4);
      msg = `${W.npcs[ch.a].short} nodded grimly and walked back into the rain.`;
      break;
    case 'rift_seal':
      W.district.riftLevel = simClamp(W.district.riftLevel - 16, 0, 100);
      p.rep.occult = simClamp(p.rep.occult + 12, -100, 100);
      p.stats.wit = simClamp(p.stats.wit + 3, 0, 100);
      shiftPlayerRel(W, 'ghost', 12, 12);
      msg = 'Sealed the harmonic crack beside Spooky Ghost (+12 Conduit, +3 Wit).';
      break;
    case 'rift_wake':
      W.district.podQuota = simClamp(W.district.podQuota - 8, 0, 100);
      p.rep.rebel = simClamp(p.rep.rebel + 14, -100, 100);
      p.heat = simClamp(p.heat + 8, 0, 100);
      shiftPlayerRel(W, 'sera', 10, 10);
      msg = 'Rode the surge to pop two Middle Layer pods awake! (+14 Rebel)';
      break;
    case 'rift_harvest':
      p.credits += 130;
      p.heat = simClamp(p.heat + 10, 0, 100);
      shiftPlayerRel(W, 'null', 10, 8);
      msg = 'Siphoned stray neural-cycle tokens from the crimson arc (+130 Cr).';
      break;
    case 'corp_snitch':
      p.credits += 160;
      p.rep.corp = simClamp(p.rep.corp + 16, -100, 100);
      p.rep.crime = simClamp(p.rep.crime - 18, -100, 100);
      p.compliance = simClamp(p.compliance + 12, 0, 100);
      shiftPlayerRel(W, 'linda', 16, 12);
      shiftPlayerRel(W, 'kiki', -22, -20);
      msg = 'Handed Linda-09 the Sluice manifests (+160 Cr, +16 Corp).';
      break;
    case 'corp_deal':
      p.credits += 80;
      p.rep.corp = simClamp(p.rep.corp + 10, -100, 100);
      p.rep.union = simClamp(p.rep.union + 10, -100, 100);
      W.district.rationSupply = simClamp(W.district.rationSupply + 10, 10, 100);
      msg = 'Brokered a joint Guild-Spire ration charter (+80 Cr, +10 Corp/Guild).';
      break;
    case 'corp_refuse':
      p.stats.nerve = simClamp(p.stats.nerve + 3, 0, 100);
      p.rep.rebel = simClamp(p.rep.rebel + 6, -100, 100);
      shiftPlayerRel(W, 'linda', -6, -4);
      msg = 'You kept your neighbors\' names to yourself and walked out.';
      break;
    case 'convoy_help':
      p.credits += 110;
      addItem(W, 'gordita_pack', 1);
      p.heat = simClamp(p.heat + 8, 0, 100);
      p.rep.crime = simClamp(p.rep.crime + 10, -100, 100);
      shiftPlayerRel(W, 'kiki', 14, 14);
      msg = 'Stashed the hot cargo in time! (+110 Cr, +1 Gordita & Baja, +14 Kiki)';
      break;
    case 'convoy_buy':
      p.credits -= 45;
      addItem(W, 'gordita_pack', 2);
      addItem(W, 'leno_vhs', 1);
      shiftPlayerRel(W, 'kiki', 8, 6);
      msg = 'Snagged 2 Gordita Packs & a Banned Leno/Conan VHS for 45 Cr!';
      break;
    case 'convoy_rat':
      p.credits += 120;
      p.rep.corp = simClamp(p.rep.corp + 12, -100, 100);
      p.compliance = simClamp(p.compliance + 10, 0, 100);
      shiftPlayerRel(W, 'kiki', -28, -25);
      W.npcs.kiki.heat = simClamp(W.npcs.kiki.heat + 25, 0, 100);
      msg = 'Pinged Compliance on the convoy (+120 Cr, +12 Corp, Kiki is furious!).';
      break;
    default:
      msg = 'You slipped quietly back into the Undercity haze.';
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
  if (!opts.skipEvent) rollEmergentEvent(W);
  return { day: W.day, slot: W.slot, event: W.pendingEvent };
}

function travelTo(W, locId) {
  if (!_LOC_MAP[locId]) return { ok: false, msg: 'Unknown district.' };
  if (W.player.jailedDays > 0) return { ok: false, msg: 'Cannot travel while in Spire holding.' };
  if (W.player.loc === locId) return { ok: true, msg: `Already in ${_LOC_MAP[locId].name}.` };
  W.player.loc = locId;
  // Moving across the district takes 1 slot so the whole city moves around you!
  advanceSlot(W);
  return { ok: true, msg: `Arrived at ${_LOC_MAP[locId].name}.` };
}

// ---- Multi-Axis Life & District Endings (Princess Maker 2 + Lunatic Dawn II!) ----
function eligibleEndings(W) {
  const p = W.player;
  const s = effStats(W);
  const out = [];
  if (p.rep.crime >= 60 && p.credits >= 800 && s.sin >= 45) out.push('syndicate');
  if (p.rep.corp >= 65 && p.compliance >= 75 && p.credits >= 900) out.push('executive');
  const rebelAllies = Object.values(W.npcs).filter(n => n.faction === 'rebel' && n.pRel.aff >= 45).length;
  if (p.rep.rebel >= 65 && (W.district.unrest >= 55 || rebelAllies >= 2)) out.push('revolution');
  if (p.rep.union >= 60 && p.home !== 'capsule' && p.debt === 0 && p.heat < 30) out.push('guildmaster');
  if (p.rep.occult >= 60 && s.wit >= 55 && (W.npcs.ghost.pRel.aff >= 55 || W.npcs.face.pRel.aff >= 55)) out.push('conduit');
  if (W.npcs.kiki.pRel.aff >= 65 && p.credits >= 550 && s.nerve >= 45) out.push('border_runner');
  if (W.day >= _YEAR_DAYS) out.push('survivor');
  return out;
}

function evaluateBestEnding(W) {
  const elig = eligibleEndings(W);
  if (elig.length) return _ENDING_MAP[elig[0]];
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
