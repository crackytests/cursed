'use strict';
// ===== DEAD AIR: the frame. Movement, combat, monsters, spells, projectiles, using things, resting, travel =====
const TIMESCALE = 12; // game seconds per real second
const IN = { fwd: 0, back: 0, left: 0, right: 0, run: 0, jump: 0, mx: 0, my: 0, attack: 0, swing: null, use: 0, cast: null, sneak: 0 }; // stealing is just doing things while sneaking (X)
let SWING = null, ACT = null; // current weapon swing; last "what's in front of me" for the HUD
const BOB = { t: 0, amt: 0 };

function update(dt) {
  if (!G || !S) return;
  const p = G.p, pl = S.player;
  G.t += dt * TIMESCALE / 60;
  tickEffects(dt);
  // look
  const sens = .0024 * OPTS.sens;
  pl.yaw -= IN.mx * sens; pl.pitch = clamp(pl.pitch - IN.my * sens * (OPTS.invert ? -1 : 1), -1.2, 1.2); IN.mx = IN.my = 0;
  if (p.fx.para) { IN.attack = 0; return finishFrame(dt); }
  if (S.ride) rideTick(dt); else {
  // move
  let f = IN.fwd - IN.back, s = IN.right - IN.left;
  const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
  const enc = encumbrance(p) > carryMax(p) ? .45 : 1;
  const running = IN.run && p.fat > 2 && (f || s);
  if (IN.run && (f || s) && IN.sneak) IN.sneak = 0; // breaking into a run stands you up
  let spd = 3.1 * (1 + (attr(p, 'spd') - 50) / 220) * enc * (IN.sneak ? .5 : 1);
  pl.eye = IN.sneak ? lerp(pl.eye, 1.05, Math.min(1, dt * 8)) : pl.eye < 1.6 ? Math.min(1.6, pl.eye + dt * 3) : pl.eye;
  if (running) { spd *= 1.75 + skill(p, 'running') / 150 + (p.cls.adv.includes('athletic') ? .3 : 0); p.fat = Math.max(0, p.fat - dt * 1.4); }
  const ground = floorAt(pl.x, pl.z), swim = S.kind === 'ext' && ground < -.9;
  if (swim) spd *= .45 + skill(p, 'swimming') / 250;
  const sy = Math.sin(pl.yaw), cy = Math.cos(pl.yaw);
  const dx = (-sy * f + cy * s) * spd * dt, dz = (-cy * f - sy * s) * spd * dt;
  const bx = pl.x, bz = pl.z;
  if (dx || dz) moveCircle(pl, dx, dz);
  const moved = Math.hypot(pl.x - bx, pl.z - bz);
  if (moved > 0) { BOB.t += moved * 2.1; pl.dist = (pl.dist || 0) + moved; if (pl.dist > 25) { pl.dist = 0; useSkill(running ? 'running' : swim ? 'swimming' : 'stealth', running || swim ? 1 : .3); } }
  BOB.amt = lerp(BOB.amt, moved > 0 && pl.ground ? 1 : 0, dt * 8);
  // vertical
  const g2 = floorAt(pl.x, pl.z), floorY = swim ? -1.2 : g2;
  if (IN.jump && pl.ground && !swim && p.fat > 4) { pl.vy = 4.4 + skill(p, 'jumping') / 45 + (p.fx.jump ? p.fx.jump.mag / 10 : 0); pl.ground = false; p.fat -= 3; useSkill('jumping', .5); }
  IN.jump = 0;
  if (!pl.ground) { pl.vy -= 13 * dt; pl.y += pl.vy * dt; if (pl.y <= floorY) { if (pl.vy < -11) { const dmg = Math.round((-pl.vy - 11) * 4); hurtPlayer(dmg, null, 'fall'); } pl.y = floorY; pl.vy = 0; pl.ground = true; } }
  else if (floorY < pl.y - .7) { pl.ground = false; pl.vy = 0; }
  else pl.y = lerp(pl.y, floorY, Math.min(1, dt * 14));
  if (!running) p.fat = Math.min(maxFat(p), p.fat + dt * (p.cls.adv.includes('athletic') ? 3 : 1.8));
  if (p.cls.adv.includes('regen') || equipped(p).some(it => it.ench === 'regen')) { pl.regen = (pl.regen || 0) + dt; if (pl.regen > 3) { pl.regen = 0; p.hp = Math.min(p.maxhp, p.hp + 1); } }
  // attack
  if (IN.attack && !SWING && p.sheathed) { p.sheathed = false; ev({ t: 'sfx', s: 'equip' }); } // attacking with the weapon away draws it
  else if (IN.attack && !SWING) startSwing(IN.swing || pick3());
  IN.attack = 0; IN.swing = null;
  if (SWING) stepSwing(dt);
  if (IN.cast) { castSpell(IN.cast); IN.cast = null; }
  if (IN.use) { IN.use = 0; activate(); }
  ACT = lookTarget();
  }
  updateActors(dt); updateShots(dt);
  if (S.kind === 'ext') extTick(dt);
  if (typeof storyTick === 'function') storyTick(dt);
  if (typeof lifeTick === 'function') lifeTick(dt);
  if (typeof questTick === 'function') questTick();
  finishFrame(dt);
}
function finishFrame() { if (G.p.hp <= 0 && !G.dead) { G.dead = 1; ev({ t: 'dead' }); ev({ t: 'sfx', s: 'die' }); } }
const pick3 = () => ['slash', 'chop', 'thrust'][Math.floor(Math.random() * 3)];
function tickEffects(dt) {
  const fx = G.p.fx;
  for (const k in fx) { if (fx[k].t !== undefined) { fx[k].t -= dt; if (fx[k].t <= 0) { delete fx[k]; if (k !== 'para') msg(`${{ light: 'Your light fades.', invis: 'You are visible again.', shield: 'Your shield fades.', fortify: 'Your strength returns to normal.', jump: 'Your legs feel ordinary.', smoke: 'The colours settle down. Mostly.' }[k] || ''}`); } } }
  // disease slowly costs health
  if (G.p.diseases.length) { G.p.disT = (G.p.disT || 0) + dt; if (G.p.disT > 30) { G.p.disT = 0; G.p.hp = Math.max(1, G.p.hp - 1); } }
}

// ---------- melee ----------
function startSwing(kind) {
  const p = G.p, w = weaponOf(p);
  if (p.fat < 2) { msg('You are too exhausted to attack.'); return; }
  const bow = w && WEAPONS[w.id].bow;
  if (bow) { const ar = p.inv.find(i => i.k === 'misc' && i.id === 'arrows'); if (!ar) { msg('You have no arrows.'); return; } }
  const sp = w ? WEAPONS[w.id].sp : 1.5;
  SWING = { kind, weapon: w, t: 0, dur: (bow ? .7 : .55) / sp * (1 - skill(p, w ? WEAPONS[w.id].sk : 'handtohand') / 400), hit: false, bow };
  p.fat -= bow ? 1 : 2; ev({ t: 'sfx', s: bow ? 'bow' : 'swing' });
}
function stepSwing(dt) {
  SWING.t += dt;
  if (!SWING.hit && SWING.t > SWING.dur * .45) { SWING.hit = true; SWING.bow ? fireArrow() : meleeHit(SWING.kind); }
  if (SWING.t >= SWING.dur) SWING = null;
}
function facing() { const pl = S.player; return { x: -Math.sin(pl.yaw), z: -Math.cos(pl.yaw) }; }
function inFront(maxD, cosMin = .72) {
  const pl = S.player, f = facing(); let best = null;
  for (const e of S.ents) {
    if (e.dead) continue;
    const dx = e.x - pl.x, dz = e.z - pl.z, d = Math.hypot(dx, dz); if (d > maxD + (e.r || .4) || d < .01) continue;
    if ((dx * f.x + dz * f.z) / d < cosMin) continue;
    if (Math.abs((e.y + 1) - (pl.y + 1)) > 2.6) continue;
    if (!los(pl.x, pl.z, e.x, e.z)) continue;
    if (!best || d < best.d) best = { e, d };
  }
  return best && best.e;
}
function toHitBonus(p, target) {
  let b = 0;
  if (p.cls.adv.includes('hitmelee') && !(weaponOf(p) && WEAPONS[weaponOf(p).id].bow)) b += 10;
  if (p.cls.adv.includes('hitbow') && weaponOf(p) && WEAPONS[weaponOf(p).id].bow) b += 10;
  if (p.cls.dis.includes('lightsens') && S.kind === 'ext' && !isNight()) b -= 10;
  if (p.cls.dis.includes('phobia') && target && target.kind && MONSTERS[target.kind].und) b -= 15;
  return b;
}
function meleeHit(kind) {
  const p = G.p, w = weaponOf(p), e = inFront(2.5);
  if (!e) return bashDoor(w);
  if (e.down) { msg(`You finish ${nameOf(e)}.`); killEnt(e); return; }
  const sk = w ? WEAPONS[w.id].sk : 'handtohand';
  if (e.type === 'npc' && !e.hostile) commitCrime('assault', 3, e);
  const M = e.type === 'mon' ? MONSTERS[e.kind] : { ac: 2, n: e.n };
  const chance = clamp(32 + skill(p, sk) + (attr(p, 'agi') - 50) / 2 + (attr(p, 'luk') - 50) / 10 + (w ? MAT[w.mat].b * 2 : 0) + (kind === 'thrust' ? 8 : 0) + toHitBonus(p, e) - M.ac * 4, 5, 97);
  useSkill(sk);
  if (Math.random() * 100 >= chance) { ev({ t: 'sfx', s: 'miss' }); return; }
  let dmg;
  if (w) { const W2 = WEAPONS[w.id]; dmg = W2.d[0] + Math.floor(Math.random() * (W2.d[1] - W2.d[0] + 1)) + MAT[w.mat].b + (w.ench === 'dmg' ? 4 : 0); w.cond = Math.max(0, w.cond - .25); if (w.cond <= 0) { msg(`Your ${itemName(w)} breaks!`); removeItem(p, w); } }
  else dmg = 1 + Math.floor(Math.random() * (2 + skill(p, 'handtohand') / 8));
  dmg += Math.floor((attr(p, 'str') - 50) / 10) + (kind === 'chop' ? 2 : 0);
  if (p.cls.adv.includes('adrenaline') && p.hp < p.maxhp / 4) dmg += 5;
  if (Math.random() * 100 < skill(p, 'critical') / 4) { dmg = Math.round(dmg * 1.8); msg('Critical strike!'); useSkill('critical'); }
  if (M.need && !(w && (MATERIALS.findIndex(m => m.id === w.mat) >= 2 || w.ench))) { msg(`Your weapon has no effect on the ${M.n}.`); ev({ t: 'sfx', s: 'clank' }); return; }
  damageEnt(e, Math.max(1, dmg), null, true);
}
// no lockpicking? hit the door until it gives (strength, weapon weight, a little luck)
function bashDoor(w) {
  if (S.kind === 'ext') return;
  const pl = S.player, f = facing(), D = S.g.doors.find(D => { const c = tileC(S.g, D.tx, D.ty), dx = c.x - pl.x, dz = c.z - pl.z, d = Math.hypot(dx, dz); return !D.open && d < 3.2 && (dx * f.x + dz * f.z) / (d || 1) > .6; });
  if (!D) return;
  ev({ t: 'sfx', s: 'clank' });
  if (!D.lock) return;
  const chance = clamp(8 + (attr(G.p, 'str') - 40) / 2 + (w ? WEAPONS[w.id].w * 2 : 0) + (attr(G.p, 'luk') - 50) / 10 - D.lock / 4, 4, 60);
  if (Math.random() * 100 < chance) { D.lock = 0; D.open = true; msg('You bash the door open.'); ev({ t: 'sfx', s: 'door' }); }
  else if (!D.bashMsg) { D.bashMsg = 1; msg('The door holds. Keep hitting it, pick the lock, or cast Open.'); }
}
function fireArrow() {
  const p = G.p, ar = p.inv.find(i => i.k === 'misc' && i.id === 'arrows'); if (!ar) return;
  removeItem(p, ar, 1); const w = weaponOf(p), W2 = WEAPONS[w.id], f = facing(), pl = S.player, sp = 34;
  const dmg = W2.d[0] + Math.floor(Math.random() * (W2.d[1] - W2.d[0] + 1)) + MAT[w.mat].b + Math.floor((attr(p, 'agi') - 50) / 10);
  const cp = Math.cos(pl.pitch), y0 = pl.y + pl.eye - .1;
  S.shots.push({ from: 'p', arrow: 1, x: pl.x + f.x * .5, y: y0, z: pl.z + f.z * .5, vx: f.x * sp * cp, vy: aimVy(y0, sp, 6) ?? Math.sin(pl.pitch) * sp + 1, vz: f.z * sp * cp, dmg, life: 2.5, grav: 6, silver: MATERIALS.findIndex(m => m.id === w.mat) >= 2 });
  useSkill('archery');
}
// vertical auto-aim while looking roughly level, like the old games did: lob toward whatever is in the sights
function aimVy(y0, sp, grav) {
  if (Math.abs(S.player.pitch) > .18) return null;
  const e = inFront(40, .975); if (!e) return null;
  const d = Math.hypot(e.x - S.player.x, e.z - S.player.z), t = d / sp, ty = e.y + (e.type === 'mon' ? MONSTERS[e.kind].h : 1.7) * .55;
  return (ty - y0) / t + grav * t / 2;
}
function damageEnt(e, dmg, el, melee) {
  e.hp -= dmg; e.hurt = .25; e.asleep = false; if (e.type === 'mon') alertMon(e); else e.aggro = true; ev({ t: 'sfx', s: 'hit' }); ev({ t: 'blood', x: e.x, y: e.y + 1.1, z: e.z, el });
  if (e.type === 'npc') { e.flee = 8; }
  if (e.hp <= 0) { if (melee && canKO(e)) knockOut(e); else killEnt(e); }
}
// Gothic rules: people beaten in a fist or sword fight go down instead of dying. Loot them, leave them, or finish them
const KO_ROLES = new Set(['commoner', 'guard', 'resident', 'patron', 'keeper', 'member', 'trainer', 'courtier']);
function canKO(e) { return !e.down && (e.type === 'npc' ? KO_ROLES.has(e.role) && !e.qid : !!MONSTERS[e.kind].hum); }
function nameOf(e) { return e.type === 'mon' ? e.boss || 'the ' + MONSTERS[e.kind].n : e.n; } // named bosses carry their own article
function knockOut(e) {
  e.hp = 1; e.down = 40; e.aggro = false; e.flee = 0; e.state = 'down'; e.threat = 0; e.goal = null;
  if (!e.pocket) e.pocket = Object.assign(lootFor(e), { id: 'pk' + e.id, pocket: 1, owned: e.type === 'npc' ? 1 : 0, x: e.x, y: e.y, z: e.z });
  const n = nameOf(e); msg(`${n[0].toUpperCase() + n.slice(1)} goes down.`); ev({ t: 'sfx', s: 'thud' });
  if (e.type === 'npc' && typeof grudge === 'function') grudge(e);
}
function wakeFromKO(e) {
  e.down = 0; e.hp = Math.max(1, Math.round(e.maxhp * .3)); e.state = 'idle';
  if (e.type === 'mon') e.aggro = true; else { e.flee = 6; msg(`${e.n} comes to and staggers away.`); }
}
function lootFor(e) {
  const M = e.type === 'mon' ? MONSTERS[e.kind] : null, r = makeRng(hash32(e.id));
  const items = M && M.hum ? randomLoot(r, G.p.level, r.irange(0, 2)) : M && r.chance(.15) ? randomLoot(r, G.p.level, 1) : [];
  const gold = M ? (M.hum || r.chance(.3) ? r.irange(2, 10 + G.p.level * 8) : 0) : r.irange(1, 25);
  return { items, gold };
}
function killEnt(e) {
  e.dead = true; S.ents.splice(S.ents.indexOf(e), 1); G.p.kills++;
  const M = e.type === 'mon' ? MONSTERS[e.kind] : null;
  msg(e.type === 'mon' ? `The ${e.boss || M.n} dies.` : `${e.n} is dead.`); ev({ t: 'sfx', s: 'die2' }); ev({ t: 'corpse', x: e.x, y: e.y, z: e.z });
  if (e.type === 'npc') commitCrime('murder', 8, e);
  const r = makeRng(hash32(e.id + 't')), L = e.pocket || lootFor(e), items = L.items, gold = L.gold;
  if (e.drop) items.push(e.drop);
  const tr = M && TROPHY[e.kind]; if (tr && (tr !== 'scrap' || r.chance(.5))) items.push(mkMisc(tr, 1)); // hunting: antlers, pelts, venom, cores
  if (items.length || gold) (S.items = S.items || []).push({ id: 'k' + e.id, x: e.x, y: floorAt(e.x, e.z), z: e.z, items, gold, corpse: e.kind || 'npc' });
  if (typeof onKill === 'function') onKill(e);
}
function hurtPlayer(dmg, src, el) {
  const p = G.p;
  dmg = Math.round(dmg * resistMult(p, el));
  if (p.fx.shield && dmg > 0) { const a = Math.min(p.fx.shield.mag, dmg); p.fx.shield.mag -= a; dmg -= a; if (p.fx.shield.mag <= 0) delete p.fx.shield; }
  if (dmg <= 0) return;
  p.hp -= dmg; ev({ t: 'hurt', dmg }); ev({ t: 'sfx', s: 'ouch' });
  if (src) msg(`${src} hits you for ${dmg}.`);
}

// ---------- monsters + npcs ----------
let FLOW = null, FLOW_T = -1, FLOW_K = -1;
function flowField() {
  const k = tileAt(S.g, S.player.x, S.player.z);
  if (k !== FLOW_K || !FLOW || FLOW.g !== S.g) { FLOW_K = k; const g = S.g; FLOW = { g, d: stepBfs(g, k % g.w, (k / g.w) | 0, STEP_H) }; }
  return FLOW.d;
}
function stepToward(e, tx, tz, spd, dt) {
  let mx = tx - e.x, mz = tz - e.z;
  if (S.kind !== 'ext' && !los(e.x, e.z, tx, tz)) { // follow the flow field down to the player
    const g = S.g, d = flowField(), k = tileAt(g, e.x, e.z), x = k % g.w, y = (k / g.w) | 0; let best = null;
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (y + oy) * g.w + x + ox; if (d[n] >= 0 && Math.abs(g.hgt[n] - g.hgt[k]) <= STEP_H && (best === null || d[n] < d[best])) best = n; }
    if (best !== null && d[best] < (d[k] < 0 ? 1e9 : d[k] + 1)) { mx = ((best % g.w) + .5) * g.T - e.x; mz = (((best / g.w) | 0) + .5) * g.T - e.z; }
  }
  const l = Math.hypot(mx, mz); if (l < .01) return;
  e.yaw = Math.atan2(mx, mz);
  const b = { x: e.x, z: e.z, r: e.r || .4 }; moveCircle(b, mx / l * spd * dt, mz / l * spd * dt); e.x = b.x; e.z = b.z;
}
function updateActors(dt) {
  const p = G.p, pl = S.player, invis = !!p.fx.invis;
  for (const e of S.ents.slice()) {
    e.anim += dt; e.hurt = Math.max(0, e.hurt - dt); e.cool = Math.max(0, (e.cool || 0) - dt);
    if (e.type === 'npc') { npcTick(e, dt); e.y = floorAt(e.x, e.z); continue; }
    const M = MONSTERS[e.kind];
    const ground = floorAt(e.x, e.z);
    e.y = M.fly ? Math.max(ground + .6 + Math.sin(e.anim * 2) * .25, ground) : ground;
    if (e.para > 0) { e.para -= dt; continue; }
    if (e.down > 0) { e.down -= dt; e.state = 'down'; if (e.down <= 0) wakeFromKO(e); continue; }
    const dx = pl.x - e.x, dz = pl.z - e.z, d = Math.hypot(dx, dz);
    if (e.parley && !e.aggro) { if (typeof parleyTick === 'function') parleyTick(e, d, dt); continue; } // a named boss waits to hear you out (ripple.js)
    if (!e.aggro && !invis && e.threat > 0) { // bared teeth: back off and it lets you go, come closer and it comes for you
      e.yaw = Math.atan2(dx, dz); e.state = Math.floor(e.anim * 4) % 2 ? 'attack' : 'idle'; e.anim %= 2;
      if (d < 4.5) alertMon(e); else if (d > noticeRange(e) * 1.3) { e.threat = 0; e.state = 'idle'; } else if ((e.threat -= dt) <= 0) alertMon(e);
      continue;
    }
    if (!e.aggro && !invis && d < noticeRange(e) && los(e.x, e.z, pl.x, pl.z)) {
      e.asleep = false;
      if (THREATENS.has(e.kind) && d > 5 && !e.arrest) { e.threat = 2.5; e.anim = 0; ev({ t: 'sfx', s: 'growl' }); if (!S.growled) { S.growled = 1; msg(`The ${MONSTERS[e.kind].n} bares its teeth. Back away slowly, or don't.`); } continue; }
      alertMon(e);
    }
    if (invis && d > 2.5) e.aggro = e.aggro && Math.random() > dt; // lose track of you
    if (!e.aggro) { e.state = 'idle'; continue; }
    if (e.arrest && d < 2.4 && !e.fight) { e.fight = true; ev({ t: 'arrest', e }); continue; }
    if (e.arrest && !e.fight) { stepToward(e, pl.x, pl.z, M.spd, dt); continue; }
    const reach = 1.5 + (e.r || .4);
    if (M.rng && d > 4 && d < 18 && e.cool <= 0 && los(e.x, e.z, pl.x, pl.z) && Math.random() < dt * 1.2) {
      e.cool = 2.6 + Math.random() * 1.5; e.state = 'cast'; e.anim = 0;
      const l = d || 1, sp = 13, ty = pl.y + 1.2, sy = e.y + M.h * .7;
      S.shots.push({ from: 'm', x: e.x, y: sy, z: e.z, vx: dx / l * sp, vy: (ty - sy) / (d / sp), vz: dz / l * sp, el: M.rng, dmg: M.rdmg[0] + Math.floor(Math.random() * (M.rdmg[1] - M.rdmg[0] + 1)), life: 3, src: M.n });
      ev({ t: 'sfx', s: 'cast_' + M.rng });
    } else if (d > reach) { e.state = 'walk'; stepToward(e, pl.x, pl.z, M.spd, dt); }
    else {
      e.yaw = Math.atan2(dx, dz);
      if (e.cool <= 0) {
        e.cool = 1.2 + Math.random() * .6; e.state = 'attack'; e.anim = 0;
        const slot = ['head', 'chest', 'chest', 'hands', 'legs', 'legs', 'feet'][Math.floor(Math.random() * 7)];
        const chance = clamp(M.hit + M.lvl * 2 - totalAC(p, slot) * 4 - skill(p, 'dodging') / 3 - (attr(p, 'agi') - 50) / 4, 5, 95);
        if (Math.random() * 100 < chance) {
          hurtPlayer(M.dmg[0] + Math.floor(Math.random() * (M.dmg[1] - M.dmg[0] + 1)), M.n);
          const arm = equipped(p).find(it => it.k === 'armor' && ARMOR[it.id].slot === slot); if (arm) arm.cond = Math.max(1, arm.cond - .5);
          if (M.dis && Math.random() < M.dis && !has(p, 'resist_poison') && !p.cls.adv.includes('immune_disease') && !p.diseases.length) { p.diseases.push('Static Fever'); msg('You have contracted Static Fever.'); }
          if (M.para && Math.random() < M.para && !has(p, 'immune_paralysis')) { p.fx.para = { t: 2.5 }; msg('You are paralyzed!'); }
        } else { useSkill('dodging', .5); ev({ t: 'sfx', s: 'whoosh' }); }
      }
    }
  }
}
const THREATENS = new Set(['rat', 'coyote', 'spider', 'saguaro', 'golem']), PACKS = new Set(['rat', 'coyote', 'bat']);
const BENCH_N = { alchemy: 'Alchemy bench', anvil: 'Anvil', enchant: "Enchanter's table" };
// how close you can get before a monster notices: stealth and sneaking shrink it, running and swinging grow it, sleepers barely hear
function noticeRange(e) {
  const st = skill(G.p, 'stealth'), moving = IN.fwd || IN.back || IN.left || IN.right;
  let r = (isNight() || S.kind !== 'ext' ? 14 : 18) * (IN.sneak ? Math.max(.25, .6 - st / 250) : 1 - st / 500);
  if (!IN.sneak && ((IN.run && moving) || SWING)) r *= 1.25;
  if (e.asleep) r *= IN.sneak ? .12 : .35;
  return r;
}
// one wakes, its pack wakes with it
function alertMon(e) {
  if (!e.aggro && e.kind === 'guard') ev({ t: 'sfx', s: 'halt' });
  e.aggro = true; e.threat = 0; e.asleep = false;
  for (const o of S.ents) if (o !== e && o.type === 'mon' && !o.aggro && !o.down && !o.parley && (o.kind === e.kind || (o.pack && o.pack === e.pack)) && Math.hypot(o.x - e.x, o.z - e.z) < 14) { o.aggro = true; o.threat = 0; o.asleep = false; }
}
function npcTick(e, dt) {
  if (e.down > 0) { e.down -= dt; e.state = 'down'; if (e.down <= 0) wakeFromKO(e); return; }
  if (e.asleep) { e.state = 'idle'; return; }
  if (e.goal && !(e.flee > 0) && typeof lifeWalk === 'function') return lifeWalk(e, dt);
  if (e.flee > 0) { e.flee -= dt; const pl = S.player, dx = e.x - pl.x, dz = e.z - pl.z, l = Math.hypot(dx, dz) || 1; const b = { x: e.x, z: e.z, r: .35 }; moveCircle(b, dx / l * 3 * dt, dz / l * 3 * dt); e.x = b.x; e.z = b.z; e.yaw = Math.atan2(dx, dz); e.state = 'walk'; return; }
  if (e.still || S.kind !== 'ext') { e.state = 'idle'; const pl = S.player; if (Math.hypot(pl.x - e.x, pl.z - e.z) < 4) e.yaw = Math.atan2(pl.x - e.x, pl.z - e.z); return; }
  wanderTownPedestrian(e, dt);
}

// ---------- projectiles ----------
function updateShots(dt) {
  for (const s of S.shots.slice()) {
    s.life -= dt; if (s.grav) s.vy -= s.grav * dt;
    const steps = 3; let done = false;
    for (let i = 0; i < steps && !done; i++) {
      s.x += s.vx * dt / steps; s.y += s.vy * dt / steps; s.z += s.vz * dt / steps;
      const fl = floorAt(s.x, s.z);
      let wall = s.y < fl || (S.kind !== 'ext' && (S.g.solid[tileAt(S.g, s.x, s.z)] !== 0 || s.y > fl + S.g.wallH)) || (S.kind === 'ext' && extBlock(s.x, s.z, .05));
      if (S.kind !== 'ext') { const D = doorAt(S.g, tileAt(S.g, s.x, s.z)); if (D && !D.open) wall = true; }
      if (s.from === 'p') { for (const e of S.ents) { if (e.dead) continue; const top = e.y + (e.type === 'mon' ? MONSTERS[e.kind].h : 1.8); if (Math.hypot(e.x - s.x, e.z - s.z) < (e.r || .45) + .25 && s.y > e.y - .2 && s.y < top + .2) { shotHit(s, e); done = true; break; } } }
      else { const pl = S.player; if (Math.hypot(pl.x - s.x, pl.z - s.z) < .6 && s.y > pl.y - .2 && s.y < pl.y + 1.9) { shotHit(s, null); done = true; } }
      if (!done && wall) { shotHit(s, undefined); done = true; }
    }
    if (done || s.life <= 0) S.shots.splice(S.shots.indexOf(s), 1);
  }
}
function shotHit(s, e) {
  ev({ t: 'burst', x: s.x, y: s.y, z: s.z, el: s.el || (s.arrow ? 'arrow' : 'magic') });
  if (s.spell) { // player spell: apply to hit target or everything in the blast
    if (s.spell.tg === 'area') { for (const t of S.ents.slice()) if (Math.hypot(t.x - s.x, t.z - s.z) < 4) applySpell(s.spell, t); ev({ t: 'sfx', s: 'boom' }); }
    else if (e) applySpell(s.spell, e);
    return;
  }
  if (s.from === 'p' && e) {
    const M = e.type === 'mon' ? MONSTERS[e.kind] : { ac: 2, n: e.n };
    if (e.type === 'npc' && !e.hostile) commitCrime('assault', 3, e);
    const chance = clamp(30 + skill(G.p, 'archery') + (attr(G.p, 'agi') - 50) / 2 + toHitBonus(G.p, e) - M.ac * 4, 5, 97);
    if (Math.random() * 100 < chance) { if (M.need && !s.silver) { msg(`Your arrow has no effect on the ${M.n}.`); return; } damageEnt(e, Math.max(1, s.dmg)); } else ev({ t: 'sfx', s: 'miss' });
    return;
  }
  if (s.from === 'm' && e === null) {
    if (has(G.p, 'absorb') && Math.random() < .25) { G.p.mp = Math.min(maxMp(G.p), G.p.mp + s.dmg); msg('You absorb the spell.'); return; }
    hurtPlayer(s.dmg, s.src, s.el);
  }
}

// ---------- spells ----------
function castSpell(id) {
  const p = G.p, sp = p.spells.find(s => s.id === id); if (!sp) return;
  const cost = spellCost(sp); if (p.mp < cost) { msg('You do not have enough magicka.'); ev({ t: 'sfx', s: 'fizzle' }); return; }
  if (S.kind === 'ext' && p.fx.invis && sp.fx.some(f => EFFECTS[f.e].hostile)) delete p.fx.invis;
  p.mp -= cost; for (const s of new Set(sp.fx.map(f => EFFECTS[f.e].s))) useSkill(s);
  ev({ t: 'sfx', s: 'cast_' + (sp.el || 'magic') }); ev({ t: 'castanim', el: sp.el || 'magic' });
  const pl = S.player, f = facing();
  if (sp.tg === 'self') applySpell(sp, null);
  else if (sp.tg === 'touch') { const e = inFront(2.6); if (e) applySpell(sp, e); else if (sp.fx.some(x => x.e === 'open')) applySpell(sp, null); else msg('There is nothing in reach.'); }
  else if (sp.tg === 'around') { for (const e of S.ents.slice()) if (Math.hypot(e.x - pl.x, e.z - pl.z) < 4.5) applySpell(sp, e); ev({ t: 'burst', x: pl.x, y: pl.y + 1, z: pl.z, el: sp.el, big: 1 }); }
  else { const cp = Math.cos(pl.pitch), v = 16; S.shots.push({ from: 'p', spell: sp, el: sp.el || 'magic', x: pl.x + f.x * .6, y: pl.y + pl.eye - .2, z: pl.z + f.z * .6, vx: f.x * v * cp, vy: aimVy(pl.y + pl.eye - .2, v, 0) ?? Math.sin(pl.pitch) * v, vz: f.z * v * cp, life: 3 }); }
}
function rollMag(m) { return m ? m[0] + Math.floor(Math.random() * (m[1] - m[0] + 1)) : 0; }
function applySpell(sp, target) { // target null = the caster
  const p = G.p;
  for (const f of sp.fx) {
    const E = EFFECTS[f.e], mag = rollMag(f.mag);
    if (E.dmg) {
      if (!target) continue;
      if (target.type === 'npc' && !target.hostile) commitCrime('assault', 3, target);
      const M = target.type === 'mon' ? MONSTERS[target.kind] : null;
      damageEnt(target, Math.max(1, Math.round(mag * (M && M.rng === E.el ? .5 : 1))), E.el);
      continue;
    }
    const who = target || null;
    switch (f.e) {
      case 'heal': if (!who) p.hp = Math.min(p.maxhp, p.hp + mag); else who.hp = Math.min(who.maxhp, who.hp + mag); break;
      case 'balm': if (!who) p.fat = Math.min(maxFat(p), p.fat + mag); break;
      case 'cure': if (!who) { p.diseases = []; msg('You are cured.'); } break;
      case 'fortify': if (!who) p.fx.fortify = { t: f.dur, mag }; break;
      case 'shield': if (!who) p.fx.shield = { t: f.dur, mag }; break;
      case 'jump': if (!who) p.fx.jump = { t: f.dur, mag }; break;
      case 'light': if (!who) p.fx.light = { t: f.dur }; break;
      case 'invis': if (!who) { p.fx.invis = { t: f.dur }; for (const e of S.ents) if (e.type === 'mon') e.aggro = false; } break;
      case 'paralyze': if (who) { who.para = f.dur; who.aggro = true; msg(`The ${who.type === 'mon' ? MONSTERS[who.kind].n : who.n} is frozen.`); } break;
      case 'open': openNearby(mag); break;
      case 'mark': p.mark = { where: JSON.parse(JSON.stringify(G.where)), x: S.player.x, z: S.player.z, yaw: S.player.yaw }; msg('You fix this place in your memory.'); break;
      case 'recall': if (!p.mark) { msg('You have not marked anywhere.'); break; } G.where = p.mark.where; G.pos = { x: p.mark.x, z: p.mark.z, yaw: p.mark.yaw, y: 0 }; restoreScene(); msg('The world folds and you are elsewhere.'); return;
      case 'locate': G.locate = G.t + 60 * 24; msg(questTargetHere() ? 'You sense your objective. It is marked on your map.' : 'You sense no objective in this place.'); break;
    }
  }
}
function openNearby(mag) {
  const pl = S.player, f = facing();
  if (S.kind !== 'ext') {
    for (const D of S.g.doors) { const c = tileC(S.g, D.tx, D.ty); if (Math.hypot(c.x - pl.x, c.z - pl.z) < 4 && D.lock) { if (mag >= D.lock) { D.lock = 0; D.open = true; msg('The lock clicks open.'); ev({ t: 'sfx', s: 'unlock' }); } else msg('This lock is too strong for the spell.'); return; } }
    for (const it of S.items || []) if (it.chest && it.lock && Math.hypot(it.x - pl.x, it.z - pl.z) < 3.5) { if (mag >= it.lock) { it.lock = 0; msg('The chest clicks open.'); ev({ t: 'sfx', s: 'unlock' }); } else msg('This lock is too strong for the spell.'); return; }
  } else if (ACT && ACT.k === 'bdoor' && ACT.locked) { ACT.o2.unlocked = G.t; G.unlocked = { loc: ACT.loc, b: ACT.b, t: G.t }; msg('The lock clicks open.'); ev({ t: 'sfx', s: 'unlock' }); return; }
  msg('There is nothing locked nearby.');
}

// ---------- using things ----------
// ACT = what the crosshair points at: npc, loot, door, exit, bdoor (building door), dentry (dungeon entrance), shelf
function lookTarget() {
  const pl = S.player, f = facing(), cands = [];
  const consider = (x, z, d0, o) => { const dx = x - pl.x, dz = z - pl.z, d = Math.hypot(dx, dz); if (d > d0) return; const c = d < .4 ? 1 : (dx * f.x + dz * f.z) / d; if (c < .8) return; if (S.kind !== 'ext' && !los(pl.x, pl.z, x, z)) return; cands.push({ d: d - c, ...o }); };
  for (const e of S.ents) consider(e.x, e.z, e.type === 'npc' ? 4 : 3, e.down ? { k: 'body', e, label: (e.type === 'npc' ? e.n : e.boss || MONSTERS[e.kind].n) + ' (unconscious)' } : { k: e.type === 'npc' ? 'npc' : 'mon', e, label: (e.type === 'npc' ? e.n : e.boss || MONSTERS[e.kind].n) + (e.asleep ? ' (asleep)' : '') });
  for (const it of S.items || []) consider(it.x, it.z, 2.8, { k: 'loot', it, label: it.chest ? (it.lock ? 'Chest (locked)' : 'Chest') : it.corpse ? 'Remains' : 'Loot pile' });
  if (S.kind !== 'ext') {
    for (const D of S.g.doors) { const c = tileC(S.g, D.tx, D.ty); consider(c.x, c.z, 3.2, { k: 'door', D, label: D.lock ? 'Door (locked)' : D.open ? 'Door (open)' : 'Door' }); }
    for (const t of S.g.things) { if (t.kind === 'exit') consider(t.x, t.z, 3.2, { k: 'exit', label: S.kind === 'int' ? 'Door out' : 'Exit' }); if (t.kind === 'shelf') consider(t.x, t.z, 2.6, { k: 'shelf', label: 'Shelves' }); if (t.bench) consider(t.x, t.z, 2.8, { k: 'bench', bench: t.bench, label: BENCH_N[t.bench] }); }
  } else {
    const ci = Math.floor(pl.x / CELL), cj = Math.floor(pl.z / CELL);
    if (typeof herbsNear === 'function') for (const h of herbsNear(pl.x, pl.z, 2.6)) consider(h.x, h.z, 2.6, { k: 'herb', h, label: MISC[HERBS[h.kind]].n });
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const kk = cellIdx(ci + a, cj + b); if (kk < 0 || W.locAt[kk] < 0) continue; const o = W.locs[W.locAt[kk]];
      if (o.kind === 'dungeon') { const E = dungeonEntrance(o); consider(E.x, E.z + E.d / 2, 4, { k: 'dentry', loc: o.id, label: o.n }); continue; }
      if (isStopTown(o) && coachLines(o).length) { const C = coachStop(o); consider(C.x, C.z, 6, { k: 'coach', loc: o.id, label: 'Stagecoach' }); }
      const T = genTown(o); if (Math.abs(pl.x - T.cx) > T.half + 20 || Math.abs(pl.z - T.cz) > T.half + 20) continue;
      for (const B of T.blds) { const st = buildingOpen(o, B); consider(B.dx, B.dz, 3.4, { k: 'bdoor', loc: o.id, b: B.i, o2: B, locked: !st, label: B.n + (st ? '' : ' (closed)') }); }
    }
  }
  cands.sort((a, b) => a.d - b.d); return cands[0] || null;
}
function buildingOpen(o, B) {
  if (G.unlocked && G.unlocked.loc === o.id && G.unlocked.b === B.i && G.t - G.unlocked.t < 120) return true;
  const [a, b] = BUILDINGS[B.type].open, h = clock().hour;
  return a < b ? h >= a && h < b : h >= a || h < b;
}
function activate() {
  const A = ACT; if (!A) return;
  const p = G.p;
  if (A.k === 'npc') {
    if (IN.sneak) return pickpocket(A.e);
    return ev({ t: 'talk', e: A.e });
  }
  if (A.k === 'mon') return A.e.parley && !A.e.aggro ? ev({ t: 'talk', e: A.e }) : msg(`You see a ${A.label}.`);
  if (A.k === 'body') return A.e.boss ? ev({ t: 'talk', e: A.e }) : ev({ t: 'loot', it: A.e.pocket });
  if (A.k === 'bench') return ev({ t: 'bench', kind: A.bench });
  if (A.k === 'coach') return ev({ t: 'coach', loc: A.loc });
  if (A.k === 'herb') return pickHerb(A.h);
  if (A.k === 'loot') {
    if (A.it.chest && A.it.lock) return pickLock(A.it, () => { A.it.lock = 0; keepPile(A.it); });
    if (A.it.owned && !IN.sneak) return msg('That is not yours. (Sneak, X, to help yourself.)');
    return ev({ t: 'loot', it: A.it });
  }
  if (A.k === 'door') {
    if (A.D.lock) return pickLock(A.D, () => { A.D.lock = 0; A.D.open = true; });
    A.D.open = !A.D.open; ev({ t: 'sfx', s: 'door' });
    // don't close a door on yourself
    if (!A.D.open && tileAt(S.g, S.player.x, S.player.z) === A.D.ty * S.g.w + A.D.tx) A.D.open = true;
    return;
  }
  if (A.k === 'exit') { if (S.kind === 'int') exitBuilding(); else exitDungeon(); return; }
  if (A.k === 'shelf') { if (IN.sneak) return ev({ t: 'steal' }); return msg('Talk to the shopkeeper to buy. (Sneak, X, to help yourself.)'); }
  if (A.k === 'dentry') { if (W.locs[A.loc].mq === 'deep' && G.mq.stage < 6) return msg('A great door hums across the entrance. It is tuned to three frequencies you do not have.'); return enterDungeon(A.loc); }
  if (A.k === 'bdoor') {
    if (A.locked) {
      if (A.o2.type === 'house' || IN.sneak) { const lk = { lock: 20 + (A.o2.quality * 8) }; return pickLock(lk, () => { G.unlocked = { loc: A.loc, b: A.b, t: G.t }; commitCrime('trespass', 1, null, .35); }); }
      const [a, b] = BUILDINGS[A.o2.type].open; return msg(`${A.o2.n} is closed. Open ${a}:00 to ${b}:00.`);
    }
    return enterBuilding(A.loc, A.b);
  }
}
function pickLock(L, onOpen) {
  const p = G.p, chance = clamp(skill(p, 'lockpicking') * 1.2 - L.lock + 25 + (attr(p, 'agi') - 50) / 5, 2, 95);
  useSkill('lockpicking');
  if (Math.random() * 100 < chance) { onOpen(); msg('You pick the lock.'); ev({ t: 'sfx', s: 'unlock' }); }
  else { msg('You fail to pick the lock.'); ev({ t: 'sfx', s: 'pick' }); }
}
function pickpocket(e) {
  const p = G.p, chance = clamp(skill(p, 'pickpocket') + (attr(p, 'agi') - 50) / 3 + (attr(p, 'luk') - 50) / 5 - 10, 3, 90);
  useSkill('pickpocket');
  if (Math.random() * 100 < chance) { const g = 2 + Math.floor(Math.random() * 25); p.gold += g; msg(`You lift ${g} gold from ${e.n}.`); }
  else { msg(`${e.n} catches your hand!`); commitCrime('pickpocket', 2, e, 1); }
}

// ---------- crime + the law ----------
function commitCrime(kind, sev, victim, chanceSeen = 1) {
  if (S.kind === 'dun') return;
  const reg = G.where.k === 'ext' ? regionAt(S.player.x, S.player.z) : W.locs[G.where.loc].reg;
  if (victim && victim.type === 'npc' && !victim.down && !victim.asleep && typeof grudge === 'function') grudge(victim);
  const witness = S.ents.some(e => e.type === 'npc' && e !== victim && !e.down && !e.asleep && Math.hypot(e.x - S.player.x, e.z - S.player.z) < 16 && los(e.x, e.z, S.player.x, S.player.z)) || (victim && victim.hp > 0 && !victim.down && !victim.asleep);
  if (!witness || Math.random() > chanceSeen) return;
  G.p.crime[reg] = (G.p.crime[reg] || 0) + sev; G.p.rep[reg] = (G.p.rep[reg] || 0) - sev * 2;
  if (victim && victim.type === 'npc') { victim.flee = 10; }
  msg({ assault: 'Assault! The guards have been called.', murder: 'Murder! The guards are coming for you.', theft: 'Thief! The guards are coming.', pickpocket: 'Pickpocket! Guards!', trespass: 'Someone saw you break in. Guards!', menace: 'You were warned. The guards have been called.' }[kind] || 'Crime!');
  callGuards(sev);
}
function callGuards(sev) {
  const pl = S.player, n = sev >= 8 ? 3 : 2;
  if (S.ents.some(e => e.kind === 'guard')) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, d = S.kind === 'ext' ? 14 : 4;
    let x = pl.x + Math.cos(a) * d, z = pl.z + Math.sin(a) * d;
    if (S.kind !== 'ext') { const ex = S.g.things.find(t => t.kind === 'exit'); x = ex.x + (i - 1) * .8; z = ex.z - 1.2; }
    spawnMonster('guard', x, floorAt(x, z), z, { arrest: true, aggro: true });
  }
}
function surrender() {
  const reg = W.locs[G.where.loc] ? W.locs[G.where.loc].reg : regionAt(S.player.x, S.player.z), sev = G.p.crime[reg] || 1;
  const fine = sev * 60;
  for (const e of S.ents.filter(e => e.kind === 'guard')) S.ents.splice(S.ents.indexOf(e), 1);
  G.p.crime[reg] = 0;
  if (G.p.gold >= fine) { G.p.gold -= fine; msg(`You pay a fine of ${fine} gold.`); return `You are fined ${fine} gold and released.`; }
  const days = Math.ceil(sev / 2); G.t += days * MIN_DAY; G.p.gold = 0; msg(`You serve ${days} day(s) in jail.`);
  return `You cannot pay the ${fine} gold fine. You serve ${days} day${days > 1 ? 's' : ''} in the ${REGIONS[reg].n} jail. Your purse is confiscated.`;
}
function resistArrest() { for (const e of S.ents.filter(e => e.kind === 'guard')) { e.fight = true; e.arrest = false; } }

// ---------- exterior life ----------
function extTick(dt) {
  const pl = S.player, k = cellOf(pl.x, pl.z);
  if (k !== S.npcCell) { S.npcCell = k; discoverNear(pl.x, pl.z); spawnTownsfolk(); }
  // night creatures in the wilderness and outside the walls
  S.spawnT = (S.spawnT || 0) + dt;
  if (S.spawnT > 25) {
    S.spawnT = 0;
    const mons = S.ents.filter(e => e.type === 'mon').length, inTown = townHere();
    if (isNight() && !S.ride && mons < 4 && (!inTown || Math.random() < .25)) {
      const cl = REGIONS[regionAt(pl.x, pl.z)].cl, pool = { sage: ['rat', 'coyote', 'spider', 'thug', 'saguaro', 'ghost', 'rogue', 'wraith'], playa: ['rat', 'bat', 'coyote', 'thug', 'ghost', 'golem'], red: ['rat', 'saguaro', 'coyote', 'thug', 'golem', 'sponsor'], range: ['bat', 'coyote', 'spider', 'imp', 'rogue', 'golem', 'wraith'], pine: ['spider', 'bat', 'skeleton', 'zombie', 'ghost', 'sponsor'], lake: ['rat', 'bat', 'zombie', 'thug', 'ghost', 'focus'] }[cl];
      const ok = pool.filter(m => MONSTERS[m].lvl <= G.p.level + 2), kind = ok[Math.floor(Math.random() * ok.length)] || 'rat';
      const a = Math.random() * Math.PI * 2, x = pl.x + Math.cos(a) * 40, z = pl.z + Math.sin(a) * 40;
      const n = PACKS.has(kind) ? 2 + (Math.random() < .4 ? 1 : 0) : 1, pack = 'pk' + Math.random().toString(36).slice(2, 6); // coyotes and jackalopes run in packs
      for (let i = 0; i < n; i++) { const px = x + (i % 2 ? 2.5 : -1) * Math.min(i, 1), pz = z + i * 1.8; if (walkableCell(px, pz) && heightAt(px, pz) > 0 && !extBlock(px, pz, .5)) spawnMonster(kind, px, heightAt(px, pz), pz, { pack }); }
    }
    // forget things far away
    for (const e of S.ents.slice()) if (Math.hypot(e.x - pl.x, e.z - pl.z) > 160) S.ents.splice(S.ents.indexOf(e), 1);
  }
}
function townHere() { const pl = S.player, k = cellOf(pl.x, pl.z); if (k < 0 || W.locAt[k] < 0) return null; const o = W.locs[W.locAt[k]]; return o.kind === 'dungeon' ? null : o; }
// ---------- the stagecoach: a real coach on the real highways, town to town, ridden in real time ----------
// Each town and city has one stop just outside its gate. A line runs to every town you can reach by road through villages only;
// the coach skirts each settlement on a circle that clears it and follows the highway between. Space hops off, E dozes to the stop.
const COACH_V = 16; // m/s
const ringR = o => o._cr || (o._cr = genTown(o).blds.reduce((r, B) => Math.max(r, Math.hypot(B.x - (o.cx + .5) * CELL, B.z - (o.cy + .5) * CELL) + Math.hypot(B.w, B.d) / 2), genTown(o).walls ? genTown(o).walls.half * 1.42 : 0) + 10);
const isStopTown = o => o && (o.kind === 'town' || o.kind === 'city');
function coachStop(o) {
  if (o._cs) return o._cs;
  const cx = (o.cx + .5) * CELL, cz = (o.cy + .5) * CELL, g = gateSpot(o), rs = Math.min(ringR(o), Math.hypot(g.x - cx, g.z - cz) + 10), a = Math.atan2(g.z - cz, g.x - cx) + 6 / rs; // just past the gate, a little to one side
  return o._cs = { x: cx + Math.cos(a) * rs, z: cz + Math.sin(a) * rs, a };
}
function coachRoute(ids) { // node ids -> polyline round each settlement and along the roads between
  const pts = [], C = id => ({ x: (W.locs[id].cx + .5) * CELL, z: (W.locs[id].cy + .5) * CELL }), ang = (a, b) => Math.atan2(C(b).z - C(a).z, C(b).x - C(a).x);
  ids.forEach((id, i) => {
    const c = C(id), r = ringR(W.locs[id]), a0 = i ? ang(id, ids[i - 1]) : coachStop(W.locs[id]).a, a1 = i < ids.length - 1 ? ang(id, ids[i + 1]) : coachStop(W.locs[id]).a;
    let d = a1 - a0; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; const n = Math.max(1, Math.ceil(Math.abs(d) * r / 6));
    if (!i) pts.push(coachStop(W.locs[id])); // the spur out from the stop to the ring, and back in at the far end
    for (let j = 0; j <= n; j++) pts.push({ x: c.x + Math.cos(a0 + d * j / n) * r, z: c.z + Math.sin(a0 + d * j / n) * r });
    if (i === ids.length - 1) pts.push(coachStop(W.locs[id]));
  });
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
  return { pts, cum, L: cum[cum.length - 1] };
}
function coachAt(R, s) { let i = 1; while (i < R.cum.length - 1 && R.cum[i] < s) i++; const a = R.pts[i - 1], b = R.pts[i], t = clamp((s - R.cum[i - 1]) / (R.cum[i] - R.cum[i - 1] || 1), 0, 1); return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, yaw: Math.atan2(a.x - b.x, a.z - b.z) }; }
function coachLines(o) { // every town reachable by road through villages only
  if (o._cl) return o._cl;
  const out = [], seen = new Set([o.id]), q = [[o.id]];
  while (q.length) { const path = q.shift(), id = path[path.length - 1]; for (const R of W.roads) { if (R.a !== id && R.b !== id) continue; const n = R.a === id ? R.b : R.a; if (seen.has(n)) continue; seen.add(n); const L = W.locs[n], p2 = [...path, n]; if (isStopTown(L)) out.push(p2); else if (L.kind === 'village' && p2.length < 4) q.push(p2); } }
  return o._cl = out.map(ids => ({ to: ids[ids.length - 1], via: ids.slice(1, -1), R: coachRoute(ids) })).filter(l => l.R.L < 7000 && coachClear(l.R)).map(l => ({ ...l, fare: Math.round(l.R.L / CELL * 3) + 5, mins: Math.round(l.R.L / COACH_V * TIMESCALE / 60) }));
}
const coachClear = R => { for (let s = 0; s < R.L; s += 4) { const c = coachAt(R, s); if (heightAt(c.x, c.z) < -.5 || extBlock(c.x, c.z, 1)) return false; } return true; }; // dry, and through nobody's house
function coachBoard(from, line) {
  if (G.p.gold < line.fare) return 'You cannot afford the fare.';
  G.p.gold -= line.fare; S.ride = { ...line, s: 0, ...coachAt(line.R, 0) }; G.p.sheathed = true; IN.jump = IN.use = 0;
  msg(`You climb up beside the driver. Next stop: ${W.locs[line.to].n}. (Space: hop off. E: doze.)`); ev({ t: 'sfx', s: 'door' }); return null;
}
function rideTick(dt) {
  const R = S.ride, pl = S.player;
  if (IN.jump) return leaveCoach(2.6, 'You hop down from the coach.');
  let v = COACH_V * dt; if (IN.use) { v = R.R.L - R.s; G.t += v / COACH_V * TIMESCALE / 60; msg('You doze off to the rattle of the wheels.'); }
  IN.attack = IN.jump = IN.use = 0; IN.swing = IN.cast = null; ACT = null;
  R.s = Math.min(R.R.L, R.s + v); const c = coachAt(R.R, R.s);
  let d = c.yaw - R.yaw; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; d *= Math.min(1, dt * 3); R.yaw += d; pl.yaw += d; // the bench turns with the coach
  const fx = -Math.sin(R.yaw), fz = -Math.cos(R.yaw); pl.x = c.x + fx * 1.2 - fz * .45; pl.z = c.z + fz * 1.2 + fx * .45; pl.y = Math.max(heightAt(c.x, c.z), -.9) + 1.1; pl.vy = 0; pl.ground = true;
  R.x = c.x; R.z = c.z;
  if (R.s >= R.R.L) { const o = W.locs[R.to]; leaveCoach(2.6, `The coach pulls in at ${o.n}.`); discover(o.id); if (OPTS.autosave) saveGame('auto', 'Autosave — ' + o.n); }
}
function leaveCoach(side, m) {
  const R = S.ride, pl = S.player, rx = Math.cos(R.yaw), rz = -Math.sin(R.yaw); S.ride = null; if (R.s < R.R.L) S.away = { R: R.R, s: R.s, yaw: R.yaw }; // it drives on without you
  for (const k of [1, -1, 2, -2]) { const x = R.x + rx * side * k, z = R.z + rz * side * k; if (heightAt(x, z) > -.5 && !extBlock(x, z, pl.r)) { pl.x = x; pl.z = z; break; } }
  pl.y = Math.max(heightAt(pl.x, pl.z), -.9); msg(m);
}

// spawnTownsfolk: life.js (who is out depends on the hour)

// ---------- rest + time passing ----------
function canRest(mode) {
  if (S.ents.some(e => e.type === 'mon' && e.aggro && Math.hypot(e.x - S.player.x, e.z - S.player.z) < 30)) return 'You cannot rest with enemies nearby.';
  if (S.kind === 'ext' && townHere() && mode !== 'loiter') return OPTS.loiter ? 'You cannot rest in the street. (You can loiter.)' : 'You cannot rest in the street.';
  if (S.kind === 'int' && mode !== 'loiter' && !(G.room && G.room.loc === G.where.loc && G.room.b === G.where.b && G.t < G.room.until) && S.B.type !== 'house') return 'You need to rent a room to sleep here.';
  return null;
}
function rest(hours, mode) { // mode: 'heal' (until healed), 'hours', 'loiter'
  const p = G.p, why = canRest(mode); if (why) { msg(why); return { stopped: why }; }
  const safe = S.kind === 'int', mpMax = maxMp(p);
  let h = 0, interrupted = null;
  const lim = mode === 'heal' ? 99 : hours;
  while (h < lim) {
    if (mode === 'heal' && p.hp >= p.maxhp && p.fat >= maxFat(p) && (p.mp >= mpMax || p.cls.dis.includes('stunted'))) break;
    G.t += 60; h++;
    if (mode !== 'loiter') {
      p.hp = Math.min(p.maxhp, p.hp + Math.max(1, Math.round(p.maxhp * .1 * (p.cls.adv.includes('rapidheal') ? 2 : 1))));
      p.fat = Math.min(maxFat(p), p.fat + maxFat(p) / 3);
      if (!p.cls.dis.includes('stunted')) p.mp = Math.min(mpMax, p.mp + Math.max(1, Math.round(mpMax * .15)));
    }
    if (!safe && Math.random() < (S.kind === 'dun' ? .1 : isNight() ? .07 : .02)) {
      const pl = S.player, a = Math.random() * Math.PI * 2, x = pl.x + Math.cos(a) * 6, z = pl.z + Math.sin(a) * 6;
      const kind = S.kind === 'dun' ? pickMonster(S.g.theme, Math.random(), p.level) : 'thug';
      const e = spawnMonster(kind, x, floorAt(x, z), z, { aggro: true });
      if (S.kind === 'dun') { const g = S.g, k = tileAt(g, x, z); if (k < 0 || g.solid[k]) { e.x = pl.x + Math.cos(a) * 2; e.z = pl.z + Math.sin(a) * 2; if (tileBlocked(g, tileAt(g, e.x, e.z), pl.y)) { e.x = pl.x; e.z = pl.z + .1; } } }
      interrupted = `You are awakened by a ${MONSTERS[kind].n}!`; break;
    }
    if (typeof questTick === 'function') questTick();
  }
  if (interrupted) msg(interrupted); else msg(`You rest for ${h} hour${h === 1 ? '' : 's'}.`);
  if (S.kind === 'ext') { S.npcCell = -1; }
  return { h, interrupted };
}

// ---------- fast travel ----------
function travelPlan(o, opt) {
  const pl = S.player, from = G.where.k === 'ext' ? { x: pl.x / CELL, z: pl.z / CELL } : { x: W.locs[G.where.loc].cx + .5, z: W.locs[G.where.loc].cy + .5 };
  const dist = Math.hypot(o.cx + .5 - from.x, o.cy + .5 - from.z);
  const coachOK = o.kind !== 'dungeon' && o.kind !== 'village' && G.where.k !== 'dun' && (() => { const here = G.where.k === 'ext' ? townHere() : W.locs[G.where.loc]; return here && here.kind !== 'village' && here.kind !== 'dungeon'; })();
  let perCell = 2.6; if (opt.coach && coachOK && o.kind !== 'oddity') perCell = 1.1; else if (G.p.horse) perCell = G.p.cart ? 1.7 : 1.5; else if (G.p.cart) perCell = 2.9;
  if (opt.cautious) perCell *= 1.3;
  const hours = Math.max(1, Math.round(dist * perCell)), nights = Math.floor(hours / 24 + (clock().hour + hours % 24 >= 22 ? 1 : 0));
  let cost = opt.coach && coachOK ? Math.round(dist * 3) + 5 : 0;
  if (opt.inns || (opt.coach && coachOK)) cost += nights * (8 + G.p.level * 2);
  return { dist, hours, nights, cost, coachOK, days: Math.floor(hours / 24), rem: hours % 24 };
}
function travelTo(o, opt) {
  const P = travelPlan(o, opt), p = G.p;
  if (p.gold < P.cost) return 'You cannot afford that.';
  p.gold -= P.cost; G.t += P.hours * 60;
  if (opt.cautious || opt.inns || opt.coach) { p.hp = p.maxhp; p.fat = maxFat(p); if (!p.cls.dis.includes('stunted')) p.mp = maxMp(p); }
  else { p.fat = Math.round(maxFat(p) * .5); p.hp = Math.max(1, Math.round(p.hp * .9)); }
  if (o.kind === 'dungeon') enterTownAt(o.id); else enterTownAt(o.id);
  // camping out and moving fast both risk an ambush on arrival
  if (!opt.inns && !opt.coach && Math.random() < (opt.cautious ? .1 : .25)) {
    const pl = S.player; const kind = ['thug', 'rat', 'spider', 'rogue', 'ghost'].filter(k => MONSTERS[k].lvl <= p.level + 2).pop();
    for (let i = 0; i < 2; i++) spawnMonster(kind, pl.x + 8 + i * 2, heightAt(pl.x + 8 + i * 2, pl.z - 6), pl.z - 6, { aggro: true });
    msg('You are ambushed on the road!');
  }
  msg(`You arrive at ${o.n} after ${P.days ? P.days + ' day' + (P.days > 1 ? 's' : '') + ' ' : ''}${P.rem} hour${P.rem === 1 ? '' : 's'}.`);
  if (typeof questTick === 'function') questTick();
  if (OPTS.autosave) saveGame('auto', 'Autosave — ' + o.n);
  return null;
}
