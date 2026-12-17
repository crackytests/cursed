'use strict';
// ===== DEAD AIR: sound. A little General-MIDI-ish sequencer for the music and synth blips for effects =====
const AUDIO = (() => {
  let ac = null, master = null, mus = null, sfxG = null, cur = null, timer = null, step = 0, nextT = 0;
  function init() {
    if (ac) return true;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return false; }
    master = ac.createGain(); master.gain.value = .6; master.connect(ac.destination);
    mus = ac.createGain(); mus.connect(master); sfxG = ac.createGain(); sfxG.connect(master); apply(); return true;
  }
  function apply() { if (!ac) return; mus.gain.value = OPTS.music ? .16 : 0; sfxG.gain.value = OPTS.sfx ? .5 : 0; }
  const wake = () => { for (const d of decks) if (d.play && d.paused && d.src && d._n) d.play().catch(() => {}); }; // browsers block audio until the first input
  addEventListener('pointerdown', () => { if (init() && ac.state === 'suspended') ac.resume(); if (cur && !timer) startSeq(); wake(); }, { capture: true });
  addEventListener('keydown', () => { if (init() && ac.state === 'suspended') ac.resume(); wake(); }, { capture: true });
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function tone(t, n, d, type, vol, out, slide) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(hz(n), t); if (slide) o.frequency.exponentialRampToValueAtTime(hz(n + slide), t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02);
  }
  function noise(t, d, vol, out, f = 1200) {
    const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * d), ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), g = ac.createGain(), fl = ac.createBiquadFilter(); fl.frequency.value = f; s.buffer = b; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(fl); fl.connect(g); g.connect(out); s.start(t);
  }
  // moods: tempo, scale root, chord roots, melody density
  const SONGS = {
    title: { bpm: 70, root: 50, prog: [0, -4, -2, -5], scale: [0, 2, 3, 5, 7, 8, 10], lead: 'triangle', dens: .5 },
    day: { bpm: 96, root: 55, prog: [0, 5, 7, 5], scale: [0, 2, 4, 7, 9], lead: 'square', dens: .55 },
    night: { bpm: 72, root: 52, prog: [0, -3, -5, -7], scale: [0, 3, 5, 7, 10], lead: 'triangle', dens: .35 },
    dungeon: { bpm: 64, root: 45, prog: [0, 1, 0, -2], scale: [0, 1, 3, 5, 7, 8], lead: 'sawtooth', dens: .25 },
    interior: { bpm: 88, root: 57, prog: [0, 5, 3, 7], scale: [0, 2, 4, 5, 7, 9, 11], lead: 'triangle', dens: .5 },
  };
  function startSeq() { if (!ac || timer) return; nextT = ac.currentTime + .1; step = 0; timer = setInterval(tick, 50); }
  function tick() {
    const s = SONGS[cur]; if (!s) return;
    const spb = 60 / s.bpm / 2;
    while (nextT < ac.currentTime + .25) {
      const bar = Math.floor(step / 8) % s.prog.length, beat = step % 8, ch = s.root + s.prog[bar], r = makeRng(hash32(cur + step % 64));
      if (beat % 4 === 0) tone(nextT, ch - 12, spb * 3.6, 'triangle', .5, mus);
      if (beat % 2 === 0) for (const iv of [0, s.scale[2] ?? 3, 7]) tone(nextT, ch + iv, spb * 1.6, 'sine', .08, mus);
      if (r() < s.dens) tone(nextT, ch + 12 + s.scale[r.int(s.scale.length)], spb * (r() < .3 ? 2 : 1), s.lead, .09, mus);
      if (cur !== 'title' && cur !== 'dungeon' && beat % 4 === 2) noise(nextT, .05, .08, mus, 4000);
      nextT += spb; step++;
    }
  }
  function seqMusic(m) { if (m === cur) return; cur = m; if (timer) { clearInterval(timer); timer = null; } if (m && ac) startSeq(); }
  // ---- recorded soundtrack (deadair/music/<name>.ogg, made with tools/damusic.py). Two decks crossfade on switches and
  // on the loop seam. A missing file falls back to the sequencer mood above.
  const MOOD = { title: 'da_title', day: 'da_day', night: 'da_night', dungeon: 'da_dungeon', interior: 'da_interior' };
  const SEQ = n => n.startsWith('da_mq_deep') || n === 'da_dungeon' || n === 'da_boss' || n.startsWith('da_mq_fac') || n === 'da_mq_hull' ? 'dungeon'
    : n === 'da_night' || n === 'da_mq_midnight' || n === 'da_region_ghost' ? 'night' : n.startsWith('da_region') || n === 'da_day' || n === 'da_combat' ? 'day' : n === 'da_title' || n.startsWith('da_end') || n === 'da_wake' ? 'title' : 'interior';
  const ONCE = { da_mq_mic: null }; // non-looping cues: endings play once then the waking card music
  const XF = 2.5, VOL = () => OPTS.music ? .55 : 0, missing = new Set();
  let decks = [], want = null, fadeT = null;
  function deck(n) {
    const a = new Audio('music/' + n + '.ogg'); a.preload = 'auto'; a.volume = 0; a._n = n; a._loop = !n.startsWith('da_end') && !(n in ONCE);
    a.onerror = () => { if (a._dead) return; /* src='' on a faded-out deck fires error too; not a missing file */ missing.add(n); decks = decks.filter(d => d !== a); if (want === n) seqMusic(SEQ(n)); };
    a.onended = () => { if (a._loop && decks[decks.length - 1] === a) { a.currentTime = 0; a.play().catch(() => {}); } /* no seam (length unknown): restart */ if (!a._loop && want === n) music(n.startsWith('da_end') ? 'da_wake' : null); };
    return a;
  }
  function play(n) { const a = deck(n); decks.push(a); a.play().catch(() => {}); return a; }
  function tickDecks() {
    const v = VOL(), top = decks[decks.length - 1];
    if (top && top._loop && top.duration && top.currentTime > top.duration - XF && !top._seam) { top._seam = 1; play(top._n); } // seam crossfade
    for (const d of decks) { const lead = d === decks[decks.length - 1], tgt = lead ? v : 0; d.volume = Math.max(0, Math.min(1, d.volume + Math.sign(tgt - d.volume) * Math.min(Math.abs(tgt - d.volume), .05 / XF * 2)));
      if (!lead && d.volume <= .001) { d._dead = 1; d.pause(); d.src = ''; } }
    decks = decks.filter(d => !d._dead);
  }
  function music(m) {
    const n = m ? MOOD[m] || m : null;
    if (n === want) return; want = n;
    if (!n) { seqMusic(null); decks.forEach(d => d._seam = 1); if (!fadeT) fadeT = setInterval(tickDecks, 50); decks.push({ volume: 0, _n: null, src: 'x', pause() {}, _loop: 0 }); return; }
    if (missing.has(n) || typeof Audio === 'undefined') { decks.push({ volume: 0, _n: null, src: 'x', pause() {}, _loop: 0 }); return seqMusic(SEQ(n)); }
    seqMusic(null); play(n); if (!fadeT) fadeT = setInterval(tickDecks, 50);
  }
  function stinger(n) { if (!OPTS.music || typeof Audio === 'undefined' || missing.has(n)) return; const a = new Audio('music/' + n + '.ogg'); a.volume = .7; a.onerror = () => missing.add(n); a.play().catch(() => {}); }
  function playChorus(t, octave) {
    [62, 65, 69, 67, 65, 62].forEach((note, i) => {
      const n = note + octave, at = t + i * .32;
      tone(at, n, i === 5 ? .8 : .3, 'triangle', .24, sfxG);
      tone(at, n - 12, .26, 'sine', .13, sfxG);
    });
  }
  const FX = {
    cageCall: t => [0, .18, .40].forEach(d => { noise(t + d, .055, .2, sfxG, 850); tone(t + d, 62, .06, 'triangle', .09, sfxG); }),
    networkIdent: t => [65, 69, 72].forEach((n, i) => tone(t + i * .13, n, .19, 'sine', .16, sfxG)),
    danceIdent: t => [69, 67, 65, 62].forEach((n, i) => tone(t + i * .14, n, .17, 'triangle', .15, sfxG)),
    radio: t => { noise(t, .18, .12, sfxG, 1700); tone(t + .13, 69, .08, 'sine', .12, sfxG); },
    chorus: t => { if (OPTS.music && want === 'da_nella_westcage' && !missing.has(want)) return; playChorus(t, 0); }, /* the recorded set already has her chorus */ chorusLow: t => { if (OPTS.music && want === 'da_len_westcage' && !missing.has(want)) return; playChorus(t, -12); },
    swing: t => noise(t, .12, .3, sfxG, 900), bow: t => { tone(t, 50, .12, 'triangle', .4, sfxG, -12); noise(t, .1, .2, sfxG, 3000); }, hit: t => { noise(t, .1, .5, sfxG, 600); tone(t, 40, .1, 'square', .3, sfxG, -10); },
    miss: t => noise(t, .08, .15, sfxG, 2400), clank: t => { tone(t, 84, .2, 'square', .2, sfxG); tone(t, 91, .15, 'square', .15, sfxG); }, ouch: t => tone(t, 52, .18, 'sawtooth', .35, sfxG, -8),
    die: t => tone(t, 45, 1.2, 'sawtooth', .4, sfxG, -24), die2: t => { tone(t, 48, .4, 'sawtooth', .3, sfxG, -18); noise(t, .3, .2, sfxG, 500); }, whoosh: t => noise(t, .1, .15, sfxG, 1600),
    door: t => { tone(t, 38, .3, 'square', .2, sfxG, 3); noise(t, .25, .2, sfxG, 300); }, unlock: t => { tone(t, 80, .05, 'square', .25, sfxG); tone(t + .07, 86, .05, 'square', .25, sfxG); }, pick: t => tone(t, 90, .04, 'square', .15, sfxG),
    gold: t => { tone(t, 88, .08, 'square', .2, sfxG); tone(t + .06, 95, .12, 'square', .2, sfxG); }, equip: t => noise(t, .07, .25, sfxG, 1800), drink: t => { for (let i = 0; i < 4; i++) tone(t + i * .07, 60 + i * 3, .06, 'sine', .3, sfxG); },
    skill: t => { tone(t, 72, .1, 'triangle', .25, sfxG); tone(t + .1, 79, .2, 'triangle', .25, sfxG); }, level: t => [72, 76, 79, 84].forEach((n, i) => tone(t + i * .12, n, .3, 'square', .18, sfxG)),
    quest: t => [67, 71, 74, 79].forEach((n, i) => tone(t + i * .1, n, .25, 'triangle', .3, sfxG)), heal: t => [72, 79, 84].forEach((n, i) => tone(t + i * .08, n, .4, 'sine', .3, sfxG)),
    cast_fire: t => { noise(t, .4, .4, sfxG, 800); tone(t, 50, .3, 'sawtooth', .2, sfxG, 12); }, cast_frost: t => { tone(t, 90, .4, 'sine', .25, sfxG, -12); noise(t, .3, .15, sfxG, 6000); },
    cast_shock: t => { for (let i = 0; i < 5; i++) tone(t + i * .03, 70 + (i * 7) % 12, .05, 'square', .2, sfxG); }, cast_magic: t => tone(t, 60, .5, 'triangle', .3, sfxG, 24),
    fizzle: t => tone(t, 50, .2, 'square', .15, sfxG, -6), boom: t => { noise(t, .6, .6, sfxG, 400); tone(t, 33, .5, 'sine', .5, sfxG, -12); },
    halt: t => { tone(t, 55, .2, 'square', .3, sfxG); tone(t + .22, 55, .3, 'square', .3, sfxG); }, ghost: t => { tone(t, 64, 1.5, 'sine', .2, sfxG, -5); tone(t + .3, 67, 1.2, 'sine', .15, sfxG, -7); },
    click: t => tone(t, 96, .02, 'square', .08, sfxG),
    growl: t => { tone(t, 38, .5, 'sawtooth', .25, sfxG, -3); noise(t, .45, .12, sfxG, 300); }, thud: t => { tone(t, 36, .25, 'sine', .5, sfxG, -10); noise(t, .15, .3, sfxG, 250); },
    pluck: t => { noise(t, .06, .2, sfxG, 3500); tone(t + .02, 79, .08, 'triangle', .12, sfxG, 5); },
  };
  function sfx(n) { if (!ac || !OPTS.sfx || !FX[n]) return; FX[n](ac.currentTime); }
  const END = { ghost: 'finale', yoko: 'safekeeping', linda: 'allsalesfinal', dyslexio: 'everyversion', pilot: 'nospoilers', face: 'askfirst', self: 'deadair', g_studio: 'finale', g_temple: 'safekeeping', g_bouncers: 'nospoilers', g_nightshift: 'allsalesfinal' };
  function onEvent(e) { if (e.t === 'sfx') sfx(e.s); if (e.t === 'levelup') stinger('da_st_levelup'); if (e.t === 'ending') music('da_end_' + END[e.id]); }
  return { sfx, music, stinger, onEvent, apply, get track() { return want; }, get pos() { const d = decks[decks.length - 1]; return d && d.currentTime || 0; }, get seq() { return cur; }, _top: () => decks[decks.length - 1] };
})();
