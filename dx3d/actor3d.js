'use strict';
// ================= DEUS EX NEVADA 3D: first-person player, 3D combat, ballistics, stealth, NPCs =================
// ---------- teams ----------
const REL = {};
function rel(a, b, v) { (REL[a] || (REL[a] = {}))[b] = v; (REL[b] || (REL[b] = {}))[a] = v; }
function relOf(a, b) { if (a === b) return 1; return (REL[a] && REL[a][b] !== undefined) ? REL[a][b] : 0; }
function resetRel() {
  for (const k in REL) delete REL[k];
  rel('player', 'fatco', 1); rel('player', 'ppf', -1); rel('player', 'mj', -1); rel('player', 'miws', -1);
  rel('player', 'animal', -1); rel('player', 'bot', 0); rel('player', 'civ', 0); rel('player', 'thug', 0);
  rel('fatco', 'ppf', -1); rel('fatco', 'mj', 1); rel('ppf', 'mj', -1); rel('animal', 'civ', -1);
  rel('animal', 'fatco', -1); rel('animal', 'ppf', -1); rel('thug', 'civ', 0); rel('thug', 'ppf', -1);
  rel('redchat', 'lurker', -1); rel('player', 'redchat', 0); rel('player', 'lurker', 0);
  rel('player', 'cop', 0); rel('player', 'casino', 0); rel('player', 'tunnel', 0); rel('player', 'gatebox', 0);
  rel('mj', 'tunnel', -1); rel('mj', 'gatebox', 1); rel('mj', 'miws', 1); rel('fatco', 'miws', 1);
}
resetRel();

// ---------- NPC archetypes ----------
const NPCT = {
  fatco: { name: 'FATCO TROOPER', sprite: 'fatco', hp: 60, wpn: 'npcrifle', team: 'fatco', ai: 'guard', speed: 3.4, view: 9, drops: [['a_762', .7], ['medkit', .15], ['a_10mm', .2]], bark: 'fatco' },
  fatcoagent: { name: 'FATCO AGENT', sprite: 'fatcoagent', hp: 70, wpn: 'npcpistol', team: 'fatco', ai: 'guard', speed: 3.4, view: 9, drops: [['a_10mm', .7], ['lockpick', .3], ['a_prodcell', .3]], bark: 'fatco' },
  ppf: { name: 'P.P.F. REBEL', sprite: 'ppf', hp: 45, wpn: 'npcpistol', team: 'ppf', ai: 'guard', speed: 3.4, view: 8, drops: [['a_10mm', .6], ['pills', .25], ['joint', .3], ['lockpick', .2], ['a_prodcell', .15]], bark: 'ppf' },
  ppfr: { name: 'P.P.F. REBEL', sprite: 'ppf2', hp: 50, wpn: 'npcrifle', team: 'ppf', ai: 'guard', speed: 3.4, view: 8, drops: [['a_762', .6], ['pills', .2], ['multitool', .2]], bark: 'ppf' },
  mj: { name: 'MALLJESTIC COMMANDO', sprite: 'mj', hp: 95, armor: .3, wpn: 'npcrifle', team: 'mj', ai: 'guard', speed: 3.6, view: 10, drops: [['a_762', .7], ['biocell', .3], ['medkit', .2], ['a_prodcell', .2]], bark: 'mj' },
  mjelite: { name: 'MALLJESTIC ELITE', sprite: 'mjelite', hp: 140, armor: .45, wpn: 'npcplasma', team: 'mj', ai: 'guard', speed: 3.6, view: 11, drops: [['a_plasma', .6], ['biocell', .5]], bark: 'mj' },
  miws: { name: 'MAN IN WHITE SUIT', sprite: 'miws', hp: 180, armor: .25, wpn: 'npcpistol', team: 'miws', ai: 'guard', speed: 3.8, view: 11, burst: 1, drops: [['a_10mm', .5], ['biocell', .4]], bark: 'miws', explode: 1 },
  cop: { name: 'COP', sprite: 'cop', hp: 55, wpn: 'npcpistol', team: 'cop', ai: 'guard', speed: 3.4, view: 9, drops: [['a_10mm', .6], ['soda', .3], ['a_prodcell', .35]], bark: 'cop' },
  thug: { name: 'LOT THUG', sprite: 'thug', hp: 40, wpn: 'npcknife', team: 'thug', ai: 'guard', speed: 3.6, view: 7, drops: [['credits', .5, 20], ['joint', .3], ['liquor', .3]], bark: 'thug' },
  thugg: { name: 'LOT THUG', sprite: 'thug2', hp: 45, wpn: 'npcpistol', team: 'thug', ai: 'guard', speed: 3.4, view: 7, drops: [['credits', .5, 30], ['a_10mm', .5]], bark: 'thug' },
  redchat: { name: 'RED CHAT', sprite: 'redchat', hp: 55, wpn: 'npcsmg', team: 'redchat', ai: 'guard', speed: 3.6, view: 9, drops: [['a_10mm', .5], ['credits', .4, 40]], bark: 'redchat' },
  lurker: { name: 'LURKER', sprite: 'lurker', hp: 50, wpn: 'npcknife', team: 'lurker', ai: 'guard', speed: 3.9, view: 9, drops: [['credits', .4, 40], ['biocell', .3]], bark: 'lurker' },
  gatebox: { name: 'GATEBOX SECURITY', sprite: 'gatebox', hp: 70, wpn: 'npcsmg', team: 'gatebox', ai: 'guard', speed: 3.5, view: 10, drops: [['a_762', .5], ['biocell', .3], ['a_prodcell', .3]], bark: 'gatebox' },
  casino: { name: 'CASINO SECURITY', sprite: 'casino', hp: 65, wpn: 'npcpistol', team: 'casino', ai: 'guard', speed: 3.4, view: 9, drops: [['a_10mm', .5], ['credits', .5, 60], ['a_prodcell', .3]], bark: 'casino' },
  tunnel: { name: 'TUNNEL DWELLER', sprite: 'tunnel', hp: 40, wpn: 'npcpistol', team: 'tunnel', ai: 'guard', speed: 3.4, view: 8, drops: [['joint', .3], ['soda', .3]], bark: 'tunnel' },
  civ: { name: 'CIVILIAN', sprite: 'civ1', hp: 30, wpn: null, team: 'civ', ai: 'civ', speed: 3, view: 7, drops: [['credits', .3, 10], ['soda', .2], ['candy', .2]], bark: 'civ' },
  buffered: { name: 'BUFFERED', sprite: 'civ3', hp: 25, wpn: null, team: 'civ', ai: 'civ', speed: 1.4, view: 4, buffered: 1, drops: [], bark: 'buffered' },
  hu: { name: 'HU-MAN UNIT', sprite: 'humanunit', hp: 85, armor: .2, wpn: 'npcrifle', team: 'mj', ai: 'guard', speed: 3.4, view: 10, drops: [['a_762', .6]], bark: 'hu' },
  secbot: { name: 'ROBO MALL COP', sprite: 'secbot', hp: 120, armor: .5, wpn: 'botgun', team: 'bot', ai: 'guard', speed: 2.6, view: 10, mech: 1, drops: [], bark: 'secbot', explode: 1 },
  milbot: { name: 'MALL WALKER', sprite: 'milbot', hp: 400, armor: .6, wpn: 'npcgep', wpn2: 'botgun', team: 'bot', ai: 'guard', speed: 2.4, view: 12, mech: 1, big: 1, drops: [], bark: 'secbot', explode: 2 },
  spider: { name: 'PROP SPIDER', sprite: 'spider', hp: 40, wpn: 'spiderzap', team: 'bot', ai: 'guard', speed: 4.2, view: 8, mech: 1, small: 1, drops: [], explode: 1 },
  medbot: { name: 'MEDICAL BOT', sprite: 'medbot', hp: 80, wpn: null, team: 'civ', ai: 'static', mech: 1, med: 1, drops: [] },
  repairbot: { name: 'REPAIR BOT', sprite: 'repairbot', hp: 80, wpn: null, team: 'civ', ai: 'static', mech: 1, repair: 1, drops: [] },
  rat: { name: 'MALL RAT', sprite: 'rat', hp: 14, wpn: 'npcbite', team: 'animal', ai: 'guard', speed: 4.6, view: 6, animal: 1, small: 1, drops: [] },
  specimen: { name: 'SPECIMEN', sprite: 'specimen', hp: 90, wpn: 'npcclaw', wpn2: 'spiderzap', team: 'animal', ai: 'guard', speed: 4, view: 9, animal: 1, drops: [] },
  bioroid: { name: 'LINDA BIOROID', sprite: 'bioroid', hp: 160, armor: .3, wpn: 'lindabeam', team: 'mj', ai: 'guard', speed: 3.8, view: 11, drops: [['biocell', .5]], bark: 'bioroid' },
};

function mkNPC(M, e) {
  const t = NPCT[e.t || 'civ'] || NPCT.civ;
  for (const k of ['name', 'sprite', 'team', 'ai', 'speed', 'view', 'armor', 'mech', 'small', 'big', 'animal', 'explode', 'buffered', 'med', 'repair', 'bark', 'burst']) {
    if (e[k] === undefined && t[k] !== undefined) e[k] = t[k];
  }
  if (e.wpn === undefined) e.wpn = t.wpn;
  if (e.hp === undefined) e.hp = t.hp;
  e.hpMax = e.hpMax || e.hp;
  e.r = e.big ? .55 : e.small ? .22 : .28;
  e.face = e.face !== undefined ? e.face : (e.dir !== undefined ? e.dir * Math.PI / 2 : Math.PI / 2);
  e.state = e.state || 'idle'; e.sus = 0; e.alert = 0; e.fireT = 30 + rnd(30);
  if (e.route && typeof e.route === 'string') e.routeName = e.route;
  if ((e.x === undefined || e.y === undefined) && e.routeName && M && M.d && M.d.routes && M.d.routes[e.routeName]) {
    const wp = M.wps && M.wps[M.d.routes[e.routeName].split(',')[0]];
    if (wp) { e.x = wp[0]; e.y = wp[1]; }
  }
  e.home = e.home || [e.x, e.y, e.face];
  if (e.x === Math.floor(e.x)) { e.x += .5; e.y += .5; e.home = [e.x, e.y, e.face]; }
  e.viewR = e.view || 8; e.path = null; e.walkPh = 0; e.lastSeen = null; e.reactT = 0;
  e.clip = (WPN[e.wpn] && WPN[e.wpn].burst) || 6;
  if (!e.items) {
    e.items = [];
    for (const [id, ch, n] of t.drops || []) if (Math.random() < ch) e.items.push([id, n || 1]);
    if (e.wpn && WPN[e.wpn] && !e.mech && !e.animal && Math.random() < .5) {
      const map = { npcrifle: 'w_rifle', npcpistol: 'w_pistol', npcshot: 'w_shotgun', npcbaton: 'w_baton', npcknife: 'w_knife', npcgep: 'w_gep', npcplasma: 'w_plasma', npcflame: 'w_flame', prodnpc: 'w_prod', npcsmg: 'w_rifle' };
      if (map[e.wpn]) e.items.push([map[e.wpn], 1]);
    }
  }
  e.routeI = e.routeI || 0; e.k = 'npc';
}

const hostileTo = (e, o) => {
  if (e.dead || e.down) return false;
  if (o === P) return e.hostile || relOf(e.team, 'player') < 0;
  if (o.k === 'npc') {
    if (e.scrambled || o.scrambled) return e.team !== o.team || e.scrambled !== o.scrambled;
    return relOf(e.team, o.team) < 0;
  }
  return false;
};

function npcHeight3D(e) {
  if (e.big) return 2.45;
  if (e.small) return 0.65;
  if (e.sprite === 'peekid') return 1.35;
  if (e.sprite === 'medbot' || e.sprite === 'repairbot') return 1.55;
  if (e.sprite === 'secbot' || e.sprite === 'robocop') return 2.05;
  return 1.78;
}

function propHeight3D(pId) {
  const p = PROPS[pId]; if (!p) return 1.2;
  if (p.low) return 0.9;
  const map = {
    crate: 1.1, mcrate: 1.25, barrel: 1.05, xbarrel: 1.05, firebarrel: 1.15,
    desk: 0.85, table: 0.85, chair: 0.9, sofa: 0.9, bed: 0.65, counter: 1.0, bar: 1.05,
    locker: 2.1, shelf: 2.1, bookshelf: 2.2, fridge: 2.0, rack: 2.1, vend: 2.1, atm: 1.9,
    arcade: 1.95, slot: 1.85, jukebox: 1.9, dyslexio: 2.0, computer: 1.35, seccomp: 1.65,
    console: 1.45, pillar: 3.6, generator: 1.9, turbine: 2.2, tank: 2.4, tanksp: 2.4,
    pod: 2.5, peekidpod: 2.5, facescreen: 3.0, statue: 9.0, ass: 3.2, plane: 3.6,
    car: 1.5, wreck: 1.35, dumpster: 1.35, lamp: 3.3, neonlamp: 3.3, tree: 4.5, palm: 5.0,
    plant: 1.1, sign: 1.6, trash: 0.85, tent: 2.4, kiosk: 2.4, shrine: 2.0,
    transmitter: 5.5, frozen: 2.1, cell: 3.2, bong: 1.8,
  };
  return map[pId] || 1.4;
}

// ---------- the player ----------
function newPlayer() {
  return {
    x: 0, y: 0, r: .26,
    face: -Math.PI / 2, aim: -Math.PI / 2,
    yaw: 0, pitch: 0, zHeight: 0, vy: 0, ground: true, eyeH: 1.55,
    bobT: 0, bobAmt: 0, swing: null,
    crouch: 0, moving: 0, walkPh: 0,
    parts: { head: 100, torso: 100, armL: 100, armR: 100, legL: 100, legR: 100 },
    bio: 100, sp: 0, skills: {}, augs: { light: 1, infolink: 1 }, augOn: {},
    inv: [], belt: Array(10).fill(null), held: null, ammo: {}, cred: 0,
    keys: {}, codes: {}, logins: [], notes: [], goals: [], images: [], convlog: [],
    fireT: 0, reloadT: 0, stillT: 0, spreadAdd: 0, carry: null, breath: 100,
    sprite: 'carl', charged: {}, drunk: 0, high: 0, pillT: 0,
    kills: 0, kos: 0, alarms: 0, stealthLost: 0, timeT: 0, binoc: 0, hurtT: 0, xp: {},
    sheathed: false,
  };
}

function hpTotal() {
  const p = P.parts;
  return (p.head + p.torso + p.armL + p.armR + p.legL + p.legR) / 6;
}

function playerSpeed() {
  const p = P.parts; let s = 4.0;
  const legs = (p.legL > 0 ? .5 : 0) + (p.legR > 0 ? .5 : 0) || .25;
  s *= legs;
  if (P.crouch) s *= .46;
  else if (key('ShiftLeft') || key('ShiftRight')) s *= .52;
  if (P.augOn.speed) s *= [1, 1.25, 1.45, 1.65, 1.9][augLvl('speed')];
  const w = heldWeapon();
  if (w && WPN[ITEMS[w.id].weapon].heavy) s *= [.65, .75, .85, .95][sk('heavy')];
  if (P.carry) s *= P.augOn.muscle ? 1 : .6;
  const t = tAt(P.map, P.x, P.y);
  if (t === T_WATER) s *= .72;
  if (t === T_DEEP) s *= .48 + .15 * sk('swimming');
  return s;
}

function playerVisibility() {
  const M = P.map;
  let v = clamp(lightAt(M, P.x, P.y) * 1.15, .12, 1.2);
  if (P.augOn.light) v = Math.max(v, .9) + .3;
  if (P.crouch) v *= .55;
  if (!P.moving) v *= .75;
  if (tAt(M, P.x, P.y) === T_BRUSH && P.crouch) v *= .2;
  if (P.augOn.cloak || (P.charged.camo && P.charged.camo.on)) v = 0;
  if (P.cloakBreak > 0) v = Math.max(v, .4);
  return v;
}

function makeNoise(M, x, y, r, kind, src) { M.noise.push({ x, y, r, kind, src, t: 2 }); }

// ---------- first-person player update ----------
let FROB = null;
let AIM_TARGET = null;

function updatePlayer(M) {
  if (P.dead) return;
  P.timeT += DT;
  if (P.hurtT > 0) P.hurtT--;
  if (P.cloakBreak > 0) P.cloakBreak -= DT;

  // Mouse + keyboard look
  const sens = .0022 * (OPT.sens || 1) * (P.zoom ? .35 : 1);
  if (IN.tl) IN.mx -= 620 * DT;
  if (IN.tr) IN.mx += 620 * DT;
  if (IN.mx || IN.my) {
    P.yaw -= IN.mx * sens;
    P.pitch = clamp(P.pitch - IN.my * sens * (OPT.invert ? -1 : 1), -1.25, 1.25);
    IN.mx = IN.my = 0;
  }
  P.aim = P.face = dxAngFromYaw(P.yaw);

  if (P.drone) { updateDrone(M); return; }

  // Forward / strafe movement in 3D camera frame
  let fwd = 0, strafe = 0;
  if (key('KeyW') || key('ArrowUp')) fwd += 1;
  if (key('KeyS') || key('ArrowDown')) fwd -= 1;
  if (key('KeyD')) strafe += 1;
  if (key('KeyA')) strafe -= 1;

  // Crouch toggle
  if (tap('KeyC') || tap('ControlLeft')) {
    if (P.crouch) {
      const was = P.crouch; P.crouch = 0;
      if (!circleFree(M, P.x, P.y, P.r, P)) P.crouch = was;
    } else P.crouch = 1;
  }

  const cf = Math.cos(P.aim), sf = Math.sin(P.aim);
  const rx = -sf, ry = cf; // right vector in DX 2D coords
  let mx = cf * fwd + rx * strafe, my = sf * fwd + ry * strafe;
  const n = Math.hypot(mx, my);
  P.moving = n > 0;
  if (n) {
    const sp = playerSpeed() * DT;
    const ox = P.x, oy = P.y;
    P.vault = (P.augOn.speed && augLvl('speed') >= 2) || P.zHeight > 0.65;
    moveBody(M, P, mx / n * sp, my / n * sp);
    const d = Math.hypot(P.x - ox, P.y - oy);
    P.walkPh += d * 3.2;
    P.bobT = (P.bobT || 0) + d * 4.5;
    P.stepAcc = (P.stepAcc || 0) + d;
    if (P.stepAcc > .9 && P.ground) {
      P.stepAcc = 0;
      const quiet = P.crouch || key('ShiftLeft') || key('ShiftRight') || (P.augOn.silent && augLvl('silent') >= 1);
      const loud = tAt(M, P.x, P.y) === T_WATER ? 5 : 4.5;
      if (!quiet) {
        makeNoise(M, P.x, P.y, P.augOn.silent ? 0 : loud, 'step', P);
        sfx('step');
      }
    }
    P.stillT = 0;
  } else {
    P.stillT += DT;
  }
  P.bobAmt = lerp(P.bobAmt || 0, P.moving && P.ground ? 1 : 0, DT * 9);

  // Vertical jump + crouch eye-height interpolation
  const t = tAt(M, P.x, P.y);
  const inDeep = t === T_DEEP;
  const floorZ = inDeep ? -0.65 : t === T_WATER ? -0.15 : 0;
  if ((tap('Space') || IN.jump) && P.ground && !inDeep && !P.crouch) {
    const legMult = ((P.parts.legL > 0 ? .5 : 0) + (P.parts.legR > 0 ? .5 : 0)) || .4;
    const augJump = P.augOn.speed ? 1 + augLvl('speed') * .22 : 1;
    P.vy = 4.6 * legMult * augJump;
    P.ground = false;
    sfx('jump');
  }
  IN.jump = 0;
  if (!P.ground) {
    P.vy -= 13.5 * DT;
    P.zHeight += P.vy * DT;
    if (P.zHeight <= floorZ) {
      if (P.vy < -10) hurtPlayer(Math.round((-P.vy - 10) * 4), 'fall');
      P.zHeight = floorZ; P.vy = 0; P.ground = true; sfx('land');
    }
  } else {
    P.zHeight = lerp(P.zHeight || 0, floorZ, DT * 10);
  }
  const targetEye = P.crouch ? 0.78 : inDeep ? 1.15 : 1.55;
  P.eyeH = lerp(P.eyeH || 1.55, targetEye, DT * 14);

  // Swimming / breath
  if (inDeep && !(P.charged.rebreather && P.charged.rebreather.on)) {
    P.breath -= DT * (12 - sk('swimming') * 2.5) * (P.augOn.envres ? .5 : 1);
    if (P.breath <= 0) { P.breath = 0; if (frame % 30 === 0) hurtPlayer(5, 'drown'); }
  } else {
    P.breath = Math.min(100, P.breath + DT * 30);
  }

  // Gas hazard
  for (const f of M.fx) {
    if (f.gas && Math.hypot(f.x - P.x, f.y - P.y) < f.r) {
      const prot = (P.charged.hazmat && P.charged.hazmat.on) || (P.charged.rebreather && P.charged.rebreather.on) ? 0 : P.augOn.envres ? 1 - augLvl('envres') * .22 : 1;
      if (prot > 0 && frame % 20 === 0) { hurtPlayer(2 * prot, 'gas'); if (f.smoke) P.cough = 40; }
    }
  }

  // Timers + viewmodel swing
  if (P.fireT > 0) P.fireT--;
  if (P.flashT > 0) P.flashT--;
  if (P.reachT > 0) P.reachT--;
  if (P.useT > 0) P.useT--;
  if (P.reloadT > 0) { P.reloadT--; if (P.reloadT === 0) finishReload(); }
  if (P.swing) { P.swing.t += DT; if (P.swing.t >= P.swing.dur) P.swing = null; }
  if (P.drunk > 0) P.drunk -= DT;
  if (P.high > 0) P.high -= DT;
  if (P.pillT > 0) P.pillT -= DT;
  for (const k in P.charged) {
    const c = P.charged[k]; if (!c.on) continue;
    const it = invFind(k); if (!it) { c.on = 0; continue; }
    it.charge -= DT * 2.2 / [1, 1.25, 1.6, 2.2][sk('environmental')];
    if (it.charge <= 0) { msg(ITEMS[k].name + ' DEPLETED'); c.on = 0; removeItem(it); }
  }

  // Spread tightening (classic Deus Ex aiming reticle)
  const base = P.moving ? .055 : 0;
  P.spreadAdd = Math.max(base, P.spreadAdd - DT * (.11 + (P.stillT > .45 ? .16 : 0)));

  // Belt & weapon management
  for (let k = 0; k <= 9; k++) if (tap('Digit' + k) && !key('ShiftLeft')) selectBelt(k);
  if (IN.wheel) { cycleBelt(IN.wheel); IN.wheel = 0; }
  if (tap('KeyR')) reload();
  if (tap('KeyX')) { if (P.carry) dropBody(M); else { P.held = null; msg('HANDS'); } }

  // Frob target (3D crosshair)
  FROB = findFrob(M);
  AIM_TARGET = findCrosshairNPC(M);

  // Fire / use held item
  const firePressed = IN.attack || tap('KeyJ');
  const fireHeld = IN.attackHeld || key('KeyJ') || firePressed;
  IN.attack = 0;
  if (P.carry) {
    if (firePressed) dropBody(M);
  } else if (firePressed && P.held && ITEMS[P.held.id].tool) {
    if (FROB) frob(M, FROB);
    else msg('Look closely at a lock or electronic device to use ' + ITEMS[P.held.id].name + '.');
  } else if (firePressed && P.held && ITEMS[P.held.id].use && !ITEMS[P.held.id].weapon) {
    useItem(P.held);
  } else if (fireHeld) {
    const it = heldWeapon(), wp = it ? WPN[ITEMS[it.id].weapon] : WPN.fists;
    if (firePressed || wp.auto) playerFire(M, it, wp);
  }

  // Frob / Interact (E, Enter, K, or Right-Click when not scoped)
  const hw = heldWeapon();
  const hasScope = hw && (WPN[ITEMS[hw.id].weapon].scope || (hw.mods || {}).sco);
  P.zoom = ((key('KeyZ') || (IN.zoomHeld && hasScope)) && hasScope) || P.binoc ? 1 : 0;
  if (tap('KeyE') || tap('Enter') || tap('KeyK') || IN.use) {
    IN.use = 0;
    if (FROB) frob(M, FROB);
  }

  // Augmentations (F1-F8 or Shift+1-8)
  const hk = augHotkeys();
  for (let k = 0; k < hk.length && k < 8; k++) {
    if (tap('F' + (k + 1)) || (key('ShiftLeft') && tap('Digit' + (k + 1)))) toggleAug(hk[k]);
  }
  augTick();
  if (P.augOn.light) makeNoise(M, P.x, P.y, 0, 'light', P);
  if (P.carry) { P.carry.x = P.x; P.carry.y = P.y; }
  if (P.cough > 0) { P.cough--; P.spreadAdd = Math.max(P.spreadAdd, .25); }
  if (P.bleed > 0) P.bleed--;
}

function findCrosshairNPC(M) {
  const cf = Math.cos(P.aim) * Math.cos(P.pitch), sf = Math.sin(P.aim) * Math.cos(P.pitch), vf = Math.sin(P.pitch);
  const ox = P.x, oy = P.y, oz = P.zHeight + P.eyeH;
  let best = null, bd = 1e9;
  for (const e of M.ents) {
    if (e.k !== 'npc' || e.dead || e.gone || e.hidden || e.carried) continue;
    const dx = e.x - ox, dy = e.y - oy, d2 = Math.hypot(dx, dy);
    if (d2 > 22 || d2 < .2) continue;
    const h = e.down ? 0.35 : npcHeight3D(e);
    const dz = (h * .55 - oz) / TILE;
    const len = Math.hypot(dx, dy, dz);
    const dot = (dx * cf + dy * sf + dz * vf) / len;
    if (dot < 0.965) continue;
    if (!clearLine(M, ox, oy, e.x, e.y)) continue;
    if (d2 < bd) { bd = d2; best = e; }
  }
  return best;
}

function selectBelt(k) {
  const uid = P.belt[k];
  if (k === 0 && !uid) { P.held = null; msg('HANDS'); return; }
  const it = uid && itemByUid(uid); if (!it) return;
  if (P.held === it) { P.held = null; msg('HANDS'); return; }
  P.held = it; P.reloadT = 0; sfx('move');
  msg(ITEMS[it.id].name + (it.n > 1 ? ' (' + it.n + ')' : ''));
}
function cycleBelt(d) {
  const slots = [];
  for (let k = 1; k <= 10; k++) { const s = k % 10; if (P.belt[s] && itemByUid(P.belt[s])) slots.push(s); }
  if (!slots.length) return;
  const cur = slots.findIndex(s => P.held && P.belt[s] === P.held.uid);
  selectBelt(slots[(cur + d + slots.length * 2) % slots.length] ?? slots[0]);
}
function ammoType(it) { const w = WPN[ITEMS[it.id].weapon]; return w.ammo ? w.ammo[Math.max(0, it.at || 0)] : null; }
function clipSize(it) { const w = WPN[ITEMS[it.id].weapon]; return Math.round((w.clip || 0) * (1 + ((it.mods && it.mods.clip) || 0) * .25)); }

function reload() {
  const it = heldWeapon(); if (!it) return;
  const w = WPN[ITEMS[it.id].weapon]; if (!w.ammo || w.thrown || w.oneShot) return;
  if (P.reloadT > 0) return;
  const a = ammoType(it);
  if (it.clip >= clipSize(it)) {
    if (w.ammo.length > 1) {
      for (let k = 1; k <= w.ammo.length; k++) {
        const n = (it.at + k) % w.ammo.length;
        if (P.ammo[w.ammo[n]] > 0) {
          if (n !== it.at) {
            P.ammo[a] = (P.ammo[a] || 0) + it.clip; it.clip = 0; it.at = n;
            msg('AMMO: ' + AMMO[w.ammo[n]].name);
            P.reloadT = Math.round(w.reload * [1, .85, .7, .55][sk(w.skill)] * (1 - ((it.mods && it.mods.rel) || 0) * .15));
            sfx('tick');
          }
          return;
        }
      }
    }
    return;
  }
  if (!(P.ammo[a] > 0)) { msg('OUT OF ' + AMMO[a].name); return; }
  P.reloadT = Math.round(w.reload * [1, .85, .7, .55][sk(w.skill)] * (1 - ((it.mods && it.mods.rel) || 0) * .15));
  sfx('tick');
  makeNoise(P.map, P.x, P.y, 2, 'reload', P);
}
function finishReload() {
  const it = heldWeapon(); if (!it) return;
  const a = ammoType(it); if (!a) return;
  const need = clipSize(it) - it.clip, got = Math.min(need, P.ammo[a] || 0);
  P.ammo[a] -= got; it.clip += got; sfx('move');
}

function playerSpread(wp, it) {
  const arms = (P.parts.armL + P.parts.armR) / 200;
  let s = (wp.spread || .08) * skMul(wp.skill) + P.spreadAdd + (1 - arms) * .18;
  if (it && it.mods) s *= 1 - (it.mods.acc || 0) * .12;
  if (it && it.mods && it.mods.las) s *= .5;
  if (P.augOn.target) s *= 1 - augLvl('target') * .12;
  if (P.pillT > 0) s *= .7;
  if (P.zoom) s *= .3;
  if (P.drunk > 0) s += .08;
  if (P.high > 0) s += .03;
  return Math.max(.004, s);
}

function viewStyleFor(wp, id) {
  if (!wp || wp.hide) return 'punch';
  if (wp.melee) return id === 'w_knife' || id === 'w_prod' ? 'thrust' : id === 'w_bong' ? 'slash' : 'chop';
  if (wp.thrown) return 'chop';
  if (wp.pellets) return 'shotgun';
  if (wp.auto && !wp.proj) return 'smg';
  if (wp.scope || wp.heavy || wp.proj === 'rocket' || wp.proj === 'plasma') return 'rifle';
  if (wp.proj === 'dart') return 'bow';
  return 'pistol';
}

function playerFire(M, it, wp) {
  if (P.fireT > 0 || P.reloadT > 0) return;
  const wId = it ? it.id : null;
  const style = viewStyleFor(wp, wId);
  if (wp.melee) {
    if (wp.ammo && it) {
      if (it.clip <= 0) {
        reload();
        if (P.reloadT <= 0) sfx('tick');
        return;
      }
      it.clip--;
      if (wp === WPN.prod) {
        sfx('zap');
        M.fx.push({ flash: 1, col: '#48c8ff', x: P.x + Math.cos(P.aim) * .45, y: P.y + Math.sin(P.aim) * .45, z3: P.zHeight + P.eyeH - .15, t: 4, t0: 4, r: 10 });
      }
    }
    P.fireT = wp.rate;
    P.punchN = (P.punchN || 0) + 1;
    P.swing = { weapon: it, style, t: 0, dur: Math.max(.26, wp.rate * DT), bow: false };
    meleeAttack(M, P, wp, it);
    return;
  }
  if (wp.thrown) {
    const a = wp.ammo[0];
    if (!(P.ammo[a] > 0)) { msg('NONE LEFT'); return; }
    P.ammo[a]--; P.fireT = wp.rate;
    P.swing = { weapon: it, style: 'chop', t: 0, dur: .35, bow: false };
    throwNade(M, P, wp.nade, P.aim, 4.2 + sk('demo') * 1.5, P.pitch);
    if (!P.ammo[a]) removeItem(it);
    return;
  }
  if (it.clip <= 0) {
    if (wp.oneShot) { removeItem(it); return; }
    reload();
    if (P.reloadT <= 0) sfx('tick');
    return;
  }
  it.clip--;
  P.fireT = wp.rate;
  P.swing = { weapon: it, style, t: 0, dur: Math.max(.14, Math.min(.42, wp.rate * DT * 1.1)), bow: true };
  const at = ammoType(it), am = AMMO[at] || {};
  const spread = playerSpread(wp, it);
  const dmgMul = 1 + sk(wp.skill) * .2;
  const sil = it.mods && it.mods.sil;
  makeNoise(M, P.x, P.y, sil ? 2 : wp.noise, 'gun', P);
  if (P.augOn.cloak) P.cloakBreak = .8;
  sfx(wp.proj === 'smoke' ? 'smoke' : sil || wp.noise <= 2 ? 'silshot' : wp.heavy ? 'boomshot' : wp.pellets ? 'shotgun' : 'shot');
  P.flashT = 3;
  if (!sil && wp.noise > 2 && !wp.proj) {
    M.fx.push({ flash: 1, x: P.x + Math.cos(P.aim) * .45, y: P.y + Math.sin(P.aim) * .45, z3: P.zHeight + P.eyeH - .15, t: 4, t0: 4, r: 16 });
  }
  P.spreadAdd = Math.min(.38, P.spreadAdd + (wp.auto ? .02 : .055) * (1 - ((it.mods && it.mods.rec) || 0) * .2));
  const range = (wp.range || 12) * (1 + ((it.mods && it.mods.rng) || 0) * .15);
  if (wp.proj === 'smoke') {
    for (let k = 0; k < 2; k++) {
      M.fx.push({ gas: 1, smoke: 1, col: '#a0c8a0', x: P.x + Math.cos(P.aim) * (1 + Math.random() * 2.5), y: P.y + Math.sin(P.aim) * (1 + Math.random() * 2.5), r: 1.2, t: 120, t0: 120, s: rnd(999), stun: 1 });
    }
    return;
  }
  if (wp.proj === 'dart' || wp.proj === 'rocket' || wp.proj === 'flame' || wp.proj === 'plasma') {
    const a = P.aim + (Math.random() - .5) * spread * 1.4;
    const p2 = P.pitch + (Math.random() - .5) * spread * 1.1;
    fireProj(M, P, wp, a, { tranq: am.tranq, flare: am.flare, fire: am.fire, dmg: wp.dmg * dmgMul, pitch: p2 });
    return;
  }
  if (at === '20mm') {
    const a = P.aim + (Math.random() - .5) * spread;
    fireProj(M, P, WPN.gep, a, { dmg: 45, small: 1, pitch: P.pitch });
    return;
  }
  for (let k = 0; k < (wp.pellets || 1); k++) {
    const a = P.aim + (Math.random() - .5) * spread * 1.6;
    const p2 = P.pitch + (Math.random() - .5) * spread * 1.2;
    hitscan(M, P, a, range, wp.dmg * dmgMul, { pierce: am.pierce, sniper: wp.scope, pitch: p2 });
  }
}

// ---------- true 3D hitscan & projectiles ----------
function hitscan(M, src, ang, range, dmg, o = {}) {
  const isP = src === P;
  const startZ = isP ? (P.zHeight + P.eyeH - .05) : (src.k === 'turret' ? 1.05 : npcHeight3D(src) * .68);
  let pitch = o.pitch;
  if (pitch === undefined) {
    if (!isP && P && P.map === M) {
      const d = Math.max(.5, dist(src, P)) * TILE;
      pitch = Math.atan2((P.zHeight + P.eyeH * .7) - startZ, d);
    } else pitch = 0;
  }
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const c = Math.cos(ang) * cp, s = Math.sin(ang) * cp;
  let x = src.x, y = src.y, z3 = startZ, hitAt = range;
  const ceilH = M.d.out ? 40 : (M.ceilH || 3.8);
  for (let d = .25; d < range; d += .12) {
    x = src.x + c * d; y = src.y + s * d; z3 = startZ + sp * d * TILE;
    if (z3 <= 0.02 || z3 >= ceilH) {
      hitAt = d;
      M.fx.push({ spark: 1, x, y, z3: clamp(z3, .05, ceilH - .05), n: 6, t: 8, t0: 8, s: rnd(999) });
      break;
    }
    const tx = x | 0, ty = y | 0, t = tAt(M, tx, ty);
    if (t === T_WALL || t === T_VOID) {
      if (!M.d.out || z3 < 4.3) {
        hitAt = d;
        M.fx.push({ spark: 1, x, y, z3, n: 8, t: 8, t0: 8, s: rnd(999) });
        makeNoise(M, x, y, 2, 'ricochet', src);
        break;
      }
    }
    if (t === T_WIN && z3 < 3.6) breakWindow(M, tx, ty);
    if (t === T_DOOR && z3 < 3.3) {
      const dd = M.doors[ty * M.w + tx];
      if (dd && !dd.open && dd.o < .5) {
        hitAt = d;
        M.fx.push({ spark: 1, x, y, z3, n: 8, t: 8, t0: 8, s: rnd(999) });
        if (dd.breakable !== 0 && dd.hp) damageDoor(M, dd, dmg);
        break;
      }
    }
    // 3D lamps you can shoot out
    if (isP) {
      let shotLamp = false;
      for (const e of M.ents) {
        if (e.k === 'prop' && (e.p === 'lamp' || e.p === 'neonlamp') && !M.lightsOut[e.uid]) {
          if (Math.hypot(e.x + .5 - x, e.y + .5 - y) < .45 && z3 > 2.2 && z3 < 3.6) {
            M.lightsOut[e.uid] = 1; computeLight(M); sfx('glass'); msg('Shot out the light.');
            M.fx.push({ spark: 1, x: e.x + .5, y: e.y + .5, z3: 3.0, n: 10, t: 10, t0: 10, s: rnd(999) });
            hitAt = d; shotLamp = true; break;
          }
        }
      }
      if (shotLamp) break;
    }
    // 3D cameras & turrets you can shoot!
    if (isP) {
      let hitDev = false;
      for (const e of M.ents) {
        if (e.dead || e.gone) continue;
        if (e.k === 'cam' && Math.hypot(e.x - x, e.y - y) < .38 && z3 > 2.2 && z3 < 3.4) {
          e.dead = 1; e.off = 1; sfx('crash'); msg('Camera destroyed.');
          M.fx.push({ spark: 1, x, y, z3, n: 12, t: 12, t0: 12, s: rnd(999) });
          hitAt = d; hitDev = true; break;
        }
        if (e.k === 'turret' && Math.hypot(e.x - x, e.y - y) < .42 && z3 > 0.1 && z3 < 1.5) {
          e.hp = (e.hp || 45) - dmg;
          M.fx.push({ spark: 1, x, y, z3, n: 10, t: 10, t0: 10, s: rnd(999) });
          if (e.hp <= 0) { e.dead = 1; e.off = 1; boom(M, e.x, e.y, 1.8, 30, P); msg('Turret destroyed.'); }
          hitAt = d; hitDev = true; break;
        }
      }
      if (hitDev) break;
    }
    // Props (respecting 3D height!)
    const pr = propAt(M, x, y);
    if (pr && PROPS[pr.p].solid !== 0 && !PROPS[pr.p].wall && z3 < propHeight3D(pr.p)) {
      hitAt = d;
      damageProp(M, pr, dmg);
      M.fx.push({ spark: 1, x, y, z3, n: 8, t: 8, t0: 8, s: rnd(999) });
      break;
    }
    // Actors (with true 3D vertical hit check + headshot detection!)
    let hit = null, headshot = false;
    for (const e of M.ents) {
      if (e.k === 'npc' && !e.dead && !e.gone && !e.carried && e !== src) {
        const eh = e.down ? 0.45 : npcHeight3D(e);
        if (z3 >= 0 && z3 <= eh + .1 && Math.hypot(e.x - x, e.y - y) < (e.r + .12)) {
          hit = e;
          headshot = isP && !e.down && !e.mech && !e.small && z3 >= eh * 0.72;
          break;
        }
      }
    }
    if (!hit && !isP && P.map === M && !P.dead && Math.hypot(P.x - x, P.y - y) < P.r + .12 && z3 >= P.zHeight && z3 <= P.zHeight + P.eyeH + .25) {
      hitAt = d;
      hurtPlayer(dmg, 'bullet', src);
      break;
    }
    if (hit) {
      hitAt = d;
      const finalDmg = headshot ? dmg * 2.1 : dmg;
      damageNPC(M, hit, finalDmg, src, { bullet: 1, pierce: o.pierce, sniper: o.sniper, ang, headshot });
      if (headshot) M.fx.push({ txt: 'HEADSHOT!', x: hit.x, y: hit.y, t: 50, t0: 50, c: hex('#ff5050') });
      if (OPT.particles) M.fx.push({ blood: 1, x, y, z3, ang, t: 14, t0: 14, mech: hit.mech, s: rnd(999) });
      if (!o.pierce) break;
    }
  }
  M.fx.push({
    tracer: 1,
    x: src.x + c * .35, y: src.y + s * .35, z3: startZ - .08,
    x2: src.x + c * hitAt, y2: src.y + s * hitAt, z3_2: startZ + sp * hitAt * TILE,
    t: 3, t0: 3,
  });
}

function propAt(M, x, y) {
  for (const e of M.ents) {
    if (e.k !== 'prop' || e.gone) continue;
    const p = PROPS[e.p]; if (!p) continue;
    if (x >= e.x && x < e.x + p.fw && y >= e.y && y < e.y + p.fh) return e;
  }
  return null;
}

function fireProj(M, src, wp, ang, o = {}) {
  const sp = wp.proj === 'rocket' ? 11 : wp.proj === 'dart' ? 16 : wp.proj === 'flame' ? 9 : wp.proj === 'zap' ? 12 : 13;
  const isP = src === P;
  const startZ = isP ? (P.zHeight + P.eyeH - .12) : npcHeight3D(src) * .65;
  let pitch = o.pitch;
  if (pitch === undefined) {
    if (!isP && P && P.map === M) pitch = Math.atan2((P.zHeight + P.eyeH * .7) - startZ, Math.max(.5, dist(src, P)) * TILE);
    else pitch = 0;
  }
  const cp = Math.cos(pitch), sp2 = Math.sin(pitch);
  const e = spawnEnt(M, {
    k: 'proj',
    x: src.x + Math.cos(ang) * .45, y: src.y + Math.sin(ang) * .45, z3: startZ,
    vx: Math.cos(ang) * sp * cp, vy: Math.sin(ang) * sp * cp, vz3: sp2 * sp * TILE,
    life: (wp.range || 14) / sp, ptype: wp.proj, dmg: o.dmg || wp.dmg, src,
    tranq: o.tranq, flare: o.flare, fire: o.fire, splash: wp.splash,
    col: wp.proj === 'rocket' ? '#ffd060' : wp.proj === 'flame' ? '#ff8020' : wp.proj === 'plasma' ? '#60ffff' : wp.proj === 'zap' ? '#80c0ff' : '#c0c0c0',
    size: wp.proj === 'rocket' || wp.proj === 'plasma' ? 3 : 2, small: o.small, z: 0,
  });
  if (wp.proj === 'flame') e.life = .55;
  return e;
}

function throwNade(M, src, kind, ang, range, pitch = .18) {
  const isP = src === P;
  const startZ = isP ? (P.zHeight + P.eyeH - .1) : 1.2;
  const p2 = clamp((pitch || 0) + .22, -.8, 1.0);
  spawnEnt(M, {
    k: 'proj', ptype: 'nade', nade: kind,
    x: src.x + Math.cos(ang) * .4, y: src.y + Math.sin(ang) * .4, z3: startZ,
    vx: Math.cos(ang) * range * Math.cos(p2), vy: Math.sin(ang) * range * Math.cos(p2),
    vz3: Math.sin(p2) * range * TILE * .85 + 2.5,
    fuse: kind === 'lam' ? 2.5 : 1.8, src,
    col: kind === 'gas' ? '#90c060' : kind === 'emp' ? '#60a0ff' : kind === 'scram' ? '#c060ff' : '#d0d040',
    size: 3,
  });
  sfx('throw');
}

function updateProj(M, e) {
  if (e.ptype === 'nade') {
    e.fuse -= DT;
    e.vz3 = (e.vz3 || 0) - 14 * DT;
    e.z3 = (e.z3 || 1) + e.vz3 * DT;
    if (e.z3 <= 0.1) { e.z3 = 0.1; if (Math.abs(e.vz3) > 1.2) { e.vz3 *= -.42; sfx('bump'); } else e.vz3 = 0; e.vx *= .86; e.vy *= .86; }
    const ox = e.x, oy = e.y; e.x += e.vx * DT; e.y += e.vy * DT;
    if (!passable(M, e.x, e.y, { small: 1 })) { e.x = ox; e.y = oy; e.vx *= -.45; e.vy *= -.45; sfx('bump'); }
    if (P.augOn.aggdef && e.src !== P && Math.hypot(e.x - P.x, e.y - P.y) < 2 + augLvl('aggdef') * 1.2) e.fuse = 0;
    if (e.fuse <= 0) { detonate(M, e); removeEnt(M, e); }
    return;
  }
  e.life -= DT;
  if (e.ptype === 'dart') e.vz3 = (e.vz3 || 0) - 3.0 * DT;
  const steps = 3;
  for (let k = 0; k < steps; k++) {
    e.x += e.vx * DT / steps; e.y += e.vy * DT / steps; e.z3 = (e.z3 ?? 1.1) + (e.vz3 || 0) * DT / steps;
    if (P.augOn.aggdef && e.ptype === 'rocket' && e.src !== P && Math.hypot(e.x - P.x, e.y - P.y) < 2 + augLvl('aggdef') * 1.2) {
      boom(M, e.x, e.y, 2, e.dmg * .5, e.src); removeEnt(M, e); return;
    }
    const t = tAt(M, e.x, e.y);
    let stop = e.z3 <= 0.05 || (!M.d.out && e.z3 >= (M.ceilH || 3.8)) || t === T_WALL || t === T_VOID || (t === T_DOOR && M.block[(e.y | 0) * M.w + (e.x | 0)]);
    if (t === T_WIN) breakWindow(M, e.x | 0, e.y | 0);
    const pr = !stop && propAt(M, e.x, e.y);
    if (pr && PROPS[pr.p].solid !== 0 && !PROPS[pr.p].wall && e.z3 < propHeight3D(pr.p)) stop = true;
    let hit = null;
    if (!stop) {
      for (const n of M.ents) {
        if (n.k === 'npc' && !n.dead && !n.down && !n.gone && n !== e.src && Math.hypot(n.x - e.x, n.y - e.y) < n.r + .18 && e.z3 >= 0 && e.z3 <= npcHeight3D(n) + .15) {
          hit = n; break;
        }
      }
      if (!hit && e.src !== P && P.map === M && Math.hypot(P.x - e.x, P.y - e.y) < P.r + .18) hit = P;
    }
    if (stop || hit || e.life <= 0) {
      if (e.ptype === 'rocket' || e.ptype === 'plasma') {
        if (e.ptype === 'plasma') {
          if (hit && hit !== P) damageNPC(M, hit, e.dmg, e.src, { fire: 1 });
          else if (hit === P) hurtPlayer(e.dmg, 'plasma', e.src);
          boom(M, e.x - e.vx * .02, e.y - e.vy * .02, e.splash || 1, e.dmg * .4, e.src, { plasma: 1, z3: e.z3 });
        } else {
          boom(M, e.x - e.vx * .02, e.y - e.vy * .02, e.small ? 1.6 : 2.6, e.dmg, e.src, { z3: e.z3 });
        }
        if (stop && pr) damageProp(M, pr, e.dmg);
      } else if (e.ptype === 'flame') {
        if (hit && hit !== P) { damageNPC(M, hit, e.dmg, e.src, { fire: 1 }); hit.burn = 120; }
        else if (hit === P) { hurtPlayer(e.dmg, 'fire', e.src); P.burn = 60; }
      } else if (e.ptype === 'zap') {
        if (hit === P) hurtPlayer(e.dmg, 'zap', e.src);
        else if (hit) damageNPC(M, hit, e.dmg, e.src, {});
      } else if (e.ptype === 'dart') {
        if (hit && hit !== P) {
          if (e.tranq) {
            if (!hit.mech) { hit.tranq = 3 + Math.random() * 2; hit.hostile = hit.hostile || relOf(hit.team, 'player') >= 0; damageNPC(M, hit, 4, e.src, { nonlethal: 1 }); }
          } else damageNPC(M, hit, e.dmg, e.src, { bullet: 1 });
        } else if (hit === P) hurtPlayer(e.dmg, 'bullet', e.src);
        if (e.flare) {
          spawnEnt(M, { k: 'prop', p: 'cone', x: Math.floor(e.x - e.vx * .02), y: Math.floor(e.y - e.vy * .02), light: [5, 1, '#ff9060'], hidden: 1, flareT: 60 });
          computeLight(M);
        }
      }
      removeEnt(M, e);
      return;
    }
  }
  if (e.ptype === 'flame' && frame % 3 === 0) M.fx.push({ flash: 1, x: e.x, y: e.y, z3: e.z3, t: 6, t0: 6, r: 8, col: '#ff6020' });
}

function detonate(M, e) {
  const k = e.nade;
  if (k === 'lam') boom(M, e.x, e.y, 2.6, 70 * (1 + sk('demo') * .15), e.src);
  else if (k === 'gas') { M.fx.push({ gas: 1, x: e.x, y: e.y, r: 2.6, t: 420, t0: 420, s: rnd(999), col: '#a0c060' }); sfx('gas'); makeNoise(M, e.x, e.y, 6, 'boom', e.src); }
  else if (k === 'emp') empBlast(M, e.x, e.y, 3);
  else if (k === 'scram') {
    for (const n of M.ents) if (n.k === 'npc' && n.mech && !n.dead && Math.hypot(n.x - e.x, n.y - e.y) < 3.5) { n.scrambled = 30; n.state = 'idle'; }
    M.fx.push({ flash: 1, x: e.x, y: e.y, z3: .8, t: 20, t0: 20, r: 40, col: '#c060ff' });
    sfx('zap');
  }
}

function empBlast(M, x, y, r) {
  M.fx.push({ flash: 1, x, y, z3: 1.0, t: 24, t0: 24, r: r * 18, col: '#60a0ff' });
  sfx('emp');
  for (const n of M.ents) {
    if (Math.hypot(n.x - x, n.y - y) > r) continue;
    if (n.k === 'npc' && n.mech) damageNPC(M, n, 60, P, { emp: 1 });
    if (n.k === 'cam' || n.k === 'turret') { n.off = 1; n.empT = 30 * 60; }
    if (n.k === 'laser') n.off = 1;
  }
  if (Math.hypot(P.x - x, P.y - y) < r) P.bio = Math.max(0, P.bio - (augLvl('emp') ? 30 * (1 - augLvl('emp') * .24) : 50));
}

function boom(M, x, y, r, dmg, src, o = {}) {
  M.fx.push({ boom: 1, x, y, z3: o.z3 ?? 0.9, t: 22, t0: 22, r, col: o.plasma ? '#60ffff' : '#ff8820' });
  M.fx.push({ flash: 1, x, y, z3: o.z3 ?? 1.0, t: 14, t0: 14, r: r * 16, col: o.plasma ? '#60ffff' : '#ffb040' });
  post.shake = Math.max(post.shake, 3);
  sfx('boom'); makeNoise(M, x, y, 16, 'boom', src);
  M.decals.push({ x, y, r: r * 1.2, n: 30, c: hex('#1a1410'), s: rnd(999) });
  for (const e of M.ents.slice()) {
    if (e.gone) continue;
    const d = Math.hypot(e.x + (e.k === 'prop' ? .5 : 0) - x, e.y + (e.k === 'prop' ? .5 : 0) - y);
    if (d > r) continue;
    const k = 1 - d / r;
    if (e.k === 'npc' && !e.dead) damageNPC(M, e, dmg * k, src, { blast: 1 });
    if (e.k === 'prop') damageProp(M, e, dmg * k);
    if (e.k === 'cam' || e.k === 'turret') e.dead = 1;
  }
  for (const k in M.doors) { const dd = M.doors[k]; if (Math.hypot(dd.x + .5 - x, dd.y + .5 - y) < r && dd.breakable !== 0) damageDoor(M, dd, dmg); }
  for (let ty = Math.floor(y - r); ty <= y + r; ty++) for (let tx = Math.floor(x - r); tx <= x + r; tx++) if (tAt(M, tx, ty) === T_WIN) breakWindow(M, tx, ty);
  if (P.map === M) { const d = Math.hypot(P.x - x, P.y - y); if (d < r) hurtPlayer(dmg * (1 - d / r), o.plasma ? 'plasma' : 'blast', src); }
}

function breakWindow(M, tx, ty) {
  const i = ty * M.w + tx; if (M.t[i] !== T_WIN) return;
  M.t[i] = T_FLOOR; M.st[i] = (M.d.f || ['concrete'])[0];
  (M.broken || (M.broken = {}))[i] = 1;
  M.decals.push({ x: tx + .5, y: ty + .5, r: 1, n: 14, c: hex('#a0c8e0'), s: rnd(999) });
  sfx('glass'); makeNoise(M, tx + .5, ty + .5, 8, 'glass', P);
  rebuildBlock(M); M.geoDirty = 1;
}

function damageProp(M, e, dmg) {
  const p = PROPS[e.p]; if (!p.breakable && !p.explode && !p.hp) return;
  e.hp -= dmg; if (e.hp > 0) return;
  if (p.explode) { removeEnt(M, e); boom(M, e.x + .5, e.y + .5, 2.8, 80, P); rebuildBlock(M); return; }
  removeEnt(M, e); sfx('crash'); makeNoise(M, e.x, e.y, 6, 'crash', P);
  M.decals.push({ x: e.x + .5, y: e.y + .5, r: .8, n: 12, c: hex('#5a4030'), s: rnd(999) });
  if (p.drop || e.items) {
    for (const [id, n] of e.items || rollCrate(e)) {
      spawnEnt(M, { k: 'item', item: id, n, x: e.x + .3 + Math.random() * .4, y: e.y + .4 + Math.random() * .3 });
    }
  }
  if (p.light) computeLight(M);
  rebuildBlock(M);
}

function rollCrate(e) {
  const r = srand((hash(e.x | 0, e.y | 0, 5) * 1e6) | 0), out = [];
  const pool = [['medkit', 1], ['biocell', 1], ['a_10mm', 1], ['a_762', 1], ['lockpick', 1], ['multitool', 1], ['soda', 1], ['candy', 1], ['a_shell', 1], ['credits', 25], ['joint', 1], ['a_tdart', 1]];
  const n = r() < .5 ? 1 : r() < .5 ? 2 : 0;
  for (let k = 0; k < n; k++) out.push(pool[(r() * pool.length) | 0]);
  return out;
}

function damageDoor(M, dd, dmg) {
  if (!dd.hp) return;
  dd.hp -= dmg;
  if (dd.hp <= 0) {
    dd.open = 1; dd.o = 1; dd.broken = 1; dd.lock = 0;
    sfx('crash'); makeNoise(M, dd.x, dd.y, 10, 'crash', P);
    rebuildBlock(M); M.visDirty = 1;
  }
}

// ---------- melee ----------
function meleeAttack(M, a, wp, it) {
  const reach = (wp.reach || 1.1) + (a === P ? .35 : 0), isP = a === P;
  let hitAny = false;
  sfx('swing'); makeNoise(M, a.x, a.y, wp.noise || 2, 'melee', a);
  const ang = a.aim !== undefined ? a.aim : a.face;
  if (isP) {
    for (const e of M.ents) {
      if (e.k !== 'npc' || e.dead || e.gone || (e.down && wp.nonlethal)) continue;
      const d = dist(a, e); if (d > reach + e.r) continue;
      if (Math.abs(angDiff(ang, angTo(a, e))) > .75) continue;
      let dmg = wp.dmg * (1 + sk('lowtech') * .25) * (P.augOn.strength ? 1 + augLvl('strength') * .4 : 1);
      const sneak = e.state !== 'combat' && Math.abs(angDiff(e.face, angTo(e, a))) > 1.7;
      if (sneak) dmg *= wp.stun ? 6 : 3;
      if (wp.stun && !e.mech) {
        damageNPC(M, e, dmg, a, { nonlethal: 1, stun: wp.prod || wp === WPN.prod ? 1 : 0 });
        if (wp === WPN.prod || sneak) { if (!e.down) knockOut(M, e); }
      } else damageNPC(M, e, dmg, a, { melee: 1 });
      hitAny = true; break;
    }
    if (!hitAny) {
      const x = a.x + Math.cos(ang) * reach * .8, y = a.y + Math.sin(ang) * reach * .8;
      const pr = propAt(M, x, y);
      if (pr) { damageProp(M, pr, wp.dmg * (P.augOn.strength ? 2 : 1)); hitAny = true; }
      if (tAt(M, x, y) === T_WIN) { breakWindow(M, x | 0, y | 0); hitAny = true; }
      const dd = M.doors[(y | 0) * M.w + (x | 0)];
      if (dd && !dd.open && dd.hp) { damageDoor(M, dd, wp.dmg * (P.augOn.strength ? 2 : 1)); hitAny = true; }
    }
    if (hitAny) sfx('hit');
    return;
  }
  if (P.map === M && dist(a, P) < reach + P.r + .1) { hurtPlayer(wp.dmg, wp.stun ? 'stun' : 'melee', a); sfx('hit'); }
  else for (const e of M.ents) if (e.k === 'npc' && e !== a && hostileTo(a, e) && !e.dead && dist(a, e) < reach + e.r) { damageNPC(M, e, wp.dmg, a, {}); break; }
}

// ---------- damage ----------
function damageNPC(M, e, dmg, src, o = {}) {
  if (e.dead || e.invuln) return;
  if (o.emp && !e.mech) return;
  if (e.mech && o.nonlethal && !o.emp) dmg *= .2;
  if (e.armor && (o.bullet || o.melee) && !o.pierce) dmg *= 1 - e.armor;
  if (o.sniper && !e.mech) dmg *= 1.6;
  if (e.state !== 'combat' && src === P && !e.mech && o.bullet && !o.headshot && dmg > 0) dmg *= 1.5;
  e.hp -= dmg; e.hurtT = 10;
  if (o.melee || o.bullet) M.decals.push({ x: e.x, y: e.y, r: .4, n: 6, c: e.mech ? hex('#2a2a2a') : hex('#8a1010'), s: rnd(999) });
  if (src === P && !e.dead && !hostileTo(e, P)) provoke(M, e);
  if (e.state !== 'combat' && !e.down && e.ai !== 'static' && e.ai !== 'civ') {
    e.state = 'combat'; e.sus = 1; e.lastSeen = src ? [src.x, src.y] : [e.x, e.y]; e.reactT = 10;
  }
  if (e.ai === 'civ' && !e.down) { e.state = 'flee'; e.threat = src || P; }
  if (e.hp <= 0) { if (o.nonlethal && !e.mech) knockOut(M, e); else kill(M, e, src, o); }
  else if (e.hp < e.hpMax * .25 && !e.mech && !e.animal && e.ai === 'guard' && Math.random() < .3 && !e.noflee) { e.state = 'flee'; e.threat = src || P; }
}

function provoke(M, e) {
  if (e.ai === 'static' && !e.team) return;
  e.hostile = 1;
  for (const n of M.ents) {
    if (n.k === 'npc' && !n.dead && !n.down && n.team === e.team && dist(n, e) < 10 && n !== e && !(n.invuln && n.conv)) {
      n.hostile = 1; if (n.ai !== 'civ') { n.state = 'combat'; n.lastSeen = [P.x, P.y]; }
    }
  }
  if (e.team !== 'civ' && e.team !== 'animal' && relOf(e.team, 'player') > 0) {
    (M.angry || (M.angry = {}))[e.team] = 1;
    if (typeof onProvoke === 'function') onProvoke(M, e);
  }
}

function knockOut(M, e) {
  if (e.dead) return;
  e.down = 1; e.state = 'down'; e.flipDown = Math.random() < .5; e.hp = Math.max(e.hp, 1); e.ko = 1;
  makeNoise(M, e.x, e.y, 3, 'body', e); sfx('thud');
  if (e.onDown) e.onDown(M, e);
  if (typeof onNPCDown === 'function') onNPCDown(M, e, false);
  P.kos++;
  if (e.team !== 'civ') chatReact('ko', e);
}

function kill(M, e, src, o = {}) {
  if (e.dead) return;
  e.dead = 1; e.down = 1; e.state = 'dead'; e.flipDown = Math.random() < .5; e.hp = 0;
  sfx(e.mech ? 'crash' : 'die'); makeNoise(M, e.x, e.y, 4, 'body', e);
  if (!e.mech) M.decals.push({ x: e.x, y: e.y + .1, r: .9, n: 24, c: hex('#6a0808'), s: rnd(999) });
  if (e.explode) {
    const r = e.explode === 2 ? 3.5 : 2.2;
    setTimeout(() => { if (P && P.map === M) boom(M, e.x, e.y, r, e.explode === 2 ? 90 : 50, e); removeEnt(M, e); }, e.mech ? 10 : 600);
    if (!e.mech) M.fx.push({ txt: 'HE WAS NEVER HERE', x: e.x, y: e.y, t: 90, t0: 90, c: hex('#e0e0f0') });
  }
  if (src === P) {
    P.kills++;
    if (typeof onNPCDown === 'function') onNPCDown(M, e, true);
    if (e.team !== 'civ' || !e.mech) chatReact(e.team === 'civ' ? 'civkill' : 'kill', e);
  } else if (typeof onNPCDown === 'function') onNPCDown(M, e, true);
  if (e.onDie) e.onDie(M, e);
}

const PART_W = [['torso', 32], ['head', 10], ['armL', 13], ['armR', 13], ['legL', 16], ['legR', 16]];
function hurtPlayer(dmg, type, src) {
  if (P.dead || G.godmode) return;
  dmg *= [.6, 1, 1.4][OPT.diff] || 1;
  if (type === 'bullet' && P.augOn.ballistic) dmg *= 1 - [0, .2, .35, .5, .65][augLvl('ballistic')];
  if (type === 'bullet' && P.charged.armor && P.charged.armor.on) dmg *= .5;
  if ((type === 'blast' || type === 'fire' || type === 'plasma') && P.augOn.shield) dmg *= 1 - [0, .2, .35, .5, .65][augLvl('shield')];
  if ((type === 'fire' || type === 'gas') && P.charged.hazmat && P.charged.hazmat.on) dmg *= .25;
  if (type === 'gas' && P.augOn.envres) dmg *= 1 - augLvl('envres') * .24;
  if (type === 'zap' && augLvl('emp')) dmg *= 1 - augLvl('emp') * .2;
  let part;
  if (type === 'blast' || type === 'fire' || type === 'gas' || type === 'drown' || type === 'plasma') {
    for (const k in P.parts) P.parts[k] = Math.max(0, P.parts[k] - dmg * (k === 'head' || k === 'torso' ? .7 : 1));
    part = 'torso';
  } else if (type === 'fall') {
    P.parts.legL = Math.max(0, P.parts.legL - dmg);
    P.parts.legR = Math.max(0, P.parts.legR - dmg);
    part = 'legL';
  } else {
    let r = Math.random() * 100;
    for (const [k, w] of PART_W) { r -= w; if (r <= 0) { part = k; break; } }
    part = part || 'torso';
    P.parts[part] = Math.max(0, P.parts[part] - dmg * (part === 'head' ? 1.3 : 1));
  }
  P.hurtT = 14;
  P.lastHurt = { part, t: 36, from: src ? angTo(P, src) : null };
  post.flash = Math.max(post.flash, .15);
  sfx('hurt');
  if (type === 'stun') P.spreadAdd = .4;
  if (src && src !== P && src.k === 'npc' && P.map) {
    for (const n of P.map.ents) if (n.k === 'npc' && n.team === src.team && n.state !== 'combat' && dist(n, P) < 10) { n.state = 'combat'; n.lastSeen = [P.x, P.y]; }
  }
  if (P.parts.head <= 0 || P.parts.torso <= 0) playerDie(type, src);
  else if (Math.random() < .25) chatReact('hurt');
}

function playerDie(type, src) {
  if (P.dead) return;
  P.dead = 1; sfx('die'); chatReact('death');
  if (typeof onPlayerDeath === 'function') onPlayerDeath(type, src);
}

// ---------- consumables ----------
function useMed(n) {
  const h = n * [1, 1.5, 2, 2.5][sk('medicine')];
  let need = 0; for (const k in P.parts) need += 100 - P.parts[k];
  if (need < 1) { msg('Already healthy.'); return false; }
  for (const k in P.parts) P.parts[k] = Math.min(100, P.parts[k] + h);
  sfx('heal'); msg('HEALED ' + Math.round(h) + ' (every part)'); return true;
}
function useBio(n) { if (P.bio >= 100) { msg('Energy full.'); return false; } P.bio = Math.min(100, P.bio + n); sfx('power'); return true; }
function useFood(n, kind) {
  for (const k in P.parts) P.parts[k] = Math.min(100, P.parts[k] + n);
  sfx('eat');
  if (kind === 'tp') msg('Carl looks at the roll. The roll looks at Carl. Nothing happens.');
  return true;
}
function useJoint() {
  for (const k in P.parts) P.parts[k] = Math.min(100, P.parts[k] + 5);
  P.bio = Math.min(100, P.bio + 20); P.high = 40; sfx('smoke');
  makeNoise(P.map, P.x, P.y, 0, 'smoke', P);
  P.map.fx.push({ gas: 1, smoke: 1, col: '#c0d0c0', x: P.x, y: P.y, r: .9, t: 90, t0: 90, s: rnd(999) });
  chatReact('smoke'); return true;
}
function useLiquor() { for (const k in P.parts) P.parts[k] = Math.min(100, P.parts[k] + 4); P.drunk = 25; sfx('eat'); return true; }
function usePills() { for (const k in P.parts) P.parts[k] = Math.min(100, P.parts[k] + 12); P.pillT = 60; sfx('heal'); msg('Prop Pills. Steady hands for a minute.'); return true; }
function toggleBinoc() { P.binoc = !P.binoc; msg(P.binoc ? 'BINOCULARS ON' : 'BINOCULARS OFF'); return false; }
function toggleCharged(id) {
  const it = invFind(id); if (!it) return false;
  const c = P.charged[id] || (P.charged[id] = {});
  c.on = !c.on; msg(ITEMS[id].name + (c.on ? ' ON' : ' OFF'));
  sfx(c.on ? 'power' : 'powerdown'); return false;
}
function throwFlare() {
  const M = P.map;
  spawnEnt(M, { k: 'prop', p: 'cone', x: Math.floor(P.x + Math.cos(P.aim) * 2), y: Math.floor(P.y + Math.sin(P.aim) * 2), light: [5, 1.1, '#ff7040'], hidden: 1, flareT: 60 * 60 });
  computeLight(M); sfx('throw'); return true;
}
function useItem(it) {
  const d = ITEMS[it.id]; if (!d.use) return;
  P.useT = 30; P.useCol = it.id === 'medkit' ? '#f0f0f0' : it.id === 'soda' ? '#e03030' : '#c0a060';
  if (d.use() !== false && d.stack) removeItem(it);
  else if (d.use && !d.stack && d.consume) removeItem(it);
}

// ---------- Little Carl first-person spy drone ----------
function launchDrone() {
  const M = P.map;
  const e = spawnEnt(M, { k: 'drone', x: P.x + Math.cos(P.aim) * .6, y: P.y + Math.sin(P.aim) * .6, z3: P.zHeight + 1.3, r: .18, small: 1, fly: 1 });
  P.drone = e;
  msg('LITTLE CARL: WASD fly, SPACE/C height, FIRE for EMP, E to recall.');
  chatSay('little carl!!!', 1);
}
function updateDrone(M) {
  const d = P.drone;
  let fwd = 0, strafe = 0;
  if (key('KeyW') || key('ArrowUp')) fwd += 1;
  if (key('KeyS') || key('ArrowDown')) fwd -= 1;
  if (key('KeyD')) strafe += 1;
  if (key('KeyA')) strafe -= 1;
  const cf = Math.cos(P.aim), sf = Math.sin(P.aim);
  const mx = cf * fwd - sf * strafe, my = sf * fwd + cf * strafe;
  const n = Math.hypot(mx, my);
  if (n) moveBody(M, d, mx / n * DT * (4 + augLvl('drone')), my / n * DT * (4 + augLvl('drone')));
  if (key('Space')) d.z3 = Math.min((M.ceilH || 3.6) - .4, (d.z3 || 1.3) + 2.2 * DT);
  if (key('KeyC') || key('ControlLeft')) d.z3 = Math.max(.45, (d.z3 || 1.3) - 2.2 * DT);
  augTick();
  const end = () => { removeEnt(M, d); P.drone = null; delete P.augOn.drone; };
  if (!P.augOn.drone || P.bio <= 0) { end(); return; }
  if (IN.attack || tap('KeyJ')) { IN.attack = 0; empBlast(M, d.x, d.y, 1.5 + augLvl('drone') * .6); end(); return; }
  if (tap('KeyE') || tap('Escape') || IN.use) { IN.use = 0; end(); msg('LITTLE CARL recalled.'); }
}

// ---------- bodies ----------
function pickBody(M, e) {
  if (P.carry) return;
  if (e.big || e.mech) { msg('Too heavy.'); return; }
  P.carry = e; e.carried = 1; e.hidden = 1; P.held = null;
  msg('Carrying ' + (e.name || 'body') + '. FIRE or X to drop.');
  sfx('thud');
}
function dropBody(M) {
  const e = P.carry; if (!e) return;
  e.x = P.x + Math.cos(P.aim) * .55; e.y = P.y + Math.sin(P.aim) * .55;
  if (!passable(M, e.x, e.y, {})) { e.x = P.x; e.y = P.y; }
  e.hidden = 0; e.carried = 0; e.bodyFound = 0; P.carry = null;
  sfx('thud'); makeNoise(M, e.x, e.y, 2, 'body', P);
}
