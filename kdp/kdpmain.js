// KING OF WARDRAGON PASS (kdp/) — Application Bootstrapper, Save Manager & Hotkeys
(function (root) {
  'use strict';

  const SAVE_KEY = 'kdp_saves_v1';
  const $ = id => document.getElementById(id);

  class KdpApp {
    constructor() {
      this.sim = new root.KDP_SIM.KdpSim();
      this.audio = new root.KDP_AUDIO.KdpAudio();
      this.ui = new root.KdpUI(this);
      this._bindGlobal();
      this.ui.renderTitle();
    }

    _readStore() {
      try { return JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); }
      catch (_) { return {}; }
    }

    _writeStore(obj) {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(obj)); }
      catch (_) {}
    }

    hasAnySave() {
      const st = this._readStore();
      return !!(st.auto || st.slot1 || st.slot2 || st.slot3);
    }

    autosave() {
      if (!this.sim.state) return;
      const st = this._readStore();
      st.auto = {
        savedAt: Date.now(),
        clanName: this.sim.state.clanName,
        year: this.sim.state.year,
        fame: this.sim.state.fame,
        payload: this.sim.serialize()
      };
      this._writeStore(st);
    }

    saveSlot(key) {
      if (!this.sim.state) return;
      const st = this._readStore();
      st[key] = {
        savedAt: Date.now(),
        clanName: this.sim.state.clanName,
        year: this.sim.state.year,
        fame: this.sim.state.fame,
        payload: this.sim.serialize()
      };
      this._writeStore(st);
    }

    loadSlot(key) {
      const st = this._readStore();
      const entry = st[key];
      if (!entry || !entry.payload) return false;
      try {
        this.sim.deserialize(entry.payload);
        this.audio.playMusic('hold');
        return true;
      } catch (_) {
        return false;
      }
    }

    deleteSlot(key) {
      const st = this._readStore();
      delete st[key];
      this._writeStore(st);
    }

    listSlots() {
      const st = this._readStore();
      return [
        { key: 'auto',  label: 'Autosave Chronicle', meta: st.auto || null },
        { key: 'slot1', label: 'Archive Folio I',    meta: st.slot1 || null },
        { key: 'slot2', label: 'Archive Folio II',   meta: st.slot2 || null },
        { key: 'slot3', label: 'Archive Folio III',  meta: st.slot3 || null }
      ];
    }

    startPreset(presetId) {
      this.sim = new root.KDP_SIM.KdpSim();
      this.sim.startFromPreset(presetId);
      this.audio.playMusic('hold');
      this.autosave();
      this.ui.activeTab = 'hold';
      this.ui.renderAll();
    }

    finishCreation(name, emblem, answers) {
      this.sim = new root.KDP_SIM.KdpSim();
      this.sim.startFromCreation(name, emblem, answers);
      this.audio.playMusic('hold');
      this.autosave();
      this.ui.activeTab = 'hold';
      this.ui.renderAll();
    }

    _bindGlobal() {
      // Title buttons
      $('btn-new-create').onclick = () => { this.audio.sfxPage(); this.audio.playMusic('title'); this.ui.startCreation(); };
      $('btn-continue').onclick = () => {
        const st = this._readStore();
        const key = st.auto ? 'auto' : st.slot1 ? 'slot1' : st.slot2 ? 'slot2' : 'slot3';
        if (this.loadSlot(key)) {
          this.audio.sfxPage();
          this.ui.activeTab = 'hold';
          this.ui.renderAll();
        }
      };
      $('btn-open-load').onclick = () => { this.audio.sfxClick(); this.ui.openSaveModal(); };
      $('btn-title-manual').onclick = () => { this.audio.sfxClick(); this.ui.openManualModal(); };

      // Topbar buttons
      $('btn-save').onclick = () => { this.audio.sfxClick(); this.ui.openSaveModal(); };
      $('btn-manual').onclick = () => { this.audio.sfxClick(); this.ui.openManualModal(); };
      $('btn-mute').onclick = () => {
        const m = this.audio.toggleMute();
        $('btn-mute').textContent = m ? 'MUTED' : 'SFX ON';
      };
      $('btn-title').onclick = () => {
        this.autosave();
        this.audio.sfxClick();
        this.audio.playMusic('title');
        this.ui.renderTitle();
      };

      // Ribbon tabs
      document.querySelectorAll('.nav-tab').forEach(btn => {
        btn.onclick = () => {
          this.audio.sfxClick();
          this.ui.switchTab(btn.dataset.tab);
        };
      });

      // End Season button
      $('btn-end-season').onclick = () => {
        const s = this.sim.state;
        if (!s) return;
        if (s.season === 4) {
          s.pendingDeadAir = true;
          this.ui.renderModals();
          return;
        }
        const res = this.sim.endSeason();
        if (!res.ok) {
          this.audio.sfxBad();
          this.ui.toast(res.msg);
          return;
        }
        if (res.eventTriggered) {
          this.audio.sfxPage();
          this.ui.renderAll();
          return;
        }
        this.audio.sfxChime();
        if (res.seasonSummary && res.seasonSummary.length) {
          this.ui.toast(res.seasonSummary[res.seasonSummary.length - 1]);
        }
        this.autosave();
        this.ui.renderAll();
      };

      // Keyboard shortcuts: 1-7 switch tabs, Esc closes utility modal
      window.addEventListener('keydown', e => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) return;
        if (this.sim.state && !this.sim.state.activeEvent && !this.sim.state.activeHQ && !this.sim.state.ending && !this.sim.state.pendingDeadAir) {
          const tabs = ['hold', 'ring', 'map', 'diplo', 'war', 'myth', 'saga'];
          const idx = Number(e.key) - 1;
          if (idx >= 0 && idx < tabs.length) {
            this.audio.sfxClick();
            this.ui.switchTab(tabs[idx]);
          }
        }
        if (e.key === 'Escape') {
          const s = this.sim.state;
          if (!s || (!s.activeEvent && !s.activeHQ && !s.ending && !s.pendingDeadAir && !s.lastReport)) {
            $('modal-root').classList.add('hidden');
          }
        }
      });
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    const app = new KdpApp();
    root.KDPDBG = { app, sim: () => app.sim, DATA: root.KDP_DATA, MYTH: root.KDP_MYTH };
  });
})(window);
