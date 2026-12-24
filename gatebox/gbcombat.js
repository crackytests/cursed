'use strict';
// ================= GATEBOX: LIFE IN THE UNDERCITY — TACTICAL SQUAD SKIRMISH =================
// Turn-based 68k-X Undercity street combat supporting YOU + up to 2 recruited NPC crewmates
// against 1-2 opponents, with non-lethal Parley/Intimidate resolution and persistent world fallout.

const _CD = (typeof module !== 'undefined' && typeof CITIZEN_MAP === 'undefined') ? require('./gbdata.js') : null;
const _CS = (typeof module !== 'undefined' && typeof playerCombatStats === 'undefined') ? require('./gbsim.js') : null;
const _C_CIT = _CD ? _CD.CITIZEN_MAP : CITIZEN_MAP;
const _C_ITEM = _CD ? _CD.ITEM_MAP : ITEM_MAP;
const _C_LOC = _CD ? _CD.LOC_MAP : LOC_MAP;
const _C_FAC = _CD ? _CD.FACTIONS : FACTIONS;

function _pStats(W) { return _CS ? _CS.playerCombatStats(W) : playerCombatStats(W); }
const _rng = W => (_CS ? _CS.simRng(W) : simRng(W));
const _clamp = (v, a, b) => v < a ? a : v > b ? b : v;

function startSkirmish(W, foeId, opts = {}) {
  const foeNpc = W.npcs[foeId];
  const foeDef = _C_CIT[foeId];
  if (!foeNpc || !foeDef || foeDef.fixed) return null;

  const ps = _pStats(W);
  const allies = [{
    id: 'player', side: 'p', isPlayer: true, name: W.player.name, short: W.player.name,
    portrait: W.player.portrait, col: '#f0b848',
    hp: Math.max(10, W.player.hp), maxHp: W.player.maxHp,
    sp: 30, maxSp: 30,
    atk: ps.atk + (typeof GBD !== 'undefined' && GBD.hasTitle(W, 'brawler') ? 3 : 0), def: ps.def, tech: ps.tech, talk: ps.talk,
    guard: false, stun: 0, flash: 0,
    skill: 'Chrome Arc-Surge',
  }];

  // Bring active crewmates who are healthy & free
  for (const cid of W.player.crew) {
    const cn = W.npcs[cid];
    const cd = _C_CIT[cid];
    if (!cn || !cd || cn.jailedDays > 0 || cn.injuredDays > 0) continue;
    allies.push({
      id: cn.id, side: 'p', isPlayer: false, name: cn.name, short: cn.short,
      portrait: cn.portrait, col: cn.col,
      hp: Math.max(25, cn.hp), maxHp: cn.maxHp,
      sp: 24, maxSp: 24,
      atk: cd.combat.atk + ((cn.loyal || 0) >= 8 ? 4 : 0), def: cd.combat.def,
      tech: Math.round(cn.stats.chrome * 0.55 + cn.stats.wit * 0.3),
      talk: Math.round(cn.stats.charm * 0.6),
      guard: false, stun: 0, flash: 0,
      skill: cd.combat.skill,
    });
  }

  const foes = [{
    id: foeNpc.id, side: 'e', npcId: foeNpc.id, name: foeNpc.name, short: foeNpc.short,
    portrait: foeNpc.portrait, col: foeNpc.col,
    hp: Math.max(40, foeNpc.hp), maxHp: foeNpc.maxHp,
    sp: 24, maxSp: 24,
    atk: foeDef.combat.atk, def: foeDef.combat.def,
    tech: Math.round(foeNpc.stats.chrome * 0.5 + foeNpc.stats.wit * 0.3),
    nerve: foeNpc.stats.nerve,
    guard: false, stun: 0, flash: 0,
    skill: foeDef.combat.skill,
  }];

  // Major bosses (Vex, Linda, Gant) may bring a tough street/riot backup if player brings crew
  if (allies.length >= 2 && (foeId === 'vex' || foeId === 'linda' || foeId === 'gant')) {
    const label = foeId === 'vex' ? 'Rust-Claw Enforcer' : 'Spire Riot Drone';
    foes.push({
      id: 'backup', side: 'e', npcId: null, name: label, short: foeId === 'vex' ? 'Ganger' : 'Riot-Unit',
      portrait: foeId === 'vex' ? 'vex' : 'gant', shade: true, col: '#a0a8b8', // a nameless body in the boss's colors
      hp: 62, maxHp: 62, sp: 16, maxSp: 16,
      atk: 18, def: 12, tech: 14, nerve: 28,
      guard: false, stun: 0, flash: 0,
      skill: foeId === 'vex' ? 'Chain Lash' : 'Stun-Arc',
    });
  }

  const B = {
    loc: W.player.loc,
    bg: opts.bg || 'cg_alley',
    foeId,
    turn: 1,
    targetIdx: 0,
    allies,
    foes,
    log: [`SKIRMISH! ${foeNpc.name} blocks your path in ${_C_LOC[W.player.loc].short}!`],
    done: false,
    outcome: null, // 'win' | 'parley' | 'flee' | 'lose'
    summary: '',
  };
  W.pendingCombat = B;
  return B;
}

function combatLog(B, s) {
  B.log.unshift(s);
  if (B.log.length > 10) B.log.length = 10;
}

function livingFoes(B) { return B.foes.filter(f => f.hp > 0); }
function livingAllies(B) { return B.allies.filter(a => a.hp > 0); }

function calcDmg(W, atk, def, mult = 1, pierce = false) {
  const spread = 0.86 + _rng(W) * 0.28;
  const raw = atk * mult * spread - (pierce ? def * 0.35 : def * 0.65);
  return Math.max(4, Math.round(raw));
}

function combatPlayerAction(W, B, action, targetIdx = null) {
  if (!B || B.done) return { ok: false, msg: 'Skirmish already over.' };
  const pl = B.allies[0];
  const aliveE = livingFoes(B);
  if (!aliveE.length) return finishCombat(W, B, 'win');
  const tIdx = targetIdx !== null ? targetIdx : B.targetIdx;
  let tgt = B.foes[tIdx];
  if (!tgt || tgt.hp <= 0) tgt = aliveE[0];

  pl.guard = false;

  if (action === 'strike') {
    const crit = _rng(W) < 0.16;
    const dmg = calcDmg(W, pl.atk, tgt.def, crit ? 1.45 : 1.0, false);
    const fin = tgt.guard ? Math.max(3, Math.round(dmg * 0.55)) : dmg;
    tgt.hp = Math.max(0, tgt.hp - fin);
    tgt.flash = 10;
    pl.sp = Math.min(pl.maxSp, pl.sp + 4);
    combatLog(B, `${pl.short} strikes ${tgt.short} for ${fin} dmg${crit ? ' [CRIT!]' : ''}!`);
  } else if (action === 'tech') {
    if (pl.sp < 12) return { ok: false, msg: 'Need 12 SP for Chrome Tech.' };
    pl.sp -= 12;
    const dmg = calcDmg(W, pl.tech + 8, tgt.def, 1.25, true);
    tgt.hp = Math.max(0, tgt.hp - dmg);
    tgt.flash = 12;
    const stunned = _rng(W) < 0.42;
    if (stunned) tgt.stun = 1;
    combatLog(B, `${pl.short} fires Chrome Arc-Surge on ${tgt.short} for ${dmg} dmg${stunned ? ' [STUNNED!]' : ''}!`);
  } else if (action === 'parley') {
    const hpRatio = tgt.hp / tgt.maxHp;
    const threshold = tgt.nerve + Math.round(hpRatio * 34);
    const roll = pl.talk + Math.round(_rng(W) * 32) + (hpRatio < 0.65 ? 16 : 0);
    if (roll >= threshold) {
      combatLog(B, `${pl.short} stares down ${tgt.short}: "Nobody dies over scrap tonight." They lower their weapon!`);
      return finishCombat(W, B, 'parley');
    }
    tgt.atk = Math.max(8, tgt.atk - 2);
    combatLog(B, `${pl.short} tries to parley — ${tgt.short} hesitates (-2 ATK) but won't back down yet!`);
  } else if (action === 'guard') {
    pl.guard = true;
    pl.sp = Math.min(pl.maxSp, pl.sp + 12);
    combatLog(B, `${pl.short} raises guard (+12 SP, halves incoming damage).`);
  } else if (action === 'patch') {
    const hasPatch = (_CS ? _CS.hasItem(W, 'trauma_patch') : hasItem(W, 'trauma_patch')) > 0;
    const hasRamen = (_CS ? _CS.hasItem(W, 'mall_ramen') : hasItem(W, 'mall_ramen')) > 0;
    if (hasPatch) {
      (_CS ? _CS.removeItem : removeItem)(W, 'trauma_patch', 1);
      pl.hp = Math.min(pl.maxHp, pl.hp + 55);
      combatLog(B, `${pl.short} slaps on a Bio-Gel Trauma Patch (+55 HP)!`);
    } else if (hasRamen) {
      (_CS ? _CS.removeItem : removeItem)(W, 'mall_ramen', 1);
      pl.hp = Math.min(pl.maxHp, pl.hp + 28);
      combatLog(B, `${pl.short} gulps down emergency broth (+28 HP)!`);
    } else {
      pl.hp = Math.min(pl.maxHp, pl.hp + 14);
      combatLog(B, `${pl.short} wraps a quick field bandage (+14 HP).`);
    }
  } else if (action === 'flee') {
    if (_rng(W) < 0.72) {
      combatLog(B, `${pl.short} drops into a steam grate and slips away!`);
      return finishCombat(W, B, 'flee');
    }
    combatLog(B, `Escape blocked! ${tgt.short} cuts off the alley!`);
  } else {
    return { ok: false, msg: 'Unknown combat action.' };
  }

  // Check if all foes fell
  if (!livingFoes(B).length) return finishCombat(W, B, 'win');

  // Allies take their autonomous turns
  for (let i = 1; i < B.allies.length; i++) {
    const a = B.allies[i];
    if (a.hp <= 0) continue;
    const eList = livingFoes(B);
    if (!eList.length) break;
    const et = eList[0];
    if (a.sp >= 12 && _rng(W) < 0.48) {
      a.sp -= 12;
      const d = calcDmg(W, Math.max(a.atk, a.tech), et.def, 1.2, true);
      et.hp = Math.max(0, et.hp - d);
      et.flash = 10;
      combatLog(B, `${a.short} uses ${a.skill} on ${et.short} (${d} dmg)!`);
    } else {
      const d = calcDmg(W, a.atk, et.def, 1.0, false);
      et.hp = Math.max(0, et.hp - d);
      et.flash = 8;
      a.sp = Math.min(a.maxSp, a.sp + 4);
      combatLog(B, `${a.short} hits ${et.short} for ${d} dmg!`);
    }
  }

  if (!livingFoes(B).length) return finishCombat(W, B, 'win');

  // Enemies take their turns
  for (const e of livingFoes(B)) {
    e.guard = false;
    if (e.stun > 0) {
      e.stun--;
      combatLog(B, `${e.short} sparks from the arc-shock and loses their turn!`);
      continue;
    }
    const aList = livingAllies(B);
    if (!aList.length) break;
    const at = aList[Math.floor(_rng(W) * aList.length)];
    const useSkill = e.sp >= 10 && _rng(W) < 0.38;
    let d = calcDmg(W, useSkill ? Math.max(e.atk, e.tech) : e.atk, at.def, useSkill ? 1.18 : 1.0, useSkill);
    if (useSkill) e.sp -= 10;
    else e.sp = Math.min(e.maxSp, e.sp + 4);
    if (at.guard) {
      d = Math.max(2, Math.round(d * 0.45));
      // Counter-strike!
      const cd = Math.max(4, Math.round(at.atk * 0.45));
      e.hp = Math.max(0, e.hp - cd);
      e.flash = 6;
      combatLog(B, `${e.short} hits ${at.short}'s guard (${d} dmg) & takes ${cd} counter!`);
    } else {
      combatLog(B, `${e.short} ${useSkill ? 'unleashes ' + e.skill + ' on' : 'strikes'} ${at.short} for ${d} dmg!`);
    }
    at.hp = Math.max(0, at.hp - d);
    at.flash = 10;
  }

  B.turn++;
  if (!livingFoes(B).length) return finishCombat(W, B, 'win');
  if (pl.hp <= 0) return finishCombat(W, B, 'lose');
  return { ok: true, done: false };
}

function finishCombat(W, B, outcome) {
  B.done = true;
  B.outcome = outcome;
  const p = W.player;
  const pl = B.allies[0];
  const foe = W.npcs[B.foeId];
  const pushW = _CS ? _CS.pushWire : pushWire;
  const shiftPR = _CS ? _CS.shiftPlayerRel : shiftPlayerRel;
  const pushR = _CS ? _CS.pushRumor : pushRumor;
  const updCar = _CS ? _CS.updatePlayerCareer : updatePlayerCareer;

  p.hp = _clamp(Math.max(15, pl.hp), 15, p.maxHp);
  // Sync crew HP
  for (let i = 1; i < B.allies.length; i++) {
    const a = B.allies[i];
    if (W.npcs[a.id]) {
      W.npcs[a.id].hp = Math.max(20, a.hp);
      if (a.hp <= 0) W.npcs[a.id].injuredDays = 2;
    }
  }

  if (outcome === 'win') {
    if (typeof GBD !== 'undefined') GBD.deed(W, 'wins');
    const loot = Math.min(foe ? foe.credits : 80, 55 + Math.round(_rng(W) * 65));
    p.credits += loot;
    p.stats.grit = _clamp(p.stats.grit + 2, 0, 100);
    p.stats.nerve = _clamp(p.stats.nerve + 2, 0, 100);
    p.heat = _clamp(p.heat + 10, 0, 100);
    p.stress = _clamp(p.stress + 8, 0, 100);
    if (foe) {
      foe.credits = Math.max(0, foe.credits - loot);
      foe.injuredDays = 3;
      const c2foe = GBW.cityOf(foe.home) === 2;
      if (!foe.jailedDays) foe.loc = c2foe ? foe.home : 'clinic';
      shiftPR(W, foe.id, -24, -18, 32);
      pushR(W, `${p.name} dropped ${foe.short} in a bloody ${_C_LOC[B.loc].short} brawl!`, foe.id, -1, 'crime', [foe.id], true);
      pushW(W, `SKIRMISH WON: You defeated ${foe.short} (+${loot} Cr, +10 Heat). ${foe.short} ${foe.jailedDays ? 'is back on a cot in holding' : GBW.cityOf(foe.home) === 2 ? 'limped home' : 'sent to Ripper-Ward'}.`, 'crime', B.loc);
    }
    B.summary = `VICTORY! Looted ${loot} Cr (+2 Grit, +2 Nerve, +10 Heat). ${foe ? foe.short + ' limped to Dr. Marrow\'s Clinic.' : ''}`;
  } else if (outcome === 'parley') {
    p.stats.charm = _clamp(p.stats.charm + 2, 0, 100);
    p.stats.nerve = _clamp(p.stats.nerve + 1, 0, 100);
    p.stress = _clamp(p.stress + 3, 0, 100);
    if (foe) {
      shiftPR(W, foe.id, 10, 8, 12);
      pushW(W, `PARLEY: You talked ${foe.short} down in ${_C_LOC[B.loc].short} without bloodshed.`, 'life', B.loc);
    }
    B.summary = `DE-ESCALATED! ${foe ? foe.short : 'Your opponent'} backed down (+2 Charm, +10 Aff, zero Heat).`;
  } else if (outcome === 'flee') {
    p.stress = _clamp(p.stress + 8, 0, 100);
    p.heat = _clamp(p.heat + 4, 0, 100);
    B.summary = 'ESCAPED into the steam ducts (+8 Stress, +4 Heat).';
  } else {
    // Defeat: Dr. Marrow patches you up
    const fee = Math.min(p.credits, 45);
    p.credits -= fee;
    if (fee < 45) p.debt += (45 - fee);
    p.hp = 38;
    p.stress = _clamp(p.stress + 18, 0, 100);
    const c2 = GBW.inC2(W);
    if (!p.jailedDays) p.loc = c2 ? 'blocks' : 'clinic'; // in holding, the Spire medic does it
    if (foe) shiftPR(W, foe.id, -12, -10, 0);
    const tab = fee < 45 ? ', on your tab' : '';
    const where = p.jailedDays ? 'on a holding-cell cot' : c2 ? 'in a franchise first-aid booth' : 'on Dr. Marrow\'s table';
    pushW(W, `DEFEATED by ${foe ? foe.short : 'hostiles'}! Woke up ${where} (45 Cr${tab}).`, 'crime', p.loc);
    B.summary = p.jailedDays ? `KNOCKED OUT! The Spire medic billed 45 Cr${tab}. You're still in holding (38 HP).` : c2 ? `KNOCKED OUT! A franchise medic patched you up for 45 Cr${tab} (woke at the Blocks with 38 HP).`
      : `KNOCKED OUT! Dr. Marrow stitched you up for 45 Cr${tab} (woke at Ripper-Ward with 38 HP).`;
  }

  updCar(W);
  return { ok: true, done: true, outcome, summary: B.summary };
}

function closeCombat(W) {
  const B = W.pendingCombat;
  W.pendingCombat = null;
  if (typeof GBM !== 'undefined') GBM.afterFight(W, B); // a last job can turn on a fight
}

if (typeof module !== 'undefined') {
  module.exports = { startSkirmish, combatPlayerAction, closeCombat, livingFoes, livingAllies };
}
