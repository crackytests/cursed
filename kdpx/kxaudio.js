'use strict';
// ================= KING OF WARDRAGON PASS (68k-X): FM score and sound effects on ../pb/fm.js =================
FM_TONE = { low: 2, high: -4, lp: 9000, room: .22, sfxHigh: -3, gain: 1.15 };
{
  const rep = (s, n) => Array(n).fill(s).join(' ');
  const mel = s => s.trim().split(/[\s|]+/).map(t => t === '-' ? '- -' : t === '.' ? '. .' : t + ' -').join(' ');   // eighth-note grid -> 16 steps a bar
  const held = n => n + ' ' + rep('-', 15);
  const pads = (prog, vol, ins = 'pad') => [0, 1, 2].map(i => ({ ins, vol, n: prog.map(c => held(c[i])).join(' ') }));
  const low = n => n.slice(0, -1) + (n.slice(-1) - 1);
  const drone = (prog, vol) => ({ ins: 'bass', vol, n: prog.map(c => held(low(c[0]))).join(' ') });
  const walk = (prog, vol) => ({ ins: 'bass', vol, n: prog.map(c => { const r = low(c[0]), f = low(c[2]); return `${r} - - - . . ${r} - ${f} - - - ${r} - - -`; }).join(' ') });
  const gallop = (prog, vol) => ({ ins: 'slap', vol, n: prog.map(c => { const r = low(c[0]), f = low(c[2]); return `${r} . ${r} ${r} ${r} . ${r} ${r} ${f} . ${r} ${r} ${r} . ${f} ${r}`; }).join(' ') });
  const arp = (prog, vol, ins = 'pluck') => ({ ins, vol, n: prog.map(([a, b, c]) => `${a} - ${b} - ${c} - ${b} - ${a} - ${c} - ${b} - ${c} -`).join(' ') });
  const drum = (n, vol) => ({ drum: 1, vol, n });
  const Dm = ['D3', 'F3', 'A3'], Bb = ['A#2', 'D3', 'F3'], Cj = ['C3', 'E3', 'G3'], Gm = ['G2', 'A#2', 'D3'], Am = ['A2', 'C3', 'E3'], Aj = ['A2', 'C#3', 'E3'], Fj = ['F2', 'A2', 'C3'], Gj = ['G2', 'B2', 'D3'], Dj = ['D3', 'F#3', 'A3'], Em = ['E3', 'G3', 'B3'], Bm = ['B2', 'D3', 'F#3'];

  const tp = [Dm, Bb, Cj, Dm, Gm, Bb, Aj, Dm];
  TRACKS.title = { bpm: 88, ch: [
    { ins: 'brass', vol: .5, n: mel('D4 - A4 - - G4 F4 E4 | D4 - F4 - A#4 - A4 - | G4 - E4 - C4 - E4 G4 | A4 - - - - - . . | A#4 - A4 G4 D4 - G4 - | F4 - D4 - F4 - A#4 - | A4 - C#5 - E5 - C#5 - | D5 - - - - - . .') },
    ...pads(tp, .32), walk(tp, .6), arp(tp, .18), drum('k . . . . . k . s . . . . . h h', .4)] };
  const hp = [Dm, Cj, Gm, Dm, Bb, Fj, Cj, Dm];
  TRACKS.hold = { bpm: 84, ch: [
    { ins: 'epiano', vol: .42, n: mel('A4 - F4 - D4 - E4 F4 | G4 - E4 - C4 - . . | D4 - G4 - A#4 - A4 G4 | A4 - - - . . . . | D5 - C5 A#4 F4 - A#4 - | A4 - F4 - C4 - F4 A4 | G4 - E4 - G4 - C5 - | A4 - - - D4 - . .') },
    ...pads(hp, .22), walk(hp, .5), drum('. . . . h . . . . . . . h . h .', .3)] };
  const fp = [Am, Fj, Am, Em, Fj, Cj, Gj, Am];
  TRACKS.frost = { bpm: 66, ch: [
    { ins: 'bell', vol: .34, n: mel('E5 - - - C5 - - - | A4 - - - C5 - - - | E5 - - - A5 - - - | G5 - - - B4 - - - | A4 - C5 - F5 - - - | E5 - - - G4 - - - | D5 - - - B4 - - - | A4 - - - - - . .') },
    ...pads(fp, .3), drone(fp, .45)] };
  const cp = [Gm, Gm, Bb, Aj, Dm, Gm, Aj, Dm];
  TRACKS.council = { bpm: 92, ch: [
    { ins: 'organ', vol: .26, n: mel('D4 - - G4 - - A#4 - | A4 - G4 - D4 - . . | F4 - - A#4 - - D5 - | C#5 - - - A4 - . . | A4 - F4 - D4 - F4 - | G4 - A#4 - G4 - . . | E4 - G4 - A4 - C#5 - | D5 - - - . . . .') },
    arp(cp, .26, 'epiano'), walk(cp, .6), drum('k . . h . . h . k . h . . . h .', .32)] };
  const bp = [Dm, Dm, Cj, Bb, Dm, Dm, Gm, Aj];
  TRACKS.battle = { bpm: 152, ch: [
    { ins: 'brass', vol: .55, n: mel('D4 . D4 F4 A4 - G4 F4 | A4 - - - D5 - A4 - | G4 . G4 E4 C4 - E4 G4 | F4 - D4 - A#3 - D4 F4 | D5 . D5 C5 A4 - F4 A4 | D5 - F5 - E5 - D5 - | A#4 - D5 - G4 - A#4 D5 | C#5 - E5 - A4 - C#5 -') },
    gallop(bp, .75), ...pads(bp, .2, 'organ'), drum('k . h k s . h . k k h . s . h s', .6)] };
  const mp = [Dj, Em, Bm, Gj, Dj, Em, Gj, Dj];
  TRACKS.myth = { bpm: 72, ch: [
    { ins: 'bell', vol: .32, n: mel('F#4 - A4 - D5 - - - | E5 - B4 - G4 - - - | D5 - - - F#4 - B4 - | G4 - B4 - D5 - - - | A5 - F#5 - D5 - - - | E5 - G5 - B4 - - - | D5 - B4 - G4 - - - | A4 - D5 - - - . .') },
    ...pads(mp, .34), drone(mp, .4), arp(mp, .14, 'bell')] };
  const ap = [Dm, Am, Gm, Dm, Bb, Fj, Gm, Aj];
  TRACKS.deadair = { bpm: 56, ch: [
    { ins: 'lead', vol: .24, n: mel('A4 - - - - - F4 - | E4 - - - C4 - - - | D4 - - - G4 - - - | F4 - - - - - . . | D5 - - - A#4 - - - | C5 - - - A4 - - - | A#4 - - - G4 - - - | A4 - - - - - . .') },
    ...pads(ap, .36), drone(ap, .4)] };
  const ep = [Dj, Gj, Aj, Dj, Bm, Gj, Aj, Dj];
  TRACKS.ending = { bpm: 80, ch: [
    { ins: 'brass', vol: .46, n: mel('D4 - F#4 - A4 - D5 - | B4 - - - G4 - B4 - | A4 - C#5 - E5 - C#5 - | D5 - - - A4 - . . | F#5 - D5 - B4 - D5 - | G4 - B4 - D5 - G5 - | E5 - C#5 - A4 - C#5 - | D5 - - - - - . .') },
    ...pads(ep, .32), walk(ep, .6), arp(ep, .16, 'bell'), drum('k . . . s . . . k . k . s . h h', .36)] };
  const xp = [Dm, Am, Bb, Aj];
  TRACKS.fall = { bpm: 50, ch: [{ ins: 'epiano', vol: .42, n: mel('A4 - - - F4 - - - | E4 - - - C4 - - - | D4 - - - A#3 - - - | C#4 - - - - - . .') }, ...pads(xp, .32), drone(xp, .4)] };
}
const at = d => AC.currentTime + d, fx = (f, d, i, t = 0) => note(f, d, i, at(t), sfxBus);
Object.assign(SFX, {
  bad: () => { fx(196, .16, 'brass'); fx(185, .3, 'brass', .12); },
  ding: () => { fx(587, .2, 'bell'); fx(880, .45, 'bell', .09); },
  page: () => noise(.16, { bp: 2600, vol: .22, rate: .8 }),
  horn: () => { [[147, 0, .5], [220, 0, .5], [294, .5, 1.1], [220, .5, 1.1], [147, .5, 1.1]].forEach(([f, t, d]) => fx(f, d, 'brass', t)); },
  season: () => [294, 440, 587, 880].forEach((f, i) => fx(f, .9, 'bell', i * .16)),
  clang: () => { noise(.07, { hp: 3500, vol: .3 }); fx(900 + Math.random() * 900, .12, 'bell'); },
  shot: () => { noise(.09, { bp: 1500, vol: .3 }); tone(1500, .1, { slide: .2, vol: .1 }); },
  hoof: () => { noise(.04, { lp: 420, vol: .3 }); noise(.04, { lp: 380, vol: .25, at: at(.09) }); },
  win: () => [392, 523, 659, 784, 1047].forEach((f, i) => fx(f, i === 4 ? .9 : .16, 'brass', i * .12)),
  lose: () => [392, 370, 330, 294].forEach((f, i) => fx(f, i === 3 ? 1 : .24, 'brass', i * .22)),
  astral: () => [587, 740, 880, 1175, 1480].forEach((f, i) => fx(f, .7, 'bell', i * .07)),
});
