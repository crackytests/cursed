'use strict';
// ================= BONUS CARTS, whip family: CARLVANIA =================
// rules.vania: committed jumps (no steering in the air), knockback, candles that drop things. The whip proper,
// subweapon currency and the connected castle belong to the Carlvania expansion wave.

// ---------------- whip-family art ----------------
// BAT. MEDUSA HR (she has notes on your performance). SKELETON STAFF (bones, a tie). CANDLES (break them, things fall out)
XS.bat = [0, 1].map(f => outline(spr(16, 10, g => { g.e(8, 5, 3, 3, 2); g.p(6, 2, 2); g.p(10, 2, 2); g.p(7, 4, 4); g.p(9, 4, 4);
  if (f) { g.r(0, 6, 5, 2, 2); g.r(11, 6, 5, 2, 2); g.r(1, 8, 3, 1, 2); g.r(12, 8, 3, 1, 2); } else { g.r(0, 2, 5, 2, 2); g.r(11, 2, 5, 2, 2); g.r(1, 1, 3, 1, 2); g.r(12, 1, 3, 1, 2); } }), 15));
XS.medusa = [0, 1].map(f => outline(spr(14, 14, g => { g.e(7, 8, 5.5, 5.5, 5); g.e(7, 9, 4, 3.5, 2); g.p(5, 8, 8); g.p(9, 8, 8); g.r(6, 11, 3, 1, 8); for (let i = 0; i < 4; i++) g.line(2 + i * 3, 4, 1 + i * 3 + (f ? 1 : -1), 0, 6); }), 15));
XS.skel = [0, 1].map(f => outline(spr(14, 24, g => { g.e(7, 4, 4, 4, 3); g.p(5, 4, 15); g.p(8, 4, 15); g.r(6, 7, 3, 1, 12); g.r(6, 9, 3, 8, 3); for (const y of [10, 12, 14]) g.r(4, y, 7, 1, 3); g.r(7, 9, 1, 4, 4);
  g.line(4, 10, 1, 15, 3); g.line(10, 10, 13, 14, 3); g.line(6, 17, f ? 3 : 5, 23, 3); g.line(8, 17, f ? 11 : 9, 23, 3); }), 15));
XS.bone = outline(spr(8, 8, g => { g.line(1, 1, 6, 6, 3); g.r(0, 0, 2, 2, 3); g.r(6, 6, 2, 2, 3); g.r(0, 2, 1, 1, 3); g.r(7, 5, 1, 1, 3); }), 15);
XS.candle = [0, 1].map(f => outline(spr(8, 16, g => { g.r(2, 6, 4, 8, 3); g.r(0, 13, 8, 3, 10); g.r(3, 14, 2, 2, 13); g.e(4, 3, 2, 3, f ? 14 : 10); g.p(4, 3 + f, 3); }), 15));
// COUNT DRACUBOSS: only hittable while the cape is open. That's the rule
XS.dracu = [0, 1].map(f => outline(spr(28, 40, g => {
  if (f) { g.r(0, 12, 28, 22, 1); g.r(3, 14, 22, 18, 4); g.r(10, 12, 8, 28, 2); g.r(12, 12, 4, 10, 3); g.e(3, 33, 3, 2, 5); g.e(25, 33, 3, 2, 5); }
  else { g.r(5, 12, 18, 28, 1); g.r(5, 12, 18, 1, 2); g.e(14, 16, 2, 2, 10); }
  g.r(6, 8, 4, 10, 4); g.r(18, 8, 4, 10, 4); g.e(14, 6, 5, 6, 5); g.r(9, 0, 10, 3, 15); g.p(14, 3, 15); g.p(12, 6, 4); g.p(16, 6, 4); g.r(12, 10, 5, 1, 15); g.p(12, 11, 3); g.p(16, 11, 3);
}), 15));

// ---------------- whip-family foes ----------------
Object.assign(FOES, {
  a: { kind: 'bat', w: 14, h: 8, hp: 1,
    ai(e) { if (!e.go) { if (Math.abs(PL.x - e.x) < 110 && PL.y > e.y) { e.go = 1; e.dir = Math.sign(PL.x - e.x) || -1; } return; }
      e.go++; e.x += e.dir * 1.3; e.y = e.by + Math.min(e.go, 40) * .9 + Math.sin(e.go * .08) * 12; if (e.go > 400) e.dead = 1; },
    draw: (e, sx, sy, f, fl, tn) => draw(XS.bat[e.go ? (e.t >> 3) & 1 : 0], sx - 1, sy - 1, XP.bn, fl, tn) },
  d: { kind: 'medusa', w: 12, h: 12, hp: 1, // they keep coming. That's the rule
    ai(e) { e.dir = -1; e.x -= 1.1; e.y = e.by + Math.sin(e.t * .05) * 28; if (e.x < camX - 40 && PL.x < LV.w * TS - W) e.x = camX + W + 20 + rnd(60); },
    draw: (e, sx, sy, f, fl, tn) => draw(XS.medusa[(e.t >> 3) & 1], sx - 1, sy - 1, XP.bf, fl, tn) },
  p: { kind: 'skel', w: 12, h: 24, hp: 2,
    ai(e) { walkStep(e, .35); if (e.t % 140 === 70 && Math.abs(PL.x - e.x) < 180) { const d = Math.sign(PL.x - e.x) || 1; SHOTS.push({ x: e.x + 3, y: e.y, w: 8, h: 8, vx: d * 1.5, vy: -4.2, ay: .15, t: 160, bongable: 1, spr: XS.bone, P: XP.bn }); sfx('tick'); } },
    draw: simpleDraw(XS.skel, XP.bn) },
  i: { kind: 'candle', w: 8, h: 16, hp: 1, ai() {}, touch: () => true,
    onDie(e) { sfx('crash'); FX.push({ k: 'puff', x: e.x + 4, y: e.y + 4, t: 16 }); ENTS.push(Math.random() < .25 ? { kind: 'pretzel', x: e.x - 3, y: e.y, w: 14, h: 12, vy: -2, drop: 1 } : { kind: 'bux', x: e.x - 1, y: e.y + 4, w: 10, h: 10, vy: -2, drop: 1 }); return true; },
    draw: (e, sx, sy, f, fl, tn) => draw(XS.candle[(frame >> 3) & 1], sx, sy, XP.bn, false, tn) },
});

// ---------------- whip-family bosses ----------------
Object.assign(BOSSES, {
  // CARLVANIA: COUNT DRACUBOSS. Teleports in, opens the cape, three fireballs, leaves
  dracu() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'COUNT DRACUBOSS', hp: 12, max: 12, x: x0 + 13 * TS, y: floor - 40, w: 24, h: 40, dir: -1, t: 0, flash: 0, st: 'in', a: 0,
      open() { return this.st === 'in' && this.t > 36 && this.t < 100; },
      hitbox() { return this.dying || this.a < .9 ? none : { x: this.x + 4, y: this.y + 2, w: 16, h: 38 }; },
      hit(b) { if (!this.open()) return clink(b); this.hp--; bossHitFlash(this);
        if (this.hp === 8) quip('WHAT IS A MAN?', this); if (this.hp === 4) quip('A MISERABLE PILE OF EMAILS.', this);
        if (this.hp <= 0) bossDown(this, async () => { quip('HAVE AT YOU. LATER.'); openArena(); }); },
      fire(z) { if (!this.dying && this.open() && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 24, R = x0 + 17 * TS - this.w;
        if (this.st === 'in') { this.a = Math.min(1, this.a + .04); this.dir = PL.x < this.x + 12 ? -1 : 1;
          if (this.t === 50) { for (const vy of [-.5, 0, .5]) SHOTS.push({ x: this.x + 6, y: this.y + 18, w: 14, h: 8, vx: this.dir * 2, vy, t: 240, fire: 1, solid: 0, spr: XS.fireball, P: XP.bong }); sfx('crash'); }
          if (this.t > (this.hp > 6 ? 120 : 100)) { this.st = 'out'; this.t = 0; } }
        else { this.a = Math.max(0, this.a - .05); if (this.a <= 0) { let nx, n = 0; do nx = L + Math.random() * (R - L); while (Math.abs(nx - PL.x) < 56 && ++n < 20); this.x = nx; this.st = 'in'; this.t = 0; } }
        if (this.a > .5) bossTouch(this, { x: this.x + 4, y: this.y + 2, w: 16, h: 38 }, false);
      },
      draw() { if (this.a < 1 && (frame & 1) && this.a < .7) return; if (this.a <= .1) return; draw(XS.dracu[this.open() ? 1 : 0], this.x - 2 - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
});

// ---------------- whip-family outfits ----------------
OUTFITS.push(
  { id: 'whip', name: 'VAMPIRE KILLER', blurb: 'IT IS STILL A BONG', c: { 5: '#6d4924', 6: '#b6926d', 10: '#6d4924', 13: '#492400' }, acc: 'gloves', camp: 'vania' },
  { id: 'alucarl', name: 'ALUCARL', blurb: 'HALF VAMPIRE. ALL CARL.', c: { 2: '#ffdbdb', 5: '#dbdbdb', 6: '#ffffff', 10: '#242436', 13: '#242436', 15: '#db2424' }, acc: 'cape', camp: 'vania', clear: 1 },
);

// ---------------- whip-family music ----------------
Object.assign(TRACKS, {
  cvania: { bpm: 160, ch: [
    { ins: 'lead', n: 'D5 . A4 . D5 . F5 - E5 . D5 . C5 . A4 - A#4 . A4 . G4 . A4 - - . D5 . A4 . D5 . G5 - F5 . E5 . D5 . C#5 - D5 - - - - - . .' },
    { ins: 'bass', n: 'D2 D2 D3 D2 D2 D3 D2 D3 A#1 A#1 A#2 A#1 C2 C2 C3 C2 D2 D2 D3 D2 D2 D3 D2 D3 A1 A1 A2 A1 D2 . D2 .' },
    { ins: 'organ', vol: .3, n: 'D4 - - - - - - - A#3 - - - C4 - - - D4 - - - - - - - A3 - - - D4 - - -' },
    { drum: 1, vol: .55, n: 'k . h k s . h . k . h k s . s h' }] },
});

// ---------------- whip-family levels ----------------
const VANIA = { vania: 1 };
LEVELS.push(
  // ======== CARLVANIA ========
  { id: 'vania1', camp: 'vania', tag: '1', name: 'ENTRANCE', theme: 'vania', outfit: 'whip', card: 'vania', rules: VANIA, goal: 'door',
    build() {
      const b = LB(170);
      b.ground(0, 60).put(2, 11, '@').put(6, 9, 'i').put(14, 9, 'i').put(18, 11, 'p').put(22, 9, 'i').put(30, 5, 'a').put(36, 11, 'p').fill(42, 43, 10, 11, '#').put(46, 9, 'i').put(50, 5, 'a').put(56, 11, 'C');
      b.plat(63, 65, 10).plat(68, 70, 8).plat(73, 75, 10).row(68, 7, '$$$');
      b.ground(78, 120).put(80, 9, 'i').put(86, 11, 'p').put(92, 6, 'd').put(96, 9, 'i').fill(100, 101, 10, 11, '#').put(106, 5, 'a').put(112, 9, 'i').put(116, 11, 'C');
      b.plat(122, 124, 10).plat(127, 129, 10).put(128, 6, 'X');
      b.ground(132, 169).put(136, 11, 'p').put(140, 9, 'i').put(146, 6, 'd').put(152, 11, 'p').put(158, 9, 'i').put(164, 11, 'E');
      return b;
    } },
  { id: 'vania2', camp: 'vania', tag: '2', name: 'HALLWAY', theme: 'vhall', card: 'vania', rules: VANIA, goal: 'door',
    build() { // the medusa heads. You knew
      const b = LB(160);
      b.ground(0, 40).put(2, 11, '@').put(8, 9, 'i').put(14, 11, 'p').put(20, 9, 'i').put(26, 6, 'd').put(32, 9, 'i').put(36, 11, 'C');
      b.plat(43, 45, 10).plat(48, 50, 9).plat(53, 55, 10).plat(58, 60, 9).put(52, 6, 'd');
      b.ground(63, 100).put(66, 9, 'i').put(72, 11, 'p').fill(76, 77, 10, 11, '#').put(82, 5, 'a').put(86, 5, 'a').put(90, 9, 'i').put(96, 11, 'C');
      b.ground(101, 104).plat(107, 109, 10).plat(112, 114, 10).plat(117, 119, 10).put(114, 6, 'd');
      b.ground(122, 159).put(126, 9, 'i').put(130, 11, 'p').put(136, 11, 'p').put(142, 6, 'd').put(148, 9, 'i').put(154, 11, 'E');
      return b;
    } },
  { id: 'vania3', camp: 'vania', tag: '3', name: 'CLOCK TOWER', theme: 'vclock', card: 'vania', rules: VANIA, goal: 'door',
    build() { // up, then down. The clock is wrong. It's always 9 AM
      const b = LB(160);
      b.ground(0, 20).put(2, 11, '@').put(10, 9, 'i').put(16, 11, 'p');
      b.ground(21, 30, 10).put(26, 7, 'i').ground(31, 40, 8).put(36, 7, 'p').ground(41, 50, 6).put(46, 3, 'i').put(48, 1, 'a').row(42, 5, '$$$');
      b.ground(54, 70, 7).put(58, 6, 'C').put(62, 4, 'i').put(66, 6, 'p').put(68, 2, 'a');
      b.ground(71, 90, 9).put(76, 6, 'i').put(82, 8, 'p').put(86, 3, 'd').ground(91, 110, 11).put(96, 8, 'i').put(102, 10, 'p').put(106, 10, 'C');
      b.plat(113, 115, 9).plat(118, 120, 7).plat(123, 125, 9).put(120, 3, 'a');
      b.ground(128, 159).put(132, 9, 'i').put(138, 11, 'p').put(144, 6, 'd').put(154, 11, 'E');
      return b;
    } },
  { id: 'vania4', camp: 'vania', tag: '4', name: 'COURTYARD', theme: 'vania', card: 'vania', rules: VANIA, goal: 'door',
    build() {
      const b = LB(170);
      b.ground(0, 34).put(2, 11, '@').put(8, 9, 'i').put(14, 11, 'p').put(20, 5, 'a').put(24, 9, 'i').put(30, 11, 'p');
      b.plat(37, 39, 10).plat(42, 44, 9).plat(47, 49, 10).put(44, 5, 'd').ground(52, 90).put(56, 11, 'C').put(60, 9, 'i').put(66, 11, 'p').put(72, 11, 'p').fill(78, 79, 10, 11, '#').put(84, 9, 'i').put(88, 4, 'a');
      b.plat(93, 95, 10).plat(98, 100, 8).plat(103, 105, 10).plat(108, 110, 9).put(100, 4, 'd').put(108, 5, 'd');
      b.ground(113, 169).put(116, 11, 'C').put(120, 9, 'i').put(126, 11, 'p').put(132, 5, 'a').put(136, 5, 'a').put(140, 9, 'i').put(146, 11, 'p').put(150, 6, 'd').put(164, 11, 'E');
      return b;
    } },
  { id: 'vania5', camp: 'vania', tag: '5', name: 'THE KEEP', theme: 'vkeep', card: 'vania', rules: VANIA, goal: 'door', boss: { id: 'dracu', at: 30 },
    build() {
      const b = LB(60);
      b.ground(0, 59).put(3, 11, '@').put(10, 9, 'i').put(16, 9, 'i').put(22, 9, 'i').put(55, 11, 'E');
      return b;
    } },
);
