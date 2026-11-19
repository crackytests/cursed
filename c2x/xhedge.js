'use strict';
// ================= BONUS CARTS, speed family: CARL THE HEDGECARL, HEDGECARL 2, CARL 3 & KNUCKLEHEAD =================
// rules.speed (momentum, roll), rules.spindash, rules.rings (bux are health), rules.tales (decorative sidekick),
// rules.knux (glide/climb). The shared glue for all of it lives in xbonus.js; this file holds the family's own
// rules, rings, monitors, loops, bumpers, foes, bosses, levels, outfits and tracks.

// ---------------- rings are health: a hit scatters them, a hit at zero kills ----------------
function scatterBux() {
  const n = Math.min(RUN.bux, 16); RUN.bux = 0; sfx('crash'); carlSays('hurt', 1);
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - n / 2) * .35; ENTS.push({ kind: 'bux', x: PL.x, y: PL.y + 4, w: 10, h: 10, vx: Math.cos(a) * 2.6, vy: Math.sin(a) * 3 - 1.5, life: 200, upd: scatUpd }); }
}
function scatUpd(e) {
  if (--e.life <= 0) { e.dead = 1; return 1; }
  e.vy = Math.min(e.vy + .2, 5); const ny = e.y + e.vy;
  if (e.vy > 0 && solidAt(Math.floor((e.x + 5) / TS), Math.floor((ny + 10) / TS))) { e.y = Math.floor((ny + 10) / TS) * TS - 10; e.vy = -Math.abs(e.vy) * .6; } else e.y = ny;
  const nx = e.x + e.vx; if (solidAt(Math.floor((e.vx > 0 ? nx + 10 : nx) / TS), Math.floor((e.y + 5) / TS))) e.vx = -e.vx; else e.x = nx;
  return 0;
}
// the shield monitor's bubble (fire / bubble / zap), drawn around whoever has it
function drawShield(cx, cy) {
  const c = hex({ fire: '#ff9224', bubble: '#6dffff', zap: '#ffff49' }[PL.shield] || '#ffffff');
  for (let a = 0; a < 6.28; a += .2) if (((a * 5 | 0) + (frame >> 2)) & 1) rectF(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15, 2, 2, c);
}

// ---------------- momentum (rules.speed). The glue that calls it is in xbonus.js ----------------
function speedRun(dir) {
  if (RULES.spindash && PL.on && held.down && Math.abs(PL.vx) < 1.2 && !PL.roll) { // spin dash: hold down, tap B, let go
    PL.crouch = 1; PL.vx *= .8; if (pressed.b) { PL.rev = Math.min(8, PL.rev + 2.4); sfx('switch'); } return;
  }
  if (PL.crouch) { PL.crouch = 0; if (PL.rev > 0) { PL.vx = PL.face * (5 + PL.rev * .4); PL.roll = 1; PL.rev = 0; sfx('jump'); if (!RUN.saidDash) { RUN.saidDash = 1; quip('SPIN DASH. NORMAL.'); } } }
  if (PL.on && held.down && Math.abs(PL.vx) > 1.4 && !PL.roll) { PL.roll = 1; sfx('tick'); }
  if (PL.roll) { if (!PL.on) { PL.roll = 0; PL.ball = 1; } else { if (dir * PL.vx < 0) PL.vx += dir * .08; PL.vx *= .992; if (Math.abs(PL.vx) < .5) PL.roll = 0; } return; }
  const top = 4.4;
  if (dir) { PL.face = dir; if (PL.vx * dir < 0) PL.vx += dir * (PL.on ? .45 : .14); else if (Math.abs(PL.vx) < top) PL.vx = clamp(PL.vx + dir * (PL.on ? .1 : .14), -top, top); else PL.vx *= .996; }
  else PL.vx *= PL.on ? .975 : .995;
}
// TALES. He follows you. He does nothing. He's very happy
function drawSidekick() {
  if (!RULES.tales || !LV.hist.length) return;
  const [x, y, face, on] = LV.hist[0];
  draw(XS.tales[on ? (frame >> 3) & 1 : (frame >> 1) & 1], x - 5 - face * 12 - camX, y + PL.h - 20 - camY - (on ? 0 : 4), XP.bf, face < 0);
}

// ---------------- monitors: a TV with a prize on it. Break it ----------------
const MON_ICON = { '+': ['O', '#ffffff'], animal: ['A', '#92ff49'], bux10: ['$', '#ffdb24'], fire: ['F', '#ff9224'], bubble: ['O', '#6dffff'], zap: ['Z', '#ffff49'], '1up': ['C', '#2449db'], star: ['*', '#ffdb24'] };
// they are "foes" so the bong and the spin can break them; touching one never hurts
function makeMonitor(wx, wy, item) {
  return { foe: 1, kind: 'monitor', x: wx, y: wy - 2, w: 16, h: 18, hp: 1, hpMax: 1, dir: 1, t: 0, flash: 0, vy: 0, item, ai() {},
    touch(e) { if (PL.ball || PL.roll || PL.loop || PL.star > 0 || (PL.vy > 1 && PL.y + PL.h - e.y < 10)) { hitFoe(e, 9, 'pop'); if (!PL.on) PL.vy = held.b ? -5 : -3.5; } return true; },
    onDie(e) { giveItem(e.item); },
    draw(e, sx, sy) { draw(XS.monitor, sx, sy, XP.bf); const [ch, c] = MON_ICON[e.item] || ['?', '#ffffff']; if ((frame >> 3) % 4) text(ch, sx + 5, sy + 3, hex(c), 0); } };
}
function giveItem(it) {
  if (it === 'bux10') addBux(10);
  else if (it === '1up') { RUN.lives++; sfx('get'); FX.push({ k: 'txt', s: '1UP', x: PL.x - 4, y: PL.y - 10, t: 60 }); }
  else if (it === 'star') { PL.star = 480; sfx('get'); }
  else { PL.shield = it; sfx('get'); quip({ '+': 'SHIELD. COVERED.', fire: 'FIRE SHIELD. AND A LIGHTER.', bubble: 'BUBBLE. I CAN BREATHE.', zap: 'ZAP. FREE MONEY.' }[it]); }
}
BONUS_ENTS.M = (wx, wy, x, y, def) => makeMonitor(wx, wy, (def.items || {})[x + ',' + y] || 'bux10');

// ---------------- loops and bumpers ----------------
function drawLoop(e) {
  for (let a = 0; a < 6.28; a += .045) { const k = ((a * 8) | 0) & 1; for (const [rr, c] of [[e.r + 3, k ? '#6d3600' : '#b66d24'], [e.r - 1, k ? '#ffb649' : '#b66d24']]) rectF(e.cx + Math.sin(a) * rr - camX - 1, e.cy + Math.cos(a) * rr - camY - 1, 3, 3, hex(c)); }
}
BONUS_ENTS.Q = (wx, wy) => ({ kind: 'loop', cx: wx + 8, cy: wy + 16 - 48, r: 48, x: wx, y: wy, draw: drawLoop });
BONUS_ENTS['*'] = (wx, wy) => ({ kind: 'bumper', x: wx + 8, y: wy + 8, cd: 0, fl: 0, draw(e) { const r = 9 + (e.fl > 0 ? 2 : 0); if (e.fl > 0) e.fl--; circF(e.x - camX, e.y - camY, r, hex('#2449db')); circF(e.x - camX, e.y - camY, r - 3, hex(e.fl > 0 ? '#ffffff' : '#ff49db')); circF(e.x - camX, e.y - camY, 3, hex('#ffdb24')); } });

// ---------------- speed-family art ----------------
// MONITORS: a TV with a prize on it. Break it
XS.monitor = outline(spr(16, 18, g => { g.r(0, 0, 16, 16, 10); g.r(2, 2, 12, 10, 15); g.r(0, 15, 16, 1, 11); g.r(6, 16, 4, 2, 11); g.p(13, 13, 8); }), 15);
// MOTOBUX: a ladybug robot with a price tag
XS.motobux = [0, 1].map(f => outline(spr(20, 16, g => { g.e(9, 7, 8, 6, 8); g.e(6, 5, 1.5, 1.5, 15); g.e(10, 4, 1.5, 1.5, 15); g.e(13, 8, 1.5, 1.5, 15); g.e(16, 8, 3, 3, 10); g.p(17, 7, 15); g.e(5, 13, 2.5, 2.5, 11); g.e(13, 13, 2.5, 2.5, 11); g.p(f ? 5 : 4, 13, 10); g.p(f ? 13 : 12, 13, 10); g.line(1, 4, 0, 0, 10); g.r(0, 0, 3, 2, 7); }), 15));
// BUZZ BUDGET: a wasp drone that fires memos down at you
XS.buzzer = [0, 1].map(f => outline(spr(22, 12, g => { g.e(10, 7, 7, 3.5, 9); g.r(5, 5, 10, 1, 7); g.r(5, 8, 10, 1, 7); g.e(17, 6, 3, 3, 10); g.p(18, 5, 8); g.line(3, 8, 0, 11, 10); g.e(9, 2 + f, 5, 2, 14); }), 15));
// CRAB-MEAT (THE SNACK): walks sideways, lobs two shots
XS.crab = [0, 1].map(f => outline(spr(24, 16, g => { g.e(12, 9, 8, 5, 8); g.e(12, 8, 6, 3, 13); g.r(9, 3, 2, 4, 8); g.r(13, 3, 2, 4, 8); g.p(9, 2, 15); g.p(14, 2, 15); g.e(2, 5 - f, 2.5, 3, 8); g.e(21, 5 - f, 2.5, 3, 8); g.r(1, 2 - f, 2, 1, 3); g.r(21, 2 - f, 2, 1, 3); for (const x of [6, 9, 15, 18]) g.line(x, 13, x + (f ? 1 : -1), 15, 8); }), 15));
// TALES: the sidekick. Two tails, no lines
XS.tales = [0, 1].map(f => outline(spr(20, 20, g => { g.e(5, 13 - f, 4, 2, 13); g.e(3, 16 + f, 4, 2, 13); g.p(1, 12 - f, 3); g.p(0, 17 + f, 3); g.r(8, 10, 6, 7, 13); g.r(9, 12, 4, 4, 3); g.e(11, 6, 5, 4.5, 13); g.e(13, 8, 3, 2, 3); g.e(13, 5, 1.5, 2, 3); g.p(14, 5, 15); g.line(7, 2, 8, 5, 13); g.line(14, 1, 13, 4, 13); g.r(9, 17, 3, 3, 8); g.r(12, 17, 3, 3, 8); }), 15));
// KNUCKLEHEAD: red, dreadlocks, very big gloves. He was tricked
XS.knux = [0, 1, 2].map(f => outline(spr(28, 32, g => {
  for (let i = 0; i < 4; i++) { g.line(9, 4 + i * 3, 2 - (f === 2 ? 3 : 0), 9 + i * 4, 5); g.line(9, 5 + i * 3, 3 - (f === 2 ? 3 : 0), 10 + i * 4, 5); }
  g.e(13, 8, 7, 7, 5); g.e(17, 9, 4, 4, 10); g.e(17, 7, 2.5, 3, 3); g.p(18, 7, 15); g.r(19, 11, 3, 1, 15);
  g.r(9, 15, 9, 9, 5); g.e(13, 17, 3, 2, 3); g.p(13, 15, 3);
  if (f === 2) { g.r(16, 15, 10, 4, 5); g.e(24, 17, 4, 4, 3); g.r(4, 15, 6, 3, 5); g.e(3, 16, 3, 3, 3); }
  else { g.r(16, 16, 4, 6, 5); g.e(19, 22, 4, 4, 3); g.r(6, 16, 4, 6, 5); g.e(7, 22, 4, 4, 3); }
  g.r(f === 1 ? 8 : 10, 24, 3, 5, 5); g.r(f === 1 ? 15 : 13, 24, 3, 5, 5); g.r(f === 1 ? 6 : 8, 28, 7, 4, 4); g.r(f === 1 ? 14 : 12, 28, 7, 4, 4); g.r(f === 1 ? 6 : 8, 29, 7, 1, 3); g.r(f === 1 ? 14 : 12, 29, 7, 1, 3);
}), 15));

// ---------------- speed-family foes ----------------
Object.assign(FOES, {
  z: { kind: 'motobux', w: 18, h: 14, hp: 1, sp: .95, walk: 1, draw: simpleDraw(XS.motobux, XP.bf) },
  x: { kind: 'buzzer', w: 20, h: 10, hp: 1,
    ai(e) { e.x = e.bx + Math.sin(e.t * .015) * 60; e.dir = Math.cos(e.t * .015) > 0 ? 1 : -1; e.y = e.by + Math.sin(e.t * .05) * 3;
      if (e.t % 130 === 0 && Math.abs(PL.x - e.x) < 170) { SHOTS.push({ x: e.x + e.w / 2, y: e.y + e.h, w: 6, h: 6, vx: Math.sign(PL.x - e.x) * 1.4, vy: 1.6, t: 200, bongable: 1, burn: 1, spr: XS.pellet, P: XP.bf }); sfx('tick'); } },
    draw: simpleDraw(XS.buzzer, XP.bf) },
  c: { kind: 'crab', w: 22, h: 14, hp: 2,
    ai(e) { walkStep(e, .3); if (e.t % 160 === 80 && Math.abs(PL.x - e.x) < 200) { for (const d of [-1, 1]) SHOTS.push({ x: e.x + e.w / 2 + d * 10, y: e.y, w: 6, h: 6, vx: d * 1.3, vy: -4.6, ay: .15, t: 160, bongable: 1, burn: 1, spr: XS.pellet, P: XP.bf }); sfx('tick'); } },
    draw: simpleDraw(XS.crab, XP.bf) },
});

// ---------------- speed-family bosses ----------------
Object.assign(BOSSES, {
  // CARL THE HEDGECARL: DR. ROBUXNIK. A pod and a wrecking ball. Jump into the pod
  robux() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'DR. ROBUXNIK', hp: 8, max: 8, x: x0 + 9 * TS, y: floor - 96, w: 40, h: 34, dir: 1, t: 0, flash: 0, ba: 0,
      hitbox() { return this.dying ? none : { x: this.x + 4, y: this.y + 14, w: 32, h: 20 }; },
      ball() { const cx = this.x + 20 + Math.sin(this.ba) * 64, cy = this.y + 30 + Math.cos(this.ba) * 64; return { x: cx - 9, y: cy - 9, w: 18, h: 18, cx, cy }; },
      hit() { this.hp--; bossHitFlash(this); if (this.hp === 4) quip('THAT\'S BILLABLE.', this); if (this.hp <= 0) bossDown(this, async () => { quip('HE BILLED ME.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const sp = this.hp > 4 ? .7 : 1.1; this.x += this.dir * sp; if (this.x < x0 + 2 * TS || this.x > x0 + 16 * TS) this.dir = -this.dir;
        this.ba = Math.sin(this.t * (this.hp > 4 ? .028 : .036)) * 1.25;
        const b = this.ball(); if (!PL.dead && overlap(PL, b) && PL.star <= 0) ouch(1, 'ball', b.cx);
        bossTouch(this, this.hitbox(), true);
      },
      draw() {
        const b = this.ball(), ax = this.x + 20, ay = this.y + 30;
        for (let i = 1; i < 8; i++) circF(ax + (b.cx - ax) * i / 8 - camX, ay + (b.cy - ay) * i / 8 - camY, 2, hex('#6d6d6d'));
        circF(b.cx - camX, b.cy - camY, 10, hex('#242424')); for (let j = -8; j < 8; j += 4) for (let i = -8; i < 8; i += 4) if ((((i + j) >> 2) & 1) && i * i + j * j < 70) rectF(b.cx + i - camX, b.cy + j - camY, 4, 4, hex('#dbdbdb'));
        draw(XS.robux[(this.t >> 3) & 1], this.x - camX, this.y - camY, XP.bb, false, this.flash & 2 ? WHITE : 0);
      },
    };
    return B;
  },
  // HEDGECARL 2: MECHA HU-MAN. Runs, leaps, spin dashes into walls
  mecha() {
    const x0 = ARENA.x0, floor = 12 * TS, S = carlSet(OUTFITS.find(o => o.id === 'metal'));
    const B = { name: 'MECHA HU-MAN', hp: 12, max: 12, x: x0 + 15 * TS, y: floor - 44, w: 22, h: 44, dir: -1, st: 'run', t: 0, flash: 0, vy: 0, vx: 0,
      hitbox() { if (this.dying) return none; const low = this.st === 'dash' || this.st === 'rev'; return { x: this.x, y: this.y + (low ? 14 : 0), w: this.w, h: low ? 30 : this.h }; },
      hit(b) { if (this.st === 'dash') return clink(b); this.hp -= this.st === 'dizzy' ? 2 : 1; bossHitFlash(this); if (this.hp <= 6 && !this.said) { this.said = 1; quip('I AM THE REAL ONE.', this); } if (this.hp <= 0) bossDown(this, async () => { quip('NOT A REAL HU-MAN.'); openArena(); run(async () => { await wait(90); if (!(BOSS || ARENA && !ARENA.saved)) return; BOSS = BOSSES.walker(); BOSS.hp = BOSS.max; music('boss'); banner('THE WALKER', 140); }); }); },
      fire(z) { if (!this.dying && this.st !== 'dash' && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w, s = this.st;
        if (s === 'run') { this.dir = PL.x < this.x + 11 ? -1 : 1; this.x = clamp(this.x + this.dir * 1.5, L, R); if (this.t > 80) { this.t = 0; this.st = Math.random() < .55 ? 'rev' : 'leap'; } }
        else if (s === 'rev') { if (this.t % 8 === 0) sfx('switch'); if (this.t > 42) { this.st = 'dash'; this.t = 0; this.vx = this.dir * 7.2; } }
        else if (s === 'dash') { this.x += this.vx; if (this.x < L || this.x > R) { this.x = clamp(this.x, L, R); this.st = 'dizzy'; this.t = 0; sfx('crash'); post.shake = 3; SHAKE = 12; } }
        else if (s === 'dizzy') { if (this.t > 80) { this.st = 'run'; this.t = 0; } }
        else if (s === 'leap') { if (this.t === 1) { this.vy = -7.5; this.tx = PL.x; } this.vy += .3; this.y += this.vy; this.x = clamp(this.x + clamp(this.tx - this.x, -2.6, 2.6), L, R);
          if (this.y >= floor - this.h) { this.y = floor - this.h; this.vy = 0; this.st = 'run'; this.t = 0; sfx('crash'); post.shake = 2; SHAKE = 6; } }
        bossTouch(this, this.hitbox(), this.st !== 'dash' && this.st !== 'rev');
      },
      draw() {
        if (this.flash & 2) return;
        if (this.st === 'rev' || this.st === 'dash') drawScaled(S.ball[(frame >> 1) & 3], this.x - 7 - camX, this.y + 8 - camY, S.P, 2, this.dir < 0);
        else drawScaled(S[this.st === 'leap' ? 'jump' : this.st === 'dizzy' ? 'hurt' : 'run'][(this.t >> 3) & 3], this.x - 9 - camX, this.y - 8 - camY, S.P, 2, this.dir < 0);
        if (this.st === 'dizzy') for (let i = 0; i < 3; i++) text('*', this.x + 6 + Math.cos(frame * .1 + i * 2) * 10 - camX, this.y - 8 + Math.sin(frame * .1 + i * 2) * 3 - camY, hex('#ffdb24'));
      },
    };
    return B;
  },
  // CARL 3 & KNUCKLEHEAD: KNUCKLEHEAD. Punches, glides, climbs the wall and drops on you
  knux() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'KNUCKLEHEAD', hp: 12, max: 12, x: x0 + 15 * TS, y: floor - 32, w: 22, h: 32, dir: -1, st: 'walk', t: 0, flash: 0, vy: 0, vx: 0, gl: 0, ph: 0,
      hitbox() { return this.dying ? none : { x: this.x + 2, y: this.y, w: this.w - 4, h: this.h }; },
      hit(b) {
        if (this.st === 'punch' && this.t > 18 && b && !b.bump) { sfx('land'); if (!FX.some(f => f.s === 'BLOCKED')) FX.push({ k: 'txt', s: 'BLOCKED', x: this.x, y: this.y - 8, t: 40 }); return; }
        this.hp--; bossHitFlash(this); if (this.hp === 8) quip('I WAS TRICKED.', this); if (this.hp === 4) quip('BY LINDA.', this);
        if (this.hp <= 0) bossDown(this, async () => { quip('SHE TRICKED ME TOO.'); openArena(); });
      },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w, s = this.st, grounded = this.y >= floor - this.h - .5;
        if (s === 'walk') { this.dir = PL.x < this.x + 11 ? -1 : 1; this.x = clamp(this.x + this.dir * 1.1, L, R); if (this.t > 70) { this.t = 0; this.st = ['punch', 'glide', 'climb'][(Math.random() * 3) | 0]; this.ph = 0; } }
        else if (s === 'punch') { if (this.t < 20) this.x += (this.t & 2) ? 1 : -1; else if (this.t < 52) this.x = clamp(this.x + this.dir * 6, L, R); else { this.st = 'walk'; this.t = 0; } }
        else if (s === 'glide') {
          if (this.t === 1) { this.vy = -8; this.gl = 0; }
          if (this.gl) { this.vy = .55; this.x += this.dir * 2.6; if (Math.abs(PL.x - this.x) < 14 || this.x <= L || this.x >= R) { this.gl = 0; this.vy = 5; this.dropped = 1; } }
          else if (this.vy > 0 && !this.dropped) { this.gl = 1; this.dir = PL.x < this.x ? -1 : 1; }
          if (!this.gl) this.vy += .3; this.y += this.vy; this.x = clamp(this.x, L, R);
          if (this.y >= floor - this.h) { this.y = floor - this.h; this.vy = 0; this.dropped = 0; this.st = 'walk'; this.t = 0; sfx('crash'); post.shake = 2; SHAKE = 6; }
        } else if (s === 'climb') {
          if (this.ph === 0) { const w = this.x - L < R - this.x ? L : R; this.dir = w === L ? -1 : 1; this.x += clamp(w - this.x, -2.4, 2.4); if (Math.abs(this.x - w) < 1) this.ph = 1; }
          else if (this.ph === 1) { this.y -= 2; if (this.y <= floor - 140) { this.ph = 2; this.vy = -2; this.vx = (PL.x > this.x ? 1 : -1) * 3.2; this.dir = Math.sign(this.vx); } }
          else { this.vy += .3; this.y += this.vy; this.x = clamp(this.x + this.vx, L, R); if (this.y >= floor - this.h) { this.y = floor - this.h; this.vy = 0; this.st = 'walk'; this.t = 0; sfx('crash'); post.shake = 3; SHAKE = 8; } }
        }
        if (!grounded && s === 'walk') this.y = Math.min(floor - this.h, this.y + 4);
        bossTouch(this, this.hitbox(), true);
      },
      draw() { const f = this.st === 'punch' && this.t > 18 || this.gl ? 2 : this.st === 'climb' && this.ph === 1 ? (this.t >> 3) & 1 : (this.t >> 4) & 1; draw(XS.knux[f], this.x - 3 - camX, this.y - camY, XP.bb, this.st === 'climb' && this.ph === 1 ? this.dir > 0 : this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
});

// ---------------- speed-family outfits ----------------
OUTFITS.push(
  { id: 'speedy', name: 'SPEED SHOES', blurb: 'RED MEANS FAST', c: { 5: '#2449db', 6: '#4970ff', 10: '#2449db', 13: '#db2424' }, acc: 'gloves', camp: 'son1' },
  { id: 'super', name: 'SUPER CARL', blurb: 'NO EMERALDS NEEDED', c: { 5: '#ffdb24', 6: '#ffff92', 10: '#ffdb24', 13: '#db2424' }, acc: 'spikes', camp: 'son1', clear: 1 },
  { id: 'tails', name: 'TWO TAILS', blurb: 'BOTH DECORATIVE', c: { 5: '#ff9224', 6: '#ffb649', 10: '#ff9224', 13: '#db2424', 15: '#ff9224' }, acc: 'tails', camp: 'son2' },
  { id: 'metal', name: 'METAL CARL', blurb: 'NOT LEGALLY HU-MAN', c: { 2: '#b6b6db', 3: '#6d6d92', 4: '#ffffff', 5: '#4970b6', 6: '#92b6db', 10: '#6d6d92', 13: '#494949', 7: '#db2424' }, camp: 'son2', clear: 1 },
  { id: 'knux', name: 'KNUCKLEHEAD', blurb: 'HE WAS TRICKED', c: { 5: '#db2424', 6: '#ff4949', 10: '#db2424', 13: '#24b624', 15: '#db2424' }, acc: 'dreads', camp: 'son3' },
  { id: 'hyper', name: 'HYPER CARL', blurb: 'LOCKED ON', c: { 5: '#ffffff', 6: '#ffffff', 10: '#dbdbff', 13: '#ff49db' }, acc: 'spikes', camp: 'son3', clear: 1 },
);

// ---------------- speed-family music ----------------
Object.assign(TRACKS, {
  chog: { bpm: 158, ch: [
    { ins: 'brass', n: 'E5 - D5 - B4 - - - G4 - A4 - B4 - D5 - E5 - - - D5 - B4 - A4 - - - - - - - E5 - D5 - B4 - - - G4 - A4 - B4 - G5 - F#5 - - - E5 - D5 - E5 - - - - - - -' },
    { ins: 'slap', n: 'E2 E3 . E2 . E2 E3 . D2 D3 . D2 . D2 D3 . C2 C3 . C2 . C2 C3 . D2 D3 . D2 . D2 D3 .' },
    { ins: 'pluck', vol: .4, n: 'B4 . E5 . B4 . E5 . A4 . D5 . A4 . D5 .' },
    { drum: 1, n: 'k . h . s . h k . k h . s . h .' }] },
  chog2: { bpm: 148, ch: [
    { ins: 'sax', n: 'G4 . A#4 . C5 . D#5 - D5 . C5 . A#4 . G4 - F4 . G4 . A#4 . C5 - - - - - - - . . G4 . A#4 . C5 . D#5 - F5 . D#5 . D5 . C5 - A#4 . C5 . D5 . C5 - - - - - - - . .' },
    { ins: 'bass', n: 'C2 . E2 . G2 . A2 . A#2 . A2 . G2 . E2 . F2 . A2 . C3 . D3 . D#3 . D3 . C3 . A2 .' },
    { ins: 'epiano', vol: .35, n: '. . D#4 . . . D#4 . . . D#4 . . . D#4 .' },
    { drum: 1, vol: .6, n: 'k . h h s . h . k . h h s . h o' }] },
  cknux: { bpm: 96, ch: [
    { ins: 'slap', n: 'A1 . . A1 . . C2 . D2 . . D2 . . C2 . A1 . . A1 . . C2 . E2 . D2 . C2 . G1 .' },
    { ins: 'guitar', vol: .5, n: '. . A3 . . . . . . . D4 . . . C4 . . . A3 . . . . . E4 . D4 . C4 . . .' },
    { ins: 'brass', vol: .6, n: 'E5 - - - D5 - C5 - A4 - - - - - - - E5 - - - G5 - E5 - D5 - - - - - - -' },
    { drum: 1, n: 'k . . k s . . k . k . . s . . h' }] },
});

// ---------------- speed-family levels ----------------
const SON1 = { speed: 1, ball: 1, rings: 1, son1: 1, nolite: 1 }, SON2 = { speed: 1, ball: 1, rings: 1, spindash: 1, tales: 1, son2: 1, nolite: 1 }, SON3 = { speed: 1, ball: 1, rings: 1, spindash: 1, knux: 1 };
LEVELS.push(
  // ======== CARL THE HEDGECARL ========
  { id: 'son1a', camp: 'son1', tag: '1', name: 'GREEN HELL', theme: 'ghz', outfit: 'speedy', card: 'zone', rules: SON1, goal: 'sign', items: { '104,11': '1up' },
    build() {
      const b = LB(280);
      b.ground(0, 60).put(3, 11, '@').row(6, 10, '$$$$$$').put(12, 11, 'M').put(20, 11, 'z').fill(26, 27, 12, 12, '}').put(30, 11, 'Q').row(36, 10, '$$$$').put(40, 6, 'x').put(46, 11, 'c').put(52, 11, 's').plat(54, 60, 4).row(54, 3, '$$$$$$$');
      b.ground(65, 120).put(70, 11, 'M').put(75, 11, 'z').fill(80, 81, 11, 11, '^').fill(88, 89, 12, 12, '}').put(92, 11, 'Q').put(100, 11, 'c').put(104, 11, 'M').put(108, 11, 'C').row(110, 10, '$$$$$');
      b.ground(125, 180).put(130, 11, 's').plat(132, 140, 3).row(132, 2, '$$$$$').put(138, 2, 'X').put(135, 11, 'z').put(145, 7, 'x').fill(150, 151, 11, 11, '^').put(158, 11, 'c').fill(164, 165, 12, 12, '}').put(168, 11, 'Q').put(176, 11, 'C');
      b.ground(185, 279).put(190, 11, 'z').put(196, 11, 'z').put(200, 11, 'M').put(210, 6, 'x').put(220, 11, 'c').put(226, 11, 's').plat(228, 236, 4).row(228, 3, '$$$$$$$$$').fill(240, 242, 11, 11, '^').row(246, 10, '$$$$$').put(265, 11, 'E');
      return b;
    } },
  { id: 'son1b', camp: 'son1', tag: '2', name: 'GREEN HELL', theme: 'ghz', card: 'zone', rules: SON1, goal: 'sign',
    build() {
      const b = LB(260);
      b.ground(0, 50).put(3, 11, '@').row(6, 10, '$$$$$$$$').put(14, 11, 'M').put(22, 11, 'c').put(28, 6, 'x').fill(38, 39, 12, 12, '}').put(42, 11, 'Q');
      b.plat(54, 57, 9).plat(61, 64, 7).row(61, 6, '$$$$').ground(68, 130).put(72, 11, 'z').put(78, 11, 's').ground(80, 86, 6).row(80, 5, '$$$$$$$').put(84, 11, 'z').fill(90, 92, 11, 11, '^').put(96, 11, 'M').put(100, 11, 'C').put(106, 5, 'x').put(112, 11, 'c').fill(120, 121, 12, 12, '}').put(124, 11, 'Q');
      b.ground(135, 200).put(138, 11, 'z').put(142, 11, 'z').put(148, 11, 's').plat(150, 160, 3).row(150, 2, '$$$$$$$$$$$').fill(152, 156, 11, 11, '^').put(164, 11, 'C').put(170, 11, 'M').put(176, 6, 'x').put(182, 11, 'c').fill(190, 191, 12, 12, '}').put(194, 11, 'Q');
      b.ground(205, 259).put(210, 11, 'z').row(214, 10, '$$$$$$').put(220, 11, 'c').put(245, 11, 'E');
      return b;
    } },
  { id: 'son1d', camp: 'son1', tag: '1', name: 'MARBLE HELL', theme: 'marble', card: 'zone', rules: SON1, goal: 'sign',
    build() { // the slow one. There is lava. There are columns. Nobody likes this zone
      const b = LB(220);
      b.ground(0, 40).put(3, 11, '@').row(6, 10, '$$$$$$').put(12, 11, 'M').fill(18, 19, 9, 11, '#').put(24, 11, 'c').fill(30, 32, 11, 11, '^').put(36, 11, 'z');
      b.plat(43, 46, 10).plat(49, 52, 8).row(49, 7, '$$$$').plat(55, 58, 10).ground(61, 120).put(64, 11, 'M').fill(70, 71, 9, 11, '#').put(76, 11, 'C').put(80, 6, 'x').fill(86, 88, 11, 11, '^').put(94, 11, 'c').fill(100, 101, 12, 12, '}').put(108, 11, 'z');
      b.ground(124, 219).put(128, 11, 's').plat(130, 138, 4).row(130, 3, '$$$$$$$$$').fill(134, 136, 11, 11, '^').put(144, 11, 'M').put(150, 11, 'C').fill(156, 157, 9, 11, '#').put(162, 11, 'c').put(168, 6, 'x').fill(174, 176, 11, 11, '^').put(182, 11, 'z').row(186, 10, '$$$$$').put(205, 11, 'E');
      return b;
    } },
  { id: 'son1e', camp: 'son1', tag: '1', name: 'LABYRINTH', theme: 'laby', card: 'zone', rules: SON1, goal: 'sign', water: 5,
    build() { // underwater. In the real one you drown. Here the bong is a snorkel
      const b = LB(200);
      b.ground(0, 199, 12).fill(0, 14, 5, 5, '#').put(2, 4, '@').put(10, 4, 'M').row(4, 3, '$$$$$');
      b.put(18, 9, 'f').put(24, 11, 'v').fill(30, 34, 9, 11, '#').row(30, 8, '$$$$$').put(38, 8, 'j').put(46, 11, 'v').put(52, 10, 'f').put(58, 11, 'M').put(64, 11, 'C');
      b.fill(70, 100, 5, 6, '#').put(76, 9, 'j').put(82, 11, 'v').put(88, 10, 'f').row(80, 10, '$$$$$$').put(96, 8, 'j').put(104, 11, 'v').put(110, 11, 'C');
      b.put(116, 9, 'f').fill(122, 126, 9, 11, '#').put(130, 8, 'j').put(136, 11, 'v').put(142, 10, 'f').put(150, 11, 'M').put(158, 11, 'v').put(166, 8, 'j').put(174, 11, 'v').put(186, 11, 'E');
      return b;
    } },
  { id: 'son1c', camp: 'son1', tag: '1', name: 'FINAL', theme: 'death', card: 'zone', rules: SON1, goal: 'sign', boss: { id: 'robux', at: 40 },
    build() {
      const b = LB(70);
      b.ground(0, 69).put(3, 11, '@').row(6, 10, '$$$$$$$$$$').put(18, 11, 'M').put(24, 11, 'M').put(30, 11, 'C').row(32, 10, '$$$$$').put(64, 11, 'E');
      return b;
    } },
  // ======== HEDGECARL 2 ========
  { id: 'son2a', camp: 'son2', tag: '1', name: 'EMERALD HELL', theme: 'ehz', outfit: 'tails', card: 'zone', rules: SON2, goal: 'sign', signs: [[10, 12, 'v+B']], items: {"14,11":"bux10","96,11":"bux10","204,11":"star"},
    build() {
      const b = LB(260); // open meadow, a low hill, then a long loop run
      b.ground(0,119).put(3,11,'@').row(6,10,'$$$$$$$$$$$$').put(14,11,'M').put(28,11,'z');
      b.ground(42,56,10).row(43,9,'$$$$$$$$$$').plat(62,72,8).put(68,7,'M').put(86,11,'Q').put(96,11,'M').put(112,11,'C');
      b.ground(124,259).row(130,10,'$$$$$$$$$$$$').put(148,11,'z').put(160,11,'C').ground(174,190,10).row(176,9,'$$$$$$$$');
      b.plat(194,207,7).put(204,11,'M').put(222,11,'c').row(228,10,'$$$$$$$$').put(245,11,'E');
      return b;
    } },
  { id: 'son2b', camp: 'son2', tag: '1', name: 'CASINO NIGHT', theme: 'casino', card: 'zone', rules: SON2, goal: 'sign', items: {"20,11":"bux10","76,5":"1up","174,11":"bux10"},
    build() {
      const b = LB(240); // three bumper galleries with a safe floor
      b.ground(0,239).put(3,11,'@').row(6,10,'$$$$$$$$$$$$').put(20,11,'M');
      b.put(34,9,'*').put(46,7,'*').put(58,9,'*').plat(42,60,5).row(44,4,'$$$$$$$$$$$$');
      b.plat(66,86,6).put(76,5,'M').put(96,11,'C').put(104,8,'*').put(116,5,'*').put(128,8,'*');
      b.fill(104,148,1,2,'#').plat(120,144,4).row(122,3,'$$$$$$$$$$$$').put(154,11,'J').put(174,11,'M');
      b.put(184,9,'*').put(196,7,'*').put(208,9,'*').put(218,11,'C').put(228,11,'E');
      return b;
    } },
  { id: 'son2d', camp: 'son2', tag: '1', name: 'CHEMICAL HELL', theme: 'chem', card: 'zone', rules: SON2, goal: 'sign', items: {"14,11":"bux10","78,11":"bux10","178,9":"zap"},
    build() {
      const b = LB(260); // conveyors feed a covered pipe run and an overhead maintenance path
      b.ground(0,259).put(3,11,'@').row(6,10,'$$$$$$$$$$$$').put(14,11,'M').fill(26,42,12,12,'}');
      b.fill(48,104,7,8,'#').fill(66,66,9,11,'Z').row(70,10,'$$$$$$$$$$$$').put(78,11,'M').fill(88,100,12,12,'}');
      b.put(42,12,'s').plat(46,58,5).plat(62,76,3).row(64,2,'$$$$$$$$$$').plat(80,104,5).put(116,11,'C');
      b.fill(130,160,12,12,'}').put(148,11,'z').ground(166,190,10).put(178,9,'M').plat(194,214,8).put(206,7,'J');
      b.put(222,11,'C').put(232,11,'c').row(238,10,'$$$$$$').put(246,11,'E');
      return b;
    } },
  { id: 'son2e', camp: 'son2', tag: '1', name: 'METROPOLIS', theme: 'metro', card: 'zone', rules: SON2, goal: 'sign', items: {"16,11":"bux10","86,5":"zap","186,11":"bux10"},
    build() {
      const b = LB(240); // conveyor floor beneath elevated machine gantries
      b.ground(0,239).put(3,11,'@').row(6,10,'$$$$$$$$$$').put(16,11,'M').fill(28,62,12,12,'}').put(48,11,'c');
      b.plat(30,52,8).plat(56,74,6).plat(78,112,6).put(86,5,'M').row(90,5,'$$$$$$$$$$$$').put(98,3,'x');
      b.put(120,11,'C').fill(128,158,12,12,'{').put(140,11,'c').plat(124,146,9).plat(150,172,7).put(160,6,'J');
      b.put(178,11,'C').put(186,11,'M').fill(196,208,12,12,'}').put(220,11,'c').put(230,11,'E');
      return b;
    } },
  { id: 'son2c', camp: 'son2', tag: '3', name: 'DEATH EGG', theme: 'death', card: 'zone', rules: SON2, goal: 'sign', boss: { id: 'mecha', at: 30 },
    build() {
      const b = LB(60);
      b.ground(0, 59).put(3, 11, '@').row(6, 10, '$$$$$$$$$$').put(16, 11, 'M').put(22, 11, 'C').put(55, 11, 'E');
      return b;
    } },

);
