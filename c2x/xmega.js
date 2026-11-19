'use strict';
// ================= BONUS CARTS, robot family: MEGA CARL + MEGA CARL X =================
// rules.mega: spikes kill outright; D blocks appear in turn. rules.mx adds the dash and wall kicks; rules.ice is
// CC PENGUIN. Weapon menus, boss selectors and armor upgrades belong to the robot expansion wave.

// appearing blocks: each chain is numbered left to right, low to high; block k is there for 120 frames starting at 60k
function yokuOn(tx, ty) {
  if (!LV.yk) {
    const all = []; for (let y = 0; y < LV.h; y++) for (let x = 0; x < LV.w; x++) if (LV.g[y][x] === 'D') all.push([x, y, x + 2 * (LV.h - y)]);
    all.sort((a, b) => a[2] - b[2]); LV.yk = {};
    let grp = [];
    const flush = () => { const keys = [...new Set(grp.map(b => b[2]))]; for (const b of grp) LV.yk[b[0] + ',' + b[1]] = [keys.indexOf(b[2]), 60 * (keys.length + 1)]; grp = []; };
    for (const b of all) { if (grp.length && b[2] - grp[grp.length - 1][2] > 8) flush(); grp.push(b); } flush();
  }
  const [k, per] = LV.yk[tx + ',' + ty] || [0, 180];
  return ((frame - 60 * k) % per + per) % per < 120;
}

// ---------------- rules.mx: dash (down+jump), wall kicks, the charged BIG BONG ----------------
function mxPre(dir) {
  if (!(PL.on && held.down && pressed.b) || swimming()) return;
  PL.dash = 22; if (dir) PL.face = dir; sfx('switch'); FX.push({ k: 'puff', x: PL.x + 5 - PL.face * 6, y: PL.y + PL.h - 4, t: 12 });
  if (!RUN.saidXDash) { RUN.saidXDash = 1; quip('DASH. NORMAL.'); }
}
// the charge shot: hold A (a tap still throws the bong), let go at full and a BIG BONG goes through everything in a line
const MX_CHARGE = 45;
function mxCharge() {
  const big = LV.big || (LV.big = []);
  if (held.a && !PL.hang) { if (++PL.charge === MX_CHARGE) sfx('alert'); if (PL.charge > 15 && frame % 3 === 0) { const a = Math.random() * 6.28; FX.push({ k: 'spark', x: PL.x + 5 + Math.cos(a) * 18, y: PL.y + 10 + Math.sin(a) * 18, vx: -Math.cos(a) * 1.5, vy: -Math.sin(a) * 1.5, t: 10 }); } }
  else { if (PL.charge >= MX_CHARGE) { big.push({ x: PL.x + 5 + PL.face * 10, y: PL.y + 8, vx: PL.face * 5.5, t: 0, hits: new Set() }); sfx('crash'); post.shake = 2;
      if (!RUN.saidBig) { RUN.saidBig = 1; quip('BIG BONG.'); } } PL.charge = 0; }
  for (const s of big) {
    s.x += s.vx; s.t++; const box = { x: s.x - 10, y: s.y - 9, w: 20, h: 18 };
    if (s.t > 70 || boxHit(box.x + 6, box.y + 5, 8, 8, solidAt)) { s.dead = 1; FX.push({ k: 'puff', x: s.x, y: s.y, t: 16 }); continue; }
    for (const e of ENTS) if (e.foe && !e.dead && !s.hits.has(e) && overlap(box, e)) { s.hits.add(e); hitFoe(e, 3, 'bong'); }
    if (BOSS && BOSS.hitbox && !s.hits.has(BOSS) && overlap(box, BOSS.hitbox())) { s.hits.add(BOSS); for (let i = 0; i < 3 && !BOSS.dying; i++) BOSS.hit(s); }
    for (const sh of SHOTS) if (sh.bongable && overlap(box, sh)) { sh.dead = 1; FX.push({ k: 'puff', x: sh.x, y: sh.y, t: 16 }); }
    for (let ty = Math.floor(box.y / TS); ty <= Math.floor((box.y + box.h) / TS); ty++) for (let tx = Math.floor(box.x / TS); tx <= Math.floor((box.x + box.w) / TS); tx++) if (tileAt(tx, ty) === 'W') burnTile(tx, ty);
  }
  LV.big = big.filter(s => !s.dead);
}
function drawBigBong() {
  for (const s of LV.big || []) { const x = s.x - camX, y = s.y - camY;
    for (let i = 1; i < 4; i++) circF(x - s.vx * i * 2, y, 8 - i * 2, hex('#2449db'));
    circF(x, y, 9, hex((frame & 2) ? '#ffdb24' : '#6dffff')); circF(x, y, 5, WHITE); }
}
function mxPost(dir) {
  mxCharge();
  if (PL.dash > 0 && !PL.on) { PL.dash = 0; PL.dashJ = 1; } // dashed off a ledge: keep the speed
  if (PL.dash > 0 && frame % 3 === 0) FX.push({ k: 'puff', x: PL.x + 5 - PL.face * 6, y: PL.y + PL.h - 4, t: 10 });
  for (const e of ENTS) if (e.kind === 'capsule' && !e.used && overlap(PL, e)) drLite(e);
  PL.wall = 0;
  if (PL.on || PL.hang || PL.rope || swimming()) return;
  const side = d => solidAt(Math.floor((d > 0 ? PL.x + PL.w + 1 : PL.x - 1) / TS), Math.floor((PL.y + PL.h / 2) / TS));
  if (pressed.b) {
    const wd = dir && side(dir) ? dir : side(1) ? 1 : side(-1) ? -1 : 0;
    if (wd) { PL.vy = -5.4; PL.vx = -wd * 2; PL.kick = 5; PL.face = -wd; PL.jbuf = 0; PL.jumped = 1; sfx('jump');
      FX.push({ k: 'spark', x: PL.x + 5 + wd * 7, y: PL.y + PL.h - 6, vx: 0, vy: 0, t: 8 });
      if (!RUN.saidKick) { RUN.saidKick = 1; quip('WALLS ARE FLOORS NOW.'); } return; }
  }
  if (dir && side(dir) && PL.vy > 0 && !PL.kick) { PL.vy = Math.min(PL.vy, 1.2); PL.wall = dir; PL.face = dir; if (frame % 5 === 0) FX.push({ k: 'puff', x: PL.x + 5 + dir * 7, y: PL.y + PL.h - 4, t: 8 }); }
}
// DR. LITE's capsule: a recorded message. It's very long. Carl skips it. It was two sentences
function drLite(e) {
  e.used = 1; e.holo = 1; sfx('get');
  run(async () => {
    quip('CARL. I AM DR. LITE.', e, 70); await wait(60);
    quip('THIS IS A RECORDED MESSAGE. IT IS VERY LONG.', e, 90); await wait(70);
    quip('SKIP.', PL, 50); await wait(50);
    quip('...DOWN AND JUMP TO DASH.', e, 80); await wait(70);
    quip('JUMP AT A WALL TO KICK OFF IT.', e, 80); await wait(80);
    quip('THAT WAS THE WHOLE MESSAGE.', e, 80); await wait(80); e.holo = 0;
  });
}
BONUS_ENTS.U = (wx, wy) => ({ kind: 'capsule', x: wx - 4, y: wy - 24, w: 24, h: 40,
  draw(e, sx, sy) { draw(XS.capsule[e.used ? 1 : 0], sx, sy, XP.bn); if (e.holo && (frame & 3)) draw(XS.drlite, sx + 4, sy + 2, XP.bn); } });

// ---------------- robot-family art ----------------
// METTAUDIT: a hard hat that audits you. Hides under it. Can't be hurt while hiding
XS.mett = [
  outline(spr(16, 14, g => { g.e(8, 9, 7.5, 5, 10); g.r(0, 9, 16, 3, 10); g.r(0, 11, 16, 1, 13); g.r(7, 5, 2, 2, 3); }), 15),
  outline(spr(16, 14, g => { g.e(8, 5, 7.5, 5, 10); g.r(0, 5, 16, 2, 10); g.r(3, 7, 10, 5, 5); g.r(5, 8, 2, 2, 3); g.r(10, 8, 2, 2, 3); g.p(6, 9, 15); g.p(11, 9, 15); g.r(2, 12, 5, 2, 13); g.r(9, 12, 5, 2, 13); }), 15)];
// TELLER: a flying TV that wants to talk about your account
XS.teller = [0, 1].map(f => outline(spr(14, 14, g => { g.r(2, 3, 10, 9, 11); g.r(2, 3, 10, 2, 12); g.e(7, 8, 3, 3, 3); g.e(7, 8, 1.5, 1.5, 8); g.r(6, 1, 2, 2, 12); g.r(f ? 1 : 3, 0, f ? 12 : 8, 1, 12); }), 15));
// STAPLE MAN: a robot master. The robot is a stapler. The master is also a stapler
XS.stapler = [0, 1].map(f => outline(spr(28, 26, g => {
  g.r(8, 12, 12, 9, 8); g.r(9, 13, 10, 3, 9); g.r(4, 2, 20, 6, 12); g.r(4, 8, 20, 3, 11); g.r(20, 4, 3, 2, 4); g.r(13, 4, 3, 2, 3); g.p(14, 5, 15);
  if (f) { g.r(3, 6, 4, 7, 8); g.r(21, 6, 4, 7, 8); g.r(9, 19, 4, 4, 8); g.r(15, 18, 4, 4, 8); g.r(8, 22, 6, 2, 9); g.r(15, 21, 6, 2, 9); }
  else { g.r(4, 13, 4, 6, 8); g.r(20, 13, 4, 6, 8); g.r(9, 21, 4, 3, 8); g.r(15, 21, 4, 3, 8); g.r(8, 24, 6, 2, 9); g.r(15, 24, 6, 2, 9); }
}), 15));
XS.staple = outline(spr(6, 6, g => { g.r(0, 0, 6, 2, 11); g.r(0, 0, 2, 6, 11); g.r(4, 0, 2, 6, 11); }), 15);
// MEGA CARL X: SIGNA (bald, a cape, a pen the size of a sword), his contracts, DR. LITE and his capsule
XS.signa = [0, 1, 2].map(f => outline(spr(40, 42, g => {
  // cape
  g.each((x, y) => y > 12 && y < 40 && x > 4 && x < 20 + (y - 12) * .1 && x > 12 - (y - 12) * .3 ? 7 : 0);
  // legs, shoes
  if (f === 1) { g.r(10, 31, 4, 8, 2); g.r(18, 30, 4, 8, 2); g.r(8, 39, 6, 2, 1); g.r(19, 38, 6, 2, 1); }
  else { g.r(12, 31, 4, 9, 2); g.r(17, 31, 4, 9, 2); g.r(11, 40, 6, 2, 1); g.r(17, 40, 6, 2, 1); }
  // suit, shirt, tie, big grey shoulders
  g.r(11, 14, 11, 17, 1); g.r(15, 14, 3, 3, 3); g.r(16, 15, 1, 9, 4); g.p(16, 24, 4);
  g.e(10, 15, 3.5, 2.5, 11); g.e(23, 15, 3.5, 2.5, 11); g.r(8, 16, 4, 1, 12); g.r(21, 16, 4, 1, 12);
  // head: bald, the shine, two marks down from the eyes, a frown
  g.e(16, 7, 5, 6.2, 5); g.p(14, 3, 3); g.p(13, 4, 3); g.r(17, 5, 3, 1, 1); g.p(19, 6, 1); g.line(18, 8, 18, 11, 7); g.line(20, 8, 20, 11, 7); g.r(17, 11, 3, 1, 12);
  // the arms and the pen
  if (f === 1) { g.line(22, 18, 28, 20, 1); g.r(27, 19, 13, 3, 10); g.r(27, 19, 3, 3, 12); g.p(39, 20, 1); g.r(31, 19, 1, 3, 11); }
  else if (f === 2) { g.line(10, 16, 6, 6, 1); g.line(22, 16, 26, 6, 1); g.r(25, 0, 3, 7, 10); g.r(25, 5, 3, 2, 12); }
  else { g.line(22, 17, 24, 27, 1); g.r(23, 22, 3, 14, 10); g.r(23, 22, 3, 3, 12); g.p(24, 36, 1); g.line(11, 17, 9, 27, 1); }
}), 15));
XS.contract = outline(spr(8, 10, g => { g.r(0, 0, 8, 10, 3); for (const y of [2, 4]) g.r(1, y, 6, 1, 12); g.line(1, 7, 3, 9, 4); g.line(3, 7, 1, 9, 4); g.r(4, 8, 3, 1, 1); }), 15);
XS.capsule = [0, 1].map(f => outline(spr(24, 40, g => {
  g.r(2, 34, 20, 6, 12); g.r(0, 36, 24, 4, 11); g.r(4, 30, 16, 4, 11);
  g.e(12, 18, 10, 14, f ? 0 : 9); if (f) g.each((x, y) => ((x - 12) / 10) ** 2 + ((y - 18) / 14) ** 2 <= 1 && ((x - 12) / 8) ** 2 + ((y - 18) / 12) ** 2 > 1 ? 9 : 0);
  g.r(10, 2, 4, 3, 11); g.p(11, 1, 10); if (!f) for (let y = 8; y < 30; y += 4) g.r(6, y, 2, 1, 3);
}), 15));
XS.drlite = outline(spr(16, 28, g => { // a hologram of a kind old man with a lot to say
  g.r(3, 10, 10, 16, 3); g.r(7, 10, 2, 14, 9); g.e(8, 6, 4, 4.5, 9); g.r(4, 1, 8, 2, 3); g.r(3, 2, 2, 4, 3); g.r(11, 2, 2, 4, 3); g.r(5, 9, 6, 2, 3); g.p(6, 6, 8); g.p(10, 6, 8);
}), 15);

// ---------------- robot-family foes ----------------
Object.assign(FOES, {
  m: { kind: 'mett', w: 14, h: 12, hp: 1, guard: e => !e.peek,
    ai(e) { e.dir = Math.sign(PL.x - e.x) || 1; const ph = e.t % 150; e.peek = ph > 100;
      if (ph === 115 && Math.abs(PL.x - e.x) < 200) { for (const vy of [-.7, 0, .7]) SHOTS.push({ x: e.x + 4, y: e.y + 3, w: 6, h: 6, vx: e.dir * 1.8, vy, t: 150, bongable: 1, burn: 1, spr: XS.pellet, P: XP.bf }); sfx('tick'); } },
    draw: (e, sx, sy, f, fl, tn) => draw(XS.mett[e.peek ? 1 : 0], sx - 1, sy - 2, XP.bn, fl, tn) },
  l: { kind: 'teller', w: 12, h: 12, hp: 1,
    ai(e) { if (Math.abs(PL.x - e.x) > 220) return; const dx = PL.x - e.x, dy = PL.y + 4 - e.y, d = Math.hypot(dx, dy) || 1; e.x += dx / d * .5; e.y += dy / d * .5; e.dir = Math.sign(dx) || 1; },
    draw: (e, sx, sy, f, fl, tn) => draw(XS.teller[(e.t >> 2) & 1], sx - 1, sy - 1, XP.bn, fl, tn) },
});

// ---------------- robot-family bosses ----------------
Object.assign(BOSSES, {
  // MEGA CARL: STAPLE MAN. Hops, fires three staples at the top of the hop, slides
  staple() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'STAPLE MAN', hp: 14, max: 14, x: x0 + 14 * TS, y: floor - 26, w: 20, h: 26, dir: -1, t: 0, flash: 0, vy: 0, vx: 0, st: 'stand',
      hitbox() { return this.dying ? none : { x: this.x + 2, y: this.y + 2, w: 16, h: 24 }; },
      hit() { this.hp--; bossHitFlash(this); if (this.hp === 7) quip('I HOLD THINGS TOGETHER.', this); if (this.hp <= 0) bossDown(this, async () => { quip('UNSTAPLED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w, s = this.st;
        if (s === 'stand') { this.dir = PL.x < this.x + 10 ? -1 : 1;
          if (this.t > (this.hp > 7 ? 50 : 30)) { this.t = 0; this.st = Math.random() < .35 ? 'slide' : 'hop'; if (this.st === 'hop') { this.vy = -7; this.vx = clamp((PL.x - this.x) / 50, -2.4, 2.4); this.shot = 0; } else this.vx = this.dir * 5; } }
        else if (s === 'hop') { this.vy += .3; this.y += this.vy; this.x = clamp(this.x + this.vx, L, R);
          if (!this.shot && this.vy > -1) { this.shot = 1; const base = Math.atan2(PL.y + 10 - this.y - 10, PL.x + 5 - this.x - 10);
            for (const a of [-.35, 0, .35]) SHOTS.push({ x: this.x + 7, y: this.y + 8, w: 6, h: 6, vx: Math.cos(base + a) * 2.6, vy: Math.sin(base + a) * 2.6, t: 200, bongable: 1, spr: XS.staple, P: XP.bn }); sfx('tick'); }
          if (this.y >= floor - this.h) { this.y = floor - this.h; this.vy = 0; this.st = 'stand'; this.t = 0; sfx('land'); } }
        else if (s === 'slide') { this.x += this.vx; if (this.t % 4 === 0) FX.push({ k: 'puff', x: this.x + 10, y: floor - 4, t: 12 }); if (this.x <= L || this.x >= R || this.t > 50) { this.x = clamp(this.x, L, R); this.st = 'stand'; this.t = 0; } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.stapler[this.st === 'hop' ? 1 : 0], this.x - 4 - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  // MEGA CARL X: SIGNA. Dashes with a pen the size of a sword, leaps to a wall, throws contracts
  signa() {
    const x0 = ARENA.x0, floor = 12 * TS, L = x0 + TS, R = x0 + 19 * TS - 20;
    const B = { name: 'SIGNA', hp: 16, max: 16, x: x0 + 14 * TS, y: floor - 38, w: 20, h: 38, dir: -1, t: 0, flash: 0, vx: 0, vy: 0, st: 'stand',
      hitbox() { return this.dying ? none : { x: this.x, y: this.y, w: 20, h: 38 }; },
      hit() { this.hp--; bossHitFlash(this);
        if (this.hp === 12) quip('SIGN HERE, CARL.', this); if (this.hp === 8) quip('INITIAL HERE. AND HERE. AND HERE.', this); if (this.hp === 4) quip('YOU DID NOT READ THE TERMS.', this);
        if (this.hp <= 0) { quip('THE TERMS SAID I WIN.', this, 90); bossDown(this, async () => { quip('NOBODY READS THE TERMS.'); openArena(); }); } },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const s = this.st;
        if (s === 'stand') { this.dir = PL.x < this.x + 10 ? -1 : 1;
          if (this.t > (this.hp > 8 ? 45 : 28)) { this.t = 0;
            if (Math.random() < .4) { this.st = 'dash'; this.vx = this.dir * 5.5; sfx('switch'); }
            else { this.st = 'leap'; this.tx = Math.abs(PL.x - L) > Math.abs(PL.x - R) ? L : R; this.vx = (this.tx - this.x) / 34; this.vy = -7; } } }
        else if (s === 'dash') { this.x = clamp(this.x + this.vx, L, R); if (this.t % 3 === 0) FX.push({ k: 'puff', x: this.x + 10, y: floor - 4, t: 12 });
          if (this.x <= L || this.x >= R || this.t > 50) { this.st = 'stand'; this.t = 0; } }
        else if (s === 'leap') { this.vy += .3; this.y += this.vy; this.x = clamp(this.x + this.vx, L, R);
          if (this.x === this.tx) { this.st = 'cling'; this.t = 0; this.vy = 0; this.dir = this.x === L ? 1 : -1; sfx('land'); }
          else if (this.y >= floor - this.h) { this.y = floor - this.h; this.st = 'stand'; this.t = 0; } }
        else if (s === 'cling') {
          if (this.t === 24) { const base = Math.atan2(PL.y + 10 - this.y - 12, PL.x + 5 - this.x - 10);
            for (const a of [-.3, 0, .3]) SHOTS.push({ x: this.x + 6, y: this.y + 10, w: 8, h: 10, vx: Math.cos(base + a) * 2.4, vy: Math.sin(base + a) * 2.4, t: 200, bongable: 1, spr: XS.contract, P: XP.bn }); sfx('tick'); }
          if (this.t > 44) { this.st = 'pounce'; this.t = 0; this.vx = clamp((PL.x - this.x) / 36, -4, 4); this.vy = -3; } }
        else if (s === 'pounce') { this.vy += .3; this.y += this.vy; this.x = clamp(this.x + this.vx, L, R);
          if (this.y >= floor - this.h) { this.y = floor - this.h; this.st = 'stand'; this.t = 0; sfx('land'); post.shake = 2; } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { const f = this.st === 'dash' ? 1 : this.st === 'stand' ? 0 : 2; draw(XS.signa[f], this.x - 8 - camX, this.y - 2 - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
});

// ---------------- robot-family outfits ----------------
OUTFITS.push(
  { id: 'megasuit', name: 'MEGA SUIT', blurb: 'BLUE. JUST BLUE.', c: { 5: '#4970ff', 6: '#92b6ff', 10: '#2449db', 11: '#12248f', 13: '#4970ff', 15: '#4970ff' }, acc: 'helmet', camp: 'mega' },
  { id: 'proto', name: 'PROTO CARL', blurb: 'WHISTLES ON ENTRY', c: { 5: '#db2424', 6: '#ff6d6d', 10: '#db2424', 13: '#6d6d6d', 15: '#db2424' }, acc: 'helmet', camp: 'mega', clear: 1 },
  { id: 'xsuit', name: 'X ARMOR', blurb: 'BLUE. BUT LATER.', c: { 5: '#2449db', 6: '#49b6ff', 10: '#12248f', 11: '#0a1249', 13: '#49b6ff', 15: '#2449db' }, acc: 'helmet', camp: 'mx' },
  { id: 'zero', name: 'ZERO CARL', blurb: 'THE HAIR IS IMPLIED.', c: { 5: '#db2424', 6: '#ff6d6d', 10: '#920000', 11: '#4f0000', 13: '#ffdb24', 15: '#db2424' }, acc: 'helmet', camp: 'mx', clear: 1 },
);

// ---------------- robot-family music ----------------
Object.assign(TRACKS, {
  cmx: { bpm: 168, ch: [ // the guitar is a square wave. It is trying very hard
    { ins: 'lead', n: 'A4 . C5 . E5 . A5 - G5 . E5 . D5 . E5 - - - C5 . D5 . E5 . G5 - A5 . G5 . E5 . D5 - - - A4 . C5 . E5 . A5 - B5 . A5 . G5 . E5 - - - F5 . E5 . D5 . C5 - D5 . E5 - - - - - . .' },
    { ins: 'bass', n: 'A1 A2 A1 A2 A1 A2 G1 G2 F1 F2 F1 F2 G1 G2 G1 G2 A1 A2 A1 A2 A1 A2 G1 G2 F1 F2 G1 G2 E1 E2 E1 E2' },
    { drum: 1, vol: .55, n: 'k . h k s . h . k k h . s . h s' }] },
  cmega: { bpm: 150, ch: [
    { ins: 'lead', n: 'E5 . D5 . B4 . A4 . B4 - - . G4 . A4 . B4 . D5 . E5 . F#5 . E5 - D5 . B4 - - - E5 . D5 . B4 . A4 . B4 - - . D5 . E5 . G5 - F#5 . E5 . D5 . E5 - - - - - . .' },
    { ins: 'bass', n: 'E2 E3 E2 E3 E2 E3 E2 E3 C2 C3 C2 C3 C2 C3 C2 C3 D2 D3 D2 D3 D2 D3 D2 D3 B1 B2 B1 B2 B1 B2 B1 B2' },
    { drum: 1, vol: .5, n: 'k . h . s . h . k k h . s . h h' }] },
});

// ---------------- robot-family levels ----------------
const MEGA = { mega: 1 }, MX = { mega: 1, mx: 1 }, MXICE = { mega: 1, mx: 1, ice: 1 };
LEVELS.push(
  // ======== MEGA CARL ========
  { id: 'mega1', camp: 'mega', tag: '1', name: 'MEMO MAN', theme: 'mega1', outfit: 'megasuit', card: 'ready', rules: MEGA, goal: 'door',
    build() {
      const b = LB(180);
      b.ground(0, 30).put(2, 11, '@').put(12, 11, 'm').put(20, 7, 'l').put(26, 11, 'm');
      b.ground(34, 60).fill(38, 39, 9, 11, '#').put(44, 11, 'm').fill(48, 49, 11, 11, '^').put(54, 6, 'l').put(58, 11, 'C');
      b.put(63, 10, 'D').put(66, 9, 'D').put(69, 10, 'D').put(72, 9, 'D').put(66, 6, 'X');
      b.ground(75, 110).put(80, 11, 'm').fill(84, 85, 9, 11, '#').row(84, 7, '$$').put(90, 6, 'l').fill(94, 95, 11, 11, '^').put(100, 11, 'm').put(106, 11, 'C');
      b.put(113, 9, 'D').put(116, 8, 'D').put(119, 7, 'D').put(122, 8, 'D').put(125, 9, 'D').row(118, 5, '$$$');
      b.ground(128, 179).put(132, 11, 'm').put(138, 6, 'l').fill(142, 143, 11, 11, '^').put(150, 11, 'm').put(154, 11, 'C').fill(158, 159, 9, 11, '#').put(170, 11, 'E');
      return b;
    } },
  { id: 'mega2', camp: 'mega', tag: '2', name: 'FAX MAN', theme: 'megaf', card: 'ready', rules: MEGA, goal: 'door',
    build() { // a floor of spikes, and blocks that take turns
      const b = LB(190);
      b.ground(0, 40).put(2, 11, '@').put(10, 11, 'm').fill(16, 17, 9, 11, '#').put(22, 6, 'l').put(28, 11, 'm').fill(32, 33, 11, 11, '^').put(38, 11, 'C');
      b.ground(41, 70).fill(41, 70, 12, 12, '^'); for (const [x, y] of [[43, 10], [46, 9], [49, 8], [52, 9], [55, 10], [58, 9], [61, 8], [64, 9], [67, 10]]) b.put(x, y, 'D');
      b.ground(71, 110).put(76, 11, 'm').put(80, 6, 'l').fill(84, 85, 10, 11, '#').row(84, 9, '$$').put(90, 11, 'm').fill(94, 95, 11, 11, '^').put(100, 11, 'C').put(104, 11, 'm');
      b.ground(111, 150).fill(111, 150, 12, 12, '^').plat(113, 115, 9).plat(119, 121, 8).plat(125, 127, 9).plat(131, 133, 8).plat(137, 139, 9).plat(143, 145, 9).put(128, 4, 'l');
      b.ground(151, 189).put(156, 11, 'm').put(164, 11, 'C').put(178, 11, 'E');
      return b;
    } },
  { id: 'mega3', camp: 'mega', tag: '3', name: 'PAPER MAN', theme: 'megap', card: 'ready', rules: MEGA, goal: 'door',
    build() { // up the blocks, along the top
      const b = LB(150);
      b.ground(0, 36).put(2, 11, '@').put(10, 11, 'm').put(16, 6, 'x').put(22, 11, 'm').fill(26, 27, 10, 11, '#').fill(28, 29, 8, 11, '#').fill(30, 31, 6, 11, '#').row(30, 5, '$$').put(34, 11, 'C');
      b.ground(37, 62).put(40, 11, 'm').put(46, 6, 'l').fill(50, 51, 11, 11, '^').put(56, 11, 'm');
      b.put(63, 10, 'D').put(65, 8, 'D').put(63, 6, 'D').put(65, 4, 'D');
      b.ground(67, 100, 5).put(72, 4, 'm').put(80, 1, 'l').put(86, 4, 'C').put(92, 4, 'm');
      b.ground(101, 149).put(106, 11, 'm').fill(112, 113, 11, 11, '^').put(120, 6, 'x').put(126, 11, 'm').put(132, 11, 'C').put(145, 11, 'E');
      return b;
    } },
  { id: 'mega4', camp: 'mega', tag: '4', name: 'WILEE 1', theme: 'wilee', card: 'ready', rules: MEGA, goal: 'door',
    build() { // the castle. It has his face on it. Very humble
      const b = LB(180);
      b.ground(0, 30).put(2, 11, '@').put(10, 11, 'm').put(16, 6, 'l').fill(20, 21, 11, 11, '^').put(26, 11, 'm');
      b.ground(31, 60).fill(31, 60, 12, 12, '^').plat(33, 35, 10).put(38, 9, 'D').put(41, 8, 'D').put(44, 9, 'D').plat(47, 49, 10).put(52, 9, 'D').put(55, 10, 'D').plat(57, 59, 10);
      b.ground(61, 100).put(64, 11, 'C').put(68, 11, 'm').fill(72, 73, 9, 11, '#').put(78, 6, 'l').put(84, 11, 'm').fill(88, 89, 11, 11, '^').put(94, 6, 'l').put(98, 11, 'm');
      b.ground(101, 140).fill(101, 140, 12, 12, '^').plat(103, 105, 10).plat(109, 111, 9).plat(115, 117, 10).put(120, 9, 'D').put(123, 8, 'D').put(126, 9, 'D').plat(129, 131, 10).plat(135, 137, 10);
      b.ground(141, 179).put(144, 11, 'C').put(150, 11, 'm').put(156, 6, 'l').put(170, 11, 'E');
      return b;
    } },
  { id: 'mega5', camp: 'mega', tag: '5', name: 'WILEE 2', theme: 'wilee', card: 'ready', rules: MEGA, goal: 'door', boss: { id: 'staple', at: 30 },
    build() {
      const b = LB(60);
      b.ground(0, 59).put(3, 11, '@').put(12, 11, '+').row(16, 10, '$$$$').put(55, 11, 'E');
      return b;
    } },
  // ======== MEGA CARL X ========
  { id: 'mx1', camp: 'mx', tag: '1', name: 'CENTRAL HALLWAY', theme: 'mxhw', outfit: 'xsuit', card: 'ready', rules: MX, goal: 'door',
    build() { // the capsule, a wall, a gap you dash over, a wall you climb
      const b = LB(170);
      b.ground(0, 44).put(2, 11, '@').put(7, 11, 'U').put(16, 11, 'm').put(22, 6, 'l').fill(28, 29, 6, 11, '#').put(34, 11, 'm').put(40, 11, 'C');
      b.ground(51, 80).put(56, 11, 'm').put(62, 6, 'l').fill(66, 67, 7, 11, '#').put(67, 3, 'X').put(74, 11, 'm');
      b.ground(81, 104, 5).put(86, 4, 'm').put(94, 0, 'l').put(100, 4, 'C');
      b.ground(110, 120, 5).put(115, 4, 'm');
      b.ground(121, 169).put(128, 11, 'm').put(134, 6, 'l').fill(140, 141, 11, 11, '^').put(148, 11, 'm').put(160, 11, 'E');
      return b;
    } },
  { id: 'mx2', camp: 'mx', tag: '2', name: 'CC PENGUIN', theme: 'mxice', card: 'ready', rules: MXICE, goal: 'door',
    build() { // ice. You will slide. Everyone on the thread will see
      const b = LB(170);
      b.ground(0, 40).put(2, 11, '@').put(12, 11, 'm').put(20, 6, 'l').fill(26, 27, 8, 11, '#').put(33, 11, 'm').put(38, 11, 'C');
      b.ground(46, 90).put(52, 11, 'm').fill(58, 59, 11, 11, '^').put(64, 6, 'l').fill(70, 71, 5, 11, '#').put(78, 11, 'm').put(86, 11, 'C');
      b.col(95, 6, 13).col(96, 6, 13).col(101, 4, 13).col(102, 4, 13).col(107, 6, 13).col(108, 6, 13);
      b.ground(113, 169).put(118, 11, 'm').put(124, 6, 'l').fill(130, 131, 7, 11, '#').put(140, 11, 'm').put(146, 11, 'C').fill(150, 151, 11, 11, '^').put(162, 11, 'E');
      return b;
    } },
  { id: 'mx3', camp: 'mx', tag: '3', name: 'SPARK MANAGER', theme: 'mxspark', card: 'ready', rules: MX, goal: 'door',
    build() { // the power's on a schedule. So are the blocks
      const b = LB(170);
      b.ground(0, 36).put(2, 11, '@').put(10, 11, 'm').put(16, 6, 'l').fill(22, 23, 6, 11, '#').put(28, 11, 'm').put(34, 11, 'C');
      b.ground(37, 62).fill(37, 62, 12, 12, '^'); for (const [x, y] of [[39, 10], [42, 9], [45, 8], [48, 9], [51, 10], [54, 9], [57, 8], [60, 9]]) b.put(x, y, 'D');
      b.ground(63, 100).put(68, 11, 'm').put(74, 6, 'l').fill(80, 81, 4, 11, '#').fill(86, 87, 4, 11, '#').put(92, 11, 'm').put(98, 11, 'C');
      b.ground(108, 169).put(114, 11, 'm').put(120, 6, 'l').fill(126, 127, 11, 11, '^').put(134, 11, 'm').put(140, 11, 'C').put(160, 11, 'E');
      return b;
    } },
  { id: 'mx4', camp: 'mx', tag: '4', name: 'STORM EMAIL', theme: 'mxsky', card: 'ready', rules: MX, goal: 'door',
    build() { // the airship. Reply-all is on
      const b = LB(180);
      b.ground(0, 30).put(2, 11, '@').put(10, 11, 'm').put(18, 6, 'l').put(24, 11, 'm').put(28, 11, 'C');
      b.col(36, 8, 13).col(37, 8, 13).col(43, 8, 13).col(44, 8, 13).put(40, 4, 'l');
      b.ground(50, 80).put(54, 11, 'm').fill(60, 61, 6, 11, '#').put(66, 6, 'l').put(72, 11, 'm').put(78, 11, 'C');
      b.col(82, 5, 13).col(86, 3, 13).col(87, 3, 13).ground(88, 110, 3).put(94, 2, 'm').put(102, 0, 'l');
      b.ground(117, 179).put(122, 11, 'm').put(128, 6, 'l').fill(134, 135, 11, 11, '^').put(142, 11, 'm').put(148, 11, 'C').put(170, 11, 'E');
      return b;
    } },
  { id: 'mx5', camp: 'mx', tag: '5', name: 'SIGNA FORTRESS', theme: 'mxsig', card: 'ready', rules: MX, goal: 'door', boss: { id: 'signa', at: 30 },
    build() {
      const b = LB(60);
      b.ground(0, 59).put(3, 11, '@').put(12, 11, '+').row(16, 10, '$$$$').put(55, 11, 'E');
      return b;
    } },
);
