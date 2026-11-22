'use strict';
// ================= GATEBOX: LIFE IN THE UNDERCITY — MAIN LOOP, CONTROLLER & SAVES =================

const SAVE_AUTO_KEY = 'gb_undercity_auto_v1';
const SAVE_SLOT_PREFIX = 'gb_undercity_slot_v1_';
const META_KEY = 'gb_undercity_meta_v1';

function loadMeta() {
  const m = fetchStore(META_KEY);
  return (m && Array.isArray(m.endings)) ? m : { endings: [], runs: 0, bestCredits: 0 };
}

function recordEndingMeta(endingId, W) {
  const m = loadMeta();
  if (!m.endings.includes(endingId)) m.endings.push(endingId);
  m.runs = (m.runs || 0) + 1;
  if (W && W.player.credits > (m.bestCredits || 0)) m.bestCredits = W.player.credits;
  store(META_KEY, m);
  return m;
}

const UI = {
  mode: 'boot', // boot | title | help | chronicle | create | hub | npc | schedule | work | map | contracts | market | citizens | district | save | ending
  bootT: 0,
  W: null,
  createOrigin: 'drifter',
  createPortrait: 'player_drifter',
  createName: 'KAI',
  helpPage: 0,
  herePage: 0,
  npcId: null,
  npcMsg: '',
  giftPick: false,
  schedDay: 0,
  schedRun: null, // { idx, timer, logs, done }
  mapSel: null,
  mktTab: 'shop',
  citTab: 'list',
  citPage: 0,
  citSel: 'kiki',
  toast: '',
  toastCol: null,

  setToast(msg, col = C.bone) {
    this.toast = String(msg || '');
    this.toastCol = col;
  },

  setMode(m) {
    this.mode = m;
    this.giftPick = false;
    if (m === 'title') music('title');
    else if (m === 'ending') music('ending');
    else if (this.W && this.W.pendingCombat) music('combat');
    else if (this.W) music(pickLocationMusic(this.W.player.loc));
  },

  enterTitle() {
    gbsfx('ok');
    this.setMode('title');
  },

  openCreate() {
    this.createOrigin = 'drifter';
    this.createPortrait = 'player_drifter';
    this.createName = 'KAI';
    this.setMode('create');
  },

  startNewGame() {
    const nm = (this.createName || 'KAI').trim() || 'KAI';
    this.W = createWorld({
      originId: this.createOrigin,
      portrait: this.createPortrait,
      name: nm,
    });
    window.G = this.W;
    this.herePage = 0;
    this.mapSel = this.W.player.loc;
    this.schedRun = null;
    this.setToast(`Welcome to District 09, ${this.W.player.name}. Live free — rent hits in 7 days.`, C.hi);
    this.saveAuto();
    gbsfx('ok');
    this.setMode('hub');
  },

  saveAuto() {
    if (!this.W) return;
    store(SAVE_AUTO_KEY, {
      data: serializeWorld(this.W),
      meta: {
        name: this.W.player.name,
        career: this.W.player.careerTitle,
        day: this.W.day,
        credits: this.W.player.credits,
        loc: LOC_MAP[this.W.player.loc].short,
      },
    });
  },

  loadAuto() {
    const raw = fetchStore(SAVE_AUTO_KEY);
    if (!raw || !raw.data) return;
    const w = deserializeWorld(raw.data);
    if (!w) return;
    this.W = w;
    window.G = this.W;
    this.schedRun = null;
    this.herePage = 0;
    this.setToast(`Resumed Day ${w.day} in ${LOC_MAP[w.player.loc].name}.`, C.cyn);
    gbsfx('ok');
    this.setMode(w.player.ended ? 'ending' : 'hub');
  },

  saveSlot(slot) {
    if (!this.W) return;
    store(SAVE_SLOT_PREFIX + slot, {
      data: serializeWorld(this.W),
      meta: {
        name: this.W.player.name,
        career: this.W.player.careerTitle,
        day: this.W.day,
        credits: this.W.player.credits,
        loc: LOC_MAP[this.W.player.loc].short,
      },
    });
    gbsfx('ok');
    this.setToast(`Saved to Slot ${slot} (Day ${this.W.day}).`, C.grn);
  },

  loadSlot(slot) {
    const raw = fetchStore(SAVE_SLOT_PREFIX + slot);
    if (!raw || !raw.data) return;
    const w = deserializeWorld(raw.data);
    if (!w) return;
    this.W = w;
    window.G = this.W;
    this.schedRun = null;
    this.herePage = 0;
    gbsfx('ok');
    this.setToast(`Loaded Slot ${slot} (Day ${w.day}).`, C.cyn);
    this.setMode(w.player.ended ? 'ending' : 'hub');
  },

  openNPC(id) {
    if (!this.W || !this.W.npcs[id]) return;
    this.npcId = id;
    this.npcMsg = npcGreeting(this.W, this.W.npcs[id]);
    this.giftPick = false;
    this.setMode('npc');
  },

  doSocial(npcId, verb, extra) {
    const res = socialAction(this.W, npcId, verb, extra);
    this.npcMsg = res.msg;
    this.setToast(res.msg, res.ok ? C.grn : C.red);
    if (res.startCombat) {
      startSkirmish(this.W, res.startCombat);
      gbsfx('alarm');
      music('combat');
      return;
    }
    if (res.ok) {
      if (verb === 'romance') gbsfx('heart');
      else if (verb === 'bribe' || verb === 'loan') gbsfx('coin');
      else gbsfx('ok');
    } else {
      gbsfx('deny');
    }
    this.saveAuto();
  },

  doTravel(locId) {
    const res = travelTo(this.W, locId);
    this.herePage = 0;
    this.mapSel = locId;
    this.setToast(res.msg, res.ok ? C.cyn : C.red);
    gbsfx(res.ok ? 'travel' : 'deny');
    if (res.ok) {
      this.saveAuto();
      this.setMode('hub');
    }
  },

  passSlot() {
    const prevDay = this.W.day;
    advanceSlot(this.W);
    this.herePage = 0;
    gbsfx(this.W.day !== prevDay ? 'day' : 'tick');
    this.setToast(`Time passed -> ${dateLabel(this.W)}.`, C.cyn);
    this.saveAuto();
  },

  doActivity(actId) {
    const res = executeActivity(this.W, actId);
    this.herePage = 0;
    this.setToast(res.msg, res.ok ? C.hi : C.red);
    gbsfx(res.ok ? (res.payDelta > 0 ? 'coin' : 'ok') : 'deny');
    if (res.ok) {
      this.saveAuto();
      if (this.mode === 'work') this.setMode('hub');
    }
  },

  // Princess Maker 2 animated 7-day execution!
  startScheduleRun() {
    if (!this.W || this.W.player.jailedDays > 0) return;
    this.schedRun = {
      idx: 0,
      timer: 10,
      logs: ['Starting 7-Day Undercity Schedule...'],
      done: false,
    };
    gbsfx('ok');
  },

  stepScheduleRun() {
    const sr = this.schedRun;
    if (!sr || sr.done || this.W.pendingEvent || this.W.pendingCombat) return;
    const step = runScheduleDay(this.W, sr.idx);
    const r = step.res;
    const stText = Object.entries(r.statDeltas || {}).map(([k, v]) => `+${v}${k.slice(0, 3).toUpperCase()}`).join(' ');
    const line = `DAY ${sr.idx + 1} (${shortDate(this.W)}): ${r.name}${step.fallback ? ' [AUTO-REST]' : ''} (${r.payDelta >= 0 ? '+' : ''}${r.payDelta}Cr ${stText})`;
    sr.logs.unshift(line);
    sr.idx++;
    gbsfx('day');
    if (step.interrupted) {
      sr.logs.unshift('!! EMERGENT EVENT INTERRUPTED THE SCHEDULE !!');
      gbsfx('alarm');
    }
    if (sr.idx >= 7) {
      sr.done = true;
      sr.logs.unshift(`WEEK COMPLETE! Credits: ${this.W.player.credits} Cr | Debt: ${this.W.player.debt} Cr | Stress: ${this.W.player.stress}%`);
      this.setToast(`7-day schedule finished (Day ${this.W.day}, ${this.W.player.credits} Cr).`, C.grn);
      this.saveAuto();
    }
  },

  fastForwardSchedule() {
    while (this.schedRun && !this.schedRun.done && !this.W.pendingEvent && !this.W.pendingCombat) {
      this.stepScheduleRun();
    }
  },

  takeContract(cid) {
    const res = acceptContract(this.W, cid);
    this.setToast(res.msg, res.ok ? C.grn : C.red);
    gbsfx(res.ok ? 'ok' : 'deny');
    this.saveAuto();
  },

  doContract(cid, method = 'standard') {
    const res = resolveContract(this.W, cid, method);
    this.setToast(res.msg, res.ok ? C.hi : C.red);
    if (this.mode === 'npc') this.npcMsg = res.msg;
    gbsfx(res.ok ? 'coin' : 'deny');
    this.saveAuto();
  },

  doBuy(iid) {
    const res = buyItem(this.W, iid);
    this.setToast(res.msg, res.ok ? C.grn : C.red);
    gbsfx(res.ok ? 'coin' : 'deny');
    this.saveAuto();
  },

  doSell(iid) {
    const res = sellItem(this.W, iid);
    this.setToast(res.msg, res.ok ? C.hi : C.red);
    gbsfx(res.ok ? 'coin' : 'deny');
    this.saveAuto();
  },

  doUseItem(iid) {
    const res = useOrEquipItem(this.W, iid);
    this.setToast(res.msg, res.ok ? C.cyn : C.red);
    gbsfx(res.ok ? 'ok' : 'deny');
    this.saveAuto();
  },

  doHousing(hid) {
    const res = upgradeHousing(this.W, hid);
    this.setToast(res.msg, res.ok ? C.hi : C.red);
    gbsfx(res.ok ? 'ok' : 'deny');
    this.saveAuto();
  },

  doPayDebt(amt) {
    const res = payDebt(this.W, amt);
    this.setToast(res.msg, res.ok ? C.grn : C.red);
    gbsfx(res.ok ? 'coin' : 'deny');
    this.saveAuto();
  },

  chooseEvent(idx) {
    const res = resolveEventChoice(this.W, idx);
    this.setToast(res.msg, res.ok ? C.hi : C.red);
    if (this.W.player.ended) {
      recordEndingMeta(this.W.player.endingId, this.W);
      this.saveAuto();
      this.setMode('ending');
      return;
    }
    if (res.startCombat) {
      startSkirmish(this.W, res.startCombat);
      gbsfx('alarm');
      music('combat');
      return;
    }
    gbsfx(res.ok ? 'ok' : 'deny');
    this.saveAuto();
  },

  doCombat(act) {
    const B = this.W.pendingCombat;
    if (!B) return;
    const res = combatPlayerAction(this.W, B, act);
    if (!res.ok) {
      gbsfx('deny');
      return;
    }
    if (act === 'strike') { gbsfx('hit'); post.shake = 5; }
    else if (act === 'tech') { gbsfx('shock'); post.flash = 0.25; post.shake = 4; }
    else if (act === 'parley' || act === 'patch') gbsfx('ok');
    else gbsfx('tick');
  },

  finishSkirmish() {
    const B = this.W.pendingCombat;
    if (B) this.setToast(B.summary, B.outcome === 'lose' ? C.red : C.hi);
    closeCombat(this.W);
    this.saveAuto();
    this.setMode('hub');
  },

  triggerEnding(endingId) {
    sealEnding(this.W, endingId);
    recordEndingMeta(endingId, this.W);
    this.saveAuto();
    gbsfx('heart');
    this.setMode('ending');
  },

  continueEndless() {
    if (!this.W) return;
    this.W.player.ended = false;
    this.W.player.endless = true;
    this.setToast('Endless Sandbox Mode active — District 09 is yours!', C.hi);
    this.saveAuto();
    this.setMode('hub');
  },
};

window.UI = UI;

// ---- Keyboard & Frame Update ----
function handleKeys() {
  // Name typing during character creation
  if (UI.mode === 'create') {
    while (CHARQ.length) {
      const ch = CHARQ.shift();
      if (/^[a-zA-Z0-9_-]$/.test(ch) && UI.createName.length < 11) {
        UI.createName += ch.toUpperCase();
        gbsfx('tick');
      }
    }
    if (KP.Backspace && UI.createName.length > 0) {
      UI.createName = UI.createName.slice(0, -1);
      gbsfx('tick');
    }
    if (KP.Enter) UI.startNewGame();
    if (KP.Escape) UI.setMode('title');
    return;
  }
  CHARQ.length = 0;

  if (UI.mode === 'boot') {
    if (anyKey && UI.bootT > 6) UI.enterTitle();
    return;
  }

  // Pending event choices via 1-4
  if (UI.W && UI.W.pendingEvent) {
    for (let i = 0; i < 4; i++) {
      if (KP['Digit' + (i + 1)] && UI.W.pendingEvent.choices[i]) UI.chooseEvent(i);
    }
    return;
  }

  // Pending combat via quick keys
  if (UI.W && UI.W.pendingCombat) {
    const B = UI.W.pendingCombat;
    if (B.done && (KP.Enter || KP.Space || KP.Escape)) UI.finishSkirmish();
    return;
  }

  if (KP.Escape) {
    if (UI.mode === 'npc' && UI.giftPick) UI.giftPick = false;
    else if (UI.W && UI.mode !== 'hub' && UI.mode !== 'title' && UI.mode !== 'ending') {
      if (UI.mode === 'schedule' && UI.schedRun && !UI.schedRun.done) return;
      UI.schedRun = null;
      UI.setMode('hub');
    } else if (!UI.W && (UI.mode === 'help' || UI.mode === 'chronicle')) {
      UI.setMode('title');
    }
    return;
  }

  if (UI.mode === 'hub' && UI.W) {
    if (KP.Digit1) UI.setMode('map');
    else if (KP.Digit2) UI.setMode('schedule');
    else if (KP.Digit3) UI.setMode('work');
    else if (KP.Digit4) UI.setMode('contracts');
    else if (KP.Digit5) UI.setMode('market');
    else if (KP.Digit6) UI.setMode('citizens');
    else if (KP.Digit7) UI.setMode('district');
    else if (KP.Digit8) UI.setMode('save');
  }
}

const mainScene = {
  update() {
    if (UI.mode === 'boot') UI.bootT++;
    if (post.shake > 0) post.shake = Math.max(0, post.shake - 1);

    // Tick animated Princess Maker 2 week execution
    if (UI.mode === 'schedule' && UI.schedRun && !UI.schedRun.done && UI.W && !UI.W.pendingEvent && !UI.W.pendingCombat) {
      UI.schedRun.timer--;
      if (UI.schedRun.timer <= 0) {
        UI.schedRun.timer = 22;
        UI.stepScheduleRun();
      }
    }

    handleKeys();
    processClicks();
    KP = {};
  },

  draw() {
    clearHot();
    if (UI.mode === 'boot') return drawBoot(UI);
    if (UI.mode === 'title') return drawTitle(UI);
    if (UI.mode === 'help') return drawHelp(UI);
    if (UI.mode === 'chronicle') return drawChronicle(UI);
    if (UI.mode === 'create') return drawCreate(UI);

    if (!UI.W) return drawTitle(UI);
    if (UI.mode === 'ending') return drawEnding(UI);
    if (UI.W.pendingCombat) return drawCombat(UI);
    if (UI.W.pendingEvent) return drawEventModal(UI);

    switch (UI.mode) {
      case 'hub':       return drawHub(UI);
      case 'npc':       return drawNPC(UI);
      case 'schedule':  return drawSchedule(UI);
      case 'work':      return drawWork(UI);
      case 'map':       return drawMap(UI);
      case 'contracts': return drawContracts(UI);
      case 'market':    return drawMarket(UI);
      case 'citizens':  return drawCitizens(UI);
      case 'district':  return drawDistrict(UI);
      case 'save':      return drawSave(UI);
      default:          return drawHub(UI);
    }
  },
};

fit();
loadPics().then(() => {
  scene = mainScene;
  requestAnimationFrame(loop);
});
