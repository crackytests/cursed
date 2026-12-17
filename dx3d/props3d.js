'use strict';
// ================= DEUS EX NEVADA 3D: Textured 3D Props, Landmarks & Interactive Fixtures =================
// Provides rich procedural pixel-art CanvasTextures and multi-part Three.js 3D models for ALL 75 prop types,
// EVERY interactive 'use' / frobbable 'exit' fixture, and textured security cameras & turrets across all 35 maps.
// Zero flat untextured MeshLambertMaterial meshes anywhere!
import * as THREE from 'three';

const PTX = {}, PMT = {};
const mkCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

function addSpeck(x, w, h, seed, amt = 0.14) {
  const r = makeRng(seed);
  for (let i = 0; i < w * h * amt; i++) {
    x.fillStyle = r.chance(0.5) ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.13)';
    x.fillRect(r.int(w), r.int(h), 2, 2);
  }
}

export function pTex(key, w, h, drawFn) {
  if (PTX[key]) return PTX[key];
  const c = mkCv(w, h), x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  drawFn(x, w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestMipmapNearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return PTX[key] = t;
}

export function pMat(key, w, h, drawFn, opts = {}) {
  const mk = key + JSON.stringify(opts);
  if (PMT[mk]) return PMT[mk];
  const cls = opts.basic ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial;
  const o = Object.assign({ map: pTex(key, w, h, drawFn) }, opts);
  delete o.basic;
  return PMT[mk] = new cls(o);
}

// ---------- reusable procedural pixel-art surface materials ----------
export const matSteel = (key = 'steel', base = '#3e4856', trim = '#1b202a', hi = '#647286') => pMat('st_' + key, 64, 64, (x) => {
  x.fillStyle = base; x.fillRect(0, 0, 64, 64);
  x.strokeStyle = trim; x.lineWidth = 3; x.strokeRect(1.5, 1.5, 61, 61);
  x.fillStyle = hi; x.fillRect(3, 3, 58, 2); x.fillRect(3, 3, 2, 58);
  x.fillStyle = trim; x.fillRect(3, 59, 58, 2); x.fillRect(59, 3, 2, 58);
  for (const [bx, by] of [[7, 7], [54, 7], [7, 54], [54, 54]]) { x.fillStyle = hi; x.fillRect(bx, by, 3, 3); }
  addSpeck(x, 64, 64, hash32('dxst:' + key), 0.16);
});

const matWood = (key = 'wood', base = '#6e4a2a', grain = '#4a2e16', hi = '#8c623a') => pMat('wd_' + key, 64, 64, (x) => {
  x.fillStyle = base; x.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 8) {
    x.fillStyle = grain; x.fillRect(0, y, 64, 1);
    x.fillStyle = hi; x.fillRect(0, y + 1, 64, 1);
  }
  x.strokeStyle = grain; x.lineWidth = 3; x.strokeRect(1.5, 1.5, 61, 61);
  addSpeck(x, 64, 64, hash32('dxwd:' + key), 0.14);
});

const matStone = (key = 'stone', base = '#7e786e', seam = '#4c4740', hi = '#a8a296') => pMat('sn_' + key, 64, 64, (x) => {
  x.fillStyle = base; x.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 16) {
    x.fillStyle = seam; x.fillRect(0, y, 64, 2);
    x.fillStyle = hi; x.fillRect(0, y + 2, 64, 1);
    const ox = ((y / 16) & 1) ? 16 : 0;
    for (let cx = ox; cx < 64; cx += 32) {
      x.fillStyle = seam; x.fillRect(cx, y, 2, 16);
      x.fillStyle = hi; x.fillRect(cx + 2, y + 2, 1, 13);
    }
  }
  addSpeck(x, 64, 64, hash32('dxsn:' + key), 0.22);
});

const matCopper = (key = 'copper', base = '#4ca288', dark = '#2a6856', hi = '#78d2b6') => pMat('cp_' + key, 64, 64, (x) => {
  x.fillStyle = base; x.fillRect(0, 0, 64, 64);
  for (let i = 4; i < 64; i += 10) {
    x.fillStyle = dark; x.fillRect(i, 0, 2, 64);
    x.fillStyle = hi; x.fillRect(i + 2, 0, 2, 64);
  }
  addSpeck(x, 64, 64, hash32('dxcp:' + key), 0.22);
});

const matDeskTop = (wood = true) => pMat(wood ? 'dx_desk_wood' : 'dx_desk_steel', 64, 64, (x) => {
  x.fillStyle = wood ? '#6a4626' : '#3a4654'; x.fillRect(0, 0, 64, 64);
  x.strokeStyle = wood ? '#382210' : '#1b222c'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, 61, 61);
  if (wood) {
    for (let y = 8; y < 60; y += 8) { x.fillStyle = 'rgba(0,0,0,0.14)'; x.fillRect(3, y, 58, 2); }
  }
  // Desk blotter mat + papers
  x.fillStyle = wood ? '#1e3028' : '#24303e'; x.fillRect(10, 14, 34, 24);
  x.fillStyle = '#dce4ec'; x.fillRect(46, 12, 12, 16);
  x.fillStyle = '#485a6a'; x.fillRect(48, 16, 8, 2); x.fillRect(48, 20, 6, 2);
  addSpeck(x, 64, 64, wood ? 801 : 802, 0.12);
});

const matLockerFront = () => pMat('dx_locker_front', 64, 128, (x) => {
  x.fillStyle = '#4c5666'; x.fillRect(0, 0, 64, 128);
  x.strokeStyle = '#1c222c'; x.lineWidth = 4; x.strokeRect(2, 2, 60, 124);
  for (const dx of [6, 33]) {
    x.fillStyle = '#5a6678'; x.fillRect(dx, 6, 25, 116);
    x.strokeStyle = '#242c38'; x.lineWidth = 2; x.strokeRect(dx, 6, 25, 116);
    x.fillStyle = '#78889e'; x.fillRect(dx + 1, 7, 23, 2);
    for (let y = 14; y < 34; y += 4) { x.fillStyle = '#182028'; x.fillRect(dx + 4, y, 17, 2); x.fillStyle = '#8494aa'; x.fillRect(dx + 4, y + 2, 17, 1); }
    for (let y = 96; y < 112; y += 4) { x.fillStyle = '#182028'; x.fillRect(dx + 4, y, 17, 2); }
    x.fillStyle = '#1e2632'; x.fillRect(dx + 6, 40, 13, 6);
    x.fillStyle = '#ffd24a'; x.fillRect(dx + 8, 42, 9, 2);
    x.fillStyle = '#1c2430'; x.fillRect(dx + 17, 60, 5, 14);
    x.fillStyle = '#d8b048'; x.fillRect(dx + 18, 63, 3, 6);
  }
  addSpeck(x, 64, 128, 803, 0.13);
});

const matFridgeFront = () => pMat('dx_fridge_front', 64, 128, (x) => {
  x.fillStyle = '#d4dce2'; x.fillRect(0, 0, 64, 128);
  x.strokeStyle = '#586470'; x.lineWidth = 4; x.strokeRect(2, 2, 60, 124);
  x.fillStyle = '#788490'; x.fillRect(4, 52, 56, 3);
  x.fillStyle = '#8e9aa6'; x.fillRect(50, 22, 5, 22); x.fillRect(50, 64, 5, 28);
  x.fillStyle = '#1a2834'; x.fillRect(14, 14, 24, 14);
  x.fillStyle = '#58e8ff'; x.fillRect(18, 19, 16, 4);
  for (let y = 104; y < 120; y += 4) { x.fillStyle = '#485460'; x.fillRect(8, y, 48, 2); }
  addSpeck(x, 64, 128, 804, 0.1);
});

const matRackFront = () => pMat('dx_rack_front', 64, 128, (x) => {
  const r = makeRng(805);
  x.fillStyle = '#1c222c'; x.fillRect(0, 0, 64, 128);
  x.strokeStyle = '#485266'; x.lineWidth = 4; x.strokeRect(2, 2, 60, 124);
  for (let y = 8; y < 118; y += 10) {
    x.fillStyle = '#2a3240'; x.fillRect(6, y, 52, 8);
    x.fillStyle = '#10141c'; x.fillRect(8, y + 2, 32, 4);
    for (let bx = 10; bx < 38; bx += 4) { x.fillStyle = '#3a4658'; x.fillRect(bx, y + 2, 2, 4); }
    x.fillStyle = r.chance(0.7) ? '#40ff80' : '#ff9838'; x.fillRect(44, y + 2, 3, 3);
    x.fillStyle = r.chance(0.45) ? '#58e8ff' : '#303c4e'; x.fillRect(50, y + 2, 3, 3);
  }
  addSpeck(x, 64, 128, 806, 0.1);
});

const matShelfFront = (books = false) => pMat(books ? 'dx_bookshelf_f' : 'dx_shelf_f', 64, 128, (x) => {
  const r = makeRng(books ? 807 : 808);
  x.fillStyle = books ? '#3a2214' : '#383028'; x.fillRect(0, 0, 64, 128);
  x.strokeStyle = books ? '#6a4224' : '#5e4c36'; x.lineWidth = 4; x.strokeRect(2, 2, 60, 124);
  const cols = books ? ['#882c2c', '#2c5488', '#8a7228', '#2e6e48', '#683878', '#b89a68'] : ['#5a6c70', '#8c6844', '#4a5a6e', '#687c54', '#a83c38'];
  for (let sy = 26; sy <= 116; sy += 22) {
    x.fillStyle = books ? '#764c2c' : '#6c5a44'; x.fillRect(4, sy, 56, 4);
    let cx = 6;
    while (cx < 54) {
      const bw = books ? 4 + r.int(5) : 10 + r.int(12);
      const bh = books ? 12 + r.int(6) : 9 + r.int(8);
      if (cx + bw > 57) break;
      x.fillStyle = r.pick(cols); x.fillRect(cx, sy - bh, bw - 1, bh);
      x.fillStyle = 'rgba(255,255,255,0.24)'; x.fillRect(cx, sy - bh, bw - 1, 2);
      if (!books) { x.fillStyle = '#e8ece8'; x.fillRect(cx + 2, sy - bh + 4, Math.max(2, bw - 5), 2); }
      cx += bw + (books ? 0 : 2);
    }
  }
  addSpeck(x, 64, 128, 809, 0.12);
});

const matCrtScreen = (variant = 'green') => pMat('dx_crt_' + variant, 64, 48, (x) => {
  const bg = variant === 'amber' ? '#1e1204' : variant === 'cyan' ? '#041824' : variant === 'blue' ? '#081834' : variant === 'pink' ? '#24081a' : '#041c12';
  const fg = variant === 'amber' ? '#ffb84d' : variant === 'cyan' ? '#58e8ff' : variant === 'blue' ? '#70b8ff' : variant === 'pink' ? '#ff70c0' : '#48ff98';
  x.fillStyle = bg; x.fillRect(0, 0, 64, 48);
  x.strokeStyle = fg; x.lineWidth = 2; x.strokeRect(2, 2, 60, 44);
  x.fillStyle = fg; x.fillRect(6, 6, 38, 3);
  x.strokeStyle = fg; x.lineWidth = 1.5;
  x.beginPath();
  for (let i = 0; i <= 50; i += 4) {
    const py = 22 + Math.sin(i * 0.45) * 6;
    i === 0 ? x.moveTo(7 + i, py) : x.lineTo(7 + i, py);
  }
  x.stroke();
  for (let y = 33; y < 43; y += 4) { x.fillStyle = fg; x.fillRect(6, y, 16 + ((y * 7) % 32), 2); }
  x.fillStyle = 'rgba(0,0,0,0.28)';
  for (let y = 0; y < 48; y += 2) x.fillRect(0, y, 64, 1);
}, { basic: true });

const matBedTop = () => pMat('dx_bed_top', 64, 64, (x) => {
  x.fillStyle = '#385484'; x.fillRect(0, 0, 64, 64);
  x.strokeStyle = '#1c2c48'; x.lineWidth = 4; x.strokeRect(2, 2, 60, 60);
  x.fillStyle = '#e8ecf4'; x.fillRect(8, 6, 48, 14);
  x.fillStyle = '#486ca8'; x.fillRect(6, 24, 52, 34);
  x.fillStyle = '#7098d4'; x.fillRect(6, 24, 52, 4);
  for (let y = 34; y < 56; y += 7) { x.fillStyle = '#2c4470'; x.fillRect(6, y, 52, 2); }
  addSpeck(x, 64, 64, 810, 0.12);
});

const matSofa = () => pMat('dx_sofa_tex', 64, 64, (x) => {
  x.fillStyle = '#6c2434'; x.fillRect(0, 0, 64, 64);
  x.strokeStyle = '#38101a'; x.lineWidth = 3; x.strokeRect(2, 2, 60, 60);
  for (let i = 16; i < 64; i += 16) { x.fillStyle = '#481420'; x.fillRect(i, 4, 2, 56); }
  for (let y = 16; y < 56; y += 16) for (let i = 8; i < 64; i += 16) { x.fillStyle = '#984056'; x.fillRect(i, y, 3, 3); }
  addSpeck(x, 64, 64, 811, 0.16);
});

const matCardTableTop = () => pMat('dx_card_felt', 128, 64, (x) => {
  x.fillStyle = '#4a2c16'; x.fillRect(0, 0, 128, 64);
  x.fillStyle = '#146834'; x.fillRect(6, 6, 116, 52);
  x.strokeStyle = '#d8a838'; x.lineWidth = 2; x.strokeRect(10, 10, 108, 44);
  // Blackjack arc + betting circles
  x.beginPath(); x.arc(64, 52, 36, Math.PI, 0); x.stroke();
  for (const bx of [28, 46, 64, 82, 100]) {
    x.strokeStyle = '#ffd24a'; x.beginPath(); x.arc(bx, 42, 5, 0, Math.PI * 2); x.stroke();
    x.fillStyle = '#f8f4ec'; x.fillRect(bx - 3, 22, 6, 9);
    x.fillStyle = bx % 4 === 0 ? '#cc1828' : '#181820'; x.fillRect(bx - 1, 25, 2, 3);
  }
  addSpeck(x, 128, 64, 812, 0.1);
});

const matPianoKeys = () => pMat('dx_piano_keys', 128, 32, (x) => {
  x.fillStyle = '#f4f0e8'; x.fillRect(0, 0, 128, 32);
  for (let k = 0; k < 128; k += 8) {
    x.fillStyle = '#b8b2a8'; x.fillRect(k, 0, 1, 32);
    if ((k / 8) % 7 !== 2 && (k / 8) % 7 !== 6) {
      x.fillStyle = '#14141c'; x.fillRect(k + 5, 0, 5, 19);
    }
  }
});

const matStage = () => pMat('dx_stage_tex', 64, 64, (x) => {
  x.fillStyle = '#4a1e18'; x.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 8) { x.fillStyle = y % 16 ? '#5c2820' : '#3e1812'; x.fillRect(0, y, 64, 7); }
  x.strokeStyle = '#d8a838'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, 61, 61);
  addSpeck(x, 64, 64, 813, 0.14);
});

const matGenerator = (isTurbine = false) => pMat(isTurbine ? 'dx_turb_tex' : 'dx_gen_tex', 64, 64, (x) => {
  x.fillStyle = isTurbine ? '#4e5a68' : '#4a5a32'; x.fillRect(0, 0, 64, 64);
  x.strokeStyle = '#1a2018'; x.lineWidth = 4; x.strokeRect(2, 2, 60, 60);
  for (let y = 10; y < 42; y += 6) { x.fillStyle = '#1c241c'; x.fillRect(8, y, 48, 3); x.fillStyle = isTurbine ? '#7c8a98' : '#748850'; x.fillRect(8, y + 3, 48, 1); }
  for (let i = -8; i < 64; i += 12) {
    x.fillStyle = '#e0b828';
    x.beginPath(); x.moveTo(i, 60); x.lineTo(i + 6, 48); x.lineTo(i + 12, 48); x.lineTo(i + 6, 60); x.fill();
  }
  addSpeck(x, 64, 64, isTurbine ? 814 : 815, 0.14);
});

const matPipe = () => pMat('dx_pipe_tex', 64, 64, (x) => {
  x.fillStyle = '#5c6674'; x.fillRect(0, 0, 64, 64);
  x.fillStyle = '#8490a0'; x.fillRect(0, 12, 64, 8);
  x.fillStyle = '#303844'; x.fillRect(0, 44, 64, 10);
  for (const bx of [8, 52]) { x.fillStyle = '#202630'; x.fillRect(bx, 0, 5, 64); x.fillStyle = '#9aa8b8'; x.fillRect(bx + 1, 0, 2, 64); }
  x.fillStyle = '#40d0e0'; x.fillRect(20, 28, 24, 4);
  addSpeck(x, 64, 64, 816, 0.14);
});

const matBarrel = (kind) => pMat('dx_bar_' + kind, 64, 64, (x) => {
  const base = kind === 'xbarrel' ? '#9e2018' : kind === 'firebarrel' ? '#48382c' : '#32522e';
  const hi = kind === 'xbarrel' ? '#d43a2e' : kind === 'firebarrel' ? '#685040' : '#4a7444';
  x.fillStyle = base; x.fillRect(0, 0, 64, 64);
  for (const ry of [14, 46]) { x.fillStyle = '#181414'; x.fillRect(0, ry, 64, 4); x.fillStyle = hi; x.fillRect(0, ry - 2, 64, 2); }
  if (kind === 'xbarrel') {
    x.fillStyle = '#f0cc28'; x.fillRect(0, 25, 64, 14);
    for (let i = -8; i < 64; i += 14) {
      x.fillStyle = '#1a1410';
      x.beginPath(); x.moveTo(i, 39); x.lineTo(i + 6, 25); x.lineTo(i + 12, 25); x.lineTo(i + 6, 39); x.fill();
    }
  } else if (kind === 'firebarrel') {
    for (let cx = 8; cx < 60; cx += 12) { x.fillStyle = '#24140e'; x.fillRect(cx, 6, 5, 6); }
    x.fillStyle = '#ff6818'; x.fillRect(0, 0, 64, 4);
  }
  addSpeck(x, 64, 64, hash32('dxbar:' + kind), 0.18);
});

const matDumpster = () => pMat('dx_dumpster', 64, 64, (x) => {
  x.fillStyle = '#285838'; x.fillRect(0, 0, 64, 64);
  x.strokeStyle = '#14301e'; x.lineWidth = 4; x.strokeRect(2, 2, 60, 60);
  for (let cx = 10; cx < 58; cx += 12) { x.fillStyle = '#1c4028'; x.fillRect(cx, 12, 4, 42); x.fillStyle = '#3c7850'; x.fillRect(cx + 4, 12, 2, 42); }
  x.fillStyle = '#18241e'; x.fillRect(4, 24, 10, 12); x.fillRect(50, 24, 10, 12);
  addSpeck(x, 64, 64, 817, 0.2);
});

const matKioskAwning = () => pMat('dx_awning', 64, 32, (x) => {
  for (let i = 0; i < 64; i += 16) {
    x.fillStyle = '#d82828'; x.fillRect(i, 0, 8, 32);
    x.fillStyle = '#f4f0e4'; x.fillRect(i + 8, 0, 8, 32);
  }
  x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(0, 26, 64, 6);
});

const matCarBody = (isWreck = false) => pMat(isWreck ? 'dx_wreck_body' : 'dx_car_body', 128, 64, (x) => {
  x.fillStyle = isWreck ? '#463a34' : '#9c262c'; x.fillRect(0, 0, 128, 64);
  x.fillStyle = isWreck ? '#684430' : '#c83c42'; x.fillRect(0, 4, 128, 12);
  x.fillStyle = isWreck ? '#221c1a' : '#2c303c'; x.fillRect(0, 46, 128, 10);
  // Door seams & trim
  x.fillStyle = '#181414'; x.fillRect(42, 6, 2, 42); x.fillRect(84, 6, 2, 42);
  x.fillStyle = isWreck ? '#5c3c28' : '#d8dce4'; x.fillRect(4, 32, 120, 3);
  if (isWreck) {
    x.fillStyle = '#241a16'; x.fillRect(18, 12, 26, 16); x.fillRect(72, 18, 22, 18);
  } else {
    x.fillStyle = '#ffe878'; x.fillRect(120, 18, 6, 10); // headlight
    x.fillStyle = '#ff2828'; x.fillRect(2, 18, 6, 10);   // taillight
  }
  addSpeck(x, 128, 64, isWreck ? 818 : 819, isWreck ? 0.32 : 0.12);
});

const matPlaneBody = () => pMat('dx_plane_body', 128, 64, (x) => {
  x.fillStyle = '#c8ced8'; x.fillRect(0, 0, 128, 64);
  x.fillStyle = '#eef2f8'; x.fillRect(0, 0, 128, 16);
  x.fillStyle = '#848c9a'; x.fillRect(0, 48, 128, 16);
  // Red PRETEND AIR cheatline + cabin windows
  x.fillStyle = '#c82028'; x.fillRect(0, 30, 128, 5);
  x.fillStyle = '#204088'; x.fillRect(0, 36, 128, 3);
  for (let wx = 12; wx < 114; wx += 9) {
    x.fillStyle = '#1c2c44'; x.fillRect(wx, 18, 5, 7);
    x.fillStyle = '#6898c8'; x.fillRect(wx + 1, 19, 3, 2);
  }
  addSpeck(x, 128, 64, 820, 0.1);
});

const matCrate = (metal = false) => pMat(metal ? 'dx_mcrate_3d' : 'dx_crate_3d', 64, 64, (x) => {
  if (metal) {
    x.fillStyle = '#4e5866'; x.fillRect(0, 0, 64, 64);
    x.strokeStyle = '#202630'; x.lineWidth = 4; x.strokeRect(2, 2, 60, 60);
    x.fillStyle = '#6e7c8e'; x.fillRect(6, 6, 52, 4); x.fillRect(6, 54, 52, 4);
    for (let y = 18; y < 48; y += 8) { x.fillStyle = '#303844'; x.fillRect(10, y, 44, 4); }
    x.fillStyle = '#e0b828'; x.fillRect(24, 24, 16, 16);
    x.fillStyle = '#1c2026'; x.fillRect(28, 28, 8, 8);
  } else {
    x.fillStyle = '#7e5832'; x.fillRect(0, 0, 64, 64);
    x.strokeStyle = '#3e2812'; x.lineWidth = 5; x.strokeRect(2.5, 2.5, 59, 59);
    x.strokeStyle = '#5a3c1e'; x.lineWidth = 4;
    x.beginPath(); x.moveTo(6, 6); x.lineTo(58, 58); x.moveTo(58, 6); x.lineTo(6, 58); x.stroke();
    for (let y = 14; y < 56; y += 10) { x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(6, y, 52, 2); }
    x.fillStyle = '#c8b48a'; x.fillRect(18, 26, 28, 10);
    x.fillStyle = '#382414'; x.fillRect(22, 29, 20, 4);
  }
  addSpeck(x, 64, 64, metal ? 821 : 822, 0.16);
});

const matVendFront = () => pMat('dx_vend_front', 64, 128, (x) => {
  x.fillStyle = '#a81c22'; x.fillRect(0, 0, 64, 128);
  x.strokeStyle = '#4a0c10'; x.lineWidth = 4; x.strokeRect(2, 2, 60, 124);
  // Backlit PROP COLA billboard panel
  x.fillStyle = '#e82834'; x.fillRect(6, 8, 40, 68);
  x.fillStyle = '#ffffff'; x.fillRect(8, 28, 36, 16);
  x.fillStyle = '#d01824'; x.fillRect(11, 32, 30, 8);
  x.fillStyle = '#ffe878'; x.fillRect(12, 14, 28, 8);
  // Selection buttons + coin return
  x.fillStyle = '#20242c'; x.fillRect(48, 12, 10, 64);
  for (let y = 18; y < 64; y += 9) { x.fillStyle = y % 18 ? '#ff5050' : '#40ff88'; x.fillRect(50, y, 6, 5); }
  // Pickup tray
  x.fillStyle = '#14161c'; x.fillRect(8, 92, 48, 24);
  x.fillStyle = '#383e48'; x.fillRect(10, 94, 44, 4);
}, { emissive: 0x301014 });

const matArcadeFront = () => pMat('dx_arcade_front', 64, 128, (x) => {
  x.fillStyle = '#1e1446'; x.fillRect(0, 0, 64, 128);
  x.strokeStyle = '#3c2888'; x.lineWidth = 4; x.strokeRect(2, 2, 60, 124);
  // Neon marquee
  x.fillStyle = '#ff2890'; x.fillRect(6, 6, 52, 16);
  x.fillStyle = '#fff060'; x.fillRect(12, 10, 12, 8);
  x.fillStyle = '#40ffff'; x.fillRect(28, 10, 24, 8);
  // CRT gameplay screen
  x.fillStyle = '#060414'; x.fillRect(8, 26, 48, 40);
  x.strokeStyle = '#58e8ff'; x.lineWidth = 2; x.strokeRect(8, 26, 48, 40);
  for (let i = 0; i < 8; i++) {
    x.fillStyle = ['#ff40a0', '#40ffff', '#ffe040'][i % 3];
    x.fillRect(14 + (i * 11) % 36, 32 + (i * 7) % 24, 5, 4);
  }
  x.fillStyle = '#48ff88'; x.fillRect(28, 56, 8, 5);
  // Control deck + coin doors
  x.fillStyle = '#382c78'; x.fillRect(6, 70, 52, 14);
  x.fillStyle = '#ff3030'; x.fillRect(14, 73, 6, 6);
  x.fillStyle = '#40ff60'; x.fillRect(36, 74, 5, 5); x.fillStyle = '#40a0ff'; x.fillRect(44, 74, 5, 5);
  x.fillStyle = '#12121e'; x.fillRect(18, 94, 28, 24);
  x.fillStyle = '#ff3030'; x.fillRect(22, 99, 6, 8); x.fillRect(36, 99, 6, 8);
}, { emissive: 0x261248 });

const matSlotFront = () => pMat('dx_slot_front', 64, 128, (x) => {
  x.fillStyle = '#7e1222'; x.fillRect(0, 0, 64, 128);
  x.strokeStyle = '#d8a838'; x.lineWidth = 4; x.strokeRect(2, 2, 60, 124);
  // Gold crown jackpot sign
  x.fillStyle = '#ffd24a'; x.fillRect(8, 8, 48, 18);
  x.fillStyle = '#cc1824'; x.fillRect(14, 12, 36, 10);
  // Three 777 reels
  x.fillStyle = '#f8f4e8'; x.fillRect(8, 32, 48, 32);
  x.strokeStyle = '#503810'; x.lineWidth = 2; x.strokeRect(8, 32, 48, 32);
  for (let i = 0; i < 3; i++) {
    const rx = 11 + i * 15;
    x.fillStyle = '#ffffff'; x.fillRect(rx, 34, 12, 28);
    x.fillStyle = '#e01824'; x.fillRect(rx + 2, 39, 8, 3); x.fillRect(rx + 6, 42, 3, 14);
  }
  // Buttons + coin tray
  x.fillStyle = '#ffd24a'; x.fillRect(10, 72, 12, 8); x.fillStyle = '#48ff88'; x.fillRect(42, 72, 12, 8);
  x.fillStyle = '#c89a30'; x.fillRect(10, 96, 44, 22);
  x.fillStyle = '#281e10'; x.fillRect(14, 100, 36, 14);
}, { emissive: 0x281408 });

const matJukeboxFront = () => pMat('dx_juke_front', 64, 128, (x) => {
  x.fillStyle = '#4e1232'; x.fillRect(0, 0, 64, 128);
  x.strokeStyle = '#e0a838'; x.lineWidth = 5; x.strokeRect(2.5, 2.5, 59, 123);
  x.fillStyle = '#ff40a0'; x.fillRect(8, 8, 48, 16);
  x.fillStyle = '#ffd850'; x.fillRect(12, 12, 40, 8);
  x.fillStyle = '#12061c'; x.fillRect(10, 28, 44, 48);
  const cols = ['#ff3898', '#38ff98', '#58c8ff', '#ffd24a'];
  for (let i = 0; i < 4; i++) { x.fillStyle = cols[i]; x.fillRect(14 + i * 10, 34, 6, 36); }
  // Speaker grille
  for (let y = 84; y < 118; y += 6) { x.fillStyle = '#d8a038'; x.fillRect(10, y, 44, 3); }
}, { emissive: 0x381028 });

const matAtmFront = () => pMat('dx_atm_front', 64, 128, (x) => {
  x.fillStyle = '#28364a'; x.fillRect(0, 0, 64, 128);
  x.strokeStyle = '#58b8ff'; x.lineWidth = 3; x.strokeRect(2, 2, 60, 124);
  x.fillStyle = '#102448'; x.fillRect(6, 6, 52, 16);
  x.fillStyle = '#48ff88'; x.fillRect(14, 11, 36, 6);
  x.fillStyle = '#062018'; x.fillRect(10, 28, 44, 34);
  x.fillStyle = '#48ff98'; x.fillRect(14, 34, 24, 4); x.fillRect(14, 42, 34, 3); x.fillRect(14, 49, 20, 3);
  // Keypad + card slot + cash dispenser
  x.fillStyle = '#18202c'; x.fillRect(12, 70, 24, 22);
  for (let i = 0; i < 9; i++) { x.fillStyle = '#c8d8e8'; x.fillRect(15 + (i % 3) * 6, 73 + ((i / 3) | 0) * 6, 4, 4); }
  x.fillStyle = '#48ff88'; x.fillRect(42, 74, 12, 4);
  x.fillStyle = '#0c1018'; x.fillRect(12, 102, 40, 10);
}, { emissive: 0x0c2420 });

const matKeypadFace = () => pMat('dx_keypad_f', 32, 40, (x) => {
  x.fillStyle = '#2a323e'; x.fillRect(0, 0, 32, 40);
  x.strokeStyle = '#58687a'; x.lineWidth = 2; x.strokeRect(1, 1, 30, 38);
  x.fillStyle = '#081c10'; x.fillRect(4, 4, 24, 8);
  x.fillStyle = '#48ff88'; x.fillRect(7, 7, 14, 2);
  for (let i = 0; i < 12; i++) {
    x.fillStyle = i === 9 ? '#e04040' : i === 11 ? '#40e070' : '#9ab0c4';
    x.fillRect(5 + (i % 3) * 8, 16 + ((i / 3) | 0) * 5, 6, 4);
  }
});

const matAlarmFace = () => pMat('dx_alarm_f', 32, 40, (x) => {
  x.fillStyle = '#9e1c1c'; x.fillRect(0, 0, 32, 40);
  x.strokeStyle = '#4a0808'; x.lineWidth = 2; x.strokeRect(1, 1, 30, 38);
  x.fillStyle = '#ff3838'; x.fillRect(6, 5, 20, 14);
  x.fillStyle = '#fff0e0'; x.fillRect(9, 9, 14, 6);
  x.fillStyle = '#ffd24a'; x.fillRect(8, 24, 16, 10);
  x.fillStyle = '#181010'; x.fillRect(11, 27, 10, 4);
});

const matPosterFace = (seed = 1, kind = 'fatco') => pMat('dx_poster_' + kind + '_' + (seed & 3), 64, 80, (x) => {
  if (kind === 'id') {
    x.fillStyle = '#241c14'; x.fillRect(0, 0, 64, 80);
    x.fillStyle = '#ece6d4'; x.fillRect(6, 8, 52, 64);
    x.fillStyle = '#2050b8'; x.fillRect(6, 8, 52, 12);
    x.fillStyle = '#5ac8a8'; x.fillRect(12, 26, 18, 22);
    x.fillStyle = '#182428'; x.fillRect(34, 28, 18, 3); x.fillRect(34, 36, 16, 3); x.fillRect(34, 44, 14, 3);
    x.strokeStyle = '#c82028'; x.lineWidth = 2; x.strokeRect(14, 54, 36, 12);
  } else if (kind === 'missing') {
    x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, 64, 80);
    x.fillStyle = '#c82028'; x.fillRect(4, 4, 56, 14);
    x.fillStyle = '#ffffff'; x.fillRect(10, 9, 44, 4);
    x.fillStyle = '#283858'; x.fillRect(14, 22, 36, 32);
    x.fillStyle = '#f0c8a8'; x.fillRect(24, 28, 16, 14);
    x.fillStyle = '#e03030'; x.fillRect(26, 44, 12, 6);
    x.fillStyle = '#222'; x.fillRect(8, 60, 48, 3); x.fillRect(12, 67, 40, 3);
    x.fillStyle = '#ff70b8'; x.fillRect(46, 62, 12, 12); // pink Gatebox sticker
  } else if (kind === 'fire') {
    x.fillStyle = '#f0ebe0'; x.fillRect(0, 0, 64, 80);
    x.strokeStyle = '#c82424'; x.lineWidth = 4; x.strokeRect(3, 3, 58, 74);
    x.fillStyle = '#c82424'; x.fillRect(8, 8, 48, 14);
    x.fillStyle = '#24303c'; x.fillRect(10, 28, 44, 28);
    x.fillStyle = '#48ff88'; x.fillRect(16, 34, 32, 4); x.fillRect(16, 42, 22, 4);
    x.fillStyle = '#333'; x.fillRect(10, 62, 44, 4);
  } else {
    x.fillStyle = '#e8d8b4'; x.fillRect(0, 0, 64, 80);
    x.fillStyle = '#183464'; x.fillRect(4, 4, 56, 72);
    x.fillStyle = '#ffd24a'; x.fillRect(8, 10, 48, 12);
    x.fillStyle = '#58e8ff'; x.fillRect(16, 28, 32, 26);
    x.fillStyle = '#ffffff'; x.fillRect(10, 60, 44, 4); x.fillRect(16, 67, 32, 4);
  }
  addSpeck(x, 64, 80, 825 + seed, 0.1);
});

const matSignPlacard = (label = '') => pMat('dx_sign_' + (hash32(label) & 7), 96, 56, (x) => {
  const isBronze = /PLAQUE|LINDA|MUSEUM|EXHIBIT|ORDER/i.test(label);
  const isNeon = /GATEBOX|CURFEW|BILLBOARD/i.test(label);
  const bg = isBronze ? '#4a381e' : isNeon ? '#180c2e' : '#183260';
  const fg = isBronze ? '#e8c468' : isNeon ? '#ff60c0' : '#ffd24a';
  x.fillStyle = bg; x.fillRect(0, 0, 96, 56);
  x.strokeStyle = fg; x.lineWidth = 3; x.strokeRect(2, 2, 92, 52);
  x.fillStyle = fg; x.fillRect(10, 10, 76, 6);
  x.fillStyle = isBronze ? '#c8a858' : '#dcecff';
  x.fillRect(10, 22, 64, 4); x.fillRect(10, 31, 72, 4); x.fillRect(10, 40, 50, 4);
  addSpeck(x, 96, 56, hash32(label), 0.08);
});

const matManholeTop = () => pMat('dx_manhole_top', 64, 64, (x) => {
  x.fillStyle = '#242830'; x.fillRect(0, 0, 64, 64);
  x.fillStyle = '#3c424c';
  x.beginPath(); x.arc(32, 32, 29, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#181c22'; x.lineWidth = 3;
  x.beginPath(); x.arc(32, 32, 24, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(32, 32, 14, 0, Math.PI * 2); x.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    x.beginPath(); x.moveTo(32 + Math.cos(a) * 14, 32 + Math.sin(a) * 14);
    x.lineTo(32 + Math.cos(a) * 24, 32 + Math.sin(a) * 24); x.stroke();
  }
  x.fillStyle = '#ffd24a'; x.fillRect(28, 30, 8, 4);
  addSpeck(x, 64, 64, 828, 0.16);
});

const matThreshold = (accent = '#ffd24a') => pMat('dx_thresh_' + accent, 64, 64, (x) => {
  x.fillStyle = '#262e3a'; x.fillRect(0, 0, 64, 64);
  x.strokeStyle = accent; x.lineWidth = 4; x.strokeRect(2, 2, 60, 60);
  for (let y = 10; y < 56; y += 10) { x.fillStyle = '#404c5e'; x.fillRect(8, y, 48, 5); x.fillStyle = '#627288'; x.fillRect(8, y, 48, 1); }
  // Directional chevron
  x.fillStyle = accent;
  x.beginPath(); x.moveTo(32, 14); x.lineTo(46, 30); x.lineTo(38, 30); x.lineTo(38, 48); x.lineTo(26, 48); x.lineTo(26, 30); x.lineTo(18, 30); x.closePath(); x.fill();
});

const matGrateTop = () => pMat('dx_grate_top', 64, 64, (x) => {
  x.fillStyle = '#12161c'; x.fillRect(0, 0, 64, 64);
  x.strokeStyle = '#5c6674'; x.lineWidth = 5; x.strokeRect(2.5, 2.5, 59, 59);
  for (let cx = 10; cx < 56; cx += 9) { x.fillStyle = '#4c5664'; x.fillRect(cx, 6, 4, 52); x.fillStyle = '#788494'; x.fillRect(cx, 6, 1, 52); }
  x.fillStyle = '#525c6a'; x.fillRect(6, 30, 52, 4);
  // Subtle hazard corner ticks
  x.fillStyle = '#d8a830'; x.fillRect(4, 4, 8, 3); x.fillRect(52, 4, 8, 3); x.fillRect(4, 57, 8, 3); x.fillRect(52, 57, 8, 3);
});

const matLiftPanel = () => pMat('dx_lift_panel', 64, 128, (x) => {
  x.fillStyle = '#283242'; x.fillRect(0, 0, 64, 128);
  x.strokeStyle = '#58b8ff'; x.lineWidth = 3; x.strokeRect(2, 2, 60, 124);
  x.fillStyle = '#0c1828'; x.fillRect(10, 12, 44, 24);
  x.fillStyle = '#ffd24a';
  x.beginPath(); x.moveTo(32, 16); x.lineTo(44, 30); x.lineTo(20, 30); x.closePath(); x.fill();
  x.fillStyle = '#182434'; x.fillRect(14, 48, 36, 54);
  x.fillStyle = '#48ff88'; x.fillRect(24, 58, 16, 12);
  x.fillStyle = '#58e8ff'; x.fillRect(24, 78, 16, 12);
}, { emissive: 0x0c1e2e });

const matNewspaper = () => pMat('dx_news', 64, 48, (x) => {
  x.fillStyle = '#e0dcd0'; x.fillRect(0, 0, 64, 48);
  x.strokeStyle = '#8a867c'; x.lineWidth = 2; x.strokeRect(1, 1, 62, 46);
  x.fillStyle = '#18181c'; x.fillRect(4, 4, 56, 8);
  x.fillStyle = '#e0dcd0'; x.fillRect(10, 6, 44, 4);
  x.fillStyle = '#383c44'; x.fillRect(4, 16, 26, 18);
  for (let y = 16; y < 42; y += 4) { x.fillStyle = '#4a4a50'; x.fillRect(34, y, 24, 2); }
  x.fillStyle = '#4a4a50'; x.fillRect(4, 38, 26, 2); x.fillRect(4, 42, 22, 2);
});

const matPaperback = () => pMat('dx_bigl_book', 48, 64, (x) => {
  x.fillStyle = '#24182e'; x.fillRect(0, 0, 48, 64);
  x.strokeStyle = '#ffd24a'; x.lineWidth = 2; x.strokeRect(2, 2, 44, 60);
  x.fillStyle = '#ff9830'; x.fillRect(6, 6, 36, 10);
  x.fillStyle = '#c85020'; x.fillRect(12, 22, 24, 24);
  x.fillStyle = '#ffd24a'; x.fillRect(16, 26, 16, 12);
  x.fillStyle = '#dce4ec'; x.fillRect(8, 52, 32, 4);
});

const matEvidenceCart = () => pMat('dx_evid_cart', 64, 64, (x) => {
  x.fillStyle = '#3a4250'; x.fillRect(0, 0, 64, 64);
  x.strokeStyle = '#1c222c'; x.lineWidth = 4; x.strokeRect(2, 2, 60, 60);
  x.fillStyle = '#ffd24a'; x.fillRect(6, 8, 52, 14);
  x.fillStyle = '#18181c'; x.fillRect(12, 13, 40, 4);
  x.fillStyle = '#242c38'; x.fillRect(8, 28, 48, 26);
  x.fillStyle = '#58e8ff'; x.fillRect(14, 34, 18, 12);
  x.fillStyle = '#d82828'; x.fillRect(36, 36, 14, 10);
});

const matMorgueFront = () => pMat('dx_morgue_f', 64, 96, (x) => {
  x.fillStyle = '#b4c0cc'; x.fillRect(0, 0, 64, 96);
  x.strokeStyle = '#485462'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, 61, 93);
  for (let row = 0; row < 3; row++) {
    const y = 6 + row * 30;
    x.fillStyle = row === 1 ? '#9eb0c4' : '#c6d0dc'; x.fillRect(6, y, 52, 24);
    x.strokeStyle = '#4a5666'; x.lineWidth = 2; x.strokeRect(6, y, 52, 24);
    x.fillStyle = '#343e4a'; x.fillRect(22, y + 10, 20, 4);
    x.fillStyle = row === 1 ? '#ffd24a' : '#dce6f0'; x.fillRect(10, y + 4, 10, 6);
  }
});

// ---------- smart wall orientation & flush wall seating ----------
function isWallSolid(M, x, y) {
  if (!inMap(M, x, y)) return true;
  const t = M.t[y * M.w + x];
  return t === T_WALL || t === T_VOID;
}
function isWallOrWin(M, x, y) {
  if (!inMap(M, x, y)) return true;
  const t = M.t[y * M.w + x];
  return t === T_WALL || t === T_WIN || t === T_VOID;
}
function isOpenFloor(M, x, y) {
  if (!inMap(M, x, y)) return false;
  const t = M.t[y * M.w + x];
  return t === T_FLOOR || t === T_VENT || t === T_BRUSH || t === T_DOOR || t === T_WATER;
}

export function orientToOpen(M, tx, ty, wideX = false) {
  const wN = isWallOrWin(M, tx, ty - 1), wS = isWallOrWin(M, tx, ty + 1);
  const wW = isWallOrWin(M, tx - 1, ty), wE = isWallOrWin(M, tx + 1, ty);
  const oN = isOpenFloor(M, tx, ty - 1), oS = isOpenFloor(M, tx, ty + 1);
  const oW = isOpenFloor(M, tx - 1, ty), oE = isOpenFloor(M, tx + 1, ty);
  if (wideX) {
    // 2x1 wide prop: only face South (0) or North (PI) so 3D box never overflows laterally
    if (wN && !wS) return 0;
    if (wS && !wN) return Math.PI;
    if (oS && !oN) return 0;
    if (oN && !oS) return Math.PI;
    return 0;
  }
  if (wN && !wS) return 0;           // back to North wall -> face South (+Z)
  if (wS && !wN) return Math.PI;     // back to South wall -> face North (-Z)
  if (wW && !wE) return Math.PI / 2; // back to West wall -> face East (+X)
  if (wE && !wW) return -Math.PI / 2;// back to East wall -> face West (-X)
  if (oS && !oN) return 0;
  if (oN && !oS) return Math.PI;
  if (oE && !oW) return Math.PI / 2;
  if (oW && !oE) return -Math.PI / 2;
  return 0;
}

export function seatAgainstWall(M, tx, ty, grp, depth) {
  const ry = grp.rotation.y;
  const backDx = Math.round(-Math.sin(ry));
  const backDz = Math.round(-Math.cos(ry));
  const bt = inMap(M, tx + backDx, ty + backDz) ? M.t[(ty + backDz) * M.w + (tx + backDx)] : T_VOID;
  if (bt !== T_WALL && bt !== T_WIN) return;
  const inset = bt === T_WIN ? 0.0 : (TILE * 0.5 - depth * 0.5 - 0.03);
  if (inset > 0.01) {
    for (const ch of grp.children) ch.position.z -= inset;
  }
}

// =========================================================================
// 1. ALL 75 PROP 3D BUILDERS (ZERO FLAT UNTEXTURED MESHES!)
// =========================================================================
export function buildPropMesh3D(M, e, helpers = {}) {
  const p = PROPS[e.p]; if (!p) return null;
  const id = e.p;
  const lbl = String(e.label || '');
  const tx = Math.floor(e.x), ty = Math.floor(e.y);
  const fw = (p.fw || 1) * TILE, fh = (p.fh || 1) * TILE;
  const bw = fw * 0.86, bd = fh * 0.86;
  const h = propHeight3D(id);
  const grp = new THREE.Group();
  let autoOrient = false;
  let flushDepth = 0;

  // ---------- ICONIC HERO LANDMARKS ----------
  if (id === 'statue') {
    // Towering Statue of Linda-ty standing majestically atop the 4.2m stone pedestal building!
    const y0 = 3.8;
    const stone = matStone('stat_base', '#7c766c', '#4a453e', '#a8a298');
    const stone2 = matStone('stat_plinth', '#8c867c', '#544e46', '#bab4aa');
    const copper = matCopper('stat_robe', '#4ca288', '#2a6856', '#72cab0');
    const copperHi = matCopper('stat_hi', '#64bea2', '#3a826c', '#8ee0c8');
    const brass = matSteel('stat_brass', '#b89438', '#684e18', '#f0d468');
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(TILE * 2.8, 1.8, TILE * 2.8), stone); base1.position.y = y0 + 0.9; grp.add(base1);
    const base2 = new THREE.Mesh(new THREE.BoxGeometry(TILE * 2.15, 1.6, TILE * 2.15), stone2); base2.position.y = y0 + 2.6; grp.add(base2);
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 0.14), brass); plaque.position.set(0, y0 + 1.2, TILE * 1.42); grp.add(plaque);
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.85, 4.6, 10), copper); robe.position.y = y0 + 5.7; grp.add(robe);
    const sash = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.65, 0.55, 10), copperHi); sash.position.y = y0 + 6.55; sash.rotation.z = 0.25; grp.add(sash);
    const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.25, 0.85), copperHi); tablet.position.set(-1.32, y0 + 6.75, 0.35); tablet.rotation.z = 0.18; grp.add(tablet);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.76, 12, 10), copperHi); head.position.y = y0 + 8.5; grp.add(head);
    const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.72, 0.22, 10), copperHi); crownBand.position.y = y0 + 9.0; grp.add(crownBand);
    for (let i = 0; i < 7; i++) {
      const a = -0.9 + (i / 6) * 1.8;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.72, 5), copperHi);
      spike.position.set(Math.sin(a) * 0.88, y0 + 9.3, Math.cos(a) * 0.55);
      spike.rotation.z = -a * 0.75; grp.add(spike);
    }
    const pony = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.3, 8), copperHi); pony.position.set(0, y0 + 8.55, -1.0); pony.rotation.x = -0.68; grp.add(pony);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 3.1, 8), copperHi); arm.position.set(1.15, y0 + 9.25, 0.2); arm.rotation.z = -0.24; grp.add(arm);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.24, 0.45, 8), brass); cup.position.set(1.5, y0 + 10.7, 0.2); grp.add(cup);
    const torch = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.25, 8), new THREE.MeshBasicMaterial({ color: 0xffe268 }));
    torch.position.set(1.5, y0 + 11.45, 0.2); grp.add(torch);
    const torchCore = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    torchCore.position.set(1.5, y0 + 11.2, 0.2); grp.add(torchCore);
    grp.userData.anim = 'torch'; grp.userData.torch = torch;
  } else if (id === 'ass') {
    const hull = matSteel('ass_hull', '#8a9eb0', '#384654', '#c8dce8');
    const dark = matSteel('ass_dark', '#2e3a48', '#141a22', '#4c5e72');
    const rimM = new THREE.MeshBasicMaterial({ color: 0x58ffa8 });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(TILE * 1.55, TILE * 1.9, 0.9, 18), hull); disc.position.y = 1.32; grp.add(disc);
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(TILE * 1.85, TILE * 0.85, 0.62, 18), dark); bot.position.y = 0.62; grp.add(bot);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.82, 6), dark);
      strut.position.set(Math.cos(a) * TILE * 1.15, 0.38, Math.sin(a) * TILE * 1.15);
      strut.rotation.z = -Math.cos(a) * 0.25; strut.rotation.x = Math.sin(a) * 0.25;
      grp.add(strut);
    }
    const domeM = pMat('ass_dome', 64, 32, (x) => {
      x.fillStyle = '#38c8e8'; x.fillRect(0, 0, 64, 32);
      x.fillStyle = '#90f8ff'; x.fillRect(0, 6, 64, 6);
      x.fillStyle = '#186888'; x.fillRect(0, 22, 64, 10);
    }, { transparent: true, opacity: 0.78, emissive: 0x104858 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(TILE * 0.86, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), domeM);
    dome.position.y = 1.72; grp.add(dome);
    const rimDots = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), rimM);
      dot.position.set(Math.cos(a) * TILE * 1.72, 1.2, Math.sin(a) * TILE * 1.72);
      grp.add(dot); rimDots.push(dot);
    }
    grp.userData.anim = 'ass'; grp.userData.rimM = rimM;
  } else if (id === 'facescreen' || id === 'dyslexio') {
    const isDys = id === 'dyslexio';
    const c = mkCv(96, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter; tex.colorSpace = THREE.SRGBColorSpace;
    const cabMat = isDys ? matSteel('dys_cab', '#5c1836', '#280818', '#b88838') : matSteel('face_cab', '#1e2432', '#0c1018', '#3e4a62');
    const cabW = isDys ? 1.5 : bw * 0.94, cabH = isDys ? 2.15 : 2.65, cabD = isDys ? 1.05 : 0.72;
    const box = new THREE.Mesh(new THREE.BoxGeometry(cabW, cabH, cabD), cabMat);
    box.position.y = cabH / 2 + (isDys ? 0 : 0.25); grp.add(box);
    if (!isDys) {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(cabW * 0.75, 0.3, cabD * 0.85), matSteel('face_ped', '#161a24'));
      ped.position.y = 0.15; grp.add(ped);
    } else {
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(cabW * 0.48, cabW * 0.48, cabD * 0.92, 12, 1, false, 0, Math.PI), matSteel('dys_arch', '#d8a838', '#684810', '#ffe480'));
      arch.rotation.z = Math.PI / 2; arch.rotation.y = Math.PI / 2;
      arch.position.y = cabH; grp.add(arch);
    }
    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(isDys ? 1.2 : cabW * 0.88, isDys ? 1.15 : 1.85),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    scr.position.set(0, isDys ? 1.28 : 1.68, cabD / 2 + 0.03); grp.add(scr);
    const scrB = scr.clone(); scrB.position.z = -scr.position.z; scrB.rotation.y = Math.PI; grp.add(scrB);
    if (helpers.registerLiveScreen) helpers.registerLiveScreen({ e, c, tex, isDys, isLinda: e.id === 'lindascreen' });
    autoOrient = true;
    flushDepth = cabD;
  } else if (id === 'tank' || id === 'tanksp' || id === 'pod' || id === 'peekidpod' || id === 'frozen') {
    const isGold = id === 'pod' || id === 'peekidpod' || e.id === 'helios';
    const isFrozen = id === 'frozen';
    const colHex = isGold ? '#ffe060' : isFrozen ? '#9ce0ff' : '#30d8f0';
    const colInt = isGold ? 0xffe060 : isFrozen ? 0x9ce0ff : 0x30d8f0;
    const capMat = matSteel('tank_cap', isGold ? '#5a5038' : '#404c5c', '#181e28', isGold ? '#b89e50' : '#708098');
    const r0 = isFrozen ? 0.72 : 0.76;
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(r0, r0 + 0.06, 0.3, 12), capMat); b1.position.y = 0.15; grp.add(b1);
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(r0 + 0.06, r0, 0.3, 12), capMat); b2.position.y = h - 0.15; grp.add(b2);
    // Four industrial vertical stanchion rods around tank
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, h - 0.3, 6), capMat);
      rod.position.set(Math.cos(a) * (r0 - 0.02), h / 2, Math.sin(a) * (r0 - 0.02));
      grp.add(rod);
    }
    const glassMat = pMat('tank_gl_' + (isGold ? 'g' : isFrozen ? 'f' : 'c'), 64, 64, (x) => {
      x.fillStyle = colHex; x.fillRect(0, 0, 64, 64);
      x.fillStyle = 'rgba(255,255,255,0.45)'; x.fillRect(6, 0, 8, 64);
      for (let i = 0; i < 16; i++) {
        x.fillStyle = 'rgba(255,255,255,0.55)';
        x.fillRect((i * 19) % 58, (i * 23) % 58, 3, 3);
      }
    }, { transparent: true, opacity: isFrozen ? 0.62 : 0.5, emissive: colInt, emissiveIntensity: 0.42 });
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(r0 - 0.08, r0 - 0.08, h - 0.6, 12), glassMat);
    glass.position.y = h / 2; grp.add(glass);
    if (p.img && helpers.makePropBillboard) {
      const sp = helpers.makePropBillboard(id, h * 0.76);
      sp.position.y = 0.26;
      grp.add(sp);
    }
    if (isGold) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r0 + 0.08, 0.04, 6, 16), new THREE.MeshBasicMaterial({ color: 0xffe880 }));
      ring.rotation.x = Math.PI / 2; ring.position.y = h * 0.5; grp.add(ring);
      grp.userData.anim = 'helios'; grp.userData.ring = ring;
    }
  } else if (id === 'transmitter') {
    const baseMat = matGenerator(false);
    const mastMat = matSteel('tx_mast', '#788494', '#303844', '#a8b6c8');
    const base = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.72, 1.45, bd * 0.72), baseMat); base.position.y = 0.725; grp.add(base);
    // 4-leg tapered lattice mast + crossbars
    for (let i = 0; i < 4; i++) {
      const sx = (i & 1) ? 1 : -1, sz = (i & 2) ? 1 : -1;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 4.9, 6), mastMat);
      leg.position.set(sx * 0.45, 3.85, sz * 0.45);
      leg.rotation.z = sx * 0.14; leg.rotation.x = -sz * 0.14;
      grp.add(leg);
    }
    for (const cy of [2.4, 3.7, 5.0]) {
      const w2 = 1.4 - (cy - 2.0) * 0.25;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w2, 0.08, w2), mastMat);
      bar.position.y = cy; grp.add(bar);
    }
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.2, 0.26, 10), mastMat);
    dish.rotation.x = Math.PI / 2.6; dish.position.set(0, 4.7, 0.45); grp.add(dish);
    const tipMat = new THREE.MeshBasicMaterial({ color: 0xff2838 });
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), tipMat); top.position.y = 6.4; grp.add(top);
    grp.userData.anim = 'beacon'; grp.userData.ledMat = tipMat;
  } else if (id === 'plane') {
    const fuseMat = matPlaneBody();
    const wingMat = matSteel('plane_wing', '#9ea6b4', '#58606e', '#d0d8e4');
    const engMat = matSteel('plane_eng', '#48505e', '#1c2028', '#788496');
    const tireMat = matSteel('tire', '#1a1c22', '#0c0e12', '#343844');
    const fuse = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.9, 1.85, bd * 0.46), fuseMat);
    fuse.position.y = 1.75; grp.add(fuse);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(bd * 0.23, 1.8, 8), wingMat);
    nose.rotation.z = -Math.PI / 2; nose.position.set(bw * 0.45 + 0.85, 1.75, 0); grp.add(nose);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.28, 0.24, bd * 1.48), wingMat);
    wing.position.set(0.2, 1.55, 0); grp.add(wing);
    for (const sz of [-bd * 0.48, bd * 0.48]) {
      const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 1.55, 8), engMat);
      eng.rotation.z = Math.PI / 2; eng.position.set(0.5, 1.18, sz); grp.add(eng);
    }
    const tail = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.85, 0.22), wingMat);
    tail.position.set(-bw * 0.4, 3.1, 0); grp.add(tail);
    const htail = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, bd * 0.62), wingMat);
    htail.position.set(-bw * 0.42, 2.35, 0); grp.add(htail);
    for (const [wx, wz] of [[bw * 0.28, 0], [-bw * 0.08, -1.1], [-bw * 0.08, 1.1]]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 10), tireMat);
      wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.36, wz); grp.add(wh);
    }
  } else if (id === 'car' || id === 'wreck') {
    const isWreck = id === 'wreck';
    const bodyMat = matCarBody(isWreck);
    const glassMat = matSteel(isWreck ? 'wr_gl' : 'car_gl', isWreck ? '#1e1a1a' : '#263e5c', '#10141a', isWreck ? '#463e3c' : '#6490b8');
    const tireMat = matSteel('tire', '#1a1c22', '#0c0e12', '#343844');
    const base = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.94, h * 0.48, bd * 0.78), bodyMat);
    base.position.y = h * 0.24 + 0.26; grp.add(base);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.52, h * 0.38, bd * 0.68), glassMat);
    cab.position.set(-bw * 0.05, h * 0.66 + 0.16, 0); grp.add(cab);
    for (const wx of [-bw * 0.3, bw * 0.3]) for (const wz of [-bd * 0.38, bd * 0.38]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 10), tireMat);
      wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.28, wz); grp.add(wh);
    }
  } else if (id === 'lamp' || id === 'neonlamp') {
    const isNeon = id === 'neonlamp';
    const poleMat = matSteel('lamp_pole', '#363c48', '#161a22', '#5c6678');
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.35, 8), poleMat); base.position.y = 0.175; grp.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 3.05, 8), poleMat); pole.position.y = 1.62; grp.add(pole);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.62), poleMat); head.position.y = 3.16; grp.add(head);
    const col = isNeon ? 0xff70d0 : 0xfff2b0;
    const bulbMat = new THREE.MeshBasicMaterial({ color: col });
    const bulb = isNeon
      ? new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.56), bulbMat)
      : new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), bulbMat);
    bulb.position.y = 2.98; grp.add(bulb);
    if (isNeon) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 0.14), bulbMat);
      strip.position.y = 2.15; grp.add(strip);
    }
    grp.userData.bulbMat = bulbMat;
    grp.userData.lampColor = col;
  } else if (id === 'barrel' || id === 'xbarrel' || id === 'firebarrel') {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.05, 12), matBarrel(id));
    cyl.position.y = 0.525; grp.add(cyl);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.04, 12), matSteel('bar_lid', '#262a30'));
    lid.position.y = 1.04; grp.add(lid);
    if (id === 'firebarrel') {
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 7), new THREE.MeshBasicMaterial({ color: 0xff8818 }));
      flame.position.y = 1.36; grp.add(flame);
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.48, 6), new THREE.MeshBasicMaterial({ color: 0xfff070 }));
      inner.position.y = 1.28; grp.add(inner);
      grp.userData.flame = flame;
    }
  } else if (id === 'crate' || id === 'mcrate') {
    const s = TILE * 0.68;
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, h, s), matCrate(id === 'mcrate'));
    m.position.y = h / 2; grp.add(m);
  } else if (id === 'pillar') {
    const ph = M.ceilH || 3.8;
    const wStyle = (M.d.w && M.d.w[0]) || 'stone';
    const pm = wStyle === 'casino' || wStyle === 'gold'
      ? matStone('pil_gold', '#b89448', '#684c18', '#e8cc78')
      : wStyle === 'lab' || wStyle === 'white'
        ? matSteel('pil_lab', '#cfd6de', '#788492', '#f0f4f8')
        : matStone('pil_std', '#a8a49c', '#66625a', '#d0ccc4');
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(TILE * 0.52, ph - 0.4, TILE * 0.52), pm);
    shaft.position.y = ph / 2; grp.add(shaft);
    const cap1 = new THREE.Mesh(new THREE.BoxGeometry(TILE * 0.64, 0.24, TILE * 0.64), pm); cap1.position.y = 0.12; grp.add(cap1);
    const cap2 = cap1.clone(); cap2.position.y = ph - 0.12; grp.add(cap2);

  // ---------- TERMINALS, VENDING, ARCADE & CASINO MACHINES ----------
  } else if (id === 'computer' || id === 'seccomp' || id === 'console' || id === 'crt' || id === 'tv') {
    const isCon = id === 'console', isSec = id === 'seccomp', isTv = id === 'tv';
    const w3 = isCon ? Math.min(bw, TILE * 1.65) : isSec ? 1.15 : 0.96;
    const d3 = isCon ? 0.92 : 0.78;
    const ch = matSteel('comp_' + id, isSec ? '#283648' : isTv ? '#32323a' : '#3a4250', '#141822', '#64748a');
    if (isTv) {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.52, 0.64), matWood('tv_stand', '#4a3220'));
      stand.position.y = 0.26; grp.add(stand);
      const tvBox = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.66, 0.54), ch);
      tvBox.position.y = 0.85; grp.add(tvBox);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.48), matCrtScreen('blue'));
      scr.position.set(0, 0.86, 0.28); grp.add(scr);
    } else {
      const deskH = isCon ? 0.98 : isSec ? 1.05 : 0.78;
      const base = new THREE.Mesh(new THREE.BoxGeometry(w3, deskH, d3), ch);
      base.position.y = deskH / 2; grp.add(base);
      const kb = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.72, 0.07, 0.26), matKeypadFace());
      kb.position.set(0, deskH + 0.04, d3 * 0.24); kb.rotation.x = 0.24; grp.add(kb);
      const monW = isCon ? w3 * 0.84 : w3 * 0.72, monH = isSec ? 0.64 : 0.52;
      const mon = new THREE.Mesh(new THREE.BoxGeometry(monW, monH, 0.36), matSteel('mon_' + id, '#222a36'));
      mon.position.set(0, deskH + monH / 2, -d3 * 0.14); grp.add(mon);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(monW * 0.88, monH * 0.78), matCrtScreen(isSec ? 'amber' : isCon ? 'cyan' : 'green'));
      scr.position.set(0, deskH + monH / 2, -d3 * 0.14 + 0.19); grp.add(scr);
    }
    autoOrient = true; flushDepth = d3;
  } else if (id === 'vend' || id === 'atm' || id === 'arcade' || id === 'slot' || id === 'jukebox') {
    const w3 = id === 'slot' ? 0.96 : 1.18, d3 = 0.84;
    const sideMat = id === 'vend' ? matSteel('vs', '#78141a', '#3a080c', '#b42c34')
      : id === 'arcade' ? matSteel('as', '#1a123e', '#0c0820', '#483498')
      : id === 'slot' ? matSteel('ss', '#6e1020', '#380810', '#d8a838')
      : id === 'jukebox' ? matSteel('js', '#46102c', '#200614', '#d8a038')
      : matSteel('atms', '#243044', '#101824', '#4a6488');
    const frontMat = id === 'vend' ? matVendFront() : id === 'arcade' ? matArcadeFront() : id === 'slot' ? matSlotFront() : id === 'jukebox' ? matJukeboxFront() : matAtmFront();
    const m = new THREE.Mesh(new THREE.BoxGeometry(w3, h, d3), [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]);
    m.position.y = h / 2; grp.add(m);
    if (id === 'slot') {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 6), matSteel('chrome', '#b0b8c4'));
      arm.position.set(w3 / 2 + 0.08, h * 0.58, 0.08); arm.rotation.x = 0.4; grp.add(arm);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2828 }));
      knob.position.set(w3 / 2 + 0.08, h * 0.69, 0.18); grp.add(knob);
    }
    autoOrient = true; flushDepth = d3;

  // ---------- FURNITURE, CABINETS & MACHINERY (ALL MULTI-PART TEXTURED!) ----------
  } else if (id === 'locker' || id === 'fridge' || id === 'rack' || id === 'shelf' || id === 'bookshelf') {
    const w3 = TILE * 0.78, d3 = TILE * 0.56;
    const side = id === 'fridge' ? matSteel('frs', '#b8c4ce', '#5a6672', '#e4ecf2')
      : id === 'rack' ? matSteel('rks', '#1c222c', '#0e1218', '#445064')
      : (id === 'bookshelf' || id === 'shelf') ? matWood('shs', '#52341c', '#2c1a0c', '#744c2c')
      : matSteel('lks', '#404a5a', '#1a202a', '#68768c');
    const front = id === 'locker' ? matLockerFront() : id === 'fridge' ? matFridgeFront() : id === 'rack' ? matRackFront() : matShelfFront(id === 'bookshelf');
    const m = new THREE.Mesh(new THREE.BoxGeometry(w3, h, d3), [side, side, side, side, front, side]);
    m.position.y = h / 2; grp.add(m);
    autoOrient = true; flushDepth = d3;
  } else if (id === 'desk' || id === 'table' || id === 'counter' || id === 'bar') {
    const w3 = p.fw > 1 ? bw * 0.94 : TILE * 0.78;
    const d3 = p.fh > 1 ? bd * 0.94 : TILE * 0.64;
    const topMat = matDeskTop(id !== 'counter');
    const legMat = id === 'bar' ? matWood('bar', '#482814') : id === 'counter' ? matWood('cnt', '#785636') : matWood('dsk', '#5c3c20');
    const top = new THREE.Mesh(new THREE.BoxGeometry(w3, 0.11, d3), topMat); top.position.y = h - 0.055; grp.add(top);
    if (id === 'counter' || id === 'bar') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.94, h - 0.11, d3 * 0.84), legMat);
      body.position.y = (h - 0.11) / 2; grp.add(body);
    } else if (id === 'desk') {
      for (const sx of [-w3 * 0.36, w3 * 0.36]) {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.22, h - 0.11, d3 * 0.82), legMat);
        ped.position.set(sx, (h - 0.11) / 2, 0); grp.add(ped);
      }
      const mod = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.6, h * 0.65, 0.06), legMat);
      mod.position.set(0, h * 0.55, -d3 * 0.34); grp.add(mod);
    } else {
      for (const sx of [-w3 * 0.42, w3 * 0.42]) for (const sz of [-d3 * 0.38, d3 * 0.38]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, h - 0.11, 0.1), legMat);
        leg.position.set(sx, (h - 0.11) / 2, sz); grp.add(leg);
      }
    }
    autoOrient = true;
  } else if (id === 'chair') {
    const legMat = matSteel('ch_leg', '#2e3440');
    const seatMat = matSofa();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.66), seatMat); seat.position.y = 0.46; grp.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.1), seatMat); back.position.set(0, 0.74, -0.28); grp.add(back);
    for (const sx of [-0.28, 0.28]) for (const sz of [-0.26, 0.26]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.06), legMat);
      leg.position.set(sx, 0.23, sz); grp.add(leg);
    }
    autoOrient = true;
  } else if (id === 'sofa') {
    const w3 = p.fw > 1 ? bw * 0.92 : TILE * 0.8, d3 = TILE * 0.66;
    const sm = matSofa();
    const base = new THREE.Mesh(new THREE.BoxGeometry(w3, 0.46, d3), sm); base.position.y = 0.23; grp.add(base);
    const back = new THREE.Mesh(new THREE.BoxGeometry(w3, 0.56, 0.22), sm); back.position.set(0, 0.68, -d3 / 2 + 0.11); grp.add(back);
    for (const sx of [-w3 / 2 + 0.12, w3 / 2 - 0.12]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, d3), sm); arm.position.set(sx, 0.56, 0); grp.add(arm);
    }
    autoOrient = true; flushDepth = d3;
  } else if (id === 'bed') {
    const w3 = TILE * 0.78, d3 = p.fh > 1 ? bd * 0.9 : TILE * 0.86;
    const fr = matSteel('bed_fr', '#3a4250');
    const matt = new THREE.Mesh(new THREE.BoxGeometry(w3, 0.36, d3), matBedTop()); matt.position.y = 0.44; grp.add(matt);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w3 + 0.06, 0.22, d3 + 0.06), fr); frame.position.y = 0.18; grp.add(frame);
    const head = new THREE.Mesh(new THREE.BoxGeometry(w3 + 0.06, 0.92, 0.1), fr); head.position.set(0, 0.46, -d3 / 2); grp.add(head);
    autoOrient = true; flushDepth = d3;
  } else if (id === 'bench') {
    const w3 = p.fw > 1 ? bw * 0.92 : TILE * 0.85;
    const wm = matWood('bench', '#7a5230'), lm = matSteel('bench_l', '#262a32');
    const seat = new THREE.Mesh(new THREE.BoxGeometry(w3, 0.08, 0.52), wm); seat.position.y = 0.48; grp.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(w3, 0.38, 0.08), wm); back.position.set(0, 0.72, -0.24); grp.add(back);
    for (const sx of [-w3 * 0.42, w3 * 0.42]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.48, 0.48), lm); leg.position.set(sx, 0.24, 0); grp.add(leg);
    }
    autoOrient = true;
  } else if (id === 'cardtable') {
    const w3 = p.fw > 1 ? bw * 0.92 : TILE * 0.86, d3 = TILE * 0.72;
    const wood = matWood('ct_wood', '#4a2a14');
    const felt = matCardTableTop();
    const top = new THREE.Mesh(new THREE.BoxGeometry(w3, 0.14, d3), [wood, wood, felt, wood, wood, wood]);
    top.position.y = 0.82; grp.add(top);
    const ped = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.65, 0.76, d3 * 0.56), wood);
    ped.position.y = 0.38; grp.add(ped);
    autoOrient = true;
  } else if (id === 'piano') {
    const w3 = p.fw > 1 ? bw * 0.92 : TILE * 0.86;
    const eb = matSteel('piano_eb', '#181820', '#0a0a10', '#38384a');
    const body = new THREE.Mesh(new THREE.BoxGeometry(w3, 1.32, 0.76), eb); body.position.y = 0.66; grp.add(body);
    const keybed = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.94, 0.16, 0.42), [eb, eb, matPianoKeys(), eb, eb, eb]);
    keybed.position.set(0, 0.78, 0.46); grp.add(keybed);
    for (const sx of [-w3 * 0.42, w3 * 0.42]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.12), eb); leg.position.set(sx, 0.36, 0.56); grp.add(leg);
    }
    autoOrient = true; flushDepth = 0.92;
  } else if (id === 'stage') {
    const w3 = p.fw > 1 ? bw * 0.96 : TILE * 0.9;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w3, 0.32, TILE * 0.92), matStage());
    m.position.y = 0.16; grp.add(m);
  } else if (id === 'mic') {
    const pm = matSteel('chrome', '#8c9aa8', '#384450', '#dce8f4');
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.06, 8), pm); b.position.y = 0.03; grp.add(b);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.38, 6), pm); s.position.y = 0.72; grp.add(s);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), pm); head.position.y = 1.44; grp.add(head);
  } else if (id === 'dumpster') {
    const w3 = p.fw > 1 ? bw * 0.92 : TILE * 0.84, d3 = TILE * 0.72;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w3, 1.24, d3), matDumpster()); body.position.y = 0.62; grp.add(body);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(w3 + 0.06, 0.12, d3 + 0.04), matSteel('dmp_lid', '#1a2024'));
    lid.position.y = 1.28; grp.add(lid);
    autoOrient = true; flushDepth = d3;
  } else if (id === 'kiosk') {
    const w3 = p.fw > 1 ? bw * 0.92 : TILE * 0.88, d3 = TILE * 0.76;
    const counter = new THREE.Mesh(new THREE.BoxGeometry(w3, 1.02, d3), matWood('kiosk', '#68442a')); counter.position.y = 0.51; grp.add(counter);
    const pm = matSteel('kiosk_p', '#48505e');
    for (const sx of [-w3 / 2 + 0.08, w3 / 2 - 0.08]) for (const sz of [-d3 / 2 + 0.08, d3 / 2 - 0.08]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.35, 0.08), pm); post.position.set(sx, 1.175, sz); grp.add(post);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w3 + 0.24, 0.34, d3 + 0.24), matKioskAwning());
    roof.position.y = 2.32; grp.add(roof);
    autoOrient = true;
  } else if (id === 'generator' || id === 'turbine') {
    const w3 = p.fw > 1 ? bw * 0.92 : TILE * 0.82, d3 = p.fh > 1 ? bd * 0.92 : TILE * 0.82;
    const isT = id === 'turbine';
    const gm = matGenerator(isT);
    if (isT) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(w3, 0.55, d3), matSteel('tb_base', '#363e4a')); base.position.y = 0.275; grp.add(base);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(Math.min(w3, d3) * 0.44, Math.min(w3, d3) * 0.46, 1.55, 14), gm);
      drum.position.y = 1.3; grp.add(drum);
      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.45, 8), matCopper('tb_cop', '#c88838', '#6e4618', '#f0b860'));
      rotor.position.y = 2.18; grp.add(rotor);
      grp.userData.anim = 'spin'; grp.userData.spinObj = rotor;
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(w3, 1.72, d3), gm); body.position.y = 0.86; grp.add(body);
      const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.55, 8), matSteel('gen_ex', '#262c34'));
      exh.position.set(w3 * 0.3, 1.95, -d3 * 0.25); grp.add(exh);
      const meter = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.38), matCrtScreen('green'));
      meter.position.set(-w3 * 0.2, 1.25, d3 / 2 + 0.02); grp.add(meter);
    }
  } else if (id === 'pipe') {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, TILE, 10), matPipe());
    m.rotation.z = Math.PI / 2; m.position.y = 0.38; grp.add(m);
  } else if (id === 'tent') {
    const w3 = p.fw > 1 ? bw * 0.94 : TILE * 0.9, d3 = p.fh > 1 ? bd * 0.94 : TILE * 0.9;
    const canvasMat = pMat('dx_tent_cv', 64, 64, (x) => {
      x.fillStyle = '#486888'; x.fillRect(0, 0, 64, 64);
      x.fillStyle = '#365270'; x.fillRect(0, 0, 64, 8); x.fillRect(0, 56, 64, 8);
      for (let i = 16; i < 64; i += 16) { x.fillStyle = 'rgba(0,0,0,0.16)'; x.fillRect(i, 0, 2, 64); }
      addSpeck(x, 64, 64, 830, 0.18);
    });
    const body = new THREE.Mesh(new THREE.ConeGeometry(Math.min(w3, d3) * 0.64, 2.35, 4), canvasMat);
    body.rotation.y = Math.PI / 4; body.position.y = 1.18; grp.add(body);
    const flap = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.35), new THREE.MeshBasicMaterial({ color: 0x0c1018 }));
    flap.position.set(0, 0.68, Math.min(w3, d3) * 0.44); grp.add(flap);

  // ---------- ORGANIC / VEGETATION ----------
  } else if (id === 'tree' || id === 'palm') {
    const bark = matWood('bark', '#4e341e', '#2c1c0e', '#6e4c30');
    const leaf = pMat('dx_leaf', 32, 32, (x) => {
      x.fillStyle = '#265824'; x.fillRect(0, 0, 32, 32);
      x.fillStyle = '#3c8434'; x.fillRect(4, 4, 24, 14);
      x.fillStyle = '#56a846'; x.fillRect(8, 6, 12, 6);
      addSpeck(x, 32, 32, 831, 0.25);
    });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, id === 'palm' ? 3.8 : 2.5, 7), bark);
    trunk.position.y = id === 'palm' ? 1.9 : 1.25; grp.add(trunk);
    if (id === 'palm') {
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 5), leaf);
        frond.position.set(Math.cos(a) * 0.85, 3.65, Math.sin(a) * 0.85);
        frond.rotation.z = -Math.cos(a) * 1.15; frond.rotation.x = Math.sin(a) * 1.15;
        grp.add(frond);
      }
    } else {
      const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 0), leaf); c1.position.y = 3.1; grp.add(c1);
      const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), leaf); c2.position.set(0.35, 3.95, -0.2); grp.add(c2);
    }
  } else if (id === 'plant') {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.46, 8), matWood('pot', '#8a4c32', '#4a2414', '#b46e4e'));
    pot.position.y = 0.23; grp.add(pot);
    const leaf = pMat('dx_p_leaf', 32, 32, (x) => {
      x.fillStyle = '#286c36'; x.fillRect(0, 0, 32, 32);
      x.fillStyle = '#44a052'; x.fillRect(4, 4, 24, 12);
      addSpeck(x, 32, 32, 832, 0.2);
    });
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.78, 5), leaf);
      frond.position.set(Math.cos(a) * 0.14, 0.76, Math.sin(a) * 0.14);
      frond.rotation.z = -Math.cos(a) * 0.42; frond.rotation.x = Math.sin(a) * 0.42;
      grp.add(frond);
    }

  // ---------- THE DRAGON'S BONG (HERO RELIC!) ----------
  } else if (id === 'bong') {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.84, 0.88), matSteel('bong_pl', '#2a1638', '#140820', '#d8a838'));
    plinth.position.y = 0.42; grp.add(plinth);
    const bGlass = new THREE.MeshBasicMaterial({ color: 0x58ffa8, transparent: true, opacity: 0.88 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), bGlass); bulb.position.y = 1.08; grp.add(bulb);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.96, 8), bGlass); neck.position.y = 1.62; grp.add(neck);
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 4), new THREE.MeshBasicMaterial({ color: 0xd8fff0 }));
    blade.position.y = 2.22; grp.add(blade);
    grp.userData.anim = 'spin'; grp.userData.spinObj = blade;

  // ---------- CONTEXT-AWARE "NOT A SAFETY CONE!" PROPS (cone & trash) ----------
  } else if (id === 'cone') {
    if (e.flareT) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.44, 8), matSteel('flare', '#c82020'));
      tube.rotation.z = Math.PI / 2; tube.position.y = 0.06; grp.add(tube);
      const ember = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffd860 }));
      ember.position.set(0.24, 0.08, 0); grp.add(ember);
    } else if (/WALL.*COT/i.test(lbl)) {
      // Marked white cell wall plaque ("THE WALL BY THE COT")
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 0.08), matPosterFace(9, 'fire'));
      plaque.position.y = 1.35; grp.add(plaque);
      autoOrient = true; flushDepth = 0.12;
    } else if (/STICKY|NOTE/i.test(lbl)) {
      // Bright yellow sticky note on a sleek dark desk easel / clip stand
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.34), matSteel('note_st', '#2c3442'));
      stand.position.y = 0.28; grp.add(stand);
      const padMat = pMat('dx_sticky_note', 48, 48, (x) => {
        x.fillStyle = '#ffe858'; x.fillRect(0, 0, 48, 48);
        x.fillStyle = '#e0c028'; x.fillRect(0, 0, 48, 7);
        x.fillStyle = '#243048'; x.fillRect(6, 13, 30, 3); x.fillRect(6, 20, 36, 3); x.fillRect(6, 27, 24, 3); x.fillRect(6, 35, 32, 3);
      });
      const note = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.04), padMat);
      note.position.set(0, 0.68, 0.04); note.rotation.x = -0.32; grp.add(note);
      autoOrient = true;
    } else if (/BLOTTER|CLIPBOARD|MANUAL/i.test(lbl)) {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.62, 0.5), matWood('clip_st', '#56381e'));
      stand.position.y = 0.31; grp.add(stand);
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.38), matNewspaper());
      sheet.position.set(0, 0.65, 0); grp.add(sheet);
      autoOrient = true;
    } else if (/CHIP/i.test(lbl)) {
      const tray = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.66, 0.52), matWood('chip_t', '#4a2814'));
      tray.position.y = 0.33; grp.add(tray);
      for (let i = 0; i < 4; i++) {
        const col = [0xd82828, 0x2858c8, 0xe8b828, 0x289848][i];
        const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 8), new THREE.MeshBasicMaterial({ color: col }));
        stack.position.set(-0.22 + i * 0.145, 0.74, 0); grp.add(stack);
      }
    } else if (/CUBE|DATACUBE|LEDGER/i.test(lbl) || e.text) {
      // Iconic glowing Deus Ex cyan DataCube resting on a compact data tray!
      const tray = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.46), matSteel('dc_tray', '#242c3a'));
      tray.position.y = 0.07; grp.add(tray);
      const cubeMat = pMat('dx_datacube', 48, 48, (x) => {
        x.fillStyle = '#0c3058'; x.fillRect(0, 0, 48, 48);
        x.strokeStyle = '#58e8ff'; x.lineWidth = 4; x.strokeRect(2, 2, 44, 44);
        x.fillStyle = '#80f8ff'; x.fillRect(10, 10, 28, 5); x.fillRect(10, 20, 22, 4); x.fillRect(10, 29, 26, 4);
      }, { basic: true });
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), cubeMat);
      cube.position.y = 0.44; cube.rotation.set(0.35, 0.6, 0.25); grp.add(cube);
      grp.userData.anim = 'spin'; grp.userData.spinObj = cube;
    } else {
      // Genuine traffic cone
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.44), matSteel('cone_b', '#1c1e24'));
      base.position.y = 0.03; grp.add(base);
      const coneMat = pMat('dx_cone', 32, 32, (x) => {
        x.fillStyle = '#f06818'; x.fillRect(0, 0, 32, 32);
        x.fillStyle = '#f8f8f8'; x.fillRect(0, 12, 32, 7);
      });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.64, 8), coneMat);
      cone.position.y = 0.38; grp.add(cone);
    }
  } else if (id === 'trash') {
    if (/NEWSPAPER/i.test(lbl)) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.52), matSteel('news_r', '#343c48'));
      rack.position.y = 0.21; grp.add(rack);
      const stack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.4), matNewspaper());
      stack.position.y = 0.49; grp.add(stack);
    } else if (/PAPERBACK/i.test(lbl)) {
      const onStool = /STOOL/i.test(lbl);
      const base = onStool
        ? new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.64, 10), matWood('stool', '#5e3c20'))
        : new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.66, 10), matSteel('tr_bin', '#48505c'));
      base.position.y = 0.33; grp.add(base);
      const book = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.36), matPaperback());
      book.position.set(0.04, 0.7, 0); book.rotation.y = 0.35; grp.add(book);
    } else {
      const canMat = pMat('dx_trash_can', 64, 64, (x) => {
        x.fillStyle = '#4e5460'; x.fillRect(0, 0, 64, 64);
        for (let cx = 6; cx < 60; cx += 10) { x.fillStyle = '#323640'; x.fillRect(cx, 6, 3, 52); x.fillStyle = '#6c7484'; x.fillRect(cx + 3, 6, 2, 52); }
        addSpeck(x, 64, 64, 834, 0.16);
      });
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.82, 10), canMat); can.position.y = 0.41; grp.add(can);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 6, 12), matSteel('tr_rim', '#6c7484'));
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.82; grp.add(rim);
    }

  // ---------- SIGNS, WALL PROPS & SPECIAL FIXTURE PROPS ----------
  } else if (id === 'sign') {
    const pm = matSteel('sign_p', '#485060');
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.32, 6), pm); post.position.y = 0.66; grp.add(post);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.72, 0.1), pm); board.position.y = 1.48; grp.add(board);
    const face = matSignPlacard(lbl);
    const f1 = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.62), face); f1.position.set(0, 1.48, 0.06); grp.add(f1);
    const f2 = f1.clone(); f2.rotation.y = Math.PI; f2.position.z = -0.06; grp.add(f2);
    autoOrient = true;
  } else if (p.wall) {
    // Wall-mounted props: alarm, keypad, poster, lantern
    const hasAdjWall = isWallOrWin(M, tx, ty - 1) || isWallOrWin(M, tx, ty + 1) || isWallOrWin(M, tx - 1, ty) || isWallOrWin(M, tx + 1, ty);
    if (id === 'poster') {
      const pKind = /ID CARD|ID/i.test(lbl) ? 'id' : /MISSING/i.test(lbl) ? 'missing' : /FIRE/i.test(lbl) ? 'fire' : 'fatco';
      const pMat2 = matPosterFace(hash32(e.uid || lbl), pKind);
      if (!hasAdjWall) {
        // Freestanding bulletin notice board on weathered wooden posts (never floats in mid-air!)
        const pm = matWood('bul_post', '#5c3c22');
        for (const sx of [-0.46, 0.46]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.95, 0.08), pm); post.position.set(sx, 0.975, 0); grp.add(post);
        }
        const backing = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.18, 0.08), pm); backing.position.y = 1.42; grp.add(backing);
        const f1 = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.06), pMat2); f1.position.set(0, 1.42, 0.05); grp.add(f1);
        const f2 = f1.clone(); f2.rotation.y = Math.PI; f2.position.z = -0.05; grp.add(f2);
      } else {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.94, 1.14, 0.08), matSteel('pf', '#2c3240'));
        frame.position.y = 1.52; grp.add(frame);
        const face = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.02), pMat2); face.position.set(0, 1.52, 0.05); grp.add(face);
        autoOrient = true; flushDepth = 0.1;
      }
    } else if (id === 'keypad') {
      const side = matSteel('kps', '#28303c');
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.52, 0.14), [side, side, side, side, matKeypadFace(), side]);
      box.position.y = 1.44; grp.add(box);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.04), new THREE.MeshBasicMaterial({ color: 0x48ff88 }));
      led.position.set(0, 1.62, 0.075); grp.add(led);
      autoOrient = true; flushDepth = 0.16;
    } else if (id === 'alarm') {
      const side = matSteel('als', '#6c1212');
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.14), [side, side, side, side, matAlarmFace(), side]);
      box.position.y = 1.46; grp.add(box);
      autoOrient = true; flushDepth = 0.16;
    } else if (id === 'lantern') {
      const lMat = new THREE.MeshBasicMaterial({ color: 0xff5838 });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), lMat); orb.scale.set(1, 1.35, 1); orb.position.y = 2.35; grp.add(orb);
      const cap = matSteel('l_cap', '#1a181c');
      const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 8), cap); c1.position.y = 2.7; grp.add(c1);
      const c2 = c1.clone(); c2.position.y = 2.0; grp.add(c2);
      autoOrient = true; flushDepth = 0.34;
    }
  } else if (id === 'manhole') {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.92, 0.09, 16), matManholeTop());
    rim.position.y = 0.045; grp.add(rim);
  } else if (id === 'stairs') {
    // Check if an interactive exit shares this tile (Elevator/Lift, Ladder/Fire Escape/Hatch/Caisson, or Stairs!)
    const ex = M && M.ents && M.ents.find(o => o.k === 'exit' && Math.floor(o.x) === tx && Math.floor(o.y) === ty);
    const exLbl = ex ? String(ex.label || '') : '';
    if (/ELEVATOR|LIFT/i.test(exLbl)) {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(TILE * 0.88, 0.08, TILE * 0.88), matThreshold('#58e8ff'));
      pad.position.y = 0.04; grp.add(pad);
      const side = matSteel('el_s', '#263040');
      const kiosk = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.54, 0.32), [side, side, side, side, matLiftPanel(), side]);
      kiosk.position.set(0, 0.81, -0.78); grp.add(kiosk);
      autoOrient = true;
    } else if (/LADDER|FIRE ESCAPE/i.test(exLbl)) {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(TILE * 0.82, 0.07, TILE * 0.82), matGrateTop());
      pad.position.y = 0.035; grp.add(pad);
      const pm = matSteel('lad', '#6e7a88');
      for (const sx of [-0.28, 0.28]) {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.55, 6), pm);
        rail.position.set(sx, 1.28, -0.68); grp.add(rail);
      }
      for (let ry = 0.35; ry <= 2.35; ry += 0.36) {
        const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.56, 6), pm);
        rung.rotation.z = Math.PI / 2; rung.position.set(0, ry, -0.68); grp.add(rung);
      }
      autoOrient = true;
    } else if (/HATCH|CAISSON/i.test(exLbl)) {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.04, 0.22, 12), matSteel('hatch_r', '#44505e'));
      ring.position.y = 0.11; grp.add(ring);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.06, 12), matGrateTop());
      lid.position.y = 0.23; grp.add(lid);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 6, 12), matSteel('hw', '#d8a838'));
      wheel.rotation.x = Math.PI / 2; wheel.position.y = 0.3; grp.add(wheel);
    } else {
      // Crisp 3D stepped stairwell threshold pad
      const pad = new THREE.Mesh(new THREE.BoxGeometry(TILE * 0.88, 0.08, TILE * 0.88), matThreshold('#ffd24a'));
      pad.position.y = 0.04; grp.add(pad);
      const sm = matStone('st_step', '#707480', '#383c46', '#9aa0ae');
      for (let s = 0; s < 3; s++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(TILE * 0.72, 0.07 + s * 0.05, 0.36), sm);
        step.position.set(0, 0.04 + s * 0.025, -0.45 + s * 0.38); grp.add(step);
      }
      autoOrient = true;
    }
  } else if (id === 'shrine') {
    const red = matWood('shr_r', '#9a1c18', '#520c0a', '#c8342c');
    const gold = matSteel('shr_g', '#d8a838', '#6e4e10', '#ffe478');
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.45, 0.82), red); body.position.y = 0.725; grp.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.24, 1.12), matWood('shr_t', '#3a2214')); roof.position.y = 1.56; grp.add(roof);
    const altar = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.56, 0.14), gold); altar.position.set(0, 0.92, 0.42); grp.add(altar);
    autoOrient = true;
  } else if (id === 'pump' || id === 'drum' || id === 'sink' || id === 'toilet') {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.86, h, 0.72), matSteel('util_' + id, id === 'pump' ? '#c83024' : '#ced6de'));
    m.position.y = h / 2; grp.add(m);
    autoOrient = true;
  } else if (id === 'cell') {
    const bm = matSteel('bars', '#484e5a');
    for (let sx = -0.9; sx <= 0.91; sx += 0.36) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 6), bm); bar.position.set(sx, 1.6, 0); grp.add(bar);
    }
    const cross = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.12), bm); cross.position.y = 1.55; grp.add(cross);
  } else if (id === 'rubble') {
    const r = makeRng(hash32(e.uid || 'rub'));
    const rm = matStone('rub', '#68625c', '#3c3834', '#8e8880');
    for (let k = 0; k < 5; k++) {
      const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + r() * 0.22, 0), rm);
      ch.position.set((r() - 0.5) * 1.1, 0.18 + r() * 0.3, (r() - 0.5) * 1.1);
      ch.rotation.set(r() * 3, r() * 3, r() * 3);
      grp.add(ch);
    }
  } else if (helpers.makePropBillboard) {
    // Crisp textured billboard fallback (bodies, etc.)
    const sp = helpers.makePropBillboard(id, h);
    grp.add(sp);
    grp.userData.bill = 1;
  }

  if (autoOrient) {
    grp.rotation.y = orientToOpen(M, tx, ty, (p.fw || 1) > 1 && (p.fh || 1) === 1);
    if (flushDepth) seatAgainstWall(M, tx, ty, grp, flushDepth);
  }
  grp.position.set((e.x + (p.fw || 1) / 2) * TILE, 0, (e.y + (p.fh || 1) / 2) * TILE);
  return grp;
}

// =========================================================================
// 2. INTERACTIVE FIXTURE 3D BUILDER (ZERO INVISIBLE 'use' OR FROB 'exit'!)
// =========================================================================
export function buildFixtureMesh3D(M, e) {
  const lbl = String(e.label || '');
  const grp = new THREE.Group();
  const tx = Math.floor(e.x), ty = Math.floor(e.y);
  const rotY = orientToOpen(M, tx, ty);

  if (/EVIDENCE|EQUIPMENT/i.test(lbl)) {
    // DETENTION EVIDENCE BINS — heavy steel Malljestic property cart with Carl's confiscated gear!
    const side = matSteel('ev_side', '#36404e');
    const front = matEvidenceCart();
    const cart = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.18, 0.88), [side, side, side, side, front, front]);
    cart.position.y = 0.59; grp.add(cart);
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.36, 0.48), matCrate(false));
    bag.position.set(-0.22, 1.36, 0); grp.add(bag);
    const cardTag = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.06), new THREE.MeshBasicMaterial({ color: 0xffd24a }));
    cardTag.position.set(0.38, 1.32, 0.14); cardTag.rotation.y = -0.25; grp.add(cardTag);
    grp.rotation.y = rotY;
  } else if (/DRAWER 7|MORGUE/i.test(lbl)) {
    // DETENTION MORGUE DRAWER 7 — stainless cold-storage locker unit with slightly ajar drawer & red glint!
    const side = matSteel('mg_side', '#8e9aa8', '#3e4856', '#c8d4e0');
    const front = matMorgueFront();
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.88, 0.96), [side, side, side, side, front, front]);
    cab.position.y = 0.94; grp.add(cab);
    // Slightly pulled-out Drawer 7 tray
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 0.42), side);
    tray.position.set(0, 0.96, 0.62); grp.add(tray);
    const glint = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.12), new THREE.MeshBasicMaterial({ color: 0xff3848 }));
    glint.position.set(0, 1.09, 0.66); grp.add(glint);
    grp.rotation.y = rotY;
  } else if (/GRATE|DRAIN|MANHOLE|TUNNEL/i.test(lbl)) {
    // SPOOKY SANDS BASEMENT GRATE — bolted recessed iron grate over dark shaft with rungs!
    const frame = new THREE.Mesh(new THREE.BoxGeometry(TILE * 0.86, 0.1, TILE * 0.86), matGrateTop());
    frame.position.y = 0.05; grp.add(frame);
    const pm = matSteel('gr_rail', '#647080');
    for (const sx of [-0.36, 0.36]) {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.65, 6), pm);
      handle.position.set(sx, 0.36, -0.74); grp.add(handle);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.72, 6), pm);
    bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.66, -0.74); grp.add(bar);
    grp.rotation.y = rotY;
  } else {
    // Textured fallback kiosk console for any future 'use' / frobbable 'exit'
    const side = matSteel('fix_s', '#344254');
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.38, 0.64), side);
    box.position.y = 0.69; grp.add(box);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.46), matCrtScreen('cyan'));
    scr.position.set(0, 1.02, 0.33); grp.add(scr);
    grp.rotation.y = rotY;
  }

  grp.position.set((e.x + (e.w || 1) / 2) * TILE, 0, (e.y + (e.h || 1) / 2) * TILE);
  return grp;
}

// =========================================================================
// 3. TEXTURED SECURITY CAMERA & SENTRY TURRET 3D BUILDERS
// =========================================================================
export function buildCamera3D(M, e) {
  const grp = new THREE.Group();
  const housingMat = matSteel('cam_h', '#3c4654', '#161c24', '#6c7c92');
  const mount = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), housingMat);
  mount.position.y = 0.22; grp.add(mount);
  const head = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.56), housingMat);
  head.add(body);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.14, 8), matSteel('cam_l', '#141c28'));
  lens.rotation.x = Math.PI / 2; lens.position.set(0, 0, 0.3); head.add(lens);
  const ledMat = new THREE.MeshBasicMaterial({ color: 0x48ff88 });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), ledMat);
  led.position.set(0, 0.08, 0.32); head.add(led);
  grp.add(head);
  grp.userData.head = head;
  grp.userData.ledMat = ledMat;
  grp.position.set(e.x * TILE, (M.ceilH || 3.8) - 0.52, e.y * TILE);
  return grp;
}

export function buildTurret3D(M, e) {
  const grp = new THREE.Group();
  const armorMat = matSteel('tur_a', '#36404e', '#161c24', '#647488');
  const gunMat = matSteel('tur_g', '#202630', '#0c1016', '#4a5668');
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.62, 10), armorMat);
  base.position.y = 0.31; grp.add(base);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.22, 10), gunMat);
  collar.position.y = 0.72; grp.add(collar);
  const head = new THREE.Group();
  head.position.y = 0.98;
  const pod = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.44, 0.74), armorMat);
  head.add(pod);
  for (const sx of [-0.14, 0.14]) {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.82, 8), gunMat);
    barrel.rotation.x = Math.PI / 2; barrel.position.set(sx, -0.02, 0.56); head.add(barrel);
  }
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xff3848 });
  const eye = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.08), ledMat);
  eye.position.set(0, 0.12, 0.39); head.add(eye);
  grp.add(head);
  grp.userData.head = head;
  grp.userData.ledMat = ledMat;
  grp.position.set(e.x * TILE, 0, e.y * TILE);
  return grp;
}

// =========================================================================
// 4. HANGAR THREE — CRASHED PRETEND CO. BLIMP & VAULTED AIRSHIP HANGAR
// =========================================================================
const matBlimpSkin = () => pMat('dx_blimp_skin', 512, 256, (x, w, h) => {
  // Silvery off-white ripstop airship envelope fabric with subtle underside shading
  const bg = x.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0.00, '#cfd8e4');
  bg.addColorStop(0.25, '#e6edf6');
  bg.addColorStop(0.50, '#cfd8e4');
  bg.addColorStop(0.75, '#a6b3c2');
  bg.addColorStop(1.00, '#cfd8e4');
  x.fillStyle = bg; x.fillRect(0, 0, w, h);

  // Longitudinal gore seams (horizontal lines in UV space wrapping around envelope)
  for (let gy = 0; gy < h; gy += 9) {
    x.fillStyle = 'rgba(26, 36, 52, 0.24)'; x.fillRect(0, gy, w, 1);
    x.fillStyle = 'rgba(255, 255, 255, 0.20)'; x.fillRect(0, gy + 1, w, 1);
  }
  // Circumferential frame/rib seams along nose-to-tail (u axis)
  for (let gx = 16; gx < w; gx += 24) {
    x.fillStyle = 'rgba(26, 36, 52, 0.22)'; x.fillRect(gx, 0, 2, h);
    x.fillStyle = 'rgba(255, 255, 255, 0.16)'; x.fillRect(gx + 2, 0, 1, h);
  }

  // Corporate Pretend Co. equatorial speed stripes (at v=0/1 South equator and v=0.5 North equator)
  const paintBand = (cy) => {
    x.fillStyle = '#182c4e'; x.fillRect(0, cy - 18, w, 36);
    x.fillStyle = '#c82838'; x.fillRect(0, cy - 12, w, 14);
    x.fillStyle = '#e8c454'; x.fillRect(0, cy - 14, w, 2); x.fillRect(0, cy + 3, w, 3);
    x.fillStyle = '#e4ecf4'; x.fillRect(0, cy + 7, w, 4);
  };
  paintBand(0);
  paintBand(h);
  paintBand(h >> 1);

  // Dark reinforced catenary belly band along underside (v = 0.75)
  x.fillStyle = 'rgba(28, 36, 48, 0.55)';
  x.fillRect(w * 0.16, Math.round(h * 0.68), w * 0.68, Math.round(h * 0.14));

  // Subtle crash weathering: skid scorch marks & riveted canvas repair patch
  x.fillStyle = 'rgba(24, 18, 16, 0.24)';
  x.beginPath(); x.ellipse(w * 0.28, h * 0.12, 46, 12, 0.12, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.ellipse(w * 0.64, h * 0.88, 38, 10, -0.08, 0, Math.PI * 2); x.fill();
  // Taped/stitched canvas patch on hull
  x.fillStyle = '#9ea6ae'; x.fillRect(w * 0.22, h * 0.22, 28, 18);
  x.strokeStyle = '#3c444e'; x.lineWidth = 2; x.strokeRect(w * 0.22, h * 0.22, 28, 18);
  addSpeck(x, w, h, 4041, 0.08);
});

const matBlimpFin = () => pMat('dx_blimp_fin', 128, 128, (x, w, h) => {
  x.fillStyle = '#d4dde8'; x.fillRect(0, 0, w, h);
  // Structural fabric ribs across stabilizer fin
  for (let i = 10; i < w; i += 14) {
    x.fillStyle = 'rgba(30, 42, 58, 0.28)'; x.fillRect(i, 0, 2, h);
    x.fillStyle = 'rgba(255, 255, 255, 0.25)'; x.fillRect(i + 2, 0, 1, h);
  }
  // Bold crimson & gold corporate tail stripes + rudder hinge line
  x.fillStyle = '#c82838'; x.fillRect(0, 18, w, 28);
  x.fillStyle = '#e8c454'; x.fillRect(0, 14, w, 4); x.fillRect(0, 46, w, 4);
  x.fillStyle = '#182c4e'; x.fillRect(0, 50, w, 14);
  // Control surface / rudder hinge seam on trailing edge
  x.fillStyle = '#2a3646'; x.fillRect(w - 28, 0, 3, h);
  x.strokeStyle = '#2a3646'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4);
  addSpeck(x, w, h, 4042, 0.10);
});

const matGondolaWall = () => pMat('dx_gondola_wall', 256, 128, (x, w, h) => {
  // Brushed riveted aluminum gondola siding with warm glowing cabin observation windows
  x.fillStyle = '#bcc6d2'; x.fillRect(0, 0, w, h);
  // Upper navy trim band & crimson cheatline
  x.fillStyle = '#1a2e4c'; x.fillRect(0, 0, w, 16);
  x.fillStyle = '#c82838'; x.fillRect(0, 16, w, 8);
  x.fillStyle = '#e8c454'; x.fillRect(0, 24, w, 3);
  // Lower dark steel bumper/skid skirt
  x.fillStyle = '#2e3846'; x.fillRect(0, h - 28, w, 28);
  x.fillStyle = '#182028'; x.fillRect(0, h - 10, w, 10);
  // Riveted aluminum panel seams
  for (let px = 0; px < w; px += 32) {
    x.fillStyle = 'rgba(26, 36, 48, 0.35)'; x.fillRect(px, 27, 2, h - 55);
    x.fillStyle = 'rgba(255, 255, 255, 0.25)'; x.fillRect(px + 2, 27, 1, h - 55);
  }
  // Row of rounded warm amber-lit cabin observation porthole windows!
  for (let wx = 12; wx < w - 24; wx += 42) {
    x.fillStyle = '#1a222c'; x.fillRect(wx - 3, 36, 32, 34);
    const wg = x.createLinearGradient(0, 39, 0, 67);
    wg.addColorStop(0, '#ffe69a'); wg.addColorStop(0.55, '#f0a848'); wg.addColorStop(1, '#7a481c');
    x.fillStyle = wg; x.fillRect(wx, 39, 26, 28);
    // Mullion & glare highlight
    x.fillStyle = '#26303c'; x.fillRect(wx + 12, 39, 2, 28);
    x.fillStyle = 'rgba(255, 255, 235, 0.45)'; x.fillRect(wx + 2, 41, 8, 6);
  }
  addSpeck(x, w, h, 4043, 0.10);
}, { emissive: 0x261a0a });

const matGondolaGlass = () => pMat('dx_gondola_glass', 128, 64, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#1e3852'); g.addColorStop(0.5, '#3c688c'); g.addColorStop(1, '#122232');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#141c26'; x.lineWidth = 5; x.strokeRect(2, 2, w - 4, h - 4);
  for (let px = 32; px < w; px += 32) { x.fillStyle = '#182430'; x.fillRect(px, 0, 4, h); }
  x.fillStyle = 'rgba(200, 238, 255, 0.30)';
  x.beginPath(); x.moveTo(10, h - 6); x.lineTo(28, 6); x.lineTo(42, 6); x.lineTo(24, h - 6); x.fill();
  x.beginPath(); x.moveTo(74, h - 6); x.lineTo(92, 6); x.lineTo(102, 6); x.lineTo(84, h - 6); x.fill();
}, { emissive: 0x102030 });

const matHangarRoof = () => pMat('dx_hangar_roof', 128, 128, (x, w, h) => {
  x.fillStyle = '#1c2430'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < w; i += 8) {
    x.fillStyle = '#283344'; x.fillRect(i, 0, 4, h);
    x.fillStyle = '#121822'; x.fillRect(i + 4, 0, 2, h);
  }
  for (let y = 0; y < h; y += 32) {
    x.fillStyle = '#0e141c'; x.fillRect(0, y, w, 3);
    x.fillStyle = '#364458'; x.fillRect(0, y + 3, w, 1);
  }
  addSpeck(x, w, h, 4044, 0.12);
}, { side: THREE.DoubleSide });

const matHazardSteel = () => pMat('dx_blimp_haz', 64, 64, (x, w, h) => {
  x.fillStyle = '#d8a428'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#1a1e26';
  for (let i = -h; i < w + h; i += 18) {
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 9, 0); x.lineTo(i - h + 9, h); x.lineTo(i - h, h); x.closePath(); x.fill();
  }
  x.strokeStyle = '#10141c'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4);
  addSpeck(x, w, h, 4045, 0.14);
});

const matHatchSign = (text) => pMat('dx_hatch_' + text, 192, 48, (x, w, h) => {
  x.fillStyle = '#0c1622'; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#e8c454'; x.lineWidth = 3; x.strokeRect(2, 2, w - 4, h - 4);
  x.fillStyle = '#1a2e46'; x.fillRect(5, 5, w - 10, 14);
  x.fillStyle = '#ffd24a'; x.font = 'bold 11px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('PRETEND CO. AIRSHIP 04', w / 2, 12);
  x.fillStyle = '#eef8ff'; x.font = 'bold 18px monospace';
  x.fillText(text, w / 2, 33);
}, { basic: true });

function makeBlimpSideSign(sideKey) {
  const c = mkCv(512, 160), x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  const draw = (t = 0) => {
    x.clearRect(0, 0, 512, 160);
    // Upper painted corporate hull banner: PRETEND CO.
    x.fillStyle = 'rgba(20, 36, 64, 0.90)';
    x.fillRect(10, 6, 492, 84);
    x.strokeStyle = '#e8c454'; x.lineWidth = 4; x.strokeRect(12, 8, 488, 80);
    x.fillStyle = '#c82838'; x.fillRect(16, 12, 480, 12);
    // Pill/capsule emblem on left
    x.fillStyle = '#c82838'; x.beginPath(); x.arc(54, 54, 18, Math.PI * 0.5, Math.PI * 1.5); x.fill();
    x.fillStyle = '#f2f6fc'; x.beginPath(); x.arc(54, 54, 18, -Math.PI * 0.5, Math.PI * 0.5); x.fill();
    x.strokeStyle = '#e8c454'; x.lineWidth = 3; x.beginPath(); x.arc(54, 54, 18, 0, Math.PI * 2); x.stroke();
    // Bold corporate wordmark
    x.font = 'bold 52px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#09111e'; x.fillText('PRETEND CO.', 280, 58);
    x.fillStyle = '#f4f8ff'; x.fillText('PRETEND CO.', 276, 54);

    // Lower Goodyear-style flickering amber LED night-sign matrix!
    x.fillStyle = '#0a1018'; x.fillRect(36, 98, 440, 52);
    x.strokeStyle = '#3c4c60'; x.lineWidth = 3; x.strokeRect(36, 98, 440, 52);
    // Subtle unlit LED grid dots
    x.fillStyle = '#1b2430';
    for (let gy = 106; gy < 146; gy += 6) for (let gx = 44; gx < 468; gx += 8) x.fillRect(gx, gy, 3, 3);
    // Scrolling amber/gold LED marquee (with slight crash-damage flicker)
    x.save();
    x.beginPath(); x.rect(40, 101, 432, 46); x.clip();
    const flicker = (Math.sin(t * 23) > -0.82) ? 1 : 0.45;
    const msg = '   PRETEND CO. AIRSHIP 04  *  FEEL BETTER (THEORETICALLY)  *  NEVADA RECALL NOTICE  *  ';
    x.font = 'bold 26px monospace'; x.textAlign = 'left'; x.textBaseline = 'middle';
    const scrollPx = (t * 48) % 1080;
    x.fillStyle = flicker > 0.7 ? '#ffbe44' : '#9c6820';
    x.fillText(msg + msg, 44 - scrollPx, 125);
    x.restore();
    tex.needsUpdate = true;
  };
  draw(0);
  return { c, tex, draw, key: sideKey };
}

function buildBlimpEnvelopeGeo(len, rx0, ry, rz, yCenterAt, zCenter, uSegs = 44, tSegs = 32) {
  const pos = [], nor = [], uv = [], idx = [];
  const profile = (u) => {
    const s = Math.pow(clamp(u, 0, 1), 0.72);
    return Math.sin(Math.PI * s) * (1 - 0.06 * s * s);
  };
  const pt = (u, th, rOff = 0) => {
    const r = profile(u);
    const gore = 1 + 0.012 * Math.abs(Math.sin(th * 14));
    const radY = r * ry * gore + rOff;
    const radZ = r * rz * gore + rOff;
    return [
      rx0 + u * len,
      yCenterAt(u) + radY * Math.sin(th),
      zCenter + radZ * Math.cos(th),
    ];
  };
  for (let i = 0; i <= uSegs; i++) {
    const u = i / uSegs;
    for (let j = 0; j <= tSegs; j++) {
      const th = (j / tSegs) * Math.PI * 2;
      const p = pt(u, th);
      pos.push(p[0], p[1], p[2]);
      // Analytic-style finite-difference outward normal
      const pu = pt(clamp(u + 0.004, 0, 1), th);
      const pm = pt(clamp(u - 0.004, 0, 1), th);
      const pt1 = pt(u, th + 0.02);
      const pt0 = pt(u, th - 0.02);
      const du = new THREE.Vector3(pu[0] - pm[0], pu[1] - pm[1], pu[2] - pm[2]);
      const dt = new THREE.Vector3(pt1[0] - pt0[0], pt1[1] - pt0[1], pt1[2] - pt0[2]);
      let n = du.cross(dt);
      if (n.lengthSq() < 1e-6) n.set(u < 0.5 ? -1 : 1, 0, 0);
      else n.normalize();
      nor.push(n.x, n.y, n.z);
      uv.push(u, j / tSegs);
    }
  }
  const stride = tSegs + 1;
  for (let i = 0; i < uSegs; i++) {
    for (let j = 0; j < tSegs; j++) {
      const a = i * stride + j, b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1), d = i * stride + (j + 1);
      idx.push(a, b, c, a, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return { geo: g, pt, profile };
}

function buildConformalBannerGeo(ptFn, u0, u1, th0, th1, flipU, flipV, uSegs = 18, vSegs = 8) {
  const pos = [], nor = [], uv = [], idx = [];
  for (let i = 0; i <= uSegs; i++) {
    const tu = i / uSegs, u = u0 + (u1 - u0) * tu;
    for (let j = 0; j <= vSegs; j++) {
      const tv = j / vSegs, th = th0 + (th1 - th0) * tv;
      const p = ptFn(u, th, 0.14);
      pos.push(p[0], p[1], p[2]);
      const pu = ptFn(u + 0.004, th, 0.14), pm = ptFn(u - 0.004, th, 0.14);
      const pt1 = ptFn(u, th + 0.02, 0.14), pt0 = ptFn(u, th - 0.02, 0.14);
      const n = new THREE.Vector3(pu[0] - pm[0], pu[1] - pm[1], pu[2] - pm[2])
        .cross(new THREE.Vector3(pt1[0] - pt0[0], pt1[1] - pt0[1], pt1[2] - pt0[2])).normalize();
      nor.push(n.x, n.y, n.z);
      uv.push(flipU ? (1 - tu) : tu, flipV ? (1 - tv) : tv);
    }
  }
  const stride = vSegs + 1;
  for (let i = 0; i < uSegs; i++) {
    for (let j = 0; j < vSegs; j++) {
      const a = i * stride + j, b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1), d = i * stride + (j + 1);
      idx.push(a, b, c, a, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

function makeStrut(a, b, r, mat) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const diff = vb.clone().sub(va), len = diff.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), mat);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize());
  return m;
}

export function buildBlimpHangar3D(M) {
  const grp = new THREE.Group();
  const T = TILE; // 2.4m per tile! Express every map-aligned feature strictly in T units.
  const W = M.w * T, D = M.h * T; // 153.6m x 81.6m
  // Sleeker dirigible proportions with generous breathing room around nose, tail, north walkway, and arched ceiling!
  const X_NOSE = 7.8 * T, LEN = 48.4 * T; // X = 7.8T..56.2T (~16m+ clearance from both end walls)
  const ZC = 12.1 * T, RY = 7.6, RZ = 11.4;
  // Gentle crashed nose-down pitch; belly sits cleanly at ~5.9m (+2.4m visible cable suspension gap above 3.5m gondola!)
  const yCenterAt = (u) => 13.55 + (u - 0.38) * 1.6;

  const skinMat = matBlimpSkin();
  const finMat = matBlimpFin();
  const gondMat = matGondolaWall();
  const glassMat = matGondolaGlass();
  const noseMat = matSteel('blimp_nose', '#9aa6b4', '#4a5666', '#dce6f2');
  const darkSteel = matSteel('blimp_dk', '#28303c', '#12161e', '#526074');
  const trussMat = matSteel('hangar_tr', '#2c3644', '#141a24', '#4e5e74');
  const hazMat = matHazardSteel();
  const roofMat = matHangarRoof();
  const cableMat = new THREE.MeshBasicMaterial({ color: 0x3a4656 });
  const redPaint = matSteel('blimp_red', '#b82434', '#68101a', '#e85060');
  const propBladeMat = matSteel('blimp_prop', '#4a5462', '#1a2028', '#e8c448');

  // 1) MASSIVE SCULPTED AIRSHIP ENVELOPE (teardrop/cigar gasbag with 28 longitudinal gores)
  const env = buildBlimpEnvelopeGeo(LEN, X_NOSE, RY, RZ, yCenterAt, ZC, 46, 32);
  grp.add(new THREE.Mesh(env.geo, skinMat));

  // 2) CONFORMAL SIDE LIVERY BANNERS + ANIMATED GOODYEAR-STYLE LED NIGHT-SIGN (South & North flanks)
  const sideSign = makeBlimpSideSign('blimp_sign');
  const signMat = new THREE.MeshBasicMaterial({ map: sideSign.tex, transparent: true, depthWrite: false });
  const southBannerGeo = buildConformalBannerGeo(env.pt, 0.20, 0.72, -0.34, 0.44, false, false, 20, 8);
  grp.add(new THREE.Mesh(southBannerGeo, signMat));
  const northBannerGeo = buildConformalBannerGeo(env.pt, 0.20, 0.72, Math.PI - 0.44, Math.PI + 0.34, true, true, 20, 8);
  grp.add(new THREE.Mesh(northBannerGeo, signMat));

  // 3) METALLIC NOSE CONE, 12 RADIAL NOSE BATTENS & MOORING MAST SPINDLE (West bow)
  const noseY = yCenterAt(0);
  const noseCap = new THREE.Mesh(new THREE.SphereGeometry(2.7, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), noseMat);
  noseCap.rotation.z = Math.PI / 2;
  noseCap.scale.set(1.0, 0.92, 1.24);
  noseCap.position.set(X_NOSE + 2.4, noseY, ZC);
  grp.add(noseCap);
  const noseHub = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.4, 1.35, 12), darkSteel);
  noseHub.rotation.z = Math.PI / 2; noseHub.position.set(X_NOSE + 0.1, noseY, ZC); grp.add(noseHub);
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 3.2, 8), noseMat);
  spindle.rotation.z = Math.PI / 2; spindle.position.set(X_NOSE - 1.5, noseY, ZC); grp.add(spindle);
  // 12 radial steel nose stiffening battens hugging the forward envelope
  for (let k = 0; k < 12; k++) {
    const th = (k / 12) * Math.PI * 2;
    const p0 = env.pt(0.015, th, 0.08), p1 = env.pt(0.13, th, 0.08);
    grp.add(makeStrut(p0, p1, 0.11, darkSteel));
  }
  // Forward mooring anchor cables from nose spindle down to compact floor bollards
  for (const az of [ZC - 2.2 * T, ZC + 2.2 * T]) {
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 1.2, 8), hazMat);
    bol.position.set(X_NOSE + 0.6 * T, 0.6, az); grp.add(bol);
    grp.add(makeStrut([X_NOSE - 1.2, noseY, ZC], [X_NOSE + 0.6 * T, 1.1, az], 0.055, cableMat));
  }

  // 4) FOUR HUGE CRUCIFORM TAIL FINS (Normalized UVs; ventral fin clears stern & cradles cleanly!)
  const makeFinGeo = (rootLen, tipLen, span, sweep) => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.lineTo(rootLen, 0);
    sh.lineTo(rootLen + sweep, span);
    sh.lineTo(rootLen + sweep - tipLen, span);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.44, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 1 });
    g.translate(0, 0, -0.22);
    const uvAttr = g.attributes.uv;
    const invU = 1 / Math.max(1, rootLen + sweep), invV = 1 / Math.max(1, span);
    for (let i = 0; i < uvAttr.count; i++) {
      uvAttr.setXY(i, clamp(uvAttr.getX(i) * invU, 0, 1), clamp(uvAttr.getY(i) * invV, 0, 1));
    }
    uvAttr.needsUpdate = true;
    return g;
  };
  const tailX = X_NOSE + LEN * 0.765;
  const tailY = yCenterAt(0.88);

  // Dorsal (top) vertical stabilizer fin
  const dorsalFin = new THREE.Mesh(makeFinGeo(21.5, 11.8, 10.6, 2.4), finMat);
  dorsalFin.position.set(tailX, tailY + 1.6, ZC);
  grp.add(dorsalFin);

  // Ventral (bottom) vertical stabilizer fin — compact clearance (bottom Y ~ 6.4m, well clear of stern & chocks!)
  const ventralFin = new THREE.Mesh(makeFinGeo(19.0, 10.2, 6.2, 1.8), finMat);
  ventralFin.scale.y = -1;
  ventralFin.rotation.x = 0.11;
  ventralFin.position.set(tailX + 0.8, tailY - 1.6, ZC);
  grp.add(ventralFin);

  // South (+Z) & North (-Z) horizontal stabilizer fins (sleek span keeping north aisle open & airy!)
  const hFinGeo = makeFinGeo(20.0, 11.0, 11.2, 2.2);
  const southFin = new THREE.Mesh(hFinGeo, finMat);
  southFin.rotation.x = Math.PI / 2;
  southFin.position.set(tailX + 0.5, tailY, ZC + 2.0);
  grp.add(southFin);
  const northFin = new THREE.Mesh(hFinGeo, finMat);
  northFin.rotation.x = -Math.PI / 2;
  northFin.position.set(tailX + 0.5, tailY, ZC - 2.0);
  grp.add(northFin);

  // Tail fin diagonal steel bracing guy-wires
  grp.add(makeStrut([tailX + 12, tailY + 10.6, ZC], [tailX + 12, tailY, ZC + 11.2], 0.05, cableMat));
  grp.add(makeStrut([tailX + 12, tailY + 10.6, ZC], [tailX + 12, tailY, ZC - 11.2], 0.05, cableMat));
  grp.add(makeStrut([tailX + 12, tailY - 6.8, ZC], [tailX + 12, tailY, ZC + 11.2], 0.05, cableMat));
  grp.add(makeStrut([tailX + 12, tailY - 6.8, ZC], [tailX + 12, tailY, ZC - 11.2], 0.05, cableMat));

  // Blinking red aviation strobe beacons on dorsal fin, horizontal wingtips & nose!
  const strobeMat = new THREE.MeshBasicMaterial({ color: 0xff2838 });
  for (const [sx, sy, sz] of [
    [tailX + 23.4, tailY + 12.4, ZC],
    [tailX + 22.0, tailY, ZC + 13.4],
    [tailX + 22.0, tailY, ZC - 13.4],
    [X_NOSE - 3.2, noseY, ZC],
  ]) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 8), strobeMat);
    s.position.set(sx, sy, sz); grp.add(s);
  }

  // 5) UNDERBELLY GONDOLA CAR, BOARDING HATCHES, CATENARY CABLES & HIGH-MOUNTED PROPELLER ENGINE PODS
  // Exact walkable interior: X=[14T..50T], Z=[9T..15T], Y=[0..3.5] + entry passages X=[20T..21T] & [40T..41T], Z=[15T..19T] (doors at Z=18.5T).
  const H_GOND = 3.7;
  const addGondBlock = (x0, x1, z0, z1, y0 = 0, y1 = H_GOND, mat = gondMat, scaleWinUV = true) => {
    const bw = x1 - x0, bh = y1 - y0, bd = z1 - z0;
    if (bw <= 0.05 || bh <= 0.05 || bd <= 0.05) return null;
    const g = new THREE.BoxGeometry(bw, bh, bd);
    if (scaleWinUV && mat === gondMat) {
      const uv = g.attributes.uv, nor = g.attributes.normal;
      for (let i = 0; i < uv.count; i++) {
        const nx = Math.abs(nor.getX(i)), nz = Math.abs(nor.getZ(i));
        if (nz > 0.5) uv.setX(i, uv.getX(i) * (bw / 16.0));
        else if (nx > 0.5) uv.setX(i, uv.getX(i) * (bd / 16.0));
      }
      uv.needsUpdate = true;
    }
    const m = new THREE.Mesh(g, mat);
    m.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
    grp.add(m);
    return m;
  };
  // South gondola flank: flush at Z=18.88T around the two real hatch doors (X=20T..21T & X=40T..41T)!
  addGondBlock(18.8 * T, 19.98 * T, 15.08 * T, 18.88 * T); // West cheek of Hatch A
  addGondBlock(21.02 * T, 39.98 * T, 15.08 * T, 18.88 * T); // Main panoramic passenger bay between hatches
  addGondBlock(41.02 * T, 45.2 * T, 15.08 * T, 18.88 * T); // East cheek of Hatch B
  // Tapered outer gondola wings following the $ ellipse curve
  addGondBlock(14.0 * T, 18.8 * T, 15.08 * T, 17.3 * T);
  addGondBlock(45.2 * T, 49.9 * T, 15.08 * T, 17.3 * T);
  // North gondola flank pulled inward (Z=6.85T..8.92T) — opens +4m of wide breathing room along North hangar aisle!
  addGondBlock(18.8 * T, 45.2 * T, 6.85 * T, 8.92 * T);
  addGondBlock(14.0 * T, 18.8 * T, 7.6 * T, 8.92 * T);
  addGondBlock(45.2 * T, 49.9 * T, 7.6 * T, 8.92 * T);

  // Sealed West & East Gondola end bulkheads (Z=7.6T..17.3T, Y=0..H_GOND) so interior cabins are 100% enclosed from every angle!
  addGondBlock(13.84 * T, 13.98 * T, 7.6 * T, 17.3 * T, 0, H_GOND, noseMat, false);
  addGondBlock(50.02 * T, 50.16 * T, 7.6 * T, 17.3 * T, 0, H_GOND, noseMat, false);

  // Gondola roof deck + sleek raised suspension spine (leaves open visible space beneath the envelope belly!)
  addGondBlock(13.84 * T, 50.16 * T, 7.6 * T, 17.3 * T, 3.58, 4.15, darkSteel, false);
  addGondBlock(19.0 * T, 45.0 * T, 7.0 * T, 18.4 * T, 3.65, 4.25, darkSteel, false);
  const keel = new THREE.Mesh(new THREE.BoxGeometry(33.0 * T, 1.9, 5.2 * T), darkSteel);
  keel.position.set(32.0 * T, 5.15, 12.1 * T);
  grp.add(keel);

  // Aerodynamic sloped Gondola Cockpit Nose (West, X=10.6T..13.94T, Z=9.0T..15.0T) with wraparound tinted glass!
  const cockBase = new THREE.Mesh(new THREE.BoxGeometry(3.4 * T, 2.2, 6.0 * T), gondMat);
  cockBase.position.set(12.24 * T, 1.1, 12.0 * T); grp.add(cockBase);
  const cockGlass = new THREE.Mesh(new THREE.CylinderGeometry(2.1 * T, 2.85 * T, 1.7, 12, 1, false, Math.PI, Math.PI), glassMat);
  cockGlass.position.set(12.3 * T, 2.95, 12.0 * T); grp.add(cockGlass);
  const cockRoof = new THREE.Mesh(new THREE.BoxGeometry(3.0 * T, 0.42, 4.8 * T), darkSteel);
  cockRoof.position.set(12.5 * T, 3.88, 12.0 * T); grp.add(cockRoof);

  // Seamless Tapered Riveted-Aluminum Gondola Stern Fairing (East, built flush onto the sealed X=50.1T bulkhead!)
  {
    const sShape = new THREE.Shape();
    sShape.moveTo(0, -3.6 * T);
    sShape.lineTo(2.8 * T, -1.65 * T);
    sShape.lineTo(3.5 * T, -0.75 * T);
    sShape.lineTo(3.5 * T, 0.75 * T);
    sShape.lineTo(2.8 * T, 1.65 * T);
    sShape.lineTo(0, 3.6 * T);
    sShape.closePath();
    const sGeo = new THREE.ExtrudeGeometry(sShape, { depth: H_GOND, bevelEnabled: false });
    sGeo.rotateX(Math.PI / 2); // Extrude +Z becomes -Y; shift up by H_GOND so base sits cleanly at Y=0..H_GOND!
    const sternBody = new THREE.Mesh(sGeo, noseMat);
    sternBody.position.set(50.1 * T, H_GOND, 12.0 * T);
    grp.add(sternBody);
    // Matching crimson corporate wrap stripe & dark steel stern roof cap
    const stBandGeo = new THREE.ExtrudeGeometry(sShape, { depth: 0.42, bevelEnabled: false });
    stBandGeo.rotateX(Math.PI / 2);
    const stBand = new THREE.Mesh(stBandGeo, redPaint);
    stBand.scale.set(1.01, 1, 1.01);
    stBand.position.set(50.08 * T, 3.25, 12.0 * T);
    grp.add(stBand);
    const stRoofGeo = new THREE.ExtrudeGeometry(sShape, { depth: 0.48, bevelEnabled: false });
    stRoofGeo.rotateX(Math.PI / 2);
    const stRoof = new THREE.Mesh(stRoofGeo, darkSteel);
    stRoof.position.set(50.1 * T, 4.12, 12.0 * T);
    grp.add(stRoof);
    // Rear engine exhaust louvers on stern tip
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.6, 2.2), darkSteel);
    vent.position.set(53.62 * T, 1.9, 12.0 * T);
    grp.add(vent);
  }

  // Two Illuminated Gondola Boarding Hatch Portals DEAD-ON centered on doors (20,18) & (40,18)!
  for (const [tx, lbl] of [[20.5, 'GONDOLA HATCH A'], [40.5, 'GONDOLA HATCH B']]) {
    const hx = tx * T;
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.35 * T, 0.85, 1.1), darkSteel);
    hood.position.set(hx, 3.55, 19.05 * T); grp.add(hood);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 0.66), matHatchSign(lbl));
    sign.position.set(hx, 3.56, 19.05 * T + 0.58); grp.add(sign);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.28), new THREE.MeshBasicMaterial({ color: 0xffd068 }));
    lamp.position.set(hx, 3.08, 19.12 * T); grp.add(lamp);
    const matPad = new THREE.Mesh(new THREE.PlaneGeometry(1.25 * T, 0.72 * T), hazMat);
    matPad.rotation.x = -Math.PI / 2; matPad.position.set(hx, 0.03, 19.45 * T); grp.add(matPad);
  }

  // 4 Outrigger Propeller Engine Nacelles — clear 0.75m off gondola wall, 2.0m below gasbag, 2.95m above floor (ZERO clipping!)
  const propsSpin = [];
  for (const side of [1, -1]) {
    const baseZ = side > 0 ? 18.88 * T : 6.85 * T;
    const podZ = baseZ + side * 2.15;
    for (const [etx, tilt] of [[26.5, 0.0], [34.5, 0.14]]) {
      const ex = etx * T;
      grp.add(makeStrut([ex - 0.75, 3.55, baseZ], [ex - 0.3, 4.2, podZ], 0.11, darkSteel));
      grp.add(makeStrut([ex + 0.75, 3.55, baseZ], [ex + 0.3, 4.2, podZ], 0.11, darkSteel));
      grp.add(makeStrut([ex, 4.1, baseZ - side * 0.4], [ex, 4.35, podZ], 0.12, darkSteel));
      const pod = new THREE.Group();
      pod.position.set(ex, 4.28, podZ);
      pod.rotation.z = tilt;
      const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.40, 2.9, 10), noseMat);
      cowl.rotation.z = Math.PI / 2; pod.add(cowl);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.38, 10), redPaint);
      band.rotation.z = Math.PI / 2; band.position.x = -0.72; pod.add(band);
      const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 10), darkSteel);
      intake.rotation.z = Math.PI / 2; intake.position.x = -1.48; pod.add(intake);
      const hub = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.58, 8), darkSteel);
      hub.rotation.z = Math.PI / 2; hub.position.x = -1.78; pod.add(hub);
      // Compact 3-blade metallic propeller (tip radius 1.28m — clears wall by +0.87m, floor by +3.0m, envelope by +2.0m!)
      const rotor = new THREE.Group();
      rotor.position.x = -1.62;
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.32, 0.20), propBladeMat);
        blade.position.y = 0.62;
        const arm = new THREE.Group();
        arm.rotation.x = (b / 3) * Math.PI * 2 + 0.4;
        arm.add(blade);
        rotor.add(arm);
      }
      pod.add(rotor);
      propsSpin.push({ rotor, idle: tilt === 0 });
      grp.add(pod);
    }
  }

  // Diagonal steel catenary suspension cables visibly suspending the gondola from the blimp envelope!
  for (const side of [1, -1]) {
    const th = side > 0 ? -0.58 : Math.PI + 0.58;
    const gZ = side > 0 ? 18.0 * T : 7.3 * T;
    for (let k = 0; k < 8; k++) {
      const u = 0.20 + k * 0.082;
      const anchor = env.pt(u, th, 0.04);
      const gx = X_NOSE + u * LEN;
      grp.add(makeStrut([gx, 4.05, gZ], anchor, 0.055, cableMat));
    }
  }

  // Grounded low-profile yellow-black steel Mooring Chock under nose & single clean bumper chock beneath stern tip
  for (const [ctx, cw, cd] of [
    [9.2, 2.0 * T, 3.6 * T],
    [54.2, 1.4 * T, 2.6 * T],
  ]) {
    const cx = ctx * T;
    const base = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.42, cd), hazMat);
    base.position.set(cx, 0.21, ZC); grp.add(base);
    for (const sz of [-cd * 0.38, cd * 0.38]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.25, 0.42), darkSteel);
      post.position.set(cx, 0.82, ZC + sz); grp.add(post);
    }
  }

  // 6) CATHEDRAL-SCALE VAULTED ARCHED AIRCRAFT HANGAR ROOF (18m eaves -> 34.5m airy crown!)
  const H_EAVE = 18.0, H_CROWN = 34.5, ARC_SEGS = 18;
  const xMin = T, xMax = W - T, zMin = T, zMax = D - T;
  const archY = (z) => {
    const t = clamp((z - zMin) / (zMax - zMin), 0, 1);
    return H_EAVE + (H_CROWN - H_EAVE) * Math.sin(Math.PI * t);
  };
  {
    const pos = [], nor = [], uv = [], idx = [];
    for (let i = 0; i <= 18; i++) {
      const x = xMin + (xMax - xMin) * (i / 18);
      for (let j = 0; j <= ARC_SEGS; j++) {
        const tz = j / ARC_SEGS, z = zMin + (zMax - zMin) * tz, y = archY(z);
        pos.push(x, y, z);
        const dy = Math.cos(Math.PI * tz) * Math.PI * (H_CROWN - H_EAVE) / (zMax - zMin);
        const n = new THREE.Vector3(0, -1, dy).normalize();
        nor.push(n.x, n.y, n.z);
        uv.push(i * 1.6, tz * 13);
      }
    }
    const stride = ARC_SEGS + 1;
    for (let i = 0; i < 18; i++) for (let j = 0; j < ARC_SEGS; j++) {
      const a = i * stride + j, b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1), d = i * stride + (j + 1);
      idx.push(a, c, b, a, d, c);
    }
    const vg = new THREE.BufferGeometry();
    vg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    vg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    vg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    vg.setIndex(idx);
    grp.add(new THREE.Mesh(vg, roofMat));

    // Close West (x=T) & East (x=W-T) parabolic gable end walls above Y=H_EAVE
    const gable = new THREE.Shape();
    gable.moveTo(zMin, H_EAVE);
    for (let j = 0; j <= ARC_SEGS; j++) {
      const z = zMin + (zMax - zMin) * (j / ARC_SEGS);
      gable.lineTo(z, archY(z));
    }
    gable.lineTo(zMax, H_EAVE); gable.closePath();
    const gGeo = new THREE.ShapeGeometry(gable);
    const gMat = matSteel('hangar_gable', '#242c38', '#10141c', '#404e62');
    gMat.side = THREE.DoubleSide;
    const gWest = new THREE.Mesh(gGeo, gMat);
    gWest.rotation.y = -Math.PI / 2; gWest.position.x = xMin + 0.08; grp.add(gWest);
    const gEast = new THREE.Mesh(gGeo, gMat);
    gEast.rotation.y = -Math.PI / 2; gEast.position.x = xMax - 0.08; grp.add(gEast);
  }

  // Monumental Curved Steel Hangar Arch Trusses + slim flush wall pilasters
  for (let tx = xMin + 4 * T; tx <= xMax - 4 * T; tx += 7 * T) {
    for (let j = 0; j < ARC_SEGS; j++) {
      const z0 = zMin + (zMax - zMin) * (j / ARC_SEGS), z1 = zMin + (zMax - zMin) * ((j + 1) / ARC_SEGS);
      grp.add(makeStrut([tx, archY(z0) - 0.35, z0], [tx, archY(z1) - 0.35, z1], 0.32, trussMat));
    }
    for (const cz of [zMin + 0.25, zMax - 0.25]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.75, H_EAVE, 0.5), trussMat);
      col.position.set(tx, H_EAVE * 0.5, cz); grp.add(col);
    }
  }
  for (const fz of [0.18, 0.34, 0.50, 0.66, 0.82]) {
    const lz = zMin + (zMax - zMin) * fz;
    const purlin = new THREE.Mesh(new THREE.BoxGeometry(xMax - xMin, 0.42, 0.42), trussMat);
    purlin.position.set(W * 0.5, archY(lz) - 0.58, lz); grp.add(purlin);
  }

  // Overhead High-Bay Hangar Floodlights
  const bayLampMat = new THREE.MeshBasicMaterial({ color: 0xfff0c4 });
  for (const fx of [0.18, 0.39, 0.61, 0.82]) {
    const lx = xMin + (xMax - xMin) * fx;
    for (const fz of [0.34, 0.68]) {
      const lz = zMin + (zMax - zMin) * fz;
      const ly = archY(lz) - 2.2;
      const fix = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.05, 0.7, 8), darkSteel);
      fix.position.set(lx, ly, lz); grp.add(fix);
      const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.14, 8), bayLampMat);
      bulb.position.set(lx, ly - 0.36, lz); grp.add(bulb);
      grp.add(makeStrut([lx, ly + 0.3, lz], [lx, archY(lz) - 0.3, lz], 0.07, darkSteel));
    }
  }
  // Giant south hangar bay door frame & header above exit (X=26T..38T, Z=33T)
  const hDoorHead = new THREE.Mesh(new THREE.BoxGeometry(12.4 * T, 1.5, 0.75), hazMat);
  hDoorHead.position.set(32.0 * T, 12.6, zMax - 0.35); grp.add(hDoorHead);
  const hSign = new THREE.Mesh(new THREE.PlaneGeometry(16.0, 2.5), matHatchSign('HANGAR 03  //  PRETEND AIR'));
  hSign.rotation.y = Math.PI; hSign.position.set(32.0 * T, 14.6, zMax - 0.45); grp.add(hSign);

  // Two high-bay point lights attached to world (auto-disposed on map exit!) to bathe the blimp dramatically
  const blimpLightS = new THREE.PointLight(0xffe6b8, 320, 125, 1.35);
  blimpLightS.position.set(32.5 * T, 25.0, 25.0 * T);
  grp.add(blimpLightS);
  const blimpLightW = new THREE.PointLight(0xc8e0ff, 210, 100, 1.35);
  blimpLightW.position.set(8.0 * T, 20.0, 16.5 * T);
  grp.add(blimpLightW);

  grp.userData.anim = 'blimp';
  grp.userData.strobeMat = strobeMat;
  grp.userData.sideSign = sideSign;
  grp.userData.propsSpin = propsSpin;
  grp.userData.lastSignDraw = -1;
  return grp;
}

// =========================================================================
// 4B. ICONIC 3D LAS VEGAS STRIP SPECTACLE SETPIECE (vegas_strip)
// =========================================================================
// Transforms The Strip into an unmistakable blazing neon Las Vegas nightscape:
// - Twin "WELCOME TO FABULOUS LAS VEGAS" neon starburst arches spanning the boulevard
// - The Pyramid of Pretend (obsidian pyramid + gold ribs + vertical skybeam + obelisks)
// - The Spooky Sands Grand Resort (3-wing Art-Deco hotel tower + marquee canopy + chasing bulbs + floating Ghost + flanking dancing fountains)
// - The Velvet Mirage Lounge (curved mid-century magenta/teal tower + vertical blade sign + rotating neon cocktail)
// - Paris Nevada (48m lattice Mini-Eiffel Tower + animated waving Neon Cowboy "VEGAS VIC")
// - The Chapel of Love (white/pink neon steeple + pulsing giant neon heart + wedding marquee)
// - Lucky Pawn (glowing emerald/gold roof billboard + 3 hanging golden pawnbroker spheres)
// - The Stardust Motel (2-story retro motel facade + 20m atomic starburst pylon + spinning Sputniks + flickering VACANCY)
// - Malljestic Grand Resort (monolithic glass/gold tower + live animated Jumbotron + Bellagio-style dancing fountain terrace)
// - Illuminated Vegas palm trees, roofline neon ribbons, sweeping casino sky searchlights, and rich colored Strip lights!
export function buildVegasStrip3D(M) {
  const grp = new THREE.Group();
  const T = TILE;
  const H0 = 4.22; // base rooftop elevation (just above H_WALL = 4.2m)
  const ZN = 14.0 * T; // South-facing facade plane of north Strip buildings
  const ZS = 27.0 * T; // North-facing facade plane of south Strip buildings

  const mkBeam = (a, b, r, mat) => {
    const v0 = new THREE.Vector3(...a), v1 = new THREE.Vector3(...b);
    const dir = v1.clone().sub(v0), len = dir.length();
    if (len < 0.01) return new THREE.Object3D();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), mat);
    m.position.copy(v0).add(v1).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return m;
  };

  // Shared materials
  const darkMetal = matSteel('vg_dark', '#181426', '#0a0814', '#383254');
  const goldMetal = matSteel('vg_gold', '#c89a2c', '#5e420c', '#ffe278');
  const chromeMat = matSteel('vg_chrome', '#98a6b8', '#424c5c', '#e4f0ff');
  const eiffelMat = matSteel('vg_eiffel', '#6e583e', '#322618', '#b89668');
  const neonMat = (hex) => new THREE.MeshBasicMaterial({ color: hex });

  const matHotel = (key, bg, winCols, stripeHex) => pMat('vg_htl_' + key, 128, 128, (x, w, h) => {
    const r = makeRng(hash32('vgh:' + key));
    x.fillStyle = bg; x.fillRect(0, 0, w, h);
    // Horizontal floor ledges + glowing hotel suite windows
    for (let y = 6; y < h - 4; y += 12) {
      x.fillStyle = 'rgba(0,0,0,0.32)'; x.fillRect(0, y + 8, w, 2);
      for (let wx = 4; wx < w - 6; wx += 10) {
        if (r.chance(0.68)) {
          x.fillStyle = r.pick(winCols);
          x.fillRect(wx, y, 7, 7);
          x.fillStyle = 'rgba(255,255,255,0.45)';
          x.fillRect(wx, y, 7, 2);
        } else {
          x.fillStyle = 'rgba(10,8,20,0.65)';
          x.fillRect(wx, y, 7, 7);
        }
      }
    }
    x.fillStyle = stripeHex;
    x.fillRect(0, 0, w, 3);
    x.fillRect(0, h - 3, w, 3);
  }, { emissive: 0x261428 });

  const matNeonSign = (key, w, h, drawFn, doubleSide = false) => pMat('vg_sgn_' + key, w, h, drawFn, {
    basic: true,
    side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
  });

  // Animated tracking lists
  const bulbGroups = []; // [{ mat, phase, onCol, offCol }]
  const fountains = [];  // [{ mesh, baseH, phase, speed, amp }]
  const searchlights = []; // [{ pivot, baseYaw, sweep, speed, phase }]
  const spinners = [];   // [{ obj, axis, speed }]

  // Shared bulb materials (4-phase chasing marquee effect!)
  const chaseCols = [0xffe066, 0xff48b8, 0x48f4ff, 0xffa838];
  const chaseMats = chaseCols.map((onCol, i) => {
    const mat = new THREE.MeshBasicMaterial({ color: onCol });
    bulbGroups.push({ mat, phase: i, onCol, offCol: 0x3a1828 });
    return mat;
  });
  const bulbGeo = new THREE.SphereGeometry(0.16, 6, 5);
  const addBulbRow = (parent, x0, x1, y, z, count, phaseOffset = 0) => {
    for (let i = 0; i < count; i++) {
      const f = count > 1 ? i / (count - 1) : 0.5;
      const b = new THREE.Mesh(bulbGeo, chaseMats[(i + phaseOffset) & 3]);
      b.position.set(lerp(x0, x1, f), y, z);
      parent.add(b);
    }
  };

  // ---------- 1) CONTINUOUS ROOFTOP NEON RIBBONS ON ALL STRIP BUILDINGS ----------
  const northBlocks = [
    [2, 24, 0xffd24a, 0x40e8ff],   // Pyramid of Pretend
    [26, 52, 0xff3898, 0xffd24a],  // The Spooky Sands
    [54, 74, 0x40f0ff, 0xff40c8],  // Velvet Mirage
    [76, 98, 0xffb838, 0xff3858],  // Paris Nevada
  ];
  for (const [bx0, bx1, cTop, cMid] of northBlocks) {
    const cx = (bx0 + bx1) * 0.5 * T, bw = (bx1 - bx0) * T;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.1, 0.22, 0.22), neonMat(cTop));
    topBar.position.set(cx, 4.18, ZN + 0.08); grp.add(topBar);
    const lowBar = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.1, 0.12, 0.16), neonMat(cMid));
    lowBar.position.set(cx, 3.62, ZN + 0.06); grp.add(lowBar);
  }
  const southBlocks = [
    [4, 22, 0xff68b8, 0xffffff],   // Chapel of Love
    [26, 40, 0x40ff88, 0xffd24a],  // Lucky Pawn
    [44, 68, 0x48f0ff, 0xff5098],  // Stardust Motel
    [72, 98, 0xffc848, 0xff2848],  // Malljestic Grand
  ];
  for (const [bx0, bx1, cTop, cMid] of southBlocks) {
    const cx = (bx0 + bx1) * 0.5 * T, bw = (bx1 - bx0) * T;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.1, 0.22, 0.22), neonMat(cTop));
    topBar.position.set(cx, 4.18, ZS - 0.08); grp.add(topBar);
    const lowBar = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.1, 0.12, 0.16), neonMat(cMid));
    lowBar.position.set(cx, 3.62, ZS - 0.06); grp.add(lowBar);
  }

  // ---------- 2) TWIN ICONIC "WELCOME TO FABULOUS LAS VEGAS" NEON ARCHES ----------
  const matWelcomeDiamond = matNeonSign('welcome_lv', 512, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    // Classic Las Vegas diamond sign silhouette!
    x.fillStyle = '#0e1836';
    x.beginPath();
    x.moveTo(w * 0.5, 10); x.lineTo(w - 14, h * 0.5); x.lineTo(w * 0.5, h - 10); x.lineTo(14, h * 0.5);
    x.closePath(); x.fill();
    x.strokeStyle = '#ffd84a'; x.lineWidth = 10; x.stroke();
    x.strokeStyle = '#ff3898'; x.lineWidth = 4; x.stroke();
    // 7 silver-dollar "WELCOME" discs across top
    const word = 'WELCOME';
    for (let i = 0; i < word.length; i++) {
      const cx = 136 + i * 40, cy = 72;
      x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(cx, cy, 17, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#e02848'; x.lineWidth = 3; x.stroke();
      x.fillStyle = '#c81828'; x.font = 'bold 24px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(word[i], cx, cy + 1);
    }
    x.fillStyle = '#58f0ff'; x.font = 'italic bold 30px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('TO Fabulous', w * 0.5, 114);
    x.fillStyle = '#ff4098'; x.font = 'bold 54px monospace';
    x.fillText('LAS VEGAS', w * 0.5, 162);
    x.fillStyle = '#ffe066'; x.font = 'bold 26px monospace';
    x.fillText('★  N E V A D A  ★', w * 0.5, 206);
  }, false);
  matWelcomeDiamond.transparent = true;

  for (const ax of [8.2 * T, 66.8 * T]) {
    const arch = new THREE.Group();
    arch.position.set(ax, 0, (ZN + ZS) * 0.5);
    const halfSpan = (ZS - ZN) * 0.5 - 0.42; // legs tucked right at curbs (Z = 14.18T & 26.82T)
    // Angled Mid-Century Googie neon arch legs
    for (const side of [-1, 1]) {
      const zFoot = side * halfSpan;
      const zKnee = side * (halfSpan - 1.2);
      arch.add(mkBeam([0, 0, zFoot], [0, 8.2, zKnee], 0.28, chromeMat));
      arch.add(mkBeam([0, 0, zFoot - side * 0.65], [0, 7.6, zKnee - side * 0.3], 0.16, goldMetal));
      // Glowing turquoise vertical neon strip along arch leg
      arch.add(mkBeam([0.28, 0.4, zFoot], [0.28, 8.1, zKnee], 0.08, neonMat(0x40f4ff)));
      arch.add(mkBeam([-0.28, 0.4, zFoot], [-0.28, 8.1, zKnee], 0.08, neonMat(0xff40b0)));
    }
    // High vaulted overhead neon truss spanning across the Strip (Y = 8.2m -> 11.4m peak!)
    const segs = 12;
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs, t1 = (i + 1) / segs;
      const z0 = lerp(-halfSpan + 1.2, halfSpan - 1.2, t0);
      const z1 = lerp(-halfSpan + 1.2, halfSpan - 1.2, t1);
      const y0 = 8.2 + Math.sin(t0 * Math.PI) * 3.1;
      const y1 = 8.2 + Math.sin(t1 * Math.PI) * 3.1;
      arch.add(mkBeam([0, y0, z0], [0, y1, z1], 0.20, goldMetal));
      arch.add(mkBeam([0, y0 + 0.62, z0], [0, y1 + 0.62, z1], 0.10, neonMat(0xff40a8)));
      arch.add(mkBeam([0, y0 - 0.16, z0], [0, y1 - 0.16, z1], 0.09, neonMat(0x40f4ff)));
      const bulb = new THREE.Mesh(bulbGeo, chaseMats[i & 3]);
      bulb.position.set(0, y0 - 0.34, (z0 + z1) * 0.5);
      arch.add(bulb);
    }
    // Back-to-back single-sided Welcome Diamond Signs proud of the central truss (readable forward from BOTH East and West!)
    const signEast = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 6.6), matWelcomeDiamond);
    signEast.rotation.y = Math.PI / 2;
    signEast.position.set(0.36, 10.6, 0);
    arch.add(signEast);
    const signWest = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 6.6), matWelcomeDiamond);
    signWest.rotation.y = -Math.PI / 2;
    signWest.position.set(-0.36, 10.6, 0);
    arch.add(signWest);
    // Classic golden starburst crowning the diamond!
    const star = new THREE.Group();
    star.position.set(0, 14.3, 0);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const ray = new THREE.Mesh(new THREE.ConeGeometry(0.16, k & 1 ? 1.5 : 2.35, 5), neonMat(k & 1 ? 0xff40a8 : 0xffe060));
      ray.position.set(0, Math.cos(a) * 0.9, Math.sin(a) * 0.9);
      ray.rotation.x = a;
      star.add(ray);
    }
    arch.add(star);
    spinners.push({ obj: star, axis: 'x', speed: 0.75 });
    grp.add(arch);
  }

  // ---------- 3) THE PYRAMID OF PRETEND (Northwest: X = 2..24T, Z = 1..14T) ----------
  {
    const px = 13.0 * T, pz = 7.5 * T;
    const pyrMat = pMat('vg_pyr_glass', 128, 128, (x, w, h) => {
      x.fillStyle = '#0c0a1c'; x.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) {
        x.fillStyle = y % 16 === 0 ? '#241e44' : '#161230';
        x.fillRect(0, y, w, 6);
        x.fillStyle = '#d8a830';
        if (y % 32 === 0) x.fillRect(0, y, w, 1);
      }
      for (let vx = 0; vx < w; vx += 16) {
        x.fillStyle = 'rgba(110, 210, 255, 0.16)';
        x.fillRect(vx, 0, 2, h);
      }
    }, { emissive: 0x100c24 });
    const pyrH = 33.0, pyrR = 14.2;
    const pyr = new THREE.Mesh(new THREE.ConeGeometry(pyrR, pyrH, 4), pyrMat);
    pyr.rotation.y = Math.PI / 4;
    pyr.position.set(px, H0 + pyrH * 0.5, pz);
    grp.add(pyr);
    // Glowing golden neon ribs along all 4 pyramid edges + glowing golden capstone!
    const apex = [px, H0 + pyrH + 0.1, pz];
    const halfW = pyrR * Math.SQRT1_2;
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      grp.add(mkBeam([px + sx * halfW, H0, pz + sz * halfW], apex, 0.24, neonMat(0xffd24a)));
    }
    const cap = new THREE.Mesh(new THREE.ConeGeometry(2.1, 4.6, 4), neonMat(0xffe878));
    cap.rotation.y = Math.PI / 4;
    cap.position.set(px, H0 + pyrH - 2.1, pz);
    grp.add(cap);
    // Monumental Luxor-style vertical SKYBEAM shooting straight into the Vegas night sky!
    const beamH = 148;
    const beamOuterMat = new THREE.MeshBasicMaterial({
      color: 0x70f0ff, transparent: true, opacity: 0.24,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const beamOuter = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 0.9, beamH, 12, 1, true), beamOuterMat);
    beamOuter.position.set(px, H0 + pyrH + beamH * 0.5 - 1.5, pz);
    grp.add(beamOuter);
    const beamCore = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 0.45, beamH, 10, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfff8d0, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    beamCore.position.set(px, H0 + pyrH + beamH * 0.5 - 1.5, pz);
    grp.add(beamCore);
    grp.userData.skybeam = beamOuterMat;

    // Golden Egyptian-neon temple canopy + flanking obelisks at Pyramid entrance (X = 12..14T, Z = 14T)
    const matPyrSign = matNeonSign('pyr_sign', 384, 96, (x, w, h) => {
      x.fillStyle = '#120c24'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#ffd24a'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6);
      x.fillStyle = '#48f0ff'; x.font = 'bold 16px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('★  MUSEUM OF STAGE MAGIC  ★', w / 2, 22);
      x.fillStyle = '#ffe060'; x.font = 'bold 34px monospace';
      x.fillText('PYRAMID OF PRETEND', w / 2, 58);
      x.fillStyle = '#ff60b8'; x.font = 'bold 14px monospace';
      x.fillText('MALLJESTIC CURFEW CHECKPOINT', w / 2, 82);
    });
    const pyrMarq = new THREE.Mesh(new THREE.BoxGeometry(11.6, 3.1, 1.1), darkMetal);
    pyrMarq.position.set(px, 5.95, ZN + 0.55); grp.add(pyrMarq);
    const pyrFace = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 2.8), matPyrSign);
    pyrFace.position.set(px, 5.95, ZN + 1.13); grp.add(pyrFace);
    addBulbRow(grp, px - 5.5, px + 5.5, 7.6, ZN + 1.15, 14, 1);
    for (const ox of [px - 3.9, px + 3.9]) {
      const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 4.4, 4), goldMetal);
      ob.rotation.y = Math.PI / 4; ob.position.set(ox, 2.2, ZN + 0.34); grp.add(ob);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 4), neonMat(0x58f4ff));
      tip.rotation.y = Math.PI / 4; tip.position.set(ox, 4.7, ZN + 0.34); grp.add(tip);
    }
  }

  // ---------- 4) THE SPOOKY SANDS GRAND CASINO RESORT (X = 26..52T, Z = 1..14T) ----------
  {
    const sx = 39.0 * T, sz = 7.2 * T;
    const sandsTowerMat = matHotel('sands', '#240a1e', ['#ffe484', '#ff70c0', '#ffc458', '#fff4c8'], '#ffd24a');
    // 3-Wing Art-Deco Resort Hotel Tower rising 30m!
    const centerTower = new THREE.Mesh(new THREE.BoxGeometry(26.0, 29.5, 16.0), sandsTowerMat);
    centerTower.position.set(sx, H0 + 14.75, sz - 1.5); grp.add(centerTower);
    for (const wx of [-18.5, 18.5]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(15.0, 21.0, 13.0), sandsTowerMat);
      wing.position.set(sx + wx, H0 + 10.5, sz); grp.add(wing);
      const wingCrown = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.55, 13.4), neonMat(0xffd24a));
      wingCrown.position.set(sx + wx, H0 + 21.1, sz); grp.add(wingCrown);
    }
    // Penthouse Art-Deco crown + spire
    const crown = new THREE.Mesh(new THREE.BoxGeometry(18.0, 4.2, 11.0), darkMetal);
    crown.position.set(sx, H0 + 31.6, sz - 1.5); grp.add(crown);
    const crownRing = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.55, 11.4), neonMat(0xff40a8));
    crownRing.position.set(sx, H0 + 33.8, sz - 1.5); grp.add(crownRing);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.1, 9.5, 8), neonMat(0xffe066));
    spire.position.set(sx, H0 + 38.4, sz - 1.5); grp.add(spire);
    // Vertical glowing gold pilasters on hotel facade
    for (const vx of [-12.8, -4.4, 4.4, 12.8]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.45, 29.4, 0.45), neonMat(0xffd24a));
      pil.position.set(sx + vx, H0 + 14.7, sz + 6.6); grp.add(pil);
    }

    // Grand Casino Marquee Canopy spanning X = 34.2..43.8T above the main doors!
    const matSandsMarq = matNeonSign('sands_marq', 512, 144, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#3a0826'); g.addColorStop(1, '#140414');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#ffd24a'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8);
      x.strokeStyle = '#ff40a8'; x.lineWidth = 3; x.strokeRect(12, 12, w - 24, h - 24);
      x.fillStyle = '#58f4ff'; x.font = 'bold 18px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('★  CASINO  ·  LOUNGE  ·  BLACKJACK  ★', w / 2, 30);
      x.fillStyle = '#ff3898'; x.font = 'bold 54px serif';
      x.fillText('THE SPOOKY SANDS', w / 2 + 2, 82);
      x.fillStyle = '#fff078'; x.fillText('THE SPOOKY SANDS', w / 2, 80);
      x.fillStyle = '#ffffff'; x.font = 'bold 20px monospace';
      x.fillText('SPOOKY GHOST LIVE AT 11:00  ·  ALWAYS 11:00', w / 2, 122);
    });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(22.4, 4.4, 2.5), darkMetal);
    canopy.position.set(sx, 6.55, ZN + 1.25); grp.add(canopy);
    const sandsFace = new THREE.Mesh(new THREE.PlaneGeometry(21.6, 4.0), matSandsMarq);
    sandsFace.position.set(sx, 6.55, ZN + 2.53); grp.add(sandsFace);
    // Side marquees on canopy flanks so it glows when looking down the Strip!
    const matSandsSide = matNeonSign('sands_side', 160, 96, (x, w, h) => {
      x.fillStyle = '#240618'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#ffd24a'; x.lineWidth = 5; x.strokeRect(3, 3, w - 6, h - 6);
      x.fillStyle = '#ffe066'; x.font = 'bold 26px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('SPOOKY', w / 2, 34); x.fillStyle = '#ff48b0'; x.fillText('SANDS', w / 2, 68);
    });
    for (const side of [-1, 1]) {
      const sf = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.8), matSandsSide);
      sf.rotation.y = side * Math.PI / 2;
      sf.position.set(sx + side * 11.24, 6.55, ZN + 1.25); grp.add(sf);
    }
    // Chasing marquee bulbs along top & bottom edge of Spooky Sands canopy
    addBulbRow(grp, sx - 10.8, sx + 10.8, 8.85, ZN + 2.56, 24, 0);
    addBulbRow(grp, sx - 10.8, sx + 10.8, 4.28, ZN + 2.56, 24, 2);

    // Floating Glowing Neon Ghost-in-a-Bowtie rooftop mascot perched atop Spooky Sands marquee!
    const matNeonGhost = matNeonSign('sands_ghost', 160, 192, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      x.strokeStyle = '#60f4ff'; x.lineWidth = 7; x.fillStyle = 'rgba(225, 242, 255, 0.92)';
      x.beginPath();
      x.arc(80, 68, 44, Math.PI, 0, false);
      x.lineTo(124, 152);
      x.lineTo(106, 138); x.lineTo(92, 156); x.lineTo(80, 138); x.lineTo(68, 156); x.lineTo(54, 138); x.lineTo(36, 152);
      x.closePath(); x.fill(); x.stroke();
      // Eyes & Bond grin
      x.fillStyle = '#180828';
      x.beginPath(); x.ellipse(65, 62, 7, 10, 0, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.ellipse(95, 62, 7, 10, 0, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#ff3898'; x.lineWidth = 5;
      x.beginPath(); x.arc(80, 78, 16, 0.2, Math.PI - 0.2); x.stroke();
      // Neon Golden Bowtie!
      x.fillStyle = '#ffd24a'; x.strokeStyle = '#ff40a0'; x.lineWidth = 3;
      x.beginPath(); x.moveTo(58, 102); x.lineTo(80, 112); x.lineTo(58, 122); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(102, 102); x.lineTo(80, 112); x.lineTo(102, 122); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.arc(80, 112, 6, 0, Math.PI * 2); x.fill();
    }, true);
    matNeonGhost.transparent = true;
    const ghostSign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 6.7), matNeonGhost);
    ghostSign.position.set(sx, 12.6, ZN + 1.8);
    grp.add(ghostSign);
    grp.userData.ghostEmblem = ghostSign;

    // Two Flanking Illuminated Dancing Fountain Pools right along Spooky Sands facade!
    const jetMatC = new THREE.MeshBasicMaterial({ color: 0x78f4ff, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false });
    const jetMatM = new THREE.MeshBasicMaterial({ color: 0xff70d0, transparent: true, opacity: 0.58, blending: THREE.AdditiveBlending, depthWrite: false });
    const jetMatG = new THREE.MeshBasicMaterial({ color: 0xffe478, transparent: true, opacity: 0.58, blending: THREE.AdditiveBlending, depthWrite: false });
    const jetMats = [jetMatC, jetMatM, jetMatG];
    for (const [fx0, fx1] of [[27.4 * T, 33.8 * T], [44.2 * T, 50.6 * T]]) {
      const fcx = (fx0 + fx1) * 0.5, fw = fx1 - fx0;
      const basin = new THREE.Mesh(new THREE.BoxGeometry(fw, 0.42, 0.95), matStone('vg_fnt', '#4c3e5a', '#241a30', '#9a84b0'));
      basin.position.set(fcx, 0.21, ZN + 0.48); grp.add(basin);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(fw - 0.35, 0.68), neonMat(0x28c8f0));
      pool.rotation.x = -Math.PI / 2; pool.position.set(fcx, 0.44, ZN + 0.48); grp.add(pool);
      for (let j = 0; j < 7; j++) {
        const jx = lerp(fx0 + 0.9, fx1 - 0.9, j / 6);
        const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 1.0, 6, 1, true), jetMats[j % 3]);
        jet.geometry.translate(0, 0.5, 0);
        jet.position.set(jx, 0.44, ZN + 0.48);
        grp.add(jet);
        fountains.push({ mesh: jet, baseH: 2.2 + (j === 3 ? 1.8 : 0.6), amp: 1.9, speed: 2.8, phase: j * 0.58 + fx0 * 0.1 });
      }
    }
  }

  // ---------- 5) THE VELVET MIRAGE LOUNGE & CASINO (X = 54..74T, Z = 1..14T) ----------
  {
    const vx = 64.0 * T, vz = 7.5 * T;
    const vmMat = matHotel('velvet', '#121838', ['#58f4ff', '#ff58c8', '#ffe480', '#b880ff'], '#48f0ff');
    const vmTower = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 13.0, 22.5, 14), vmMat);
    vmTower.position.set(vx, H0 + 11.25, vz - 1.2); grp.add(vmTower);
    // Glowing turquoise & magenta mid-century halo rings around the curved tower
    for (const [ry, col] of [[H0 + 16.5, 0xff40b8], [H0 + 22.4, 0x48f4ff]]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(12.2, 0.32, 6, 20), neonMat(col));
      ring.rotation.x = Math.PI / 2; ring.position.set(vx, ry, vz - 1.2); grp.add(ring);
    }
    // Tall Dramatic Vertical Neon Blade Sign reading "VELVET MIRAGE"
    const matBlade = matNeonSign('velvet_blade', 96, 384, (x, w, h) => {
      x.fillStyle = '#140828'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#48f4ff'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6);
      const letters = 'VELVET·MIRAGE'.split('');
      x.font = 'bold 24px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
      letters.forEach((ch, idx) => {
        x.fillStyle = idx < 6 ? '#ff48c0' : idx === 6 ? '#ffe060' : '#48f4ff';
        x.fillText(ch, w / 2, 22 + idx * 28);
      });
    }, true);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.45, 13.8, 3.6), darkMetal);
    blade.position.set(vx - 6.8, 11.4, ZN + 1.85); grp.add(blade);
    for (const sx2 of [-0.26, 0.26]) {
      const bf = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 13.4), matBlade);
      bf.rotation.y = sx2 > 0 ? Math.PI / 2 : -Math.PI / 2;
      bf.position.set(vx - 6.8 + sx2, 11.4, ZN + 1.85); grp.add(bf);
    }
    // Entrance canopy over Velvet Mirage door (X = 63..64T)
    const matVmMarq = matNeonSign('vm_marq', 384, 96, (x, w, h) => {
      x.fillStyle = '#1c062e'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#ff48c0'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6);
      x.fillStyle = '#48f4ff'; x.font = 'bold 34px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('VELVET MIRAGE', w / 2, 38);
      x.fillStyle = '#ffe066'; x.font = 'bold 17px monospace';
      x.fillText('COCKTAILS · LOUNGE · SLOTS · BACKROOM', w / 2, 74);
    });
    const vmCan = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.9, 1.4), darkMetal);
    vmCan.position.set(vx, 5.85, ZN + 0.7); grp.add(vmCan);
    const vmFace = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 2.6), matVmMarq);
    vmFace.position.set(vx, 5.85, ZN + 1.43); grp.add(vmFace);
    // Spinning Neon Martini Glass on the right corner of Velvet Mirage canopy!
    const glass = new THREE.Group();
    glass.position.set(vx + 6.6, 8.6, ZN + 1.2);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 6), neonMat(0x48f4ff));
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.14, 10), neonMat(0x48f4ff)); foot.position.y = -1.1;
    const bowl = new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.85, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xff48c0, side: THREE.DoubleSide }));
    bowl.rotation.x = Math.PI; bowl.position.y = 1.9;
    const olive = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 6), neonMat(0x50ff80)); olive.position.set(0.35, 2.25, 0);
    const pick = mkBeam([-0.2, 1.5, 0], [0.85, 3.0, 0], 0.06, neonMat(0xffe060));
    glass.add(stem, foot, bowl, olive, pick);
    grp.add(glass);
    spinners.push({ obj: glass, axis: 'y', speed: 1.25 });
  }

  // ---------- 6) PARIS NEVADA — 48m MINI-EIFFEL TOWER & WAVING NEON COWBOY (X = 76..98T, Z = 1..14T) ----------
  {
    const ex = 88.5 * T, ez = 7.2 * T;
    // 4 Sweeping Tapered Lattice Legs + 2 Illuminated Observation Decks + Beacon Spire
    const levels = [
      [0, 10.5],
      [12, 6.2],
      [23, 3.3],
      [35, 1.35],
      [44, 0.45],
    ];
    for (let lv = 0; lv < levels.length - 1; lv++) {
      const [y0, r0] = levels[lv], [y1, r1] = levels[lv + 1];
      const rad = 0.42 - lv * 0.07;
      for (const [sx2, sz2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        grp.add(mkBeam([ex + sx2 * r0, H0 + y0, ez + sz2 * r0], [ex + sx2 * r1, H0 + y1, ez + sz2 * r1], rad, eiffelMat));
        // Golden champagne neon edge light tracing every Eiffel Tower leg!
        grp.add(mkBeam([ex + sx2 * (r0 + 0.16), H0 + y0, ez + sz2 * (r0 + 0.16)], [ex + sx2 * (r1 + 0.12), H0 + y1, ez + sz2 * (r1 + 0.12)], 0.09, neonMat(0xffe278)));
      }
      // X cross-bracing on all 4 faces
      const pts0 = [[-r0, -r0], [r0, -r0], [r0, r0], [-r0, r0]];
      const pts1 = [[-r1, -r1], [r1, -r1], [r1, r1], [-r1, r1]];
      for (let f = 0; f < 4; f++) {
        const a0 = pts0[f], b0 = pts0[(f + 1) & 3], a1 = pts1[f], b1 = pts1[(f + 1) & 3];
        grp.add(mkBeam([ex + a0[0], H0 + y0, ez + a0[1]], [ex + b1[0], H0 + y1, ez + b1[1]], 0.14, eiffelMat));
        grp.add(mkBeam([ex + b0[0], H0 + y0, ez + b0[1]], [ex + a1[0], H0 + y1, ez + a1[1]], 0.14, eiffelMat));
      }
    }
    for (const [dy, dw] of [[12, 13.8], [23, 8.2], [35, 4.0]]) {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.9, dw), goldMetal);
      deck.position.set(ex, H0 + dy, ez); grp.add(deck);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(dw + 0.35, 0.25, dw + 0.35), neonMat(0xffe878));
      trim.position.set(ex, H0 + dy + 0.5, ez); grp.add(trim);
    }
    const eifSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.36, 7.5, 6), goldMetal);
    eifSpire.position.set(ex, H0 + 47.5, ez); grp.add(eifSpire);
    const eifTip = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), neonMat(0xff3048));
    eifTip.position.set(ex, H0 + 51.5, ez); grp.add(eifTip);

    // GIANT ANIMATED WAVING NEON COWBOY ("VEGAS VIC") facing down the Strip!
    const cx = 81.5 * T, cz = ZN + 0.55;
    const cowboy = new THREE.Group();
    cowboy.position.set(cx, 5.2, cz);
    const backing = new THREE.Mesh(new THREE.BoxGeometry(8.2, 12.0, 0.5), darkMetal);
    backing.position.set(0, 5.8, -0.35); cowboy.add(backing);
    const matCowboyBody = matNeonSign('vegas_vic', 192, 256, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      // Neon Stetson hat!
      x.fillStyle = '#ffe058'; x.strokeStyle = '#ff6820'; x.lineWidth = 5;
      x.beginPath(); x.ellipse(96, 52, 68, 16, 0, 0, Math.PI * 2); x.fill(); x.stroke();
      x.beginPath(); x.roundRect(56, 16, 80, 38, 14); x.fill(); x.stroke();
      // Face + grin
      x.fillStyle = '#ffd2a8'; x.beginPath(); x.arc(96, 86, 30, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#ff9040'; x.lineWidth = 4; x.stroke();
      x.fillStyle = '#180c1c'; x.beginPath(); x.arc(84, 82, 4, 0, Math.PI * 2); x.arc(108, 82, 4, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#ff2848'; x.lineWidth = 4; x.beginPath(); x.arc(96, 92, 14, 0.15, Math.PI - 0.15); x.stroke();
      // Red neon neckerchief
      x.fillStyle = '#ff2848'; x.beginPath(); x.moveTo(64, 114); x.lineTo(128, 114); x.lineTo(96, 146); x.closePath(); x.fill();
      // Electric turquoise western shirt + gold piping
      x.fillStyle = '#28d8f0'; x.strokeStyle = '#ffe058'; x.lineWidth = 5;
      x.fillRect(54, 124, 84, 116); x.strokeRect(54, 124, 84, 116);
      x.fillStyle = '#ff40a8'; x.fillRect(92, 134, 8, 96);
    }, true);
    matCowboyBody.transparent = true;
    const cbPlane = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 10.6), matCowboyBody);
    cbPlane.position.set(0, 6.1, 0.05); cowboy.add(cbPlane);
    // Articulated Waving Neon Arm (pivots at shoulder!)
    const armPivot = new THREE.Group();
    armPivot.position.set(3.1, 6.0, 0.22);
    const armBeam = mkBeam([0, 0, 0], [2.4, 2.3, 0], 0.38, neonMat(0x40f4ff));
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), neonMat(0xffe060));
    hand.position.set(2.55, 2.45, 0);
    armPivot.add(armBeam, hand);
    cowboy.add(armPivot);
    grp.userData.cowboyArm = armPivot;
    // Neon Speech Bubble: "HOWDY, STRANGER!"
    const matHowdy = matNeonSign('vic_howdy', 256, 72, (x, w, h) => {
      x.fillStyle = '#180828'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#ffe058'; x.lineWidth = 5; x.strokeRect(3, 3, w - 6, h - 6);
      x.fillStyle = '#ff48b0'; x.font = 'bold 26px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('HOWDY, PARTNER!', w / 2, 26);
      x.fillStyle = '#58f4ff'; x.font = 'bold 16px monospace';
      x.fillText('PARIS NEVADA · EST. 1999', w / 2, 54);
    });
    const howdy = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 2.5), matHowdy);
    howdy.position.set(4.5, 11.4, 0.22); cowboy.add(howdy);
    grp.add(cowboy);
  }

  // ---------- 7) THE CHAPEL OF LOVE (Southwest: X = 4..22T, Z = 27..39T) ----------
  {
    const cx = 13.0 * T, cz = 32.5 * T;
    const chapWall = matSteel('vg_chap_w', '#eadcf0', '#b898c8', '#ffffff');
    // Pitched white chapel roof + neon steeple + pulsing crimson heart!
    const roof = new THREE.Mesh(new THREE.ConeGeometry(13.0, 5.2, 4), chapWall);
    roof.rotation.y = Math.PI / 4; roof.position.set(cx, H0 + 2.6, cz); grp.add(roof);
    const stBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 6.0, 4.2), chapWall);
    stBase.position.set(cx, H0 + 6.5, cz - 2.0); grp.add(stBase);
    const stSpire = new THREE.Mesh(new THREE.ConeGeometry(2.8, 7.2, 4), neonMat(0xff80c8));
    stSpire.rotation.y = Math.PI / 4; stSpire.position.set(cx, H0 + 13.1, cz - 2.0); grp.add(stSpire);
    // Giant Glowing Pulsing Neon Heart perched above the entrance!
    const matHeart = matNeonSign('chap_heart', 128, 128, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      x.fillStyle = '#ff2868'; x.strokeStyle = '#ffd0e8'; x.lineWidth = 6;
      x.beginPath();
      x.moveTo(64, 110);
      x.bezierCurveTo(14, 78, 10, 32, 36, 22);
      x.bezierCurveTo(52, 16, 62, 30, 64, 38);
      x.bezierCurveTo(66, 30, 76, 16, 92, 22);
      x.bezierCurveTo(118, 32, 114, 78, 64, 110);
      x.closePath(); x.fill(); x.stroke();
    }, true);
    matHeart.transparent = true;
    const heart = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), matHeart);
    heart.position.set(cx, 10.6, ZS - 0.8); grp.add(heart);
    grp.userData.heart = heart;

    // Chapel Marquee Canopy facing North onto the Strip!
    const matChapMarq = matNeonSign('chap_marq', 384, 96, (x, w, h) => {
      x.fillStyle = '#280820'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#ff60b0'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6);
      x.fillStyle = '#ffe8f8'; x.font = 'bold 34px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('♥ CHAPEL OF LOVE ♥', w / 2, 38);
      x.fillStyle = '#ffe066'; x.font = 'bold 16px monospace';
      x.fillText('24HR DRIVE-THRU WEDDINGS · ELVIS INCLUDED', w / 2, 74);
    });
    const cCan = new THREE.Mesh(new THREE.BoxGeometry(11.4, 2.8, 1.3), darkMetal);
    cCan.position.set(cx, 5.8, ZS - 0.65); grp.add(cCan);
    const cFace = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 2.5), matChapMarq);
    cFace.rotation.y = Math.PI; cFace.position.set(cx, 5.8, ZS - 1.34); grp.add(cFace);
    addBulbRow(grp, cx - 5.2, cx + 5.2, 7.3, ZS - 1.35, 12, 1);
  }

  // ---------- 8) LUCKY PAWN (South-West-Center: X = 26..40T, Z = 27..36T) ----------
  {
    const lx = 33.0 * T;
    const matPawn = matNeonSign('lucky_pawn', 384, 96, (x, w, h) => {
      x.fillStyle = '#082014'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#40ff88'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6);
      x.fillStyle = '#ffe058'; x.font = 'bold 40px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('$ LUCKY PAWN $', w / 2, 38);
      x.fillStyle = '#48ff98'; x.font = 'bold 16px monospace';
      x.fillText('GUNS · GOLD · AUGS · NO QUESTIONS', w / 2, 76);
    }, true);
    const pSign = new THREE.Mesh(new THREE.PlaneGeometry(13.0, 3.4), matPawn);
    pSign.rotation.y = Math.PI; pSign.position.set(lx, 6.4, ZS - 0.45); grp.add(pSign);
    // 3 Iconic Glowing Golden Pawnbroker Spheres hanging near the door (X = 36.5T)
    const pOrbMat = neonMat(0xffd24a);
    for (const [ox, oy] of [[36.5 * T - 0.55, 4.9], [36.5 * T + 0.55, 4.9], [36.5 * T, 4.1]]) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 8), pOrbMat);
      orb.position.set(ox, oy, ZS - 0.9); grp.add(orb);
    }
  }

  // ---------- 9) THE STARDUST MOTEL (South-Center: X = 44..68T, Z = 27..39T) ----------
  {
    const mx = 56.0 * T, mz = 33.0 * T;
    const motelMat = matHotel('motel', '#1a2038', ['#ff88c0', '#58f4ff', '#ffe484', '#ffaa60'], '#48f0ff');
    // Retro 2nd-story motel upper wing!
    const upper = new THREE.Mesh(new THREE.BoxGeometry(56.0, 6.2, 26.0), motelMat);
    upper.position.set(mx, H0 + 3.1, mz); grp.add(upper);
    const balcNeon = new THREE.Mesh(new THREE.BoxGeometry(56.4, 0.24, 0.24), neonMat(0xff48b0));
    balcNeon.position.set(mx, H0 + 6.3, ZS - 0.15); grp.add(balcNeon);

    // Iconic 20m Atomic-Age Googie Starburst Pylon Sign rising beside the Stardust entrance!
    const pyX = mx + 7.2, pyZ = ZS - 1.1;
    grp.add(mkBeam([pyX - 0.6, 4.2, pyZ], [pyX - 1.2, 19.5, pyZ], 0.32, chromeMat));
    grp.add(mkBeam([pyX + 0.6, 4.2, pyZ], [pyX + 1.2, 19.5, pyZ], 0.32, goldMetal));
    const matStardust = matNeonSign('stardust_pyl', 256, 160, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#180c3a'); g.addColorStop(1, '#3c0a32');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#48f4ff'; x.lineWidth = 7; x.strokeRect(4, 4, w - 8, h - 8);
      x.fillStyle = '#ffe058'; x.font = 'bold 38px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('STARDUST', w / 2, 48);
      x.fillStyle = '#ff48b8'; x.font = 'bold 32px monospace';
      x.fillText('M O T E L', w / 2, 92);
      x.fillStyle = '#58f4ff'; x.font = 'bold 16px monospace';
      x.fillText('COLOR TV · CURFEW RATES', w / 2, 134);
    }, false);
    const sdBoardN = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 6.4), matStardust);
    sdBoardN.rotation.y = Math.PI; sdBoardN.position.set(pyX, 13.8, pyZ - 0.36); grp.add(sdBoardN);
    const sdBoardS = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 6.4), matStardust);
    sdBoardS.position.set(pyX, 13.8, pyZ + 0.36); grp.add(sdBoardS);
    // Flickering classic crimson neon "VACANCY" sub-sign (back-to-back readable both ways!)
    const vacMat = matNeonSign('sd_vacancy', 192, 48, (x, w, h) => {
      x.fillStyle = '#18040e'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#ff3060'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4);
      x.fillStyle = '#ff4070'; x.font = 'bold 30px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('★ VACANCY ★', w / 2, 26);
    }, false);
    const vacPlaneN = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6), vacMat);
    vacPlaneN.rotation.y = Math.PI; vacPlaneN.position.set(pyX, 9.4, pyZ - 0.38); grp.add(vacPlaneN);
    const vacPlaneS = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6), vacMat);
    vacPlaneS.position.set(pyX, 9.4, pyZ + 0.38); grp.add(vacPlaneS);
    grp.userData.vacancyMat = vacMat;
    // Spinning Atomic Sputnik Starbursts crowning the Stardust Pylon!
    for (const [sx2, sy2, r2, col2] of [[-2.6, 18.8, 1.5, 0xffe060], [0.4, 20.6, 2.2, 0x48f4ff], [3.0, 18.4, 1.4, 0xff48b8]]) {
      const sp = new THREE.Group();
      sp.position.set(pyX + sx2, sy2, pyZ);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const r = new THREE.Mesh(new THREE.ConeGeometry(0.12, r2, 4), neonMat(col2));
        r.position.set(Math.cos(a) * r2 * 0.45, Math.sin(a) * r2 * 0.45, 0);
        r.rotation.z = a - Math.PI / 2;
        sp.add(r);
      }
      grp.add(sp);
      spinners.push({ obj: sp, axis: 'z', speed: 1.1 + r2 * 0.2 });
    }
    // Entrance canopy over Stardust Motel door (X = 55..56T)
    const sdCan = new THREE.Mesh(new THREE.BoxGeometry(10.0, 1.8, 1.4), darkMetal);
    sdCan.position.set(mx, 5.2, ZS - 0.7); grp.add(sdCan);
    addBulbRow(grp, mx - 4.6, mx + 4.6, 6.2, ZS - 1.42, 12, 3);
  }

  // ---------- 10) MALLJESTIC GRAND TOWER + LIVE ANIMATED JUMBOTRON + DANCING FOUNTAINS (X = 72..98T, Z = 27..39T) ----------
  {
    const gx = 85.0 * T, gz = 33.2 * T;
    const mjMat = matHotel('mjgrand', '#100c1e', ['#ffd24a', '#ff4870', '#58e8ff', '#fff0b0'], '#ffd24a');
    const mjTower = new THREE.Mesh(new THREE.BoxGeometry(58.0, 29.0, 22.0), mjMat);
    mjTower.position.set(gx, H0 + 14.5, gz + 1.5); grp.add(mjTower);
    const mjCrown = new THREE.Mesh(new THREE.BoxGeometry(58.6, 0.75, 22.6), neonMat(0xffd24a));
    mjCrown.position.set(gx, H0 + 29.2, gz + 1.5); grp.add(mjCrown);
    const mjRed = new THREE.Mesh(new THREE.BoxGeometry(58.6, 0.45, 22.6), neonMat(0xff2848));
    mjRed.position.set(gx, H0 + 27.6, gz + 1.5); grp.add(mjRed);

    // LIVE ANIMATED VEGAS JUMBOTRON BILLBOARD facing North across the Strip!
    const jc = mkCv(512, 208), jx = jc.getContext('2d');
    const jTex = new THREE.CanvasTexture(jc);
    jTex.magFilter = THREE.LinearFilter; jTex.minFilter = THREE.LinearMipmapLinearFilter;
    jTex.colorSpace = THREE.SRGBColorSpace;
    const slides = [
      ['MALLJESTIC CURFEW PROTOCOL 7', 'REMAIN INDOORS WITH YOUR COMPANION', 'THE HOUSE ALWAYS WINS  ·  MALLJESTIC IS THE HOUSE', '#1c0618', '#ff3868', '#ffe066'],
      ['THE SPOOKY SANDS PRESENTS', 'SPOOKY GHOST — LIVE AT 11:00', 'DIAMONDS ARE FOREVER (SPOOKY VERSION) · NO COVER', '#1a0834', '#ffe060', '#58f4ff'],
      ['THE VELVET MIRAGE LOUNGE', 'COCKTAILS · HIGH-ROLLER SLOTS · MUSIC', 'OPEN RIGHT ACROSS THE BOULEVARD — ASK FOR LOLA', '#0a1c38', '#48f4ff', '#ff58c8'],
      ['STARDUST MOTEL — VACANCY!', 'CURFEW RATES · COLOR TV · ICE MACHINE', 'ANNUAL ELVIS IMPERSONATOR CONVENTION IN ROOM 102', '#260a24', '#ff58b8', '#ffe478'],
    ];
    const drawJumbo = (t = 0) => {
      const idx = Math.floor(t / 4.2) % slides.length;
      const [h1, h2, sub, bg, c1, c2] = slides[idx];
      jx.fillStyle = bg; jx.fillRect(0, 0, 512, 208);
      jx.strokeStyle = c1; jx.lineWidth = 8; jx.strokeRect(4, 4, 504, 200);
      jx.strokeStyle = c2; jx.lineWidth = 3; jx.strokeRect(12, 12, 488, 184);
      jx.textAlign = 'center'; jx.textBaseline = 'middle';
      jx.fillStyle = c2; jx.font = 'bold 24px monospace'; jx.fillText(h1, 256, 46);
      jx.fillStyle = '#ffffff'; jx.font = 'bold 26px monospace'; jx.fillText(h2, 256, 98);
      jx.fillStyle = c1; jx.font = 'bold 17px monospace'; jx.fillText(sub, 256, 144);
      // Live scrolling bottom Vegas ticker bar
      jx.fillStyle = '#080412'; jx.fillRect(16, 166, 480, 26);
      jx.save(); jx.beginPath(); jx.rect(18, 166, 476, 26); jx.clip();
      const tickStr = '  ★ LAS VEGAS STRIP LIVE ★  JACKPOT: P$99,999  ★  PYRAMID MUSEUM CLOSED FOR CURFEW  ★  LUCKY PAWN OPEN 24/7  ★  ';
      const off = (t * 68) % 960;
      jx.fillStyle = '#ffe066'; jx.font = 'bold 16px monospace'; jx.textAlign = 'left';
      jx.fillText(tickStr + tickStr, 20 - off, 180);
      jx.restore();
      // Subtle LED scanlines
      jx.fillStyle = 'rgba(0,0,0,0.18)';
      for (let y = 0; y < 208; y += 4) jx.fillRect(0, y, 512, 1);
      jTex.needsUpdate = true;
    };
    drawJumbo(0);
    const jFrame = new THREE.Mesh(new THREE.BoxGeometry(24.0, 9.6, 0.9), darkMetal);
    jFrame.position.set(gx, 11.4, ZS - 0.55); grp.add(jFrame);
    const jScreen = new THREE.Mesh(new THREE.PlaneGeometry(23.0, 8.8), new THREE.MeshBasicMaterial({ map: jTex }));
    jScreen.rotation.y = Math.PI; jScreen.position.set(gx, 11.4, ZS - 1.04); grp.add(jScreen);
    grp.userData.jumbotron = { draw: drawJumbo, lastT: -1 };

    // Grand Bellagio-Style Dancing Fountain Terrace along the Malljestic Grand curb (X = 74..96T)!
    const basin2 = new THREE.Mesh(new THREE.BoxGeometry(22.0 * T, 0.45, 0.98), matStone('vg_fnt2', '#4c3e5a', '#241a30', '#9a84b0'));
    basin2.position.set(gx, 0.22, ZS - 0.5); grp.add(basin2);
    const pool2 = new THREE.Mesh(new THREE.PlaneGeometry(21.6 * T, 0.72), neonMat(0x38d8ff));
    pool2.rotation.x = -Math.PI / 2; pool2.position.set(gx, 0.46, ZS - 0.5); grp.add(pool2);
    const jColors = [0x68f4ff, 0xff60c8, 0xffe470];
    const jMats2 = jColors.map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false }));
    for (let j = 0; j < 18; j++) {
      const jx2 = lerp(74.6 * T, 95.4 * T, j / 17);
      const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.32, 1.0, 6, 1, true), jMats2[j % 3]);
      jet.geometry.translate(0, 0.5, 0);
      jet.position.set(jx2, 0.46, ZS - 0.5);
      grp.add(jet);
      const centerBoost = Math.sin((j / 17) * Math.PI) * 3.4;
      fountains.push({ mesh: jet, baseH: 2.4 + centerBoost, amp: 2.3 + centerBoost * 0.45, speed: 2.5, phase: j * 0.42 });
    }
  }

  // ---------- 11) ILLUMINATED VEGAS PALM TREES ALONG BOTH STRIP CURBS ----------
  const trunkMat = matWood('vg_palm_tr', '#6e4e32', '#3a2414', '#98724e');
  const frondMat = pMat('vg_palm_fr', 64, 32, (x, w, h) => {
    x.fillStyle = '#1e6e36'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#38a856'; x.fillRect(0, 12, w, 8);
    for (let i = 4; i < w; i += 6) { x.fillStyle = '#124622'; x.fillRect(i, 0, 2, h); }
  }, { side: THREE.DoubleSide, emissive: 0x0a2218 });
  const addPalm = (tx, zPos, uplightCol) => {
    const p = new THREE.Group();
    p.position.set(tx * T, 0, zPos);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 5.8, 7), trunkMat);
    tr.position.y = 2.9; p.add(tr);
    // Warm neon uplight ring at palm base
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.14, 8), neonMat(uplightCol));
    ring.position.y = 0.08; p.add(ring);
    // 7 arched palm fronds radiating from crown (high above player's head at Y = 5.8m)
    for (let f = 0; f < 7; f++) {
      const a = (f / 7) * Math.PI * 2;
      const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 2.45), frondMat);
      fr.position.set(Math.cos(a) * 1.15, 5.75, Math.sin(a) * 1.15);
      fr.rotation.order = 'YXZ';
      fr.rotation.y = -a + Math.PI / 2;
      fr.rotation.x = 1.12;
      p.add(fr);
    }
    grp.add(p);
  };
  const northPalms = [3.2, 9.5, 17.5, 22.5, 27.1, 50.9, 55.2, 60.5, 67.6, 72.5, 77.5, 86.5, 91.5, 96.5];
  northPalms.forEach((px2, i) => addPalm(px2, ZN + 0.36, i & 1 ? 0x48f4ff : 0xff58c0));
  const southPalms = [5.2, 17.8, 21.0, 27.2, 32.5, 39.2, 45.5, 50.5, 61.5, 66.0, 73.1, 96.4];
  southPalms.forEach((px2, i) => addPalm(px2, ZS - 0.36, i & 1 ? 0xffe060 : 0x48f4ff));

  // ---------- 12) SWEEPING CASINO SKY SEARCHLIGHTS ----------
  const searchMat = new THREE.MeshBasicMaterial({
    color: 0xffe8a0, transparent: true, opacity: 0.13,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const searchMatM = new THREE.MeshBasicMaterial({
    color: 0xff70d8, transparent: true, opacity: 0.12,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const searchGeo = new THREE.ConeGeometry(7.2, 110, 10, 1, true);
  searchGeo.translate(0, 55, 0);
  const searchSpots = [
    [28.5 * T, H0 + 21.0, 9.0 * T, 0.35, 0.38, 0.55, 0.0, searchMat],
    [49.5 * T, H0 + 21.0, 9.0 * T, -0.35, 0.38, 0.62, 1.8, searchMatM],
    [64.0 * T, H0 + 22.5, 7.5 * T, 0.15, 0.42, 0.48, 3.1, searchMat],
    [85.0 * T, H0 + 29.0, 33.2 * T, -0.25, 0.36, 0.58, 0.9, searchMatM],
    [13.0 * T, H0 + 5.0, 32.5 * T, 0.2, 0.34, 0.52, 2.4, searchMat],
  ];
  for (const [lx, ly, lz, baseYaw, sweep, speed, phase, smat] of searchSpots) {
    const pivot = new THREE.Group();
    pivot.position.set(lx, ly, lz);
    const cone = new THREE.Mesh(searchGeo, smat);
    cone.rotation.z = 0.28;
    pivot.add(cone);
    grp.add(pivot);
    searchlights.push({ pivot, baseYaw, sweep, speed, phase });
  }

  // ---------- 13) COLORED VEGAS STRIP NEON ATMOSPHERE LIGHTS (auto-disposed on map exit!) ----------
  const stripLights = [
    [13 * T, 9.5, 18.5 * T, 0xffe070, 90, 52],  // Pyramid Gold
    [39 * T, 10.5, 19.5 * T, 0xff58b8, 125, 62], // Spooky Sands Magenta
    [64 * T, 9.5, 19.0 * T, 0x48f0ff, 110, 56], // Velvet Mirage Cyan
    [84 * T, 10.5, 20.5 * T, 0xffb848, 120, 62], // Paris / Jumbotron Amber
    [56 * T, 9.0, 23.5 * T, 0xff50a0, 95, 52],  // Stardust Motel Pink
    [13 * T, 8.5, 23.5 * T, 0xff80c8, 85, 48],  // Chapel of Love Rose
  ];
  for (const [lx, ly, lz, col, inten, dist] of stripLights) {
    const pl = new THREE.PointLight(col, inten, dist, 1.35);
    pl.position.set(lx, ly, lz);
    grp.add(pl);
  }

  grp.userData.anim = 'vegas';
  grp.userData.bulbGroups = bulbGroups;
  grp.userData.fountains = fountains;
  grp.userData.searchlights = searchlights;
  grp.userData.spinners = spinners;
  return grp;
}

// =========================================================================
// 5. PER-FRAME ANIMATIONS FOR 3D PROPS, FIXTURES & MAP SETPIECES
// =========================================================================
export function tickAnimated3D(grp, t) {
  const ud = grp.userData;
  if (!ud || !ud.anim) return;
  if (ud.anim === 'spin' && ud.spinObj) {
    ud.spinObj.rotation.y = t * 1.6;
    ud.spinObj.position.y = (ud.spinBaseY ?? (ud.spinBaseY = ud.spinObj.position.y)) + Math.sin(t * 2.8) * 0.04;
  } else if (ud.anim === 'torch' && ud.torch) {
    ud.torch.scale.set(1 + Math.sin(t * 14) * 0.12, 1 + Math.cos(t * 17) * 0.18, 1 + Math.sin(t * 12) * 0.12);
  } else if (ud.anim === 'beacon' && ud.ledMat) {
    ud.ledMat.color.setHex(((t * 2.4) | 0) & 1 ? 0xff2838 : 0x581018);
  } else if (ud.anim === 'ass' && ud.rimM) {
    ud.rimM.color.setHex(((t * 3) | 0) & 1 ? 0x58ffa8 : 0x30c888);
  } else if (ud.anim === 'helios' && ud.ring) {
    ud.ring.position.y = 1.25 + Math.sin(t * 2.0) * 0.72;
  } else if (ud.anim === 'blimp') {
    if (ud.strobeMat) ud.strobeMat.color.setHex(((t * 1.9) | 0) & 1 ? 0xff2838 : 0x3a0810);
    if (ud.propsSpin) {
      for (const p of ud.propsSpin) {
        if (p.idle) p.rotor.rotation.x = t * 0.35; // gentle hangar draft windmilling on intact engines!
      }
    }
    if (ud.sideSign && Math.abs(t - ud.lastSignDraw) >= 0.08) {
      ud.lastSignDraw = t;
      ud.sideSign.draw(t);
    }
  } else if (ud.anim === 'vegas') {
    const chase = Math.floor(t * 6.5) & 3;
    if (ud.bulbGroups) {
      for (const bg of ud.bulbGroups) {
        bg.mat.color.setHex(((bg.phase + chase) & 3) < 2 ? bg.onCol : bg.offCol);
      }
    }
    if (ud.fountains) {
      for (const f of ud.fountains) {
        const w = 0.5 + 0.5 * Math.sin(t * f.speed + f.phase);
        const w2 = 0.5 + 0.5 * Math.sin(t * 0.75 + f.phase * 0.5);
        const h = Math.max(0.6, f.baseH + (w * 0.65 + w2 * 0.35) * f.amp);
        f.mesh.scale.set(1 + w * 0.25, h, 1 + w * 0.25);
      }
    }
    if (ud.searchlights) {
      for (const s of ud.searchlights) {
        s.pivot.rotation.y = s.baseYaw + Math.sin(t * s.speed + s.phase) * 0.9;
        s.pivot.rotation.x = Math.cos(t * s.speed * 0.7 + s.phase) * s.sweep;
      }
    }
    if (ud.spinners) {
      for (const sp of ud.spinners) sp.obj.rotation[sp.axis] = t * sp.speed;
    }
    if (ud.cowboyArm) {
      ud.cowboyArm.rotation.z = Math.sin(t * 3.2) * 0.32;
    }
    if (ud.ghostEmblem) {
      ud.ghostEmblem.position.y = 12.6 + Math.sin(t * 2.4) * 0.42;
    }
    if (ud.heart) {
      const s = 1 + Math.sin(t * 4.2) * 0.08;
      ud.heart.scale.set(s, s, 1);
    }
    if (ud.skybeam) {
      ud.skybeam.opacity = 0.20 + 0.07 * Math.sin(t * 1.8);
    }
    if (ud.vacancyMat) {
      const buzz = Math.sin(t * 19) * Math.sin(t * 3.7);
      ud.vacancyMat.color.setHex(buzz > -0.78 ? 0xffffff : 0x552233);
    }
    if (ud.jumbotron && Math.abs(t - ud.jumbotron.lastT) >= 0.1) {
      ud.jumbotron.lastT = t;
      ud.jumbotron.draw(t);
    }
  }
}
