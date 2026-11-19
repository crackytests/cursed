'use strict';
// ================= WAVE 2: HEDGECARL 3 + CARL 3 & KNUCKLEHEAD =================
// Two independent campaigns on the same speed rules, loaded after xhedge.js.
// hc3: Carl or Tales, the instant shield, elemental shield actions, seven BLUE PLATE stages, Super Carl, a
// launch-base climax and a Knucklehead who keeps calling him a thief.
// son3: three playable characters, 24 acts across 13 zones, the shrine trials, Hyper Carl and the Doomsday
// chase. Nothing is shared in the save: hc3's emeralds never become son3's, and clearing one never touches
// the other. (Systems that the shared hooks call by name - hcAir/hcPost/hedgeBoard/trySuper/hcSpecial/
// hcDoomsday - are defined here; see xbonus.js for the dispatch.)

const HC3 = { speed: 1, ball: 1, rings: 1, spindash: 1, hc3: 1, nolite: 1 };
const C3K = { speed: 1, ball: 1, rings: 1, spindash: 1, c3k: 1, nolite: 1 };

// ---------------- the per-character air action (B again, in the air) ----------------
function hcAir() {
  // elemental shield actions come first: the shield is doing the work
  if (PL.shield === 'fire' && PL.jumped && !PL.fdsh) { PL.fdsh = 12; PL.vy = Math.max(PL.vy, -.5); sfx('crash'); if (!RUN.saidFdsh) { RUN.saidFdsh = 1; quip('FIRE DASH. LEGALLY.'); } return; }
  if (PL.shield === 'bubble' && PL.jumped && PL.vy > -1) { PL.bubA = 1; PL.vy = 5.5; sfx('switch'); return; }
  if (PL.shield === 'zap' && PL.jumped && !PL.zapup) { PL.zapup = 1; PL.vy = -5.2; sfx('switch'); return; }
  if (PL.super === 2 && !PL.hyperJ) { PL.hyperJ = 1; PL.vy = -5.5; sfx('switch'); return; } // hyper: a second jump
  if (PL.char === 'knux' && PL.jumped && !PL.glide && !PL.sprung) { // only Knucklehead glides, and only in the lock-on
    PL.glide = 1; PL.ball = 0; PL.vy = Math.max(PL.vy, 0); PL.vx = PL.face * Math.max(1.5, Math.abs(PL.vx)); sfx('switch');
    if (!RUN.saidGlide) { RUN.saidGlide = 1; quip('I GLIDE. HE WALKS.'); } return;
  }
  if (PL.char === 'tales' && !PL.fly && !PL.flyTired && !PL.sprung) { PL.fly = 1; PL.flyT = 200; PL.vy = Math.max(PL.vy, 0); sfx('switch'); if (!RUN.saidFly) { RUN.saidFly = 1; quip('TWO TALES. BOTH WORK.'); } return; }
  if (PL.char === 'carl' && !PL.insta && !PL.sprung) { PL.insta = 14; PL.instaHit = null; sfx('switch'); } // the instant shield
}

// every frame, after movement: insta ticks, flight, zone currents, super
function hcPost(dir) {
  if (PL.insta > 0) { // the flicker that is briefly a weapon: hits each foe once, swats shots
    PL.insta--;
    const z = { x: PL.x - 10, y: PL.y - 6, w: PL.w + 20, h: PL.h + 12 };
    for (const e of ENTS) if (e.foe && !e.dead && !(PL.instaHit && PL.instaHit.has(e)) && overlap(z, e)) { (PL.instaHit = PL.instaHit || new Set()).add(e); hitFoe(e, 2, 'insta'); }
    for (const s of SHOTS) if (overlap(z, s)) { s.dead = 1; FX.push({ k: 'puff', x: s.x, y: s.y, t: 16 }); }
  }
  if (PL.fdsh > 0) { PL.fdsh--; PL.vx = PL.face * 6.2; if (frame % 2 === 0) FX.push({ k: 'fire', x: PL.x + 5 - PL.face * 6, y: PL.y + 10, vx: -PL.face * 1.5, vy: 0, t: 10 }); }
  if (PL.fly) {
    if (PL.on || swimming()) { PL.fly = 0; PL.flyTired = 0; }
    else { PL.flyT--; if (PL.flyT <= 0) { PL.fly = 0; PL.flyTired = 1; } else PL.vy = held.b ? -1.7 : .7; }
  }
  if (PL.flyTired && PL.on) PL.flyTired = 0;
  if (PL.on) { PL.hyperJ = 0; PL.zapup = 0; }
  // authored zones: currents, wind, gravity pockets. Map rectangles, so the planners can read them too
  for (const z of LV.def.zones || []) if (PL.x + 5 > z.x0 * TS && PL.x + 5 < z.x1 * TS && PL.y + 10 > z.y0 * TS && PL.y + 10 < z.y1 * TS) {
    if (z.vx) PL.vx = clamp(PL.vx + z.vx, -6, 6);
    if (z.vy) PL.vy = clamp(PL.vy + z.vy, -6.5, 6.5);
  }
  if (!PL.super && PL.on && pressed.c && !PL.hang) trySuper();
  if (PL.super) { if (++PL.superT >= 60) { PL.superT = 0; RUN.bux = Math.max(0, RUN.bux - 1); } if (RUN.bux < 1) { PL.super = 0; quip('OUT OF BUX.'); } }
}
// the emerald transform. hc3/son2: seven emeralds. son3: seven for Super; Hyper is Carl's, earned at the
// shrine. son1 deliberately has NO transform in its rules: its Super outfit stays a closet cosmetic.
function trySuper() {
  const x = RUN.x || (RUN.x = {});
  if (RUN.bux < 50) return;
  let form = 0;
  if ((RULES.hc3 || RULES.son2) && x.em === 127) form = 1;
  else if (RULES.c3k) { if (x.sem === 127 && PL.char === 'carl') form = 2; else if (x.em === 127) form = 1; }
  if (!form) return;
  PL.super = form; PL.superT = 0; sfx('get'); banner(form === 2 ? 'HYPER CARL' : 'SUPER ' + ({ carl: 'CARL', tales: 'TALES', knux: 'KNUCKLEHEAD' }[PL.char] || 'CARL'), 110);
  quip(form === 2 ? 'HYPER. LEGALLY DISTINCT.' : 'SUPER. STILL LEGALLY DISTINCT.');
}

// ---------------- the snowboard descent (Ice Cap act 1). It runs itself ----------------
XS.snowboard = outline(spr(28, 6, g => { g.line(1, 1, 5, 3, 9); g.r(5, 2, 19, 3, 9); g.line(23, 3, 26, 1, 9); g.r(7, 2, 14, 1, 8); g.r(10, 0, 3, 3, 7); g.r(18, 0, 3, 3, 7); }), 1);
function hedgeBoard(dir) {
  if (!PL.board) { PL.board = 1; if (!RUN.saidBoard) { RUN.saidBoard = 1; quip('BOARDS ARE NORMAL.'); } }
  PL.face = 1; PL.vx = Math.min(PL.vx + .3, held.down ? 5.4 : 4.3);
  if (pressed.b && PL.on) { PL.vy = -6.4; PL.on = false; sfx('jump'); }
  PL.vy = Math.min(PL.vy + LIMIT.grav, 6.5);
  moveX(PL.vx); moveY(PL.vy);
  const tx = Math.floor((PL.x + PL.w + 2) / TS), ty = Math.floor((PL.y + PL.h - 2) / TS);
  if (tileAt(tx, Math.floor((PL.y + 2) / TS)) === '5' || tileAt(tx, Math.floor((PL.y + PL.h / 2) / TS)) === '5' || (PL.vx < 1.5 && solidAt(tx, ty))) {
    LV.boardDone = 1; PL.board = 0; if (PL.vx < 1.5) { quip('TREE.'); post.shake = 2; SHAKE = 6; } else quip('BOARD. DONE.'); sfx('land');
  }
  if (PL.y > LV.h * TS + 8) die('pit');
  tools(dir);
}

// ---------------- the BLUE PLATE SPECIAL (hc3) and the SHRINE TRIALS (son3) ----------------
// A checkerboard field rushing at you: blue bux to grab, red mines to avoid. Reach the end with enough
// blue and an emerald is yours. Seven of each, escalating. Emeralds save the moment they are won.
function hcSpecial(n, hard, curve) { // returns a promise: true if the emerald was earned. curve: the half-pipe lanes swing
  return new Promise(done => {
    const lanes0 = [96, 160, 224], sp = 3 + n * .45 + (hard ? 1.2 : 0) + (curve ? .8 : 0), target = 34 + n * 6;
    const S = { z: 0, got: 0, hp: 3, inv: 0, lane: 1, x: 160, y: 150, vy: 0, on: 1, rows: [], t: 0, over: 0, won: 0 };
    const pat = [[0, 1, 2], [1], [0, 2], [1, 2], [0], [2], [0, 1, 2], [1], [1], [0, 2]]; // lanes holding bux
    const mines = [[], [1], [], [2], [], [0], [], [1], [], [2]];
    let prev = {};
    const KEYS = ['up', 'down', 'left', 'right', 'a', 'b', 'c'];
    const laneAt = l => curve ? 160 + (l - 1) * (82 + Math.sin(S.t * .01) * 26) : lanes0[l]; // the pipe swings
    const step = keys => {
      for (const k of KEYS) { const h = !!keys[k]; pressed[k] = h && !prev[k]; held[k] = h; prev[k] = h; }
      S.t++;
      if (S.over) { S.over++; return true; }
      S.z += sp;
      if (pressed.left && S.lane > 0) S.lane--; if (pressed.right && S.lane < 2) S.lane++;
      S.x += (laneAt(S.lane) - S.x) * .25;
      if (pressed.b && S.on) { S.vy = -5.2; S.on = 0; sfx('jump'); }
      if (!S.on) { S.vy += .3; S.y += S.vy; if (S.y >= 150) { S.y = 150; S.vy = 0; S.on = 1; sfx('land'); } }
      while (S.rows.length * 24 < S.z + 500) S.rows.push({ bux: pat[S.rows.length % pat.length], mines: mines[S.rows.length % mines.length], taken: 0 });
      const ri = Math.floor((S.z - 60) / 24);
      const pr = S.rows[ri];
      if (pr && !pr.taken) {
        pr.taken = 1;
        if (pr.bux.includes(S.lane) && S.on) { S.got++; sfx('chat'); }
        else if (pr.mines.includes(S.lane) && S.inv <= 0) { S.hp--; S.inv = 50; sfx('hurt'); post.shake = 3; SHAKE = 8; }
      }
      if (S.inv > 0) S.inv--;
      if (S.hp <= 0 || S.z > 24 * 240) { S.over = 1; S.won = S.hp > 0 && S.got >= target; if (S.won) sfx('get'); }
      return true;
    };
    DBG.mode = curve ? 'halfpipe' : hard ? 'shrine' : 'plate'; DBG.special = S;
    scene = { update() {}, draw() {
      cls(hex(curve ? '#0a0424' : '#000024'));
      for (let r = 9; r >= 0; r--) { // the checker field, rushing down
        const row = Math.floor(S.z / 24) + 9 - r, fr = (S.z % 24) / 24, y = 40 + r * 18 + fr * 18;
        const spread = 1 + (9 - r) * .12;
        for (let l = 0; l < 3; l++) { const w = 78 * spread, x = 160 + (l - 1) * (82 + (curve ? Math.sin(S.t * .01) * 26 : 0)) * spread - w / 2; rectF(x, y, w, 18, (row + l) & 1 ? hex(curve ? '#1c1236' : '#123649') : hex(curve ? '#36166d' : '#24496d')); }
        const dr = S.rows[row]; if (!dr) continue;
        for (const l of dr.bux) if (!dr.taken || l !== S.lane || S.on !== 1) { const w = 78 * spread, x = 160 + (l - 1) * (82 + (curve ? Math.sin(S.t * .01) * 26 : 0)) * spread - w / 2; circF(x + w / 2, y + 9, 4, hex('#6dffff')); }
        for (const l of dr.mines) { const w = 78 * spread, x = 160 + (l - 1) * (82 + (curve ? Math.sin(S.t * .01) * 26 : 0)) * spread - w / 2; circF(x + w / 2, y + 9, 4, hex('#ff2449')); }
      }
      const S2 = carlSet(OUTFITS.find(o => o.id === RUN.outfit) || OUTFITS[0]);
      if (!(S.inv > 0 && (frame & 2))) drawScaled(S2.stand[0], S.x - 16, S.y - 22, S2.P, 1.6);
      ctext(curve ? 'HALF-PIPE ' + (n + 1) : hard ? 'SHRINE TRIAL ' + (n + 1) : 'BLUE PLATE SPECIAL ' + (n + 1), 8, hex('#6dffff'), BLACK, 1);
      text((curve ? 'RINGS ' : 'BLUE ') + S.got + '/' + target, 8, 214, hex('#6dffff')); text('MISHAPS ' + S.hp, 250, 214, S.hp > 1 ? WHITE : hex('#ff2449'));
    } };
    run(async () => {
      music('hcspec'); await fadeIn(.06);
      while (true) { step(held); if (S.over > 70) break; await nextFrame(); }
      await fadeOut(.08); music(null);
      scene = worldScene; DBG.mode = null; DBG.special = null; await fadeIn(.08); CUT = 0;
      done(!!S.won);
    });
  });
}

// ---------------- the DOOMSDAY chase (son3 epilogue). Ring-fueled, retryable, optional ----------------
function hcDoomsday() { // returns a promise: true if the pod went down
  return new Promise(done => {
    const S = { t: 0, bux: 100, inv: 0, y: 130, vy: 0, shots: [], obs: [], pod: { x: 290, y: 110, hp: 10, t: 0 }, over: 0, won: 0 };
    let prev = {};
    const KEYS = ['up', 'down', 'left', 'right', 'a', 'b', 'c'];
    const step = keys => {
      for (const k of KEYS) { const h = !!keys[k]; pressed[k] = h && !prev[k]; held[k] = h; prev[k] = h; }
      S.t++; if (S.over) { S.over++; return true; }
      S.vy = held.b ? -2.6 : 2.2; S.y = clamp(S.y + S.vy, 24, 200); // hold B: rise
      if (pressed.a) { S.shots.push({ x: 60, y: S.y, t: 60 }); sfx('tick'); }
      S.pod.t++; S.pod.y = 110 + Math.sin(S.pod.t * .02) * 70;
      if (S.t % 26 === 0) S.obs.push({ y: 24 + rnd(176), t: 0 });
      for (const o of S.obs) o.t += 4.2;
      S.obs = S.obs.filter(o => o.t < 340);
      for (const s of S.shots) { s.t--; s.x += 6; if (Math.abs(s.x - S.pod.x) < 18 && Math.abs(s.y - S.pod.y) < 16) { s.t = 0; S.pod.hp--; sfx('stun'); post.shake = 2; SHAKE = 5; } }
      S.shots = S.shots.filter(s => s.t > 0);
      if (S.inv > 0) S.inv--;
      for (const o of S.obs) if (S.inv <= 0 && Math.abs(W - o.t - 60) < 12 && Math.abs(o.y - S.y) < 16) { S.inv = 50; S.bux -= 15; sfx('hurt'); post.shake = 3; SHAKE = 8; }
      if (S.pod.hp <= 0) { S.over = 1; S.won = 1; }
      else if (S.bux <= 0) { S.over = 1; S.won = 0; }
      return true;
    };
    DBG.mode = 'doom'; DBG.special = S;
    scene = { update() {}, draw() {
      cls(hex('#120024')); // the exit tube
      for (let x = 0; x < W; x += 8) { pset(x, 20 + Math.sin(x * .05 + S.t * .03) * 4, hex('#49246d')); pset(x, 204 - Math.sin(x * .04 + S.t * .03) * 4, hex('#49246d')); }
      for (const o of S.obs) if (o.t < 340) { rectF(W - o.t - 8, o.y - 8, 16, 16, hex('#b6b6db')); frameRect(W - o.t - 8, o.y - 8, 16, 16, BLACK); }
      circF(S.pod.x, S.pod.y, 13, hex(S.pod.hp > 5 ? '#49496d' : '#6d3649')); circF(S.pod.x - 4, S.pod.y - 2, 4, WHITE); rectF(S.pod.x - 26, S.pod.y - 3, 12, 6, hex('#49246d'));
      const S2 = carlSet(OUTFITS.find(o => o.id === RUN.outfit) || OUTFITS[0]);
      if (!(S.inv > 0 && (frame & 2))) drawScaled(S2.jump[0], 48, S.y - 22, S2.P, 1.6);
      for (const s of S.shots) rectF(s.x, s.y - 2, 8, 4, hex('#ffdb24'));
      ctext('DOOMSDAY', 8, hex('#ff2449'), BLACK, 2);
      text('BUX ' + Math.max(0, S.bux | 0), 8, 214, hex('#ffdb24')); text('POD ' + Math.max(0, S.pod.hp), 262, 214, WHITE);
    } };
    run(async () => {
      music('hcdoom'); await fadeIn(.06);
      while (true) { step(held); if (S.over > 80) break; await nextFrame(); }
      await fadeOut(.08); music(null);
      scene = worldScene; DBG.mode = null; DBG.special = null; await fadeIn(.08); CUT = 0;
      done(!!S.won);
    });
  });
}

// ---------------- wave-2 entities ----------------
// J: the giant ring. Costs 50 bux, plays the next unearned trial, saves the emerald immediately
BONUS_ENTS.J = (wx, wy) => ({ kind: 'bigring', x: wx - 7, y: wy - 28, w: 30, h: 44, used: 0, cd: 0,
  upd(e) {
    if (e.cd > 0) e.cd--;
    if (e.used || PL.dead || !overlap(PL, e)) return 1;
    const x = RUN.x || (RUN.x = {});
    // Normal emeralds come first; only Hidden Palace offers the harder Super Emerald trials.
    const spec = RULES.c3k && LV.def.id === 's3k1' && x.em === 127 ? { count: 7, hard: 1 } :
      RULES.son1 ? { count: 6, kind: 'rotor', label: 'ROTATOR' } :
      RULES.son2 ? { count: 7, kind: 'pipe', label: 'HALF-PIPE' } :
      RULES.soncd ? { count: 7, kind: 'ufo', label: 'UFO CATCH' } :
      { count: 7 };
    const hard = spec.hard, kind = spec.kind || 'plate';
    const key = hard ? 'sem' : kind === 'ufo' ? 'stones' : 'em';
    const have = x[key] || 0;
    let n = -1; for (let i = 0; i < spec.count; i++) if (!(have & (1 << i))) { n = i; break; }
    if (n < 0) { if (!e.paid) { e.paid = 1; addBux(10); quip('ALL OF THE SHINY ONES. IT PAYS OUT.'); } return 1; }
    if (RUN.bux < 50) { if (!e.cd) { e.cd = 120; quip('NEED 50 BUX.'); } return 1; }
    e.used = 1; RUN.bux -= 50; sfx('get');
    run(async () => {
      CUT = 1; music(null); await fadeOut(.06);
      const won = await (kind === 'rotor' ? rotorSpecial(n) : kind === 'ufo' ? ufoSpecial(n) : hcSpecial(n, hard, kind === 'pipe'));
      if (won) { x[key] = (x[key] || 0) | (1 << n); saveCartX(RUN.camp); banner(hard ? 'SUPER EMERALD' : (kind === 'ufo' ? 'TIME STONE' : 'EMERALD GET'), 120); sfx('get'); if (!RUN.saidEmer) { RUN.saidEmer = 1; quip(hard ? 'SEVEN OF THESE. SURE.' : 'SHINY. LEGAL.'); } }
      else quip(hard ? 'THE SHRINE KEEPS IT.' : 'NO SHINY. RUDE.');
      if (LV.theme && LV.theme.music) music(LV.theme.music);
    });
    return 1;
  },
  draw(e, sx, sy) {
    if (e.used) { for (const dx of [-12, 12]) rectF(sx + 13 + dx, sy + 20, 3, 3, hex('#49496d')); return; }
    const c = hex(frame & 8 ? '#ffdb24' : '#ffff92');
    for (let a = 0; a < 6.28; a += .12) rectF(sx + 14 + Math.cos(a) * 13, sy + 21 + Math.sin(a) * 20, 3, 3, RULES.soncd ? hex('#b6b6db') : c);
    rectF(sx + 8, sy + 4, 12, 34, hex(RULES.soncd ? '#6d2470' : frame & 8 ? '#2470b6' : '#2449db'));
    text('50', sx + 9, sy + 17, WHITE);
  } });
// T: a rotating lift. Stand on the platform; it carries you around the hub
BONUS_ENTS.T = (wx, wy) => ({ kind: 'lift', cx: wx + 8, cy: wy + 8, r: 30, a: rnd(6.28), sp: .022,
  upd(e) {
    e.a += e.sp;
    const px = e.cx + Math.cos(e.a) * e.r, py = e.cy + Math.sin(e.a) * e.r;
    if (!PL.dead && PL.vy >= 0 && Math.abs(PL.x + 5 - px) < 15 && PL.y + PL.h >= py - 6 && PL.y + PL.h <= py + 7) {
      PL.y = py - PL.h; PL.vy = 0; PL.on = true; PL.x += Math.cos(e.a + Math.PI / 2) * (e.sp * e.r);
    }
    return 1;
  },
  draw(e, sx, sy) {
    const px = e.cx + Math.cos(e.a) * e.r - camX, py = e.cy + Math.sin(e.a) * e.r - camY;
    rectF(e.cx - 2 - camX, e.cy - 2 - camY, 4, 4, hex('#6d4924'));
    for (let i = 1; i < 5; i++) rectF(e.cx + (px - e.cx) * i / 5 - 1 - camX, e.cy + (py - e.cy) * i / 5 - 1 - camY, 2, 2, hex('#b6926d'));
    rectF(px - 11, py - 3, 22, 6, hex('#ff9224')); rectF(px - 11, py - 3, 22, 2, hex('#ffdb92')); rectF(px - 11, py + 2, 22, 1, BLACK);
  } });
// H: a carnival drum. Stand on it and press up/down to tip it between tall and flat: stairs
BONUS_ENTS.H = (wx, wy) => ({ kind: 'drum', x: wx, y: wy, rot: 0, w: 16, h: 32,
  upd(e) {
    e.w = e.rot ? 32 : 16; e.h = e.rot ? 16 : 32;
    if (PL.vy > 0 && PL.y + PL.h >= e.y - 3 && PL.y + PL.h <= e.y + 9 && PL.x + PL.w > e.x + 1 && PL.x < e.x + e.w - 1) { PL.y = e.y - PL.h; PL.vy = 0; PL.on = true; }
    const onTop = PL.on && Math.abs(PL.y + PL.h - e.y) < 3 && PL.x + 5 > e.x - 2 && PL.x + 5 < e.x + e.w + 2;
    if (onTop && pressed.up && !e.rot) { e.rot = 1; sfx('switch'); quip('TIPPED IT.'); }
    else if (onTop && pressed.down && e.rot) { e.rot = 0; sfx('switch'); }
    return 1;
  },
  draw(e, sx, sy) {
    if (e.rot) { rectF(sx, sy, 32, 16, hex('#db2449')); rectF(sx, sy, 32, 3, hex('#ff92b6')); for (let x = 4; x < 30; x += 7) rectF(sx + x, sy + 3, 2, 10, hex('#920024')); }
    else { rectF(sx, sy, 16, 32, hex('#db2449')); rectF(sx + 1, sy, 14, 3, hex('#ff92b6')); for (let y = 5; y < 30; y += 6) rectF(sx + 3, sy + y, 10, 2, hex('#920024')); }
  } });
// I: a mushroom pad (Mushroom Hill). Land on it: bigger than any spring
BONUS_ENTS.I = (wx, wy) => ({ kind: 'mush', x: wx, y: wy, w: 16, h: 10, sq: 0,
  upd(e) {
    if (PL.vy > 0 && PL.y + PL.h >= e.y - 3 && PL.y + PL.h <= e.y + 9 && PL.x + PL.w > e.x + 1 && PL.x < e.x + e.w - 1) {
      PL.y = e.y - PL.h; PL.vy = -8.6; PL.on = false; e.sq = 12; sfx('jump'); if (!RUN.saidMush) { RUN.saidMush = 1; quip('BOING. NORMALLY.'); }
    }
    if (e.sq > 0) e.sq--;
    return 1;
  },
  draw(e, sx, sy) { const sq = e.sq > 0 ? 3 : 0; rectF(sx + 5, sy + 5 + sq, 6, 5 - sq, hex('#f8f0d8')); circF(sx + 8, sy + 4 + sq, 8 - sq * .5, hex('#db2424')); for (const [dx, dy] of [[-4, 1], [3, 3], [0, -1]]) circF(sx + 8 + dx, sy + 4 + sq + dy, 1.6, WHITE); } });
// F: the light lever (Sandopolis). Touch it and press up: light on, the ghosts give up
BONUS_ENTS.F = (wx, wy) => ({ kind: 'lever', x: wx + 2, y: wy - 6, w: 12, h: 22, on: 0, cd: 0,
  upd(e) {
    if (e.cd > 0) e.cd--;
    if (!e.cd && overlap(PL, e) && pressed.up) { e.on = e.on ? 0 : 1; LV.glow = e.on; e.cd = 30; sfx('switch'); quip(e.on ? 'LIGHT ON.' : 'LIGHT OFF. WHY.'); }
    return 1;
  },
  draw(e, sx, sy) { rectF(sx + 4, sy + 8, 4, 14, hex('#6d4924')); rectF(sx, sy, 12, 8, hex('#49496d')); circF(sx + 6, sy + 4, e.on ? 3.5 : 2, e.on ? hex('#ffdb24') : hex('#242436')); if (e.on) for (let i = 0; i < 4; i++) rectF(sx + 2 + i * 3, sy - 4, 1, 3, hex('#ffdb92')); } });

// ---------------- wave-2 art ----------------
XS.rocky = outline(spr(16, 16, g => { g.r(1, 4, 14, 11, 11); g.r(2, 2, 12, 3, 10); g.p(4, 7, 15); g.p(11, 7, 15); g.r(4, 11, 8, 1, 15); g.r(2, 13, 12, 2, 13); }), 15);
XS.nlight = [0, 1].map(f => outline(spr(16, 18, g => { g.e(8, 7, 7, 6, 3); for (let x = 1; x < 16; x += 3) g.e(x + 1, 14 + (x & 2 ? f : 1 - f), 1.5, 3, 3); g.e(5, 6, 2, 3, f ? 15 : 2); g.e(11, 6, 2, 3, f ? 15 : 2); g.p(6, 10, 15); g.p(10, 10, 15); }), 15));
XS.kindle = [0, 1, 2].map(f => outline(spr(32, 26, g => {
  g.r(2, 12, 28, 10, 8); g.r(2, 12, 28, 2, 9); g.e(6, 21, 3, 3, 11); g.e(24, 21, 3, 3, 11);
  g.r(6, 6, 18, 7, 10); g.r(9, 8, 4, 3, 15); g.p(15, 8, 15); g.r(20, 8, 3, 3, 15);
  if (f === 1) { g.r(26, 8, 5, 6, 4); g.e(31, 11, 2, 2, 9); } // the vent nozzle
  if (f === 2) { for (let i = 0; i < 4; i++) g.e(8 + i * 5, 3, 2.5, 4 - (i & 1), i & 1 ? 9 : 8); } // burning
  g.r(4, 2, 6, 4, 13); // a little flag: OSHA compliant
}), 15));
XS.gulper = [0, 1].map(f => outline(spr(32, 30, g => {
  g.e(16, 10, 13, 8, 6); g.e(16, 12, 10, 5, 5); // the bell
  for (let i = 0; i < 4; i++) g.line(8 + i * 5, 17, 7 + i * 5 + (f ? 2 : -2), 26 + (i & 1) * 3, 5); // tendrils
  g.e(22, 8, 3, 3, 3); g.p(23, 7, 15); // the lamp: the soft part
  if (f) { g.r(9, 12, 14, 6, 15); for (let i = 0; i < 5; i++) g.r(10 + i * 3, 12, 1, 2, 5); } // open: the beak
}), 15));
XS.drilly = [0, 1].map(f => outline(spr(30, 30, g => {
  g.r(3, 4, 24, 18, 8); g.r(3, 4, 24, 2, 9); g.e(9, 9, 3, 3, 15); g.e(21, 9, 3, 3, 15);
  g.r(10, 13, 10, 3, 11);
  for (let i = 0; i < 4; i++) g.r(6 + i * 2, 22 - i * 3, 24 - i * 4 - (f ? 3 : 0), 4, 10); // the drill
  g.line(3, 22, 14, 29, 11);
}), 15));
XS.rubble = outline(spr(10, 10, g => { g.r(1, 2, 8, 7, 11); g.r(2, 1, 5, 2, 10); g.p(3, 4, 15); g.r(3, 7, 4, 1, 15); }), 15);
XS.snow = outline(spr(10, 10, g => { g.e(5, 5, 4.5, 4.5, 2); g.e(5, 5, 2, 2, 0); for (let a = 0; a < 3; a++) g.line(1 + a * 3, 1, 1 + a * 3, 8, 2); }), 15);
XS.plow = [0, 1].map(f => outline(spr(34, 30, g => {
  g.r(2, 12, 30, 12, 8); g.r(2, 12, 30, 2, 9); g.e(7, 24, 4, 4, 11); g.e(25, 24, 4, 4, 11);
  g.r(6, 4, 20, 9, 10); g.r(9, 6, 5, 4, 3); g.p(12, 7, 12); // the cab and the driver
  g.line(0, 24 + f, 6, 12, 13); g.line(0, 24 + f, 6, 20, 13); g.line(0, 12, 0, 24 + f, 13); // the blade, raised
  if (f) for (let i = 0; i < 3; i++) g.r(26 + i * 2, 24, 2, 2, 2); // snow spray
}), 15));
XS.anne = [0, 1].map(f => outline(spr(38, 26, g => {
  g.r(2, 10, 34, 10, 8); g.r(2, 10, 34, 2, 9); g.e(8, 22, 4, 3, 11); g.e(28, 22, 4, 3, 11);
  g.r(20, 2, 14, 9, 10); g.r(23, 4, 5, 4, 3); g.p(25, 5, 12); // the windshield
  g.r(12, 4, 6, 7, 13); g.p(15, 6, 15); // a scarf flying back
  g.e(4, 8, 4, 3, f ? 9 : 14); g.e(4, 8, 2, 1.6, 8); // the headlight: the soft part
}), 15));
XS.sand = outline(spr(10, 10, g => { g.r(1, 2, 8, 6, 14); g.r(2, 8, 6, 1, 13); g.p(4, 4, 13); g.p(6, 5, 13); }), 15);
XS.golem = [0, 1].map(f => outline(spr(30, 40, g => {
  g.r(6, 2, 18, 12, f ? 13 : 14); g.p(10, 7, 15); g.p(19, 7, 15); g.r(10, 11, 9, 2, 15);
  g.r(2, 15, 26, 16, f ? 13 : 14); g.r(4, 17, 22, 12, f ? 14 : 15);
  g.r(0, 16, 4, 12, f ? 13 : 14); g.r(26, 16, 4, 12, f ? 13 : 14);
  g.r(6, 32, 7, 8, f ? 13 : 14); g.r(17, 32, 7, 8, f ? 13 : 14);
  for (const [x, y] of [[8, 20], [14, 24], [20, 19], [11, 27]]) g.p(x, y, 12);
}), 15));
XS.slag = outline(spr(10, 8, g => { g.r(1, 1, 8, 6, 8); g.r(2, 0, 5, 2, 9); g.p(3, 3, 4); g.p(6, 4, 4); }), 15);
XS.titan = [0, 1].map(f => outline(spr(40, 34, g => {
  g.r(2, 6, 34, 20, 8); g.r(2, 6, 34, 2, 9); g.r(6, 1, 12, 6, 10); g.r(9, 3, 5, 3, 3); // cab
  g.e(14, 12, 4, 4, 15); g.e(26, 12, 4, 4, 15);
  g.line(36, 8 + f, 39, 14 + f, 10); g.line(36, 26, 39, 20, 10); g.r(35, 8, 4, 18, 10); // the drill bit
  g.e(8, 28, 4, 4, 11); g.e(28, 28, 4, 4, 11);
  if (f) for (let i = 0; i < 3; i++) g.p(38 + (i & 1), 10 + i * 6, 8);
}), 15));
XS.legg = [0, 1, 2, 3].map(f => outline(spr(40, 40, g => {
  if (f === 0) { // the pod: a walker
    g.e(20, 14, 15, 12, 8); g.e(20, 16, 12, 9, 9); g.r(6, 6, 28, 4, 10);
    g.e(13, 12, 4, 4, 15); g.e(27, 12, 4, 4, 15); g.p(14, 11, 3); g.p(28, 11, 3);
    g.r(12, 20, 6, 8, 11); g.r(22, 20, 6, 8, 11); g.r(10, 28, 9, 3, 11); g.r(21, 28, 9, 3, 11);
  } else if (f === 1) { // the ship
    g.e(20, 20, 18, 12, 8); g.e(20, 22, 14, 8, 9); g.r(2, 16, 8, 8, 10);
    g.e(12, 16, 5, 4, 15); g.p(13, 15, 3);
    for (let i = 0; i < 3; i++) g.r(34, 16 + i * 5, 4, 3, 4);
  } else if (f === 2) { // the escape pod Robuxnik 2 rides
    g.e(20, 18, 16, 14, 8); g.e(20, 20, 12, 10, 9); g.r(4, 12, 32, 5, 10);
    g.e(13, 16, 5, 5, 15); g.e(27, 16, 5, 5, 15); g.p(14, 15, 3); g.p(28, 15, 3);
    g.r(15, 24, 10, 3, 11); g.e(20, 34, 4, 4, 4);
  } else { // standby
    g.e(20, 20, 16, 13, 8); g.r(6, 12, 28, 4, 10); g.e(14, 17, 3, 3, 15); g.e(26, 17, 3, 3, 15);
  }
  glyphOn(g, 16, 24, '$', 2);
}), 15));
XS.bark = outline(spr(10, 8, g => { g.r(1, 1, 8, 6, 13); g.r(2, 2, 3, 1, 12); g.r(5, 4, 3, 1, 12); }), 15);

// ---------------- wave-2 foes ----------------
// O: a boulder with a face. Do not stomp it. L: the Sandopolis ghost - works in the dark, quits in the
// light ('F' levers set LV.glow). Both chars are free everywhere outside these campaigns.
Object.assign(FOES, {
  O: { kind: 'rocky', w: 16, h: 16, hp: 2, sp: .7, walk: 1, spiky: 1, draw: (e, sx, sy, f, fl, tn) => draw(XS.rocky, sx, sy, XP.bn, fl, tn) },
  L: { kind: 'nlight', w: 16, h: 16, hp: 1, spiky: 1,
    ai(e) {
      if (LV.glow) { e.x += Math.sign(e.bx - e.x) * .4; e.y = e.by + Math.sin(e.t * .05) * 4; return; } // gives up
      const dx = PL.x - e.x, dy = PL.y + 4 - e.y, d = Math.hypot(dx, dy) || 1;
      if (d < 150) { e.x += dx / d * .5; e.y += dy / d * .5; } else e.y = e.by + Math.sin(e.t * .05) * 8;
    },
    draw: (e, sx, sy, f, fl, tn) => draw(XS.nlight[(e.t >> 4) & 1], sx, sy + Math.sin(e.t * .05) * 2, XP.bn, fl, LV.glow ? hex('#49496d') : tn) },
});

// ---------------- wave-2 bosses ----------------
Object.assign(BOSSES, {
  // ANGEL ISLAND 1: KINDLING CART. A flame machine on wheels. Vents fire, charges the lit burner
  kindle() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'KINDLING CART', hp: 6, max: 6, x: x0 + 14 * TS, y: floor - 26, w: 26, h: 26, dir: -1, st: 'roll', t: 0, flash: 0, vx: 0, vy: 0,
      hitbox() { return this.dying ? none : { x: this.x + 2, y: this.y + 4, w: 22, h: 22 }; },
      hit(b) { if (this.st === 'hot') return clink(b); this.hp--; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip('NO SMOKING.'); openArena(); }); },
      fire(z) { if (!this.dying && this.st !== 'hot' && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        if (this.st === 'roll') { this.x = clamp(this.x + this.dir * 1.4, L, R); if (PL.x < this.x) this.dir = -1; else this.dir = 1;
          if (this.t > 90) { this.t = 0; this.st = 'vent'; } }
        else if (this.st === 'vent') { if (this.t === 1) sfx('crash'); if (this.t === 20) { for (const vy of [-1.4, -.4, .6]) SHOTS.push({ x: this.x + (this.dir > 0 ? this.w : -10), y: this.y + 8, w: 12, h: 8, vx: this.dir * 2, vy, t: 160, fire: 1, solid: 0, spr: XS.fireball, P: XP.bong }); }
          if (this.t > 60) { this.st = 'hot'; this.t = 0; } }
        else if (this.st === 'hot') { if (this.t % 6 === 0) FX.push({ k: 'fire', x: this.x + rnd(this.w), y: this.y + rnd(10), vx: 0, vy: -1, t: 10 }); if (this.t > 90) { this.st = 'roll'; this.t = 0; } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.kindle[this.st === 'hot' ? 2 : this.st === 'vent' ? 1 : 0], this.x - 3 - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  // ANGEL ISLAND 2: KNUCKLEHEAD (rival). He throws boulders, glides away, and he is sure Carl is the thief
  rival() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'KNUCKLEHEAD', hp: 5, max: 5, x: x0 + 15 * TS, y: floor - 32, w: 22, h: 32, dir: -1, st: 'walk', t: 0, flash: 0, vy: 0, gl: 0,
      hitbox() { return this.dying ? none : { x: this.x + 2, y: this.y, w: this.w - 4, h: this.h }; },
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 3) quip('GIVE BACK THE EMERALD.', this); if (this.hp === 1) quip('WHAT EMERALD. THE SHINY ONE.', this);
        if (this.hp <= 0) bossDown(this, async () => { quip('THIS ISN\'T OVER, THIEF.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w, grounded = this.y >= floor - this.h - .5;
        if (this.st === 'walk') { this.dir = PL.x < this.x + 11 ? -1 : 1; this.x = clamp(this.x + this.dir * 1.3, L, R);
          if (!grounded) this.y = Math.min(floor - this.h, this.y + 4);
          if (this.t > 60) { this.t = 0; this.st = ['rock', 'glide'][(Math.random() * 2) | 0]; } }
        else if (this.st === 'rock') { if (this.t === 14) { SHOTS.push({ x: this.x + (this.dir > 0 ? 20 : -12), y: this.y + 4, w: 14, h: 14, vx: this.dir * 2.6, vy: -3.4, ay: .18, t: 200, bongable: 1, spr: XS.rocky, P: XP.bn }); sfx('crash'); }
          if (this.t > 40) { this.st = 'walk'; this.t = 0; } }
        else if (this.st === 'glide') {
          if (this.t === 1) { this.vy = -7.5; this.gl = 0; }
          if (this.gl) { this.vy = .6; this.x += this.dir * 2.8; if (this.x <= L || this.x >= R || Math.abs(PL.x - this.x) < 16) { this.gl = 0; this.vy = 4; } }
          else if (this.vy > 0) { this.gl = 1; this.dir = PL.x < this.x ? -1 : 1; }
          if (!this.gl) this.vy += .3; this.y += this.vy; this.x = clamp(this.x, L, R);
          if (this.y >= floor - this.h) { this.y = floor - this.h; this.vy = 0; this.gl = 0; this.st = 'walk'; this.t = 0; sfx('crash'); post.shake = 2; SHAKE = 6; }
        }
        bossTouch(this, this.hitbox(), true);
      },
      draw() { const f = this.gl ? 2 : this.st === 'rock' && this.t > 8 ? 1 : (this.t >> 4) & 1; draw(XS.knux[f], this.x - 3 - camX, this.y - camY, XP.bb, this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  // HYDROCITY 1: GULPER. A jelly machine that dives from the ceiling. The lamp on top is the only soft part
  gulper() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'GULPER', hp: 6, max: 6, x: x0 + 13 * TS, y: 2 * TS, w: 32, h: 30, dir: 1, st: 'hang', t: 0, flash: 0, vy: 0, tx: 0,
      hitbox() { return this.dying ? none : { x: this.x + 4, y: this.y, w: 24, h: 26 }; },
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 3) quip('IT IS A WATER PARK.', this); if (this.hp <= 0) bossDown(this, async () => { quip('DRAINED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 24, R = x0 + 17 * TS - this.w;
        if (this.st === 'hang') { this.y = 2 * TS + Math.sin(this.t * .04) * 6; this.dir = PL.x < this.x + 16 ? -1 : 1;
          if (this.t > 70) { this.t = 0; this.st = 'dive'; this.tx = PL.x - 12; } }
        else if (this.st === 'dive') { this.vy = this.vy || 3.4; this.y += this.vy; this.x = clamp(this.x + clamp(this.tx - this.x, -2, 2), L, R);
          if (this.y >= floor - this.h) { this.y = floor - this.h; this.st = 'sit'; this.t = 0; sfx('crash'); post.shake = 2; SHAKE = 8;
            for (const d of [-1, 1]) SHOTS.push({ x: this.x + 14 + d * 18, y: floor - 12, w: 10, h: 8, vx: d * 2, vy: -1.5, ay: .12, t: 140, bongable: 1, burn: 1, spr: XS.pellet, P: XP.bn }); } }
        else if (this.st === 'sit') { if (this.t > 60) { this.st = 'rise'; this.t = 0; this.vy = 0; } }
        else if (this.st === 'rise') { this.vy -= .12; this.y += this.vy; if (this.y <= 2 * TS) { this.y = 2 * TS; this.vy = 0; this.st = 'hang'; this.t = 0; } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.gulper[this.st === 'dive' ? 1 : 0], this.x - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  // HYDROCITY 2: PADDLE WHEEL. A waterwheel that rolls along the floor spitting jets
  paddle() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'PADDLE WHEEL', hp: 9, max: 9, x: x0 + 14 * TS, y: floor - 34, w: 34, h: 34, dir: -1, t: 0, flash: 0, rot: 0,
      hitbox() { return this.dying ? none : { x: this.x + 3, y: this.y + 3, w: 28, h: 28 }; },
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 5) quip('THE METERS ARE READ.', this); if (this.hp <= 0) bossDown(this, async () => { quip('WHEELS OFF.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--; this.rot += .09;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        this.x = clamp(this.x + this.dir * (this.hp > 4 ? .9 : 1.5), L, R);
        if (this.x <= L || this.x >= R) this.dir = -this.dir;
        if (this.t % 100 === 40) { for (const a of [-.5, 0, .5]) SHOTS.push({ x: this.x + (this.dir > 0 ? this.w : -8), y: this.y + 20, w: 8, h: 8, vx: this.dir * 2.4, vy: Math.sin(a) * 1.6, t: 150, bongable: 1, burn: 1, spr: XS.pellet, P: XP.bn }); sfx('tick'); }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { const cx = this.x + 17 - camX, cy = this.y + 17 - camY;
        circF(cx, cy, 15, hex('#2470b6')); circF(cx, cy, 9, hex('#92dbff'));
        for (let i = 0; i < 6; i++) { const a = this.rot + i * 1.047; rectF(cx + Math.cos(a) * 13 - 3, cy + Math.sin(a) * 13 - 3, 6, 6, hex('#24496d')); }
        if (this.flash & 2) frameRect(cx - 15, cy - 15, 30, 30, WHITE); },
    };
    return B;
  },
  // MARBLE GARDEN 1: TOP SPINNER. A giant top that ricochets around the room. It only sits still when dizzy
  topspin() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'TOP SPINNER', hp: 6, max: 6, x: x0 + 14 * TS, y: floor - 20, w: 20, h: 20, dir: 1, st: 'spin', t: 0, flash: 0, vx: 2.4, vy: -3, rot: 0,
      hitbox() { return this.dying ? none : this.st === 'dizzy' ? { x: this.x + 2, y: this.y + 4, w: 16, h: 16 } : none; },
      hit(b) { if (this.st !== 'dizzy') return clink(b); this.hp--; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip('UNWINDED.'); openArena(); }); },
      fire(z) { if (!this.dying && this.st === 'dizzy' && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--; this.rot += this.st === 'dizzy' ? .1 : .5;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        if (this.st === 'spin') {
          this.x += this.vx; this.vy += .22; this.y += this.vy;
          if (this.x <= L || this.x >= R) { this.vx = -this.vx; sfx('tick'); }
          if (this.y >= floor - this.h) { this.y = floor - this.h; this.vy = -4 - Math.random() * 1.5; }
          if (this.y <= 2 * TS) { this.y = 2 * TS; this.vy = Math.abs(this.vy); }
          if (this.t > 300) { this.st = 'dizzy'; this.t = 0; this.vx = 0; this.vy = 0; this.y = floor - this.h; sfx('land'); }
        } else if (this.t > 110) { this.st = 'spin'; this.t = 0; this.x = PL.x < x0 + 9 * TS ? R : L; this.vx = PL.x < this.x ? -2.4 : 2.4; this.vy = -3; }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { const cx = this.x + 10 - camX, cy = this.y + 10 - camY;
        for (let i = 0; i < 3; i++) { const a = this.rot + i * 2.09; rectF(cx + Math.cos(a) * 8 - 2, cy + Math.sin(a) * 8 - 2, 4, 4, hex('#b6924a')); }
        circF(cx, cy, 7, hex('#dbb649')); circF(cx, cy, 3, hex('#6d4924'));
        if (this.st === 'dizzy') for (let i = 0; i < 3; i++) text('*', cx + Math.cos(frame * .1 + i * 2) * 12 - 3, cy - 14 + Math.sin(frame * .1 + i * 2) * 3, hex('#ffdb24'));
        if (this.flash & 2) frameRect(cx - 9, cy - 9, 18, 18, WHITE); },
    };
    return B;
  },
  // MARBLE GARDEN 2: DRILL DOLLY. Drills up through the floor, spits rubble, sinks again
  drilly() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'DRILL DOLLY', hp: 8, max: 8, x: x0 + 13 * TS, y: floor, w: 30, h: 30, dir: 1, st: 'under', t: 0, flash: 0, ty: floor,
      hitbox() { return this.dying ? none : { x: this.x + 3, y: this.y, w: 24, h: 30 }; },
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 4) quip('PERMIT PENDING.', this); if (this.hp <= 0) bossDown(this, async () => { quip('REZONED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        if (this.st === 'under') { this.x += Math.sin(this.t * .05) * 2.4; if (this.t > 80) { this.st = 'up'; this.t = 0; this.x = clamp(PL.x - 12, x0 + 24, x0 + 17 * TS - this.w); sfx('alert'); } }
        else if (this.st === 'up') { this.y -= 3; if (this.y <= floor - this.h - 8) { this.y = floor - this.h - 8; this.st = 'spit'; this.t = 0; post.shake = 2; SHAKE = 6; } }
        else if (this.st === 'spit') { if (this.t === 24) { for (const d of [-1.8, -.9, .9, 1.8]) SHOTS.push({ x: this.x + 12, y: this.y + 6, w: 10, h: 10, vx: d, vy: -3.4, ay: .2, t: 180, bongable: 1, spr: XS.rubble, P: XP.bn }); sfx('crash'); }
          if (this.t > 70) { this.st = 'down'; this.t = 0; } }
        else if (this.st === 'down') { this.y += 3; if (this.y >= floor) { this.y = floor; this.st = 'under'; this.t = 0; } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { if (this.st === 'under') { if (frame % 20 < 10) { const dx = this.x + 15 - camX; for (let i = 0; i < 3; i++) pset(dx - 6 + i * 6, floor + 2 - camY + Math.sin(frame * .3 + i) * 2, hex('#b6924a')); } return; }
        draw(XS.drilly[this.st === 'spit' ? 1 : 0], this.x - camX, this.y - camY, XP.bn, false, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  // CARNIVAL NIGHT 1: BALLOON BOUNCER. A wrecking balloon on a cord. It bounces; the cord anchor is safe
  balloon() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'BALLOON BOUNCER', hp: 6, max: 6, x: x0 + 15 * TS, y: floor - 24, w: 24, h: 24, t: 0, flash: 0, a: 0, av: .02, len: 70,
      hitbox() { const bx = this.x + 30 + Math.sin(this.a) * this.len, by = floor - 60 + Math.cos(this.a) * this.len; return this.dying ? none : { x: bx - 12, y: by - 12, w: 24, h: 24 }; },
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 3) quip('IT IS A BALLOON.', this); if (this.hp <= 0) bossDown(this, async () => { quip('POP. UNPAID.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++;
        this.a += this.av; if (Math.abs(this.a) > .8) this.av = -Math.sign(this.a) * Math.abs(this.av);
        const bx = this.x + 30 + Math.sin(this.a) * this.len, by = floor - 60 + Math.cos(this.a) * this.len;
        if (!PL.dead && overlap(PL, { x: bx - 12, y: by - 12, w: 24, h: 24 })) ouch(1, 'boss', bx);
      },
      draw() { const ax = this.x + 30 - camX, ay = floor - 60 - camY, bx = ax + Math.sin(this.a) * this.len, by = ay + Math.cos(this.a) * this.len;
        rectF(ax - 2, ay - 6, 4, 6, hex('#6d6d6d'));
        for (let i = 1; i < 8; i++) rectF(ax + (bx - ax) * i / 8, ay + (by - ay) * i / 8, 2, 2, hex('#49496d'));
        circF(bx, by, 12, hex(this.flash & 2 ? '#ffffff' : '#ff49db')); circF(bx - 4, by - 4, 3, hex('#ffdbff')); rectF(bx - 2, by + 11, 4, 4, hex('#49496d')); },
    };
    return B;
  },
  // CARNIVAL NIGHT 2: CYLINDER TWINS. Two drums orbit each other. Only the lit one is real
  twins() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'CYLINDER TWINS', hp: 8, max: 8, x: x0 + 14 * TS, y: floor - 20, w: 20, h: 20, t: 0, flash: 0, a: 0, real: 0, swapT: 0,
      hitbox() { const ax = this.x + 60 + Math.cos(this.a) * 34, ay = this.y - 40 + Math.sin(this.a) * 34; return this.dying ? none : { x: ax - 10, y: ay - 10, w: 20, h: 20 }; },
      hit(b) { if (!this.real) return clink(b); this.hp--; bossHitFlash(this); if (this.hp === 4) quip('WHICH ONE. EXACTLY.', this); if (this.hp <= 0) bossDown(this, async () => { quip('BOTH FIRED.'); openArena(); }); },
      fire(z) { if (!this.dying && this.real && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; this.a += this.hp > 4 ? .045 : .065;
        if (--this.swapT <= 0) { this.real = Math.random() < .5 ? 0 : 1; this.swapT = 140; sfx('switch'); }
        const ax = this.x + 60 + Math.cos(this.a) * 34, ay = this.y - 40 + Math.sin(this.a) * 34;
        if (!PL.dead && this.real && overlap(PL, { x: ax - 10, y: ay - 10, w: 20, h: 20 })) ouch(1, 'boss', ax);
      },
      draw() { const cx = this.x + 60 - camX, cy = this.y - 40 - camY;
        rectF(this.x + 56 - camX, this.y - camY, 8, 20, hex('#49496d'));
        for (const [i, ang] of [0, Math.PI].entries()) { const a = this.a + ang, bx = cx + Math.cos(a) * 34, by = cy + Math.sin(a) * 34;
          circF(bx, by, 10, hex(i === this.real ? '#ffdb24' : '#49496d')); circF(bx, by, 5, hex(i === this.real ? '#ff9224' : '#242436'));
          if (i === this.real && (frame & 8)) circF(bx, by, 3, WHITE); } },
    };
    return B;
  },
  // ICE CAP 1: THE PLOW. Charges the width of the rink. The blade is high: roll under it
  plow() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'THE PLOW', hp: 6, max: 6, x: x0 + 15 * TS, y: floor - 30, w: 30, h: 30, dir: -1, st: 'idle', t: 0, flash: 0, vx: 0,
      hitbox() { return this.dying ? none : { x: this.x + 2, y: this.y + 12, w: 26, h: 18 }; }, // the blade is up top: stay low
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 3) quip('SALT BUDGET CUT.', this); if (this.hp <= 0) bossDown(this, async () => { quip('DE-ICED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        if (this.st === 'idle') { this.dir = PL.x < this.x + 15 ? -1 : 1; if (this.t > 60) { this.st = 'wind'; this.t = 0; sfx('alert'); } }
        else if (this.st === 'wind') { if (this.t % 8 === 0) FX.push({ k: 'puff', x: this.x + 15 - this.dir * 16, y: floor - 4, t: 10 }); if (this.t > 30) { this.st = 'charge'; this.t = 0; this.vx = this.dir * 5; } }
        else if (this.st === 'charge') { this.x += this.vx; if (this.t % 3 === 0) FX.push({ k: 'puff', x: this.x + 15 - this.dir * 16, y: floor - 4, t: 8 });
          if (this.x <= L || this.x >= R) { this.x = clamp(this.x, L, R); this.st = 'idle'; this.t = 0; sfx('crash'); post.shake = 2; SHAKE = 6; } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.plow[this.st === 'charge' ? 1 : 0], this.x - 2 - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  // ICE CAP 2: SNOWMOBILE ANNE. Leaps the rink, throws snowballs, and her headlights are the weak spot
  anne() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'SNOWMOBILE ANNE', hp: 9, max: 9, x: x0 + 15 * TS, y: floor - 26, w: 34, h: 26, dir: -1, st: 'idle', t: 0, flash: 0, vy: 0, vx: 0,
      hitbox() { return this.dying ? none : { x: this.x + 2, y: this.y + 4, w: 30, h: 16 }; },
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 5) quip('SHE HAS INSURANCE.', this); if (this.hp <= 0) bossDown(this, async () => { quip('TOTALED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        if (this.st === 'idle') { this.dir = PL.x < this.x + 17 ? -1 : 1; this.x = clamp(this.x + this.dir * 1.2, L, R);
          if (this.t > 50) { this.t = 0; this.st = Math.random() < .5 ? 'leap' : 'throw'; } }
        else if (this.st === 'leap') { if (this.t === 1) { this.vy = -7.5; this.vx = clamp((PL.x - this.x) / 40, -3, 3); } this.vy += .3; this.y += this.vy; this.x = clamp(this.x + this.vx, L, R);
          if (this.y >= floor - this.h) { this.y = floor - this.h; this.vy = 0; this.st = 'idle'; this.t = 0; sfx('crash'); post.shake = 2; SHAKE = 8; } }
        else if (this.st === 'throw') { if (this.t === 16) { for (const a of [-.4, 0, .4]) { const base = Math.atan2(PL.y - this.y, PL.x - this.x); SHOTS.push({ x: this.x + 16, y: this.y, w: 10, h: 10, vx: Math.cos(base + a) * 2.2, vy: Math.sin(base + a) * 2.2 - 1, ay: .12, t: 180, bongable: 1, spr: XS.snow, P: XP.bn }); } sfx('tick'); }
          if (this.t > 40) { this.st = 'idle'; this.t = 0; } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.anne[(this.t >> 3) & 1], this.x - 2 - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  // LAUNCH BASE 1: MAGNET CRANE. Hangs from the top, drops claws. The magnet box is the target
  crane() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'MAGNET CRANE', hp: 7, max: 7, x: x0 + 15 * TS, y: 2 * TS, w: 28, h: 20, t: 0, flash: 0, a: 0, clawY: 0, st: 'seek',
      hitbox() { return this.dying ? none : { x: this.x + 30 + Math.sin(this.a) * 60 - 13, y: this.y, w: 26, h: 18 }; },
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 3) quip('CERTIFIED. SOMEHOW.', this); if (this.hp <= 0) bossDown(this, async () => { quip('OUT OF SERVICE.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++;
        this.a += .02;
        const cx = this.x + 30 + Math.sin(this.a) * 60;
        if (this.st === 'seek') { this.clawY = Math.min(this.clawY + 2.4, 0); if (Math.abs(cx - PL.x) < 10 && this.t > 30) { this.st = 'drop'; this.t = 0; } }
        else if (this.st === 'drop') { this.clawY += 4; if (this.clawY >= floor - this.y - 20) { this.st = 'lift'; this.t = 0; post.shake = 1;
            if (!PL.dead && Math.abs(PL.x + 5 - cx) < 14 && PL.y + PL.h > this.y + this.clawY - 10) ouch(1, 'boss', cx); } }
        else if (this.st === 'lift') { this.clawY -= 3; if (this.clawY <= 0) { this.clawY = 0; this.st = 'seek'; this.t = 0; } }
        if (!PL.dead && this.clawY > 0) { const cy = this.y + this.clawY; if (overlap(PL, { x: cx - 10, y: cy, w: 20, h: 16 })) ouch(1, 'boss', cx); }
      },
      draw() { const bx = this.x + 30 + Math.sin(this.a) * 60 - camX, by = this.y - camY, cy = by + this.clawY;
        rectF(this.x - camX, by, 28, 18, hex('#49496d')); rectF(this.x + 4 - camX, by + 4, 20, 8, hex('#ff2449'));
        for (let i = 1; i < 6; i++) rectF(this.x + 43 + (bx - this.x - 43) * i / 6 - 1, by + 18 + (cy - by - 18) * i / 6, 2, 2, hex('#6d6d6d'));
        rectF(bx - 10, cy, 20, 10, hex('#6d4924')); rectF(bx - 7, cy + 9, 4, 7, hex('#b6924a')); rectF(bx + 3, cy + 9, 4, 7, hex('#b6924a'));
        if (this.flash & 2) frameRect(this.x - camX, by, 28, 18, WHITE); },
    };
    return B;
  },
  // LAUNCH BASE 2: THE LAUNCH EGG. Three phases: capsule, ship, and the countdown you interrupt
  launchegg() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'THE LAUNCH EGG', hp: 18, max: 18, x: x0 + 14 * TS, y: floor - 36, w: 36, h: 36, dir: -1, st: 'pod', t: 0, flash: 0, vy: 0, phase: 1,
      hitbox() { return this.dying ? none : { x: this.x + 2, y: this.y + 2, w: 32, h: 32 }; },
      hit(b) { if (this.st === 'count' && this.t < 160) return clink(b); this.hp--; bossHitFlash(this);
        if (this.hp === 12) { this.phase = 2; this.st = 'ship'; this.t = 0; quip('THE LAUNCH IS HAPPENING.', this); }
        if (this.hp === 6) { this.phase = 3; this.st = 'count'; this.t = 0; quip('T MINUS WHATEVER.', this); }
        if (this.hp <= 0) bossDown(this, async () => { quip('CANCELED. AGAIN.'); openArena(); }); },
      fire(z) { if (!this.dying && (this.st !== 'count' || this.t >= 160) && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        if (this.st === 'pod') { this.dir = PL.x < this.x + 18 ? -1 : 1; this.x = clamp(this.x + this.dir * 1.1, L, R);
          this.vy += .3; this.y += this.vy; if (this.y >= floor - this.h) { this.y = floor - this.h; this.vy = 0; if (this.t % 90 === 40) this.vy = -5.5;
            if (this.t % 90 === 20) SHOTS.push({ x: this.x + (this.dir > 0 ? this.w : -10), y: this.y + 14, w: 12, h: 8, vx: this.dir * 2.2, vy: 0, t: 180, fire: 1, solid: 0, spr: XS.fireball, P: XP.bong }); } }
        else if (this.st === 'ship') { this.y = floor - this.h - 40 - Math.sin(this.t * .05) * 10; this.x = clamp(this.x + Math.cos(this.t * .03) * 2.4, L, R);
          if (this.t % 70 === 30) { const base = Math.atan2(PL.y - this.y, PL.x - this.x); for (const a of [-.3, 0, .3]) SHOTS.push({ x: this.x + 16, y: this.y + 20, w: 8, h: 10, vx: Math.cos(base + a) * 2.4, vy: Math.sin(base + a) * 2.4, t: 200, bongable: 1, spr: XS.contract, P: XP.bn }); sfx('tick'); } }
        else if (this.st === 'count') { if (this.t % 40 === 0) { post.shake = 2; SHAKE = 6; sfx('alert'); FX.push({ k: 'puff', x: this.x + rnd(this.w), y: this.y + rnd(this.h), t: 14 }); }
          this.y = floor - this.h - Math.max(0, 40 - Math.max(0, this.t - 160) * 2);
          if (this.t > 240) { this.t = 0; } } // interrupt the exposed machine when it dips during the countdown
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.legg[this.phase], this.x - 2 - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0);
        if (this.st === 'count') text('T-' + (4 - ((this.t / 40) | 0) % 5), this.x + 6 - camX, this.y - 14, hex('#ff2449'), 0, 2); },
    };
    return B;
  },
  // MUSHROOM HILL 2: LOG RIPPER. A rolling log that charges, hops the mushroom pads and sheds bark
  logrip() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'LOG RIPPER', hp: 10, max: 10, x: x0 + 15 * TS, y: floor - 24, w: 34, h: 24, dir: -1, st: 'roll', t: 0, flash: 0, rot: 0, vy: 0,
      hitbox() { return this.dying ? none : { x: this.x + 3, y: this.y + 3, w: 28, h: 18 }; },
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 5) quip('SUSTAINABLE. ME.', this); if (this.hp <= 0) bossDown(this, async () => { quip('MULCHED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--; this.rot += this.dir * .15;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        this.dir = PL.x < this.x + 17 ? -1 : 1;
        this.x = clamp(this.x + this.dir * (this.hp > 5 ? 1.7 : 2.3), L, R);
        this.vy += .3; this.y += this.vy;
        if (this.y >= floor - this.h) { this.y = floor - this.h; this.vy = 0; if (this.t % 80 === 20) this.vy = -5; }
        if (this.t % 120 === 60) { for (const d of [-1, 1]) SHOTS.push({ x: this.x + 17, y: this.y, w: 10, h: 8, vx: d * 2, vy: -3.6, ay: .2, t: 150, bongable: 1, spr: XS.bark, P: XP.bn }); sfx('crash'); }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { const cx = this.x + 17 - camX, cy = this.y + 12 - camY;
        circF(cx, cy, 12, hex('#6d4924')); circF(cx, cy, 7, hex('#b6924a'));
        for (let i = 0; i < 3; i++) { const a = this.rot + i * 2.09; rectF(cx + Math.cos(a) * 9 - 2, cy + Math.sin(a) * 9 - 2, 4, 4, hex('#492410')); }
        circF(cx + this.dir * 5, cy - 3, 1.5, hex('#ff2449'));
        if (this.flash & 2) frameRect(cx - 13, cy - 13, 26, 26, WHITE); },
    };
    return B;
  },
  // FLYING BATTERY 2: THE WARDEN. Hangs from a cage winch, swings keys, drops the cage on you
  warden() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'THE WARDEN', hp: 9, max: 9, x: x0 + 14 * TS, y: 2 * TS, w: 26, h: 28, dir: 1, st: 'swing', t: 0, flash: 0, a: 0, cageY: 0,
      hitbox() { return this.dying ? none : { x: this.x + 30 + Math.sin(this.a) * 50 - 12, y: this.y + 20, w: 24, h: 28 }; },
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 4) quip('NO VISITORS.', this); if (this.hp <= 0) bossDown(this, async () => { quip('PAROLED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++;
        this.a += .025 * (this.hp > 4 ? 1 : 1.5);
        const kx = this.x + 30 + Math.sin(this.a) * 50;
        if (!PL.dead && overlap(PL, { x: kx - 8, y: this.y + 44, w: 16, h: 16 })) ouch(1, 'boss', kx); // the swinging keys
        if (this.t % 240 === 160) { this.st = 'cage'; this.t = 0; sfx('alert'); }
        if (this.st === 'cage') { this.cageY += 5; if (this.cageY > floor - this.y - 60) { this.cageY = 0; this.st = 'swing'; post.shake = 2; SHAKE = 8; sfx('crash'); } }
      },
      draw() { const bx = this.x + 30 + Math.sin(this.a) * 50 - camX;
        rectF(this.x - camX, this.y - camY, 26, 24, hex('#49496d')); rectF(this.x + 4 - camX, this.y + 4 - camY, 18, 12, hex('#ff2449'));
        draw(XS.knux[0], bx - 11, this.y + 20 - camY, XP.bb, Math.sin(this.a) < 0, this.flash & 2 ? WHITE : 0);
        for (let i = 0; i < 3; i++) rectF(bx - 6 + i * 5, this.y + 44 - camY, 2, 8, hex('#ffdb24')); // keys
        if (this.cageY > 0) { const cy = this.y + this.cageY - camY; rectF(bx - 16, cy, 32, 40, hex('#6d6d6d')); for (let y2 = 0; y2 < 40; y2 += 8) rectF(bx - 16, cy + y2, 32, 2, hex('#242436')); } },
    };
    return B;
  },
  // SANDOPOLIS 2: SAND GOLEM. Falls apart and re-forms. When the light is on it is slower and angrier
  golem() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'SAND GOLEM', hp: 10, max: 10, x: x0 + 15 * TS, y: floor - 40, w: 30, h: 40, dir: -1, st: 'walk', t: 0, flash: 0, melt: 0,
      hitbox() { return this.dying || this.melt ? none : { x: this.x + 3, y: this.y, w: 24, h: 40 }; },
      hit(b) { this.hp--; bossHitFlash(this); this.melt = 60; if (this.hp === 5) quip('YOU BLEW IT. LITERALLY.', this); if (this.hp <= 0) bossDown(this, async () => { quip('IN AN HOURGLASS.'); openArena(); }); },
      fire(z) { if (!this.dying && !this.melt && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        if (this.melt > 0) { this.melt--; if (frame % 3 === 0) FX.push({ k: 'puff', x: this.x + rnd(30), y: this.y + rnd(40), t: 12 }); return; }
        const L = x0 + 16, R = x0 + 18 * TS - this.w, sp = LV.glow ? 1.9 : 1;
        this.dir = PL.x < this.x + 15 ? -1 : 1;
        this.x = clamp(this.x + this.dir * sp, L, R);
        if (this.t % (LV.glow ? 70 : 120) === 40) { for (const d of [-1, 1]) SHOTS.push({ x: this.x + 15 + d * 16, y: this.y + 10, w: 10, h: 10, vx: d * 2.2, vy: -4, ay: .2, t: 160, bongable: 1, spr: XS.sand, P: XP.bn }); sfx('tick'); }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { if (this.melt > 0) { for (let i = 0; i < 5; i++) rectF(this.x + rnd(30) - camX, this.y + 20 + rnd(20) - camY, 4, 3, hex('#dbb649')); return; }
        draw(XS.golem[LV.glow ? 1 : 0], this.x - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  // LAVA REEF 2: DRILL TITAN. A mining machine that eats the floor and spits slag. Sink or slide
  titan() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'DRILL TITAN', hp: 11, max: 11, x: x0 + 14 * TS, y: floor - 34, w: 36, h: 34, dir: -1, st: 'walk', t: 0, flash: 0, vy: 0, drill: 0,
      hitbox() { return this.dying ? none : { x: this.x + 2, y: this.y + 4, w: 32, h: 30 }; },
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 6) quip('THE VEIN IS OURS.', this); if (this.hp <= 0) bossDown(this, async () => { quip('DECOMMISSIONED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--; this.drill += .4;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        if (this.st === 'walk') { this.dir = PL.x < this.x + 18 ? -1 : 1; this.x = clamp(this.x + this.dir * 1.2, L, R);
          if (this.t > 90) { this.st = 'dig'; this.t = 0; this.dir = PL.x < this.x ? -1 : 1; sfx('alert'); } }
        else if (this.st === 'dig') { if (this.t % 4 === 0) FX.push({ k: 'puff', x: this.x + 18 + this.dir * 20, y: floor - 6, t: 10 });
          this.x = clamp(this.x + this.dir * 3.4, L, R);
          if (this.t % 30 === 10) SHOTS.push({ x: this.x + 18, y: this.y + 10, w: 10, h: 8, vx: -this.dir * 1.6, vy: -4.4, ay: .22, t: 160, bongable: 1, spr: XS.slag, P: XP.bn });
          if (this.t > 100) { this.st = 'walk'; this.t = 0; sfx('crash'); post.shake = 2; SHAKE = 6; } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.titan[(this.st === 'dig' ? 1 : 0) + (this.flash & 2 ? 2 : 0)] || XS.titan[0], this.x - 2 - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0);
        if (this.st === 'dig') for (let i = 0; i < 3; i++) rectF(this.x + (this.dir > 0 ? 36 : -6) + Math.sin(this.drill + i) * 2 - camX, this.y + 12 + i * 6 - camY, 5, 3, hex('#ff9224')); },
    };
    return B;
  },
  // DEATH EGG 2: ROBUXNIK MARK 2. A walking machine that becomes a ship at half health. Then you chase the pod
  robux2() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'DR. ROBUXNIK', hp: 16, max: 16, x: x0 + 14 * TS, y: floor - 40, w: 40, h: 40, dir: -1, st: 'walk', t: 0, flash: 0, vy: 0, phase: 1,
      hitbox() { return this.dying ? none : { x: this.x + 4, y: this.y + 2, w: 32, h: this.phase === 1 ? 38 : 24 }; },
      hit(b) { this.hp--; bossHitFlash(this);
        if (this.hp === 8) { this.phase = 2; this.st = 'ship'; this.t = 0; quip('THE EGG HAS APOGEE.', this); sfx('alert'); }
        if (this.hp <= 0) bossDown(this, async () => { quip('THE POD. THE POD!'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        if (this.phase === 1) {
          this.dir = PL.x < this.x + 20 ? -1 : 1; this.x = clamp(this.x + this.dir * 1.3, L, R);
          this.vy += .3; this.y += this.vy; const fy = Math.floor((this.y + this.h) / TS);
          if (this.vy > 0 && solidAt(Math.floor((this.x + 20) / TS), fy)) { this.y = fy * TS - this.h; this.vy = 0; if (this.t % 80 === 30) this.vy = -6.5;
            if (this.t % 80 === 0) { for (const d of [-1, 1]) SHOTS.push({ x: this.x + 20 + d * 22, y: floor - 12, w: 10, h: 10, vx: d * 2.4, vy: 0, t: 130, solid: 0, bongable: 1, spr: XS.starshot, P: XP.bn }); } }
        } else {
          this.y = floor - this.h - 46 - Math.sin(this.t * .04) * 12; this.x = clamp(this.x + Math.sin(this.t * .025) * 3, L, R);
          if (this.t % 60 === 20) { const base = Math.atan2(PL.y - this.y, PL.x - this.x); for (const a of [-.25, 0, .25]) SHOTS.push({ x: this.x + 20, y: this.y + 30, w: 9, h: 11, vx: Math.cos(base + a) * 2.2, vy: Math.sin(base + a) * 2.2, t: 220, bongable: 1, burn: 1, spr: XS.letterShot.A, P: XP.dys }); sfx('glitch'); }
        }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { if (this.phase === 1) draw(XS.robux[(this.t >> 3) & 1], this.x - camX, this.y - camY, XP.bb, this.dir < 0, this.flash & 2 ? WHITE : 0);
        else { const cx = this.x + 20 - camX, cy = this.y + 20 - camY; draw(XS.legg[2], this.x - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); } },
    };
    return B;
  },
});

// ---------------- wave-2 themes and backdrops ----------------
BACKS.snow = T => { // pines, ridges, a sky that matches the mood of a morning shift
  const off = camX * .2; for (let i = Math.floor(off / 90) - 1; i < Math.floor(off / 90) + 6; i++) { const x = i * 90 - off, h = 60 + hash(i) * 50; triF(x, H, x + 45, H - h - camY * .1, x + 90, H, hex('#49496d')); rectF(x + 41, H - h - 8 - camY * .1, 8, 12, WHITE); }
  const o2 = camX * .45; for (let i = Math.floor(o2 / 70) - 1; i < Math.floor(o2 / 70) + 7; i++) { const x = i * 70 - o2, h = 90 + hash(i * 3) * 60; triF(x + 20, H, x + 35, H - h, x + 50, H, hex('#242436')); for (let y = H - h + 10; y < H; y += 14) rectF(x + 30, y, 10, 3, WHITE); }
  for (let i = 0; i < 24; i++) { const x = ((i * 67 - camX * .6 - frame * 1.2) % 360 + 360) % 360 - 30, y = (i * 91) % 200; pset(x, y, WHITE); }
};
BACKS.launch = T => { // the yard: cranes, gantries, a rocket nobody has funded
  rectF(0, 0, W, H, hex('#12102a'));
  const off = camX * .15; for (let i = Math.floor(off / 160) - 1; i < Math.floor(off / 160) + 4; i++) { const x = i * 160 - off; rectF(x + 60, 30, 26, H, hex('#242436')); rectF(x + 40, 30, 66, 8, hex('#242436')); rectF(x + 74, 10, 3, 24, hex('#49496d')); rectF(x + 66, 6, 19, 5, hex('#ff2449')); }
  const o2 = camX * .4; for (let i = Math.floor(o2 / 80) - 1; i < Math.floor(o2 / 80) + 6; i++) { const x = i * 80 - o2; rectF(x + 10, 60, 6, H, hex('#1c1a3a')); rectF(x + 10, 60, 40, 4, hex('#1c1a3a')); rectF(x + 44, 64, 4, 40, hex('#1c1a3a')); }
};
BACKS.battery = T => { // the flying battery's guts: rotors, cages, warning stripes scrolling by
  const off = camX * .5; for (let i = Math.floor(off / 48) - 1; i < Math.floor(off / 48) + 9; i++) { const x = i * 48 - off;
    rectF(x, 0, 4, H, hex('#242436')); rectF(x + 8, 0, 3, H, hex('#36184f'));
    if (i & 1) { rectF(x + 16, 40 + (i * 37) % 90, 20, 8, hex('#ffdb24')); rectF(x + 16, 46 + (i * 37) % 90, 20, 2, BLACK); }
    else { const cy = 30 + (i * 53) % 120; circF(x + 26, cy, 10, hex('#242436')); for (let a2 = 0; a2 < 6.28; a2 += 1.05) rectF(x + 26 + Math.cos(a2 + frame * .1) * 8 - 1, cy + Math.sin(a2 + frame * .1) * 8 - 1, 2, 2, hex('#49496d')); } }
};
Object.assign(XTHEMES, {
  icenew: { P: tpal('#24496d', '#4970b6', '#92b6db', '#ffffff', '#24246d', '#4949b6', '#dbffff'), sky: ['#6d92db', '#dbffff'], kind: 'snow', tile: 'stone', grass: false, far: '#49496d', mid: '#242436', music: 'hcice' },
  launch: { P: tpal('#1c1a3a', '#36365a', '#6d6d92', '#b6b6db', '#242436', '#49496d', '#ff2449'), sky: ['#12102a', '#241236'], kind: 'launch', tile: 'stone', grass: false, far: '#1c1a3a', mid: '#12102a', music: 'hclaunch' },
  mush1: { P: tpal('#246d24', '#49b649', '#92ff49', '#dbffb6', '#6d3600', '#b66d24', '#ffdb24'), sky: ['#49b6ff', '#dbffff'], kind: 'jungle', grass: true, far: '#246d24', mid: '#126d12', music: 'hcmush' },
  mush2: { P: tpal('#6d3600', '#b66d24', '#ffb649', '#ffdb92', '#6d3600', '#b66d24', '#ffdb24'), sky: ['#ff9249', '#ffdb92'], kind: 'jungle', grass: true, far: '#924900', mid: '#6d3600', music: 'hcmush' },
  battery: { P: tpal('#24124f', '#49246d', '#9249db', '#dbb6ff', '#242436', '#49496d', '#ffdb24'), sky: ['#120a24', '#241249'], kind: 'battery', tile: 'stone', grass: false, far: '#120a24', mid: '#241249', music: 'hcbatt' },
  sandz: { P: tpal('#926d24', '#dbb649', '#ffdb92', '#ffffff', '#924900', '#db9224', '#ffdb24'), sky: ['#492400', '#b6924a'], kind: 'castle', tile: 'stone', grass: false, far: '#924900', mid: '#492400', music: 'hcsand' },
  reef: { P: tpal('#491212', '#922424', '#db4949', '#ff926d', '#241212', '#492424', '#ff6d24'), sky: ['#120000', '#360c00'], kind: 'castle', tile: 'stone', grass: false, far: '#240000', mid: '#360c00', music: 'hcreef' },
  palace: { P: tpal('#123649', '#2470b6', '#6db6ff', '#b6ffff', '#0a1c36', '#123649', '#ffff92'), sky: ['#000010', '#001024'], kind: 'cave', tile: 'stone', grass: false, far: '#000010', mid: '#001024', music: 'cvania' },
  sanctuary: { P: tpal('#6d6d92', '#b6b6db', '#ffffff', '#ffdb24', '#49496d', '#9292b6', '#ffdb24'), sky: ['#92b6ff', '#ffffff'], kind: 'sky', grass: false, far: '#ffffff', mid: '#b6b6db', music: 'cknux' },
});

// ---------------- wave-2 music ----------------
Object.assign(TRACKS, {
  hcice: { bpm: 152, ch: [
    { ins: 'bell', n: 'E5 . G5 . B5 . E6 - D6 . B5 . G5 . A5 - - - E5 . G5 . B5 . D6 - C6 . B5 . A5 . G5 - - -' },
    { ins: 'bass', n: 'E2 E3 . E2 . E3 E2 . C2 C3 . C2 . C3 C2 . D2 D3 . D2 . D3 D2 . E2 E3 . E2 . E3 E2 .' },
    { drum: 1, vol: .45, n: 'k . h . s . h . k . h k s . h .' }] },
  hclaunch: { bpm: 138, ch: [
    { ins: 'brass', n: 'C4 . . . D#4 . . . C4 . . . A#3 . . . C4 . D#4 . F4 . G4 - - - . . . . C4 . . . D#4 . . . G4 - - - F4 . D#4 . C4 - - -' },
    { ins: 'bass', n: 'C2 . C2 . D#2 . D#2 . C2 . C2 . A#1 . A#1 . C2 . C2 . F2 . F2 . G2 . G2 . C2 . C2 .' },
    { drum: 1, vol: .5, n: 'k . . k s . . . k . . k s . h .' }] },
  hcmush: { bpm: 144, ch: [
    { ins: 'guitar', n: 'G4 . B4 . D5 . G5 - E5 . D5 . B4 . G4 - A4 . C5 . E5 . A5 - G5 . E5 . C5 . A4 -' },
    { ins: 'slap', n: 'G2 . G2 . D2 . D2 . E2 . E2 . C2 . C2 . A1 . A1 . C2 . C2 . D2 . D2 . G2 . G2 .' },
    { drum: 1, n: 'k . h k s . h . k . h k s . h h' }] },
  hcbatt: { bpm: 160, ch: [
    { ins: 'organ', n: 'D4 D4 . F4 . D4 . . . A#3 . . . D4 . . . D4 D4 . F4 . G4 . . . A4 . . . G4 . . .' },
    { ins: 'bass', n: 'D2 D2 D3 D2 . D2 D3 . A#1 A#1 A#2 A#1 . A#1 A#2 . C2 C2 C3 C2 . C2 C3 . D2 D2 D3 D2 . D2 D3 .' },
    { drum: 1, vol: .55, n: 'k . h . s . h k k . h . s . h h' }] },
  hcsand: { bpm: 126, ch: [
    { ins: 'sax', n: 'D4 . F4 . G4 . A#4 - A4 . G4 . F4 . D4 - C4 . D4 . F4 . G4 - . . A#4 . A4 . G4 . F4 . D4 - - -' },
    { ins: 'bass', n: 'D2 . D2 . F2 . F2 . G2 . G2 . A#1 . A#1 . C2 . C2 . D2 . D2 . F2 . F2 . A2 . A2 . D2 . D2 .' },
    { drum: 1, vol: .4, n: 'k . . h s . . h k . . h s . . h' }] },
  hcreef: { bpm: 148, ch: [
    { ins: 'guitar', n: 'E4 F4 E4 . C4 . . . E4 F4 A4 . C5 - - - G4 A4 G4 . E4 . . . D4 E4 D4 . B3 - - -' },
    { ins: 'bass', n: 'E2 E2 E3 E2 E2 E3 E2 E3 C2 C2 C3 C2 C2 C3 C2 C3 G2 G2 G3 G2 G2 G3 G2 G3 B1 B1 B2 B1 B1 B2 B1 B2' },
    { drum: 1, vol: .55, n: 'k h . h s . h . k h . h s h . h' }] },
  hcspec: { bpm: 170, ch: [
    { ins: 'pluck', n: 'C5 E5 G5 E5 C5 E5 G5 E5 D5 F5 A5 F5 D5 F5 A5 F5 E5 G5 B5 G5 E5 G5 B5 G5 F5 A5 C6 A5 F5 A5 C6 A5' },
    { ins: 'bass', n: 'C3 . G2 . C3 . G2 . D3 . A2 . D3 . A2 . E3 . B2 . E3 . B2 . F3 . C3 . F3 . C3 .' },
    { drum: 1, vol: .5, n: 'k . h . s . h . k . h . s . h .' }] },
  hcdoom: { bpm: 178, ch: [
    { ins: 'lead', n: 'A4 A4 C5 . A4 . E5 - D5 C5 D5 . E5 - - - A4 A4 C5 . A4 . G5 - F5 E5 F5 . E5 - - -' },
    { ins: 'bass', n: 'A1 A2 A1 A2 A1 A2 A1 A2 F1 F2 F1 F2 F1 F2 F1 F2 G1 G2 G1 G2 G1 G2 G1 G2 E1 E2 E1 E2 E1 E2 E1 E2' },
    { drum: 1, vol: .6, n: 'k h k h s . k h k h k h s . h s' }] },
});

// ---------------- wave-2 outfits ----------------
OUTFITS.push(
  { id: 'instant', name: 'INSTANT SHIELD', blurb: 'B AGAIN. BLINK.', c: { 5: '#2449db', 6: '#6db6ff', 10: '#12248f', 13: '#db2424' }, acc: 'gloves', camp: 'hc3' },
  { id: 'elemental', name: 'ELEMENTAL CARL', blurb: 'FIRE. BUBBLE. ZAP.', c: { 5: '#2470b6', 6: '#6dffff', 10: '#24496d', 13: '#ffdb24', 15: '#6dffff' }, acc: 'spikes', camp: 'hc3', clear: 1 },
);

// ---------------- wave-2 levels (rebuilt with all reach fixes baked in) ----------------
// Every wall is jumpable (3 tall max, or cracked rock), plats sit at most two rows above the floor
// (Knucklehead's lower jump clears them), water currents are swimmable against, and the son3 early acts are
// explicit variants of the hc3 zones with Knucklehead's own starts and shortcuts.
const knuxRun = () => RUN.char === 'knux';
LEVELS.push(
  { id: 'hc3a1', camp: 'hc3', tag: '1', name: 'ANGEL ISLAND', theme: 'angel', outfit: 'instant', card: 'zone', rules: HC3, goal: 'sign', items: {"96,11":"fire","158,11":"1up"},
    build() {
      const b = LB(260);
      b.ground(0, 70).put(3, 11, '@').row(6, 10, '$$$$$$$$').put(14, 11, 'O').put(22, 11, 'z').fill(30, 31, 12, 12, '}').put(38, 11, 'M').put(46, 6, 'x').put(54, 11, 'c').put(62, 11, 'C');
      b.ground(76, 140).put(82, 11, 's').plat(84, 92, 4).row(84, 3, '$$$$$$$$').put(96, 11, 'M').put(104, 11, 'z').fill(112, 113, 11, 11, '^').put(120, 11, 'J').put(128, 11, 'C').put(136, 11, 'c');
      b.ground(146, 200).put(150, 11, 'z').put(158, 11, 'M').put(166, 11, 'C').fill(174, 175, 12, 12, '}').put(184, 11, 's').plat(186, 194, 5).row(186, 4, '$$$$$$$$');
      b.ground(206, 259).put(210, 11, 'c').put(220, 11, 'M').put(248, 11, 'E');
      return b;
    } },
  { id: 'hc3a2', camp: 'hc3', tag: '2', name: 'ANGEL ISLAND', theme: 'angel', card: 'zone', rules: HC3, goal: 'sign', boss: { id: 'rival', at: 200 }, items: {"24,11":"zap","80,11":"bubble"},
    build() {
      const b = LB(230);
      b.ground(0, 60).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(16, 11, 'z').put(24, 11, 'M').fill(34, 35, 11, 11, '^').put(44, 11, 'C').put(54, 11, 'c');
      b.ground(66, 130).fill(70, 71, 9, 11, '#').put(80, 11, 'M').put(90, 11, 'J').put(100, 11, 'C').fill(116, 117, 12, 12, '}').put(124, 11, 'z');
      b.ground(136, 199).put(142, 11, 'M').put(152, 11, 'c').put(162, 11, 'C').row(170, 10, '$$$$$$$$').put(190, 11, 'M');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 'hc3b1', camp: 'hc3', tag: '1', name: 'HYDROCITY', theme: 'hydro', card: 'zone', rules: HC3, goal: 'sign', water: 5, zones: [{ x0: 60, x1: 100, y0: 6, y1: 13, vy: -.06 }, { x0: 150, x1: 190, y0: 6, y1: 13, vy: -.06 }], boss: { id: 'gulper', at: 210 }, items: {"120,11":"bubble","10,4":"bubble"},
    build() {
      const b = LB(240);
      b.ground(0, 239, 12).fill(0, 20, 5, 5, '#').put(2, 4, '@').put(10, 4, 'M').row(4, 3, '$$$$$');
      b.put(30, 9, 'f').put(38, 11, 'v').fill(46, 50, 9, 11, '#').put(56, 8, 'j').put(64, 11, 'C').put(72, 10, 'f').put(80, 11, 'J');
      b.fill(96, 130, 5, 6, '#').put(104, 11, 'v').put(112, 9, 'j').put(120, 11, 'M').row(100, 10, '$$$$$$$$').put(130, 11, 'C');
      b.put(140, 8, 'j').put(148, 10, 'f').put(156, 11, 'v').fill(166, 170, 9, 11, '#').put(178, 8, 'j').put(190, 11, 'C').put(198, 11, 'M').row(216, 11, '$$').put(226, 11, 'E');
      return b;
    } },
  { id: 'hc3b2', camp: 'hc3', tag: '2', name: 'HYDROCITY', theme: 'hydro', card: 'zone', rules: HC3, goal: 'sign', water: 5, zones: [{ x0: 40, x1: 90, y0: 5, y1: 13, vy: -.06 }], boss: { id: 'paddle', at: 210 }, items: {"10,5":"bubble","182,11":"1up"},
    build() {
      const b = LB(240);
      b.ground(0, 239, 12).fill(0, 14, 6, 6, '#').put(2, 5, '@').put(10, 5, 'M').row(4, 4, '$$$$$');
      b.put(24, 9, 'f').put(32, 8, 'j').put(40, 11, 'v').fill(50, 54, 9, 11, '#').put(62, 10, 'f').put(70, 11, 'C').fill(80, 118, 5, 6, '#').put(88, 9, 'j').put(96, 11, 'J').put(106, 10, 'f').put(114, 11, 'C');
      b.put(126, 8, 'j').put(134, 11, 'v').fill(144, 148, 9, 11, '#').put(156, 9, 'j').put(164, 10, 'f').put(172, 11, 'C').put(182, 11, 'M').put(192, 8, 'j').row(214, 11, '$$').put(226, 11, 'E');
      return b;
    } },
  { id: 'hc3c1', camp: 'hc3', tag: '1', name: 'MARBLE GARDEN', theme: 'marble', card: 'zone', rules: HC3, goal: 'sign', boss: { id: 'topspin', at: 200 }, items: {"16,11":"zap"},
    build() {
      const b = LB(230);
      b.ground(0, 60).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(16, 11, 'M').put(26, 11, 'T').put(38, 11, 'C').fill(48, 49, 11, 11, '^').put(56, 11, 'z');
      b.ground(0, 66).plat(68, 72, 10).row(70, 9, '$$$').ground(76, 130).put(82, 11, 'T').put(94, 11, 'M').put(104, 11, 'J').put(114, 11, 'C').fill(122, 123, 12, 12, '}');
      b.ground(136, 199).put(142, 11, 'z').put(152, 11, 'T').put(164, 11, 'M').put(174, 11, 'C').fill(182, 184, 11, 11, '^').put(192, 11, 'c');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 'hc3c2', camp: 'hc3', tag: '2', name: 'MARBLE GARDEN', theme: 'marble', card: 'zone', rules: HC3, goal: 'sign', boss: { id: 'drilly', at: 200 }, items: {"88,11":"fire","152,11":"1up"},
    build() {
      const b = LB(230);
      b.ground(0, 56).put(3, 11, '@').row(6, 10, '$$$$$$$$').put(14, 11, 'M').fill(24, 25, 9, 11, '#').put(34, 11, 'C').put(44, 11, 'z');
      b.plat(58, 64, 10).ground(70, 128).put(76, 11, 'T').put(88, 11, 'M').put(98, 11, 'C').fill(108, 109, 11, 11, '^').put(118, 11, 'T');
      b.ground(134, 199).fill(140, 141, 10, 11, '#').put(152, 11, 'M').put(162, 11, 'C').fill(172, 173, 12, 12, '}').put(182, 11, 'z').put(192, 11, 'c');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 'hc3d1', camp: 'hc3', tag: '1', name: 'CARNIVAL NIGHT', theme: 'carnival', card: 'zone', rules: HC3, goal: 'sign', boss: { id: 'balloon', at: 200 }, items: {"78,11":"bubble"},
    build() {
      const b = LB(230);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(16, 11, 'M').put(26, 8, '*').put(32, 6, '*').put(42, 11, 'C');
      b.ground(60, 128).put(66, 9, 'H').put(78, 11, 'M').fill(88, 89, 12, 12, '}').put(96, 11, 'J').put(106, 11, 'C').put(116, 11, 'z');
      b.ground(134, 199).put(140, 8, 'H').put(152, 11, 'M').put(164, 11, 'C').fill(174, 175, 11, 11, '^').put(184, 11, 's').plat(186, 194, 5).row(186, 4, '$$$$$$$$');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 'hc3d2', camp: 'hc3', tag: '2', name: 'CARNIVAL NIGHT', theme: 'carnival', card: 'zone', rules: HC3, goal: 'sign', boss: { id: 'twins', at: 200 }, items: {"80,11":"1up"},
    build() {
      const b = LB(230);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(18, 8, '*').put(26, 6, '*').put(36, 11, 'M').put(46, 11, 'C');
      b.ground(60, 128).put(68, 9, 'H').put(80, 11, 'M').fill(92, 93, 12, 12, '}').put(102, 11, 'C').put(114, 11, 'c');
      b.ground(134, 199).put(142, 11, 'J').put(154, 11, 'M').put(166, 11, 'C').fill(176, 177, 11, 11, '^').put(188, 11, 'z');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 'hc3e1', camp: 'hc3', tag: '1', name: 'ICE CAP', theme: 'icenew', card: 'zone', rules: HC3, goal: 'sign', board: 1, boss: { id: 'plow', at: 200 }, items: {"148,11":"bubble"},
    build() {
      const b = LB(260);
      b.ground(0, 29, 4).put(2, 3, '@'); // the high run-in, then the descent
      for (let i = 0; i < 14; i++) b.ground(30 + i * 4, 33 + i * 4, Math.min(11, 4 + i));
      b.ground(84, 91, 11).put(88, 7, '5').put(88, 8, '5').put(88, 9, '5').put(88, 10, '5').ground(92, 259).put(96, 11, 'C').row(94, 10, '$$$');
      b.put(100, 11, 'c').put(148, 11, 'M').put(158, 11, 'O').put(168, 11, 'C').fill(178, 179, 12, 12, '}').put(188, 11, 'M').put(194, 11, 'C').row(195, 10, '$$$$').row(203, 11, '$$$').put(246, 11, 'E');
      return b;
    } },
  { id: 'hc3e2', camp: 'hc3', tag: '2', name: 'ICE CAP', theme: 'icenew', card: 'zone', rules: HC3, goal: 'sign', boss: { id: 'anne', at: 200 }, items: {"140,11":"1up","66,11":"zap"},
    build() {
      const b = LB(230);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(16, 11, 'M').fill(26, 27, 11, 11, '^').put(36, 11, 'C').put(46, 11, 'c');
      b.ground(60, 128).put(66, 11, 'M').fill(76, 77, 9, 11, '#').put(86, 11, 'J').put(96, 11, 'C').fill(106, 107, 12, 12, '}').put(118, 11, 'z');
      b.ground(134, 199).put(140, 11, 'M').put(150, 11, 'c').put(160, 11, 'C').fill(170, 171, 11, 11, '^').put(182, 11, 'M');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 'hc3f1', camp: 'hc3', tag: '1', name: 'LAUNCH BASE', theme: 'launch', card: 'zone', rules: HC3, goal: 'sign', boss: { id: 'crane', at: 200 }, items: {"66,11":"zap","116,11":"1up"},
    build() {
      const b = LB(230);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(16, 11, 'M').put(26, 11, 'z').put(36, 11, 'C').fill(46, 47, 11, 11, '^');
      b.ground(60, 128).put(66, 11, 'M').put(76, 11, 'J').fill(86, 87, 12, 12, '}').put(96, 11, 'C').put(106, 11, 'c').put(116, 11, 'M');
      b.ground(134, 199).put(140, 11, 'T').put(152, 11, 'M').put(162, 11, 'C').fill(172, 173, 11, 11, '^').put(182, 11, 'z').put(192, 11, 'M');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 'hc3f2', camp: 'hc3', tag: '2', name: 'LAUNCH BASE', theme: 'launch', card: 'zone', rules: HC3, goal: 'sign', boss: { id: 'launchegg', at: 180 }, items: {"16,11":"fire","116,11":"1up"},
    build() {
      const b = LB(210);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(16, 11, 'M').put(26, 11, 'C').fill(36, 37, 11, 11, '^').put(46, 11, 'z');
      b.ground(60, 128).put(66, 11, 'M').put(76, 11, '+').fill(86, 87, 12, 12, '}').put(96, 11, 'C').put(106, 11, 'c').put(116, 11, 'M');
      b.ground(134, 179).put(140, 11, 'M').put(150, 11, 'C').row(160, 10, '$$$$$$$$');
      b.ground(180, 209).put(196, 11, 'E');
      return b;
    } },
  // ======== CARL 3 & KNUCKLEHEAD (son3): explicit variants of the hc3 zones ========
  { id: 's3a1', camp: 'son3', tag: '1', name: 'ANGEL ISLAND', theme: 'angel', outfit: 'knux', card: 'zone', rules: C3K, goal: 'sign', items: {"24,11":"fire","96,11":"zap","184,11":"bux10"}, boss: { id: 'kindle', at: 200 },
    build() {
      const b = LB(240); b.ground(0,239).put(knuxRun()?18:3,11,'@').row(6,10,'$$$$$$$$').put(24,11,'M');
      b.fill(34,51,10,11,'#').plat(58,79,8).put(64,7,'c').fill(90,116,5,6,'#').put(96,11,'M').put(120,11,'C');
      b.fill(132,136,12,13,'.').plat(140,155,10).plat(160,180,8).put(148,9,'J').put(184,11,'M').put(194,11,'C').put(228,11,'E');
      if(knuxRun()) b.fill(106,107,7,10,'Z').row(112,4,'$$$$$$'); return b;
    } },
  { id: 's3a2', camp: 'son3', tag: '2', name: 'ANGEL ISLAND', theme: 'angel', card: 'zone', rules: C3K, goal: 'sign', boss: { id: 'rival', at: 200 }, items: {"18,11":"bubble","84,11":"fire","176,11":"bux10"},
    build() {
      const b = LB(230); b.ground(0,229).put(3,11,'@').row(8,10,'$$$$$$$$').put(18,11,'M');
      b.fill(28,65,4,5,'#').fill(40,52,10,11,'#').put(58,11,'z').put(76,11,'C').put(84,11,'M');
      b.plat(98,113,10).plat(120,138,8).fill(148,173,6,7,'#').put(154,11,'J').put(176,11,'M').put(190,11,'C').put(214,11,'E'); return b;
    } },
  { id: 's3b1', camp: 'son3', tag: '1', name: 'HYDROCITY', theme: 'hydro', card: 'zone', rules: C3K, goal: 'sign', water: 5, zones: [{ x0: 66, x1: 106, y0: 6, y1: 13, vy: -.06 }], boss: { id: 'gulper', at: 200 }, items: {"12,4":"bubble","98,10":"bubble","184,11":"bux10"},
    build() {
      const b = LB(230); b.ground(0,229).fill(0,22,5,5,'#').put(3,4,'@').put(12,4,'M').row(6,3,'$$$$$');
      b.fill(32,45,9,11,'#').fill(56,76,4,5,'#').put(48,10,'f').put(82,11,'v').put(92,11,'C');
      b.fill(104,121,7,8,'#').put(98,10,'M').put(130,10,'f').fill(140,168,4,5,'#').put(156,11,'v').put(174,11,'J').put(184,11,'M').put(194,11,'C').put(214,11,'E'); return b;
    } },
  { id: 's3b2', camp: 'son3', tag: '2', name: 'HYDROCITY', theme: 'hydro', card: 'zone', rules: C3K, goal: 'sign', water: 5, zones: [{ x0: 44, x1: 96, y0: 5, y1: 13, vy: -.06 }], boss: { id: 'paddle', at: 200 }, items: {"12,5":"bubble","80,10":"bubble","178,11":"bux10"},
    build() {
      const b = LB(230); b.ground(0,229).fill(0,18,6,6,'#').put(3,5,'@').put(12,5,'M');
      b.fill(28,62,3,4,'#').fill(38,48,10,11,'#').put(68,11,'v').put(80,10,'M').put(92,11,'C');
      b.fill(108,131,6,7,'#').put(114,10,'f').fill(144,158,9,11,'#').put(166,8,'j').put(178,11,'M').put(192,11,'C').row(204,10,'$$$$$$').put(214,11,'E'); return b;
    } },
  { id: 's3c1', camp: 'son3', tag: '1', name: 'MARBLE GARDEN', theme: 'mgz', card: 'zone', rules: C3K, goal: 'sign', boss: { id: 'topspin', at: 200 }, items: {"18,11":"zap","174,11":"bux10"},
    build() {
      const b = LB(230); b.ground(0,229).put(3,11,'@').row(8,10,'$$$$$$$$').put(18,11,'M');
      b.fill(28,42,10,11,'#').fill(43,62,8,11,'#').put(48,7,'T').plat(70,93,6).row(75,5,'$$$$$$').put(102,11,'C');
      b.fill(118,144,5,6,'#').put(128,11,'J').fill(152,164,10,11,'Z').put(174,11,'M').put(192,11,'C').put(214,11,'E'); return b;
    } },
  { id: 's3c2', camp: 'son3', tag: '2', name: 'MARBLE GARDEN', theme: 'mgz', card: 'zone', rules: C3K, goal: 'sign', boss: { id: 'drilly', at: 200 }, items: {"18,11":"fire","180,11":"bux10"},
    build() {
      const b = LB(230); b.ground(0,229).put(3,11,'@').put(18,11,'M').row(8,10,'$$$$$$$$');
      b.fill(30,67,5,6,'#').put(42,11,'T').fill(76,79,11,11,'^').put(94,11,'C');
      b.plat(110,130,10).plat(138,156,8).put(146,7,'T').fill(164,170,10,11,'Z').put(180,11,'M').put(194,11,'C').put(214,11,'E'); return b;
    } },
  { id: 's3d1', camp: 'son3', tag: '1', name: 'CARNIVAL NIGHT', theme: 'carnival', card: 'zone', rules: C3K, goal: 'sign', boss: { id: 'balloon', at: 200 }, items: {"18,11":"bubble","192,11":"bux10"},
    build() {
      const b = LB(230); b.ground(0,229).put(3,11,'@').put(18,11,'M').row(8,10,'$$$$$$$$');
      b.plat(28,44,10).put(36,8,'*').plat(52,72,8).put(62,6,'*').plat(78,94,10).put(100,11,'C');
      b.fill(114,144,5,6,'#').put(126,10,'H').put(154,11,'J').plat(162,182,9).put(174,7,'*').put(192,11,'M').put(214,11,'E'); return b;
    } },
  { id: 's3d2', camp: 'son3', tag: '2', name: 'CARNIVAL NIGHT', theme: 'carnival', card: 'zone', rules: C3K, goal: 'sign', boss: { id: 'twins', at: 200 }, items: {"18,11":"bubble","188,11":"bux10"},
    build() {
      const b = LB(230); b.ground(0,229).put(3,11,'@').row(8,10,'$$$$$$$$').put(18,11,'M');
      b.fill(26,31,12,13,'.').plat(34,52,10).put(46,8,'*').fill(60,85,5,6,'#').put(72,10,'H').put(94,11,'C');
      b.plat(108,126,10).plat(134,152,8).put(142,6,'*').plat(160,178,10).put(168,9,'J').put(188,11,'M').put(214,11,'E'); return b;
    } },
  { id: 's3e1', camp: 'son3', tag: '1', name: 'ICE CAP', theme: 'icenew', card: 'zone', rules: C3K, goal: 'sign', board: 1, boss: { id: 'plow', at: 200 }, items: {"150,11":"bubble"},
    build() {
      const b = LB(260);
      b.ground(0, 29, 4).put(knuxRun() ? 24 : 2, 3, '@');
      for (let i = 0; i < 14; i++) b.ground(30 + i * 4, 33 + i * 4, Math.min(11, 4 + i));
      b.ground(84, 91, 11).put(88, 7, '5').put(88, 8, '5').put(88, 9, '5').put(88, 10, '5').ground(92, 259).put(96, 11, 'C').row(94, 10, '$$$');
      b.put(150, 11, 'M').put(160, 11, 'O').put(170, 11, 'C').fill(180, 181, 12, 12, '}').put(190, 11, 'M').put(200, 11, 'c').put(194, 11, 'C').row(195, 10, '$$$$').put(246, 11, 'E');
      return b;
    } },
  { id: 's3e2', camp: 'son3', tag: '2', name: 'ICE CAP', theme: 'icenew', card: 'zone', rules: C3K, goal: 'sign', boss: { id: 'anne', at: 200 }, items: {"18,11":"zap","188,11":"bux10"},
    build() {
      const b = LB(230); b.ground(0,229).put(3,11,'@').put(18,11,'M').row(8,10,'$$$$$$$$');
      b.fill(28,42,10,11,'#').plat(50,74,8).fill(82,104,4,5,'#').put(94,11,'C');
      b.fill(114,118,12,13,'.').plat(124,142,10).fill(148,172,6,7,'#').put(154,11,'J').fill(178,180,11,11,'^').put(188,11,'M').put(214,11,'E'); return b;
    } },
  { id: 's3f1', camp: 'son3', tag: '1', name: 'LAUNCH BASE', theme: 'launch', card: 'zone', rules: C3K, goal: 'sign', boss: { id: 'crane', at: 200 }, items: {"18,11":"zap","86,9":"bux10","192,11":"bux10"},
    build() {
      const b = LB(230); b.ground(0,229).put(3,11,'@').row(8,10,'$$$$$$$$').put(18,11,'M');
      b.fill(26,61,5,6,'#').put(42,11,'z').plat(70,92,10).put(86,9,'M').put(102,11,'C');
      b.fill(116,123,10,11,'#').plat(130,152,8).put(140,7,'T').fill(160,182,6,7,'#').put(170,11,'J').put(192,11,'M').put(214,11,'E'); return b;
    } },
  { id: 's3f2', camp: 'son3', tag: '2', name: 'LAUNCH BASE', theme: 'launch', card: 'zone', rules: C3K, goal: 'sign', boss: { id: 'launchegg', at: 190 }, items: {"18,11":"fire","166,11":"bux10"},
    build() {
      const b = LB(220); b.ground(0,219).put(3,11,'@').put(18,11,'M').row(8,10,'$$$$$$$$');
      b.plat(28,48,10).plat(56,78,8).fill(86,112,4,5,'#').put(98,11,'C');
      b.fill(124,127,11,11,'^').plat(132,151,10).put(142,9,'J').put(166,11,'M').put(180,11,'C').put(206,11,'E'); return b;
    } },
  { id: 's3g1', camp: 'son3', tag: '1', name: 'MUSHROOM HILL', theme: 'mush1', card: 'zone', rules: C3K, goal: 'sign', items: {"80,11":"fire","152,11":"bubble"},
    build() {
      const b = LB(230);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(16, 11, 'M').put(28, 9, 'I').fill(40, 41, 11, 11, '^').put(48, 11, 'C');
      b.ground(60, 128).put(68, 8, 'I').put(80, 11, 'M').put(92, 11, 'O').put(102, 11, 'C').fill(112, 113, 12, 12, '}').put(122, 11, 'z');
      b.ground(134, 199).put(140, 7, 'I').put(152, 11, 'M').put(162, 11, 'C').fill(172, 173, 11, 11, '^').put(184, 8, 'I').put(192, 11, 'c');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 's3g2', camp: 'son3', tag: '2', name: 'MUSHROOM HILL', theme: 'mush2', card: 'zone', rules: C3K, goal: 'sign', boss: { id: 'logrip', at: 190 }, items: {"82,11":"zap","154,11":"1up"},
    build() {
      const b = LB(220);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(18, 11, 'M').put(30, 9, 'I').put(42, 11, 'C');
      b.ground(60, 128).put(70, 8, 'I').put(82, 11, 'M').fill(94, 95, 12, 12, '}').put(104, 11, 'C').put(116, 11, 'c');
      b.ground(134, 189).put(142, 7, 'I').put(154, 11, 'M').put(164, 11, 'C').row(172, 10, '$$$$$$$$');
      b.ground(190, 219).put(204, 11, 'E');
      return b;
    } },
  { id: 's3h1', camp: 'son3', tag: '1', name: 'FLYING BATTERY', theme: 'battery', card: 'zone', rules: C3K, goal: 'sign', zones: [{ x0: 70, x1: 110, y0: 2, y1: 11, vx: .1 }, { x0: 150, x1: 190, y0: 2, y1: 11, vx: .1 }], items: {"70,11":"bubble","152,11":"1up"},
    build() {
      const b = LB(230);
      b.ground(0, 40).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(16, 11, 'M').put(30, 11, 'C');
      b.fill(41, 128, 13, 13, '#').rope(50, 2, 6).rope(58, 2, 8).put(70, 11, 'M').put(80, 4, 'x').put(92, 11, 'J').put(102, 11, 'C').put(114, 6, 'x');
      b.fill(129, 199, 13, 13, '#').rope(140, 2, 7).put(152, 11, 'M').put(164, 11, 'C').fill(174, 175, 11, 11, '^').put(186, 11, 'c');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 's3h2', camp: 'son3', tag: '2', name: 'FLYING BATTERY', theme: 'battery', card: 'zone', rules: C3K, goal: 'sign', zones: [{ x0: 80, x1: 120, y0: 2, y1: 11, vx: .1 }], boss: { id: 'warden', at: 190 }, items: {"64,11":"zap","152,11":"1up"},
    build() {
      const b = LB(220);
      b.ground(0, 40).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(18, 11, 'M').put(32, 11, 'C');
      b.fill(41, 128, 13, 13, '#').rope(52, 2, 7).put(64, 11, 'M').fill(76, 77, 11, 11, '^').put(88, 11, 'J').put(100, 11, 'C').put(112, 4, 'x');
      b.fill(129, 189, 13, 13, '#').rope(142, 2, 8).put(152, 11, 'M').put(164, 11, 'C');
      b.ground(190, 219).put(204, 11, 'E');
      return b;
    } },
  { id: 's3i1', camp: 'son3', tag: '1', name: 'SANDOPOLIS', theme: 'sandz', card: 'zone', rules: C3K, goal: 'sign', items: { '80,11': 'bubble' },
    build() {
      const b = LB(230);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(16, 11, 'M').put(26, 11, 'F').put(38, 11, 'C').put(48, 5, 'L');
      b.ground(60, 128).fill(70, 71, 12, 12, '}').put(80, 11, 'M').put(92, 11, 'J').put(102, 11, 'C').put(112, 5, 'L').put(122, 11, 'z');
      b.ground(134, 199).put(140, 9, 'F').put(152, 11, 'M').put(164, 11, 'C').fill(174, 175, 11, 11, '^').put(184, 6, 'L').put(192, 11, 'c');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 's3i2', camp: 'son3', tag: '2', name: 'SANDOPOLIS', theme: 'sandz', card: 'zone', rules: C3K, goal: 'sign', boss: { id: 'golem', at: 190 }, items: {"82,11":"zap","142,11":"1up"},
    build() {
      const b = LB(220);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(18, 11, 'M').put(30, 11, 'F').put(42, 11, 'C').put(52, 5, 'L');
      b.ground(60, 128).fill(72, 73, 12, 12, '}').put(82, 11, 'M').put(94, 11, 'J').put(104, 11, 'C').put(114, 5, 'L');
      b.ground(134, 189).put(142, 11, 'M').put(154, 11, 'C').fill(164, 165, 11, 11, '^');
      b.ground(190, 219).put(204, 11, 'E');
      return b;
    } },
  { id: 's3j1', camp: 'son3', tag: '1', name: 'LAVA REEF', theme: 'reef', card: 'zone', rules: C3K, goal: 'sign', items: {"66,11":"bubble","142,11":"1up"},
    build() {
      const b = LB(230);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(16, 11, 'M').fill(26, 27, 11, 11, '^').put(36, 11, 'C').put(46, 11, 'z');
      b.ground(60, 128).put(66, 11, 'M').fill(76, 77, 12, 12, '}').put(86, 11, 'J').put(96, 11, 'C').fill(106, 107, 11, 11, '^').put(116, 11, 'c');
      b.ground(134, 199).put(142, 11, 'M').put(152, 11, 'C').fill(162, 163, 10, 11, '#').put(174, 11, 'z').put(184, 11, 'T');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 's3j2', camp: 'son3', tag: '2', name: 'LAVA REEF', theme: 'reef', card: 'zone', rules: C3K, goal: 'sign', boss: { id: 'titan', at: 190 }, items: {"68,11":"zap","142,11":"1up"},
    build() {
      const b = LB(220);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(18, 11, 'M').fill(28, 29, 11, 11, '^').put(40, 11, 'C');
      b.ground(60, 128).put(68, 11, 'M').fill(80, 81, 12, 12, '}').put(92, 11, 'C').put(104, 11, 'c').put(116, 11, 'z');
      b.ground(134, 189).put(142, 11, 'M').put(154, 11, 'C').row(164, 10, '$$$$$$$$');
      b.ground(190, 219).put(204, 11, 'E');
      return b;
    } },
  { id: 's3k1', camp: 'son3', tag: '1', name: 'HIDDEN PALACE', theme: 'palace', card: 'zone', rules: C3K, goal: 'sign', boss: { id: 'rival', at: 200 }, items: {"120,11":"bubble","156,11":"1up"},
    build() { // the shrine: the trials, then the rival who guards it
      const b = LB(230);
      b.ground(0, 229).put(3, 11, '@').row(8, 10, '$$$$$$$$$$').put(14, 11, 'J').put(24, 11, 'J').put(34, 11, 'J').put(44, 11, 'C').put(54, 11, 'J').put(64, 11, 'J').put(74, 11, 'J').put(84, 11, 'J').put(96, 11, 'C');
      b.ground(110, 199).put(120, 11, 'M').put(132, 11, 'C').fill(144, 145, 11, 11, '^').put(156, 11, 'M').put(168, 11, 'C').put(184, 11, 'M');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 's3l1', camp: 'son3', tag: '1', name: 'SKY SANCTUARY', theme: 'sanctuary', card: 'zone', rules: C3K, goal: 'sign', boss: { id: 'mecha', at: 190 }, items: {"62,9":"1up"},
    build() { // collapsing clouds (the blinking blocks) over the void, in Knucklehead-height steps, then the metal rival
      const b = LB(220);
      b.ground(0, 40).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(18, 11, 'M').put(32, 11, 'C');
      b.plat(44, 48, 10).plat(52, 56, 8).row(54, 7, '$$$$$').plat(60, 64, 10).put(62, 9, 'M');
      b.put(68, 10, 'D').put(72, 10, 'D').plat(76, 80, 10).put(78, 9, 'C').put(84, 10, 'D').put(88, 10, 'D').plat(92, 96, 10);
      b.put(100, 10, 'D').put(104, 10, 'D').plat(108, 112, 10).ground(114, 189).put(126, 11, 'M').put(138, 11, 'C').fill(150, 151, 12, 12, '}').put(162, 10, 'D').put(166, 10, 'D').put(174, 11, 'C');
      b.ground(190, 219).put(204, 11, 'E');
      return b;
    } },
  { id: 's3m1', camp: 'son3', tag: '1', name: 'DEATH EGG', theme: 'death', card: 'zone', rules: C3K, goal: 'sign', zones: [{ x0: 60, x1: 100, y0: 2, y1: 13, vy: -.05 }, { x0: 140, x1: 180, y0: 2, y1: 13, vy: -.05 }], boss: { id: 'crane', at: 190 }, items: {"68,11":"bubble","142,11":"1up"},
    build() { // low-gravity machine rooms
      const b = LB(220);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(18, 11, 'M').put(30, 11, 'C').fill(42, 43, 11, 11, '^');
      b.ground(60, 128).put(68, 11, 'M').fill(80, 81, 12, 12, '}').put(92, 11, 'J').put(104, 11, 'C').put(116, 11, 'z');
      b.ground(134, 189).put(142, 11, 'M').put(154, 11, 'C').fill(166, 167, 11, 11, '^');
      b.ground(190, 219).put(204, 11, 'E');
      return b;
    } },
  { id: 's3m2', camp: 'son3', tag: '2', name: 'DEATH EGG', theme: 'death', card: 'zone', rules: C3K, goal: 'sign', boss: { id: 'robux2', at: 190 }, items: {"68,11":"1up"},
    build() {
      const b = LB(220);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(18, 11, 'M').put(30, 11, '+').fill(42, 43, 11, 11, '^');
      b.ground(60, 128).put(68, 11, 'M').fill(80, 81, 12, 12, '}').put(92, 11, 'C').put(104, 11, 'c');
      b.ground(134, 189).put(142, 11, 'M').put(154, 11, 'C').row(164, 10, '$$$$$$$$');
      b.ground(190, 219).put(204, 11, 'E');
      return b;
    } },
);
