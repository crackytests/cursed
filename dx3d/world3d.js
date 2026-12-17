'use strict';
// ================= DEUS EX NEVADA 3D: world (maps, light, LOS, collision, snapshots) =================
// 100% compatible with all 10 DX hub files (../dx/dxh1.js .. ../dx/dxh10.js).
const T_VOID = 0, T_FLOOR = 1, T_WALL = 2, T_WIN = 3, T_FENCE = 4, T_WATER = 5, T_DEEP = 6, T_DOOR = 7, T_VENT = 8, T_BRUSH = 9;
const GPROP = {
  K: 'crate', M: 'mcrate', O: 'barrel', X: 'xbarrel', F: 'firebarrel', D: 'desk', T: 'tree', P: 'plant',
  L: 'lamp', C: 'computer', S: 'shelf', B: 'bookshelf', H: 'table', h: 'chair', Q: 'sofa', Z: 'bed',
  Y: 'vend', A: 'atm', U: 'dumpster', u: 'trash', I: 'pillar', V: 'counter', R: 'rack', N: 'locker', E: 'sign',
};
const FLOORCH = '.,:;`';
function defMap(id, d) { d.id = id; MAPS[id] = d; return d; }

let UID = 1;
function buildMap(id) {
  const d = MAPS[id]; if (!d) throw new Error('no map ' + id);
  const rows = d.grid.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n');
  if (id === 'air_hangar' && rows[9] && rows[9].length >= 50) {
    // Align the 3 gondola cabin partition walls cleanly to the north bulkhead (eliminating awkward
    // 1-tile sideways gaps around doors) and seat the lounge sofa Q flush against the north wall.
    const r = rows[9].split('');
    for (const wx of [22, 32, 35, 40]) if (r[wx] === '$' || r[wx] === 'Q') r[wx] = '.';
    r[23] = '$'; r[35] = '$'; r[41] = '$';
    r[37] = 'Q';
    rows[9] = r.join('');
  }
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const M = {
    id, d, w, h,
    t: new Uint8Array(w * h), st: [], fl: new Uint8Array(w * h), var: new Uint8Array(w * h),
    light: new Float32Array(w * h), vis: new Uint8Array(w * h),
    ents: [], doors: {}, wps: {}, removed: {}, block: new Uint8Array(w * h), opaque: new Uint8Array(w * h),
    decals: [], fx: [], noise: [], time: 0, alarm: 0, lightsOut: {},
    geoDirty: 1, lightDirty: 1,
  };
  M.seen = SEEN[id] || (SEEN[id] = new Uint8Array(w * h));
  if (M.seen.length !== w * h) M.seen = SEEN[id] = new Uint8Array(w * h);
  const fs = d.f || ['concrete'], ws = d.w || ['concrete'];
  const put = (i, t, style) => { M.t[i] = t; M.st[i] = style; };
  const floorNear = (x, y) => {
    for (const [dx, dy] of [[-1, 0], [0, -1], [1, 0], [0, 1], [-2, 0], [0, -2]]) {
      const c = (rows[y + dy] || '')[x + dx];
      if (c && FLOORCH.includes(c)) return c;
    }
    return '.';
  };
  let uidBase = 0;
  const addEnt = (e, x, y) => {
    const uid = id + ':' + (uidBase++);
    if (e.cond && !e.cond()) return null;
    e = Object.assign({}, e); e.uid = uid;
    if (e.shop && Array.isArray(e.shop.items)) e.shop = Object.assign({}, e.shop, { items: e.shop.items.map(r => r.slice()) });
    if (Array.isArray(e.items)) e.items = e.items.map(r => Array.isArray(r) ? r.slice() : r);
    if (e.x === undefined) e.x = x;
    if (e.y === undefined) e.y = y;
    return spawnEnt(M, e);
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = rows[y][x] || ' ', i = y * w + x;
    M.var[i] = (hash(x, y, 77) * 16) | 0;
    const fi = FLOORCH.indexOf(c);
    if (fi >= 0) { put(i, T_FLOOR, fs[fi] || fs[0]); continue; }
    if (c === ' ') { put(i, T_VOID, ''); continue; }
    const kk = d.key && d.key[c];
    if (kk && !'#%$'.includes(c)) {
      put(i, T_FLOOR, fs[FLOORCH.indexOf(floorNear(x, y))] || fs[0]);
      for (const e of [].concat(kk)) {
        if (e.wp) { M.wps[e.wp] = [x + .5, y + .5]; continue; }
        if (e.k === 'door') { M.t[i] = T_DOOR; if (e.style) M.st[i] = e.style; M.doors[i] = mkDoor(M, x, y, e); continue; }
        if (e.tile !== undefined) put(i, e.tile, e.style || M.st[i]);
        if (e.k) addEnt(e, x, y);
      }
      const g = [].concat(kk);
      const nearDoor = [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => '+'.includes((rows[y + dy] || '')[x + dx] || '?') || [].concat((d.key && d.key[(rows[y + dy] || '')[x + dx]]) || []).some(e => e.k === 'door'));
      const runLen = [-2, -1, 1, 2].filter(dx => rows[y][x + dx] === c).length + [-1, 1].filter(dy => (rows[y + dy] || '')[x] === c).length;
      const side = dx => { let xx = x + dx; while (rows[y][xx] === c) xx += dx; return '#%$W'.includes(rows[y][xx] || '#'); };
      const doorway = side(-1) && side(1);
      if (!nearDoor && !doorway && runLen <= 1 && !g.some(e => e.k === 'exit' && (e.w > 1 || e.h > 1 || !e.to)) && M.t[i] === T_FLOOR && x > 0 && y > 0 && x < w - 1 && y < h - 1 && g.some(e => e.k === 'exit') && !g.some(e => e.k === 'prop' || e.tile !== undefined)) {
        spawnEnt(M, { k: 'prop', p: 'stairs', x, y, uid: id + ':st' + i });
      }
      continue;
    }
    if (c === '#' || c === '%' || c === '$') { put(i, T_WALL, ws['#%$'.indexOf(c)] || ws[0]); continue; }
    if (c === 'W') { put(i, T_WIN, d.win || 'glass'); continue; }
    if (c === '=') { put(i, T_FENCE, d.fence || 'rail'); continue; }
    if (c === '~') { put(i, T_WATER, d.water || 'water'); continue; }
    if (c === '"') { put(i, T_DEEP, d.deep || 'deep'); continue; }
    if (c === 'v') { put(i, T_VENT, 'metal'); continue; }
    if (c === 'b') { put(i, T_BRUSH, fs[1] || 'grass'); continue; }
    const under = floorNear(x, y);
    put(i, T_FLOOR, fs[FLOORCH.indexOf(under)] || fs[0]);
    if (c >= '0' && c <= '9') { M.wps[c] = [x + .5, y + .5]; continue; }
    if (c === '+') { M.t[i] = T_DOOR; M.doors[i] = mkDoor(M, x, y, {}); continue; }
    const k = d.key && d.key[c];
    if (!k && GPROP[c]) { addEnt({ k: 'prop', p: GPROP[c] }, x, y); continue; }
    if (!k) { console.warn('map', id, 'unknown char', c, x, y); continue; }
    for (const e of [].concat(k)) {
      if (e.wp) { M.wps[e.wp] = [x + .5, y + .5]; continue; }
      if (e.k === 'door') { M.t[i] = T_DOOR; if (e.style) M.st[i] = e.style; M.doors[i] = mkDoor(M, x, y, e); continue; }
      if (e.tile !== undefined) put(i, e.tile, e.style || M.st[i]);
      if (e.k) addEnt(e, x, y);
    }
  }
  for (const e of d.ents || []) addEnt(e);
  const props = new Map();
  for (const e of M.ents.slice()) if (e.k === 'prop') {
    const key = e.p + ':' + e.x + ',' + e.y, old = props.get(key);
    if (old) M.ents.splice(M.ents.indexOf(old), 1);
    props.set(key, e);
  }
  // Fix door orientations now that all surrounding tiles are placed (respect explicit horiz overrides)
  for (const k in M.doors) {
    const dd = M.doors[k], x = dd.x, y = dd.y;
    if (dd._horizSet) continue;
    const wallAt = (xx, yy) => { if (!inMap(M, xx, yy)) return true; const t = M.t[yy * w + xx]; return t === T_WALL || t === T_WIN || t === T_FENCE || t === T_DOOR; };
    const lr = wallAt(x - 1, y) && wallAt(x + 1, y);
    const ud = wallAt(x, y - 1) && wallAt(x, y + 1);
    if (lr && !ud) dd.horiz = true;
    else if (ud && !lr) dd.horiz = false;
    else dd.horiz = wallAt(x - 1, y) || wallAt(x + 1, y) || !(wallAt(x, y - 1) || wallAt(x, y + 1));
  }
  rebuildBlock(M);
  computeLight(M);
  return M;
}

function mkDoor(M, x, y, e) {
  const w = M.w, i = y * w + x;
  const wallAt = (xx, yy) => { const t = M.t[yy * w + xx]; return t === T_WALL || t === T_WIN; };
  const horiz = wallAt(x - 1, y) || wallAt(x + 1, y) || !(wallAt(x, y - 1) || wallAt(x, y + 1));
  const d = Object.assign({
    x, y, i, open: 0, o: 0, horiz, lock: 0, str: 0, key: null, code: null, hp: 0,
    name: 'DOOR', style: M.st[i] || (M.d.w || ['concrete'])[0],
  }, e, { k: 'door', _horizSet: e && e.horiz !== undefined });
  if (d.lock && d.pick !== 0 && !d.hp) d.hp = 60 + d.str * 80;
  return d;
}

function rebuildBlock(M) {
  const { w, h } = M;
  for (let i = 0; i < w * h; i++) {
    const t = M.t[i];
    M.block[i] = t === T_WALL || t === T_VOID || t === T_WIN || t === T_FENCE ? 1 : 0;
    M.opaque[i] = t === T_WALL || t === T_VOID ? 1 : 0;
  }
  for (const k in M.doors) { const dd = M.doors[k]; if (!dd.open) { M.block[dd.i] = 1; M.opaque[dd.i] = 1; } }
  for (const e of M.ents) if (e.k === 'prop' && !e.gone) {
    const p = PROPS[e.p]; if (!p) continue;
    for (let yy = 0; yy < p.fh; yy++) for (let xx = 0; xx < p.fw; xx++) {
      const ii = (Math.floor(e.y) + yy) * w + Math.floor(e.x) + xx;
      if (ii < 0 || ii >= w * h) continue;
      if (p.solid !== 0 && !p.wall) M.block[ii] = Math.max(M.block[ii], 2);
      if (p.opaque) M.opaque[ii] = 1;
    }
  }
  M.ver = (M.ver || 0) + 1;
}

const inMap = (M, x, y) => x >= 0 && y >= 0 && x < M.w && y < M.h;
const tAt = (M, x, y) => inMap(M, x, y) ? M.t[(y | 0) * M.w + (x | 0)] : T_VOID;

// ---------- entities ----------
function spawnEnt(M, e) {
  if (!e.uid) e.uid = M.id + ':s' + (UID++);
  if (e.k === 'prop') {
    const p = PROPS[e.p]; if (!p) { console.warn('no prop', e.p); return e; }
    e.hp = e.hp || p.hp || 0;
    if (p.search && !e.items) e.items = e.items || null;
  }
  if (e.k === 'npc' && typeof mkNPC === 'function') mkNPC(M, e);
  M.ents.push(e);
  return e;
}
function entById(M, id) { return M.ents.find(e => e.id === id); }
function removeEnt(M, e) {
  e.gone = 1;
  if (M.removed && e.uid && !/:s\d+$/.test(e.uid)) M.removed[e.uid] = 1;
  const i = M.ents.indexOf(e); if (i >= 0) M.ents.splice(i, 1);
}

// ---------- light ----------
function lightsOf(M) {
  const out = [];
  for (const e of M.ents) {
    if (e.gone) continue;
    const p = e.k === 'prop' && PROPS[e.p];
    const L = e.light || (p && p.light);
    if (L && !e.off && !M.lightsOut[e.uid]) {
      out.push({
        x: e.x + (p ? p.fw / 2 : .5), y: e.y + (p ? p.fh / 2 : .5),
        r: L[0], k: L[1], c: L[2] ? hexIntOf(L[2]) : 0xffe8c0,
        flicker: !!(p && p.flicker), lampTop: p && p.lampTop ? p.lampTop : 0, e,
      });
    }
  }
  for (const l of M.d.lights || []) {
    out.push({ x: l[0] + .5, y: l[1] + .5, r: l[2], k: l[3], c: l[4] ? hexIntOf(l[4]) : 0xffe8c0 });
  }
  return out;
}

function computeLight(M) {
  const { w, h } = M, amb = M.d.amb === undefined ? .5 : M.d.amb, L = M.light;
  for (let i = 0; i < w * h; i++) L[i] = amb;
  if (M.d.lit) for (const [x0, y0, x1, y1, v] of M.d.lit) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inMap(M, x, y)) L[y * w + x] = Math.max(L[y * w + x], v);
  }
  for (const l of lightsOf(M)) {
    const r = l.r;
    for (let y = Math.floor(l.y - r); y <= l.y + r; y++) for (let x = Math.floor(l.x - r); x <= l.x + r; x++) {
      if (!inMap(M, x, y)) continue;
      const dd = Math.hypot(x + .5 - l.x, y + .5 - l.y); if (dd > r) continue;
      if (dd > 1.2 && !clearLine(M, l.x, l.y, x + .5, y + .5, 1)) continue;
      const i = y * w + x; L[i] = Math.min(1.25, L[i] + l.k * Math.pow(1 - dd / r, 1.3));
    }
  }
  cornerLight(M);
  M.lightDirty = 1;
}

function cornerLight(M) {
  const { w, h } = M;
  const cl = M.cl && M.cl.length === (w + 1) * (h + 1) ? M.cl : (M.cl = new Float32Array((w + 1) * (h + 1)));
  const L = M.light;
  for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) {
    let s2 = 0, n = 0;
    for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 0; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      const t = M.t[yy * w + xx];
      if (t === T_WALL || t === T_VOID) continue;
      s2 += L[yy * w + xx]; n++;
    }
    cl[y * (w + 1) + x] = n ? s2 / n : (M.d.amb ?? .2);
  }
}

function lightAt(M, x, y) {
  if (!inMap(M, x, y)) return 0;
  let l = M.light[(y | 0) * M.w + (x | 0)];
  for (const f of M.fx) if (f.flash && Math.hypot(f.x - x, f.y - y) < 4) l += .6;
  if (typeof P !== 'undefined' && P && P.augOn && P.augOn.light && Math.hypot(P.x - x, P.y - y) < 5) l += .5;
  return l;
}

// ---------- sight lines + automap shadowcasting ----------
function clearLine(M, x0, y0, x1, y1, mode = 0) {
  const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 3);
  let lx = -1, ly = -1;
  for (let s = 1; s < n; s++) {
    const x = (x0 + dx * s / n) | 0, y = (y0 + dy * s / n) | 0;
    if (x === lx && y === ly) continue;
    lx = x; ly = y;
    if (mode === 1 && x === (x1 | 0) && y === (y1 | 0)) return true;
    if (!inMap(M, x, y)) return false;
    if (M.opaque[y * M.w + x]) return false;
  }
  return true;
}

function computeVis(M, ox, oy, R = 24) {
  const { w, vis } = M; vis.fill(0);
  const sx = ox | 0, sy = oy | 0; if (!inMap(M, sx, sy)) return;
  const mark = (x, y) => { if (inMap(M, x, y)) { const i = y * w + x; vis[i] = 1; M.seen[i] = 1; } };
  mark(sx, sy);
  const op = (x, y) => !inMap(M, x, y) || M.opaque[y * w + x];
  const oct = [[1, 0, 0, 1], [0, 1, 1, 0], [0, -1, 1, 0], [-1, 0, 0, 1], [-1, 0, 0, -1], [0, -1, -1, 0], [0, 1, -1, 0], [1, 0, 0, -1]];
  function cast(row, start, end, xx, xy, yx, yy) {
    if (start < end) return; let newStart = 0;
    for (let j = row; j <= R; j++) {
      let dx = -j - 1, dy = -j, blocked = false;
      while (dx <= 0) {
        dx++;
        const X = sx + dx * xx + dy * xy, Y = sy + dx * yx + dy * yy;
        const l = (dx - .5) / (dy + .5), r = (dx + .5) / (dy - .5);
        if (start < r) continue; else if (end > l) break;
        if (dx * dx + dy * dy < R * R) mark(X, Y);
        if (blocked) { if (op(X, Y)) { newStart = r; continue; } else { blocked = false; start = newStart; } }
        else if (op(X, Y) && j < R) { blocked = true; cast(j + 1, start, l, xx, xy, yx, yy); newStart = r; }
      }
      if (blocked) break;
    }
  }
  for (const o of oct) cast(1, 1, 0, o[0], o[1], o[2], o[3]);
  M.visVer = M.ver;
}

// ---------- collision ----------
function passable(M, x, y, a) {
  if (!inMap(M, x, y)) return false;
  const i = (y | 0) * M.w + (x | 0), t = M.t[i];
  if (t === T_VENT) return !!(a && (a.crouch || a.small));
  if (M.block[i]) {
    if (M.block[i] === 1 && t === T_FENCE && a && (a.vault || (a.zHeight && a.zHeight > 0.7))) return true;
    return false;
  }
  if (t === T_DEEP && a && a.noSwim) return false;
  return true;
}
function circleFree(M, x, y, r, a) {
  for (let ty = Math.floor(y - r); ty <= Math.floor(y + r); ty++) {
    for (let tx = Math.floor(x - r); tx <= Math.floor(x + r); tx++) {
      if (passable(M, tx, ty, a)) continue;
      const cx = clamp(x, tx, tx + 1), cy = clamp(y, ty, ty + 1);
      if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) return false;
    }
  }
  return true;
}
function moveBody(M, a, dx, dy) {
  const r = a.r || .3; let moved = 0;
  const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / .2) || 1;
  for (let s = 0; s < n; s++) {
    const sx = dx / n, sy = dy / n;
    if (circleFree(M, a.x + sx, a.y, r, a)) { a.x += sx; moved = 1; }
    else if (sy === 0 && circleFree(M, a.x + sx, a.y + .08, r, a)) a.y += .04;
    else if (sy === 0 && circleFree(M, a.x + sx, a.y - .08, r, a)) a.y -= .04;
    if (circleFree(M, a.x, a.y + sy, r, a)) { a.y += sy; moved = 1; }
    else if (sx === 0 && circleFree(M, a.x + .08, a.y + sy, r, a)) a.x += .04;
    else if (sx === 0 && circleFree(M, a.x - .08, a.y + sy, r, a)) a.x -= .04;
  }
  return moved;
}

// ---------- snapshots ----------
const SAVE_KEYS = [
  'x', 'y', 'hp', 'dead', 'down', 'done', 'state', 'items', 'searched', 'gone', 'off', 'team',
  'face', 'unlocked', 'used', 'hacked', 'n', 'credits', 'alertT', 'sus', 'conv', 'met', 'hostile',
  'carried', 'flipDown', 'ang', 'locked', 'opened', 'boughtOut', 'ko', 'lit', 'routeI', 'home',
  'follow', 'bodyFound', 'awake', 'charm', 'denial', 'tag', 'hidden', 'wpn', 'img2',
];
function snapMap(M) {
  const ents = {}, spawned = [];
  for (const e of M.ents) {
    const o = {};
    for (const k of SAVE_KEYS) if (e[k] !== undefined && typeof e[k] !== 'function') o[k] = e[k];
    if (e.k === 'npc' && e.parts) o.parts = e.parts;
    if (/:s\d+$/.test(e.uid)) {
      const c = {};
      for (const k in e) if (typeof e[k] !== 'function' && (typeof e[k] !== 'object' || k === 'items' || k === 'route' || k === 'light')) c[k] = e[k];
      spawned.push(c);
    } else ents[e.uid] = o;
  }
  const doors = {};
  for (const k in M.doors) { const d = M.doors[k]; doors[k] = { open: d.open, unlocked: d.unlocked, hp: d.hp, broken: d.broken, lock: d.lock }; }
  return { layout: 1, ents, spawned, doors, removed: Object.assign({}, M.removed), decals: M.decals.slice(-80), lightsOut: M.lightsOut, broken: M.broken, alarm: 0, flags: M.flags || {} };
}
function restoreMap(M, s) {
  if (!s) return;
  for (const e of M.ents.slice()) {
    if (s.removed && s.removed[e.uid]) { removeEnt(M, e); continue; }
    const o = s.ents[e.uid]; if (o) Object.assign(e, o);
  }
  for (const c of s.spawned || []) {
    if (c.k === 'npc') { const e = Object.assign({}, c); spawnEnt(M, e); Object.assign(e, c); }
    else spawnEnt(M, Object.assign({}, c));
  }
  for (const k in s.doors || {}) if (M.doors[k]) { Object.assign(M.doors[k], s.doors[k]); M.doors[k].o = M.doors[k].open ? 1 : 0; }
  M.decals = s.decals || []; M.lightsOut = s.lightsOut || {}; M.broken = s.broken; M.flags = s.flags || {};
  if (M.broken) for (const k in M.broken) M.t[k] = T_FLOOR;
  if (M.id === 'air_hangar') {
    // Keep pre-fix saves from snapping the lounge couch back inside the x=35 partition wall!
    for (const e of M.ents) if (e.k === 'prop' && e.p === 'sofa' && e.y === 9 && e.x < 37) e.x = 37;
  }
  rebuildBlock(M); computeLight(M);
  M.geoDirty = 1;
}

// ---------- ASCII map builder (exact API used by dxh1..dxh10) ----------
function mk(w, h, fillCh = ' ') {
  const g = []; for (let y = 0; y < h; y++) g.push(Array(w).fill(fillCh));
  const B = {
    w, h, g,
    put(x, y, c) { if (y >= 0 && y < h && x >= 0 && x < w) g[y][x] = c; return B; },
    get(x, y) { return y >= 0 && y < h && x >= 0 && x < w ? g[y][x] : ' '; },
    fill(x, y, ww, hh, c) { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) B.put(i, j, c); return B; },
    rect(x, y, ww, hh, wall, floor) { B.fill(x, y, ww, hh, wall); if (floor) B.fill(x + 1, y + 1, ww - 2, hh - 2, floor); return B; },
    hline(x, y, n, c) { return B.fill(x, y, n, 1, c); },
    vline(x, y, n, c) { return B.fill(x, y, 1, n, c); },
    stamp(x, y, s) { const rows = s.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n'); rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== ' ') B.put(x + i, y + j, r[i]); }); return B; },
    scatter(x, y, ww, hh, c, n, seed = 1, on) { const r = srand(seed); for (let k = 0; k < n; k++) { const xx = x + ((r() * ww) | 0), yy = y + ((r() * hh) | 0); if (!on || on.includes(B.get(xx, yy))) B.put(xx, yy, c); } return B; },
    replace(x, y, ww, hh, from, to) { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) if (from.includes(B.get(i, j))) B.put(i, j, to); return B; },
    str() { return g.map(r => r.join('')).join('\n'); },
  };
  return B;
}
