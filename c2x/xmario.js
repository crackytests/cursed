'use strict';
// ================= BONUS CARTS, plumber family: SUPER CARL BROS. + SUPER CARL WORLD (+ the ones still coming) =================
// rules.blocks: ? blocks and bricks break from below (def.items 'x,y' -> '$' '+' 'X' '1' '*' 'F'). The dino and
// the cape live here too. 72-node overworlds and flight belong to the SMW expansion wave.

// ---------------- blocks: things that come out of ? blocks ----------------
function bump(tx, ty) {
  const c = tileAt(tx, ty), k = tx + ',' + ty;
  if (c === '?') { LV.g[ty][tx] = 'u'; LV.sprung[k] = 8; sfx('stun'); spawnItem((LV.def.items || {})[k] || '$', tx * TS, ty * TS - TS); }
  else if (c === 'b' && RULES.blocks) smash(tx, ty);
  else if (c === 'b' || c === 'u') { LV.sprung[k] = 8; sfx('land'); }
  else return;
  for (const e of ENTS) if (e.foe && !e.dead && Math.abs(e.x + e.w / 2 - tx * TS - 8) < 14 && Math.abs(e.y + e.h - ty * TS) < 4) hitFoe(e, 9, 'bump');
}
function smash(tx, ty) {
  LV.g[ty][tx] = '.'; sfx('crash');
  for (let i = 0; i < 6; i++) FX.push({ k: 'spark', x: tx * TS + 4 + (i % 3) * 4, y: ty * TS + 4 + (i >> 1) * 3, vx: (i & 1 ? 1 : -1) * (1 + Math.random()), vy: -2 - Math.random() * 2, t: 30 });
}
// they pop up, then wander like they own the place
function popUpd(e) {
  if (e.rise > 0) { e.y -= 1; e.rise--; return 0; }
  if (!e.walks) return 0;
  e.vy = Math.min(e.vy + .25, 4); const ny = e.y + e.vy;
  if (solidAt(Math.floor((e.x + e.w / 2) / TS), Math.floor((ny + e.h) / TS))) { e.y = Math.floor((ny + e.h) / TS) * TS - e.h; e.vy = 0; } else e.y = ny;
  const nx = e.x + e.vx; if (solidAt(Math.floor((e.vx > 0 ? nx + e.w : nx) / TS), Math.floor((e.y + e.h / 2) / TS))) e.vx = -e.vx; else e.x = nx;
  if (e.y > LV.h * TS) e.dead = 1;
  return 0;
}
function spawnItem(it, x, y) {
  if (it === '$') { addBux(1); ENTS.push({ kind: 'fx', x: x + 3, y: y + 6, vy: -4.5, t: 22, upd(e) { e.y += e.vy; e.vy += .35; if (--e.t <= 0) e.dead = 1; return 1; }, draw(e, sx, sy) { draw(XS.bux[(frame >> 1) & 3], sx, sy, XP.items); } }); return; }
  if (it === '1') { RUN.lives++; sfx('get'); FX.push({ k: 'txt', s: '1UP', x, y, t: 60 }); return; }
  if (it === 'vine') { vineAt(x / TS, y / TS + 1); sfx('get'); return; } // the vine grows where the block was
  if(it==='bunny' && RUN.x && RUN.x.bunny){addBux(10);return;}
  if (it === 'bunny') { ENTS.push({ kind: 'bunny', x: x + 1, y: y + 18, w: 14, h: 14, upd(e) { e.vy = Math.min((e.vy || 0) + .25, 4); const fy = Math.floor((e.y + e.h) / TS); if (e.vy > 0 && solidAt(Math.floor((e.x + 8) / TS), fy)) { e.y = fy * TS - e.h; e.vy = 0; } e.y += e.vy; if (overlap(PL, e) && !(RUN.x && RUN.x.bunny)) { e.dead = 1; saveBunny(e); } }, draw(e, sx, sy) { circF(sx + 7, sy + 8, 7, hex('#ffdbe0')); rectF(sx + 3, sy - 4, 3, 9, hex('#ffdbe0')); rectF(sx + 9, sy - 4, 3, 9, hex('#ffdbe0')); pset(sx + 5, sy + 6, BLACK); pset(sx + 10, sy + 6, BLACK); } }); return; }
  if (it === 'veg') { ENTS.push({ kind: 'veg', x: x + 2, y: y + 20, w: 12, h: 12, vx: 0, vy: 0, upd(e) { e.vy = Math.min((e.vy || 0) + .25, 4); const fy = Math.floor((e.y + e.h) / TS); if (e.vy > 0 && solidAt(Math.floor((e.x + 6) / TS), fy)) { e.y = fy * TS - e.h; e.vy = 0; } e.y += e.vy; }, draw(e, sx, sy) { circF(sx + 6, sy + 6, 6, hex('#92ff49')); rectF(sx + 9, sy, 3, 6, hex('#24b624')); } }); return; }
  if (it === 'potion') { ENTS.push({ kind: 'potion', x: x + 1, y: y + 18, w: 14, h: 14, upd(e) { e.vy = Math.min((e.vy || 0) + .25, 4); const fy = Math.floor((e.y + e.h) / TS); if (e.vy > 0 && solidAt(Math.floor((e.x + 8) / TS), fy)) { e.y = fy * TS - e.h; e.vy = 0; } e.y += e.vy; if (!PL.carry && overlap(PL, e)) { e.dead = 1; PL.carry = 'potion'; sfx('get'); quip('ONE SIP.'); } }, draw(e, sx, sy) { rectF(sx + 4, sy, 6, 4, hex('#9292b6')); triF(sx + 3, sy + 4, sx + 11, sy + 4, sx + 7, sy + 14, hex('#49ffdb')); } }); return; }
  if (it === 'dream') { ENTS.push({ kind: 'dream', x: x + 2, y: y + 18, w: 12, h: 12, upd(e) { e.vy = Math.min((e.vy || 0) + .25, 4); const fy = Math.floor((e.y + e.h) / TS); if (e.vy > 0 && solidAt(Math.floor((e.x + 6) / TS), fy)) { e.y = fy * TS - e.h; e.vy = 0; } e.y += e.vy; if (!PL.carry && overlap(PL, e)) { e.dead = 1; PL.carry = 'dreamkey'; sfx('get'); FX.push({ k: 'txt', s: 'KEY', x: e.x, y: e.y - 8, t: 60 }); } }, draw(e, sx, sy) { rectF(sx + 4, sy + 1, 9, 4, hex('#ffdb24')); circF(sx + 4, sy + 3, 4, hex('#ffdb24')); rectF(sx + 10, sy + 5, 4, 3, hex('#b69224')); } }); return; }
  const base = { x: x + 1, y: y + 16, w: 14, h: 14, rise: 16, vx: .9, vy: 0, upd: popUpd };
  if (it === '+') ENTS.push(Object.assign(base, RULES.blocks
    ? { kind: 'mush', walks: 1, upd(e) { popUpd(e); if (!PL.dead && overlap(PL, e)) { e.dead = 1; plumbGrow(0); } return 0; }, draw: drawMush }
    : { kind: 'pretzel', walks: 1 }));
  else if (it === 'X') { if (!RUN.got[LV.outfit]) ENTS.push(Object.assign(base, { kind: 'box', x, w: 16, h: 16, walks: 1 })); else addBux(10); }
  else if (it === '*') ENTS.push(Object.assign(base, { kind: 'star', walks: 1, vx: 1.4, upd(e) { popUpd(e); if (e.rise <= 0 && e.vy === 0) e.vy = -4; if (!PL.dead && overlap(PL, e)) { e.dead = 1; PL.star = 480; sfx('get'); quip('INVINCIBLE. LEGALLY.'); } return 0; }, draw: drawStar }));
  else if (it === 'F') ENTS.push(Object.assign(base, RULES.blocks
    ? { kind: 'pflower', upd(e) { popUpd(e); if (!PL.dead && overlap(PL, e)) { e.dead = 1; if (RULES.smwx && PL.big && PL.fire) { if (!RUN.x) RUN.x = {}; RUN.x.reserve = 'F'; sfx('get'); FX.push({ k: 'txt', s: 'RESERVE', x: e.x, y: e.y - 8, t: 70 }); } else plumbGrow(1); } return 0; }, draw: drawFlower }
    : { kind: 'flower', upd(e) { popUpd(e); if (!PL.dead && overlap(PL, e)) { e.dead = 1; PL.fuel = 100; PL.hot = 0; sfx('get'); quip('I HAVE A LIGHTER.'); } return 0; }, draw: drawFlower }));
}
function drawStar(e, sx, sy) { const c = hex(frame & 4 ? '#ffdb24' : '#ffff92'); triF(sx + 7, sy, sx + 1, sy + 13, sx + 13, sy + 13, c); triF(sx, sy + 5, sx + 14, sy + 5, sx + 7, sy + 11, c); pset(sx + 5, sy + 6, BLACK); pset(sx + 9, sy + 6, BLACK); }
function drawFlower(e, sx, sy) { circF(sx + 7, sy + 5, 5, hex(frame & 8 ? '#ff4900' : '#ffdb24')); circF(sx + 7, sy + 5, 2, WHITE); rectF(sx + 6, sy + 9, 2, 5, hex('#24b624')); rectF(sx + 2, sy + 11, 4, 2, hex('#24b624')); rectF(sx + 8, sy + 11, 4, 2, hex('#24b624')); }

// ---------------- the dino (SUPER CARL WORLD). Legally distinct: saddle, lanyard ----------------
function makeDino(x, y, flee) {
  return { kind: 'dino', x, y, w: 24, h: 18, dir: flee ? Math.sign(flee) : 1, flee: flee ? 140 : 0,
    upd(e) {
      if (e.flee > 0) { e.flee--; const nx = e.x + e.dir * 2.2, fx = e.dir > 0 ? nx + e.w : nx;
        if (solidAt(Math.floor(fx / TS), Math.floor((e.y + 8) / TS)) || !solidAt(Math.floor(fx / TS), Math.floor((e.y + e.h + 4) / TS))) e.dir = -e.dir; else e.x = nx; }
      return 1;
    },
    draw(e, sx, sy) { drawDino(sx, sy, e.dir < 0, e.flee ? (frame >> 2) & 1 : (frame >> 5) & 1); } };
}
function dinoLost() { PL.dino = 0; ENTS.push(makeDino(PL.x - 7, PL.y + PL.h - 18, -PL.face || 1)); quip('MY DINO!'); }
function drawDino(x, y, flip, f) {
  draw(XS.dino[f], x, y, XP.bf, flip);
  if (PL.dino && PL.tongue > 0 && Math.abs(x + 4 - (PL.x - 5 - camX)) < 8) { const len = (7 - Math.abs(PL.tongue - 7)) * 8, mx = flip ? x + 2 : x + 24; rectF(flip ? mx - len : mx, y + 6, len, 2, hex('#ff49b6')); }
}
function dinoTongue() {
  if (PL.tongue > 0) return true;
  PL.tongue = 14; sfx('tick');
  let best = null, bd = 60;
  for (const e of ENTS) if (e.foe && !e.dead && e.kind !== 'monitor') { const dx = (e.x + e.w / 2) - (PL.x + PL.w / 2); if (dx * PL.face > 0 && Math.abs(dx) < bd && Math.abs(e.y + e.h / 2 - PL.y - 8) < 24) { bd = Math.abs(dx); best = e; } }
  if (best) { hitFoe(best, 99, 'eat'); FX.push({ k: 'txt', s: 'GULP', x: best.x, y: best.y - 6, t: 40 }); }
  return true;
}
BONUS_ENTS.Y = (wx, wy) => makeDino(wx - 4, wy - 2, 0);
BONUS_ENTS['1'] = (wx,wy) => ({ kind: 'oneup', x: wx+1, y: wy+2, w:14, h:14,
  upd(e) { if (!e.dead && !PL.dead && overlap(PL,e)) { e.dead=1; RUN.lives++; sfx('get'); carlSays('oneup',1); } return 1; },
  draw(e,sx,sy) { circF(sx+7,sy+6,7,hex('#24b624')); rectF(sx+4,sy+10,7,4,WHITE); text('1',sx+4,sy+2,WHITE); } });
BONUS_ENTS.A = (wx, wy) => ({ kind: 'axe', x: wx + 1, y: wy - 2, w: 14, h: 18, draw(e, sx, sy) { draw(XS.axe, sx, sy + Math.sin(frame * .1), XP.bb); } });
BONUS_ENTS['%'] = (wx, wy, x) => ({ kind: 'firebar', x: wx + 8, y: wy + 8, a: x * .7, n: 5, keep: 'u',
  upd(e) { e.a += .032; if (!PL.dead) for (let i = 1; i <= e.n; i++) { const fx = e.x + Math.cos(e.a) * i * 8, fy = e.y + Math.sin(e.a) * i * 8; if (Math.abs(PL.x + 5 - fx) < 8 && Math.abs(PL.y + 10 - fy) < 12 && PL.shield !== 'fire') ouch(1, 'fire', fx); } return 1; },
  draw(e) { for (let i = 1; i <= e.n; i++) draw(XS.flame[(frame >> 2) % 3], e.x + Math.cos(e.a) * i * 8 - 5 - camX, e.y + Math.sin(e.a) * i * 8 - 5 - camY, XP.bong); } });

// ---------------- plumber art ----------------
// GOONBA: a committee goon, but a mushroom. He has a tie
XS.goonba = [0, 1].map(f => outline(spr(16, 16, g => { g.e(8, 6, 7.5, 5.5, 4); g.r(1, 7, 14, 2, 4); g.r(3, 2, 10, 1, 1); g.e(5, 6, 1.6, 2, 3); g.e(11, 6, 1.6, 2, 3); g.p(6, 6, 15); g.p(10, 6, 15); g.line(3, 3, 7, 5, 15); g.line(13, 3, 9, 5, 15); g.r(4, 10, 8, 4, 2); g.r(7, 10, 2, 4, 8); g.r(f ? 2 : 3, 14, 5, 2, 15); g.r(f ? 10 : 9, 14, 5, 2, 15); }), 15));
// KPI TROOPA: a turtle with a chart on his shell. Stomp him: shell. Touch the shell: kick
XS.troopa = [0, 1].map(f => outline(spr(16, 24, g => { g.e(7, 14, 6, 6, 5); g.e(7, 14, 4.5, 4.5, 6); g.line(4, 16, 6, 13, 8); g.line(6, 13, 8, 15, 8); g.line(8, 15, 10, 11, 8); g.r(11, 4, 4, 10, 7); g.e(13, 4, 3, 3.5, 7); g.p(14, 3, 15); g.r(f ? 4 : 6, 20, 4, 4, 7); g.r(f ? 9 : 8, 20, 4, 4, 7); g.r(1, 19, 13, 1, 3); }), 15));
XS.shell = outline(spr(16, 14, g => { g.e(8, 7, 7.5, 6, 5); g.e(8, 6, 5.5, 4, 6); g.r(0, 10, 16, 2, 3); g.line(5, 8, 7, 5, 8); g.line(7, 5, 9, 7, 8); g.line(9, 7, 11, 4, 8); }), 15);
// SHY GHOST: moves when you look away. A guest star, apparently
XS.ghost = [0, 1].map(shy => outline(spr(18, 18, g => { g.e(9, 9, 8, 8, 3); g.r(1, 9, 16, 6, 3); for (let x = 1; x < 17; x += 4) g.e(x + 2, 15, 2, 2, 3);
  if (shy) { g.e(5, 9, 3, 2.5, 3); g.e(13, 9, 3, 2.5, 3); g.r(2, 8, 5, 1, 10); g.r(11, 8, 5, 1, 10); g.e(4, 12, 1.5, 1, 12); g.e(14, 12, 1.5, 1, 12); }
  else { g.e(6, 7, 1.5, 2.5, 15); g.e(12, 7, 1.5, 2.5, 15); g.e(9, 12, 4, 2, 15); g.r(8, 13, 3, 2, 12); } }), 15));
// the dino. Legally distinct: he has a saddle and a lanyard
XS.dino = [0, 1].map(f => outline(spr(26, 18, g => { g.e(11, 9, 8, 5, 5); g.e(11, 11, 6, 3, 6); g.r(8, 3, 7, 3, 8); g.r(16, 1, 6, 9, 5); g.e(20, 3, 5, 3, 5); g.e(21, 2, 1.5, 2, 3); g.p(22, 2, 15); g.r(22, 6, 4, 1, 15); g.line(3, 8, 0, 12, 5); g.r(f ? 6 : 8, 13, 3, 5, 5); g.r(f ? 14 : 12, 13, 3, 5, 5); g.r(f ? 5 : 7, 16, 5, 2, 13); g.r(f ? 13 : 11, 16, 5, 2, 13); g.line(17, 6, 14, 12, 9); }), 15));
// KING BOSSER: a boss. The kind with a parking spot
XS.bosser = [0, 1, 2].map(f => outline(spr(36, 36, g => {
  g.e(14, 18, 12, 11, 4); g.e(14, 18, 9, 8, 12); for (let i = 0; i < 4; i++) { const a = -2.6 + i * .7; g.line(14 + Math.cos(a) * 10, 18 + Math.sin(a) * 10, 14 + Math.cos(a) * 15, 18 + Math.sin(a) * 15, 3); }
  g.r(20, 14, 9, 16, 2); g.r(23, 15, 3, 10, 7); g.p(24, 14, 3);
  g.r(f === 1 ? 9 : 12, 29, 7, 7, 2); g.r(f === 1 ? 21 : 18, 29, 7, 7, 2); g.r(8, 34, 22, 2, 13);
  g.e(28, 9, 7, 6, 2); g.r(30, 10, 6, f === 2 ? 6 : 3, f === 2 ? 5 : 2); g.e(30, 7, 2, 2, 3); g.p(31, 7, 15); g.line(24, 4, 21, 0, 3); g.line(30, 4, 32, 0, 3); g.r(21, 3, 8, 2, 5); g.r(25, 1, 5, 3, 5);
  g.r(26, 17, 7, 3, 2); g.r(32, 16, 3, 4, 3);
}), 15));
// THE INTERN: Bosser's kid, kind of. Glasses, lanyard, shell
XS.intern = [0, 1].map(f => outline(spr(22, 24, g => { g.e(9, 14, 7, 7, 4); g.e(9, 14, 5, 5, 1); g.r(12, 8, 7, 12, 2); g.e(15, 6, 5.5, 5, 2); g.e(15, 6, 2, 1.8, 3); g.e(19, 6, 2, 1.8, 3); g.p(15, 6, 15); g.p(19, 6, 15); g.r(16, 6, 2, 1, 15); g.r(14, 1, 7, 2, 5); g.line(14, 11, 16, 17, 7); g.r(15, 17, 3, 3, 3); g.r(f ? 5 : 7, 20, 4, 4, 2); g.r(f ? 12 : 10, 20, 4, 4, 2); }), 15));
// DR. ROBUXNIK: an egg in a pod with a wrecking ball. Bills by the hour
XS.robux = [0, 1].map(f => outline(spr(40, 34, g => {
  g.e(20, 10, 8, 9, 5); g.e(20, 6, 6, 5, 10); g.p(17, 4, 3); g.e(17, 8, 2, 2, 3); g.e(23, 8, 2, 2, 3); g.p(18, 8, 15); g.p(24, 8, 15); g.e(20, 12, 7, 2, 6); g.r(14, 13, 2, 3, 6); g.r(24, 13, 2, 3, 6); g.r(18, 9, 4, 3, 11);
  g.e(20, 24, 19, 9, 8); g.e(20, 27, 17, 6, 9); g.r(1, 18, 38, 3, 8); g.r(1, 18, 38, 1, 3); g.r(8, 25, 24, 2, 15); g.e(20, 33, 4, 2 + f, f ? 6 : 2);
  glyphOn(g, 17, 20, '$', 2);
}), 15));
XS.axe = outline(spr(14, 18, g => { g.r(6, 4, 2, 14, 13); g.e(9, 5, 5, 5, 8); g.r(4, 0, 4, 10, 8); g.e(11, 5, 2, 4, 3); }), 15);

// ---------------- plumber foes ----------------
function shellAI(e) {
  if (e.kick > 0) e.kick--;
  if (RULES.sml && e.sv && !e.fused) { e.fused = 170; } // super-carl-land shells are grenades
  if (RULES.sml && e.fused) { e.fused--; if (!e.fused) { // boom
    sfx('crash'); post.shake = 2; SHAKE = 8; FX.push({ k: 'txt', s: 'BOOM', x: e.x, y: e.y - 8, t: 50 });
    const blast = { x: e.x - 30, y: e.y - 24, w: e.w + 60, h: e.h + 40 };
    for (const f of ENTS) if (f.foe && f !== e && !f.dead && f.kind !== 'monitor' && overlap(blast, f)) hitFoe(f, 9, 'boom');
    if (BOSS && !BOSS.dying && overlap(blast, BOSS.hitbox())) BOSS.hit({ x: e.x, y: e.y });
    e.dead = 1; return;
  } }
  if (!e.sv) return;
  const nx = e.x + e.sv; if (solidAt(Math.floor((e.sv > 0 ? nx + e.w : nx) / TS), Math.floor((e.y + e.h - 4) / TS))) { e.sv = -e.sv; sfx('land'); } else e.x = nx;
  if (!solidAt(Math.floor((e.x + e.w / 2) / TS), Math.floor((e.y + e.h + 1) / TS))) e.y += 3; else e.y = Math.floor((e.y + e.h + 1) / TS) * TS - e.h;
  if (e.y > LV.h * TS) e.dead = 1;
  for (const f of ENTS) if (f.foe && f !== e && !f.dead && f.kind !== 'monitor' && overlap(e, f)) hitFoe(f, 9, 'shell');
}
function troopaTouch(e) {
  const stomp = PL.vy > 1 && PL.y + PL.h - e.y < 10;
  if (!e.shell) { if (stomp && PL.star <= 0) { Object.assign(e, { shell: 1, sv: 0, y: e.y + 8, h: 14, walk: 0, ai: shellAI, draw: (o, sx, sy, f, fl, tn) => draw(XS.shell, sx - 1, sy, XP.bf, false, tn) }); PL.vy = held.b ? -6 : -4; sfx('jump'); return true; } return false; }
  if (!e.sv) { e.sv = PL.x + PL.w / 2 < e.x + e.w / 2 ? 4.5 : -4.5; e.kick = 18; sfx('stun'); if (stomp) PL.vy = -4; return true; }
  if (stomp) { e.sv = 0; PL.vy = -4; sfx('jump'); return true; }
  return e.kick > 0;
}
// HAMMER STAFF: a troopa in middle management. Walks, lobs hammers
XS.hammerf = outline(spr(16, 22, g => { g.e(7, 13, 6, 6, 5); g.e(7, 13, 4.5, 4.5, 6); g.r(11, 3, 4, 11, 4); g.e(13, 3, 3, 3.5, 4); g.p(14, 2, 15); g.r(4, 18, 4, 4, 5); g.r(9, 18, 4, 4, 5); g.r(12, 8, 2, 6, 13); g.r(10, 6, 6, 3, 13); }), 15);
XS.hammer = outline(spr(10, 10, g => { g.r(4, 0, 2, 7, 13); g.r(1, 0, 8, 4, 8); }), 15);
// BULLET DESK: a launcher that fires memos with faces. The memos do not stop for meetings
XS.bill = outline(spr(16, 12, g => { g.e(8, 6, 7.5, 5.5, 2); g.e(4, 6, 3, 5.5, 2); g.r(6, 3, 2, 2, 15); g.r(11, 3, 2, 2, 15); g.r(8, 8, 4, 1, 15); g.r(0, 4, 2, 4, 8); }), 15);
Object.assign(FOES, {
  n: { kind: 'goonba', w: 14, h: 14, hp: 1, sp: .5, walk: 1, draw: simpleDraw(XS.goonba, XP.bf) },
  q: { kind: 'troopa', w: 14, h: 22, hp: 2, sp: .45, walk: 1, touch: troopaTouch, draw: simpleDraw(XS.troopa, XP.bf) },
  h: { kind: 'ghost', w: 16, h: 16, hp: 1, spiky: 1,
    ai(e) { const facing = PL.face === (Math.sign(e.x - PL.x) || 1); e.shy = facing; e.dir = Math.sign(PL.x - e.x) || 1;
      if (!facing && Math.abs(PL.x - e.x) < 220) { const dx = PL.x - e.x, dy = PL.y + 4 - e.y, d = Math.hypot(dx, dy) || 1; e.x += dx / d * .6; e.y += dy / d * .6; } },
    draw: (e, sx, sy, f, fl, tn) => draw(XS.ghost[e.shy ? 1 : 0], sx - 1, sy - 1 + Math.sin(e.t * .05) * 2, XP.bf, fl, tn) },
  2: { kind: 'hammerstaff', w: 14, h: 22, hp: 2, sp: .4, walk: 1,
    ai(e) { walkStep(e, .4); if (e.t % 150 === 60 && Math.abs(PL.x - e.x) < 210) { SHOTS.push({ x: e.x + e.w / 2, y: e.y, w: 10, h: 10, vx: Math.sign(PL.x - e.x) * 1.2, vy: -4.4, ay: .16, t: 200, bongable: 1, burn: 1, spr: XS.hammer, P: XP.bf }); sfx('tick'); } },
    draw: (e, sx, sy, f, fl, tn) => draw(XS.hammerf, sx - 1, sy, XP.bf, fl, tn) },
  3: { kind: 'bulletdesk', w: 16, h: 16, hp: 1,
    ai(e) { if (e.t % 150 === 20 && Math.abs(PL.x - e.x) < 300) { const d = Math.sign(PL.x - e.x) || -1; SHOTS.push({ x: e.x + (d > 0 ? e.w : -14), y: e.y + 2, w: 14, h: 10, vx: d * 2.1, vy: 0, t: 260, bongable: 1, burn: 1, spr: XS.bill, P: XP.bf, flip: d < 0 }); sfx('crash'); } },
    draw: (e, sx, sy, f, fl, tn) => { rectF(sx + 2, sy + 4, 12, 10, hex('#242424')); rectF(sx + 4, sy + 2, 8, 3, hex('#242424')); rectF(sx + 5, sy + 6, 6, 3, hex('#494949')); } },
});

// ---------------- plumber bosses ----------------
// KING BOSSER and his seven impostors: one factory, seven attack mixes, then the real one in world 8
function bosserImp(o) {
  const x0 = ARENA.x0, floor = 12 * TS, at = LV.def.boss.at;
  o = Object.assign({ hp: 8, spread: 0, rain: 0, adds: 0, spd: 1, shotCD: 110, jump: 0 }, o);
  const B = { name: o.name || 'KING BOSSER', hp: o.hp, max: o.hp, x: x0 + 12 * TS, y: floor - 34, w: 30, h: 34, dir: -1, t: 0, flash: 0, vy: 0, mouth: 0, home: x0 + 12 * TS, low: 0,
    hitbox() { return this.dying || this.fall ? none : { x: this.x + 4, y: this.y + 2, w: this.w - 8, h: this.h - 2 }; },
    hit() { if (this.fall) return; this.hp--; bossHitFlash(this); if (this.hp === Math.ceil(o.hp / 2)) quip('YOU\'RE FIRED.', this); if (this.hp <= 0) bossDown(this, async () => { quip('SEE HR.'); openArena(); }); },
    fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
    collapse() { // the axe: the bridge goes, and so does he
      this.fall = 1; run(async () => { CUT = 1; music(null); sfx('alert');
        for (let tx = at + 18; tx > at; tx--) if (LV.g[12][tx] === 'B') { LV.g[12][tx] = '.'; sfx('tick'); FX.push({ k: 'puff', x: tx * TS + 8, y: floor + 4, t: 20 }); await wait(3); }
        this.vy = -2; await wait(50); BOSS = null; quip('BRIDGE OUT.'); openArena(); CUT = 0; });
    },
    update() {
      if (this.dying) return; this.t++; if (this.flash > 0) this.flash--; if (this.mouth > 0) this.mouth--;
      if (this.fall) { this.vy += .3; this.y += this.vy; return; }
      const axe = ENTS.find(e => e.kind === 'axe' && !e.dead);
      if (axe && !PL.dead && overlap(PL, axe)) { axe.dead = 1; return this.collapse(); }
      this.dir = PL.x < this.x + 15 ? -1 : 1;
      this.x += clamp(this.home + Math.sin(this.t * .012 / o.spd) * 3 * TS - this.x, -.8 * o.spd, .8 * o.spd);
      this.vy += .3; this.y += this.vy; const fy = Math.floor((this.y + this.h) / TS);
      if (this.vy > 0 && solidAt(Math.floor((this.x + this.w / 2) / TS), fy)) { this.y = fy * TS - this.h; this.vy = 0; if (this.t % (o.jump ? 90 : 150) > (o.jump ? 78 : 140)) this.vy = -6; }
      if (this.y > LV.h * TS) { this.fall = 1; return; }
      const cd = this.hp < o.hp / 2 ? o.shotCD * .7 : o.shotCD;
      if (this.t % Math.max(30, Math.round(cd)) === 40) {
        this.mouth = 20; sfx('crash');
        if (o.rain) { for (let i = 0; i < 3; i++) SHOTS.push({ x: x0 + 40 + ((this.t * 37 + i * 90) % (18 * TS)), y: 8, w: 12, h: 10, vx: 0, vy: 1.6 + i * .35, t: 300, fire: 1, solid: 0, spr: XS.fireball, P: XP.bong }); }
        else if (o.spread) { for (let i = -1; i <= 1; i++) SHOTS.push({ x: this.x + (this.dir > 0 ? this.w : -14), y: floor - 26, w: 14, h: 8, vx: this.dir * 1.9, vy: i * .9, t: 300, fire: 1, solid: 0, spr: XS.fireball, P: XP.bong }); }
        else { this.low = !this.low; SHOTS.push({ x: this.x + (this.dir > 0 ? this.w : -14), y: this.low ? floor - 15 : floor - 42, w: 14, h: 8, vx: this.dir * 1.9, vy: 0, t: 300, fire: 1, solid: 0, spr: XS.fireball, P: XP.bong }); }
      }
      if (o.adds && this.t % 240 === 100 && ENTS.filter(e => e.foe && !e.dead).length < 4) ENTS.push(makeFoe('n', this.x + (this.dir > 0 ? -20 : this.w + 20), floor - TS)); // staff
      bossTouch(this, this.hitbox(), false);
    },
    draw() { draw(XS.bosser[this.mouth > 0 ? 2 : (this.t >> 4) & 1], this.x - camX, this.y - camY, XP.bb, this.dir < 0, this.flash & 2 ? WHITE : 0); },
  };
  return B;
}
Object.assign(BOSSES, {
  // SUPER CARL BROS.: KING BOSSER. Bong him, or go around him and take the axe
  bosser() { return bosserImp({ hp: 10, name: 'KING BOSSER' }); },
  impSpread() { return bosserImp({ hp: 8, spread: 1, name: 'BOSSER? (SPREAD SHEET)' }); },
  impRain() { return bosserImp({ hp: 8, rain: 1, name: 'BOSSER? (DOWNPOUR)' }); },
  impFast() { return bosserImp({ hp: 8, spd: 2.2, shotCD: 70, name: 'BOSSER? (EXPRESS)' }); },
  impJump() { return bosserImp({ hp: 9, jump: 1, shotCD: 90, name: 'BOSSER? (HOPS)' }); },
  impAdds() { return bosserImp({ hp: 8, adds: 1, shotCD: 130, name: 'BOSSER? (STAFFING)' }); },
  impTwin() { return bosserImp({ hp: 9, spd: 1.4, shotCD: 60, name: 'BOSSER? (THE DOUBLE)' }); },
  impShield() { return bosserImp({ hp: 8, shotCD: 85, name: 'BOSSER? (PAPERWORK)' }); },
  // SUPER CARL WORLD: THE INTERN. Hops, throws memos. Stomp him and he spins in his shell
  intern() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'THE INTERN', hp: 8, max: 8, x: x0 + 14 * TS, y: floor - 24, w: 20, h: 24, dir: -1, t: 0, flash: 0, vy: 0, vx: 0, st: 'hop', hops: 0, sv: 0,
      hitbox() { return this.dying ? none : this.st === 'shell' ? { x: this.x + 2, y: this.y + 10, w: 16, h: 14 } : { x: this.x + 2, y: this.y + 2, w: 16, h: 22 }; },
      hit(b) {
        if (this.st === 'shell') return clink(b);
        this.hp -= b && b.bump ? 2 : 1; bossHitFlash(this);
        if (b && b.bump) { this.st = 'shell'; this.t = 0; this.sv = PL.x + 5 < this.x + 10 ? 3.6 : -3.6; }
        if (this.hp <= 0) bossDown(this, async () => { quip('UNPAID. UNBOTHERED.'); openArena(); });
      },
      fire(z) { if (!this.dying && this.st !== 'shell' && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        if (this.st === 'shell') {
          this.x += this.sv; if (this.x < L || this.x > R) { this.x = clamp(this.x, L, R); this.sv = -this.sv; sfx('land'); }
          if (this.t > 110) { this.st = 'hop'; this.t = 0; this.vy = -4; }
        } else {
          this.dir = PL.x < this.x + 10 ? -1 : 1;
          this.vy += .3; this.y += this.vy; this.x = clamp(this.x + this.vx, L, R);
          if (this.y >= floor - this.h) { this.y = floor - this.h; this.vy = 0; this.vx = 0;
            if (this.t % 50 === 0) { this.vy = -6.5; this.vx = clamp((PL.x - this.x) / 45, -2.2, 2.2); this.hops++;
              if (this.hops % 3 === 0) { SHOTS.push({ x: this.x + 6, y: this.y + 6, w: 14, h: 10, vx: this.dir * 1.7, vy: 0, t: 220, spr: XS.para, P: XP.foe, burn: 1, bongable: 1 }); sfx('tick'); } } }
        }
        if (this.st === 'shell') this.y = floor - this.h;
        bossTouch(this, this.hitbox(), this.st !== 'shell');
      },
      draw() { const fl = this.flash & 2 ? WHITE : 0; if (this.st === 'shell') draw(XS.shell, this.x + 2 - camX, this.y + 10 - camY, XP.bf, (frame >> 2) & 1, fl); else draw(XS.intern[this.vy ? 1 : (this.t >> 4) & 1], this.x - 1 - camX, this.y - camY, XP.bb, this.dir < 0, fl); },
    };
    return B;
  },
});

// ---------------- plumber outfits ----------------
OUTFITS.push(
  { id: 'eight', name: '8-BIT', blurb: 'THREE COLORS. NO NOTES.', flat: 1, c: { 5: '#db2424', 6: '#db2424', 10: '#db2424', 13: '#6d4924', 15: '#242424' }, acc: 'stache', camp: 'smb' },
  { id: 'fire', name: 'FIRE CARL', blurb: 'HE ALREADY HAD A LIGHTER', c: { 5: '#db2424', 6: '#ff4949', 10: '#f8f8f8', 13: '#6d4924', 15: '#242424' }, acc: 'stache', camp: 'smb', clear: 1 },
  { id: 'cape', name: 'CAPE', blurb: 'IT DOES NOTHING', c: { 15: '#ffdb24' }, acc: 'cape', camp: 'smw' },
  { id: 'dino', name: 'DINO HOOD', blurb: 'NO DINOS WERE HURT. ONE.', c: { 10: '#24b624', 15: '#24b624' }, acc: 'dinohat', camp: 'smw', clear: 1 },
);

// ---------------- plumber music: in the style of. Not the notes of ----------------
Object.assign(TRACKS, {
  cbros: { bpm: 176, ch: [
    { ins: 'pluck', vol: .9, n: 'G4 . C5 . E5 . C5 . D5 . F5 . A5 - G5 . E5 . C5 . G4 . A4 . B4 . C5 - - . A4 . C5 . F5 . E5 . D5 . C5 . A4 - G4 . E4 . G4 . C5 . B4 . D5 . C5 - - .' },
    { ins: 'bass', n: 'C3 . G2 . C3 . G2 . F2 . C3 . F2 . C3 . C3 . G2 . C3 . G2 . G2 . D3 . G2 . B2 . F2 . C3 . F2 . C3 . C3 . G2 . C3 . A2 . F2 . G2 . F2 . G2 . C3 . G2 . C3 . . .' },
    { drum: 1, vol: .5, n: 'k . h . s . h . k . h . s . h h' }] },
  cunder: { bpm: 112, ch: [
    { ins: 'pluck', n: 'D3 . . D3 F3 . D3 . G3 . F3 . D3 . . . C3 . . C3 E3 . C3 . F3 . E3 . C3 . . .' },
    { ins: 'bell', vol: .45, n: '. . . . . . . . A4 . . . . . . . . . . . . . . . G4 . . . . . . .' },
    { drum: 1, vol: .35, n: 'k . . . h . . . k . . . h . . h' }] },
  ccastle: { bpm: 96, ch: [
    { ins: 'organ', n: 'D4 D#4 D4 . A3 . . . D4 D#4 D4 . G#3 . . . D4 D#4 F4 . D#4 . D4 . C#4 . D4 . A3 - - -' },
    { ins: 'bass', n: 'D2 - - - - - - - D#2 - - - - - - - D2 - - - - - - - A1 - - - - - - -' },
    { drum: 1, vol: .4, n: 'k . . . . . . . s . . . . . k .' }] },
  cworld: { bpm: 132, ch: [
    { ins: 'lead', n: 'C5 - A4 . G4 - E4 . F4 . A4 . C5 - - . D5 - B4 . A4 - F#4 . G4 . B4 . D5 - - . E5 - C5 . A4 - G4 . A4 . C5 . F5 - E5 . D5 . B4 . G4 . A4 . B4 . C5 - - .' },
    { ins: 'bass', n: 'F2 . A2 . C3 . A2 . F2 . A2 . C3 . A2 . G2 . B2 . D3 . B2 . G2 . B2 . D3 . B2 . A2 . C3 . E3 . C3 . F2 . A2 . C3 . A2 . G2 . B2 . D3 . B2 . C3 . E3 . G3 . E3 .' },
    { ins: 'organ', vol: .35, n: '. A4 . A4 . A4 . A4 . B4 . B4 . B4 . B4' },
    { drum: 1, vol: .5, n: 'k . h k s . h . k . h k s . h h' }] },
  cghost: { bpm: 84, ch: [
    { ins: 'epiano', n: 'E4 . G4 . A#4 . G4 . E4 . . . D#4 . . . E4 . G4 . A#4 . B4 . A#4 . G4 . E4 . . .' },
    { ins: 'pad', vol: .5, n: 'E3 - - - - - - - D#3 - - - - - - - E3 - - - - - - - F3 - - - - - - -' }] },
});

// ---------------- plumber states (wave 4): small, BIG, FIRE. Growth changes the hitbox; fire throws fireballs ----------------
function plumbShrink() { PL.big = 0; PL.fire = 0; PL.pendingBig = 0; if (PL.h > 20) { PL.y += PL.h - 20; PL.h = 20; } }
function plumbGrow(fire) {
  PL.big = 1; PL.pendingBig = 1;
  if (fire) { PL.fire = 1; quip('FIRE. LEGALLY.'); } else if (!PL.bigQ) quip('BIG CARL.');
  PL.bigQ = 1; sfx('get');
}
function plumbResize() { // retry the size change until there is headroom: growth can never trap him in a ceiling
  if (!PL.big || PL.h > 20 || !PL.pendingBig) return;
  if (!boxHit(PL.x, PL.y - 6, PL.w, 26, solidAt)) { PL.y -= 6; PL.h = 26; PL.pendingBig = 0; FX.push({ k: 'txt', s: PL.fire ? 'FIRE' : 'BIG', x: PL.x - 6, y: PL.y - 10, t: 50 }); }
}
function saveBunny(e) { // the bunny: B in the air floats you, forever (it is in x)
  if (!RUN.x) RUN.x = {}; RUN.x.bunny = 1; if (RUN.camp) saveCartX(RUN.camp);
  PL.floater = 1; sfx('get'); quip('THE EARS ARE MINE.');
  FX.push({ k: 'txt', s: 'BUNNY EARS', x: e.x, y: e.y - 10, t: 80 });
}
function drawMush(e, sx, sy) { circF(sx + 7, sy + 6, 7, hex('#ff4949')); rectF(sx, sy + 6, 15, 8, hex('#ff4949')); rectF(sx + 2, sy + 8, 4, 3, WHITE); rectF(sx + 9, sy + 7, 4, 3, WHITE); rectF(sx + 4, sy + 12, 7, 3, hex('#f8d8b6')); pset(sx + 6, sy + 13, BLACK); pset(sx + 9, sy + 13, BLACK); }
let FIRE = [];
function plumbFire() { // the fire state's A button: bouncing fireballs; in SUPER CARL LAND they are the superball: it ricochets forever and collects coins
  if (FIRE.length >= (RULES.sml ? 3 : 2)) return;
  const h = hand();
  FIRE.push({ x: h.x, y: h.y + 2, w: 7, h: 7, vx: PL.face * 3.6, vy: 1.4, t: RULES.sml ? 260 : 120 }); PL.throwT = 10; sfx('crash');
}
function fireUpd() {
  for (const f of FIRE) {
    f.t--; f.vy = Math.min(f.vy + (RULES.sml ? .12 : .3), RULES.sml ? 2.4 : 4.5);
    const nx = f.x + f.vx;
    if (solidAt(Math.floor((f.vx > 0 ? nx + f.w : nx) / TS), Math.floor((f.y + 4) / TS))) { // the superball ricochets; the fireball dies
      if (RULES.sml) { f.vx = -f.vx; f.x = Math.floor((f.vx > 0 ? nx + f.w : nx) / TS) * TS; FX.push({ k: 'puff', x: nx, y: f.y, t: 10 }); }
      else { f.dead = 1; FX.push({ k: 'puff', x: nx, y: f.y, t: 14 }); continue; }
    }
    f.x = nx; f.y += f.vy;
    if (f.vy > 0 && solidAt(Math.floor((f.x + 3) / TS), Math.floor((f.y + f.h) / TS))) { f.y = Math.floor((f.y + f.h) / TS) * TS - f.h; f.vy = RULES.sml ? -2.2 : -3.4; }
    else if (RULES.sml && f.vy < 0 && solidAt(Math.floor((f.x + 3) / TS), Math.floor(f.y / TS))) { f.y = (Math.floor(f.y / TS) + 1) * TS; f.vy = .5; }
    const box = { x: f.x, y: f.y, w: f.w, h: f.h };
    for (const e of ENTS) if (e.foe && !e.dead && e.kind !== 'monitor' && overlap(box, e)) { hitFoe(e, 9, 'fire'); if (!RULES.sml) f.dead = 1; break; }
    if (RULES.sml) for (const e of ENTS) if (e.kind === 'bux' && !e.dead && !(e.life > 150) && overlap(box, e)) { e.dead = 1; RUN.bux++; sfx('chat'); }
    if (!f.dead && BOSS && !BOSS.dying && BOSS.hit && overlap(box, BOSS.hitbox())) { BOSS.hit({ x: f.x, y: f.y }); f.dead = 1; }
    if (f.t <= 0 || f.x < camX - 24 || f.x > camX + W + 24 || f.y > LV.h * TS) f.dead = 1;
  }
  FIRE = FIRE.filter(f => !f.dead);
}
function fireDraw() { for (const f of FIRE) draw(XS.flame[(frame >> 2) % 3], f.x - 3 - camX, f.y - 3 - camY, XP.bong); }
// lifts: moving platforms. They carry whoever stands on them
BONUS_ENTS['-'] = (wx, wy, x, y, def) => ({ kind: 'lift', x: wx - 32, y: wy, x0: wx - 32, y0: wy, w: 80, h: 8, axis: 'y', range: 64, sp: .55, ph: 0, dx: 0, dy: 0, px: 0, py: 0, rider: 0, keep: 1,
  upd(e) { e.px = e.x; e.py = e.y; e.ph += e.sp; if (e.ph > e.range || e.ph < 0) e.sp = -e.sp; e.y = e.y0 + e.ph; e.dx = e.x - e.px; e.dy = e.y - e.py; return 1; },
  draw(e, sx, sy) { rectF(sx, sy, e.w, 5, hex('#ff9224')); rectF(sx, sy + 3, e.w, 3, hex('#b64900')); for (let i = 4; i < e.w; i += 8) rectF(sx + i, sy + 5, 3, 2, hex('#6d4924')); } });
BONUS_ENTS['~'] = (wx, wy, x, y, def) => ({ kind: 'lift', x: wx - 32, y: wy, x0: wx - 32, y0: wy, w: 80, h: 8, axis: 'x', range: 20, sp: .5, ph: 0, dx: 0, dy: 0, px: 0, py: 0, rider: 0, keep: 1,
  upd(e) { e.px = e.x; e.py = e.y; e.ph += e.sp; if (e.ph > e.range || e.ph < 0) e.sp = -e.sp; e.x = e.x0 + e.ph; e.dx = e.x - e.px; e.dy = e.y - e.py; return 1; },
  draw(e, sx, sy) { rectF(sx, sy, e.w, 5, hex('#6ddbff')); rectF(sx, sy + 3, e.w, 3, hex('#2449db')); for (let i = 4; i < e.w; i += 8) rectF(sx + i, sy + 5, 3, 2, hex('#12365f')); } });
// the vine: a ? block with a 'vine' item grows a climbable stalk to the sky
function vineAt(tx, ty) {
  ENTS.push({ kind: 'vine', x: tx * TS + 5, y: ty * TS, w: 6, h: 4, max: 7 * TS, t: 0,
    upd(e) {
      if (e.h < e.max) { e.h += .55; if (frame % 12 === 0) sfx('tick'); }
      if (PL.dead) return 1;
      if (overlap(PL, { x: e.x - 5, y: e.y - e.h, w: 16, h: e.h })) { // climb: up takes you up, B hops off
        if (held.up) { PL.y -= 1.35; PL.on = false; PL.vx = 0; PL.vy = 0; PL.climbV = 1; }
        else PL.climbV = 0;
        if (pressed.b) { PL.climbV = 0; PL.vy = -4.6; PL.vx = PL.face * 1.6; PL.jumped = 1; sfx('jump'); }
        else if (!held.up && !PL.on) { PL.vy = Math.min(PL.vy + .2, 1.6); PL.y += PL.vy; } // slide slowly
        if (PL.y < 24 && LV.def.vineTop) plumbPipe(LV.def.vineTop); // the sky
      }
      return 1;
    },
    draw(e, sx, sy) { for (let yy = 0; yy < e.h; yy += 8) { rectF(sx + 2, sy - yy - 8, 2, 8, hex('#24b624')); if ((yy >> 3) & 1) rectF(sx - 3, sy - yy - 5, 5, 2, hex('#24b624')); else rectF(sx + 4, sy - yy - 4, 5, 2, hex('#92ff49')); } } });
}
// pipes with destinations: def.pipes['tx,ty'] = [col, row] (in-level bonus room) or { lv: 'stageId', col, row } (a warp)
function plumbPipe(spec) {
  run(async () => {
    CUT = 1; music(null); sfx('switch'); PL.vx = 0;
    for (let i = 0; i < 24; i++) { PL.y += 1.5; await nextFrame(); }
    await wait(8);
    if (Array.isArray(spec)) { // a bonus room inside this stage
      PL.vx = PL.vy = 0; PL.x = spec[0] * TS + 3; PL.y = spec[1] * TS + TS - PL.h;
      camX = clamp(PL.x - 140, 0, LV.w * TS - W); camY = clamp(PL.y - 120, 0, LV.h * TS - H);
      CUT = 0; music(LV.theme.music); sfx('get');
    } else { // a warp: another stage of this cart, mid-run (the runner's RUN.lv handoff makes the route follow)
      const tgt = LEVELS.find(l => l.id === spec.lv);
      if (!tgt) { CUT = 0; music(LV.theme.music); return; }
      const outer = LV.finish;
      loadLevel(tgt); scene = worldScene; LV.finish = r => { LV.finish = null; if (outer) outer(r); };
      RUN.lv = LEVELS.indexOf(tgt);
      PL.vx = PL.vy = 0; PL.x = (spec.col || 2) * TS + 3; PL.y = (spec.row || 11) * TS + TS - PL.h;
      camX = clamp(PL.x - 140, 0, LV.w * TS - W); camY = clamp(PL.y - 120, 0, LV.h * TS - H);
      if (RUN.camp) saveCartRun(RUN.camp, tgt.id, RUN.bux, RUN.lives);
      RUN.words += 2; banner('WARP ZONE', 100); sfx('get'); CUT = 0; music(LV.theme.music);
    }
  });
}
// ---------------- the plumber body (SMB1's numbers, px/frame): momentum, hold A to run, skids, faster runs jump higher ----------------
// Targets and the check: C2X_FEEL_AUDIT.md §3, node tools/c2xfeel.js
const PB = { walk: 1.5625, run: 2.5625, aWalk: .037, aRun: .055, rel: .05, skid: .1016, gUp: .125, gUpRun: .156, gDown: .4375, fall: 4.5 };
const plumbRunning = () => RULES.smw2 || RULES.smb2 || held.a; // Dino Island and the dream: A is busy (eggs, carrying), so they just get going
function plumbRun(dir) {
  const ice = RULES.ice && PL.on ? .4 : 1, top = PL.on ? (plumbRunning() ? PB.run : PB.walk) : Math.max(PB.walk, PL.jcap || 0);
  if (dir) {
    PL.face = dir;
    if (PL.vx * dir < 0) { // skid
      PL.vx += dir * PB.skid * ice; if (Math.abs(PL.vx) < PB.skid) PL.vx = 0;
      if (PL.on && Math.abs(PL.vx) > 1 && frame % 5 === 0) { FX.push({ k: 'puff', x: PL.x + 5 + PL.face * 4, y: PL.y + PL.h - 4, t: 12 }); if (frame % 10 === 0) sfx('tick'); }
    } else if (Math.abs(PL.vx) < top) PL.vx = clamp(PL.vx + dir * (plumbRunning() ? PB.aRun : PB.aWalk) * ice, -top, top);
    else if (PL.on) PL.vx -= Math.sign(PL.vx) * Math.min(PB.rel * ice, Math.abs(PL.vx) - top); // let go of run: ease back to walking
  } else if (PL.on) { const s = Math.abs(PL.vx) - PB.rel * ice; PL.vx = s > 0 ? Math.sign(PL.vx) * s : 0; }
}
// jv: the jump this character would have had on Carl's body (dino, dreamers, super...). Scale it onto the plumber arc
function plumbJump(jv) {
  PL.jrun = clamp((Math.abs(PL.vx) - 1) / 1.3, 0, 1); PL.jcap = Math.abs(PL.vx);
  return (4.2 + .9 * PL.jrun) * jv / (LIMIT.jump + 1.5); // standing lands on a 4-tile block; a full run clears 5
}
function plumbGrav() { PL.vy = Math.min(PL.vy + (PL.vy < 0 && held.b ? PB.gUp + (PL.jrun || 0) * (PB.gUpRun - PB.gUp) : PB.gDown), PL.pound ? 6.5 : PB.fall); }

// the per-frame plumber pass: timer, lifts, pipes, fireballs, the size retry, second-quest pressure
function plumbPost(dir) {
  if (LV.time === undefined && LV.def.timer !== 0) LV.time = (RUN.x && RUN.x.q2 ? 300 : 400) + (LV.def.timer || 0);
  else if (LV.time !== undefined && !CUT && !PL.dead) { if (frame % 24 === 0) LV.time--; if (LV.time <= 0) { LV.time = 0; die('time'); } }
  plumbResize();
  fireUpd();
  if (RUN.x && (RUN.x.q2 || RUN.x.hard) && !LV.q2ed) { LV.q2ed = 1; for (const e of ENTS) if (e.foe && e.sp) e.sp *= 1.35; } // the second quest and SUPER CARL LAND's hard replay push harder
  if (PL.on && held.down && !CUT && !PL.dead) { // stand on a pipe top and press down
    const tx = Math.floor((PL.x + PL.w / 2) / TS), ty = Math.floor((PL.y + PL.h + 1) / TS);
    if (tileAt(tx, ty) === 'P' && tileAt(tx, ty - 1) === '.') { const spec = (LV.def.pipes || {})[tx + ',' + ty]; if (spec) { plumbPipe(spec); return; } }
  }
  for (const e of ENTS) { // lifts land you and carry you (snapped to the top: gravity never accumulates a slip)
    if (e.kind !== 'lift' || e.dead) continue;
    const feet = PL.y + PL.h, overX = PL.x + PL.w > e.x + 2 && PL.x < e.x + e.w - 2;
    if (e.rider) {
      if (PL.vy < -1 || pressed.b) { e.rider = 0; } // jumping off releases the lift
      else {
        PL.x += e.dx; PL.y = e.y - PL.h; PL.on = true; PL.vy = 0;
        if (!overX) e.rider = 0;
      }
    }
    if (!e.rider && PL.vy >= 0 && overX && feet >= e.py - 2 && feet <= e.y + 7 && PL.y + PL.h <= e.y + 7) { PL.y = e.y - PL.h; PL.vy = 0; PL.on = true; e.rider = 1; }
  }
}
// ---------------- plumber levels ----------------
const SMB = { blocks: 1, nolite: 1 }, SMW = { blocks: 1, nolite: 1 };
const stairs = (b, x, n, dir = 1) => { for (let i = 0; i < n; i++) b.fill(x + i, x + i, dir > 0 ? 11 - i : 12 - n + i, 11, '#'); return b; };
LEVELS.push(
  // ======== SUPER CARL BROS. ========
  { id: 'smb1', camp: 'smb', tag: '1-1', name: 'WORLD 1-1', theme: 'smb', outfit: 'eight', card: 'nes', rules: SMB, goal: 'flag',
    items: { '14,9': '+', '19,9': 'vine', '20,5': '1', '77,9': 'X', '78,5': '*', '96,9': 'F' },
    pipes: { '55,9': [215, 5], '56,9': [215, 5], '241,9': [60, 11], '242,9': [60, 11] }, vineTop: [212, 3],
    build() {
      const b = LB(262);
      b.ground(0, 68).put(3, 11, '@').put(14, 9, '?').row(18, 9, 'b?b?b').put(20, 5, '?').put(16, 11, 'n').put(30, 11, 'n');
      b.fill(25, 26, 10, 11, 'P').fill(34, 35, 9, 11, 'P').put(38, 11, 'n').put(40, 11, 'n').fill(44, 45, 9, 11, 'P').put(50, 11, 'q').fill(55, 56, 9, 11, 'P').put(60, 11, 'C');
      b.ground(72, 100).row(76, 9, 'b?b').row(76, 5, 'bb?b').put(84, 11, 'n').put(86, 11, 'n').put(92, 11, 'q').row(94, 9, '?b?').row(73, 10, '$$$');
      b.ground(103, 113).ground(116, 150); stairs(b, 110, 4); stairs(b, 116, 4, -1);
      b.put(124, 11, 'n').put(126, 11, 'n').put(128, 11, 'C').fill(132, 133, 9, 11, 'P').row(138, 9, 'bb?b').put(141, 11, 'n').put(144, 11, 'q');
      b.ground(151, 199); stairs(b, 160, 8); b.put(177, 11, 'E');
      // the coin cellar (the third pipe) and the sky the vine reaches
      b.ground(210, 261).put(215, 5, '@').row(220, 10, '$$$$$$$$$$').row(220, 7, '$$$$$$$$$$');
      b.fill(241, 242, 9, 11, 'P');
      b.plat(210, 218, 4).plat(222, 230, 3).row(223, 2, '$$$$$').plat(234, 240, 4).put(236, 3, '1');
      return b;
    } },
  { id: 'smb2', camp: 'smb', tag: '1-2', name: 'WORLD 1-2', theme: 'smbu', outfit: 'eight', card: 'nes', rules: SMB, items: { '25,9': '+', '63,9': '1', '88,9': '+' },
    pipes: { '160,9': [215, 5], '161,9': [215, 5], '224,9': { lv: 'smb21', col: 2, row: 11 }, '225,9': { lv: 'smb21', col: 2, row: 11 }, '234,9': { lv: 'smb31', col: 2, row: 11 }, '235,9': { lv: 'smb31', col: 2, row: 11 }, '244,8': { lv: 'smb41', col: 2, row: 11 }, '245,8': { lv: 'smb41', col: 2, row: 11 }, '216,11': [150, 11], '217,11': [150, 11] },
    build() {
      const b = LB(262);
      b.ground(0, 43).put(2, 11, '@').fill(12, 175, 2, 3, '#').fill(7, 7, 10, 11, '#').fill(8, 8, 8, 11, '#').fill(9, 9, 6, 11, '#').fill(10, 10, 4, 11, '#');
      b.row(14, 1, '$$$$$$$$$$').row(60, 1, '$$$$$$$$$$').row(120, 1, '$$$$$$$$$$').put(170, 1, 'E'); // the roof. Everyone knows about the roof
      b.put(18, 11, 'n').put(20, 11, 'n').row(24, 9, 'b?b?b').put(30, 11, 'q').fill(36, 37, 9, 11, 'P').put(40, 11, 'n');
      b.ground(47, 90).row(50, 9, 'bbbbb').row(50, 8, '$$$$$').put(53, 11, 'n').put(58, 11, 'C').put(63, 9, '?').fill(70, 71, 9, 11, 'P').put(76, 11, 'q').put(80, 11, 'n').put(82, 11, 'n').row(86, 9, 'bb??bb');
      b.ground(94, 179).put(100, 11, 'C').fill(106, 107, 10, 11, 'P').put(110, 11, 'n').put(112, 11, 'n').row(118, 9, '?bbb?').put(124, 11, 'q').put(130, 11, 'n').fill(136, 137, 9, 11, 'P').put(142, 11, 'n').put(146, 11, 'q').put(152, 11, 'n');
      b.fill(160, 161, 9, 11, 'P').put(172, 11, 'E');
      // the warp room: four pipes. One is the way back. Three skip ahead. The rumor is true
      b.ground(210, 261).fill(210, 261, 0, 3, '#').put(215, 5, '@').row(220, 6, '$$$$$$$$$$');
      b.fill(224, 225, 9, 11, 'P').fill(234, 235, 9, 11, 'P').fill(244, 245, 8, 11, 'P');
      b.fill(216, 217, 11, 11, 'P');
      return b;
    } },
  { id: 'smb4', camp: 'smb', tag: '1-3', name: 'WORLD 1-3', theme: 'smb', card: 'nes', rules: SMB, goal: 'flag', items: { '10,9': '+', '96,9': '1' },
    build() { // treetops. Nobody has ever seen the trunks
      const b = LB(170);
      b.ground(0, 14).put(2, 11, '@').put(10, 9, '?');
      b.plat(17, 21, 10).plat(24, 28, 8).row(24, 7, '$$$$$').plat(31, 35, 10).put(33, 9, 'n');
      b.ground(38, 46).put(42, 11, 'q').put(45, 11, 'C');
      b.plat(49, 52, 9).plat(55, 58, 7).put(56, 6, 'n').plat(61, 64, 9).row(61, 8, '$$$$');
      b.plat(67, 72, 10).put(70, 9, 'q').plat(75, 78, 8).plat(81, 84, 6).row(81, 5, '$$$$').plat(87, 90, 8);
      b.ground(93, 104).put(96, 9, '?').put(100, 11, 'n').put(102, 11, 'n').put(104, 11, 'C');
      b.plat(107, 110, 10).plat(113, 116, 8).plat(119, 122, 10).plat(125, 128, 8).put(127, 7, 'n');
      b.ground(131, 169); stairs(b, 136, 6); b.put(152, 11, 'E');
      return b;
    } },
  { id: 'smb5', camp: 'smb', tag: '2-2', name: 'WORLD 2-2', theme: 'smbw', card: 'nes', rules: SMB, goal: 'flag', water: 1, items: { '30,8': '+' },
    build() { // the water level. Everyone's favorite. Breathe through the bong
      const b = LB(170);
      b.ground(0, 169).put(2, 11, '@').row(8, 9, '$$$$').put(16, 8, 'f').fill(22, 23, 9, 11, '#').put(30, 8, '?').put(36, 10, 'j').put(40, 11, 'v');
      b.fill(46, 52, 5, 6, '#').row(46, 4, '$$$$$$$').put(50, 9, 'f').put(58, 7, 'j').fill(64, 65, 8, 11, '#').put(70, 11, 'v').put(74, 6, 'f').put(78, 11, 'C');
      b.fill(84, 100, 2, 4, '#').put(88, 9, 'j').put(94, 8, 'f').put(98, 11, 'v').row(86, 10, '$$$$$$$$').fill(104, 105, 9, 11, '#').put(110, 7, 'j').put(116, 9, 'f');
      b.put(122, 11, 'v').fill(128, 140, 2, 6, '#').put(132, 10, 'f').put(136, 8, 'j').put(144, 11, 'C').fill(150, 151, 8, 11, 'P').put(160, 11, 'E');
      return b;
    } },
  { id: 'smb3', camp: 'smb', tag: '1-4', name: 'WORLD 1-4', theme: 'smbc', card: 'nes', rules: SMB, boss: { id: 'bosser', at: 120 },
    build() {
      const b = LB(150);
      b.ground(0, 20).put(2, 11, '@').put(12, 8, '%');
      b.ground(24, 40).fill(28, 28, 9, 11, '#').put(34, 7, '%').row(30, 8, '$$$');
      b.ground(44, 60).put(46, 11, 'C').put(53, 8, '%').put(57, 11, 'q');
      b.plat(62, 64, 9).plat(67, 69, 7).row(67, 6, '$$$');
      b.ground(71, 119).put(80, 8, '%').put(85, 11, 'q').put(90, 8, '%').put(96, 11, 'C').put(104, 11, 'n').put(108, 11, 'n');
      b.ground(120, 122).fill(123, 135, 12, 12, 'B').ground(136, 149).put(137, 11, 'A').put(146, 11, 'E');
      return b;
    } },
  // ======== SUPER CARL WORLD ========
  { id: 'smw1', camp: 'smw', tag: '1', name: 'DINO ISLAND', theme: 'smw', outfit: 'cape', rules: SMW, goal: 'tape', items: { '14,9': '+', '104,9': '1', '140,9': '*' },
    build() {
      const b = LB(200);
      b.ground(0, 40).put(3, 11, '@').put(9, 11, 'Y').put(14, 9, '?').put(18, 11, 'n').put(24, 11, 'q').row(28, 9, '??').plat(32, 35, 9).row(32, 8, '$$$$');
      b.ground(44, 80).put(48, 11, 'q').put(52, 11, 'n').put(55, 11, 'n').plat(58, 62, 9).plat(64, 68, 6).put(66, 5, 'X').row(58, 8, '$$$$$').put(72, 11, 'C');
      b.ground(84, 130).fill(90, 91, 9, 11, 'P').put(95, 11, 'n').put(100, 11, 'q').put(104, 9, '?').put(110, 11, 'q').put(112, 11, 'q').put(114, 11, 'n').put(118, 11, 'C');
      b.ground(134, 199).put(140, 9, '?').put(145, 11, 'n').put(147, 11, 'n').put(149, 11, 'n').put(155, 11, 'q').row(160, 9, '$$$$$').put(166, 11, 'n').put(185, 11, 'E');
      return b;
    } },
  { id: 'smw2', camp: 'smw', tag: '2', name: 'GHOST HOUSE', theme: 'ghost', rules: SMW, items: { '30,9': '+', '84,9': '+' },
    build() {
      const b = LB(170);
      b.ground(0, 169).put(2, 11, '@').put(14, 7, 'h').plat(18, 24, 9).row(18, 8, '$$$$$$$').put(26, 5, 'h').put(30, 9, '?').fill(40, 41, 11, 11, '^').put(45, 6, 'h').put(50, 9, 'h').put(56, 11, 'C');
      b.plat(60, 64, 9).plat(66, 70, 6).plat(72, 76, 3).row(72, 2, '$$$$$').put(70, 4, 'h').put(80, 8, 'h').put(84, 9, '?').put(86, 5, 'h').fill(90, 91, 11, 11, '^').put(100, 11, 'C');
      b.put(108, 7, 'h').put(112, 9, 'h').put(118, 5, 'h').plat(124, 128, 9).row(124, 8, '$$$$$').fill(132, 133, 11, 11, '^').put(140, 6, 'h').put(146, 8, 'h').put(160, 11, 'E');
      return b;
    } },
  { id: 'smw4', camp: 'smw', tag: '3', name: 'DONUT PLAINS', theme: 'smw', rules: SMW, goal: 'tape', items: { '20,9': '+', '72,9': '*', '120,9': '1' },
    build() { // the donut was eaten in a meeting
      const b = LB(190);
      b.ground(0, 34).put(3, 11, '@').put(8, 11, 'Y').row(18, 9, '?b?').put(20, 9, '?').put(26, 11, 'q').put(30, 11, 'n');
      b.plat(37, 40, 10).plat(43, 46, 8).row(43, 7, '$$$$').plat(49, 52, 10).ground(55, 96).put(58, 11, 'n').put(60, 11, 'n').put(62, 11, 'n').put(64, 11, 'n').put(68, 11, 'C');
      b.fill(72, 72, 9, 9, '?').put(76, 11, 'q').fill(82, 83, 10, 11, 'P').put(88, 11, 'q').put(92, 11, 'n');
      b.ground(100, 140).plat(104, 112, 8).row(104, 7, '$$$$$$$$$').put(108, 11, 'q').put(114, 11, 'n').put(120, 9, '?').put(126, 11, 'C').put(132, 11, 'q').put(136, 11, 'q');
      b.plat(143, 146, 10).plat(149, 152, 10).ground(155, 189).put(160, 11, 'n').put(164, 11, 'n').row(166, 10, '$$$$$').put(178, 11, 'E');
      return b;
    } },
  { id: 'smw5', camp: 'smw', tag: '4', name: 'VANILLA DOME', theme: 'smwv', rules: SMW, goal: 'tape', items: { '24,9': '+', '96,9': '*' },
    build() { // a cave. It is not made of vanilla. We checked
      const b = LB(180);
      b.ground(0, 179).fill(0, 179, 0, 1, '#').put(2, 11, '@').row(14, 9, 'bbbbb').put(24, 9, '?').put(18, 11, 'n').put(30, 11, 'q').fill(36, 37, 11, 11, '^');
      b.fill(44, 46, 9, 11, '#').put(50, 11, 'n').put(52, 11, 'n').fill(58, 64, 7, 7, 'b').row(58, 6, '$$$$$$$').put(66, 11, 'C').fill(72, 73, 11, 11, '^').put(78, 11, 'q').put(84, 5, 'h');
      b.fill(90, 91, 10, 11, 'P').put(96, 9, '?').put(100, 11, 'n').put(104, 11, 'q').fill(110, 111, 11, 11, '^').put(116, 11, 'C').fill(122, 126, 9, 11, '#').row(122, 8, '$$$$$').put(130, 11, 'n');
      b.put(134, 11, 'n').fill(140, 141, 11, 11, '^').put(146, 11, 'q').put(152, 6, 'h').put(166, 11, 'E');
      return b;
    } },
  { id: 'smw3', camp: 'smw', tag: '5', name: 'CASTLE #1', theme: 'smwc', rules: SMW, boss: { id: 'intern', at: 100 },
    build() {
      const b = LB(126);
      b.ground(0, 30).put(2, 11, '@').put(10, 8, '%').fill(16, 17, 9, 11, '#').put(22, 7, '%');
      b.ground(34, 60).put(38, 11, 'q').put(46, 8, '%').put(50, 11, 'n').put(55, 11, 'C');
      b.ground(64, 125).put(70, 8, '%').put(78, 8, '%').put(84, 11, 'q').put(92, 11, 'C').put(122, 11, 'E');
      return b;
    } },
);

// ---------------- SUPER CARL BROS. wave 4: worlds 2-8. Real warps, real pipes, real lifts ----------------
Object.assign(XTHEMES, {
  smbn: { P: tpal('#0a0a2a', '#24246d', '#4949b6', '#92b6ff', '#06103a', '#123649', '#ffdb24'), sky: ['#0a0024', '#12104a'], kind: 'nes', tile: 'brick', grass: false, far: '#1c0a49', mid: '#0a0024', music: 'cnight' },
  smbi: { P: tpal('#12365f', '#2470b6', '#92dbff', '#dbffff', '#0a1c36', '#123a5f', '#ffffff'), sky: ['#4986b6', '#b6dbff'], kind: 'nes', tile: 'brick', grass: true, far: '#92b6db', mid: '#4986b6', music: 'cbros' },
});
TRACKS.cnight = { bpm: 96, ch: [
  { ins: 'epiano', n: 'A4 . C5 . E5 . C5 . A4 . . . G4 . A4 . B4 . . . A4 . C5 . E5 . D5 . C5 . B4 . . .' },
  { ins: 'bass', n: 'A2 . . . E2 . . . A2 . . . E2 . . . F2 . . . C2 . . . G2 . . . E2 . . .' },
  { drum: 1, vol: .3, n: 'k . . . h . . . k . . . h . . h' }] };
// castle shell: ground, a bridge over a pit, the axe on the far side, the E. Both finishes work
const smbCastle = (id, tag, boss, extra) => Object.assign({
  id, camp: 'smb', tag, name: 'WORLD ' + tag, theme: 'smbc', card: 'nes', rules: SMB, boss: { id: boss, at: 110 },
  build() {
    const b = LB(170);
    b.ground(0, 109).put(2, 11, '@').put(34, 9, '?').put(100, 11, 'C');
    const world = +tag.split('-')[0];
    if (world === 2) b.fill(18, 40, 5, 6, '#').fill(52, 55, 10, 11, '#').put(74, 8, '%');
    if (world === 3) b.fill(22, 42, 12, 13, '.').plat(22, 30, 10).plat(34, 42, 9).put(62, 8, '%').plat(76, 89, 10);
    if (world === 5) b.put(18, 8, '%').fill(48, 53, 10, 11, '#').fill(62, 80, 5, 6, '#').put(88, 11, 'h');
    if (world === 6) b.plat(20, 35, 10).plat(42, 60, 8).plat(66, 82, 10).put(54, 6, '%');
    if (world === 7) b.fill(18, 20, 10, 11, 'P').fill(48, 70, 6, 7, '#').put(60, 11, 'h').put(84, 8, '%');
    b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
    b.ground(143, 169).put(158, 11, 'E');
    return b;
  } }, extra || {});
LEVELS.push(
  // ======== WORLD 2: water and bridges ========
  { id: 'smb21', camp: 'smb', tag: '2-1', name: 'WORLD 2-1', theme: 'smb', card: 'nes', rules: SMB, goal: 'flag', items: { '22,9': '+', '96,9': '1' },
    pipes: { '70,10': [215, 5], '71,10': [215, 5], '225,8': [84, 11], '226,8': [84, 11] },
    build() { // bridges over nothing, a coin room under the third pipe
      const b = LB(260);
      b.ground(0, 30).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(16, 9, '?').put(22, 9, '?').put(26, 11, 'n');
      b.plat(34, 40, 10).plat(44, 50, 10).plat(54, 60, 10).put(46, 9, 'n').put(56, 9, '?');
      b.ground(64, 88).fill(70, 71, 10, 11, 'P').put(78, 11, 'n').put(84, 11, 'q').row(74, 9, 'b?b');
      b.fill(92, 100, 10, 10, 'B').put(96, 9, '?').plat(104, 110, 9).fill(114, 122, 10, 10, 'B').put(118, 9, 'n');
      b.ground(126, 168).put(132, 11, 'q').put(140, 9, '?').put(148, 11, 'n').put(154, 11, 'C').row(160, 9, '$$$$$');
      b.ground(172, 199).put(178, 11, 'n').put(186, 11, 'q').put(192, 11, 'E');
      // the coin room: a cellar with a grid of bux and the pipe back
      b.ground(210, 259).fill(210, 259, 0, 3, '#').put(215, 5, '@').row(220, 9, '$$$$$$$$$$').row(220, 6, '$$$$$$$$$$').fill(225, 226, 8, 11, 'P');
      return b;
    } },
  { id: 'smb23', camp: 'smb', tag: '2-3', name: 'WORLD 2-3', theme: 'smbw', card: 'nes', rules: SMB, goal: 'flag', water: 9, items: {"16,8":"+","90,8":"1"},
    build() { // the surface swim: islands, cheeps, one submarine pipe joke
      const b = LB(190);
      b.ground(0, 20).put(2, 11, '@').row(6, 9, '$$$$').put(16, 8, '?');
      b.fill(26, 32, 10, 11, '#').put(28, 9, 'n').fill(38, 44, 9, 11, '#').put(40, 8, 'f').row(39, 8, '$$$');
      b.fill(50, 56, 10, 11, '#').put(52, 9, 'q').fill(62, 70, 8, 11, '#').put(64, 7, 'f').row(63, 7, '$$$$$');
      b.fill(76, 82, 10, 11, '#').put(78, 9, 'n').put(80, 9, 'n').fill(88, 96, 9, 11, '#').put(90, 8, '?').put(93, 8, 'f');
      b.fill(102, 110, 10, 11, '#').put(105, 9, 'q').fill(114, 126, 9, 11, '#').row(115, 8, '$$$$$$$$$').put(120, 8, 'f');
      b.fill(132, 138, 10, 11, '#').put(134, 9, 'n').put(148, 11, 'C');
      b.ground(152, 189).put(158, 11, 'n').put(166, 11, 'q').put(176, 11, 'E');
      return b;
    } },
  smbCastle('smb24', '2-4', 'impSpread', { items: { '34,9': 'F' } }),
  // ======== WORLD 3: night terrain and the hammer staff ========
  { id: 'smb31', camp: 'smb', tag: '3-1', name: 'WORLD 3-1', theme: 'smbn', card: 'nes', rules: SMB, goal: 'flag', items: {"30,9":"+","98,9":"*"},
    build() { // night shift. The staff is here to serve papers
      const b = LB(200);
      b.ground(0, 50).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(14, 9, '?').put(20, 11, '2').put(30, 9, '?').put(40, 11, 'n').row(44, 9, 'b?b');
      b.fill(54, 55, 10, 11, 'P').plat(60, 63, 10).put(62, 9, '2').fill(66, 71, 10, 11, '#').put(68, 9, '?');
      b.ground(76, 118).put(84, 11, 'n').put(90, 11, '2').put(98, 9, '?').put(108, 11, 'C').row(112, 9, '$$$$');
      b.plat(122, 128, 10).plat(132, 138, 9).row(133, 8, '$$$').put(136, 8, '2');
      b.ground(144, 199).put(150, 11, 'n').put(158, 11, '2').put(170, 9, '?').put(182, 11, 'E');
      return b;
    } },
  { id: 'smb32', camp: 'smb', tag: '3-2', name: 'WORLD 3-2', theme: 'smbu', card: 'nes', rules: SMB, goal: 'flag', items: {"140,9":"1","50,9":"+"},
    build() { // the night cellar. Pipes, papers, paper pretend ghosts
      const b = LB(200);
      b.ground(0, 62).fill(0, 62, 2, 3, '#').put(2, 11, '@').row(14, 9, 'b?b?b').put(24, 11, '2').fill(30, 31, 9, 11, 'P').put(40, 11, 'n').put(50, 9, '?');
      b.ground(66, 120).fill(66, 120, 2, 3, '#').put(72, 11, '2').fill(80, 81, 10, 11, 'P').put(90, 9, '?').put(100, 11, 'n').put(110, 11, '2').row(114, 9, '$$$$');
      b.ground(124, 178).fill(124, 178, 2, 3, '#').put(130, 11, 'h').put(140, 9, '?').put(150, 11, '2').put(160, 11, 'C').put(170, 11, 'E');
      return b;
    } },
  { id: 'smb33', camp: 'smb', tag: '3-3', name: 'WORLD 3-3', theme: 'smbn', card: 'nes', rules: SMB, goal: 'flag', items: {"150,9":"1","90,9":"+"},
    build() { // night treetops. The staff climbs too
      const b = LB(200);
      b.ground(0, 14).put(2, 11, '@');
      b.plat(17, 23, 10).put(20, 9, '2').plat(27, 33, 8).row(28, 7, '$$$$$').plat(37, 43, 10).put(40, 9, 'n');
      b.plat(47, 53, 8).put(50, 7, '2').plat(57, 63, 10).row(58, 9, '$$$$$').plat(67, 73, 8).put(70, 7, 'n');
      b.ground(77, 96).put(82, 11, '2').put(90, 9, '?').put(94, 11, 'C');
      b.plat(100, 106, 10).plat(110, 116, 8).put(113, 7, '2').plat(120, 126, 10).row(121, 9, '$$$$$');
      b.ground(130, 199).put(140, 11, 'n').put(150, 9, '?').put(162, 11, '2').put(176, 11, 'E');
      return b;
    } },
  smbCastle('smb34', '3-4', 'impAdds'),
  // ======== WORLD 4: maze pipes and highlands ========
  { id: 'smb41', camp: 'smb', tag: '4-1', name: 'WORLD 4-1', theme: 'smbu', card: 'nes', rules: SMB, goal: 'flag', items: {"36,9":"+","132,9":"1"},
    pipes: { '28,10': [214, 5], '29,10': [214, 5], '224,7': [80, 11], '225,7': [80, 11], '96,11': [150, 11], '97,11': [150, 11] },
    build() { // the pipe maze: one pipe pays, one pipe skips ahead, one pipe trolls you back
      const b = LB(260);
      b.ground(0, 62).fill(0, 62, 2, 3, '#').put(2, 11, '@').row(12, 9, 'b?b').fill(28, 29, 10, 11, 'P').put(36, 9, '?').fill(46, 47, 9, 11, 'P').put(56, 11, 'n');
      b.ground(66, 112).fill(66, 112, 2, 3, '#').put(72, 11, 'q').fill(80, 81, 11, 11, 'P').put(88, 9, '?').put(96, 10, '2').fill(96, 97, 11, 11, 'P').row(104, 9, '$$$$');
      b.ground(116, 168).fill(116, 168, 2, 3, '#').put(124, 11, 'n').put(132, 9, '?').put(142, 11, '2').put(152, 11, 'C').put(162, 11, 'E');
      // the paying room: bux grid + a pipe back
      b.ground(210, 259).fill(210, 259, 0, 3, '#').put(214, 5, '@').row(220, 8, '$$$$$$$$$$').row(220, 5, '$$$$$$$$$$').fill(224, 225, 7, 11, 'P');
      return b;
    } },
  { id: 'smb42', camp: 'smb', tag: '4-2', name: 'WORLD 4-2', theme: 'smb', card: 'nes', rules: SMB, goal: 'flag', items: { '50,9': '+', '110,9': '1' },
    pipes: { '156,9': [216, 5], '157,9': [216, 5], '224,8': { lv: 'smb61', col: 2, row: 11 }, '225,8': { lv: 'smb61', col: 2, row: 11 }, '234,8': { lv: 'smb71', col: 2, row: 11 }, '235,8': { lv: 'smb71', col: 2, row: 11 }, '244,7': { lv: 'smb81', col: 2, row: 11 }, '245,7': { lv: 'smb81', col: 2, row: 11 } },
    build() { // the highlands, and the pipe nobody is supposed to find (three warps)
      const b = LB(270);
      b.ground(0, 40).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(14, 9, '?').put(24, 11, 'n');
      b.ground(44, 74).put(50, 9, '?').put(60, 11, 'q').put(68, 11, 'n');
      b.ground(78, 100).put(84, 9, '?').put(92, 11, 'q');
      b.ground(104, 134).put(110, 9, '?').put(120, 11, 'n').put(128, 11, 'C');
      b.ground(138, 168).put(144, 9, '?').put(156, 9, '?').fill(156, 157, 9, 11, 'P').row(160, 9, '$$$');
      b.ground(172, 199).put(180, 11, 'q').put(190, 11, 'E');
      // the warp room: three pipes, three worlds
      b.ground(210, 259).fill(210, 259, 0, 3, '#').put(216, 5, '@').row(220, 6, '$$$$$$$$$$');
      b.fill(224, 225, 8, 11, 'P').fill(234, 235, 8, 11, 'P').fill(244, 245, 7, 11, 'P');
      return b;
    } },
  { id: 'smb43', camp: 'smb', tag: '4-3', name: 'WORLD 4-3', theme: 'smbu', card: 'nes', rules: SMB, goal: 'flag', items: {"60,9":"+","148,9":"1"},
    build() { // low ceilings. The staff cannot swing up here either
      const b = LB(200);
      b.ground(0, 199).fill(0, 199, 1, 3, '#').put(2, 11, '@').row(10, 9, 'b?b?b').put(22, 11, 'n').fill(30, 31, 9, 11, 'P').put(40, 11, '2').row(46, 9, 'b?b');
      b.fill(56, 57, 11, 11, '#').put(60, 9, '?').put(66, 11, 'q').fill(76, 77, 11, 11, '#').row(82, 9, '$$$$$');
      b.put(92, 11, 'n').fill(100, 101, 9, 11, 'P').put(110, 11, '2').put(120, 9, '?').row(126, 9, 'b?b');
      b.put(138, 11, 'q').put(148, 9, '?').put(158, 11, 'C').put(170, 11, 'n').put(184, 11, 'E');
      return b;
    } },
  { id: 'smb44', camp: 'smb', tag: '4-4', name: 'WORLD 4-4', theme: 'smbc', card: 'nes', rules: SMB, boss: { id: 'impRain', at: 110 }, items: {"40,9":"F"},
    build() { // the maze keep. Rain inside. HR could not explain it
      const b = LB(170);
      b.ground(0, 44).put(2, 11, '@').put(12, 8, '%').put(20, 11, 'h').fill(28, 29, 9, 11, '#').put(36, 11, 'C');
      b.ground(48, 78).put(56, 8, '%').put(64, 11, 'h').put(72, 8, '%');
      b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
      b.ground(94, 109).put(100, 11, 'h');
      b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
      b.ground(143, 169).put(158, 11, 'E');
      b.put(40,9,'?');
      return b;
    } },
  // ======== WORLD 5: bullet corridors and treetops ========
  { id: 'smb51', camp: 'smb', tag: '5-1', name: 'WORLD 5-1', theme: 'smb', card: 'nes', rules: SMB, goal: 'flag', items: {"40,9":"+","150,9":"*"},
    build() { // treetops again. Do not look down. Do not read the memo either
      const b = LB(200);
      b.ground(0, 14).put(2, 11, '@');
      b.plat(17, 23, 10).put(20, 9, 'n').plat(27, 33, 8).row(28, 7, '$$$$$').plat(37, 43, 10).put(40, 9, '?');
      b.plat(47, 53, 8).put(50, 7, 'q').plat(57, 63, 10).row(58, 9, '$$$$$').plat(67, 73, 8).put(70, 7, 'n');
      b.ground(77, 96).put(82, 9, '?').put(90, 11, 'C').put(94, 11, 'n');
      b.plat(100, 106, 10).plat(110, 116, 8).put(113, 7, 'q').plat(120, 126, 10).row(121, 9, '$$$$$');
      b.ground(130, 199).put(140, 11, 'n').put(150, 9, '?').put(162, 11, 'q').put(176, 11, 'E');
      return b;
    } },
  { id: 'smb52', camp: 'smb', tag: '5-2', name: 'WORLD 5-2', theme: 'smb', card: 'nes', rules: SMB, goal: 'flag', items: {"39,9":"+","133,9":"F"},
    build() { // the bullet corridor. The desks fire memos. The memos are load-bearing
      const b = LB(200);
      b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(20, 11, '3').put(30, 11, 'n').row(36, 9, 'b?b?b');
      b.put(50, 11, '3').fill(56, 61, 10, 11, '#').put(58, 9, '$').put(66, 11, '3').put(76, 11, 'n').put(86, 9, '?');
      b.put(96, 11, '3').fill(104, 109, 10, 11, '#').put(106, 9, '$').put(116, 11, '3').put(126, 11, 'q').row(132, 9, 'b?b');
      b.put(142, 11, '3').put(152, 11, 'n').put(160, 11, 'C').put(176, 11, 'E');
      return b;
    } },
  { id: 'smb53', camp: 'smb', tag: '5-3', name: 'WORLD 5-3', theme: 'smb', card: 'nes', rules: SMB, goal: 'flag', items: {"94,9":"+","166,9":"1"},
    build() { // treetops with desk support
      const b = LB(200);
      b.ground(0, 14).put(2, 11, '@');
      b.plat(17, 23, 10).put(20, 9, '3').plat(28, 36, 10).row(29, 9, '$$$$$').plat(40, 46, 10).put(43, 9, '3');
      b.plat(50, 58, 9).put(53, 8, 'n').plat(62, 70, 9).row(63, 8, '$$$$$').plat(74, 83, 10).put(77, 9, '3');
      b.ground(87, 108).put(94, 9, '?').put(102, 11, 'C');
      b.plat(112, 118, 10).put(115, 9, '3').plat(122, 130, 9).row(123, 8, '$$$$$').plat(134, 142, 10);
      b.ground(146, 199).put(156, 11, 'n').put(166, 9, '?').put(182, 11, 'E');
      return b;
    } },
  smbCastle('smb54', '5-4', 'impFast'),
  // ======== WORLD 6: icy footholds and moving lifts ========
  { id: 'smb61', camp: 'smb', tag: '6-1', name: 'WORLD 6-1', theme: 'smbi', card: 'nes', rules: SMB, goal: 'flag', items: {"42,9":"+","136,9":"1"},
    build() { // the ice world. Everything is slippery, especially the deadlines
      const b = LB(200);
      b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(16, 9, '?').put(24, 11, 'n').fill(32, 33, 11, 11, '^');
      b.fill(40, 45, 10, 11, '#').put(42, 9, '?').put(52, 11, 'q').fill(58, 59, 11, 11, '^').row(64, 9, 'b?b');
      b.fill(74, 79, 10, 11, '#').put(76, 9, '$').put(86, 11, 'n').fill(92, 93, 11, 11, '^');
      b.plat(100, 106, 10).put(103, 9, '?').plat(112, 118, 8).row(113, 7, '$$$').put(124, 11, 'q');
      b.put(136, 9, '?').put(146, 11, 'n').put(158, 11, 'C').put(176, 11, 'E');
      return b;
    } },
  { id: 'smb62', camp: 'smb', tag: '6-2', name: 'WORLD 6-2', theme: 'smbi', card: 'nes', rules: SMB, goal: 'flag', items: {"86,9":"+","162,9":"1"},
    build() { // the lift ride. The lifts are also cold
      const b = LB(200);
      b.ground(0, 30).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(16, 9, '?');
      b.put(33, 8, '-').put(37, 9, '-').put(41, 8, '-').put(45, 7, '-').put(49, 8, '-');
      b.ground(53, 102).put(78, 11, 'q').put(86, 9, '?').put(94, 11, 'n').put(100, 11, 'C');
      b.put(109, 8, '-').put(113, 9, '-').put(117, 7, '-').put(121, 8, '-').put(125, 9, '-');
      b.ground(129, 199).put(152, 11, 'q').put(162, 9, '?').put(176, 11, 'E');
      return b;
    } },
  { id: 'smb63', camp: 'smb', tag: '6-3', name: 'WORLD 6-3', theme: 'smbu', card: 'nes', rules: SMB, goal: 'flag', items: {"74,9":"+","134,9":"*"},
    build() { // the ice cellar has lifts too. Somebody stole the floor
      const b = LB(200);
      b.ground(0, 30).fill(0, 30, 1, 3, '#').put(2, 11, '@').row(10, 9, 'b?b?b').put(24, 11, 'n');
      b.put(33, 11, '~').put(39, 11, '~').put(45, 11, '~');
      b.ground(50, 88).fill(50, 88, 1, 3, '#').put(74, 9, '?').put(84, 11, 'q');
      b.put(92, 11, '~').put(98, 11, '~').put(104, 11, '~');
      b.ground(108, 150).fill(108, 150, 1, 3, '#').put(134, 9, '?').put(146, 11, 'C');
      b.put(155, 11, '~').put(161, 11, '~').put(167, 11, '~');
      b.ground(172, 199).fill(172, 199, 1, 3, '#').put(178, 11, 'E');
      return b;
    } },
  smbCastle('smb64', '6-4', 'impJump'),
  // ======== WORLD 7: water, bridges and castle routing ========
  { id: 'smb71', camp: 'smb', tag: '7-1', name: 'WORLD 7-1', theme: 'smb', card: 'nes', rules: SMB, goal: 'flag', water: 10, items: {"56,9":"+","98,9":"1"},
    build() { // bridges over honest water. The fish have attendance quotas
      const b = LB(200);
      b.ground(0, 24).put(2, 11, '@').row(8, 9, '$$$$').put(16, 9, '?');
      b.fill(28, 46, 10, 10, 'B').put(34, 8, 'f').put(40, 9, 'n');
      b.ground(50, 66).put(56, 9, '?').put(62, 11, 'q');
      b.fill(70, 88, 10, 10, 'B').put(76, 8, 'f').put(82, 9, 'n').row(74, 8, '$$$');
      b.ground(92, 108).put(98, 9, '?').put(104, 11, 'C');
      b.fill(112, 130, 10, 10, 'B').put(118, 8, 'f').put(126, 9, 'n');
      b.ground(134, 199).put(142, 11, 'q').put(152, 9, '?').put(166, 11, 'n').put(184, 11, 'E');
      return b;
    } },
  { id: 'smb72', camp: 'smb', tag: '7-2', name: 'WORLD 7-2', theme: 'smbw', card: 'nes', rules: SMB, goal: 'flag', water: 2, items: {"50,9":"+","110,9":"1"},
    pipes: { '90,10': [215, 5], '91,10': [215, 5], '225,9': [92, 11], '226,9': [92, 11] },
    build() { // the deep swim, plus a coin closet
      const b = LB(260);
      b.ground(0, 199).put(2, 11, '@').row(8, 9, '$$$$').put(16, 7, 'f').fill(24, 25, 8, 11, '#').put(32, 9, 'j');
      b.fill(40, 46, 4, 6, '#').row(41, 3, '$$$$$').put(52, 8, 'f').fill(60, 61, 7, 11, '#').put(68, 10, 'j').put(76, 6, 'f');
      b.fill(90, 91, 10, 11, 'P').put(98, 8, 'j').put(106, 7, 'f').fill(114, 120, 3, 5, '#').row(115, 2, '$$$$$$');
      b.put(128, 9, 'j').put(136, 8, 'f').fill(144, 145, 6, 11, '#').put(152, 10, 'j').put(160, 11, 'C').put(170, 7, 'f');
      b.put(184, 9, 'j').put(192, 11, 'E');
      b.ground(210, 259).fill(210, 259, 0, 3, '#').put(215, 5, '@').row(220, 7, '$$$$$$$$$$').row(220, 4, '$$$$$$$$$$').fill(225, 226, 9, 11, 'P');
      b.put(50,9,'?').put(110,9,'?');
      return b;
    } },
  { id: 'smb73', camp: 'smb', tag: '7-3', name: 'WORLD 7-3', theme: 'smbw', card: 'nes', rules: SMB, goal: 'flag', water: 11, items: {"90,9":"+","164,9":"1"},
    build() { // the moving-bridge dash. The tide has a schedule
      const b = LB(200);
      b.ground(0, 26).put(2, 11, '@').row(8, 9, '$$$$').put(16, 9, '?');
      b.put(28, 11, '~').put(34, 11, '~').put(40, 11, '~');
      b.ground(44, 96).put(82, 11, 'q').put(90, 9, '?').put(94, 11, 'C');
      b.put(98, 11, '~').put(104, 11, '~').put(110, 11, '~');
      b.ground(116, 199).put(154, 11, 'n').put(164, 9, '?').put(178, 11, 'q').put(190, 11, 'E');
      return b;
    } },
  smbCastle('smb74', '7-4', 'impTwin'),
  // ======== WORLD 8: the demanding final approach ========
  { id: 'smb81', camp: 'smb', tag: '8-1', name: 'WORLD 8-1', theme: 'smb', card: 'nes', rules: SMB, goal: 'flag', items: {"35,9":"+","143,9":"F"},
    build() { // the tank corridor: desks AND staff. HR doubled the headcount
      const b = LB(200);
      b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(18, 11, '3').put(28, 11, '2').row(34, 9, 'b?b');
      b.fill(44, 49, 10, 11, '#').put(46, 9, '$').put(56, 11, '3').put(66, 11, 'n').put(74, 11, '2');
      b.put(84, 11, '3').fill(94, 99, 10, 11, '#').put(96, 9, '?').put(106, 11, '3').put(116, 11, 'n').put(124, 11, '2');
      b.put(134, 11, '3').row(140, 9, 'b?b?b').put(152, 11, 'q').put(160, 11, 'C');
      b.put(172, 11, '3').put(184, 11, 'E');
      return b;
    } },
  { id: 'smb82', camp: 'smb', tag: '8-2', name: 'WORLD 8-2', theme: 'smbu', card: 'nes', rules: SMB, goal: 'flag', items: {"140,9":"1","64,9":"+"},
    pipes: { '120,11': [80, 11], '121,11': [80, 11] },
    build() { // the maze cellar: one pipe loops back, the way out is the way forward
      const b = LB(200);
      b.ground(0, 199).fill(0, 199, 1, 3, '#').put(2, 11, '@').row(10, 9, 'b?b?b').put(24, 11, 'n').fill(34, 35, 10, 11, 'P').put(44, 11, 'h');
      b.fill(56, 57, 11, 11, '#').put(64, 9, '?').put(72, 11, '2').row(78, 9, 'b?b');
      b.put(90, 11, 'q').fill(100, 101, 9, 11, 'P').put(110, 11, 'h').put(120, 10, '2').fill(120, 121, 11, 11, 'P');
      b.put(132, 11, 'n').put(140, 9, '?').put(152, 11, 'C').put(166, 11, 'h').put(184, 11, 'E');
      return b;
    } },
  { id: 'smb83', camp: 'smb', tag: '8-3', name: 'WORLD 8-3', theme: 'smb', card: 'nes', rules: SMB, goal: 'flag', water: 12, items: {"90,9":"+","174,9":"1"},
    build() { // the last bridge run. Everything they have, over a pit
      const b = LB(200);
      b.ground(0, 26).put(2, 11, '@').row(8, 9, '$$$$').put(16, 9, '?');
      b.fill(28, 44, 11, 11, 'B').put(36, 10, 'C').put(42, 10, '3');
      b.put(46, 8, '-').fill(50, 74, 11, 11, 'B').put(68, 10, '2').put(74, 10, '3');
      b.ground(76, 104).put(90, 9, '?').put(98, 11, 'q').put(102, 11, 'C');
      b.fill(108, 122, 11, 11, 'B').put(114, 10, 'C').put(120, 10, '3');
      b.put(108, 8, '-').put(112, 8, '-').put(116, 8, '-').fill(118, 144, 11, 11, 'B').put(138, 10, '2');
      b.ground(146, 199).put(162, 11, 'q').put(174, 9, '?').put(190, 11, 'E');
      return b;
    } },
  { id: 'smb84', camp: 'smb', tag: '8-4', name: 'WORLD 8-4', theme: 'smbc', card: 'nes', rules: SMB, boss: { id: 'bosser', at: 110 }, items: {"40,9":"F"},
    build() { // the maze keep, the real Bosser, the real axe
      const b = LB(170);
      b.ground(0, 44).put(2, 11, '@').put(12, 8, '%').put(20, 11, 'h').put(28, 8, '%').fill(34, 35, 9, 11, '#').put(42, 11, 'C');
      b.ground(48, 78).put(56, 8, '%').put(64, 11, 'h').put(72, 8, '%');
      b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
      b.ground(94, 109).put(100, 11, 'h').put(104, 8, '%');
      b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
      b.ground(143, 169).put(158, 11, 'E');
      b.put(40,9,'?');
      return b;
    } },
);

// ---------------- SUPER CARL LAND: the two vehicle finales (auto-scrolling shooter scenes) ----------------
// Returns a promise: true if Carl got through. B/UP: rise, DOWN: sink, A: shoot. Three hearts.
function smlShooter(kind) { // 'sub' = the drowned port's submarine; 'plane' = TATAXA's multi-wave aircraft
  return new Promise(done => {
    const hard = RUN.x && RUN.x.hard;
    const sub = kind === 'sub';
    const S = { t: 0, y: 112, vy: 0, hp: 3, shots: [], foes: [], boss: null, over: 0, won: 0, inv: 0, scroll: sub ? 1.1 : 1.7, dist: 0, goal: sub ? 3000 : 2200, wave: 0, cool: 0 };
    let prev = {};
    const KEYS = ['up', 'down', 'left', 'right', 'a', 'b', 'c'];
    const step = keys => {
      for (const k of KEYS) { const h = !!keys[k]; pressed[k] = h && !prev[k]; held[k] = h; prev[k] = h; }
      S.t++; if (S.over) { S.over++; if (S.over === 90) music(null); if (S.over > 160) S.over = 161; return true; }
      if (S.inv > 0) S.inv--;
      const rise = held.b ? -1.9 : held.up ? -1.5 : held.down ? 1.9 : 0; // hold B to climb, hold DOWN to sink
      S.vy = Math.max(-3, Math.min(3, S.vy + rise - (sub ? .12 : .16)));
      S.y = Math.max(30, Math.min(200, S.y + S.vy));
      if (S.cool > 0) S.cool--;
      if (pressed.a && !S.cool) { S.shots.push({ x: 60, y: S.y, vx: 5.2, t: 80 }); S.cool = sub ? 14 : 11; sfx('tick'); }
      for (const s of S.shots) { s.x += s.vx; if (--s.t <= 0 || s.x > 320) s.dead = 1; }
      S.shots = S.shots.filter(s => !s.dead);
      S.dist += S.scroll;
      // spawns: the sub gets slow mines and divers; the plane gets fighters and every 900px a wave boss
      const spCd = sub ? 46 : 26;
      if (S.t % spCd === (sub ? 20 : 10) && S.dist < S.goal - (sub ? 500 : 420)) {
        const y = 34 + rnd(168);
        S.foes.push({ x: 330, y, vy: sub ? (rnd(20) - 10) / 10 : 0, kind: sub ? (frame & 4 ? 'mine' : 'diver') : 'jet', hp: sub ? 1 : 1, t: 0 });
      }
      if (!sub && Math.floor(S.dist / 550) !== Math.floor((S.dist - S.scroll) / 550) && S.dist < S.goal - 500) {
        S.foes.push({ x: 330, y: 34 + rnd(150), kind: 'wavejet', hp: 14, t: 0 }); sfx('alert');
      }
      if (sub && Math.floor(S.dist / 800) !== Math.floor((S.dist - S.scroll) / 800)) S.foes.push({ x: 330, y: 60 + rnd(120), kind: 'minebig', hp: 6, t: 0 });
      for (const f of S.foes) {
        f.t++;
        const spd = (hard ? 1.35 : 1) * (f.kind === 'wavejet' ? .4 : f.kind === 'minebig' ? .5 : sub ? .55 : 1.15);
        f.x -= spd * S.scroll;
        if (f.kind === 'diver') { f.y += Math.sin(f.t * .05) * 1.3; if (f.t % (hard ? 90 : 120) === 40 && Math.abs(PL ? PL.x : 0) === 0) {} }
        if (f.kind === 'wavejet' && f.t % (hard ? 46 : 60) === 30) { f.shots = f.shots || []; f.shots.push({ x: f.x - 12, y: f.y + 10, vx: -3.4, vy: 0, t: 100 }); sfx('crash'); }
        if (f.kind === 'minebig' && f.t % 100 === 50) { f.shots = f.shots || []; f.shots.push({ x: f.x - 6, y: f.y + 6, vx: -3, vy: (rnd(40) - 20) / 18, t: 100 }); }
        if (f.shots) for (const s of f.shots) { s.x += s.vx; s.y += s.vy || 0; if (--s.t <= 0) s.dead = 1;
          if (!S.over && S.inv <= 0 && Math.abs(s.x - 60) < 12 && Math.abs(s.y - (S.y + 10)) < 12) { s.dead = 1; S.hp--; S.inv = 60; sfx('hurt'); post.shake = 2; SHAKE = 8; } }
        if (f.shots) f.shots = f.shots.filter(s => !s.dead);
        for (const s of S.shots) if (!s.dead && Math.abs(s.x - f.x) < 14 && Math.abs(s.y - f.y - 5) < 14) { s.dead = 1; f.hp--; FX.push({ k: 'puff', x: f.x, y: f.y, t: 12 }); if (f.hp <= 0) { f.dead = 1; sfx('land'); if (f.kind === 'wavejet' || f.kind === 'minebig') { RUN.bux += 10; FX.push({ k: 'txt', s: '+10', x: f.x, y: f.y, t: 40 }); } } }
        if (!S.over && S.inv <= 0 && Math.abs(f.x - 60) < 16 && Math.abs((f.y + 6) - (S.y + 10)) < 14 && !f.dead) { f.dead = 1; S.hp--; S.inv = 70; sfx('hurt'); post.shake = 2; SHAKE = 8; }
        if (f.x < -30) f.dead = 1;
      }
      S.foes = S.foes.filter(f => !f.dead);
      if (S.hp <= 0 && !S.over) { S.over = 1; sfx('crash'); post.wave = 4; }
      if (S.dist >= S.goal && !S.over) { S.over = 1; S.won = 1; music('sting'); FX.push({ k: 'txt', s: 'CLEARED', x: 130, y: 100, t: 90 }); }
      if (S.over === 90) post.wave = 0;
      return true;
    };
    run(async () => {
      CUT = 1; music(sub ? 'cunder' : 'ccastle');
      await showCard([sub ? 'THE SUNKEN SUB RUN.' : 'THE PAPER LANTERN SKY.', sub ? 'B/UP RISE. DOWN SINK. A TORPEDO.' : 'B RISE. DOWN SINK. SHOOT.', 'THREE HITS AND IT IS OVER.'], 110, { sc: 1 });
      await wait(1);
      const flight = scene = {
        __sml: S,
        update() { if(CARD)return; if (pressed.start) { CUT = 1; run(pauseMenu); return; } step({ up: held.up, down: held.down, a: pressed.a || false, b: held.b }); },
        draw() {
          cls(sub ? hex('#001a49') : hex('#241049'));
          for (let i = 0; i < 14; i++) { const x = (i * 90 - S.dist) % 380, d = sub ? hex('#123a6d') : hex('#1c0a6d'); rectF(((x % 380) + 380) % 380 - 30, (i * 47 + S.t) % 240 - 10, 22, 4, d); }
          // the vehicle
          const px = 52, py = S.y;
          if (sub) { rectF(px, py, 34, 14, hex('#ffdb24')); circF(px + 34, py + 7, 7, hex('#ffdb24')); rectF(px + 6, py + 14, 18, 4, hex('#924900')); rectF(px - 4, py + 4, 6, 6, hex('#6d4924')); }
          else { rectF(px, py, 30, 8, hex('#db2424')); triF(px, py, px - 12, py + 4, px, py + 8, hex('#ff9224')); rectF(px + 8, py + 8, 10, 6, hex('#b64900')); rectF(px + 30, py + 1, 12, 5, hex('#ffdb24')); }
          if (S.inv > 0 && (frame & 2)) tint(px - 4, py - 4, 40, 22, WHITE, .5);
          for (const s of S.shots) rectF(s.x, s.y - 2, 10, 4, hex('#ffdb24'));
          for (const f of S.foes) {
            if (f.kind === 'mine') circF(f.x, f.y + 6, 7, hex('#49496d')) ; else if (f.kind === 'diver') { rectF(f.x - 8, f.y + 4, 16, 6, hex('#24b649')); circF(f.x + 8, f.y + 7, 3, hex('#ffdb24')); }
            else if (f.kind === 'jet' || f.kind === 'wavejet') { const c = f.kind === 'wavejet' ? hex('#ff2449') : hex('#b6b6db'); rectF(f.x - 16, f.y, 32, 8, c); rectF(f.x - 6, f.y - 4, 14, 4, c); rectF(f.x - 4, f.y + 8, 26, 3, c); if (f.kind === 'wavejet') { const w = f.hp / 14; bar(f.x - 14, f.y - 10, 28, w, hex('#ff2449')); } }
            else if (f.kind === 'minebig') { circF(f.x, f.y + 6, 14, hex('#242449')); circF(f.x, f.y + 6, 8, hex('#49496d')); const w = f.hp / 6; bar(f.x - 14, f.y - 12, 28, w, hex('#ff2449')); }
            if (f.shots) for (const s of f.shots) rectF(s.x, s.y, 8, 3, hex('#ff4949'));
          }
          tint(0, 0, W, 16, BLACK, .5); text((sub ? 'SUB' : 'SKY') + ' ' + Math.min(100, (S.dist / S.goal * 100) | 0) + '%', 6, 4, WHITE);
          for (let i = 0; i < 3; i++) heart(228 + i * 14, 4, i < S.hp);
        },
      };
      await fadeIn(.08);
      await showCard([sub ? 'TORPEDO AWAY.' : 'WHEELS UP'], 30);
      while (!S.over || S.over < 90) { await nextFrame(); if (PL.dead) break; } // the scene steers itself from update()
      await wait(40);
      if(scene===flight)scene = worldScene; CUT = 0;
      done(S.won);
    });
  });
}

// ---------------- SUPER CARL LAND: bosses, themes, outfits, twelve short stages ----------------
const SML = { blocks: 1, sml: 1, nolite: 1 };
Object.assign(XTHEMES, {
  smlsand: { P: tpal('#6d4900', '#b69249', '#ffdb92', '#fff0d8', '#0a3649', '#247092', '#ffdb24'), sky: ['#49b6db', '#b6dbff'], kind: 'nes', tile: 'brick', grass: true, far: '#041c24', mid: '#0a3649', music: 'csml' },
  smlsea: { P: tpal('#041c30', '#0a4a6d', '#2486b6', '#92dbff', '#0a2010', '#123649', '#6dffff'), sky: ['#0a3649', '#127092'], kind: 'cave', tile: 'brick', grass: false, far: '#020a14', mid: '#041c30', music: 'csea' },
  smlstone: { P: tpal('#242424', '#494949', '#929292', '#dbdbdb', '#242424', '#494949', '#ffdb24'), sky: ['#12081a', '#241030'], kind: 'cave', tile: 'stone', grass: false, far: '#08040a', mid: '#12081a', music: 'csml' },
  smllamp: { P: tpal('#490a0a', '#860a0a', '#db2424', '#ff9224', '#120812', '#241024', '#ffdb24'), sky: ['#1a0a24', '#361049'], kind: 'nes', tile: 'brick', grass: false, far: '#0a0414', mid: '#1a0a24', music: 'clamp' },
});
Object.assign(TRACKS, {
  csml: { bpm: 160, ch: [
    { ins: 'square', n: 'E4 . G4 . B4 - G4 . A4 . C5 - B4 - G4 . A4 . C5 - E5 - D5 . B4 . A4 . B4 . C5 - A4 - F#4 - - -' },
    { ins: 'bass', n: 'E2 . B2 . E2 . B2 . A2 . E3 . A2 . E3 . B2 . F#3 . B2 . F#3 .' },
    { drum: 1, vol: .45, n: 'k . h . s . h . k . h . s . h h' }] },
  csea: { bpm: 120, ch: [
    { ins: 'sax', n: 'D4 . . D4 F4 . D4 . A4 . . . F4 . D4 . . . C4 . . C4 E4 . C4 . G4 . . . E4 . C4 .' },
    { ins: 'bell', vol: .4, n: '. . . . . . . . D5 . . . . . . . C5 . . . . . . . A4 . . . . . . .' },
    { drum: 1, vol: .3, n: 'k . . . . . h . k . . . . . h .' }] },
  clamp: { bpm: 172, ch: [
    { ins: 'pluck', n: 'A4 . A4 . C5 . A4 . E5 - D5 - C5 . B4 . A4 . B4 . C5 . D5 . C5 . B4 . A4 - B4 - C5 - - -' },
    { ins: 'bass', n: 'A2 A2 A2 A2 D3 D3 D3 D3 E3 E3 E3 E3 A2 A2 A2 A2 F2 F2 F2 F2 G2 G2 G2 G2 A2 A2 A2 A2 A2 A2 A2 A2' },
    { drum: 1, vol: .5, n: 'k h k h s h k h k h k h s h s s' }] },
});
// the sphinx: a toll collector who drops stone money. Hit him while his lids are open
const smlBoss = {};
smlBoss.sphinx = () => {
  const x0 = ARENA.x0, floor = 12 * TS;
  const B = { name: 'THE SPHINX', hp: 10, max: 10, x: x0 + 13 * TS, y: floor - 56, w: 36, h: 40, dir: -1, t: 0, flash: 0, vy: 0, drop: 0, lids: 1,
    hitbox() { return this.dying || this.fall ? none : { x: this.x + 4, y: this.y + (this.lids ? 6 : 14), w: this.w - 8, h: 26 }; },
    hit() { if (this.fall) return; if (!this.lids) { FX.push({ k: 'txt', s: 'CLINK', x: this.x, y: this.y, t: 30 }); sfx('land'); return; } this.hp--; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip('TOLL PAID.'); openArena(); }); },
    fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
    collapse() { this.fall = 1; run(async () => { CUT = 1; music(null); sfx('alert'); for (let tx = LV.def.boss.at + 16; tx > LV.def.boss.at + 2; tx--) if (LV.g[12][tx] === 'B') { LV.g[12][tx] = '.'; sfx('tick'); FX.push({ k: 'puff', x: tx * TS + 8, y: floor + 4, t: 20 }); await wait(3); } this.vy = -2; await wait(50); BOSS = null; openArena(); CUT = 0; }); },
    update() {
      if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
      if (this.fall) { this.vy += .3; this.y += this.vy; return; }
      const axe = ENTS.find(e => e.kind === 'axe' && !e.dead);
      if (axe && !PL.dead && overlap(PL, axe)) { axe.dead = 1; return this.collapse(); }
      this.dir = PL.x < this.x + 18 ? -1 : 1;
      this.x += clamp(x0 + 13 * TS + Math.sin(this.t * .01) * 4 * TS - this.x, -.7, .7);
      this.vy += .3; this.y += this.vy; const fy = Math.floor((this.y + this.h) / TS);
      if (this.vy > 0 && solidAt(Math.floor((this.x + this.w / 2) / TS), fy)) { this.y = fy * TS - this.h; this.vy = 0; }
      this.lids = this.t % 120 < 78; // his eyes: shut them and he is immune, stony
      if (this.lids && this.t % 90 === 60) { SHOTS.push({ x: this.x + (this.dir > 0 ? this.w : -14), y: floor - 20, w: 12, h: 12, vx: -this.dir * 1.4, vy: -4.9, ay: .16, t: 220, solid: 0, spr: XS.pellet, P: XP.foe, burn: 1, bongable: 1 }); sfx('crash'); }
      if (this.t % 300 === 200) { this.vy = -5.4; sfx('jump'); }
      bossTouch(this, this.hitbox(), false);
    },
    draw() { const f = this.flash & 2 ? WHITE : 0, P = XP.bb, x = this.x - camX, y = this.y - camY;
      rectF(x, y + 12, 36, 28, hex('#ffdb92')); rectF(x + 6, y, 26, 16, hex('#b69249'));
      rectF(x + 10, y + 4, 8, 7, hex('#b69249')); rectF(x + 21, y + 4, 8, 7, hex('#b69249')); // the headdress
      if (this.lids) { rectF(x + 12, y + 6, 5, 4, hex('#242424')); rectF(x + 23, y + 6, 5, 4, hex('#242424')); }
      else { rectF(x + 11, y + 5, 3, 6, hex('#242424')); rectF(x + 25, y + 5, 3, 6, hex('#242424')); rectF(x + 13, y + 5, 4, 2, hex('#ff9224')); rectF(x + 22, y + 5, 4, 2, hex('#ff9224')); }
      rectF(x + 14, y + 14, 10, 4, hex('#b69249')); glyphOn2(x, y + 22); tint(x, y, this.w, this.h, f, 0);
    },
  };
  return B;
};
function glyphOn2(x, y) { text('$', x + 12, y + 12, hex('#b69249')); }
// the seahorse dockmaster: he swims figure eights and spits brine. The opening is his pause at the top
smlBoss.seahorse = () => {
  const x0 = ARENA.x0, floor = 12 * TS, water = LV.water ? LV.water * TS : 7 * TS;
  const B = { name: 'THE DOCKMASTER', hp: 10, max: 10, x: x0 + 12 * TS, y: water - 40, w: 30, h: 24, dir: -1, t: 0, flash: 0,
    hitbox() { return this.dying ? none : { x: this.x + 4, y: this.y + 4, w: 22, h: 16 }; },
    hit() { if (this.dying) return; this.hp--; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip('MANIFEST SIGNED.'); openArena(); }); },
    fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
    update() {
      if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
      this.x = x0 + 12 * TS + Math.sin(this.t * .017) * 4.4 * TS;
      this.y = water - 34 + Math.sin(this.t * .035) * 2.2 * TS;
      if (this.t % (this.hp < 6 ? 70 : 100) === 50) { for (let i = 0; i < 3; i++) SHOTS.push({ x: this.x + 15, y: this.y + 8, w: 8, h: 8, vx: this.dir * .8, vy: .6 + i * .35, t: 220, solid: 0, spr: XS.pellet, P: XP.bf, burn: 1, bongable: 1 }); sfx('crash'); }
      bossTouch(this, this.hitbox(), true);
    },
    draw() { const f = this.flash & 2 ? WHITE : 0, x = this.x - camX, y = this.y - camY;
      rectF(x, y + 6, 22, 12, hex('#24b649')); rectF(x + 22, y + 2, 8, 12, hex('#24b649'));
      rectF(x - 8, y + 8, 8, 3, hex('#24b649')); rectF(x - 12, y + 4, 4, 4, hex('#24b649')); // the curl
      rectF(x + 24, y + 5, 4, 3, hex('#242424')); rectF(x + 18, y + 10, 10, 4, hex('#92ff49'));
      tint(x, y, 30, 24, f, 0);
    },
  };
  return B;
};
// the stone usher: slides along the floor, pauses, lunges. Hit him in the pause
smlBoss.usher = () => {
  const x0 = ARENA.x0, floor = 12 * TS;
  const B = { name: 'THE STONE USHER', hp: 10, max: 10, x: x0 + 13 * TS, y: floor - 30, w: 30, h: 30, dir: -1, t: 0, flash: 0, st: 'slide', vx: .9,
    hitbox() { return this.dying ? none : { x: this.x + 2, y: this.y + 6, w: 26, h: 24 }; },
    hit() { if (this.dying) return; this.hp--; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip('SEAT FOUND.'); openArena(); }); },
    fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
    update() {
      if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
      if (this.st === 'slide') { this.x += this.vx; if (this.x < x0 + 2 * TS || this.x > x0 + 16 * TS) { this.vx = -this.vx; sfx('land'); } if (this.t % 190 === 0) { this.st = 'wait'; this.t2 = 70; sfx('switch'); } }
      else if (this.st === 'wait') { if (--this.t2 <= 0) { this.st = 'lunge'; this.vx = Math.sign(PL.x - this.x) * 3.4; this.t = 0; sfx('alert'); } else if (this.t % 12 === 0) SHOTS.push({ x: this.x + 12, y: this.y - 6, w: 10, h: 10, vx: Math.sign(PL.x - this.x) * 1.6, vy: -3.4, ay: .13, t: 200, solid: 0, spr: XS.pellet, P: XP.foe, burn: 1, bongable: 1 }); }
      else if (this.st === 'lunge') { this.x += this.vx; if (this.t > 40) { this.st = 'slide'; this.vx = .9 * Math.sign(this.vx || 1); } }
      bossTouch(this, this.hitbox(), this.st === 'wait');
    },
    draw() { const f = this.flash & 2 ? WHITE : 0, x = this.x - camX, y = this.y - camY;
      rectF(x + 4, y, 22, 18, hex('#929292')); rectF(x, y + 6, 30, 14, hex('#6d6d6d'));
      rectF(x + 9, y + 4, 5, 4, hex('#242424')); rectF(x + 19, y + 4, 5, 4, hex('#242424'));
      if (this.st === 'wait') rectF(x + 8, y + 3, 16, 2, hex('#ffdb24')); // the pause: his badge lights, and so does the target
      rectF(x + 10, y + 18, 4, 8, hex('#494949')); rectF(x + 18, y + 18, 4, 8, hex('#494949'));
      tint(x, y, 30, 28, f, 0);
    },
  };
  return B;
};
Object.assign(BOSSES, { sphinx: () => smlBoss.sphinx(), seahorse: () => smlBoss.seahorse(), usher: () => smlBoss.usher() });
OUTFITS.push(
  { id: 'superball', name: 'SUPERBALL', blurb: 'HE BOUNCES OFF HR.', c: { 5: '#db2424', 6: '#ff4949', 10: '#ffdb24', 15: '#ffdb24' }, camp: 'sml' },
  { id: 'skypilot', name: 'SKY PILOT', blurb: 'CERTIFIED. SOMEHOW.', c: { 5: '#6d4924', 6: '#b69249', 10: '#f8f8f8', 13: '#6d4924', 15: '#db2424' }, acc: 'cape', camp: 'sml', clear: 1 },
);// ---------------- SUPER CARL LAND: four kingdoms, twelve short stages, two shooter finales ----------------
LEVELS.push(
  // ======== NEVADA PYRAMIDS (world 1) ========
  { id: 'sml1', camp: 'sml', tag: '1-1', name: 'NEVADA PYRAMIDS', theme: 'smlsand', outfit: 'eight', card: 'nes', rules: SML, goal: 'flag', items: {"38,9":"+","101,9":"F"},
    build() {
      const b = LB(200);
      b.ground(0, 60).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(14, 9, '?').put(26, 11, 'n').put(38, 9, '?').fill(44, 46, 9, 11, '#');
      b.ground(62, 110).put(70, 11, 'q').put(80, 9, '?').fill(88, 90, 9, 11, '#').put(96, 11, '2').row(100, 9, 'b?b');
      b.fill(114, 118, 10, 11, '#').put(116, 9, '$').fill(122, 126, 8, 11, '#').put(124, 7, '$');
      b.ground(130, 199).put(140, 11, 'n').put(150, 9, '?').put(162, 11, 'q').put(176, 11, 'E');
      return b;
    } },
  { id: 'sml2', camp: 'sml', tag: '1-2', name: 'NEVADA PYRAMIDS', theme: 'smlsand', card: 'nes', rules: SML, goal: 'flag', items: {"56,5":"+","162,9":"*"},
    build() { // the high/low exits: the pyramid's upper gallery or the tomb below
      const b = LB(220);
      b.ground(0, 44).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(20, 9, '?');
      b.fill(48, 100, 6, 7, '#').put(56, 5, '?').put(70, 4, '$').put(84, 4, '$'); // the upper gallery
      b.plat(46, 50, 9).put(52, 5, 'q');
      b.ground(46, 44, 12); b.ground(44, 102).fill(60, 61, 5, 11, '#'); // the tomb below: the ground runs under the gallery
      b.put(64, 11, 'n').put(74, 11, '2').put(88, 11, 'q').put(96, 9, '?');
      b.plat(104, 108, 8).put(106, 7, 'E'); // the high exit
      b.ground(106, 219).put(150, 11, 'n').put(162, 9, '?').put(176, 11, 'q').put(206, 11, 'E'); // the low exit
      return b;
    } },
  { id: 'sml3', camp: 'sml', tag: '1-3', name: 'NEVADA PYRAMIDS', theme: 'smlsand', card: 'nes', rules: SML, boss: { id: 'sphinx', at: 110 }, items: {"32,9":"F"},
    build() {
      const b = LB(180);
      b.ground(0, 44).put(2, 11, '@').put(12, 9, '%').put(22, 11, 'n').put(32, 9, '?').put(40, 11, 'C');
      b.ground(48, 78).put(56, 9, '%').put(66, 11, 'n').row(70, 9, 'b?b');
      b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
      b.ground(94, 109).put(100, 11, 'n');
      b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
      b.ground(143, 179).put(158, 11, 'E');
      return b;
    } },
  // ======== THE DROWNED PORT (world 2) ========
  { id: 'sml4', camp: 'sml', tag: '2-1', name: 'THE DROWNED PORT', theme: 'smlsea', card: 'nes', rules: SML, goal: 'flag', water: 8, items: {"16,8":"+","126,9":"1"},
    build() { // crates, cranes and brine
      const b = LB(200);
      b.ground(0, 30).put(2, 11, '@').row(6, 9, '$$$$').put(16, 8, '?');
      b.fill(34, 40, 9, 11, '#').put(36, 8, 'n').fill(46, 52, 8, 11, '#').put(48, 7, 'f').row(47, 6, '$$$');
      b.fill(58, 64, 9, 11, '#').put(60, 8, 'q').fill(68, 78, 8, 11, '#').put(72, 7, 'f').row(71, 6, '$$$$$');
      b.fill(84, 92, 8, 11, '#').put(86, 7, 'n').put(90, 7, 'n').fill(98, 104, 9, 11, '#').put(100, 8, '?');
      b.ground(108, 148).put(116, 11, 'q').put(126, 9, '?').put(136, 11, 'n').put(144, 11, 'C');
      b.ground(152, 199).put(160, 11, 'q').put(172, 8, '?').put(188, 11, 'E');
      return b;
    } },
  { id: 'sml5', camp: 'sml', tag: '2-2', name: 'THE DROWNED PORT', theme: 'smlsea', card: 'nes', rules: SML, goal: 'flag', items: {"14,9":"+","19,9":"vine","140,9":"1"},
    pipes: { '36,10': [215, 5], '37,10': [215, 5], '241,9': [70, 11], '242,9': [70, 11] }, vineTop: [220, 3],
    build() { // a vine to the warehouse attic, a pipe to the coin cellar, and shell grenades
      const b = LB(262);
      b.ground(0, 66).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(14, 9, '?').put(19, 9, '?').put(26, 11, 'q').fill(36, 37, 10, 11, 'P');
      b.ground(70, 120).put(76, 11, 'n').put(84, 9, '?').put(94, 11, 'q').put(104, 11, '2').row(110, 9, 'b?b');
      b.ground(124, 172).put(130, 11, 'n').put(140, 9, '?').put(150, 11, 'q').put(162, 11, 'C').put(170, 11, 'E');
      b.ground(210, 261).put(215, 5, '@').row(220, 10, '$$$$$$$$$$').row(220, 7, '$$$$$$$$$$');
      b.fill(241, 242, 9, 11, 'P');
      b.plat(218, 224, 4).plat(222, 231, 3).plat(234, 240, 4).row(223, 2, '$$$$$').put(236, 3, '1');
      return b;
    } },
  { id: 'sml6', camp: 'sml', tag: '2-3', name: 'THE SUNKEN SUB RUN', theme: 'smlsea', card: 'nes', rules: SML, goal: 'flag', shooter: 'sub',
    build() { // a short approach corridor, then the sub run is the finale itself
      const b = LB(120);
      b.ground(0, 60).fill(0, 60, 2, 3, '#').put(2, 11, '@').row(10, 9, 'b?b?b').put(26, 4, 'e').put(40, 11, 'C');
      b.ground(64, 119).put(112, 11, 'E');
      return b;
    } },
  // ======== STATUE COUNTRY (world 3) ========
  { id: 'sml7', camp: 'sml', tag: '3-1', name: 'STATUE COUNTRY', theme: 'smlstone', card: 'nes', rules: SML, goal: 'flag', items: {"82,9":"+","162,9":"F"},
    build() {
      const b = LB(200);
      b.ground(0, 60).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(14, 9, '?').put(24, 11, 'n').fill(34, 35, 10, 11, '#');
      b.ground(64, 118).put(72, 11, 'q').put(82, 9, '?').put(92, 11, '2').put(102, 9, '?').fill(112, 113, 11, 11, '^');
      b.plat(122, 128, 10).plat(132, 138, 9).row(133, 8, '$$$').put(135, 8, 'n');
      b.ground(144, 199).put(152, 11, 'n').put(162, 9, '?').put(174, 11, 'q').put(186, 11, 'E');
      return b;
    } },
  { id: 'sml8', camp: 'sml', tag: '3-2', name: 'STATUE COUNTRY', theme: 'smlstone', card: 'nes', rules: SML, goal: 'flag', items: {"14,9":"+","106,9":"vine","170,9":"1"},
    pipes: { '30,10': [215, 5], '31,10': [215, 5], '225,9': [116, 10], '226,9': [116, 10] }, vineTop: [220, 5],
    build() { // the ladder bonus: a vine inside the statue's hat
      const b = LB(262);
      b.ground(0, 66).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(14, 9, '?').put(22, 11, 'n').fill(30, 31, 10, 11, 'P');
      b.ground(70, 124).put(76, 11, 'q').put(86, 9, '?').put(96, 11, '2').put(106, 9, '?').row(112, 9, 'b?b');
      b.ground(128, 148).put(138, 11, 'C');
      b.ground(152, 199).put(160, 11, 'q').put(170, 9, '?').put(184, 11, 'E');
      b.ground(210, 261).fill(210, 261, 0, 3, '#').put(215, 5, '@').row(220, 8, '$$$$$$$$$$').row(220, 5, '$$$$$$$$$$');
      b.fill(225, 226, 9, 11, 'P').plat(218, 228, 6);
      return b;
    } },
  { id: 'sml9', camp: 'sml', tag: '3-3', name: 'STATUE COUNTRY', theme: 'smlstone', card: 'nes', rules: SML, boss: { id: 'usher', at: 110 },
    build() {
      const b = LB(180);
      b.ground(0, 44).put(2, 11, '@').put(12, 9, '%').put(24, 11, 'n').put(34, 9, '?').put(42, 11, 'C');
      b.ground(48, 78).put(56, 9, '%').put(66, 11, 'n').put(74, 8, '%');
      b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
      b.ground(94, 109);
      b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
      b.ground(143, 179).put(158, 11, 'E');
      return b;
    } },
  // ======== PAPER-LANTERN SKY (world 4) ========
  { id: 'sml10', camp: 'sml', tag: '4-1', name: 'PAPER-LANTERN SKY', theme: 'smllamp', card: 'nes', rules: SML, goal: 'flag', items: {"53,9":"+","102,9":"1"},
    build() { // lanterns as platforms, the night between them
      const b = LB(200);
      b.ground(0, 22).put(2, 11, '@').row(6, 9, '$$$$');
      b.plat(26, 32, 10).put(29, 9, 'n').plat(36, 42, 9).row(37, 8, '$$$$$').plat(45, 47, 10).plat(50, 56, 10).put(53, 9, '?');
      b.plat(60, 66, 9).put(63, 8, 'q').plat(70, 78, 10).row(71, 9, '$$$$$').plat(83, 90, 9).put(85, 8, 'n');
      b.ground(96, 120).put(102, 9, '?').put(110, 11, 'C').put(116, 11, 'n');
      b.plat(124, 130, 11).put(127, 10, '2').plat(136, 142, 10).row(137, 9, '$$$$$').plat(148, 154, 10);
      b.ground(158, 199).put(166, 9, '?').put(178, 11, 'q').put(190, 11, 'E');
      return b;
    } },
  { id: 'sml11', camp: 'sml', tag: '4-2', name: 'PAPER-LANTERN SKY', theme: 'smllamp', card: 'nes', rules: SML, goal: 'flag', items: {"37,9":"+","143,9":"F"},
    build() { // air traffic: desks and staff on the skyline
      const b = LB(200);
      b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(18, 11, '3').put(28, 11, 'n').row(34, 9, 'b?b?b');
      b.fill(44, 49, 10, 11, '#').put(46, 9, '$').put(56, 11, '3').put(66, 11, 'n').put(74, 11, '2');
      b.put(84, 11, '3').fill(94, 99, 10, 11, '#').put(96, 9, '?').put(106, 11, '3').put(116, 11, 'n').put(124, 11, '2');
      b.put(134, 11, '3').row(140, 9, 'b?b?b').put(152, 11, 'q').put(160, 11, 'C');
      b.put(172, 11, '3').put(184, 11, 'E');
      return b;
    } },
  { id: 'sml12', camp: 'sml', tag: '4-3', name: 'THE PAPER LANTERN SKY', theme: 'smllamp', card: 'nes', rules: SML, goal: 'flag', shooter: 'plane',
    build() { // one last lantern walk, then the cockpit
      const b = LB(120);
      b.ground(0, 60).fill(0, 60, 2, 3, '#').put(2, 11, '@').row(10, 9, 'b?b?b').put(30, 11, 'e').put(44, 11, 'C');
      b.ground(64, 119).put(112, 11, 'E');
      return b;
    } },
);
// ---------------- SCB 2: THE WRONG DREAM: pick up and throw, four dreamers, no stomping ----------------
const SMB2 = { blocks: 1, smb2: 1, nolite: 1 };
// thrown entities and the carried thing they come from. Carl holds one at a time (PL.carry = kind string)
function dreamCarry() { return PL.carry || null; }
function dreamPick(kind) { if (!PL.carry && !(RULES.smb2 && pressed.a && PL.on)) return; }
function detonate(p) { // bombs break cracked rock and hurt everyone near
  sfx('crash'); post.shake = 2; SHAKE = 8; FX.push({ k: 'txt', s: 'BOOM', x: p.x - 12, y: p.y - 12, t: 50 });
  const tx = Math.floor((p.x + 6) / TS), ty = Math.floor((p.y + 6) / TS);
  for (let y2 = ty - 1; y2 <= ty + 1; y2++) for (let x2 = tx - 2; x2 <= tx + 2; x2++) if (tileAt(x2, y2) === 'Z') smash(x2, y2);
  const blast = { x: p.x - 34, y: p.y - 26, w: 80, h: 60 };
  for (const f of ENTS) if (f.foe && !f.dead && f.kind !== 'monitor' && overlap(blast, f)) hitFoe(f, 6, 'boom');
  if (BOSS && !BOSS.dying && BOSS.hit && overlap(blast, BOSS.hitbox())) BOSS.hit({ x: p.x, y: p.y, thrown: 'bomb' });
}
// Shared held/thrown appearance, including each carried foe's own art.
function drawDreamItem(kind, sx, sy) {
  if (kind === 'veg') { circF(sx + 6, sy + 6, 6, hex('#92ff49')); rectF(sx + 9, sy, 3, 6, hex('#24b624')); }
  else if (kind === 'bomb') { circF(sx + 6, sy + 7, 6, hex('#242424')); rectF(sx + 8, sy - 1, 3, 5, hex('#ff9224')); pset(sx + 9, sy - 4, hex('#ffdb24')); }
  else if (kind === 'dreamkey') { rectF(sx + 4, sy + 3, 9, 4, hex('#ffdb24')); circF(sx + 4, sy + 5, 4, hex('#ffdb24')); rectF(sx + 10, sy + 7, 4, 3, hex('#b69224')); }
  else if (kind === 'potion') { rectF(sx + 4, sy, 6, 4, hex('#9292b6')); triF(sx + 3, sy + 4, sx + 11, sy + 4, sx + 7, sy + 14, hex('#49ffdb')); }
  else if (Object.values(FOES).some(f=>f.kind===kind)) { const f=Object.values(FOES).find(f=>f.kind===kind); drawFoe(Object.assign({t:frame,dir:PL.face,flash:0,peek:1},f),sx+(12-f.w)/2,sy+12-f.h); }
  else { rectF(sx + 2, sy + 3, 9, 9, hex('#b6b6db')); circF(sx + 4, sy + 6, 1.5, hex('#242424')); circF(sx + 9, sy + 6, 1.5, hex('#242424')); rectF(sx + 3, sy + 11, 7, 2, hex('#db2449')); }
}
function dreamThrow() {
  if (!PL.carry) return;
  const kind = PL.carry;
  const ent = { x: PL.x + 5 + PL.face * 10, y: PL.y + 2, w: 12, h: 12, vx: PL.face * (3.2 + (PL.char === 'pee' ? 1.2 : 0)), vy: -2.6, t: 220, thrown: kind,
    upd(p) {
      p.vy = Math.min(p.vy + .26, 4.2);
      const nx = p.x + p.vx, col = Math.floor((p.vx > 0 ? nx + p.w : nx) / TS);
      if (solidAt(col, Math.floor((p.y + 5) / TS))) { if (kind === 'bomb' && Math.abs(p.vx) > 3) detonate(p); p.vx = -p.vx * .75; if (Math.abs(p.vx) < .5) p.vx = 0; sfx('land'); } else p.x = nx;
      p.y += p.vy; const fy = Math.floor((p.y + p.h) / TS);
      if (p.vy > 0 && solidAt(Math.floor((p.x + p.w / 2) / TS), fy)) { p.y = fy * TS - p.h; if (Math.abs(p.vy) < 1.5) p.vy = 0; else p.vy = -p.vy * .45; }
      if (!(--p.t)) { if (kind === 'bomb') detonate(p); p.dead = 1; }
      for (const f of ENTS) if (f.foe && !f.dead && f.kind !== 'monitor' && overlap(p, f)) { hitFoe(f, 3, 'throw'); if (kind === 'bomb') detonate(p); p.vx = -p.vx * .6; }
      if (BOSS && !BOSS.dying && BOSS.hit && overlap(p, BOSS.hitbox())) { BOSS.hit({ x: p.x, y: p.y, thrown: kind }); p.dead = 1; if (kind === 'bomb') detonate(p); }
      if (p.y > LV.h * TS) p.dead = 1;
    },
    draw(p, sx, sy) { drawDreamItem(kind, sx, sy); } };
  ENTS.push(ent);
  PL.carry = null; sfx('jump');
  if (!PL.saidThrow) { PL.saidThrow = 1; quip('HAVE A MEETING.'); }
}
const DREAMERS = { // balanced Carl, high-jump Spooky Ghost, float-jump Linda, fast-lifting Pee Kid
  carl: { jump: 0, float: 0, lift: 1 },
  spooky: { jump: -1.5, float: 0, lift: .7 },
  linda: { jump: -.3, float: 1, lift: 1 },
  pee: { jump: .2, float: 0, lift: 1.9 },
};
// dream foes: everything is carryable; nothing can be stomped (touching a tall one is a hit like any cart)
Object.assign(FOES, {
  4: { kind: 'shelmon', w: 14, h: 14, hp: 1, carryable: 1,
    ai(e) { walkStep(e, .55); },
    draw: (e, sx, sy, f, fl, tn) => { draw(XS.goonba[f], sx, sy - 2, XP.bf, fl, tn); rectF(sx + 2, sy + 4, 11, 8, hex('#2449db')); } },
  9: { kind: 'spark', w: 12, h: 12, hp: 1, spiky: 1, carryable: 1,
    ai(e) { if (PL.on) walkStep(e, 1.5); },
    draw: (e, sx, sy, f, fl, tn) => { circF(sx + 6, sy + 6, 6, hex((frame & 4) ? '#ffdb24' : '#ff9224')); pset(sx + 4, sy + 4, BLACK); pset(sx + 8, sy + 4, BLACK); } },
  6: { kind: 'maskman', w: 16, h: 16, hp: 1, carryable: 1, walk: 1,
    ai(e) { walkStep(e, .4); },
    draw: (e, sx, sy, f, fl, tn) => { rectF(sx, sy, 16, 16, hex('#db2449')); rectF(sx + 3, sy + 4, 4, 5, hex('#ffdb24')); rectF(sx + 9, sy + 4, 4, 5, hex('#ffdb24')); } },
  7: { kind: 'keyguard', w: 16, h: 16, hp: 2, spiky: 1, // pursues the key holder
    ai(e) { const dx = PL.x - e.x; e.dir = Math.sign(dx) || 1; if (Math.abs(dx) < 400) { const fx = e.x + e.dir * .9, foot = Math.floor((e.y + e.h + 2) / TS); if (!solidAt(Math.floor(fx / TS), foot)) e.dir = -e.dir; else e.x += e.dir * .9; } },
    draw: (e, sx, sy, f, fl, tn) => { rectF(sx + 1, sy + 1, 14, 14, hex('#490a49')); rectF(sx + 4, sy + 4, 3, 6, hex('#ffdb24')); rectF(sx + 9, sy + 4, 3, 6, hex('#ffdb24')); } },
});
// the dream act button: pick up a carryable or a veg, or throw what you carry. Also: the potion, the key door, the sand
FOES[5]=FOES[9]; // the Land 2 spark marker uses the existing electric foe
function dreamAct() {
  if (PL.carry) { dreamThrow(); return; }
  for(const e of ENTS) if(e.kind==='vegpatch' && !e.cd && Math.abs(e.x+8-PL.x-5)<22 && Math.abs(e.y+8-PL.y-10)<22) {
    PL.carry='veg'; e.cd=45; sfx('get'); return;
  }
  // pick up: a foe in reach...
  for (const e of ENTS) if (e.foe && !e.dead && e.carryable && !e.spikyPickBlock && Math.abs(e.x + e.w / 2 - PL.x - 5) < 22 && Math.abs(e.y + e.h / 2 - PL.y - 10) < 20) {
    e.dead = 1; PL.carry = e.kind; sfx('get');
    if (!PL.saidGrab) { PL.saidGrab = 1; quip('HEAVY. LIGHT. OK.'); }
    return;
  }
  // or a veg on the ground
  for (const e of ENTS) if (e.kind === 'veg' && !e.dead && Math.abs(e.x + e.w / 2 - PL.x - 5) < 22 && Math.abs(e.y + e.h / 2 - PL.y - 10) < 20) { e.dead = 1; PL.carry = 'veg'; sfx('get'); return; }
  // or the dreamkey
  for (const e of ENTS) if (e.kind === 'dream' && !e.dead && Math.abs(e.x+e.w/2-PL.x-5)<22 && Math.abs(e.y+e.h/2-PL.y-10)<20) { e.dead = 1; PL.carry = 'dreamkey'; sfx('get'); FX.push({ k: 'txt', s: 'KEY', x: e.x, y: e.y - 6, t: 60 }); return; }
}
function dreamSupply(at) {
  if(ENTS.some(e=>e.kind==='vegpatch'))return;
  ENTS.push({kind:'vegpatch',x:(at+2)*TS,y:11*TS,w:16,h:16,cd:0,
    upd(e){if(e.cd)e.cd--;return 1;},
    draw(e,sx,sy){rectF(sx+2,sy+11,12,5,hex('#926d24'));if(!e.cd){rectF(sx+6,sy+3,4,10,hex('#49db24'));triF(sx+2,sy+4,sx+8,sy+9,sx+14,sy+4,hex('#92ff49'));}text('A',sx+5,sy-7,WHITE);}});
}
// per-frame dream pass: float (Linda), carry render, key door, veg pickup growth
function dreamPost(dir) {
  const D = DREAMERS[PL.char] || DREAMERS.carl;
  if (D.float && held.b && !PL.on && PL.vy > 0) PL.vy = Math.min(PL.vy, .9); // Linda floats
  // the key door: walk into a locked post with the key
  if (PL.carry === 'dreamkey') {
    const tx = Math.floor((PL.x + 5 + PL.face * 8) / TS), ty = Math.floor((PL.y + 10) / TS);
    if (tileAt(tx, ty) === 'w') { LV.g[ty][tx] = '.'; PL.carry = null; sfx('switch'); sfx('get'); for (let yy = Math.max(0, ty - 5); yy < Math.min(LV.h, ty + 6); yy++) if (tileAt(tx, yy) === 'w') LV.g[yy][tx] = '.'; quip('UNLOCKED. LEGALLY.'); }
  }
  // the potion: an alternate room via the in-level pipe spec
  if (PL.carry === 'potion' && PL.on && held.down) { const spec = (LV.def.potion || null); if (spec) { PL.carry = null; plumbPipe(spec); } }
  // veggies regrow: '?' blocks whose def item is 'veg' respawn after some frames once thrown... (the runner handles items; veg entities come from '?')
}// ---------------- SCB 2 bosses: clerks who return your throws, the snake with three heads, BOSSWART ----------------
const sm2Bosses = {};
sm2Bosses.snake = () => { // PROJECTILE-RETURN FACILITIES: the three-headed snake - heads take hits in order
  const x0 = ARENA.x0, floor = 12 * TS;
  const B = { name: 'THREE-HEADED FACILITIES', hp: 9, max: 9, x: x0 + 12 * TS, y: floor - 60, w: 46, h: 44, dir: -1, t: 0, flash: 0, head: 3,
    hitbox() { return this.dying ? none : { x: this.x + (this.head === 3 ? 0 : this.head === 2 ? 16 : 32), y: this.y + 6, w: 14, h: 38 }; },
    hit(b) { if (this.dying) return; this.hp--; this.head = this.hp % 3 + 1; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip('ALL HEADS REPORTED.'); openArena(); }); },
    fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
    update() {
      if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
      if (this.t % (this.hp < 5 ? 80 : 120) === 50) { for (let i = 0; i < 2; i++) SHOTS.push({ x: this.x + 23 + (i - 1) * 14, y: this.y + 20, w: 10, h: 10, vx: Math.sign(PL.x - this.x) * 1.9, vy: -2 - i * .7, ay: .1, t: 200, solid: 0, spr: XS.pellet, P: XP.foe, burn: 1, bongable: 1 }); sfx('crash'); }
      bossTouch(this, this.hitbox(), false);
    },
    draw() { const f = this.flash & 2 ? WHITE : 0, x = this.x - camX, y = this.y - camY;
      for (let h = 0; h < 3; h++) { rectF(x + h * 16, y + 10, 12, 30, hex('#2a7a2a')); const lit = this.head === 3 - h; rectF(x + h * 16 + 2, y + 12, 8, 8, hex(lit ? '#ffdb24' : '#1a4a1a')); rectF(x + h * 16 + 3, y + 22, 6, 4, hex(lit ? '#92ff49' : '#0a2a0a')); }
      tint(x, y, 46, 44, f, 0); },
  };
  return B;
};
sm2Bosses.contractor = () => { // the FLAME CONTRACTOR: breathes fire cones; the fireball state is immune
  const x0 = ARENA.x0, floor = 12 * TS;
  const B = { name: 'FLAME CONTRACTOR', hp: 10, max: 10, x: x0 + 13 * TS, y: floor - 46, w: 28, h: 40, dir: -1, t: 0, flash: 0, vy: 0,
    hitbox() { return this.dying ? none : { x: this.x + 4, y: this.y + 8, w: 20, h: 32 }; },
    hit(b) { if (this.dying) return; this.hp -= b && b.thrown ? 2 : 1; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip('CODE APPROVED.'); openArena(); }); },
    fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
    update() {
      if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
      this.dir = PL.x < this.x + 14 ? -1 : 1;
      if (this.t % 110 === 40) { for (let i = 0; i < 4; i++) SHOTS.push({ x: this.x + (this.dir > 0 ? 28 : -28) + i * 8 * this.dir, y: floor - 20 - i * 4, w: 12, h: 12, vx: this.dir * 2.2, vy: 0, t: 200, solid: 0, spr: XS.fireball, P: XP.bong, fire: 1 }); sfx('crash'); }
      this.vy += .3; this.y += this.vy; const fy = Math.floor((this.y + this.h) / TS);
      if (this.vy > 0 && solidAt(Math.floor((this.x + 14) / TS), fy)) { this.y = fy * TS - this.h; this.vy = 0; if (this.t % 160 > 150) this.vy = -5; }
      bossTouch(this, this.hitbox(), false);
    },
    draw() { const f = this.flash & 2 ? WHITE : 0, x = this.x - camX, y = this.y - camY;
      rectF(x + 4, y + 8, 20, 32, hex('#ff9224')); rectF(x + 6, y, 16, 10, hex('#ffdb24')); rectF(x + 8, y + 10, 4, 4, hex('#242424')); rectF(x + 16, y + 10, 4, 4, hex('#242424'));
      circF(x + (this.dir > 0 ? 32 : -4), y + 16, 4, hex('#ff4924')); tint(x, y, 28, 40, f, 0); },
  };
  return B;
};
sm2Bosses.bosswart = () => { // BOSSWART, the frog executive: hops, ribbits, and the final axe still works
  const x0 = ARENA.x0, floor = 12 * TS, at = LV.def.boss.at;
  const B = { name: 'BOSSWART', hp: 12, max: 12, x: x0 + 12 * TS, y: floor - 40, w: 34, h: 34, dir: -1, t: 0, flash: 0, vy: 0, st: 0,
    hitbox() { return this.dying || this.fall ? none : { x: this.x + 4, y: this.y + 8, w: 26, h: 26 }; },
    hit(b) { if (this.fall) return; this.hp -= b && b.thrown === 'bomb' ? 2 : 1; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip('THE DREAM IS OVER.'); openArena(); }); },
    fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
    collapse() { this.fall = 1; run(async () => { CUT = 1; music(null); sfx('alert'); for (let tx = at + 16; tx > at + 2; tx--) if (LV.g[12][tx] === 'B') { LV.g[12][tx] = '.'; sfx('tick'); FX.push({ k: 'puff', x: tx * TS + 8, y: floor + 4, t: 20 }); await wait(3); } this.vy = -2; await wait(50); BOSS = null; openArena(); CUT = 0; }); },
    update() {
      if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
      if (this.fall) { this.vy += .3; this.y += this.vy; return; }
      const axe = ENTS.find(e => e.kind === 'axe' && !e.dead);
      if (axe && !PL.dead && overlap(PL, axe)) { axe.dead = 1; return this.collapse(); }
      this.dir = PL.x < this.x + 17 ? -1 : 1;
      this.vy += .3; this.y += this.vy; const fy = Math.floor((this.y + this.h) / TS);
      if (this.vy > 0 && solidAt(Math.floor((this.x + 17) / TS), fy)) { this.y = fy * TS - this.h; this.vy = 0; if (this.t) { this.t = 0; sfx('land'); } this.jumpT = (this.jumpT || 0); if (++this.jumpT % 2 === 0) { this.vy = -7.2; this.xv = 0; } else { this.vy = -5; this.xv = clamp((PL.x - this.x) / 30, -2.6, 2.6); } }
      this.x = clamp(this.x + (this.xv || 0) * .4, x0 + 2 * TS, x0 + 16 * TS);
      if (this.y === floor - this.h && frame % 90 === 20) { SHOTS.push({ x: this.x + 17, y: floor - 34, w: 12, h: 14, vx: this.dir * 2, vy: -3, ay: .14, t: 200, solid: 0, spr: XS.pellet, P: XP.foe, burn: 1, bongable: 1 }); sfx('crash'); }
      bossTouch(this, this.hitbox(), false);
    },
    draw() { const f = this.flash & 2 ? WHITE : 0, x = this.x - camX, y = this.y - camY;
      rectF(x + 2, y + 10, 30, 20, hex('#24a24a')); rectF(x + 4, y, 26, 14, hex('#24a24a')); rectF(x + 8, y + 2, 6, 8, hex('#ffdb24')); rectF(x + 22, y + 2, 6, 8, hex('#ffdb24'));
      pset(x + 10, y + 5, hex('#242424')); pset(x + 24, y + 5, hex('#242424')); rectF(x + 12, y + 9, 10, 3, hex('#0a3a0a'));
      tint(x, y, 34, 34, f, 0); },
  };
  return B;
};
Object.assign(BOSSES, { snake: () => sm2Bosses.snake(), contractor: () => sm2Bosses.contractor(), bosswart: () => sm2Bosses.bosswart() });
OUTFITS.push(
  { id: 'dreamcap', name: 'DREAM CAP', blurb: 'FOUND IN A DREAM.', c: { 6: '#4924db', 15: '#4924db' }, camp: 'smb2' },
  { id: 'nightmanager', name: 'NIGHT MANAGER', blurb: 'THE SHIFT NEVER ENDS.', c: { 5: '#242449', 6: '#4949db', 10: '#f8f8f8', 15: '#ffdb24' }, acc: 'stache', camp: 'smb2', clear: 1 },
);// ---------------- SCB 2 stages: seven dream worlds x 3, then the two-stage wrong finale ----------------
Object.assign(XTHEMES, {
  sm2grass: { P: tpal('#0a3649', '#127092', '#49b6db', '#b6ffff', '#0a2010', '#246d12', '#ff49db'), sky: ['#12002a', '#241049'], kind: 'nes', tile: 'brick', grass: true, far: '#0a1449', mid: '#12002a', music: 'csml' },
  sm2sand: { P: tpal('#4a2400', '#926d24', '#dbb649', '#fff0c8', '#0a3649', '#127092', '#ffdb24'), sky: ['#241249', '#49246d'], kind: 'nes', tile: 'brick', grass: true, far: '#120a24', mid: '#241249', music: 'csml' },
  sm2water: { P: tpal('#041c30', '#0a4a6d', '#2486b6', '#92dbff', '#0a2010', '#123649', '#6dffff'), sky: ['#001024', '#127092'], kind: 'cave', tile: 'brick', grass: false, far: '#000814', mid: '#001024', music: 'csea' },
  sm2ice: { P: tpal('#12365f', '#2470b6', '#92dbff', '#dbffff', '#0a1c36', '#123a5f', '#ffffff'), sky: ['#1a0a49', '#36126d'], kind: 'nes', tile: 'brick', grass: true, far: '#0a0424', mid: '#1a0a49', music: 'cgh2' },
  sm2whale: { P: tpal('#0a2050', '#123a70', '#2470b6', '#dbffff', '#0a2030', '#127070', '#ffdb24'), sky: ['#04102a', '#0a2050'], kind: 'nes', tile: 'brick', grass: false, far: '#020818', mid: '#04102a', music: 'clamp' },
  sm2tower: { P: tpal('#3a1a00', '#7a3a0a', '#c87a24', '#ffdb92', '#120a1a', '#241224', '#ff9224'), sky: ['#1a0a04', '#3a1a08'], kind: 'nes', tile: 'brick', grass: false, far: '#100402', mid: '#1a0a04', music: 'csml' },
  sm2cloud: { P: tpal('#241040', '#494070', '#9280b6', '#ffffff', '#241040', '#494070', '#ff49db'), sky: ['#100824', '#241040'], kind: 'nes', tile: 'brick', grass: false, far: '#080410', mid: '#100824', music: 'cgh' },
});
let sm2castle = (id, tag, boss, extra) => Object.assign({ id, camp: 'smb2', tag, name: 'WORLD ' + tag + ' KEEP', theme: 'smbc', card: 'nes', rules: SMB2, boss: { id: boss, at: 110 },
  build() {
    const b = LB(170);
    b.ground(0, 44).put(2, 11, '@').put(12, 8, '%').put(20, 11, 'h').put(28, 8, '%').put(36, 9, '?').put(38, 11, 'C');
    b.ground(48, 78).put(56, 8, '%').put(66, 11, 'h').put(74, 8, '%');
    b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
    b.ground(94, 109);
    b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
    b.ground(143, 169).put(158, 11, 'E');
    return b;
  } }, extra || {});
LEVELS.push(
  { id: 'sm2a1', camp: 'smb2', tag: '1-1', name: 'THE WRONG GRASS', theme: 'sm2grass', card: 'nes', rules: SMB2, goal: 'flag', items: {"16,8":"veg","77,9":"+","122,9":"X"},
    build() {
      const b = LB(200);
      b.ground(0, 24).put(2, 11, '@').row(8, 9, '$$$$$').put(16, 8, '?');
      b.ground(28, 96).put(40, 11, '4').put(52, 11, '4').put(64, 9, '?').put(72, 6, 'e').row(76, 9, 'b?b').put(88, 11, '4');
      b.ground(100, 150).put(110, 11, '9').put(122, 9, '?').put(132, 11, '4').put(142, 11, 'C').row(146, 9, '$$$');
      b.ground(154, 199).put(164, 9, '?').put(178, 11, '4').put(190, 11, 'E');
      return b;
    } },
  { id: 'sm2a2', camp: 'smb2', tag: '1-2', name: 'THE WRONG GRASS', theme: 'sm2grass', card: 'nes', rules: SMB2, goal: 'flag', items: {"62,9":"veg","98,9":"potion","148,9":"dream"},
    potion: [216, 7],
    pipes: { '241,9': [80, 11], '242,9': [80, 11] },
    build() { // the potion opens the alternate room; the door in it needs the dream key
      const b = LB(262);
      b.ground(0, 26).put(2, 11, '@').row(8, 9, '$$$$').put(16, 8, '?');
      b.ground(30, 110).fill(36, 37, 9, 11, '.').put(38, 11, '4').put(50, 11, '6').put(62, 9, '?').put(74, 11, '7').put(86, 11, '4').put(98, 9, '?');
      b.ground(114, 172).put(124, 11, '9').put(134, 4, 'e').put(146, 11, '4').put(156, 11, 'C').put(148, 9, '?');
      b.ground(172, 175).col(173, 7, 11, 'w');
      b.fill(160, 161, 9, 11, 'P');
      b.ground(176, 199).put(186, 9, '?').put(194, 11, 'E');
      b.ground(210, 261).fill(210, 261, 0, 5, '#').put(216, 7, '@').row(222, 10, '$$$$$$$$$$').row(222, 7, '$$$$$$$$$$');
      b.fill(241, 242, 9, 11, 'P');
      return b;
    } },
  { id: 'sm2a3', camp: 'smb2', tag: '1-3', name: 'THE WRONG GRASS', theme: 'sm2grass', card: 'nes', rules: SMB2, boss: { id: 'clerk', at: 110 },
    build() { // no axe here: the clerk is beaten by getting a throw through. Or by the bridge
      const b = LB(180);
      b.ground(0, 44).put(2, 11, '@').put(14, 11, '4').put(26, 9, '?').put(36, 4, 'e').put(42, 11, 'C');
      b.ground(48, 78).put(56, 11, '9').put(68, 11, '4').row(72, 9, 'b?b');
      b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
      b.ground(94, 109);
      b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
      b.ground(143, 179).put(158, 11, 'E');
      return b;
    } },
  { id: 'sm2b1', camp: 'smb2', tag: '2-1', name: 'THE WRONG SAND', theme: 'sm2sand', card: 'nes', rules: SMB2, goal: 'flag', items: {"18,8":"veg","92,8":"1"},
    build() {
      const b = LB(210);
      b.ground(0, 40).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(18, 8, '?');
      b.fill(44, 53, 9, 11, '#').put(46, 8, '4').fill(57, 66, 9, 11, '#').put(62, 8, '4').row(60, 7, '$$$');
      b.ground(70, 130).put(80, 11, '9').put(92, 8, '?').put(104, 11, '4').put(116, 11, '6');
      b.fill(134, 142, 10, 11, '#').put(138, 9, '$').fill(148, 160, 10, 11, '#');
      b.ground(164, 209).put(174, 11, '9').put(186, 9, '?').put(198, 11, 'E');
      return b;
    } },
  { id: 'sm2b2', camp: 'smb2', tag: '2-2', name: 'THE WRONG SAND', theme: 'sm2sand', card: 'nes', rules: SMB2, goal: 'flag', items: {"46,9":"+","154,9":"veg"},
    pipes: { '98,11': [214, 5], '99,11': [214, 5], '224,7': [100, 10], '225,7': [100, 10] },
    build() { // bombs open the cracked keep
      const b = LB(250);
      b.ground(0, 66).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(16, 9, '?').put(26, 11, '4').fill(36, 38, 5, 7, 'Z').put(46, 9, '?').put(58, 11, '6').put(66, 9, '?');
      b.ground(70, 116).put(76, 11, '9').put(86, 9, '?').put(96, 11, '4').fill(98, 99, 11, 11, 'P').row(104, 9, 'b?b');
      b.plat(116, 125, 10).plat(128, 132, 10).row(129, 9, '$$$$');
      b.ground(136, 199).put(146, 11, '4').put(154, 9, '?').put(166, 11, 'C').put(178, 11, 'E');
      // the potion room? no - the ALTERNATE ROOM: a cracked wall hides the key
      b.ground(210, 249).put(214, 5, '@').row(220, 9, '$$$$$').fill(228, 232, 6, 6, 'Z').row(228, 5, '#').col(233, 6, 11, '#').fill(224, 225, 7, 11, 'P');
      return b;
    } },
  { id: 'sm2b3', camp: 'smb2', tag: '2-3', name: 'THE WRONG SAND', theme: 'sm2sand', card: 'nes', rules: SMB2, boss: { id: 'bomber', at: 110 },
    build() {
      const b = LB(180);
      b.ground(0, 44).put(2, 11, '@').put(14, 9, '?').put(24, 11, '4').put(34, 11, 'C').put(38, 4, 'e');
      b.ground(48, 78).put(58, 11, '9').put(68, 9, 'Z').put(70, 9, 'Z').row(72, 9, 'b?b');
      b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
      b.ground(94, 109);
      b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
      b.ground(143, 179).put(158, 11, 'E');
      return b;
    } },
  { id: 'sm2c1', camp: 'smb2', tag: '3-1', name: 'THE WRONG FALLS', theme: 'sm2water', card: 'nes', rules: SMB2, goal: 'flag', water: 8, items: {"16,8":"veg","118,9":"+"},
    build() { // waterfall offices: swim, grab vines, lob shells
      const b = LB(200);
      b.ground(0, 30).put(2, 11, '@').row(6, 9, '$$$$').put(16, 8, '?');
      b.fill(32, 42, 8, 11, '#').put(36, 7, 'f').fill(46, 58, 7, 11, '#').put(50, 6, 'f').row(51, 5, '$$$$');
      b.fill(64, 72, 8, 11, '#').put(66, 7, '6').fill(76, 84, 7, 11, '#').put(80, 6, 'f').fill(88, 96, 8, 11, '#');
      b.ground(100, 148).put(108, 11, '4').put(118, 9, '?').put(128, 11, '9').put(138, 11, 'C');
      b.ground(152, 199).put(160, 11, '7').put(170, 9, '?').put(184, 11, 'E');
      return b;
    } },
  { id: 'sm2c2', camp: 'smb2', tag: '3-2', name: 'THE WRONG FALLS', theme: 'sm2water', card: 'nes', rules: SMB2, goal: 'flag', items: {"78,9":"+","136,9":"1"},
    pipes: { '34,10': [214, 6], '35,10': [214, 6], '224,9': [94, 11], '225,9': [94, 11] },
    build() {
      const b = LB(250);
      b.ground(0, 199).fill(0, 199, 1, 3, '#').put(2, 11, '@').row(10, 9, 'b?b?b').put(24, 11, '4').fill(34, 35, 10, 11, 'P').put(44, 11, '9').row(50, 9, '$$$$$');
      b.put(66, 11, '6').put(78, 9, '?').put(90, 4, 'e').put(104, 11, '4').row(112, 9, 'b?b');
      b.put(124, 11, '9').put(136, 9, '?').put(148, 11, 'C').put(166, 11, '4').put(184, 11, 'E');
      b.ground(210, 249).fill(210, 249, 0, 4, '#').put(214, 5, '@').row(220, 10, '$$$$$$$$$$');
      b.fill(224, 225, 9, 11, 'P');
      return b;
    } },
  { id: 'sm2c3', camp: 'smb2', tag: '3-3', name: 'THE WRONG FALLS', theme: 'sm2water', card: 'nes', rules: SMB2, boss: { id: 'snake', at: 110 },
    build() {
      const b = LB(180);
      b.ground(0, 44).put(2, 11, '@').put(14, 9, '?').put(24, 4, 'e').put(34, 11, 'C').put(40, 11, '4');
      b.ground(48, 78).put(58, 11, '9').put(66, 9, '?').put(72, 8, '%');
      b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
      b.ground(94, 109);
      b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
      b.ground(143, 179).put(158, 11, 'E');
      return b;
    } },
  { id: 'sm2d1', camp: 'smb2', tag: '4-1', name: 'THE WRONG DOCKS', theme: 'sm2ice', card: 'nes', rules: SMB2, goal: 'flag', items: {"61,9":"veg","136,9":"+"},
    build() {
      const b = LB(210);
      b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(16, 8, '?').put(26, 11, '4').fill(34, 35, 11, 11, '^');
      b.fill(42, 47, 10, 11, '#').put(44, 9, '$').put(54, 11, '9').row(60, 9, 'b?b');
      b.put(70, 11, '6').fill(76, 77, 11, 11, '^').put(84, 9, '?').put(92, 11, '4');
      b.plat(100, 106, 10).plat(112, 118, 8).row(113, 7, '$$$').put(124, 11, '9');
      b.put(136, 9, '?').put(148, 11, '4').put(158, 11, 'C').put(178, 11, 'E');
      return b;
    } },
  { id: 'sm2d2', camp: 'smb2', tag: '4-2', name: 'THE WRONG DOCKS', theme: 'sm2ice', card: 'nes', rules: SMB2, goal: 'flag', items: {"62,8":"+","144,9":"1"},
    pipes: { '38,11': [214, 6], '39,11': [214, 6], '224,8': [50, 11], '225,8': [50, 11] },
    build() {
      const b = LB(250);
      b.ground(0, 40).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(16, 9, '?').put(28, 11, '4').fill(38, 39, 11, 11, 'P');
      b.ground(44, 100).put(52, 11, '9').put(62, 8, '?').put(72, 11, '6').put(82, 11, '4').row(88, 9, 'b?b');
      b.plat(104, 110, 10).plat(114, 122, 9).row(115, 8, '$$$');
      b.ground(126, 199).put(134, 11, '4').put(144, 9, '?').put(154, 11, '9').put(164, 11, 'C').put(178, 11, 'E');
      b.ground(210, 249).fill(210, 249, 0, 4, '#').put(214, 5, '@').row(220, 9, '$$$$$$$$$$');
      b.fill(224, 225, 8, 11, 'P');
      return b;
    } },
  { id: 'sm2d3', camp: 'smb2', tag: '4-3', name: 'THE WRONG DOCKS', theme: 'sm2ice', card: 'nes', rules: SMB2, boss: { id: 'contractor', at: 110 },
    build() {
      const b = LB(180);
      b.ground(0, 44).put(2, 11, '@').put(12, 9, '?').put(22, 11, '4').put(32, 11, 'C').put(36, 9, 'F');
      b.ground(48, 78).put(58, 11, '9').put(66, 4, 'e').put(72, 11, '4');
      b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
      b.ground(94, 109);
      b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
      b.ground(143, 179).put(158, 11, 'E');
      return b;
    } },
  { id: 'sm2e1', camp: 'smb2', tag: '5-1', name: 'WHALE MAIL', theme: 'sm2whale', card: 'nes', rules: SMB2, goal: 'flag', water: 8, items: {"102,8":"veg","166,9":"X"},
    build() { // the whales are islands; the mail is on them
      const b = LB(210);
      b.ground(0, 26).put(2, 11, '@').row(6, 9, '$$$$');
      b.fill(30, 34, 10, 11, '#').put(32, 9, '4').fill(38, 52, 8, 11, '#').put(42, 7, 'f').row(43, 6, '$$$');
      b.fill(56, 66, 9, 11, '#').put(58, 8, '9').put(64, 8, '6');
      b.fill(70, 84, 10, 11, '#').put(76, 9, 'f').row(77, 8, '$$$$$');
      b.ground(90, 140).put(102, 8, '?').put(112, 11, '4').put(124, 11, '9').put(134, 11, 'C');
      b.ground(146, 209).put(154, 11, '6').put(166, 9, '?').put(184, 11, '4').put(196, 11, 'E');
      return b;
    } },
  { id: 'sm2e2', camp: 'smb2', tag: '5-2', name: 'WHALE MAIL', theme: 'sm2whale', card: 'nes', rules: SMB2, goal: 'flag', water: 8, items: {"14,8":"+","112,8":"1"},
    build() {
      const b = LB(210);
      b.ground(0, 26).put(2, 11, '@').row(6, 9, '$$$$').put(14, 8, '?').put(22, 7, 'K').put(24, 7, 'K');
      b.fill(30, 34, 10, 11, '#').put(32, 9, 'f').fill(38, 52, 8, 11, '#').put(50, 7, '4').row(51, 6, '$$$');
      b.fill(56, 66, 9, 11, '#').put(62, 8, 'f');
      b.fill(70, 82, 10, 11, '#').put(74, 9, '9');
      b.ground(88, 152).put(112, 8, '?').put(122, 11, '4').put(134, 11, '9').put(146, 11, 'C');
      b.fill(158, 168, 8, 11, '#').put(162, 7, 'f');
      b.ground(174, 209).put(182, 9, '?').put(192, 11, '4').put(202, 11, 'E');
      return b;
    } },
  { id: 'sm2e3', camp: 'smb2', tag: '5-3', name: 'WHALE MAIL', theme: 'sm2whale', card: 'nes', rules: SMB2, boss: { id: 'snake', at: 110 },
    build() { // the clerk rematch rides the snake's route: the audit clerk returns
      const b = LB(180);
      b.ground(0, 44).put(2, 11, '@').put(14, 4, 'e').put(24, 11, '4').put(32, 11, 'C').put(38, 9, '?');
      b.ground(48, 78).put(56, 11, '9').put(68, 11, '6').put(74, 9, 'Z');
      b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
      b.ground(94, 109);
      b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
      b.ground(143, 179).put(158, 11, 'E');
      return b;
    } },
  { id: 'sm2f1', camp: 'smb2', tag: '6-1', name: 'DESERT TOWERS', theme: 'sm2tower', card: 'nes', rules: SMB2, goal: 'flag', items: {"16,9":"veg","94,9":"+"},
    build() {
      const b = LB(210);
      b.ground(0, 46).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(16, 9, '?').put(28, 11, '4');
      b.fill(50, 58, 10, 11, '#').put(52, 9, '4').fill(62, 70, 9, 11, '#').put(66, 8, '6').fill(74, 82, 9, 11, '#').put(76, 8, '9');
      b.ground(86, 138).put(94, 9, '?').put(104, 11, '4').put(116, 11, '6').put(128, 11, 'C');
      b.fill(142, 148, 9, 11, '#').put(145, 8, '$').fill(152, 162, 9, 11, '#');
      b.ground(168, 209).put(178, 9, '?').put(190, 11, '4').put(202, 11, 'E');
      return b;
    } },
  { id: 'sm2f2', camp: 'smb2', tag: '6-2', name: 'DESERT TOWERS', theme: 'sm2tower', card: 'nes', rules: SMB2, goal: 'flag', items: {"78,8":"+","158,9":"veg"},
    pipes: { '86,10': [214, 5], '87,10': [214, 5], '224,8': [92, 11], '225,8': [92, 11] },
    build() {
      const b = LB(250);
      b.ground(0, 56).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(18, 9, '?').put(30, 11, '4').fill(42, 43, 5, 7, 'Z').put(44, 4, 'e');
      b.ground(60, 116).put(68, 11, '9').put(78, 8, '?').put(88, 11, '6').fill(86, 87, 10, 11, 'P').put(98, 11, '4').row(106, 9, 'b?b');
      b.plat(120, 126, 10).plat(132, 136, 9).row(133, 8, '$$$');
      b.ground(140, 199).put(148, 11, '4').put(158, 9, '?').put(170, 11, 'C').put(184, 11, 'E');
      b.ground(210, 249).put(214, 5, '@').row(220, 9, '$$$$$$$').row(220, 5, '$$$$$$$');
      b.fill(224, 225, 8, 11, 'P');
      return b;
    } },
  { id: 'sm2f3', camp: 'smb2', tag: '6-3', name: 'DESERT TOWERS', theme: 'sm2tower', card: 'nes', rules: SMB2, boss: { id: 'bomber', at: 110 },
    build() {
      const b = LB(180);
      b.ground(0, 44).put(2, 11, '@').put(12, 9, 'F').put(22, 11, '4').put(32, 11, 'C').put(36, 9, '?');
      b.ground(48, 78).put(58, 11, '9').put(68, 11, '6').row(72, 9, 'b?b');
      b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
      b.ground(94, 109);
      b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
      b.ground(143, 179).put(158, 11, 'E');
      return b;
    } },
  { id: 'sm2g1', camp: 'smb2', tag: '7-1', name: 'CLOUD MACHINERY', theme: 'sm2cloud', card: 'nes', rules: SMB2, goal: 'flag', items: {"16,8":"+","70,8":"1"},
    build() { // the cloud keep approach: lifts and lanterns of the wrong kind
      const b = LB(210);
      b.ground(0, 26).put(2, 11, '@').row(8, 9, '$$$$').put(16, 8, '?').put(24, 5, 'e');
      b.put(30, 8, '-').put(36, 9, '-').put(42, 8, '-');
      b.ground(48, 106).put(60, 11, '4').put(70, 8, '?').put(80, 11, '6').put(90, 11, '9').put(100, 11, 'C');
      b.put(110, 8, '-').put(116, 9, '-').put(122, 7, '-');
      b.ground(128, 209).put(140, 11, '4').put(150, 9, '?').put(164, 11, '6').put(180, 11, '4').put(196, 11, 'E');
      return b;
    } },
  { id: 'sm2g2', camp: 'smb2', tag: '7-2', name: 'THE FROG OFFICE', theme: 'smbc', card: 'nes', rules: SMB2, boss: { id: 'bosswart', at: 110 }, items: {"32,9":"F"},
    build() {
      const b = LB(180);
      b.ground(0, 44).put(2, 11, '@').put(14, 8, '%').put(24, 11, '4').put(32, 9, '?').put(40, 11, 'C');
      b.ground(48, 78).put(58, 8, '%').put(68, 11, 'h');
      b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
      b.ground(94, 109);
      b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
      b.ground(143, 179).put(158, 11, 'E');
      return b;
    } },
);Object.assign(BOSSES, {
  // AUDIT CLERK: paces, then plants to catch - your throws only hurt mid-pace; he tosses folders while caught
  clerk() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'AUDIT CLERK', hp: 8, max: 8, x: x0 + 12 * TS, y: floor - 24, w: 22, h: 24, dir: -1, t: 0, flash: 0, st: 'pace', sv: -.9, catchT: 0,
      hitbox() { return this.dying ? none : { x: this.x + 3, y: this.y + 2, w: 16, h: 22 }; },
      hit(b) { if (this.dying) return; this.hp -= b && b.thrown ? 2 : 1; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip('AUDIT PASSED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        if (this.st === 'pace') { this.x += this.sv; if (this.x < x0 + 2 * TS || this.x > x0 + 15 * TS) { this.sv = -this.sv; sfx('land'); } if (this.t % 210 === 60) { this.st = 'ready'; this.catchT = 90; sfx('switch'); } }
        else if (this.st === 'ready') { if (--this.catchT <= 0) { this.st = 'pace'; this.t = 0; } if (this.catchT % 22 === 4) SHOTS.push({ x: this.x + 11, y: this.y - 4, w: 12, h: 8, vx: Math.sign(PL.x - this.x) * 2.4, vy: -2.6, ay: .13, t: 200, solid: 0, spr: XS.para, P: XP.foe, burn: 1, bongable: 1 }); sfx('tick'); }
        bossTouch(this, this.hitbox(), true); // stomp it: plumbers don't throw bongs
      },
      draw() { const f = this.flash & 2 ? WHITE : 0, x = this.x - camX, y = this.y - camY;
        rectF(x + 2, y, 18, 24, hex('#4949db')); rectF(x + 5, y - 4, 12, 6, hex('#db2424')); rectF(x + 8, y + 6, 4, 3, hex('#ffdb24')); glyphOn2(x - 2, y + 2);
        if (this.st === 'ready') { rectF(x - 6, y + 8, 4, 9, hex('#b6b6db')); text('CATCH', x - 12, y - 12, hex('#ffdb24')); }
        tint(x, y, 22, 24, f, 0); },
    };
    return B;
  },
  // OFFICE BOMBER: hops and lobs bombs that crack the arena's own Z blocks (use them!)
  bomber() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'OFFICE BOMBER', hp: 8, max: 8, x: x0 + 13 * TS, y: floor - 40, w: 26, h: 30, dir: -1, t: 0, flash: 0, vy: 0,
      hitbox() { return this.dying ? none : { x: this.x + 4, y: this.y + 4, w: 18, h: 26 }; },
      hit(b) { if (this.dying) return; this.hp -= b && (b.thrown === 'bomb' || b.thrown === 'boom') ? 2 : 1; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip('DEMOLITION APPROVED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        this.dir = PL.x < this.x + 13 ? -1 : 1;
        this.vy += .3; this.y += this.vy; const fy = Math.floor((this.y + this.h) / TS);
        if (this.vy > 0 && solidAt(Math.floor((this.x + 13) / TS), fy)) { this.y = fy * TS - this.h; this.vy = 0; if (this.t % 130 > 120) this.vy = -5; }
        if (this.t % 150 === 90) { SHOTS.push({ x: this.x + (this.dir > 0 ? 26 : -26), y: this.y, w: 12, h: 12, vx: this.dir * 1.4, vy: -2.2, ay: .12, t: 150, solid: 0, bomb: 1, spr: XS.pellet, P: XP.foe, burn: 1, bongable: 1 }); sfx('crash'); }
        bossTouch(this, this.hitbox(), true); // stomp it: plumbers don't throw bongs
      },
      draw() { const f = this.flash & 2 ? WHITE : 0, x = this.x - camX, y = this.y - camY;
        rectF(x + 4, y, 18, 30, hex('#6d496d')); circF(x + 12, y + 6, 6, hex('#b649db')); rectF(x + 8, y + 12, 6, 4, hex('#ffdb24'));
        circF(x + 3, y + 24, 3, hex('#49496d')); tint(x, y, 26, 30, f, 0); },
    };
    return B;
  },
});// ---------------- SCARL LAND 2: the zone map, the six guardians, WARCARL, bunny ears, spin jumps ----------------
const SML2 = { blocks: 1, sml2: 1, nolite: 1 };
// bunny ears: once taken, B in the air is a controlled descent (they are why the mail came)
// spin jump: DOWN+B in the air spins; a spinning Carl kills foes on touch and pops shells
// the map: a real stage with six doors; walking into a door sets x.zone and finishes the stage
function sm2Post(dir) {
  // low-gravity worlds: jumps float longer, falls sink slower
  if (LV.def.lowg) { if (PL.vy > 0 && !PL.on) PL.vy = Math.min(PL.vy, Math.max(.7, PL.vy * .86)); }
  // bunny ears (bought from the secret course): B in the air = controlled descent
  if (RUN.x && RUN.x.bunny && !PL.on && held.b && PL.vy > 0) PL.vy = Math.min(PL.vy, .9);
  // the spin jump: DOWN + B in the air
  if (!PL.on && held.down && pressed.b && !PL.spin) { PL.spin = 1; PL.vy = Math.max(PL.vy, .6); sfx('switch'); if (!PL.saidSpin) { PL.saidSpin = 1; quip('SPIN. NORMAL.'); } }
  if (PL.spin && PL.on) PL.spin = 0;
  if (PL.spin) for (const e of ENTS) if (e.foe && !e.dead && e.kind !== 'monitor' && !e.spiky) { const zone = { x: PL.x - 6, y: PL.y + 2, w: PL.w + 12, h: PL.h }; if (overlap(zone, e)) hitFoe(e, 9, 'spin'); }
  // the map doors: walk into one to pick that zone (only in the map stage)
  for (const d of LV.def.mapDoors || []) {
    const dx2 = d.x * TS, done = RUN.x && (RUN.x.zones & (1 << d.z));
    const zone = { x: dx2, y: 6 * TS, w: 4 * TS, h: 7 * TS }; // the door arch column, up from the floor
    if (PL.on && held.up && overlap(PL, zone) && !LV.done) {
      LV.done = 1; if (!RUN.x) RUN.x = {}; RUN.x.zone = d.z; sfx('get');
      run(async () => {
        CUT = 1; music(null);
        await showCard([['TREE DESK', 'SPACE LOT', 'MACRO MALL', 'PUMPKIN AISE', 'CARL MACHINE', 'TURTLE TERMINAL'][d.z], done ? '(DONE. FOR COINS AGAIN.)' : '(NEW. THE MAIL AWAITS.)'], 80, { sc: 1 });
        LV.finish('clear');
      });
    }
  }
}
const sm2ZoneName = z => ['TREE DESK', 'SPACE LOT', 'MACRO MALL', 'PUMPKIN AISE', 'CARL MACHINE', 'TURTLE TERMINAL'][z];
// the six guardians: one factory, per-zone motion and shots. The coin drops at the end
function sm2Guardian(z) {
  const x0 = ARENA.x0, floor = 12 * TS;
  const col = ['', '#24b624', '#9292b6', '#4949db', '#ff9224', '#49ffdb', '#92ff49'][z + 1];
  const kinds = ['HOPPER', 'GLIDER', 'PACER', 'SPITTER', 'DIVER', 'SPINNER'];
  const B = { name: sm2ZoneName(z) + ' ' + kinds[z], hp: 9, max: 9, x: x0 + 12 * TS, y: floor - 40, w: 28, h: 34, dir: -1, t: 0, flash: 0, vy: 0,
    hitbox() { return this.dying ? none : { x: this.x + 4, y: this.y + 6, w: 20, h: 28 }; },
    hit(b) { if (this.dying) return; this.hp -= b && b.spin ? 2 : 1; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip(sm2ZoneName(z) + ' IS CLOSED.'); openArena(); }); },
    fire(z2) { if (!this.dying && frame % 10 === 0 && overlap(z2, this.hitbox())) this.hit(); },
    update() {
      if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
      this.dir = PL.x < this.x + 14 ? -1 : 1;
      if (z === 0 || z === 3) { // hoppers: jump toward you, drop a shot at the apex
        this.vy += .3; this.y += this.vy; const fy = Math.floor((this.y + this.h) / TS);
        if (this.vy > 0 && solidAt(Math.floor((this.x + 14) / TS), fy)) { this.y = fy * TS - this.h; this.vy = 0; if (this.t % 110 > 96) this.vy = -6.4; }
        if (this.t % 110 === 100) { SHOTS.push({ x: this.x + 14, y: this.y - 4, w: 10, h: 10, vx: Math.sign(PL.x - this.x) * 1.4, vy: -3.6, ay: .14, t: 220, solid: 0, spr: XS.pellet, P: XP.foe, burn: 1, bongable: 1 }); sfx('crash'); }
      } else if (z === 2 || z === 5) { // pacers/spinners: slide the floor, pause, dart
        this.x += this.vx || -.9; if (this.x < x0 + 2 * TS || this.x > x0 + 16 * TS) this.vx = -(this.vx || -.9);
        if (this.t % 150 === 40) { this.vx = Math.sign(PL.x - this.x) * 3.1; this.t2 = 30; sfx('alert'); }
        if (this.t2 > 0) { this.t2--; if (!this.t2) this.vx = .9 * (this.dir > 0 ? 1 : -1) * -.9; }
      } else { // gliders/spitters: hover sine, spit arcs
        this.x = clamp(this.x + Math.sin(this.t * .013) * 1.1, x0 + 3 * TS, x0 + 15 * TS);
        this.y = floor - 34 - TS - Math.abs(Math.sin(this.t * .03)) * 2 * TS;
        if (this.t % (this.hp < 5 ? 70 : 100) === 50) { for (let i = 0; i < 3; i++) SHOTS.push({ x: this.x + 14, y: this.y + 20, w: 9, h: 9, vx: Math.sign(PL.x - this.x) * .9, vy: .7 + i * .3, t: 240, solid: 0, spr: XS.pellet, P: XP.foe, burn: 1, bongable: 1 }); sfx('crash'); }
      }
      bossTouch(this, this.hitbox(), true); // stomp it: plumbers don't throw bongs
    },
    draw() { const f = this.flash & 2 ? WHITE : 0, x = this.x - camX, y = this.y - camY;
      rectF(x + 4, y + 6, 20, 24, hex(col)); rectF(x + 6, y, 16, 8, hex(col)); rectF(x + 9, y + 2, 4, 4, hex('#242424')); rectF(x + 16, y + 2, 4, 4, hex('#242424'));
      rectF(x + 10, y + 12, 8, 3, hex('#ffdb24')); rectF(x + 6, y + 30, 5, 4, hex('#242424')); rectF(x + 17, y + 30, 5, 4, hex('#242424'));
      tint(x, y, 28, 34, f, 0); },
  };
  return B;
}
// WARCARL: the final castle, three phases (spread memos, hop rain, mine run)
// warcarl joins sm2Bosses (declared above with the dream bosses)
sm2Bosses.warcarl = () => {
  const x0 = ARENA.x0, floor = 12 * TS;
  const B = { name: 'WARCARL', hp: 18, max: 18, x: x0 + 12 * TS, y: floor - 40, w: 32, h: 38, dir: -1, t: 0, flash: 0, vy: 0, phase: 0, pt: 0,
    hitbox() { return this.dying || this.fall ? none : { x: this.x + 4, y: this.y + 4, w: 24, h: 34 }; },
    hit(b) { if (this.fall) return; this.hp -= b && b.thrown ? 2 : 1; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip('THE HOUSE STAYS.'); openArena(); }); },
    fire(z2) { if (!this.dying && frame % 10 === 0 && overlap(z2, this.hitbox())) this.hit(); },
    update() {
      if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
      this.pt++; if (this.phase === 0 && this.hp <= 12) { this.phase = 1; sfx('alert'); } if (this.phase === 1 && this.hp <= 6) { this.phase = 2; sfx('alert'); }
      this.dir = PL.x < this.x + 16 ? -1 : 1;
      if (this.phase === 0) { // memos: the clerk pattern
        this.x += clamp(x0 + 12 * TS + Math.sin(this.t * .01) * 4 * TS - this.x, -.8, .8);
        if (this.t % 90 === 40) { SHOTS.push({ x: this.x + (this.dir > 0 ? 30 : -12), y: this.y + 10, w: 12, h: 8, vx: this.dir * 2.2, vy: 0, t: 240, solid: 0, spr: XS.para, P: XP.foe, burn: 1, bongable: 1 }); sfx('crash'); }
      } else if (this.phase === 1) { // hops toward you, shock on landing
        this.vy += .3; this.y += this.vy; const fy = Math.floor((this.y + this.h) / TS);
        if (this.vy > 0 && solidAt(Math.floor((this.x + 16) / TS), fy)) { this.y = fy * TS - this.h; this.vy = 0; if (this.t % 100 > 84) { this.vy = -7; this.t2 = 1; post.shake = 2; SHAKE = 6; } }
        this.x += clamp((PL.x - this.x) * .01, -1.2, 1.2);
        if (this.t2 && this.t % 20 === 6) { SHOTS.push({ x: this.x + 16 + rnd(60) - 30, y: 8, w: 10, h: 10, vx: 0, vy: 1.7, t: 260, solid: 0, spr: XS.pellet, P: XP.foe, burn: 1, bongable: 1 }); }
      } else { // the mine run: walks faster, all shots
        this.x += (this.vx || -.9); if (this.x < x0 + 2 * TS || this.x > x0 + 16 * TS) this.vx = -(this.vx || -.9);
        if (this.t % 46 === 12) { SHOTS.push({ x: this.x + 16, y: floor - 26, w: 10, h: 10, vx: Math.sign(PL.x - this.x) * 2.4, vy: -3, ay: .13, t: 240, solid: 0, spr: XS.pellet, P: XP.foe, burn: 1, bongable: 1 }); sfx('crash'); }
      }
      bossTouch(this, this.hitbox(), true); // stomp it: plumbers don't throw bongs
    },
    draw() { const f = this.flash & 2 ? WHITE : 0, x = this.x - camX, y = this.y - camY;
      rectF(x + 4, y + 8, 24, 26, hex('#494949')); rectF(x + 6, y, 20, 10, hex('#6d6d6d')); rectF(x + 9, y + 2, 4, 5, hex('#db2424')); rectF(x + 17, y + 2, 4, 5, hex('#db2424'));
      rectF(x + 10, y + 14, 12, 4, hex(this.phase === 2 ? '#ff2449' : this.phase === 1 ? '#ff9224' : '#ffdb24')); glyphOn2(x - 2, y + 4);
      rectF(x + 8, y + 34, 5, 4, hex('#242424')); rectF(x + 19, y + 34, 5, 4, hex('#242424')); tint(x, y, 32, 38, f, 0); },
  };
  return B;
};
Object.assign(BOSSES, { warcarl: () => sm2Bosses.warcarl() });
for (let zg = 0; zg < 6; zg++) { const zz = zg; BOSSES['sm2g' + (zz + 1)] = () => sm2Guardian(zz); }
OUTFITS.push(
  { id: 'bunnycap', name: 'BUNNY CAP', blurb: 'THE EARS COME WITH.', c: { 6: '#f8f8f8', 15: '#ffdb92' }, acc: 'bunnyears', camp: 'sml2' },
  { id: 'landlord', name: 'LANDLORD', blurb: 'SIX COINS. ONE HOUSE.', c: { 5: '#492400', 6: '#b69249', 10: '#f8f8f8', 13: '#6d4924', 15: '#ffdb24' }, acc: 'stache', camp: 'sml2', clear: 1 },
);// ---------------- SCARL LAND 2 stages: the intro, the zone map, six zones x (4 + secret), the castle ----------------
Object.assign(XTHEMES, {
  sm2tree: { P: tpal('#0a2410', '#123649', '#246d24', '#92ff49', '#04120a', '#123649', '#ffdb24'), sky: ['#49b6db', '#b6ffff'], kind: 'nes', tile: 'brick', grass: true, far: '#24b624', mid: '#0a2410', music: 'clamp' },
  sm2space: { P: tpal('#080818', '#181838', '#384870', '#b6c6ff', '#080818', '#102050', '#ffdb24'), sky: ['#040410', '#080818'], kind: 'nes', tile: 'brick', grass: false, far: '#020208', mid: '#040410', music: 'csea' },
  sm2mall: { P: tpal('#24103a', '#49246d', '#9280b6', '#ffdbff', '#24103a', '#49246d', '#ff49db'), sky: ['#100824', '#241040'], kind: 'nes', tile: 'checker', grass: false, far: '#080410', mid: '#100824', music: 'csml' },
  sm2pump: { P: tpal('#3a2408', '#7a4a0a', '#db8a24', '#ffdb92', '#120800', '#3a2408', '#ff9224'), sky: ['#1a0800', '#3a1404'], kind: 'nes', tile: 'brick', grass: true, far: '#100400', mid: '#1a0800', music: 'clamp' },
  sm2ink: { P: tpal('#041828', '#0a4a6d', '#2486b6', '#92dbff', '#020c14', '#0a4a6d', '#49ffdb'), sky: ['#001020', '#0a4a6d'], kind: 'cave', tile: 'brick', grass: false, far: '#020a10', mid: '#020c14', music: 'csea' },
  sm2shell: { P: tpal('#0a3649', '#127070', '#24c6b6', '#dbffff', '#0a2010', '#127070', '#ffdb24'), sky: ['#49b6db', '#dbffff'], kind: 'nes', tile: 'brick', grass: true, far: '#2470b6', mid: '#0a3649', music: 'clamp' },
  sm2map: { P: tpal('#123649', '#2470b6', '#92dbff', '#ffffff', '#0a2010', '#127070', '#ffdb24'), sky: ['#49b6db', '#dbffff'], kind: 'nes', tile: 'brick', grass: true, far: '#2470b6', mid: '#123649', music: 'csea' },
  sm2house: { P: tpal('#4a1000', '#8a3000', '#db6d24', '#ffdb92', '#1a0800', '#4a1000', '#ffdb24'), sky: ['#0a0400', '#1a0800'], kind: 'castle', tile: 'stone', grass: false, far: '#040200', mid: '#0a0400', music: 'ccastle' },
});
const sm2stageB = (id, tag, z, extra) => Object.assign({ id, camp: 'sml2', tag, theme: ['sm2tree', 'sm2space', 'sm2mall', 'sm2pump', 'sm2ink', 'sm2shell'][z], card: 'nes', rules: SML2 }, extra || {});
LEVELS.push(
  Object.assign(sm2stageB('sm2int', 'INT', -1, { build() {
    const b = LB(90);
    b.ground(0, 89).put(2, 11, '@').put(30, 9, '?').put(60, 11, 'C').put(78, 11, 'E');
    return b;
  }, goal: 'flag', items: { '30,9': '+' }, name: 'WELCOME TO THE HOUSE', theme: 'sm2house' })),
  // ======== TREE DESK (zone 0): the wooden office in the tree ========
  sm2stageB('sm201', '0-1', 0, { goal: 'flag', items: {"76,9":"+"}, build() {
    const b = LB(190);
    b.ground(0, 24).put(2, 11, '@').row(6, 9, '$$$$');
    b.fill(26, 36, 10, 11, '#').put(31, 9, '4').fill(38, 50, 9, 11, '#').put(45, 8, '4').row(46, 7, '$$$$').row(46, 6, '$$$$');
    b.ground(56, 120).put(64, 11, '6').put(76, 9, '?').put(88, 11, '4').put(100, 11, 'C').row(112, 9, 'b?b');
    b.plat(126, 132, 10).plat(138, 144, 8).row(139, 7, '$$$').put(141, 7, '5');
    b.ground(150, 189).put(158, 11, '6').put(172, 9, '?').put(184, 11, 'E');
    return b; } }),
  sm2stageB('sm202', '0-2', 0, { goal: 'flag', items: {"16,9":"+","100,9":"1"}, build() { // the secret bell exit hides up here
    const b = LB(210);
    b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(16, 9, '?').put(28, 11, '4').fill(38, 39, 10, 11, '#');
    b.plat(44, 52, 9).row(45, 8, '$$$$$').put(60, 11, '6').plat(74, 80, 10).put(77, 9, '2').plat(88, 94, 9);
    b.put(100, 9, '?').put(112, 11, '4').put(124, 11, 'C').row(130, 9, '$$$$$');
    b.plat(140, 146, 10).plat(154, 160, 8).row(155, 7, '$$$');
    b.ground(166, 209).put(174, 11, '6').put(186, 9, '?').put(198, 11, 'E');
    return b; } }),
  sm2stageB('sm203', '0-3', 0, { goal: 'flag', items: {"83,9":"+"}, build() {
    const b = LB(200);
    b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(18, 8, '?').put(30, 11, '4').put(44, 11, '6').fill(52, 53, 11, 11, '^');
    b.fill(60, 68, 10, 11, '#').put(63, 9, '$').put(76, 11, '5').row(82, 9, 'b?b');
    b.plat(90, 96, 10).put(93, 9, '9').plat(102, 108, 9).row(103, 8, '$$$');
    b.put(116, 9, '?').put(128, 11, '4').put(140, 11, 'C').put(158, 11, '6').put(178, 11, 'E'); // secret bell exit: the tall branch above the flag
    return b; } }),
  sm2stageB('sm204', '0-4', 0, { boss: { id: 'sm2g1', at: 110 }, build() {
    const b = LB(180); b.ground(0,179).put(2,11,'@').put(14,9,'?'); b.fill(24,38,10,11,'#').plat(44,64,8).plat(70,86,10).put(78,9,'4').put(98,11,'C');
    b.fill(113,125,12,13,'.').fill(113,125,12,12,'B').put(127,11,'A').put(158,11,'E');
    return b; } }),
  sm2stageB('sm20s', '0-S', 0, { goal: 'flag', items: {"30,9":"bunny"}, build() { // the secret: bunny ears for everyone
    const b = LB(180);
    b.ground(0, 60).fill(0, 60, 2, 3, '#').put(2, 11, '@').row(10, 9, 'b?b?b').put(30, 9, '?').put(44, 11, 'C');
    b.ground(64, 119).fill(70, 71, 9, 11, '#').put(80, 9, 'e').fill(96, 97, 9, 11, '#').row(106, 9, '$$$$$');
    b.fill(120, 128, 10, 11, '#').put(123, 9, '$').put(140, 9, '?');
    b.ground(140, 179).put(160, 11, 'E');
    return b; } }),
  // ======== SPACE LOT (zone 1): the moon parking lot. Low gravity ========
  sm2stageB('sm211', '1-1', 1, { goal: 'flag', lowg: 1, items: {"16,9":"+"}, build() {
    const b = LB(200);
    b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(16, 9, '?').put(28, 11, '5').fill(38, 39, 11, 11, '^');
    b.fill(46, 54, 10, 11, '#').put(48, 9, '$').put(62, 11, '6').row(70, 9, 'b?b');
    b.plat(80, 88, 10).plat(96, 104, 8).row(97, 7, '$$$$$').put(112, 11, '4');
    b.put(124, 9, '?').put(136, 11, '5').put(148, 11, 'C').put(168, 11, '6').put(184, 11, 'E');
    return b; } }),
  sm2stageB('sm212', '1-2', 1, { goal: 'flag', lowg: 1, items: {"20,9":"+","126,9":"1"}, build() {
    const b = LB(210);
    b.ground(0, 60).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(20, 9, '?').put(34, 11, '5').fill(52, 53, 10, 11, '#');
    b.plat(60, 70, 10).plat(76, 86, 9).plat(92, 100, 10).row(77, 8, '$$$');
    b.ground(106, 168).put(114, 11, '6').put(126, 9, '?').put(138, 11, '4').put(152, 11, 'C');
    b.plat(172, 180, 10).row(173, 9, '$$$$$').put(188, 11, '9');
    b.ground(186, 209).put(196, 11, 'E');
    return b; } }),
  sm2stageB('sm213', '1-3', 1, { goal: 'flag', lowg: 1, items: {"110,9":"+"}, build() { // meteors over the lot
    const b = LB(200);
    b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(18, 11, '3').put(30, 11, '5').row(38, 9, 'b?b');
    b.fill(48, 53, 10, 11, '#').put(50, 9, '$').put(60, 11, '3').put(70, 11, '6').put(80, 11, '3').put(90, 11, '4');
    b.put(100, 11, '3').fill(108, 113, 10, 11, '#').put(110, 9, '?').put(122, 11, '3').put(132, 11, '5').put(142, 11, 'C');
    b.put(152, 11, '3').row(160, 9, 'b?b?b').put(176, 11, '6').put(186, 11, 'E');
    return b; } }),
  sm2stageB('sm214', '1-4', 1, { goal: 'flag', lowg: 1, items: {"73,9":"1"}, build() {
    const b = LB(200);
    b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(16, 9, '?').put(28, 11, '6').fill(38, 39, 11, 11, '^');
    b.fill(46, 54, 10, 11, '#').put(50, 9, '$').put(64, 11, '5').row(72, 9, 'b?b');
    b.plat(82, 90, 10).plat(98, 106, 9).row(99, 8, '$$$$$').put(114, 11, '4');
    b.put(126, 9, '?').put(138, 11, '5').put(150, 11, 'C').put(186, 11, 'E');
    return b; } }),
  sm2stageB('sm215', '1-4', 1, { boss: { id: 'sm2g2', at: 110 }, build() {
    const b = LB(180); b.ground(0,179).put(2,11,'@').put(14,9,'?'); b.fill(24,46,5,6,'#').fill(58,61,10,11,'#').put(76,11,'4').plat(82,98,9).put(104,11,'C');
    b.fill(113,125,12,13,'.').fill(113,125,12,12,'B').put(127,11,'A').put(158,11,'E');
    return b; } }),
  sm2stageB('sm21s', '1-S', 1, { goal: 'flag', lowg: 1, items: {"80,9":"1"}, build() { // the secret is a straight sprint across the craters
    const b = LB(180);
    b.ground(0, 40).put(2, 11, '@').fill(44, 46, 9, 11, '#').fill(54, 56, 8, 11, '#').fill(64, 66, 9, 11, '#').row(45, 8, '$$$');
    b.ground(70, 119).put(80, 9, '?').put(96, 11, '5').put(112, 11, 'C');
    b.fill(124, 126, 9, 11, '#').fill(134, 136, 10, 11, '#').row(44, 4, '$$$$$');
    b.ground(140, 179).put(160, 11, 'E');
    return b; } }),
  // ======== MACRO MALL (zone 2): oversized furniture, big aisles ========
  sm2stageB('sm221', '2-1', 2, { goal: 'flag', items: {"20,9":"+"}, build() {
    const b = LB(210);
    b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(20, 9, '?').put(34, 11, '4').fill(44, 45, 8, 11, '#');
    b.fill(52, 60, 9, 11, '#').put(54, 8, '$').put(70, 11, '6').row(78, 9, 'b?b');
    b.plat(88, 96, 10).put(91, 9, '5').plat(104, 112, 9).row(105, 8, '$$$$$');
    b.put(122, 9, '?').put(134, 11, '4').put(146, 11, 'C').put(160, 11, '6').put(176, 11, 'E');
    return b; } }),
  sm2stageB('sm222', '2-2', 2, { goal: 'flag', items: {"78,9":"+","109,9":"1"}, build() { // the escalator shafts (vertical routes)
    const b = LB(210);
    b.ground(0, 30).put(2, 11, '@').row(6, 9, '$$$$');
    b.fill(34, 40, 9, 11, '#').put(36, 8, '4').fill(46, 52, 9, 11, '#').put(49, 8, '$');
    b.ground(56, 150).put(66, 11, '6').put(78, 9, '?').plat(71, 76, 9).plat(80, 85, 7).fill(88, 89, 5, 11, '#').put(100, 11, '4').row(108, 9, 'b?b');
    b.plat(118, 124, 10).plat(132, 138, 9).row(133, 8, '$$$');
    b.ground(144, 209).put(152, 11, '5').put(166, 9, '?').put(180, 11, '4').put(196, 11, 'E');
    return b; } }),
  sm2stageB('sm223', '2-3', 2, { goal: 'flag', lowg: 0, items: {"85,9":"+"}, build() { // the mall after dark: dark and the spark rules
    const b = LB(200);
    b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(16, 8, '?').put(28, 11, '9').put(40, 11, '4').fill(50, 51, 11, 11, '^');
    b.fill(58, 66, 10, 11, '#').put(61, 9, '$').put(76, 11, '6').row(84, 9, 'b?b');
    b.plat(92, 100, 10).put(96, 9, '7').plat(108, 116, 9).row(109, 8, '$$$$$');
    b.put(124, 9, '?').put(136, 11, '9').put(148, 11, 'C').put(166, 11, '4').put(186, 11, 'E');
    return b; } }),
  sm2stageB('sm224', '2-4', 2, { boss: { id: 'sm2g3', at: 110 }, items: {"36,9":"F"}, build() {
    const b = LB(180);
    b.ground(0, 44).put(2, 11, '@').put(14, 9, '?').put(24, 11, '4').put(32, 11, 'C').put(36, 9, '?');
    b.ground(48, 78).put(58, 11, '5').put(68, 11, '6').row(72, 9, 'b?b');
    b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
    b.ground(94, 109);
    b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
    b.ground(143, 179).put(158, 11, 'E');
    return b; } }),
  sm2stageB('sm22s', '2-S', 2, { goal: 'flag', items: {"86,9":"bunny"}, build() { // the stockroom: giant pencil lifts
    const b = LB(200);
    b.ground(0, 30).put(2, 11, '@').row(6, 9, '$$$$').put(20, 11, '4');
    b.put(38, 8, '~').put(52, 8, '~').put(66, 8, '~');
    b.ground(76, 140).put(86, 9, '?').put(100, 11, '6').put(114, 11, '4').put(130, 11, 'C');
    b.put(148, 8, '~').put(162, 8, '~');
    b.ground(172, 199).put(180, 9, '?').put(192, 11, 'E');
    return b; } }),
  // ======== PUMPKIN AISE (zone 3): the halloween department ========
  sm2stageB('sm231', '3-1', 3, { goal: 'flag', items: {"16,9":"+"}, build() {
    const b = LB(200);
    b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(16, 9, '?').put(28, 11, '7').fill(40, 41, 11, 11, '^');
    b.fill(48, 56, 10, 11, '#').put(51, 9, '$').put(64, 11, '4').row(72, 9, 'b?b');
    b.plat(82, 90, 10).put(85, 9, '7').plat(98, 106, 9).row(99, 8, '$$$$$');
    b.put(116, 9, '?').put(128, 11, '4').put(140, 11, 'C').put(166, 11, '6').put(184, 11, 'E');
    return b; } }),
  sm2stageB('sm232', '3-2', 3, { goal: 'flag', items: {"20,9":"+","110,9":"1"}, build() {
    const b = LB(210);
    b.ground(0, 60).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(20, 9, '?').put(32, 11, '4').fill(44, 45, 10, 11, '#');
    b.plat(52, 64, 10).plat(68, 76, 9).row(53, 9, '$$$$').plat(80, 84, 10).put(84, 9, '6').plat(88, 94, 10);
    b.ground(100, 158).put(110, 9, '?').put(122, 11, '7').put(134, 11, '4').put(148, 11, 'C');
    b.plat(162, 174, 10).plat(178, 184, 9).row(163, 9, '$$$$');
    b.ground(190, 209).put(196, 11, 'E');
    return b; } }),
  sm2stageB('sm233', '3-3', 3, { goal: 'flag', items: {"87,9":"F"}, build() { // the fog aisle
    const b = LB(200);
    b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(18, 8, '?').put(30, 11, '4').put(42, 11, '7').fill(52, 53, 11, 11, '^');
    b.fill(60, 68, 10, 11, '#').put(62, 9, '$').put(78, 11, '5').row(86, 9, 'b?b');
    b.plat(94, 102, 10).put(97, 9, '9').plat(110, 118, 9).row(111, 8, '$$$$$');
    b.put(126, 9, '?').put(138, 11, '6').put(150, 11, 'C').put(184, 11, 'E');
    return b; } }),
  sm2stageB('sm234', '3-4', 3, { boss: { id: 'sm2g4', at: 110 }, items: {"14,9":"F"}, build() {
    const b = LB(180); b.ground(0,179).put(2,11,'@').put(14,9,'?'); b.put(24,10,'h').fill(36,65,6,7,'#').plat(70,88,10).put(82,9,'4').put(100,11,'C');
    b.fill(113,125,12,13,'.').fill(113,125,12,12,'B').put(127,11,'A').put(158,11,'E');
    return b; } }),
  sm2stageB('sm23s', '3-S', 3, { goal: 'flag', items: { '80,9': 'veg' }, build() { // the pumpkin patch under the display racks
    const b = LB(180);
    b.ground(0, 119).fill(0, 119, 1, 3, '#').put(2, 11, '@').row(10, 9, 'b?b?b').put(24, 11, '4').fill(34, 35, 11, 11, '#');
    b.put(44, 9, '?').put(56, 11, '5').fill(66, 67, 11, 11, '#').put(80, 9, '?').row(90, 9, '$$$$$$$$');
    b.put(102, 11, '7').put(116, 11, 'C');
    b.ground(124, 179).put(134, 9, '?').put(150, 11, '4').put(168, 11, 'E');
    return b; } }),
  // ======== CARL MACHINE (zone 4): inside the copy machine. The ink is water ========
  sm2stageB('sm241', '4-1', 4, { goal: 'flag', water: 5, items: {"122,8":"+"}, build() {
    const b = LB(200);
    b.ground(0, 199).put(2, 11, '@').row(8, 9, '$$$$').put(16, 6, 'f').fill(24, 25, 9, 11, '#').put(32, 10, 'j');
    b.fill(40, 46, 5, 6, '#').row(41, 4, '$$$$$').put(52, 9, 'f').fill(60, 61, 7, 11, '#').put(68, 11, 'j').put(76, 7, 'f');
    b.fill(84, 90, 5, 6, '#').put(86, 4, 'f').fill(94, 95, 8, 11, '#').put(98, 11, 'j');
    b.ground(104, 148).put(112, 11, '4').put(122, 8, '?').put(132, 11, '6').put(142, 11, 'C');
    b.ground(152, 199).put(160, 11, '6').put(172, 8, '?').put(188, 11, 'E');
    return b; } }),
  sm2stageB('sm242', '4-2', 4, { goal: 'flag', water: 5, items: {"13,9":"+","131,9":"1"}, build() {
    const b = LB(210);
    b.ground(0, 199).fill(0, 199, 1, 3, '#').put(2, 11, '@').row(10, 9, 'b?b?b').put(24, 11, '4').fill(34, 35, 10, 11, 'P').put(44, 11, '6').row(50, 9, '$$$$$');
    b.put(66, 11, '5').fill(76, 77, 9, 11, '#').put(80, 9, 'f').put(90, 11, '4').fill(100, 101, 8, 11, '#');
    b.put(110, 11, '5').put(122, 8, '?').row(130, 9, 'b?b').put(142, 11, 'C');
    b.ground(150, 209).put(160, 11, '6').put(174, 8, '?').put(190, 11, 'E');
    return b; } }),
  sm2stageB('sm243', '4-3', 4, { goal: 'flag', water: 5, items: {"160,9":"+"}, build() { // the rollers: timed squeeze corridors
    const b = LB(210);
    b.ground(0, 199).put(2, 11, '@').row(9, 8, '$$$$$$$$').put(20, 7, 'f').fill(30, 31, 8, 11, '#').put(40, 10, 'j').fill(50, 51, 5, 11, '#');
    b.put(60, 8, 'f').fill(70, 71, 7, 11, '#').put(84, 11, '4').fill(92, 93, 6, 11, '#');
    b.put(104, 10, 'j').fill(114, 115, 9, 11, '#').put(124, 11, '6').put(134, 11, 'C').put(146, 3, 'e');
    b.ground(150, 209).put(160, 9, '?').put(174, 11, '4').put(192, 11, 'E');
    return b; } }),
  sm2stageB('sm244', '4-4', 4, { boss: { id: 'sm2g5', at: 110 }, water: 12, items: {"73,9":"F"}, build() {
    const b = LB(180);
    b.ground(0, 44).put(2, 11, '@').put(14, 9, '?').put(24, 11, '4').put(32, 11, 'C').put(40, 4, 'e');
    b.ground(48, 78).put(58, 11, '6').put(68, 11, '4').row(72, 9, 'b?b');
    b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
    b.ground(94, 109);
    b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
    b.ground(143, 179).put(158, 11, 'E');
    return b; } }),
  sm2stageB('sm24s', '4-S', 4, { goal: 'flag', water: 5, items: {"164,9":"bunny"}, build() { // the toner vault: deep swim, big air
    const b = LB(200);
    b.ground(0, 199).put(2, 11, '@').row(9, 9, '$$$$').put(20, 7, 'f').fill(30, 31, 8, 11, '#').put(40, 11, '4').fill(50, 56, 5, 6, '#').row(51, 4, '$$$');
    b.put(64, 9, 'f').fill(74, 75, 8, 11, '#').put(82, 11, '6').fill(92, 98, 6, 7, '#').put(104, 10, 'j').row(96, 4, '$$$$$');
    b.put(114, 9, 'f').fill(124, 125, 9, 11, '#').put(134, 11, '4').put(146, 11, 'C');
    b.ground(154, 199).put(164, 9, '?').put(180, 11, '6').put(192, 11, 'E');
    return b; } }),
  // ======== TURTLE TERMINAL (zone 5): the beach branch. Shell tiles everywhere ========
  sm2stageB('sm251', '5-1', 5, { goal: 'flag', items: {"16,9":"+"}, build() {
    const b = LB(200);
    b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(16, 9, '?').put(28, 11, '6').fill(38, 39, 11, 11, '^');
    b.fill(48, 56, 10, 11, '#').put(50, 9, '$').put(64, 11, '4').row(72, 9, 'b?b');
    b.plat(82, 90, 10).put(85, 9, '5').plat(98, 106, 9).row(99, 8, '$$$$$');
    b.put(116, 9, '?').put(128, 11, '7').put(140, 11, 'C').put(166, 11, '4').put(184, 11, 'E');
    return b; } }),
  sm2stageB('sm252', '5-2', 5, { goal: 'flag', items: {"140,9":"1","79,9":"+"}, build() {
    const b = LB(210);
    b.ground(0, 70).put(2, 11, '@').row(8, 10, '$$$$$$$$').put(20, 9, '?').put(34, 11, '4').fill(46, 47, 10, 11, '#');
    b.fill(54, 62, 9, 11, '#').put(56, 8, '$').put(70, 11, '6').row(78, 9, 'b?b');
    b.plat(74, 84, 11).plat(88, 100, 10).put(91, 9, '9').plat(104, 116, 9).plat(120, 125, 10).row(105, 8, '$$$$$').put(122, 9, '5');
    b.ground(130, 209).put(140, 9, '?').put(154, 11, '6').put(168, 11, '4').put(186, 11, 'C').put(196, 11, 'E');
    return b; } }),
  sm2stageB('sm253', '5-3', 5, { goal: 'flag', water: 8, items: {"14,8":"+"}, build() { // the tide comes in
    const b = LB(200);
    b.ground(0, 30).put(2, 11, '@').row(6, 9, '$$$$').put(14, 8, '?');
    b.fill(36, 44, 9, 11, '#').put(38, 8, 'f').fill(52, 62, 8, 11, '#').put(56, 7, '4');
    b.fill(70, 80, 6, 11, '#').put(74, 5, 'f').row(73, 4, '$$$$$');
    b.fill(88, 98, 8, 11, '#').put(90, 7, '6').row(94, 8, '$$$$$');
    b.ground(104, 150).put(112, 11, '4').put(124, 9, '?').put(136, 11, '5').put(146, 11, 'C');
    b.ground(156, 199).put(166, 11, '7').put(180, 9, '?').put(192, 11, 'E');
    return b; } }),
  sm2stageB('sm254', '5-4', 5, { boss: { id: 'sm2g6', at: 110 }, items: {"14,9":"F"}, build() {
    const b = LB(180); b.ground(0,179).put(2,11,'@').put(14,9,'?'); b.fill(26,38,8,9,'#').fill(50,72,5,6,'#').put(60,10,'f').put(80,11,'v').put(100,11,'C');
    b.fill(113,125,12,13,'.').fill(113,125,12,12,'B').put(127,11,'A').put(158,11,'E');
    return b; } }),
  sm2stageB('sm25s', '5-S', 5, { goal: 'flag', items: {"94,9":"bunny"}, build() { // the terminal tower: one long climb
    const b = LB(180);
    b.ground(0, 24).put(2, 11, '@').row(6, 9, '$$$$');
    b.plat(28, 36, 10).plat(42, 50, 9).row(43, 8, '$$$$').plat(56, 64, 10).plat(70, 78, 8).put(74, 7, '$');
    b.ground(84, 119).put(94, 9, '?').put(108, 11, '4');
    b.plat(124, 132, 10).plat(138, 146, 9).row(139, 8, '$$$').plat(152, 160, 10);
    b.ground(164, 179).put(172, 11, 'E');
    return b; } }),
  // ======== THE CASTLE: WARCARL, three phases, the multi-section keep ========
  Object.assign(sm2stageB('sm2cas', 'KEEP', -1, { boss: { id: 'warcarl', at: 110 }, name: 'THE HOUSE', theme: 'sm2house', build() {
    const b = LB(180);
    b.ground(0, 44).put(2, 11, '@').put(12, 8, '%').put(24, 11, '4').put(32, 8, '%').put(36, 9, '?').put(40, 11, 'C');
    b.ground(48, 78).put(58, 8, '%').put(68, 11, 'h');
    b.plat(82, 84, 10).plat(88, 90, 8).row(88, 7, '$$$');
    b.ground(94, 109);
    b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
    b.ground(143, 179).put(158, 11, 'E');
    return b; } }), { items: { '36,9': 'F' } }),
  // ======== the zone map stage (goes last so all its door indexes resolve) ========
  { id: 'sm2map', camp: 'sml2', tag: 'MAP', name: 'THE HOUSE MAP', theme: 'sm2map', card: 'ready', rules: SML2, goal: 'sign',
    signs: [6,38,70,102,134,166].flatMap((x,z)=>[[x+1,3,['TREE','SPCE','MALL','PUMP','MECH','TURT'][z]],[x+1,12,'UP']]),
    mapDoors: [{ x: 6, z: 0 }, { x: 38, z: 1 }, { x: 70, z: 2 }, { x: 102, z: 3 }, { x: 134, z: 4 }, { x: 166, z: 5 }],
    build() {
      const b = LB(196);
      b.ground(0, 195);
      for (const d of [{ x: 6, z: 0 }, { x: 38, z: 1 }, { x: 70, z: 2 }, { x: 102, z: 3 }, { x: 134, z: 4 }, { x: 166, z: 5 }]) { b.fill(d.x - 1, d.x + 2, 8, 9, '#').row(d.x - 1, 7, '$$$'); } // door arches: rows 10-11 stay open to walk through
      b.put(2, 11, '@').put(90, 9, 'C').put(192, 11, 'E'); // the map's far end: same routing as a door walk
      return b;
    } },
);// ================= SUPER CARL WORLD EXPANSION: 72 nodes, 96 exits, working cape =================
// rules.smwx extends the plumber rules: the cape FLIES (takeoff on a fast jump, glide on held B,
// dive on held down), the spin jump (B in the air) kills non-spiky foes, keys open keyhole rooms
// (the dream-key system rides along), switch palaces persist x.swBits, and x.reserve holds the spare
// flower: a hurt that would kill a small Carl burns the reserve instead.
const SMWX = { blocks: 1, smwx: 1, nolite: 1 };
function smwxPost(dir) {
  const cape = RUN.outfit === 'cape' || (RUN.x && RUN.x.cape) || LV.def.cape === 1;
  if (cape && !PL.on) {
    if (PL.vy > 0 && held.b && !held.down) PL.vy = Math.min(PL.vy, 1.2); // the glide
    if (held.down && PL.vy > -1 && !PL.dive) { PL.dive = 1; PL.vy = 5.4; sfx('switch'); } // the dive
    if (PL.dive && PL.on) { PL.dive = 0; post.shake = 2; SHAKE = 6; FX.push({ k: 'puff', x: PL.x + 5, y: PL.y + PL.h, t: 16 }); }
  }
  if (PL.on) PL.dive = 0;
  if (!PL.on && pressed.b) { // the spin jump
    PL.spin = 1; PL.spinT = 26; sfx('switch');
    if (!PL.saidSpinX) { PL.saidSpinX = 1; quip('SPIN. CAPE. NORMAL.'); }
  }
  if (PL.spinT > 0) PL.spinT--; else PL.spin = 0;
  if (PL.spin) for (const e of ENTS) if (e.foe && !e.dead && e.kind !== 'monitor' && !e.spiky) { const z = { x: PL.x - 6, y: PL.y, w: PL.w + 12, h: PL.h + 4 }; if (overlap(z, e)) hitFoe(e, 5, 'spin'); }
  // the keyhole: the dream key spends into the secret exit
  if (PL.carry === 'dreamkey') {
    const tx = Math.floor((PL.x + 5 + PL.face * 8) / TS), ty = Math.floor((PL.y + 10) / TS);
    if (tileAt(tx, ty) === 'w' && LV.def.keyhole) {
      PL.carry = null; LV.done = 1; RUN.x.secretSeen = (RUN.x.secretSeen | 0) | (LV.def.secretBit || 0);
      run(async () => { CUT = 1; sfx('get'); await showCard(['THE KEYHOLE!', 'A SECRET EXIT.'], 70, { sc: 1 }); LV.finish('clear'); });
    } else if (tileAt(tx, ty) === 'w') { PL.carry = null; sfx('switch'); quip('NO KEY. NO HOLE.'); }
  }
}
// reserve flower storage: a flower when already fire banks into x.reserve; a killing hit burns it
function smwxReserve(n, why, src) {
  if (!RULES.smwx || !RUN.x || RUN.x.reserve !== 'F') return false;
  if (PL.big) return false;
  RUN.x.reserve = null; plumbGrow(1); PL.hurt = 90; PL.vy = -3.4;
  PL.vx = (src === undefined ? -PL.face : Math.sign(PL.x + PL.w / 2 - src) || -PL.face) * 2.2;
  sfx('get'); FX.push({ k: 'txt', s: 'RESERVE', x: PL.x - 6, y: PL.y - 10, t: 70 });
  return true;
}// ---------------- the manifest: 72 nodes, 96 exits, seven regions ----------------
// 24 double-exit courses (48), 4 single courses (4), 4 switch palaces (4), 5 star desks (5),
// 8 special (8), 8 forts (8), 12 ghost houses (12), 7 castles (7)  =  72 nodes, 96 exits.
// The generator lays each region as: doubles, then ghost, fort. Castles close the regions in order.
function smwxStage(o) { // { id, tag, name, theme, kind, exits, secretBit, boss, items, cards, cape }
  const base = { id: o.id, camp: 'smw', tag: o.tag, name: o.name, theme: o.theme, card: o.card || 'nes', rules: SMWX, goal: o.kind === 'castle' || o.kind === 'fort' ? undefined : 'flag', exits: o.exits, secretBit: o.secretBit || 0, keyhole: o.exits === 2 ? 1 : undefined, kind: o.kind, outfit: o.cape === undefined ? (o.kind === 'course' ? 'cape' : undefined) : o.cape, items: o.items };
  if (o.boss) base.boss = { id: o.boss, at: o.at || 110 };
  base.build = o.build;
  return base;
}
const SMWX_WORLDS = [
  ['DINO ISLAND', 's2isle', 'a'], ['DONUT PLAINS', 'smw', 'b'], ['VANILLA DOME', 'smwv', 'c'],
  ['TWIN BRIDGES', 's2isle', 'd'], ['FOREST OF ILLUSION', 'sm2grass', 'e'], ['CHOCOLATE DEPT.', 'sm2pump', 'f'], ['VALLEY OF BOSSER', 's2lava', 'g'],
];
const smwxDefs = [];
// 24 doubles: 3 per world (x1, x2, x3 — x3 ends the run), then 3 extra doubles in the first three worlds (x4)
// 4 singles: world E/F/G x4-ish
// ghosts: 12 = 2 per world minus... 7*2=14; want 12: worlds a-d get 2 each (8), e-g get 1 each (4) = 12
// forts: 8 = worlds a,b,d,f get 1; c gets 1; e 1; g 2
// specials: 8, stars: 5, switches: 4, castles: 7
const smwxPlan = {
  doubles: [['a', 1], ['a', 2], ['a', 3], ['b', 1], ['b', 2], ['b', 3], ['c', 1], ['c', 2], ['c', 3], ['d', 1], ['d', 2], ['d', 3], ['e', 1], ['e', 2], ['e', 3], ['f', 1], ['f', 2], ['f', 3], ['g', 1], ['g', 2], ['g', 3], ['a', 4], ['b', 4], ['c', 4]],
  singles: [['e', 4], ['f', 4], ['g', 4], ['d', 4]],
  ghosts: [['a', 5], ['a', 6], ['b', 5], ['b', 6], ['c', 5], ['c', 6], ['d', 5], ['d', 6], ['e', 5], ['f', 5], ['g', 5], ['e', 6]],
  forts: [['a', 7], ['b', 7], ['c', 7], ['d', 7], ['e', 7], ['f', 7], ['g', 7], ['g', 8]],
  castleWorlds: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
};
let smwxBit = 1;
for (const [w2, n] of smwxPlan.doubles) {
  const [nm, th, letter] = SMWX_WORLDS.find(q => q[2] === w2);
  smwxDefs.push(smwxStage({ id: 'sx' + w2 + n, tag: w2.toUpperCase() + '-' + n, name: nm, theme: th, kind: 'course', exits: 2, secretBit: smwxBit, build: null }));
  smwxBit *= 2;
}
for (const [w2, n] of smwxPlan.singles) {
  const [nm, th] = SMWX_WORLDS.find(q => q[2] === w2);
  smwxDefs.push(smwxStage({ id: 'sx' + w2 + n, tag: w2.toUpperCase() + '-' + n, name: nm, theme: th, kind: 'course', exits: 1, build: null }));
}
for (const [w2, n] of smwxPlan.ghosts) {
  const [nm, th] = SMWX_WORLDS.find(q => q[2] === w2);
  smwxDefs.push(smwxStage({ id: 'sx' + w2 + 'gh' + n, tag: w2.toUpperCase() + 'G', name: nm + ' GHOST HOUSE', theme: 'ghost', kind: 'ghost', exits: 1, card: 'nes', build: null }));
}
for (const [w2, n] of smwxPlan.forts) {
  const [nm, th] = SMWX_WORLDS.find(q => q[2] === w2);
  smwxDefs.push(smwxStage({ id: 'sx' + w2 + 'f' + n, tag: w2.toUpperCase() + 'F' + n, name: nm + ' FORT', theme: 'smbc', kind: 'fort', exits: 1, boss: ['impJump', 'impFast', 'impAdds', 'impTwin', 'impSpread', 'impRain', 'impShield', 'impRain'][(smwxDefs.length % 8)], build: null }));
}
for (let i = 0; i < 4; i++) {
  const th = ['s2isle', 'smw', 'smwv', 'sm2pump'][i];
  smwxDefs.push(smwxStage({ id: 'sxsw' + (i + 1), tag: 'SW' + (i + 1), name: 'SWITCH PALACE ' + (i + 1), theme: th, kind: 'switch', exits: 1, card: 'ready', build: null }));
}
for (let i = 0; i < 5; i++) {
  const th = ['s2isle', 'smw', 'smwv', 's2jung', 's2cliff'][i];
  smwxDefs.push(smwxStage({ id: 'sxstar' + (i + 1), tag: 'ST' + (i + 1), name: 'STAR DESK ' + (i + 1), theme: th, kind: 'star', exits: 1, card: 'ready', build: null }));
}
const spThemes = ['s2isle', 'smw', 'smwv', 's2jung', 's2cliff', 's2docks', 's2snow', 's2lava'];
for (let i = 0; i < 8; i++) {
  smwxDefs.push(smwxStage({ id: 'sxsp' + (i + 1), tag: 'SP' + (i + 1), name: 'SPECIAL ' + (i + 1), theme: spThemes[i], kind: 'special', exits: 1, card: 'ready', build: null }));
}
const castleBosses = ['intern', 'sm2g3', 'sm2g1', 'impTwin', 'sm2g5', 'impAdds', 'bosser'];
const castleNames = ['THE OFFICE CASTLE', 'DONUT KEEP', 'VANILLA FORTRESS', 'BRIDGE CASTLE', 'THE FOREST PALACE', 'CHOCOLATE DEPT. HQ', 'BOSSER\'S KEEP'];
['a', 'b', 'c', 'd', 'e', 'f', 'g'].forEach((w2, i) => {
  const [nm, th] = SMWX_WORLDS.find(q => q[2] === w2);
  smwxDefs.push(smwxStage({ id: 'sxcas' + w2, tag: i + 1, name: i === 6 ? 'VALLEY OF BOSSER' : nm + ' CASTLE', theme: i === 6 ? 'smbc' : 'smwc', kind: 'castle', exits: 1, boss: castleBosses[i], build: null }));
});
// ---------------- region courses: layout follows location and purpose, not an ID seed ----------------
function smwxBuild(d) {
  const region = Math.max(0, 'abcdefg'.indexOf(d.id.startsWith('sxcas') ? d.id.slice(-1) : d.id[2]));
  const n = +(d.id.match(/\d+$/) || [1])[0], kind = d.kind;
  const b = LB(kind === 'fort' || kind === 'castle' ? 170 : 188 + region * 5 + n * 4);
  b.ground(0, b.w - 1).put(2, 11, '@');
  if (kind === 'course') {
    b.put(8, 11, 'Y').put(12, 9, '?').put(100, 11, 'C').put(b.w - 14, 11, 'E');
    // The four routes teach running, branching, gap timing and a longer regional combination.
    if (n === 1) b.fill(28, 38, 11, 11, '#').plat(68, 84, 10).row(70, 9, '$$$$$');
    if (n === 2) b.plat(24, 40, 10).plat(46, 62, 8).plat(70, 90, 6).row(74, 5, '$$$$$$');
    if (n === 3) b.fill(26, 28, 12, 13, '.').fill(54, 56, 12, 13, '.').plat(44, 51, 10).fill(130, 132, 12, 13, '.');
    if (n === 4) b.plat(22, 44, 9).fill(52, 76, 5, 6, '#').plat(86, 96, 10).plat(124, 144, 8);
    if (region === 0) { // Dino Island: gentle hills and pipe meadows.
      b.fill(112, 126, 10, 11, '#').fill(152, 153, 10, 11, 'P').put(n===3?60:54, 11, 'q');
    } else if (region === 1) { // Donut Plains: long cape runway and optional cloud shelves.
      b.plat(108, 126, 10).plat(132, 151, 8).plat(158, 178, 6).row(160, 5, '$$$$$$$$$');
      b.put(74, 11, 'q').fill(148, 152, 12, 13, '.');
    } else if (region === 2) { // Vanilla Dome: cave roofs with stepped underpasses.
      b.fill(18, 62, 2, 3, '#').fill(116, 164, 4, 5, '#').fill(138, 146, 10, 11, '#');
      b.put(82, 11, 'n').put(174, 11, 'q');
    } else if (region === 3) { // Twin Bridges: distinct lower and upper spans over short gaps.
      b.fill(112, 158, 12, 13, '.').plat(112, 123, 11).plat(128, 139, 10).plat(144, 158, 11);
      b.plat(118, 134, 8).plat(142, 154, 7).put(72, 11, 'q');
    } else if (region === 4) { // Forest: canopy branches over a sheltered floor route.
      b.fill(114, 118, 10, 11, '#').plat(124, 142, 8).plat(148, 171, 6).fill(180, 184, 10, 11, '#');
      b.put(72, 11, 'h').put(154, 11, 'n');
    } else if (region === 5) { // Chocolate: successive broad rises and descending shelves.
      b.fill(112, 123, 10, 11, '#').fill(124, 142, 8, 11, '#').plat(151, 166, 9).plat(174, 190, 10);
      b.put(80, 11, 'q').put(158, 11, 'n');
    } else { // Valley: protected bullet lanes, fire and a final safe landing.
      b.put(46, 11, '3').fill(114, 122, 10, 11, '#').put(138, 8, '%').plat(152, 170, 9).fill(160, 162, 11, 11, '^').put(178, 11, '2');
    }
    b.row(16, 10, '$$$$').put(36 + n * 9, 11, 'n');
    if (d.keyhole) { // Keys are actual pickups; the upper detour rewards exploration.
      const kx = 164 + n * 3;
      b.put(kx, 9, '?').put(b.w - 22, 11, 'w');
      d.items = { '12,9': '+', [kx + ',9']: 'dream' };
    } else d.items = { '12,9': '+' };
  } else if (kind === 'ghost') {
    // Seven houses use different room proportions; the second house takes the upper route.
    const split = 30 + region * 7;
    b.fill(0, b.w - 1, 1, 2, '#').put(16, 9, '?').put(24, 11, 'h');
    b.fill(split, split + 24, 5, 6, '#').plat(split - 8, split - 2, 10).plat(split + 4, split + 16, 8);
    b.put(split + 44, 11, 'C').put(split + 54, 8, 'h');
    if (n === 6) b.fill(118, 141, 12, 13, '.').plat(116, 126, 10).plat(131, 142, 8).plat(148, 170, 9);
    else b.fill(130 + region, 139 + region, 10, 11, '#').fill(156, 176, 5, 6, '#');
    b.put(b.w - 14, 11, 'E'); d.items = { '16,9': '+' };
  } else if (kind === 'fort' || kind === 'castle') {
    const x = 22 + region * 3;
    b.put(12, 9, '?').put(98, 11, 'C'); d.items = { '12,9': 'F' };
    if (region === 0) b.plat(x, x + 12, 10).put(52, 8, '%');
    if (region === 1) b.fill(x, x + 30, 5, 6, '#').fill(74, 77, 10, 11, '#');
    if (region === 2) b.fill(x, x + 18, 12, 13, '.').plat(x, x + 7, 10).plat(x + 12, x + 20, 9);
    if (region === 3) b.plat(x, x + 12, 10).plat(x + 18, x + 32, 8).put(82, 8, '%');
    if (region === 4) b.put(x, 11, 'h').fill(x + 12, x + 28, 6, 7, '#').fill(82, 84, 11, 11, '^');
    if (region === 5) b.fill(x, x + 10, 10, 11, '#').fill(x + 11, x + 24, 8, 11, '#');
    if (region === 6) b.put(x, 11, '3').fill(x + 12, x + 18, 10, 11, '#').put(84, 8, '%');
    if (kind === 'castle') b.put(72, 8, '%').plat(80, 94, 9);
    if (d.id === 'sxgf8') b.fill(20, 36, 5, 6, '#');
    b.fill(113, 125, 12, 13, '.').fill(113, 125, 12, 12, 'B').put(127, 11, 'A').put(158, 11, 'E');
  } else if (kind === 'switch') {
    b.row(8, 9, '$$$$$$$$').fill(24 + n * 3, 29 + n * 3, 10, 11, '#');
    b.plat(46, 58, 10).plat(66, 82 + n * 2, 8).put(94 + n * 5, 11, 'E');
  } else if (kind === 'star') {
    b.fill(22, 125, 12, 13, '.');
    const paths = [
      [[22,39,10],[43,62,8],[66,84,9],[88,106,7],[110,125,9]],
      [[22,43,11],[47,61,10],[65,84,8],[88,106,10],[110,125,9]],
      [[22,38,10],[42,61,9],[65,84,7],[88,106,9],[110,125,11]],
      [[22,41,11],[45,61,9],[65,84,8],[88,106,10],[110,125,8]],
      [[22,36,10],[40,62,8],[66,84,6],[88,106,8],[110,125,10]]];
    for (const [x0,x1,y] of paths[n - 1]) b.plat(x0,x1,y).row(x0 + 2,y - 1,'$$$$$$$$');
    b.put(144 + n * 3, 11, 'E');
  } else if (kind === 'special') {
    b.put(10, 11, 'Y').put(100, 11, 'C');
    for (let j = 0; j < 4; j++) { const x = 24 + j * 38, y = 10 - ((j + n) % 3); b.plat(x, x + 14 + n, y).row(x + 2, y - 1, '$$$$$');
      if (n % 2) b.fill(x + 22, x + 25, 12, 13, '.'); else b.fill(x + 22, x + 23, 11, 11, '^'); }
    b.put(b.w - 14, 11, 'E');
  }
  return b;
}
for (const d of smwxDefs) d.build = () => smwxBuild(d);
LEVELS.push(...smwxDefs);
// ---------------- wiring: bonusPost + the reserve burn in ouch + the cape blurb ----------------
const _smwxOldPost = null;
// reserve: the flower pickup banks when already fire
const _spawnItemRoot = undefined;
// (the reserve bank lives in spawnItem's pflower branch — patched there)
// ---------------- the route: the overworld is the region chain; doubles route by the keyhole ----------------
CATALOG.find(c => c.id === 'smw').ready = 1;
CATALOG.find(c => c.id === 'smw').howto = ['CAPE: JUMP FAST, HOLD B.', 'DOWN = DIVE. B = SPIN.', 'KEYS OPEN KEYHOLES.'];
CATALOG.find(c => c.id === 'smw').order = () => {
  const ids = [];
  for (const [i, w] of [...'abcdefg'].entries()) {
    for (let n = 1; n <= 4; n++) ids.push('sx' + w + n);
    if (i < 4) ids.push('sxsw' + (i + 1));
    if (i >= 1 && i <= 5) ids.push('sxstar' + i);
    if (i === 5) for (let n = 1; n <= 8; n++) ids.push('sxsp' + n);
    ids.push(...smwxDefs.filter(d => d.id.startsWith('sx' + w + 'gh') || d.id.startsWith('sx' + w + 'f')).map(d => d.id));
    ids.push('sxcas' + w);
  }
  return ids;
};
CATALOG.find(c => c.id === 'smw').next = (r, id) => {
  const ids = CATALOG.find(c => c.id === 'smw').order(r), k = ids.indexOf(id);
  if (k < 0) throw new Error('Unknown World stage: ' + id);
  return ids[k + 1] || null;
};
// the map: stage smwxmap = the region hub (built on the house-map pattern)
OUTFITS.find(o => o.id === 'cape').blurb = 'TAKE OFF. HOLD B. DIVE WITH DOWN.';
OUTFITS.find(o => o.id === 'cape').name = 'CAPE';// ================= SUPER CARL BROS. 3: TERMS & CONDITIONS =================
// rules.smb3: the P-meter is real (it fills with run speed; full = flight). Map items (the inventory)
// consume once. Roles: RACCOON (flight + tail swipe), TANUKI (statue pose drops you out of foe
// attention), FROG (high swim), HAMMER BROS (hammer throws). Three whistles with destination rules.
const SMB3 = { blocks: 1, smb3: 1, nolite: 1 };
// the P-meter: fills while |vx| is at run speed, drains when slow; a full meter gives flight
function smb3Meter() {
  const R2 = RULES.smb3 ? (PL.pw || 0) : 0;
  if (!RULES.smb3) return;
  if (Math.abs(PL.vx) > 1.9 && PL.on) PL.pw = Math.min(100, (PL.pw || 0) + 1.4);
  else if (PL.pw > 0 && (Math.abs(PL.vx) <= 1.9 || !PL.on)) PL.pw = Math.max(0, PL.pw - 1.1);
  const role = (RUN.x && (RUN.x.role || RUN.x.char)) || RUN.char || 'raccoon';
  const cape = role === 'raccoon' && PL.pw >= 100;
  if (cape && !PL.on && held.b && PL.vy > 0) PL.vy = Math.min(PL.vy, .95); // the raccoon glide
  if (cape && !PL.on && (frame % 8 === 0) && held.b) PL.vy -= .55; // the flight: taps climb
  PL.flight = cape && !PL.on;
  if (PL.on) PL.pw = Math.min(PL.pw, 100);
  // the tail swipe: down+A on the ground swats nearby foes; down in the air = the descent
  if (role === 'raccoon' && !PL.on && held.down) PL.vy = Math.min(PL.vy + .8, 5.5);
}
// the roles' touches, applied from smb3Post
function smb3Post(dir) {
  smb3Meter();
  const role = (RUN.x && (RUN.x.role || RUN.x.char)) || RUN.char || 'raccoon';
  if (role === 'frog' && swimming()) PL.vy = Math.min(PL.vy, .55); // the frog swims level
  if (role === 'raccoon' && PL.on && held.down && pressed.a) { // the tail swipe
    PL.tail = 20; sfx('switch');
    const zone = { x: PL.x - 10 - (PL.face < 0 ? 14 : 0), y: PL.y + 4, w: 24 + 14, h: PL.h };
    for (const e of ENTS) if (e.foe && !e.dead && e.kind !== 'monitor' && overlap(zone, e)) hitFoe(e, 3, 'tail');
    if (!PL.saidTail) { PL.saidTail = 1; quip('TAIL. SWIPE.'); }
  }
  if (PL.tail > 0) PL.tail--;
  // the hammer role: A throws a hammer in an arc
  if (role === 'hammer' && pressed.a && PL.on) { SHOTS.push({ x: PL.x + 5 + PL.face * 10, y: PL.y + 2, w: 10, h: 10, vx: PL.face * 2.8, vy: -4.6, ay: .16, t: 160, bongable: 1, burn: 1, spr: XS.hammer, P: XP.bf, friendly: 1 }); sfx('crash'); if (!PL.saidHam) { PL.saidHam = 1; quip('HAMMER. LEGALLY.'); } }
  // the tanuki statue: DOWN+B on the ground turns to stone for 90 frames — foes stop acting on you
  if (role === 'tanuki' && PL.on && held.down && pressed.b) PL.statue = 90;
  if (PL.statue > 0) { PL.statue--; PL.vx = 0; if (PL.statue === 89) { sfx('switch'); quip('STATUE. TAX DEDUCTIBLE.'); } }
  // the P-meter reads on the HUD
}
function smb3Hud() { if (RULES.smb3) smb3Shots(); } // the friendly hammer pass rides the same slot
function smb3HudBar() {
  if (RULES.smb3) bar(120, 5, 36, (PL.pw || 0) / 100, PL.pw >= 100 ? hex('#ffdb24') : hex('#ff9224'));
}
// friendly hammers hit foes: SHOTS with friendly flag are filtered toward foes in worldUpdate —
// the base engine only routes shots at the player, so friendly shots get their own pass here
function smb3Shots() {
  for (const s of SHOTS) if (s.friendly && !s.dead) {
    for (const e of ENTS) if (e.foe && !e.dead && e.kind !== 'monitor' && overlap(s, e)) { hitFoe(e, 4, 'hammer'); s.dead = 1; break; }
    if (BOSS && !BOSS.dying && BOSS.hit && overlap(s, BOSS.hitbox())) { BOSS.hit({ x: s.x, y: s.y }); s.dead = 1; }
  }
}// ---------------- smb3 world stages: 8 worlds x (7 courses + fort) = 56 + 8; the map is the world stage ----------------
Object.assign(XTHEMES, {
  s3grass: { P: tpal('#0a2410', '#127012', '#24b624', '#92ff49', '#0a2010', '#247012', '#ffdb24'), sky: ['#49b6db', '#dfffff'], kind: 'nes', tile: 'brick', grass: true, far: '#24926d', mid: '#0a3624', music: 'csml' },
  s3desert: { P: tpal('#4a2400', '#926d24', '#dbb649', '#fff0c8', '#0a3649', '#127092', '#ffdb24'), sky: ['#49b6ff', '#dbffff'], kind: 'nes', tile: 'brick', grass: true, far: '#041c24', mid: '#0a3649', music: 'csml' },
  s3water: { P: tpal('#041c30', '#0a4a6d', '#2486b6', '#92dbff', '#020c14', '#0a4a6d', '#6dffff'), sky: ['#001020', '#0a4a6d'], kind: 'cave', tile: 'brick', grass: false, far: '#000814', mid: '#020c14', music: 'csea' },
  s3giant: { P: tpal('#24103a', '#49246d', '#9280b6', '#ffdbff', '#24103a', '#49246d', '#ff49db'), sky: ['#100824', '#241040'], kind: 'nes', tile: 'brick', grass: true, far: '#080410', mid: '#100824', music: 'clamp' },
  s3sky: { P: tpal('#241040', '#494070', '#9280b6', '#ffffff', '#241040', '#494070', '#ff49db'), sky: ['#100824', '#241040'], kind: 'nes', tile: 'brick', grass: false, far: '#080410', mid: '#100824', music: 'cgh' },
  s3ice: { P: tpal('#12365f', '#2470b6', '#92dbff', '#dbffff', '#0a1c36', '#123a5f', '#ffffff'), sky: ['#4986b6', '#b6dbff'], kind: 'nes', tile: 'brick', grass: true, far: '#92b6db', mid: '#4986b6', music: 'csml' },
  s3pipes: { P: tpal('#0a3620', '#12705a', '#24b686', '#92ffdb', '#061814', '#0a3620', '#ffdb24'), sky: ['#061410', '#0a3620'], kind: 'nes', tile: 'brick', grass: true, far: '#04100c', mid: '#061814', music: 'cunder' },
  s3war: { P: tpal('#1a0800', '#4a1c00', '#8a3c00', '#ffc86d', '#0a0400', '#1a0800', '#ff4924'), sky: ['#0a0400', '#1a0800'], kind: 'castle', tile: 'stone', grass: false, far: '#040200', mid: '#0a0400', music: 'ccastle' },
});
// the seven regional managers: distinct patterns
function smb3Manager(name, kind) {
  return () => {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name, hp: 9, max: 9, x: x0 + 13 * TS, y: floor - 34, w: 30, h: 34, dir: -1, t: 0, flash: 0, vy: 0, vx2: -.8, st: 'pace',
      hitbox() { return this.dying ? none : { x: this.x + 4, y: this.y + 4, w: 22, h: 30 }; },
      hit(b) { if (this.dying) return; this.hp -= b && b.spin ? 2 : 1; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip('REGION AUDITED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        this.dir = PL.x < this.x + 15 ? -1 : 1;
        if (kind === 0) { // THE DEAN: hops the floor, drops memos at the apex
          this.vy += .3; this.y += this.vy; const fy = Math.floor((this.y + this.h) / TS);
          if (this.vy > 0 && solidAt(Math.floor((this.x + 15) / TS), fy)) { this.y = fy * TS - this.h; this.vy = 0; if (this.t % 130 > 112) this.vy = -6.6; }
          if (this.t % 130 === 100) { SHOTS.push({ x: this.x + (this.dir > 0 ? 30 : -12), y: this.y + 8, w: 12, h: 8, vx: Math.sign(PL.x - this.x) * 2.2, vy: 0, t: 220, solid: 0, spr: XS.para, P: XP.foe, burn: 1, bongable: 1 }); sfx('crash'); }
        } else if (kind === 1) { // SAND BARON: slide, dart, sand puff
          this.x += this.vx2; if (this.x < x0 + 2 * TS || this.x > x0 + 16 * TS) this.vx2 = -this.vx2;
          if (this.t % 150 === 40) { this.vx2 = Math.sign(PL.x - this.x) * 3.3; this.t2 = 34; sfx('alert'); }
          if (this.t2 > 0) { this.t2--; if (!this.t2) this.vx2 = -.8; }
        } else if (kind === 2) { // TIDE WARDEN: figure-eights and brine
          this.x = clamp(x0 + 12 * TS + Math.sin(this.t * .017) * 4.4 * TS, x0 + 3 * TS, x0 + 15 * TS);
          this.y = floor - 34 - Math.abs(Math.sin(this.t * .03)) * 2.2 * TS;
          if (this.t % 100 === 50) { for (let i = 0; i < 3; i++) SHOTS.push({ x: this.x + 15, y: this.y + 20, w: 9, h: 9, vx: Math.sign(PL.x - this.x) * .9, vy: .7 + i * .3, t: 240, solid: 0, spr: XS.pellet, P: XP.foe, burn: 1, bongable: 1 }); sfx('crash'); }
        } else if (kind === 3) { // THE CHAIRMAN: spreads memos in triple rows
          if (this.t % 120 === 40) { for (let i = -1; i <= 1; i++) SHOTS.push({ x: this.x + (this.dir > 0 ? 30 : -12), y: floor - 26 + i * 10, w: 12, h: 8, vx: this.dir * 1.9, vy: i * .8, t: 240, solid: 0, spr: XS.para, P: XP.foe, burn: 1, bongable: 1 }); sfx('crash'); }
        } else if (kind === 4) { // SKY WARDEN: hover sine, drop rain
          this.y = floor - 34 - TS - Math.abs(Math.sin(this.t * .03)) * 2 * TS;
          this.x = clamp(this.x + Math.sin(this.t * .013) * 1.2, x0 + 3 * TS, x0 + 15 * TS);
          if (this.t % 90 === 30) { SHOTS.push({ x: x0 + 40 + ((this.t * 37) % (16 * TS)), y: 8, w: 12, h: 10, vx: 0, vy: 1.7, t: 300, solid: 0, spr: XS.pellet, P: XP.foe, burn: 1, bongable: 1 }); sfx('crash'); }
        } else if (kind === 5) { // ICE REGIONAL: slides with freeze shots
          this.x += this.vx2; if (this.x < x0 + 2 * TS || this.x > x0 + 16 * TS) this.vx2 = -this.vx2;
          if (this.t % 110 === 55) SHOTS.push({ x: this.x + 15, y: this.y - 6, w: 10, h: 10, vx: Math.sign(PL.x - this.x) * 1.7, vy: -3.2, ay: .12, t: 220, solid: 0, spr: XS.pellet, P: XP.foe, burn: 1, bongable: 1 }), sfx('crash');
        } else if (kind === 6) { // THE FOREMAN: paces, summons the staff
          this.x += this.vx2; if (this.x < x0 + 2 * TS || this.x > x0 + 16 * TS) this.vx2 = -this.vx2;
          if (this.t % 240 === 100 && ENTS.filter(e2 => e2.foe && !e2.dead).length < 3) ENTS.push(makeFoe('n', this.x + (this.dir > 0 ? -22 : this.w + 22), floor - TS)); sfx('alert');
          if (this.t % 170 === 60) SHOTS.push({ x: this.x + (this.dir > 0 ? 30 : -12), y: this.y + 10, w: 12, h: 8, vx: Math.sign(PL.x - this.x) * 2.1, vy: 0, t: 220, solid: 0, spr: XS.para, P: XP.foe, burn: 1, bongable: 1 }); sfx('crash');
        }
        bossTouch(this, this.hitbox(), true); // stomp it: plumbers don't throw bongs
      },
      draw() { const f = this.flash & 2 ? WHITE : 0, x = this.x - camX, y = this.y - camY;
        rectF(x + 4, y + 4, 22, 26, hex(['#4949db', '#dbb649', '#24b649', '#9280b6', '#9280b6', '#92dbff', '#8a5c24'][kind])); rectF(x + 6, y, 18, 8, hex('#db2424'));
        rectF(x + 9, y + 2, 4, 4, hex('#242424')); rectF(x + 16, y + 2, 4, 4, hex('#242424')); rectF(x + 10, y + 14, 10, 4, hex('#ffdb24'));
        glyphOn2(x, y + 6); tint(x, y, 30, 34, f, 0); },
    };
    return B;
  };
}
BOSSES.smb3m0 = smb3Manager('THE DEAN', 0); BOSSES.smb3m1 = smb3Manager('SAND BARON', 1); BOSSES.smb3m2 = smb3Manager('TIDE WARDEN', 2);
BOSSES.smb3m3 = smb3Manager('THE CHAIRMAN', 3); BOSSES.smb3m4 = smb3Manager('SKY WARDEN', 4); BOSSES.smb3m5 = smb3Manager('ICE REGIONAL', 5);
BOSSES.smb3m6 = smb3Manager('THE FOREMAN', 6);
// fortress boom-boom staff: a fast-charging shielded brute
BOSSES.boomboom = () => {
  const x0 = ARENA.x0, floor = 12 * TS;
  const B = { name: 'BOOM-BOOM STAFF', hp: 6, max: 6, x: x0 + 11 * TS, y: floor - 30, w: 26, h: 30, dir: -1, t: 0, flash: 0, vy: 0, st: 'wait', charging: 0,
    hitbox() { return this.dying ? none : this.charging ? { x: this.x + 2, y: this.y + 4, w: 22, h: 26 } : { x: this.x + 2, y: this.y + 4, w: 18, h: 26 }; },
    hit(b) { if (this.dying || this.charging) { if (this.charging) { sfx('land'); FX.push({ k: 'txt', s: 'CLINK', x: this.x, y: this.y - 4, t: 30 }); } return; } this.hp--; bossHitFlash(this); if (this.hp <= 0) bossDown(this, async () => { quip('FORT OUT OF STAFF.'); openArena(); }); },
    fire(z) { if (!this.dying && !this.charging && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
    update() {
      if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
      if (this.t % 170 === 80) { this.charging = 90; sfx('alert'); }
      if (this.charging > 0) { this.charging--; this.x += clamp((PL.x - this.x) * .012, -3.1, 3.1); }
      else { this.x += this.dir * -.5; if (this.t % 20 === 0 && Math.abs(PL.x - this.x) < 220) this.dir = PL.x < this.x + 13 ? 1 : -1; }
      bossTouch(this, this.hitbox(), true); // stomp it: plumbers don't throw bongs
    },
    draw() { const f = this.flash & 2 ? WHITE : 0, x = this.x - camX, y = this.y - camY;
      rectF(x + 2, y, 22, 30, hex('#a24a24')); rectF(x + 5, y + 2, 6, 5, hex('#242424')); rectF(x + 14, y + 2, 6, 5, hex('#242424'));
      if (this.charging) rectF(x + 2, y + 8, 22, 4, hex('#ffdb24'));
      tint(x, y, 26, 30, f, 0); },
  };
  return B;
};
// the three whistles: map-stone destinations that never strand the run (they always open the map again)
const SMB3_WHISTLE = { 1: { to: 4, w: 3 }, 2: { to: 6, w: 2 }, 3: { to: 7, w: 5 } };
OUTFITS.push(
  { id: 'tailsuit', name: 'TAIL SUIT', blurb: 'SWIPE FIRST, QUESTIONS LATER.', c: { 5: '#b69224', 6: '#ffdb24', 10: '#f8f8f8', 15: '#b69224' }, acc: 'tail', camp: 'smb3' },
  { id: 'tanukidir', name: 'TANUKI DIRECTOR', blurb: 'STONE DURING MEETINGS.', c: { 5: '#492424', 6: '#8a4949', 10: '#f8f8f8', 15: '#ffdb24' }, acc: 'stache', camp: 'smb3', clear: 1 },
);// ---------------- smb3 stage generator: 8 worlds x (7 courses + fort) = 56 courses + 8 forts ----------------
// the world map stage routes; the world's fort opens its finale; the last world's keep is KING BOSSER.
function smb3Build(w, n) {
  const b = LB(190 + n * 8), end = b.w - 18;
  b.ground(0, b.w - 1).put(2, 11, '@').put(12, 9, '?').put(end, 11, 'E');
  // Each course changes the route: low run, raised path, islands, tunnel, climb, split, finale.
  const routes = [null,
    [[28, 42, 11], [68, 82, 10], [120, 132, 11]],
    [[24, 35, 10], [40, 54, 8], [68, 83, 9], [116, 136, 10]],
    [[30, 37, 10], [44, 52, 9], [60, 68, 10], [110, 122, 9]],
    [[34, 72, 6], [94, 130, 7]],
    [[26, 40, 10], [46, 60, 8], [66, 82, 6], [104, 120, 8], [132, 146, 10]],
    [[22, 50, 9], [58, 90, 7], [122, 158, 8]],
    [[30, 42, 10], [52, 64, 9], [74, 88, 10], [126, 140, 8], [148, 164, 10]]];
  for (const [x0, x1, y] of routes[n]) b.plat(x0, x1, y).row(x0 + 2, y - 1, '$$$$');
  b.put(100, 11, 'C');
  if (w === 0) { // Grass: pipes, shells and a flight runway with an upper reward.
    b.fill(48 + n * 3, 49 + n * 3, 10, 11, 'P').put(36, 11, 'q').put(88, 11, 'n');
    if (n >= 3) b.fill(154, 157, 12, 13, '.').plat(166, 176, 9);
    if (n === 6) b.plat(168, 186, 5).row(170, 4, '$$$$$$$$$$');
  } else if (w === 1) { // Desert: broad dunes, narrow wells, underground roofs.
    b.fill(20, 26, 11, 11, '#').fill(74 + n, 82 + n, 10, 11, '#');
    b.fill(144, 149 + n, 12, 13, '.').plat(145, 151 + n, 10).put(132, 11, 'h');
    if (n % 2 === 0) b.fill(112, 138, 4, 5, '#');
  } else if (w === 2) { // Tide: swim between submerged ruins and surfaced islands.
    b.fill(32, 39 + n, 8, 13, '#').fill(78, 89, 5, 6, '#').fill(140, 148 + n, 9, 13, '#');
    b.put(26, 8, 'f').put(64, 10, 'j').put(120, 11, 'v').put(168, 8, 'f');
  } else if (w === 3) { // Giant retail: wide furniture with stairs, underpasses and shelves.
    b.fill(22, 35, 10, 11, '#').fill(36, 53, 8, 11, '#');
    b.fill(112, 146 + n, 5, 7, '#').plat(102, 110, 9).put(84, 11, 'q');
    b.fill(164, 176, 10, 11, '#').put(170, 9, 'h');
  } else if (w === 4) { // Sky: the floor falls away; low decks catch missed upper jumps.
    b.fill(30, 90, 12, 13, '.').plat(30, 40, 11).plat(44, 55, 10).plat(60, 72, 11).plat(76, 90, 10);
    b.fill(130, 174, 12, 13, '.').plat(130, 143, 11).plat(148, 160, 10).plat(164, 174, 11);
    b.put(114, 11, 'q');
  } else if (w === 5) { // Ice: slippery raised shelves and short hazards with generous landings.
    b.fill(32 + n, 33 + n, 11, 11, '^').fill(128 + n * 2, 129 + n * 2, 11, 11, '^');
    if (n === 4 || n === 7) b.plat(26 + n, 40 + n, 9).plat(122 + n * 2, 142 + n * 2, 9);
    b.fill(70, 83, 10, 11, '#').plat(92, 109, 8).put(176, 11, 'n');
  } else if (w === 6) { // Pipe works: alternating pipe heights and roofed passages.
    for (const [x, y] of [[28, 10], [54 + n, 9], [88, 10], [126 + n, 9], [166, 10]]) b.fill(x, x + 2, y, 11, 'P');
    b.fill(64, 80, 5, 6, '#').fill(142, 158, 6, 7, '#').put(116, 11, 'q');
  } else { // War: bullet lanes, protected trenches and firebar approaches.
    b.put(30, 11, '3').put(86, 11, '2').put(146, 11, '3');
    b.fill(48, 55, 10, 11, '#').fill(118, 126, 10, 11, '#').put(176, 8, '%');
    b.fill(64 + n, 66 + n, 11, 11, '^');
    b.plat(58 + n, 76 + n, 9);
  }
  return b;
}
function smb3Fort(w) {
  const b = LB(170);
  b.ground(0, 109).put(2, 11, '@').put(16, 9, '?').put(98, 11, 'C');
  const halls = [
    () => b.plat(26, 40, 10).put(48, 8, '%').plat(60, 78, 9).fill(68, 70, 11, 11, '^'),
    () => b.fill(24, 62, 5, 6, '#').fill(36, 39, 10, 11, '#').put(76, 11, 'h'),
    () => b.fill(22, 46, 12, 13, '.').plat(24, 32, 10).plat(36, 45, 9).put(60, 8, '%'),
    () => b.fill(22, 32, 10, 11, '#').fill(33, 48, 8, 11, '#').fill(65, 90, 5, 6, '#'),
    () => b.plat(20, 30, 10).plat(36, 48, 8).plat(56, 72, 6).put(82, 8, '%'),
    () => b.plat(18, 32, 9).fill(24, 25, 11, 11, '^').fill(54, 55, 11, 11, '^').plat(62, 84, 9),
    () => b.fill(22, 24, 10, 11, 'P').fill(46, 48, 9, 11, 'P').fill(70, 72, 10, 11, 'P'),
    () => b.put(22, 11, '3').fill(38, 43, 10, 11, '#').put(62, 11, '2').put(80, 8, '%')];
  halls[w]();
  b.ground(110, 112).fill(113, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
  b.ground(143, 169).put(158, 11, 'E');
  return b;
}
const smb3Defs = [];
const smb3Themes = ['s3grass', 's3desert', 's3water', 's3giant', 's3sky', 's3ice', 's3pipes', 's3war'];
const smb3Names = ['GRASS LAND', 'THE DESERT OFFICE', 'THE TIDE DEPT.', 'GIANT RETAIL', 'THE SKY FLOOR', 'THE ICE BRANCH', 'PIPE WORKS', 'CORPORATE WAR'];
for (let w = 0; w < 8; w++) {
  for (let n = 1; n <= 7; n++) {
    const d = smwxStage({ id: 's3' + w + n, tag: (w + 1) + '-' + n, name: smb3Names[w], theme: smb3Themes[w], kind: 'course', exits: 1, build: null });
    if (w === 2) d.water = 7;
    smb3Defs.push(d);
  }
  smb3Defs.push(smwxStage({ id: 's3' + w + 'f', tag: (w + 1) + '-F', name: smb3Names[w] + ' FORT', theme: 'smbc', kind: 'fort', exits: 1, boss: 'boomboom' }));
  smb3Defs[smb3Defs.length - 1].build = () => smb3Fort(w);
}
for (const d of smb3Defs) {
  d.camp = 'smb3';
  d.rules = d.theme === 's3ice' ? Object.assign({}, SMB3, { ice: 1 }) : SMB3;
  if (!d.build) {
    const mm = d.id.match(/^s3(\d)(\d)$/);
    if (mm) d.build = () => smb3Build(+mm[1], +mm[2]);
  }
}
LEVELS.push(...smb3Defs);
CATALOG.find(c => c.id === 'smb3').ready = 1;
CATALOG.find(c => c.id === 'smb3').howto = ['THE P-METER FLIES, FULL.', 'DOWN+A SWIPES. A THROWS.', 'MAP ITEMS CONSUME ONCE.'];
CATALOG.find(c => c.id === 'smb3').order = () => {
  const ids = [];
  for (let w = 0; w < 8; w++) { for (let n = 1; n <= 7; n++) ids.push('s3' + w + n); ids.push('s3' + w + 'f'); }
  ids.push('s3keep');
  return ids;
};
CATALOG.find(c => c.id === 'smb3').next = (r, id) => {
  if (!r.x) r.x = {};
  const m = id.match(/^s3(\d)(\d)$/);
  if (m) return +m[2] < 7 ? 's3' + m[1] + (+m[2] + 1) : 's3' + m[1] + 'f'; // the courses chain into the fort
  const f = id.match(/^s3(\d)f$/);
  if (f) { // the fort clear unlocks the region's gate; map items bank outside
    r.x.gates = (r.x.gates | 0) | (1 << +f[1]); saveCartX('smb3');
    return +f[1] < 7 ? 's3' + (+f[1] + 1) + '1' : 's3keep';
  }
  if (id === 's3keep') return null; // the final keep ends the run
  return null;
};
// the roles: the catalog's character pick feeds x.role
CATALOG.find(c => c.id === 'smb3').chars = ['raccoon', 'tanuki', 'frog', 'hammer'];
// the world finale: KING BOSSER's floor-breaking keep exists as the smb 'bosser' + the axe; and the
// tanuki statue / frog swim / hammer throws all have uses above. Roles verified per character.
const s3keep = smwxStage({ id: 's3keep', tag: 'KEEP', name: 'TERMS & CONDITIONS', theme: 's3war', kind: 'castle', exits: 1, boss: 'bosser', build: () => {
  const b = LB(190);
  b.ground(0, 51);
  b.put(2, 11, '@').put(12, 8, '%').put(24, 11, '4').put(32, 8, '%').put(42, 9, '?').put(46, 11, 'C');
  b.ground(52, 109).put(62, 8, '%').put(74, 11, 'h').put(88, 8, '%');
  b.plat(94, 96, 10).plat(100, 102, 8).row(100, 7, '$$$');
  b.ground(108, 110).fill(111, 125, 12, 12, 'B').ground(126, 139).put(127, 11, 'A');
  b.ground(143, 189).put(158, 11, 'E');
  return b;
} });
LEVELS.push(s3keep); s3keep.camp = 'smb3'; s3keep.rules = SMB3;
