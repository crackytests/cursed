'use strict';
// ===== DEAD AIR: art. 64px textures, 4-frame billboard sprites, portraits, first-person weapons — all painted at load =====
const ART = { tex: {}, spr: {}, wpn: {} };
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const hex = n => '#' + n.toString(16).padStart(6, '0');
function shade(c, k) { const r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16); const f = v => clamp(Math.round(v * k), 0, 255).toString(16).padStart(2, '0'); return '#' + f(r) + f(g) + f(b); }
function noiseFill(x, c, w, h, amt, seed = 1) { const r = makeRng(seed), id = x.getImageData(0, 0, w, h); for (let i = 0; i < id.data.length; i += 4) { const k = 1 + (r() - .5) * amt; id.data[i] *= k; id.data[i + 1] *= k; id.data[i + 2] *= k; } x.putImageData(id, 0, 0); }

// ---------- textures ----------
function paintTex(name) {
  const c = cv(64, 64), x = c.getContext('2d'), r = makeRng(hash32(name));
  const fill = col => { x.fillStyle = col; x.fillRect(0, 0, 64, 64); };
  const bricks = (base, mortar, bw, bh, jit) => { fill(mortar); for (let y = 0; y < 64; y += bh) for (let i = -1; i < 64 / bw + 1; i++) { const ox = (y / bh % 2) * bw / 2; x.fillStyle = shade(base, 1 + (r() - .5) * jit); x.fillRect(i * bw + ox + 1, y + 1, bw - 2, bh - 2); } };
  const planks = (base, n) => { fill(base); for (let i = 0; i < n; i++) { x.fillStyle = shade(base, .9 + r() * .25); x.fillRect(i * 64 / n, 0, 64 / n - 1, 64); x.fillStyle = shade(base, .55); x.fillRect(i * 64 / n + 64 / n - 1, 0, 1, 64); x.fillRect(i * 64 / n + 4, r() * 60, 2, 2); } };
  switch (name) {
    case 'rock': fill('#6a5e52'); for (let i = 0; i < 40; i++) { x.fillStyle = shade('#6a5e52', .7 + r() * .6); x.beginPath(); x.ellipse(r() * 64, r() * 64, 4 + r() * 10, 3 + r() * 6, r() * 3, 0, 7); x.fill(); } break;
    case 'dirt': fill('#6e5a40'); break;
    case 'minewall': fill('#5e4e3e'); for (let i = 0; i < 30; i++) { x.fillStyle = shade('#5e4e3e', .7 + r() * .5); x.fillRect(r() * 64, r() * 64, 6 + r() * 12, 3 + r() * 5); } x.fillStyle = '#6b4a28'; x.fillRect(0, 0, 8, 64); x.fillRect(56, 0, 8, 64); x.fillStyle = '#4a3018'; x.fillRect(7, 0, 1, 64); x.fillRect(56, 0, 1, 64); break;
    case 'beams': planks('#6b4a28', 4); x.fillStyle = '#3a2814'; x.fillRect(0, 28, 64, 8); break;
    case 'cryptwall': bricks('#5a5a62', '#2a2a30', 32, 16, .3); break;
    case 'flag': bricks('#4e4a46', '#2a2622', 32, 32, .35); break;
    case 'brick': bricks('#7a4a3a', '#3a2a24', 16, 8, .3); break;
    case 'wood': planks('#7a5a34', 5); break;
    case 'labwall': fill('#c8d0d0'); x.fillStyle = '#9aa8a8'; for (let i = 0; i <= 64; i += 32) { x.fillRect(i, 0, 1, 64); x.fillRect(0, i, 64, 1); } x.fillStyle = '#40c0a0'; x.fillRect(0, 44, 64, 3); break;
    case 'labfloor': fill('#8a9090'); x.fillStyle = '#6a7070'; for (let i = 0; i <= 64; i += 16) { x.fillRect(i, 0, 1, 64); x.fillRect(0, i, 64, 1); } break;
    case 'labceil': fill('#a8b0b0'); x.fillStyle = '#e8fff8'; x.fillRect(8, 26, 48, 12); break;
    case 'studiowall': fill('#3a2448'); for (let y = 0; y < 64; y += 8) for (let i = 0; i < 64; i += 8) { x.fillStyle = (y + i) % 16 ? '#30203c' : '#442c54'; x.beginPath(); x.moveTo(i + 4, y); x.lineTo(i + 8, y + 4); x.lineTo(i + 4, y + 8); x.lineTo(i, y + 4); x.fill(); } break;
    case 'carpet': fill('#5a1830'); x.strokeStyle = '#7a3048'; for (let i = 0; i < 64; i += 16) { x.strokeRect(i + 4, i % 32 + 4, 8, 8); } break;
    case 'rig': fill('#1a1a20'); x.strokeStyle = '#555'; x.lineWidth = 3; for (let i = 0; i < 64; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 16, 64); x.stroke(); } break;
    case 'adobe': fill('#b88a5a'); for (let i = 0; i < 18; i++) { x.fillStyle = shade('#b88a5a', .85 + r() * .25); x.fillRect(r() * 64, r() * 64, 10 + r() * 20, 4 + r() * 6); } x.strokeStyle = '#8a6040'; x.lineWidth = 1; for (let i = 0; i < 3; i++) { x.beginPath(); let a = r() * 64, b = r() * 64; x.moveTo(a, b); for (let k = 0; k < 4; k++) { a += (r() - .5) * 10; b += 4 + r() * 4; x.lineTo(a, b); } x.stroke(); } for (let i = 4; i < 64; i += 16) { x.fillStyle = '#5a3a1e'; x.beginPath(); x.arc(i, 6, 3, 0, 7); x.fill(); x.fillStyle = '#7a5030'; x.beginPath(); x.arc(i, 6, 1.5, 0, 7); x.fill(); } break;
    case 'plaster': fill('#d8c8a8'); for (let i = 0; i < 12; i++) { x.fillStyle = shade('#d8c8a8', .9 + r() * .15); x.fillRect(r() * 64, r() * 64, 12 + r() * 20, 6 + r() * 8); } x.fillStyle = '#8a7a6a'; x.fillRect(0, 58, 64, 6); break;
    case 'stone': bricks('#8a8072', '#5a524a', 21, 12, .25); break;
    case 'timber': fill('#c8b898'); x.fillStyle = '#5a3a1e'; x.fillRect(0, 0, 64, 5); x.fillRect(0, 59, 64, 5); x.fillRect(0, 0, 5, 64); x.fillRect(29, 0, 5, 64); x.beginPath(); x.lineWidth = 4; x.strokeStyle = '#5a3a1e'; x.moveTo(5, 59); x.lineTo(29, 5); x.stroke(); break;
    case 'roof': fill('#6a3a2a'); for (let y = 0; y < 64; y += 8) { x.fillStyle = '#4a2a1e'; x.fillRect(0, y + 7, 64, 1); for (let i = (y / 8 % 2) * 8; i < 64; i += 16) x.fillRect(i, y, 1, 8); } break;
    case 'roof2': fill('#4a5058'); for (let y = 0; y < 64; y += 6) { x.fillStyle = '#383e44'; x.fillRect(0, y + 5, 64, 1); } break;
    case 'roof3': planks('#6a5a40', 8); break;
    case 'ground': fill('#888'); break;
    case 'cobble': bricks('#7a7068', '#4a443e', 12, 10, .4); break;
    case 'door': planks('#5a3a1e', 4); x.fillStyle = '#c8a040'; x.fillRect(46, 30, 5, 5); x.fillStyle = '#2a1a0a'; x.fillRect(0, 0, 64, 3); break;
    case 'dungeondoor': planks('#4a3a2a', 4); x.fillStyle = '#2a2a2a'; x.fillRect(0, 10, 64, 6); x.fillRect(0, 48, 64, 6); x.fillStyle = '#888'; x.fillRect(48, 30, 6, 6); break;
    case 'window': fill('#202838'); x.fillStyle = '#5a3a1e'; x.fillRect(0, 0, 64, 6); x.fillRect(0, 58, 64, 6); x.fillRect(0, 0, 6, 64); x.fillRect(58, 0, 6, 64); x.fillRect(29, 0, 6, 64); x.fillRect(0, 29, 64, 6); break;
    case 'windowlit': fill('#f0c060'); x.fillStyle = '#5a3a1e'; x.fillRect(0, 0, 64, 6); x.fillRect(0, 58, 64, 6); x.fillRect(0, 0, 6, 64); x.fillRect(58, 0, 6, 64); x.fillRect(29, 0, 6, 64); x.fillRect(0, 29, 64, 6); break;
    case 'counter': planks('#7a4a24', 3); x.fillStyle = '#4a2a10'; x.fillRect(0, 0, 64, 8); break;
    case 'cloth': fill('#7a2830'); break;
    case 'shelf': fill('#5a3a1e'); for (let y = 0; y < 64; y += 16) { x.fillStyle = '#3a2410'; x.fillRect(0, y + 13, 64, 3); for (let i = 2; i < 62; i += 6) { x.fillStyle = ['#a03030', '#3060a0', '#c0a040', '#40804a', '#806040'][r.int(5)]; x.fillRect(i, y + 3 + r.int(3), 4, 10 - r.int(3)); } } break;
    case 'altar': bricks('#d8d0c0', '#a8a090', 32, 16, .1); x.fillStyle = '#c03080'; x.beginPath(); x.ellipse(32, 32, 10, 6, 0, 0, 7); x.fill(); x.fillStyle = '#20e080'; x.fillRect(29, 30, 6, 4); break;
    case 'wall': bricks('#9a8a70', '#6a5e4c', 32, 16, .2); break;
    // town landmarks
    case 'water': fill('#3a7898'); x.strokeStyle = '#8ac8e0'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(r() * 64, r() * 64, 3 + r() * 8, 0, 3); x.stroke(); } break;
    case 'steel': fill('#7a8088'); x.fillStyle = '#5a6068'; for (let i = 0; i < 64; i += 16) x.fillRect(0, i, 64, 2); break;
    case 'white': fill('#ece8e0'); break;
    case 'gold': fill('#c8a040'); x.fillStyle = '#f0d070'; for (let i = 0; i < 8; i++) x.fillRect(r() * 64, r() * 64, 14, 3); break;
    case 'needles': fill('#2a5a30'); x.fillStyle = '#3a7a40'; for (let i = 0; i < 40; i++) x.fillRect(r() * 64, r() * 64, 2, 6); break;
    case 'pumpkin': fill('#e07818'); x.fillStyle = '#b05008'; for (let i = 0; i < 64; i += 10) x.fillRect(i, 0, 2, 64); x.fillStyle = '#ffd040'; x.fillRect(22, 24, 6, 6); x.fillRect(38, 24, 6, 6); x.fillRect(20, 40, 24, 5); break;
    case 'neonpink': fill('#ff40b0'); x.fillStyle = '#ffd0f0'; x.fillRect(6, 6, 52, 4); x.fillRect(6, 54, 52, 4); break;
    case 'neoncyan': fill('#30e8f0'); x.fillStyle = '#d0ffff'; x.fillRect(8, 8, 48, 4); break;
    case 'neongold': fill('#ffc830'); x.fillStyle = '#fff0a0'; x.fillRect(6, 6, 52, 4); x.fillRect(6, 54, 52, 4); break;
    case 'clockface': fill('#f0ead8'); x.strokeStyle = '#2a2a2a'; x.lineWidth = 3; x.beginPath(); x.arc(32, 32, 26, 0, 7); x.stroke(); x.beginPath(); x.moveTo(32, 32); x.lineTo(32, 12); x.moveTo(32, 32); x.lineTo(46, 32); x.stroke(); break;
    case 'screen': { fill('#101420'); const C = ['#ff60c0', '#60e0ff', '#ffe060', '#80ff80', '#ffffff']; for (let y = 4; y < 60; y += 6) { x.fillStyle = C[(y / 6 | 0) % 5]; x.fillRect(4, y, 10 + r() * 6, 3); x.fillStyle = '#c0c8d8'; x.fillRect(18 + r() * 4, y, 14 + r() * 28, 3); } break; }
    default: fill('#f0f');
  }
  noiseFill(x, null, 64, 64, name === 'ground' ? .5 : .22, hash32(name + 'n'));
  return c;
}
function tex(name) { return ART.tex[name] || (ART.tex[name] = paintTex(name)); }

// ---------- sprite painting kit (32x48 canvas per frame for humans) ----------
function P(x) { // tiny pixel-art helpers
  return {
    r: (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); },
    e: (c, a, b, rx, ry) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, 7); x.fill(); },
    p: (c, pts) => { x.fillStyle = c; x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.fill(); },
    l: (c, w, pts) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.stroke(); },
    t: (c, s, a, b, sz = 6) => { x.fillStyle = c; x.font = `bold ${sz}px monospace`; x.textAlign = 'center'; x.fillText(s, a, b); },
    x,
  };
}
// humanoid body: o = {skin, shirt, pants, shoes, hair, hat, coat, f(frame)}
function body(q, o, f) {
  const walk = f === 1 ? 1 : f === 2 ? -1 : 0, atk = f === 3;
  q.r(o.shoes || '#2a2018', 10 + walk, 44, 5, 3); q.r(o.shoes || '#2a2018', 17 - walk, 44, 5, 3);
  q.r(o.pants, 11 + walk, 30, 4, 14); q.r(o.pants, 17 - walk, 30, 4, 14);
  q.r(o.shirt, 9, 17, 14, 14); if (o.coat) { q.r(o.coat, 8, 17, 4, 18); q.r(o.coat, 20, 17, 4, 18); }
  if (o.belt) q.r(o.belt, 9, 29, 14, 2);
  // arms
  q.r(o.sleeve || o.shirt, 5, 18, 4, 11); q.r(o.skin, 5, 29, 4, 3);
  if (atk) { q.r(o.sleeve || o.shirt, 23, 9, 4, 10); q.r(o.skin, 23, 6, 4, 3); } else { q.r(o.sleeve || o.shirt, 23, 18, 4, 11); q.r(o.skin, 23, 29, 4, 3); }
  // head
  q.r(o.skin, 13, 13, 6, 4); q.e(o.skin, 16, 9, o.bighead ? 7 : 5, o.bighead ? 6 : 5.5);
  if (o.face !== false) { q.r('#101010', 13 + (o.bighead ? -1 : 0), 8, 2, 2); q.r('#101010', 17 + (o.bighead ? 1 : 0), 8, 2, 2); q.r(shade(o.skin, .6), 15, 12, 3, 1); }
  if (o.hair) q.p(o.hair, [10.5, 9, 11, 4, 16, 2, 21, 4, 21.5, 9, 20, 6, 12, 6]);
  if (o.hat === 'cap') { q.r(o.hatc, 10, 2, 12, 4); q.r(o.hatc, 9, 5, 15, 2); }
  if (o.hat === 'helm') { q.e(o.hatc, 16, 6, 6, 5); q.r(o.hatc, 10, 6, 12, 3); q.r('#111', 12, 9, 8, 1); }
  if (o.hat === 'hood') { q.p(o.hatc, [9, 14, 10, 4, 16, 1, 22, 4, 23, 14, 20, 8, 12, 8]); }
  if (o.weapon) { const wx = atk ? 25 : 25, wy = atk ? 0 : 20; q.r(o.weapon, wx, wy, 2, 14); }
}
const LOOKS = { skins: ['#e8c098', '#c89870', '#a06a48', '#7a4a30', '#f0d8c0', '#d8a878'], shirts: ['#8a3a2a', '#3a5a8a', '#5a7a3a', '#8a7a3a', '#6a4a7a', '#c8c0a8', '#3a3a3a', '#a86a3a'], pants: ['#3a3020', '#2a2a3a', '#4a3a28', '#5a5a5a'], hair: ['#2a1a0a', '#6a4a1a', '#c8a050', '#8a2a10', '#d8d8d0', '#1a1a1a'] };
function npcLook(look, role, garb) {
  const r = makeRng(look), o = { skin: r.pick(LOOKS.skins), shirt: r.pick(LOOKS.shirts), pants: r.pick(LOOKS.pants), hair: r.pick(LOOKS.hair) };
  if (r.chance(.3)) { o.hat = 'cap'; o.hatc = r.pick(['#6a4a2a', '#3a3a3a', '#a08050']); }
  if (r.chance(.25)) o.coat = r.pick(['#4a3a2a', '#2a3a4a', '#5a2a2a']);
  if (role === 'guard') Object.assign(o, { shirt: '#8a8a90', sleeve: '#6a6a70', hat: 'helm', hatc: '#9a9aa0', belt: '#4a2a10', weapon: '#c0c0c8', coat: '#7a2020' });
  if (role === 'keeper') o.belt = '#c8b898';
  if (role === 'courtier') { o.coat = '#5a2a6a'; o.shirt = '#d8c8a0'; }
  if (role === 'ruler') { o.coat = '#7a1a2a'; o.shirt = '#c8a040'; o.hat = 'cap'; o.hatc = '#e0c040'; }
  // the job shows in the clothes
  if (garb === 'temple') Object.assign(o, { shirt: '#e8e0d0', sleeve: '#e8e0d0', pants: '#e8e0d0', coat: '#c03080', hat: null, belt: '#20c080' });
  if (garb === 'studio') Object.assign(o, { shirt: '#4a2a6a', sleeve: '#4a2a6a', pants: '#3a1a5a', coat: '#ff40c0', hat: 'hood', hatc: '#4a2a6a' });
  if (garb === 'bouncers') Object.assign(o, { shirt: '#101010', sleeve: '#101010', pants: '#202020', coat: null, hat: null, belt: '#c03030' });
  if (garb === 'nightshift') Object.assign(o, { shirt: '#2a2a3a', sleeve: '#2a2a3a', pants: '#1a1a2a', coat: null, hat: 'cap', hatc: '#1a1a1a' });
  if (garb === 'bank') Object.assign(o, { shirt: '#e8e8e0', coat: '#2a3a2a', belt: null });
  return o;
}
// the named cast: drawn from their reference sheets
const CAST = {
  ghost(q, f) { // white sheet, black oval eyes, fanged grin, glitchy cyan/magenta edges
    const s = f === 1 || f === 2 ? (f === 1 ? 1 : -1) : 0;
    q.p('#f4f0ff', [6, 46, 4, 20, 8, 8, 16, 3, 24, 8, 28, 20, 28 + s, 46, 24, 42, 20, 47, 16, 42, 12, 47, 8, 42]);
    q.p('#f4f0ff', [6, 22, 0, 14 + s, 2, 12, 8, 18]); q.p('#f4f0ff', [26, 22, 32, 12 - s, 30, 10, 24, 18]);
    for (let i = 0; i < 6; i++) { q.r(i % 2 ? '#40f0ff' : '#ff40c0', 3 + (i * 7) % 26, 12 + i * 6, 6 + (i * 3) % 5, 1); }
    q.e('#101018', 12, 14, 2.5, 3.5); q.e('#101018', 20, 14, 2.5, 3.5);
    q.p('#101018', [10, 20, 22, 20, 20, 25, 16, 26, 12, 25]); q.r('#f4f0ff', 12, 20, 2, 2); q.r('#f4f0ff', 18, 20, 2, 2);
  },
  linda(q, f) { // pink swept-up ponytail, pink eyeshadow, dark lips, black high-collar pinstripe uniform, pink tie
    body(q, { skin: '#f0d8cc', shirt: '#18141c', sleeve: '#18141c', pants: '#18141c', shoes: '#101010', face: false, belt: '#ff60b0' }, f);
    for (let i = 10; i < 23; i += 3) q.r('#ff60b0', i, 18, 1, 12);
    q.r('#18141c', 12, 13, 8, 4); q.p('#ff60b0', [15, 17, 17, 17, 18, 24, 16, 26, 14, 24]);
    q.p('#ff7ac0', [10, 9, 11, 3, 16, 1, 21, 3, 22, 9, 20, 5, 12, 5]); q.p('#ff7ac0', [19, 3, 26, 0, 29, 8, 26, 18, 24, 10, 22, 4]);
    q.r('#ff60b0', 12, 7, 3, 1); q.r('#ff60b0', 17, 7, 3, 1); q.r('#201018', 13, 8, 2, 2); q.r('#201018', 17, 8, 2, 2); q.r('#601830', 15, 12, 3, 1);
  },
  dyslexio(q, f) { // Old Face: dark projected head, magenta-ringed eyes with green waveform irises, magenta え nose, magenta bar mouth, green wireframe hands, Magneto helmet
    body(q, { skin: '#0c0c14', shirt: '#3a1a48', sleeve: '#3a1a48', pants: '#2a1238', coat: '#8a1a3a', face: false, bighead: true }, f);
    q.r('#40ff80', 5, 29, 4, 3); q.r('#40ff80', 23, f === 3 ? 6 : 29, 4, 3);
    q.e('#9a1a3a', 16, 6, 8, 6); q.r('#9a1a3a', 8, 6, 16, 4); q.r('#c03050', 15, 0, 2, 7); q.r('#9a1a3a', 7, 8, 3, 7); q.r('#9a1a3a', 22, 8, 3, 7);
    q.e('#ff30e0', 12.5, 9.5, 2.5, 1.6); q.e('#ff30e0', 19.5, 9.5, 2.5, 1.6); q.r('#30ff60', 11, 9, 3, 1); q.r('#30ff60', 18, 9, 3, 1);
    q.t('#ff30e0', 'え', 16, 14, 5); q.r('#ff30e0', 13, 15, 6, 2);
  },
  pilotx(q, f) { // spiky black hair, red headband, glowing yellow eye visor, 天 on the nose, pale teal coat
    body(q, { skin: '#b07850', shirt: '#4a4058', sleeve: '#a8d8d0', pants: '#3a3448', coat: '#a8d8d0', face: false }, f);
    q.p('#101010', [8, 10, 6, 2, 11, 5, 12, -1, 16, 3, 20, -1, 22, 4, 27, 1, 25, 9, 22, 6, 11, 6]);
    q.r('#d02020', 10, 6, 12, 2); q.e('#e8ff40', 13, 9, 2.6, 1.4); q.e('#e8ff40', 19, 9, 2.6, 1.4); q.r('#202010', 12.5, 8.5, 1, 1); q.r('#202010', 18.5, 8.5, 1, 1);
    q.t('#2a1a0a', '天', 16, 13, 4);
  },
  backupface(q, f) { // narrow administrative Face: dark head, simple magenta eyes, clipboard, grey suit
    body(q, { skin: '#141420', shirt: '#6a6a70', sleeve: '#6a6a70', pants: '#4a4a50', face: false }, f);
    q.r('#ff30e0', 12, 8, 3, 1); q.r('#ff30e0', 17, 8, 3, 1); q.r('#30ff60', 13, 8, 1, 1); q.r('#30ff60', 18, 8, 1, 1); q.r('#ff30e0', 14, 12, 4, 1);
    q.r('#a07040', 2, 22, 7, 9); q.r('#f0f0e0', 3, 23, 5, 7);
  },
  engine(q, f) { // the great sleeping Face (64 wide canvas drawn at 2x via scale)
    q.x.save(); q.x.scale(1, 1);
    q.e('#0a0a14', 16, 22, 15, 20); q.l('#20c0a0', .5, [3, 14, 8, 6, 16, 3, 24, 6, 29, 14, 30, 26, 24, 38, 8, 38, 2, 26, 3, 14]);
    for (let i = 0; i < 6; i++) q.l('#1a8070', .4, [3 + i * 5, 8, 6 + i * 4, 40]);
    q.e('#ff30e0', 10, 18, 4, 2); q.e('#ff30e0', 22, 18, 4, 2); q.e('#0a0a14', 10, 18, 3.2, 1.3); q.e('#0a0a14', 22, 18, 3.2, 1.3);
    q.l('#30ff60', .6, [7.5, 18, 8.5, 17, 9.5, 19, 10.5, 17, 11.5, 19, 12.5, 18]); q.l('#30ff60', .6, [19.5, 18, 20.5, 17, 21.5, 19, 22.5, 17, 23.5, 19, 24.5, 18]);
    q.t('#ff30e0', 'え', 16, 27, 7); q.r('#ff30e0', 11, 31, 10, 2.5);
    q.x.restore();
  },
};
const MON = {
  rat(q, f) { const s = f === 1 ? 1 : f === 2 ? -1 : 0; q.e('#6a5a4a', 16, 40, 10, 6); q.e('#7a6a5a', 7, 38, 5, 4); q.r('#f04040', 4, 37, 1, 1); q.r('#c08080', 26, 40, 6, 1); q.r('#4a3a2a', 9 + s, 45, 2, 3); q.r('#4a3a2a', 20 - s, 45, 2, 3); q.e('#c08080', 6, 34, 2, 2); if (f === 3) q.r('#fff', 2, 39, 3, 2); },
  bat(q, f) { const w = f === 1 ? -4 : f === 2 ? 4 : 0; q.e('#3a2a3a', 16, 20, 4, 5); q.p('#4a3a4a', [12, 18, 0, 12 + w, 2, 22, 6, 20, 8, 24, 12, 22]); q.p('#4a3a4a', [20, 18, 32, 12 + w, 30, 22, 26, 20, 24, 24, 20, 22]); q.r('#40e0ff', 14, 18, 1, 1); q.r('#40e0ff', 17, 18, 1, 1); for (let i = 0; i < 3; i++) q.r('#40e0ff', 4 + i * 10, 14 + i * 3, 4, 1); },
  spider(q, f) { const s = f % 2 ? 1 : -1; q.e('#5a6a3a', 16, 38, 8, 6); q.e('#4a5a2a', 16, 31, 5, 4); for (let i = 0; i < 4; i++) { q.l('#3a4a1a', 1.5, [12, 36, 3, 30 + i * 4 + s, 1, 42 + i * 2]); q.l('#3a4a1a', 1.5, [20, 36, 29, 30 + i * 4 - s, 31, 42 + i * 2]); } q.r('#ff4040', 14, 30, 1, 1); q.r('#ff4040', 17, 30, 1, 1); },
  imp(q, f) { body(q, { skin: '#c04040', shirt: '#c04040', pants: '#a03030', shoes: '#a03030' }, f); q.p('#e0e040', [9, 6, 11, 0, 13, 5]); q.p('#e0e040', [19, 5, 21, 0, 23, 6]); q.r('#f8f8f8', 2, 2, 10, 6); q.r('#404040', 3, 4, 8, 1); q.r('#404040', 3, 6, 5, 1); },
  skeleton(q, f) { const s = f === 1 ? 1 : f === 2 ? -1 : 0; q.e('#e0dccc', 16, 8, 5, 5); q.r('#101010', 13, 7, 2, 2); q.r('#101010', 17, 7, 2, 2); q.r('#101010', 14, 11, 4, 1); q.r('#e0dccc', 15, 13, 2, 16); for (let i = 0; i < 4; i++) q.r('#e0dccc', 11, 16 + i * 3, 10, 1); q.r('#e0dccc', 12 + s, 29, 2, 16); q.r('#e0dccc', 18 - s, 29, 2, 16); q.r('#e0dccc', 7, 16, 2, 12); q.r('#e0dccc', 23, f === 3 ? 6 : 16, 2, 12); q.r('#808890', 25, f === 3 ? 0 : 16, 2, 14); },
  whitesuit(q, f) { body(q, { skin: '#d8b090', shirt: '#f0f0f0', sleeve: '#e8e8e8', pants: '#e8e8e8', shoes: '#f8f8f8', hair: '#2a2a2a', weapon: '#606068' }, f); q.r('#101010', 12, 7, 8, 2); q.r('#202020', 15, 18, 2, 10); },
  zombie(q, f) { body(q, { skin: '#8a9a7a', shirt: '#5a5040', pants: '#3a3428', face: false }, f); q.r('#101010', 13, 7, 2, 2); q.r('#101010', 17, 7, 2, 2); q.e('#2a0a0a', 16, 12, 3, 2); q.t('#ffe040', 'HA', 6, 4, 5); q.t('#ffe040', 'HA', 26, 10, 5); },
  hackmage(q, f) { body(q, { skin: '#c89870', shirt: '#2a3a2a', sleeve: '#2a3a2a', pants: '#2a3a2a', coat: '#203020', hat: 'hood', hatc: '#203020' }, f); q.r('#40ff80', 3, 26, 8, 5); q.r('#103020', 4, 27, 6, 3); if (f === 3) q.e('#ff8020', 25, 5, 3, 3); },
  deadair(q, f) { const s = f === 1 ? 1 : f === 2 ? -1 : 0; q.p('#9a9aa8', [6, 46, 5, 18, 10, 6, 16, 3, 22, 6, 27, 18, 26 + s, 46, 22, 42, 16, 46, 10, 42]); const r = makeRng(f + 7); for (let i = 0; i < 70; i++) q.r(r.chance(.5) ? '#d8d8e0' : '#505060', 6 + r() * 20, 6 + r() * 38, 1, 1); q.r('#101010', 11, 12, 3, 3); q.r('#101010', 18, 12, 3, 3); },
  husk(q, f) { body(q, { skin: '#f0dcdc', shirt: '#f0dcdc', sleeve: '#e8d0d0', pants: '#e8d0d0', shoes: '#e0c8c8', face: false }, f); q.r('#303030', 13, 8, 2, 1); q.r('#303030', 17, 8, 2, 1); q.l('#806060', .7, [12, 4, 14, 9, 13, 13]); q.l('#806060', .7, [20, 20, 17, 26, 19, 30]); q.r('#ff80b0', 10, 4, 12, 2); },
  bouncer(q, f) { body(q, { skin: '#a06a48', shirt: '#101010', sleeve: '#101010', pants: '#202020', hair: '#101010', weapon: '#505050' }, f); q.t('#f0f0f0', 'SEC', 16, 25, 5); },
  golem(q, f) { const s = f === 1 ? 1 : f === 2 ? -1 : 0; q.r('#3a3a40', 6, 14, 20, 22); q.e('#202024', 12, 22, 4, 4); q.e('#202024', 21, 22, 4, 4); q.e('#505058', 12, 22, 2, 2); q.e('#505058', 21, 22, 2, 2); q.r('#3a3a40', 8 + s, 36, 6, 11); q.r('#3a3a40', 18 - s, 36, 6, 11); q.r('#3a3a40', 1, 15, 5, 16); q.r('#3a3a40', 26, f === 3 ? 4 : 15, 5, 16); q.l('#888', 1.5, [26, 14, 30, 2, 18, 0]); q.e('#202020', 16, 2, 4, 2.5); q.r('#ff3030', 14, 16, 4, 2); },
  focus(q, f) { body(q, { skin: '#d8b090', shirt: '#4a6a8a', sleeve: '#4a6a8a', pants: '#2a3a4a' }, f); q.e('#c89870', 8, 9, 4, 4); q.e('#e8c098', 24, 9, 4, 4); q.r('#101010', 6, 8, 1, 1); q.r('#101010', 9, 8, 1, 1); q.r('#101010', 23, 8, 1, 1); q.r('#101010', 26, 8, 1, 1); q.r('#c0a070', 1, 22, 6, 8); q.r('#f8f8f0', 2, 23, 4, 6); },
  wraith(q, f) { const s = f === 1 ? 1 : f === 2 ? -1 : 0; q.p('#18182a', [6, 46, 4, 14, 10, 4, 16, 1, 22, 4, 28, 14, 26 + s, 46, 20, 38, 16, 44, 12, 38]); const r = makeRng(f + 3); for (let i = 0; i < 40; i++) q.r(r.chance(.5) ? '#4040ff' : '#8080ff', 6 + r() * 20, 10 + r() * 34, 1, 1); q.e('#a0e0ff', 12, 12, 2, 1.5); q.e('#a0e0ff', 20, 12, 2, 1.5); },
  sponsor(q, f) { body(q, { skin: '#a02020', shirt: '#801818', sleeve: '#a02020', pants: '#601010', shoes: '#401010', face: false }, f); q.p('#d0c080', [8, 7, 4, -1, 11, 4]); q.p('#d0c080', [24, 7, 28, -1, 21, 4]); q.r('#ffe040', 12, 7, 3, 2); q.r('#ffe040', 17, 7, 3, 2); q.e('#ffe040', 16, 23, 4, 4); q.t('#801818', '$', 16, 26, 7); },
  exec(q, f) { body(q, { skin: '#d8b090', shirt: '#1a1a24', sleeve: '#1a1a24', pants: '#1a1a24', shoes: '#0a0a0a', hair: '#8a8a8a' }, f); q.p('#ff2040', [15, 17, 17, 17, 18, 26, 16, 28, 14, 26]); q.r('#4a2a10', 1, 28, 8, 6); q.r('#c0a040', 4, 27, 2, 1); },
  guard(q, f) { body(q, npcLook(1, 'guard'), f); },
};
const FLORA = {
  sage(q) { for (let i = 0; i < 9; i++) q.e(i % 2 ? '#8a9a7a' : '#6a7a5a', 8 + (i * 7) % 18, 34 + (i * 5) % 10, 6, 5); },
  juniper(q) { q.r('#4a3020', 14, 34, 4, 14); q.e('#2a4a2a', 16, 22, 12, 15); q.e('#3a5a32', 13, 18, 7, 8); },
  pinyon(q) { q.r('#4a3020', 14, 36, 4, 12); q.e('#3a5a2a', 16, 26, 13, 12); },
  pine(q) { q.r('#4a3020', 14, 38, 4, 10); for (let i = 0; i < 4; i++) q.p(i % 2 ? '#2a4a2a' : '#22422a', [16, i * 9, 4 + i * 1.5, 16 + i * 8, 28 - i * 1.5, 16 + i * 8]); },
  cactus(q) { q.r('#6a6a3a', 14, 18, 4, 30); q.r('#6a6a3a', 6, 14, 3, 12); q.r('#6a6a3a', 6, 24, 10, 3); q.r('#6a6a3a', 23, 8, 3, 14); q.r('#6a6a3a', 16, 20, 9, 3); q.e('#4a6a2a', 7, 12, 4, 3); q.e('#4a6a2a', 24, 7, 4, 3); q.e('#4a6a2a', 16, 16, 4, 3); },
  rock(q) { q.e('#7a6e60', 16, 40, 13, 8); q.e('#9a8e80', 13, 37, 7, 4); },
  bones(q) { q.e('#e8e0d0', 16, 42, 6, 4); q.l('#e8e0d0', 2, [10, 40, 3, 34, 1, 36]); q.l('#e8e0d0', 2, [22, 40, 29, 34, 31, 36]); q.r('#202020', 13, 41, 2, 2); q.r('#202020', 17, 41, 2, 2); },
  reed(q) { for (let i = 0; i < 9; i++) q.l(i % 2 ? '#7a8a4a' : '#5a6a3a', 1.2, [8 + i * 2, 48, 6 + i * 2.4, 22 + (i * 7) % 12]); },
  cottonwood(q) { q.r('#5a4a3a', 13, 28, 6, 20); q.e('#5a7a3a', 16, 16, 15, 14); q.e('#6a8a42', 11, 12, 7, 7); },
};
const FALLBACK_PROP = (c1, c2) => q => { q.e(c1, 16, 30, 10, 14); q.e(c2, 16, 26, 5, 6); };
for (const [k, a, b] of [['joshua', '#6a6a3a', '#4a5a2a'], ['tufa', '#b8b0a0', '#a09888'], ['mushroom', '#d03030', '#f0f0f0'], ['card', '#f0f0f0', '#d02030'], ['teacup', '#f0f0f8', '#4080c0'], ['clock', '#c0a040', '#f0f0e0'],
  ['door', '#7a5a34', '#c0a040'], ['stairs', '#7a5a34', '#5a3a1a'], ['chess', '#d0c8b8', '#a09888'], ['slot', '#c0c0c8', '#e04040'], ['neoncactus', '#ff40c0', '#40ff80'], ['flamingo', '#ff80b0', '#f0f0f0'],
  ['car', '#a04030', '#c0c0c0'], ['rockface', '#9a8a70', '#6a5a48'], ['signpost', '#7a5a34', '#c8a868'], ['pole', '#5a3a1a', '#7a5a34'], ['billboard', '#c8a868', '#d04040'], ['motelsign', '#ff4080', '#40e0ff']]) {
  FLORA[k] = FALLBACK_PROP(a, b);
}
const DECO = {
  crate(q) { q.r('#8a6a3a', 6, 28, 20, 20); q.l('#5a3a1a', 2, [6, 28, 26, 48]); q.l('#5a3a1a', 2, [26, 28, 6, 48]); },
  barrel(q) { q.e('#7a5a3a', 16, 38, 9, 10); q.r('#3a3a3a', 7, 32, 18, 2); q.r('#3a3a3a', 7, 43, 18, 2); },
  cart(q) { q.r('#6a4a2a', 3, 30, 26, 10); q.e('#3a2a1a', 8, 42, 5, 5); q.e('#3a2a1a', 24, 42, 5, 5); q.e('#888', 16, 28, 9, 4); },
  bones(q) { FLORA.bones(q); },
  mushroom(q) { q.r('#d8d0b0', 14, 36, 4, 12); q.e('#40c0a0', 16, 34, 9, 5); q.r('#e0fff0', 11, 32, 2, 2); },
  coffin(q) { q.p('#4a3020', [10, 48, 8, 30, 12, 20, 20, 20, 24, 30, 22, 48]); q.r('#8a6a40', 15, 26, 2, 12); q.r('#8a6a40', 12, 30, 8, 2); },
  urn(q) { q.e('#8a7a6a', 16, 40, 7, 8); q.r('#8a7a6a', 13, 28, 6, 6); q.r('#5a4a3a', 12, 27, 8, 2); },
  banner(q) { q.r('#3a3a3a', 15, 0, 2, 48); q.r('#8a1a2a', 6, 4, 20, 28); q.p('#8a1a2a', [6, 32, 16, 38, 26, 32]); q.e('#e0c040', 16, 16, 5, 5); },
  table(q) { q.r('#7a5a34', 2, 30, 28, 4); q.r('#5a3a1a', 4, 34, 3, 14); q.r('#5a3a1a', 25, 34, 3, 14); q.r('#e0e0d0', 10, 27, 4, 3); },
  console(q) { q.r('#5a6a6a', 4, 24, 24, 24); q.r('#102020', 7, 27, 18, 10); q.r('#40ff80', 9, 30, 10, 1); q.r('#40ff80', 9, 33, 6, 1); for (let i = 0; i < 4; i++) q.r(['#f04040', '#40f040', '#f0e040', '#4080f0'][i], 8 + i * 4, 41, 2, 2); },
  tank(q) { q.r('#6a7a7a', 8, 42, 16, 6); q.r('#40c0a0', 9, 8, 14, 34); q.r('#a0fff0', 11, 10, 3, 28); q.e('#305a50', 16, 26, 4, 6); q.r('#6a7a7a', 8, 4, 16, 5); },
  camera(q) { q.l('#2a2a2a', 2, [16, 48, 16, 30]); q.l('#2a2a2a', 2, [16, 48, 8, 48]); q.l('#2a2a2a', 2, [16, 48, 24, 48]); q.r('#3a3a3a', 8, 20, 16, 10); q.e('#101010', 6, 25, 3, 4); q.e('#f03030', 22, 22, 1, 1); },
  light(q) { q.l('#2a2a2a', 2, [16, 48, 16, 14]); q.r('#3a3a3a', 9, 6, 14, 10); q.e('#fff8c0', 16, 11, 5, 4); },
  chair(q) { q.r('#6a2a5a', 8, 30, 16, 4); q.r('#6a2a5a', 8, 16, 3, 18); q.r('#3a1a3a', 9, 34, 2, 14); q.r('#3a1a3a', 21, 34, 2, 14); q.t('#fff', 'DIR', 10, 22, 4); },
  rock(q) { FLORA.rock(q); },
  torch(q, f) { q.r('#5a3a1a', 15, 22, 3, 14); q.e(f % 2 ? '#ffd040' : '#ff9020', 16.5, 18 - (f % 2), 4, 6); q.e('#fff0a0', 16.5, 19, 2, 3); },
  loot(q) { q.e('#7a5a3a', 16, 42, 10, 6); q.e('#8a6a4a', 14, 38, 6, 5); q.r('#e0c040', 20, 40, 3, 2); q.r('#e0c040', 9, 43, 3, 2); },
  chest(q) { q.r('#6a4a24', 5, 30, 22, 18); q.e('#7a5a2a', 16, 30, 11, 5); q.r('#c8a040', 5, 36, 22, 2); q.r('#c8a040', 15, 34, 3, 5); },
  remains(q) { q.e('#5a2018', 16, 44, 12, 4); q.e('#e8e0d0', 12, 42, 4, 2); q.e('#6a3020', 20, 42, 5, 3); },
  quest(q, f) { q.e('#2a2a2a', 16, 44, 9, 3); q.e(f % 2 ? '#ffe060' : '#ffffff', 16, 34, 5, 5); q.t('#802000', '!', 16, 37, 8); },
  sign(q) { q.r('#4a3018', 2, 4, 28, 20); q.r('#c8a868', 4, 6, 24, 16); },
};
for (const k of ['card', 'teacup', 'clock', 'door', 'stairs', 'chess', 'slot', 'flamingo']) DECO[k] = DECO[k] || FLORA[k];
// spritesheet: 4 frames of 32x48 side by side
function sheet(key, draw, scale = 1) {
  if (ART.spr[key]) return ART.spr[key];
  const c = cv(32 * 4 * scale, 48 * scale), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  for (let f = 0; f < 4; f++) { x.save(); x.translate(f * 32 * scale, 0); x.scale(scale, scale); x.beginPath(); x.rect(0, 0, 32, 48); x.clip(); draw(P(x), f); x.restore(); }
  return ART.spr[key] = c;
}
// generated art (tools/dagen.js -> tools/dapack.py): sheets in spr/, sizes in spr/sprites.js. The painted art below is the fallback.
const GEN = {};
// Static first-person poses, in row-major order on the 4-by-4 sheet.
const VIEWMODELS = [
  'dagger', 'shortsword', 'longsword', 'broadsword',
  'claymore', 'axe', 'waraxe', 'mace',
  'flail', 'boompole', 'warhammer', 'shortbow',
  'longbow', 'fist',
];
const WPN_ART = {};
const HANDLESS_WPN_ART = {};
// Source rectangle, off-screen grip pivot, and HUD height multiplier.
const HANDLESS_ATLASES = [
  ['spr/viewmodels-handless.png', {
    dagger:     [0, 0, 314, 314, 194, 244, .49],
    longsword:  [628, 0, 314, 324, 836, 252, .67],
    broadsword: [942, 0, 312, 324, 1154, 253, .67],
    axe:        [0, 324, 316, 312, 213, 535, .61],
    waraxe:     [316, 324, 312, 312, 519, 538, .72],
    flail:      [628, 324, 310, 312, 839, 534, .65],
    boompole:   [938, 324, 316, 312, 1165, 550, .71],
    warhammer:  [0, 636, 316, 307, 214, 848, .69],
    shortbow:   [316, 636, 312, 307, 471, 853, .66],
    longbow:    [0, 943, 314, 311, 171, 1152, .79],
  }],
  ['spr/viewmodels-handless-heavy.png', {
    claymore: [0, 0, 887, 887, 583, 575, .79],
    mace:     [887, 0, 887, 887, 1497, 612, .67],
  }],
];
function loadHandlessShortsword() {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () => {
      image.gripPivot = [.65, .74];
      HANDLESS_WPN_ART.shortsword = image;
      resolve();
    };
    image.onerror = () => resolve();
    image.src = 'spr/shortsword-handless.png';
  });
}
function loadViewmodels() {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () => {
      const size = image.width / 4;
      if (image.width !== image.height || !Number.isInteger(size)) {
        resolve(false);
        return;
      }
      VIEWMODELS.forEach((id, i) => {
        const c = cv(size, size);
        c.getContext('2d').drawImage(image, (i % 4) * size, Math.floor(i / 4) * size,
          size, size, 0, 0, size, size);
        c.viewmodel = true;
        WPN_ART[id] = c;
      });
      resolve(true);
    };
    image.onerror = () => resolve(false);
    image.src = 'spr/viewmodels.png';
  });
}
function loadSprites() {
  const viewmodels = loadViewmodels();
  const handless = loadHandlessShortsword();
  if (typeof SPRITES === 'undefined') return Promise.all([viewmodels, handless]);
  const load = n => new Promise(resolve => {
    const im = new Image();
    im.onload = () => {
      const c = cv(im.width, im.height);
      c.getContext('2d').drawImage(im, 0, 0);
      c.aspect = SPRITES[n].w / SPRITES[n].h;
      c.fig = SPRITES[n].fig ? SPRITES[n].h / SPRITES[n].fig : 1;
      c.gen = 1;
      GEN[n] = c;
      resolve();
    };
    im.onerror = () => resolve();
    im.src = 'spr/' + n + '.png';
  });
  const names = Object.keys(SPRITES);
  const scenery = Promise.all(names.filter(n => !n.startsWith('w_')).map(load));
  const weapons = viewmodels.then(ok => ok || Promise.all(names.filter(n => n.startsWith('w_')).map(load)));
  return Promise.all([scenery, weapons, handless]);
}
function genName(e) {
  if (e.spr) return e.spr; // someone you met as a monster, met again as a person (ripple.js)
  if (e.type === 'mon') return 'm_' + e.kind;
  if (e.role === 'ghost') return 'c_ghost'; if (e.role === 'engine') return 'c_engine';
  if (e.role === 'caterpillar' || e.role === 'hatter' || e.role === 'waitress') return 'n_' + e.role;
  if (e.role === 'ruler') return 'c_' + (REGIONS[W.locs[G.where.loc].reg].c || 'x');
  if (e.role === 'guard') return 'm_guard';
  if (e.garb) return 'n_' + e.garb;
  if (e.role === 'keeper') return 'n_keeper'; if (e.role === 'courtier') return 'n_courtier';
  return 'n_commoner' + (1 + e.look % 8);
}
function decoSheet(kind) { return GEN['d_' + kind] || GEN['p_' + kind] || sheet('d:' + kind, (q, f) => DECO[kind](q, f)); }
function entSheet(e) {
  const g = GEN[genName(e)] || (e.role === 'ruler' && GEN.n_ruler); if (g) return g;
  if (e.type === 'mon') return sheet('m:' + e.kind, MON[MONSTERS[e.kind].spr]);
  if (e.role === 'ghost') return sheet('c:ghost', CAST.ghost);
  if (e.role === 'engine') return sheet('c:engine', CAST.engine, 2);
  if (e.role === 'ruler') { const c = REGIONS[W.locs[G.where.loc].reg].c; if (CAST[c]) return sheet('c:' + c, CAST[c]); }
  const v = e.role === 'guard' ? 'guard' : (e.look % 40);
  return sheet('n:' + v + ':' + e.role + ':' + (e.garb || ''), (q, f) => body(q, npcLook(e.role === 'guard' ? 1 : e.look, e.role, e.garb), f));
}
// a head-and-shoulders portrait from any sheet
function portraitOf(e, size = 96) {
  const s = entSheet(e), c = cv(size, size), x = c.getContext('2d'); x.imageSmoothingEnabled = !OPTS.retro;
  x.fillStyle = '#1a1410'; x.fillRect(0, 0, size, size);
  if (s.gen) { const fw = s.width / 4, side = Math.min(fw * .8, s.height * .4); x.drawImage(s, (fw - side) / 2, 0, side, side, 0, 0, size, size); return c; }
  const sc = s.width / 128; // sheet scale
  x.drawImage(s, 4 * sc, 0, 24 * sc, 24 * sc, 0, 0, size, size);
  return c;
}
function playerPortrait(p, size = 96) {
  const R = RACES.find(r => r.id === p.race), c = cv(32, 32), x = c.getContext('2d'), q = P(x);
  q.r('#1a1410', 0, 0, 32, 32);
  const o = { skin: R.skin, shirt: '#5a4a3a', pants: '#3a3020', hair: p.race === 'visitor' ? null : '#3a2a1a', bighead: p.race === 'visitor' || p.race === 'face' };
  if (p.race === 'visitor') { o.hat = 'cap'; o.hatc = '#1a1a1a'; }
  x.save(); x.scale(1.4, 1.4); x.translate(-5, 2); body(q, o, 0); x.restore();
  if (p.race === 'cat') { q.p('#e08a2a', [7, 6, 9, 0, 12, 5]); q.p('#e08a2a', [20, 5, 23, 0, 25, 6]); q.r('#40c040', 12, 13, 2, 2); q.r('#40c040', 18, 13, 2, 2); }
  if (p.race === 'face') { q.r('#ff30e0', 11, 13, 4, 2); q.r('#ff30e0', 18, 13, 4, 2); q.r('#ff30e0', 14, 19, 5, 1); }
  if (p.race === 'lindoid') { q.r('#ff80b0', 8, 3, 16, 3); }
  if (p.race === 'wraith') { q.r('#a0a0ff', 11, 13, 3, 2); q.r('#a0a0ff', 18, 13, 3, 2); }
  const out = cv(size, size), y = out.getContext('2d'); y.imageSmoothingEnabled = !OPTS.retro; y.drawImage(c, 0, 0, size, size); return out;
}

// ---------- first-person weapons (drawn on the HUD canvas) ----------
const MAT_COL = { iron: '#7a7a80', steel: '#b0b4bc', silver: '#e0e4ec', chrome: '#a8d0f0', gold: '#e8c040', platinum: '#f0f0f8', neon: '#ff40d0', diamond: '#a0fff8', static: '#c8c8d0' };
function weaponArt(it, skin) {
  const viewmodel = WPN_ART[it ? it.id : 'fist'];
  if (viewmodel) return viewmodel;
  const g = GEN['w_' + (it ? it.id : 'fist')]; if (g) return g;
  const key = (it ? it.id + it.mat : 'fist') + skin;
  if (ART.wpn[key]) return ART.wpn[key];
  const c = cv(80, 80), x = c.getContext('2d'), q = P(x), m = it ? MAT_COL[it.mat] : null, dk = m ? shade(m, .6) : null;
  const hand = () => { // sleeve from the bottom-right corner, then a gripping fist
    q.p('#5a4030', [44, 66, 60, 64, 80, 80, 52, 80]); q.p('#4a3020', [52, 72, 66, 70, 80, 80, 60, 80]);
    q.r(skin, 43, 54, 15, 12); q.r(shade(skin, .82), 43, 57, 15, 1); q.r(shade(skin, .82), 43, 60, 15, 1); q.r(shade(skin, .82), 43, 63, 15, 1);
    q.r(shade(skin, .9), 40, 55, 4, 8); q.r(shade(skin, 1.12), 45, 54, 11, 2); };
  const id = it ? it.id : 'fist';
  if (id === 'fist') { hand(); q.r(shade(skin, .7), 42, 60, 20, 3); }
  else if (['dagger', 'shortsword', 'longsword', 'broadsword', 'claymore'].includes(id)) {
    const L = { dagger: 20, shortsword: 34, longsword: 48, broadsword: 46, claymore: 58 }[id], w = id === 'broadsword' || id === 'claymore' ? 7 : 5;
    q.p(m, [50 - w / 2, 58, 50 + w / 2, 58, 50 + w / 2 - 1, 58 - L, 50, 58 - L - 5, 50 - w / 2 + 1, 58 - L]); q.r(dk, 49, 58 - L, 1, L); q.r('#5a4020', 40, 57, 20, 4); hand();
  } else if (id === 'axe' || id === 'waraxe') { q.r('#6a4a28', 48, 18, 4, 50); q.p(m, [52, 18, 70, 10, 72, 34, 52, 30]); if (id === 'waraxe') q.p(m, [48, 18, 30, 10, 28, 34, 48, 30]); hand(); }
  else if (id === 'mace' || id === 'flail' || id === 'warhammer') { q.r('#6a4a28', 48, 26, 4, 42); if (id === 'warhammer') q.r(m, 36, 14, 28, 14); else q.e(m, 50, 20, 9, 9); if (id !== 'warhammer') for (let i = 0; i < 6; i++) q.r(dk, 50 + Math.cos(i) * 9 - 1, 20 + Math.sin(i) * 9 - 1, 3, 3); hand(); }
  else if (id === 'boompole') { q.r('#3a3a3a', 48, 0, 4, 70); q.e('#2a2a2a', 50, 6, 6, 8); q.r(m, 46, 12, 8, 2); hand(); }
  else if (id === 'shortbow' || id === 'longbow') { // held upright, grip in the fist, arrow nocked and pointing ahead
    const h = id === 'longbow' ? 56 : 44, top = 58 - h, bot = 58 + h * .45;
    x.strokeStyle = '#6a4a28'; x.lineWidth = 4; x.beginPath(); x.moveTo(60, top); x.quadraticCurveTo(30, 58, 60, bot); x.stroke();
    q.l('#d8d0c0', 1, [60, top, 60, bot]); q.l('#8a6a40', 2, [56, 76, 52, top + 6]); q.p(m || '#888', [52, top, 49, top + 7, 55, top + 7]); hand(); }
  if (it && it.mat === 'neon') { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .3; x.drawImage(c, 0, 0); }
  return ART.wpn[key] = c;
}
// HUD icons for the four interaction modes
function modeIcon(mode) { const c = cv(16, 16), q = P(c.getContext('2d')); ({ grab: () => { q.e('#e0c098', 8, 9, 5, 5); q.r('#e0c098', 4, 3, 2, 6); q.r('#e0c098', 7, 2, 2, 6); q.r('#e0c098', 10, 3, 2, 6); }, steal: () => { q.e('#2a2a2a', 8, 9, 6, 5); q.t('#e0c040', '$', 8, 12, 8); }, info: () => { q.e('#3060c0', 8, 8, 7, 7); q.t('#fff', 'i', 8, 12, 9); }, talk: () => { q.e('#e8e8e0', 8, 7, 7, 5); q.p('#e8e8e0', [4, 10, 3, 15, 8, 11]); } })[mode](); return c; }

// The personal ending cards share the scene's own sprite and facade art.
const STORY_PLATES = {
  c_linda: ['fa_vegas_palace_neon', 'c_linda'],
  c_lindalite: ['fa_vegas_general', 'c_lindalite'],
  n_caterpillar: ['p_joshua', 'n_caterpillar'],
  fa_mining_studio: ['fa_mining_studio', 'd_chair'],
  fa_vegas_studio_neon: ['fa_vegas_studio_neon', 'n_commoner4'],
  d_console: ['fa_mining_tavern', 'd_console'],
};
function paintStoryPlate(ctx, key) {
  const [place, subject] = STORY_PLATES[key];
  const plate = cv(320, 200), x = plate.getContext('2d'); x.imageSmoothingEnabled = false;
  const sky = x.createLinearGradient(0, 0, 0, 200);
  sky.addColorStop(0, '#201d37'); sky.addColorStop(.55, '#96665c'); sky.addColorStop(.64, '#503b49'); sky.addColorStop(1, '#201a28');
  x.fillStyle = sky; x.fillRect(0, 0, 320, 200);
  const r = makeRng(hash32(key));
  x.fillStyle = '#bfb2aa';
  for (let i = 0; i < 56; i++) x.fillRect(r.int(320), r.int(64), 1, 1);
  x.fillStyle = '#514050'; x.beginPath(); x.moveTo(0, 150);
  for (let n = 0; n <= 320; n += 8) x.lineTo(n, 97 + Math.sin(n / 24) * 8 + r.int(6));
  x.lineTo(320, 150); x.fill();
  function draw(name, cx, foot, width, height) {
    const g = GEN[name], meta = SPRITES[name]; if (!g || !meta) return;
    const fw = g.width / (meta.n || 1), scale = Math.min(width / fw, height / g.height);
    const w = Math.round(fw * scale), h = Math.round(g.height * scale);
    x.drawImage(g, 0, 0, fw, g.height, Math.round(cx - w / 2), foot - h, w, h);
  }
  draw(place, 107, 144, 184, 116);
  x.fillStyle = '#302531'; x.fillRect(0, 145, 320, 55);
  x.fillStyle = '#463742';
  for (let i = 0; i < 120; i++) x.fillRect(r.int(320), 146 + r.int(54), 2 + r.int(6), 1);
  draw(subject, 217, 184, 156, 154);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(plate, 0, 0, 1280, 800);
}
