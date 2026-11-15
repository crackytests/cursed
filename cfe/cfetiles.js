'use strict';
// ================= CHROME FORCE EXTENDED -- tiles and map sprites with depth =================
// The first cart's tiles were flat texture. Shining Force's are lit from the top left: every stone has a lit edge and a
// shaded edge, trees are round and cast shadows, roofs rise above the walls. This file repaints every terrain code that
// way (4-5 tone ramps, dithered, 9-bit colour), adds roofs, cast shadows and props, and shades the map sprites.
// It replaces tileAtMap and drawUnit from cfeart.js (later declarations win); call sites stay the same.

// ---------- colour helpers (RGB triples; out to the cart's 9-bit colour) ----------
const C3 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const lit = (c, k) => k >= 0 ? c.map(v => v + (255 - v) * k) : c.map(v => v * (1 + k));
const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const toRGB = c => rgb(c[0], c[1], c[2]);

// ---------- the look of each land (base colours; every tile builds its ramps from these) ----------
const LANDS = {
  waste: { g: '#7a3e22', g2: '#9a5430', tuft: '#7a8a34', road: '#a08c74', wall: '#c8aa80', roof: '#c4562e', water: '#4e9a3a', cliff: '#8c4a2c', metal: '#5e5e6c', wood: '#7a4e2c', leaf: '#6e7a2e', flower: '#ffd84a' },
  glass: { g: '#2c6e64', g2: '#46968a', tuft: '#78dcbe', road: '#aac0b4', wall: '#7ab4a0', roof: '#226e86', water: '#3cc8dc', cliff: '#2c5a5a', metal: '#7ab4b4', wood: '#5a6e64', leaf: '#4ab4a0', flower: '#dcfff4' },
  ash: { g: '#6e6c72', g2: '#88868c', tuft: '#5e6070', road: '#545060', wall: '#968c80', roof: '#46547a', water: '#3c3250', cliff: '#5a5862', metal: '#6e6e7c', wood: '#64544a', leaf: '#5a5e6a', flower: '#ff7a7a' },
  iron: { g: '#5a2824', g2: '#70362c', tuft: '#5a3e28', road: '#4a4248', wall: '#605c66', roof: '#8c1e1e', water: '#a02a1e', cliff: '#462828', metal: '#505060', wood: '#503228', leaf: '#3a3a2a', flower: '#ff7a28' },
  grid: { g: '#469646', g2: '#60b054', tuft: '#327a3c', road: '#d6d6cc', wall: '#ececE2', roof: '#3c6ebe', water: '#4696e6', cliff: '#6e8278', metal: '#a0aab4', wood: '#966e46', leaf: '#3c9640', flower: '#ffffff' },
  flesh: { g: '#965070', g2: '#b06886', tuft: '#d296aa', road: '#e2d2be', wall: '#e8d6c8', roof: '#b43278', water: '#dc5aaa', cliff: '#783c5a', metal: '#96788c', wood: '#8c5a5a', leaf: '#c86e96', flower: '#ffe6f4' },
  void: { g: '#3c2860', g2: '#50387c', tuft: '#6e50aa', road: '#6e5a96', wall: '#786eaa', roof: '#46287a', water: '#281e5a', cliff: '#322450', metal: '#786ea0', wood: '#5a466e', leaf: '#8a64c8', flower: '#ff8cff' },
};
const LANDC = {}; for (const k in LANDS) { LANDC[k] = {}; for (const c in LANDS[k]) LANDC[k][c] = C3(LANDS[k][c]); }
const INSIDE = { floor: C3('#8c5a32'), wall: C3('#b49a7a'), trim: C3('#5a3a22'), rug: C3('#8c2a3a') };

// ---------- painting a 16x16 tile in true colour, then indexing it ----------
function paintTile(fn) {
  const px = new Array(256).fill(null);
  fn((x, y, c) => { if (x >= 0 && y >= 0 && x < 16 && y < 16) px[y * 16 + x] = c; }, (x, y) => px[y * 16 + x]);
  const P = [0], idx = new Map(), s = { w: 16, h: 16, d: new Uint8Array(256) };
  for (let i = 0; i < 256; i++) { const c = px[i]; if (!c) continue; const v = toRGB(c); let k = idx.get(v); if (k === undefined) { k = P.length; P.push(v); idx.set(v, k); } s.d[i] = k; }
  return { s, P };
}
const nz = (x, y, s) => hsh(x, y, s);
// soft two-tone ground with dithered blobs and specks; (X, Y) are world pixels so it flows across tiles
function groundAt(L, X, Y, a = L.g, b = L.g2) {
  const blob = Math.sin(X * .19 + Math.sin(Y * .13) * 2.2) + Math.sin(Y * .23 + Math.sin(X * .11) * 2), v = nz(X, Y, 1);
  let c = blob > .9 ? b : blob > .55 && ((X + Y) & 1) ? b : a;
  if (v < .05) c = lit(c, -.28); else if (v > .965) c = lit(c, .2);
  return c;
}
const ball = (P, cx, cy, r, base, k = 1) => { // a lit sphere: light from the top left, a dark rim bottom right
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const dx = (x + .5 - cx) / r, dy = (y + .5 - cy) / r, d = dx * dx + dy * dy; if (d > 1) continue;
    const l = -(dx * .7 + dy * .7) * .5 + (1 - d) * .15 - (d > .72 ? .22 : 0), t = l > .25 ? .3 : l > .05 ? .12 : l > -.18 ? 0 : l > -.36 ? -.25 : -.45;
    P(x, y, lit(base, t * k + ((x + y) & 1 && Math.abs(l - .05) < .06 ? .06 : 0)));
  }
};
const shadowE = (P, G, cx, cy, rx, ry, k = .32) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry; if (dx * dx + dy * dy <= 1) { const c = G(x, y); if (c) P(x, y, lit(c, -k)); } } };

const WALLISH = c => c === '#' || c === 'w' || c === 'd';
const ROADISH = c => c === '=' || c === 'd' || c === '^' || c === 'b' || c === 'u';

function paintCode(code, L, tx, ty, nb, ph, inside) {
  const X0 = tx * 16, Y0 = ty * 16, v = nz(tx, ty, 7);
  return paintTile((P, G) => {
    const ground = () => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P(x, y, groundAt(L, X0 + x, Y0 + y)); };
    const pebble = (x, y, c) => { P(x, y, lit(c, .25)); P(x + 1, y, c); P(x, y + 1, c); P(x + 1, y + 1, lit(c, -.35)); };
    switch (code) {
      case '.': case 'c': ground(); if (v < .35) pebble(3 + (v * 20 | 0) % 9, 4 + (v * 37 | 0) % 8, lit(L.road, -.1)); break;
      case ',': ground(); for (let k = 0; k < 6; k++) { const x = 1 + (nz(tx * 7 + k, ty, 3) * 13 | 0), y = 4 + (nz(tx, ty * 7 + k, 3) * 10 | 0);
        P(x, y + 2, lit(L.tuft, -.35)); P(x, y + 1, L.tuft); P(x - 1, y + 1, lit(L.tuft, -.2)); P(x, y, lit(L.tuft, .22)); P(x + 1, y + 2, lit(L.tuft, -.2)); } break;
      case 'p': ground(); for (let k = 0; k < 5; k++) { const x = 2 + (nz(tx * 5 + k, ty, 9) * 11 | 0), y = 2 + (nz(tx, ty * 5 + k, 9) * 11 | 0), fc = k & 1 ? L.flower : lit(L.roof, .25);
        P(x, y + 2, lit(L.tuft, -.3)); P(x, y + 1, L.tuft); P(x - 1, y, fc); P(x + 1, y, lit(fc, -.25)); P(x, y - 1, lit(fc, .25)); P(x, y, lit(L.acc || fc, .5)); } break;
      case 'h': ground(); shadowE(P, G, 9.5, 12, 7.5, 3.5, .25); ball(P, 8, 9, 7, mixc(L.g2, L.tuft, .35)); break;
      case 'f': case 'T': { ground(); shadowE(P, G, 9.5, 13.5, 6, 2.2, .35); paintTree(P, L, inside, code === 'T' ? 'tree' : null); break; }
      case 'M': { const top = nb.u !== 'M';
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const strata = ((y + (x >> 2) + (X0 >> 4)) % 5 === 0), crack = nz(X0 + x, Y0 + y, 4) < .04;
          let c = lit(L.cliff, strata ? -.22 : (x < 3 ? .12 : x > 12 ? -.18 : 0)); if (crack) c = lit(L.cliff, -.45); P(x, y, c); }
        if (top) for (let x = 0; x < 16; x++) { P(x, 0, lit(L.cliff, .35)); P(x, 1, lit(L.cliff, .22)); P(x, 2, lit(L.cliff, ((x & 1) ? .1 : -.05))); }
        if (nb.r !== 'M') for (let y = 0; y < 16; y++) P(15, y, lit(L.cliff, -.4)); break; }
      case '~': { const base = lit(L.water, -.18), deep = lit(L.water, -.32);
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const X = X0 + x, Y = Y0 + y, blob = Math.sin(X * .13 + Math.sin(Y * .17) * 2) + Math.sin(Y * .11 - X * .05), r = Math.sin(X * .7 + ph * 1.57 + Math.sin(Y * .5) * 1.5) * Math.sin(Y * 1.3 + X * .15);
          P(x, y, r > .8 && ((X + Y) & 1) === 0 ? lit(L.water, .45) : r > .62 ? L.water : blob > .8 ? deep : base); }
        if (nb.u && nb.u !== '~' && nb.u !== 'b') for (let x = 0; x < 16; x++) { P(x, 0, lit(L.water, .55)); if ((x + ph) % 3) P(x, 1, lit(L.water, .25)); P(x, 2, deep); }
        if (nb.l && nb.l !== '~' && nb.l !== 'b') for (let y = 0; y < 16; y++) P(0, y, lit(L.water, .3)); break; }
      case '=': { // flagstones in staggered courses, each lit top-left
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          const row = (Y0 + y) >> 3, off = (row & 1) * 4 + (row * 3 & 3), cx = (X0 + x + off) % 8, cy = (Y0 + y) % 8, sid = ((X0 + x + off) >> 3) * 31 + row * 17;
          const base = nz(sid, row, 2) < .3 ? lit(L.road, -.12) : L.road; // two tones only: in 9-bit colour, tiny shifts turn into stray hues
          P(x, y, cx === 7 || cy === 7 ? lit(L.road, -.42) : cx === 0 || cy === 0 ? lit(base, .2) : cx === 6 || cy === 6 ? lit(base, -.18) : base); }
        const edge = (k, f) => { if (nb[k] && !ROADISH(nb[k]) && !WALLISH(nb[k])) for (let i = 0; i < 16; i++) f(i); };
        edge('u', i => { P(i, 0, lit(L.road, -.5)); P(i, 1, lit(L.road, .25)); }); edge('d', i => { P(i, 15, lit(L.road, -.55)); });
        edge('l', i => { P(0, i, lit(L.road, -.5)); P(1, i, lit(L.road, .2)); }); edge('r', i => { P(15, i, lit(L.road, -.55)); }); break; }
      case 'r': { ground(); const n = 1 + (v * 3 | 0); for (let k = 0; k < n; k++) { const rx = 3 + nz(tx * 3 + k, ty, 11) * 10, ry = 5 + nz(tx, ty * 3 + k, 11) * 8, rr = 1.8 + nz(tx + k, ty + k, 12) * 2.6; shadowE(P, G, rx + 1.5, ry + rr * .8, rr + 1, rr * .5); ball(P, rx, ry, rr, lit(L.road, -.05 - k * .06)); } if (v > .6) pebble(2, 12, L.road); break; }
      case 'o': { ground(); if (v < .7) { shadowE(P, G, 8, 12, 5, 2); ball(P, 4 + v * 6, 9, 2.5 + v, C3('#e8e0c4')); } if (v > .3) for (let i = 0; i < 6; i++) { P(3 + i + (v * 4 | 0), 13 - (i >> 1), C3('#f4ecd6')); P(3 + i + (v * 4 | 0), 14 - (i >> 1), C3('#a49a7e')); } break; }
      case 'g': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = ((X0 + x) - (Y0 + y) + 64) % 22, n = nz(X0 + x >> 2, Y0 + y >> 2, 6);
        P(x, y, d < 1 ? lit(L.g2, .5) : d < 3 ? lit(L.g2, .18) : n < .5 ? L.g : lit(L.g, -.12)); }
        if (v < .3) { P(4, 4, [255, 255, 255]); P(5, 5, lit(L.g2, .5)); } break;
      case '*': ground(); shadowE(P, G, 9, 13, 6, 2); for (const [bx, h, w] of [[5, 11, 3], [9, 13, 3], [12, 8, 2]]) for (let y = 0; y < h; y++) for (let x = -w; x <= w; x++) { if (Math.abs(x) > w * (1 - y / h) + .5) continue; P(bx + x, 14 - y, x < 0 ? lit(L.tuft, .4) : x === 0 ? lit(L.tuft, .65) : lit(L.tuft, -.2)); } break;
      case 's': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const r = Math.sin((X0 + x) * .3 + (Y0 + y) * .9 + Math.sin(X0 * .05) * 2); P(x, y, r > .7 ? lit(L.g2, .18) : r > .2 ? L.g2 : r < -.75 ? lit(L.g, -.2) : L.g); } break;
      case 'l': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const n = nz(X0 + x, Y0 + y, 5), f = Math.sin(n * 20 + ph * 1.7) * .5 + .5;
        P(x, y, n < .2 ? (f > .5 ? C3('#ffe86a') : C3('#ff9a2a')) : n < .42 ? C3('#d23c12') : n < .7 ? C3('#3a1a12') : C3('#1e0e0a')); } break;
      case '_': { const wood = inside ? lit(INSIDE.floor, .12) : L.wood; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const plank = (Y0 + y) >> 2, seam = (Y0 + y) % 4 === 3, joint = (X0 + x + plank * 13) % 40 === 0, g = nz((X0 + x) >> 3, plank, 8);
        P(x, y, seam ? lit(wood, -.35) : joint ? lit(wood, -.25) : (Y0 + y) % 4 === 0 ? lit(wood, .14) : g < .25 ? lit(wood, -.08) : wood); } break; }
      case 'u': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const e = (nb.u !== 'u' && y < 2) || (nb.d !== 'u' && y > 13) || (nb.l !== 'u' && x < 2) || (nb.r !== 'u' && x > 13);
        P(x, y, e ? lit(INSIDE.rug, .35) : ((x + y) % 6 === 0 || (x - y + 32) % 6 === 0) ? lit(INSIDE.rug, .15) : INSIDE.rug); } break;
      case 'b': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const plank = x >> 2, gap = x % 4 === 3;
        P(x, y, gap ? lit(L.wood, -.6) : y < 2 || y > 13 ? lit(L.wood, -.35) : x % 4 === 0 ? lit(L.wood, .2) : lit(L.wood, (nz(plank, Y0 + y >> 3, 3) - .5) * .2)); }
        for (let x = 0; x < 16; x++) { P(x, 1, lit(L.wood, .35)); P(x, 14, lit(L.wood, .3)); } break;
      case 't': ground(); for (let a = 0; a < Math.PI; a += .05) { const x = 8 + Math.cos(a) * 7, y = 16 - Math.sin(a) * 14; P(Math.round(x), Math.round(y), C3('#e8e0c4')); P(Math.round(x) + 1, Math.round(y), C3('#a49a7e')); P(Math.round(x) - 1, Math.round(y), C3('#fffff0')); } break;
      case '^': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const inArch = x > 2 && x < 13 && (y > 4 || Math.hypot(x - 7.5, y - 5) < 5.5);
        P(x, y, inArch ? mixc([10, 6, 24], L.acc ? C3('#ffb6ff') : [200, 200, 255], Math.max(0, (y - 3) / 30) + (Math.sin(ph + y * .5) > .9 ? .2 : 0)) : lit(L.road, x < 3 ? .15 : -.15 + (y % 4 === 0 ? -.15 : 0))); } break;
      case '#': case 'w': case 'd': paintWall(P, L, code, nb, inside, v); break;
      // ---- props: things standing in the street ----
      case 'B': ground(); shadowE(P, G, 9.5, 13.5, 5.5, 2); for (let y = 3; y < 15; y++) { const r = 4.5 + Math.sin((y - 3) / 11 * Math.PI) * 1; for (let x = Math.round(8 - r); x <= Math.round(7 + r); x++) { const l = (x - 8) / r; P(x, y, y === 5 || y === 12 ? lit(L.metal, l < -.3 ? .3 : l > .4 ? -.35 : 0) : lit(L.wood, l < -.4 ? .28 : l > .45 ? -.4 : l > .1 ? -.12 : .05)); } }
        for (let x = 5; x < 11; x++) P(x, 3, lit(L.wood, .4)); break;
      case 'X': ground(); shadowE(P, G, 10, 13.5, 6.5, 2); for (let y = 4; y < 15; y++) for (let x = 2; x < 14; x++) { const edge = x === 2 || y === 4, dark = x === 13 || y === 14, diag = Math.abs((x - 2) - (y - 4)) < 1 || Math.abs((x - 2) + (y - 4) - 11) < 1;
          P(x, y, edge ? lit(L.wood, .35) : dark ? lit(L.wood, -.45) : diag ? lit(L.wood, -.18) : lit(L.wood, .05)); } for (let x = 2; x < 14; x++) P(x, 3, lit(L.wood, .55)); break;
      case ':': ground(); for (const px of [2, 13]) { for (let y = 4; y < 15; y++) { P(px, y, lit(L.wood, .25)); P(px + 1, y, lit(L.wood, -.35)); } P(px, 3, lit(L.wood, .5)); }
        for (const ry of [6, 10]) for (let x = 0; x < 16; x++) { P(x, ry, lit(L.wood, .2)); P(x, ry + 1, lit(L.wood, -.4)); } for (let x = 0; x < 16; x++) { const c = G(x, 14); if (c) P(x, 14, lit(c, -.25)); } break;
      case 'O': ground(); shadowE(P, G, 9, 13.5, 7, 2.2); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot((x - 7.5) / 6.5, (y - 9) / 4.5);
          if (d < .62) P(x, y, ph & 1 && d < .3 ? lit(L.water, .3) : lit(L.water, -.45)); else if (d < 1) P(x, y, lit(L.road, y < 9 ? .3 - (x / 40) : -.25)); }
        for (const px of [2, 13]) for (let y = 0; y < 8; y++) { P(px, y, lit(L.wood, .2)); P(px + 1, y, lit(L.wood, -.35)); } for (let x = 1; x < 16; x++) { P(x, 0, lit(L.roof, .25)); P(x, 1, lit(L.roof, -.15)); } break;
      case 'U': ground(); shadowE(P, G, 9, 13.5, 7, 2.2); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot((x - 7.5) / 7, (y - 10) / 4.5);
          if (d < .7) P(x, y, ((x + y + ph) % 4 === 0) ? lit(L.water, .45) : L.water); else if (d < 1) P(x, y, lit(L.road, y < 10 ? .3 : -.25)); }
        for (let y = 1; y < 9; y++) { P(7, y, lit(L.road, .2)); P(8, y, lit(L.road, -.2)); } for (let k = 0; k < 4; k++) { const a = ph * .8 + k * 1.6; P(Math.round(7.5 + Math.cos(a) * 3), Math.round(2 + Math.abs(Math.sin(a)) * 3), lit(L.water, .6)); } P(7, 0, lit(L.water, .6)); P(8, 0, [255, 255, 255]); break;
      case 'L': ground(); shadowE(P, G, 10, 14, 4, 1.5); for (let y = 4; y < 15; y++) { P(7, y, lit(L.metal, .25)); P(8, y, lit(L.metal, -.35)); } for (let x = 5; x < 11; x++) P(x, 14, lit(L.metal, -.2));
        for (let y = 0; y < 4; y++) for (let x = 5; x < 11; x++) P(x, y, x === 5 || x === 10 || y === 0 ? lit(L.metal, -.3) : (ph & 1 ? C3('#fff2a0') : C3('#ffd84a'))); break;
      case 'S': ground(); shadowE(P, G, 9, 14, 7.5, 2); for (let y = 6; y < 15; y++) for (let x = 2; x < 14; x++) P(x, y, y === 6 ? lit(L.wood, .3) : x === 13 || y === 14 ? lit(L.wood, -.4) : lit(L.wood, .02));
        for (let y = 0; y < 6; y++) for (let x = 0; x < 16; x++) { const stripe = ((x >> 2) & 1), c = stripe ? [236, 230, 214] : lit(L.roof, .05); P(x, y, lit(c, y === 0 ? .2 : y === 5 ? -.35 : 0)); }
        for (const [x, c] of [[4, L.flower], [7, C3('#e05a3a')], [10, C3('#8ac43a')]]) { P(x, 8, lit(c, .2)); P(x + 1, 8, c); P(x, 9, c); P(x + 1, 9, lit(c, -.3)); } break;
      case 'Y': ground(); shadowE(P, G, 9, 14, 3, 1.2); for (let y = 6; y < 15; y++) { P(7, y, lit(L.wood, .2)); P(8, y, lit(L.wood, -.35)); } for (let y = 2; y < 7; y++) for (let x = 2; x < 14; x++) P(x, y, y === 2 ? lit(L.wood, .4) : y === 6 || x === 13 ? lit(L.wood, -.4) : (y === 4 && x > 3 && x < 12 && x % 2) ? lit(L.wood, -.55) : lit(L.wood, .1)); break;
      case 'P': { const fl = inside ? INSIDE.floor : null; if (fl) paintCode('_', L, tx, ty, nb, ph, inside).s; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P(x, y, fl ? lit(fl, ((Y0 + y) % 4 === 3) ? -.42 : 0) : groundAt(L, X0 + x, Y0 + y));
        for (let y = 10; y < 15; y++) for (let x = 5; x < 11; x++) P(x, y, x === 5 ? lit(C3('#b4643c'), .2) : x === 10 ? lit(C3('#b4643c'), -.35) : C3('#b4643c')); ball(P, 8, 7, 4.5, L.leaf.map ? L.leaf : C3('#3c9640')); break; }
      case 'K': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const shelf = y % 5 === 4, side = x === 0 || x === 15;
          P(x, y, side || shelf ? lit(INSIDE.trim, shelf ? .15 : -.2) : (() => { const b = ((x + (y / 5 | 0) * 3) / 2 | 0), hue = [C3('#a03c3c'), C3('#3c64a0'), C3('#3c8c50'), C3('#c8a03c'), C3('#7a4aa0')][(b * 7 + (y / 5 | 0)) % 5]; return x % 2 ? lit(hue, -.25) : hue; })()); } break;
      case 'A': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P(x, y, lit(INSIDE.floor, ((Y0 + y) % 4 === 3) ? -.42 : 0));
        shadowE(P, G, 9.5, 13, 7, 2.5, .3); for (let y = 4; y < 11; y++) for (let x = 1; x < 15; x++) P(x, y, y === 4 ? lit(INSIDE.trim, .55) : y === 10 ? lit(INSIDE.trim, -.25) : lit(INSIDE.trim, .25));
        for (const lx of [2, 13]) for (let y = 11; y < 15; y++) P(lx, y, lit(INSIDE.trim, -.3)); P(6, 6, C3('#f0e8d0')); P(7, 6, C3('#d8d0b8')); P(10, 5, C3('#ffd84a')); P(10, 6, C3('#c89a2a')); break;
      case 'Z': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P(x, y, lit(INSIDE.floor, ((Y0 + y) % 4 === 3) ? -.42 : 0));
        for (let y = 1; y < 15; y++) for (let x = 2; x < 14; x++) P(x, y, y < 5 ? (y === 1 ? lit(INSIDE.trim, .2) : C3('#f0ece0')) : x === 13 || y === 14 ? lit(L.roof, -.35) : lit(L.roof, ((x + y) % 5 === 0) ? .2 : 0)); break;
      default: ground();
    }
  });
}

function paintTree(P, L, inside, kind) {
  const theme = L.__theme;
  if (kind === 'tree' || theme === 'grid' || theme === 'flesh') { // a round, lush tree: three overlapping lit clumps on a trunk
    for (let y = 9; y < 15; y++) { P(7, y, lit(L.wood, .15)); P(8, y, lit(L.wood, -.3)); }
    const leaf = L.leaf; ball(P, 5, 7, 4.2, lit(leaf, -.08)); ball(P, 11, 7, 4.2, lit(leaf, -.15)); ball(P, 8, 4.5, 5, leaf); return;
  }
  if (theme === 'glass') { for (const [bx, h, w] of [[8, 15, 3.5], [4, 9, 2], [12, 10, 2]]) for (let y = 0; y < h; y++) for (let x = -w; x <= w; x++) { if (Math.abs(x) > w * (1 - y / h) + .4) continue; P(Math.round(bx + x), 14 - y, x < -.5 ? lit(L.leaf, .45) : x < .5 ? lit(L.leaf, .7) : lit(L.leaf, -.25)); } return; }
  if (theme === 'void') { for (let y = 1; y < 15; y++) for (let x = 5; x < 11; x++) { if (y < 4 && Math.abs(x - 7.5) > y) continue; P(x, y, x < 7 ? lit(L.metal, .3) : x < 9 ? L.metal : lit(L.metal, -.4)); } P(7, 6, L.acc ? C3('#ff8cff') : [255, 140, 255]); return; }
  // the dead pylons of the waste: a lit steel lattice with a cap light
  const m = L.metal;
  for (let y = 2; y < 15; y++) { const w = 1 + (y - 2) * .35, l = Math.round(7.5 - w), r = Math.round(7.5 + w); P(l, y, lit(m, .35)); P(r, y, lit(m, -.4)); if (y % 3 === 0) for (let x = l + 1; x < r; x++) P(x, y, lit(m, (x - l) / (r - l) > .5 ? -.3 : .05)); }
  for (let x = 2; x < 14; x++) { P(x, 4, lit(m, x < 8 ? .3 : -.25)); P(x, 5, lit(m, -.5)); }
  for (let k = 0; k < 6; k++) { P(4 + k, 5 + k, lit(m, -.2)); P(11 - k, 5 + k, lit(m, -.35)); }
  P(7, 1, lit(L.flower, .3)); P(8, 1, L.flower);
}

function paintWall(P, L, code, nb, inside, v) {
  const top = !WALLISH(nb.u || ''), wall = inside ? INSIDE.wall : L.wall, below = nb.d || '';
  // the face: courses of stone (outside) or plaster over wainscot (inside), darker where it meets the ground
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    let c;
    if (inside) c = y > 10 ? lit(INSIDE.trim, y === 11 ? .25 : ((x & 3) === 0 ? -.3 : 0)) : lit(wall, (y < 2 ? .12 : 0) + ((x + y * 3) % 7 === 0 ? -.05 : 0));
    else { const row = y >> 2, off = (row & 1) * 4, bx = (x + off) % 8; c = bx === 7 || y % 4 === 3 ? lit(wall, -.32) : bx === 0 || y % 4 === 0 ? lit(wall, .14) : lit(wall, (nz(row, (x + off) >> 3, v * 9) - .5) * .12); }
    if (!WALLISH(below) && y > 12) c = lit(c, -.18 * (y - 12));
    if (nb.r && !WALLISH(nb.r) && x === 15) c = lit(c, -.35);
    if (nb.l && !WALLISH(nb.l) && x === 0) c = lit(c, .2);
    P(x, y, c);
  }
  if (top && !inside) for (let x = 0; x < 16; x++) { P(x, 0, lit(wall, .4)); P(x, 1, lit(wall, (x % 4 < 2) ? .25 : -.1)); P(x, 2, lit(wall, -.28)); } // a battlement edge (houses get a roof drawn over this)
  if (code === 'w') { // a window: frame, lit glass with a sky reflection, a sill
    const g = inside ? C3('#8cc8ff') : C3('#3c5a8c');
    for (let y = 4; y < 12; y++) for (let x = 4; x < 12; x++) { const fr = x === 4 || x === 11 || y === 4 || y === 11 || x === 7 || x === 8 && false;
      P(x, y, fr ? lit(L.wood, -.4) : (x - y > 0 ? lit(g, .35) : g)); }
    for (let x = 5; x < 11; x++) P(x, 7, lit(L.wood, -.25)); for (let x = 3; x < 13; x++) { P(x, 12, lit(L.wood, .35)); P(x, 13, lit(L.wood, -.4)); }
    if (inside) for (let y = 4; y < 12; y++) { P(3, y, lit(INSIDE.rug, .1)); P(12, y, lit(INSIDE.rug, -.15)); }
  }
  if (code === 'd') { // a door in an arched frame, a step in front
    const dw = inside ? INSIDE.trim : L.wood;
    for (let y = 2; y < 16; y++) for (let x = 2; x < 14; x++) {
      const inArch = y > 5 || Math.hypot(x - 7.5, y - 6) < 5.6; if (!inArch) continue;
      const frame = x === 2 || x === 13 || (y < 7 && Math.hypot(x - 7.5, y - 6) > 4.6);
      P(x, y, frame ? lit(L.road, -.25) : (x - 3) % 3 === 2 ? lit(dw, -.42) : x === 3 ? lit(dw, .25) : lit(dw, (y < 8 ? .06 : 0)));
    }
    P(10, 10, C3('#ffd84a')); P(10, 11, C3('#a07a1e'));
    if (!inside) for (let x = 1; x < 15; x++) { P(x, 15, lit(L.road, .25)); }
  }
}

// ---------- the cache and the entry point the game already calls ----------
const TCACHE = new Map();
const ANIM = { '~': 1, 'l': 1, 'U': 1, 'L': 1, 'O': 1, '^': 1 };
function tileAtMap(map, x, y, theme) {
  const c = map[y][x], inside = theme.endsWith('_in'), th = inside ? theme.slice(0, -3) : theme, L = LANDC[th] || LANDC.waste;
  L.__theme = th;
  const at = (xx, yy) => (yy < 0 || yy >= map.length || xx < 0 || xx >= map[yy].length) ? '' : map[yy][xx];
  const nb = { u: at(x, y - 1), d: at(x, y + 1), l: at(x - 1, y), r: at(x + 1, y) };
  const ph = ANIM[c] ? (frame >> 4) & 3 : 0;
  // the variant only matters for the textures that flow by world position; edge-aware codes key on their neighbours
  const keyN = c === '=' || c === '~' || c === 'M' || WALLISH(c) || c === 'u' ? nb.u + nb.d + nb.l + nb.r : '';
  const k = c + '|' + th + (inside ? 'i' : '') + '|' + x + ',' + y + '|' + keyN + '|' + ph;
  let t = TCACHE.get(k);
  if (!t) { if (TCACHE.size > 6000) TCACHE.clear(); t = paintCode(c, L, x, y, nb, ph, inside); TCACHE.set(k, t); }
  return t;
}

// ---------- roofs, shadows and lamplight, drawn over the tiles and under the people ----------
// A house is a run of wall tops with a door or window row under it. Its roof rises 11px above the wall, hipped at the ends,
// shingled in courses, lit on the ridge, with a dark eave and a chimney that smokes.
function isHouseTop(map, x, y) { const c = map[y] && map[y][x]; if (!(c === '#' || c === 'w')) return false; const up = y > 0 ? map[y - 1][x] : ''; return !WALLISH(up) && !!map[y + 1] && WALLISH(map[y + 1][x]); }
function drawTileExtras(map, theme, cx, cy) {
  const inside = theme.endsWith('_in'), th = inside ? theme.slice(0, -3) : theme, L = LANDC[th] || LANDC.waste, x0 = Math.max(0, (cx / 16 | 0) - 1), y0 = Math.max(0, (cy / 16 | 0) - 1);
  const H2 = map.length, W2 = map[0].length, tall = c => WALLISH(c) || c === 'M' || c === 'S' || c === 'O' || c === 'U' || c === 'K';
  // cast shadows: the light is over your left shoulder, so tall things darken the ground to their right and below
  for (let ty = y0; ty <= y0 + 16 && ty < H2; ty++) for (let tx = x0; tx <= x0 + 22 && tx < W2; tx++) {
    const c = map[ty][tx]; if (!tall(c)) continue;
    const r = map[ty][tx + 1], d = map[ty + 1] && map[ty + 1][tx];
    if (r !== undefined && !tall(r)) rectA((tx + 1) * 16 - cx, ty * 16 - cy + (isHouseTop(map, tx, ty) ? -6 : 3), 5, 16, BLACK, .26);
    if (d !== undefined && !tall(d) && WALLISH(c)) rectA(tx * 16 - cx + 2, (ty + 1) * 16 - cy, 16, 3, BLACK, .2);
  }
  if (!inside) for (let ty = y0; ty <= y0 + 16 && ty < H2; ty++) for (let tx = x0; tx <= x0 + 22 && tx < W2; tx++) {
    if (!isHouseTop(map, tx, ty) || isHouseTop(map, tx - 1, ty)) continue;
    let ex = tx; while (isHouseTop(map, ex + 1, ty)) ex++;
    if (!map[ty + 1].slice(tx, ex + 1).match(/[dw]/) && !map[ty].slice(tx, ex + 1).match(/w/)) continue; // a plain wall keeps its battlement
    drawRoof(L, tx * 16 - cx - 2, ty * 16 - cy - 11, (ex - tx + 1) * 16 + 4, tx * 7 + ty);
  }
  // lamplight
  for (let ty = y0; ty <= y0 + 16 && ty < H2; ty++) for (let tx = x0; tx <= x0 + 22 && tx < W2; tx++) if (map[ty][tx] === 'L') {
    const a = .14 + Math.sin(frame * .12 + tx) * .04, px = tx * 16 - cx + 8, py = ty * 16 - cy + 2;
    for (let r = 14; r > 2; r -= 3) rectA(px - r, py - (r >> 1), r * 2, r, C3 && hex('#ffd84a'), a * .5);
  }
}
function drawRoof(L, x, y, w, seed) {
  const rf = L.roof, h = 16;
  for (let j = 0; j < h; j++) {
    const inset = Math.max(0, 5 - (j >> 1)), course = j % 4, l = x + inset, r = x + w - inset;
    for (let i = l; i < r; i++) {
      const t = (i - l) / Math.max(1, r - l), off = ((j >> 2) & 1) * 3, tile = ((i - x + off) % 6) === 0;
      let c = lit(rf, .28 - j * .03 - (t > .82 ? .22 : 0) + (t < .1 ? .12 : 0));
      if (course === 3 || tile) c = lit(rf, -.38); else if (course === 0) c = lit(c, .14);
      pset(i, y + j, toRGB(c));
    }
  }
  for (let i = x + 5; i < x + w - 5; i++) { pset(i, y, toRGB(lit(rf, .55))); pset(i, y - 1, toRGB(lit(rf, -.5))); }
  for (let i = x; i < x + w; i++) pset(i, y + h, toRGB(lit(rf, -.6)));
  rectA(x + 2, y + h + 1, w - 2, 3, BLACK, .3); // the eave's shadow on the wall
  if (w >= 40) { // a chimney, and its smoke
    const cx = x + 8 + (seed * 13) % (w - 24), cy = y - 4;
    for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) pset(cx + i, cy + j, toRGB(lit(L.wall, i < 2 ? .1 : i > 3 ? -.4 : -.15)));
    for (let i = 0; i < 6; i++) pset(cx + i, cy, toRGB(lit(L.wall, .3)));
    for (let k = 0; k < 3; k++) { const t = ((frame + seed * 11 + k * 40) % 120) / 120, sy = cy - 2 - t * 22, sx = cx + 3 + Math.sin(t * 6 + k) * 3 + t * 6, r = 2 + t * 3;
      rectA(sx - r, sy - r, r * 2, r * 2, hex('#dcdcdc'), .35 * (1 - t)); }
  }
}

// ---------- map sprites with depth: lit top-left edges, shaded bottom-right, a soft fall-off toward the feet ----------
const SHADEC = new WeakMap();
function shadedSprite(s, P, flip) {
  let byP = SHADEC.get(s); if (!byP) { byP = new Map(); SHADEC.set(s, byP); }
  const key = P.join(',') + (flip ? 'f' : ''); let o = byP.get(key); if (o) return o;
  const w = s.w, h = s.h, src = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : s.d[y * w + (flip ? w - 1 - x : x)];
  const out = { w, h, d: new Uint8Array(w * h) }, pal = [0], idx = new Map();
  let top = h, bot = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (src(x, y)) { top = Math.min(top, y); bot = Math.max(bot, y); }
  const dark = c => { const [r, g, b] = chan(P[c]); return r + g + b < 120; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = src(x, y); if (!c) continue;
    let rgbv = chan(P[c]);
    if (!dark(c)) {
      const edgeTL = !src(x - 1, y) || !src(x, y - 1) || dark(src(x - 1, y)) || dark(src(x, y - 1));
      const edgeBR = !src(x + 1, y) || !src(x, y + 1) || dark(src(x + 1, y)) || dark(src(x, y + 1));
      const fall = (y - top) / Math.max(1, bot - top);
      let k = .08 - fall * .2;
      if (edgeTL && !edgeBR) k += .24; else if (edgeBR && !edgeTL) k -= .26; else if (edgeTL && edgeBR) k += .05;
      if (src(x + 2, y) === 0 && src(x + 1, y) !== 0) k -= .1;
      rgbv = lit(rgbv, Math.max(-.5, Math.min(.45, k)));
    }
    const v = toRGB(rgbv); let i = idx.get(v); if (i === undefined) { i = pal.length; pal.push(v); idx.set(v, i); }
    out.d[y * w + x] = i;
  }
  o = { s: out, P: pal }; byP.set(key, o); return o;
}
function drawUnit(s, px, py, P, flip) { const o = shadedSprite(s, P, flip); draw(o.s, px - ((s.w - 16) >> 1), py + 16 - s.h, o.P, false); }
