'use strict';
// ================= KING OF WARDRAGON PASS (68k-X): the battle picture =================
// The sim has already decided the raid; this stages its report: they ride in, they clash, and exactly the losses it lists fall down.
const FOE_ALL = ['ironmane', 'glassreach', 'choir', 'serenity', 'ossuary', 'skimmers', 'roost', 'wardens'];
const B = { on: 0, us: [], them: [], fx: [], mode: 'march', t: 0 };
function squad(side, kinds, dead) { // kinds: [[sprite, count], ...], drawn in ranks
  const list = kinds.flatMap(([k, n]) => Array(n).fill(k)), out = [];
  list.forEach((k, i) => { const row = i % 3, rank = i / 3 | 0, y = 276 + row * 42 + (rank & 1) * 10, goal = 250 - rank * 112 - [30, 76, 0][row] - (hash(i, side) * 16 | 0);
    out.push({ k, side, y, x: side > 0 ? goal - 420 : W - goal + 420, goal: side > 0 ? goal : W - goal, sp: 2.6 + hash(i, side, 3) * 1.4, ph: hash(i, side, 7) * 20 | 0, st: 'run', dead: 0 }); });
  out.slice().sort((a, b) => hash(a.y, a.goal) - hash(b.y, b.goal)).slice(0, dead).forEach((u, i) => u.dead = 30 + i * 90 / Math.max(1, dead) | 0); return out;
}
function drawUnit(u) {
  const p = PIC['s_' + u.k], y = u.y | 0;
  const pose = u.st === 'down' ? 3 : u.st === 'hit' ? 2 : (frame + u.ph >> 3) & 1, bob = u.st === 'run' && pose ? -3 : 0;
  if (p) { const cw = p.w / 4, flip = u.st === 'flee'; blit(p, u.x - cw / 2, y - p.h + bob, { sx: pose * cw, sw: cw, flip, clip: { x: 0, y: 34, w: W, h: box().y - 32 } }); return; }
  const c = u.side > 0 ? hex('#338899') : hex(KDP_DATA.NEIGHBORS.find(n => n.id === u.k).color), d = u.side; // stand-in: a painted marker with a banner
  if (u.st === 'down') { rectF(u.x - 18, y - 9, 36, 8, C.ink); rectF(u.x - 17, y - 8, 34, 6, c); return; }
  rectF(u.x - 13, y - 34 + bob, 26, 34, C.ink); rectF(u.x - 12, y - 33 + bob, 24, 30, c); rectF(u.x - 7, y - 47 + bob, 14, 14, C.ink); rectF(u.x - 6, y - 46 + bob, 12, 12, hex('#ddccaa')); lineF(u.x + d * 8, y - 18 + bob, u.x + d * (u.st === 'hit' ? 44 : 30), y - (u.st === 'hit' ? 22 : 62) + bob, C.txt);
}
function battleStep() {
  B.t++; const all = B.us.concat(B.them);
  for (const u of all) {
    if (B.mode === 'march') { const d = u.goal - u.x; if (Math.abs(d) > u.sp) { u.x += Math.sign(d) * u.sp * 1.5; u.st = 'run'; } else u.st = 'run'; }
    if (B.mode === 'clash' && u.st !== 'down') {
      const line = W / 2 - u.side * (62 + (Math.abs(u.goal - W / 2) - 134) * .8); if (Math.abs(line - u.x) > 5) { u.x += Math.sign(line - u.x) * u.sp * 1.7; u.st = 'run'; } else { u.st = (B.t + u.ph) % 26 < 13 ? 'hit' : 'run'; if ((B.t + u.ph) % 26 === 0) { B.fx.push({ x: u.x + u.side * 60, y: u.y - 50, t: 0, k: 'spark' }); if (hash(B.t, u.ph) < .3) sfx(hash(u.ph, B.t) < .5 ? 'clang' : 'shot'); } }
      if (u.dead && B.t > 50 + u.dead) { u.st = 'down'; for (let i = 0; i < 4; i++) B.fx.push({ x: u.x + i * 9 - 14, y: u.y - 4, t: -i, k: 'dust' }); } }
    if (B.mode === 'after' && u.st !== 'down') { if (u.side === B.win) { u.x += u.side * .9; u.st = 'run'; } else { u.x -= u.side * u.sp * 1.9; u.st = 'flee'; } }
    if (u.st !== 'down' && (B.t + u.ph) % 16 === 0) B.fx.push({ x: u.x - u.side * 26, y: u.y - 2, t: 0, k: 'dust' });
  }
  if (B.mode !== 'after' && B.t % 14 === 0 && all.some(u => u.st === 'run')) sfx('hoof');
  B.fx = B.fx.filter(f => ++f.t < (f.k === 'dust' ? 26 : 12));
}
function drawBattle() {
  B.us.concat(B.them).sort((a, b) => (a.st !== 'down') - (b.st !== 'down') || a.y - b.y).forEach(drawUnit);
  for (const f of B.fx) { if (f.t < 0) continue; if (f.k === 'dust') { const r = 3 + f.t * .5; for (let y = -r | 0; y < r; y++) for (let x = -r * 1.5 | 0; x < r * 1.5; x++) if (x * x / 2.2 + y * y < r * r && bay(f.x + x & 3, f.y + y & 3) > f.t / 26) pset(f.x + x, f.y - f.t * .6 + y, f.t < 10 ? hex('#ffddaa') : hex('#cc9966')); } else { const r = 4 + f.t * 2; for (let a = 0; a < 6.28; a += .785) lineF(f.x + Math.cos(a) * r * .4, f.y + Math.sin(a) * r * .4, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, f.t < 5 ? WHITE : C.gold); } }
  const side = (x, name, units, c, right) => { const live = units.filter(u => u.st !== 'down').length / Math.max(1, units.length); win(x, 42, 356, 48); tx(fitF(name, 330), right ? x + 342 - txw(fitF(name, 330)) : x + 14, 45, c); rectF(x + 13, 70, 330, 12, C.ink); const w = 328 * live; rectF(right ? x + 14 + 328 - w : x + 14, 71, w, 10, c); };
  side(8, B.names[0], B.us, C.cyan); side(404, B.names[1], B.them, C.red, 1);
}
async function until(fn, max) { for (let i = 0; i < max && !fn(); i++) { if (held.b) battleStep(); await nextFrame(); } }
// o: { foe: clan id, win, lancers, foot, lost, phases, sprites }
async function battle(o) {
  const s = G.sim.state, tot = Math.max(1, o.lancers + o.foot), n = clamp(Math.round(tot / 7), 4, 9), nl = clamp(Math.round(n * o.lancers / tot), o.lancers ? 1 : 0, n);
  const foe = s.neighbors[o.foe], fn = clamp(Math.round(foe.strength / 16), 4, 9), ours = clamp(Math.round(n * o.lost / tot), o.lost ? 1 : 0, n - 1);
  Object.assign(B, { mode: 'march', t: 0, fx: [], win: o.win ? 1 : -1, names: [s.clanName, foe.name] });
  B.us = squad(1, [['lancer', nl], ['foot', n - nl]], ours); B.them = squad(-1, [[o.foe, fn]], o.win ? Math.ceil(fn * .55) : Math.ceil(fn * .15));
  const bar = V.bar; V.bar = 0; bust(null); T = null; bg('field'); music('battle'); sfx('horn'); await wait(20); V.over = drawBattle; V.tick = battleStep;
  await say(o.phases[0]);
  if (o.phases.length > 2) { put(o.phases[1]); }
  B.mode = 'clash'; B.t = 0; post.shake = 1; await until(() => B.t > 210, 210); post.shake = 0;
  T = null; B.mode = 'after'; B.t = 0; music(null); post.flash = .7; sfx(o.win ? 'win' : 'lose');
  await card(o.head || 'THE FIELD IS DECIDED', o.win ? 'VICTORY' : o.lossWord || 'REPULSED', 1);
  V.chips = o.chips; V.chipT = 0; for (const p of o.phases.slice(o.phases.length > 2 ? 2 : 1)) await say(p);
  V.chips = V.over = V.tick = null; V.bar = bar;
}
