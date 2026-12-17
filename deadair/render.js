// ===== DEAD AIR: three.js renderer, HUD, input and the main loop =====
import * as THREE from 'three';
import { drawWeapon, loadHandlessAtlas } from '../js/weapon-viewmodel.js';
import { openWeaponWorkbench } from '../js/weapon-workbench.js';
const workbenchMode = new URLSearchParams(location.search).has('workbench');
let previewWeapon;
const view = document.getElementById('view'), hud = document.getElementById('hud'), hc = hud.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas: view, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(65, 16 / 10, .1, 900); cam.rotation.order = 'YXZ';
const hemi = new THREE.HemisphereLight(0xffffff, 0x404030, 1.2), sun = new THREE.DirectionalLight(0xfff0d8, 1.6);
const plight = new THREE.PointLight(0xffd8a0, 0, 14, 1.2); scene.add(hemi, sun, sun.target, plight);
const pool = []; for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xffc080, 0, 13, 1.3); scene.add(l); pool.push(l); }
let world = new THREE.Group(); scene.add(world);
let rt = null, post = null; // retro mode render target + blit
window.RENDER = { renderer, scene };

// ---------- textures + materials ----------
const TX = {}, MT = {};
function T(name, src) { if (TX[name]) return TX[name]; const t = new THREE.CanvasTexture(src || tex(name)); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapNearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return TX[name] = t; }
// generated art is drawn smooth (filtered, mipmapped) unless Retro rendering is on; procedural fallbacks stay chunky
function smooth(t) { if (OPTS.retro) { t.magFilter = t.minFilter = THREE.NearestFilter; return t; } t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; }
function GT(name) { // a generated tile (spr/<name>.png, 1 frame) as a repeating texture, or null
  if (TX['gen:' + name]) return TX['gen:' + name]; const g = GEN[name === 'g_asphalt' ? 'g_road' : name]; if (!g) return null;
  let src = g; if (name === 'g_road') { src = cv(g.width, g.height); const x = src.getContext('2d'); x.drawImage(g, 0, 0); x.fillStyle = '#e8c030'; const w = Math.max(2, g.width / 32); for (let y = 0; y < g.height; y += g.height / 2) x.fillRect(g.width / 2 - w / 2, y + g.height / 8, w, g.height / 4); }
  else if (name.startsWith('g_')) { src = cv(g.width, g.height); const x = src.getContext('2d'); x.filter = 'saturate(.6)'; x.drawImage(g, 0, 0); } // the generated ground is too orange under a desert sun
  const t = new THREE.CanvasTexture(src); smooth(t); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return TX['gen:' + name] = t;
}
function M(name, o = {}) { if (name.startsWith('gen:')) { const k = name + JSON.stringify(o); return MT[k] || (MT[k] = new THREE.MeshLambertMaterial({ map: GT(name.slice(4)), ...o })); } const k = name + JSON.stringify(o); return MT[k] || (MT[k] = new THREE.MeshLambertMaterial({ map: T(name), ...o })); }
const spriteMats = new Map();
function sheetTex(c) { let t = c._t; if (!t) { t = c._t = new THREE.CanvasTexture(c); if (c.gen) smooth(t); else t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(.25, 1); } return t; }

// ---------- geometry merging (positions, normals, uvs, colors) ----------
function merge(geos) {
  let n = 0; for (const g of geos) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3); let o = 0;
  for (const g0 of geos) { const g = g0.index ? g0.toNonIndexed() : g0, c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); if (g.attributes.color) col.set(g.attributes.color.array, o * 3); else col.fill(1, o * 3, (o + c) * 3); o += c; }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); m.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); m.setAttribute('color', new THREE.BufferAttribute(col, 3)); return m;
}
// a textured quad from 4 corners (a,b,c,d counter-clockwise seen from the front), uv in metres/scale
function quad(a, b, c, d, uw, vh) {
  const g = new THREE.BufferGeometry(), p = [...a, ...b, ...c, ...a, ...c, ...d];
  const nrm = new THREE.Vector3().subVectors(new THREE.Vector3(...b), new THREE.Vector3(...a)).cross(new THREE.Vector3().subVectors(new THREE.Vector3(...d), new THREE.Vector3(...a))).normalize();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([...Array(6)].flatMap(() => [nrm.x, nrm.y, nrm.z]), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, uw, 0, uw, vh, 0, 0, uw, vh, 0, vh], 2)); return g;
}
function boxGeo(x, y, z, w, h, d, uvs = 2, rot = 0) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, pos = g.attributes.position, nr = g.attributes.normal; for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nr.getX(i)), ny = Math.abs(nr.getY(i)); const u = ny > .5 ? pos.getX(i) : nx > .5 ? pos.getZ(i) : pos.getX(i), v = ny > .5 ? pos.getZ(i) : pos.getY(i); uv.setXY(i, u / uvs, v / uvs); } if (rot) g.rotateY(rot); g.translate(x, y + h / 2, z); return g.toNonIndexed(); }

// ---------- scene building ----------
let mode = null, chunks = new Map(), towns = new Map(), sprites = new Map(), lights = [], doors = [], shots = new Map(), fxs = [], waterM = null, skyGroup = null;
function clearWorld() { scene.remove(world); world.traverse(o => { if (o.geometry) o.geometry.dispose(); }); world = new THREE.Group(); scene.add(world); chunks = new Map(); towns = new Map(); sprites.clear(); lights = []; doors = []; shots.clear(); fxs = []; waterM = null; }
function buildScene() {
  clearWorld(); mode = S.kind;
  if (S.kind === 'ext') { const w = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshLambertMaterial({ color: 0x3a6a8a, transparent: true, opacity: .82 })); w.rotation.x = -Math.PI / 2; w.position.y = -1; world.add(w); waterM = w; buildSky(); }
  else buildTiles(S.g);
}
// terrain chunk for one map cell
const CL = REGIONS.map(R => CLIMATE[R.cl]);
function buildChunk(ci, cj, seg) {
  const k = cellIdx(ci, cj), grp = new THREE.Group();
  const g = new THREE.PlaneGeometry(CELL, CELL, seg, seg); g.rotateX(-Math.PI / 2); g.translate((ci + .5) * CELL, 0, (cj + .5) * CELL);
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3), uv = g.attributes.uv, kc = k >= 0 && W.land[k] ? CL[W.reg[k]] : null, gtex = kc && GT(kc.gt);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = heightAt(x, z), kk = cellOf(x, z); pos.setY(i, h);
    const cl = kk >= 0 && W.land[kk] ? CL[W.reg[kk]] : { g: [0x6a6a70, 0x6a6a70] }, gen = gtex && cl.gt;
    const t = clamp((h - 10) / 160, 0, 1), c = new THREE.Color(cl.g[0]).lerp(new THREE.Color(cl.g[1]), t);
    if (h < .4) c.lerp(new THREE.Color(0xa89870), .6); if (h > 170) c.lerp(new THREE.Color(0xe8e8f0), clamp((h - 170) / 40, 0, 1));
    if (gen) c.lerp(new THREE.Color(0xffffff), .8); // the texture carries the colour; the tint just varies it
    const n = vnoise(x / 9, z / 9, 3) * .25 + .87; col[i * 3] = c.r * n; col[i * 3 + 1] = c.g * n; col[i * 3 + 2] = c.b * n;
    uv.setXY(i, x / 6, z / 6);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, gtex ? M('gen:' + kc.gt, { vertexColors: true }) : M('ground', { vertexColors: true })); grp.add(m);
  // highways: an asphalt ribbon laid on the ground, skipping town centres
  const rgeo = [];
  for (const R of roadsIn(ci, cj)) {
    const L = Math.hypot(R.bx - R.ax, R.bz - R.az), ux = (R.bx - R.ax) / L, uz = (R.bz - R.az) / L, px = -uz * 3.5, pz = ux * 3.5;
    for (let s = 0; s < L; s += 4) {
      const mx = R.ax + ux * (s + 2), mz = R.az + uz * (s + 2); if (Math.floor(mx / CELL) !== ci || Math.floor(mz / CELL) !== cj) continue;
      if (W.locs.some(o => o.kind !== 'dungeon' && Math.hypot(mx - (o.cx + .5) * CELL, mz - (o.cy + .5) * CELL) < (o.kind === 'city' ? 76 : o.kind === 'town' ? 52 : 36))) continue;
      const P0 = [R.ax + ux * s, R.az + uz * s], P1 = [R.ax + ux * (s + 4), R.az + uz * (s + 4)], hy = (x, z) => Math.max(heightAt(x, z), -.9) + .3;
      const a = [P0[0] - px, hy(P0[0] - px, P0[1] - pz), P0[1] - pz], b = [P0[0] + px, hy(P0[0] + px, P0[1] + pz), P0[1] + pz], c2 = [P1[0] + px, hy(P1[0] + px, P1[1] + pz), P1[1] + pz], d = [P1[0] - px, hy(P1[0] - px, P1[1] - pz), P1[1] - pz];
      const q = quad(a, b, c2, d, 1, 1), uvq = q.attributes.uv; for (let i = 0; i < uvq.count; i++) uvq.setY(i, (s + uvq.getY(i) * 4) / 7); rgeo.push(q);
    }
  }
  if (rgeo.length) { const rm = new THREE.Mesh(merge(rgeo), GT('g_road') ? M('gen:g_road', { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }) : M('cobble', { side: THREE.DoubleSide })); grp.add(rm); }
  if (seg >= 24 && k >= 0 && W.land[k]) { // flora as crossed quads
    const fl = floraFor(ci, cj).filter((f, i) => !(typeof herbPicked === 'function' && herbPicked(ci, cj, i, f))), geos = [];
    for (const f of fl) for (const a of [0, Math.PI / 2]) {
      const s = f.s * (FLORA_SIZE[f.kind] || 2), w = s;
      const q = quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, s, 0], [-w / 2, s, 0], 1, 1); q.rotateY(a); q.translate(f.x, f.y - .05, f.z);
      const ki = FLORA_KEYS.indexOf(f.kind), uvs = q.attributes.uv; for (let i = 0; i < uvs.count; i++) uvs.setX(i, (ki + uvs.getX(i)) / FLORA_KEYS.length);
      geos.push(q);
    }
    if (geos.length) grp.add(new THREE.Mesh(merge(geos), floraMat()));
  }
  return grp;
}
const FLORA_KEYS = Object.keys(FLORA);
// height of the square billboard = the thing's biggest dimension in metres
const FLORA_SIZE = { pine: 9, juniper: 4.5, pinyon: 4, cottonwood: 9, cactus: 4.5, sage: 1.3, rock: 1.8, bones: 1.2, reed: 1.8, joshua: 6, tufa: 8, mushroom: 3.6, card: 2.6, teacup: 3.4, clock: 2.6, door: 2.8, stairs: 4.5, chess: 4.5, slot: 1.9, neoncactus: 4.5, flamingo: 3.2, car: 4.6, rockface: 2.8, signpost: 2.6, pole: 8, billboard: 7, motelsign: 8 };
let FLM = null;
function floraMat() { if (FLM) return FLM; const C = Math.min(512, 8192 / FLORA_KEYS.length | 0), c = cv(C * FLORA_KEYS.length, C), x = c.getContext('2d'); x.imageSmoothingEnabled = !OPTS.retro;
  FLORA_KEYS.forEach((k, i) => { const g = GEN['f_' + k] || GEN['p_' + k]; if (g) { const fw = g.width / 4, s = Math.min(C / fw, C / g.height), dw = fw * s, dh = g.height * s; x.drawImage(g, 0, 0, fw, g.height, i * C + (C - dw) / 2, C - dh, dw, dh); } else { x.save(); x.translate(i * C + C / 4, C * .25); x.scale(C / 64, C / 64); FLORA[k](P(x)); x.restore(); } }); const t = new THREE.CanvasTexture(c); smooth(t); t.colorSpace = THREE.SRGBColorSpace; return FLM = new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide }); }
function updateChunks(force) {
  const pl = S.player, ci = Math.floor(pl.x / CELL), cj = Math.floor(pl.z / CELL), R = OPTS.distant ? 2 : 1, want = new Set();
  let built = 0;
  for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
    const key = (ci + a) + ',' + (cj + b), seg = Math.max(Math.abs(a), Math.abs(b)) <= 1 ? 32 : 10; want.add(key);
    const cur = chunks.get(key); if (cur && cur.seg === seg) continue;
    if (built > 0 && !force && cur) continue; // one rebuild per frame keeps walking smooth
    if (built > 1 && !force) continue;
    if (cur) world.remove(cur.g);
    const g = buildChunk(ci + a, cj + b, seg); world.add(g); chunks.set(key, { g, seg }); built++;
    const k = cellIdx(ci + a, cj + b); if (k >= 0 && W.locAt[k] >= 0 && !towns.has(W.locAt[k])) { const tg = buildTown(W.locs[W.locAt[k]]); world.add(tg); towns.set(W.locAt[k], tg); }
  }
  for (const [key, c] of chunks) if (!want.has(key)) { world.remove(c.g); c.g.traverse(o => o.geometry && o.geometry.dispose()); chunks.delete(key); }
  for (const [id, tg] of towns) { const o = W.locs[id]; if (Math.abs(o.cx - ci) > R || Math.abs(o.cy - cj) > R) { world.remove(tg); towns.delete(id); } }
}
const WALLTEX = { sage: 'adobe', salt: 'plaster', range: 'stone', pine: 'timber', lake: 'plaster' };
function buildTown(o) {
  const grp = new THREE.Group(), geo = {}, facades = []; const add = (m, g) => (geo[m] = geo[m] || []).push(g);
  if (o.kind === 'dungeon') {
    const E = dungeonEntrance(o), th = o.theme, wt = th === 'mine' ? 'wood' : th === 'lab' ? 'labwall' : th === 'studio' ? 'studiowall' : 'stone';
    add(wt, boxGeo(E.x - 3, E.y - 1, E.z, 2, E.h + 1, E.d)); add(wt, boxGeo(E.x + 3, E.y - 1, E.z, 2, E.h + 1, E.d)); add(wt, boxGeo(E.x, E.y + E.h - 1.5, E.z, 8, 2.5, E.d));
    add(wt, boxGeo(E.x, E.y - 1, E.z - 1, 4, E.h - 1.5, E.d - 2));
    add('dungeondoor', quad([E.x - 2, E.y, E.z + E.d / 2 - .9], [E.x + 2, E.y, E.z + E.d / 2 - .9], [E.x + 2, E.y + E.h - 2.5, E.z + E.d / 2 - .9], [E.x - 2, E.y + E.h - 2.5, E.z + E.d / 2 - .9], 2, 2));
  } else {
    const T2 = genTown(o), wall = GT('t_' + T2.style) ? 'gen:t_' + T2.style : (WALLTEX[T2.cl] || 'adobe'), y = T2.y;
    const street = ['vegas', 'alien', 'ranch'].includes(T2.style) && GT('g_asphalt') ? 'gen:g_asphalt' : GT(CLIMATE[T2.cl].gt) ? 'gen:' + CLIMATE[T2.cl].gt : 'cobble';
    const flat = (m, q, h) => add(m, quad([q[0], y + h, q[3]], [q[2], y + h, q[3]], [q[2], y + h, q[1]], [q[0], y + h, q[1]], (q[2] - q[0]) / 3, (q[3] - q[1]) / 3));
    for (const q of T2.streets) flat(street, q, .06);
    const sq = { vegas: 'gen:t_check', alien: 'gen:t_check', ghost: 'dirt', ranch: 'dirt', mining: 'dirt' }[T2.style] || 'cobble';
    for (const q of T2.squares) flat(sq === 'dirt' || GT(sq.slice(4)) ? sq : 'cobble', q, .08);
    for (const p of T2.props) for (const [m, g] of propGeo(p)) { g.rotateY(-(p.rot || 0) * Math.PI / 2); g.translate(p.x, y, p.z); add(m, g); }
    for (const B of T2.blds) {
      const fname = 'fa_' + T2.style + '_' + (B.type === 'diner' ? 'tavern' : B.type), fac = GEN[fname];
      if (fac) { buildFacade(B, T2, fname, fac, wall, add, facades); continue; }
      const wt = B.type === 'palace' ? 'stone' : B.type === 'temple' ? 'plaster' : wall;
      add(wt, boxGeo(B.x, y - 1, B.z, B.w, B.h + 1, B.d, 3));
      const rt = ['roof', 'roof2', 'roof3'][B.roof || 0];
      if (B.type === 'palace') { for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const tw = new THREE.CylinderGeometry(3, 3.4, B.h + 8, 8).toNonIndexed(); tw.translate(B.x + sx * B.w / 2, y + (B.h + 8) / 2, B.z + sz * B.d / 2); add('stone', tw); const cn = new THREE.ConeGeometry(3.8, 5, 8).toNonIndexed(); cn.translate(B.x + sx * B.w / 2, y + B.h + 10.5, B.z + sz * B.d / 2); add('roof', cn); } add('stone', boxGeo(B.x, y + B.h, B.z, B.w, 1.2, B.d)); }
      else if ((B.roof || 0) === 1 || B.type === 'temple') { const cn = new THREE.ConeGeometry(Math.hypot(B.w, B.d) / 2, B.type === 'temple' ? 9 : 4, 4).toNonIndexed(); cn.rotateY(Math.PI / 4); cn.scale(B.w / Math.hypot(B.w, B.d) * 1.42, 1, B.d / Math.hypot(B.w, B.d) * 1.42); cn.translate(B.x, y + B.h + (B.type === 'temple' ? 4.5 : 2), B.z); add(rt, cn); }
      else if ((B.roof || 0) === 2) { const hw = B.w / 2 + .4, hd = B.d / 2 + .4, top = y + B.h + 3; add(rt, quad([B.x - hw, y + B.h, B.z + hd], [B.x + hw, y + B.h, B.z + hd], [B.x + hw, top, B.z], [B.x - hw, top, B.z], B.w / 3, 2)); add(rt, quad([B.x + hw, y + B.h, B.z - hd], [B.x - hw, y + B.h, B.z - hd], [B.x - hw, top, B.z], [B.x + hw, top, B.z], B.w / 3, 2)); add(wt, quad([B.x - B.w / 2, y + B.h, B.z - B.d / 2], [B.x - B.w / 2, y + B.h, B.z + B.d / 2], [B.x - B.w / 2, top, B.z], [B.x - B.w / 2, top, B.z], 2, 1)); add(wt, quad([B.x + B.w / 2, y + B.h, B.z + B.d / 2], [B.x + B.w / 2, y + B.h, B.z - B.d / 2], [B.x + B.w / 2, top, B.z], [B.x + B.w / 2, top, B.z], 2, 1)); }
      else { add('roof2', boxGeo(B.x, y + B.h, B.z, B.w + .6, .5, B.d + .6, 3)); }
      // door + windows on the front face
      const dir = [[0, -1], [1, 0], [0, 1], [-1, 0]][B.door], nx = dir[0], nz = dir[1], tx = -nz, tz = nx, off = .06;
      const fx = B.dx + nx * off, fz = B.dz + nz * off, dw = B.type === 'palace' ? 2.4 : 1.1, dh = B.type === 'palace' ? 4.4 : 2.6;
      add('door', quad([fx - tx * dw, y, fz - tz * dw], [fx + tx * dw, y, fz + tz * dw], [fx + tx * dw, y + dh, fz + tz * dw], [fx - tx * dw, y + dh, fz - tz * dw], 1, 1));
      for (let side = 0; side < 4; side++) { // windows on all four faces
        const [snx, snz] = [[0, -1], [1, 0], [0, 1], [-1, 0]][side], stx = -snz, stz = snx, half = (side % 2 ? B.d : B.w) / 2, ox = B.x + snx * ((side % 2 ? B.w : B.d) / 2 + .06), oz = B.z + snz * ((side % 2 ? B.w : B.d) / 2 + .06);
        for (const s of [-1, 1]) for (let fl = 0; fl < Math.floor(B.h / 4); fl++) { if (side === B.door && fl === 0 && half * .6 < dw + 1) continue; const cx = ox + stx * s * half * .6, cz = oz + stz * s * half * .6, wy = y + 1.4 + fl * 3.6; add('win', quad([cx - stx * .7, wy, cz - stz * .7], [cx + stx * .7, wy, cz + stz * .7], [cx + stx * .7, wy + 1.4, cz + stz * .7], [cx - stx * .7, wy + 1.4, cz - stz * .7], 1, 1)); }
      }
      if (BUILDINGS[B.type].sign) { const sx = B.dx + nx * .5 + tx * (dw + .9), sz = B.dz + nz * .5 + tz * (dw + .9); add('sign:' + BUILDINGS[B.type].sign, quad([sx - tx * .6, y + 2.4, sz - tz * .6], [sx + tx * .6, y + 2.4, sz + tz * .6], [sx + tx * .6, y + 3.4, sz + tz * .6], [sx - tx * .6, y + 3.4, sz - tz * .6], 1, 1)); add('sign:' + BUILDINGS[B.type].sign, quad([sx + tx * .6, y + 2.4, sz + tz * .6], [sx - tx * .6, y + 2.4, sz - tz * .6], [sx - tx * .6, y + 3.4, sz - tz * .6], [sx + tx * .6, y + 3.4, sz + tz * .6], 1, 1)); }
    }
    if (T2.walls) { // stone curtain walls or a log palisade; a gap only where a street leaves town
      const Wl = T2.walls, H = Wl.half, h = Wl.h, wm = Wl.kind === 'palisade' ? 'wood' : wall, gw = Wl.gw || 5;
      [[0, -H, 0], [H, 0, 1], [0, H, 0], [-H, 0, 1]].forEach(([ax, az, rot], side) => {
        const open = Wl.gates.includes(side);
        for (const s of open ? [-1, 1] : [0]) { const seg = open ? H - gw : H * 2, c = open ? s * (gw + seg / 2) : 0; add(wm, rot ? boxGeo(T2.cx + ax, y - 2, T2.cz + az + c, Wl.kind === 'palisade' ? 1 : 2, h + 2, seg, 3) : boxGeo(T2.cx + ax + c, y - 2, T2.cz + az, seg, h + 2, Wl.kind === 'palisade' ? 1 : 2, 3)); }
        if (open && Wl.kind === 'stone') for (const s of [-1, 1]) add(wm, rot ? boxGeo(T2.cx + ax, y - 2, T2.cz + az + s * (gw + 1.5), 4, h + 5, 3, 3) : boxGeo(T2.cx + ax + s * (gw + 1.5), y - 2, T2.cz + az, 3, h + 5, 4, 3));
        if (open && Wl.kind === 'palisade') { const g = boxGeo(0, h + 1, 0, gw * 2 + 2, 1.2, 1.2, 2); if (rot) g.rotateY(Math.PI / 2); g.translate(T2.cx + ax, y - 2, T2.cz + az); add('wood', g); }
      });
      if (Wl.kind === 'stone') for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(wm, boxGeo(T2.cx + sx * H, y - 2, T2.cz + sz * H, 5, h + 6, 5, 3));
    }
  }
  for (const k in geo) {
    let mat;
    if (k === 'win') mat = isNight() ? new THREE.MeshBasicMaterial({ map: T('windowlit'), side: THREE.DoubleSide }) : M('window', { side: THREE.DoubleSide });
    else if (k === 'door' || k === 'dungeondoor') mat = M(k, { side: THREE.DoubleSide });
    else if (k.startsWith('sign:')) mat = new THREE.MeshLambertMaterial({ map: T(k, signArt(k.slice(5))), side: THREE.DoubleSide });
    else if (k.startsWith('neon') || k === 'screen') mat = new THREE.MeshBasicMaterial({ map: T(k), side: THREE.DoubleSide });
    else if (k === 'beam') mat = new THREE.MeshBasicMaterial({ color: 0xfff4d0, transparent: true, opacity: isNight() ? .22 : .06, depthWrite: false, side: THREE.DoubleSide });
    else if (k === 'water') mat = M(k, { side: THREE.DoubleSide });
    else mat = M(k);
    const mesh = new THREE.Mesh(merge(geo[k]), mat); if (k === 'win') mesh.userData.win = 1; grp.add(mesh);
  }
  for (const f of facades) grp.add(f);
  grp.userData.night = isNight();
  return grp;
}
// town landmarks, built around their own origin (ground = 0); buildTown turns and places them. Footprints match PROP in world.js
function propGeo(p) {
  const out = [], b = (m, x, y, z, w, h, d) => out.push([m, boxGeo(x, y, z, w, h, d, 2)]);
  const cyl = (m, x, y, z, r0, r1, h, seg = 12) => { const g = new THREE.CylinderGeometry(r0, r1, h, seg).toNonIndexed(); g.translate(x, y + h / 2, z); out.push([m, g]); return g; };
  const cone = (m, x, y, z, r, h, seg = 12) => { const g = new THREE.ConeGeometry(r, h, seg).toNonIndexed(); g.translate(x, y + h / 2, z); out.push([m, g]); return g; };
  ({
    fountain: () => { cyl('stone', 0, 0, 0, 3.5, 3.6, .8, 16); cyl('water', 0, .7, 0, 3.1, 3.1, .12, 16); cyl('stone', 0, 0, 0, .5, .6, 2.6); cyl('stone', 0, 2.4, 0, 1.4, .6, .4); cyl('water', 0, 2.5, 0, .25, .9, 1.4, 8); },
    statue: () => { b('stone', 0, 0, 0, 3.2, 1.6, 3.2); b('gold', 0, 1.6, 0, 1.2, 2.6, .9); b('gold', 0, 4, 0, 2.6, .9, 1); b('gold', -1.5, 4.2, 0, .7, 2.2, .7); b('gold', 1.5, 4.6, 0, .7, .7, 2.2); b('gold', 0, 4.9, 0, .8, .9, .8); b('gold', -.35, .2, 0, .5, 1.5, .6); },
    pylon: () => { b('steel', 0, 0, 0, .7, 10, .7); b('neonpink', 0, 8.5, 0, 1.8, 4, .5); b('neoncyan', 0, 12.8, 0, 1.2, 1.2, 1.2); },
    headframe: () => { for (const [x, z] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) b('wood', x, 0, z, .6, 14, .6); for (const h of [4, 8, 12]) { b('wood', 0, h, -2.6, 5.8, .4, .4); b('wood', 0, h, 2.6, 5.8, .4, .4); b('wood', -2.6, h, 0, .4, .4, 5.8); b('wood', 2.6, h, 0, .4, .4, 5.8); } b('wood', 0, 14, 0, 6, .6, 6); const w = cyl('steel', 0, 0, 0, 2.2, 2.2, .4, 16); w.translate(0, -.2, 0); w.rotateX(Math.PI / 2); w.translate(0, 16.4, 0); },
    tank: () => { for (const [x, z] of [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]]) b('wood', x, 0, z, .4, 8, .4); cyl('wood', 0, 8, 0, 2.5, 2.5, 4); cone('roof', 0, 12, 0, 2.8, 1.6); },
    well: () => { cyl('stone', 0, 0, 0, 1.3, 1.3, 1); b('wood', -1.1, 0, 0, .2, 2.6, .2); b('wood', 1.1, 0, 0, .2, 2.6, .2); b('roof3', 0, 2.6, 0, 3, .2, 1.6); },
    windmill: () => { b('steel', 0, 0, 0, .5, 12, .5); for (let i = 0; i < 4; i++) { const g = new THREE.BoxGeometry(.25, 3.2, .05).toNonIndexed(); g.translate(0, 1.7, 0); g.rotateZ(i * Math.PI / 2 + .4); g.translate(0, 12, .4); out.push(['steel', g]); } b('steel', 0, 11.7, -1.2, .1, .8, 2.4); },
    corral: () => { for (const h of [.5, 1.1]) { b('wood', 0, h, -6, 12, .2, .2); b('wood', 0, h, 6, 12, .2, .2); b('wood', -6, h, 0, .2, .2, 12); b('wood', 6, h, -3.5, .2, .2, 5); } for (const [x, z] of [[-6, -6], [6, -6], [-6, 6], [6, 6], [0, -6], [0, 6], [-6, 0]]) b('wood', x, 0, z, .3, 1.5, .3); b('wood', 0, 0, 0, 2.4, .7, .9); },
    gazebo: () => { cyl('wood', 0, 0, 0, 4, 4, .4, 8); for (let i = 0; i < 8; i++) cyl('wood', Math.cos(i * Math.PI / 4) * 3.6, .4, Math.sin(i * Math.PI / 4) * 3.6, .15, .15, 2.8, 6); cone('roof', 0, 3.2, 0, 4.7, 2.6, 8); },
    flagpole: () => { cyl('steel', 0, 0, 0, .1, .16, 12, 8); b('cloth', 0, 10, 1.2, .05, 1.4, 2.2); },
    saucer: () => { cyl('steel', 0, 0, 0, .4, .5, 6, 8); cyl('steel', 0, 6, 0, 4.6, 2, .9, 20); cyl('steel', 0, 5.6, 0, 2, 4.6, .4, 20); cyl('neoncyan', 0, 6.9, 0, 1.4, 2.2, 1.1, 16); },
    dish: () => { b('steel', 0, 0, 0, 2, 2.2, 2); const g = cyl('white', 0, 0, 0, 3.2, .5, 1, 16); g.translate(0, -.5, 0); g.rotateX(-.7); g.translate(0, 3.6, 0); b('steel', 0, 2.2, 0, .3, 1.8, .3); },
    obelisk: () => { b('white', 0, 0, 0, 3, .8, 3); b('white', 0, .8, 0, 1.8, 11, 1.8); cone('white', 0, 11.8, 0, 1.3, 2.4, 4).rotateY(Math.PI / 4); },
    monolith: () => b('stone', 0, 0, 0, 1.6, p.h || 5, .8),
    spire: () => { cyl('stone', 0, 0, 0, 2.4, 3, 24, 8); cone('roof', 0, 24, 0, 3.2, 9, 8); b('neonpink', 0, 18, 2.6, 1.6, .6, .3); },
    clocktower: () => { b('brick', 0, 0, 0, 4, 14, 4); b('stone', 0, 14, 0, 4.6, 1, 4.6); cone('roof', 0, 15, 0, 3.4, 4, 4).rotateY(Math.PI / 4); for (const [x, z, w, d] of [[0, 2.05, 2.4, .1], [0, -2.05, 2.4, .1], [2.05, 0, .1, 2.4], [-2.05, 0, .1, 2.4]]) b('clockface', x, 10.5, z, w, 2.4, d); },
    screen: () => { b('steel', -6, 0, 0, .5, 9, .5); b('steel', 6, 0, 0, .5, 9, .5); b('steel', 0, 3, -.1, 14.4, 6.4, .5); b('screen', 0, 3.2, .2, 13.6, 5.8, .1); },
    stack: () => { cyl('brick', 0, 0, 0, 1.1, 1.7, 20, 10); cyl('steel', 0, 19, 0, 1.25, 1.25, .8, 10); },
    xmastree: () => { cyl('wood', 0, 0, 0, .5, .6, 2); cone('needles', 0, 1.5, 0, 4, 4.5, 10); cone('needles', 0, 4.5, 0, 3.1, 4, 10); cone('needles', 0, 7.5, 0, 2.1, 3.5, 10); cyl('pumpkin', 0, 10.6, 0, .9, .9, 1.1, 10); for (let i = 0; i < 10; i++) { const a = i * 2.4, h = 2 + (i % 5) * 1.5; b(i % 2 ? 'neonpink' : 'neongold', Math.cos(a) * (3.6 - h * .35), h, Math.sin(a) * (3.6 - h * .35), .4, .4, .4); } },
    padlock: () => { b('gold', 0, 0, 0, 6, 4.2, 2.4); b('steel', -2.1, 4.2, 0, .8, 2.6, .8); b('steel', 2.1, 4.2, 0, .8, 2.6, .8); b('steel', 0, 6.4, 0, 5, .8, .8); b('stone', 0, 1.2, 1.25, .8, 1.4, .1); },
    ramp: () => { const g = new THREE.BoxGeometry(5, .5, 14).toNonIndexed(); g.rotateX(-.32); g.translate(0, 2.2, 0); out.push(['wood', g]); for (const z of [-2, 2, 6]) { b('wood', -2.2, 0, z, .4, 2.2 + z * .33, .4); b('wood', 2.2, 0, z, .4, 2.2 + z * .33, .4); } },
    pool: () => { b('plaster', 0, 0, -3.8, 12, .9, .4); b('plaster', 0, 0, 3.8, 12, .9, .4); b('plaster', -5.8, 0, 0, .4, .9, 8); b('plaster', 5.8, 0, 0, .4, .9, 8); const w = new THREE.PlaneGeometry(11.6, 7.6).toNonIndexed(); w.rotateX(-Math.PI / 2); w.translate(0, .6, 0); out.push(['water', w]); cone('steel', 1.5, .6, .5, .6, 1.4, 3).rotateZ(0); },
    catsign: () => { b('steel', 0, 0, 0, .7, 9, .7); b('neongold', 0, 8, 0, 5.4, 3.6, .5); cone('neongold', -1.8, 11.4, 0, .9, 1.4, 4); cone('neongold', 1.8, 11.4, 0, .9, 1.4, 4); b('neonpink', -1.1, 9.8, .3, .6, .6, .1); b('neonpink', 1.1, 9.8, .3, .6, .6, .1); },
    searchlight: () => { cyl('steel', 0, 0, 0, .7, .9, 1.6, 10); const g = cone('beam', 0, 0, 0, 2.2, 60, 10); g.translate(0, -30, 0); g.rotateX(Math.PI); g.rotateZ(.18); g.translate(0, 31, 0); },
  })[p.k]();
  return out;
}
// a building wearing its generated front: the facade quad sets the height (mining towns get a false front taller than the roof)
function buildFacade(B, T2, fname, fac, wall, add, facades) {
  const y = T2.y, front = B.door % 2 ? B.d : B.w, ar = fac.height / (fac.width / (SPRITES[fname]?.n || 1)), fh = clamp(front * ar, 4, 22);
  const boxH = T2.style === 'mining' || T2.style === 'ghost' ? fh * .72 : fh * .97;
  add(wall, boxGeo(B.x, y - 1, B.z, B.w, boxH + 1, B.d, 3)); add('roof2', boxGeo(B.x, y + boxH, B.z, B.w + .4, .4, B.d + .4, 3));
  const dir = [[0, -1], [1, 0], [0, 1], [-1, 0]][B.door], nx = dir[0], nz = dir[1], tx = -nz, tz = nx, fx = B.dx + nx * .08, fz = B.dz + nz * .08, hw = front / 2;
  const q = quad([fx + tx * hw, y, fz + tz * hw], [fx - tx * hw, y, fz - tz * hw], [fx - tx * hw, y + fh, fz - tz * hw], [fx + tx * hw, y + fh, fz + tz * hw], 1, 1); // wound so the sign reads left-to-right from the street
  const neon = ['vegas', 'alien', 'ranch'].includes(T2.style) && GEN[fname + '_neon'], mat = new THREE.MeshLambertMaterial({ map: facTex(fname), side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: neon ? facTex(fname + '_neon') : null, emissiveIntensity: neon ? (isNight() ? .75 : .1) : 0 });
  const m = new THREE.Mesh(q, mat); m.userData.neon = !!neon; facades.push(m);
  // the other three faces get plain windows
  for (let side = 0; side < 4; side++) {
    if (side === B.door) continue;
    const [snx, snz] = [[0, -1], [1, 0], [0, 1], [-1, 0]][side], stx = -snz, stz = snx, half = (side % 2 ? B.d : B.w) / 2, ox = B.x + snx * ((side % 2 ? B.w : B.d) / 2 + .06), oz = B.z + snz * ((side % 2 ? B.w : B.d) / 2 + .06);
    for (const s of [-1, 1]) for (let fl = 0; fl < Math.floor(boxH / 4); fl++) { const cx = ox + stx * s * half * .55, cz = oz + stz * s * half * .55, wy = y + 1.4 + fl * 3.6; add('win', quad([cx - stx * .7, wy, cz - stz * .7], [cx + stx * .7, wy, cz + stz * .7], [cx + stx * .7, wy + 1.4, cz + stz * .7], [cx - stx * .7, wy + 1.4, cz - stz * .7], 1, 1)); }
  }
}
function facTex(name) { if (TX['fac:' + name]) return TX['fac:' + name]; const g = GEN[name], t = new THREE.CanvasTexture(g); smooth(t); t.colorSpace = THREE.SRGBColorSpace; return TX['fac:' + name] = t; }
function signArt(kind) {
  const c = cv(32, 32), q = P(c.getContext('2d')); q.r('#4a3018', 0, 0, 32, 32); q.r('#c8a868', 2, 2, 28, 28);
  ({ mug: () => { q.r('#e0e0e0', 9, 10, 12, 14); q.r('#c08020', 10, 13, 10, 10); q.l('#e0e0e0', 2, [21, 13, 25, 15, 21, 21]); }, bag: () => { q.e('#8a6a3a', 16, 19, 8, 8); q.r('#5a3a1a', 13, 8, 6, 4); },
    shield: () => { q.p('#5a6a8a', [8, 7, 24, 7, 24, 17, 16, 26, 8, 17]); q.r('#c0c0c0', 15, 8, 2, 16); }, sword: () => { q.l('#c0c0c8', 3, [8, 24, 24, 8]); q.l('#6a4a20', 3, [7, 19, 13, 25]); },
    flask: () => { q.e('#40c060', 16, 21, 7, 6); q.r('#a0c0c0', 14, 8, 4, 8); }, coin: () => { q.e('#e0c040', 16, 16, 9, 9); q.t('#8a6a10', '$', 16, 20, 10); }, eye: () => { q.e('#fff', 16, 16, 10, 6); q.e('#c03080', 16, 16, 4, 4); q.e('#20e080', 16, 16, 2, 2); },
    star: () => { q.p('#ff40c0', [16, 5, 19, 13, 27, 13, 21, 18, 23, 26, 16, 21, 9, 26, 11, 18, 5, 13, 13, 13]); }, fist: () => { q.r('#c89870', 10, 10, 12, 12); q.r('#a07850', 10, 14, 12, 1); q.r('#a07850', 10, 18, 12, 1); },
    key: () => { q.e('#c0a040', 11, 16, 5, 5); q.r('#c0a040', 15, 15, 12, 3); q.r('#c0a040', 23, 18, 2, 4); }, crown: () => { q.p('#e0c040', [6, 22, 6, 10, 11, 16, 16, 8, 21, 16, 26, 10, 26, 22]); } })[kind]();
  return c;
}
// interiors + dungeons from a tile grid
function buildTiles(g) {
  const th = g.int ? null : THEMES[g.theme], T2 = g.T, H = g.wallH;
  const st = g.int && S.o ? (S.o.kind === 'oddity' ? 'diner' : REGIONS[S.o.reg].st) : null, gen = n => GT(n) ? 'gen:' + n : null;
  const iw = st && ({ vegas: g.theme === 'house' || g.theme === 'tavern' ? 'gen:t_wallpaper' : 'gen:t_vegas', diner: 'gen:t_wallpaper', ghost: 'gen:t_ghost' }[st] || gen('t_' + st)), ifl = st && ({ vegas: 'gen:t_carpet', alien: 'gen:t_check', diner: 'gen:t_check', ghost: 'dirt' }[st] || (g.theme === 'temple' ? 'gen:t_check' : 'gen:t_planks'));
  const wt = g.int ? (iw && GT(iw.slice(4)) ? iw : (g.theme === 'palace' ? 'stone' : g.theme === 'temple' ? 'plaster' : g.theme === 'house' ? 'timber' : 'wood')) : th.wall;
  const ft = g.int ? (ifl && (ifl === 'dirt' || GT(ifl.slice(4))) ? ifl : (g.theme === 'palace' || g.theme === 'temple' ? 'flag' : 'wood')) : th.floor, ct = g.int ? 'wood' : th.ceil;
  const geo = { [wt]: [], [ft]: [], [ct]: [] }; const add = (m, q) => (geo[m] = geo[m] || []).push(q);
  const us = 2;
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const k = y * g.w + x; if (g.solid[k]) continue; const h = g.hgt[k], x0 = x * T2, x1 = x0 + T2, z0 = y * T2, z1 = z0 + T2;
    add(ft, quad([x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], T2 / us, T2 / us));
    add(ct, quad([x0, h + H, z0], [x1, h + H, z0], [x1, h + H, z1], [x0, h + H, z1], T2 / us, T2 / us));
    for (const [ox, oy, a, b] of [[0, -1, [x1, z0], [x0, z0]], [1, 0, [x1, z1], [x1, z0]], [0, 1, [x0, z1], [x1, z1]], [-1, 0, [x0, z0], [x0, z1]]]) {
      const nx = x + ox, ny = y + oy, nk = ny * g.w + nx, out = nx < 0 || ny < 0 || nx >= g.w || ny >= g.h;
      if (out || g.solid[nk]) { add(wt, quad([a[0], h, a[1]], [b[0], h, b[1]], [b[0], h + H, b[1]], [a[0], h + H, a[1]], T2 / us, H / us)); continue; }
      const nh = g.hgt[nk];
      if (nh > h) { add(wt, quad([a[0], h, a[1]], [b[0], h, b[1]], [b[0], nh, b[1]], [a[0], nh, a[1]], T2 / us, (nh - h) / us)); }
      if (nh < h) { add(wt, quad([a[0], nh + H, a[1]], [b[0], nh + H, b[1]], [b[0], h + H, b[1]], [a[0], h + H, a[1]], T2 / us, (h - nh) / us)); }
    }
  }
  for (const k in geo) if (geo[k].length) world.add(new THREE.Mesh(merge(geo[k]), M(k, k === wt ? { side: THREE.DoubleSide } : {})));
  // doors
  for (const D of g.doors) {
    const c = tileC(g, D.tx, D.ty), h = g.hgt[D.ty * g.w + D.tx], piv = new THREE.Group();
    const along = D.axis === 'x'; // corridor runs along z if walls are on x sides
    const w = T2, dm = new THREE.Mesh(new THREE.BoxGeometry(w, H - .2, .2), M('dungeondoor')); dm.position.set(w / 2, (H - .2) / 2, 0);
    piv.add(dm); piv.position.set(along ? c.x - w / 2 : c.x, h, along ? c.z : c.z - w / 2); if (!along) piv.rotation.y = -Math.PI / 2;
    piv.userData = { D, base: piv.rotation.y }; world.add(piv); doors.push(piv);
  }
  // fixed things
  for (const t of g.things) {
    const y = tileFloor(g, t.x, t.z);
    if (t.kind === 'exit') {
      // a door on the nearest wall
      const tx = Math.floor(t.x / T2), tz = Math.floor(Math.min(t.z, g.h * T2 - .01) / T2); let side = null;
      if (g.int) side = [0, 1]; else for (const s of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { const nk = (tz + s[1]) * g.w + tx + s[0]; if (g.solid[nk]) { side = s; break; } }
      if (!side) side = [0, -1];
      const cx = (tx + .5) * T2 + side[0] * (T2 / 2 - .05), cz = g.int ? t.z : (tz + .5) * T2 + side[1] * (T2 / 2 - .05), px = -side[1], pz = side[0], dw = 1.1;
      const q = quad([cx - px * dw, y, cz - pz * dw], [cx + px * dw, y, cz + pz * dw], [cx + px * dw, y + 2.6, cz + pz * dw], [cx - px * dw, y + 2.6, cz - pz * dw], 1, 1);
      const m = new THREE.Mesh(q, new THREE.MeshLambertMaterial({ map: T('door'), side: THREE.DoubleSide, emissive: 0x302010 })); world.add(m);
      t.x = cx - side[0] * .6; t.z = cz - side[1] * .6; // the "use" point sits just in front of it
    } else if (t.kind === 'deco') {
      const box = { counter: [3, 1.1, .7, 'counter'], bed: [2, .6, 1.2, 'cloth'], bench: [2.4, .5, .6, 'wood'], altar: [2.2, 1.2, 1, 'altar'], throne: [1.4, 2.6, 1.2, 'cloth'], table: g.int ? [1.6, .9, 1, 'wood'] : null }[t.what];
      if (box) { const g2 = boxGeo(t.x, y, t.z, box[0], box[1], box[2], 1); world.add(new THREE.Mesh(g2, M(box[3]))); }
      else addStatic(DECO[t.what] ? 'd:' + t.what : 'd:crate', t.x, y, t.z, ['banner'].includes(t.what) ? 3 : ['camera', 'light', 'tank', 'console'].includes(t.what) ? 2 : 1.3);
    } else if (t.kind === 'shelf') { const g2 = boxGeo(t.x, y, t.z, 1.2, 2.6, 1.2, 1.3); world.add(new THREE.Mesh(g2, M('shelf'))); }
    else if (t.kind === 'light') { if (!t.int) addStatic('d:torch', t.x, y + .2, t.z, 1.6, true); lights.push({ x: t.x, y: y + 2.4, z: t.z, c: t.c, i: t.int ? 26 : 16 }); }
  }
}
// a sprite that never moves (deco): cylindrical billboard
const statics = [];
function addStatic(key, x, y, z, h, anim) {
  const kind = key.slice(2), c = decoSheet(kind), t = sheetTex(c).clone(); t.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(h * (c.aspect || 32 / 48), h), new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide, emissive: anim ? 0xffa040 : 0x000000, emissiveIntensity: anim ? .7 : 0 }));
  m.geometry.translate(0, h / 2, 0); m.position.set(x, y, z); m.userData = { bill: 1, anim }; world.add(m); statics.push(m);
}
let sky = null, moon = null;
function buildSky() {
  sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, band: { value: new THREE.Color() }, time: { value: 0 }, trip: { value: 0 } },
    vertexShader: 'varying vec3 vp; void main(){ vp = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 band; uniform float time; uniform float trip; varying vec3 vp;
void main(){ float h = clamp(vp.y, -.1, 1.); vec3 c = mix(hor, top, pow(max(h, 0.), .6));
  float a = atan(vp.z, vp.x); float b = sin(h * 26. + sin(a * 3. + time * .07) * 2. + time * .11);
  c = mix(c, band, smoothstep(.55, 1., b) * (.10 + trip * .25) * (1. - h));
  gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
}` }));
  sky.renderOrder = -10; sky.frustumCulled = false; world.add(sky);
  if (GEN.p_moon) { const t = sheetTex(GEN.p_moon).clone(); t.needsUpdate = true; moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false, depthWrite: false, transparent: true })); moon.renderOrder = -9; world.add(moon); }
}

// ---------- per-frame sync ----------
function entHeight(e) { if (e.type === 'mon') return MONSTERS[e.kind].h; if (e.big) return 5.5; if (e.role === 'caterpillar') return 4.6; if (e.role === 'ghost') return 2.1; return 1.8; }
function syncSprites() {
  const seen = new Set(), list = S.ents.concat(S.items || []);
  for (const e of list) {
    seen.add(e.id); let s = sprites.get(e.id);
    if (!s) {
      let c, h;
      if (e.items) { const q = e.items.some(i => i.k === 'quest'), k = q ? 'quest' : e.chest ? 'chest' : e.corpse ? 'remains' : 'loot'; c = decoSheet(k); h = c.gen ? { quest: .6, chest: .8, remains: .4, loot: .5 }[k] : q ? 1.2 : 1; }
      else { c = entSheet(e); h = entHeight(e) * (c.fig || 1); } // generated strips: the idle figure is entHeight tall, taller attack poses stick up
      const t = sheetTex(c).clone(); t.needsUpdate = true;
      const mat = new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide, transparent: e.role === 'ghost' || e.kind === 'ghost' || e.kind === 'wraith', opacity: e.role === 'ghost' ? .9 : 1, emissive: e.role === 'ghost' || e.role === 'engine' ? 0x8080a0 : 0, emissiveMap: e.role === 'engine' || e.role === 'ghost' ? t : null });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(h * (c.aspect || 32 / 48), h), mat); m.geometry.translate(0, h / 2, 0); world.add(m);
      s = { m, t }; sprites.set(e.id, s);
    }
    s.m.position.set(e.x, e.y, e.z);
    let f = 0; if (!e.items) { f = e.state === 'walk' ? (Math.floor(e.anim * 5) % 2 ? 1 : 2) : e.state === 'attack' && e.anim < .35 ? 3 : e.state === 'cast' && e.anim < .4 ? 3 : (e.role === 'ghost' || e.role === 'engine' ? Math.floor(e.anim * 2) % 2 : 0); }
    else if (e.items.some(i => i.k === 'quest')) f = Math.floor(performance.now() / 300) % 2;
    s.t.offset.x = f / 4;
    s.m.material.color.setHex(e.hurt > 0 ? 0xff6060 : e.para > 0 ? 0x80c0ff : e.asleep && e.type === 'mon' ? 0x8080a8 : 0xffffff);
    const lying = !e.items && (e.down > 0 || (e.asleep && e.type === 'npc')); s.m.rotation.z = lying ? Math.PI / 2 : 0; // knocked out, or asleep in bed
    if (lying) { const gp = s.m.geometry.parameters, yaw = cam.rotation.y; s.m.position.y += gp.width / 2 + (e.asleep ? .45 : -.2); s.m.position.x += Math.cos(yaw) * gp.height / 2; s.m.position.z -= Math.sin(yaw) * gp.height / 2; } // turned on the feet: slide back to centre
    if (e.kind && MONSTERS[e.kind].fade) { s.m.material.transparent = true; s.m.material.alphaTest = .05; s.m.material.opacity = .25 + .75 * Math.abs(Math.sin(e.anim * .9)); }
  }
  for (const [id, s] of sprites) if (!seen.has(id)) { world.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); sprites.delete(id); }
  const yaw = cam.rotation.y;
  for (const [, s] of sprites) s.m.rotation.y = yaw;
  for (const m of statics) if (m.parent) { m.rotation.y = yaw; if (m.userData.anim) m.material.map.offset.x = (Math.floor(performance.now() / 160) % 2) / 4; }
  // shots
  const live = new Set();
  for (const s of S.shots) {
    live.add(s); let m = shots.get(s);
    if (!m) { m = new THREE.Sprite(new THREE.SpriteMaterial({ color: elCol(s.el || (s.arrow ? 'arrow' : 'magic')), blending: s.arrow ? THREE.NormalBlending : THREE.AdditiveBlending, map: glowTex() })); m.scale.setScalar(s.arrow ? .25 : s.spell && s.spell.tg === 'area' ? .9 : .6); world.add(m); shots.set(s, m); }
    m.position.set(s.x, s.y, s.z);
  }
  for (const [s, m] of shots) if (!live.has(s)) { world.remove(m); shots.delete(s); }
  for (const p of doors) { const D = p.userData.D; const tgt = p.userData.base + (D.open ? -1.45 : 0); p.rotation.y += (tgt - p.rotation.y) * .2; }
  // bursts
  for (const f of fxs.slice()) { f.t += 1 / 60; f.m.scale.setScalar(f.s * (1 + f.t * 4)); f.m.material.opacity = Math.max(0, 1 - f.t * 2.5); if (f.t > .4) { world.remove(f.m); fxs.splice(fxs.indexOf(f), 1); } }
}
const EL_COL = { fire: 0xff7020, frost: 0x80d0ff, shock: 0xc0a0ff, magic: 0xff40e0, arrow: 0xd0c0a0, blood: 0xa01010 };
const elCol = el => EL_COL[el] || 0xffffff;
let GLOW = null; function glowTex() { if (GLOW) return GLOW; const c = cv(32, 32), x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.4, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return GLOW = new THREE.CanvasTexture(c); }
function burst(x, y, z, el, big) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ color: elCol(el), map: glowTex(), transparent: true, blending: el === 'blood' ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false })); m.position.set(x, y, z); world.add(m); fxs.push({ m, t: 0, s: big ? 3 : el === 'blood' ? .5 : 1 }); }

// the stagecoach: boxes and cylinders, front toward -z; S.ride carries it, otherwise it waits at the local stop
let COACH = null;
function coachMesh() {
  const g = new THREE.Group(), mat = c => new THREE.MeshLambertMaterial({ color: c }), add = (geo, m, x, y, z, p = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
  const red = mat(0x7a2a22), dark = mat(0x2a1a12), wood = mat(0x8a6038), brass = mat(0xc8a040), horse = [mat(0x5a3a22), mat(0x2a2220)];
  add(new THREE.BoxGeometry(1.7, 1.5, 2.4), red, 0, 1.55, .4); add(new THREE.BoxGeometry(1.85, .12, 2.6), dark, 0, 2.36, .4);
  for (const x of [-.86, .86]) { add(new THREE.BoxGeometry(.04, .5, .7), mat(0x302820), x, 1.75, .4); add(new THREE.BoxGeometry(.06, .06, 2.4), brass, x, 1.2, .4); }
  add(new THREE.BoxGeometry(1.7, .14, .5), wood, 0, 1.7, -1.1); add(new THREE.BoxGeometry(1.7, .1, .6), wood, 0, 1.0, -1.45); add(new THREE.BoxGeometry(1.7, .5, .08), wood, 0, 1.95, -.86);
  g.userData.wheels = [];
  for (const [x, z, r] of [[-.98, -.5, .5], [.98, -.5, .5], [-.98, 1.3, .7], [.98, 1.3, .7]]) { const w = add(new THREE.CylinderGeometry(r, r, .1, 12), dark, x, r, z); w.rotation.z = Math.PI / 2; g.userData.wheels.push(w); }
  for (const x of [-.3, .3]) add(new THREE.BoxGeometry(.06, .06, 3.6), wood, x, .9, -3.2);
  const dr = new THREE.Group(); dr.position.set(-.45, 1.77, -1.1); g.add(dr); add(new THREE.BoxGeometry(.42, .6, .3), mat(0x3a4250), 0, .32, 0, dr); add(new THREE.SphereGeometry(.14, 8, 6), mat(0xc89070), 0, .78, 0, dr); add(new THREE.CylinderGeometry(.22, .22, .04, 10), dark, 0, .9, 0, dr); add(new THREE.CylinderGeometry(.13, .14, .16, 10), dark, 0, .98, 0, dr);
  g.userData.legs = [];
  for (const [i, x] of [[0, -.55], [1, .55]]) {
    const h = new THREE.Group(); h.position.set(x, 0, -3.9); g.add(h); const m = horse[i];
    add(new THREE.BoxGeometry(.5, .6, 1.6), m, 0, 1.35, 0, h); const nk = add(new THREE.BoxGeometry(.3, .8, .35), m, 0, 1.85, -.75, h); nk.rotation.x = -.5; add(new THREE.BoxGeometry(.26, .28, .6), m, 0, 2.15, -1.05, h);
    for (const [lx, lz] of [[-.17, -.6], [.17, -.6], [-.17, .6], [.17, .6]]) { const L = new THREE.Group(); L.position.set(lx, 1.1, lz); h.add(L); add(new THREE.BoxGeometry(.12, 1.1, .14), m, 0, -.55, 0, L); g.userData.legs.push(L); }
  }
  return g;
}
function drawCoach(dt) {
  let at = null;
  if (S.kind === 'ext' && S.ride) at = { x: S.ride.x ?? S.player.x, z: S.ride.z ?? S.player.z, yaw: S.ride.yaw, v: 1 };
  else if (S.kind === 'ext' && S.away) { const A = S.away; A.s += COACH_V * dt; const c = coachAt(A.R, A.s); A.yaw += Math.atan2(Math.sin(c.yaw - A.yaw), Math.cos(c.yaw - A.yaw)) * Math.min(1, dt * 3); at = { x: c.x, z: c.z, yaw: A.yaw, v: 1 }; if (A.s >= A.R.L || Math.hypot(c.x - S.player.x, c.z - S.player.z) > 250) S.away = null; }
  else if (S.kind === 'ext') { const o = townHere(); if (isStopTown(o) && coachLines(o).length) { const C = coachStop(o); at = { x: C.x, z: C.z, yaw: coachAt(coachLines(o)[0].R, 0).yaw, v: 0 }; } }
  if (!at) { if (COACH) COACH.visible = false; return; }
  if (!COACH) { COACH = coachMesh(); scene.add(COACH); }
  COACH.visible = true; COACH.position.set(at.x, Math.max(heightAt(at.x, at.z), -.9), at.z); COACH.rotation.y = at.yaw;
  const u = COACH.userData; u.t = (u.t || 0) + dt * at.v;
  for (const w of u.wheels) w.rotation.x = -u.t * COACH_V / .6;
  u.legs.forEach((L, i) => { L.rotation.x = at.v ? Math.sin(u.t * 9 + (i % 4 < 2 ? 0 : Math.PI) + (i % 2) * 1.3) * .5 : 0; });
}

// sky, sun, fog and lights by time of day
const tmpC = new THREE.Color(), tmpC2 = new THREE.Color();
function lighting() {
  const h = clock().hour, day = clamp(Math.sin((h - 6) / 12 * Math.PI) * 1.6, 0, 1), dusk = clamp(1 - Math.abs(h - 19) / 1.5, 0, 1) + clamp(1 - Math.abs(h - 6) / 1.2, 0, 1);
  const p = G.p, light = p.fx.light || equipped(p).some(it => it.ench === 'light'), eye = has(p, 'nighteye') ? .25 : 0;
  if (S.kind === 'ext') {
    const cl = CLIMATE[REGIONS[regionAt(S.player.x, S.player.z)].cl];
    tmpC.setHex(cl.sky).multiplyScalar(.15 + day * .85).lerp(tmpC2.setHex(0xe08050), dusk * .4);
    scene.background = tmpC.clone();
    if (sky) { // a dusk that never quite ends: lavender, peach and tangerine bands drifting overhead
      const far0 = OPTS.distant ? 560 : 260, u = sky.material.uniforms; sky.position.copy(cam.position); sky.scale.setScalar(far0 * .95);
      u.top.value.setHex(cl.sky).multiplyScalar(.35 + day * .65).lerp(tmpC2.setHex(0x4a3080), (1 - day) * .5);
      u.hor.value.setHex(0xf0b0a0).lerp(tmpC2.setHex(cl.fog), .5).multiplyScalar(.5 + day * .5).lerp(tmpC2.setHex(0xff8050), dusk * .4);
      u.band.value.setHex(isNight() ? 0x8040c0 : 0xff9ad0); u.time.value = performance.now() / 1000; u.trip.value = HAZE;
      if (moon) { const ma = (h + 6) / 24 * Math.PI * 2, R2 = far0 * .8; moon.position.set(cam.position.x + Math.cos(ma) * R2 * .5, cam.position.y + R2 * (.25 + .35 * Math.abs(Math.sin(ma))), cam.position.z - R2 * .7); moon.scale.setScalar(far0 * (isNight() ? .16 : .1)); moon.material.opacity = isNight() ? 1 : .35; }
    }
    const fogC = (sky ? sky.material.uniforms.hor.value.clone() : tmpC2.setHex(cl.fog).multiplyScalar(.12 + day * .88)).lerp(new THREE.Color(0xd09070), dusk * .2);
    const far = OPTS.distant ? 560 : 260;
    scene.fog = new THREE.Fog(fogC, far * .3, far); cam.far = far + 20; cam.updateProjectionMatrix();
    hemi.intensity = .85 - day * .15 + eye; hemi.color.setHex(day > .3 ? 0xf4f0ec : 0xc8c0ff); hemi.groundColor.setHex(0x585450);
    const a = (h - 6) / 12 * Math.PI; sun.position.set(S.player.x + Math.cos(a) * 100, S.player.y + Math.max(10, Math.sin(a) * 140), S.player.z + 40); sun.target.position.set(S.player.x, S.player.y, S.player.z); sun.intensity = day * 1.05; sun.color.setHex(dusk > .3 ? 0xffc8a0 : 0xfff8f0);
    if (waterM) waterM.position.set(S.player.x, -1, S.player.z);
    plight.intensity = light ? 40 : isNight() ? 10 : 0; plight.distance = light ? 22 : 14;
    for (const l of pool) l.intensity = 0;
  } else {
    scene.background = new THREE.Color(0x000000);
    const far = S.kind === 'int' ? 60 : 46; scene.fog = new THREE.Fog(0x000000, S.kind === 'int' ? 24 : 12, far); cam.far = far + 5; cam.updateProjectionMatrix();
    hemi.intensity = (S.kind === 'int' ? .95 : .55) + eye * 1.2; hemi.color.setHex(S.kind === 'int' ? 0xfff0e0 : 0xc0c8ff); hemi.groundColor.setHex(0x201810); sun.intensity = 0;
    plight.intensity = light ? 45 : S.kind === 'dun' ? 24 : 4; plight.distance = light ? 26 : 18;
    const pl = S.player, near = lights.slice().sort((a, b) => Math.hypot(a.x - pl.x, a.z - pl.z) - Math.hypot(b.x - pl.x, b.z - pl.z));
    pool.forEach((l, i) => { const L = near[i]; if (!L) { l.intensity = 0; return; } l.position.set(L.x, L.y, L.z); l.color.setHex(L.c); l.intensity = L.i * (.9 + Math.sin(performance.now() / 90 + i) * .08); });
  }
  plight.position.set(S.player.x, S.player.y + 1.7, S.player.z);
}

// ---------- the HUD ----------
const WPN = {};
let hurtFlash = 0, castFlash = null, lastLog = 0;
function drawHUD(dt) {
  const w = hud.width, h = hud.height, u = Math.max(1, Math.floor(h / 200)), p = G.p;
  hc.clearRect(0, 0, w, h); hc.imageSmoothingEnabled = !OPTS.retro;
  const preview = previewWeapon?.(dt);
  const it = preview ? preview.item : weaponOf(p);
  const art = (preview ? preview.art : HANDLESS_WPN_ART[it?.id])
    ?? weaponArt(it, RACES.find(r => r.id === p.race).skin);
  const swing = preview ? preview.swing : SWING;
  const bob = OPTS.headbob ? Math.sin(BOB.t) * BOB.amt : 0;
  const stats = it && WEAPONS[it.id];
  const style = stats?.bow ? 'bow' : it ? swing?.kind : 'punch';
  drawWeapon(hc, WPN, {
    player: preview?.player ?? p, item: it, art, swing, style, weight: stats?.w,
    bob, dt, width: w, height: h,
  });
  if (castFlash) { castFlash.t -= dt; const a = Math.max(0, castFlash.t / .4); hc.fillStyle = `rgba(${castFlash.c},${a * .25})`; hc.fillRect(0, 0, w, h); if (castFlash.t <= 0) castFlash = null; }
  if (hurtFlash > 0) { hurtFlash -= dt; hc.fillStyle = `rgba(200,0,0,${hurtFlash * .5})`; hc.fillRect(0, 0, w, h); }
  if (p.fx.invis) { hc.fillStyle = 'rgba(80,80,140,.12)'; hc.fillRect(0, 0, w, h); }
  // crosshair + target label
  if (OPTS.crosshair) { hc.fillStyle = 'rgba(255,255,255,.75)'; hc.fillRect(w / 2 - 4 * u, h / 2, 3 * u, u); hc.fillRect(w / 2 + 2 * u, h / 2, 3 * u, u); hc.fillRect(w / 2, h / 2 - 4 * u, u, 3 * u); hc.fillRect(w / 2, h / 2 + 2 * u, u, 3 * u); }
  hc.font = `${6 * u}px "VT323", monospace`; hc.textAlign = 'center';
  if (ACT && OPTS.tooltips) { hc.fillStyle = '#000a'; const tw = hc.measureText(ACT.label).width + 8 * u; hc.fillRect(w / 2 - tw / 2, h / 2 + 10 * u, tw, 9 * u); hc.fillStyle = '#f0e0b0'; hc.fillText(ACT.label, w / 2, h / 2 + 17 * u); }
  // vitals: three vertical bars, bottom left
  const bx = 6 * u, by = h - 6 * u, bh = 42 * u, bw = 4 * u;
  const bar = (i, v, m, c) => { hc.fillStyle = '#000a'; hc.fillRect(bx + i * (bw + 2 * u) - u, by - bh - u, bw + 2 * u, bh + 2 * u); hc.fillStyle = c; const f = m > 0 ? clamp(v / m, 0, 1) : 0; hc.fillRect(bx + i * (bw + 2 * u), by - bh * f, bw, bh * f); };
  bar(0, p.hp, p.maxhp, '#d02020'); bar(1, p.fat, maxFat(p), '#20b040'); bar(2, p.mp, maxMp(p), '#3060e0');
  // compass
  const cw = 70 * u, cx = w / 2 - cw / 2, cy = h - 12 * u; hc.fillStyle = '#2a2018ee'; hc.fillRect(cx - u, cy - u, cw + 2 * u, 10 * u); hc.fillStyle = '#c8b088'; hc.fillRect(cx, cy, cw, 8 * u);
  const yaw = S.player.yaw, dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  hc.save(); hc.beginPath(); hc.rect(cx, cy, cw, 8 * u); hc.clip(); hc.fillStyle = '#2a1a0a';
  for (let i = 0; i < 16; i++) { const a = i / 8 * Math.PI * 2 / 2; const d = ((-yaw - a) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI; const px = w / 2 - d / Math.PI * cw; if (i % 2 === 0) hc.fillText(dirs[(i / 2) % 8], px, cy + 6.5 * u); else hc.fillRect(px, cy + 2 * u, u, 4 * u); }
  const mk = markerPos(); if (mk) { const a = Math.atan2(mk.x - S.player.x, -(mk.z - S.player.z)); const d = ((-yaw - a) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI; const px = w / 2 + d / Math.PI * cw * -1; hc.fillStyle = '#d02060'; hc.beginPath(); hc.moveTo(px, cy + 8 * u); hc.lineTo(px - 2 * u, cy + 3 * u); hc.lineTo(px + 2 * u, cy + 3 * u); hc.fill(); }
  hc.restore(); hc.fillStyle = '#f04040'; hc.fillRect(w / 2, cy - u, u, 2 * u);
  // mode icon + time
  hc.drawImage(UI.modeIcons[IN.sneak ? 'steal' : 'grab'], w - 22 * u, h - 22 * u, 16 * u, 16 * u); // the open hand; the thief's hand while sneaking
  hc.textAlign = 'right'; hc.fillStyle = '#f0e0b0'; hc.fillText(timeStr(G.t) + (isMonday() && has(p, 'mondays') ? '  MONDAY' : ''), w - 26 * u, h - 8 * u);
  // effects
  let ex = w - 8 * u; hc.textAlign = 'right';
  for (const k in p.fx) { const label = { light: 'LIGHT', invis: 'INVIS', shield: 'SHIELD', fortify: 'STR+', jump: 'JUMP', para: 'PARALYZED' }[k]; if (!label) continue; hc.fillStyle = '#000a'; const tw = hc.measureText(label).width + 4 * u; hc.fillRect(ex - tw, 4 * u, tw, 8 * u); hc.fillStyle = '#a0e0ff'; hc.fillText(label, ex - 2 * u, 10 * u); ex -= tw + 3 * u; }
  if (IN.sneak) { const tw = hc.measureText('SNEAK').width + 4 * u; hc.fillStyle = '#000a'; hc.fillRect(ex - tw, 4 * u, tw, 8 * u); hc.fillStyle = '#b0ffb0'; hc.fillText('SNEAK', ex - 2 * u, 10 * u); ex -= tw + 3 * u; }
  if (p.diseases.length) { hc.fillStyle = '#e0a040'; hc.fillText('FEVER', ex - 2 * u, 10 * u); }
  // messages
  hc.textAlign = 'left'; const now = Date.now(), recent = LOG.filter(l => now - l.t < 6000).slice(-5);
  recent.forEach((l, i) => { const a = clamp((6000 - (now - l.t)) / 1000, 0, 1); hc.fillStyle = `rgba(0,0,0,${a * .6})`; const tw = hc.measureText(l.s).width; hc.fillRect(4 * u, (4 + i * 8) * u, tw + 4 * u, 8 * u); hc.fillStyle = `rgba(240,224,176,${a})`; hc.fillText(l.s, 6 * u, (10 + i * 8) * u); });
  // hotbar (DFU-style spell bar)
  if (OPTS.hotbar && p.hot.length) { hc.textAlign = 'center'; p.hot.forEach((id, i) => { const sp = p.spells.find(s => s.id === id); if (!sp) return; const x0 = 34 * u + (i % 3) * 30 * u, y0 = h - 20 * u - Math.floor(i / 3) * 16 * u; /* bottom-left, beside the vitals, clear of the weapon hand */ hc.fillStyle = p.mp >= spellCost(sp) ? '#1a1430cc' : '#301010cc'; hc.fillRect(x0, y0, 28 * u, 14 * u); hc.fillStyle = '#c0a0ff'; hc.fillText(String(i + 1), x0 + 3 * u, y0 + 6 * u); hc.fillStyle = '#e8e0ff'; hc.font = `${5 * u}px "VT323", monospace`; hc.fillText(sp.n.slice(0, 9), x0 + 14 * u, y0 + 11 * u); hc.font = `${6 * u}px "VT323", monospace`; }); }
  // boss bar
  const boss = S.ents.find(e => e.boss && e.aggro && !e.dead);
  if (boss) { const bw2 = 120 * u; hc.fillStyle = '#000b'; hc.fillRect(w / 2 - bw2 / 2 - u, 6 * u, bw2 + 2 * u, 7 * u); hc.fillStyle = '#a01818'; hc.fillRect(w / 2 - bw2 / 2, 7 * u, bw2 * clamp(boss.hp / boss.maxhp, 0, 1), 5 * u); hc.fillStyle = '#fff'; hc.textAlign = 'center'; hc.fillText(boss.boss, w / 2, 19 * u); }
  if (S.kind !== 'ext' && OPTS.questMarkers) { const t = questTargetHere(); if (t && G.locate && G.t < G.locate) { } }
}
function markerPos() {
  if (S.kind === 'dun') { const t = questTargetHere(); if (t && (OPTS.questMarkers || (G.locate && G.t < G.locate))) return t; return null; }
  if (S.kind === 'ext' && G.marker && OPTS.questMarkers && townHere() && townHere().id === G.marker.loc) return G.marker;
  return null;
}
window.markerPos = markerPos;

// ---------- input ----------
const KEYS = { KeyW: 'fwd', ArrowUp: 'fwd', KeyS: 'back', ArrowDown: 'back', KeyA: 'left', KeyD: 'right', ShiftLeft: 'run', ShiftRight: 'run' };
let rmb = null;
addEventListener('keydown', e => {
  if (workbenchMode) return;
  if ((e.target.tagName === 'INPUT' && e.target.type !== 'range') || e.target.tagName === 'TEXTAREA') return;
  if (['F9', 'Tab'].includes(e.code)) e.preventDefault();
  if (UI.open()) { UI.key(e); return; }
  if (!G || !S) return;
  if (KEYS[e.code]) IN[KEYS[e.code]] = 1;
  if (e.code === 'ArrowLeft') IN.tl = 1; if (e.code === 'ArrowRight') IN.tr = 1;
  if (e.code === 'Space') { IN.jump = 1; e.preventDefault(); }
  if (e.code === 'KeyE') IN.use = 1;
  if (e.code === 'KeyZ') { G.p.sheathed = !G.p.sheathed; AUDIO.sfx('equip'); }
  if (e.code === 'KeyX') { IN.sneak = IN.sneak ? 0 : 1; msg(IN.sneak ? 'You crouch low.' : 'You stand up.'); }
  if (/^Digit[1-9]$/.test(e.code)) { const id = G.p.hot[+e.code.slice(5) - 1]; if (id) IN.cast = id; }
  if (e.code === 'F9' && !e.shiftKey) { if (saveGame('quick', 'Quicksave — ' + placeName())) msg('Game saved.'); }
  if (e.code === 'F9' && e.shiftKey) { if (loadGame('quick')) msg('Game loaded.'); }
  const win = { KeyI: 'inv', KeyC: 'sheet', KeyM: 'automap', KeyV: 'travel', KeyL: 'journal', KeyB: 'spells', KeyT: 'radio', KeyR: 'rest', Escape: 'menu', KeyH: 'help' }[e.code];
  if (win) { UI.show(win); e.preventDefault(); }
});
addEventListener('keyup', e => { if (KEYS[e.code]) IN[KEYS[e.code]] = 0; if (e.code === 'ArrowLeft') IN.tl = 0; if (e.code === 'ArrowRight') IN.tr = 0; });
addEventListener('blur', () => { for (const k of Object.values(KEYS)) IN[k] = 0; IN.tl = IN.tr = 0; });
const locked = () => document.pointerLockElement === view;
view.addEventListener('mousedown', e => {
  if (workbenchMode || UI.open() || !G) return;
  if (OPTS.mouselook && !locked()) { view.requestPointerLock?.(); return; }
  if (e.button === 0) { if (OPTS.clickAttack && (!G.p.sheathed || !ACT || ACT.k === 'mon')) IN.attack = 1; else IN.use = 1; } // sheathed: a click on nothing or a monster draws
  if (e.button === 2) { if (OPTS.clickAttack) IN.use = 1; else rmb = { x: 0, y: 0 }; }
});
addEventListener('mouseup', e => { if (e.button === 2) rmb = null; });
view.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => {
  if (workbenchMode || UI.open() || !G) return;
  if (rmb) { rmb.x += e.movementX; rmb.y += e.movementY; if (Math.hypot(rmb.x, rmb.y) > 40 && !G.p.sheathed) { IN.attack = 1; IN.swing = Math.abs(rmb.x) > Math.abs(rmb.y) ? 'slash' : rmb.y > 0 ? 'chop' : 'thrust'; rmb = { x: 0, y: 0 }; } return; }
  if (locked() || !OPTS.mouselook) { if (locked()) { IN.mx += e.movementX; IN.my += e.movementY; } }
});
document.addEventListener('pointerlockchange', () => { if (locked() && UI.open()) { document.exitPointerLock(); return; } if (!locked() && G && !UI.open() && OPTS.mouselook && !window.BOT) UI.show('menu'); });

// ---------- sizing + retro mode ----------
let VW = 0, VH = 0;
function resize() {
  const r = document.getElementById('stage').getBoundingClientRect(); VW = Math.max(320, Math.floor(r.width)); VH = Math.max(200, Math.floor(r.height));
  renderer.setSize(VW, VH, false); cam.aspect = VW / VH; cam.updateProjectionMatrix();
  setupRetro();
}
function setupRetro() {
  if (post) {
    const quad = post.scene.children[0];
    quad.material.uniforms.hudTex.value?.dispose();
    quad.material.dispose();
    quad.geometry.dispose();
    post = null;
  }
  if (rt) { rt.dispose(); rt = null; }
  const rw = OPTS.retro === 1 ? 320 : OPTS.retro ? 640 : VW, rh = OPTS.retro === 1 ? 200 : OPTS.retro ? 400 : VH;
  const composeHUD = !!(OPTS.retro || OPTS.palette);
  hud.width = rw;
  hud.height = rh;
  hud.style.visibility = composeHUD ? 'hidden' : '';
  if (!composeHUD && !OPTS.haze) return;
  const hudTex = composeHUD ? new THREE.CanvasTexture(hud) : null;
  if (hudTex) {
    hudTex.colorSpace = THREE.SRGBColorSpace;
    hudTex.magFilter = hudTex.minFilter = THREE.NearestFilter;
    hudTex.generateMipmaps = false;
  }
  rt = new THREE.WebGLRenderTarget(rw, rh, { magFilter: OPTS.retro ? THREE.NearestFilter : THREE.LinearFilter, minFilter: THREE.LinearFilter, depthBuffer: true });
  rt.texture.colorSpace = THREE.SRGBColorSpace;
  post = { scene: new THREE.Scene(), cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  // the haze: the picture breathes a little, colours drift, edges go violet. More at night, a lot more after Desert Smoke.
  const mat = new THREE.ShaderMaterial({ uniforms: { t: { value: rt.texture }, hudTex: { value: hudTex }, hudOn: { value: composeHUD }, pal: { value: OPTS.palette ? 1 : 0 }, haze: { value: 0 }, time: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D t; uniform sampler2D hudTex; uniform bool hudOn; uniform float pal; uniform float haze; uniform float time; varying vec2 v;
vec3 hue(vec3 c, float a){ const vec3 k = vec3(.57735); float co = cos(a); return c * co + cross(k, c) * sin(a) + k * dot(k, c) * (1. - co); }
void main(){
  vec2 u = v; u.x += sin(u.y * 22. + time * 1.1) * .0035 * haze; u.y += sin(u.x * 17. + time * .8) * .0025 * haze;
  float ca = .001 * haze; vec4 c = texture2D(t, u); c.r = texture2D(t, u + vec2(ca, 0.)).r; c.b = texture2D(t, u - vec2(ca, 0.)).b;
  c.rgb = hue(c.rgb, sin(time * .13) * .18 * haze);
  float vg = smoothstep(.45, .95, length(v - .5) * 1.25); c.rgb = mix(c.rgb, c.rgb * vec3(.75, .55, .95), vg * min(.5, haze * .35));
  if (hudOn) { vec4 overlay = texture2D(hudTex, v); c.rgb = mix(c.rgb, overlay.rgb, overlay.a); }
  if (pal > .5) { vec3 g = pow(max(c.rgb, 0.), vec3(1. / 2.2)); c.rgb = pow(floor(g * 12. + .5) / 12., vec3(2.2)); } /* round in screen brightness, not linear light: linear steps crush the darks */ gl_FragColor = c;
#include <colorspace_fragment>
}` });
  post.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
}
window.addEventListener('resize', resize);
window.RENDER.retro = setupRetro; window.RENDER.resize = resize;

// ---------- main loop ----------
let last = performance.now(), sceneId = null, acc = 0, HAZE = 0;
window.RENDER.step = (dt) => frame(dt, true);
window.RENDER.dirtyCell = (ci, cj) => { const c = chunks.get(ci + ',' + cj); if (c) c.seg = -1; }; // rebuild (a plant was picked)
// ---- which soundtrack cue fits right now (AUDIO falls back to the sequencer when a file is missing)
let MUSIC_T = 0, FIGHT_T = 0;
const MUSIC_HOLD = ['title', 'card', 'create', 'dead', 'ending'];
const COURT = { vegas: 'da_mq_court_linda', elko: 'da_mq_court_dyslexio', charleston: 'da_mq_court_pilotx' };
const DUN = { hull: 'da_mq_hull', facility: 'da_mq_facility', deep: 'da_mq_deep' };
function pickMusic() {
  if (typeof UI !== 'undefined' && MUSIC_HOLD.includes(UI.cur)) return;
  const pl = S.player, fight = S.ents.some(e => e.type === 'mon' && e.aggro && Math.hypot(e.x - pl.x, e.z - pl.z) < 24);
  if (fight) FIGHT_T = Date.now(); const inFight = Date.now() - FIGHT_T < 4000; // keep the battle music a few seconds after the last foe
  const reg = S.kind === 'ext' ? REGIONS[regionAt(pl.x, pl.z)] : S.o ? REGIONS[S.o.reg] : null, hr = clock().hour, midnight = reg && reg.id === 'tonopah' && hr < 4;
  let n;
  if (S.kind === 'dun') n = inFight ? (S.o.mq && S.o.mq !== 'hull' ? 'da_boss' : 'da_combat') : DUN[S.o.mq] || 'da_dungeon';
  else if (inFight) n = 'da_combat';
  else if (S.kind === 'int') { const t = S.B.type;
    const sings = id => S.ents.some(e => e.storyId === id && !e.down && !(e.flee > 0));
    n = t === 'studio' && sings('nella') ? 'da_nella_westcage' // her set: Goldfield Thursdays, Vegas once booked (stories.js)
      : t === 'studio' && sings('len') ? 'da_len_westcage' // Len is only in the studio for the Thursday set; without Nella he sings it an octave down
      : t === 'tavern' || t === 'diner' ? (midnight ? 'da_mq_ghost_lounge' : 'da_tavern') : t === 'temple' ? 'da_temple' : ['studio', 'bouncers', 'nightshift'].includes(t) ? 'da_guild'
      : t === 'palace' && COURT[reg && reg.id] ? COURT[reg.id] : 'da_interior'; }
  else n = midnight ? 'da_mq_midnight' : isNight() ? 'da_night' : reg ? 'da_region_' + reg.st : 'da_day';
  AUDIO.music(n);
}
function frame(dtForced, manual) {
  const now = performance.now(); let dt = dtForced ?? Math.min(.05, (now - last) / 1000); last = now;
  if (!workbenchMode && G && S && !G.dead && !G.ended) {
    if (!UI.open() || manual) { if (IN.tl) IN.mx -= 600 * dt; if (IN.tr) IN.mx += 600 * dt; update(dt); }
  }
  for (const e of EV.splice(0)) {
    if (e.t === 'scene') sceneId = null;
    if (e.t === 'burst') burst(e.x, e.y, e.z, e.el, e.big);
    if (e.t === 'blood') burst(e.x, e.y, e.z, e.el || 'blood');
    if (e.t === 'hurt') hurtFlash = Math.min(.6, hurtFlash + .3);
    if (e.t === 'castanim') castFlash = { t: .4, c: { fire: '255,120,40', frost: '120,200,255', shock: '200,160,255', magic: '255,80,230' }[e.el] || '255,255,255' };
    AUDIO.onEvent(e); UI.onEvent(e);
  }
  if (!G || !S) { renderer.setRenderTarget(null); renderer.setClearColor(0x000000); renderer.clear(); hc.clearRect(0, 0, hud.width, hud.height); if (!manual) requestAnimationFrame(() => frame()); return; }
  if (sceneId !== S.id) { sceneId = S.id; statics.length = 0; buildScene(); if (S.kind === 'ext') updateChunks(true); MUSIC_T = 0; }
  if (performance.now() > MUSIC_T) { MUSIC_T = performance.now() + 500; pickMusic(); }
  if (S.kind === 'ext') { updateChunks(false); for (const [, tg] of towns) if (tg.userData.night !== isNight()) { tg.userData.night = isNight(); tg.traverse(o => { if (o.userData.neon) o.material.emissiveIntensity = isNight() ? .75 : .1; if (o.userData.win) o.material = isNight() ? new THREE.MeshBasicMaterial({ map: T('windowlit'), side: THREE.DoubleSide }) : M('window', { side: THREE.DoubleSide }); }); } }
  const pl = S.player, bob = OPTS.headbob ? Math.abs(Math.sin(BOB.t)) * .06 * BOB.amt : 0;
  cam.position.set(pl.x, pl.y + pl.eye + bob, pl.z); cam.rotation.set(pl.pitch, pl.yaw, 0);
  if (cam.fov !== OPTS.fov) { cam.fov = OPTS.fov; cam.updateProjectionMatrix(); }
  lighting(); syncSprites(); drawCoach(dt);
  HAZE = OPTS.haze ? (.35 + (isNight() ? .3 : 0) + (G.p.fx.smoke ? 1.4 : 0)) * (S.kind === 'ext' ? 1 : .6) : 0;
  drawHUD(dt);
  if (rt) { renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null); const U2 = post.scene.children[0].material.uniforms; if (U2.hudTex.value) U2.hudTex.value.needsUpdate = true; U2.pal.value = OPTS.palette ? 1 : 0; U2.haze.value = HAZE; U2.time.value = performance.now() / 1000; renderer.render(post.scene, post.cam); }
  else { renderer.setRenderTarget(null); renderer.render(scene, cam); }
  UI.tick(dt);
  if (!manual) requestAnimationFrame(() => frame());
}
resize();
const spritesReady = Promise.all([
  UI.boot(),
  ...HANDLESS_ATLASES.map(([url, entries]) => loadHandlessAtlas(url, entries, HANDLESS_WPN_ART)),
]);
if (workbenchMode) {
  spritesReady.then(() => {
    window.BOT = 1;
    const autosave = OPTS.autosave;
    try {
      OPTS.autosave = false;
      const attrs = Object.fromEntries(ATTRS.map(id => [id, 50]));
      newGame(newCharacter({ name: 'Preview', race: RACES[0].id, cls: CLASSES[0], attrs }));
    } finally {
      OPTS.autosave = autosave;
    }
    UI.close();
    previewWeapon = openWeaponWorkbench({ game: 'deadair', weapons: WEAPONS, sprites: WPN_ART, handless: HANDLESS_WPN_ART });
  });
}
requestAnimationFrame(() => frame());
