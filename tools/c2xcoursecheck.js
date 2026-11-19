// Real player-physics traversal, without foes or closed boss arenas. This is not a combat playtest.
const { load, G } = require('./c2xvm');
const BFS = require('./c2xbfs');
const ctx = load();
G.R(ctx, BFS);
const ids = process.argv.slice(2);
const stages = ids.length ? ids : JSON.parse(G.R(ctx, `JSON.stringify(LEVELS.filter(l =>
  ${process.env.CART ? 'l.camp === '+JSON.stringify(process.env.CART) : "l.camp === 'smb3' || l.id.startsWith('sx') || l.camp === 'smw2'"}).map(l => l.id))`));
let failed = 0;
for (const id of stages) {
  const t = Date.now();
  const result = JSON.parse(G.R(ctx, `JSON.stringify((() => {
    const d = LEVELS.find(l => l.id === ${JSON.stringify(id)});
    RUN.got = {}; RUN.x = {}; RUN.char = ${JSON.stringify(process.env.CHAR || 'carl')}; RUN.camp = d.camp;
    RUN.bux = 0; RUN.nerf = {}; RUN.deaths = 0;
    loadLevel(d); LV.finish = () => {}; LV.def.timer = 0;
    ENTS = ENTS.filter(e => !e.foe); scene = worldScene; CUT = 0;
    PL.hurt = 0; PL.hp = 3;
    for (let f = 0; f < 30; f++) { for (const k of ["up", "down", "left", "right", "a", "b", "c", "start"]) held[k] = pressed[k] = 0; frame++; playerUpdate(); }
    const goal = ENTS.find(e => e.kind === 'goal');
    let nodes = 0, sims = 0, frames = 0;
    for (let i = 0; i < 40; i++) {
      const start = [Math.round(PL.x / 16), Math.round(PL.y / 16)];
      const target = PL.x + 256 < goal.x - 30 ? { x: PL.x + 256 } : 'goal';
      const p = planRoute({ goal: target, maxSims: 16000 });
      nodes += p.nodes; sims += p.sims;
      frames += (p.segs || []).reduce((n, s) => n + s.frames.length, 0);
      if (!p.found || target === 'goal') return { found: p.found, nodes, sims, frames, start, target };
    }
    return { found: false, nodes, sims, frames };
  })())`));
  if (!result.found) failed++;
  console.log(`${result.found ? 'PASS' : 'FAIL'} ${id} ${JSON.stringify(result)} ${(Date.now() - t) / 1000}s`);
}
console.log(failed ? `${failed} TRAVERSALS FAILED` : `ALL ${stages.length} TRAVERSALS PASS`);
process.exitCode = failed ? 1 : 0;

