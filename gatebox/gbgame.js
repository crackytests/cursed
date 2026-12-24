'use strict';
// ================= GATEBOX: LIFE IN THE UNDERCITY — MAIN LOOP, CONTROLLER & SAVES =================

const SAVE_AUTO_KEY = 'gb_undercity_auto_v1';
const SAVE_SLOT_PREFIX = 'gb_undercity_slot_v1_';
const META_KEY = 'gb_undercity_meta_v1';

function loadMeta() {
  const m = fetchStore(META_KEY);
  const out = (m && Array.isArray(m.endings)) ? m : { endings: [], runs: 0, bestCredits: 0 };
  out.lives = out.lives || [];
  return out;
}

// Finished stories carry across lives (later: they unlock that citizen as playable).
function recordLifeMeta(id) {
  const m = loadMeta();
  if (m.lives.includes(id)) return;
  m.lives.push(id);
  store(META_KEY, m);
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
  mode: 'boot', // boot | title | help | chronicle | create | hub | npc | schedule | work | map | contracts | market | citizens | district | save | you | ending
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
  evPage: 0,
  evFor: null,
  after: null,     // { title, cg, say, lines, msg, arcDone }
  apPick: null,    // contract id while choosing an approach
  showReplay: null,

  setToast(msg, col = C.bone) {
    this.toast = String(msg || '');
    this.toastCol = col;
  },

  setMode(m) {
    if (m === 'ending' && this.mode !== 'ending') this.endPage = 0;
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

  openLives() {
    if (!this.lifeSel) this.lifeSel = [...GBL.unlocked(loadMeta())][0] || 'kiki';
    gbsfx('tick');
    this.setMode('lives');
  },

  startLife(id) {
    if (!GBL.unlocked(loadMeta()).has(id)) { gbsfx('deny'); return; }
    this.startNewGame(id);
  },

  doRole() {
    const r = GBL.startRole(this.W);
    if (!r.ok) { this.setToast(r.msg, C.red); gbsfx('deny'); return; }
    this.evPage = 0;
    gbsfx('ok');
  },

  startNewGame(lifeId) {
    const nm = (this.createName || 'KAI').trim() || 'KAI';
    this.W = createWorld(lifeId ? { lifeId } : {
      originId: this.createOrigin,
      portrait: this.createPortrait,
      name: nm,
    });
    window.G = this.W;
    this.herePage = 0;
    this.evPage = 0;
    this.citSel = null;
    this.mapSel = this.W.player.loc;
    this.schedRun = null;
    this.setToast(lifeId ? `${this.W.player.name}. Same city, different window.` : `Welcome to District 09, ${this.W.player.name}. Rent's due in 7 days. Mercy says hi.`, C.hi);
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

  doActivity(actId, here = false) {
    const res = executeActivity(this.W, actId, { keepLoc: here });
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
      logs: ['Starting the week...'],
      done: false,
    };
    gbsfx('ok');
  },

  stepScheduleRun() {
    const sr = this.schedRun;
    if (!sr || sr.done || this.W.pendingEvent || this.W.pendingCombat) return;
    const step = runScheduleDay(this.W, sr.idx);
    const r = step.res;
    if (this.W.pendingShow && this.W.pendingShow !== sr.show) { sr.show = this.W.pendingShow; sr.logs.unshift('   FACE AT 1AM is on. You\'ll catch it when the week\'s done.'); }
    const stText = Object.entries(r.statDeltas || {}).map(([k, v]) => `+${v}${k.slice(0, 3).toUpperCase()}`).join(' ');
    const line = `DAY ${sr.idx + 1} (${shortDate(this.W)}): ${r.name}${step.fallback ? ' [AUTO-REST]' : ''} (${r.payDelta >= 0 ? '+' : ''}${r.payDelta}Cr ${stText})`;
    sr.logs.unshift(line);
    sr.idx++;
    gbsfx('day');
    if (step.interrupted) {
      sr.logs.unshift('!! SOMETHING CAME UP. THE WEEK WAITS. !!');
      gbsfx('alarm');
    }
    if (sr.idx >= 7) {
      sr.done = true;
      sr.logs.unshift(`WEEK DONE. ${this.W.player.credits} Cr, ${this.W.player.debt} debt, stress ${this.W.player.stress}%.`);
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
    const c = this.W.player.activeContracts.find(x => x.id === cid);
    const s0 = GBD.snap(this.W);
    const res = resolveContract(this.W, cid, method);
    this.apPick = null;
    this.setToast(res.msg, res.ok ? C.hi : C.red);
    if (res.scene) { this.evPage = 0; gbsfx('ok'); return; } // a gig opens into a scene
    if (this.mode === 'npc') this.npcMsg = res.msg;
    if (c && method !== 'scout' && (res.ok || GBD.diff(this.W, s0).length)) {
      this.after = { title: res.ok ? `DONE: ${c.title}` : `IT WENT WRONG: ${c.title}`, cg: LOC_MAP[this.W.player.loc].bg, say: [], msg: res.msg, lines: GBD.diff(this.W, s0) };
    }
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
    const s0 = GBD.snap(this.W);
    const res = useOrEquipItem(this.W, iid);
    if (iid === 'rerun' && res.ok) this.after = { title: 'RERUN', cg: 'cg_rerun', say: [], msg: res.msg, lines: GBD.diff(this.W, s0) };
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

  // SPEND IT: works, comforts, nights out
  buyThing(fn, id) {
    const s0 = GBD.snap(this.W), res = GBM[fn](this.W, id);
    this.setToast(res.msg, res.ok ? C.grn : C.red);
    gbsfx(res.ok ? 'coin' : 'deny');
    if (!res.ok) return;
    if (res.scene) this.evPage = 0;
    else if (res.title) this.after = { title: res.title, cg: res.cg, say: res.say, msg: res.msg, lines: GBD.diff(this.W, s0) };
    this.saveAuto();
  },

  doRerun(id, fn) {
    const res = GBM[fn](this.W, id);
    this.npcMsg = res.msg;
    this.setToast(res.msg, res.ok ? C.grn : C.red);
    gbsfx(res.ok ? (fn === 'helpClean' ? 'heart' : 'coin') : 'deny');
    this.saveAuto();
  },

  beginPlan(id) {
    const r = GBM.begin(this.W, id);
    this.setToast(r.msg, r.ok ? C.hi : C.red);
    gbsfx(r.ok ? 'alarm' : 'deny');
    this.evPage = 0;
    this.saveAuto();
  },

  doPlanStep() {
    const r = GBM.startStep(this.W);
    if (!r.ok) { this.setToast(r.msg, C.red); gbsfx('deny'); return; }
    this.evPage = 0;
    gbsfx('alarm');
  },

  dropPlan() {
    if (this.dropAsk !== this.planSel) { this.dropAsk = this.planSel; return; }
    this.dropAsk = null;
    this.setToast(GBM.drop(this.W).msg, C.dim);
    this.saveAuto();
  },

  doPayDebt(amt) {
    const res = payDebt(this.W, amt);
    this.setToast(res.msg, res.ok ? C.grn : C.red);
    gbsfx(res.ok ? 'coin' : 'deny');
    this.saveAuto();
  },

  chooseEvent(idx, viaMercy = false) {
    const ev = this.W.pendingEvent;
    if (!ev) return;
    const s0 = GBD.snap(this.W);
    const res = resolveEventChoice(this.W, idx, viaMercy);
    this.setToast(res.msg, res.ok ? C.hi : C.red);
    if (!res.ok) { gbsfx('deny'); return; }
    if (res.arcDone) recordLifeMeta(res.arcDone);
    // The last choice of a finale still gets its answer; closeAfter then opens the ending.
    if (this.W.player.ended && !['finale', 'nye', 'lifeday'].includes(ev.kind)) {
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
    const ch = ev.choices[idx];
    this.after = {
      title: viaMercy ? `MERCY CHOSE: ${ch.label}` : ch.label,
      cg: ev.cg, say: res.say || [], msg: res.msg, lines: GBD.diff(this.W, s0), arcDone: res.arcDone || null,
    };
    gbsfx(res.arcDone ? 'heart' : 'ok');
    this.saveAuto();
  },

  askMercy() {
    const ci = GBD.careIdx(this.W.pendingEvent);
    if (ci < 0 || this.W.player.lifeId === 'mercy') return;
    this.chooseEvent(ci, true);
  },

  pushBack() {
    const r = GBD.pushBack(this.W);
    this.setToast(r.msg, r.ok ? C.amb : C.red);
    gbsfx(r.ok ? 'alarm' : 'deny');
  },

  closeAfter() {
    this.after = null;
    gbsfx('tick');
    if (this.W.player.ended) { recordEndingMeta(this.W.player.endingId, this.W); this.setMode('ending'); }
  },

  closeShow() {
    if (this.showReplay) this.showReplay = null;
    else this.W.pendingShow = null;
    gbsfx('tick');
    this.saveAuto();
  },

  answerShow(i) {
    const r = GBD.answerShow(this.W, i);
    if (!r.ok) { gbsfx('deny'); return; }
    this.showPg = (this.showPg || 0) + 1; // his answer is the next screen
    gbsfx('ok');
    this.saveAuto();
  },

  replayShow() {
    if (!this.W.lastShow) return;
    this.showReplay = this.W.lastShow;
    this.showPg = 0;
    gbsfx('ok');
  },

  startStory(id) {
    const ev = GBD.startArc(this.W, id);
    if (!ev) { gbsfx('deny'); return; }
    this.evPage = 0;
    gbsfx('ok');
  },

  pickApproach(cid) {
    const c = this.W.player.activeContracts.find(x => x.id === cid);
    if (!c) return;
    this.apPick = cid;
    gbsfx('tick');
  },

  takeRoad(kind) {
    const r = GBW.startTrip(this.W, kind);
    if (!r.ok) { this.setToast(r.msg, C.red); gbsfx('deny'); return; }
    this.evPage = 0;
    gbsfx('travel');
  },

  meetRival() {
    if (!GBW.startRival(this.W)) { gbsfx('deny'); return; }
    this.evPage = 0;
    gbsfx('ok');
  },

  joinFront(side) {
    const r = GBW.joinFront(this.W, side);
    this.setToast(r.msg, r.ok ? C.hi : C.red);
    gbsfx(r.ok ? 'ok' : 'deny');
    this.saveAuto();
  },

  mercyPlan() {
    const r = GBD.mercyPlan(this.W);
    this.setToast(r.msg, C.amb);
    gbsfx('ok');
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
    this.evPage = 0;
    if (this.W.player.ended) recordEndingMeta(this.W.player.endingId, this.W); // the last fight can finish the last job
    this.saveAuto();
    this.setMode(this.W.player.ended ? 'ending' : 'hub');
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
  if (UI.mode === 'lives') {
    const ids = CITIZENS.map(c => c.id), i = ids.indexOf(UI.lifeSel);
    const mv = d => { UI.lifeSel = ids[(i + d + ids.length) % ids.length]; gbsfx('tick'); };
    if (KP.ArrowLeft) mv(-1); if (KP.ArrowRight) mv(1); if (KP.ArrowUp) mv(-5); if (KP.ArrowDown) mv(5);
    if (KP.Enter) UI.startLife(UI.lifeSel);
    if (KP.Escape) UI.setMode('create');
    return;
  }
  CHARQ.length = 0;

  if (UI.mode === 'boot') {
    if (anyKey && UI.bootT > 6) UI.enterTitle();
    return;
  }

  if (UI.mode === 'ending') {
    if (KP.Enter || KP.Space) { UI.endPage = (UI.endPage || 0) + 1; gbsfx('tick'); }
    return;
  }

  if (UI.after) {
    if (KP.Enter || KP.Space || KP.Escape) UI.closeAfter();
    return;
  }

  // Event pages, then choices by row number
  if (UI.W && UI.W.pendingEvent) {
    const ev = UI.W.pendingEvent;
    const n = (ev.pages || [0]).length;
    if (UI.evFor === ev && (UI.evPage || 0) < n - 1) {
      if (KP.Enter || KP.Space) { UI.evPage++; gbsfx('tick'); }
      return;
    }
    const rows = eventRows(UI.W, ev);
    for (let i = 0; i < rows.length; i++) {
      if (KP['Digit' + (i + 1)] && !rows[i].hidden) { UI.chooseEvent(rows[i].i); return; }
    }
    if (KP.KeyP) UI.pushBack();
    else if (KP.KeyM) UI.askMercy();
    return;
  }

  if (UI.apPick) {
    const c = UI.W.player.activeContracts.find(x => x.id === UI.apPick);
    const list = c ? GBD.approaches(UI.W, c) : [];
    for (let i = 0; i < list.length; i++) if (KP['Digit' + (i + 1)]) { UI.doContract(c.id, list[i].id); return; }
    if (KP.Escape) UI.apPick = null;
    return;
  }

  if (UI.W && (UI.showReplay || (UI.W.pendingShow && !UI.schedRun))) {
    const S = UI.showReplay || UI.W.pendingShow, scr = showScreens(S), pg = Math.min(UI.showPg || 0, scr.length - 1);
    if (scr[pg].kind === 'ask' && !UI.showReplay && S.ans === undefined) for (let i = 0; i < 3; i++) if (KP['Digit' + (i + 1)]) { UI.answerShow(i); return; }
    if (KP.Escape || ((KP.Enter || KP.Space) && pg >= scr.length - 1)) UI.closeShow();
    else if (KP.Enter || KP.Space) { UI.showPg = pg + 1; gbsfx('tick'); }
    return;
  }

  // Pending combat via quick keys
  if (UI.W && UI.W.pendingCombat) {
    const B = UI.W.pendingCombat;
    if (B.done) { if (KP.Enter || KP.Space || KP.Escape) UI.finishSkirmish(); return; }
    const acts = ['strike', 'tech', 'parley', 'guard', 'patch', 'flee'];
    for (let i = 0; i < 6; i++) if (KP['Digit' + (i + 1)] && !(i === 1 && B.allies[0].sp < 12)) { UI.doCombat(acts[i]); return; }
    return;
  }

  if (KP.Escape) {
    if (UI.mode === 'npc' && UI.giftPick) UI.giftPick = false;
    else if (UI.W && UI.mode !== 'hub' && UI.mode !== 'title' && UI.mode !== 'ending') {
      if (UI.mode === 'schedule' && UI.schedRun && !UI.schedRun.done) return;
      UI.schedRun = null;
      UI.setMode(UI.mode === 'plan' ? 'district' : 'hub');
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
    else if (KP.Digit9) UI.setMode('you');
    else if (KP.Digit0) UI.replayShow();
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
    if (UI.mode === 'lives') return drawLives(UI);

    if (!UI.W) return drawTitle(UI);
    if (UI.mode === 'ending') return drawEnding(UI);
    if (UI.W.pendingCombat) return drawCombat(UI);
    if (UI.after) return drawAfter(UI);
    if (UI.W.pendingEvent) return drawEventModal(UI);
    if (UI.showReplay || (UI.W.pendingShow && !UI.schedRun)) return drawShow(UI);

    if (UI.apPick) { mainScene.drawMode(); clearHot(); return drawApproach(UI); }
    return mainScene.drawMode();
  },

  drawMode() {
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
      case 'you':       return drawYou(UI);
      case 'year':      return drawYear(UI);
      case 'plan':      return drawPlan(UI);
      default:          return drawHub(UI);
    }
  },
};

fit();
loadPics().then(() => {
  scene = mainScene;
  requestAnimationFrame(loop);
});
