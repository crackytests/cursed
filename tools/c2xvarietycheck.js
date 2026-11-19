// Terrain audit: ignores pickups/enemies so a reskin cannot count as a new course.
// CD eras intentionally share space; compare their present-day courses separately.
const { load, G } = require('./c2xvm');
const fs = require('fs');
const assert = require('assert');
const ctx = load();
const data = JSON.parse(G.R(ctx, `JSON.stringify(CATALOG.map(c => ({
  id: c.id, ready: !!c.ready, stages: LEVELS.filter(l => l.camp === c.id).map(l => {
    RUN.char = 'carl'; RUN.camp = c.id; RUN.x = {};
    const b = l.build();
    return { id: l.id, name: l.name, kind: l.kind, era: l.era,
      missingRewards: Object.keys(l.items || {}).filter(k => { const [x,y] = k.split(',').map(Number); return !b.g[y] || !['M','?'].includes(b.g[y][x]); }),
      terrain: b.g.map(r => r.map(t => SOLID.includes(t) || '=D'.includes(t) ? t : '.').join('')),
      w: b.w, h: b.h, water: l.water, boss: l.boss && l.boss.id };
  })
})))`));
assert.equal(data.length, 30);
assert(data.every(c => !c.ready || c.stages.length));
assert(data.every(c => c.stages.every(s => !s.missingRewards.length)), 'a reward map points to an empty cell');
for (const id of ['smb', 'smb3', 'sml2', 'smw', 'smw2']) {
  const stages = data.find(c => c.id === id).stages;
  assert.equal(new Set(stages.map(s => JSON.stringify([s.w, s.h, s.water, s.terrain]))).size, stages.length,
    id + ': repeated terrain; inspect the courses before publishing');
}
G.R(ctx, `for (const c of CATALOG.filter(c => c.ready)) for (const char of c.chars || ['carl'])
  for (const em of [0, 127]) cartStages(c, { char, x: { em } });`);
assert(G.R(ctx, `(() => {
  try { cartStages({ id: 'smb', order: () => ['missing'] }, {}); return false; } catch(e) { return /Unknown stage/.test(e.message); }
})()`), 'invalid routes must fail rather than silently skip a stage');
assert(G.R(ctx, `(() => {
  const c = CATALOG.find(c => c.id === 'sml2'), r = { x: { zone: 1 } };
  return c.order(r).includes('sm215') && c.next(r, 'sm214') === 'sm215' && !r.x.coins &&
    c.next(r, 'sm215') === 'sm2map' && r.x.coins === 2;
})()`), 'Space coin must follow its guardian, not the preceding course');
assert(G.R(ctx, `LEVELS.filter(l => /^s32[1-7]$/.test(l.id)).every(l => l.water === 7) &&
  LEVELS.filter(l => /^s35[1-7]$/.test(l.id)).every(l => l.rules.ice)`), 'water and ice worlds must change movement');
assert(G.R(ctx, `(() => {
  RUN.x = {}; RUN.camp = 'son1'; loadLevel(LEVELS.find(l => l.id === 'son1sy2'));
  const m = ENTS.find(e => e.kind === 'monitor' && e.item === '+');
  if (!m) return false; m.onDie(m);
  return PL.shield === '+' && BUBBLES.every(b => b.s !== 'UNDEFINED');
})()`), 'ordinary shield monitor must award a shield and a valid cue');
const groups = new Map();
for (const c of data) for (const s of c.stages) {
  if (c.id === 'soncd' && /[pgb]$/.test(s.id)) continue;
  const key = JSON.stringify([s.w, s.h, s.water, s.terrain]);
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(c.id + '/' + s.id);
}
const duplicates = [...groups.values()].filter(g => g.length > 1);
for (const c of data) {
  const stages = c.stages.filter(s => c.id !== 'soncd' || !/[pgb]$/.test(s.id));
  const unique = new Set(stages.map(s => JSON.stringify([s.w, s.h, s.water, s.terrain]))).size;
  console.log(`${c.id.padEnd(11)} ${c.ready ? 'SHELF' : 'PLANNED'} ${String(c.stages.length).padStart(3)} stages; ${unique}/${stages.length} terrain layouts`);
}
console.log('\nExact terrain reuse (CD timeline variants excluded):');
duplicates.forEach(g => console.log(g.join(', ')));
console.log(`\n${data.filter(c => c.ready).length}/30 playable; ${duplicates.length} repeated terrain groups.`);
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify({ carts: data, duplicates }, null, 2));
