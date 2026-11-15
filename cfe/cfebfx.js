'use strict';
// ================= CHROME FORCE EXTENDED -- battle sprites: the painted sheets, recoloured per character =================
// cfebspr.js holds the sheets (idle, wind-up, strike) and the battle floors. A class shares one sheet; each member keeps
// their own colours the way the old carts did it, by swapping palettes: the sheet's chrome takes the member's chrome ramp,
// the green cloth takes their accent, the cyan energy takes their glow (ART pc keys in cfedata, ramps in cfeart).

const B64 = (() => { const t = new Uint8Array(128); 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.split('').forEach((c, i) => t[c.charCodeAt(0)] = i); return t; })();
function unb64(s) {
  const n = s.length, pad = s.endsWith('==') ? 2 : s.endsWith('=') ? 1 : 0, out = new Uint8Array((n * 3 >> 2) - pad);
  for (let i = 0, o = 0; i < n; i += 4) { const v = (B64[s.charCodeAt(i)] << 18) | (B64[s.charCodeAt(i + 1)] << 12) | (B64[s.charCodeAt(i + 2)] << 6) | B64[s.charCodeAt(i + 3)];
    if (o < out.length) out[o++] = v >> 16 & 255; if (o < out.length) out[o++] = v >> 8 & 255; if (o < out.length) out[o++] = v & 255; }
  return out;
}

// ---------- which sheet a unit wears ----------
const SHEET_BY_BODY = { drone: 'a_drone', tiny: 'a_tiny', beast: 'a_hound', wyrm: 'a_wyrm', walker: 'a_mage' };
const SHEET_BY_CLS = { SKNT: 'a_cent_saber', NOVA: 'a_cent_saber', DKNT: 'a_cent_saber', KNT: 'a_cent_lance', PLDN: 'a_cent_lance', RKNT: 'a_cent_rail', STRM: 'a_cent_rail',
  HEAL: 'a_healer', VICR: 'a_healer', PRST: 'a_healer', MAGE: 'a_mage', WIZD: 'a_mage', BRD: 'a_brawler', PRIM: 'a_brawler', NINJ: 'a_ninja', MSTR: 'a_ninja',
  ARCH: 'a_archer', SNIP: 'a_archer', WARR: 'a_warrior', GLDT: 'a_warrior', BDMN: 'a_jet', SKYL: 'a_jet', ROBO: 'a_gunner', GUNR: 'a_gunner', HVGN: 'a_gunner',
  HOLO: 'a_drone', ORCL: 'a_drone', WOLF: 'a_hound', DIRE: 'a_hound', DRGN: 'a_wyrm', SAMU: 'a_ronin', MONK: 'a_monk', ABBT: 'a_monk', NULL: 'a_tiny' };
const SHEET_BY_FOE = { stray: 'e_stray', hound: 'e_hound', irlance: 'e_cent_lance', irknight: 'e_cent_saber', irrail: 'e_cent_rail', iradept: 'e_caster', irchap: 'e_caster',
  irclad: 'e_brute', hussar: 'e_flyer', drone: 'e_drone', crawler: 'e_crawler', haunt: 'e_walker', shell: 'e_shell', wraith: 'e_ghost', riveter: 'e_gunman', tank: 'e_tank',
  raider: 'e_raider', assessor: 'e_drone', warden: 'e_warden', servitor: 'e_drone', lindoid: 'e_bioroid', mass: 'e_mass', stitcher: 'e_caster', wyrmling: 'e_wyrm',
  spectre: 'e_cent_saber', vress: 'e_cent_lance', glassjaw: 'e_brute', kroll: 'e_brute', repeater: 'e_walker', anchor: 'b_anchor', captash: 'e_raider', foreman: 'e_tank',
  auditor: 'e_warden', zero: 'e_drone', gutter: 'e_mass', materia: 'b_materia', visor1: 'b_visor', hallan: 'b_hallan', curator: 'b_curator', wardragon: 'b_wardragon' };
function sheetKey(u) {
  if (u.side === 'ally') { const a = u.art, k = (SHEET_BY_BODY[a.body] && a.body !== 'walker' ? SHEET_BY_BODY[a.body] : null) || SHEET_BY_CLS[u.cls] || SHEET_BY_BODY[a.body];
    return CLS[u.cls].promoted && typeof BSHEET !== 'undefined' && BSHEET[k + '_p'] ? k + '_p' : k; } // promoted units get their grander sheet, as in the original
  return SHEET_BY_FOE[u.ft];
}
const hasSheet = u => typeof BSHEET !== 'undefined' && !!BSHEET[sheetKey(u)];

// ---------- decoding (once per sheet) and recolouring (once per sheet x art) ----------
const SHEETC = {}, SPALC = {};
function sheetFrames(k) {
  if (SHEETC[k]) return SHEETC[k];
  const S = BSHEET[k], n = S.w * S.h;
  return (SHEETC[k] = S.f.map(b => { const by = unb64(b), d = new Uint8Array(n); for (let i = 0; i < n; i++) d[i] = (i & 1 ? by[i >> 1] & 15 : by[i >> 1] >> 4); return { w: S.w, h: S.h, d }; }));
}
const rgbOf = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function ramp(stops, t) { // stops dark..light, t 0..1
  const f = Math.max(0, Math.min(1, t)) * (stops.length - 1), i = Math.min(stops.length - 2, f | 0), k = f - i, a = rgbOf(stops[i]), b = rgbOf(stops[i + 1]);
  return rgb(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
}
function sheetPal(k, art) {
  const ck = k + '|' + (art ? art.pc.join(',') : '');
  if (SPALC[ck]) return SPALC[ck];
  const S = BSHEET[k], P = [0], span = tg => { const ls = S.l.filter((_, i) => S.t[i] === tg); return [Math.min(...ls), Math.max(...ls)]; };
  const cs = span('c'), as = span('a'), gs = span('g');
  const norm = (l, [a, b]) => b > a ? (l - a) / (b - a) : .5;
  const ch = art && CHROME[art.pc[0]], ac = art && ACC[art.pc[1]], gl = art && GLOW[art.pc[3]];
  for (let i = 0; i < S.p.length; i++) {
    const t = S.t[i], l = S.l[i];
    if (t === 'c' && ch) P.push(ramp([ch[3], ch[2], ch[1], ch[0]], .08 + norm(l, cs) * .92));
    else if (t === 'a' && ac) P.push(ramp([ac[2], ac[1], ac[0]], norm(l, as)));
    else if (t === 'g' && gl) P.push(ramp([gl[1], gl[0]], norm(l, gs)));
    else P.push(hex(S.p[i]));
  }
  return (SPALC[ck] = P);
}
// pose -> frame: idle 0, wind-up 1, strike 2 (cast poses use the same two); hurt stays on idle and flashes, as the originals did
const POSE_FRAME = { idle: 0, idle2: 0, wind: 1, cast: 1, strike: 2, release: 2, hurt: 0 };
function unitSheet(u, pose) { const k = sheetKey(u); return { s: sheetFrames(k)[POSE_FRAME[pose] || 0], P: sheetPal(k, u.side === 'ally' || k[0] === 'e' ? u.art : null), k }; }

// ---------- the battle floor ----------
const FLOORC = {};
function floorFor(theme, D) {
  const k = 'bg_' + ((D && D.floor) || theme);
  const key = BFLOOR[k] ? k : BFLOOR['bg_' + theme] ? 'bg_' + theme : Object.keys(BFLOOR)[0];
  if (FLOORC[key]) return FLOORC[key];
  const F0 = BFLOOR[key], idx = unb64(F0.d), P = F0.p.map(hex), px = new Uint32Array(W * H);
  for (let i = 0; i < W * H; i++) px[i] = P[idx[i]];
  return (FLOORC[key] = px);
}
const hasFloors = () => typeof BFLOOR !== 'undefined' && Object.keys(BFLOOR).length > 0;
