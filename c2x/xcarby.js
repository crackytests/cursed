'use strict';
// ================= BONUS CARTS, round family: CARLBY'S DREAM DESK =================
// rules.puff: jump again in the air to puff up and float, as often as you like; A exhales. Inhale, copy abilities,
// partners and the room-chain structure belong to the Carlby expansion wave.

// ---------------- round-family art ----------------
// WADDLE DUE (he has a deadline), BRONTO BURP, GORDON (a spiky ball. Invincible. Middle management)
XS.waddle = [0, 1].map(f => outline(spr(16, 14, g => { g.e(8, 7, 7, 6.5, 14); g.e(9, 8, 5, 4, 5); g.r(7, 6, 1, 3, 15); g.r(11, 6, 1, 3, 15); g.p(6, 10, 6); g.p(13, 10, 6); g.r(f ? 2 : 4, 12, 5, 2, 13); g.r(f ? 10 : 8, 12, 5, 2, 13); }), 15));
XS.bronto = [0, 1].map(f => outline(spr(16, 12, g => { g.e(8, 7, 6, 4.5, 6); g.e(11, 7, 2, 2, 3); g.p(12, 7, 15); g.r(3, f ? 1 : 6, 6, 3, 3); g.r(1, 8, 3, 2, 7); g.r(14, 8, 2, 1, 10); }), 15));
XS.gordo = outline(spr(16, 16, g => { for (let a = 0; a < 8; a++) g.line(8, 8, 8 + Math.cos(a * .785) * 7.5, 8 + Math.sin(a * .785) * 7.5, 3); g.e(8, 8, 5.5, 5.5, 12); g.r(5, 6, 2, 3, 3); g.r(9, 6, 2, 3, 3); g.p(6, 7, 15); g.p(10, 7, 15); }), 15);
// KING DEDEDUE: a penguin with a crown and an invoice. Frames: walk, walk, inhale, hammer
XS.dedede = [0, 1, 2, 3].map(f => outline(spr(40, 40, g => {
  if (f === 3) { g.r(33, 18, 3, 14, 13); g.r(30, 30, 10, 9, 13); g.r(30, 30, 10, 2, 14); } else { g.r(1, 8, 3, 22, 13); g.r(0, 2, 6, 8, 13); }
  g.e(20, 25, 15, 13, 8); g.e(21, 28, 9, 9, 3); g.r(6, 30, 28, 3, 4); g.r(6, 30, 28, 1, 10);
  g.e(20, 12, 10, 9, 8); g.e(23, 10, 2, 3, 3); g.p(24, 11, 15); g.r(11, 2, 18, 5, 4); for (const x of [11, 17, 23]) g.r(x, 0, 4, 2, 10); g.r(11, 6, 18, 1, 10);
  if (f === 2) { g.e(27, 15, 6, 5, 15); g.e(27, 16, 4, 3, 4); } else { g.e(26, 15, 6, 2.5, 10); g.r(21, 15, 11, 1, 14); }
  g.e(f === 1 ? 11 : 13, 38, 5, 2, 14); g.e(f === 1 ? 29 : 27, 38, 5, 2, 14);
}), 15));
XS.starshot = outline(spr(10, 10, g => { g.line(5, 0, 5, 9, 10); g.line(0, 5, 9, 5, 10); g.line(1, 1, 8, 8, 10); g.line(8, 1, 1, 8, 10); g.e(5, 5, 2.5, 2.5, 3); }), 15);

// ---------------- round-family foes ----------------
Object.assign(FOES, {
  r: { kind: 'waddle', w: 14, h: 13, hp: 1, sp: .5, walk: 1, draw: simpleDraw(XS.waddle, XP.bn) },
  K: { kind: 'bronto', w: 14, h: 10, hp: 1,
    ai(e) { e.x = e.bx + Math.sin(e.t * .012) * 70; e.dir = Math.cos(e.t * .012) > 0 ? 1 : -1; e.y = e.by + Math.sin(e.t * .06) * 18; },
    draw: (e, sx, sy, f, fl, tn) => draw(XS.bronto[(e.t >> 3) & 1], sx - 1, sy - 1, XP.bn, fl, tn) },
  G: { kind: 'gordo', w: 14, h: 14, hp: 1, bob: 1, spiky: 1, guard: () => true, draw: (e, sx, sy) => draw(XS.gordo, sx - 1, sy - 1, XP.bn) },
});

// ---------------- round-family bosses ----------------
Object.assign(BOSSES, {
  // CARLBY: KING DEDEDUE. Jumps (stars on landing), inhales, swings an invoice-shaped hammer
  dedede() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'KING DEDEDUE', hp: 12, max: 12, x: x0 + 14 * TS, y: floor - 40, w: 32, h: 40, dir: -1, st: 'walk', t: 0, flash: 0, vy: 0,
      hitbox() { return this.dying ? none : { x: this.x + 4, y: this.y + 4, w: 24, h: 36 }; },
      hit() { this.hp--; bossHitFlash(this); if (this.hp === 8) quip('PAY ME BY FRIDAY.', this); if (this.hp === 4) quip('THURSDAY.', this); if (this.hp <= 0) bossDown(this, async () => { quip('NET 90.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w, s = this.st;
        if (s === 'walk') { this.dir = PL.x < this.x + 16 ? -1 : 1; this.x = clamp(this.x + this.dir * .7, L, R); if (this.t > 70) { this.t = 0; this.st = ['jump', 'inhale', 'hammer'][(Math.random() * 3) | 0]; } }
        else if (s === 'jump') { if (this.t === 1) { this.vy = -8; this.tx = PL.x - 10; } this.vy += .3; this.y += this.vy; this.x = clamp(this.x + clamp(this.tx - this.x, -2.2, 2.2), L, R);
          if (this.y >= floor - this.h) { this.y = floor - this.h; this.vy = 0; this.st = 'walk'; this.t = 0; sfx('crash'); post.shake = 3; SHAKE = 8;
            for (const d of [-1, 1]) SHOTS.push({ x: this.x + 11 + d * 20, y: floor - 12, w: 10, h: 10, vx: d * 2.2, vy: 0, t: 120, solid: 0, bongable: 1, spr: XS.starshot, P: XP.bn }); } }
        else if (s === 'inhale') { // pulls you in. Don't get pulled in
          if (this.t < 90) { const d = this.x + 16 - (PL.x + 5); if (!PL.dead && Math.abs(d) < 150 && Math.abs(PL.y - this.y) < 60 && Math.sign(d) === -this.dir) moveX(Math.sign(d) * .9);
            if (this.t % 6 === 0) FX.push({ k: 'puff', x: this.x + 16 + this.dir * (30 + Math.random() * 60), y: this.y + 14 + Math.random() * 16, t: 12 }); }
          else { this.st = 'walk'; this.t = 0; } }
        else if (s === 'hammer') { if (this.t === 30) { sfx('crash'); post.shake = 2; SHAKE = 6; const z = { x: this.dir > 0 ? this.x + this.w : this.x - 36, y: this.y, w: 36, h: this.h }; if (!PL.dead && overlap(PL, z)) ouch(1, 'boss', this.x + 16); }
          if (this.t > 60) { this.st = 'walk'; this.t = 0; } }
        bossTouch(this, this.hitbox(), s !== 'inhale');
      },
      draw() { const f = this.st === 'inhale' ? 2 : this.st === 'hammer' && this.t >= 30 && this.t < 45 ? 3 : (this.t >> 4) & 1; draw(XS.dedede[f], this.x - 4 - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
});

// ---------------- round-family outfits ----------------
OUTFITS.push(
  { id: 'pink', name: 'PINK', blurb: 'VERY ROUND', c: { 5: '#ff92b6', 6: '#ffdbe0', 10: '#ff92b6', 11: '#db6d92', 13: '#db2449' }, camp: 'kirby' },
  { id: 'kingcarl', name: 'KING CARL', blurb: 'HE OWES YOU MONEY', c: { 5: '#2449db', 10: '#db2424', 13: '#ffdb24', 15: '#ffdb24' }, acc: 'crown', camp: 'kirby', clear: 1 },
);

// ---------------- round-family music ----------------
Object.assign(TRACKS, {
  ckirby: { bpm: 140, ch: [
    { ins: 'pluck', n: 'C5 . E5 . G5 . E5 . F5 . A5 . G5 - - . E5 . G5 . C6 . B5 . A5 . G5 . F5 . E5 . D5 - - . G4 . C5 . E5 . D5 . C5 . B4 . C5 - - - - - . .' },
    { ins: 'bass', n: 'C3 . G2 . C3 . G2 . F2 . C3 . G2 . D3 . C3 . G2 . A2 . E2 . F2 . G2 . C3 . . .' },
    { ins: 'bell', vol: .4, n: '. . E5 . . . G5 . . . E5 . . . C5 .' },
    { drum: 1, vol: .4, n: 'k . h . s . h . k . h k s . h .' }] },
});

// ---------------- round-family levels ----------------
const PUFF = { puff: 1 };
LEVELS.push(
  // ======== CARLBY'S DREAM DESK ========
  { id: 'kirby1', camp: 'kirby', tag: '1', name: 'GREEN GREENS', theme: 'kgreen', outfit: 'pink', card: 'dream', rules: PUFF, goal: 'star',
    build() {
      const b = LB(190);
      b.ground(0, 40).put(2, 11, '@').put(10, 11, 'r').put(16, 6, 'K').put(22, 11, 'r').plat(26, 30, 8).row(26, 7, '$$$$$').put(34, 11, 'r');
      b.ground(48, 90).put(52, 11, 'r').put(58, 7, 'G').put(64, 11, 'r').put(70, 6, 'K').fill(74, 75, 9, 11, '#').put(80, 11, 'r').put(86, 11, 'C');
      b.row(92, 6, '$$$$$').ground(98, 140).put(102, 11, 'r').put(108, 8, 'G').put(114, 5, 'K').put(120, 11, 'r').fill(124, 128, 8, 11, '#').put(126, 3, 'X').put(132, 11, 'r');
      b.ground(150, 189).put(154, 11, 'r').put(160, 6, 'K').put(176, 11, 'E');
      return b;
    } },
  { id: 'kirby2', camp: 'kirby', tag: '2', name: 'CASTLE LOLOLOL', theme: 'kcastle', card: 'dream', rules: PUFF, goal: 'star',
    build() { // walls too tall to jump. Good thing you're a balloon
      const b = LB(170);
      b.ground(0, 30).put(2, 11, '@').put(8, 11, 'r').fill(14, 15, 6, 11, '#').put(20, 11, 'r').put(26, 6, 'K');
      b.ground(31, 70).fill(36, 37, 4, 11, '#').put(42, 11, 'r').put(48, 7, 'G').put(54, 11, 'r').fill(60, 61, 5, 11, '#').put(66, 11, 'C');
      b.put(74, 6, 'G').put(78, 9, 'G');
      b.ground(81, 120).fill(81, 120, 0, 2, '#').put(86, 11, 'r').put(92, 11, 'r').fill(98, 99, 7, 11, '#').put(104, 6, 'K').put(110, 11, 'r').put(114, 11, 'C');
      b.ground(129, 169).put(134, 11, 'r').fill(140, 141, 5, 11, '#').put(150, 11, 'r').put(162, 11, 'E');
      return b;
    } },
  { id: 'kirby3', camp: 'kirby', tag: '3', name: 'FLOAT ISLANDS', theme: 'kfloat', card: 'dream', rules: PUFF, goal: 'star',
    build() { // islands. The sea is below them. You can't swim in it. It's a bottomless sea
      const b = LB(190);
      b.ground(0, 20).put(2, 11, '@').put(10, 11, 'r').put(16, 6, 'K');
      b.put(25, 4, 'K').ground(30, 42, 10).put(36, 9, 'r').row(44, 5, '$$$$$').ground(51, 62, 8).put(56, 7, 'r');
      b.put(66, 5, 'K').ground(71, 84, 11).put(76, 10, 'r').put(82, 10, 'C').put(88, 4, 'K');
      b.ground(93, 104, 9).put(97, 8, 'r').put(101, 8, 'r').put(108, 4, 'K').ground(113, 126, 10).put(119, 9, 'r');
      b.ground(135, 189).put(142, 11, 'r').put(150, 6, 'K').put(178, 11, 'E');
      return b;
    } },
  { id: 'kirby4', camp: 'kirby', tag: '4', name: 'BUBBLY CLOUDS', theme: 'kcloud', card: 'dream', rules: PUFF, goal: 'star',
    build() {
      const b = LB(190);
      b.ground(0, 16).put(2, 11, '@').put(10, 11, 'r');
      b.plat(24, 30, 9).put(27, 8, 'r').plat(38, 44, 7).put(41, 6, 'r').put(34, 4, 'K').plat(52, 58, 9).put(48, 6, 'G').plat(66, 72, 6).row(66, 5, '$$$$$$$').put(62, 9, 'K');
      b.ground(80, 96).put(84, 11, 'r').put(90, 11, 'C').plat(104, 110, 8).put(100, 5, 'G').plat(118, 124, 6).put(121, 5, 'r').put(114, 9, 'K').plat(132, 138, 9).put(128, 4, 'K').plat(146, 152, 7).put(142, 8, 'G');
      b.ground(160, 189).put(166, 11, 'r').put(176, 11, 'E');
      return b;
    } },
  { id: 'kirby5', camp: 'kirby', tag: '5', name: 'MT. DEDEDUE', theme: 'kmt', card: 'dream', rules: PUFF, goal: 'star', boss: { id: 'dedede', at: 30 },
    build() {
      const b = LB(60);
      b.ground(0, 59).put(3, 11, '@').put(12, 11, '+').row(16, 10, '$$$$').put(55, 11, 'E');
      return b;
    } },
);
