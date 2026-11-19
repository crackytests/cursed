'use strict';
// ================= CARL 2 EXTREME: BONUS CARTS, shared art =================
// Block tiles, palettes, backdrops and themes every bonus cart borrows. The families own their own foe, boss and
// outfit art (xmario/xhedge/xmega/xvania/xcarby.js). Bonus palettes put the black outline at index 15: pal0()
// lists colors from index 1, and index 0 is transparent.

// ---------------- block tiles (one palette for every cart) ----------------
XP.blk = pal0('#db9224', '#6d4924', '#b66d24', '#ffb692', '#ffffff', '#24b624', '#92ff49', '#126d12', '#db2424', '#b6b6b6', '#6d6d6d', '#2449db', '#ffdb24', '#92dbff'); // index = position from 1; 15 black
const glyphOn = (g, x, y, ch, c) => { const gl = FONT[ch]; for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j] & (16 >> i)) g.p(x + i, y + j, c); };
const mirror = s => spr(s.w, s.h, g => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.d[y * s.w + x]; if (c) g.p(s.w - 1 - x, y, c); } });
const dash = spr(16, 16, g => { g.r(0, 0, 16, 16, 11); g.r(0, 0, 16, 3, 10); g.r(0, 15, 16, 1, 15); for (const k of [2, 8]) for (let i = 0; i < 4; i++) { g.r(k + i, 5 + i, 2, 1, 13); g.r(k + i, 12 - i, 2, 1, 13); } });
const TILES2 = {
  '?': [0, 1].map(f => spr(16, 16, g => { g.r(0, 0, 16, 16, f ? 1 : 13); g.r(0, 15, 16, 1, 2); g.r(15, 0, 1, 16, 2); g.r(0, 0, 16, 1, 5); for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) g.p(x, y, 2); glyphOn(g, 6, 5, '?', 15); glyphOn(g, 5, 4, '?', 2); })),
  u: spr(16, 16, g => { g.r(0, 0, 16, 16, 2); g.r(0, 15, 16, 1, 15); g.r(15, 0, 1, 16, 15); for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) g.p(x, y, 1); }),
  b: spr(16, 16, g => { g.r(0, 0, 16, 16, 3); for (const y of [0, 8]) g.r(0, y, 16, 1, 2); g.r(7, 1, 1, 7, 2); g.r(3, 9, 1, 7, 2); g.r(11, 9, 1, 7, 2); g.r(0, 1, 7, 1, 4); g.r(8, 1, 8, 1, 4); g.r(4, 9, 7, 1, 4); }),
  PL: spr(16, 16, g => { g.r(0, 0, 16, 16, 6); g.r(3, 0, 3, 16, 7); g.r(0, 0, 1, 16, 15); }),
  PR: spr(16, 16, g => { g.r(0, 0, 16, 16, 6); g.r(10, 0, 4, 16, 8); g.r(15, 0, 1, 16, 15); }),
  PtL: spr(16, 16, g => { g.r(0, 0, 16, 16, 6); g.r(3, 8, 3, 8, 7); g.r(0, 0, 16, 8, 6); g.r(2, 1, 3, 6, 7); g.r(0, 0, 16, 1, 15); g.r(0, 7, 16, 1, 15); g.r(0, 0, 1, 16, 15); }),
  PtR: spr(16, 16, g => { g.r(0, 0, 16, 16, 6); g.r(10, 8, 4, 8, 8); g.r(9, 1, 6, 6, 8); g.r(0, 0, 16, 1, 15); g.r(0, 7, 16, 1, 15); g.r(15, 0, 1, 16, 15); }),
  s: [0, 1].map(f => spr(16, 16, g => { g.r(2, 12, 12, 4, 11); g.r(3, 12, 10, 1, 10); for (let y = f ? 9 : 6; y < 12; y += 2) g.r(4, y, 8, 1, 10); g.r(0, f ? 7 : 3, 16, 4, 9); g.r(0, f ? 7 : 3, 16, 1, 5); g.r(0, f ? 10 : 6, 16, 1, 15); })),
  '}': dash, '{': mirror(dash),
  Z: spr(16, 16, g => { g.r(0, 0, 16, 16, 3); g.r(0, 12, 16, 4, 2); g.r(0, 0, 16, 2, 4); g.line(3, 0, 7, 7, 15); g.line(7, 7, 4, 15, 15); g.line(7, 7, 14, 9, 15); g.line(11, 0, 9, 4, 15); }),
  B: spr(16, 16, g => { g.r(0, 2, 16, 6, 2); g.r(0, 2, 16, 1, 4); g.r(0, 7, 16, 1, 15); for (let x = 1; x < 16; x += 5) g.r(x, 3, 2, 4, 3); g.r(0, 0, 16, 1, 11); }),
};
// appearing blocks: there, then not, then there (MEGA CARL)
TILES2.D = spr(16, 16, g => { g.r(0, 0, 16, 16, 12); g.r(1, 1, 14, 14, 14); g.r(1, 1, 14, 2, 5); g.r(0, 15, 16, 1, 15); g.r(15, 0, 1, 16, 15); g.r(4, 5, 8, 6, 12); g.r(5, 6, 6, 4, 5); });
function drawTile2(c, tx, ty, sx, sy) {
  const k = tx + ',' + ty, b = LV.sprung[k] || 0;
  if (c === '?') draw(TILES2['?'][(frame >> 4) % 3 === 2 ? 1 : 0], sx, sy - (b > 4 ? 8 - b : b > 0 ? b : 0), XP.blk);
  else if (c === 'P') { const left = tileAt(tx - 1, ty) !== 'P', top = tileAt(tx, ty - 1) !== 'P'; draw(TILES2[(top ? 'Pt' : 'P') + (left ? 'L' : 'R')], sx, sy, XP.blk); }
  else if (c === 's') draw(TILES2.s[b > 0 ? 1 : 0], sx, sy, XP.blk);
  else if (c === 'D') { if (yokuOn(tx, ty)) draw(TILES2.D, sx, sy, XP.blk); else for (const [x, y] of [[1, 1], [14, 1], [1, 14], [14, 14]]) rectF(sx + x, sy + y, 1, 1, hex('#6d6d6d')); } // off: just the corners
  else if (c === 'u' || c === 'b') draw(TILES2[c], sx, sy - (b > 0 ? Math.min(b, 8 - b) : 0), XP.blk);
  else draw(TILES2[c], sx, sy, XP.blk);
}

// ---------------- the bonus palettes: bf (plumber/), bb (bosses), bn (late carts) ----------------
XP.bf = pal0('#b6926d', '#ffdbb6', '#ffffff', '#6d4924', '#24b624', '#92ff49', '#ffdb24', '#db2424', '#2449db', '#b6b6b6', '#6d6d6d', '#ff92b6', '#ff9224', '#92dbff');
XP.bb = pal0('#92ff49', '#ffdb24', '#ffffff', '#24b624', '#db2424', '#ff9224', '#2449db', '#b6b6b6', '#6d6d6d', '#ffdbb6', '#ff92b6', '#126d12', '#db9224', '#92dbff');
XP.bn = pal0('#242436', '#49496d', '#ffffff', '#db2424', '#ffdbb6', '#ff92b6', '#db2449', '#2449db', '#6db6ff', '#ffdb24', '#b6b6b6', '#6d6d6d', '#6d4924', '#ff9224');
XS.pellet = outline(spr(10, 10, g => { g.e(5, 5, 4, 4, 6); g.e(4, 4, 2, 2, 3); }), 15);

// ---------------- backdrops ----------------
const BACKS = {
  nes(T) { // hills with dots, clouds that are bushes, bushes that are clouds
    for (const [sp, y0, c] of [[.15, 40, '#ffffff'], [.3, 150, '#24b624'], [.5, 196, '#49db24']]) {
      const cw = sp < .2 ? 120 : sp < .4 ? 160 : 90, off = camX * sp;
      for (let i = Math.floor(off / cw) - 1; i < Math.floor(off / cw) + W / cw + 2; i++) {
        const x = i * cw - off + hash(i * 3 + sp * 99) * 40, r = hash(i * 7 + sp * 50), yy = y0 - camY * sp * .3;
        if (sp < .2) { for (let k = 0; k < 3; k++) circF(x + k * 12, yy + r * 30 - (k === 1 ? 5 : 0), 9, hex(c)); }
        else if (sp < .4) { circF(x + 40, yy + 40, 30 + r * 26, hex(c)); for (const [dx, dy] of [[34, 10], [48, 22], [40, 30]]) rectF(x + dx, yy + dy, 3, 5, hex('#126d12')); }
        else for (let k = 0; k < 3; k++) circF(x + k * 10, yy, 8, hex(c));
      }
    }
  },
  cave() { for (let i = 0; i < 12; i++) { const x = ((i * 97 - camX * .2) % 400 + 400) % 400 - 40; rectF(x, 0, 6, H, hex('#0a0a20')); } },
  castle() {
    const off = camX * .3; for (let i = Math.floor(off / 64) - 1; i < Math.floor(off / 64) + 7; i++) { const x = i * 64 - off; rectF(x + 8, 40, 40, H, hex('#242424')); rectF(x + 18, 70, 20, 30, hex('#100808')); circF(x + 28, 70, 10, hex('#100808')); rectF(x + 20, 96, 16, 4, hex(((frame >> 3) + i) & 1 ? '#b62400' : '#922400')); }
  },
  smw() { // the hills have eyes. They always did
    const off = camX * .3; for (let i = Math.floor(off / 56) - 1; i < Math.floor(off / 56) + 8; i++) { const x = i * 56 - off, h = 60 + hash(i * 5) * 70, y = H - h - camY * .1;
      rectF(x, y, 40, H, hex(i & 1 ? '#49b66d' : '#6ddb92')); circF(x + 20, y, 20, hex(i & 1 ? '#49b66d' : '#6ddb92')); rectF(x + 12, y - 4, 4, 9, BLACK); rectF(x + 24, y - 4, 4, 9, BLACK); pset(x + 13, y - 3, WHITE); pset(x + 25, y - 3, WHITE); }
    for (let i = 0; i < 6; i++) { const x = ((i * 83 - camX * .1) % 380 + 380) % 380 - 30, y = 20 + (i * 37) % 50; circF(x, y, 9, WHITE); circF(x + 12, y - 4, 11, WHITE); circF(x + 24, y, 9, WHITE); rectF(x + 9, y - 6, 2, 4, BLACK); rectF(x + 15, y - 6, 2, 4, BLACK); }
  },
  ghost() { // boards, windows, a moon that is also watching
    const off = camX * .4; for (let i = Math.floor(off / 20) - 1; i < Math.floor(off / 20) + 18; i++) { const x = i * 20 - off; rectF(x, 0, 19, H, hex(i & 1 ? '#2a1438' : '#321844')); rectF(x + 19, 0, 1, H, hex('#120818')); }
    for (let i = Math.floor(off / 120) - 1; i < Math.floor(off / 120) + 4; i++) { const x = i * 120 - off + 40; rectF(x, 50, 30, 40, hex('#241049')); circF(x + 15, 66, 7, hex('#dbdb92')); rectF(x + 14, 50, 2, 40, hex('#120818')); rectF(x, 69, 30, 2, hex('#120818')); }
  },
  ghz() { // the checkered hills, the sea, palm trees. Blast processed
    const sea = 130 - camY * .1; rectF(0, sea, W, H, hex('#2449b6')); for (let i = 0; i < 14; i++) { const y = sea + 6 + i * 7; rectF(((i * 53 + frame * (i % 3 + 1) * .3) % 360) - 40, y, 30 + (i * 11) % 40, 1, hex('#92dbff')); }
    const off = camX * .25; for (let i = Math.floor(off / 90) - 1; i < Math.floor(off / 90) + 6; i++) { const x = i * 90 - off, h = 40 + hash(i) * 40; triF(x, sea, x + 45, sea - h, x + 90, sea, hex('#6d4900')); for (let y = sea - h + 8; y < sea; y += 8) rectF(x + 45 - (y - sea + h) / 2 + ((y >> 3) & 1) * 6, y, (y - sea + h) * .9, 2, hex('#924900')); rectF(x + 34, sea - h - 2, 22, 5, hex('#24b624')); }
    const o2 = camX * .5; for (let i = Math.floor(o2 / 140) - 1; i < Math.floor(o2 / 140) + 4; i++) { const x = i * 140 - o2 + 30, y = 150 - camY * .3; rectF(x, y, 4, 60, hex('#6d4924')); for (const d of [-1, 1]) { triF(x + 2, y, x + 2 + d * 22, y + 6, x + 2 + d * 10, y + 10, hex('#24b624')); triF(x + 2, y, x + 2 + d * 16, y - 8, x + 2 + d * 18, y - 2, hex('#49db24')); } }
  },
  casino() {
    const off = camX * .3; for (let i = Math.floor(off / 48) - 1; i < Math.floor(off / 48) + 9; i++) { const x = i * 48 - off, h = 80 + hash(i * 3) * 90; rectF(x, H - h, 40, h, hex('#241049'));
      for (let y = H - h + 8; y < H - 20; y += 10) for (let k = 0; k < 4; k++) if (((frame >> 4) + k + (y >> 3) + i) % 3 === 0) rectF(x + 5 + k * 9, y, 5, 4, hex(['#ff49db', '#ffdb24', '#24dbdb'][((i + k) % 3 + 3) % 3])); }
  },
  space() { for (let i = 0; i < 70; i++) { const x = ((hash(i) * 600 - camX * (.05 + (i % 3) * .05)) % 400 + 400) % 400 - 40, y = hash(i * 7 + 1) * H; pset(x, y, i % 5 ? hex('#929292') : WHITE); } circF(250 - camX * .02, 70, 36, hex('#2449b6')); circF(240 - camX * .02, 62, 14, hex('#24b624')); circF(262 - camX * .02, 84, 10, hex('#24b624')); },
  jungle() { // Angel Island, on fire, because someone left the lighter on
    const off = camX * .3; for (let i = Math.floor(off / 50) - 1; i < Math.floor(off / 50) + 9; i++) { const x = i * 50 - off; rectF(x + 20, 60, 8, H, hex('#6d3600')); for (let k = 0; k < 3; k++) triF(x + 24, 60 + k * 14, x - 6 + k * 3, 80 + k * 14, x + 54 - k * 3, 80 + k * 14, hex(k & 1 ? '#246d24' : '#249249')); }
    for (let i = 0; i < 8; i++) { const x = ((i * 61 - camX * .5) % 360 + 360) % 360 - 20, y = H - 30 - ((frame * (1 + i % 3) + i * 40) % 140); circF(x, y, 2 + (i & 1), hex(i & 2 ? '#ff9224' : '#ffdb24')); }
  },
  sky() { for (let i = 0; i < 8; i++) { const x = ((i * 71 - camX * (.1 + (i & 1) * .1)) % 400 + 400) % 400 - 40, y = 30 + (i * 43) % 150; circF(x, y, 12, WHITE); circF(x + 14, y + 3, 10, WHITE); circF(x - 12, y + 4, 8, WHITE); }
    const off = camX * .4; for (let i = Math.floor(off / 110) - 1; i < Math.floor(off / 110) + 5; i++) { const x = i * 110 - off; rectF(x + 30, 90, 14, H, hex('#dbdbff')); rectF(x + 26, 86, 22, 6, hex('#b6b6db')); rectF(x + 33, 90, 2, H, WHITE); } },
  mega(T) { // panels, pipes, a light that blinks for no reason
    const off = camX * .3; for (let i = Math.floor(off / 40) - 1; i < Math.floor(off / 40) + 10; i++) { const x = i * 40 - off; rectF(x, 0, 2, H, hex(T.mid));
      for (let y = 20; y < H; y += 40) { rectF(x, y, 40, 2, hex(T.mid)); if (hash(i * 7 + y) < .3) rectF(x + 18, y + 18, 4, 4, hex(((frame >> 4) + i + y) & 1 ? T.lite || '#6dffff' : T.mid)); } }
  },
  vania(T) { // a moon, a castle, columns. The moon is the only thing in the game that isn't evil
    circF(250 - camX * .02, 50, 26, hex('#dbdbb6')); circF(242 - camX * .02, 44, 5, hex('#b6b692')); circF(258 - camX * .02, 58, 4, hex('#b6b692'));
    const off = camX * .2; for (let i = Math.floor(off / 100) - 1; i < Math.floor(off / 100) + 5; i++) { const x = i * 100 - off, h = 70 + hash(i) * 60;
      rectF(x + 10, H - h, 30, h, hex(T.far)); triF(x + 8, H - h, x + 25, H - h - 24, x + 42, H - h, hex(T.far)); rectF(x + 50, H - h * .6, 40, h, hex(T.far)); for (let k = 0; k < 3; k++) rectF(x + 52 + k * 14, H - h * .6 - 6, 8, 6, hex(T.far));
      rectF(x + 22, H - h + 16, 6, 10, hex(((frame >> 5) + i) & 1 ? '#ffdb24' : '#b69224')); }
    const o2 = camX * .45; for (let i = Math.floor(o2 / 70) - 1; i < Math.floor(o2 / 70) + 7; i++) { const x = i * 70 - o2; rectF(x + 20, 90, 14, H, hex(T.mid)); rectF(x + 16, 86, 22, 6, hex(T.mid)); }
  },
  dream(T) { // round hills, twinkles. Everything is soft. Even the deadlines
    for (let i = 0; i < 20; i++) { const x = ((hash(i) * 500 - camX * .05) % 360 + 360) % 360 - 20, y = hash(i * 3 + 1) * 90; if (((frame >> 4) + i) & 1) rectF(x, y, 2, 2, WHITE); }
    const off = camX * .25; for (let i = Math.floor(off / 80) - 1; i < Math.floor(off / 80) + 6; i++) { const x = i * 80 - off + hash(i) * 20, r = 30 + hash(i * 5) * 30; circF(x + 40, H - 30 - camY * .1, r + 20, hex(T.far)); }
    const o2 = camX * .5; for (let i = Math.floor(o2 / 60) - 1; i < Math.floor(o2 / 60) + 8; i++) { const x = i * 60 - o2, r = 20 + hash(i * 9) * 16; circF(x + 30, H - 10 - camY * .2, r + 10, hex(T.mid)); }
  },
};

// ---------------- bonus themes ----------------
const tpal = (dark, mid, light, trim, g1, g2, glow) => pal('#000000', dark, mid, light, trim, g1, g2, '#db2424', '#f8f0d8', '#c8b890', '#242424', glow);
Object.assign(XTHEMES, {
  smb: { P: tpal('#6d2400', '#b64900', '#ff9249', '#ffdb92', '#126d12', '#24b624', '#ffdb24'), sky: ['#6d92ff', '#6d92ff'], kind: 'nes', tile: 'brick', grass: false, far: '#24b624', mid: '#126d12', music: 'cbros' },
  smbu: { P: tpal('#002449', '#2470b6', '#6db6ff', '#92dbff', '#126d12', '#24b624', '#6dffff'), sky: ['#000000', '#000010'], kind: 'cave', tile: 'brick', grass: false, far: '#000010', mid: '#001024', music: 'cunder' },
  smbc: { P: tpal('#494949', '#929292', '#dbdbdb', '#ffffff', '#494949', '#929292', '#ff6d24'), sky: ['#000000', '#100000'], kind: 'castle', tile: 'stone', grass: false, far: '#100000', mid: '#240000', music: 'ccastle' },
  smw: { P: tpal('#924924', '#db9249', '#ffdb92', '#ffffff', '#126d12', '#49db24', '#ffff92'), sky: ['#6db6ff', '#dbffff'], kind: 'smw', grass: true, far: '#49b66d', mid: '#246d49', music: 'cworld' },
  ghost: { P: tpal('#241024', '#49246d', '#6d4992', '#b692db', '#241036', '#49246d', '#dbdb92'), sky: ['#100010', '#241036'], kind: 'ghost', grass: false, far: '#120818', mid: '#241036', music: 'cghost' },
  smwc: { P: tpal('#36244f', '#6d6d92', '#b6b6db', '#ffffff', '#36244f', '#6d6d92', '#ff6d24'), sky: ['#000000', '#120010'], kind: 'castle', tile: 'stone', grass: false, far: '#120010', mid: '#240024', music: 'ccastle' },
  ghz: { P: tpal('#6d3600', '#b66d24', '#ffb649', '#ffdb92', '#126d12', '#49b624', '#ffff92'), sky: ['#2449db', '#92dbff'], kind: 'ghz', tile: 'checker', grass: true, far: '#2449b6', mid: '#6d4900', music: 'chog' },
  ehz: { P: tpal('#493600', '#926d24', '#dbb649', '#ffdb92', '#126d36', '#24db49', '#ffff92'), sky: ['#2470db', '#b6dbff'], kind: 'ghz', tile: 'checker', grass: true, far: '#2449b6', mid: '#6d4900', music: 'chog' },
  casino: { P: tpal('#24246d', '#4949b6', '#9292ff', '#ffdb24', '#24246d', '#4949b6', '#ff49db'), sky: ['#100024', '#49246d'], kind: 'casino', grass: false, far: '#241049', mid: '#100024', music: 'chog2' },
  death: { P: tpal('#242436', '#49496d', '#9292b6', '#db2424', '#242436', '#49496d', '#ff2449'), sky: ['#000000', '#000010'], kind: 'space', grass: false, far: '#000010', mid: '#101024', music: 'space' },
  angel: { P: tpal('#6d3600', '#b66d24', '#ffb649', '#ffdb92', '#126d12', '#49b624', '#ffdb24'), sky: ['#ff6d24', '#ffdb92'], kind: 'jungle', grass: true, far: '#6d3600', mid: '#492400', music: 'cknux' },
  hydro: { P: tpal('#004949', '#249292', '#6ddbdb', '#dbffff', '#246d6d', '#49b6b6', '#6dffff'), sky: ['#2470b6', '#92dbff'], kind: 'hills', grass: false, far: '#2470b6', mid: '#246d92', music: 'lake' },
  smbw: { P: tpal('#002449', '#2449b6', '#6d92ff', '#dbffff', '#126d49', '#24b66d', '#ffdb24'), sky: ['#2449db', '#002492'], kind: 'hills', grass: false, far: '#002492', mid: '#001c6d', music: 'lake' },
  smwv: { P: tpal('#24246d', '#4949b6', '#9292db', '#dbdbff', '#246d6d', '#49b6b6', '#ffdb24'), sky: ['#000024', '#100036'], kind: 'cave', grass: false, far: '#100036', mid: '#24124f', music: 'cunder' },
  marble: { P: tpal('#36246d', '#6d49b6', '#b692ff', '#ffffff', '#126d12', '#49b624', '#ff6d24'), sky: ['#240036', '#6d2449'], kind: 'castle', tile: 'stone', grass: false, far: '#240024', mid: '#490024', music: 'ccastle' },
  laby: { P: tpal('#123624', '#246d49', '#49b66d', '#dbffb6', '#126d49', '#24b66d', '#ffdb24'), sky: ['#246d49', '#6db692'], kind: 'hills', tile: 'stone', grass: false, far: '#245b49', mid: '#124936', music: 'lake' },
  chem: { P: tpal('#24246d', '#4949db', '#9292ff', '#ffffff', '#6d2492', '#b649db', '#ffdb24'), sky: ['#100036', '#24246d'], kind: 'space', tile: 'checker', grass: false, far: '#100036', mid: '#24124f', music: 'chog2' },
  metro: { P: tpal('#492400', '#926d24', '#dbb649', '#ffffff', '#6d4924', '#b6926d', '#ff2449'), sky: ['#241200', '#6d3600'], kind: 'castle', grass: false, far: '#241200', mid: '#361c00', music: 'chog2' },
  mgz: { P: tpal('#6d4924', '#b6924a', '#dbdb92', '#ffffff', '#246d24', '#49b649', '#ffdb24'), sky: ['#49b6db', '#dbffdb'], kind: 'jungle', tile: 'stone', grass: true, far: '#6d6d49', mid: '#494924', music: 'cknux' },
  carnival: { P: tpal('#6d1236', '#b62449', '#ff6d92', '#ffdb24', '#6d1236', '#b62449', '#49dbff'), sky: ['#100024', '#36126d'], kind: 'casino', grass: false, far: '#241049', mid: '#100024', music: 'chog2' },
  sky: { P: tpal('#6d6d92', '#b6b6db', '#ffffff', '#ffdb24', '#6d6d92', '#b6b6db', '#ffdb24'), sky: ['#49b6ff', '#ffffff'], kind: 'sky', grass: false, far: '#dbdbff', mid: '#b6b6db', music: 'cknux' },
  mxhw: { P: tpal('#36364a', '#6d6d92', '#b6b6db', '#ffffff', '#24246d', '#4949b6', '#ffdb24'), sky: ['#000012', '#24124f'], kind: 'mega', tile: 'stone', grass: false, far: '#000012', mid: '#1c1236', lite: '#ffdb24', music: 'cmx' },
  mxice: { P: tpal('#246d92', '#49b6db', '#b6ffff', '#ffffff', '#246d92', '#49b6db', '#ffffff'), sky: ['#6db6db', '#dbffff'], kind: 'mega', tile: 'stone', grass: false, far: '#92dbff', mid: '#6db6db', lite: '#ffffff', music: 'cmx' },
  mxspark: { P: tpal('#493600', '#926d00', '#dbb624', '#ffff92', '#243624', '#496d49', '#ffff24'), sky: ['#000000', '#242400'], kind: 'mega', tile: 'brick', grass: false, far: '#000000', mid: '#2a2400', lite: '#ffff24', music: 'cmx' },
  mxsky: { P: tpal('#49496d', '#7a7a9e', '#b6b6db', '#ffffff', '#36364a', '#6d6d92', '#ff2449'), sky: ['#36496d', '#92a0b6'], kind: 'mega', tile: 'stone', grass: false, far: '#36496d', mid: '#4f5f80', lite: '#ffffff', music: 'cmx' },
  mxsig: { P: tpal('#241236', '#493670', '#9270b6', '#dbb6ff', '#241236', '#493670', '#ff2449'), sky: ['#000000', '#1c0a2a'], kind: 'mega', tile: 'stone', grass: false, far: '#000000', mid: '#1c0a2a', lite: '#ff2449', music: 'cmx' },
  mega1: { P: tpal('#24246d', '#4949b6', '#9292db', '#dbdbff', '#246d6d', '#49b6b6', '#6dffff'), sky: ['#000024', '#00006d'], kind: 'mega', tile: 'stone', grass: false, far: '#000024', mid: '#12124f', lite: '#6dffff', music: 'cmega' },
  megaf: { P: tpal('#6d2400', '#b64900', '#ff9249', '#ffdb92', '#6d2400', '#b64900', '#ff6d24'), sky: ['#240000', '#6d1200'], kind: 'mega', tile: 'brick', grass: false, far: '#240000', mid: '#4f1200', lite: '#ff9224', music: 'cmega' },
  megap: { P: tpal('#6d6d49', '#b6b692', '#f8f8db', '#ffffff', '#6d6d49', '#b6b692', '#ff2449'), sky: ['#244970', '#6d92b6'], kind: 'mega', tile: 'stone', grass: false, far: '#244970', mid: '#36598a', lite: '#ffffff', music: 'cmega' },
  wilee: { P: tpal('#242436', '#49496d', '#9292b6', '#dbdbff', '#36242a', '#6d4949', '#ff2449'), sky: ['#000000', '#240012'], kind: 'mega', tile: 'stone', grass: false, far: '#000000', mid: '#240012', lite: '#ff2449', music: 'cmega' },
  vania: { P: tpal('#36242a', '#6d4949', '#b69292', '#dbb6b6', '#243624', '#496d49', '#ff6d24'), sky: ['#100010', '#4f1236'], kind: 'vania', tile: 'stone', grass: false, far: '#1c0818', mid: '#2a1424', music: 'cvania' },
  vhall: { P: tpal('#4f1212', '#924924', '#db9249', '#ffdb92', '#4f1212', '#924924', '#ffdb24'), sky: ['#120000', '#360012'], kind: 'castle', tile: 'brick', grass: false, far: '#120000', mid: '#240000', music: 'cvania' },
  vclock: { P: tpal('#243649', '#496d92', '#92b6db', '#dbffff', '#243649', '#496d92', '#ffdb24'), sky: ['#000012', '#122436'], kind: 'vania', tile: 'stone', grass: false, far: '#0a1220', mid: '#122436', music: 'cvania' },
  vkeep: { P: tpal('#241224', '#492449', '#924992', '#db92db', '#241224', '#492449', '#ff2449'), sky: ['#000000', '#36001c'], kind: 'vania', tile: 'brick', grass: false, far: '#12000a', mid: '#240012', music: 'ccastle' },
  kgreen: { P: tpal('#924924', '#db9249', '#ffdb92', '#ffffff', '#249249', '#6ddb6d', '#ff92b6'), sky: ['#92dbff', '#ffffff'], kind: 'dream', grass: true, far: '#b6ffb6', mid: '#6ddb92', music: 'ckirby' },
  kcastle: { P: tpal('#6d3649', '#b66d92', '#ffb6db', '#ffffff', '#6d3649', '#b66d92', '#ffdb24'), sky: ['#ffb6db', '#ffdbff'], kind: 'castle', tile: 'brick', grass: false, far: '#db92b6', mid: '#b66d92', music: 'ckirby' },
  kfloat: { P: tpal('#924924', '#db9249', '#ffdb92', '#ffffff', '#249249', '#6ddb6d', '#ffdb24'), sky: ['#49b6ff', '#dbffff'], kind: 'dream', grass: true, far: '#92dbff', mid: '#49b6db', music: 'ckirby' },
  kcloud: { P: tpal('#9292b6', '#dbdbff', '#ffffff', '#ffdb24', '#9292b6', '#dbdbff', '#ff92b6'), sky: ['#ffb6db', '#dbdbff'], kind: 'sky', grass: false, far: '#ffffff', mid: '#dbdbff', music: 'ckirby' },
  kmt: { P: tpal('#6d3624', '#b66d49', '#ffb692', '#ffffff', '#6d3624', '#b66d49', '#ffdb24'), sky: ['#ff9249', '#ffdb92'], kind: 'dream', grass: false, far: '#db6d49', mid: '#b64924', music: 'ckirby' },
});
