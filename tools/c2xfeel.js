// Movement-feel harness: drives the real playerUpdate() on a flat floor and checks each family's numbers.
// node tools/c2xfeel.js [cart ...]   (default: every family's representative cart). Targets: C2X_FEEL_AUDIT.md §3.
const { load, G } = require('./c2xvm');

// SMB1 physics (px/frame @60Hz): walk max 1.5625, run max 2.5625, walk accel .037, run accel .055,
// release decel .05, skid .1016; standing jump ~4 tiles, full-run jump ~5 tiles.
const PLUMB = {
  walkTop: [1.45, 1.7], runTop: [2.4, 2.7], walkFrames: [30, 55], stopPx: [40, 90], skidFrames: [18, 32],
  standJump: [3.6, 4.4], runJump: [4.6, 5.4],
};
// MM1: walk 1.375 constant, stops dead, grav .25; jump raised to 5.3 (3.2 tiles) so 3-tile walls clear; A is the buster, not a run button
const ROBOT = { walkTop: [1.3, 1.45], runTop: [1.3, 1.45], walkFrames: [1, 2], stopPx: [0, 1.5], skidFrames: [1, 2], standJump: [3.1, 3.4], runJump: [3.1, 3.4] };
const TARGETS = { mega: ROBOT, mx: Object.assign({}, ROBOT, { walkTop: [1.45, 1.55], runTop: [1.45, 1.55], standJump: [3.4, 3.8], runJump: [3.4, 3.8] }), smb: PLUMB, smb3: PLUMB, smw: PLUMB, smb2: Object.assign({}, PLUMB, { walkTop: PLUMB.runTop, walkFrames: [40, 60] }), sml2: PLUMB, sml: PLUMB }; // smb2 always runs: A carries

function measure(ctx, cart) {
  const r = s => G.R(ctx, s);
  r(`present=()=>{}; worldScene.draw=()=>{}; RUN.camp='${cart}'; RUN.x={}; RUN.nerf={};
    const base = LEVELS.find(l => l.camp === '${cart}');
    loadLevel(Object.assign({}, base, { id: 'feel', water: undefined, boss: null, board: 0, timer: 0,
      build: () => { const b = LB(400); b.ground(0, 399); b.put(3, 11, '@'); return b; } }));
    scene = worldScene; CUT = 0; ENTS = []; LV.def.timer = 0; quipCD = 1e9;
    globalThis.FEEL = (keys, n) => { const out = []; for (let i = 0; i < n; i++) {
      for (const k of ['left','right','a','b','c','up','down']) { const h = !!keys[k]; pressed[k] = h && !held[k]; held[k] = h; }
      frame++; quipCD = 1e9; PL.hurt = 0; playerUpdate(); BONG = null; out.push({ x: PL.x, y: PL.y, vx: PL.vx, on: PL.on }); } return out; };
    globalThis.RESET = () => { PL.x = PL.cx; PL.y = PL.cy; respawnState(); PL.hurt = 0; FEEL({}, 4); };`);
  const run = (keys, n) => JSON.parse(r(`JSON.stringify(FEEL(${JSON.stringify(keys)}, ${n}))`));
  const reset = () => r('RESET()');
  const top = tr => Math.max(...tr.map(s => Math.abs(s.vx)));
  const m = {};
  reset(); let t = run({ right: 1 }, 180); m.walkTop = top(t); m.walkFrames = t.findIndex(s => s.vx >= m.walkTop * .97) + 1;
  reset(); t = run({ right: 1, a: 1 }, 240); m.runTop = top(t);
  const atRun = () => { reset(); run({ right: 1, a: 1 }, 200); };
  atRun(); let x0 = r('PL.x'); t = run({}, 200); m.stopPx = t[t.findIndex(s => Math.abs(s.vx) < .05)].x - x0;
  atRun(); t = run({ left: 1, a: 1 }, 120); m.skidFrames = t.findIndex(s => s.vx <= 0) + 1;
  const floorY = (reset(), r('PL.y'));
  t = run({ b: 1 }, 120); m.standJump = (floorY - Math.min(...t.map(s => s.y))) / 16;
  atRun(); t = run({ right: 1, a: 1, b: 1 }, 120); m.runJump = (floorY - Math.min(...t.map(s => s.y))) / 16;
  for (const k in m) m[k] = Math.round(m[k] * 100) / 100;
  return m;
}

const carts = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TARGETS);
let fails = 0;
for (const cart of carts) {
  const want = TARGETS[cart]; if (!want) { console.log(`${cart}: no feel targets yet`); continue; }
  const got = measure(load(), cart);
  for (const k in want) {
    const [lo, hi] = want[k], v = got[k], ok = v >= lo && v <= hi; if (!ok) fails++;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${cart.padEnd(5)} ${k.padEnd(11)} ${String(v).padStart(6)}  want ${lo}..${hi}`);
  }
}
console.log(fails ? `${fails} feel checks off target` : 'ALL FEEL CHECKS PASS');
process.exitCode = fails ? 1 : 0;
