// CARL 2 EXTREME playthrough bot: boots the real game, mashes through cards, and plays every level with foes on.
// Routes come from a planner vm (tools/c2xbfs.js) fed the live level; the bot fights on top of the route,
// burns walls of text, replans when knocked off course, and has a small AI per boss.
// node tools/c2xplay.js [startLevel] [maxFrames]   env SHOTS=1 (every 900 frames), FROM=level (skip intro via SETUP)
// CART=smb|smw|son1|son2|son3 plays one bonus cart from its title to its outro instead of the main game.
const { load, G } = require('./c2xvm'), path = require('path'), BFS = require('./c2xbfs');
const [startLv = '0', MAXF = '400000'] = process.argv.slice(2);
const live = load(), planner = load();
G.R(planner, BFS);
const errs = []; live.console = Object.assign({}, console, { error: (...a) => errs.push(a.map(String).join(' ')) });
const R = s => G.R(live, s);
R('present = () => {};'); // VM screenshots read FB; copying it to a fake canvas wastes playthrough time
R('worldScene.draw = () => { if (frame % 120 === 0) worldDraw(); };');
R(`anyKey = true; DBG.log = []; DBG.log.push = (...a) => { console.log('  ' + a.join(' ')); return Array.prototype.push.apply(DBG.log, a); }; const _die = die; die = why => { if (!PL.dead) DBG.log.push('DIED ' + LV.def.id + ' x=' + (PL.x / 16 | 0) + ' y=' + (PL.y / 16 | 0) + ' why=' + why + ' hp=' + PL.hp + ' lives=' + RUN.lives + (BOSS ? ' boss=' + BOSS.name + ':' + BOSS.hp : '')); _die(why); };
  const _ouch = ouch; ouch = (n, why, src) => { if (PL.hurt <= 0 && !PL.dead) DBG.log.push('hurt ' + LV.def.id + ' x=' + (PL.x / 16 | 0) + ' ' + (why || '') + ' near=' + (ENTS.filter(e => e.foe && !e.dead && Math.abs(e.x - PL.x) < 40).map(e => e.kind).join('/') || (SHOTS.length ? 'shot' : BOSS ? 'boss' : '?'))); _ouch(n, why, src); };
  run(boot);`);
if (process.env.CART) R(`RUN.cartFrom = ${+process.env.CARTLV || 0}; titleScreen = async () => { await playCart(CATALOG.find(c => c.id === '${process.env.CART}') || CARTS.find(c => c.id === '${process.env.CART}')); DBG.done = 1; };`);
if (process.env.CHAR) R(`const _playCart = playCart; playCart = async (c, m, ch) => _playCart(c, m, '${process.env.CHAR}');`);
if (+startLv) R(`const _game = game; game = () => { RUN.lv = ${+startLv}; return _game(); }; intro = async () => {};`);
// underwater: a tile path through open water (2 tiles of headroom), steered with strokes
R(`function swimNext(goalX) {
  const open = (x, y) => !solidAt(x, y) && !solidAt(x, y + 1);
  const sx = Math.floor((PL.x + 5) / 16), sy = Math.floor((PL.y + 2) / 16);
  let tgt = null; const vents = ENTS.filter(e => e.kind === 'vent');
  if (PL.air < 35 && vents.length) { const v = vents.reduce((a, b) => Math.abs(b.x - PL.x) < Math.abs(a.x - PL.x) ? b : a); if (Math.abs(v.x - PL.x) < 260) tgt = [Math.floor(v.x / 16), Math.floor(v.y / 16) - 2]; }
  const goal = ENTS.find(e=>e.kind==='goal');
  const prev = new Map(), Q = [[sx, sy]]; prev.set(sx + ',' + sy, null); let end = null;
  while (Q.length) { const [x, y] = Q.shift();
    if (tgt ? (x === tgt[0] && y === tgt[1]) : (!LV.def.boss || ARENA) && goal ? overlap({x:x*16+3,y:y*16+4,w:10,h:20},goal) : Math.abs(x * 16-goalX)<16) { end = x + ',' + y; break; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!prev.has(k) && inMap(nx, ny) && open(nx, ny)) { prev.set(k, x + ',' + y); Q.push([nx, ny]); } } }
  if (!end) return null;
  const path = []; for (let k = end; k; k = prev.get(k)) path.unshift(k.split(',').map(Number));
  const w = path[Math.min(2, path.length - 1)]; return { x: w[0] * 16 + 8, y: w[1] * 16 + 8, n: path.length, vent: !!tgt };
}`);
const KEYS = ['up', 'down', 'left', 'right', 'a', 'b', 'c', 'start'];
const setKeys = k => R(KEYS.map(n => `kb.${n} = ${k[n] ? 1 : 0}`).join(';'));
let arenaT = 0, F = 0, T = 0, plan = null, seg = 0, fi = 0, burnT = 0, lvFrames = 0, lastLv = '', stats = {}, replans = 0, shotN = 0, lastX = 0, stall = 0;
let previousX = 0, blocked = 0;
const secretsPlayed=new Set();
const preciseStages = new Set(); let previousDeaths = 0;
function shot(tag) { const out = path.join(__dirname, 'shots', 'play_' + String(shotN++).padStart(3, '0') + '_' + tag + '.png'); if (R('scene === worldScene')) R('worldDraw()'); G.png(live, out, 2); return out; }
function makePlan() {
  const st = R(`(() => {
    const rings = ENTS.filter(e => e.kind === 'ring'), ropes = ENTS.filter(e => e.kind === 'rope');
    const pl = Object.assign({}, PL, { hang: PL.hang ? rings.indexOf(PL.hang) : -1, rope: PL.rope ? ropes.indexOf(PL.rope) : -1, lastRope: PL.lastRope ? ropes.indexOf(PL.lastRope) : -1 });
    const g = ENTS.filter(e => e.kind === 'goal').sort((a, b) => a.x - b.x)[0], far = PL.x + 16 * 16; // short chunks recover quickly after a knockback
    let goal = LV.def.boss && !ARENA ? { x: LV.def.boss.at * 16 + 56 } : 'goal';
    if (goal === 'goal' ? g && g.x > far : goal.x > far) goal = { x: far };
    if(RULES.mega || RULES.vania || RULES.puff){const post=ENTS.filter(e=>e.kind==='post'&&!e.lit&&e.x>PL.x-12&&e.x<far).sort((a,b)=>a.x-b.x)[0];if(post)goal={x:post.x,y:post.y,h:post.h,checkpoint:true};}
    return JSON.stringify({ lv: LEVELS.indexOf(LV.def), g: LV.g, boardDone:LV.boardDone, keys: Object.fromEntries(["up","down","left","right","a","b","c"].map(k=>[k,held[k]])), pl, bars: ENTS.filter(e=>e.kind==='firebar').map(e=>e.a), char: RUN.char, camp: RUN.camp, x: RUN.x, bux: RUN.bux, ropes: ropes.map(r => [r.th, r.w]), lifts: ENTS.filter(e=>e.kind==='lift').map(e=>({x:e.x,y:e.y,ph:e.ph,sp:e.sp,px:e.px,py:e.py,dx:e.dx,dy:e.dy,rider:e.rider})), goal, got: RUN.got, fr: frame });
  })()`);
  const t0 = Date.now();
  const res = G.R(planner, `(() => { const S = ${st};
    RUN.got = S.got; RUN.char = S.char; RUN.camp = S.camp; RUN.x = S.x; RUN.bux = S.bux; loadLevel(LEVELS[S.lv]); LV.finish = () => {}; frame = S.fr;
    LV.boardDone=S.boardDone;
    LV.g = S.g.map(r => r.map(c => c === 'W' || c === 'w' ? '.' : c));
    ENTS = ENTS.filter(e => !e.foe && e.kind !== 'post');
    const rings = ENTS.filter(e => e.kind === 'ring'), ropes = ENTS.filter(e => e.kind === 'rope');
    S.ropes.forEach((v, i) => { ropes[i].th = v[0]; ropes[i].w = v[1]; });
    ENTS.filter(e=>e.kind==='firebar').forEach((e,i)=>{e.a=S.bars[i];});
    ENTS.filter(e=>e.kind==='lift').forEach((e,i)=>Object.assign(e,S.lifts[i]));
    Object.assign(PL, S.pl); PL.hang = S.pl.hang >= 0 ? rings[S.pl.hang] : null; PL.rope = S.pl.rope >= 0 ? ropes[S.pl.rope] : null; PL.lastRope = S.pl.lastRope >= 0 ? ropes[S.pl.lastRope] : null;
    PL.dead = 0; PL.hp = 3; BONG = null; BOSS = null; ARENA = null; LV.lock = null; PL.scr = 0;
    return JSON.stringify(planRoute({ goal: S.goal, initialKeys:S.keys, maxSims: 50000 }));
  })()`);
  replans++;
  const p = JSON.parse(res);
  if (!p.found) { R(`DBG.log.push('NO ROUTE ${''}' + LV.def.id + ' x=' + (PL.x / 16 | 0) + ' y=' + (PL.y / 16 | 0) + ' nodes=${p.nodes} sims=${p.sims}')`); return null; }
  return p;
}
const liveKey = () => R(`(() => { const rings = ENTS.filter(e => e.kind === 'ring'), ropes = ENTS.filter(e => e.kind === 'rope'); return PL.rope ? 'r' + ropes.indexOf(PL.rope) : PL.hang ? 'h' + rings.indexOf(PL.hang) : PL.on ? Math.floor((PL.x + 5) / 16) + ',' + Math.round((PL.y + PL.h) / 16) : null; })()`);
// fighting on top of the route: throw at foes ahead when the route doesn't need the bong soon, flame close ones and walls
function overlay(k, upcoming) {
  const s = JSON.parse(R(`JSON.stringify((() => {
    const ahead = ENTS.filter(e => e.foe && !e.dead && (e.x + e.w / 2 - PL.x - 5) * PL.face > -4 && Math.abs(e.x + e.w / 2 - PL.x - 5) < 130 && Math.abs(e.y + e.h / 2 - PL.y - 10) < 26);
    const near = ahead.some(e => Math.abs(e.x + e.w / 2 - PL.x - 5) < 46);
    const shot = SHOTS.some(q => q.burn && Math.abs(q.x - PL.x) < 50 && Math.abs(q.y - PL.y - 8) < 18);
    const tx = Math.floor((PL.x + 5 + PL.face * 18) / 16); let wall = false; for (const y of [PL.y + 2, PL.y + 12, PL.y + 19]) if (tileAt(tx, Math.floor(y / 16)) === 'W') wall = true;
    const lx = Math.floor((PL.x + 5 + PL.face * 40) / 16), ly = Math.floor((PL.y + PL.h + 1) / 16), land = [0, 1, 2].some(d => solidAt(lx, ly + d) || tileAt(lx, ly + d) === "=");
    return { ahead: ahead.length, near, shot, land, wall, roll:!!RULES.ball && PL.on && Math.abs(PL.vx)>1.5 && ahead.some(e=>!e.spiky), bong: !!BONG, wet: swimming(), hot: PL.hot, puff: PL.puff };
  })())`));
  const needA = upcoming.some(u => u.a || u.up);
  if (R('PL.carry === "dreamkey"')) return k;
  if (s.ahead && !s.bong && !needA && !s.puff && (T & 7) === 0) k = Object.assign({}, k, { a: 1 });
  if ((s.near || s.shot || s.wall) && !s.wet && !s.hot && !R('!!RULES.mega')) k = Object.assign({}, k, { c: 1 }); // robots: C switches weapons
  if(R('!!(RULES.mega || RULES.blocks && !RULES.smb2 && !RULES.smw2) && PL.on') && s.near && (s.land || R('!!RULES.mega')) && !k.down)k=Object.assign({},k,{b:1}); // robots hop shots; plumbers stomp (only with ground to land on)
  if(s.roll && !k.b && !k.up && !upcoming.slice(0,8).some(u=>u.b))k=Object.assign({},k,{down:1});
  return k;
}
function bossKeys() {
  const b = JSON.parse(R(`JSON.stringify((() => { if (!BOSS) return null; const B = BOSS, target = B.hitbox(), hb = target.w ? target : B; const rings = ENTS.filter(e => e.kind === 'ring');
    return { id: LV.def.boss.id, x: hb.x + hb.w / 2, y: hb.y + hb.h / 2, w: hb.w, st: B.st, t: B.t, dir: B.dir, open: B.open, sweep:B.sweep, daze: B.daze, shield: B.shield ? B.shield.filter(s => s.alive).length : 0, dying: B.dying,
      px: PL.x + 5, py: PL.y + 10, vx: PL.vx, on: PL.on, hang: !!PL.hang, face: PL.face, bong: !!BONG, air: PL.air, hot: PL.hot, wet: swimming(), x0: ARENA.x0,
      waves: SHOTS.filter(s => s.wave).map(s => [s.x, s.vx]), shots: SHOTS.map(s => [s.x + s.w / 2, s.y + s.h / 2, s.vx]), ball: B.ball ? [B.ball().cx, B.ball().cy] : null, sv: B.sv || 0, ph: B.ph, gl: B.gl, letters: SHOTS.filter(s => s.ch).map(s => [s.x, s.y]), rings: rings.map(r => [r.x, r.y]), vents: ENTS.filter(e => e.kind === 'vent').map(v => v.x) }; })())`));
  if (!b || b.dying) return {};
  const k = {}, dx = b.x - b.px, toward = dx > 0 ? 'right' : 'left', away = dx > 0 ? 'left' : 'right', adx = Math.abs(dx);
  const tap = n => (F % n) === 0;
  if (b.id === 'bosser' || b.id==='bosswart' || b.id==='sphinx' || b.id.startsWith('imp')) {
    const axe = R('ENTS.find(e=>e.kind==="axe" && !e.dead)?.x');
    if (axe !== undefined) {
      k[axe > b.px ? 'right' : 'left'] = 1;
      if (!b.on || adx < 52 && b.x > b.px) k.b = !b.on || tap(2);
      if (!b.bong && tap(6)) k.a = 1;
      return k;
    }
  }
  if (R('!!RULES.smw2')) {
    if (R('(PL.eggs | 0) === 0')) {
      const x = R('ENTS.filter(e=>e.kind==="eggbox" && e.x>ARENA.x0 && e.x<ARENA.x1)[0].x + 8');
      if (Math.abs(x - b.px) > 4) k[x > b.px ? 'right' : 'left'] = 1;
      return k;
    }
    if (adx > 64) k[toward] = 1; else if (adx < 48) k[away] = 1;
    else if ((dx > 0) !== (b.face > 0)) k[toward] = 1;
    if (b.on && tap(24) && b.shots.some(([x,y,vx])=>Math.abs(x-b.px)<38 && Math.abs(y-b.py)<20 && (x-b.px)*vx<=0)) k.b = 1;
    if (adx < 100 && (dx > 0) === (b.face > 0) && tap(16)) k.a = 1;
    return k;
  }
  if(b.id==='zapper') {
    const edge=b.px<b.x0+48 || b.px>b.x0+272;
    if(edge && adx<64){k[toward]=1;k.b=!b.on||tap(2);}
    else {const lo=b.sweep?32:60, hi=b.sweep?44:74;if(adx<lo)k[away]=1;else if(adx>hi || (dx>0)!==(b.face>0))k[toward]=1;}
    const dy=b.y-b.py;
    if(b.sweep && dy< -18)k.up=1;
    if(b.sweep && (!b.on || adx<55 && tap(2)))k.b=1;
    if(!b.bong && tap(6) && (dx>0)===(b.face>0))k.a=1;
    if(b.on && b.shots.some(([x,y,vx])=>Math.abs(x-b.px)<44 && Math.abs(y-b.py)<20 && (x-b.px)*vx<=0) && tap(6))k.b=1;
    return k;
  }
  if(b.id==='grinder') {
    // Sidestep the locked drop; attack while the weak spot descends through throwing height.
    if(b.st==='grind') {if(adx<28)k[away]=1;else if(adx>46 || (dx>0)!==(b.face>0))k[toward]=1;
      if(b.y-b.py< -18)k.up=1;
      if(b.y-b.py> -80 && !b.bong && tap(2) && (dx>0)===(b.face>0))k.a=1;
    } else {const tx=b.x0+144;if(Math.abs(tx-b.px)>4)k[tx>b.px?'right':'left']=1;}
    return k;
  }
  if (R('!!RULES.speed')) {
    const facing = (dx > 0) === (b.face > 0), dy = b.y - b.py;
    if (adx > 70) k[toward] = 1;
    else if (adx < 48) k[away] = 1;
    else if (!facing) k[toward] = 1;
    else if (Math.abs(b.vx) > .4) k[b.vx > 0 ? 'left' : 'right'] = 1;
    if (b.wet) {
      if (dy < -10 && tap(10)) k.b = 1;
      if (dy > 12) k.down = 1;
    } else {
      const danger = b.shots.some(([x,y,vx]) => Math.abs(x-b.px) < 45 && (x-b.px)*vx <= 0 && Math.abs(y-b.py) < 22);
      if (b.on && (danger || dy < -12 && dy > -65 || adx < 40) && tap(24)) k.b = 1;
    }
    if (dy < -25 && !b.wet) { // aim the real diagonal hook throw at ceiling-mounted targets
      const want = Math.min(78, -dy);
      delete k.left; delete k.right;
      if (adx < want - 8) k[away] = 1; else if (adx > want + 8 || !facing) k[toward] = 1;
      k.up = 1;
    }
    if (adx < 48 && (b.px < b.x0+32 || b.px > b.x0+288)) { delete k[away]; k[toward]=1; if(!b.wet) k.b=F%42<24; }
    if (!b.bong && (facing || k[toward]) && tap(6)) k.a = 1;
    if (!b.wet && dy < -12) k.b = F % 42 < 24;
    return k;
  }
  if (b.id === 'robo') {
    if (b.hang) {
      if ((b.st === 'walk' || b.st === 'dizzy') && adx > 50) k.down = 1;
      else if (b.st === 'walk' && adx <= 50) { const other = b.rings.find(r => Math.abs(r[0] - b.px) > 40); if (other) { const want = other[0] > b.px ? 'right' : 'left'; k[want] = 1; if ((want === 'right') === (b.face > 0) && tap(5)) { k.up = 1; k.a = 1; } } }
      return k; }
    if (b.st === 'wind' || b.st === 'charge') { const r = b.rings.reduce((a, r) => Math.abs(r[0] - b.px) < Math.abs(a[0] - b.px) ? r : a); const want = r[0] > b.px ? 'right' : 'left'; if ((want === 'right') !== (b.face > 0)) k[want] = 1; else if (tap(4)) { k.up = 1; k.a = 1; } return k; }
    if (b.waves.some(([x, vx]) => Math.abs(x - b.px) < 34 && (x - b.px) * vx < 0) && b.on) { k.b = 1; return k; }
    if (b.st === 'dizzy') { if (adx > 70) k[toward] = 1; else if ((dx > 0) !== (b.face > 0)) k[toward] = 1; if (!b.bong && tap(6)) k.a = 1; if (adx < 56) k.c = 1; return k; }
    if (adx < 70) k[away] = 1; else if (adx > 130) k[toward] = 1; else if ((dx > 0) !== (b.face > 0)) k[toward] = 1;
    if (!b.bong && (dx > 0) === (b.face > 0) && tap(6)) k.a = 1;
    return k;
  }
  if (b.id === 'moby') {
    if (b.air < 35) { const v = b.vents.reduce((a, x) => Math.abs(x - b.px) < Math.abs(a - b.px) ? x : a); if (Math.abs(v - b.px) > 4) k[v > b.px ? 'right' : 'left'] = 1; k.down = 1; return k; }
    // between readings: stay out of his lane (he drifts toward our height); when he opens up, get in front
    if (!b.open) { const ty2 = 11 * 16 - 2; if (b.py > ty2 + 8 && (F % 12) === 0) k.b = 1; else if (b.py < ty2 - 8) k.down = 1; if (adx < 70) k[away] = 1; return k; }
    const tx = b.dir < 0 ? b.x - b.w / 2 - 80 : b.x + b.w / 2 + 80, ty = b.y + 6;
    if (Math.abs(tx - b.px) > 10) k[tx > b.px ? 'right' : 'left'] = 1;
    else if ((dx > 0) !== (b.face > 0)) k[toward] = 1;
    if (b.py > ty + 8 && tap(12)) k.b = 1; else if (b.py < ty - 8) k.down = 1;
    if (b.open > 0 && !b.bong && (dx > 0) === (b.face > 0) && Math.abs(b.py - ty) < 26) k.a = 1;
    return k;
  }
  if(b.id==='dracu') {
    const facing=(dx>0)===(b.face>0);
    if(adx>46 || !facing)k[toward]=1;else if(adx<38)k[away]=1;
    if(adx<52 && facing && !b.hot)k.c=1;
    if(!b.on || b.shots.some(([x,y,vx])=>Math.abs(x-b.px)<50 && Math.abs(y-b.py)<24 && (x-b.px)*vx<=0))k.b=1;
    if(!b.bong && facing && tap(6))k.a=1;
    return k;
  }
  if (['bosser', 'intern', 'robux', 'mecha', 'knux', 'staple', 'dracu', 'dedede', 'signa','boomboom','warcarl','clerk','bomber','snake','contractor','bosswart','sphinx','usher','seahorse','memo','fax','paper','toner','shred','wilee'].includes(b.id) || b.id.startsWith('imp') || b.id.startsWith('sm2g')) { // keep a distance, face it, bong it
    const facing = (dx > 0) === (b.face > 0);
    if (R('!!RULES.smb2')) {
      if(!R('!!PL.carry')) {
        const tx=R('ENTS.find(e=>e.kind==="vegpatch").x+8');
        if(Math.abs(tx-b.px)>8)k[tx>b.px?'right':'left']=1;
        else if(tap(6))k.a=1;
      } else {
        if(adx>55)k[toward]=1;else if(adx<38)k[away]=1;else if(!facing)k[toward]=1;
        if(adx<65 && facing && Math.abs(b.y-b.py+17)<28 && tap(6))k.a=1;
      }
      if(b.on && adx<32)k.b=1;
      if(b.on && b.shots.some(([x,y,vx])=>Math.abs(x-b.px)<60 && Math.abs(y-b.py)<32 && (x-b.px)*vx<=0))k.b=1;
      if(b.id==='snake')k.b=F%42<30;
      return k;
    }
    const danger = b.shots.some(([x, y, vx]) => Math.abs(x - b.px) < 46 && (x - b.px) * vx <= 0 && y > b.py - 14 && y < b.py + 14)
      || (b.ball && Math.abs(b.ball[0] - b.px) < 48 && b.ball[1] > b.py - 22)
      || (((b.st === 'dash' && Math.sign(b.dir) === Math.sign(-dx)) || (b.st === 'shell' && b.sv * dx < 0) || (b.st === 'punch' && b.t > 14)) && adx < 70);
    if (R('!!(RULES.blocks && !RULES.smw2)') && !['bosser', 'bosswart', 'sphinx'].includes(b.id) && !b.id.startsWith('imp')) { // plumbers: no bong. Stomp it
      if (b.st === 'shell') { if (adx < 90 && b.on) k.b = 1; k[away] = adx < 40 ? 1 : 0; return k; } // shells: hop over, stay clear
      const mv = JSON.parse(R('JSON.stringify([BOSS.vy || 0, BOSS.vx || 0, PL.vx])')), grounded = Math.abs(mv[0]) < .5;
      const side = b.x < b.x0 + 160 ? 1 : -1, spot = b.x + side * 56; // wait on the roomy side, about 3.5 tiles off
      if (!b.on) { k.b = 1; k[b.x > b.px ? 'right' : 'left'] = adx > 6 ? 1 : 0; return k; } // in the air: steer onto its head
      if (danger || (mv[1] * dx < -1.5 && adx < 60)) { k.b = 1; k[toward] = 1; return k; } // shots, darts: hop it, over toward it
      if (grounded && adx < 76) { k[toward] = 1; k.a = 1; if (adx < 52) k.b = 1; return k; } // it landed: go
      if (Math.abs(spot - b.px) > 8) k[spot > b.px ? 'right' : 'left'] = 1; // airborne: hold the spot
      return k;
    }
    if (R('!!RULES.mega && !RULES.mx')) { // robot masters: face it, keep shooting; when it jumps at you, run underneath
      const bs = JSON.parse(R('JSON.stringify(BOSS ? { air: BOSS.y + BOSS.h < (BOSS.floor || 192) - 3, low: BOSS.st === "low" || BOSS.st === "warm" && BOSS.low, run: BOSS.st === "run" || BOSS.st === "slide" } : {})'));
      const spot = b.x + (b.x < b.x0 + 160 ? 1 : -1) * 80;
      if (bs.air && adx < 64) k[toward] = 1; // under it, out the other side
      else if (Math.abs(spot - b.px) > 10) k[spot > b.px ? 'right' : 'left'] = 1;
      if (!k.left && !k.right && !facing) k[toward] = 1;
      if (tap(8)) k.a = 1;
      if (b.on && (danger || bs.low || (bs.run && adx < 70))) k.b = 1;
      return k;
    }
    if (danger && b.on) { k.b = 1; if (!b.bong && facing && tap(6)) k.a = 1; return k; }
    if (!b.on) { if (adx < 50 && b.y > b.py - 20) k[away] = 1; if (!b.bong && facing && Math.abs(b.y-b.py)<28 && tap(6)) k.a = 1; return k; }
    if (b.y < b.py - 28) { // overhead: hookshot goes up and forward at 45 degrees
      const want = Math.min(80, b.py - b.y);
      if (adx < want - 12 && Math.abs(b.px - b.x0 - 160) < 120) k[away] = 1; else if (adx < want - 12) { k[b.px < b.x0 + 160 ? 'right' : 'left'] = 1; } else if (adx > want + 12) k[toward] = 1; else if (!facing) k[toward] = 1; else if (!b.bong && tap(6)) { k.up = 1; k.a = 1; }
      return k; }
    if (adx < 64) k[away] = 1; else if (adx > 120) k[toward] = 1; else if (!facing) k[toward] = 1;
    if (!b.bong && facing && tap(6)) k.a = 1;
    if (adx < 50 && !b.hot && b.id !== 'mecha' && !R('!!RULES.mega')) k.c = 1;
    const cx = b.x0 + 160; if (k[away] && Math.abs(b.px - cx) > 120 && (b.px < cx) === (away === 'left')) { delete k[away]; k[b.px < cx ? 'right' : 'left'] = 1; k.b = F % 20 < 10 ? 1 : 0; } // cornered: jump past it
    return k;
  }
  if (b.id === 'dys') {
    if (b.hang) return { down: 1 };
    if (b.daze > 0) { if (adx > 60) k[toward] = 1; else if (adx < 24) k[away] = 1; else if ((dx > 0) !== (b.face > 0)) k[toward] = 1; if (!b.bong && tap(6) && (dx > 0) === (b.face > 0)) k.a = 1; return k; }
    if (b.shield && b.y > 120) { if (adx > 58) k[toward] = 1; else if (adx < 40) k[away] = 1; else if ((dx > 0) !== (b.face > 0)) k[toward] = 1; if (!b.hot) k.c = 1; return k; }
    // he's up high: stay out from under him, burn letters coming down at us
    const want = b.x0 + (b.x - b.x0 > 160 ? 70 : 250);
    if (Math.abs(want - b.px) > 12) k[want > b.px ? 'right' : 'left'] = 1;
    if (b.letters.some(([x, y]) => Math.abs(x - b.px) < 30 && y > b.py - 70 && y < b.py) && !b.hot) k.c = 1;
    return k;
  }
  return k;
}
(async () => {
  let blank = 0;
  for (let f = 0; f < +MAXF; f++) {
    const sc = R(`scene === worldScene ? (PL.dead ? 'dead' : CUT ? 'cut' : 'play') : 'menu'`);
    let k = {};
    if(R('scene!==worldScene && !!(scene && scene.__sml)')) {
      const s=JSON.parse(R('JSON.stringify(scene.__sml)'));
      const target=s.foes.filter(e=>e.x>120).sort((a,b)=>a.x-b.x)[0];
      const danger=[...s.foes.filter(e=>e.x<110&&e.x>40),...s.foes.flatMap(e=>e.shots||[]).filter(e=>e.x<140&&e.x>40)].find(e=>Math.abs(e.y-s.y)<32);
      const y=danger && !s.inv ? Math.max(30,Math.min(200,s.y+(danger.y>s.y?-50:50))) : target?target.y+5:110;
      k={a:F%14===0};
      if(s.y>y+4 || s.vy>1.5 && s.y>y-6)k.up=1;
      else if(s.y<y-4 || s.vy< -1.5 && s.y<y+6)k.down=1;
      plan=null;
    }
    else if (sc === 'menu') { k = (f % 24) < 2 ? { a: 1 } : {}; plan = null; }
    else if (sc === 'dead') { plan = null; }
    else if (sc === 'cut') { k = (f%24)<2 ? {a:1} : {}; plan = null; }
    else {
      const lv = R('LV.def.id');
      if(R('DBG.playLV!==LV')){R('DBG.playLV=LV');lastX=0;stall=0;arenaT=0;plan=null;blocked=0;}
      const deaths = R('RUN.deaths');
      if (deaths > previousDeaths) preciseStages.add(lv);
      previousDeaths = deaths;
      if (lv !== lastLv) { if(/^sm2[0-5]s$/.test(lastLv))secretsPlayed.add(+lastLv[3]); if (lastLv) stats[lastLv].frames = lvFrames; lastLv = lv; lvFrames = 0; stats[lv] = { deaths: 0 }; lastX = 0; stall = 0; R(`DBG.log.push('LEVEL ' + LV.def.id + ' lives=' + RUN.lives)`); if (process.env.SHOTS) shot(lv + '_start'); }
      lvFrames++;
      const x = R('PL.x | 0'); if (R('!!(ARENA && LV.lock !== null)')) { stall = 0; if (++arenaT > 15000) { R(`DBG.log.push('STALLED in boss fight ' + (BOSS ? BOSS.name + ' hp=' + BOSS.hp : '?'))`); shot(lv + '_bossstall'); break; } } else arenaT = 0; if (x > lastX + 16) { lastX = x; stall = 0; } else if (++stall > 9000) { R(`DBG.log.push('STALLED ' + LV.def.id + ' x=' + (PL.x / 16 | 0) + ' y=' + (PL.y / 16 | 0))`); console.log('stall shot', shot(lv + '_stall')); break; }
      if(R('!!LV.def.mapDoors')) {
        plan=null;
        const chosen=JSON.parse(R('JSON.stringify(LV.def.mapDoors)')).find(d=>!R('RUN.x.zones & '+(1<<d.z)) || !secretsPlayed.has(d.z));
        const tx=chosen?chosen.x*16+10:R('ENTS.find(e=>e.kind==="goal").x');
        const dx=tx-R('PL.x');
        if(Math.abs(dx)>4)k[dx>0?'right':'left']=1;else k.up=1;
      }
      else if (lv==='sm20s' && !R('RUN.x.bunny')) {
        plan=null;const dx=30*16+3-R('PL.x');
        if(Math.abs(dx)>3)k[dx>0?'right':'left']=1;else k.b=!R('PL.on') || F%2===0;
      }
      else if (R('!!(BOSS && !BOSS.dying)')) {
        if (process.env.ASSIST === '1' && R('(RUN.nerf[LV.def.id] || 0) >= 2 && !DBG.assist')) R(`DBG.assist = 1; DBG.log.push('BOT ASSIST: invulnerable for ' + BOSS.name); if (!ouch.W2) { const _o2 = ouch; ouch = (n, w, s) => { if (!BOSS || !DBG.assist) _o2(n, w, s); }; ouch.W2 = 1; };`);
        k = bossKeys(); plan = null; }
      else if (R('!!DBG.assist && !ARENA')) { R('DBG.assist = 0'); }
      else if (R('!!(ARENA && LV.lock)')) { k = {}; plan = null; } // waiting for the boss to arrive
      else if (R('!!ARENA && !BOSS && LV.lock === null && ENTS.find(e=>e.kind==="goal").x < PL.x')) { // some cleared arenas have their exit behind the player
        plan = null;
        const gx = R('ENTS.find(e=>e.kind==="goal").x');
        k = { [gx > R('PL.x') ? 'right' : 'left']:1 };
      }
      else if (R('!!RULES.smb2 && PL.carry!=="dreamkey" && (ENTS.some(e=>e.kind==="dream" && !e.dead && Math.abs(e.x-PL.x)<500) || Object.entries(LV.def.items||{}).some(([p,it])=>{const[x,y]=p.split(",").map(Number);return it==="dream" && LV.g[y][x]==="?" && Math.abs(x*16-PL.x)<180;}))')) {
        plan=null;
        const tx=R('ENTS.find(e=>e.kind==="dream" && !e.dead)?.x ?? Object.entries(LV.def.items).find(([p,it])=>{const[x,y]=p.split(",").map(Number);return it==="dream" && LV.g[y][x]==="?";})[0].split(",")[0]*16+3');
        const dx=tx-R('PL.x');
        if(Math.abs(dx)>3) k[dx>0?'right':'left']=1;
        else k.b=R('!PL.on') || F%2===0;
        const key=JSON.parse(R('JSON.stringify(ENTS.find(e=>e.kind==="dream" && !e.dead) || null)'));
        if(key && R('PL.y')>key.y+16){if(R('PL.on') && R('PL.x')>key.x-28)k={left:1};else k={right:1,b:1};}
        if(key && !R('PL.on'))k.b=1;
        if(R('!!PL.carry') && F%6===0)k.a=1;
        k=overlay(k,[]);
      }
      else if (!plan && !preciseStages.has(lv) && R('!swimming() && (RULES.speed && RUN.camp !== "son1" && !["sanctuary","cdspeed","metro","hillt","mvv","ooz","wilee","sky"].includes(LV.def.theme) && !(RUN.camp === "son2" && LV.def.theme === "casino") || !RULES.speed && !RULES.vania && !RULES.mx && !RULES.mega && !ENTS.some(e=>e.kind==="lift") && !LV.def.map)')) {
        const s = JSON.parse(R(`JSON.stringify({on:PL.on, vx:PL.vx, face:PL.face, bong:!!BONG,
          obstacle:boxHit(PL.x+PL.w+10,PL.y,12,PL.h-2,solidAt),
          high: solidAt(Math.floor((PL.x+PL.w+10)/TS),Math.floor((PL.y-48)/TS)),
          bumper: ENTS.some(e=>e.kind==='bumper' && e.x>PL.x && e.x-PL.x<40 && Math.abs(e.y-PL.y-10)<32),
          foe: ENTS.some(e=>e.foe && !e.dead && !e.spiky && e.x>PL.x && e.x-PL.x<90 && Math.abs(e.y-PL.y)<28),
          char:PL.char, jumped:PL.jumped, sprung:PL.sprung, glide:PL.glide, fly:PL.fly,
          climb:PL.climb, spin:!!RULES.spindash, rock:tileAt(Math.floor((PL.x+PL.w+12)/TS),Math.floor((PL.y+PL.h-4)/TS))==='Z',
          gap: !solidAt(Math.floor((PL.x+PL.w+12)/TS),Math.floor((PL.y+PL.h+2)/TS)) && tileAt(Math.floor((PL.x+PL.w+12)/TS),Math.floor((PL.y+PL.h+2)/TS)) !== '=',
          spike: tileAt(Math.floor((PL.x+PL.w+20)/TS),Math.floor((PL.y+PL.h)/TS)) === '^'})`));
        k = {right:1, b:!s.on};
        const px = R('PL.x'); blocked = Math.abs(px-previousX)<.1 ? blocked+1 : 0; previousX=px;
        if (blocked>90) { k = {}; if (s.on) { plan=makePlan(); seg=0; fi=0; blocked=0; } }
        if (s.on && s.obstacle && s.high && Math.abs(s.vx)<.5) { plan = makePlan(); seg = 0; fi = 0; }
        if (blocked<=90 && s.on && (s.obstacle || s.gap || s.spike || s.bumper)) k.b = F % 2 === 0;
        if (s.on && s.foe && Math.abs(s.vx)>1.5 && !s.gap && !s.obstacle && !s.spike) k.down = 1;
        if (!s.on && s.jumped && !s.sprung && (s.char==='knux' && !s.glide || s.char==='tales' && !s.fly)) k.b = F % 8 > 1;
        if (s.rock && s.spin) k = {right:1,down:F%16<8,b:s.on && F%16<8 && F%2===0};
        if (s.climb) k = {up:1};
        k = overlay(k, []);
      }
      else if (R('LV.def.water !== undefined && swimming() && !BOSS')) {
        plan = null;
        const gx = R('LV.def.boss && !ARENA ? LV.def.boss.at * 16 + 60 : ENTS.find(e => e.kind === "goal").x');
        const w = JSON.parse(R(`JSON.stringify(swimNext(${gx}))`) || 'null');
        if (w) { const p = JSON.parse(R('JSON.stringify([PL.x + 5, PL.y + 8])'));
          if (Math.abs(w.x - p[0]) > 3) k[w.x > p[0] ? 'right' : 'left'] = 1;
          const fishy = R('ENTS.some(e => e.foe && !e.dead && e.y < PL.y && Math.abs(e.x + e.w / 2 - PL.x - 5 - PL.face * 16) < 40)'); // something on the ledge: tread water until it moves
          if (w.y < p[1] - 4 && (F % 12) === 0) k.b = 1;
          if (fishy) { k = { b: F % 20 === 0 }; if (w.y > p[1] + 6) k = { down: 1 }; } /* tread: keep tapping, never sink into a gap */ else if (w.y > p[1] + 6) k.down = 1;
          if (w.vent && Math.abs(w.x - p[0]) < 8) k = { down: 1 };
          k = overlay(k, []); }
      }
      else if (R('!!(RULES.puff && !PL.on && (PL.hurt > 80 || PL.puff && !' + !!plan + '))')) { // CARLBY: knocked about in the air, no plan: flap for the exit
        plan = null; const gx = R('LV.def.boss && !ARENA ? LV.def.boss.at * 16 + 60 : ENTS.find(e => e.kind === "goal").x');
        k = { [gx > R('PL.x') ? 'right' : 'left']: 1 }; if (F % 10 === 0 && R('PL.y > 48')) k.b = 1;
      }
      else {
        if (!plan) { const lk = liveKey(); if (lk) { plan = makePlan(); seg = 0; fi = 0; if (!plan) { console.log('no route shot', shot(lv + '_noroute')); break; } } }
        if (plan) {
          const S = plan.segs[seg];
          k = S.frames[fi++] || {};
          k = overlay(k, S.frames.slice(fi, fi + 20));
          if (fi >= S.frames.length) {
            const lk = liveKey();
            if (S.end !== 'GOAL' && lk !== S.end) { plan = null; }
            else { seg++; fi = 0; if (seg >= plan.segs.length) plan = null; }
          }
        }
      }
    }
    setKeys(k); F++;
    T += 16.7; R(`loop(${T})`); for (let j = 0; j < 2; j++) await new Promise(r => setImmediate(r));
    if (process.env.SHOTS && f % 900 === 0 && sc !== 'menu') shot(R('LV ? LV.def.id : "x"'));
    if (process.env.BOSSSHOTS && f % 30 === 0 && R('!!BOSS') && shotN < 40) shot('boss');
    if (R('typeof DBG.done') !== 'undefined') break;
    if (R(`XMETA.clears`) > 0) { console.log('GAME CLEARED at frame', f); break; }
    if (f % 1000 === 0) console.log('frame', f, Math.round(process.uptime()) + 's', R(`scene === worldScene ? LV.def.id + ' x=' + (PL.x / 16 | 0) + ' lives=' + RUN.lives : 'menu'`), 'replans', replans);
  }
  if (lastLv) stats[lastLv].frames = lvFrames;
  console.log(R(`DBG.log.join('\\n')`));
  const events = JSON.parse(R('JSON.stringify(DBG.log)'));
  for (const event of events) if (event.startsWith('DIED ')) { const id=event.split(' ')[1]; if(stats[id]) stats[id].deaths++; }
  console.log('words', R('RUN.words'), 'bux', R('RUN.bux'), 'deaths', events.filter(e=>e.startsWith('DIED ')).length, 'replans', replans, 'errors', errs.length ? errs.slice(0, 5) : 'none');
  console.log(JSON.stringify(stats));
  const cleared = process.env.CART ? R(`!!XMETA.carts[${JSON.stringify(process.env.CART)}] && !!DBG.done`) : R('XMETA.clears > 0');
  console.log(cleared && !errs.length ? 'PLAYTHROUGH PASS' : 'PLAYTHROUGH INCOMPLETE');
  if(!cleared)console.log(R('JSON.stringify({world:scene===worldScene,update:scene.update&&scene.update.toString().slice(0,90),card:CARD&&CARD.lines,shooter:scene.__sml&&{t:scene.__sml.t,hp:scene.__sml.hp,over:scene.__sml.over,dist:scene.__sml.dist},waiters:waiters.length})')); 
  if (!cleared) console.log(R('JSON.stringify({stage:LV.def.id,x:PL.x,y:PL.y,vx:PL.vx,vy:PL.vy,on:PL.on,climb:PL.climb,roll:PL.roll,crouch:PL.crouch,boss:BOSS&&{name:BOSS.name,hp:BOSS.hp,st:BOSS.st},hurt:PL.hurt,cut:CUT,lock:LV.lock,done:LV.done,goal:ENTS.find(e=>e.kind==="goal")})'));
  if (!cleared || errs.length) process.exitCode = 1;
})().catch(e => { console.log('ERR', e); process.exitCode = 1; });
