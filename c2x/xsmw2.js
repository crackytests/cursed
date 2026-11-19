'use strict';
// ================= BONUS CARTS, plumber family part 2: SUPER CARL WORLD 2: DINO ISLAND =================
// rules.smw2: Carl rides a dino (the parcel-Carl rides along). The tongue swallows foes into EGGS; A throws
// one egg at a time (eggs ricochet and respect walls). Flutter: hold B in the air. Ground pound: DOWN+A in
// the air. A hit pops the passenger bubble: the dino flees, Carl rides the invuln, spare dinos wait ahead.

const SMW2 = { blocks: 1, smw2: 1, nolite: 1 };

// ---------------- dino island mechanics ----------------
function smw2Post(dir) {
  // the mount: every course starts mounted, and after a hit the bubble (the hurt invuln) ends
  // with a fresh dino catching up: transformations return to a valid riding state
  if (RULES.smw2 && !PL.dino && !PL.dead && PL.hurt <= 0 && frame % 2 === 0) { catchDino(); }
  // flutter: hold B airborne
  if (PL.dino && !PL.on && held.b && PL.vy > 0) PL.vy = Math.min(PL.vy, .8);
  // ground pound: DOWN + A airborne
  if (PL.dino && !PL.on && held.down && pressed.a && !PL.pound) { PL.pound = 1; PL.vx = 0; PL.vy = 6; sfx('alert'); if (!PL.saidPound) { PL.saidPound = 1; quip('GROUND. POUND.'); } }
  if (PL.pound) {
    PL.vy = 6.4; PL.vx = 0;
    if (PL.on || solidAt(Math.floor((PL.x + 5) / TS), Math.floor((PL.y + PL.h + 1) / TS))) {
      PL.pound = 0; post.shake = 2; SHAKE = 8;
      const tx = Math.floor((PL.x + 5) / TS), ty = Math.floor((PL.y + PL.h + 2) / TS);
      if (tileAt(tx, ty) === 'Z') smash(tx, ty); // pound cracks rock
      const blast = { x: PL.x - 26, y: PL.y + PL.h - 8, w: PL.w + 52, h: 16 };
      for (const e of ENTS) if (e.foe && !e.dead && e.kind !== 'monitor' && overlap(blast, e)) hitFoe(e, 6, 'pound');
      for (let i = 0; i < 6; i++) FX.push({ k: 'puff', x: PL.x + rnd(40) - 20, y: PL.y + PL.h, t: 16 });
    }
  }
  // tongue and eggs: A grabs a foe (into the egg basket, up to 6) or throws an egg
  if (pressed.a && PL.dino && !PL.pound) {
    if (PL.eggs > 0) { PL.eggs--; throwEgg(); }
    else {
      PL.tongue = 14;
      let best = null, bd = 40;
      for (const e of ENTS) if (e.foe && !e.dead && e.kind !== 'monitor') {
        const dx = (e.x + e.w / 2) - (PL.x + 5 + PL.face * 14), dy = Math.abs(e.y + e.h / 2 - PL.y - 10);
        if (dx * PL.face > -8 && Math.abs(dx) < bd && dy < 22) { bd = Math.abs(dx); best = e; }
      }
      if (best) {
        hitFoe(best, 99, 'eat'); sfx('get');
        if (!PL.saidEgg) { PL.saidEgg = 1; quip('EGG. FROM THAT.'); }
        PL.eggs = (PL.eggs | 0) + ((PL.eggs | 0) < 6 ? 1 : 0);
      }
    }
  }
}
function catchDino() { PL.dino = 1; sfx('get'); if (!PL.saidRemount) { PL.saidRemount = 1; quip('SPARE DINO.'); } }
BONUS_ENTS[':'] = (wx, wy) => ({ kind: 'eggbox', x: wx, y: wy - 8, w: 16, h: 24, cd: 0,
  upd(e) { if (e.cd > 0) e.cd--; if (!e.cd && !PL.dead && overlap(PL,e) && (PL.eggs | 0) < 6) {
    PL.eggs = (PL.eggs | 0) + 1; e.cd = 12; sfx('get');
  } return 1; },
  draw(e,sx,sy) { rectF(sx,sy + 8,16,16,hex('#ffdb24')); frameRect(sx,sy + 8,16,16,hex('#6d4924'));
    circF(sx + 8,sy + 16,6,WHITE); circF(sx + 7,sy + 14,2,hex('#24b624')); } });
function throwEgg() { // the egg: a white ricochet that respects walls and carries the throw
  const e = { x: PL.x + 5 + PL.face * 12, y: PL.y + 4, w: 10, h: 12, vx: PL.face * 3.4 + PL.vx * .5, vy: -1.6, t: 240, thrown: 'egg',
    upd(p) {
      p.vy = Math.min(p.vy + .2, 3.4);
      const nx = p.x + p.vx, col = Math.floor((p.vx > 0 ? nx + p.w : nx) / TS);
      if (solidAt(col, Math.floor((p.y + 6) / TS))) { p.vx = -p.vx * .8; p.x = col * TS + (p.vx > 0 ? 0 : TS - p.w); sfx('land'); if (Math.abs(p.vx) < .6) { p.dead = 1; FX.push({ k: 'puff', x: p.x + 5, y: p.y + 6, t: 14 }); } } else p.x = nx;
      p.y += p.vy; const fy = Math.floor((p.y + p.h) / TS);
      if (p.vy > 0 && solidAt(Math.floor((p.x + 5) / TS), fy)) { p.y = fy * TS - p.h; p.vy = -p.vy * .5; if (Math.abs(p.vy) < .8) p.vy = 0; }
      if (p.vy < 0 && solidAt(Math.floor((p.x + 5) / TS), Math.floor(p.y / TS))) { p.y = (Math.floor(p.y / TS) + 1) * TS; p.vy = .4; }
      for (const f of ENTS) if (f.foe && !f.dead && f.kind !== 'monitor' && overlap(p, f)) { hitFoe(f, 6, 'egg'); p.vx = -p.vx * .7; }
      if (BOSS && !BOSS.dying && BOSS.hit && overlap(p, BOSS.hitbox())) { BOSS.hit({ x: p.x, y: p.y, thrown: 'egg' }); p.dead = 1; }
      if (!(--p.t) || p.y > LV.h * TS) p.dead = 1;
      if (p.dead) FX.push({ k: 'puff', x: p.x + 5, y: p.y + 6, t: 14 });
    },
    draw(p, sx, sy) { circF(sx + 5, sy + 6, 6, hex('#f8f8f8')); circF(sx + 3, sy + 4, 2, hex('#ffdb24')); if (frame & 8) { pset(sx + 5, sy + 6, hex('#24b624')); } } };
  ENTS.push(e); sfx('get'); if (!PL.saidThrow2) { PL.saidThrow2 = 1; quip('EGG, AWAY.'); }
}
// HUD: the egg basket rides with the lighter bar slot (no lighter in this ruleset)
function smw2Hud() {
  if (RULES.smw2) { for (let i = 0; i < 6; i++) { const c = i < PL.eggs ? hex('#f8f8f8') : hex('#49496d'); circF(126 + i * 9, 7, 3, c); circF(126 + i * 9, 5, 2, c); } }
}
// bosses: twelve enlarged set pieces — bigger sprites, scenery-scaled hp, all egg-throwable
function smw2Big(name, hp, jump) {
  return () => {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name, hp, max: hp, x: x0 + 12 * TS, y: floor - 40, w: 30, h: 36, dir: -1, t: 0, flash: 0, vy: 0,
      hitbox() { return this.dying ? none : { x: this.x + 4, y: this.y + 6, w: 22, h: 30 }; },
      hit(b) { if (this.dying) return; this.hp -= b && b.thrown === 'egg' ? 2 : 1; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip('ENLARGED. DEFEATED.'); openArena(); }); },
      fire(z2) { if (!this.dying && frame % 10 === 0 && overlap(z2, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        this.dir = PL.x < this.x + 15 ? -1 : 1;
        this.vy += .3; this.y += this.vy; const fy = Math.floor((this.y + this.h) / TS);
        if (this.vy > 0 && solidAt(Math.floor((this.x + 15) / TS), fy)) { this.y = fy * TS - this.h; this.vy = 0; if (this.t % (jump ? 120 : 160) > (jump ? 100 : 140)) this.vy = -6.2; }
        if (this.t % (jump ? 80 : 120) === 50) { SHOTS.push({ x: this.x + (this.dir > 0 ? 30 : -12), y: this.y + 10, w: 10, h: 10, vx: Math.sign(PL.x - this.x) * 2.1, vy: -3, ay: .12, t: 220, solid: 0, spr: XS.pellet, P: XP.foe, burn: 1, bongable: 1 }); sfx('crash'); }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { const f = this.flash & 2 ? WHITE : 0, x = this.x - camX, y = this.y - camY;
        const big = hp > 8 ? 1.2 : 1;
        rectF(x + 4 + (big ? 2 : 0), y + 6, 22 * big, 26 * big, hex('#4949db')); rectF(x + 6, y, 16 * big, 8 * big, hex('#db2424'));
        rectF(x + 9, y + 2, 4, 4, hex('#242424')); rectF(x + 16, y + 2, 4, 4, hex('#242424'));
        rectF(x + 10, y + 14, 10, 4, hex('#ffdb24')); glyphOn2(x, y + 4);
        tint(x, y, 30 * big, 32 * big, f, 0); },
    };
    return B;
  };
}
// bosses 1-12: the twelve enlarged set pieces, in pairs per world
Object.assign(BOSSES, {
  sw2b1: smw2Big('THE BIG GOON', 8, 0), sw2b2: smw2Big('THE BIG CHART', 9, 1),
  sw2b3: smw2Big('THE VINE THING', 9, 0), sw2b4: smw2Big('THE JUNGLE PROWLER', 10, 1),
  sw2b5: smw2Big('THE CHALK BLOB', 10, 0), sw2b6: smw2Big('THE CAVE DIGGER', 11, 1),
  sw2b7: smw2Big('THE CLIFF HOPPER', 11, 0), sw2b8: smw2Big('THE SUNSET WIDE ONE', 12, 1),
  sw2b9: smw2Big('THE DOCK WARDEN', 12, 0), sw2b10: smw2Big('THE SNOW PLOW', 13, 1),
  sw2b11: smw2Big('THE LAVA CLERK', 13, 0), sw2b12: smw2Big('THE BIGGEST GOON', 15, 1),
});
// themes + music: the island, the island at night, the caves, the jungle, the cliffs, the docks
Object.assign(XTHEMES, {
  s2isle: { P: tpal('#0a2410', '#127012', '#24b624', '#92ff49', '#0a2010', '#247012', '#ffdb24'), sky: ['#49b6db', '#dfffff'], kind: 'nes', tile: 'brick', grass: true, far: '#24926d', mid: '#0a3624', music: 'csml' },
  s2night: { P: tpal('#0a0a2a', '#1c1c49', '#3a3a70', '#b6b6ff', '#06103a', '#123649', '#ffdb24'), sky: ['#0a0024', '#12104a'], kind: 'nes', tile: 'brick', grass: true, far: '#1c0a49', mid: '#0a0024', music: 'cnight' },
  s2cave: { P: tpal('#041c30', '#0a4a6d', '#2486b6', '#92dbff', '#020c14', '#0a4a6d', '#6dffff'), sky: ['#001020', '#0a4a6d'], kind: 'cave', tile: 'brick', grass: false, far: '#000814', mid: '#020c14', music: 'csea' },
  s2jung: { P: tpal('#0a2010', '#12703a', '#24b649', '#92ff49', '#04180c', '#12703a', '#ffdb24'), sky: ['#12104a', '#24496d'], kind: 'nes', tile: 'brick', grass: true, far: '#0a2a1a', mid: '#04180c', music: 'clamp' },
  s2cliff: { P: tpal('#3a1a00', '#7a4a0a', '#db9a24', '#ffe08a', '#120a04', '#3a2808', '#ffdb24'), sky: ['#ff8a49', '#ffd280'], kind: 'nes', tile: 'brick', grass: true, far: '#7a3a0a', mid: '#3a1a00', music: 'csml' },
  s2docks: { P: tpal('#0a2449', '#127092', '#49c6db', '#dbffff', '#041830', '#0a3649', '#ffdb24'), sky: ['#0a3649', '#2470b6'], kind: 'nes', tile: 'brick', grass: false, far: '#061c30', mid: '#041830', music: 'clamp' },
  s2snow: { P: tpal('#12365f', '#2470b6', '#92dbff', '#dbffff', '#0a1c36', '#123a5f', '#ffffff'), sky: ['#4986b6', '#b6dbff'], kind: 'nes', tile: 'brick', grass: true, far: '#92b6db', mid: '#4986b6', music: 'csea' },
  s2lava: { P: tpal('#1a0800', '#4a1c00', '#8a3c00', '#ffc86d', '#0a0400', '#1a0800', '#ff4924'), sky: ['#0a0400', '#1a0800'], kind: 'castle', tile: 'stone', grass: false, far: '#040200', mid: '#0a0400', music: 'ccastle' },
});
// catalog entry
CATALOG.find(c => c.id === 'smw2').ready = 1;
CATALOG.find(c => c.id === 'smw2').howto = ['THE TONGUE SWALLOWS FOES.', 'A THROWS THE EGG BACK.', 'DOWN+A GROUND POUNDS.'];
CATALOG.find(c => c.id === 'smw2').order = () => {
  const ids = [];
  const worlds = ['a', 'b', 'c', 'd', 'e', 'f'];
  for (const w2 of worlds) for (let n = 1; n <= 8; n++) ids.push('sw2' + w2 + n);
  for (let n = 1; n <= 6; n++) ids.push('sw2g' + n);
  return ids;
};
Object.assign(FOES, {
  8: { kind: 'shyguy', w: 14, h: 14, hp: 1, sp: .5, walk: 1, draw: simpleDraw(XS.goonba, XP.bf) },
});
// outfit
OUTFITS.push(
  { id: 'eggcourier', name: 'EGG COURIER', blurb: 'DELIVERY DINO.', c: { 10: '#24b624', 15: '#f8f8f8' }, acc: 'dinohat', camp: 'smw2' },
  { id: 'dinoexpress', name: 'DINO EXPRESS', blurb: 'ACCEPTED. DISPUTED.', c: { 5: '#492400', 6: '#b69249', 10: '#24b624', 15: '#ffdb24' }, acc: 'stache', camp: 'smw2', clear: 1 },
);
// ---------------- DINO ISLAND: authored journeys, two set pieces per region ----------------
const SW2_NAMES = [
  ['COURIER MEADOW', 'BRIDGE DELIVERY', 'THE EGG GALLERY', 'BIG GOON YARD', 'CELLAR PARCEL', 'TIDE POOLS', 'CLOUD EXPRESS', 'THE CHART KEEP'],
  ['LANTERN WALK', 'MOON ROOFS', 'THE HAUNTED HALL', 'VINE COURTYARD', 'LANTERN VAULT', 'STAR CANOPY', 'NIGHT DOCKS', 'THE JUNGLE PROWLER'],
  ['CHALK TUNNELS', 'SPLIT CAVERN', 'CRACKED CACHE', 'BLOB CHAMBER', 'UNDER THE ROCK', 'FLOODED GALLERY', 'CAVE CHIMNEYS', 'THE CAVE DIGGER'],
  ['CLIFF POST', 'LONG FLUTTER', 'RIDGE STAIRS', 'HOPPER LEDGE', 'SUNSET BRIDGES', 'HIGH ROAD', 'CANYON CROSSING', 'THE WIDE ONE'],
  ['CARGO DOCKS', 'PIPE DELIVERY', 'SUBMERGED HOLD', 'DOCK WARDEN', 'ICE SHELVES', 'SNOW ROOFS', 'FROZEN CHANNEL', 'THE SNOW PLOW'],
  ['HOT MAIL', 'ASH GALLERY', 'FIRE BRIDGES', 'LAVA CLERK', 'FURNACE CELLAR', 'THE LAST RUNWAY', 'KEEP APPROACH', 'THE BIGGEST GOON']
];
const SW2_ROUTES = [
  [
    b => b.fill(28, 44, 11, 11, '#').fill(60, 78, 10, 11, '#').put(34, 10, '8').put(70, 9, '8').plat(122, 143, 10).row(124, 9, '$$$$$'),
    b => b.fill(30, 74, 12, 13, '.').plat(30, 42, 11).plat(47, 59, 10).plat(64, 74, 11).plat(118, 139, 8).plat(148, 166, 10),
    b => b.fill(26, 42, 10, 11, '#').plat(46, 62, 8).fill(66, 86, 4, 5, '#').put(36, 9, '8').put(54, 7, '8').fill(124, 165, 5, 6, '#').put(146, 11, '8'),
    b => b.fill(28, 42, 10, 11, '#').put(54, 11, '8').plat(72, 88, 9),
    b => b.plat(24, 40, 10).plat(46, 62, 8).fill(64, 78, 8, 8, 'Z').row(67, 10, '$$$$$$$').fill(124, 158, 5, 6, '#'),
    b => b.fill(28, 40, 10, 11, '#').fill(52, 68, 8, 11, '#').put(44, 10, 'f').fill(124, 138, 9, 11, '#').fill(150, 168, 8, 11, '#').put(144, 10, 'f'),
    b => b.fill(26, 82, 12, 13, '.').plat(26, 38, 11).plat(44, 57, 9).plat(63, 82, 10).plat(120, 137, 10).plat(145, 166, 8),
    b => b.fill(22, 58, 5, 6, '#').put(38, 11, '8').fill(72, 88, 10, 11, '#')
  ], [
    b => b.plat(24, 44, 10).plat(52, 70, 8).put(58, 7, '9').fill(122, 162, 6, 7, '#').put(142, 11, 'h'),
    b => b.fill(30, 79, 12, 13, '.').plat(30, 45, 10).plat(51, 65, 8).plat(71, 79, 10).plat(124, 148, 9).put(140, 8, '9'),
    b => b.fill(20, 84, 2, 3, '#').fill(38, 61, 6, 7, '#').put(30, 10, 'h').put(75, 11, '8').fill(122, 134, 10, 11, '#').put(157, 8, 'h'),
    b => b.fill(22, 36, 10, 11, '#').fill(40, 52, 8, 11, '#').plat(66, 84, 9).put(68, 8, '8'),
    b => b.plat(26, 42, 10).fill(48, 74, 9, 9, 'Z').row(52, 11, '$$$$$$$').fill(126, 148, 5, 6, '#').put(164, 10, 'h'),
    b => b.plat(22, 38, 10).plat(44, 62, 8).plat(68, 86, 6).row(71, 5, '$$$$$$').plat(120, 142, 8).plat(150, 172, 10),
    b => b.fill(28, 51, 8, 9, '#').put(66, 10, 'f').fill(120, 145, 6, 7, '#').put(156, 10, 'f').put(166, 11, 'v'),
    b => b.plat(22, 38, 10).plat(46, 65, 8).fill(72, 86, 10, 11, '#').put(50, 7, '9')
  ], [
    b => b.fill(18, 84, 3, 4, '#').fill(38, 49, 10, 11, '#').fill(122, 170, 5, 6, '#').put(64, 11, '8'),
    b => b.fill(20, 36, 10, 11, '#').plat(42, 60, 8).plat(66, 85, 6).fill(120, 171, 4, 5, '#').row(134, 10, '$$$$$'),
    b => b.fill(24, 86, 2, 3, '#').plat(28, 44, 10).fill(48, 70, 9, 9, 'Z').row(52, 11, '$$$$$$').fill(130, 156, 8, 8, 'Z'),
    b => b.fill(22, 64, 5, 6, '#').fill(34, 38, 10, 11, '#').put(80, 11, '8'),
    b => b.fill(24, 83, 5, 6, '#').fill(36, 47, 10, 11, '#').fill(122, 156, 3, 4, '#').fill(138, 151, 10, 11, '#'),
    b => b.fill(24, 40, 8, 9, '#').fill(52, 86, 3, 4, '#').put(64, 10, 'f').fill(122, 139, 9, 11, '#').put(150, 10, 'v'),
    b => b.plat(24, 36, 10).plat(40, 54, 8).plat(58, 70, 6).plat(76, 87, 8).fill(124, 142, 10, 11, '#').plat(148, 168, 8),
    b => b.fill(22, 42, 10, 11, '#').fill(48, 78, 5, 6, '#').put(66, 11, '8')
  ], [
    b => b.fill(24, 84, 12, 13, '.').plat(24, 37, 11).plat(43, 56, 10).plat(62, 84, 9).plat(126, 142, 10).plat(150, 168, 8),
    b => b.fill(22, 84, 12, 13, '.').plat(22, 36, 11).plat(41, 57, 9).plat(62, 84, 8).fill(120, 170, 12, 13, '.').plat(120, 134, 10).plat(138, 141, 9).plat(145, 157, 8).plat(162, 170, 10),
    b => b.fill(24, 39, 10, 11, '#').fill(40, 58, 8, 11, '#').plat(64, 86, 6).plat(122, 143, 8).plat(150, 170, 10),
    b => b.fill(26, 55, 12, 13, '.').plat(26, 37, 11).plat(43, 55, 10).put(74, 11, '8'),
    b => b.fill(26, 84, 12, 13, '.').plat(26, 43, 10).plat(50, 66, 11).plat(73, 84, 10).fill(124, 162, 12, 13, '.').plat(124, 140, 11).plat(147, 162, 9),
    b => b.fill(28, 42, 10, 11, '#').plat(48, 64, 8).plat(70, 88, 6).plat(126, 148, 6).plat(154, 172, 8).row(130, 5, '$$$$$$$'),
    b => b.fill(26, 86, 12, 13, '.').plat(26, 38, 11).plat(44, 55, 9).plat(61, 72, 10).plat(78, 86, 8).plat(126, 143, 10).plat(150, 169, 9),
    b => b.plat(24, 38, 10).plat(46, 64, 8).plat(72, 86, 10).put(50, 7, '8')
  ], [
    b => b.fill(26, 46, 10, 11, '#').fill(58, 82, 6, 7, '#').put(68, 11, '8').plat(124, 142, 10).plat(146, 149, 9).fill(150, 167, 8, 11, '#'),
    b => b.fill(24, 26, 10, 11, 'P').fill(48, 50, 9, 11, 'P').fill(74, 76, 10, 11, 'P').fill(128, 164, 5, 6, '#'),
    b => b.fill(24, 72, 4, 5, '#').put(36, 10, 'f').put(78, 11, 'v').fill(124, 139, 9, 11, '#').fill(150, 166, 7, 8, '#'),
    b => b.fill(24, 48, 6, 7, '#').fill(62, 80, 10, 11, '#').put(36, 11, '8'),
    b => b.fill(28, 40, 10, 11, '#').plat(48, 68, 8).plat(76, 88, 10).fill(130, 132, 11, 11, '^').plat(140, 162, 9),
    b => b.fill(30, 76, 12, 13, '.').plat(30, 42, 10).plat(49, 63, 8).plat(70, 76, 10).plat(124, 146, 9).plat(154, 172, 7),
    b => b.fill(24, 42, 8, 9, '#').put(58, 10, 'f').fill(68, 86, 7, 8, '#').fill(124, 150, 5, 6, '#').put(164, 11, 'v'),
    b => b.fill(24, 39, 10, 11, '#').plat(46, 63, 8).fill(70, 72, 11, 11, '^')
  ], [
    b => b.fill(28, 31, 11, 11, '^').plat(40, 61, 10).put(72, 8, '%').fill(126, 142, 10, 11, '#').put(158, 11, '8'),
    b => b.fill(24, 84, 4, 5, '#').fill(36, 48, 10, 11, '#').put(68, 8, '%').fill(124, 152, 6, 7, '#'),
    b => b.fill(26, 82, 12, 13, '.').plat(26, 40, 11).plat(46, 62, 10).plat(68, 82, 11).put(58, 7, '%').fill(124, 127, 11, 11, '^'),
    b => b.fill(26, 43, 10, 11, '#').put(58, 8, '%').put(80, 11, '8'),
    b => b.plat(24, 40, 10).fill(48, 72, 9, 9, 'Z').row(51, 11, '$$$$$$$$').fill(124, 158, 4, 5, '#').put(170, 8, '%'),
    b => b.fill(28, 31, 11, 11, '^').fill(68, 71, 11, 11, '^').plat(46, 60, 9).plat(124, 145, 8).fill(158, 161, 11, 11, '^'),
    b => b.fill(24, 40, 10, 11, '#').fill(41, 60, 8, 11, '#').put(78, 8, '%').fill(126, 143, 6, 7, '#').put(156, 11, '2'),
    b => b.fill(24, 43, 5, 6, '#').put(56, 8, '%').fill(72, 87, 10, 11, '#')
  ]
];
for (let w = 0; w < 6; w++) for (let n = 1; n <= 8; n++) {
  const boss = n === 4 || n === 8;
  const d = { id: 'sw2' + 'abcdef'[w] + n, camp: 'smw2', tag: 'abcdef'[w].toUpperCase() + '-' + n,
    name: SW2_NAMES[w][n - 1], theme: ['s2isle', 's2night', 's2cave', 's2cliff', 's2docks', 's2lava'][w], card: 'nes', rules: SMW2,
    items: { '12,9': '+' }, build() {
      const b = LB(boss ? 200 : 200 + n * 5);
      b.ground(0, b.w - 1).put(2, 11, '@').put(8, 11, 'Y').put(12, 9, '?').put(16,11,':').row(16, 10, '$$$$');
      SW2_ROUTES[w][n - 1](b);
      b.ground(92, 110).put(100, 11, 'C');
      if (boss) b.ground(140, b.w - 1).put(136, 11, '8').put(152,11,':').put(180, 11, 'E');
      else b.put(b.w - 16, 11, 'E');
      return b;
    } };
  if (boss) d.boss = { id: 'sw2b' + (w * 2 + (n === 4 ? 1 : 2)), at: 150 };
  else d.goal = 'flag';
  if ((w === 0 && n === 6) || (w === 1 && n === 7) || (w === 2 && n === 6) || (w === 4 && (n === 3 || n === 7))) d.water = 8;
  if (w === 0 && n === 1) d.outfit = 'eggcourier';
  LEVELS.push(d);
}
// Six shorter mastery courses keep their stable save IDs.
const SW2_EXTRAS = [
  b => b.put(24, 11, '8').put(36, 11, '8').put(48, 11, '8').fill(68, 94, 5, 6, '#').put(84, 11, '8').plat(120, 142, 9),
  b => b.plat(24, 40, 10).fill(48, 75, 9, 9, 'Z').row(52, 11, '$$$$$$$$').plat(122, 137, 10).fill(144, 163, 9, 9, 'Z'),
  b => b.fill(24, 86, 12, 13, '.').plat(24, 38, 11).plat(45, 59, 9).plat(67, 86, 10).fill(122, 170, 12, 13, '.').plat(122, 140, 10).plat(144, 147, 9).plat(148, 170, 8),
  b => b.fill(28, 47, 8, 9, '#').fill(56, 86, 5, 6, '#').put(74, 10, 'f').fill(126, 144, 9, 11, '#').put(162, 10, 'v'),
  b => b.fill(28, 30, 11, 11, '^').plat(40, 58, 10).put(74, 8, 'h').plat(124, 144, 8).plat(150, 168, 10),
  b => b.fill(28, 42, 10, 11, '#').fill(43, 60, 8, 11, '#').put(78, 8, '%').put(120, 11, '8')
];
for (let n = 1; n <= 6; n++) LEVELS.push({ id: 'sw2g' + n, camp: 'smw2', tag: 'X-' + n,
  name: ['EGG PRACTICE', 'POUND PRACTICE', 'FLUTTER GAUNTLET', 'TIDE RUN', 'NIGHT SPRINT', 'THE LONG HAUL'][n - 1],
  theme: ['s2isle', 's2cave', 's2cliff', 's2docks', 's2night', 's2lava'][n - 1], card: 'ready', rules: SMW2,
  goal: n === 6 ? undefined : 'flag', water: n === 4 ? 8 : undefined,
  boss: n === 6 ? { id: 'sw2b12', at: 180 } : undefined, items: { '12,9': '+' }, build() {
    const b = LB(n === 6 ? 230 : 194 + n * 4);
    b.ground(0, b.w - 1).put(2, 11, '@').put(8, 11, 'Y').put(12, 9, '?');
    SW2_EXTRAS[n - 1](b); b.put(16,11,':').ground(92, 110).put(100, 11, 'C');
    if (n === 6) b.put(182,11,':');
    b.put(b.w - 16, 11, 'E'); return b;
  } });
