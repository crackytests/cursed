// ===== CARL DENTON: DEUS EX NEVADA 3D — Three.js Renderer (srtokyo Engine Port) =====
import * as THREE from 'three';
import { drawWeapon } from '../js/weapon-viewmodel.js';
import { buildPropMesh3D, buildFixtureMesh3D, buildCamera3D, buildTurret3D, buildBlimpHangar3D, buildVegasStrip3D, tickAnimated3D, matSteel } from './props3d.js';

const view = document.getElementById('view');
const hud = document.getElementById('hud');
const hc = hud.getContext('2d');
const fadeEl = document.getElementById('fade');

const renderer = new THREE.WebGLRenderer({ canvas: view, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);

const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(74, 16 / 10, 0.08, 260);
cam.rotation.order = 'YXZ';

const hemi = new THREE.HemisphereLight(0xc8d8ff, 0x2a2434, 0.9);
const sun = new THREE.DirectionalLight(0xcce0ff, 0.5);
const eyeLight = new THREE.PointLight(0x88ffd8, 0, 18, 1.3); // Carl's EYE GLOW augmentation
const muzzleLight = new THREE.PointLight(0xffcc66, 0, 12, 1.4);
scene.add(hemi, sun, sun.target, eyeLight, muzzleLight);

// Nearest-6 dynamic map lights pool (exact srtokyo pattern)
const lightPool = [];
for (let i = 0; i < 6; i++) {
  const l = new THREE.PointLight(0xffd090, 0, 18, 1.35);
  scene.add(l);
  lightPool.push(l);
}

let world = new THREE.Group();
scene.add(world);
let rt = null, postScene = null;

// ---------- procedural 64x64 pixel-art textures for all DX walls & floors ----------
const TX = {}, MT = {};
function mkCv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function shadeHex(h, k) {
  const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
  const f = v => clamp(Math.round(v * k), 0, 255).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}
function addNoise(x, w, h, amt, seed) {
  const r = makeRng(seed), id = x.getImageData(0, 0, w, h), d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 10) continue;
    const k = 1 + (r() - .5) * amt;
    d[i] = clamp(d[i] * k, 0, 255);
    d[i + 1] = clamp(d[i + 1] * k, 0, 255);
    d[i + 2] = clamp(d[i + 2] * k, 0, 255);
  }
  x.putImageData(id, 0, 0);
}

function makeFloorCanvas(st) {
  const c = mkCv(64, 64), x = c.getContext('2d'), r = makeRng(hash32('fl:' + st));
  const [b0, a0, pat] = (typeof FLOORS !== 'undefined' && FLOORS[st]) || ['#6c6e74', '#585a62', 'speck'];
  x.fillStyle = b0; x.fillRect(0, 0, 64, 64);
  if (pat === 'check') {
    x.fillStyle = a0; x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32);
    x.strokeStyle = shadeHex(b0, .62); x.lineWidth = 2; x.strokeRect(1, 1, 30, 30); x.strokeRect(33, 1, 30, 30); x.strokeRect(1, 33, 30, 30); x.strokeRect(33, 33, 30, 30);
  } else if (pat === 'plank') {
    for (let y = 0; y < 64; y += 16) {
      x.fillStyle = shadeHex(b0, .88 + r() * .24); x.fillRect(0, y, 64, 15);
      x.fillStyle = shadeHex(b0, .58); x.fillRect(0, y + 15, 64, 1);
      x.fillRect(r.int(56) + 4, y, 1, 16);
    }
  } else if (pat === 'grate') {
    for (let y = 0; y < 64; y += 8) for (let i = 0; i < 64; i += 8) {
      x.fillStyle = shadeHex(b0, .55); x.fillRect(i + 2, y + 2, 4, 4);
      x.fillStyle = shadeHex(b0, 1.25); x.fillRect(i, y, 8, 1); x.fillRect(i, y, 1, 8);
    }
    x.strokeStyle = shadeHex(b0, .45); x.lineWidth = 2; x.strokeRect(1, 1, 62, 62);
  } else if (pat === 'marble') {
    x.strokeStyle = a0; x.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      x.beginPath(); let px = r() * 64, py = 0; x.moveTo(px, py);
      for (let k = 0; k < 5; k++) { px += (r() - .5) * 20; py += 14; x.lineTo(px, py); }
      x.stroke();
    }
    x.strokeStyle = shadeHex(b0, .78); x.strokeRect(0.5, 0.5, 63, 63);
  } else if (pat === 'grass') {
    for (let i = 0; i < 80; i++) {
      x.fillStyle = r.chance(.5) ? a0 : shadeHex(b0, 1.2);
      x.fillRect(r.int(62), r.int(62), 2, 4);
    }
  } else if (pat === 'weave') {
    for (let y = 0; y < 64; y += 4) for (let i = 0; i < 64; i += 4) {
      if (((i + y) >> 2) & 1) { x.fillStyle = a0; x.fillRect(i, y, 3, 2); }
    }
  } else if (pat === 'tatami') {
    for (let i = 0; i < 64; i += 2) { x.fillStyle = i & 2 ? shadeHex(b0, .92) : shadeHex(b0, 1.06); x.fillRect(i, 0, 1, 64); }
    x.fillStyle = '#243a24'; x.fillRect(0, 0, 64, 4); x.fillRect(0, 60, 64, 4);
  } else if (pat === 'casino') {
    x.strokeStyle = a0; x.lineWidth = 2;
    x.beginPath(); x.moveTo(32, 4); x.lineTo(60, 32); x.lineTo(32, 60); x.lineTo(4, 32); x.closePath(); x.stroke();
    x.fillStyle = '#ffe070'; x.fillRect(29, 29, 6, 6);
  } else if (pat === 'road') {
    x.fillStyle = a0; x.fillRect(28, 6, 8, 22); x.fillRect(28, 38, 8, 20);
  } else if (pat === 'parking') {
    x.fillStyle = shadeHex(a0, .85); x.fillRect(0, 0, 64, 3);
  } else if (pat === 'neon') {
    x.strokeStyle = '#3a2c5a'; x.lineWidth = 2; x.strokeRect(1, 1, 62, 62);
    x.fillStyle = a0; x.fillRect(14, 30, 36, 4);
  } else if (pat === 'water') {
    for (let y = 0; y < 64; y += 4) for (let i = 0; i < 64; i += 4) {
      const w = Math.sin(i * .25 + y * .18) + Math.cos(i * .12 - y * .22);
      x.fillStyle = w > .9 ? '#68c8ff' : w > .2 ? a0 : b0;
      x.fillRect(i, y, 4, 4);
    }
  } else {
    x.fillStyle = shadeHex(b0, .82); x.fillRect(0, 0, 64, 2); x.fillRect(0, 0, 2, 64);
    x.fillStyle = shadeHex(b0, 1.12); x.fillRect(2, 2, 62, 1);
  }
  addNoise(x, 64, 64, pat === 'water' ? .12 : .22, hash32('fln:' + st));
  return c;
}

function makeWallCanvas(st) {
  const c = mkCv(64, 64), x = c.getContext('2d'), r = makeRng(hash32('wl:' + st));
  const [c0, c1, c2, pat] = (typeof WALLS !== 'undefined' && WALLS[st]) || ['#8a8c92', '#5c5e66', '#2a2c34', 'block'];
  if (pat === 'fence' || pat === 'rail') {
    x.clearRect(0, 0, 64, 64);
    if (pat === 'fence') {
      x.strokeStyle = c0; x.lineWidth = 2;
      for (let i = -64; i < 128; i += 10) {
        x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke();
        x.beginPath(); x.moveTo(i + 64, 0); x.lineTo(i, 64); x.stroke();
      }
      x.fillStyle = c1; x.fillRect(0, 0, 64, 5); x.fillRect(0, 59, 64, 5); x.fillRect(0, 0, 5, 64); x.fillRect(59, 0, 5, 64);
    } else {
      x.fillStyle = c0; x.fillRect(0, 6, 64, 7); x.fillStyle = c1; x.fillRect(0, 13, 64, 3);
      for (let i = 4; i < 64; i += 14) { x.fillStyle = c1; x.fillRect(i, 14, 5, 50); x.fillStyle = c0; x.fillRect(i, 14, 2, 50); }
      x.fillStyle = c2; x.fillRect(0, 58, 64, 6);
    }
    return c;
  }
  const grad = x.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, shadeHex(c0, 1.08)); grad.addColorStop(1, shadeHex(c0, .78));
  x.fillStyle = grad; x.fillRect(0, 0, 64, 64);
  if (pat === 'brick') {
    x.fillStyle = c1; x.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 12) {
      const ox = ((y / 12) % 2) * 16;
      for (let i = -16; i < 64; i += 32) {
        x.fillStyle = shadeHex(c0, .86 + r() * .28);
        x.fillRect(i + ox + 1, y + 1, 30, 10);
      }
    }
  } else if (pat === 'panel') {
    x.strokeStyle = c1; x.lineWidth = 3; x.strokeRect(3, 3, 58, 56);
    x.fillStyle = shadeHex(c0, 1.2); x.fillRect(5, 5, 54, 2);
    x.fillStyle = c1; x.fillRect(5, 30, 54, 4);
    for (const [bx, by] of [[8, 8], [52, 8], [8, 52], [52, 52]]) { x.fillStyle = '#c8d4e0'; x.fillRect(bx, by, 3, 3); }
    x.fillStyle = c2; x.fillRect(24, 14, 16, 8);
    x.fillStyle = '#40ff70'; x.fillRect(27, 17, 3, 3); x.fillStyle = '#40c8ff'; x.fillRect(34, 17, 3, 3);
  } else if (pat === 'office') {
    x.fillStyle = c1; x.fillRect(0, 38, 64, 26);
    x.fillStyle = shadeHex(c1, 1.35); x.fillRect(0, 36, 64, 3);
    x.strokeStyle = c2; x.lineWidth = 2; x.strokeRect(6, 42, 52, 16);
  } else if (pat === 'glass') {
    x.fillStyle = 'rgba(42, 92, 138, 0.55)'; x.fillRect(0, 0, 64, 64);
    x.strokeStyle = 'rgba(180, 232, 255, 0.45)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(8, 54); x.lineTo(36, 10); x.moveTo(28, 54); x.lineTo(54, 14); x.stroke();
    x.strokeStyle = c2; x.lineWidth = 5; x.strokeRect(2, 2, 60, 60);
    x.fillStyle = c2; x.fillRect(0, 36, 64, 4);
    return c;
  } else if (pat === 'shoji') {
    x.fillStyle = c0; x.fillRect(0, 0, 64, 64);
    x.fillStyle = c1;
    for (let i = 0; i < 64; i += 16) x.fillRect(i, 0, 3, 64);
    for (let y = 0; y < 64; y += 16) x.fillRect(0, y, 64, 3);
    x.fillStyle = c2; x.fillRect(0, 52, 64, 12);
  } else if (pat === 'casino') {
    x.fillStyle = c1; x.fillRect(0, 0, 64, 6); x.fillRect(0, 56, 64, 8);
    for (let i = 6; i < 60; i += 20) {
      x.strokeStyle = c1; x.lineWidth = 2; x.strokeRect(i, 14, 14, 34);
      x.fillStyle = '#ffe070'; x.fillRect(i + 5, 29, 4, 4);
    }
  } else if (pat === 'neon') {
    x.fillStyle = c0; x.fillRect(0, 0, 64, 64);
    x.fillStyle = c1; x.fillRect(0, 18, 64, 6);
    x.fillStyle = '#ffffff'; x.fillRect(0, 20, 64, 2);
    x.fillStyle = '#40e8ff'; x.fillRect(0, 44, 64, 3);
  } else if (pat === 'wtile') {
    x.fillStyle = c1; x.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 16) for (let i = 0; i < 64; i += 16) {
      x.fillStyle = shadeHex(c0, .92 + r() * .16); x.fillRect(i + 1, y + 1, 14, 14);
    }
  } else if (pat === 'boards') {
    for (let i = 0; i < 64; i += 16) {
      x.fillStyle = shadeHex(c0, .86 + r() * .25); x.fillRect(i, 0, 15, 64);
      x.fillStyle = c1; x.fillRect(i + 15, 0, 1, 64);
    }
  } else if (pat === 'hedge') {
    for (let i = 0; i < 160; i++) {
      x.fillStyle = r.chance(.4) ? c1 : r.chance(.5) ? c0 : shadeHex(c0, 1.3);
      x.fillRect(r.int(60), r.int(60), 4, 4);
    }
  } else {
    // block / stone / rock / dam
    x.fillStyle = c1; x.fillRect(0, 30, 64, 2); x.fillRect(30, 0, 2, 30); x.fillRect(14, 32, 2, 32);
    x.fillStyle = shadeHex(c0, 1.18); x.fillRect(0, 32, 64, 2);
  }
  // Baseboard trim
  x.fillStyle = c2; x.fillRect(0, 58, 64, 6);
  x.fillStyle = shadeHex(c2, 1.35); x.fillRect(0, 56, 64, 2);
  addNoise(x, 64, 64, .18, hash32('wln:' + st));
  return c;
}

function makeExtraCanvas(kind) {
  const c = mkCv(64, 64), x = c.getContext('2d'), r = makeRng(hash32('ex:' + kind));
  if (kind === 'door_std' || kind === 'door_metal') {
    const metal = kind === 'door_metal';
    x.fillStyle = metal ? '#4a5260' : '#64442a'; x.fillRect(0, 0, 64, 64);
    x.strokeStyle = metal ? '#242a34' : '#3a2414'; x.lineWidth = 4; x.strokeRect(2, 2, 60, 60);
    x.strokeRect(10, 8, 44, 22); x.strokeRect(10, 36, 44, 20);
    if (metal) {
      for (let i = -8; i < 64; i += 14) {
        x.fillStyle = '#d8b428'; x.beginPath(); x.moveTo(i, 62); x.lineTo(i + 7, 54); x.lineTo(i + 14, 54); x.lineTo(i + 7, 62); x.fill();
      }
      x.fillStyle = '#182028'; x.fillRect(14, 12, 36, 12);
      x.fillStyle = 'rgba(110,210,255,0.35)'; x.fillRect(16, 14, 12, 8);
    }
    x.fillStyle = '#d8c850'; x.fillRect(50, 30, 5, 8);
    addNoise(x, 64, 64, .14, 42);
  } else if (kind === 'ceil_std') {
    x.fillStyle = '#262a34'; x.fillRect(0, 0, 64, 64);
    x.strokeStyle = '#181b22'; x.lineWidth = 2; x.strokeRect(1, 1, 62, 62);
    x.strokeRect(1, 1, 30, 30); x.strokeRect(33, 33, 30, 30);
    x.fillStyle = '#383e4c'; x.fillRect(14, 28, 36, 8);
    addNoise(x, 64, 64, .15, 99);
  } else if (kind === 'vent') {
    x.fillStyle = '#242a32'; x.fillRect(0, 0, 64, 64);
    for (let y = 6; y < 60; y += 8) { x.fillStyle = '#485260'; x.fillRect(4, y, 56, 3); x.fillStyle = '#14181e'; x.fillRect(4, y + 3, 56, 3); }
    x.strokeStyle = '#687484'; x.lineWidth = 3; x.strokeRect(2, 2, 60, 60);
  } else if (kind === 'brush') {
    x.clearRect(0, 0, 64, 64);
    for (let i = 0; i < 55; i++) {
      const px = 8 + r() * 48, py = 14 + r() * 48, rad = 4 + r() * 7;
      x.fillStyle = ['#1a4618', '#2a6824', '#3c8832', '#50a642'][r.int(4)];
      x.beginPath(); x.arc(px, py, rad, 0, Math.PI * 2); x.fill();
    }
  } else if (kind === 'crate') {
    x.fillStyle = '#7a5430'; x.fillRect(0, 0, 64, 64);
    x.strokeStyle = '#3e2612'; x.lineWidth = 5; x.strokeRect(2, 2, 60, 60);
    x.beginPath(); x.moveTo(4, 4); x.lineTo(60, 60); x.moveTo(60, 4); x.lineTo(4, 60); x.stroke();
    x.fillStyle = '#4a4e58';
    for (const [a, b] of [[0, 0], [52, 0], [0, 52], [52, 52]]) x.fillRect(a, b, 12, 12);
    addNoise(x, 64, 64, .2, 11);
  } else if (kind === 'mcrate') {
    x.fillStyle = '#5a6474'; x.fillRect(0, 0, 64, 64);
    x.strokeStyle = '#2a303a'; x.lineWidth = 4; x.strokeRect(4, 4, 56, 56);
    for (let i = 10; i < 54; i += 10) { x.fillStyle = '#e0b820'; x.fillRect(i, 44, 6, 8); }
    x.fillStyle = '#40ff70'; x.fillRect(28, 12, 8, 4);
    addNoise(x, 64, 64, .16, 12);
  } else if (kind === 'computer' || kind === 'seccomp' || kind === 'console' || kind === 'atm' || kind === 'vend' || kind === 'arcade' || kind === 'slot' || kind === 'jukebox') {
    const p = PROPS[kind];
    if (p && p.img) {
      const src = bufToCanvas(p.img);
      x.imageSmoothingEnabled = false;
      x.drawImage(src, 0, 0, 64, 64);
    } else {
      x.fillStyle = '#303848'; x.fillRect(0, 0, 64, 64);
    }
  } else {
    x.fillStyle = '#585c66'; x.fillRect(0, 0, 64, 64);
    addNoise(x, 64, 64, .16, 33);
  }
  return c;
}

function getTex(key, maker) {
  if (TX[key]) return TX[key];
  const t = new THREE.CanvasTexture(maker());
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestMipmapNearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return TX[key] = t;
}

function getMat(key, maker, opts = {}) {
  const mk = key + JSON.stringify(opts);
  if (MT[mk]) return MT[mk];
  return MT[mk] = new THREE.MeshLambertMaterial({ map: getTex(key, maker), ...opts });
}

// ---------- geometry helpers (exact srtokyo merge + quad + box) ----------
function mergeGeos(geos) {
  let n = 0; for (const g of geos) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3);
  let o = 0;
  for (const g0 of geos) {
    const g = g0.index ? g0.toNonIndexed() : g0, c = g.attributes.position.count;
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
    if (g.attributes.color) col.set(g.attributes.color.array, o * 3);
    else col.fill(1, o * 3, (o + c) * 3);
    o += c;
  }
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  m.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  m.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  m.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return m;
}

function quadLit(a, b, c, d, uw, vh, la, lb, lc, ld) {
  const g = new THREE.BufferGeometry();
  const p = [...a, ...b, ...c, ...a, ...c, ...d];
  const nrm = new THREE.Vector3().subVectors(new THREE.Vector3(...b), new THREE.Vector3(...a))
    .cross(new THREE.Vector3().subVectors(new THREE.Vector3(...d), new THREE.Vector3(...a))).normalize();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([...Array(6)].flatMap(() => [nrm.x, nrm.y, nrm.z]), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, uw, 0, uw, vh, 0, 0, uw, vh, 0, vh], 2));
  const cv = v => { const k = clamp(.18 + v * 1.12, .12, 1.35); return [k, k, k]; };
  g.setAttribute('color', new THREE.Float32BufferAttribute([...cv(la), ...cv(lb), ...cv(lc), ...cv(la), ...cv(lc), ...cv(ld)], 3));
  return g;
}

// ---------- sky dome + city skyline (derived directly from srtokyo/render.js) ----------
let skyMesh = null, skylineMesh = null, moonMesh = null;
function skylineCanvas() {
  const c = mkCv(512, 96), x = c.getContext('2d'), r = makeRng(771);
  x.clearRect(0, 0, 512, 96);
  for (let i = 0; i < 42; i++) {
    const bx = i * 12 + r.int(4), bw = 10 + r.int(18), bh = 16 + r.int(72);
    x.fillStyle = '#080c18'; x.fillRect(bx, 96 - bh, bw, bh);
    for (let y = 96 - bh + 4; y < 90; y += 6) {
      for (let wx = bx + 2; wx < bx + bw - 3; wx += 4) {
        if (r.chance(.38)) {
          x.fillStyle = r.pick(['#ffe080', '#60e8ff', '#ff60b8', '#a0c8ff']);
          x.fillRect(wx, y, 2, 3);
        }
      }
    }
    if (bh > 58) { x.fillStyle = '#ff3040'; x.fillRect(bx + (bw >> 1), 96 - bh - 3, 2, 3); }
  }
  return c;
}

function buildSky(M) {
  const hub = M.d.hub || 'mall';
  const pal = {
    mall: [0x061028, 0x261638, 0x40b0e8],
    lot: [0x0a0a22, 0x38162c, 0xff5090],
    air: [0x14122e, 0x582840, 0xff9850],
    akiba: [0x080620, 0x3c1048, 0xff30a8],
    vegas: [0x10061e, 0x561a38, 0xffb840],
    dam: [0x060a1c, 0x1a2848, 0x60c0ff],
    below: [0x04030c, 0x221024, 0x50d8a0],
  }[hub] || [0x061028, 0x221436, 0x50b8e8];

  skyMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 28, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color(pal[0]) },
        hor: { value: new THREE.Color(pal[1]) },
        band: { value: new THREE.Color(pal[2]) },
        time: { value: 0 },
        trip: { value: 0 },
      },
      vertexShader: 'varying vec3 vp; void main(){ vp = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 band; uniform float time; uniform float trip; varying vec3 vp;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  float h = clamp(vp.y, -.1, 1.);
  vec3 c = mix(hor, top, pow(max(h, 0.), .55));
  float a = atan(vp.z, vp.x);
  float b = sin(h * 22. + sin(a * 3. + time * .06) * 2. + time * .09);
  c = mix(c, band, smoothstep(.55, 1., b) * (.12 + trip * .28) * (1. - h));
  if (h > .14) {
    vec2 sp = floor(vec2(a * 48., h * 72.));
    float st = hash(sp);
    if (st > .992) c += vec3(.8, .9, 1.) * smoothstep(.14, .35, h);
  }
  gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
}`,
    })
  );
  skyMesh.renderOrder = -10; skyMesh.frustumCulled = false; world.add(skyMesh);

  const stex = new THREE.CanvasTexture(skylineCanvas());
  stex.wrapS = THREE.RepeatWrapping; stex.repeat.set(4, 1);
  stex.magFilter = THREE.NearestFilter; stex.colorSpace = THREE.SRGBColorSpace;
  skylineMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, .34, 48, 1, true),
    new THREE.MeshBasicMaterial({ map: stex, alphaTest: .4, side: THREE.BackSide, fog: false, depthWrite: false })
  );
  skylineMesh.geometry.translate(0, .14, 0);
  skylineMesh.renderOrder = -8; skylineMesh.frustumCulled = false; world.add(skylineMesh);

  // Glowing Nevada moon
  const mc = mkCv(64, 64), mx = mc.getContext('2d');
  const mg = mx.createRadialGradient(32, 32, 8, 32, 32, 30);
  mg.addColorStop(0, '#fffce8'); mg.addColorStop(.55, '#d8e4ff'); mg.addColorStop(.7, 'rgba(180,210,255,0.25)'); mg.addColorStop(1, 'rgba(0,0,0,0)');
  mx.fillStyle = mg; mx.fillRect(0, 0, 64, 64);
  const mtex = new THREE.CanvasTexture(mc); mtex.colorSpace = THREE.SRGBColorSpace;
  moonMesh = new THREE.Sprite(new THREE.SpriteMaterial({ map: mtex, fog: false, depthWrite: false, transparent: true }));
  moonMesh.renderOrder = -9; world.add(moonMesh);
}

// ---------- scene state ----------
let builtMap = null, builtVer = -1;
let doorMeshes = [], propMeshes = new Map(), fixtureMeshes = new Map(), npcMeshes = new Map(), itemMeshes = new Map();
let camMeshes = new Map(), turretMeshes = new Map(), laserMeshes = new Map(), projMeshes = new Map();
let fxGroup = null, liveScreens = [], mapLights = [], waterMeshes = [], exitIndicators = [], mapSetpieces = [];

function clearWorld() {
  scene.remove(world);
  world.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  world = new THREE.Group();
  scene.add(world);
  doorMeshes = []; propMeshes.clear(); fixtureMeshes.clear(); npcMeshes.clear(); itemMeshes.clear();
  camMeshes.clear(); turretMeshes.clear(); laserMeshes.clear(); projMeshes.clear();
  liveScreens = []; mapLights = []; waterMeshes = []; exitIndicators = []; mapSetpieces = [];
  skyMesh = skylineMesh = moonMesh = null;
  fxGroup = new THREE.Group(); world.add(fxGroup);
}

const GRAND_MAPS = new Set(['statue_base', 'fatco_hq', 'spooky_sands', 'vegas_lounge', 'vegas_pyramid', 'gatebox_tower', 'below_core', 'air_hangar', 'dam_inside', 'lot_station', 'lot_garage']);

function buildWorld(M) {
  clearWorld();
  builtMap = M;
  M.geoDirty = 0;
  M.lightDirty = 0;

  const isOut = !!M.d.out;
  const outRect = M.d.outRect || null;
  const hasOut = isOut || !!outRect;
  const isBlimpHangar = M.id === 'air_hangar';
  const isVegasStrip = M.id === 'vegas_strip';
  const H_CABIN = 3.5;
  const isTileOut = (x, y) => isOut || (!!outRect && x >= outRect[0] && x < outRect[2] && y >= outRect[1] && y < outRect[3]);
  const H_WALL = isBlimpHangar ? 18.0 : isOut ? 4.2 : GRAND_MAPS.has(M.id) ? 4.6 : 3.5;
  const PARAPET_H = 1.32;
  M.ceilH = isBlimpHangar ? H_CABIN : H_WALL;

  // Atmosphere + fog
  const fogHex = M.d.shadow ? hexIntOf(M.d.shadow) : (hasOut ? 0x0a1024 : 0x04060e);
  const fogCol = new THREE.Color(fogHex);
  scene.background = fogCol.clone();
  const far = isBlimpHangar ? 215 : isVegasStrip ? 235 : hasOut ? 145 : 72;
  scene.fog = new THREE.Fog(fogCol, isBlimpHangar ? 64 : isVegasStrip ? 62 : hasOut ? 28 : 14, far);
  cam.far = far + 65; cam.updateProjectionMatrix();

  const amb = M.d.amb === undefined ? .22 : M.d.amb;
  hemi.intensity = isBlimpHangar ? 1.08 : isVegasStrip ? 1.02 : clamp(0.45 + amb * 1.4, 0.42, 1.35);
  hemi.color.setHex(isBlimpHangar ? 0xd8e8ff : isVegasStrip ? 0xf2c8ff : hasOut ? 0xb4ccff : 0xd8e4ff);
  hemi.groundColor.setHex(isBlimpHangar ? 0x4c443c : isVegasStrip ? 0x341838 : hasOut ? 0x241c34 : 0x1a1e2a);
  sun.intensity = isBlimpHangar ? 0.76 : hasOut ? 0.55 : 0.15;
  if (isBlimpHangar) {
    sun.position.set(32.5 * TILE, 54, 44 * TILE);
    sun.target.position.set(32.5 * TILE, 13.5, 12.1 * TILE);
  } else {
    sun.position.set(M.w * TILE * .5 + 40, 80, M.h * TILE * .5 - 60);
    sun.target.position.set(M.w * TILE * .5, 0, M.h * TILE * .5);
  }

  if (hasOut) buildSky(M);

  // Merge floor/wall/ceiling/fence/window/vent geometry per material
  const geos = {}, add = (k, g) => (geos[k] = geos[k] || []).push(g);
  const cl = M.cl, cw = M.w + 1;
  const cL = (x, y) => cl ? (cl[clamp(y, 0, M.h) * cw + clamp(x, 0, M.w)] || amb) : amb;
  const tL = (x, y) => inMap(M, x, y) ? M.light[y * M.w + x] : amb;

  const { w, h } = M;
  const isBlimpGondola = (x, y) => isBlimpHangar && (
    (x >= 14 && x <= 49 && y >= 9 && y <= 14) ||
    ((x === 20 || x === 40) && y >= 15 && y <= 18)
  );
  const isBlimpHullTile = (x, y) => isBlimpHangar && inMap(M, x, y) && M.t[y * w + x] === T_WALL && x >= 4 && x <= 60 && y >= 3 && y <= 19 && M.st[y * w + x] === 'white';
  const isParapet = (x, y) => !!outRect && isTileOut(x, y) && (x === 0 || x === w - 1 || y === 0 || y === h - 1) && x !== outRect[0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, t = M.t[i];
    if (t === T_VOID) continue;
    const x0 = x * TILE, x1 = x0 + TILE, z0 = y * TILE, z1 = z0 + TILE;
    const l00 = cL(x, y), l10 = cL(x + 1, y), l11 = cL(x + 1, y + 1), l01 = cL(x, y + 1);
    const tl = tL(x, y);
    const tileOut = isTileOut(x, y);

    if (t === T_WALL) {
      // Continuous concrete hangar floor under the elevated blimp envelope $ tiles (no black void holes!)
      if (isBlimpHangar && isBlimpHullTile(x, y)) {
        const fl = Math.max(amb, 0.24);
        add('f:concrete', quadLit([x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0], 1, 1, fl, fl, fl, fl));
      }
      // Roof cap for outdoor maps / rooftop parapet coping
      if (tileOut) {
        const capH = isParapet(x, y) ? PARAPET_H : H_WALL;
        const capMat = isParapet(x, y) ? 'f:concrete' : 'f:dark';
        add(capMat, quadLit([x0, capH, z1], [x1, capH, z1], [x1, capH, z0], [x0, capH, z0], 1, 1, .6, .6, .6, .6));
      }
      continue;
    }

    // Floor
    const fst = M.st[i] || (M.d.f && M.d.f[0]) || 'concrete';
    if (t === T_WATER || t === T_DEEP) {
      const wy = t === T_DEEP ? -0.7 : -0.14;
      const bed = t === T_DEEP ? -1.8 : -0.45;
      add('f:mud', quadLit([x0, bed, z1], [x1, bed, z1], [x1, bed, z0], [x0, bed, z0], 1, 1, l01 * .5, l11 * .5, l10 * .5, l00 * .5));
      add('w_water:' + (t === T_DEEP ? 'deep' : 'water'), quadLit([x0, wy, z1], [x1, wy, z1], [x1, wy, z0], [x0, wy, z0], 1, 1, l01, l11, l10, l00));
    } else {
      add('f:' + fst, quadLit([x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0], 1, 1, l01, l11, l10, l00));
    }

    // Ceiling (indoor tiles only — open sky on outdoor maps and open-air roofs like lot_garage outRect!)
    if (t === T_VENT) {
      const isVWall = (xx, yy) => { const tt = tAt(M, xx, yy); return tt === T_WALL || tt === T_WIN || tt === T_VOID; };
      const ventFramed = (isVWall(x - 1, y) && isVWall(x + 1, y)) || (isVWall(x, y - 1) && isVWall(x, y + 1));
      if (ventFramed) {
        const vh = 1.18;
        add('x:vent', quadLit([x0, vh, z0], [x1, vh, z0], [x1, vh, z1], [x0, vh, z1], 1, 1, tl, tl, tl, tl));
        // Upper wall lintel above the framed vent opening on open sides
        for (const [ox, oy, a, b] of [
          [0, -1, [x1, z0], [x0, z0]], [1, 0, [x1, z1], [x1, z0]],
          [0, 1, [x0, z1], [x1, z1]], [-1, 0, [x0, z0], [x0, z1]],
        ]) {
          const nt = tAt(M, x + ox, y + oy);
          if (nt !== T_WALL && nt !== T_VOID && nt !== T_VENT) {
            const nl = tL(x + ox, y + oy);
            add('w:metal', quadLit([a[0], vh, a[1]], [b[0], vh, b[1]], [b[0], H_WALL, b[1]], [a[0], H_WALL, a[1]], 1, (H_WALL - vh) / TILE, nl, nl, nl, nl));
          }
        }
        if (tileOut) add('f:metal', quadLit([x0, H_WALL, z1], [x1, H_WALL, z1], [x1, H_WALL, z0], [x0, H_WALL, z0], 1, 1, .5, .5, .5, .5));
      } else {
        // Open-floor / exterior crouch hatch: crisp flush louvered steel grate (never a hanging mid-room cube!)
        add('x:vent', quadLit([x0 + 0.14, 0.04, z1 - 0.14], [x1 - 0.14, 0.04, z1 - 0.14], [x1 - 0.14, 0.04, z0 + 0.14], [x0 + 0.14, 0.04, z0 + 0.14], 1, 1, tl, tl, tl, tl));
        if (!tileOut) {
          const clL = Math.max(.22, tl * .85);
          add('x:ceil_std', quadLit([x0, H_WALL, z0], [x1, H_WALL, z0], [x1, H_WALL, z1], [x0, H_WALL, z1], 1, 1, clL, clL, clL, clL));
        }
      }
    } else if (!tileOut) {
      if (!isBlimpHangar || isBlimpGondola(x, y)) {
        const clL = Math.max(.22, tl * .85);
        const ch = isBlimpHangar ? H_CABIN : H_WALL;
        add('x:ceil_std', quadLit([x0, ch, z0], [x1, ch, z0], [x1, ch, z1], [x0, ch, z1], 1, 1, clL, clL, clL, clL));
      }
    }

    // Window glass pane + frame (true orientation priority: bothLR vs bothUD)
    if (t === T_WIN) {
      const isWinWall = (xx, yy) => { const tt = tAt(M, xx, yy); return tt === T_WALL || tt === T_WIN || tt === T_DOOR || tt === T_VOID; };
      const wL = isWinWall(x - 1, y), wR = isWinWall(x + 1, y), wU = isWinWall(x, y - 1), wD = isWinWall(x, y + 1);
      const bothLR = wL && wR, bothUD = wU && wD;
      const lr = (bothLR && !bothUD) ? true : (bothUD && !bothLR) ? false : ((wL || wR) && !(wU || wD)) ? true : ((wU || wD) && !(wL || wR)) ? false : true;
      const a = lr ? [x0, (z0 + z1) / 2] : [(x0 + x1) / 2, z0];
      const b = lr ? [x1, (z0 + z1) / 2] : [(x0 + x1) / 2, z1];
      add('g:glass', quadLit([a[0], 0.9, a[1]], [b[0], 0.9, b[1]], [b[0], H_WALL - 0.5, b[1]], [a[0], H_WALL - 0.5, a[1]], 1, (H_WALL - 1.4) / TILE, tl, tl, tl, tl));
      // Low sill & top transom
      add('w:' + ((M.d.w && M.d.w[0]) || 'concrete'), quadLit([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 0.9, b[1]], [a[0], 0.9, a[1]], 1, .4, tl, tl, tl, tl));
      add('w:' + ((M.d.w && M.d.w[0]) || 'concrete'), quadLit([b[0], 0, b[1]], [a[0], 0, a[1]], [a[0], 0.9, a[1]], [b[0], 0.9, b[1]], 1, .4, tl, tl, tl, tl));
      add('w:' + ((M.d.w && M.d.w[0]) || 'concrete'), quadLit([a[0], H_WALL - 0.5, a[1]], [b[0], H_WALL - 0.5, b[1]], [b[0], H_WALL, b[1]], [a[0], H_WALL, a[1]], 1, .25, tl, tl, tl, tl));
      add('w:' + ((M.d.w && M.d.w[0]) || 'concrete'), quadLit([b[0], H_WALL - 0.5, b[1]], [a[0], H_WALL - 0.5, a[1]], [a[0], H_WALL, a[1]], [b[0], H_WALL, b[1]], 1, .25, tl, tl, tl, tl));
    }

    // Fence / railing
    if (t === T_FENCE) {
      const fh = M.st[i] === 'fence' ? 1.55 : 1.15;
      const fk = 'a:' + (M.st[i] === 'fence' ? 'fence' : 'rail');
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      const conN = tAt(M, x, y - 1) === T_FENCE || tAt(M, x, y - 1) === T_WALL;
      const conS = tAt(M, x, y + 1) === T_FENCE || tAt(M, x, y + 1) === T_WALL;
      const conW = tAt(M, x - 1, y) === T_FENCE || tAt(M, x - 1, y) === T_WALL;
      const conE = tAt(M, x + 1, y) === T_FENCE || tAt(M, x + 1, y) === T_WALL;
      if (conW || conE || (!conN && !conS)) {
        add(fk, quadLit([x0, 0, cz], [x1, 0, cz], [x1, fh, cz], [x0, fh, cz], 1, 1, tl, tl, tl, tl));
      }
      if (conN || conS) {
        add(fk, quadLit([cx, 0, z0], [cx, 0, z1], [cx, fh, z1], [cx, fh, z0], 1, 1, tl, tl, tl, tl));
      }
    }

    // Brush foliage (crossed quads)
    if (t === T_BRUSH) {
      const bh = 1.25;
      add('a:brush', quadLit([x0 + .2, 0, z0 + .2], [x1 - .2, 0, z1 - .2], [x1 - .2, bh, z1 - .2], [x0 + .2, bh, z0 + .2], 1, 1, tl, tl, tl, tl));
      add('a:brush', quadLit([x1 - .2, 0, z0 + .2], [x0 + .2, 0, z1 - .2], [x0 + .2, bh, z1 - .2], [x1 - .2, bh, z0 + .2], 1, 1, tl, tl, tl, tl));
    }

    // Adjacent solid wall faces facing into this open tile (CCW outward normal = (-ox, 0, -oy))
    for (const [ox, oy, a, b] of [
      [0, -1, [x0, z0], [x1, z0]],
      [1, 0, [x1, z0], [x1, z1]],
      [0, 1, [x1, z1], [x0, z1]],
      [-1, 0, [x0, z1], [x0, z0]],
    ]) {
      const nx = x + ox, ny = y + oy, out = !inMap(M, nx, ny);
      const nt = out ? T_VOID : M.t[ny * w + nx];
      if (nt === T_WALL || (out && !tileOut)) {
        if (isBlimpHangar && !out && isBlimpHullTile(nx, ny)) {
          if (!isBlimpGondola(x, y)) continue; // Replaced by sculpted 3D Pretend Co. blimp & gondola hull!
          const wl = Math.max(tl, amb, 0.34);
          add('w:office', quadLit([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], H_CABIN, b[1]], [a[0], H_CABIN, a[1]], 1, 1, wl, wl, wl * .88, wl * .88));
          continue;
        }
        const wst = (!out && M.st[ny * w + nx]) || (M.d.w && M.d.w[0]) || 'concrete';
        const wl = Math.max(tl, amb);
        const wh = (!out && isParapet(nx, ny)) ? PARAPET_H : H_WALL;
        const uvH = isBlimpHangar ? (wh / 3.6) : (wh / H_WALL);
        add('w:' + wst, quadLit([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], wh, b[1]], [a[0], wh, a[1]], 1, uvH, wl, wl, wl * .85, wl * .85));
      }
    }
  }

  // Instantiate merged world meshes
  for (const k in geos) {
    if (!geos[k].length) continue;
    const g = mergeGeos(geos[k]);
    let mat;
    if (k.startsWith('f:')) {
      const st = k.slice(2);
      mat = getMat('fl:' + st, () => makeFloorCanvas(st), { vertexColors: true });
    } else if (k.startsWith('w:')) {
      const st = k.slice(2);
      const em = st === 'neon' ? 0x551840 : st === 'casino' ? 0x201008 : 0x000000;
      mat = getMat('wl:' + st, () => makeWallCanvas(st), { vertexColors: true, emissive: em });
    } else if (k.startsWith('x:')) {
      const st = k.slice(2);
      mat = getMat('ex:' + st, () => makeExtraCanvas(st), { vertexColors: true });
    } else if (k.startsWith('g:')) {
      mat = getMat('wl:glass', () => makeWallCanvas('glass'), { transparent: true, opacity: .48, side: THREE.DoubleSide, depthWrite: false });
    } else if (k.startsWith('a:')) {
      const st = k.slice(2);
      const mk = st === 'brush' ? () => makeExtraCanvas('brush') : () => makeWallCanvas(st);
      mat = getMat('al:' + st, mk, { alphaTest: .45, side: THREE.DoubleSide, vertexColors: true });
    } else if (k.startsWith('w_water:')) {
      const st = k.slice(8);
      mat = getMat('fl:' + st, () => makeFloorCanvas(st), { transparent: true, opacity: .82, side: THREE.DoubleSide, vertexColors: true });
      const mesh = new THREE.Mesh(g, mat);
      waterMeshes.push(mesh);
      world.add(mesh);
      continue;
    }
    world.add(new THREE.Mesh(g, mat));
  }

  // Build 3D Doors (with top header, steel jambs, lock LED, and smart wall-pocket retraction)
  const jambMat = matSteel('door_jamb', '#2e3642', '#12161e', '#526074');
  const isPocketWall = (xx, yy) => { const tt = tAt(M, xx, yy); return tt === T_WALL || tt === T_VOID; };
  for (const k in M.doors) {
    const dd = M.doors[k];
    const dTop = (isBlimpHangar && isBlimpGondola(dd.x, dd.y)) ? H_CABIN : H_WALL;
    const doorH = Math.min(2.75, dTop - 0.35);
    const grp = new THREE.Group();
    const cx = (dd.x + .5) * TILE, cz = (dd.y + .5) * TILE;
    grp.position.set(cx, 0, cz);
    if (!dd.horiz) grp.rotation.y = Math.PI / 2;

    // Pick retraction direction into a real solid wall pocket (or slide UP into lintel if neither side is solid!)
    const posWall = dd.horiz ? isPocketWall(dd.x + 1, dd.y) : isPocketWall(dd.x, dd.y - 1);
    const negWall = dd.horiz ? isPocketWall(dd.x - 1, dd.y) : isPocketWall(dd.x, dd.y + 1);
    const slideMode = posWall ? 'pos' : negWall ? 'neg' : 'up';

    // Header lintel above door
    if (dTop > doorH + 0.05) {
      const lintel = new THREE.Mesh(
        new THREE.BoxGeometry(TILE, dTop - doorH, 0.34),
        getMat('wl:' + (dd.style || 'concrete'), () => makeWallCanvas(dd.style || 'concrete'))
      );
      lintel.position.set(0, doorH + (dTop - doorH) / 2, 0);
      grp.add(lintel);
    }
    // Crisp steel side jambs
    for (const sx of [-TILE * 0.47, TILE * 0.47]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.14, doorH, 0.3), jambMat);
      jamb.position.set(sx, doorH / 2, 0);
      grp.add(jamb);
    }
    // Sliding door slab
    const matK = (dd.metal || dd.lock > 1) ? 'door_metal' : 'door_std';
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(TILE - 0.16, doorH, 0.2),
      getMat('ex:' + matK, () => makeExtraCanvas(matK))
    );
    slab.position.set(0, doorH / 2, 0);
    grp.add(slab);

    // Lock status LED on frame
    const ledMat = new THREE.MeshBasicMaterial({ color: dd.lock && !dd.unlocked ? 0xff2838 : 0x38ff70 });
    const led1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.32), ledMat);
    led1.position.set(TILE * .42, 1.4, 0);
    grp.add(led1);

    world.add(grp);
    doorMeshes.push({ dd, grp, slab, ledMat, doorH, slideMode });
  }

  // Build visible 3D zone-transition indicators for ALL map exits (walk-on thresholds, doors, vents, stairs, roads)
  buildExitIndicators3D(M, H_WALL, isTileOut);

  // Monumental 3D map setpieces (Hangar Three Blimp & Las Vegas Strip Neon Spectacle!)
  if (isBlimpHangar) {
    const blimp = buildBlimpHangar3D(M);
    world.add(blimp);
    mapSetpieces.push(blimp);
  } else if (isVegasStrip) {
    const vegas = buildVegasStrip3D(M);
    world.add(vegas);
    mapSetpieces.push(vegas);
  }

  // Static map lights cache
  mapLights = lightsOf(M);
  syncDynamicEntities(M);
}

// ---------- Visible Zone Transition Indicators (every map exit gets floor chevrons + illuminated destination sign) ----------
const EXIT_SIGN_CACHE = {};
let EXIT_FLOOR_WALK_TEX = null, EXIT_FLOOR_RIM_TEX = null;

function exitZoneLabel(M, ex) {
  if (ex.label) return ex.label.toUpperCase();
  if (ex.to === M.id) {
    const at = String(ex.at || '').toUpperCase();
    if (at === 'ROOF') return 'ROOF';
    if (at === 'F2' || at === 'L2' || at === 'L2B') return 'LEVEL 2';
    if (at === 'F1' || at === 'L1B') return 'LEVEL 1';
    return at || 'STAIRS';
  }
  const dm = typeof MAPS !== 'undefined' && MAPS[ex.to];
  return (dm && dm.name ? dm.name : String(ex.to || 'EXIT').replace(/_/g, ' ')).toUpperCase();
}

function getExitFloorTex(mode) {
  if (mode === 'rim' && EXIT_FLOOR_RIM_TEX) return EXIT_FLOOR_RIM_TEX;
  if (mode === 'walk' && EXIT_FLOOR_WALK_TEX) return EXIT_FLOOR_WALK_TEX;
  const c = mkCv(128, 128), x = c.getContext('2d');
  if (mode === 'rim') {
    x.strokeStyle = '#48f0ff'; x.lineWidth = 8;
    x.strokeRect(6, 6, 116, 116);
    x.strokeStyle = '#ffd24a'; x.lineWidth = 3;
    x.strokeRect(14, 14, 100, 100);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
    return EXIT_FLOOR_RIM_TEX = t;
  }
  // Dark translucent threshold pad + luminous cyan frame + bold amber/cyan chevrons pointing toward -Z (top of texture)
  x.fillStyle = 'rgba(8, 22, 36, 0.56)';
  x.fillRect(0, 0, 128, 128);
  x.strokeStyle = '#48f0ff'; x.lineWidth = 6;
  x.strokeRect(4, 4, 120, 120);
  // Subtle hazard tick corners
  x.fillStyle = '#ffd24a';
  x.fillRect(4, 4, 18, 6); x.fillRect(106, 4, 18, 6);
  x.fillRect(4, 118, 18, 6); x.fillRect(106, 118, 18, 6);
  // Three crisp directional chevrons pointing UP (-Z in world once oriented)
  for (let k = 0; k < 3; k++) {
    const cy = 34 + k * 30;
    x.strokeStyle = k === 0 ? '#ffd24a' : '#48f0ff';
    x.lineWidth = 8; x.lineCap = 'square'; x.lineJoin = 'miter';
    x.beginPath();
    x.moveTo(28, cy + 16); x.lineTo(64, cy - 10); x.lineTo(100, cy + 16);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return EXIT_FLOOR_WALK_TEX = t;
}

function getExitSignTex(label) {
  if (EXIT_SIGN_CACHE[label]) return EXIT_SIGN_CACHE[label];
  const c = mkCv(320, 72), x = c.getContext('2d');
  x.fillStyle = '#07111e'; x.fillRect(0, 0, 320, 72);
  x.fillStyle = '#0d2238'; x.fillRect(4, 4, 312, 22);
  x.strokeStyle = '#48f0ff'; x.lineWidth = 4; x.strokeRect(3, 3, 314, 66);
  x.fillStyle = '#ffd24a';
  x.font = 'bold 14px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('>> ZONE EXIT >>', 160, 15);
  x.fillStyle = '#e8fbff';
  const txt = label.length > 22 ? label.slice(0, 21) + '…' : label;
  const fs = txt.length > 16 ? 19 : txt.length > 12 ? 22 : 25;
  x.font = `bold ${fs}px monospace`;
  x.fillText(txt, 160, 48);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return EXIT_SIGN_CACHE[label] = t;
}

function buildExitIndicators3D(M, H_WALL, isTileOut) {
  const propTiles = new Set();
  for (const o of M.ents) {
    if (!o.gone && !o.hidden && o.k === 'prop') propTiles.add((o.x | 0) + ',' + (o.y | 0));
  }
  const raw = M.ents.filter(e => e.k === 'exit' && !e.gone && !e.hidden && !e.off);
  if (!raw.length) return;

  // Group contiguous exits sharing the same destination + label into unified threshold zones
  const boxes = raw.map(e => ({
    e,
    key: (e.to || '') + '|' + (e.at || '') + '|' + (e.label || ''),
    x0: Math.floor(e.x), y0: Math.floor(e.y),
    x1: Math.floor(e.x) + Math.max(1, Math.round(e.w || 1)),
    y1: Math.floor(e.y) + Math.max(1, Math.round(e.h || 1)),
  }));
  const used = new Uint8Array(boxes.length);
  const groups = [];
  for (let i = 0; i < boxes.length; i++) {
    if (used[i]) continue;
    used[i] = 1;
    const g = { key: boxes[i].key, items: [boxes[i]] };
    let changed = true;
    while (changed) {
      changed = false;
      for (let j = 0; j < boxes.length; j++) {
        if (used[j] || boxes[j].key !== g.key) continue;
        const b = boxes[j];
        if (g.items.some(a => a.x0 <= b.x1 && b.x0 <= a.x1 && a.y0 <= b.y1 && b.y0 <= a.y1 && !(a.x0 === b.x1 && a.y0 === b.y1) && !(b.x0 === a.x1 && b.y0 === a.y1) && !(a.x0 === b.x1 && b.y0 === a.y1) && !(b.x0 === a.x1 && a.y0 === b.y1))) {
          used[j] = 1; g.items.push(b); changed = true;
        }
      }
    }
    g.x0 = Math.min(...g.items.map(b => b.x0)); g.y0 = Math.min(...g.items.map(b => b.y0));
    g.x1 = Math.max(...g.items.map(b => b.x1)); g.y1 = Math.max(...g.items.map(b => b.y1));
    groups.push(g);
  }

  const isOpenFloor = (tx, ty) => {
    if (!inMap(M, tx, ty)) return false;
    const t = M.t[ty * M.w + tx];
    return t === T_FLOOR || t === T_WATER || t === T_BRUSH || t === T_VENT;
  };
  const postMat = matSteel('ex_post', '#3c4a5e', '#161c28', '#7890aa');
  const frameMat = matSteel('ex_bezel', '#182434', '#080e16', '#3c5878');

  for (const g of groups) {
    const first = g.items[0].e;
    const gw = g.x1 - g.x0, gh = g.y1 - g.y0;
    const cx = (g.x0 + g.x1) * 0.5 * TILE, cz = (g.y0 + g.y1) * 0.5 * TILE;
    const label = exitZoneLabel(M, first);

    // Find which adjacent side leads into the playable interior (approach direction)
    let bestDir = [0, 1], bestScore = -1;
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      let sc = 0;
      if (dx === 0) {
        const ty = dy < 0 ? g.y0 - 1 : g.y1;
        for (let tx = g.x0; tx < g.x1; tx++) if (isOpenFloor(tx, ty)) sc++;
      } else {
        const tx = dx < 0 ? g.x0 - 1 : g.x1;
        for (let ty = g.y0; ty < g.y1; ty++) if (isOpenFloor(tx, ty)) sc++;
      }
      if (sc > bestScore) { bestScore = sc; bestDir = [dx, dy]; }
    }
    const [inX, inZ] = bestDir;
    // Rotation so local +Z faces the approaching player (inX, inZ) and local -Z points INTO the exit
    const rotY = Math.atan2(inX, inZ);

    let hasProp = false, hasDoor = false, hasVent = false;
    for (let ty = g.y0; ty < g.y1; ty++) for (let tx = g.x0; tx < g.x1; tx++) {
      if (propTiles.has(tx + ',' + ty)) hasProp = true;
      if (M.doors[ty * M.w + tx]) hasDoor = true;
      if (tAt(M, tx, ty) === T_VENT) hasVent = true;
    }

    const grp = new THREE.Group();
    const isRimOnly = hasProp || !!first.frobbable;

    // 1) Glowing floor threshold mat (full chevrons on walk-on exits/doors/vents, perimeter glow rim on props/hatches)
    const matTex = getExitFloorTex(isRimOnly ? 'rim' : 'walk');
    const padMat = new THREE.MeshBasicMaterial({
      map: matTex, transparent: true, opacity: isRimOnly ? 0.72 : 0.88,
      depthWrite: false, side: THREE.DoubleSide,
    });
    // Orient chevron plane along rotY; when rotated 90 deg, swap width/depth so pad matches exact exit footprint!
    const swapWH = Math.abs(inX) > 0.5;
    const padW = (swapWH ? gh : gw) * TILE - 0.14;
    const padH = (swapWH ? gw : gh) * TILE - 0.14;
    const padGeo = new THREE.PlaneGeometry(Math.max(0.6, padW), Math.max(0.6, padH));
    padGeo.rotateX(-Math.PI / 2);
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(cx, 0.036, cz);
    pad.rotation.y = rotY;
    pad.renderOrder = 2;
    grp.add(pad);

    // 2) Illuminated double-sided destination signboard
    const signTex = getExitSignTex(label);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex });
    const tileOut = isTileOut((g.x0 + g.x1) >> 1, (g.y0 + g.y1) >> 1);
    const touchesEdge = g.x0 === 0 || g.x1 >= M.w || g.y0 === 0 || g.y1 >= M.h;
    const isRoadGantry = tileOut && touchesEdge && (gw >= 2 || gh >= 2) && !hasDoor && !hasProp;

    const signScale = hasVent ? 0.68 : isRimOnly ? 0.78 : isRoadGantry ? 1.15 : 0.94;
    const spanW = (swapWH ? gh : gw) * TILE;
    const signW = clamp((1.55 + Math.min(label.length, 20) * 0.045) * signScale, 1.25, isRoadGantry ? 3.4 : Math.max(1.9, spanW + 0.35));
    const signH = 0.44 * signScale;
    const signY = hasVent ? 1.48 : hasDoor ? Math.min(2.96, H_WALL - 0.32) : isRoadGantry ? 3.05 : isRimOnly ? 2.15 : Math.min(2.68, H_WALL - 0.52);

    const signGrp = new THREE.Group();
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(signW + 0.08, signH + 0.08, 0.07), frameMat);
    signGrp.add(bezel);
    const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), signMat);
    frontFace.position.z = 0.042;
    signGrp.add(frontFace);
    const backFace = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), signMat);
    backFace.position.z = -0.042; backFace.rotation.y = Math.PI;
    signGrp.add(backFace);

    // Offset slightly toward approaching player when mounted on a door lintel so it clears the sliding slab
    const offN = hasDoor ? 0.26 : 0;
    signGrp.position.set(cx + inX * offN, signY, cz + inZ * offN);
    signGrp.rotation.y = rotY;
    grp.add(signGrp);

    // For wide outdoor road exits, add twin outer steel gantry posts framing the road cleanly
    if (isRoadGantry) {
      const halfSpan = Math.max(spanW * 0.5 - 0.15, signW * 0.5 + 0.18);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(halfSpan * 2 + 0.16, 0.12, 0.12), postMat);
      beam.position.set(0, signY, 0);
      const gantry = new THREE.Group();
      gantry.position.set(cx, 0, cz);
      gantry.rotation.y = rotY;
      gantry.add(beam);
      for (const sx of [-halfSpan, halfSpan]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, signY + 0.1, 8), postMat);
        post.position.set(sx, (signY + 0.1) * 0.5, 0);
        gantry.add(post);
      }
      grp.add(gantry);
    }

    world.add(grp);
    exitIndicators.push({ padMat, signMat, baseOp: isRimOnly ? 0.72 : 0.88, phase: (g.x0 * 1.3 + g.y0 * 0.7) });
  }
}

// ---------- 3D Prop & Landmark Builder (delegated to textured props3d.js!) ----------
function createProp3D(M, e) {
  return buildPropMesh3D(M, e, {
    makePropBillboard,
    registerLiveScreen: s => liveScreens.push(s),
  });
}

const PROP_TEX = {};
function getPropTex(id) {
  if (PROP_TEX[id]) return PROP_TEX[id];
  const p = PROPS[id];
  const cv = p && p.img ? bufToCanvas(p.img) : makeExtraCanvas('crate');
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return PROP_TEX[id] = t;
}
function makePropBillboard(id, h) {
  const p = PROPS[id], b = p && p.img;
  const aspect = b ? clamp(b.w / (b.h * 1.4), .3, 2.2) : 0.7;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(h * aspect, h),
    new THREE.MeshLambertMaterial({ map: getPropTex(id), alphaTest: .45, side: THREE.DoubleSide, emissive: p && p.emissive ? 0x606060 : 0 })
  );
  m.geometry.translate(0, h / 2, 0);
  m.userData.bill = 1;
  return m;
}

// ---------- NPC directional billboard textures ----------
const SPR_TEX = new Map();
function getSpriteFrameTex(buf, flip) {
  if (!buf) return null;
  let rec = SPR_TEX.get(buf);
  if (!rec) { rec = {}; SPR_TEX.set(buf, rec); }
  const k = flip ? 'f' : 'n';
  if (rec[k]) return rec[k];
  const t = new THREE.CanvasTexture(bufToCanvas(buf, flip));
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return rec[k] = t;
}

const ITEM_TEX = new Map();
function getItemTex(id) {
  if (ITEM_TEX.has(id)) return ITEM_TEX.get(id);
  const ic = iconOf(id);
  const t = new THREE.CanvasTexture(bufToCanvas(ic));
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  ITEM_TEX.set(id, t);
  return t;
}

let GLOW_TEX = null;
function glowTex() {
  if (GLOW_TEX) return GLOW_TEX;
  const c = mkCv(32, 32), x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, '#fff'); g.addColorStop(.4, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 32, 32);
  GLOW_TEX = new THREE.CanvasTexture(c); GLOW_TEX.colorSpace = THREE.SRGBColorSpace;
  return GLOW_TEX;
}

// ---------- per-frame entity sync ----------
function syncDynamicEntities(M) {
  const seenProp = new Set(), seenFix = new Set(), seenNpc = new Set(), seenItem = new Set();
  const seenCam = new Set(), seenTur = new Set(), seenLas = new Set(), seenProj = new Set();
  const camYaw = cam.rotation.y;
  const propTiles = new Set();
  for (const o of M.ents) {
    if (!o.gone && !o.hidden && o.k === 'prop') propTiles.add(Math.floor(o.x) + ',' + Math.floor(o.y));
  }

  for (const e of M.ents) {
    if (e.gone || e.hidden || e.carried) continue;

    if (e.k === 'prop') {
      seenProp.add(e.uid);
      let m = propMeshes.get(e.uid);
      if (!m) { m = createProp3D(M, e); if (m) { world.add(m); propMeshes.set(e.uid, m); } }
      if (m) {
        const p = PROPS[e.p];
        m.position.x = (e.x + p.fw / 2) * TILE;
        m.position.z = (e.y + p.fh / 2) * TILE;
        if (m.userData.bill) m.rotation.y = camYaw;
        m.traverse(ch => { if (ch.userData && ch.userData.bill) ch.rotation.y = camYaw; });
        if (m.userData.bulbMat) {
          const out = e.off || M.lightsOut[e.uid];
          m.userData.bulbMat.color.setHex(out ? 0x1a1c22 : m.userData.lampColor);
        }
        if (m.userData.flame) {
          m.userData.flame.scale.set(1 + Math.sin(G.t * 18 + e.x) * .12, .85 + Math.sin(G.t * 23 + e.y) * .25, 1);
        }
        tickAnimated3D(m, G.t);
      }
    } else if (e.k === 'use' || (e.k === 'exit' && e.frobbable && !propTiles.has(Math.floor(e.x) + ',' + Math.floor(e.y)))) {
      seenFix.add(e.uid);
      let m = fixtureMeshes.get(e.uid);
      if (!m) { m = buildFixtureMesh3D(M, e); if (m) { world.add(m); fixtureMeshes.set(e.uid, m); } }
      if (m) tickAnimated3D(m, G.t);
    } else if (e.k === 'npc') {
      seenNpc.add(e.uid);
      const sp = SPRITES[e.sprite];
      if (!sp) continue;
      let rec = npcMeshes.get(e.uid);
      if (!rec) {
        const h = npcHeight3D(e);
        const ref = sp.d0 || Object.values(sp)[0];
        const aspect = ref ? clamp(ref.w / (ref.h * 1.45), .35, 1.35) : .48;
        const mat = new THREE.MeshLambertMaterial({ map: getSpriteFrameTex(ref, false), alphaTest: .45, side: THREE.DoubleSide });
        const geo = new THREE.PlaneGeometry(h * aspect, h);
        geo.translate(0, h / 2, 0);
        const m = new THREE.Mesh(geo, mat);
        world.add(m);
        rec = { m, mat, h, aspect, wasDown: false };
        npcMeshes.set(e.uid, rec);
      }
      rec.m.position.set(e.x * TILE, (sp.fly ? 0.35 + Math.sin(G.t * 3 + e.x) * .12 : 0), e.y * TILE);
      rec.m.rotation.y = camYaw;
      if (e.dead || e.down) {
        if (sp.down) {
          rec.mat.map = getSpriteFrameTex(sp.down, !!e.flipDown);
          rec.m.scale.set(1.25, 0.34, 1);
          rec.m.position.y = 0.05;
        }
      } else {
        rec.m.scale.set(1, 1, 1);
        // 4-way directional sprite based on camera angle relative to NPC's facing!
        const toCam = Math.atan2(P.y - e.y, P.x - e.x);
        const rel = angDiff(e.face, toCam);
        let dir = 'd', flip = false;
        if (Math.abs(rel) < Math.PI * .28) { dir = 'd'; }
        else if (Math.abs(rel) > Math.PI * .72) { dir = 'u'; }
        else { dir = 'r'; flip = rel < 0; }
        const fk = dir + (e.moving ? (1 + ((e.walkPh | 0) % 3)) : 0);
        const buf = sp[fk] || sp[dir + '0'] || sp.d0;
        const tex = getSpriteFrameTex(buf, flip);
        if (rec.mat.map !== tex) { rec.mat.map = tex; rec.mat.needsUpdate = true; }
      }
      const lVal = clamp(.28 + lightAt(M, e.x, e.y) * 1.1, .2, 1.3);
      if (e.hurtT > 0) rec.mat.color.setRGB(1.4, .35, .35);
      else if (P && P.augOn && P.augOn.vision) rec.mat.color.setRGB(.6, 1.5, .7);
      else rec.mat.color.setRGB(lVal, lVal, lVal);
      rec.mat.emissive.setHex(e.sprite === 'ghost' ? 0x303050 : (P && P.augOn && P.augOn.vision ? 0x184020 : 0x000000));
    } else if (e.k === 'item') {
      seenItem.add(e.uid);
      let m = itemMeshes.get(e.uid);
      if (!m) {
        const ic = iconOf(e.item);
        const sc = 0.42;
        const w3 = clamp((ic.w / 26) * 0.55, 0.36, 1.15);
        const h3 = clamp((ic.h / 16) * sc, 0.32, 0.72);
        const mat = new THREE.MeshBasicMaterial({ map: getItemTex(e.item), alphaTest: .35, side: THREE.DoubleSide });
        m = new THREE.Mesh(new THREE.PlaneGeometry(w3, h3), mat);
        world.add(m);
        itemMeshes.set(e.uid, m);
      }
      m.position.set(e.x * TILE, 0.32 + Math.sin(G.t * 3.5 + e.x * 2) * 0.06, e.y * TILE);
      m.rotation.y = camYaw;
    } else if (e.k === 'cam') {
      seenCam.add(e.uid);
      let rec = camMeshes.get(e.uid);
      if (!rec) {
        const grp = buildCamera3D(M, e);
        const coneMat = new THREE.MeshBasicMaterial({ color: 0xffe060, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false });
        const coneGeo = new THREE.ConeGeometry(Math.tan(e.fov || .45) * (e.range || 7) * TILE * .55, (e.range || 7) * TILE * .55, 10, 1, true);
        coneGeo.translate(0, -(e.range || 7) * TILE * .275, 0);
        coneGeo.rotateX(-Math.PI / 2);
        const cone = new THREE.Mesh(coneGeo, coneMat);
        cone.rotation.x = 0.22;
        grp.userData.head.add(cone);
        world.add(grp);
        rec = { grp, head: grp.userData.head, ledMat: grp.userData.ledMat, cone, coneMat };
        camMeshes.set(e.uid, rec);
      }
      rec.grp.position.set(e.x * TILE, Math.min(2.85, (M.ceilH || 3.6) - .45), e.y * TILE);
      rec.head.rotation.y = -e.ang + Math.PI / 2;
      rec.ledMat.color.setHex(e.dead || e.off ? 0x202028 : e.alertT > 0 ? 0xff2030 : ((frame >> 4) & 1 ? 0x30ff60 : 0x106020));
      rec.cone.visible = !e.dead && !e.off;
      rec.coneMat.color.setHex(e.alertT > 0 ? 0xff3030 : 0xffe060);
    } else if (e.k === 'turret') {
      seenTur.add(e.uid);
      let rec = turretMeshes.get(e.uid);
      if (!rec) {
        const grp = buildTurret3D(M, e);
        world.add(grp);
        rec = { grp, head: grp.userData.head, ledMat: grp.userData.ledMat };
        turretMeshes.set(e.uid, rec);
      }
      rec.grp.position.set(e.x * TILE, 0, e.y * TILE);
      rec.head.rotation.y = -e.ang + Math.PI / 2;
      rec.ledMat.color.setHex(e.dead || e.off ? 0x202028 : e.hacked ? 0x40ff80 : 0xff3030);
    } else if (e.k === 'laser') {
      if (e.off) continue;
      seenLas.add(e.uid);
      let m = laserMeshes.get(e.uid);
      if (!m) {
        const dx = (e.x2 - e.x) * TILE, dz = (e.y2 - e.y) * TILE, len = Math.hypot(dx, dz) || .1;
        const geo = new THREE.CylinderGeometry(0.025, 0.025, len, 6);
        geo.rotateZ(Math.PI / 2);
        const mat = new THREE.MeshBasicMaterial({ color: 0xff2030, transparent: true, opacity: .85 });
        m = new THREE.Mesh(geo, mat);
        m.position.set((e.x + e.x2) * .5 * TILE, 1.05, (e.y + e.y2) * .5 * TILE);
        m.rotation.y = -Math.atan2(dz, dx);
        world.add(m);
        laserMeshes.set(e.uid, m);
      }
      m.material.opacity = ((frame >> 1) & 1) ? 0.9 : 0.55;
    } else if (e.k === 'proj') {
      seenProj.add(e.uid);
      let m = projMeshes.get(e.uid);
      if (!m) {
        const mat = new THREE.SpriteMaterial({ color: hexIntOf(e.col || '#ffe080'), map: glowTex(), blending: THREE.AdditiveBlending, depthWrite: false });
        m = new THREE.Sprite(mat);
        m.scale.setScalar(e.ptype === 'rocket' || e.ptype === 'plasma' ? .85 : e.ptype === 'nade' ? .45 : .35);
        world.add(m);
        projMeshes.set(e.uid, m);
      }
      m.position.set(e.x * TILE, e.z3 ?? 1.0, e.y * TILE);
    }
  }

  // Cleanup removed meshes
  for (const [uid, m] of propMeshes) if (!seenProp.has(uid)) { world.remove(m); propMeshes.delete(uid); }
  for (const [uid, m] of fixtureMeshes) if (!seenFix.has(uid)) { world.remove(m); fixtureMeshes.delete(uid); }
  for (const [uid, rec] of npcMeshes) if (!seenNpc.has(uid)) { world.remove(rec.m); rec.m.geometry.dispose(); rec.mat.dispose(); npcMeshes.delete(uid); }
  for (const [uid, m] of itemMeshes) if (!seenItem.has(uid)) { world.remove(m); m.geometry.dispose(); m.material.dispose(); itemMeshes.delete(uid); }
  for (const [uid, rec] of camMeshes) if (!seenCam.has(uid)) { world.remove(rec.grp); camMeshes.delete(uid); }
  for (const [uid, rec] of turretMeshes) if (!seenTur.has(uid)) { world.remove(rec.grp); turretMeshes.delete(uid); }
  for (const [uid, m] of laserMeshes) if (!seenLas.has(uid)) { world.remove(m); m.geometry.dispose(); laserMeshes.delete(uid); }
  for (const [uid, m] of projMeshes) if (!seenProj.has(uid)) { world.remove(m); projMeshes.delete(uid); }

  // Doors animation (wall-pocket aware sliding!)
  for (const rec of doorMeshes) {
    const dd = rec.dd;
    rec.slab.visible = !dd.broken;
    if (rec.slideMode === 'up') {
      rec.slab.position.x = 0;
      rec.slab.position.y = rec.doorH / 2 + dd.o * (rec.doorH - 0.14);
    } else {
      rec.slab.position.x = (rec.slideMode === 'neg' ? -1 : 1) * dd.o * (TILE - 0.18);
      rec.slab.position.y = rec.doorH / 2;
    }
    rec.ledMat.color.setHex(dd.broken ? 0x181820 : dd.lock && !dd.unlocked ? (dd.code ? 0xffb830 : 0xff2838) : 0x38ff70);
  }

  // Animate live screens (Director Face / Old Face / Dyslexio / Linda Pink Static)
  for (const s of liveScreens) {
    const x = s.c.getContext('2d'), t = G.t;
    if (s.isLinda) {
      x.fillStyle = '#180410'; x.fillRect(0, 0, 96, 64);
      for (let k = 0; k < 48; k++) {
        x.fillStyle = (k & 1) ? '#ff70b8' : '#ffb8e0';
        x.fillRect(((k * 37 + (t * 60 | 0) * 13) % 92) + 2, ((k * 23 + (t * 45 | 0) * 7) % 60) + 2, 4, 2);
      }
      x.strokeStyle = '#ff98d4'; x.lineWidth = 2;
      x.beginPath(); x.arc(48, 30, 14 + Math.sin(t * 5) * 2, 0, Math.PI * 2); x.stroke();
      s.tex.needsUpdate = true;
      continue;
    }
    const talking = CV.active && (CV.who === 'FACE' || CV.who === 'OLDFACE' || CV.who === 'DYSLEXIO');
    x.fillStyle = '#060410'; x.fillRect(0, 0, 96, 64);
    x.strokeStyle = '#ff40ff'; x.lineWidth = 2;
    for (const ex of [28, 68]) {
      x.beginPath(); x.ellipse(ex, 24, 14, 8, 0, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = '#40ff68'; x.beginPath();
      for (let k = -10; k <= 10; k += 2) {
        const yy = 24 + Math.sin(k * .9 + t * 10) * (talking ? 5 : 2.2);
        if (k === -10) x.moveTo(ex + k, yy); else x.lineTo(ex + k, yy);
      }
      x.stroke(); x.strokeStyle = '#ff40ff';
    }
    const mw = talking ? 16 + Math.abs(Math.sin(t * 14)) * 18 : 14;
    x.fillStyle = '#40ff68'; x.fillRect(48 - mw / 2, 46, mw, 4);
    s.tex.needsUpdate = true;
  }

  // Pulse zone-exit floor thresholds subtly so every exit stands out in dark rooms & streets
  for (const ex of exitIndicators) {
    ex.padMat.opacity = ex.baseOp * (0.76 + 0.24 * Math.sin(G.t * 3.4 + ex.phase));
  }
  for (const sp of mapSetpieces) tickAnimated3D(sp, G.t);

  // Sync 3D transient FX (tracers, explosions, gas/smoke clouds, sparks)
  while (fxGroup.children.length) {
    const o = fxGroup.children.pop();
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  }
  let mFlash = null;
  for (const f of M.fx) {
    if (f.tracer) {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(f.x * TILE, f.z3 ?? 1.2, f.y * TILE),
        new THREE.Vector3(f.x2 * TILE, f.z3_2 ?? 1.2, f.y2 * TILE),
      ]);
      fxGroup.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xffe898, transparent: true, opacity: f.t / f.t0 })));
    } else if (f.boom) {
      const prog = 1 - f.t / f.t0, rad = Math.max(.2, prog * f.r * TILE * .85);
      const sp = new THREE.Mesh(
        new THREE.SphereGeometry(rad, 10, 8),
        new THREE.MeshBasicMaterial({ color: hexIntOf(f.col || '#ff8820'), transparent: true, opacity: (f.t / f.t0) * .7, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      sp.position.set(f.x * TILE, f.z3 ?? 0.9, f.y * TILE);
      fxGroup.add(sp);
    } else if (f.gas) {
      const a = Math.min(.42, (f.t / 80) * .42);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ color: hexIntOf(f.col || '#90c060'), map: glowTex(), transparent: true, opacity: a, depthWrite: false }));
      sp.position.set(f.x * TILE, 1.1, f.y * TILE);
      sp.scale.setScalar(f.r * TILE * 1.4);
      fxGroup.add(sp);
    } else if (f.spark || f.blood) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ color: f.blood ? (f.mech ? 0x404450 : 0xb01018) : 0xffe080, map: glowTex(), transparent: true, opacity: f.t / f.t0, depthWrite: false }));
      sp.position.set(f.x * TILE, f.z3 ?? 1.1, f.y * TILE);
      sp.scale.setScalar(f.blood ? .65 : .5);
      fxGroup.add(sp);
    } else if (f.flash) {
      mFlash = f;
    }
  }
  if (mFlash) {
    muzzleLight.position.set(mFlash.x * TILE, mFlash.z3 ?? 1.3, mFlash.y * TILE);
    muzzleLight.color.setHex(hexIntOf(mFlash.col || '#ffc860'));
    muzzleLight.intensity = 18 * (mFlash.t / mFlash.t0);
  } else {
    muzzleLight.intensity = 0;
  }

  // Water ripple UV drift
  for (const wm of waterMeshes) {
    if (wm.material && wm.material.map) {
      wm.material.map.offset.x = (G.t * .08) % 1;
      wm.material.map.offset.y = (G.t * .05) % 1;
    }
  }
}

// ---------- dynamic lighting update ----------
function updateLighting(M) {
  if (!P) return;
  const px = (P.drone ? P.drone.x : P.x) * TILE;
  const pz = (P.drone ? P.drone.y : P.y) * TILE;
  const py = P.drone ? (P.drone.z3 || 1.3) : (P.zHeight + P.eyeH);

  // Carl's EYE GLOW augmentation!
  const eyeOn = !!(P.augOn && P.augOn.light);
  eyeLight.position.set(px + Math.cos(P.aim) * .6, py, pz + Math.sin(P.aim) * .6);
  eyeLight.intensity = eyeOn ? 24 : 2.5;
  eyeLight.distance = eyeOn ? 24 : 9;
  eyeLight.color.setHex(eyeOn ? 0x90ffe0 : 0x80a0c8);

  // Nearest-6 map PointLights (exact srtokyo pool pattern)
  const near = mapLights
    .filter(l => !(l.e && (l.e.off || M.lightsOut[l.e.uid])))
    .map(l => ({ l, d: Math.hypot(l.x * TILE - px, l.y * TILE - pz) }))
    .sort((a, b) => a.d - b.d);

  lightPool.forEach((pl, i) => {
    const rec = near[i];
    if (!rec || rec.d > 38) { pl.intensity = 0; return; }
    const l = rec.l;
    const flk = l.flicker ? (.85 + Math.sin(G.t * 17 + i * 2.1) * .18) : 1;
    pl.position.set(l.x * TILE, l.lampTop ? 2.9 : 2.2, l.y * TILE);
    pl.color.setHex(l.c || 0xffe0a0);
    pl.distance = Math.max(10, l.r * TILE * 1.5);
    pl.intensity = (14 + l.k * 16) * flk;
  });

  // Sky / moon follow camera + dynamic indoor/outdoor lighting for mixed maps (e.g., lot_garage roof)
  const outRect = M.d.outRect || null;
  const playerOut = !!M.d.out || (!!outRect && P.x >= outRect[0] && P.x < outRect[2] && P.y >= outRect[1] && P.y < outRect[3]);
  if (outRect) {
    const amb0 = M.d.amb === undefined ? .22 : M.d.amb;
    hemi.intensity = lerp(hemi.intensity, clamp(0.45 + amb0 * 1.4 + (playerOut ? 0.25 : 0), 0.42, 1.35), 0.12);
    sun.intensity = lerp(sun.intensity, playerOut ? 0.55 : 0.15, 0.12);
  }
  if (skyMesh) {
    const far0 = M.id === 'vegas_strip' ? 195 : 140;
    skyMesh.position.copy(cam.position);
    skyMesh.scale.setScalar(far0);
    skyMesh.material.uniforms.time.value = G.t;
    skyMesh.material.uniforms.trip.value = (P.high > 0 || P.drunk > 0) ? 1 : 0;
  }
  if (skylineMesh) {
    skylineMesh.position.set(cam.position.x, cam.position.y - 4, cam.position.z);
    skylineMesh.scale.setScalar(M.id === 'vegas_strip' ? 185 : 132);
  }
  if (moonMesh) {
    moonMesh.position.set(cam.position.x - 40, cam.position.y + 52, cam.position.z - 95);
    moonMesh.scale.setScalar(18);
  }
}

// ---------- sizing + srtokyo OVA post-processing shader (plus DX night vision & astral) ----------
let VW = 0, VH = 0;
function resize() {
  const r = document.getElementById('stage').getBoundingClientRect();
  VW = Math.max(320, Math.floor(r.width));
  VH = Math.max(200, Math.floor(r.height));
  renderer.setSize(VW, VH, false);
  hud.width = VW; hud.height = VH;
  cam.aspect = VW / VH; cam.updateProjectionMatrix();
  setupRetro();
}

function setupRetro() {
  if (rt) { rt.dispose(); rt = null; }
  postScene = null;
  if (!OPT.retro && !OPT.haze && !OPT.palette) return;
  const rw = OPT.retro === 1 ? 320 : OPT.retro === 2 ? 640 : VW;
  const rh = OPT.retro === 1 ? 200 : OPT.retro === 2 ? 400 : VH;
  rt = new THREE.WebGLRenderTarget(rw, rh, {
    magFilter: OPT.retro ? THREE.NearestFilter : THREE.LinearFilter,
    minFilter: THREE.LinearFilter,
    depthBuffer: true,
  });
  rt.texture.colorSpace = THREE.SRGBColorSpace;
  postScene = { scene: new THREE.Scene(), cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      t: { value: rt.texture }, pal: { value: 0 }, haze: { value: 0 }, astral: { value: 0 },
      rain: { value: 0 }, nv: { value: 0 }, time: { value: 0 }, px: { value: new THREE.Vector2(1 / rw, 1 / rh) },
    },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D t; uniform float pal; uniform float haze; uniform float astral; uniform float rain; uniform float nv; uniform float time; uniform vec2 px; varying vec2 v;
vec3 hue(vec3 c, float a){ const vec3 k = vec3(.57735); float co = cos(a); return c * co + cross(k, c) * sin(a) + k * dot(k, c) * (1. - co); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 u = v;
  u.x += sin(u.y * 20. + time * 1.3) * .005 * astral;
  u.y += sin(u.x * 16. + time * .9) * .004 * astral;
  float ca = .0008 * haze + .0025 * astral;
  vec3 c = vec3(texture2D(t, u + vec2(ca, 0.)).r, texture2D(t, u).g, texture2D(t, u - vec2(ca, 0.)).b);
  vec3 b = vec3(0.);
  for (int i = 0; i < 12; i++) {
    float a = float(i) * .5236;
    float rad = mod(float(i), 2.) < .5 ? 4. : 10.;
    vec3 s = texture2D(t, u + vec2(cos(a), sin(a)) * px * rad * (1. + astral)).rgb;
    b += max(s - .62, 0.);
  }
  c += b / 12. * (1.35 * haze + 2. * astral);
  float l = dot(c, vec3(.3, .59, .11));
  c = mix(c, c * vec3(.82, .90, 1.24) + vec3(.008, .004, .026), (1. - smoothstep(0., .42, l)) * .55 * haze);
  c = mix(c, c * vec3(1.06, 1.0, .92), smoothstep(.5, 1., l) * .4 * haze);
  c = mix(vec3(l), c, 1. + .18 * haze);
  c = hue(c, sin(time * .16) * .55 * astral);
  if (nv > .5) {
    float g = pow(clamp(l * 2.1 + .14, 0., 1.), .82);
    c = vec3(g * .22, g * 1.15, g * .45);
  }
  vec2 gr = vec2(u.x * 330. + u.y * 26., u.y * 4. + time * 7.);
  float id = floor(gr.x);
  float rr = hash(vec2(id, floor(gr.y + hash(vec2(id, 1.)) * 7.)));
  c += vec3(.5, .66, .9) * step(.94, rr) * smoothstep(0., .3, fract(gr.y)) * .18 * rain;
  c *= 1. - .05 * haze * step(.5, fract(gl_FragCoord.y * .5));
  float vg = smoothstep(.48, .96, length(v - .5) * 1.22);
  c = mix(c, c * vec3(.48, .44, .72), vg * (.38 * haze + .3 * astral));
  if (pal > .5) { vec3 q = pow(max(c, 0.), vec3(1. / 2.2)); c = pow(floor(q * 15. + .5) / 15., vec3(2.2)); }
  gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
}`,
  });
  postScene.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
}
window.addEventListener('resize', resize);

// ---------- 3D -> 2D HUD projection helper ----------
const _proj = new THREE.Vector3();
function projectToScreen(x3, y3, z3) {
  _proj.set(x3, y3, z3);
  const d = _proj.distanceTo(cam.position);
  _proj.project(cam);
  const vis = _proj.z > -1 && _proj.z < 1 && _proj.x >= -1.1 && _proj.x <= 1.1 && _proj.y >= -1.1 && _proj.y <= 1.1;
  return { x: (_proj.x * .5 + .5) * hud.width, y: (-_proj.y * .5 + .5) * hud.height, vis, d };
}

// ---------- input listeners (pointer lock + keyboard + mouse) ----------
const locked = () => document.pointerLockElement === view;
addEventListener('keydown', e => {
  if (typeof audioInit === 'function') audioInit();
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
    if (e.code === 'Escape' && UI.open()) UI.key(e);
    return;
  }
  if (/^F\d+$/.test(e.code) || ['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace'].includes(e.code)) {
    if (e.code !== 'F11' && e.code !== 'F12') e.preventDefault();
  }
  if (e.code === 'KeyF' && !UI.open() && !CV.active) {
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {});
    return;
  }
  if (CV.active) { convKey(e); return; }
  if (UI.open()) { UI.key(e); return; }
  if (!e.repeat) KT[e.code] = 1;
  KD[e.code] = 1;
  if (e.code === 'ArrowLeft') IN.tl = 1;
  if (e.code === 'ArrowRight') IN.tr = 1;
});
addEventListener('keyup', e => {
  KD[e.code] = 0;
  if (e.code === 'ArrowLeft') IN.tl = 0;
  if (e.code === 'ArrowRight') IN.tr = 0;
});
addEventListener('blur', () => clearHeldInput());

view.addEventListener('mousedown', e => {
  if (typeof audioInit === 'function') audioInit();
  if (UI.open() || CV.active || !P || !P.map) return;
  if (OPT.mouselook && !locked() && !window.BOT) {
    safePointerLock(view);
    return;
  }
  if (e.button === 0) { IN.attack = 1; IN.attackHeld = 1; }
  if (e.button === 2) {
    const hw = heldWeapon();
    const hasScope = hw && (WPN[ITEMS[hw.id].weapon].scope || (hw.mods || {}).sco);
    if (hasScope && !FROB) IN.zoomHeld = 1;
    else IN.use = 1;
  }
});
addEventListener('mouseup', e => {
  if (e.button === 0) IN.attackHeld = 0;
  if (e.button === 2) IN.zoomHeld = 0;
});
view.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => {
  if (UI.open() || CV.active || !P || !P.map) return;
  if (locked()) { IN.mx += e.movementX; IN.my += e.movementY; }
});
addEventListener('wheel', e => {
  if (UI.open() || CV.active || !P || !P.map) return;
  IN.wheel += Math.sign(e.deltaY);
}, { passive: true });
document.addEventListener('pointerlockchange', () => {
  if (locked() && (UI.open() || CV.active)) { document.exitPointerLock?.(); return; }
  if (!locked() && P && P.map && !P.dead && !UI.open() && !CV.active && !G.cut && OPT.mouselook && !window.BOT) {
    clearHeldInput();
    run(pauseMenu);
  }
});

// ---------- weapon viewmodel state ----------
const WPN_STATE = {};

// ---------- main 60Hz simulation + render loop ----------
let lastT = performance.now(), simAcc = 0;
function stepSim() {
  beginInputFrame();
  frame++;
  if (post.flash > 0) post.flash = Math.max(0, post.flash - .06);
  if (post.shake > 0) { post.shake *= .80; if (post.shake < .05) post.shake = 0; }
  if (P && P.map && G.mode === 'game') {
    if (P.dead) {
      if (!G.deathShown) { G.deathShown = 1; run(deathScreen); }
    } else {
      infolinkTick(); chatTick(); viewersTick();
      if (G.ui || CV.active || G.cut) {
        if (G.cut) {
          if (IL.cur && (tap('Space') || tap('Enter') || tap('KeyE'))) {
            if (IL.cur.n < IL.cur.s.length) IL.cur.n = IL.cur.s.length;
            else { const c = IL.cur; IL.cur = null; c.r(); }
          }
          worldTick(P.map, true);
        }
      } else {
        if (tap('Escape')) { clearHeldInput(); run(pauseMenu); }
        else if (tap('Tab') || tap('KeyI')) { clearHeldInput(); run(() => openScreen('inventory')); }
        else if (tap('KeyG')) { clearHeldInput(); run(() => openScreen('goals')); }
        else if (tap('KeyM')) { clearHeldInput(); run(() => openScreen('map')); }
        else if (tap('KeyL')) { clearHeldInput(); run(() => openScreen('log')); }
        else {
          if (tap('KeyH')) { OPT.chat = (OPT.chat + 1) % 3; saveOpt(); }
          if (tap('F9')) quickSave();
          if (tap('F10')) quickLoad();
          else {
            updatePlayer(P.map);
            updateBusy(P.map);
            worldTick(P.map, false);
            if (P && P.map) checkExits(P.map);
          }
        }
      }
    }
  }
  flushWaiters();
}

function renderFrame(dt) {
  // Screen fade / flash overlay
  const op = clamp(post.fade, 0, 1);
  if (fadeEl) {
    fadeEl.style.opacity = post.flash > .02 ? String(Math.max(op, post.flash * .55)) : String(op);
    fadeEl.style.background = post.flash > .02 && op < .2 ? '#fff' : '#000';
  }

  if (!P || !P.map || G.mode !== 'game') {
    renderer.setRenderTarget(null);
    renderer.setClearColor(0x02040a);
    renderer.clear();
    hc.clearRect(0, 0, hud.width, hud.height);
    return;
  }

  const M = P.map;
  if (builtMap !== M || M.geoDirty || M.lightDirty) {
    buildWorld(M);
  }

  // Automap shadowcasting visibility update
  const vx = P.drone ? P.drone.x : P.x, vy = P.drone ? P.drone.y : P.y;
  const vkey = ((vx * 2) | 0) + ',' + ((vy * 2) | 0) + ',' + M.ver;
  if (M.visKey !== vkey || M.visDirty) {
    M.visKey = vkey; M.visDirty = 0;
    computeVis(M, vx, vy, P.augOn && P.augOn.vision >= 4 ? 30 : 24);
  }

  // Camera position (player or Little Carl drone + headbob + explosion shake)
  const shX = post.shake ? (Math.random() - .5) * post.shake * .06 : 0;
  const shY = post.shake ? (Math.random() - .5) * post.shake * .06 : 0;
  if (P.drone) {
    cam.position.set(P.drone.x * TILE + shX, (P.drone.z3 || 1.3) + shY, P.drone.y * TILE);
  } else {
    const bob = OPT.headbob ? Math.abs(Math.sin(P.bobT || 0)) * .055 * (P.bobAmt || 0) : 0;
    cam.position.set(P.x * TILE + shX, Math.max(0.25, P.zHeight + P.eyeH + bob) + shY, P.y * TILE);
  }
  const drunkRoll = P.drunk > 0 ? Math.sin(G.t * 2.2) * .06 : 0;
  cam.rotation.set(P.pitch, P.yaw, drunkRoll);

  const wantFov = P.zoom ? 20 : (OPT.fov || 74);
  if (Math.abs(cam.fov - wantFov) > 0.2) {
    cam.fov = lerp(cam.fov, wantFov, Math.min(1, dt * 14));
    cam.updateProjectionMatrix();
  }

  updateLighting(M);
  syncDynamicEntities(M);

  const nvOn = !!((P.augOn && P.augOn.vision) || (P.charged && P.charged.goggles && P.charged.goggles.on));
  const astral = (P.high > 0 || P.drunk > 0) ? 1 : 0;
  const rainOn = (OPT.haze && M.d.rain && M.d.out) ? 1 : 0;

  if (rt && postScene) {
    renderer.setRenderTarget(rt);
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    const U2 = postScene.scene.children[0].material.uniforms;
    U2.pal.value = OPT.palette ? 1 : 0;
    U2.haze.value = OPT.haze ? (M.d.out ? 1.0 : 0.45) : 0;
    U2.astral.value = astral;
    U2.rain.value = rainOn;
    U2.nv.value = nvOn ? 1 : 0;
    U2.time.value = G.t;
    renderer.render(postScene.scene, postScene.cam);
  } else {
    renderer.setRenderTarget(null);
    renderer.render(scene, cam);
  }

  // 2D HUD canvas: first-person weapon viewmodel (via ../js/weapon-viewmodel.js) + Deus Ex HUD
  hc.clearRect(0, 0, hud.width, hud.height);
  if (!P.drone && !P.zoom && !P.carry && !CV.active && !UI.open()) {
    const it = P.held;
    const art = weaponViewArt(it);
    const wp = it && ITEMS[it.id] && ITEMS[it.id].weapon ? WPN[ITEMS[it.id].weapon] : null;
    const style = P.swing ? P.swing.style : viewStyleFor(wp, it ? it.id : null);
    const bob = OPT.headbob ? Math.sin(P.bobT || 0) * (P.bobAmt || 0) : 0;
    const reloadDip = P.reloadT > 0 ? 1 : 0;
    const wvSize = Math.min(hud.height * .55, hud.width * .60);
    const wvScale = 1.08;
    // Anchor right-hand Codex weapon sprites flush to the bottom-right viewport corner across
    // all aspect ratios so Carl's sleeve enters seamlessly off-screen instead of floating mid-frame.
    const shiftX = (hud.width + wvSize * .08) - (hud.width / 2 + wvSize * .83);
    const shiftY = wvSize * .04;
    hc.save();
    hc.translate(hud.width, hud.height);
    hc.scale(wvScale, wvScale);
    hc.translate(-hud.width + shiftX, -hud.height + shiftY);
    drawWeapon(hc, WPN_STATE, {
      player: { sheathed: !!reloadDip },
      item: it,
      art,
      swing: P.swing,
      style,
      weight: wp && wp.heavy ? 12 : 4,
      bob,
      dt,
      width: hud.width,
      height: hud.height,
    });
    hc.restore();
  }
  drawHUD3D(hc, hud.width, hud.height, dt, projectToScreen);
}

function loop(now) {
  const dt = Math.min(.05, (now - lastT) / 1000);
  lastT = now;
  simAcc = Math.min(simAcc + dt, 0.08);
  while (simAcc >= DT) { simAcc -= DT; stepSim(); }
  renderFrame(dt);
  requestAnimationFrame(loop);
}

window.RENDER3D = {
  renderer, scene, cam,
  get world() { return world; },
  propMeshes, fixtureMeshes, npcMeshes, itemMeshes, camMeshes, turretMeshes,
  get doorMeshes() { return doorMeshes; },
  rebuild: () => { if (P && P.map) buildWorld(P.map); },
  retro: setupRetro,
  resize,
  projectToScreen,
  step: (dt = 1 / 60) => { stepSim(); renderFrame(dt); },
};

resize();
boot3D();
requestAnimationFrame(loop);
