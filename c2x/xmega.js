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
const MEGA = { mega: 1, nolite: 1 }, MX = { mega: 1, mx: 1, nolite: 1 }, MXICE = { mega: 1, mx: 1, ice: 1, nolite: 1 };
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

// ================= the robot body, the arsenal, ladders, the six masters, stage select =================
// C2X_FEEL_AUDIT.md §3: no momentum (MM1 walks 1.375 px/f and stops dead), letting go of jump stops the climb,
// A shoots a straight pellet (three on screen), C switches weapons, beating a master gives you its weapon.
const RB = { walk: 1.375, xwalk: 1.5, dash: 3.5, jump: 5.3, /* MM1 is 4.87 (2.8 tiles); these stages are built on 3-tile walls */ xjump: 5.45, grav: .25, fall: 7 };
function robotRun(dir) {
  if (PL.stun > 0) { PL.stun--; PL.vx = 0; return; } // PINNED: Toner Man's landing
  if (dir) PL.face = dir;
  PL.vx = dir * (PL.dashJ ? RB.dash : RULES.mx ? RB.xwalk : RB.walk);
}
function robotGrav() {
  if (!held.b && PL.vy < 0 && !PL.sprung && !(PL.kick > 0)) PL.vy = 0; // let go: the climb stops right there
  PL.vy = Math.min(PL.vy + RB.grav, RB.fall);
}

// ---- the arsenal. Each master's weapon is the next master's weak spot, all the way round ----
const WEAPONS = [
  { id: 'buster', name: 'C. BUSTER', col: '#6dffff', cost: 0, max: 3 },
  { id: 'memo', name: 'STICKY NOTE', col: '#ffdb24', cost: 1, max: 2 },   // lobbed: over walls, onto heads
  { id: 'fax', name: 'FAX BEAM', col: '#ff9224', cost: 2, max: 1 },      // goes through everything in a line
  { id: 'paper', name: 'PAPER PLANE', col: '#ffffff', cost: 1, max: 3 },  // three at once
  { id: 'staple', name: 'STAPLE GUN', col: '#b6b6b6', cost: .5, max: 5 }, // fast and many
  { id: 'toner', name: 'TONER BOMB', col: '#92929e', cost: 2, max: 1 },   // rolls, then bursts
  { id: 'shred', name: 'SHRED SHIELD', col: '#92ff49', cost: 3, max: 1 }, // orbits you, eats shots
];
const WEN_MAX = 28, WPN_ALL = 126; // bits 1..6: the six masters' weapons (and who you've beaten)
const hasWpn = i => i === 0 || ((RUN.x && RUN.x.wpn) & (1 << i));
function robotCycle() {
  let i = RUN.wsel || 0;
  for (let n = 0; n < WEAPONS.length; n++) { i = (i + 1) % WEAPONS.length; if (hasWpn(i)) break; }
  if (i !== (RUN.wsel || 0)) { RUN.wsel = i; LV.pb = (LV.pb || []).filter(s => s.w === 'buster'); sfx('switch'); banner(WEAPONS[i].name, 60); }
}
function robotFire() {
  const W = WEAPONS[RUN.wsel || 0], h = hand(), pb = LV.pb || (LV.pb = []), f = PL.face;
  if (W.cost && (RUN.wen[W.id] || 0) < W.cost) { sfx('tick'); return; }
  if (pb.filter(s => s.w === W.id).length >= W.max) return;
  if (W.cost) RUN.wen[W.id] -= W.cost;
  PL.throwT = 10; sfx(W.id === 'buster' ? 'tick' : 'jump');
  const s = o => pb.push(Object.assign({ w: W.id, x: h.x, y: h.y - 1, vx: f * 4.5, vy: 0, t: 0, dmg: 1, hits: new Set(), col: W.col }, o));
  if (W.id === 'buster') s({});
  else if (W.id === 'memo') s({ vx: f * 2.4, vy: -4.4, g: .2, dmg: 2 });
  else if (W.id === 'fax') s({ vx: f * 7, pierce: 1, dmg: 2, len: 26 });
  else if (W.id === 'paper') for (const vy of [-1.3, 0, 1.3]) s({ vx: f * 3.4, vy });
  else if (W.id === 'staple') s({ vx: f * 6.5 });
  else if (W.id === 'toner') s({ vx: f * 2, vy: -1.5, g: .25, bomb: 1, dmg: 3, roll: 1 });
  else if (W.id === 'shred') s({ orbit: 1, life: 180, dmg: 2 });
}
function robotRefill(n) { const W = WEAPONS[RUN.wsel || 0]; if (W.cost && RUN.wen) RUN.wen[W.id] = Math.min(WEN_MAX, (RUN.wen[W.id] || 0) + n); }
function robotBurst(s) {
  sfx('crash'); post.shake = 2;
  for (let i = 0; i < 10; i++) FX.push({ k: 'spark', x: s.x, y: s.y, vx: (Math.random() - .5) * 5, vy: -Math.random() * 4, t: 24 });
  const zone = { x: s.x - 26, y: s.y - 26, w: 52, h: 52 };
  for (const e of ENTS) if (e.foe && !e.dead && overlap(zone, e)) hitFoe(e, s.dmg, 'buster');
  if (BOSS && BOSS.hitbox && !BOSS.dying && overlap(zone, BOSS.hitbox())) BOSS.hit({ wpn: s.w, dmg: s.dmg, x: s.x, y: s.y });
}
function robotShots() {
  const pb = LV.pb; if (!pb || !pb.length) return;
  for (const s of pb) {
    s.t++;
    if (s.orbit) { const a = s.t * .16; s.x = PL.x + 5 + Math.cos(a) * 20; s.y = PL.y + 10 + Math.sin(a) * 20; if (s.t > s.life || PL.dead) s.dead = 1; }
    else {
      s.vy += s.g || 0; s.x += s.vx; s.y += s.vy;
      if (s.roll && s.vy > 0 && solidAt(Math.floor(s.x / TS), Math.floor((s.y + 4) / TS))) { s.y = Math.floor((s.y + 4) / TS) * TS - 4; s.vy = 0; s.g = 0; s.vx = Math.sign(s.vx) * 2.4; }
      if (s.x < camX - 24 || s.x > camX + W + 24 || s.t > 150) s.dead = 1;
      else if (solidAt(Math.floor(s.x / TS), Math.floor(s.y / TS))) { if (s.bomb) robotBurst(s); else FX.push({ k: 'puff', x: s.x, y: s.y, t: 10 }); s.dead = 1; }
      if (s.bomb && s.t > 70 && !s.dead) { robotBurst(s); s.dead = 1; }
    }
    if (s.dead) continue;
    const box = s.len ? { x: s.vx > 0 ? s.x - s.len : s.x, y: s.y - 3, w: s.len, h: 6 } : { x: s.x - 4, y: s.y - 4, w: 8, h: 8 };
    for (const e of ENTS) if (e.foe && !e.dead && !s.hits.has(e) && overlap(box, e)) {
      s.hits.add(e); if (s.bomb) { robotBurst(s); s.dead = 1; break; }
      const guarded = e.guard && e.guard(e); hitFoe(e, s.dmg, 'buster');
      if (guarded && !s.orbit) { s.vx = -s.vx * .6; s.vy = -2.5; s.g = .3; s.pierce = 1; s.t = Math.max(s.t, 130); } // ting: it bounces off the hat
      else if (!s.pierce && !s.orbit) { s.dead = 1; break; }
    }
    if (!s.dead && BOSS && BOSS.hitbox && !BOSS.dying && !s.hits.has(BOSS) && overlap(box, BOSS.hitbox())) {
      s.hits.add(BOSS); if (s.bomb) { robotBurst(s); s.dead = 1; } else { BOSS.hit({ wpn: s.w, dmg: s.dmg, x: s.x, y: s.y }); if (!s.pierce) s.dead = 1; }
    }
    for (const q of SHOTS) if (!s.dead && q.bongable && overlap(box, q)) { q.dead = 1; FX.push({ k: 'puff', x: q.x, y: q.y, t: 12 }); if (!s.orbit && s.w !== 'fax') s.dead = 1; } // shoot their shots: one for one (the shield and the beam eat them all)
  }
  LV.pb = pb.filter(s => !s.dead);
}
function drawRobotShots() {
  for (const s of LV.pb || []) {
    const x = s.x - camX, y = s.y - camY, c = hex(s.col), d = Math.sign(s.vx) || 1;
    if (s.w === 'buster') { rectF(x - 3, y - 2, 6, 4, c); rectF(x - 2, y - 3, 4, 6, c); rectF(x - 1, y - 1, 2, 2, WHITE); }
    else if (s.len) { rectF(s.vx > 0 ? x - s.len : x, y - 2, s.len, 4, c); rectF(s.vx > 0 ? x - s.len : x, y - 1, s.len, 2, WHITE); }
    else if (s.w === 'memo') { rectF(x - 4, y - 4, 8, 8, c); rectF(x + 1, y - 4, 3, 3, hex('#db9224')); }
    else if (s.w === 'paper') triF(x + 5 * d, y, x - 4 * d, y - 3, x - 4 * d, y + 3, c);
    else if (s.w === 'staple') { rectF(x - 3, y - 1, 6, 1, c); rectF(x - 3, y - 1, 1, 3, c); rectF(x + 2, y - 1, 1, 3, c); }
    else if (s.w === 'toner') { circF(x, y, 4, hex('#242436')); circF(x - 1, y - 1, 1.5, c); }
    else if (s.w === 'shred') { for (let i = 0; i < 3; i++) rectF(x - 3 + i * 3, y - 3, 2, 6, (frame + i) & 2 ? c : WHITE); }
  }
}
function robotHUD() {
  const W = WEAPONS[RUN.wsel || 0];
  text(W.name, 124, 4, hex(W.col));
  if (W.cost && RUN.wen) bar(124 + W.name.length * 6 + 4, 5, 40, (RUN.wen[W.id] || 0) / WEN_MAX, hex(W.col));
}

// ---- ladders: '!' (L is the night light). UP or DOWN grabs one, B lets go, and the top is a floor ----
const ladderAt = (px, py) => tileAt(Math.floor(px / TS), Math.floor(py / TS)) === '!';
TILES2['!'] = spr(16, 16, g => { g.r(2, 0, 2, 16, 11); g.r(12, 0, 2, 16, 11); for (const y of [2, 7, 12]) { g.r(4, y, 8, 2, 12); g.r(4, y, 8, 1, 3); } });
function robotPre(dir) {
  if (!LV.wenSet) { LV.wenSet = 1; RUN.wen = {}; for (const w of WEAPONS) RUN.wen[w.id] = WEN_MAX; } // full tanks at the start of every stage
  const cx = PL.x + PL.w / 2;
  if (PL.ladCD > 0) PL.ladCD--;
  if (!PL.ladder) {
    if (PL.ladCD > 0) return false;
    const up = held.up && (ladderAt(cx, PL.y + PL.h / 2) || ladderAt(cx, PL.y + PL.h - 2)), down = held.down && PL.on && ladderAt(cx, PL.y + PL.h + 2);
    if (!up && !down) return false;
    PL.ladder = 1; PL.x = Math.floor(cx / TS) * TS + 8 - PL.w / 2; PL.on = false; PL.dash = 0; PL.dashJ = 0; if (down) PL.y += 6;
  }
  PL.vx = 0; PL.vy = 0; if (dir) PL.face = dir;
  const oy = PL.y; if (held.up) PL.y -= 1.3; else if (held.down) PL.y += 1.3;
  if (boxHit(PL.x, PL.y, PL.w, PL.h, solidAt)) { PL.y = oy; if (held.down) { PL.ladder = 0; PL.on = true; } }
  if (PL.ladder && held.up && !ladderAt(cx, PL.y + PL.h - 3)) { const ty = Math.floor((PL.y + PL.h - 3) / TS) + 1; PL.y = ty * TS - PL.h; PL.ladder = 0; PL.on = true; } // over the top
  else if (PL.ladder && !ladderAt(cx, PL.y + PL.h / 2) && !ladderAt(cx, PL.y + PL.h - 2)) PL.ladder = 0; // off the bottom
  if (PL.ladder && pressed.b) { PL.ladder = 0; PL.ladCD = 12; } // let go
  PL.anim += held.up || held.down ? .15 : 0;
  tools(dir); return true;
}
function robotPost() { robotShots(); if (pressed.c && !PL.dead) robotCycle(); }

// ---- the masters. Each fight: a readable tell, a window, and a weak spot from the master before ----
function robotHit(B, b) {
  if (B.dying || B.flash > 0) return; // a moment of armor after every hit: the staple gun doesn't melt anyone
  const weak = !!(b && b.wpn === B.weak);
  B.hp -= weak ? 4 : 1;
  bossHitFlash(B); if (weak) { FX.push({ k: 'txt', s: 'WEAK!', x: B.x, y: B.y - 8, t: 40 }); if (!RUN.saidWeak) { RUN.saidWeak = 1; quip('THAT ONE HURT HIM.'); } }
  if (B.hp <= 0) bossDown(B, async () => {
    const i = WEAPONS.findIndex(w => w.id === B.key);
    if (i > 0 && RUN.x) { const had = RUN.x.wpn & (1 << i); RUN.x.wpn = (RUN.x.wpn | 0) | (1 << i); saveCartX(RUN.camp); if (!had) { sfx('get'); banner('YOU GOT ' + WEAPONS[i].name + '. C SWITCHES.', 220); } }
    quip(B.bye); openArena();
  });
}
// 28x30 bodies, two frames: idle, attacking
const roboSpr = paint => [0, 1].map(f => outline(spr(28, 30, g => paint(g, f)), 15));
XS.robo = {
  memo: roboSpr((g, f) => { g.r(6, 0, 16, 14, 10); g.r(18, 0, 4, 4, 14); g.r(9, 5, 3, 3, 1); g.r(16, 5, 3, 3, 1); g.r(11, 10, 6, 1, 1);
    g.r(8, 14, 12, 10, 8); g.r(10, 15, 8, 3, 9); g.r(f ? 2 : 4, f ? 10 : 15, 4, 7, 8); g.r(f ? 22 : 20, 15, 4, 7, 8); g.r(9, 24, 4, 5, 8); g.r(15, 24, 4, 5, 8); g.r(8, 28, 6, 2, 1); g.r(14, 28, 6, 2, 1); }),
  fax: roboSpr((g, f) => { g.r(3, 4, 22, 16, 11); g.r(3, 4, 22, 3, 12); g.r(6, 2, 16, 3, 3); g.r(7, 9, 5, 4, 1); g.r(16, 9, 5, 4, 1); g.p(9, 10, f ? 4 : 9); g.p(18, 10, f ? 4 : 9);
    g.r(9, 15, 10, 2, 1); g.r(22, 6, 2, 2, f ? 4 : 10); g.r(8, 20, 12, 5, 12); g.r(4, 12, 3, 8, 11); g.r(21, 12, 3, 8, 11); g.r(8, 25, 5, 5, 12); g.r(15, 25, 5, 5, 12); if (f) g.r(24, 9, 4, 3, 10); }),
  paper: roboSpr((g, f) => { g.r(8, 0, 12, 12, 3); g.line(8, 0, 11, 3, 11); g.r(10, 4, 2, 3, 1); g.r(16, 4, 2, 3, 1); g.r(12, 9, 4, 1, 1);
    g.r(7, 12, 14, 12, 3); g.line(7, 18, 20, 18, 11); g.line(14, 12, 14, 23, 11); g.line(f ? 0 : 3, f ? 8 : 14, 7, 14, 3); g.line(21, 14, f ? 27 : 24, f ? 8 : 14, 3); g.r(9, 24, 4, 5, 3); g.r(15, 24, 4, 5, 3); g.r(8, 28, 6, 2, 11); g.r(14, 28, 6, 2, 11); }),
  staple: roboSpr((g, f) => { g.r(4, 2, 20, 6, 12); g.r(4, 8, 20, 3, 11); g.r(20, 4, 3, 2, 4); g.r(9, 3, 3, 2, 3); g.r(15, 3, 3, 2, 3); g.r(8, 12, 12, 10, 8); g.r(9, 13, 10, 3, 9);
    g.r(f ? 2 : 4, f ? 8 : 13, 4, 7, 8); g.r(20, 13, 4, 7, 8); g.r(9, 22, 4, 6, 8); g.r(15, 22, 4, 6, 8); g.r(8, 27, 6, 2, 9); g.r(15, 27, 6, 2, 9); }),
  toner: roboSpr((g, f) => { g.r(2, 6, 24, 20, 1); g.r(2, 6, 24, 3, 2); g.r(4, 0, 20, 7, 2); g.r(7, 2, 4, 3, 10); g.r(17, 2, 4, 3, 10); g.r(8, 12, 12, 6, 12); g.r(9, 13, 10, 4, 11);
    g.r(0, f ? 4 : 10, 4, 12, 2); g.r(24, f ? 4 : 10, 4, 12, 2); g.r(4, 26, 8, 4, 2); g.r(16, 26, 8, 4, 2); if (f) for (const x of [3, 12, 21]) g.r(x, 27, 3, 3, 9); }),
  shred: roboSpr((g, f) => { g.r(4, 2, 20, 12, 11); g.r(4, 2, 20, 2, 3); g.r(8, 6, 4, 3, 1); g.r(16, 6, 4, 3, 1); g.p(9, 7, 4); g.p(17, 7, 4);
    for (let x = 5; x < 23; x += 3) g.r(x, 11, 2, f ? 4 : 3, 3); g.r(6, 14, 16, 10, 12); for (let x = 7; x < 21; x += 2) g.r(x, 16, 1, 6, 11); g.r(9, 24, 4, 5, 12); g.r(15, 24, 4, 5, 12); g.r(8, 28, 6, 2, 1); g.r(14, 28, 6, 2, 1); }),
};
XS.note = outline(spr(10, 8, g => { g.r(0, 0, 10, 8, 10); g.r(7, 0, 3, 3, 14); g.r(2, 3, 5, 1, 13); }), 15);
XS.plane = outline(spr(14, 8, g => { g.line(0, 4, 13, 0, 3); g.line(0, 4, 13, 7, 3); g.line(0, 4, 13, 4, 11); g.r(8, 2, 5, 4, 3); }), 15);
XS.ink = outline(spr(10, 10, g => { g.e(5, 5, 4.5, 4.5, 1); g.e(4, 4, 1.5, 1.5, 9); }), 15);
XS.confetti = outline(spr(6, 6, g => { g.r(0, 0, 3, 3, 4); g.r(3, 3, 3, 3, 9); g.r(3, 0, 3, 3, 10); }), 15);
function robotMaster(key, o) { // shared bits: arena bounds, floor, gravity, facing. Each master writes its own think()
  const x0 = ARENA.x0, floor = 12 * TS;
  return Object.assign({ key, hp: 14, max: 14, /* MM: 28 bars, the buster takes 2: fourteen hits. The weak weapon takes four */ x: x0 + 14 * TS, y: floor - 28, w: 22, h: 28, dir: -1, t: 0, flash: 0, vx: 0, vy: 0, st: 'stand', x0, floor, L: x0 + TS + 2, R: x0 + 19 * TS - 24,
    hitbox() { return this.dying ? none : { x: this.x + 2, y: this.y + 2, w: this.w - 4, h: this.h - 2 }; },
    hit(b) { robotHit(this, b); },
    fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
    fall() { this.vy += .3; this.y += this.vy; this.x = clamp(this.x + this.vx, this.L, this.R); if (this.y >= floor - this.h) { const was = this.vy; this.y = floor - this.h; this.vy = 0; this.vx = 0; return was > .3 ? 'land' : 'on'; } return 'air'; },
    face() { this.dir = PL.x + 5 < this.x + this.w / 2 ? -1 : 1; },
    update() { if (this.dying) return; this.t++; if (this.flash > 0) this.flash--; this.think(); bossTouch(this, this.hitbox(), false); },
    draw() { if (this.tell) this.tell(); draw(XS.robo[key][this.pose ? this.pose() : (this.t >> 4) & 1], this.x - 3 - camX, this.y - 2 - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); },
  }, o);
}
const noteShot = (x, y, vx, vy) => ({ x, y, w: 10, h: 8, vx, vy, ay: .2, t: 400, solid: 0, spr: XS.note, P: XP.bn, bongable: 1 });
Object.assign(BOSSES, {
  // MEMO MAN: hops, and at the top of every hop sticks two notes that land and stay on the floor a while. Weak: SHRED
  memo() { return robotMaster('memo', { name: 'MEMO MAN', weak: 'shred', bye: 'NOTED.', notes: [],
    think() {
      for (const n of this.notes) if (!n.dead && n.vy > 0 && n.y + n.h >= this.floor) { n.y = this.floor - n.h; n.vx = 0; n.vy = 0; n.ay = 0; n.t = Math.min(n.t, 110); }
      if (this.st === 'stand') { this.fall(); this.face(); if (this.t > (this.hp > 7 ? 60 : 40)) { this.st = 'hop'; this.t = 0; this.vy = -6; this.vx = clamp((PL.x - this.x) / 60, -1.6, 1.6); this.shot = 0; } }
      else { if (!this.shot && this.vy > -.5) { this.shot = 1; sfx('jump'); for (const vx of [-1.4, 1.4]) { const n = noteShot(this.x + 8, this.y + 4, vx + this.dir * .4, -2); this.notes.push(n); SHOTS.push(n); } }
        if (this.fall() === 'land') { this.st = 'stand'; this.t = 0; sfx('land'); } }
      this.notes = this.notes.filter(n => !n.dead);
    }, pose() { return this.st === 'hop' ? 1 : 0; } }); },
  // FAX MAN: plants himself, a light blinks low or high, then a transmission sweeps the room at that height.
  // Every second send he teleports to the far wall. Low: jump it. High: stay on the floor. Weak: PAPER (the jam)
  fax() { return robotMaster('fax', { name: 'FAX MAN', weak: 'paper', bye: 'TRANSMISSION ENDED.', sends: 0,
    think() {
      this.fall();
      if (this.st === 'stand') { this.face(); if (this.t > (this.hp > 7 ? 50 : 34)) { this.st = 'warm'; this.t = 0; this.low = Math.random() < .5; sfx('alert'); } }
      else if (this.st === 'warm') { if (this.t > 30) { this.st = 'send'; this.t = 0; const y = this.floor - (this.low ? 14 : 40), x = this.dir > 0 ? this.x + this.w : this.L - 4;
          SHOTS.push({ x, y, w: this.dir > 0 ? this.R + 24 - x : this.x - x, h: 8, vx: 0, vy: 0, t: 26, solid: 0, bar: 1 }); sfx('crash'); } }
      else if (this.st === 'send' && this.t > 30) { this.st = 'stand'; this.t = 0; if (++this.sends % 2 === 0) { for (let i = 0; i < 8; i++) FX.push({ k: 'spark', x: this.x + 11, y: this.y + rnd(28), vx: 0, vy: -1, t: 16 }); this.x = this.x < this.x0 + 160 ? this.R : this.L; sfx('switch'); } }
    },
    tell() { if (this.st === 'warm' && (this.t & 4)) { const y = this.floor - (this.low ? 12 : 38) - camY; for (let x = this.dir > 0 ? this.x + this.w : this.L; x < (this.dir > 0 ? this.R + 24 : this.x); x += 12) rectF(x - camX, y, 4, 2, hex('#ff2449')); } },
    pose() { return this.st === 'stand' ? 0 : 1; } }); },
  // PAPER MAN: glides above the room dropping paper planes that dive at you, then lands to refold (your window). Weak: STAPLE
  paper() { return robotMaster('paper', { name: 'PAPER MAN', weak: 'staple', bye: 'RECYCLED.',
    think() {
      if (this.st === 'stand') { this.fall(); this.face(); if (this.t > (this.hp > 7 ? 70 : 50)) { this.st = 'up'; this.t = 0; this.vy = -5.5; } }
      else if (this.st === 'up') { this.vy += .2; this.y += this.vy; if (this.vy >= 0) { this.st = 'glide'; this.t = 0; } }
      else if (this.st === 'glide') {
        this.x = clamp(this.x + this.dir * 1.2, this.L, this.R); if (this.x === this.L || this.x === this.R) this.dir = -this.dir;
        if (this.t % 40 === 20) { const dx = PL.x + 5 - this.x - 11, dy = PL.y + 10 - this.y - 14, d = Math.hypot(dx, dy) || 1; SHOTS.push({ x: this.x + 6, y: this.y + 16, w: 14, h: 8, vx: dx / d * 2, vy: dy / d * 2, t: 200, solid: 0, spr: XS.plane, P: XP.bn, bongable: 1 }); sfx('jump'); }
        if (this.t > 150) { this.st = 'drop'; this.t = 0; } }
      else if (this.st === 'drop') { if (this.fall() !== 'air') { this.st = 'stand'; this.t = 0; sfx('land'); } }
    }, pose() { return this.st === 'glide' || this.st === 'up' ? 1 : 0; } }); },
  // STAPLE MAN: hops toward you and fires a three-staple fan at the top; sometimes slides the floor instead. Weak: MEMO (it gums him up)
  staple() { return robotMaster('staple', { name: 'STAPLE MAN', weak: 'memo', bye: 'UNSTAPLED.',
    think() {
      if (this.st === 'stand') { this.fall(); this.face(); if (this.t > (this.hp > 7 ? 50 : 30)) { this.t = 0; this.st = Math.random() < .35 ? 'slide' : 'hop'; if (this.st === 'hop') { this.vy = -7; this.vx = clamp((PL.x - this.x) / 50, -2.4, 2.4); this.shot = 0; } else { this.svx = this.dir * 3.2; sfx('switch'); } } }
      else if (this.st === 'hop') {
        if (!this.shot && this.vy > -1) { this.shot = 1; const base = Math.atan2(PL.y + 10 - this.y - 10, PL.x + 5 - this.x - 10); for (const a of [-.35, 0, .35]) SHOTS.push({ x: this.x + 7, y: this.y + 8, w: 6, h: 6, vx: Math.cos(base + a) * 2.6, vy: Math.sin(base + a) * 2.6, t: 200, bongable: 1, spr: XS.staple, P: XP.bn }); sfx('tick'); }
        if (this.fall() === 'land') { this.st = 'stand'; this.t = 0; sfx('land'); } }
      else if (this.st === 'slide') { this.x = clamp(this.x + this.svx, this.L, this.R); if (this.t % 4 === 0) FX.push({ k: 'puff', x: this.x + 11, y: this.floor - 4, t: 12 }); if (this.x === this.L || this.x === this.R || this.t > 50) { this.st = 'stand'; this.t = 0; } }
    }, pose() { return this.st === 'hop' ? 1 : 0; } }); },
  // TONER MAN: big and slow. His landing shakes the floor and pins you if you're standing on it (be in the air when
  // he lands); between jumps he lobs ink. Weak: FAX (the fax ate all his toner)
  toner() { return robotMaster('toner', { name: 'TONER MAN', weak: 'fax', bye: 'LOW TONER.', w: 26, h: 30, y: 12 * TS - 30,
    think() {
      if (this.st === 'stand') { this.fall(); this.face();
        if (this.t === 30 || (this.hp <= 10 && this.t === 15)) { SHOTS.push({ x: this.x + 8, y: this.y, w: 10, h: 10, vx: clamp((PL.x - this.x) / 55, -2.6, 2.6), vy: -4.6, ay: .17, t: 220, solid: 0, spr: XS.ink, P: XP.bn, bongable: 1 }); sfx('jump'); }
        if (this.t > 64) { this.st = 'jump'; this.t = 0; this.vy = -7.6; this.vx = clamp((PL.x - this.x) / 52, -2, 2); } }
      else if (this.fall() === 'land') { this.st = 'stand'; this.t = 0; sfx('crash'); post.shake = 3; SHAKE = 14;
        if (PL.on && !PL.dead) { PL.stun = 40; FX.push({ k: 'txt', s: 'PINNED', x: PL.x - 10, y: PL.y - 10, t: 40 }); } }
    }, pose() { return this.st === 'jump' ? 1 : 0; } }); },
  // SHRED MAN: idles, revs (teeth chatter), then tears across the floor; at the wall he spits confetti that rains down. Weak: TONER (it jams)
  shred() { return robotMaster('shred', { name: 'SHRED MAN', weak: 'toner', bye: 'CONFIDENTIAL.',
    think() {
      this.fall();
      if (this.st === 'stand') { this.face(); if (this.t > (this.hp > 7 ? 44 : 28)) { this.st = 'rev'; this.t = 0; sfx('alert'); } }
      else if (this.st === 'rev') { if (this.t > 24) { this.st = 'run'; this.t = 0; this.svx = this.dir * (this.hp > 7 ? 3.4 : 4.2); } }
      else if (this.st === 'run') { this.x = clamp(this.x + this.svx, this.L, this.R); if (this.t % 3 === 0) FX.push({ k: 'puff', x: this.x + 11, y: this.floor - 4, t: 10 });
        if (this.x === this.L || this.x === this.R) { this.st = 'stand'; this.t = 0; sfx('crash');
          for (let i = 0; i < 5; i++) SHOTS.push({ x: this.x + 10, y: this.y, w: 6, h: 6, vx: (this.x === this.L ? 1 : -1) * (.6 + i * .55), vy: -4 - i * .2, ay: .14, t: 240, solid: 0, spr: XS.confetti, P: XP.bn, bongable: 1 }); } }
    }, pose() { return this.st === 'run' || (this.st === 'rev' && (this.t & 2)) ? 1 : 0; } }); },
});

// ---- the stage select. Six faces, pick any order ----
const MEGA_MASTERS = [
  { key: 'memo', stage: 'mega1' }, { key: 'fax', stage: 'mega2' }, { key: 'paper', stage: 'mega3' },
  { key: 'staple', stage: 'megast' }, { key: 'toner', stage: 'megato' }, { key: 'shred', stage: 'megash' },
];
async function megaSelect() {
  CUT = 1; music('title'); let t = 0;
  const beaten = k => RUN.x && (RUN.x.wpn & (1 << WEAPONS.findIndex(w => w.id === k)));
  let i = Math.max(0, MEGA_MASTERS.findIndex(m => !beaten(m.key))); // the cursor waits on someone you haven't beaten
  scene = { update() { t++; }, draw() {
    cls(hex('#000024')); for (let y = 0; y < H; y += 8) rectF(0, y, W, 1, hex('#000049'));
    ctext('PICK ANY ORDER.', 10, WHITE, BLACK, 2); ctext('WE DID.', 30, UI.dim);
    MEGA_MASTERS.forEach((m, k) => {
      const x = 36 + (k % 3) * 92, y = 48 + Math.floor(k / 3) * 86, sel = k === i, nm = m.key.toUpperCase() + ' MAN';
      rectF(x - 4, y - 4, 72, 72, sel && (t & 16) ? hex('#ffdb24') : hex('#2449db')); rectF(x - 2, y - 2, 68, 68, hex('#000012'));
      drawScaled(XS.robo[m.key][sel ? (t >> 4) & 1 : 0], x + 4, y + 2, XP.bn, 2);
      if (beaten(m.key)) { tint(x - 2, y - 2, 68, 68, BLACK, .6); text('CLEAR', x + 17, y + 28, hex('#6dffff')); }
      text(nm, x + 32 - nm.length * 3, y + 70, sel ? hex('#ffdb24') : WHITE);
    });
  } };
  await fadeIn(.08);
  for (;;) {
    await nextFrame();
    if (pressed.left) { i = (i + 5) % 6; sfx('move'); } if (pressed.right) { i = (i + 1) % 6; sfx('move'); }
    if (pressed.up || pressed.down) { i = (i + 3) % 6; sfx('move'); }
    if (pressed.a || pressed.start) break;
  }
  sfx('ok'); RUN.x.selI = i; RUN.x.pick = MEGA_MASTERS[i].stage; saveCartX(RUN.camp); await fadeOut(.08); CUT = 0;
  return 'clear';
}
// the cart's route: select -> a master's stage -> select ... all six -> the fortress
function megaNext(r, id) {
  if (id === 'megasel') return r.x.pick || 'mega1';
  if (MEGA_MASTERS.some(m => m.stage === id)) return ((r.x.wpn | 0) & WPN_ALL) === WPN_ALL ? 'mega4' : 'megasel';
  if (id === 'mega4') return 'mega5';
  return null;
}

// ---- DR. WILEE'S DESK: the fortress finale. Hovers, drops paperweights that split on the floor, and every
// few passes comes down to ram you (the light flashes first): that's when the cockpit is in reach ----
XS.wdesk = [0, 1].map(f => outline(spr(48, 34, g => {
  g.r(2, 14, 44, 12, 13); g.r(2, 14, 44, 3, 14); g.r(6, 26, 6, 8, 13); g.r(36, 26, 6, 8, 13); g.r(18, 18, 12, 6, 12); g.r(20, 19, 8, 2, f ? 4 : 10);
  g.e(24, 8, 9, 8, 9); g.e(24, 9, 5, 5, 5); g.r(19, 3, 10, 3, 3); g.r(21, 8, 2, 2, 1); g.r(26, 8, 2, 2, 1); g.r(22, 12, 5, 1, 7); // a glass dome, an old man, eyebrows
  for (const x of [8, 40]) { g.e(x, 30, 4, 3, f ? 14 : 4); } // thrusters
}), 15));
XS.weight = outline(spr(12, 10, g => { g.r(1, 3, 10, 7, 11); g.r(3, 0, 6, 4, 12); g.r(2, 4, 8, 1, 3); }), 15);
BOSSES.wilee = () => robotMaster('wilee', { name: 'DR. WILEE', weak: 'fax', bye: 'HE SAID SORRY.', hp: 28, max: 28, w: 48, h: 34, y: 12 * TS - 84, passes: 0,
  hitbox() { return this.dying ? none : { x: this.x + 14, y: this.y + 2, w: 20, h: 22 }; },
  think() {
    const hi = this.floor - 84, lo = this.floor - 34, /* a jumping shot reaches the cockpit while he hovers */ R = this.x0 + 19 * TS - 50;
    if (this.st === 'stand') { // hover: drift across, drop weights
      this.x += this.dir * (this.hp > 14 ? 1 : 1.5); if (this.x < this.L || this.x > R) { this.x = clamp(this.x, this.L, R); this.dir = -this.dir; this.passes++; }
      this.y = hi + Math.sin(this.t * .05) * 8;
      if (this.t % (this.hp > 14 ? 70 : 48) === 30) { SHOTS.push({ x: this.x + 18, y: this.y + 28, w: 12, h: 10, vx: 0, vy: 1, ay: .2, t: 200, solid: 0, spr: XS.weight, P: XP.bn, weight: 1 }); sfx('jump'); }
      if (this.passes >= 2) { this.passes = 0; this.st = 'warn'; this.t = 0; sfx('alert'); }
    } else if (this.st === 'warn') { if (this.t > 36) { this.st = 'dive'; this.t = 0; this.tx = clamp(PL.x - 20, this.L, R); } }
    else if (this.st === 'dive') { this.x += clamp(this.tx - this.x, -3, 3); this.y = Math.min(lo, this.y + 3.2); if (this.y >= lo) { sfx('crash'); post.shake = 3; SHAKE = 10; this.st = 'low'; this.t = 0; } }
    else if (this.st === 'low') { if (this.t > 70) { this.st = 'rise'; this.t = 0; } }
    else if (this.st === 'rise') { this.y -= 2; if (this.y <= hi) { this.st = 'stand'; this.t = 0; } }
    for (const s of SHOTS) if (s.weight && !s.dead && s.y + s.h >= this.floor) { s.dead = 1; sfx('land'); for (const vx of [-2, 2]) SHOTS.push({ x: s.x, y: this.floor - 8, w: 8, h: 8, vx, vy: 0, t: 120, solid: 0, spr: XS.pellet, P: XP.foe, bongable: 1 }); }
  },
  tell() { if (this.st === 'warn' && (this.t & 4)) rectF(this.x + 20 - camX, this.y - 6 - camY, 8, 4, hex('#ff2449')); },
  draw() { this.tell(); draw(XS.wdesk[(this.t >> 3) & 1], this.x - camX, this.y - camY, XP.bn, false, this.flash & 2 ? WHITE : 0); },
});

Object.assign(XTHEMES, {
  megast: Object.assign({}, XTHEMES.mega1, { P: tpal('#36364a', '#6d6d92', '#b6b6db', '#ffffff', '#4f2412', '#924924', '#ffdb24'), sky: ['#120a00', '#362412'] }), // the supply closet
  megato: Object.assign({}, XTHEMES.mega1, { P: tpal('#121224', '#36364a', '#6d6d92', '#b6b6db', '#120024', '#36126d', '#db24ff'), sky: ['#000000', '#120024'] }), // the print room: ink everywhere
  megash: Object.assign({}, XTHEMES.mega1, { P: tpal('#244924', '#497049', '#92b692', '#dbffdb', '#243624', '#496d49', '#92ff49'), sky: ['#001200', '#0a2412'] }), // records retention
});
// the three original robot stages get their masters' rooms at the far end
for (const [id, boss, at] of [['mega1', 'memo', 180], ['mega2', 'fax', 190], ['mega3', 'paper', 150]]) {
  const L = LEVELS.find(l => l.id === id), build = L.build;
  L.boss = { id: boss, at };
  L.build = () => { // the same course, then a corridor into the master's room (the old door moves to the room's far side)
    const old = build(), b = LB(at + 26);
    for (let y = 0; y < old.h; y++) for (let x = 0; x < old.w; x++) b.g[y][x] = old.g[y][x] === 'E' ? '.' : old.g[y][x];
    b.ground(at - 4, at + 25).put(at - 2, 11, 'C').put(at + 23, 11, 'E');
    return b;
  };
}
LEVELS.push(
  { id: 'megasel', camp: 'mega', tag: 'SEL', name: 'STAGE SELECT', theme: 'mega1', card: 'ready', rules: MEGA, scene: () => megaSelect(),
    build() { const b = LB(24); b.ground(0, 23).put(2, 11, '@').put(20, 11, 'E'); return b; } },
  // STAPLE MAN: the supply closet. Shelves you climb, hard hats on every shelf
  { id: 'megast', camp: 'mega', tag: '4', name: 'STAPLE MAN', theme: 'megast', card: 'ready', rules: MEGA, goal: 'door', boss: { id: 'staple', at: 170 },
    build() {
      const b = LB(196);
      b.ground(0, 30).put(2, 11, '@').put(10, 11, 'm').put(17, 7, 'l').put(24, 11, 'm');
      b.ground(31, 62).col(32, 6, 11, '!').fill(33, 41, 6, 11, '#').put(37, 5, 'm').row(35, 3, '$$$').fill(44, 46, 11, 11, '^').put(50, 11, 'm').col(54, 3, 11, '!').fill(55, 60, 3, 11, '#').put(58, 2, 'l');
      b.put(65, 9, 'D').put(68, 8, 'D').put(71, 9, 'D').put(74, 8, 'D').fill(63, 77, 13, 13, '^');
      b.ground(78, 112).put(80, 11, 'C').put(86, 11, 'm').col(92, 5, 11, '!').fill(93, 99, 5, 11, '#').put(96, 4, 'm').put(102, 7, 'l').fill(104, 105, 11, 11, '^').put(110, 11, 'm');
      b.ground(116, 169).col(118, 7, 11, '!').plat(119, 125, 7).put(122, 6, 'm').col(126, 3, 11, '!').plat(127, 136, 3).row(129, 2, '$$$$').put(134, 2, 'l').fill(127, 136, 11, 11, '^').put(140, 11, 'C').put(148, 11, 'm').put(156, 7, 'l').put(162, 11, 'm');
      b.ground(166, 195).put(193, 11, 'E');
      return b;
    } },
  // TONER MAN: the print room. Catwalks over ink, tellers in the dark, ladders between the decks
  { id: 'megato', camp: 'mega', tag: '5', name: 'TONER MAN', theme: 'megato', card: 'ready', rules: MEGA, goal: 'door', boss: { id: 'toner', at: 172 },
    build() {
      const b = LB(198);
      b.ground(0, 24).put(2, 11, '@').put(12, 11, 'm').put(20, 7, 'l');
      b.plat(26, 31, 10).plat(35, 40, 9).put(38, 8, 'm').plat(44, 49, 10).put(47, 5, 'l');
      b.ground(52, 80).col(56, 6, 11, '!').plat(57, 66, 6).put(62, 5, 'm').row(58, 4, '$$$').fill(67, 68, 11, 11, '^').put(72, 11, 'C').put(76, 7, 'l');
      b.plat(83, 85, 9).put(88, 8, 'D').put(91, 7, 'D').put(94, 8, 'D').plat(97, 99, 9).put(92, 4, 'l');
      b.ground(102, 140).put(106, 11, 'm').col(112, 4, 11, '!').plat(113, 124, 4).put(118, 3, 'm').put(122, 3, 'm').col(125, 4, 11, '!').fill(114, 123, 11, 11, '^').put(132, 11, 'C').put(136, 7, 'l');
      b.plat(143, 146, 10).plat(150, 153, 9).put(152, 8, 'm').plat(157, 160, 10).put(156, 5, 'l');
      b.ground(163, 197).put(167, 11, 'C').put(195, 11, 'E');
      return b;
    } },
  // SHRED MAN: records retention. Spike floors, blocks that take turns, towers of ladders
  { id: 'megash', camp: 'mega', tag: '6', name: 'SHRED MAN', theme: 'megash', card: 'ready', rules: MEGA, goal: 'door', boss: { id: 'shred', at: 168 },
    build() {
      const b = LB(194);
      b.ground(0, 26).put(2, 11, '@').put(9, 11, 'm').put(15, 6, 'l').fill(20, 21, 9, 11, '#').put(24, 11, 'm');
      b.ground(27, 56).fill(27, 56, 12, 12, '^').plat(28, 33, 10).col(33, 5, 9, '!').fill(34, 39, 5, 11, '#').put(37, 4, 'm').put(42, 8, 'D').put(45, 7, 'D').put(48, 8, 'D').plat(51, 55, 9).put(53, 4, 'l');
      b.ground(57, 92).put(59, 11, 'C').put(64, 11, 'm').col(70, 3, 11, '!').fill(71, 76, 3, 11, '#').row(72, 2, '$$$').put(75, 2, 'm').put(80, 6, 'l').put(86, 11, 'm').fill(89, 90, 11, 11, '^');
      b.ground(93, 132).fill(93, 132, 12, 12, '^').plat(94, 97, 10).put(100, 9, 'D').put(103, 8, 'D').put(106, 7, 'D').put(109, 8, 'D').plat(112, 117, 9).col(117, 5, 8, '!').plat(118, 126, 5).put(121, 4, 'm').put(124, 2, 'l').plat(128, 132, 9);
      b.ground(133, 193).put(135, 11, 'C').put(142, 11, 'm').put(148, 6, 'l').fill(152, 153, 10, 11, '#').put(158, 11, 'm').put(164, 11, 'C').put(191, 11, 'E');
      return b;
    } },
);
LEVELS.find(l => l.id === 'mega5').boss = { id: 'wilee', at: 30 }; // the fortress ends at his desk, not at a stapler
