// KING OF WARDRAGON PASS (kdp/) — 1970s French Sci-Fi Desert Synth & Brass Chime Web Audio Engine
(function (root) {
  'use strict';

  class KdpAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.bgmGain = null;
      this.sfxGain = null;
      this.muted = false;
      this.track = null;
      this.timer = null;
      this.step = 0;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return true;
      }
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return false;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.36;
        this.master.connect(this.ctx.destination);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.42;
        this.bgmGain.connect(this.master);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.72;
        this.sfxGain.connect(this.master);
        return true;
      } catch (_) {
        return false;
      }
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.36, this.ctx.currentTime, 0.04);
      }
      return this.muted;
    }

    toggleMute() { return this.setMuted(!this.muted); }

    tone(freq, dur, type, vol, bus, detune) {
      if (!this.ctx || this.muted || !freq) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      if (detune) osc.detune.setValueAtTime(detune, now);
      flt.type = 'lowpass';
      flt.frequency.value = type === 'sawtooth' ? 1400 : 3200;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol || 0.12, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(flt);
      flt.connect(g);
      g.connect(bus || this.bgmGain);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }

    noise(dur, vol, hpFreq, lpFreq) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const len = Math.max(128, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      let node = src;
      if (hpFreq) {
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass'; hp.frequency.value = hpFreq;
        node.connect(hp); node = hp;
      }
      if (lpFreq) {
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = lpFreq;
        node.connect(lp); node = lp;
      }
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol || 0.12, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      node.connect(g);
      g.connect(this.sfxGain);
      src.start(now);
    }

    playMusic(name) {
      if (this.track === name && this.timer) return;
      this.stopMusic();
      this.track = name;
      this.step = 0;
      if (!this.init()) return;

      const tracks = {
        // Sun-bleached cosmic desert Dorian theme (Moebius / Fantastic Planet vibe)
        title: {
          ms: 480,
          fn: s => {
            const mel = [293.66, 0, 349.23, 440, 0, 523.25, 493.88, 440, 392, 0, 329.63, 293.66, 0, 261.63, 293.66, 0];
            const bass = [73.42, 0, 0, 0, 87.31, 0, 0, 0, 65.41, 0, 0, 0, 73.42, 0, 55.0, 0];
            const m = mel[s % mel.length];
            const b = bass[s % bass.length];
            if (m) {
              this.tone(m, 1.25, 'sine', 0.11, this.bgmGain, 0);
              this.tone(m * 1.5, 0.8, 'triangle', 0.03, this.bgmGain, 6);
            }
            if (b) {
              this.tone(b, 1.8, 'triangle', 0.13, this.bgmGain, -4);
              this.tone(b * 2, 1.5, 'sine', 0.06, this.bgmGain, 5);
            }
            if (s % 8 === 0) this.tone(1174.66, 0.9, 'sine', 0.025, this.bgmGain, 12);
          }
        },
        // Contemplative Hold & Chronicle ambient wind-chimes
        hold: {
          ms: 560,
          fn: s => {
            const notes = [293.66, 329.63, 440, 0, 392, 0, 349.23, 293.66, 261.63, 0, 329.63, 440, 523.25, 0, 440, 0];
            const pad = [146.83, 0, 0, 0, 130.81, 0, 0, 0, 110, 0, 0, 0, 146.83, 0, 0, 0];
            const n = notes[s % notes.length];
            const p = pad[s % pad.length];
            if (n) this.tone(n, 0.95, 'triangle', 0.075, this.bgmGain);
            if (p) {
              this.tone(p, 2.2, 'sine', 0.09, this.bgmGain, -5);
              this.tone(p * 1.5, 2.0, 'sine', 0.05, this.bgmGain, 5);
            }
          }
        },
        // Luminous astral Heroquest theme
        myth: {
          ms: 360,
          fn: s => {
            const arp = [220, 329.63, 440, 493.88, 659.25, 493.88, 440, 329.63, 261.63, 392, 523.25, 587.33, 659.25, 587.33, 523.25, 392];
            this.tone(arp[s % arp.length], 0.85, 'sine', 0.09, this.bgmGain, (s % 2 ? 5 : -5));
            if (s % 8 === 0) this.tone(110, 2.6, 'triangle', 0.11, this.bgmGain);
          }
        },
        // Solemn epilogue fanfare
        ending: {
          ms: 520,
          fn: s => {
            const seq = [293.66, 369.99, 440, 587.33, 554.37, 440, 493.88, 369.99, 329.63, 440, 587.33, 659.25, 587.33, 440, 369.99, 293.66];
            const n = seq[s % seq.length];
            this.tone(n, 1.3, 'triangle', 0.10, this.bgmGain);
            if (s % 4 === 0) this.tone(n / 2, 1.9, 'sine', 0.09, this.bgmGain);
          }
        }
      };

      const cfg = tracks[name] || tracks.hold;
      const tick = () => {
        if (this.track !== name) return;
        cfg.fn(this.step++);
      };
      tick();
      this.timer = setInterval(tick, cfg.ms);
    }

    stopMusic() {
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
      this.track = null;
    }

    sfxClick() {
      if (!this.init()) return;
      this.tone(540, 0.05, 'triangle', 0.08, this.sfxGain);
      this.noise(0.03, 0.04, 2400, 6000);
    }

    sfxPage() {
      if (!this.init()) return;
      this.noise(0.09, 0.06, 1200, 4200);
      this.tone(360, 0.08, 'sine', 0.05, this.sfxGain);
    }

    sfxVoice(noble) {
      if (!this.init()) return;
      const [f, wave] = (noble && noble.voice) || [420, 'triangle'];
      this.tone(f, 0.09, wave, 0.11, this.sfxGain);
      setTimeout(() => this.tone(f * 1.12, 0.08, wave, 0.08, this.sfxGain), 65);
    }

    sfxChime() {
      if (!this.init()) return;
      [440, 554.37, 659.25].forEach((f, i) => {
        setTimeout(() => this.tone(f, 0.5, 'sine', 0.10, this.sfxGain), i * 85);
      });
    }

    sfxHorn() {
      if (!this.init()) return;
      this.tone(146.83, 0.65, 'sawtooth', 0.14, this.sfxGain, -6);
      this.tone(220, 0.65, 'sawtooth', 0.11, this.sfxGain, 6);
    }

    sfxBad() {
      if (!this.init()) return;
      this.tone(196, 0.25, 'sawtooth', 0.11, this.sfxGain);
      setTimeout(() => this.tone(146.83, 0.45, 'sawtooth', 0.11, this.sfxGain), 130);
    }
  }

  const KDP_AUDIO = { KdpAudio };
  if (typeof module !== 'undefined' && module.exports) module.exports = KDP_AUDIO;
  root.KDP_AUDIO = KDP_AUDIO;
})(typeof window !== 'undefined' ? window : globalThis);
