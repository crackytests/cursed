'use strict';
// ===== DEAD AIR: life. The Gothic layer on top of the Daggerfall one: townsfolk keep a day (home, street, tavern, bed),
// mind a drawn weapon, throw you out of their house, remember who hit them. Herbs off the land, trophies off kills,
// and three workbenches: alchemy, the anvil, the enchanter's table. Loaded after court.js. =====

// ---------- grudges: hit someone, rob them, wake them up, and they remember for three days ----------
const npcKey = e => 'L' + e.look;
function grudge(e) { if (e.look == null) return; (G.grudge = G.grudge || {})[npcKey(e)] = G.t + 3 * MIN_DAY; }
function hasGrudge(e) { const t = e.look != null && (G.grudge || {})[npcKey(e)]; return !!t && t > G.t; }
const bark = (e, line) => msg(`${e.n}: "${line}"`);
const WEAPON_BARK = ['Put that away!', 'Hey, watch where you point that thing!', 'Easy! Easy with that.', 'Sheathe it, friend. This is a town.', 'Whoa. Whoa. Put it down.'];
const WEAPON_TALK = ['Put that thing away before you talk to me.', 'Not with a blade out. Away with it.', 'You want to talk, or you want to fight? Sheathe it.'];
const EVICT1 = ['Hey! What are you doing in my house?', 'Who let you in? Out!', 'This is a private home. Get out.', 'Can I help you? No? Then get out of my house.'];
const WAKE_BARK = ['Thief! Get out of my house!', 'Wha— who are you? HELP! GUARDS!', 'Burglar! In my bedroom!'];
const GRUDGE = ['You! Get away from me.', 'I remember you. Keep walking.', 'After what you did? Not a chance.', 'Stay back or I scream for the guard.'];

// ---------- the day: a person's whereabouts, the same every time for a given hour ----------
function lifeState(P, t = G.t) {
  const day = Math.floor(t / MIN_DAY), h = (t % MIN_DAY) / 60, r = makeRng(hash32(P.pid + ':' + day));
  const j = (r() - .5) * 1.2, out = r() < .65, eve = r(), owl = r() < .1; // half an hour either way, so a street doesn't empty all at once
  if (h < 6 + j) return owl && h < 1 ? 'street' : 'sleep';
  if (h < 8 + j) return 'home';
  if (h < 18 + j) return out ? 'street' : 'home';
  if (h < 22 + j) return eve < .35 ? 'tavern' : eve < .6 ? 'street' : 'home';
  return owl ? 'street' : 'sleep';
}
function townFolk(o) { return Object.values(townPeople(o)).flat(); }
function personOf(pid) { const o = W.locs[parseInt(pid)]; return townFolk(o).find(P => P.pid === pid); }
function doorOut(B) { const dx = [0, 1, 0, -1][B.door], dz = [-1, 0, 1, 0][B.door]; return { x: B.dx + dx * 2.2, z: B.dz + dz * 2.2 }; }
function personEnt(P, x, z, extra = {}) { return { id: 'P' + P.pid, pid: P.pid, type: 'npc', role: 'commoner', look: P.look, n: P.n, x, y: S.kind === 'ext' ? heightAt(x, z) : 0, z, yaw: 0, home: { x, z }, anim: Math.random() * 9, hp: 40, maxhp: 40, loc: P.loc, ...extra }; }
const walker = (e, T, r) => Object.assign(e, { walkTown: T, walkRandom: r });

// the street: the residents who are out right now, travellers to fill the day, and the guard
function spawnTownsfolk() {
  for (const e of S.ents.slice()) if (e.type === 'npc' && !e.keep) S.ents.splice(S.ents.indexOf(e), 1);
  const o = townHere(); S.lifeTown = o ? o.id : -1; if (!o || o.n === 'Rhyolite') return;
  if (o.kind === 'oddity') { if (o.odd === 'caterpillar') S.ents.push({ id: 'caterpillar', type: 'npc', role: 'caterpillar', n: 'The Caterpillar', still: 1, keep: 0, x: (o.cx + .5) * CELL, y: o.h, z: (o.cy + .5) * CELL, yaw: 0, home: { x: 0, z: 0 }, anim: 0, hp: 999, maxhp: 999, look: 0 }); return; }
  const T = genTown(o), night = isNight(), r = makeRng(hash32(o.id + ':' + Math.floor(G.t / 60)));
  const cap = o.kind === 'city' ? 14 : o.kind === 'town' ? 9 : 5, open = T.streets.concat(T.squares); // a camp with no streets uses its whole ground
  const spot = () => { for (let k = 0; k < 8; k++) { const q = open.length ? r.pick(open) : [T.cx - T.half, T.cz - T.half, T.cx + T.half, T.cz + T.half], s = { x: q[0] + r() * (q[2] - q[0]), z: q[1] + r() * (q[3] - q[1]) }; if (pedestrianClear(s.x, s.z, .5)) return s; } return null; };
  let out = 0;
  for (const P of townFolk(o)) if (lifeState(P) === 'street') { const s = spot(); if (s) { S.ents.push(walker(personEnt(P, s.x, s.z), T, r)); out++; } }
  const vis = Math.max(0, Math.round(cap * (night ? .1 : 1)) - out);
  for (let i = 0; i < vis; i++) { const s = spot(); if (!s) continue; const look = personLook(r, o.reg); S.ents.push(walker({ id: 'tn' + i, type: 'npc', role: 'commoner', look, n: personName(look), x: s.x, y: heightAt(s.x, s.z), z: s.z, yaw: 0, home: { x: T.cx, z: T.cz }, anim: r() * 9, hp: 40, maxhp: 40, loc: o.id }, T, r)); }
  for (let i = 0; i < (night ? 3 : 2); i++) { const s = spot(); if (s) S.ents.push(walker({ id: 'tg' + i, type: 'npc', role: 'guard', look: r.int(1e6), n: 'Heart Guard', x: s.x, y: heightAt(s.x, s.z), z: s.z, yaw: 0, home: { x: T.cx, z: T.cz }, anim: r() * 9, hp: 40, maxhp: 40, loc: o.id }, T, r)); }
}
// as the hours turn: people come out of their doors, and walk back to them (home, or the tavern) and go in
function streetSchedule() {
  const o = townHere(); if (!o || o.kind === 'oddity' || o.n === 'Rhyolite' || S.lifeTown !== o.id) return;
  const T = genTown(o), tav = T.blds.find(b => b.type === 'tavern');
  for (const P of townFolk(o)) {
    const st = lifeState(P), e = S.ents.find(x => x.pid === P.pid);
    if (st === 'street' && !e) { const B = lifeState(P, G.t - 30) === 'tavern' && tav ? tav : T.blds[P.house], d = doorOut(B); if (pedestrianClear(d.x, d.z, .4)) S.ents.push(walker(personEnt(P, d.x, d.z), T, makeRng(hash32(P.pid + G.t)))); }
    else if (st !== 'street' && e && !e.goal && !e.down && !(e.flee > 0)) { e.goal = { ...doorOut(st === 'tavern' && tav ? tav : T.blds[P.house]), gone: 1 }; e.route = null; }
  }
}
// a route through the town's walk graph to a point (a door)
function lifeRoute(T, x, z, tx, tz) {
  const nodes = townWalkGraph(T), near = (px, pz) => {
    const c = []; nodes.forEach((n, i) => { if (n && n.links.length) c.push([(n.x - px) ** 2 + (n.z - pz) ** 2, i]); }); c.sort((a, b) => a[0] - b[0]);
    const ok = c.slice(0, 6).find(([, i]) => pedestrianSegment(px, pz, nodes[i].x, nodes[i].z, .3)); return ok ? ok[1] : c.length ? c[0][1] : -1;
  };
  const a = near(x, z), b = near(tx, tz); if (a < 0 || b < 0) return [{ x: tx, z: tz }];
  const par = new Map([[a, -1]]), q = [a];
  for (let h = 0; h < q.length && !par.has(b); h++) for (const j of nodes[q[h]].links) if (!par.has(j)) { par.set(j, q[h]); q.push(j); }
  if (!par.has(b)) return [{ x: tx, z: tz }];
  const path = []; for (let i = b; i !== -1; i = par.get(i)) path.push({ x: nodes[i].x, z: nodes[i].z });
  path.reverse(); path.push({ x: tx, z: tz }); return path;
}
function lifeWalk(e, dt) {
  const g = e.goal;
  if (!e.route) e.route = S.kind === 'ext' ? lifeRoute(e.walkTown || genTown(W.locs[e.loc]), e.x, e.z, g.x, g.z) : [{ x: g.x, z: g.z }];
  const n = e.route[0]; if (!n) return lifeArrive(e);
  const dx = n.x - e.x, dz = n.z - e.z, d = Math.hypot(dx, dz);
  if (d < .3) { e.route.shift(); if (!e.route.length) lifeArrive(e); return; }
  const step = Math.min(d, 1.4 * dt), x = e.x + dx / d * step, z = e.z + dz / d * step;
  if (S.kind === 'ext') { if (pedestrianSegment(e.x, e.z, x, z, .3)) { e.x = x; e.z = z; } else e.stuck = (e.stuck || 0) + dt; }
  else { const b = { x: e.x, z: e.z, r: .35 }; moveCircle(b, x - e.x, z - e.z); if (Math.hypot(b.x - e.x, b.z - e.z) < step * .3) e.stuck = (e.stuck || 0) + dt; e.x = b.x; e.z = b.z; }
  if (e.stuck > 3) { e.x = n.x; e.z = n.z; e.stuck = 0; } // squeeze past whoever is in the way
  e.yaw = Math.atan2(dx, dz); e.state = 'walk';
}
function lifeArrive(e) {
  const g = e.goal; e.goal = null; e.route = null; e.state = 'idle';
  if (g.gone) { S.ents.splice(S.ents.indexOf(e), 1); return; }
  if (g.sleep) e.asleep = true;
  e.home = { x: e.x, z: e.z };
}

// ---------- indoors ----------
const roomSpot = (g, R) => { // a free bit of floor: not in a wall, a table, or someone else
  const taken = (x, z) => S.ents.concat(g.things).some(o => Math.hypot(o.x - x, o.z - z) < 1);
  for (let k = 0; k < 30; k++) { const x = (R.x + .2 + Math.random() * (R.w - .4)) * g.T, z = (R.y + .2 + Math.random() * (R.h - .4)) * g.T; if (!g.solid[tileAt(g, x, z)] && !g.boxes.some(b => x > b.x0 - .5 && x < b.x1 + .5 && z > b.z0 - .5 && z < b.z1 + .5) && !taken(x, z)) return { x, z }; }
  return { x: (R.cx + .5) * g.T, z: (R.cy + .5) * g.T };
};
function bedFor(P) { const beds = S.g.things.filter(t => t.kind === 'deco' && t.what === 'bed'), k = +P.pid.split('k')[1] || 0, b = beds[k % Math.max(1, beds.length)]; return b ? { x: b.x, z: b.z, sleep: 1 } : { x: S.g.start.x, z: S.g.start.z - 3, sleep: 1 }; }
function spotFor(P) { const t = S.g.things.find(t => t.pid === P.pid); return t ? { x: t.x, z: t.z } : roomSpot(S.g, S.g.rooms[0]); }
const isTownTavern = (o, B) => B.type === 'tavern' && genTown(o).blds.find(b => b.type === 'tavern') === B;
function lifePopulate(S) {
  const B = S.B, o = S.o;
  if (B.type === 'house') for (const e of S.ents.filter(e => e.pid)) {
    const P = personOf(e.pid), st = P && lifeState(P);
    if (st === 'sleep') { const b = bedFor(P); e.x = b.x; e.z = b.z; e.asleep = true; } else if (st !== 'home') S.ents.splice(S.ents.indexOf(e), 1);
  }
  if (B.type === 'tavern') {
    if (clock().hour < 6) S.ents.filter(e => e.role === 'patron').slice(1).forEach(e => S.ents.splice(S.ents.indexOf(e), 1)); // the small hours: one regular left
    if (isTownTavern(o, B)) for (const P of townFolk(o)) if (lifeState(P) === 'tavern') { const s = roomSpot(S.g, S.g.rooms[0]); S.ents.push(personEnt(P, s.x, s.z, { role: 'patron', still: 1 })); }
  }
  if (!buildingOpen(o, B)) for (const e of S.ents.filter(e => ['keeper', 'member', 'trainer'].includes(e.role))) S.ents.splice(S.ents.indexOf(e), 1); // after hours nobody minds the counter
}
function houseSchedule() {
  syncStoryCast();
  hearStudioSet();
  const B = S.B, o = S.o, ex = S.g.things.find(t => t.kind === 'exit'); if (!ex) return;
  const enter = (P, role, goal) => { const e = personEnt(P, ex.x, ex.z - 1, { role }); e.goal = goal; S.ents.push(e); };
  if (B.type === 'house') for (const P of townPeople(o)[B.i] || []) {
    const st = lifeState(P), e = S.ents.find(x => x.pid === P.pid), home = st === 'home' || st === 'sleep';
    if (!e) { if (home) enter(P, 'resident', st === 'sleep' ? bedFor(P) : spotFor(P)); continue; }
    if (e.goal || e.down || e.flee > 0) continue;
    if (!home) { e.asleep = false; e.goal = { x: ex.x, z: ex.z - .6, gone: 1 }; e.route = null; }
    else if (st === 'sleep' && !e.asleep && !S.ev) { e.goal = bedFor(P); e.route = null; }
    else if (st === 'home' && e.asleep) { e.asleep = false; bark(e, 'Mm. Morning already.'); }
  }
  if (isTownTavern(o, B)) for (const P of townFolk(o)) {
    const st = lifeState(P), e = S.ents.find(x => x.pid === P.pid);
    if (st === 'tavern' && !e) enter(P, 'patron', roomSpot(S.g, S.g.rooms[0]));
    else if (st !== 'tavern' && e && !e.goal && !e.down) { e.goal = { x: ex.x, z: ex.z - .6, gone: 1 }; e.route = null; }
  }
}

// ---------- reactions ----------
const awakeNpcs = rad => { const pl = S.player; return S.ents.filter(e => e.type === 'npc' && KO_ROLES.has(e.role) && !e.down && !e.asleep && !e.hostile && Math.hypot(e.x - pl.x, e.z - pl.z) < rad && los(e.x, e.z, pl.x, pl.z)).sort((a, b) => Math.hypot(a.x - pl.x, a.z - pl.z) - Math.hypot(b.x - pl.x, b.z - pl.z)); };
// a blade out in town: folk flinch, the guard warns you twice, then calls it in
function reactWeapon(step) {
  const p = G.p, pl = S.player, fighting = S.ents.some(e => e.type === 'mon' && e.aggro && Math.hypot(e.x - pl.x, e.z - pl.z) < 25);
  if (p.sheathed || fighting || S.kind === 'dun' || (S.kind === 'ext' && !townHere())) { S.drawT = S.guardT = S.warned = 0; S.drawBark = 0; return; }
  S.drawT = (S.drawT || 0) + step;
  const near = awakeNpcs(6)[0];
  if (near && S.drawT >= 1 && !S.drawBark) { S.drawBark = 1; bark(near, pickLine(near.role === 'guard' ? ['Put that weapon away. Now.'] : WEAPON_BARK, near)); if (near.role !== 'guard') near.flee = 1.2; }
  const guard = awakeNpcs(10).find(e => e.role === 'guard'); if (!guard) return;
  S.guardT = (S.guardT || 0) + step; S.warned = S.warned || 0;
  if (S.guardT >= 7 && S.warned < 2) { S.warned = 2; bark(guard, 'Last warning. Sheathe it, or spend the night in a cell.'); ev({ t: 'sfx', s: 'halt' }); }
  else if (S.guardT >= 13 && S.warned < 3) { S.warned = 3; commitCrime('menace', 1, null); }
  else if (S.guardT >= 1 && S.warned < 1) { S.warned = 1; if (near !== guard) bark(guard, 'Put that weapon away. Now.'); }
}
// in someone's home by day: they tell you to leave, then tell you again, then shout for the guard
function evictTick(step) {
  if (S.B.type !== 'house') return;
  const R = awakeNpcs(30).find(e => e.role === 'resident'); if (!R) return;
  S.evictT = (S.evictT || 0) + step;
  if (!S.ev) { S.ev = 1; bark(R, pickLine(EVICT1, R)); }
  else if (S.evictT >= 20 && S.ev < 2) { S.ev = 2; bark(R, 'I said get out of my house!'); }
  else if (S.evictT >= 35 && S.ev < 3) { S.ev = 3; R.flee = 4; commitCrime('trespass', 1, R); }
}
// by night: creep, or they wake up
function sleeperTick(step) {
  const pl = S.player;
  for (const e of S.ents) if (e.type === 'npc' && e.asleep && Math.hypot(e.x - pl.x, e.z - pl.z) < 4) {
    if (Math.random() < (IN.sneak ? .01 : SWING || IN.run ? .35 : .06) * step) { wakeAngry(e); return; }
  }
}
function wakeAngry(e) { e.asleep = false; e.goal = null; bark(e, pickLine(WAKE_BARK, e)); commitCrime('trespass', 2, e); e.flee = 3; }
function lifeTick(dt) {
  S.lifeT = (S.lifeT || 0) + dt; if (S.lifeT < .5) return; const step = S.lifeT; S.lifeT = 0;
  reactWeapon(step);
  if (S.kind === 'int') { evictTick(step); sleeperTick(step); }
  if (IN.sneak && S.ents.some(e => e.type === 'mon' && !e.aggro && Math.hypot(e.x - S.player.x, e.z - S.player.z) < 12)) { S.sneakXP = (S.sneakXP || 0) + step; if (S.sneakXP >= 3) { S.sneakXP = 0; useSkill('stealth', 1); } }
  S.schedT = (S.schedT || 0) + step; if (S.schedT >= 2) { S.schedT = 0; radioTick(); if (S.kind === 'ext') streetSchedule(); else if (S.kind === 'int') houseSchedule(); }
}
// talking: the sleeping, the ones who remember you, a weapon in your hand, a stranger in the parlour
const _talkTo = talkTo;
talkTo = function (e) {
  if (e.type === 'npc' && e.asleep) return { title: e.n, who: e, text: '(Fast asleep. Snoring, a little.)', opts: [{ n: 'Wake them', f: () => { wakeAngry(e); return null; } }, { n: 'Leave them be', f: null }] };
  if (KO_ROLES.has(e.role) && e.role !== 'guard' && hasGrudge(e)) return grudgeTalk(e);
  let pre = '';
  if (!G.p.sheathed && KO_ROLES.has(e.role)) { G.p.sheathed = true; pre = `"${pickLine(WEAPON_TALK, e)}" (You put your weapon away.)\n\n`; }
  if (S.kind === 'int' && S.B.type === 'house' && e.role === 'resident' && !e.evTold) { e.evTold = 1; pre += `"${pickLine(EVICT1, e)}"\n\n`; }
  const d = _talkTo(e); if (pre && d) d.text = pre + d.text; return d;
};
function grudgeTalk(e) {
  const keep = ['keeper', 'member', 'trainer'].includes(e.role), cost = keep ? 100 : 40;
  return { title: e.n, who: e, text: keep ? '"You. I remember you. I don\'t do business with people who hit me. Come back when I\'ve forgotten your face."' : `"${pickLine(GRUDGE, e)}"`, opts: [
    { n: `"I'm sorry. Let me make it right." (${cost} gold)`, f: () => {
      if (G.p.gold < cost) return { title: e.n, who: e, text: '"With what? Your good looks?"', opts: [{ n: 'Goodbye', f: null }] };
      G.p.gold -= cost; delete G.grudge[npcKey(e)]; ev({ t: 'sfx', s: 'gold' }); const d = _talkTo(e); d.text = '"...Fine. We\'re square. Don\'t do it again."\n\n' + d.text; return d;
    } },
    { n: 'Goodbye', f: null }] };
}

// ---------- herbs ----------
const HERB_REGROW = 5 * MIN_DAY, FLORA_CACHE = new Map();
function floraCached(ci, cj) { const k = ci + ',' + cj; let f = FLORA_CACHE.get(k); if (!f) { f = floraFor(ci, cj); FLORA_CACHE.set(k, f); if (FLORA_CACHE.size > 64) FLORA_CACHE.delete(FLORA_CACHE.keys().next().value); } return f; }
function herbPicked(ci, cj, i, f) { if (!HERBS[f.kind] || !G) return false; const t = (G.picked || {})[ci + ',' + cj + ',' + i]; return t !== undefined && G.t - t < HERB_REGROW; }
function herbsNear(x, z, rad) {
  const ci = Math.floor(x / CELL), cj = Math.floor(z / CELL), out = [];
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) floraCached(ci + a, cj + b).forEach((f, i) => { if (HERBS[f.kind] && Math.abs(f.x - x) < rad && Math.abs(f.z - z) < rad && !herbPicked(ci + a, cj + b, i, f)) out.push({ ...f, ci: ci + a, cj: cj + b, i }); });
  return out;
}
function pickHerb(h) {
  const p = G.p, id = HERBS[h.kind], n = 1 + (Math.random() * 100 < skill(p, 'medical') ? 1 : 0);
  G.picked = G.picked || {}; for (const k in G.picked) if (G.t - G.picked[k] >= HERB_REGROW) delete G.picked[k];
  G.picked[h.ci + ',' + h.cj + ',' + h.i] = G.t;
  addItem(p, mkMisc(id, n)); useSkill('medical', .3); ev({ t: 'sfx', s: 'pluck' });
  msg(`You gather ${n > 1 ? n + ' × ' : ''}${MISC[id].n}.`);
  if (typeof RENDER !== 'undefined' && RENDER.dirtyCell) RENDER.dirtyCell(h.ci, h.cj);
}

// ---------- the benches ----------
const countItem = id => G.p.inv.filter(i => i.k === 'misc' && i.id === id).reduce((s, i) => s + (i.n || 1), 0);
function takeItems(id, n) { for (const it of G.p.inv.filter(i => i.k === 'misc' && i.id === id)) { if (n <= 0) break; const k = Math.min(n, it.n || 1); removeItem(G.p, it, k); n -= k; } }
const canMake = need => Object.entries(need).every(([id, n]) => countItem(id) >= n);
function brew(R) {
  if (!canMake(R.need)) return 'You are missing ingredients.';
  const p = G.p, ch = clamp(45 + skill(p, 'medical') * .8 + (attr(p, 'int') - 50) / 4, 10, 98);
  for (const [id, n] of Object.entries(R.need)) takeItems(id, n);
  useSkill('medical', 2); G.t += 20;
  if (Math.random() * 100 >= ch) { ev({ t: 'sfx', s: 'fizzle' }); return 'The mixture curdles. The ingredients are wasted.'; }
  addItem(p, mkMisc(R.out, R.n || 1)); ev({ t: 'sfx', s: 'drink' });
  return `You brew ${R.n ? R.n + ' × ' : ''}${MISC[R.out].n}.`;
}
// tempering: one material up. Scrap for every step, a golem core from platinum on, static residue for static itself
function temperCost(it) {
  if (!(it.k === 'weapon' || (it.k === 'armor' && it.kind !== 'leather'))) return null;
  const next = MATERIALS.findIndex(m => m.id === it.mat) + 1; if (next <= 0 || next >= MATERIALS.length) return null;
  const need = { scrap: next }; if (next >= 5) need.tr_core = 1; if (next === MATERIALS.length - 1) need.tr_static = 1;
  return { next, need, str: 40 + next * 5 };
}
function temper(it) {
  const c = temperCost(it); if (!c) return 'That cannot be tempered any further.';
  if (attr(G.p, 'str') < c.str) return `You need Strength ${c.str} to work ${MATERIALS[c.next].n.toLowerCase()}.`;
  if (!canMake(c.need)) return 'You do not have the materials.';
  for (const [id, n] of Object.entries(c.need)) takeItems(id, n);
  it.mat = MATERIALS[c.next].id; it.cond = 100; G.t += 60; ev({ t: 'sfx', s: 'clank' });
  return `You hammer it into ${itemName(it)}.`;
}
function mend(it) { if (it.cond >= 100) return 'It is in perfect condition.'; if (!countItem('scrap')) return 'You need a piece of scrap metal.'; takeItems('scrap', 1); it.cond = 100; G.t += 30; ev({ t: 'sfx', s: 'clank' }); return `You mend the ${itemName(it)}.`; }
// inscribing: two of a trophy put its virtue on a plain weapon or armour piece
const inscribable = it => (it.k === 'weapon' || it.k === 'armor') && !it.ench;
function inscribe(it, tr) {
  if (!inscribable(it)) return 'That already carries an enchantment.';
  if (countItem(tr) < 2) return `You need two ${MISC[tr].n}.`;
  const p = G.p, ch = clamp(35 + skill(p, 'mysticism') * .9 + (attr(p, 'int') - 50) / 4, 10, 95);
  useSkill('mysticism', 2); G.t += 60;
  if (Math.random() * 100 >= ch) { takeItems(tr, 1); ev({ t: 'sfx', s: 'fizzle' }); return `The inscription slips. One ${MISC[tr].n} is ruined.`; }
  takeItems(tr, 2); it.ench = INSCRIBE[tr]; ev({ t: 'sfx', s: 'quest' });
  return `It now reads: ${itemName(it)}.`;
}
