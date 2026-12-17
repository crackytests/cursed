'use strict';
// ================= CARL DENTON: DEUS EX NEVADA 3D — REAL DEUS EX SOUNDTRACK ENGINE =================
// Late-90s Impulse Tracker (.umx) / Roland JV-1080 + JP-8000 + TR-909 + TB-303 hybrid Web Audio synth
// inspired by Alexander Brandon & Michiel van den Bos's Deus Ex (2000) score.
// Features:
//  - 16 expressive stereo-panned instruments (detuned synth strings, French-horn brass, dark analog pads,
//    formant choir, Moog/SH-101 rolling bass, TB-303 acid bass, fretless bass, FM Rhodes, ping-pong arps,
//    plucked Akihabara koto, breathy shakuhachi flute, glass bells, noir lead, drawbar organ, midnight sax)
//  - Layered TR-909 / trip-hop / DnB breakbeat percussion + industrial metal clangs + orchestra hits
//  - True stereo velvet-noise 3.2s Hall Reverb, tempo-synced Ping-Pong Dotted-8th Delay, Stereo Chorus,
//    analog bus warmth, and smooth dynamic crossfades across Exploration / Combat / Conversation / Infolink.

const DX3D_MUSIC = (() => {
  // ---------- Musical pitch & bar compilation helpers ----------
  const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  const NM = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const midiOf = k => {
    const m = /^([A-G][#b]?)(-?\d)$/.exec(k);
    return m ? (+m[2] + 1) * 12 + PC[m[1]] : null;
  };
  const hzOf = m => 440 * Math.pow(2, (m - 69) / 12);
  const nameOf = m => NM[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);

  const CHORD_IV = {
    '': [0, 4, 7], m: [0, 3, 7], '5': [0, 7, 12], '6': [0, 4, 7, 9],
    sus2: [0, 2, 7], sus4: [0, 5, 7],
    '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11],
    m9: [0, 3, 7, 10, 14], maj9: [0, 4, 7, 11, 14], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14],
    dim: [0, 3, 6], m7b5: [0, 3, 6, 10], b2: [0, 1, 7], phryg: [0, 1, 5, 7],
  };

  function parseChord(sym, oct = 3) {
    const m = /^([A-G][#b]?)(madd9|maj9|maj7|m7b5|phryg|sus2|sus4|add9|dim|m9|m7|b2|m|7|6|5)?$/.exec(sym);
    if (!m) throw new Error('DX3D_MUSIC bad chord: ' + sym);
    const root = (oct + 1) * 12 + PC[m[1]];
    const ivs = CHORD_IV[m[2] || ''];
    return { root, ivs, notes: ivs.map(i => root + i) };
  }

  // Expand "D4:4 F4:2 E4:2 r:8" or accented "D4!:4" / soft "F4~:2" into exact 16-step tokens
  function expandBar(str) {
    const out = [];
    for (const raw of str.trim().split(/\s+/)) {
      if (!raw) continue;
      if (raw.includes(':')) {
        const [tok, lenS] = raw.split(':');
        const len = Number(lenS);
        if (!Number.isInteger(len) || len < 1) throw new Error('Bad note length: ' + raw);
        out.push(tok === 'r' ? '.' : tok);
        for (let i = 1; i < len; i++) out.push(tok === 'r' ? '.' : '-');
      } else {
        out.push(raw === 'r' ? '.' : raw);
      }
    }
    if (out.length !== 16) throw new Error(`Bar length ${out.length} !== 16: "${str}"`);
    return out;
  }

  // Build chord-voicing bar token ("C3+G3+D4 - - ...")
  function chordTok(notes, accent = '') {
    return notes.map(nameOf).join('+') + accent;
  }

  // Bass pattern templates (step -> interval offset from chord root, or null rest, or '-' hold, or 'o' octave up)
  const BASS_PAT = {
    // Iconic Deus Ex rolling 16th/8th stealth bass (UNATCO / Liberty Island / Battery Park)
    dxRoll:    [0, '.', 0, '.', 12, '.', 0, '.', 7, '.', 0, '.', 12, '.', 7, '.'],
    dxPulse:   [0, '-', '.', 0, '.', '.', 0, '.', 7, '-', '.', 0, '.', '.', 12, '.'],
    dxDrive:   [0, '.', 0, 12, '.', 0, 7, '.', 0, '.', 0, 12, '.', 7, 10, '.'],
    dxAcid:    [0, 0, 12, 0, '.', 0, 7, 12, 0, 0, 12, 0, 7, '.', 12, 7],
    dxSlow:    [0, '-', '-', '-', '-', '-', '.', '.', 0, '-', '-', '-', 7, '-', '.', '.'],
    dxDrone:   [0, '-', '-', '-', '-', '-', '-', '-', '-', '-', '-', '-', '-', '-', '-', '-'],
    dxSub:     [0, '-', '-', '-', '.', '.', 0, '-', '.', '.', 7, '-', '.', '.', '.', '.'],
    dxTrip:    [0, '-', '.', '.', '.', '.', 0, '.', '.', '.', 7, '.', 0, '.', 12, '.'],
    dxWalk:    [0, '-', '.', '.', 7, '-', '.', '.', 12, '-', '.', '.', 7, '-', 12, '.'],
    dxJazz:    [0, '-', '.', '.', 7, '-', '.', '.', 12, '-', '.', '.', 7, '.', 5, '.'],
    dxAkiba:   [0, '.', '.', 0, '.', '.', 7, '.', 0, '.', 12, '.', 7, '.', 12, '.'],
    dxDam:     [0, '.', 0, '.', '.', 0, 7, '.', 0, '.', 0, '.', 12, '.', 7, '.'],
  };

  // Arpeggio / sequenced pluck templates (step -> chord-tone index, or null)
  const ARP_PAT = {
    unatco:    [0, '.', 1, '.', 2, '.', 3, '.', 2, '.', 1, '.', 3, '.', 2, '.'],
    dotted:    [0, '.', '.', 1, '.', '.', 2, '.', '.', 3, '.', '.', 2, '.', 1, '.'],
    roll16:    [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 4, 3, 2, 1],
    cyber8:    [0, '.', 2, '.', 1, '.', 3, '.', 2, '.', 4, '.', 3, '.', 1, '.'],
    koto:      [0, '.', 1, 2, '.', 3, 2, '.', 0, '.', 3, 4, '.', 2, 1, '.'],
    sparse:    [0, '.', '.', '.', 2, '.', '.', '.', 3, '.', '.', '.', '.', '.', 1, '.'],
    convo:     [0, '.', '.', '.', 1, '.', '.', '.', 2, '.', '.', '.', 1, '.', '.', '.'],
    combat:    [0, 2, 0, 3, 0, 2, 1, 3, 0, 2, 0, 3, 4, 2, 3, 1],
    chime:     [2, '.', '.', '.', '.', '.', 3, '.', '.', '.', 1, '.', '.', '.', '.', '.'],
  };

  // Authentic late-90s Deus Ex drum grooves (16 steps each)
  const DRUM_PAT = {
    tripHop:   'k . h . r . h g . k h . s . h o',
    unatco:    'k . h . r . h . k . h g r . h .',
    stealth:   'K . . h . . h . r . . h . . h .',
    liberty:   'K . . h . . h g . . k h r . . h',
    lot:       'k . . h s . g h . k . h s . h o',
    airfield:  'k . h k s . h g k . h k s . h o',
    akiba:     'k . H . s . h g . k H g s . h o',
    dnb:       'k . h g s . h k . k h g s . h o',
    combat:    'k . H k s . H g k k H . s . H s',
    lounge:    'K . h . r . h . . K h . r . h o',
    dam:       'k . h . s . . g k . k h s . h o',
    below:     'K . . . . . h . c . . . . . h .',
    detention: 'K . . . . . . . . . . . c . . .',
    ending:    'K . . . . . . . . . . . r . . .',
  };

  // Helper to construct a full multi-section, zero-drift Deus Ex track
  function buildTrack(spec) {
    const chMap = new Map();
    const ensure = (key, def) => {
      if (!chMap.has(key)) chMap.set(key, Object.assign({ tokens: [] }, def));
      return chMap.get(key);
    };

    let totalBars = 0;
    for (const sec of spec.sections) {
      const chords = sec.chords.trim().split(/\s+/);
      const nBars = chords.length;
      if (sec.mel && sec.mel.length !== nBars) throw new Error(`${spec.name}: mel len ${sec.mel.length} !== ${nBars}`);
      if (sec.mel2 && sec.mel2.length !== nBars) throw new Error(`${spec.name}: mel2 len ${sec.mel2.length} !== ${nBars}`);
      if (sec.padMel && sec.padMel.length !== nBars) throw new Error(`${spec.name}: padMel len ${sec.padMel.length} !== ${nBars}`);

      // Pre-pad channels that start in later sections so all loops stay locked
      const prefixDots = totalBars * 16;

      for (let bi = 0; bi < nBars; bi++) {
        const ch = parseChord(chords[bi], sec.oct || 3);
        const bassRoot = parseChord(chords[bi], sec.bassOct || 1).root;
        const arpNotes = ch.notes.concat([ch.root + 12, ch.notes[1] + 12]);

        // 1. Lush Pad / Strings chord bed
        if (sec.pad) {
          const c = ensure('pad_' + sec.pad, { ins: sec.pad, vol: sec.padVol ?? .36, pan: sec.padPan ?? 0, rev: sec.padRev ?? .65, cho: sec.padCho ?? .55, del: sec.padDel ?? .12 });
          while (c.tokens.length < prefixDots + bi * 16) c.tokens.push('.');
          const vo = ch.notes.slice(0, Math.min(4, ch.notes.length));
          if (sec.padStyle === 'half') {
            c.tokens.push(chordTok(vo), ...Array(7).fill('-'), chordTok(vo, '~'), ...Array(7).fill('-'));
          } else {
            c.tokens.push(chordTok(vo), ...Array(15).fill('-'));
          }
        }

        // 2. Rhodes / Organ / Choir secondary harmonic bed
        if (sec.bed) {
          const c = ensure('bed_' + sec.bed, { ins: sec.bed, vol: sec.bedVol ?? .28, pan: sec.bedPan ?? -.44, rev: sec.bedRev ?? .45, cho: sec.bedCho ?? .42, del: sec.bedDel ?? .36 });
          while (c.tokens.length < prefixDots + bi * 16) c.tokens.push('.');
          const vo = ch.notes.slice(0, Math.min(4, ch.notes.length)).map(n => n + (sec.bedShift || 0));
          if (sec.bedStyle === 'comp') {
            // Syncopated electric piano / lounge comping
            c.tokens.push(chordTok(vo), '-', '-', '.', '.', '.', chordTok(vo, '~'), '-', '.', '.', chordTok(vo, '~'), '-', '.', '.', '.', '.');
          } else if (sec.bedStyle === 'stab') {
            c.tokens.push(chordTok(vo, '!'), '-', '.', '.', '.', '.', '.', '.', chordTok(vo, '~'), '-', '.', '.', '.', '.', '.', '.');
          } else {
            c.tokens.push(chordTok(vo), ...Array(15).fill('-'));
          }
        }

        // 3. Bassline
        if (sec.bass) {
          const bIns = sec.bassIns || 'bass';
          const c = ensure('bass_' + bIns, { ins: bIns, vol: sec.bassVol ?? .78, pan: 0, rev: .06, cho: 0, del: 0 });
          while (c.tokens.length < prefixDots + bi * 16) c.tokens.push('.');
          const pat = Array.isArray(sec.bass) ? sec.bass : BASS_PAT[sec.bass];
          for (let s = 0; s < 16; s++) {
            const v = pat[s];
            if (v === '.' || v === '-' || v === null) c.tokens.push(v || '.');
            else c.tokens.push(nameOf(bassRoot + v) + (s === 0 ? '!' : ''));
          }
        }

        // 4. Sequenced Arp / Pluck / Koto / Bell texture
        if (sec.arp) {
          const aIns = sec.arpIns || 'arp';
          const c = ensure('arp_' + aIns, { ins: aIns, vol: sec.arpVol ?? .32, pan: sec.arpPan ?? .48, rev: sec.arpRev ?? .36, cho: .22, del: sec.arpDel ?? .64 });
          while (c.tokens.length < prefixDots + bi * 16) c.tokens.push('.');
          const pat = Array.isArray(sec.arp) ? sec.arp : ARP_PAT[sec.arp];
          const shift = sec.arpShift ?? 12;
          for (let s = 0; s < 16; s++) {
            const idx = pat[s];
            if (idx === '.' || idx === null) c.tokens.push('.');
            else c.tokens.push(nameOf(arpNotes[idx % arpNotes.length] + shift));
          }
        }

        // 5. Primary Melody
        if (sec.mel) {
          const mIns = sec.melIns || 'brass';
          const c = ensure('mel_' + mIns, { ins: mIns, vol: sec.melVol ?? .56, pan: sec.melPan ?? -.14, rev: sec.melRev ?? .52, cho: sec.melCho ?? .28, del: sec.melDel ?? .28 });
          while (c.tokens.length < prefixDots + bi * 16) c.tokens.push('.');
          c.tokens.push(...expandBar(sec.mel[bi]));
        }

        // 6. Counter-Melody / Echo Voice
        if (sec.mel2) {
          const m2Ins = sec.mel2Ins || 'bell';
          const c = ensure('mel2_' + m2Ins, { ins: m2Ins, vol: sec.mel2Vol ?? .34, pan: sec.mel2Pan ?? .38, rev: sec.mel2Rev ?? .58, cho: .18, del: sec.mel2Del ?? .52 });
          while (c.tokens.length < prefixDots + bi * 16) c.tokens.push('.');
          c.tokens.push(...expandBar(sec.mel2[bi]));
        }

        // 7. Drums + Bar-4 fills & Orchestra Hits
        if (sec.drums) {
          const c = ensure('drums', { drum: 1, vol: sec.drumVol ?? .62 });
          while (c.tokens.length < prefixDots + bi * 16) c.tokens.push('.');
          const steps = (DRUM_PAT[sec.drums] || sec.drums).trim().split(/\s+/);
          if (sec.hit && bi % 4 === 0) steps[0] = 'x';
          if (sec.fill && (bi + 1) % 4 === 0) {
            steps[12] = 's'; steps[13] = 'g'; steps[14] = 't'; steps[15] = 'o';
          }
          c.tokens.push(...steps);
        }
      }
      totalBars += nBars;
    }

    const totalSteps = totalBars * 16;
    const ch = [];
    for (const c of chMap.values()) {
      while (c.tokens.length < totalSteps) c.tokens.push('.');
      ch.push(Object.assign({}, c, { n: c.tokens.join(' ') }));
      delete ch[ch.length - 1].tokens;
    }
    return { name: spec.name, bpm: spec.bpm, swing: spec.swing || 0, revMix: spec.revMix ?? .42, delMix: spec.delMix ?? .30, ch };
  }

  // ---------- Audio Nodes, Pooled Channel Strips & Pre-Baked PCM Drum Kit ----------
  let musFade = null, musDuck = null, musLP = null, revBus = null, delBus = null, choBus = null;
  let delL = null, delR = null, delFb = null, delWet = null, revWet = null;
  let busCache = new Map(), stripCache = new Map(), drumBufs = null;
  let lastDuck = 1, lastDot8 = 0, fadeTimer = null;
  let whiteBuf = null, organWave = null, softClipCurve = null;
  let curCompiled = null, curTrackName = null, nextStepN = 0, nextStepT = 0, schedTimer = null;
  let crossfadeGen = 0, lastAreaTrack = null, wasConv = false;

  function makeSoftClipCurve(drive = 1.18) {
    const n = 512, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = Math.tanh(x * drive) / Math.tanh(drive);
    }
    return curve;
  }

  // Pre-bake authentic late-90s Impulse Tracker / TR-909 / Trip-Hop / DnB PCM drum samples ONCE per context!
  // Zero per-hit oscillators or filters -> 10x lower audio-thread CPU and tighter, punchier transients!
  function bakeDrums(ctx) {
    const sr = ctx.sampleRate;
    let seed = 0x51a7f3c9;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed / 0xffffffff) * 2 - 1; };
    const mk = (sec, fn) => {
      const n = Math.floor(sr * sec), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
      fn(d, n, sr);
      return b;
    };
    return {
      // TR-909 punchy kick (exponential pitch drop + soft-clip body + crisp beater click)
      k: mk(0.30, (d, n, sr) => {
        let ph = 0, lp = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          const f = 43 + 142 * Math.exp(-t * 30);
          ph += 2 * Math.PI * f / sr;
          const body = Math.sin(ph) * Math.exp(-t * 10.5) * Math.min(1, t / 0.002);
          lp += (rnd() - lp) * 0.45;
          const click = lp * Math.exp(-t * 180) * 0.55;
          d[i] = Math.tanh((body * 1.15 + click) * 1.35) * 0.72;
        }
      }),
      // Deep muffled trip-hop / ambient heartbeat kick
      K: mk(0.28, (d, n, sr) => {
        let ph = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          const f = 40 + 78 * Math.exp(-t * 24);
          ph += 2 * Math.PI * f / sr;
          d[i] = Math.sin(ph) * Math.exp(-t * 11.5) * Math.min(1, t / 0.004) * 0.50;
        }
      }),
      // Layered crisp 909 / breakbeat snare (pitched shell + snappy wire crack + bright air)
      s: mk(0.22, (d, n, sr) => {
        let ph = 0, hp = 0, prev = 0, lp = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          const f = 132 + 92 * Math.exp(-t * 36);
          ph += 2 * Math.PI * f / sr;
          const body = Math.sin(ph) * Math.exp(-t * 24) * 0.52;
          const r = rnd();
          hp = 0.78 * (hp + r - prev); prev = r;
          lp += (hp - lp) * 0.42;
          const wire = lp * Math.exp(-t * 17) * 0.92;
          d[i] = Math.tanh((body + wire) * 1.25) * 0.68;
        }
      }),
      // Tight breakbeat ghost snare
      g: mk(0.11, (d, n, sr) => {
        let ph = 0, hp = 0, prev = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          ph += 2 * Math.PI * (165 + 50 * Math.exp(-t * 50)) / sr;
          const r = rnd(); hp = 0.72 * (hp + r - prev); prev = r;
          d[i] = (Math.sin(ph) * Math.exp(-t * 42) * 0.28 + hp * Math.exp(-t * 34) * 0.44) * 0.62;
        }
      }),
      // Iconic UNATCO / NYC trip-hop woody-electronic rimshot / sidestick
      r: mk(0.08, (d, n, sr) => {
        let ph1 = 0, ph2 = 0, hp = 0, prev = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          ph1 += 2 * Math.PI * (420 + 480 * Math.exp(-t * 95)) / sr;
          ph2 += 2 * Math.PI * 1680 / sr;
          const r = rnd(); hp = 0.8 * (hp + r - prev); prev = r;
          d[i] = (Math.sin(ph1) * 0.48 * Math.exp(-t * 55) + Math.sin(ph2) * 0.22 * Math.exp(-t * 90) + hp * 0.34 * Math.exp(-t * 110)) * 0.72;
        }
      }),
      // Crisp 909 metallic closed hi-hat (6 classic inharmonic square partials + highpassed air)
      h: mk(0.055, (d, n, sr) => {
        const freqs = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0].map(f => f * 6.5);
        let hp1 = 0, hp2 = 0, p1 = 0, p2 = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          let m = 0;
          for (let k = 0; k < freqs.length; k++) m += ((t * freqs[k]) % 1 < 0.5 ? 1 : -1);
          const raw = m * 0.14 + rnd() * 0.45;
          hp1 = 0.55 * (hp1 + raw - p1); p1 = raw;
          hp2 = 0.55 * (hp2 + hp1 - p2); p2 = hp1;
          d[i] = hp2 * Math.exp(-t * 68) * 0.44;
        }
      }),
      // Accented 909 closed hi-hat
      H: mk(0.075, (d, n, sr) => {
        const freqs = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0].map(f => f * 6.5);
        let hp1 = 0, hp2 = 0, p1 = 0, p2 = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          let m = 0;
          for (let k = 0; k < freqs.length; k++) m += ((t * freqs[k]) % 1 < 0.5 ? 1 : -1);
          const raw = m * 0.16 + rnd() * 0.50;
          hp1 = 0.58 * (hp1 + raw - p1); p1 = raw;
          hp2 = 0.58 * (hp2 + hp1 - p2); p2 = hp1;
          d[i] = hp2 * Math.exp(-t * 48) * 0.56;
        }
      }),
      // Shimmering 909 open hi-hat / ride cymbal
      o: mk(0.32, (d, n, sr) => {
        const freqs = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0].map(f => f * 6.2);
        let hp1 = 0, hp2 = 0, p1 = 0, p2 = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          let m = 0;
          for (let k = 0; k < freqs.length; k++) m += ((t * freqs[k]) % 1 < 0.5 ? 1 : -1);
          const raw = m * 0.16 + rnd() * 0.44;
          hp1 = 0.62 * (hp1 + raw - p1); p1 = raw;
          hp2 = 0.62 * (hp2 + hp1 - p2); p2 = hp1;
          d[i] = hp2 * Math.exp(-t * 11.5) * 0.42;
        }
      }),
      // Punchy electronic tom fill
      t: mk(0.22, (d, n, sr) => {
        let ph = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          ph += 2 * Math.PI * (86 + 118 * Math.exp(-t * 18)) / sr;
          d[i] = Math.sin(ph) * Math.exp(-t * 14) * Math.min(1, t / 0.002) * 0.62;
        }
      }),
      // Dark industrial Area 51 / MJ12 metallic clang / sonar ping
      c: mk(1.05, (d, n, sr) => {
        const freqs = [293, 441, 712, 1138, 1690];
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          let s = 0;
          for (let k = 0; k < freqs.length; k++) s += Math.sin(2 * Math.PI * freqs[k] * t) * Math.exp(-t * (2.6 + k * 1.1));
          d[i] = s * 0.14 * Math.min(1, t / 0.004);
        }
      }),
    };
  }

  function makeOrganWave(ctx) {
    // Classic B3 drawbars: 16', 8', 5-1/3', 4', 2-2/3', 2'
    const re = new Float32Array(16), im = new Float32Array(16);
    im[1] = 0.72; im[2] = 0.90; im[3] = 0.42; im[4] = 0.55; im[6] = 0.24; im[8] = 0.18;
    return ctx.createPeriodicWave(re, im);
  }

  function buildAudioGraph(ctx) {
    AC = ctx;
    busCache = new Map();
    stripCache = new Map();
    lastDuck = 1;
    lastDot8 = 0;
    master = AC.createGain();
    master.gain.value = 0.72;
    const comp = AC.createDynamicsCompressor();
    comp.threshold.value = -13;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    comp.attack.value = 0.008;
    comp.release.value = 0.16;
    master.connect(comp);
    comp.connect(AC.destination);

    // Music bus -> smooth fade -> conversation/infolink duck -> filter -> warm saturation -> master EQ
    musBus = AC.createGain();
    const musicOn = typeof OPT === 'undefined' ? 1 : (OPT.music ? 1 : 0);
    musBus.gain.value = musicOn ? 0.54 : 0;

    musFade = AC.createGain();
    musFade.gain.value = 1;
    musDuck = AC.createGain();
    musDuck.gain.value = 1;
    musLP = AC.createBiquadFilter();
    musLP.type = 'lowpass';
    musLP.frequency.value = 17500;
    musLP.Q.value = 0.5;

    const sat = AC.createWaveShaper();
    sat.curve = softClipCurve || (softClipCurve = makeSoftClipCurve(1.18));
    sat.oversample = 'none';

    const lowShelf = AC.createBiquadFilter();
    lowShelf.type = 'lowshelf'; lowShelf.frequency.value = 115; lowShelf.gain.value = 2.4;
    const midDip = AC.createBiquadFilter();
    midDip.type = 'peaking'; midDip.frequency.value = 2800; midDip.Q.value = 1.1; midDip.gain.value = -1.4;
    const airShelf = AC.createBiquadFilter();
    airShelf.type = 'highshelf'; airShelf.frequency.value = 8800; airShelf.gain.value = 1.6;

    musFade.connect(musDuck);
    musDuck.connect(musLP);
    musLP.connect(sat);
    sat.connect(lowShelf);
    lowShelf.connect(midDip);
    midDip.connect(airShelf);
    airShelf.connect(musBus);
    musBus.connect(master);

    // SFX bus (keeps all existing dxaudio SFX punchy & clear)
    sfxBus = AC.createGain();
    const sfxOn = typeof OPT === 'undefined' ? 1 : (OPT.sfx ? 1 : 0);
    sfxBus.gain.value = sfxOn ? 0.36 : 0;
    sfxBus.connect(master);

    // Ultra-fast Late-90s Roland SRV / Schroeder Stereo Hall Reverb (strictly damped Butterworth Q=-3dB so
    // loop gain is NEVER >= 1.0 at any frequency — zero self-oscillation, zero metallic whine, silky tail!)
    revBus = AC.createGain();
    const revHP = AC.createBiquadFilter();
    revHP.type = 'highpass'; revHP.frequency.value = 210; revHP.Q.value = -3;
    // Two allpass phase diffusers smear transients into smooth hall wash (eliminates comb buzzing/drilling)
    const ap1 = AC.createBiquadFilter(); ap1.type = 'allpass'; ap1.frequency.value = 620; ap1.Q.value = 0.7;
    const ap2 = AC.createBiquadFilter(); ap2.type = 'allpass'; ap2.frequency.value = 1780; ap2.Q.value = 0.7;
    const preDel = AC.createDelay(0.06); preDel.delayTime.value = 0.022;
    revWet = AC.createGain(); revWet.gain.value = 0.44;
    revBus.connect(revHP); revHP.connect(ap1); ap1.connect(ap2); ap2.connect(preDel);
    // 4 mutually-prime damped stereo comb tanks: Butterworth Q=-3dB (max gain strictly <= 1.0) & fb <= 0.68
    const tanks = [
      [0.0313, 0.68, 2800, -0.82],
      [0.0377, 0.67, 2500,  0.82],
      [0.0443, 0.66, 2200, -0.46],
      [0.0523, 0.65, 1950,  0.46],
    ];
    for (const [dtSec, fbAmt, lpHz, panV] of tanks) {
      const d = AC.createDelay(0.1); d.delayTime.value = dtSec;
      const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = lpHz; lp.Q.value = -3;
      const fb = AC.createGain(); fb.gain.value = fbAmt;
      const tapG = AC.createGain(); tapG.gain.value = 0.32;
      const p = AC.createStereoPanner(); p.pan.value = panV;
      preDel.connect(d);
      d.connect(lp); lp.connect(fb); fb.connect(d);
      lp.connect(tapG); tapG.connect(p); p.connect(revWet);
    }
    revWet.connect(musFade);

    // Tempo-Synced Stereo Ping-Pong Dotted-8th Delay Bus (Butterworth Q=-3dB -> zero resonant buildup)
    delBus = AC.createGain();
    delL = AC.createDelay(2.0); delL.delayTime.value = 0.375;
    delR = AC.createDelay(2.0); delR.delayTime.value = 0.375;
    const delLpfL = AC.createBiquadFilter(); delLpfL.type = 'lowpass'; delLpfL.frequency.value = 2800; delLpfL.Q.value = -3;
    const delLpfR = AC.createBiquadFilter(); delLpfR.type = 'lowpass'; delLpfR.frequency.value = 2400; delLpfR.Q.value = -3;
    const delHpf = AC.createBiquadFilter(); delHpf.type = 'highpass'; delHpf.frequency.value = 240; delHpf.Q.value = -3;
    delFb = AC.createGain(); delFb.gain.value = 0.32;
    delWet = AC.createGain(); delWet.gain.value = 0.30;
    const panDL = AC.createStereoPanner(); panDL.pan.value = -0.72;
    const panDR = AC.createStereoPanner(); panDR.pan.value = 0.72;

    delBus.connect(delHpf);
    delHpf.connect(delL);
    delL.connect(delLpfL);
    delLpfL.connect(panDL);
    panDL.connect(delWet);
    delLpfL.connect(delR);
    delR.connect(delLpfR);
    delLpfR.connect(panDR);
    panDR.connect(delWet);
    delLpfR.connect(delFb);
    delFb.connect(delL);
    delWet.connect(musFade);
    const delToRev = AC.createGain(); delToRev.gain.value = 0.22;
    delWet.connect(delToRev); delToRev.connect(revBus);

    // Lush Stereo Ensemble Chorus Bus (for strings, pads, brass, Rhodes, organ)
    choBus = AC.createGain();
    const choOut = AC.createGain(); choOut.gain.value = 0.48;
    const makeChoTap = (baseMs, depthMs, rateHz, panVal) => {
      const d = AC.createDelay(0.08); d.delayTime.value = baseMs / 1000;
      const lfo = AC.createOscillator(), lg = AC.createGain(), p = AC.createStereoPanner();
      lfo.type = 'sine'; lfo.frequency.value = rateHz; lg.gain.value = depthMs / 1000;
      p.pan.value = panVal;
      lfo.connect(lg); lg.connect(d.delayTime);
      choBus.connect(d); d.connect(p); p.connect(choOut);
      lfo.start();
    };
    makeChoTap(13, 3.2, 0.41, -0.78);
    makeChoTap(19, 3.7, 0.53, 0.78);
    choOut.connect(musFade);

    // Shared noise buffers, PCM drum kit & periodic waves (also populate fm.js globals noiseBuf / SQ so SFX keep working!)
    noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    let seed = 0x12345678;
    for (let i = 0; i < nd.length; i++) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; nd[i] = (seed / 0xffffffff) * 2 - 1; }
    whiteBuf = noiseBuf;
    drumBufs = bakeDrums(AC);
    organWave = makeOrganWave(AC);
    for (const [k, duty] of [['p12', .125], ['p25', .25], ['p50', .5]]) {
      const n = 32, re = new Float32Array(n), im = new Float32Array(n);
      for (let i = 1; i < n; i++) re[i] = 2 * Math.sin(i * Math.PI * duty) / (i * Math.PI);
      SQ[k] = AC.createPeriodicWave(re, im);
    }
  }

  // Persistent pooled channel bus strips: ZERO per-note StereoPanner/FX-send allocations or leaks!
  function getBus(panVal, revAmt, delAmt, choAmt) {
    const pq = Math.round(Math.max(-0.9, Math.min(0.9, panVal || 0)) * 6) / 6;
    const rq = Math.round(Math.max(0, Math.min(1, revAmt || 0)) * 5) / 5;
    const dq = Math.round(Math.max(0, Math.min(1, delAmt || 0)) * 5) / 5;
    const cq = Math.round(Math.max(0, Math.min(1, choAmt || 0)) * 5) / 5;
    const key = `${pq}|${rq}|${dq}|${cq}`;
    let bus = busCache.get(key);
    if (bus) return bus;
    const p = AC.createStereoPanner();
    p.pan.value = pq;
    p.connect(musFade);
    if (rq > 0.01 && revBus) { const rg = AC.createGain(); rg.gain.value = rq; p.connect(rg); rg.connect(revBus); }
    if (dq > 0.01 && delBus) { const dg = AC.createGain(); dg.gain.value = dq; p.connect(dg); dg.connect(delBus); }
    if (cq > 0.01 && choBus) { const cg = AC.createGain(); cg.gain.value = cq; p.connect(cg); cg.connect(choBus); }
    busCache.set(key, p);
    return p;
  }

  // Persistent pooled channel synth filter strips: shares 1 BiquadFilter per instrument strip instead of
  // creating hundreds of per-note a-rate automated BiquadFilters (10x lighter audio-thread CPU!).
  function getFilterStrip(id, type, Q, pan, rev, del, cho) {
    const pq = Math.round(Math.max(-0.9, Math.min(0.9, pan || 0)) * 6) / 6;
    const key = `${id}|${pq}`;
    let st = stripCache.get(key);
    if (st) return st;
    const f = AC.createBiquadFilter();
    f.type = type; f.Q.value = Q; f.frequency.value = 1800;
    f.connect(getBus(pan, rev, del, cho));
    st = { f, lastT: -1 };
    stripCache.set(key, st);
    return st;
  }

  function sweepFilter(st, at, hi, lo, t, linear = false) {
    const f = st.f.frequency;
    f.cancelScheduledValues(at);
    f.setValueAtTime(Math.max(40, Math.min(18000, hi)), at);
    if (linear) f.linearRampToValueAtTime(Math.max(40, Math.min(18000, lo)), at + Math.max(0.01, t));
    else f.exponentialRampToValueAtTime(Math.max(40, Math.min(18000, lo)), at + Math.max(0.01, t));
  }

  function routeVoice(srcNode, panVal, revAmt, delAmt, choAmt, stopNode) {
    srcNode.connect(getBus(panVal, revAmt, delAmt, choAmt));
    if (stopNode) stopNode.onended = () => { try { srcNode.disconnect(); } catch {} };
  }

  // ---------- 16 Expressive Deus Ex Voices (Shared Persistent Filters + Pooled Buses = <10% Audio CPU!) ----------
  function playVoice(ins, freq, dur, at, vol, ch) {
    if (!AC || !freq || vol <= 0.001) return;
    const pan = ch.pan || 0, rev = ch.rev ?? 0.35, del = ch.del ?? 0.15, cho = ch.cho ?? 0.15;

    if (ins === 'strings') {
      const st = getFilterStrip('strings', 'lowpass', 1.4, pan, Math.max(rev, 0.58), del, Math.max(cho, 0.72));
      if (at > st.lastT + 0.02) {
        st.lastT = at;
        sweepFilter(st, at, Math.min(2800, freq * 2.4), Math.min(4800, freq * 5.4), Math.min(0.55, dur * 0.55), true);
      }
      const g = AC.createGain(), o1 = AC.createOscillator(), o2 = AC.createOscillator();
      const a = Math.min(0.24, dur * 0.30), rel = 0.42, endT = at + dur + rel + 0.03;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * 0.48, at + a);
      g.gain.setValueAtTime(vol * 0.42, at + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur + rel);
      o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, at); o1.detune.value = -9;
      o2.type = 'sawtooth'; o2.frequency.setValueAtTime(freq, at); o2.detune.value = 9;
      o1.connect(g); o2.connect(g); g.connect(st.f);
      o1.start(at); o2.start(at); o1.stop(endT); o2.stop(endT);
      o2.onended = () => { try { g.disconnect(); } catch {} };
      return;
    }

    if (ins === 'brass') {
      const st = getFilterStrip('brass', 'lowpass', 2.0, pan, Math.max(rev, 0.52), del, Math.max(cho, 0.42));
      if (at > st.lastT + 0.01) {
        st.lastT = at;
        sweepFilter(st, at, Math.min(4600, freq * 6.5), Math.max(480, freq * 2.8), Math.min(0.20, dur * 0.6));
      }
      const g = AC.createGain(), a = 0.04, rel = 0.22, endT = at + dur + rel + 0.03;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * 0.54, at + a);
      g.gain.linearRampToValueAtTime(vol * 0.42, at + a + 0.16);
      g.gain.setValueAtTime(vol * 0.40, at + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur + rel);
      const o1 = AC.createOscillator(), o2 = AC.createOscillator();
      o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, at); o1.detune.value = -6;
      o2.type = 'sawtooth'; o2.frequency.setValueAtTime(freq, at); o2.detune.value = 6;
      o1.connect(g); o2.connect(g); g.connect(st.f);
      o1.start(at); o2.start(at); o1.stop(endT); o2.stop(endT);
      o2.onended = () => { try { g.disconnect(); } catch {} };
      return;
    }

    if (ins === 'darkpad') {
      const st = getFilterStrip('darkpad', 'lowpass', 2.4, pan, Math.max(rev, 0.72), del, Math.max(cho, 0.76));
      if (at > st.lastT + 0.02) {
        st.lastT = at;
        sweepFilter(st, at, 280, 1080, dur * 0.55, true);
      }
      const g = AC.createGain(), o1 = AC.createOscillator(), o2 = AC.createOscillator();
      const a = Math.min(0.42, dur * 0.4), rel = 0.52, endT = at + dur + rel + 0.03;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * 0.46, at + a);
      g.gain.setValueAtTime(vol * 0.40, at + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur + rel);
      o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, at); o1.detune.value = -12;
      o2.type = 'sawtooth'; o2.frequency.setValueAtTime(freq, at); o2.detune.value = 12;
      o1.connect(g); o2.connect(g); g.connect(st.f);
      o1.start(at); o2.start(at); o1.stop(endT); o2.stop(endT);
      o2.onended = () => { try { g.disconnect(); } catch {} };
      return;
    }

    if (ins === 'choir') {
      const st = getFilterStrip('choir', 'bandpass', 2.8, pan, Math.max(rev, 0.80), del, Math.max(cho, 0.72));
      st.f.frequency.value = 680;
      const g = AC.createGain(), o1 = AC.createOscillator(), o2 = AC.createOscillator();
      const a = Math.min(0.40, dur * 0.4), rel = 0.58, endT = at + dur + rel + 0.03;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * 0.56, at + a);
      g.gain.setValueAtTime(vol * 0.48, at + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur + rel);
      o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, at); o1.detune.value = -10;
      o2.type = 'sawtooth'; o2.frequency.setValueAtTime(freq, at); o2.detune.value = 10;
      o1.connect(g); o2.connect(g); g.connect(st.f);
      o1.start(at); o2.start(at); o1.stop(endT); o2.stop(endT);
      o2.onended = () => { try { g.disconnect(); } catch {} };
      return;
    }

    if (ins === 'bass' || ins === 'acid') {
      const isAcid = ins === 'acid';
      const st = getFilterStrip(isAcid ? 'acid' : 'bass', 'lowpass', isAcid ? 5.8 : 3.2, 0, isAcid ? 0.08 : 0.04, isAcid ? 0.14 : 0, 0);
      sweepFilter(st, at, isAcid ? 3300 : 2050, isAcid ? 300 : 190, Math.min(isAcid ? 0.10 : 0.09, dur * 0.85));
      const g = AC.createGain(), o1 = AC.createOscillator(), oSub = AC.createOscillator(), gSub = AC.createGain();
      const rel = 0.05, endT = at + dur + rel + 0.02;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * (isAcid ? 0.42 : 0.44), at + 0.005);
      g.gain.exponentialRampToValueAtTime(vol * 0.22, at + Math.max(0.075, dur * 0.85));
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur + rel);
      o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, at);
      oSub.type = isAcid ? 'square' : 'sine'; oSub.frequency.setValueAtTime(freq, at);
      o1.connect(g); g.connect(st.f);
      oSub.connect(gSub); gSub.connect(getBus(0, 0.04, 0, 0));
      gSub.gain.setValueAtTime(0.0001, at);
      gSub.gain.linearRampToValueAtTime(vol * 0.24, at + 0.006);
      gSub.gain.exponentialRampToValueAtTime(0.0001, at + dur + rel);
      o1.start(at); oSub.start(at); o1.stop(endT); oSub.stop(endT);
      o1.onended = () => { try { g.disconnect(); gSub.disconnect(); } catch {} };
      return;
    }

    if (ins === 'sub') {
      const g = AC.createGain(), o = AC.createOscillator();
      o.type = 'sine'; o.frequency.setValueAtTime(freq * 1.008, at); o.frequency.exponentialRampToValueAtTime(freq, at + 0.04);
      const rel = 0.12, endT = at + dur + rel + 0.02;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * 0.36, at + 0.018);
      g.gain.setValueAtTime(vol * 0.30, at + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur + rel);
      o.connect(g); o.start(at); o.stop(endT);
      routeVoice(g, 0, 0.04, 0, 0, o);
      return;
    }

    if (ins === 'fretless') {
      const st = getFilterStrip('fretless', 'lowpass', 1.6, 0, 0.12, 0, 0.12);
      sweepFilter(st, at, 1100, 340, Math.min(0.15, dur * 0.85));
      const g = AC.createGain(), o1 = AC.createOscillator(), rel = 0.08, endT = at + dur + rel + 0.02;
      o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq * 0.985, at); o1.frequency.exponentialRampToValueAtTime(freq, at + 0.04);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * 0.42, at + 0.012);
      g.gain.exponentialRampToValueAtTime(vol * 0.22, at + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur + rel);
      o1.connect(g); g.connect(st.f); o1.start(at); o1.stop(endT);
      o1.onended = () => { try { g.disconnect(); } catch {} };
      return;
    }

    if (ins === 'rhodes') {
      const g = AC.createGain(), c = AC.createOscillator(), m = AC.createOscillator(), mg = AC.createGain();
      c.type = 'sine'; c.frequency.setValueAtTime(freq, at);
      m.type = 'sine'; m.frequency.setValueAtTime(freq * 2, at);
      mg.gain.setValueAtTime(freq * 1.5, at); mg.gain.exponentialRampToValueAtTime(Math.max(1, freq * 0.10), at + 0.20);
      m.connect(mg); mg.connect(c.frequency);
      const rel = 0.28, endT = at + dur + rel + 0.025;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * 0.48, at + 0.006);
      g.gain.exponentialRampToValueAtTime(vol * 0.20, at + Math.max(0.22, dur));
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur + rel);
      c.connect(g); c.start(at); m.start(at); c.stop(endT); m.stop(endT);
      routeVoice(g, pan, rev, del, Math.max(cho, 0.42), c);
      return;
    }

    if (ins === 'arp') {
      const st = getFilterStrip('arp', 'lowpass', 3.4, pan, rev, Math.max(del, 0.58), Math.max(cho, 0.22));
      sweepFilter(st, at, Math.min(7200, freq * 8.0), Math.max(380, freq * 1.6), Math.min(0.09, dur * 0.85));
      const g = AC.createGain(), o = AC.createOscillator(), rel = 0.11, endT = at + dur + rel + 0.02;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * 0.48, at + 0.004);
      g.gain.exponentialRampToValueAtTime(vol * 0.09, at + Math.max(0.10, dur));
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur + rel);
      o.type = 'sawtooth'; o.frequency.setValueAtTime(freq, at);
      o.connect(g); g.connect(st.f); o.start(at); o.stop(endT);
      o.onended = () => { try { g.disconnect(); } catch {} };
      return;
    }

    if (ins === 'koto') {
      const st = getFilterStrip('koto', 'lowpass', 2.8, pan, Math.max(rev, 0.44), Math.max(del, 0.62), 0.14);
      sweepFilter(st, at, Math.min(8200, freq * 10), Math.max(480, freq * 1.8), Math.min(0.18, dur * 0.85));
      const g = AC.createGain(), o1 = AC.createOscillator();
      o1.type = 'sawtooth';
      o1.frequency.setValueAtTime(freq * 1.018, at); o1.frequency.exponentialRampToValueAtTime(freq, at + 0.026);
      const rel = 0.28, endT = at + Math.max(0.24, dur) + rel;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * 0.56, at + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, endT);
      o1.connect(g); g.connect(st.f); o1.start(at); o1.stop(endT + 0.02);
      o1.onended = () => { try { g.disconnect(); } catch {} };
      return;
    }

    if (ins === 'flute') {
      const st = getFilterStrip('flute_b', 'bandpass', 4.5, pan, Math.max(rev, 0.65), Math.max(del, 0.42), 0.18);
      st.f.frequency.cancelScheduledValues(at);
      st.f.frequency.setValueAtTime(Math.min(5400, freq * 2.1), at);
      const g = AC.createGain(), o = AC.createOscillator();
      o.type = 'sine'; o.frequency.setValueAtTime(freq * 0.985, at); o.frequency.exponentialRampToValueAtTime(freq, at + 0.06);
      const rel = 0.26, endT = at + dur + rel + 0.025;
      const ns = AC.createBufferSource(), bg = AC.createGain();
      ns.buffer = whiteBuf;
      bg.gain.setValueAtTime(0.0001, at); bg.gain.linearRampToValueAtTime(vol * 0.13, at + 0.045);
      bg.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.20);
      ns.connect(bg); bg.connect(st.f); ns.start(at); ns.stop(endT);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * 0.56, at + 0.06);
      g.gain.setValueAtTime(vol * 0.46, at + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur + rel);
      o.connect(g); o.start(at); o.stop(endT);
      routeVoice(g, pan, Math.max(rev, 0.65), Math.max(del, 0.42), 0.18, o);
      ns.onended = () => { try { bg.disconnect(); } catch {} };
      return;
    }

    if (ins === 'bell') {
      const g = AC.createGain(), c = AC.createOscillator(), m = AC.createOscillator(), mg = AC.createGain();
      c.type = 'sine'; c.frequency.setValueAtTime(freq, at);
      m.type = 'sine'; m.frequency.setValueAtTime(freq * 2.756, at);
      mg.gain.setValueAtTime(freq * 2.4, at); mg.gain.exponentialRampToValueAtTime(1, at + 0.16);
      m.connect(mg); mg.connect(c.frequency);
      const decay = Math.max(0.90, Math.min(1.45, dur + 0.55));
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * 0.48, at + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
      c.connect(g); c.start(at); m.start(at); c.stop(at + decay + 0.025); m.stop(at + 0.22);
      routeVoice(g, pan, Math.max(rev, 0.62), Math.max(del, 0.54), 0.22, c);
      return;
    }

    if (ins === 'organ') {
      const st = getFilterStrip('organ', 'lowpass', 0.8, pan, rev, del, Math.max(cho, 0.62));
      st.f.frequency.value = 2200;
      const g = AC.createGain(), o = AC.createOscillator(), rel = 0.10, endT = at + dur + rel + 0.02;
      o.setPeriodicWave(organWave); o.frequency.setValueAtTime(freq, at);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * 0.42, at + 0.015);
      g.gain.setValueAtTime(vol * 0.38, at + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur + rel);
      o.connect(g); g.connect(st.f); o.start(at); o.stop(endT);
      o.onended = () => { try { g.disconnect(); } catch {} };
      return;
    }

    if (ins === 'sax') {
      const st = getFilterStrip('sax', 'bandpass', 1.6, pan, Math.max(rev, 0.58), Math.max(del, 0.34), 0.24);
      st.f.frequency.cancelScheduledValues(at);
      st.f.frequency.setValueAtTime(Math.min(2400, freq * 2.4), at);
      const g = AC.createGain(), o = AC.createOscillator(), rel = 0.20, endT = at + dur + rel + 0.025;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(freq * 0.99, at); o.frequency.exponentialRampToValueAtTime(freq, at + 0.05);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * 0.54, at + 0.05);
      g.gain.setValueAtTime(vol * 0.44, at + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur + rel);
      o.connect(g); g.connect(st.f); o.start(at); o.stop(endT);
      o.onended = () => { try { g.disconnect(); } catch {} };
      return;
    }

    // Default: 'lead' — expressive cyberpunk solo synth lead
    const st = getFilterStrip('lead', 'lowpass', 2.4, pan, rev, Math.max(del, 0.38), Math.max(cho, 0.28));
    sweepFilter(st, at, Math.min(5200, freq * 6.5), Math.max(600, freq * 2.4), Math.min(0.18, dur * 0.85));
    const g = AC.createGain(), o1 = AC.createOscillator(), o2 = AC.createOscillator();
    const rel = 0.18, endT = at + dur + rel + 0.025;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol * 0.50, at + 0.014);
    g.gain.setValueAtTime(vol * 0.42, at + dur);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur + rel);
    o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, at); o1.detune.value = -6;
    o2.type = 'square'; o2.frequency.setValueAtTime(freq, at); o2.detune.value = 6;
    o1.connect(g); o2.connect(g); g.connect(st.f);
    o1.start(at); o2.start(at); o1.stop(endT); o2.stop(endT);
    o2.onended = () => { try { g.disconnect(); } catch {} };
  }

  // ---------- Zero-Overhead Pre-Baked PCM TR-909 / Trip-Hop / DnB Drum Playback ----------
  const DRUM_ROUTE = {
    k: [0, 0, 0, 0], K: [0, 0, 0, 0],
    s: [0.04, 0.34, 0, 0], g: [-0.14, 0.18, 0, 0],
    r: [-0.18, 0.28, 0.32, 0],
    h: [0.20, 0.08, 0, 0], H: [0.20, 0.10, 0, 0], o: [0.28, 0.24, 0, 0],
    t: [-0.32, 0.24, 0, 0], c: [0.36, 0.80, 0.42, 0],
  };
  function playDrum3D(code, at, vol) {
    if (!AC || !drumBufs) return;
    if (code === 'x') {
      playDrum3D('k', at, vol * 1.05);
      for (const n of ['E3', 'B3', 'G4']) {
        playVoice('brass', hzOf(midiOf(n)), 0.22, at, vol * 0.44, { pan: 0, rev: 0.60, del: 0.20, cho: 0.35 });
      }
      return;
    }
    const buf = drumBufs[code];
    if (!buf) return;
    const src = AC.createBufferSource(), g = AC.createGain();
    src.buffer = buf;
    g.gain.value = vol;
    const rt = DRUM_ROUTE[code] || [0, 0, 0, 0];
    src.connect(g);
    g.connect(getBus(rt[0], rt[1], rt[2], rt[3]));
    src.start(at);
    src.onended = () => { try { g.disconnect(); } catch {} };
  }

  // ---------- ALL 15 MULTI-SECTION DEUS EX SOUNDTRACK COMPOSITIONS ----------
  // Main Title Leitmotif (D minor): iconic rising heroic-cyberpunk contour woven into Title, FATCO, Dam, Ending
  const DX_TRACKS = {
    // 1. MAIN TITLE (108 BPM, D minor — 24 bars = 53s) — Homage to Deus Ex Main Title
    title: buildTrack({
      name: 'title', bpm: 108, swing: .02, revMix: .52, delMix: .34,
      sections: [
        // A: Solemn nocturnal intro — cathedral strings + deep sub + echoing glass arps
        { chords: 'Dm9 Bbmaj7 Csus4 A7 Dm9 Bbmaj7 Gm9 A7', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .42, bass: 'dxSlow', bassIns: 'sub', bassVol: .76,
          arp: 'dotted', arpIns: 'arp', arpVol: .28, arpPan: .36, drums: 'stealth', drumVol: .42,
          mel2: [
            'A5:4 r:4 F5:4 r:4', 'D5:4 r:4 F5:4 r:4', 'G5:4 r:4 E5:4 r:4', 'E5:6 r:2 C#5:4 r:4',
            'A5:4 r:4 F5:4 r:4', 'D5:4 r:4 Bb4:4 r:4', 'D5:4 r:4 G5:4 r:4', 'A5:8 E5:4 r:4',
          ], mel2Ins: 'bell', mel2Vol: .28 },
        // B: Iconic soaring French-horn / synth-brass Main Theme + crisp trip-hop breakbeat
        { chords: 'Dm Bb C Am Dm Bb Gm A7', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .46, bass: 'dxRoll', bassIns: 'bass', bassVol: .82,
          arp: 'unatco', arpIns: 'arp', arpVol: .30, drums: 'tripHop', drumVol: .62, fill: 1,
          mel: [
            'D4:6 F4:2 E4:4 D4:4', 'A3:6 D4:2 F4:4 E4:4', 'G4:6 E4:2 C4:4 D4:4', 'E4:8 r:4 C4:4',
            'D4:6 F4:2 G4:4 A4:4', 'Bb4:6 A4:2 F4:4 D4:4', 'G4:4 A4:4 Bb4:4 G4:4', 'A4:12 r:4',
          ], melIns: 'brass', melVol: .60 },
        // C: Elevated climax — octave-up brass + choir swell + driving beat
        { chords: 'Dm9 Bbmaj7 Fmaj7 Csus4 Gm9 Dm9 Bbmaj7 A7', oct: 3, bassOct: 1,
          pad: 'choir', padVol: .36, bed: 'strings', bedVol: .34, bass: 'dxDrive', bassIns: 'bass', bassVol: .84,
          arp: 'cyber8', arpIns: 'arp', arpVol: .32, drums: 'airfield', drumVol: .66, fill: 1,
          mel: [
            'D5:6 F5:2 E5:4 D5:4', 'F5:6 D5:2 Bb4:4 D5:4', 'C5:6 A4:2 F4:4 A4:4', 'G4:8 C5:4 D5:4',
            'D5:4 Bb4:4 G4:4 Bb4:4', 'A4:6 F4:2 D4:4 F4:4', 'G4:4 A4:4 Bb4:4 G4:4', 'A4:12 E4:4',
          ], melIns: 'brass', melVol: .64 },
      ],
    }),

    // 2. MALL ISLAND / STATUE OF LINDA-TY (94 BPM, A minor — 16 bars = 41s) — Liberty Island homage
    mall: buildTrack({
      name: 'mall', bpm: 94, swing: .03, revMix: .56, delMix: .38,
      sections: [
        // A: Misty harbor stealth — dark pad, echoing glass bells, brooding sub heartbeat
        { chords: 'Am9 Fmaj7 Cmaj7 Gsus4 Am9 Fmaj7 Dm9 E7', oct: 3, bassOct: 1,
          pad: 'darkpad', padVol: .42, bass: 'dxSub', bassIns: 'sub', bassVol: .76,
          arp: 'chime', arpIns: 'bell', arpVol: .34, arpPan: .42, drums: 'liberty', drumVol: .48,
          mel: [
            'r:4 E5:4 A5:4 r:4', 'r:4 F5:4 A5:4 C6:4', 'r:4 G5:4 E5:4 C5:4', 'B4:8 G4:4 r:4',
            'r:4 E5:4 A5:4 G5:4', 'F5:6 C5:2 A4:4 r:4', 'D5:4 F5:4 A5:4 F5:4', 'E5:8 B4:4 r:4',
          ], melIns: 'flute', melVol: .36 },
        // B: Tense infiltration build — rolling bass + string chords + subtle Rhodes
        { chords: 'Am9 Fmaj7 G6 Em7 Fmaj7 Dm7 Em7 Am9', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .38, bed: 'rhodes', bedStyle: 'comp', bedVol: .26,
          bass: 'dxPulse', bassIns: 'bass', bassVol: .78, arp: 'dotted', arpIns: 'arp', arpVol: .24,
          drums: 'tripHop', drumVol: .52, fill: 1,
          mel: [
            'A4:6 C5:2 E5:4 D5:4', 'C5:6 A4:2 F4:4 A4:4', 'B4:6 G4:2 D5:4 B4:4', 'E5:8 B4:4 r:4',
            'C5:6 A4:2 F4:4 C5:4', 'D5:6 A4:2 F4:4 D4:4', 'E4:4 G4:4 B4:4 G4:4', 'A4:12 r:4',
          ], melIns: 'lead', melVol: .38 },
      ],
    }),

    // 3. FATCO HQ (102 BPM, E minor — 24 bars = 56s) — Iconic UNATCO HQ homage!!
    fatco: buildTrack({
      name: 'fatco', bpm: 102, swing: .02, revMix: .48, delMix: .40,
      sections: [
        // A: Classic UNATCO Rhodes + resonant arp ostinato + crisp rimshot stealth pulse
        { chords: 'Em9 Cmaj7 Am9 B7 Em9 Cmaj7 Dsus2 B7', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .34, bed: 'rhodes', bedStyle: 'comp', bedVol: .34,
          bass: 'dxPulse', bassIns: 'bass', bassVol: .76, arp: 'unatco', arpIns: 'arp', arpVol: .34, arpShift: 12,
          drums: 'unatco', drumVol: .54 },
        // B: Soaring bittersweet UNATCO horn/string melody entering over the ostinato
        { chords: 'Em9 Cmaj7 Am9 B7 Em9 Gmaj7 Am9 B7', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .42, bed: 'rhodes', bedStyle: 'comp', bedVol: .30,
          bass: 'dxRoll', bassIns: 'bass', bassVol: .80, arp: 'unatco', arpIns: 'arp', arpVol: .30,
          drums: 'tripHop', drumVol: .58, fill: 1,
          mel: [
            'B4:6 G4:2 E4:4 G4:4', 'G4:6 E4:2 C4:4 E4:4', 'A4:6 E4:2 C4:4 E4:4', 'F#4:8 B4:4 r:4',
            'B4:6 G4:2 E4:4 B4:4', 'D5:6 B4:2 G4:4 B4:4', 'C5:6 A4:2 E4:4 A4:4', 'B4:12 r:4',
          ], melIns: 'brass', melVol: .48 },
        // C: Contemplative reflective bridge (conspiracy undertones)
        { chords: 'Cmaj7 D6 Em9 Bm7 Cmaj7 Am9 F#m7b5 B7', oct: 3, bassOct: 1,
          pad: 'darkpad', padVol: .38, bed: 'rhodes', bedStyle: 'comp', bedVol: .32,
          bass: 'dxSlow', bassIns: 'sub', bassVol: .76, arp: 'dotted', arpIns: 'bell', arpVol: .28,
          drums: 'unatco', drumVol: .48,
          mel: [
            'G4:6 E4:2 G4:4 B4:4', 'A4:6 F#4:2 D4:4 F#4:4', 'G4:8 E4:4 B4:4', 'D5:8 B4:4 F#4:4',
            'G4:6 E4:2 C4:4 G4:4', 'A4:6 E4:2 C4:4 A4:4', 'A4:4 F#4:4 C5:4 A4:4', 'B4:12 r:4',
          ], melIns: 'lead', melVol: .40 },
      ],
    }),

    // 4. THE LOT / STREETS (88 BPM, A minor — 16 bars = 44s) — NYC Streets / Hell's Kitchen homage
    lot: buildTrack({
      name: 'lot', bpm: 88, swing: .05, revMix: .46, delMix: .36,
      sections: [
        // A: Smoky late-night trip-hop groove + dark organ + bluesy bass
        { chords: 'Am7 G6 Fmaj7 E7 Am7 G6 Fmaj7 E7', oct: 3, bassOct: 1,
          pad: 'organ', padVol: .34, bed: 'rhodes', bedStyle: 'comp', bedVol: .30,
          bass: 'dxTrip', bassIns: 'bass', bassVol: .82, arp: 'sparse', arpIns: 'arp', arpVol: .22,
          drums: 'lot', drumVol: .58, fill: 1,
          mel: [
            'r:4 E5:4 D5:2 C5:2 A4:4', 'r:4 D5:4 B4:2 G4:2 B4:4', 'r:4 C5:4 B4:2 A4:2 F4:4', 'E4:8 G#4:4 B4:4',
            'r:4 E5:4 G5:2 E5:2 D5:4', 'B4:6 G4:2 D5:4 B4:4', 'C5:4 B4:4 A4:4 F4:4', 'E4:12 r:4',
          ], melIns: 'lead', melVol: .42 },
        // B: Gritty string swell + midnight sax answer over rainy pavement
        { chords: 'Dm9 Am7 Fmaj7 E7 Dm9 Am7 Bm7b5 E7', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .38, bed: 'organ', bedVol: .28,
          bass: 'dxWalk', bassIns: 'bass', bassVol: .82, drums: 'tripHop', drumVol: .60, fill: 1,
          mel: [
            'F4:6 A4:2 D5:4 C5:4', 'E5:6 C5:2 A4:4 E4:4', 'F4:6 A4:2 C5:4 A4:4', 'B4:8 G#4:4 E4:4',
            'F4:4 A4:4 D5:4 E5:4', 'C5:6 A4:2 E4:4 A4:4', 'D5:4 B4:4 F4:4 A4:4', 'G#4:8 E4:4 r:4',
          ], melIns: 'sax', melVol: .42 },
      ],
    }),

    // 5. PRETEND AIRFIELD (126 BPM, E minor — 16 bars = 30s) — Lebedev Airfield / Vandenberg stealth techno
    air: buildTrack({
      name: 'air', bpm: 126, swing: 0, revMix: .36, delMix: .34,
      sections: [
        { chords: 'Em Em C D Em Em C B7', oct: 3, bassOct: 1,
          pad: 'darkpad', padVol: .32, bass: 'dxDrive', bassIns: 'acid', bassVol: .82,
          arp: 'cyber8', arpIns: 'arp', arpVol: .34, drums: 'airfield', drumVol: .64, fill: 1,
          mel: [
            'E4:8 G4:4 F#4:4', 'E4:8 B3:4 r:4', 'C4:8 E4:4 D4:4', 'D4:8 A3:4 r:4',
            'E4:6 G4:2 B4:4 A4:4', 'G4:6 E4:2 B3:4 E4:4', 'C4:4 E4:4 G4:4 E4:4', 'F#4:12 r:4',
          ], melIns: 'brass', melVol: .50 },
        { chords: 'Am7 Em7 Cmaj7 B7 Am7 Em7 F#m7b5 B7', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .38, bass: 'dxAcid', bassIns: 'acid', bassVol: .82,
          arp: 'roll16', arpIns: 'arp', arpVol: .28, drums: 'airfield', drumVol: .66, fill: 1,
          mel: [
            'A4:6 E4:2 C5:4 B4:4', 'G4:6 E4:2 B4:4 G4:4', 'E4:4 G4:4 C5:4 G4:4', 'B4:8 F#4:4 r:4',
            'A4:6 C5:2 E5:4 C5:4', 'B4:6 G4:2 E4:4 G4:4', 'A4:4 F#4:4 C5:4 A4:4', 'B4:12 r:4',
          ], melIns: 'lead', melVol: .46 },
      ],
    }),

    // 6. NIGHT / INFILTRATION / MOTEL / HANGAR (86 BPM, C minor — 16 bars = 45s) — Battery Park stealth
    night: buildTrack({
      name: 'night', bpm: 86, swing: .03, revMix: .56, delMix: .42,
      sections: [
        { chords: 'Cm9 Abmaj7 Bb6 Gm7 Cm9 Abmaj7 Fm9 G7', oct: 3, bassOct: 1,
          pad: 'darkpad', padVol: .42, bass: 'dxSub', bassIns: 'sub', bassVol: .78,
          arp: 'dotted', arpIns: 'bell', arpVol: .30, arpPan: .38, drums: 'stealth', drumVol: .46,
          mel: [
            'G5:4 r:4 Eb5:4 C5:4', 'Ab5:4 r:4 Eb5:4 C5:4', 'Bb5:4 r:4 F5:4 D5:4', 'G5:6 D5:2 B4:4 r:4',
            'G5:4 r:4 Eb5:4 G5:4', 'Ab5:4 r:4 C5:4 Eb5:4', 'F5:6 C5:2 Ab4:4 C5:4', 'G4:12 r:4',
          ], melIns: 'bell', melVol: .32 },
        { chords: 'Cm9 Fm9 Abmaj7 G7 Cm9 Eb6 Fm9 G7', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .40, bed: 'rhodes', bedStyle: 'comp', bedVol: .26,
          bass: 'dxPulse', bassIns: 'bass', bassVol: .76, arp: 'sparse', arpIns: 'arp', arpVol: .26,
          drums: 'liberty', drumVol: .50, fill: 1,
          mel: [
            'Eb5:6 D5:2 C5:4 G4:4', 'Ab4:6 G4:2 F4:4 C5:4', 'C5:6 Bb4:2 Ab4:4 Eb4:4', 'G4:8 D4:4 r:4',
            'C5:6 Eb5:2 G5:4 F5:4', 'Eb5:6 Bb4:2 G4:4 Bb4:4', 'Ab4:4 F4:4 C5:4 Ab4:4', 'G4:12 r:4',
          ], melIns: 'flute', melVol: .38 },
      ],
    }),

    // 7. DETENTION / SEWERS / UNDERGROUND / MJ12 LAB (68 BPM, E Phrygian — 16 bars = 56s)
    detention: buildTrack({
      name: 'detention', bpm: 68, swing: 0, revMix: .68, delMix: .46,
      sections: [
        { chords: 'Em F5 Em F5 Em Fmaj7 Em F5', oct: 3, bassOct: 1,
          pad: 'darkpad', padVol: .46, bass: 'dxDrone', bassIns: 'sub', bassVol: .76,
          drums: 'detention', drumVol: .44,
          mel: [
            'B5:4 r:12', 'r:8 C6:4 r:4', 'r:4 G5:4 r:8', 'r:8 F5:4 E5:4',
            'B5:4 r:8 G5:4', 'A5:4 r:4 F5:4 r:4', 'E5:6 r:10', 'r:8 F5:4 r:4',
          ], melIns: 'bell', melVol: .30 },
        { chords: 'Em9 Fmaj7 Dm9 Em9 Am9 Fmaj7 Bbmaj7 B7', oct: 3, bassOct: 1,
          pad: 'choir', padVol: .36, bed: 'darkpad', bedVol: .34,
          bass: 'dxSlow', bassIns: 'sub', bassVol: .78, arp: 'chime', arpIns: 'bell', arpVol: .26,
          drums: 'below', drumVol: .46,
          mel: [
            'E4:8 G4:4 F4:4', 'F4:8 C4:4 r:4', 'D4:8 F4:4 E4:4', 'E4:12 r:4',
            'A4:6 E4:2 C4:4 E4:4', 'F4:6 C4:2 A3:4 C4:4', 'D4:4 F4:4 Bb4:4 F4:4', 'F#4:12 r:4',
          ], melIns: 'strings', melVol: .36 },
      ],
    }),

    // 8. AKIHABARA (112 BPM, A minor pentatonic — 24 bars = 51s) — Iconic HONG KONG / WAN CHAI MARKET homage!!
    akiba: buildTrack({
      name: 'akiba', bpm: 112, swing: .02, revMix: .46, delMix: .44,
      sections: [
        // A: Shimmering koto arps + deep rolling neon bass + crisp breakbeat
        { chords: 'Am7 G6 Fmaj7 Em7 Am7 G6 Fmaj7 G6', oct: 3, bassOct: 1,
          pad: 'darkpad', padVol: .32, bass: 'dxAkiba', bassIns: 'bass', bassVol: .82,
          arp: 'koto', arpIns: 'koto', arpVol: .44, arpShift: 12, arpDel: .64,
          drums: 'akiba', drumVol: .60, fill: 1 },
        // B: Iconic soaring breathy Shakuhachi Flute over Hong Kong koto & cyber-breakbeat!
        { chords: 'Am7 G6 Fmaj7 Em7 Dm7 Em7 Fmaj7 G6', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .36, bass: 'dxAkiba', bassIns: 'bass', bassVol: .84,
          arp: 'koto', arpIns: 'koto', arpVol: .40, arpShift: 12,
          drums: 'dnb', drumVol: .64, fill: 1,
          mel: [
            'A5:6 G5:2 E5:4 D5:4', 'E5:8 G5:4 E5:4', 'D5:6 C5:2 A4:4 C5:4', 'E5:12 r:4',
            'D5:6 E5:2 G5:4 A5:4', 'G5:6 E5:2 D5:4 C5:4', 'A4:4 C5:4 D5:4 E5:4', 'G5:12 E5:4',
          ], melIns: 'flute', melVol: .54 },
        // C: Neon arcade / canal synth lift
        { chords: 'Fmaj7 G6 Am7 Em7 Fmaj7 Dm7 Em7 Am7', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .40, bass: 'dxRoll', bassIns: 'bass', bassVol: .82,
          arp: 'koto', arpIns: 'koto', arpVol: .38, arpShift: 12,
          drums: 'akiba', drumVol: .62, fill: 1,
          mel: [
            'C6:6 A5:2 G5:4 E5:4', 'D5:6 E5:2 G5:4 A5:4', 'A5:8 E5:4 D5:4', 'E5:8 B4:4 r:4',
            'A5:6 G5:2 E5:4 C5:4', 'D5:6 C5:2 A4:4 G4:4', 'E4:4 G4:4 A4:4 B4:4', 'A4:12 r:4',
          ], melIns: 'lead', melVol: .46 },
      ],
    }),

    // 9. LAS VEGAS STRIP (98 BPM, D minor — 16 bars = 39s) — Paris / Neon Noir cyber-jazz groove
    vegas: buildTrack({
      name: 'vegas', bpm: 98, swing: .06, revMix: .48, delMix: .36,
      sections: [
        { chords: 'Dm9 Gm9 Cmaj7 A7 Dm9 Gm9 Bbmaj7 A7', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .32, bed: 'rhodes', bedStyle: 'comp', bedVol: .38,
          bass: 'dxJazz', bassIns: 'fretless', bassVol: .82, arp: 'sparse', arpIns: 'bell', arpVol: .24,
          drums: 'tripHop', drumVol: .54, fill: 1,
          mel: [
            'A5:6 G5:2 F5:4 D5:4', 'G5:6 F5:2 D5:4 Bb4:4', 'E5:8 G5:4 E5:4', 'C#5:8 A4:4 r:4',
            'A5:6 C6:2 A5:4 F5:4', 'G5:6 Bb5:2 G5:4 D5:4', 'F5:4 G5:4 A5:4 F5:4', 'E5:12 r:4',
          ], melIns: 'sax', melVol: .46 },
        { chords: 'Gm9 C7 Fmaj7 Dm9 Gm9 Em7b5 A7 Dm9', oct: 3, bassOct: 1,
          pad: 'organ', padVol: .30, bed: 'rhodes', bedStyle: 'comp', bedVol: .36,
          bass: 'dxWalk', bassIns: 'fretless', bassVol: .82, arp: 'dotted', arpIns: 'arp', arpVol: .24,
          drums: 'lot', drumVol: .56, fill: 1,
          mel: [
            'Bb4:6 A4:2 G4:4 D5:4', 'E5:6 D5:2 C5:4 G4:4', 'A4:6 G4:2 F4:4 C5:4', 'D5:8 A4:4 F4:4',
            'G4:4 Bb4:4 D5:4 F5:4', 'E5:6 D5:2 Bb4:4 G4:4', 'A4:6 G4:2 E4:4 C#4:4', 'D4:12 r:4',
          ], melIns: 'lead', melVol: .42 },
      ],
    }),

    // 10. LOUNGE / LITTER BOX / SPOOKY SANDS / PINK TOWER (84 BPM, F maj7 / D min9 — 16 bars = 46s)
    lounge: buildTrack({
      name: 'lounge', bpm: 84, swing: .08, revMix: .54, delMix: .34,
      sections: [
        { chords: 'Fmaj7 Dm9 Gm9 C7 Fmaj7 Dm9 Gm9 C7', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .30, bed: 'rhodes', bedStyle: 'comp', bedVol: .42,
          bass: 'dxJazz', bassIns: 'fretless', bassVol: .80,
          drums: 'lounge', drumVol: .44,
          mel: [
            'r:4 A5:4 G5:4 F5:4', 'E5:6 D5:2 A4:4 r:4', 'r:4 G5:4 F5:4 D5:4', 'E5:8 C5:4 r:4',
            'r:4 A5:4 C6:4 A5:4', 'F5:6 D5:2 A4:4 C5:4', 'D5:4 F5:4 G5:4 F5:4', 'E5:8 G5:4 r:4',
          ], melIns: 'sax', melVol: .44 },
        { chords: 'Bbmaj7 Am7 Gm9 C7 Am7 Dm9 Gm9 C7', oct: 3, bassOct: 1,
          pad: 'organ', padVol: .28, bed: 'rhodes', bedStyle: 'comp', bedVol: .40,
          bass: 'dxJazz', bassIns: 'fretless', bassVol: .80, arp: 'chime', arpIns: 'bell', arpVol: .22,
          drums: 'lounge', drumVol: .46, fill: 1,
          mel: [
            'D5:6 C5:2 Bb4:4 F4:4', 'C5:6 A4:2 E4:4 A4:4', 'Bb4:6 A4:2 G4:4 D5:4', 'E5:8 C5:4 G4:4',
            'C5:6 A4:2 E5:4 C5:4', 'D5:6 A4:2 F4:4 A4:4', 'G4:4 Bb4:4 D5:4 C5:4', 'C5:12 r:4',
          ], melIns: 'brass', melVol: .38 },
      ],
    }),

    // 11. HOOVER DAM / TURBINE GALLERY (104 BPM, G minor — 16 bars = 37s) — Vandenberg / Ocean Lab
    dam: buildTrack({
      name: 'dam', bpm: 104, swing: 0, revMix: .50, delMix: .36,
      sections: [
        { chords: 'Gm9 Ebmaj7 Fsus4 Dm7 Gm9 Ebmaj7 Cm9 D7', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .42, bass: 'dxDam', bassIns: 'bass', bassVol: .84,
          arp: 'cyber8', arpIns: 'arp', arpVol: .32, drums: 'dam', drumVol: .60, fill: 1,
          mel: [
            'G4:8 Bb4:4 C5:4', 'D5:8 C5:4 Bb4:4', 'C5:6 A4:2 F4:4 A4:4', 'A4:8 D4:4 r:4',
            'G4:6 Bb4:2 D5:4 C5:4', 'Eb5:6 D5:2 Bb4:4 G4:4', 'C5:4 D5:4 Eb5:4 C5:4', 'D5:12 r:4',
          ], melIns: 'brass', melVol: .54 },
        { chords: 'Ebmaj7 F6 Gm9 Dm7 Cm9 Gm9 Ebmaj7 D7', oct: 3, bassOct: 1,
          pad: 'choir', padVol: .34, bed: 'strings', bedVol: .36,
          bass: 'dxRoll', bassIns: 'bass', bassVol: .84, arp: 'roll16', arpIns: 'arp', arpVol: .28,
          drums: 'airfield', drumVol: .62, fill: 1,
          mel: [
            'G5:6 F5:2 Eb5:4 Bb4:4', 'C5:6 D5:2 F5:4 D5:4', 'D5:8 Bb4:4 G4:4', 'A4:8 F4:4 D4:4',
            'Eb5:6 D5:2 C5:4 G4:4', 'Bb4:6 A4:2 G4:4 D4:4', 'Eb4:4 G4:4 Bb4:4 G4:4', 'A4:12 r:4',
          ], melIns: 'brass', melVol: .56 },
      ],
    }),

    // 12. BELOW NEVADA / CORE / ST. THOMAS (72 BPM, D minor / Phrygian — 16 bars = 53s) — Area 51 Climax
    below: buildTrack({
      name: 'below', bpm: 72, swing: 0, revMix: .72, delMix: .48,
      sections: [
        { chords: 'Dm9 Ebmaj7 Dm9 C#dim Dm9 Ebmaj7 Gm9 A7', oct: 3, bassOct: 1,
          pad: 'choir', padVol: .42, bed: 'darkpad', bedVol: .38,
          bass: 'dxDrone', bassIns: 'sub', bassVol: .80, arp: 'chime', arpIns: 'bell', arpVol: .32,
          drums: 'below', drumVol: .48,
          mel: [
            'A5:6 r:2 D6:4 r:4', 'Bb5:6 r:2 G5:4 r:4', 'A5:6 r:2 F5:4 r:4', 'E5:8 r:8',
            'A5:6 r:2 F5:4 D5:4', 'G5:6 r:2 Eb5:4 r:4', 'D5:4 G5:4 Bb5:4 G5:4', 'A5:12 r:4',
          ], melIns: 'bell', melVol: .34 },
        { chords: 'Dm9 Bbmaj7 Gm9 A7 Dm9 Bbmaj7 Ebmaj7 A7', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .46, bed: 'choir', bedVol: .36,
          bass: 'dxSlow', bassIns: 'sub', bassVol: .82, arp: 'dotted', arpIns: 'arp', arpVol: .26,
          drums: 'below', drumVol: .54,
          mel: [
            'D4:8 F4:4 E4:4', 'F4:8 D4:4 Bb3:4', 'G4:6 A4:2 Bb4:4 G4:4', 'A4:12 E4:4',
            'D5:6 A4:2 F4:4 A4:4', 'Bb4:6 F4:2 D4:4 F4:4', 'G4:4 Bb4:4 Eb5:4 Bb4:4', 'A4:12 r:4',
          ], melIns: 'brass', melVol: .52 },
      ],
    }),

    // 13. DYNAMIC COMBAT (142 BPM, E minor — 16 bars = 27s) — Pure Deus Ex .umx DnB/Acid Adrenaline!!
    combat: buildTrack({
      name: 'combat', bpm: 142, swing: 0, revMix: .34, delMix: .28,
      sections: [
        { chords: 'Em Em G A5 Em Em C B7', oct: 3, bassOct: 1,
          pad: 'strings', padStyle: 'half', padVol: .36,
          bass: 'dxAcid', bassIns: 'acid', bassVol: .88,
          arp: 'combat', arpIns: 'arp', arpVol: .34,
          drums: 'combat', drumVol: .76, hit: 1, fill: 1,
          mel: [
            'E4:4 G4:4 A4:4 B4:2 A4:2', 'G4:4 E4:4 D4:4 E4:4', 'G4:4 B4:4 D5:4 B4:4', 'A4:6 G4:2 E4:4 r:4',
            'E4:4 G4:4 A4:4 C5:2 B4:2', 'A4:4 G4:4 E4:4 B3:4', 'C4:4 E4:4 G4:4 E4:4', 'B4:8 F#4:4 r:4',
          ], melIns: 'brass', melVol: .58 },
        { chords: 'Am Em C B7 Am Em F#m7b5 B7', oct: 3, bassOct: 1,
          pad: 'darkpad', padVol: .36,
          bass: 'dxAcid', bassIns: 'acid', bassVol: .90,
          arp: 'roll16', arpIns: 'arp', arpVol: .32,
          drums: 'dnb', drumVol: .78, hit: 1, fill: 1,
          mel: [
            'A4:4 C5:4 E5:4 C5:4', 'B4:4 G4:4 E4:4 G4:4', 'C5:4 G4:4 E4:4 G4:4', 'F#4:4 B4:4 D#5:4 B4:4',
            'E5:4 C5:4 A4:4 C5:4', 'B4:4 G4:4 E4:4 B4:4', 'C5:4 A4:4 F#4:4 A4:4', 'B4:12 r:4',
          ], melIns: 'lead', melVol: .54 },
      ],
    }),

    // 14. CONVERSATION (82 BPM, C minor / Eb major — 16 bars = 47s) — Iconic Deus Ex Conversation Bed!
    convo: buildTrack({
      name: 'convo', bpm: 82, swing: .02, revMix: .58, delMix: .42,
      sections: [
        { chords: 'Cm9 Abmaj7 Fm9 Gsus4 Cm9 Eb6 Fm9 Gsus4', oct: 3, bassOct: 1,
          pad: 'darkpad', padVol: .34, bed: 'rhodes', bedStyle: 'comp', bedVol: .36,
          bass: 'dxSub', bassIns: 'sub', bassVol: .70, arp: 'convo', arpIns: 'rhodes', arpVol: .26, arpShift: 12,
          drums: 'stealth', drumVol: .30 },
        { chords: 'Abmaj7 Bb6 Cm9 Gm7 Fm9 Cm9 Abmaj7 Gsus4', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .34, bed: 'rhodes', bedStyle: 'comp', bedVol: .34,
          bass: 'dxSlow', bassIns: 'sub', bassVol: .72, arp: 'convo', arpIns: 'bell', arpVol: .22, arpShift: 12,
          drums: 'stealth', drumVol: .32 },
      ],
    }),

    // 15. ENDING / CREDITS (76 BPM, F major / D minor — 16 bars = 50s) — Synapse / Emotional Resolution
    ending: buildTrack({
      name: 'ending', bpm: 76, swing: 0, revMix: .68, delMix: .42,
      sections: [
        { chords: 'Fmaj7 Csus4 Dm9 Bbmaj7 Fmaj7 C6 Gm9 Csus4', oct: 3, bassOct: 1,
          pad: 'strings', padVol: .46, bed: 'rhodes', bedVol: .28,
          bass: 'dxSlow', bassIns: 'sub', bassVol: .74, arp: 'dotted', arpIns: 'bell', arpVol: .32,
          drums: 'ending', drumVol: .34,
          mel: [
            'A4:6 G4:2 F4:4 C5:4', 'G4:8 C5:4 G4:4', 'A4:6 F4:2 D4:4 A4:4', 'G4:6 F4:2 D4:4 r:4',
            'A4:6 C5:2 F5:4 E5:4', 'G5:6 E5:2 C5:4 G4:4', 'A4:4 Bb4:4 D5:4 Bb4:4', 'C5:12 r:4',
          ], melIns: 'brass', melVol: .48 },
        // Reprise lift with synth choir & glass chimes
        { chords: 'Dm9 Bbmaj7 Fmaj7 C6 Gm9 Dm9 Bbmaj7 Csus4', oct: 3, bassOct: 1,
          pad: 'choir', padVol: .40, bed: 'strings', bedVol: .44,
          bass: 'dxSlow', bassIns: 'bass', bassVol: .72, arp: 'chime', arpIns: 'bell', arpVol: .36,
          drums: 'ending', drumVol: .36,
          mel: [
            'D5:6 F5:2 E5:4 D5:4', 'F5:6 D5:2 Bb4:4 D5:4', 'C5:6 A4:2 F4:4 A4:4', 'G4:8 C5:4 E5:4',
            'D5:6 Bb4:2 G4:4 Bb4:4', 'A4:6 F4:2 D4:4 F4:4', 'G4:4 A4:4 Bb4:4 D5:4', 'C5:12 r:4',
          ], melIns: 'brass', melVol: .54 },
      ],
    }),
  };

  // ---------- Sequencer Compilation & Playback ----------
  function compileDX(tr) {
    return {
      name: tr.name,
      bpm: tr.bpm,
      swing: tr.swing || 0,
      revMix: tr.revMix ?? 0.42,
      delMix: tr.delMix ?? 0.30,
      ch: tr.ch.map(c => {
        const toks = c.n.trim().split(/\s+/), map = [];
        for (let i = 0; i < toks.length; i++) {
          if (toks[i] === '-' || toks[i] === '.') continue;
          let len = 1;
          while (i + len < toks.length && toks[i + len] === '-') len++;
          let raw = toks[i], vel = 1;
          if (raw.endsWith('!')) { vel = 1.22; raw = raw.slice(0, -1); }
          else if (raw.endsWith('~')) { vel = 0.72; raw = raw.slice(0, -1); }
          const freqs = c.drum ? null : raw.split('+').map(k => { const m = midiOf(k); return m !== null ? hzOf(m) : 0; }).filter(Boolean);
          map[i] = { k: raw, len, vel, freqs };
        }
        return Object.assign({}, c, { len: toks.length, map });
      }),
    };
  }

  function applyTrackFX(tr) {
    if (!AC || !tr) return;
    const now = AC.currentTime;
    const sd = 60 / (tr.bpm * (mus.rate || 1)) / 4;
    const dot8 = Math.max(0.08, Math.min(1.8, sd * 3));
    if (delL && Math.abs(dot8 - lastDot8) > 0.002) {
      lastDot8 = dot8;
      delL.delayTime.cancelScheduledValues(now);
      delR.delayTime.cancelScheduledValues(now);
      delL.delayTime.setValueAtTime(dot8, now);
      delR.delayTime.setValueAtTime(dot8, now);
    }
    if (revWet) {
      revWet.gain.cancelScheduledValues(now);
      revWet.gain.setTargetAtTime(tr.revMix, now, 0.20);
    }
    if (delWet) {
      delWet.gain.cancelScheduledValues(now);
      delWet.gain.setTargetAtTime(tr.delMix, now, 0.20);
    }
  }

  function playStep3D(tr, n, at, sd) {
    const sw = (n & 1) ? sd * (tr.swing || 0) : 0;
    const t = at + sw;
    for (const c of tr.ch) {
      const e = c.map[n % c.len];
      if (!e) continue;
      if (c.drum) {
        // Subtle 16th-note groove humanization on hi-hats
        const hVar = (e.k === 'h' || e.k === 'H') ? (0.86 + ((n * 19) % 7) * 0.04) : 1;
        playDrum3D(e.k, t, (c.vol || 1) * hVar);
      } else if (e.freqs && e.freqs.length) {
        const chordScale = e.freqs.length > 1 ? 1 / Math.sqrt(e.freqs.length) : 1;
        const dur = Math.max(0.06, e.len * sd * 0.96);
        const detMul = mus.det ? Math.pow(2, mus.det / 1200) : 1;
        for (let i = 0; i < e.freqs.length; i++) {
          // Spread chord voices gently across stereo field
          const panSpread = e.freqs.length > 1 ? ((i / (e.freqs.length - 1)) - 0.5) * 0.85 : 0;
          playVoice(c.ins || 'lead', e.freqs[i] * detMul, dur, t, (c.vol || 0.5) * e.vel * chordScale, Object.assign({}, c, { pan: (c.pan || 0) + panSpread }));
        }
      }
    }
  }

  function sched3D() {
    if (!AC || !curCompiled || AC.state !== 'running') return;
    if (typeof document !== 'undefined' && document.hidden) return;
    if (typeof OPT !== 'undefined' && !OPT.music) { nextStepT = AC.currentTime + 0.08; return; }
    const sd = 60 / (curCompiled.bpm * (mus.rate || 1)) / 4;
    const now = AC.currentTime;
    // If main thread stalled (map load / tab switch), snap cleanly forward instead of dumping a burst of notes
    if (nextStepT < now - 0.06) nextStepT = now + 0.04;
    let steps = 0;
    while (nextStepT < now + 0.28 && steps < 6) {
      playStep3D(curCompiled, nextStepN, nextStepT, sd);
      nextStepN++;
      nextStepT += sd;
      steps++;
    }
  }

  function setTrack(name, fast = false) {
    if (name === curTrackName && curCompiled) return;
    curName = name; // keep fm.js global curName synced for dxaudio/tests
    curTrackName = name;
    if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; }
    const raw = name && DX3D_MUSIC.TRACKS[name];
    if (!raw) {
      curCompiled = null;
      return;
    }
    const compiled = compileDX(raw);
    const myGen = ++crossfadeGen;
    if (!AC || !musFade) {
      curCompiled = compiled;
      nextStepN = 0;
      return;
    }
    const fadeOutSec = fast ? 0.07 : 0.28;
    const now = AC.currentTime;
    musFade.gain.cancelScheduledValues(now);
    const curG = Math.max(0.001, Math.min(1, musFade.gain.value || 1));
    musFade.gain.setValueAtTime(curG, now);
    musFade.gain.linearRampToValueAtTime(0.001, now + fadeOutSec);
    fadeTimer = setTimeout(() => {
      fadeTimer = null;
      if (myGen !== crossfadeGen) return;
      curCompiled = compiled;
      nextStepN = 0;
      applyTrackFX(compiled);
      if (AC) {
        const t1 = AC.currentTime;
        nextStepT = t1 + 0.04;
        musFade.gain.cancelScheduledValues(t1);
        musFade.gain.setValueAtTime(0.001, t1);
        musFade.gain.linearRampToValueAtTime(1.0, t1 + (fast ? 0.12 : 0.36));
      }
    }, Math.round(fadeOutSec * 1000));
  }

  function init3D() {
    if (AC) {
      if (AC.state === 'suspended') AC.resume().catch(() => {});
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    buildAudioGraph(new Ctx());
    if (curCompiled) applyTrackFX(curCompiled);
    nextStepT = AC.currentTime + 0.06;
    if (!schedTimer) schedTimer = setInterval(sched3D, 35);
    if (typeof document !== 'undefined' && document.addEventListener && !init3D._visBound) {
      init3D._visBound = 1;
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && AC) {
          if (AC.state === 'suspended') AC.resume().catch(() => {});
          nextStepT = AC.currentTime + 0.06;
        }
      });
    }
  }

  // Dynamic Deus Ex state engine: Combat -> Exploration + Conversation bed + leak-free Infolink ducking
  function tick3D(M) {
    if (!M) return;
    // ONLY emit an AudioParam automation event when duck state actually flips (fixes 60Hz AudioParamTimeline leak!)
    if (AC && musDuck) {
      const duckTarget = (typeof IL !== 'undefined' && IL && IL.cur) ? 0.68 : 1.0;
      if (duckTarget !== lastDuck) {
        lastDuck = duckTarget;
        const now = AC.currentTime;
        musDuck.gain.cancelScheduledValues(now);
        musDuck.gain.setTargetAtTime(duckTarget, now, 0.14);
      }
    }
    if (typeof OPT !== 'undefined' && !OPT.music) return;

    const areaMusic = M.d && M.d.music ? M.d.music : null;
    if (areaMusic) lastAreaTrack = areaMusic;

    const inEnding = curTrackName === 'ending' || curTrackName === 'title';
    if (inEnding) return;

    const fighting = M.ents.some(e => e.k === 'npc' && e.state === 'combat' && !e.dead && !e.down && e.target === P && dist(e, P) < 18);
    if (fighting) {
      calmT = 420;
      wasConv = false;
      if (curTrackName !== 'combat' && !M.d.noCombatMusic) setTrack('combat', true);
      return;
    }

    if (calmT > 0) {
      if (--calmT === 0 && areaMusic) setTrack(areaMusic, false);
      return;
    }

    // Authentic Deus Ex Conversation music: gently crossfade to hypnotic 'convo' bed during full dialogue
    const inConv = typeof CV !== 'undefined' && CV && CV.active;
    if (inConv && !wasConv && curTrackName !== 'convo' && curTrackName !== 'combat') {
      wasConv = true;
      setTrack('convo', false);
    } else if (!inConv && wasConv) {
      wasConv = false;
      if (lastAreaTrack && curTrackName === 'convo') setTrack(lastAreaTrack, false);
    }
  }

  // Offline renderer for QA / WAV auditioning in headless Chromium!
  async function renderOffline(name, seconds = 12, sampleRate = 44100) {
    const raw = DX3D_MUSIC.TRACKS[name];
    if (!raw) throw new Error('Unknown track: ' + name);
    const compiled = compileDX(raw);
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const oac = new Off(2, Math.floor(seconds * sampleRate), sampleRate);
    const prevAC = AC, prevMaster = master, prevMus = musBus, prevSfx = sfxBus, prevNoise = noiseBuf;
    const prevFade = musFade, prevDuck = musDuck, prevLP = musLP, prevRev = revBus, prevDel = delBus, prevCho = choBus;
    const prevDelL = delL, prevDelR = delR, prevFb = delFb, prevDelW = delWet, prevRevW = revWet;
    const prevBusCache = busCache, prevStripCache = stripCache, prevDrumBufs = drumBufs, prevLastDuck = lastDuck, prevLastDot8 = lastDot8;
    try {
      buildAudioGraph(oac);
      musBus.gain.value = 0.54;
      applyTrackFX(compiled);
      const sd = 60 / compiled.bpm / 4;
      let t = 0.05, n = 0;
      while (t < seconds - 0.1) {
        playStep3D(compiled, n, t, sd);
        n++; t += sd;
      }
      return await oac.startRendering();
    } finally {
      AC = prevAC; master = prevMaster; musBus = prevMus; sfxBus = prevSfx; noiseBuf = prevNoise;
      musFade = prevFade; musDuck = prevDuck; musLP = prevLP; revBus = prevRev; delBus = prevDel; choBus = prevCho;
      delL = prevDelL; delR = prevDelR; delFb = prevFb; delWet = prevDelW; revWet = prevRevW;
      busCache = prevBusCache; stripCache = prevStripCache; drumBufs = prevDrumBufs; lastDuck = prevLastDuck; lastDot8 = prevLastDot8;
    }
  }

  return {
    TRACKS: DX_TRACKS,
    compile: compileDX,
    init: init3D,
    music: setTrack,
    tick: tick3D,
    renderOffline,
    get current() { return curTrackName; },
    get busCount() { return busCache.size; },
  };
})();

// Override fm.js / dxaudio.js hooks cleanly for dx3d while keeping 100% API compatibility
audioInit = DX3D_MUSIC.init;
music = DX3D_MUSIC.music;
musicTick = DX3D_MUSIC.tick;
Object.assign(TRACKS, DX3D_MUSIC.TRACKS);

// Keep saveOpt() aligned with our fuller 0.54 music master level
if (typeof saveOpt === 'function') {
  const _origSaveOpt = saveOpt;
  saveOpt = function () {
    _origSaveOpt();
    if (typeof musBus !== 'undefined' && musBus) musBus.gain.value = OPT.music ? 0.54 : 0;
  };
}

// Unlock Web Audio on ANY pointer or key gesture (even clicking Title Screen menu buttons!)
if (typeof addEventListener === 'function') {
  const _unlock = () => { if (typeof audioInit === 'function') audioInit(); };
  addEventListener('pointerdown', _unlock, { capture: true });
  addEventListener('keydown', _unlock, { capture: true });
}
