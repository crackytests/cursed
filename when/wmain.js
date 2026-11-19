'use strict';
// ================= WHEN ON EARTH IS SPOOKY GHOST? — cases, travel, dossier, capture =================
HERO = 'AGENT';
VOICE = Object.assign({}, VOICE, { LINDA: [520, 15], 'SPOOKY GHOST': [260, 30], _: [760, 120] });
Object.assign(TRACKS, {
  wcase: { bpm: 116, ch: [
    { w: 'p25', vol: .32, n: 'A4 - C5 - E5 - D#5 - D5 - - - C5 - A4 - - - G4 - A4 - - - - - - - - - - - E5 - G5 - F5 - E5 - D5 - C5 - B4 - G#4 - - - - - A4 - - - E4 - - - A4 - - -' },
    { type: 'triangle', vol: .7, n: 'A2 - C3 - E3 - G3 - F2 - A2 - C3 - E3 - D2 - F2 - A2 - C3 - E2 - G#2 - B2 - E3 - A2 - C3 - E3 - G3 - F2 - A2 - C3 - E3 - D2 - F2 - A2 - C3 - E2 - G#2 - B2 - E3 -' },
    { drum: 1, vol: .45, n: 'k . h . s . h . k . h k s . h .' },
  ] },
});
loadWM('when_meta');

// ---------- drawing ----------
const TAN = [1, 1, 2, 3];
function drawSus(s, x, y, sc) {
  const A = (ax, ay, w, h, c) => rect(x + ax * sc, y + ay * sc, w * sc, h * sc, c);
  const [hat, , , , quirk] = s.t;
  bigblit(SPR.spooky.down[(frame >> 4) % 3], x, y, sc, quirk === 'FAKE TAN' ? TAN : null);
  if (hat === 'FEDORA') { A(4, -3, 8, 4, 3); A(1, 1, 14, 1, 3); A(4, -1, 8, 1, 2); }
  if (hat === 'TOP HAT') { A(5, -7, 6, 8, 3); A(2, 0, 12, 1, 3); A(5, -2, 6, 1, 2); }
  if (hat === 'FEZ') { A(5, -3, 6, 3, 2); A(5, -3, 6, 1, 3); A(11, -3, 1, 4, 3); }
  if (hat === 'STETSON') { A(4, -4, 8, 4, 3); A(0, 0, 16, 1, 3); A(0, -1, 1, 1, 3); A(15, -1, 1, 1, 3); A(7, -4, 2, 1, 1); }
  if (hat === 'BERET') { A(3, -1, 10, 2, 3); A(5, -2, 7, 1, 3); A(8, -3, 1, 1, 3); }
  if (hat === 'TRAFFIC CONE') { for (let i = 0; i < 7; i++) A(7 - i / 2, -7 + i, 2 + i, 1, i === 3 ? 0 : 2); A(3, 0, 10, 1, 3); }
  if (quirk === 'MUSTACHE') { A(4, 8, 8, 1, 3); A(3, 7, 1, 1, 3); A(12, 7, 1, 1, 3); }
  if (quirk === 'MONOCLE') { A(9, 3, 4, 1, 2); A(9, 7, 4, 1, 2); A(9, 3, 1, 5, 2); A(12, 3, 1, 5, 2); A(12, 8, 1, 4, 2); }
  if (quirk === 'GOATEE') { A(7, 11, 2, 3, 3); A(5, 3, 2, 1, 3); A(9, 3, 2, 1, 3); }
  if (quirk === 'TAP SHOES') { A(2, 16, 5, 2, 3); A(9, 16, 5, 2, 3); }
  if (quirk === 'PET CRAB') { A(12, 5, 4, 2, 2); A(12, 4, 1, 1, 3); A(15, 4, 1, 1, 3); A(13, 7, 1, 1, 3); A(14, 7, 1, 1, 3); }
}
function drawPlace(p) {
  cls(1); p.pic();
  rect(0, 0, W, 12, 3); text(p.name, 3, 3, 0);
  const w = p.when.length * 6 + 4; rect(0, 12, w, 9, 3); text(p.when, 2, 13, 1);
  rect(0, PB, W, H - PB, 0); rect(0, PB, W, 1, 3);
  if (CS) {
    text(clockStr(CS.h), 4, 92, 3); text('DUE ' + clockStr(CS.due), 4, 102, 2); if (CS.twist) text(CS.twist.tag, 4, 136, 2);
    text('WARRANT:', 4, 116, 3); text(CS.warrant ? 'SIGNED' : 'NONE', 4, 126, CS.warrant ? 3 : 2);
  }
}
const placeScene = p => ({ draw() { drawPlace(p); } });

// ---------- the screens the shared game (wcase.js) asks for ----------
function office(o = {}) {
  let t = 0;
  scene = { draw() {
    t++; cls(1); for (let x = 0; x < W; x += 16) rect(x, 0, 8, 70, 0);
    rect(0, 70, W, 30, 2); rect(20, 60, 120, 14, 3); rect(24, 62, 112, 2, 2);
    bigblit(SPR.ceo.down[(t >> 5) & 1], 56, 12, 3);
    if (o.photo) { rect(120, 50, 12, 10, 3); rect(121, 51, 10, 8, o.photo === 'up' ? 1 : 3); }
    rect(0, 0, W, 10, 3); text(RANKS[rankOf()] + ' ' + WMETA.name, 3, 2, 0);
  } };
}
const UI = {
  pos: { witness: { x: 40, y: 92 }, dossier: { x: 4, y: 40 }, trait: { x: 80, y: 20 }, files: { x: 4, y: 14 }, travel: { x: 4, y: 92 },
    cmd: { x: 78, y: 90 }, signin: { x: 20, y: 96 }, next: { x: 48, y: 66 } },
  dark() { fx.fade = 0; },
  place(p) { scene = placeScene(p); },
  async arrive(p, dark) { if (dark) fx.fade = 3; scene = placeScene(p); fx.pal = 'fax'; music('wcase'); await fadeIn(4); },
  dossier(cnt) { scene = { draw() { cls(0); rect(0, 0, W, 12, 3); text('THE DOSSIER', 3, 3, 0); text('MATCHES: ' + cnt, 4, 18, cnt === 1 ? 3 : 2); if (CS.warrant) text('SIGNED: ' + SUS[CS.warrant].name, 4, 28, 3); } }; },
  files() { scene = { draw() { cls(0); rect(0, 0, W, 12, 3); text('FILES', 3, 3, 0); } }; },
  file(s) { scene = { draw() { cls(0); ctext(s.name, 3, 3); drawSus(s, 64, 20, 2); TRAITS.forEach((t, k) => text(t.name + ': ' + s.t[k], 4, 56 + k * 9, 3)); } }; },
  async fax(p) {
    music(null); sfx('ring');
    let t = 0;
    scene = { draw() {
      t++; cls(0);
      rect(30, 0, 100, H, 1);
      for (let y = 0; y < H; y += 6) rect(34, (y + t * 2) % H, 20 + hash(y, 1) * 70, 2, 2);
      box(12, 46, 136, 50); ctext('NOW FAXING', 54, 2); ctext(WMETA.name || 'AGENT', 64, 3); ctext(p.name, 74, 3); ctext(p.when, 84, 2);
    } };
    for (let i = 0; i < 5; i++) { sfx('static'); await wait(16); }
    fx.noise = .2; await wait(10); fx.noise = 0;
    music('wcase');
  },
  capture(p, s) { fx.pal = 'red'; music('gshow'); let t = 0; scene = { draw() { t++; drawPlace(p); dith(0, PY, W, PB - PY, 3); drawSus(s, 56, 34 + Math.round(Math.sin(t * .1) * 2), 3); } }; },
  lounge(p, s) { fx.pal = 'red'; let t = 0; scene = { draw() { t++; drawPlace(p); dith(0, PY, W, PB - PY, 3); ell(80, 62, 26, 6, 1); drawSus(s, 56, 34 + Math.round(Math.sin(t * .05) * 2), 3); } }; },
  office(o) { fx.pal = 'pink'; office(o); },
  async card(lines, t, pal) { fx.fade = 0; fx.pal = pal || 'fax'; await showCard(lines, t); },
  nameEntry: () => nameEntry(),
};

// ---------- sign in ----------
async function nameEntry() {
  const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ-. ';
  const s = [0]; let i = 0;
  scene = { draw() {
    cls(0); rect(0, 0, W, 12, 3); text('PRETEND CO. AGENCY', 3, 3, 0);
    ctext('SIGN IN, AGENT', 30, 3);
    s.forEach((c, k) => { text(AB[c], 32 + k * 12, 60, 3); rect(32 + k * 12, 69, 6, 1, k === i ? 3 : 1); });
    ctext('UP/DOWN: LETTER', 92, 2); ctext('LEFT/RIGHT: MOVE', 102, 2); ctext('START: DONE', 112, 2);
  } };
  await nextFrame();
  for (;;) {
    if (pressed.up) { s[i] = (s[i] + 1) % AB.length; sfx('move'); }
    if (pressed.down) { s[i] = (s[i] + AB.length - 1) % AB.length; sfx('move'); }
    if (pressed.right && i < 7) { i++; if (i >= s.length) s.push(s[i - 1]); sfx('move'); }
    if (pressed.left && i > 0) { i--; sfx('move'); }
    if (pressed.b && s.length > 1) { s.pop(); i = Math.min(i, s.length - 1); sfx('tick'); }
    const name = s.map(c => AB[c]).join('').trim();
    if ((pressed.start || pressed.a) && name) { sfx('ok'); return name; }
    await nextFrame();
  }
}
// ---------- boot / title ----------
async function boot() {
  fx.pal = 'off'; fx.fade = 0;
  scene = { draw() { cls(0); } };
  fit(); requestAnimationFrame(loop);
  while (!anyKey) await nextFrame();
  await wait(20);
  fx.pal = 'fax'; WMETA.boots++; saveWM();
  let y = -16;
  scene = { draw() { cls(0); bigtext('PRETEND CO', 21, y, 3, 2); if (y >= 60) text('(R)', 136, y + 1); } };
  while (y < 60) { y++; await wait(2); }
  await wait(12); sfx('ding'); await wait(90);
  await fadeOut(4); wtitle(); await fadeIn(4);
}
function wtitle() {
  music('gtitle'); fx.pal = 'fax'; fx.noise = 0;
  let t = 0;
  scene = {
    update() {
      t++;
      if (!busy && t > 30 && (pressed.start || pressed.a)) { sfx('ok'); run(async () => { if (await signIn()) await careerLoop(); else return; await fadeOut(4); wtitle(); await fadeIn(4); }); }
    },
    draw() {
      cls(0);
      ctext('CEO LINDA PRESENTS', 4, 2);
      ctext('WHEN ON EARTH IS', 16, 3);
      bigtext('SPOOKY', 26, 28, 3, 3); bigtext('GHOST?', 26, 52, 3, 3);
      // a clock, spinning the wrong way
      ell(130, 98, 14, 14, 3); ell(130, 98, 12, 12, 1);
      for (const [a, r] of [[-t * .05, 9], [-t * .004, 6]]) for (let k = 0; k < r; k++) px(130 + Math.cos(a) * k, 98 + Math.sin(a) * k, 3);
      const gx = 20 + Math.round(Math.sin(t * .02) * 50) + 40, gy = 84 + Math.round(Math.sin(t * .07) * 3);
      drawSus(SUS.prime, gx - 30, gy, 1);
      if (!busy && (t >> 5) & 1) ctext(WMETA.done ? 'HE IS STILL OUT THERE' : 'PUSH START', 114, 3);
      ctext('(C)1999 PRETEND CO.', 132, 2);
    },
  };
}
boot();
