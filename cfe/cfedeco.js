'use strict';
// ================= CHROME FORCE EXTENDED -- dressing the towns =================
// Shining Force's towns are full of things: barrels by the doors, flowers under the windows, lamps along the roads, a well
// in the square, a stall by the shop, trees in the open. Every town here gets dressed the same way, by rule, and every
// blocking thing is only kept if the gate, every door, every exit and everyone you can talk to are still reachable.
// Rooms get furnished the same careful way: shelves on the back wall, a rug, a table, beds where people sleep.

for (const m in COST) Object.assign(COST[m], { p: 1, u: 1 }); // flowers and rugs are walkable; every other prop blocks
Object.assign(LAND, { p: 15, u: 0 }); Object.assign(TNAME, { p: 'FLOWERS', u: 'RUG' });

const DECO_FREE = c => c === '.' || c === ',' || c === 'c' || c === 's' || c === 'g' || c === 'o' || c === '_';
const DECO_WALK = c => moveCost('foot', c) < X && !/[#wM]/.test(c);

function reachOK(g, T, people, exits) { // flood from the spawn; every door, exit and person must still be in reach
  const h = g.length, w = g[0].length, seen = new Uint8Array(w * h), q = [T.spawn];
  seen[T.spawn[1] * w + T.spawn[0]] = 1;
  const ok = (x, y) => x >= 0 && y >= 0 && x < w && y < h && DECO_WALK(g[y][x]) && !people.has(x + ',' + y);
  while (q.length) { const [x, y] = q.pop(); if (g[y][x] === 'd') continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (seen[ny * w + nx] || !ok(nx, ny)) continue; seen[ny * w + nx] = 1; q.push([nx, ny]); } }
  const near = (x, y) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const xx = x + dx, yy = y + dy; return xx >= 0 && yy >= 0 && xx < w && yy < h && seen[yy * w + xx]; });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y][x] === 'd' || g[y][x] === '^') if (!near(x, y)) return false;
  for (const k of [...people, ...exits]) { const [x, y] = k.split(',').map(Number); if (!near(x, y)) return false; }
  return true;
}
function dressTown(id) {
  const T = TOWNS[id], g = normMap(T.map).map(r => [...r]), h = g.length, w = g[0].length, at = (x, y) => (y < 0 || y >= h || x < 0 || x >= w) ? '' : g[y][x];
  const people = new Set((TOWN_NPCS[id] || []).map(n => n.x + ',' + n.y)), exits = (T.exits || []).map(e => e[0] + ',' + e[1]);
  const keep = new Set([...people, T.spawn.join(','), ...(T.gate ? [T.gate.join(','), T.gate[0] + ',' + (T.gate[1] - 1)] : []), ...exits]);
  for (const k of [...people]) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) keep.add((x + dx) + ',' + (y + dy)); } // room to stand and talk
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y][x] === 'd') { keep.add(x + ',' + (y + 1)); keep.add(x + ',' + (y + 2)); }
  const free = (x, y) => DECO_FREE(at(x, y)) && !keep.has(x + ',' + y);
  const R = (x, y, s) => hsh(x, y, s + id.length * 7);
  const place = (x, y, c) => { if (!free(x, y)) return false; const was = g[y][x]; g[y][x] = c; if (c === 'p' || reachOK(g, T, people, exits)) { keep.add(x + ',' + y); return true; } g[y][x] = was; return false; };
  // 1. along every house front: a barrel or crate by one corner, flowers under the windows
  for (let y = 1; y < h - 1; y++) for (let x = 0; x < w; x++) {
    if (!(WALLISH(at(x, y)) && !WALLISH(at(x, y + 1)))) continue;
    const L0 = !WALLISH(at(x - 1, y)), R0 = !WALLISH(at(x + 1, y));
    if (at(x, y) === 'd') continue;
    if (L0 && R(x, y, 1) < .55) place(x, y + 1, R(x, y, 2) < .5 ? 'B' : 'X');
    else if (R0 && R(x, y, 3) < .45) place(x, y + 1, R(x, y, 4) < .5 ? 'X' : 'B');
    else if (R(x, y, 5) < .5) place(x, y + 1, 'p');
  }
  // 2. lamps along the roads, every few steps, on the verge
  let lamps = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) === '=' && (x * 3 + y * 5) % 9 === 0 && lamps < 8) for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) if (place(x + dx, y + dy, 'L')) { lamps++; break; }
  // 3. a stall beside the shop
  for (const n of TOWN_NPCS[id] || []) if (n.kind === 'shop') { for (const [dx, dy] of [[-1, -1], [1, -1], [-2, 0], [2, 0]]) if (place(n.x + dx, n.y + dy, 'S')) break; }
  // 4. a well (or a fountain in the cleaner places) in the most open ground
  let best = null, bs = -1;
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { if (!free(x, y)) continue; let s = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) s += free(x + i, y + j) ? 1 : 0; if (s > bs) { bs = s; best = [x, y]; } }
  if (best && bs >= 18) place(best[0], best[1], T.theme === 'grid' || T.theme === 'glass' || T.theme === 'void' ? 'U' : 'O');
  // 5. trees (or dead pylons, or crystal) in the open, a sign at the gate, a few fences at the edges, flowers in the grass
  let trees = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    if (!free(x, y)) continue;
    const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => !WALLISH(at(x + dx, y + dy)) && at(x + dx, y + dy) !== '=');
    if (open && R(x, y, 6) < .09 && trees < 10) { if (place(x, y, 'T')) trees++; }
    else if (at(x, y) === ',' && R(x, y, 7) < .06) place(x, y, 'p');
  }
  if (T.gate) for (const sx of [T.gate[0] + 1, T.gate[0] - 1]) if (place(sx, T.gate[1] - 1, 'Y')) { (TOWN_NPCS[id] = TOWN_NPCS[id] || []).push(SIGN(sx, T.gate[1] - 1, ROADSIGN(id))); break; }
  for (let x = 1; x < w - 1; x++) for (const y of [1, h - 2]) if (free(x, y) && R(x, y, 8) < .12 && free(x - 1, y) !== false) place(x, y, ':');
  T.map = g.map(r => r.join(''));
}
// a road sign at the gate says where you are and where the road goes
const ROADSIGN = t => ['*A SIGNPOST: "' + TOWNS[t].n + '." THE ARROW POINTS OUT OF TOWN, TOWARD WHEREVER YOU ARE GOING NEXT.'];

// ---------- rooms: shelves, a rug, a table, beds ----------
const _roomMap = roomMap;
roomMap = function (R) {
  const rows = _roomMap(R).map(r => [...r]), h = rows.length, w = rows[0].length, d0 = (w >> 1) - 1;
  const busy = new Set((R.npcs || []).map(n => n.x + ',' + n.y)), keep = new Set([...busy]);
  for (const k of busy) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) keep.add((x + dx) + ',' + (y + dy)); }
  for (let y = 1; y < h - 1; y++) { keep.add(d0 + ',' + y); keep.add((d0 + 1) + ',' + y); } // the walk in from the door
  const free = (x, y) => rows[y] && rows[y][x] === '_' && !keep.has(x + ',' + y);
  const ok = () => { // everyone in the room can still be reached from the door
    const seen = new Set([d0 + ',' + (h - 2)]), q = [[d0, h - 2]];
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (seen.has(k) || !rows[ny] || !DECO_WALK(rows[ny][nx]) || busy.has(k)) continue; seen.add(k); q.push([nx, ny]); } }
    return [...busy].every(k => { const [x, y] = k.split(',').map(Number); return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has((x + dx) + ',' + (y + dy))); });
  };
  const put = (x, y, c) => { if (!free(x, y)) return; const was = rows[y][x]; rows[y][x] = c; if (c === 'u' || ok()) keep.add(x + ',' + y); else rows[y][x] = was; };
  const seed = (R.n || '').length * 13;
  for (let x = 1; x < w - 1; x++) if (rows[0][x] === '#' && (x + seed) % 3 !== 0) put(x, 1, 'K'); // shelves against the back wall, between the windows
  const sleeps = /BUNK|HOSTEL|HOUSE|HOME|INN|NURSERY|SHACK/.test(R.n || '');
  if (sleeps) { put(1, 2, 'Z'); put(1, 4, 'Z'); }
  for (let y = 3; y <= 4; y++) for (let x = d0 - 1; x <= d0 + 2; x++) if (rows[y] && rows[y][x] === '_') rows[y][x] = 'u'; // a rug down the middle (walkable)
  put(w - 3, 3, 'A'); put(w - 2, h - 2, 'P'); put(1, h - 2, 'P');
  return rows.map(r => r.join(''));
};

for (const id in TOWNS) dressTown(id);

// ---------- small lives: every town has a few critters going about their business ----------
const CRITTERS = {
  waste: ['SCRAP RAT', ART('tiny', 'eye', 'none', 'rust', 'brown', 'pale', 'red'), ['(IT SQUEAKS, STEALS A RIVET OFF YOUR BOOT AND RUNS.)', '(IT SQUEAKS. IT HAS A LITTLE COLLECTION OF RIVETS. IT SEEMS PROUD.)']],
  glass: ['GLASS BEETLE', ART('tiny', 'eye', 'none', 'jade', 'teal', 'holo', 'cyan'), ['(IT CHIMES WHEN IT WALKS. TINK. TINK. TINK.)', '(YOU CAN SEE STRAIGHT THROUGH IT. IT IS HAVING A NICE DAY.)']],
  ash: ['ASH CROW', ART('tiny', 'eye', 'none', 'black', 'black', 'pale', 'red'), ['CAW. (IT SOUNDS LIKE "OKAY, WE\'RE BACK." CROWS PICK THINGS UP.)', '(IT STARES AT YOU. IT HAS SEEN WORSE.)']],
  iron: ['IRON CROW', ART('tiny', 'eye', 'none', 'black', 'red', 'pale', 'red'), ['CAW. (IT IS WEARING A TINY RED HORIZON ON ITS WING. SOMEONE PAINTED IT.)']],
  grid: ['LAWN DRONE', ART('tiny', 'eye', 'none', 'ivory', 'white', 'holo', 'gold'), ['BZZT. GRASS AT OPTIMAL HEIGHT. BZZT. YOU ARE STANDING ON GRASS. BZZT.', 'BZZT. PLEASE RATE THIS LAWN.']],
  flesh: ['PINK MOTH', ART('tiny', 'eye', 'none', 'bone', 'pink', 'bone', 'pink'), ['(IT FLUTTERS AROUND YOUR HEAD THREE TIMES, LIKE A BLESSING.)']],
  void: ['WISP', ART('tiny', 'eye', 'none', 'void', 'purple', 'holo', 'violet'), ['(A LITTLE LIGHT WITH NOWHERE TO BE. IT FOLLOWS YOU FOR A FEW STEPS, THEN FORGETS.)']],
};
for (const id in TOWNS) {
  const T = TOWNS[id], C = CRITTERS[T.theme]; if (!C || !T.gate) continue;
  const g = normMap(T.map), taken = new Set((TOWN_NPCS[id] || []).map(n => n.x + ',' + n.y)), spots = [];
  for (let y = 2; y < g.length - 2; y++) for (let x = 2; x < g[0].length - 2; x++) if (DECO_FREE(g[y][x]) && !taken.has(x + ',' + y) && !(x === T.spawn[0])) spots.push([x, y]);
  for (let k = 0; k < 2 && spots.length; k++) { const [x, y] = spots[(id.length * 37 + k * 101) % spots.length]; TOWN_NPCS[id].push(Object.assign(N(x, y, 'talk', C[0], 'critter_' + T.theme, C[2]), { critter: 1 })); TA['critter_' + T.theme] = C[1]; }
}
