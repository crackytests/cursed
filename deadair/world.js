'use strict';
// ===== DEAD AIR: the province. Terrain, regions, locations, town layouts, interiors, dungeons. Pure, deterministic =====
const WORLD_SEED = 'BASIN-1996';
const STATE_POLY = [[.02, .01], [.98, .01], [.98, .8], [.9, .84], [.84, .9], [.76, .99], [.02, .4]];
const LAKES = [{ n: 'Pyramid Lake', x: .15, y: .16, r: .045 }, { n: 'Lake Tahoe', x: .045, y: .33, r: .03 }, { n: 'Walker Lake', x: .25, y: .4, r: .022 }, { n: 'Lake Mead', x: .88, y: .8, r: .04 }];
function inPoly(x, y, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }

let W = null; // the generated world
function genWorld() {
  if (W) return W;
  const N = MAP_W * MAP_H, land = new Uint8Array(N), water = new Uint8Array(N), elev = new Float32Array(N), reg = new Int8Array(N).fill(-1), locAt = new Int16Array(N).fill(-1);
  for (let j = 0; j < MAP_H; j++) for (let i = 0; i < MAP_W; i++) {
    const k = j * MAP_W + i, nx = (i + .5) / MAP_W, ny = (j + .5) / MAP_H;
    land[k] = inPoly(nx, ny, STATE_POLY) ? 1 : 0;
    // basin and range: north-south ridges, warped
    const warp = fbm(nx * 3, ny * 3, 11) * 4, ridge = Math.pow(Math.abs(Math.sin(i * .38 + warp + ny * 2)), 4);
    let e = .18 + ridge * .45 + fbm(nx * 6, ny * 6, 23) * .35;
    for (const L of LAKES) { const d = Math.hypot((nx - L.x) * MAP_W / MAP_H, ny - L.y); if (d < L.r) { water[k] = 1; e = -.12; } else if (d < L.r + .02) e = Math.min(e, .06 + (d - L.r) * 6); }
    if (!land[k]) e = 1.4;
    elev[k] = e;
    if (land[k]) { let best = 1e9; REGIONS.forEach((R, ri) => { const d = Math.hypot((nx - R.x) * MAP_W / MAP_H * 1.0, ny - R.y) + fbm(nx * 9, ny * 9, ri + 40) * .05; if (d < best) { best = d; reg[k] = ri; } }); }
  }
  W = { land, water, elev, reg, locAt, locs: [], byReg: REGIONS.map(() => []) };
  placeLocations(W);
  buildRoads(W);
  placeOddities(W);
  return W;
}
const cellIdx = (i, j) => (i < 0 || j < 0 || i >= MAP_W || j >= MAP_H) ? -1 : j * MAP_W + i;
const cellH = k => k < 0 ? 360 : W.elev[k] * 230 - 14;

function placeLocations(W) {
  const r = rngFor(WORLD_SEED, 'locs'), L = W.locs;
  const free = (i, j, gap) => { for (let b = -gap; b <= gap; b++) for (let a = -gap; a <= gap; a++) { const k = cellIdx(i + a, j + b); if (k >= 0 && W.locAt[k] >= 0) return false; } return true; };
  const ok = k => k >= 0 && W.land[k] && !W.water[k] && W.elev[k] < .75;
  // land must be fully walkable around the site
  const okArea = (i, j) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!ok(cellIdx(i + a, j + b))) return false; return true; };
  function add(o) { o.id = L.length; o.seed = hash32(WORLD_SEED + o.n + o.id); L.push(o); W.locAt[cellIdx(o.cx, o.cy)] = o.id; W.byReg[o.reg].push(o.id); return o; }
  const usedNames = new Set(['The Hull', 'Old Facility 12', 'The Stockroom Beneath', 'Crypt of the First Arrangement', 'Kyle Canyon Relay', 'Rhyolite Deep']);
  const placeName = () => { for (let t = 0; t < 50; t++) { const n = r.pick(NAMES.pre) + r.pick(NAMES.suf); if (!usedNames.has(n)) { usedNames.add(n); return n; } } return 'Nowhere ' + L.length; };
  function spot(ri, near, gap, tries = 400) {
    const R = REGIONS[ri];
    for (let t = 0; t < tries; t++) {
      const spread = near ? 2 + t / 40 : 14;
      const i = Math.round(R.x * MAP_W + (r() * 2 - 1) * spread), j = Math.round(R.y * MAP_H + (r() * 2 - 1) * spread), k = cellIdx(i, j);
      if (k < 0 || W.reg[k] !== ri || !ok(k) || !free(i, j, gap)) continue;
      if (near && !okArea(i, j)) continue;
      return [i, j];
    }
    return null;
  }
  // capitals first so they sit on their seed points
  REGIONS.forEach((R, ri) => { usedNames.add(R.n); const s = spot(ri, true, 3); if (s) add({ n: R.n, kind: R.id === 'rhyolite' ? 'village' : 'city', capital: 1, reg: ri, cx: s[0], cy: s[1] }); });
  REGIONS.forEach((R, ri) => {
    for (let n = r.irange(2, 3); n > 0; n--) { const s = spot(ri, false, 3); if (s) add({ n: placeName(), kind: 'town', reg: ri, cx: s[0], cy: s[1] }); }
    for (let n = r.irange(3, 5); n > 0; n--) { const s = spot(ri, false, 2); if (s) add({ n: placeName(), kind: 'village', reg: ri, cx: s[0], cy: s[1] }); }
    for (let n = r.irange(6, 9); n > 0; n--) {
      const s = spot(ri, false, 1); if (!s) continue;
      const theme = r.pick(['cave', 'mine', 'crypt', 'keep', 'lab', 'studio']);
      let nm = r.pick(NAMES.dun).replace('{P}', r.pick(NAMES.pre)).replace('{L}', r.pick(NAMES.last)).replace('{F}', r.pick(NAMES.first)).replace('{N}', String(r.irange(2, 99))).replace('{A}', 'ABCDEFGH'[r.int(8)]);
      for (let k = 2; usedNames.has(nm); k++) nm = nm.replace(/ [IVX]+$/, '') + ' ' + ['', '', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][Math.min(k, 10)]; usedNames.add(nm);
      add({ n: nm, kind: 'dungeon', theme, size: r.pick(['s', 's', 'm', 'm', 'l']), reg: ri, cx: s[0], cy: s[1] });
    }
  });
  // main quest sites: fixed names, fixed themes
  const MQ = [['pyramid', 'The Hull', 'cave', 's', 'hull'], ['goldfield', 'Old Facility 12', 'lab', 'm', 'facility'], ['vegas', 'The Stockroom Beneath', 'keep', 'm', 'stockroom'],
    ['elko', 'Crypt of the First Arrangement', 'crypt', 'm', 'arrangement'], ['charleston', 'Kyle Canyon Relay', 'studio', 'm', 'relay'], ['rhyolite', 'Rhyolite Deep', 'lab', 'l', 'deep']];
  for (const [rid, n, theme, size, mq] of MQ) {
    const ri = REGIONS.findIndex(R => R.id === rid); const s = spot(ri, false, 1, 2000) || spot(ri, true, 0, 2000);
    add({ n, kind: 'dungeon', theme, size, reg: ri, cx: s[0], cy: s[1], mq });
  }
  for (const o of L) {
    o.h = Math.max(2, cellH(cellIdx(o.cx, o.cy)));
    o.flat = o.kind === 'city' ? 96 : o.kind === 'town' ? 72 : o.kind === 'village' ? 56 : 18;
  }
}
// ---------- highways: straight two-lane roads between settlements (MST + capital links), like the real thing ----------
function buildRoads(W) {
  const nodes = W.locs.filter(l => l.kind !== 'dungeon'), inT = new Set([nodes[0].id]), edges = [];
  const d = (a, b) => Math.hypot(a.cx - b.cx, a.cy - b.cy);
  const ok = (A, B) => { const n = Math.ceil(d(A, B) * 3); for (let i = 1; i < n; i++) { const k = cellIdx(Math.floor(A.cx + .5 + (B.cx - A.cx) * i / n), Math.floor(A.cy + .5 + (B.cy - A.cy) * i / n)); if (k < 0 || !W.land[k] || W.water[k]) return false; } return true; };
  while (inT.size < nodes.length) {
    let best = null;
    for (const a of nodes) if (inT.has(a.id)) for (const b of nodes) if (!inT.has(b.id)) { const dd = d(a, b) * (ok(a, b) ? 1 : 3); if (!best || dd < best.d) best = { a, b, d: dd }; }
    inT.add(best.b.id); if (ok(best.a, best.b)) edges.push([best.a, best.b]);
  }
  const caps = nodes.filter(l => l.capital);
  for (const a of caps) for (const b of caps.filter(b => b !== a).sort((x, y) => d(a, x) - d(a, y)).slice(0, 2)) if (a.id < b.id && ok(a, b) && !edges.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) edges.push([a, b]);
  W.roads = edges.map(([A, B]) => ({ a: A.id, b: B.id, ax: (A.cx + .5) * CELL, az: (A.cy + .5) * CELL, bx: (B.cx + .5) * CELL, bz: (B.cy + .5) * CELL }));
  W.roadCell = new Map();
  W.roads.forEach((R, i) => { const L = Math.hypot(R.bx - R.ax, R.bz - R.az), n = Math.ceil(L / 32); for (let j = 0; j <= n; j++) { for (const [ox, oz] of [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]]) { const key = Math.floor((R.ax + (R.bx - R.ax) * j / n + ox) / CELL) + ',' + Math.floor((R.az + (R.bz - R.az) * j / n + oz) / CELL); const a = W.roadCell.get(key) || []; if (!a.includes(i)) a.push(i); W.roadCell.set(key, a); } } });
}
const roadsIn = (ci, cj) => (W.roadCell.get(ci + ',' + cj) || []).map(i => W.roads[i]);
function roadDist(x, z) { let best = 1e9; for (const R of roadsIn(Math.floor(x / CELL), Math.floor(z / CELL))) { const dx = R.bx - R.ax, dz = R.bz - R.az, t = clamp(((x - R.ax) * dx + (z - R.az) * dz) / (dx * dx + dz * dz), 0, 1); best = Math.min(best, Math.hypot(x - R.ax - dx * t, z - R.az - dz * t)); } return best; }
// two roadside oddities: a Caterpillar on a mushroom, and a diner where it is always teatime
function placeOddities(W) {
  for (const [rid, odd, n] of [['tonopah', 'caterpillar', "The Caterpillar's Mushroom"], ['goldfield', 'diner', 'The Never-Closes Diner']]) {
    const ri = REGIONS.findIndex(R => R.id === rid);
    const roads = W.roads.filter(R => W.locs[R.a].reg === ri || W.locs[R.b].reg === ri);
    let done = false;
    for (const road of roads) { for (let t = .25; t < .8 && !done; t += .05) {
      const x = road.ax + (road.bx - road.ax) * t, z = road.az + (road.bz - road.az) * t, L = Math.hypot(road.bx - road.ax, road.bz - road.az);
      const px = x - (road.bz - road.az) / L * 60, pz = z + (road.bx - road.ax) / L * 60, ci = Math.floor(px / CELL), cj = Math.floor(pz / CELL), k = cellIdx(ci, cj);
      if (k < 0 || !W.land[k] || W.water[k] || W.locAt[k] >= 0) continue;
      let clash = false; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const kk = cellIdx(ci + a, cj + b); if (kk >= 0 && W.locAt[kk] >= 0) clash = true; } if (clash) continue;
      const o = { n, kind: 'oddity', odd, reg: W.reg[k] >= 0 ? W.reg[k] : ri, cx: ci, cy: cj, id: W.locs.length }; o.seed = hash32(WORLD_SEED + n);
      W.locs.push(o); W.locAt[k] = o.id; W.byReg[o.reg].push(o.id); o.h = Math.max(2, cellH(k)); o.flat = 40; done = true;
    } if (done) break; }
  }
}
const locBy = mq => W.locs.find(l => l.mq === mq);
const capitalOf = rid => W.locs.find(l => l.capital && REGIONS[l.reg].id === rid);

// ---------- terrain ----------
function baseHeight(x, z) {
  const fx = x / CELL - .5, fz = z / CELL - .5, i = Math.floor(fx), j = Math.floor(fz), u = smooth(fx - i), v = smooth(fz - j);
  const a = cellH(cellIdx(i, j)), b = cellH(cellIdx(i + 1, j)), c = cellH(cellIdx(i, j + 1)), d = cellH(cellIdx(i + 1, j + 1));
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}
function heightAt(x, z) {
  let h = baseHeight(x, z) + (fbm(x / 70, z / 70, 5, 3) - .5) * 14 + (vnoise(x / 14, z / 14, 9) - .5) * 1.6;
  const ci = Math.floor(x / CELL), cj = Math.floor(z / CELL);
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const k = cellIdx(ci + a, cj + b); if (k < 0 || W.locAt[k] < 0) continue;
    const o = W.locs[W.locAt[k]], d = Math.hypot(x - (o.cx + .5) * CELL, z - (o.cy + .5) * CELL);
    if (d < o.flat + 60) { const t = smooth(clamp((d - o.flat) / 60, 0, 1)); h = lerp(o.h, h, t); }
  }
  return h;
}
const cellOf = (x, z) => cellIdx(Math.floor(x / CELL), Math.floor(z / CELL));
const regionAt = (x, z) => { const k = cellOf(x, z); return k >= 0 && W.reg[k] >= 0 ? W.reg[k] : 0; };
const walkableCell = (x, z) => { const k = cellOf(x, z); return k >= 0 && W.land[k] === 1; };

// flora for one terrain cell: positions + kinds, skipping town footprints
function floraFor(ci, cj) {
  const k = cellIdx(ci, cj), out = []; if (k < 0 || !W.land[k]) return out;
  const cl = CLIMATE[REGIONS[W.reg[k]].cl], r = rngFor(WORLD_SEED, 'flora', ci, cj), n = 26 + r.int(30);
  const loc = W.locAt[k] >= 0 ? W.locs[W.locAt[k]] : null;
  for (let t = 0; t < n; t++) {
    const x = (ci + r()) * CELL, z = (cj + r()) * CELL, kind = r.pick(cl.flora);
    if (loc && Math.hypot(x - (loc.cx + .5) * CELL, z - (loc.cy + .5) * CELL) < loc.flat + 8) continue;
    if (roadDist(x, z) < 8) continue;
    const y = heightAt(x, z); if (y < .3 && kind !== 'reed' && kind !== 'tufa') continue;
    out.push({ x, z, y, kind, s: .8 + r() * .5 });
  }
  out.push(...townDecor(ci, cj));
  // the highway furniture: telephone poles, billboards, neon motel signs near town
  for (const R of roadsIn(ci, cj)) {
    const L = Math.hypot(R.bx - R.ax, R.bz - R.az), ux = (R.bx - R.ax) / L, uz = (R.bz - R.az) / L;
    for (let s = 0; s < L; s += 42) {
      const x = R.ax + ux * s - uz * 7, z = R.az + uz * s + ux * 7; if (Math.floor(x / CELL) !== ci || Math.floor(z / CELL) !== cj) continue;
      if (W.locs.some(o => o.kind !== 'dungeon' && Math.hypot(x - (o.cx + .5) * CELL, z - (o.cy + .5) * CELL) < o.flat + 6)) continue;
      const near = W.locs.some(o => (o.kind === 'city' || o.kind === 'town') && Math.hypot(x - (o.cx + .5) * CELL, z - (o.cy + .5) * CELL) < o.flat + 70);
      const rr = hash32(R.a + ':' + R.b + ':' + s) % 100;
      out.push({ x, z, y: heightAt(x, z), kind: 'pole', s: 1 });
      if (rr < (near ? 22 : 4)) { const bx = R.ax + ux * (s + 20) + uz * 13, bz = R.az + uz * (s + 20) - ux * 13; out.push({ x: bx, z: bz, y: heightAt(bx, bz), kind: near && rr % 2 ? 'motelsign' : 'billboard', s: 1 }); }
    }
  }
  return out;
}

// ---------- towns ----------
const LOT = 22;
const townCache = new Map();
function genTown(o) {
  if (townCache.has(o.id)) return townCache.get(o.id);
  const r = rngFor(WORLD_SEED, 'town', o.id), n = o.kind === 'city' ? 6 : o.kind === 'town' ? 4 : 3;
  const cx = (o.cx + .5) * CELL, cz = (o.cy + .5) * CELL, half = n * LOT / 2, R = REGIONS[o.reg];
  if (o.kind === 'oddity') { // one diner, or nothing but a mushroom
    const blds = o.odd === 'diner' ? [{ type: 'diner', x: cx, z: cz, w: 16, d: 10, h: 6, door: 2, roof: 0, i: 0, seed: hash32(o.seed + ':0'), owner: 'The Haberdasher', n: o.n, quality: 3 }] : [];
    blds.forEach(B => { B.dx = B.x; B.dz = B.z + B.d / 2; });
    const t = { o, cx, cz, half: 12, blds, walls: null, cl: R.cl, style: 'alien', y: o.h, streets: [], squares: [], props: [], decor: [], entry: 2 }; townCache.set(o.id, t); return t;
  }
  const want = o.kind === 'city' ? ['temple', 'studio', 'bouncers', 'nightshift', 'tavern', 'tavern', 'general', 'armorer', 'weapons', 'alchemist', 'bank']
    : o.kind === 'town' ? ['temple', 'tavern', 'general', 'armorer', 'weapons', 'bank', r.chance(.5) ? 'studio' : 'bouncers', r.chance(.4) ? 'alchemist' : 'house']
    : ['tavern', 'general', r.chance(.5) ? 'temple' : 'house'];
  const plan = townPlan(o, r, half, want.length), blds = plan.blds, surname = () => r.pick(NAMES.last);
  let wi = 0;
  for (const B of blds) {
    if (B.type) continue; // the palace
    let type = wi < want.length ? want[wi++] : 'house';
    if (o.n === 'Rhyolite' && type !== 'house' && type !== 'tavern') type = 'house';
    B.type = type; B.h = ['temple', 'studio', 'bouncers', 'tavern'].includes(type) ? 8 + r.int(3) : 5 + r.int(3); B.roof = r.int(3);
  }
  for (let i = blds.length - 1; i >= 0; i--) if (!blds[i].type || (o.kind === 'village' && blds[i].type === 'house' && r.chance(.3))) blds.splice(i, 1);
  blds.forEach((B, i) => {
    B.i = i; B.seed = hash32(o.seed + ':' + i); const tpl = BUILDINGS[B.type];
    B.owner = r.pick(NAMES.first) + ' ' + surname();
    for (let t = 0; t < 12; t++) { B.n = r.pick(tpl.names).replace('{S}', B.owner.split(' ')[1]).replace('{T}', o.n).replace('{N}', String(10 + r.int(90))); if (!blds.some(b2 => b2 !== B && b2.n === B.n)) break; if (t > 2) B.owner = r.pick(NAMES.first) + ' ' + surname(); }
    if (blds.some(b2 => b2 !== B && b2.n === B.n)) B.n += ' (' + B.owner.split(' ')[0] + "'s)";
    B.quality = 1 + r.int(5); // 1..5 like the rusty-to-sparkling shop ratings
    B.dx = B.x + (B.door === 1 ? B.w / 2 : B.door === 3 ? -B.w / 2 : 0); B.dz = B.z + (B.door === 2 ? B.d / 2 : B.door === 0 ? -B.d / 2 : 0);
  });
  const t = { o, cx, cz, half, blds, walls: plan.walls, cl: R.cl, style: R.st, y: o.h, lay: plan.lay, streets: plan.streets, squares: plan.squares, props: plan.props, decor: plan.decor, entry: plan.entry, gate: plan.gate };
  townCache.set(o.id, t); return t;
}
// ---------- town plans: every settlement gets its own street plan ----------
// Layouts are built in a local frame (main axis along x), then turned a quarter-turn k times and moved to the town centre.
// Capitals are set by hand (REGIONS[].town); everyone else rolls a layout their region's style suits.
const LAYOUTS = { vegas: ['strip', 'strip', 'cross'], mining: ['main', 'main', 'scatter', 'cross'], ranch: ['main', 'ring', 'plaza'], lodge: ['shore', 'plaza', 'scatter'], alien: ['cross', 'ring', 'strip'], ghost: ['main'] };
const VILLAGE_LAYOUTS = { vegas: ['strip', 'ring'], mining: ['main', 'scatter'], ranch: ['ring', 'main'], lodge: ['shore', 'scatter'], alien: ['ring', 'cross'], ghost: ['main'] };
// landmarks the plain towns can roll, by style
const MARKS = { vegas: ['pylon', 'fountain', 'pylon'], mining: ['headframe', 'tank', 'well'], ranch: ['windmill', 'corral', 'tank', 'well'], lodge: ['gazebo', 'flagpole', 'well'], alien: ['saucer', 'dish', 'tank'], ghost: ['well'] };
const DECOR = { vegas: ['flamingo', 'neoncactus', 'slot', 'car'], mining: ['rock', 'bones', 'signpost', 'car'], ranch: ['cottonwood', 'signpost', 'car', 'sage'], lodge: ['pine', 'cottonwood', 'mushroom', 'pine'], alien: ['joshua', 'car', 'neoncactus', 'rock'], ghost: ['bones', 'rock', 'card'] };
// collision footprints of the landmarks (render.js draws them; w x d in metres, h for the map/minimap only)
const PROP = { fountain: [7, 7], statue: [4, 4], pylon: [2, 2], headframe: [7, 7], tank: [5, 5], well: [3, 3], windmill: [4, 4], corral: [12, 12], gazebo: [8, 8], flagpole: [1, 1], saucer: [5, 5], dish: [5, 5],
  obelisk: [3, 3], monolith: [2, 2], spire: [6, 6], clocktower: [5, 5], screen: [14, 2], stack: [4, 4], xmastree: [8, 8], padlock: [7, 4], ramp: [6, 14], pool: [12, 8], catsign: [3, 3], searchlight: [2, 2] };
function townPlan(o, r, H0, need) {
  const R = REGIONS[o.reg], spec = o.capital ? R.town || {} : {}, st = R.st, city = o.kind === 'city';
  const lay = spec.lay || r.pick(o.kind === 'village' ? VILLAGE_LAYOUTS[st] : LAYOUTS[st]), k = spec.rot ?? r.int(4);
  const H = H0 * (spec.lay ? 1 : .86 + r() * .14), big = t => t && t !== 'house';
  const sw = spec.sw || (lay === 'strip' ? 16 + r.int(4) : lay === 'main' ? 9 + r.int(4) : 8 + r.int(3)), scale = lay === 'strip' ? (city ? 1.3 : 1.1) : o.kind === 'village' ? .9 : 1;
  const L = [], streets = [], squares = [], props = [], spots = [];
  const box = (x, z, w, d) => [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
  const hit = (a, b, g = 0) => a[0] < b[2] + g && a[2] > b[0] - g && a[1] < b[3] + g && a[3] > b[1] - g;
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  function fits(b) {
    const A = box(b.x, b.z, b.w, b.d); if (A[0] < -H || A[2] > H || A[1] < -H || A[3] > H) return false;
    if (L.some(c => hit(A, box(c.x, c.z, c.w, c.d), 3))) return false;
    if (streets.concat(squares).some(s => hit(A, s, .5)) || props.some(p => hit(A, box(p.x, p.z, p.w, p.d), 2))) return false;
    const [nx, nz] = DIR[b.door], fx = b.x + nx * ((b.door % 2 ? b.w : b.d) / 2 + 2.5), fz = b.z + nz * ((b.door % 2 ? b.w : b.d) / 2 + 2.5), F = box(fx, fz, 3, 3); // the doorstep stays clear
    return !L.some(c => hit(F, box(c.x, c.z, c.w, c.d))) && !props.some(p => hit(F, box(p.x, p.z, p.w, p.d)));
  }
  const add = b => { if (!fits(b)) return false; L.push(b); return true; };
  const dims = () => { const n = L.filter(b => !b.type).length, isBig = n < 8 && (n % 2 === 0 || lay === 'strip'); return [(isBig ? 13 + r.int(4) : 9 + r.int(4)) * scale, (isBig ? 12 + r.int(3) : 9 + r.int(4)) * (lay === 'strip' ? 1.15 : 1)]; };
  // a row of fronts along one side of a street. axis 'x': street runs along x, its edge at z=edge, s=-1 builds on the north side
  function row(axis, a0, a1, edge, s, setback = 1.5) {
    for (let a = a0; a < a1;) {
      const [front, depth] = dims(); if (a + front > a1) break;
      const c = a + front / 2, off = edge + s * (setback + depth / 2);
      const b = axis === 'x' ? { x: c, z: off, w: front, d: depth, door: s < 0 ? 2 : 0 } : { x: off, z: c, w: depth, d: front, door: s < 0 ? 1 : 3 };
      a += add(b) ? front + 2 + r.int(4) : 4;
    }
  }
  const street = (x0, z0, x1, z1) => streets.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  const palace = (x, z, door) => { if (o.capital && city) { const w = door % 2 ? 26 : 30, d = door % 2 ? 30 : 26; L.push({ type: 'palace', x, z, w, d, h: 16, door }); } };
  let gates = [], entry = 2, gate = [0, H];
  if (lay === 'main' || lay === 'strip') {
    const end = o.capital && city ? H - 30 : H, sq = lay === 'main' && (city || o.kind === 'town') ? 9 : 0;
    palace(H - 13, 0, 3); street(-H, -sw / 2, end, sw / 2);
    if (sq) squares.push([-10, -sw / 2 - sq, 10, sw / 2 + sq]);
    spots.push(Object.assign([0, 0], { inSquare: !!sq || lay === 'strip' })); if (lay === 'strip') for (let x = -H + 30; x < end - 10; x += 26) if (Math.abs(x) > 12) spots.push([x, 0, 'median']);
    const gap = sq ? 11 : 0;
    for (const s of [-1, 1]) { row('x', -H + 2, -gap, s * sw / 2, s); row('x', gap, end, s * sw / 2, s); }
    if (city || o.kind === 'town') { // back lanes behind both rows
      const lz = sw / 2 + 16 * (lay === 'strip' ? 1.15 : 1) + 4;
      for (const s of [-1, 1]) if (lz + 15 < H) { street(-H, s * lz - 3, end, s * lz + 3); row('x', -H + 2, end, s * (lz + 3), s); }
    }
    gates = o.capital && city ? [3] : [1, 3]; entry = 3; gate = [-H, 0];
  } else if (lay === 'cross' || lay === 'plaza') {
    const C = lay === 'plaza' ? 13 + r.int(5) : sw / 2 + 6, top = o.capital && city ? -H + 28 : -H;
    palace(0, -H + 13, 2); street(-H, -sw / 2, H, sw / 2); street(-sw / 2, top, sw / 2, H); squares.push([-C, -C, C, C]); spots.push(Object.assign([0, 0], { inSquare: 1 }));
    if (lay === 'plaza') for (const s of [-1, 1]) { row('x', -C, -sw / 2 - 1, s * C, s); row('x', sw / 2 + 1, C, s * C, s); row('z', -C, -sw / 2 - 1, s * C, s); row('z', sw / 2 + 1, C, s * C, s); }
    for (const s of [-1, 1]) { row('x', C + 1, H, s * sw / 2, s); row('x', -H, -C - 1, s * sw / 2, s); row('z', C + 1, H, s * sw / 2, s); row('z', top, -C - 1, s * sw / 2, s); }
    gates = o.capital && city ? [1, 2, 3] : [0, 1, 2, 3]; entry = 2;
  } else if (lay === 'ring') {
    const Rr = H * .62, C = Rr - 9; squares.push([-C, -C, C, C]); spots.push(Object.assign([0, 0], { inSquare: 1 }));
    palace(0, -H + 13, 2); street(-sw / 2, C, sw / 2, H);
    const n = o.kind === 'village' ? 7 : 11;
    for (let i = 0; i < n * 2 && L.length < n + 1; i++) {
      const a = (i / n) * Math.PI * 2 + (i >= n ? Math.PI / n : 0) + Math.PI / 2, rr = i >= n ? H * .86 : Rr, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      const door = Math.abs(x) > Math.abs(z) ? (x > 0 ? 3 : 1) : (z > 0 ? 0 : 2), [front, depth] = dims();
      add({ x, z, w: door % 2 ? depth : front, d: door % 2 ? front : depth, door });
    }
    entry = 2;
  } else if (lay === 'shore') {
    const zs = H * .25; palace(H - 13, zs - 2, 3); street(-H, zs - sw / 2, o.capital && city ? H - 30 : H, zs + sw / 2);
    squares.push([-H * .5, zs + sw / 2, H * .3, H - 2]); spots.push(Object.assign([-H * .1, zs + sw / 2 + 10], { inSquare: 1 }));
    row('x', -H + 2, o.capital && city ? H - 30 : H, zs - sw / 2, -1);
    const lz = zs - sw / 2 - 18; if (lz - 7 > -H) { street(-H, lz - 3, H, lz + 3); row('x', -H + 2, H, lz - 3, -1); }
    row('x', H * .3 + 2, H, zs + sw / 2, 1); entry = 3; gate = [-H, zs];
  } else { // scatter: a camp that grew where it liked
    const C = 10; squares.push([-C, -C, C, C]); spots.push(Object.assign([0, 0], { inSquare: 1 })); palace(0, -C - 15, 2); street(-sw / 2, C, sw / 2, H);
    for (let t = 0; t < 160 && L.length < (city ? 26 : o.kind === 'town' ? 14 : 8); t++) {
      const x = (r() * 2 - 1) * (H - 8), z = (r() * 2 - 1) * (H - 8), door = Math.abs(x) > Math.abs(z) ? (x > 0 ? 3 : 1) : (z > 0 ? 0 : 2), [front, depth] = dims();
      add({ x, z, w: door % 2 ? depth : front, d: door % 2 ? front : depth, door });
    }
    entry = 2;
  }
  // whatever the plan had no room for still gets built: anywhere free, facing the middle
  for (let t = 0; t < 400 && L.filter(b => !b.type).length < need + (o.kind === 'village' ? 0 : 2); t++) {
    const x = (r() * 2 - 1) * (H - 7), z = (r() * 2 - 1) * (H - 7), door = Math.abs(x) > Math.abs(z) ? (x > 0 ? 3 : 1) : (z > 0 ? 0 : 2), [front, depth] = dims();
    add({ x, z, w: door % 2 ? depth : front, d: door % 2 ? front : depth, door });
  }
  // landmarks: the capital's own, else one or two the region favours, on the open spots
  const marks = spec.marks || [r.pick(MARKS[st]), ...(o.kind === 'city' && r.chance(.5) ? [r.pick(MARKS[st])] : [])];
  const free = (s, road) => { const [w, d] = PROP[s.k]; const A = box(s.x, s.z, w, d); return (road || !streets.some(q => hit(A, q, 1))) && Math.abs(s.x) + w / 2 < H && Math.abs(s.z) + d / 2 < H && !L.some(c => hit(A, box(c.x, c.z, c.w, c.d), 1.5)) && !props.some(p => hit(A, box(p.x, p.z, p.w, p.d), 1)); };
  for (const m of marks) {
    const many = m === 'pylon' || m === 'monolith' || m === 'stack' || m === 'searchlight';
    const cand = many ? (spots.filter(s => s[2]).length ? spots.filter(s => s[2]) : [[-7, -7, 'sq'], [7, -7, 'sq'], [7, 7, 'sq'], [-7, 7, 'sq']]) : spots.filter(s => !s.used);
    if (m === 'monolith') for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; props.push({ k: m, x: Math.cos(a) * 9, z: Math.sin(a) * 9, w: 2, d: 2, h: 5 + (i * 7) % 4 }); }
    else if (many) for (const s of cand) { const p = { k: m, x: s[0], z: s[1], w: PROP[m][0], d: PROP[m][1] }; if (free(p, s[2])) props.push(p); }
    else for (const s of cand.concat([[0, H - 10], [-H + 10, 0], [H - 10, H - 10], [-H + 10, H - 10]])) { const p = { k: m, x: s[0], z: s[1], w: PROP[m][0], d: PROP[m][1] }; if (free(p, s.inSquare)) { props.push(p); s.used = 1; break; } }
  }
  // street dressing: plants, cars and signs at the kerb between fronts
  const decor = [];
  for (const s of streets) for (let t = 0; t < (s[2] - s[0] + s[3] - s[1]) / 9; t++) {
    const along = s[2] - s[0] > s[3] - s[1], u = r(), side = r.chance(.5) ? 0 : 1, x = along ? s[0] + u * (s[2] - s[0]) : (side ? s[2] + .8 : s[0] - .8), z = along ? (side ? s[3] + .8 : s[1] - .8) : s[1] + u * (s[3] - s[1]);
    if (L.some(c => hit(box(x, z, 2.5, 2.5), box(c.x, c.z, c.w, c.d), 1.5)) || props.some(p => hit(box(x, z, 2, 2), box(p.x, p.z, p.w, p.d)))) continue;
    decor.push({ x, z, kind: r.pick(DECOR[st]) });
  }
  if (!streets.length) for (let t = 0; t < 40 && decor.length < 14; t++) { const x = (r() * 2 - 1) * (H - 4), z = (r() * 2 - 1) * (H - 4); if (!L.some(c => hit(box(x, z, 2, 2), box(c.x, c.z, c.w, c.d), 4)) && !props.some(p => hit(box(x, z, 2, 2), box(p.x, p.z, p.w, p.d), 1))) decor.push({ x, z, kind: r.pick(DECOR[st]) }); }
  // walls: cities in stone, some frontier towns behind a palisade; only plans whose streets meet the edge in the middle
  const wk = spec.walls !== undefined ? spec.walls : city ? 'stone' : o.kind === 'town' && (st === 'ranch' || st === 'mining') && r.chance(.35) ? 'palisade' : null;
  const walls = wk && ['main', 'strip', 'cross', 'plaza'].includes(lay) ? { half: H + 10, h: wk === 'stone' ? 9 : 5, kind: wk, gw: Math.max(5, sw / 2 + 1), gates: gates.map(g => (g + k) % 4) } : null;
  // into world space
  const cx = (o.cx + .5) * CELL, cz = (o.cy + .5) * CELL;
  const turn = (x, z) => { for (let i = 0; i < k; i++) [x, z] = [-z, x]; return [cx + x, cz + z]; };
  const rect = q => { const [a, b] = turn(q[0], q[1]), [c, d] = turn(q[2], q[3]); return [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)]; };
  for (const b of L) { [b.x, b.z] = turn(b.x, b.z); if (k % 2) [b.w, b.d] = [b.d, b.w]; b.door = (b.door + k) % 4; }
  for (const p of props) { [p.x, p.z] = turn(p.x, p.z); if (k % 2) [p.w, p.d] = [p.d, p.w]; p.rot = k; }
  for (const d of decor) [d.x, d.z] = turn(d.x, d.z);
  return { lay, blds: L, streets: streets.map(rect), squares: squares.map(rect), props, decor, walls, entry: (entry + k) % 4, gate: turn(gate[0], gate[1]) };
}
// the town's own street dressing, for the flora pass of the cell it sits in
function townDecor(ci, cj) { const k = cellIdx(ci, cj); if (k < 0 || W.locAt[k] < 0) return []; const o = W.locs[W.locAt[k]]; if (o.kind === 'dungeon' || o.kind === 'oddity') return []; const T = genTown(o); return T.decor.map(d => ({ ...d, y: o.h, s: 1 })); }
// dungeon entrances get one small structure at the cell centre
function dungeonEntrance(o) { return { x: (o.cx + .5) * CELL, z: (o.cy + .5) * CELL, y: o.h, w: 8, d: 8, h: 6 }; }

// ---------- tile scenes (interiors + dungeons) ----------
// solid: 1 wall. hgt: floor height per tile. doors: {tx,ty,lock}. things: everything else with tile-space x,z in metres
function newGrid(w, h, T, wallH) { return { w, h, T, wallH, solid: new Uint8Array(w * h).fill(1), hgt: new Float32Array(w * h), doors: [], things: [], rooms: [] }; }
function carveRect(g, x0, y0, w, h, hh) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { g.solid[y * g.w + x] = 0; g.hgt[y * g.w + x] = hh; } }
const tileC = (g, tx, ty) => ({ x: (tx + .5) * g.T, z: (ty + .5) * g.T });
function stepBfs(g, sx, sy, step = .55) { // tile distances honouring stairs; closed doors count as open
  const d = new Int32Array(g.w * g.h).fill(-1), q = [sy * g.w + sx]; d[q[0]] = 0;
  for (let qi = 0; qi < q.length; qi++) {
    const k = q[qi], x = k % g.w, y = (k / g.w) | 0;
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + ox, ny = y + oy; if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h) continue;
      const n = ny * g.w + nx; if (g.solid[n] || d[n] >= 0 || Math.abs(g.hgt[n] - g.hgt[k]) > step) continue;
      d[n] = d[k] + 1; q.push(n);
    }
  }
  return d;
}

function genDungeon(o, small) {
  const size = small ? 's' : o.size, N = { s: 30, m: 42, l: 56 }[size], nRooms = { s: 9, m: 15, l: 24 }[size];
  for (let attempt = 0; attempt < 14; attempt++) {
    const g = tryDungeon(o, N, nRooms, attempt, attempt === 13);
    if (g) return g;
  }
}
function tryDungeon(o, N, nRooms, attempt, flat) {
  const r = rngFor(WORLD_SEED, 'dun', o.id, N, attempt), g = newGrid(N, N, 4, 4.2), th = THEMES[o.theme];
  g.theme = o.theme;
  const rooms = [];
  for (let t = 0; t < 400 && rooms.length < nRooms; t++) {
    const w = r.irange(3, 8), h = r.irange(3, 8), x = r.irange(1, N - w - 2), y = r.irange(1, N - h - 2);
    if (rooms.some(R => x < R.x + R.w + 2 && x + w + 2 > R.x && y < R.y + R.h + 2 && y + h + 2 > R.y)) continue;
    rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1), lv: null });
  }
  if (rooms.length < 4) return null;
  // Prim's MST over room centres
  const inT = [0], edges = [], rest = rooms.map((_, i) => i).slice(1);
  while (rest.length) {
    let best = null;
    for (const a of inT) for (const b of rest) { const d = Math.abs(rooms[a].cx - rooms[b].cx) + Math.abs(rooms[a].cy - rooms[b].cy); if (!best || d < best.d) best = { a, b, d }; }
    edges.push(best); inT.push(best.b); rest.splice(rest.indexOf(best.b), 1);
  }
  for (let t = 0; t < rooms.length / 3; t++) { const a = r.int(rooms.length), b = r.int(rooms.length); if (a !== b) edges.push({ a, b, d: 0, extra: 1 }); }
  rooms[0].lv = 0; carveRect(g, rooms[0].x, rooms[0].y, rooms[0].w, rooms[0].h, 0);
  const pathOf = (A, B, hz) => { const p = []; let x = A.cx, y = A.cy; if (hz) { while (x !== B.cx) { x += Math.sign(B.cx - x); p.push([x, y]); } while (y !== B.cy) { y += Math.sign(B.cy - y); p.push([x, y]); } } else { while (y !== B.cy) { y += Math.sign(B.cy - y); p.push([x, y]); } while (x !== B.cx) { x += Math.sign(B.cx - x); p.push([x, y]); } } return p; };
  const inRoom = (R, x, y) => x >= R.x && x < R.x + R.w && y >= R.y && y < R.y + R.h;
  // a corridor (and the room it reaches) only goes in if every new tile is within one stair step of every open tile it touches:
  // corridors crossing other rooms or older corridors at another height used to leave cliffs, and doors opening onto them
  const STEP = .55, fits = (plan) => {
    for (const [k, h] of plan) for (const n of [k - 1, k + 1, k - N, k + N]) {
      if (n < 0 || n >= N * N || ((n % N) - (k % N)) ** 2 > 1) continue;
      const hn = plan.has(n) ? plan.get(n) : g.solid[n] ? null : g.hgt[n];
      if (hn !== null && Math.abs(hn - h) > STEP) return false;
    }
    return true;
  };
  for (const E of edges) {
    const A = rooms[E.a], B = rooms[E.b];
    if (E.extra && (A.lv === null || B.lv === null)) continue;
    const fresh = B.lv === null, sgn = flat ? 0 : r.pick([-1, -1, 0, 0, 1]), hz0 = r.chance(.5); let got = null;
    for (const hz of [hz0, !hz0]) {
      const p = pathOf(A, B, hz).filter(([x, y]) => !inRoom(A, x, y) && !inRoom(B, x, y)), L = Math.max(1, p.length);
      const lvB = fresh ? A.lv + sgn * Math.min(3, Math.floor(L * .45 / .5) * .5) : B.lv;
      if (Math.abs(lvB - A.lv) > L * .5) continue;
      const plan = new Map();
      if (fresh) for (let y = B.y; y < B.y + B.h; y++) for (let x = B.x; x < B.x + B.w; x++) plan.set(y * N + x, lvB);
      p.forEach(([x, y], i) => { const k = y * N + x; if (g.solid[k] && !plan.has(k)) plan.set(k, Math.round((A.lv + (lvB - A.lv) * (i + 1) / (L + 1)) * 4) / 4); });
      if (fits(plan)) { got = { p, lvB, plan }; break; }
    }
    if (!got) { if (E.extra) continue; return null; } // the tree must connect: try another layout
    const { p } = got; if (fresh) B.lv = got.lvB;
    for (const [k, h] of got.plan) { g.solid[k] = 0; g.hgt[k] = h; }
    // a door where the corridor leaves A
    if (p.length > 2 && r.chance(.35)) { const [dx, dy] = p[0]; if (!g.doors.some(D => Math.abs(D.tx - dx) + Math.abs(D.ty - dy) < 2)) g.doors.push({ tx: dx, ty: dy, lock: o.mq !== 'hull' && r.chance(.3) ? r.irange(10, 25 + (o.size === 'l' ? 40 : 20)) : 0, open: false }); }
  }
  // corridors that crossed rooms leave seams: every room must be reachable from the start
  const d0 = stepBfs(g, rooms[0].cx, rooms[0].cy);
  if (rooms.some(R => d0[R.cy * N + R.cx] < 0)) return null;
  // corridor scraps you can't get to from the entrance are filled in, doors and all
  for (let k = 0; k < N * N; k++) if (!g.solid[k] && d0[k] < 0) g.solid[k] = 1;
  g.doors = g.doors.filter(D => !g.solid[D.ty * N + D.tx]);
  // doors must sit in a 1-wide corridor (walls on both sides), else drop them
  g.doors = g.doors.filter(D => { const s = (x, y) => g.solid[y * N + x]; const h = s(D.tx - 1, D.ty) && s(D.tx + 1, D.ty), v = s(D.tx, D.ty - 1) && s(D.tx, D.ty + 1); D.axis = h ? 'x' : 'z'; return h || v; });
  g.rooms = rooms;
  // contents
  const far = rooms.map((R, i) => ({ i, d: d0[R.cy * N + R.cx] })).sort((a, b) => b.d - a.d);
  g.start = { x: (rooms[0].cx + .5) * 4, z: (rooms[0].cy + .5) * 4, yaw: 0 };
  g.things.push({ kind: 'exit', ...tileC(g, rooms[0].x, rooms[0].y) });
  g.target = far[0].i;
  rooms.forEach((R, i) => {
    const spots = []; for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++) { if (i === 0 && x === R.x && y === R.y) continue; if (i === g.target && x === R.cx && y === R.cy) continue; spots.push([x, y]); } r.shuffle(spots);
    const take = () => { const s = spots.pop(); return s ? { ...tileC(g, s[0], s[1]), tx: s[0], ty: s[1], jx: (r() - .5) * 2, jz: (r() - .5) * 2 } : null; };
    if (i > 0) {
      const nm = Math.min(spots.length - 2, r.irange(0, 1 + (R.w * R.h > 25 ? 2 : 1)) + (i === g.target ? 1 : 0));
      for (let m = 0; m < nm; m++) { const s = take(); if (s) g.things.push({ kind: 'mon', tier: r(), x: s.x + s.jx, z: s.z + s.jz }); }
      if (r.chance(.45)) { const s = take(); if (s) g.things.push({ kind: 'loot', x: s.x, z: s.z, seed: r.int(1e9) }); }
    }
    for (let m = r.irange(1, 3); m > 0; m--) { const s = take(); if (s) g.things.push({ kind: 'deco', what: r.pick(th.deco), x: s.x + s.jx * .6, z: s.z + s.jz * .6 }); }
    if (r.chance(.5)) { const s = take(); if (s) g.things.push({ kind: 'light', x: s.x, z: s.z, c: th.light }); }
  });
  const T = rooms[g.target]; g.targetPos = tileC(g, T.cx, T.cy);
  return g;
}

// interiors: one main room + back rooms, contents by building type
// the households of a town: who lives in each house, the same every time. life.js gives them their day
const FOLK = new Map();
function townPeople(o) {
  let m = FOLK.get(o.id); if (m) return m; m = {};
  if (o.n !== 'Rhyolite' && o.kind !== 'dungeon' && o.kind !== 'oddity') for (const B of genTown(o).blds) if (B.type === 'house') {
    const r = rngFor(WORLD_SEED, 'folk', o.id, B.i), fam = (B.owner || '').split(' ')[1], n = r.chance(.5) ? 2 : 1;
    m[B.i] = [...Array(n)].map((_, k) => { const look = personLook(r, o.reg); return { pid: o.id + 'h' + B.i + 'k' + k, look, n: personName(look, fam), loc: o.id, house: B.i }; });
  }
  FOLK.set(o.id, m); return m;
}
function genInterior(o, B) {
  const r = rngFor(WORLD_SEED, 'int', o.id, B.i), type = B.type;
  const big = type === 'palace' ? [8, 10] : ['temple', 'studio', 'bouncers', 'tavern', 'diner'].includes(type) ? [7, 6] : type === 'house' ? [4, 4] : [5, 4];
  const W2 = big[0] + 2 + 6, H2 = big[1] + 2 + 1, g = newGrid(W2, H2, 3, 3.6);
  g.theme = type; g.int = 1;
  const mx = 1, my = 1, mw = big[0], mh = big[1]; carveRect(g, mx, my, mw, mh, 0);
  g.rooms.push({ x: mx, y: my, w: mw, h: mh, cx: mx + (mw >> 1), cy: my + (mh >> 1) });
  // back rooms to the east
  let by = my; const backs = type === 'palace' ? 2 : type === 'house' ? 2 : 1;
  for (let i = 0; i < backs && by < my + mh; i++) {
    const bh = Math.min(r.irange(2, 4), my + mh - by), bw = r.irange(3, 4), bx = mx + mw + 1;
    carveRect(g, bx, by, bw, bh, 0); g.solid[(by + (bh >> 1)) * g.w + mx + mw] = 0; // doorway
    g.rooms.push({ x: bx, y: by, w: bw, h: bh, cx: bx + (bw >> 1), cy: by + (bh >> 1), back: 1 }); by += bh + 1;
  }
  const ex = mx + (mw >> 1), ey = my + mh - 1;
  g.start = { x: (ex + .5) * 3, z: (ey + .3) * 3, yaw: 0 };
  g.things.push({ kind: 'exit', x: (ex + .5) * 3, z: (my + mh) * 3 - .05 });
  const at = (tx, ty, o2) => g.things.push({ x: (tx + .5) * 3, z: (ty + .5) * 3, ...o2 });
  const rr = g.rooms[0];
  const garb = ['temple', 'studio', 'bouncers', 'nightshift', 'bank'].includes(type) ? type : undefined;
  const fam = (B.owner || '').split(' ')[1]; // a household shares a family name
  const npc = (tx, ty, role, extra = {}) => { const street = ['resident', 'patron'].includes(role), look = street ? personLook(r, o.reg) : r.int(1e6); return at(tx, ty, { kind: 'npc', role, n: street ? personName(look, role === 'resident' ? fam : null) : r.pick(NAMES.first) + ' ' + r.pick(NAMES.last), look, garb: ['keeper', 'member', 'trainer'].includes(role) ? garb : undefined, ...extra }); };
  if (type === 'palace') {
    at(rr.cx, my, { kind: 'deco', what: 'throne' }); npc(rr.cx, my + 1, 'ruler', { n: REGIONS[o.reg].ruler });
    const side = REGIONS[o.reg].st === 'vegas' ? 'slot' : 'banner';
    for (let y = my + 3; y < my + mh - 1; y += (side === 'slot' ? 1 : 3)) { if (side === 'slot' && y === my + 4) continue; at(mx, y, { kind: 'deco', what: side }); at(mx + mw - 1, y, { kind: 'deco', what: side }); }
    npc(mx + 1, my + 4, 'guard'); npc(mx + mw - 2, my + 4, 'guard'); npc(mx + 2, my + mh - 3, 'courtier');
  } else if (type === 'diner') {
    for (let x = mx + 1; x < mx + mw - 1; x++) at(x, my + 2, { kind: 'deco', what: 'table' });
    npc(mx, my + 2, 'hatter', { n: 'The Haberdasher' }); npc(mx + mw - 1, my + 1, 'waitress', { n: 'Bunny' });
    at(mx + 2, my, { kind: 'deco', what: 'teacup' }); at(mx + mw - 2, my, { kind: 'deco', what: 'clock' });
  } else if (type === 'tavern') {
    if (REGIONS[o.reg].st === 'vegas') for (let y = my + 3; y < my + mh - 1; y++) at(mx + mw - 1, y, { kind: 'deco', what: 'slot' });
    for (let x = mx; x < mx + 3; x++) at(x, my + 1, { kind: 'deco', what: 'counter' });
    npc(mx + 1, my, 'keeper');
    const cols = r.shuffle([...Array(mw - 2)].map((_, i) => mx + 1 + i).filter(x => x !== ex)).slice(0, r.irange(2, 4));
    for (const tx of cols) { const ty = r.irange(my + 3, my + mh - 3); at(tx, ty, { kind: 'deco', what: 'table' }); npc(tx, ty + 1, 'patron'); }
  } else if (type === 'temple') {
    at(rr.cx, my, { kind: 'deco', what: 'altar' }); npc(rr.cx, my + 1, 'keeper');
    for (let y = my + 3; y < my + mh - 1; y += 2) { at(mx + 1, y, { kind: 'deco', what: 'bench' }); at(mx + mw - 2, y, { kind: 'deco', what: 'bench' }); }
  } else if (type === 'house') {
    (townPeople(o)[B.i] || []).forEach((P, i) => at(i ? mx : rr.cx, i ? my : rr.cy, { kind: 'npc', role: 'resident', n: P.n, look: P.look, pid: P.pid })); // the same people walk the streets by day (life.js)
    at(mx + mw - 1, my, { kind: 'deco', what: 'table' });
    for (const R of g.rooms.slice(1)) { at(R.x, R.y, { kind: 'deco', what: 'bed' }); at(R.x + R.w - 1, R.y + R.h - 1, { kind: 'chest', seed: r.int(1e9), lock: r.irange(5, 40) }); }
  } else {
    for (let x = mx; x < mx + mw; x++) if (x !== ex) at(x, my + 1, { kind: 'deco', what: 'counter' });
    npc(rr.cx, my, 'keeper');
    if (['general', 'armorer', 'weapons', 'alchemist'].includes(type)) { for (let y = my + 2; y < my + mh - 1; y++) { at(mx, y, { kind: 'shelf' }); at(mx + mw - 1, y, { kind: 'shelf' }); } }
    if (type === 'studio' || type === 'bouncers' || type === 'nightshift') { npc(mx + 1, my + mh - 2, 'member'); npc(mx + mw - 2, my + mh - 2, 'trainer'); }
  }
  // workshops keep a bench in the back room: alchemy, the anvil, the enchanter's table (life.js)
  const BENCH = { alchemist: 'alchemy', temple: 'alchemy', weapons: 'anvil', armorer: 'anvil', bouncers: 'anvil', studio: 'enchant' }[type];
  g.rooms.slice(1).forEach((R, i) => { const what = r.pick(['crate', 'barrel', 'table']); if (type !== 'house') at(R.cx, R.cy, i === 0 && BENCH ? { kind: 'deco', what: 'table', bench: BENCH } : { kind: 'deco', what }); });
  g.things.push({ kind: 'light', x: (rr.cx + .5) * 3, z: (rr.cy + .5) * 3, c: 0xffd8a0, int: 1 });
  // furniture you can't walk through (sizes match render.js boxes)
  g.boxes = [];
  for (const t of g.things) { const sz = t.kind === 'shelf' ? [1.2, 1.2] : t.kind === 'deco' ? FURNITURE[t.what] : null; if (sz) g.boxes.push({ x0: t.x - sz[0] / 2, x1: t.x + sz[0] / 2, z0: t.z - sz[1] / 2, z1: t.z + sz[1] / 2 }); }
  return g;
}
const FURNITURE = { slot: [1, .8], counter: [3, .7], bed: [2, 1.2], bench: [2.4, .6], altar: [2.2, 1], throne: [1.4, 1.2], table: [1.6, 1] };
