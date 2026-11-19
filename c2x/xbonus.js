'use strict';
// ================= CARL 2 EXTREME: BONUS CARTS, the shared cart mechanics =================
// One cart runner (xcarts.js: the catalog, the shelf, cart saves) plus five family files, loaded after this one:
// xmario.js, xhedge.js, xmega.js, xvania.js, xcarby.js. This file is the glue every cart borrows, fixed in one
// place: springs, the goal set pieces, the entity registry, and the per-frame house-rule hooks. The families
// register their own foes (FOES), bosses (BOSSES), levels (LEVELS), entities (BONUS_ENTS) and art.

// ---------------- small helpers ----------------
function addBux(n) { for (let i = 0; i < n; i++) { RUN.bux++; if (RUN.bux % 50 === 0) { RUN.lives++; sfx('get'); FX.push({ k: 'txt', s: '1UP', x: PL.x - 4, y: PL.y - 10, t: 60 }); } } sfx('chat'); }
const none = { x: -999, y: 0, w: 0, h: 0 };
// shared foe bits the families build on
function walkStep(e, sp) {
  const nx = e.x + e.dir * sp, fx = e.dir > 0 ? nx + e.w : nx, footY = Math.floor((e.y + e.h + 2) / TS);
  const wall = solidAt(Math.floor(fx / TS), Math.floor((e.y + e.h - 4) / TS)), ledge = !solidAt(Math.floor(fx / TS), footY) && tileAt(Math.floor(fx / TS), footY) !== '=';
  if (wall || ledge) e.dir = -e.dir; else e.x = nx;
}
const simpleDraw = (S, P) => (e, sx, sy, f, fl, tn) => draw(S[f], sx - (S[f].w - e.w) / 2, sy - (S[f].h - e.h), P, fl, tn);

// ---------------- springs ----------------
function spring(tx, ty) { PL.vy = -10.2; PL.on = false; PL.sprung = 1; PL.ball = 0; PL.glide = 0; LV.sprung[tx + ',' + ty] = 10; sfx('jump'); }

// ---------------- goals: flagpole, goal tape, signpost, warp star, shutter ----------------
const tapeY = e => e.y + 24 + (Math.sin(frame * .03) * .5 + .5) * (e.h - 56);
function goalSeq(e) {
  if(LV.def.mapDoors){if((RUN.x.coins|0)!==63){if(!LV.houseWarn){banner('SIX COINS OPEN THE HOUSE',120);LV.houseWarn=1;}LV.done=0;return;}RUN.x.zone=6;}
  run(async () => {
    CUT = 1; BONG = null; PL.glide = PL.climb = PL.roll = PL.ball = 0; PL.loop = null;
    if (LV.def.shooter) { // SUPER CARL LAND's vehicle finales replace the goal set piece
      const won = await smlShooter(LV.def.shooter);
      if(won)LV.finish('clear');
      else {LV.done=0;die('vehicle');}
      return;
    }
    if (e.warp) { music(null); sfx('get'); banner('WARP ZONE: EVERY PIPE IS 1-4', 150); RUN.words += 6; await wait(110); }
    else if (e.style === 'flag') {
      const n = Math.max(1, 9 - Math.floor((PL.y - e.y) / TS)); addBux(n); FX.push({ k: 'txt', s: '+' + n, x: PL.x + 8, y: PL.y - 8, t: 70 }); music(null); sfx('get');
      PL.x = e.x - PL.w + 3; PL.vx = 0; PL.face = 1;
      while (PL.y + PL.h < e.y + e.h - 1) { PL.y = Math.min(PL.y + 2.5, e.y + e.h - PL.h); e.fy = Math.min(e.h - 30, PL.y - e.y); await nextFrame(); }
      await wait(20); PL.x += 10; PL.on = true;
      for (let i = 0; i < 70; i++) { PL.x += 1.4; PL.vx = 1.4; PL.anim += .3; await nextFrame(); }
      PL.vx = 0; e.inside = 1; await wait(30);
    } else if (e.style === 'tape') {
      if (Math.abs(PL.y + 10 - tapeY(e)) < 18) { addBux(5); FX.push({ k: 'txt', s: 'TAPE +5', x: PL.x, y: PL.y - 8, t: 70 }); }
      e.cut = 1; music(null); sfx('get');
      for (let i = 0; i < 60; i++) { PL.x += 1.2; PL.vx = 1.2; PL.anim += .25; PL.on = true; await nextFrame(); } PL.vx = 0; await wait(20);
    } else if (e.style === 'door') { // the shutter. It goes up, you go in, it comes down
      music(null); sfx('switch'); PL.vx = 0; for (let i = 0; i < 24; i++) { e.op = i * 2; await nextFrame(); }
      for (let i = 0; i < 40; i++) { PL.x += 1.2; PL.vx = 1.2; PL.anim += .25; PL.on = true; await nextFrame(); } PL.vx = 0;
      for (let i = 24; i >= 0; i--) { e.op = i * 2; await nextFrame(); } sfx('land'); await wait(20);
    } else if (e.style === 'star') { // the warp star. It takes you to the next level, and that's all it does
      music(null); sfx('get'); e.ride = 1; PL.puff = 0; PL.face = 1;
      for (let i = 0; i < 90; i++) { PL.x += 2.6; PL.y -= 1.6 + i * .02; PL.on = false; PL.vy = -1; await nextFrame(); }
    } else { e.spin = 70; PL.vx = 0; music(null); sfx('get'); while (e.spin > 0) { e.spin--; await nextFrame(); } e.done = 1; await wait(40); }
    LV.finish('clear');
  });
}
function drawGoal2(e, sx, sy) {
  if (e.style === 'flag') {
    rectF(sx + 3, sy, 2, e.h, hex('#92ff49')); circF(sx + 4, sy, 3, hex('#24b624'));
    const fy = sy + 6 + (e.fy || 0); triF(sx + 3, fy, sx - 15, fy + 7, sx + 3, fy + 13, WHITE); text('C', sx - 7, fy + 3, hex('#db2424'), 0);
    draw(TILES2.u, sx - 4, sy + e.h - 16, XP.blk);
    const cx = sx + 5 * TS, cy = sy + e.h - 64; // the castle at the end. Linda isn't in it either
    rectF(cx, cy + 24, 64, 40, hex('#b64900')); rectF(cx + 12, cy, 40, 26, hex('#b64900')); for (let i = 0; i < 5; i++) { rectF(cx + i * 14, cy + 18, 8, 6, hex('#b64900')); rectF(cx + 12 + i * 9, cy - 6, 5, 6, hex('#b64900')); }
    rectF(cx + 24, cy + 40, 16, 24, BLACK); circF(cx + 32, cy + 40, 8, BLACK); rectF(cx + 20, cy + 6, 6, 10, BLACK); rectF(cx + 38, cy + 6, 6, 10, BLACK);
    for (let y = cy + 30; y < cy + 64; y += 8) rectF(cx, y, 64, 1, hex('#6d2400'));
  } else if (e.style === 'tape') {
    for (const px of [sx - 28, sx + 14]) { rectF(px, sy, 6, e.h, hex('#ffdb92')); rectF(px + 4, sy, 2, e.h, hex('#b6926d')); rectF(px - 1, sy, 8, 3, hex('#6d4924')); }
    if (!e.cut) { const ty = tapeY(e) - camY; rectF(sx - 22, ty, 36, 4, hex('#ff9224')); rectF(sx - 22, ty, 36, 1, hex('#ffdb24')); }
  } else if (e.style === 'door') {
    const dy = sy + e.h - 48, h = 48 - (e.op || 0); rectF(sx - 10, dy - 4, 28, 4, hex('#49496d'));
    for (let y = 0; y < h; y += 6) { rectF(sx - 8, dy + y, 24, 5, hex('#9292b6')); rectF(sx - 8, dy + y + 5, 24, 1, hex('#49496d')); }
  } else if (e.style === 'star') {
    const x = e.ride ? PL.x - 8 - camX : sx - 9, y = e.ride ? PL.y + PL.h - 8 - camY : sy + e.h - 26 + Math.sin(frame * .1) * 2, c = hex(frame & 4 ? '#ffdb24' : '#ffff92');
    triF(x + 13, y, x + 2, y + 24, x + 24, y + 24, c); triF(x, y + 9, x + 26, y + 9, x + 13, y + 20, c); rectF(x + 10, y + 11, 2, 3, BLACK); rectF(x + 15, y + 11, 2, 3, BLACK);
  } else {
    const py = sy + e.h - 44, w = e.spin > 0 ? Math.abs(Math.cos(e.spin * .35)) * 26 : 26, face = e.done || (e.spin > 0 && Math.cos(e.spin * .175) < 0);
    rectF(sx + 3, py + 20, 2, 24, hex('#6d6d6d'));
    rectF(sx + 4 - w / 2, py - 4, w, 26, hex('#2449db')); rectF(sx + 4 - w / 2 + 2, py - 2, Math.max(0, w - 4), 22, face ? hex('#ffdb24') : hex('#db2424'));
    if (w > 16) text(face ? 'C' : '$', sx + 1, py + 6, face ? hex('#2449db') : WHITE, 0);
  }
}

// ---------------- entities a level can place, by map character ----------------
// The families register theirs (xmario: Y dino, A axe, % firebar; xhedge: M monitor, Q loop, * bumper; xmega: U capsule).
const BONUS_ENTS = {};

// ---------------- the per-frame house-rule hooks ----------------
// These dispatch on RULES and call into the family files by name (all gameplay happens after every file is loaded).
function bonusAir() { // jump again in the air
  if (RULES.puff) { PL.puff = 1; PL.vy = -3.4; sfx('jump'); if (!RUN.saidPuff) { RUN.saidPuff = 1; quip('I\'M NOT INHALING.'); } return; }
  // the speed family's per-character air actions (hc3 / son3 pick a character on the shelf)
  if (RULES.hc3 || RULES.c3k) { hcAir(); return; }
  if (RULES.knux && PL.jumped && !PL.glide && !PL.sprung) { PL.glide = 1; PL.ball = 0; PL.vy = Math.max(PL.vy, 0); PL.vx = PL.face * Math.max(1.5, Math.abs(PL.vx)); sfx('switch'); if (!RUN.saidGlide) { RUN.saidGlide = 1; quip('I CAN GLIDE NOW.'); } }
}
function bonusPre(dir) {
  if (LV.def.board && !LV.boardDone) { hedgeBoard(dir); return true; } // the snowboard descent runs itself
  if (RULES.mega && robotPre(dir)) return true; // ladders
  if (RULES.mx) mxPre(dir);
  if (PL.loop) { // around the loop at whatever speed you came in with
    const L = PL.loop, r = L.e.r - 10; L.a += L.sp / r;
    PL.x = L.e.cx + L.d * Math.sin(L.a) * r - PL.w / 2; PL.y = L.e.cy + Math.cos(L.a) * r - PL.h / 2;
    if (L.a >= Math.PI * 2) { PL.loop = null; PL.loopCD = 30; PL.x = L.e.cx - PL.w / 2 + L.d * 4; PL.y = L.e.cy + L.e.r - PL.h; PL.vx = L.d * L.sp; PL.vy = 0; PL.on = true; }
    tools(dir); return true;
  }
  if (PL.climb) {
    const d = PL.climb, tx = Math.floor((d > 0 ? PL.x + PL.w + 1 : PL.x - 1) / TS);
    const oy = PL.y; if (held.up) PL.y -= 1.2; if (held.down) PL.y += 1.2;
    if (boxHit(PL.x, PL.y, PL.w, PL.h, solidAt)) PL.y = oy;
    const hi = solidAt(tx, Math.floor((PL.y + 2) / TS)), lo = solidAt(tx, Math.floor((PL.y + PL.h - 2) / TS));
    if (pressed.b) { PL.climb = 0; PL.vx = -d * 2.6; PL.vy = -4.6; PL.face = -d; PL.ball = RULES.ball ? 1 : 0; PL.jumped = 1; sfx('jump'); }
    else if (!hi && lo) { // over the top
      let ty = Math.floor((PL.y + PL.h - 2) / TS); while (solidAt(tx, ty - 1)) ty--;
      const nx = tx * TS + (d > 0 ? 2 : TS - PL.w - 2), ny = ty * TS - PL.h;
      if (!boxHit(nx, ny, PL.w, PL.h, solidAt)) { PL.x = nx; PL.y = ny; PL.on = true; } PL.climb = 0;
    } else if (!lo || solidAt(Math.floor((PL.x + 5) / TS), Math.floor((PL.y + PL.h + 1) / TS))) PL.climb = 0;
    PL.vx = 0; PL.vy = 0; tools(dir); return true;
  }
  return false;
}
function bonusPost(dir) {
  if (RULES.mx) mxPost(dir);
  if (RULES.mega) robotPost();
  if (RULES.hc3 || RULES.c3k || RULES.son2) hcPost(dir);
  if (RULES.blocks) plumbPost(dir);
  if (RULES.smb2) dreamPost(dir);
  if (RULES.sml2) sm2Post(dir);
  if (RULES.smw2) smw2Post(dir);
  if (RULES.smwx) smwxPost(dir);
  if (RULES.smb3) smb3Post(dir);
  if (RULES.puff) { if (PL.y < 0) { PL.y = 0; PL.vy = Math.max(PL.vy, 0); } if (PL.puff && pressed.a) { PL.puff = 0; FX.push({ k: 'puff', x: PL.x + 5 + PL.face * 10, y: PL.y + 8, t: 16 }); } }
  if (RULES.vania && PL.jumped && !RUN.saidStiff) { RUN.saidStiff = 1; quip('I CAN\'T STEER IN THE AIR.'); }
  if (PL.loopCD > 0) PL.loopCD--; if (PL.star > 0) PL.star--; if (PL.tongue > 0) PL.tongue--;
  if (PL.on) { const t = tileAt(Math.floor((PL.x + PL.w / 2) / TS), Math.floor((PL.y + PL.h + 1) / TS)); if (t === '}' || t === '{') { PL.vx = t === '}' ? 7.5 : -7.5; PL.face = Math.sign(PL.vx); if (frame % 6 === 0) sfx('tick'); } }
  for (const e of ENTS) {
    if (e.dead) continue;
    if (e.cd > 0) e.cd--;
    if (e.kind === 'loop') { if (!PL.loop && !PL.loopCD && PL.on && Math.abs(PL.vx) > 4.2 && Math.abs(PL.x + PL.w / 2 - e.cx) < 6 && Math.abs(PL.y + PL.h - e.cy - e.r) < 6) { PL.loop = { e, a: 0, d: Math.sign(PL.vx), sp: Math.abs(PL.vx) }; PL.ball = 1; sfx('jump'); if (!RUN.saidLoop) { RUN.saidLoop = 1; quip('LOOP. NORMAL.'); } } }
    else if (e.kind === 'bumper') { const dx = PL.x + 5 - e.x, dy = PL.y + 10 - e.y, d = Math.hypot(dx, dy) || 1; if (d < 19 && !(e.cd > 0)) { PL.vx = dx / d * 6; PL.vy = dy / d * 6 - 1; PL.on = false; PL.roll = 0; PL.ball = RULES.ball ? 1 : 0; e.cd = 12; e.fl = 10; sfx('stun'); RUN.bux++; } }
    else if (e.kind === 'dino' && !PL.dino && !e.flee && overlap(PL, e)) { PL.dino = 1; e.dead = 1; sfx('get'); if (!RUN.saidDino) { RUN.saidDino = 1; quip('LEGALLY DISTINCT.'); } }
  }
}
function bonusWorld() {
  for (const k in LV.sprung) if (--LV.sprung[k] <= 0) delete LV.sprung[k];
  if (PL.shield === 'zap') for (const e of ENTS) if (e.kind === 'bux' && !e.dead && !(e.life > 150)) { const dx = PL.x - e.x, dy = PL.y + 6 - e.y, d = Math.hypot(dx, dy); if (d < 90 && d > 2) { e.x += dx / d * 3; e.y += dy / d * 3; } }
  if (RULES.tales) { LV.hist.push([PL.x, PL.y, PL.face, PL.on || PL.dead ? 1 : 0]); if (LV.hist.length > 18) LV.hist.shift(); }
}

// ---------------- boss contact (shared by every family boss) ----------------
// hitting a boss by landing on it / rolling into it (carts with the ball rule); otherwise touching it hurts
function bossTouch(B, hb, canBump) {
  if (B.bcd > 0) B.bcd--;
  if (PL.dead || B.dying || !overlap(PL, hb)) return;
  const atk = PL.star > 0 || ((PL.ball || PL.roll) && RULES.ball) || (PL.vy > 1.5 && PL.y + PL.h - hb.y < 12);
  if (atk && canBump) { if (!(B.bcd > 0)) { B.bcd = 30; B.hit({ bump: 1 }); } PL.vy = RULES.blocks ? -4.2 : -5; PL.vx = (Math.sign(PL.x + 5 - hb.x - hb.w / 2) || -1) * 2.6; PL.roll = 0; PL.ball = RULES.ball ? 1 : 0; return; }
  if (B.bcd > 18) return; // just bounced off it: still overlapping for a few frames on the way up, that isn't a hit
  ouch(1, 'boss', hb.x + hb.w / 2);
}
const clink = b => { sfx('land'); if (b && b.x !== undefined && !FX.some(f => f.s === 'CLINK')) FX.push({ k: 'txt', s: 'CLINK', x: b.x - 10, y: b.y, t: 40 }); };
