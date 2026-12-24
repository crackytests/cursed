// KING OF WARDRAGON PASS (kdp/) — Pure Deterministic KoDP Simulation Engine
// Runs cleanly in both Browser (window.KdpSim) and Node.js (module.exports) for headless playtesting.
(function (root) {
  'use strict';

  const DATA = (typeof module !== 'undefined' && module.exports) ? require('./kdpdata.js') : root.KDP_DATA;
  const MYTH = (typeof module !== 'undefined' && module.exports) ? require('./kdpmyth.js') : root.KDP_MYTH;
  const EVLIB = (typeof module !== 'undefined' && module.exports) ? require('./kdpevents.js') : root.KDP_EVENTS;

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const deepCopy = o => JSON.parse(JSON.stringify(o));

  // Mulberry32 deterministic PRNG
  function makeRng(seed) {
    let a = (seed >>> 0) || 1999;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function moodLabel(m) {
    if (m <= -45) return { text: 'Blood Feud', cls: 'bad' };
    if (m <= -20) return { text: 'Hostile', cls: 'bad' };
    if (m <= -5)  return { text: 'Wary', cls: 'warn' };
    if (m < 15)   return { text: 'Neutral', cls: 'mid' };
    if (m < 35)   return { text: 'Cordial', cls: 'cordial' };
    if (m < 55)   return { text: 'Friendly', cls: 'ok' };
    return { text: 'Sworn Ally', cls: 'ally' };
  }

  function clanMoodLabel(m) {
    if (m >= 82) return 'Jubilant';
    if (m >= 65) return 'Hopeful';
    if (m >= 48) return 'Steady';
    if (m >= 32) return 'Uneasy';
    if (m >= 16) return 'Grim';
    return 'Desperate';
  }

  // ---- Difficulty: every number that decides how hard the Pass is (check any change with: node tools/kdpbal.js check=1) ----
  const BAL = {
    foe: 1.35, foeHome: 25, foeGrowth: 0.05, foeGuard: 0.2, upset: 0.12, rations: 0.18,        // rival strength (x data + home ground), growth per year, how a raided clan braces, freak bad luck, food per raider
    foot: 0.45, cmd: 5, magic: 9,                     // what a foot thane, a point of Combat and a point of Signal add to a raid
    hqBase: 0.30, hqSkill: 0.09, hqPath: 0.24, hqResolve: 2, // heroquests: the true path matters most, two setbacks end it
    harvest: 1.14, hands: 240, fodder: 0.05, rot: 0.25, // terraces only have room for so many hands; steeds eat; hoards spoil
    route: 6, caravan: 7, raidOdds: 0.5
  };

  const foeStart = v => Math.round(v * BAL.foe + BAL.foeHome);

  class KdpSim {
    constructor(seed) {
      this.seed = seed || (Date.now() & 0xffffff);
      this.rng = makeRng(this.seed);
      this.state = null;
    }

    rand() { return this.rng(); }
    randInt(lo, hi) { return lo + Math.floor(this.rand() * (hi - lo + 1)); }

    _baseState(name, emblem, patron, creed, relic) {
      const nobles = {};
      DATA.NOBLES.forEach(n => {
        nobles[n.id] = { ...deepCopy(n), wounded: 0, dead: false, hqDone: 0 };
      });
      const neighbors = {};
      DATA.NEIGHBORS.forEach(nb => {
        neighbors[nb.id] = {
          ...deepCopy(nb),
          tradeRoute: false,
          inTribe: false,
          feud: false,
          tribute: false,
          lastActionYear: 0,
          strength: foeStart(nb.strength),
          guard: 0
        };
      });
      const sites = {};
      DATA.EXPLORE_SITES.forEach(st => {
        sites[st.id] = { ...deepCopy(st), status: 'unexplored' }; // unexplored | surveyed
      });
      const structures = {};
      DATA.STRUCTURES.forEach(st => {
        structures[st.id] = { ...deepCopy(st) };
      });
      const shrines = {};
      Object.keys(DATA.CULTS).forEach(cid => {
        shrines[cid] = { level: cid === patron ? 1 : 0, blessings: [] }; // 0=none, 1=shrine, 2=temple
      });

      return {
        version: 2,
        seed: this.seed,
        clanName: name || 'Clan Signal-Rib',
        emblem: emblem || '☼',
        patron: patron || 'signal',
        creed: creed || 'The Open Signal',
        relic: relic || 'The 440 Cathode Bell',
        year: 1,
        season: 0, // 0..4
        actionsLeft: 2,
        maxActions: 2,
        // Core KoDP resources
        people: 380,
        lancers: 28,
        steeds: 130,
        food: 280,
        goods: 84,
        magic: 7,
        clanMood: 64,
        fame: 24,
        wardragon: 20, // 0 (deep sleep) .. 100 (waking war directive)
        // Workforce percentages (total = 100)
        work: { food: 45, goods: 25, patrol: 15, build: 15 },
        // Annual Dead-Air Signal Magic Allocation
        magicAlloc: {
          harvest: 2, herds: 1, war: 1, diplomacy: 1,
          trade: 1, craft: 1, heroquest: 0, mysteries: 0
        },
        // Clan Traits
        traits: { warlike: 0, diplomatic: 0, reverent: 0, generous: 0, orderly: 0, mercantile: 0, daring: 0 },
        // Council Ring (7 noble IDs, index 0 = Clan Chief)
        ring: ['varn', 'kestrel', 'vesper', 'shroud', 'coraline', 'pip', 'celeste'],
        nobles,
        neighbors,
        sites,
        structures,
        shrines,
        // Myths & Heroquests
        knownMyths: [DATA.CULTS[patron || 'signal'].mythId],
        heroquestsDone: [],
        lastHqYear: 0,
        boons: [],
        // Tribe & Kingship
        tribe: { formed: false, name: '', members: [] },
        // Reactive Flags & Used Events
        flags: {},
        usedEvents: [],
        recentEvents: [],
        seasonEventDone: false,
        activeEvent: null,
        activeHQ: null,
        lastReport: null,
        lastSeasonSummary: null,
        yearOmen: 'The titan ribs hum softly in the clear static breeze — a hopeful dawn for your first year.',
        pendingDeadAir: false,
        ending: null,
        // Stats tracking
        stats: { raidsWon: 0, raidsLost: 0, battlesWon: 0, envoysSent: 0, sitesExplored: 0, structuresBuilt: 1 },
        // Season-by-season Saga Chronicle
        chronicle: []
      };
    }

    startFromPreset(presetId) {
      const p = DATA.PRESET_CLANS.find(x => x.id === presetId) || DATA.PRESET_CLANS[0];
      const s = this._baseState(p.name, p.emblem, p.patron, p.creed, p.relic);
      Object.assign(s, deepCopy(p.state));
      s.ring = p.ring.slice();
      s.knownMyths = Array.from(new Set([...s.knownMyths, ...p.myths]));
      p.built.forEach(bid => { if (s.structures[bid]) s.structures[bid].built = true; });
      if (p.feud && s.neighbors[p.feud]) {
        s.neighbors[p.feud].feud = true;
        s.neighbors[p.feud].mood = Math.min(s.neighbors[p.feud].mood, -28);
      }
      this.state = s;
      this.logSaga(`${s.clanName} lights the first beacon of Year 1 beneath the Titan's Ribs, sworn to ${s.creed}.`, 'major');
      this._checkCrossCartridgeMeta();
      return this.state;
    }

    startFromCreation(name, emblem, answers) {
      let patron = 'signal';
      let creed = 'The Open Signal';
      let relic = 'The 440 Cathode Bell';
      // Determine patron/creed/relic from answers first
      DATA.CREATION_QUESTIONS.forEach((q, qi) => {
        const ci = answers[qi] || 0;
        const ch = q.choices[ci] || q.choices[0];
        if (ch.fx.patron) patron = ch.fx.patron;
        if (ch.fx.creed) creed = ch.fx.creed;
        if (ch.fx.relic) relic = ch.fx.relic;
      });
      const s = this._baseState(name || 'Clan Signal-Rib', emblem || '☼', patron, creed, relic);
      this.state = s;
      DATA.CREATION_QUESTIONS.forEach((q, qi) => {
        const ci = answers[qi] || 0;
        const ch = q.choices[ci] || q.choices[0];
        const fx = ch.fx || {};
        if (fx.people) s.people += fx.people;
        if (fx.lancers) s.lancers += fx.lancers;
        if (fx.steeds) s.steeds += fx.steeds;
        if (fx.food) s.food += fx.food;
        if (fx.goods) s.goods += fx.goods;
        if (fx.magic) s.magic += fx.magic;
        if (fx.fame) s.fame += fx.fame;
        if (fx.clanMood) s.clanMood = clamp(s.clanMood + fx.clanMood, 15, 95);
        if (fx.wardragon) s.wardragon = clamp(s.wardragon + fx.wardragon, 0, 100);
        if (fx.myth && !s.knownMyths.includes(fx.myth)) s.knownMyths.push(fx.myth);
        if (fx.freeBuild && s.structures[fx.freeBuild]) {
          s.structures[fx.freeBuild].built = true;
          s.stats.structuresBuilt++;
        }
        if (fx.traits) {
          Object.keys(fx.traits).forEach(t => { s.traits[t] = (s.traits[t] || 0) + fx.traits[t]; });
        }
        if (fx.mood) {
          Object.keys(fx.mood).forEach(nid => {
            if (s.neighbors[nid]) s.neighbors[nid].mood = clamp(s.neighbors[nid].mood + fx.mood[nid], -80, 90);
          });
        }
        if (fx.feud && s.neighbors[fx.feud]) {
          s.neighbors[fx.feud].feud = true;
        }
      });
      // Tailor starting Ring Chief to chosen patron/creed
      if (creed === 'The Iron Lance') {
        s.ring = ['kestrel', 'tarn', 'claxon', 'sable', 'pip', 'vesper', 'coraline'];
      } else if (creed === 'The Walking Myth') {
        s.ring = ['shroud', 'marrow', 'vesper', 'coraline', 'static', 'pip', 'lyra'];
      }
      this.logSaga(`${s.clanName} settles Signal-Rib Hold carrying ${s.relic}, vowed to ${s.creed}.`, 'major');
      this._checkCrossCartridgeMeta();
      return this.state;
    }

    _checkCrossCartridgeMeta() {
      if (typeof localStorage === 'undefined') return;
      try {
        const found = [];
        if (localStorage.getItem('cf_save')) found.push('Chrome Force');
        if (localStorage.getItem('cf2_save')) found.push('Chrome Force II');
        if (localStorage.getItem('ch_meta_v1')) found.push('Carnage Heart');
        if (localStorage.getItem('carl_meta')) found.push('Nevada Archive');
        if (found.length) {
          this.state.flags.crossCart = found;
          this.state.magic += 1;
          this.logSaga(`Archive resonance detected from sibling cartridges (${found.join(', ')}): +1 Before-Time Signal Magic.`, 'myth');
        }
      } catch (_) {}
    }

    logSaga(text, kind) {
      if (!this.state) return;
      const s = this.state;
      const seas = DATA.SEASONS[s.season] ? DATA.SEASONS[s.season].short : 'YEAR';
      s.chronicle.unshift({
        year: s.year,
        season: seas,
        kind: kind || 'info',
        text
      });
      if (s.chronicle.length > 120) s.chronicle.length = 120;
    }

    // ---- Helper Queries & Mutators ----
    hasBuilt(id) { return !!(this.state && this.state.structures[id] && this.state.structures[id].built); }
    hasBlessing(id) {
      if (!this.state) return false;
      return Object.values(this.state.shrines).some(sh => sh.blessings.includes(id));
    }
    hasBoon(id) { return !!(this.state && this.state.boons.includes(id)); }
    setFlag(k, v) { if (this.state) this.state.flags[k] = v; }
    getFlag(k) { return this.state ? this.state.flags[k] : undefined; }

    ringNobles() {
      return this.state.ring.map(id => this.state.nobles[id]).filter(n => n && !n.dead);
    }

    ringBest(skill) {
      let best = 1;
      this.ringNobles().forEach(n => {
        const eff = Math.max(1, (n.stats[skill] || 1) - (n.wounded > 0 ? 1 : 0));
        if (eff > best) best = eff;
      });
      return best;
    }

    ringLeaderFor(skill) {
      let top = null, best = -1;
      this.ringNobles().forEach(n => {
        const eff = (n.stats[skill] || 1) - (n.wounded > 0 ? 1 : 0);
        if (eff > best) { best = eff; top = n; }
      });
      return top;
    }

    ringCheck(skill, diff) {
      const best = this.ringBest(skill);
      const magicBonus = (skill === 'war' ? this.state.magicAlloc.war :
        skill === 'trade' ? this.state.magicAlloc.trade :
        skill === 'lead' ? this.state.magicAlloc.diplomacy :
        skill === 'craft' ? this.state.magicAlloc.craft :
        skill === 'signal' || skill === 'lore' ? this.state.magicAlloc.mysteries : 0) * 0.45;
      const chance = clamp(0.32 + (best - diff) * 0.16 + magicBonus * 0.08, 0.12, 0.94);
      return this.rand() < chance;
    }

    addRes(delta) {
      const s = this.state;
      if (delta.people)    s.people = Math.max(0, Math.round(s.people + delta.people));
      if (delta.lancers)   s.lancers = clamp(Math.round(s.lancers + delta.lancers), 0, Math.floor(s.people * 0.45));
      if (delta.steeds)    s.steeds = Math.max(0, Math.round(s.steeds + delta.steeds));
      if (delta.food)      s.food = Math.max(0, Math.round(s.food + delta.food));
      if (delta.goods)     s.goods = Math.max(0, Math.round(s.goods + delta.goods));
      if (delta.magic)     s.magic = clamp(Math.round(s.magic + delta.magic), 0, 30);
      if (delta.clanMood)  s.clanMood = clamp(Math.round(s.clanMood + delta.clanMood), 0, 100);
      if (delta.fame)      s.fame = Math.max(0, Math.round(s.fame + delta.fame));
      if (delta.wardragon) s.wardragon = clamp(Math.round(s.wardragon + delta.wardragon), 0, 100);
    }

    addNeighborMood(id, delta) {
      const nb = this.state.neighbors[id];
      if (!nb) return;
      const mult = (delta > 0 && (this.hasBlessing('bl_law') || this.hasBoon('boon_door'))) ? 1.2 : 1.0;
      nb.mood = clamp(Math.round(nb.mood + delta * mult), -90, 100);
      if (nb.mood >= -10 && nb.feud) nb.feud = false;
      if (nb.mood <= -45) nb.feud = true;
    }

    addFavor(id, delta) {
      const nb = this.state.neighbors[id];
      if (!nb) return;
      nb.favors = clamp((nb.favors || 0) + delta, -5, 5);
    }

    pickRandomNeighbor(preferFriendly, excludeIds) {
      const ex = new Set(excludeIds || []);
      const ids = Object.keys(this.state.neighbors).filter(id => !ex.has(id));
      const pool = ids.filter(id => preferFriendly ? this.state.neighbors[id].mood >= 0 : this.state.neighbors[id].mood < 35);
      const list = pool.length ? pool : ids;
      return list[Math.floor(this.rand() * list.length)];
    }

    unlockNextUnknownMyth() {
      const next = MYTH.MYTH_ORDER.find(mid => !this.state.knownMyths.includes(mid));
      if (next) {
        this.state.knownMyths.push(next);
        this.logSaga(`Learned Before-Time Myth: "${MYTH.HEROQUESTS[next].name}".`, 'myth');
      }
      return next;
    }

    // ---- Workforce Allocation (smooth 4-way redistribution, always sums to exactly 100) ----
    setWorkAllocation(work, changedKey) {
      const keys = ['food', 'goods', 'patrol', 'build'];
      const clean = {};
      keys.forEach(k => { clean[k] = clamp(Math.round(Number(work[k]) || 0), 5, 80); });
      let diff = keys.reduce((a, k) => a + clean[k], 0) - 100;
      const others = keys.filter(k => k !== changedKey);
      let guard = 0;
      while (diff !== 0 && guard++ < 200) {
        for (const k of others) {
          if (diff === 0) break;
          if (diff > 0 && clean[k] > 5) { clean[k]--; diff--; }
          else if (diff < 0 && clean[k] < 80) { clean[k]++; diff++; }
        }
      }
      if (diff !== 0 && changedKey) clean[changedKey] = clamp(clean[changedKey] - diff, 5, 80);
      this.state.work = clean;
      return clean;
    }

    // ---- Ring Management ----
    appointToRing(slotIdx, nobleId) {
      const s = this.state;
      if (slotIdx < 0 || slotIdx >= 7) return { ok: false, msg: 'Invalid council seat.' };
      const noble = s.nobles[nobleId];
      if (!noble || noble.dead) return { ok: false, msg: 'Noble unavailable.' };
      const existing = s.ring.indexOf(nobleId);
      if (existing >= 0) {
        const tmp = s.ring[slotIdx];
        s.ring[slotIdx] = nobleId;
        s.ring[existing] = tmp;
      } else {
        s.ring[slotIdx] = nobleId;
      }
      return { ok: true, msg: `${noble.name} seated on the Clan Ring.` };
    }

    setChief(nobleId) {
      const idx = this.state.ring.indexOf(nobleId);
      if (idx < 0) return { ok: false, msg: 'Noble must sit on the Ring to serve as Chief.' };
      if (idx === 0) return { ok: true, msg: 'Already Clan Chief.' };
      const prev = this.state.ring[0];
      this.state.ring[0] = nobleId;
      this.state.ring[idx] = prev;
      this.logSaga(`${this.state.nobles[nobleId].name} is proclaimed Clan Chief of ${this.state.clanName}.`, 'major');
      return { ok: true, msg: `${this.state.nobles[nobleId].name} is now Clan Chief.` };
    }

    // ---- Action Consumption Helper ----
    _consumeAction() {
      if (this.state.season === 4) return { ok: false, msg: 'Complete Dead-Air Sacred Time first.' };
      if (this.state.actionsLeft <= 0) return { ok: false, msg: 'No seasonal actions remaining — click End Season.' };
      if (this.state.activeEvent || this.state.activeHQ || this.state.ending) {
        return { ok: false, msg: 'Resolve the active event or Heroquest first.' };
      }
      this.state.actionsLeft--;
      return { ok: true };
    }

    // ---- Build Clan Structure ----
    buildStructure(structId) {
      const st = this.state.structures[structId];
      if (!st) return { ok: false, msg: 'Unknown structure.' };
      if (st.built) return { ok: false, msg: 'Already built.' };
      const cost = this.hasBlessing('bl_masonry') ? Math.round(st.cost * 0.8) : st.cost;
      if (this.state.goods < cost) return { ok: false, msg: `Requires ${cost} Goods (have ${this.state.goods}).` };
      const act = this._consumeAction();
      if (!act.ok) return act;
      this.state.goods -= cost;
      st.built = true;
      this.state.stats.structuresBuilt++;
      this.addRes({ fame: 3, clanMood: 3 });
      this.logSaga(`Constructed ${st.name} inside Signal-Rib Hold (-${cost} Goods).`, 'build');
      return { ok: true, msg: `Constructed ${st.name}!` };
    }

    // ---- Recruit Lancers ----
    trainLancers(count) {
      const n = Math.max(1, Math.min(10, count || 5));
      const goodsCost = n * 3;
      if (this.state.goods < goodsCost) return { ok: false, msg: `Need ${goodsCost} Goods to outfit ${n} Chrome Lancers.` };
      if (this.state.steeds < n) return { ok: false, msg: `Need ${n} Chrome Steeds in the corrals.` };
      const cap = Math.floor(this.state.people * 0.42);
      if (this.state.lancers + n > cap) return { ok: false, msg: `Clan population supports at most ${cap} mounted Lancers.` };
      const act = this._consumeAction();
      if (!act.ok) return act;
      this.state.goods -= goodsCost;
      this.state.lancers += n;
      this.addRes({ clanMood: 2 });
      this.logSaga(`Outfitted ${n} fresh Chrome Lancers (-${goodsCost} Goods).`, 'war');
      return { ok: true, msg: `Trained ${n} Chrome Lancers!` };
    }

    // ---- Diplomacy & Trade Missions ----
    sendEnvoy(neighborId, mission, giftGoods) {
      const nb = this.state.neighbors[neighborId];
      if (!nb) return { ok: false, msg: 'Unknown clan.' };
      const act = this._consumeAction();
      if (!act.ok) return act;
      this.state.stats.envoysSent++;
      const s = this.state;
      const tradeMult = (this.hasBlessing('bl_caravan') ? 1.3 : 1) * (this.hasBoon('boon_route') ? 1.5 : 1);
      const diploBonus = this.ringBest('lead') + s.magicAlloc.diplomacy + (this.hasBlessing('bl_law') ? 1.5 : 0) + (this.hasBoon('boon_door') ? 1.5 : 0);
      let msg = '';

      if (mission === 'gift') {
        const g = clamp(Number(giftGoods) || 15, 10, 40);
        if (s.goods < g) { s.actionsLeft++; return { ok: false, msg: `Need ${g} Goods to send this gift.` }; }
        s.goods -= g;
        const gain = Math.round(g * 0.42 + diploBonus * 0.7);
        this.addNeighborMood(neighborId, gain);
        if (g >= 24) this.addFavor(neighborId, 1);
        this.addRes({ fame: 1 });
        msg = `Sent ${g} Goods in ceremonial gifts to ${nb.name} (+${gain} standing${g >= 24 ? ', +1 Favor' : ''}).`;
      } else if (mission === 'caravan') {
        if (nb.mood < -30) {
          msg = `${nb.name} barred their gate to our caravan! Improve relations before trading.`;
        } else {
          const base = BAL.caravan + this.ringBest('trade') * 3 + s.magicAlloc.trade * 2 + (this.hasBuilt('kiln') ? 6 : 0) + (this.hasBuilt('roost') ? 4 : 0);
          const profit = Math.round(base * tradeMult * (0.85 + this.rand() * 0.35));
          this.addRes({ goods: profit, fame: 2 });
          this.addNeighborMood(neighborId, 5);
          msg = `Our caravan returned from ${nb.name} with +${profit} Goods profit and warm market ties.`;
        }
      } else if (mission === 'route') {
        if (nb.tradeRoute) { s.actionsLeft++; return { ok: false, msg: 'Permanent trade route already active.' }; }
        if (nb.mood < 10) { s.actionsLeft++; return { ok: false, msg: `${nb.name} must be at least Neutral (+10 mood) to sign a Trade Route.` }; }
        if (s.goods < 18) { s.actionsLeft++; return { ok: false, msg: 'Need 18 Goods to stock a permanent Trade Route.' }; }
        s.goods -= 18;
        nb.tradeRoute = true;
        this.addNeighborMood(neighborId, 12);
        this.addRes({ fame: 7 });
        msg = `Established a permanent Trade Route with ${nb.name}! Caravans will now deliver steady Goods every season.`;
      } else if (mission === 'feud') {
        if (!nb.feud && nb.mood >= 0) { s.actionsLeft++; return { ok: false, msg: 'No active hostility to settle.' }; }
        const fee = 22;
        if (s.goods < fee) { s.actionsLeft++; return { ok: false, msg: `Need ${fee} Goods in honor-wergild to settle hostility.` }; }
        s.goods -= fee;
        nb.feud = false;
        nb.mood = Math.max(nb.mood + 28, 4);
        this.addRes({ fame: 6 });
        msg = `Paid honorable peace-gifts (${fee} Goods) and smoked desert sage with ${nb.name}. The old blood feud is formally closed!`;
      } else if (mission === 'favor') {
        if (nb.favors <= 0) { s.actionsLeft++; return { ok: false, msg: `${nb.name} does not owe us a Favor.` }; }
        nb.favors--;
        const gGain = 20, fGain = 45;
        this.addRes({ goods: gGain, food: fGain });
        msg = `Called in our Favor from ${nb.name}: their wagons delivered +${fGain} Food and +${gGain} Goods!`;
      } else if (mission === 'tribute') {
        const ourPow = s.lancers * 2 + s.fame * 0.4 + diploBonus * 3;
        if (ourPow > nb.strength * 1.1 && nb.tributeYear !== s.year) {
          const haul = Math.round(16 + nb.wealth * 0.25);
          this.addRes({ goods: haul, fame: 5, wardragon: 3 });
          this.addNeighborMood(neighborId, -18);
          nb.tribute = true; nb.tributeYear = s.year;
          msg = `Cowed by our bright lances, ${nb.name} yielded ${haul} Goods in road tribute (-18 standing).`;
        } else {
          this.addNeighborMood(neighborId, -22);
          this.addRes({ fame: -3 });
          msg = `${nb.name} laughed in our envoy's face and rattled their spears! Relations plunge.`;
        }
      } else if (mission === 'ally') {
        if (nb.mood < 35) { s.actionsLeft++; return { ok: false, msg: `Need Friendly standing (35+) with ${nb.name} (currently ${nb.mood}) to swear alliance.` }; }
        this.addNeighborMood(neighborId, 18);
        this.addFavor(neighborId, 1);
        this.addRes({ fame: 10, clanMood: 4 });
        msg = `Swore an unbreakable Beacon Alliance with ${nb.name}! They pledge their voice to our Tribal Moot.`;
      }

      this.logSaga(msg, 'diplomacy');
      s.lastReport = { kind: 'diplomacy', title: `Envoy to ${nb.name}`, img: 'img/ev_diplomacy.png', text: msg };
      return { ok: true, msg };
    }

    // ---- Raid strength, shared by the battle itself and by the estimates both screens show ----
    hands(pct) { const n = pct / 100 * this.state.people; return n <= BAL.hands ? n : BAL.hands + (n - BAL.hands) * 0.4; } // crowding: past this, extra workers mostly get in the way
    forage(seasonId) { return seasonId === 'static' || seasonId === 'signal' ? Math.round(this.hands(this.state.work.food) * 0.18) : 0; }
    foodNeed(seasonId) { const s = this.state; return Math.round(s.people * (seasonId === 'frost' ? 0.24 : 0.16) + s.steeds * BAL.fodder); }
    lancersReady() { return Math.max(0, this.state.lancers - (this.state.ridden || 0)); }
    raidOdds(cfg) {
      const s = this.state, nb = s.neighbors[cfg.targetId], cmd = s.nobles[cfg.commanderId] || this.ringLeaderFor('war');
      const man = { charge: 1.25, ambush: 1.15, maneuver: 1.08, skirmish: 0.94, parley: 0.7, run: 0.5 }[cfg.maneuver || 'charge'] || 1;
      const mult = (this.hasBoon('boon_forge') ? 1.25 : 1) * (this.hasBlessing('bl_lances') ? 1.15 : 1) * (this.hasBuilt('railbat') ? 1.1 : 1) * (cfg.maneuver === 'ambush' && this.hasBlessing('bl_static') ? 1.15 : 1);
      const war = cmd ? (cmd.stats.war || 2) - (cmd.wounded > 0 ? 1 : 0) : 2;
      const ours = ((cfg.lancers || 0) * 2.4 + (cfg.foot || 0) * BAL.foot + war * BAL.cmd + (cfg.magic || 0) * BAL.magic + s.magicAlloc.war * 4) * man * mult;
      const kind = { battle: 1.2, cattle: 0.9 }[cfg.kind || 'cattle'] || 1;
      return { ours, theirs: nb.strength * kind * (1 + (nb.guard || 0)) };
    }

    // ---- Multi-Stage KoDP Raid / Battle Engine ----
    launchRaid(cfg) {
      const nb = this.state.neighbors[cfg.targetId];
      if (!nb) return { ok: false, msg: 'Select a target clan.' };
      const s = this.state;
      const lancers = clamp(Math.round(cfg.lancers || 0), 0, this.lancersReady());
      const foot = clamp(Math.round(cfg.foot || 0), 0, Math.floor(s.people * 0.35));
      if (lancers + foot < 10) return { ok: false, msg: 'Send at least 10 riders or foot thanes.' };
      const magic = clamp(Math.round(cfg.magic || 0), 0, Math.min(3, s.magic));
      const act = this._consumeAction();
      if (!act.ok) return act;

      s.magic -= magic;
      const cmd = s.nobles[cfg.commanderId] || this.ringLeaderFor('war');
      const maneuver = cfg.maneuver || 'charge';
      const objective = cfg.objective || 'steeds';
      const kind = cfg.kind || 'cattle';

      // Tactical Maneuver & Magic modifiers
      const manCas = { charge: 1.25, ambush: 0.82, maneuver: 0.9, skirmish: 0.72, parley: 0.4, run: 0.35 }[maneuver] || 1;
      const odds = this.raidOdds({ targetId: nb.id, kind, lancers, foot, commanderId: cmd && cmd.id, magic, maneuver });
      const upset = this.rand() < BAL.upset; // a squall, a lame mount, a bad map: no raid is ever certain
      const ourPower = odds.ours * (0.78 + this.rand() * 0.44) * (upset ? 0.55 : 1);
      s.food = Math.max(0, s.food - Math.round((lancers + foot) * BAL.rations));
      const foePower = odds.theirs * (0.88 + this.rand() * 0.24);
      s.ridden = (s.ridden || 0) + lancers; // tired mounts: these riders neither raid again nor guard the Hold this season
      nb.guard = Math.min(0.66, (nb.guard || 0) + BAL.foeGuard);
      Object.values(s.neighbors).forEach(n => { if (n !== nb) n.guard = Math.min(0.66, (n.guard || 0) + 0.03); }); // word travels

      const ratio = ourPower / Math.max(15, foePower);
      const win = ratio >= 1.0;
      const phases = [];
      phases.push(`${cmd.name} leads ${lancers} Chrome Lancers and ${foot} foot thanes into ${nb.region} using a ${maneuver.toUpperCase()} approach${magic ? ` backed by ${magic} Signal Magic` : ''}.`);

      if (maneuver === 'ambush') {
        phases.push(ratio > 0.95 ? 'Our scouts catch their flank crossing a narrow salt-arroyo in total surprise!' : 'Their outriders spot the dust-plume early and wheel into iron formation.');
      } else if (maneuver === 'charge') {
        phases.push('Chrome hooves strike sparks down the red ridge as lances lock in thunderous shock!');
      } else if (maneuver === 'skirmish') {
        phases.push('Rail-bolts hiss across the mesa as our light riders dart between rusted pylons.');
      } else {
        phases.push('Banners wheel carefully across the high ground, trading volleys for position.');
      }

      if (upset) phases.push('Then the wind turns. A wall of red dust splits the column in two, and half our riders never find the fight.');

      const casMult = (this.hasBlessing('bl_shell') ? 0.75 : 1) * (this.hasBoon('boon_sheet') ? 0.7 : 1) * manCas;
      const lLoss = clamp(Math.round((win ? (lancers * 0.1) : (lancers * 0.3)) * casMult * (0.7 + this.rand() * 0.6)), 0, Math.max(0, lancers - 1));
      const pLoss = clamp(Math.round((win ? (foot * 0.07) : (foot * 0.24)) * casMult * (0.7 + this.rand() * 0.6)), 0, foot);

      const kindLabel = { cattle: 'Steed Raid', skirmish: 'Salvage Raid', battle: 'Full Battle' }[kind] || 'Raid';
      const pluralL = n => `${n} ${n === 1 ? 'Lancer' : 'Lancers'}`;
      let steedsWon = 0, goodsWon = 0, fameDelta = 0, moodDelta = 0;
      if (win) {
        s.stats.raidsWon++;
        if (kind === 'battle') s.stats.battlesWon++;
        const reclaimMult = this.hasBlessing('bl_reclaim') ? 1.25 : 1;
        if (objective === 'steeds' || kind === 'cattle') {
          steedsWon = Math.round((10 + ratio * 10) * (0.8 + this.rand() * 0.4));
          goodsWon = Math.round((8 + ratio * 5) * reclaimMult);
        } else if (objective === 'goods') {
          goodsWon = Math.round((18 + ratio * 14) * reclaimMult);
          steedsWon = Math.round(4 + ratio * 3);
        } else {
          goodsWon = Math.round((12 + ratio * 8) * reclaimMult);
          steedsWon = Math.round(6 + ratio * 4);
          nb.strength = Math.max(50, nb.strength - 16);
        }
        fameDelta = kind === 'battle' ? 16 : 9;
        moodDelta = kind === 'battle' ? -28 : -16;
        phases.push(`VICTORY! The defenders of ${nb.name} break and fall back toward their inner walls. We seize +${steedsWon} Chrome Steeds and +${goodsWon} Goods (lost ${pluralL(lLoss)}, ${pLoss} Foot).`);
      } else {
        s.stats.raidsLost++;
        fameDelta = -9;
        moodDelta = -18;
        if (cmd && this.rand() < 0.35) {
          cmd.wounded = 2;
          phases.push(`${cmd.name} takes a glancing rail-lance wound covering our retreat!`);
        }
        phases.push(`REPULSED! ${nb.name} hold the ridge and drive our riders back across the canyon (lost ${pluralL(lLoss)}, ${pLoss} Foot).`);
      }

      this.addRes({
        lancers: -lLoss,
        people: -(lLoss + pLoss),
        steeds: steedsWon,
        goods: goodsWon,
        fame: fameDelta,
        clanMood: win ? 5 : -10,
        wardragon: kind === 'battle' ? 6 : 2
      });
      this.addNeighborMood(nb.id, moodDelta);
      if (kind === 'battle' && win) nb.tribute = true;

      const summary = `${win ? 'Victory' : 'Defeat'} on ${kindLabel} against ${nb.name}: +${steedsWon} Steeds, +${goodsWon} Goods, -${pluralL(lLoss)}.`;
      this.logSaga(summary, 'war');
      const report = {
        kind: 'battle',
        win,
        title: `${win ? 'VICTORY' : 'REPULSED'} — ${nb.name}`,
        img: 'img/ev_raid.png',
        phases,
        stats: { lLoss, pLoss, steedsWon, goodsWon, fameDelta, moodDelta }
      };
      s.lastReport = report;
      return { ok: true, report };
    }

    // ---- Frontier Exploration ----
    exploreSite(siteId, leaderId) {
      const site = this.state.sites[siteId];
      if (!site) return { ok: false, msg: 'Unknown frontier site.' };
      if (site.status === 'surveyed') return { ok: false, msg: 'This frontier ruin has already been fully mapped.' };
      const act = this._consumeAction();
      if (!act.ok) return act;

      const s = this.state;
      const leader = s.nobles[leaderId] || this.ringLeaderFor('lore');
      const score = (leader ? Math.max(leader.stats.lore, leader.stats.craft, leader.stats.war) : 2)
        + (this.hasBuilt('roost') ? 1.2 : 0)
        + (this.hasBlessing('bl_scout') ? 1.2 : 0)
        + (this.hasBoon('boon_route') ? 1.5 : 0);
      const ok = this.rand() < clamp(0.42 + (score - site.difficulty) * 0.16, 0.25, 0.96);

      let text = '';
      if (ok) {
        site.status = 'surveyed';
        s.stats.sitesExplored++;
        const rw = site.rewards;
        this.addRes({
          goods: rw.goods || 0,
          food: rw.food || 0,
          steeds: rw.steeds || 0,
          magic: rw.magic || 0,
          fame: Math.round((rw.fame || 10) * 0.6),
          wardragon: rw.wardragon || 0,
          clanMood: 5
        });
        if (s.stats.sitesExplored % 2 === 1) this.unlockNextUnknownMyth();
        text = `${leader.name} leads a triumphant expedition through ${site.name}! ${rw.lore}`;
        this.logSaga(`Mapped ${site.name}: ${rw.lore}`, 'explore');
      } else {
        this.addRes({ goods: 8, lancers: -1, clanMood: -2 });
        if (leader && this.rand() < 0.3) leader.wounded = 1;
        text = `Razor sandstorms and unstable scrap force ${leader.name}'s scouts back from ${site.name} before reaching the inner vault, recovering only +8 Goods.`;
        this.logSaga(`Expedition to ${site.name} turned back by desert hazards.`, 'explore');
      }
      s.lastReport = { kind: 'explore', title: `Expedition: ${site.name}`, img: site.img, text, ok };
      return { ok: true, report: s.lastReport };
    }

    // ---- Shrines, Temples & Sacrifices ----
    buildShrine(cultId) {
      const sh = this.state.shrines[cultId];
      const cult = DATA.CULTS[cultId];
      if (!sh || !cult) return { ok: false, msg: 'Unknown cult.' };
      if (sh.level >= 2) return { ok: false, msg: 'Already consecrated as a Great Temple.' };
      const cost = sh.level === 0 ? 22 : 36;
      if (this.state.goods < cost) return { ok: false, msg: `Requires ${cost} Goods.` };
      const act = this._consumeAction();
      if (!act.ok) return act;
      this.state.goods -= cost;
      sh.level++;
      if (!this.state.knownMyths.includes(cult.mythId)) {
        this.state.knownMyths.push(cult.mythId);
      }
      this.addRes({ magic: 2, fame: 4, clanMood: 3 });
      const label = sh.level === 1 ? `Shrine to ${cult.name}` : `Great Temple to ${cult.name}`;
      this.logSaga(`Raised a ${label} (-${cost} Goods, +2 Signal Magic).`, 'myth');
      return { ok: true, msg: `Consecrated ${label}!` };
    }

    sacrificeForBlessing(cultId, blessingId) {
      const sh = this.state.shrines[cultId];
      const cult = DATA.CULTS[cultId];
      if (!sh || !cult) return { ok: false, msg: 'Unknown cult.' };
      if (sh.level < 1) return { ok: false, msg: `Build a Shrine to ${cult.name} first.` };
      const bl = cult.blessings.find(b => b.id === blessingId);
      if (!bl) return { ok: false, msg: 'Unknown blessing.' };
      if (sh.blessings.includes(blessingId)) return { ok: false, msg: 'Blessing already held.' };
      if (this.state.goods < bl.cost) return { ok: false, msg: `Requires ${bl.cost} Goods in offerings.` };
      const act = this._consumeAction();
      if (!act.ok) return act;
      this.state.goods -= bl.cost;
      sh.blessings.push(blessingId);
      this.addRes({ magic: 1, fame: 2, clanMood: 3 });
      this.logSaga(`Sacrificed ${bl.cost} Goods at ${cult.name}'s shrine and gained the blessing "${bl.name}".`, 'myth');
      return { ok: true, msg: `Gained blessing: ${bl.name}!` };
    }

    sacrificeForMagic(cultId) {
      const sh = this.state.shrines[cultId];
      const cult = DATA.CULTS[cultId];
      if (!sh || !cult || sh.level < 1) return { ok: false, msg: 'Build a Shrine first.' };
      if (this.state.goods < 14) return { ok: false, msg: 'Need 14 Goods for a ritual offering.' };
      const act = this._consumeAction();
      if (!act.ok) return act;
      this.state.goods -= 14;
      const gain = 2 + sh.level;
      this.addRes({ magic: gain, clanMood: 3, wardragon: cultId === 'signal' ? -4 : 0 });
      if (!this.state.knownMyths.includes(cult.mythId)) this.state.knownMyths.push(cult.mythId);
      this.logSaga(`Offered 14 Goods to ${cult.name}: gained +${gain} Signal Magic.`, 'myth');
      return { ok: true, msg: `Offerings accepted (+${gain} Signal Magic)!` };
    }

    // ---- INTERACTIVE MULTI-STAGE HEROQUEST ENGINE ----
    startHeroquest(mythId, heroId, magicSpent) {
      const myth = MYTH.HEROQUESTS[mythId];
      if (!myth) return { ok: false, msg: 'Unknown Myth.' };
      const s = this.state;
      if (!s.knownMyths.includes(mythId)) return { ok: false, msg: 'Learn this Myth first via a Shrine or Exploration.' };
      if (s.heroquestsDone.includes(mythId)) return { ok: false, msg: 'This Heroquest Boon has already been won for our clan!' };
      if (s.lastHqYear === s.year) return { ok: false, msg: `Our clan has already walked Before-Time in Year ${s.year}. Wait until Year ${s.year + 1} after Dead-Air.` };
      const hero = s.nobles[heroId];
      if (!hero || hero.dead) return { ok: false, msg: 'Choose a living Noble.' };
      if (hero.wounded > 0) return { ok: false, msg: `${hero.name} is still recovering from wounds.` };
      const mSpent = clamp(Math.round(magicSpent || 0), 0, Math.min(5, s.magic));
      const act = this._consumeAction();
      if (!act.ok) return act;

      s.lastHqYear = s.year;
      s.magic -= mSpent;
      s.activeHQ = {
        mythId,
        heroId,
        stationIdx: 0,
        resolve: BAL.hqResolve, // Heroquester vitality/resolve (0 = cast back into waking world!)
        maxResolve: BAL.hqResolve,
        magicSpent: mSpent,
        bonusLoot: { goods: 0, food: 0, steeds: 0, lancers: 0, people: 0, fame: 0, magic: 0, clanMood: 0, wardragon: 0, allMood: 0, neighborMood: {} },
        log: [`${hero.name} steps through the turquoise curtain into Before-Time to walk "${myth.name}" (+${mSpent} Signal Magic).`],
        pendingOutcome: null,
        finished: false,
        won: false
      };
      return { ok: true, hq: s.activeHQ };
    }

    resolveHeroquestChoice(choiceIdx) {
      const s = this.state;
      const hq = s.activeHQ;
      if (!hq || hq.finished) return { ok: false, msg: 'No active Heroquest.' };
      if (hq.pendingOutcome) this.advanceHeroquest();
      if (hq.finished) return { ok: true, hq };
      const myth = MYTH.HEROQUESTS[hq.mythId];
      const station = myth.stations[hq.stationIdx];
      const choice = station.choices[choiceIdx] || station.choices[0];
      const hero = s.nobles[hq.heroId];

      const skillVal = hero.stats[choice.skill] || 2;
      const patronBonus = hero.patron === myth.cult ? 0.06 : 0;
      const mythPathBonus = choice.style === 'myth' ? BAL.hqPath : 0;
      const shrineBonus = (s.shrines[myth.cult] ? s.shrines[myth.cult].level : 0) * 0.03;
      const archiveBonus = this.hasBuilt('archive') ? 0.06 : 0;
      const magicBonus = (hq.magicSpent + s.magicAlloc.heroquest) * 0.025;

      const chance = clamp(BAL.hqBase + (skillVal - choice.diff) * BAL.hqSkill + patronBonus + mythPathBonus + shrineBonus + archiveBonus + magicBonus, 0.12, 0.92);
      const passed = this.rand() < chance;

      let outcomeText = passed ? choice.passText : choice.failText;
      const bonusChips = [];
      if (passed) {
        if (choice.bonus) {
          Object.keys(choice.bonus).forEach(k => {
            if (k === 'neighborMood') {
              Object.keys(choice.bonus.neighborMood).forEach(nid => {
                hq.bonusLoot.neighborMood[nid] = (hq.bonusLoot.neighborMood[nid] || 0) + choice.bonus.neighborMood[nid];
                bonusChips.push(`${s.neighbors[nid].name} +${choice.bonus.neighborMood[nid]}`);
              });
            } else {
              hq.bonusLoot[k] = (hq.bonusLoot[k] || 0) + choice.bonus[k];
              const lbl = k === 'clanMood' ? 'Mood' : k === 'allMood' ? 'All Clans' : k.charAt(0).toUpperCase() + k.slice(1);
              bonusChips.push(`${choice.bonus[k] >= 0 ? '+' : ''}${choice.bonus[k]} ${lbl}`);
            }
          });
        }
      } else {
        hq.resolve--;
        bonusChips.push('-1 Resolve');
      }

      hq.log.push(`[${station.title}] ${passed ? 'SUCCESS' : 'SETBACK'}: ${outcomeText}`);

      hq.pendingOutcome = {
        stationTitle: station.title,
        passed,
        text: outcomeText,
        bonusChips,
        willFail: hq.resolve <= 0,
        willWin: hq.resolve > 0 && (hq.stationIdx + 1 >= myth.stations.length)
      };

      // If this was the fatal blow or final station, finalize rewards/state right away on advanceHeroquest OR immediately on fatal/final
      if (hq.resolve <= 0) {
        this._finalizeHeroquest(false);
      } else if (hq.stationIdx + 1 >= myth.stations.length) {
        this._finalizeHeroquest(true);
      }
      return { ok: true, passed, outcomeText, hq };
    }

    advanceHeroquest() {
      const hq = this.state && this.state.activeHQ;
      if (!hq || !hq.pendingOutcome) return;
      hq.pendingOutcome = null;
      if (!hq.finished) hq.stationIdx++;
    }

    _finalizeHeroquest(won) {
      const s = this.state;
      const hq = s.activeHQ;
      const myth = MYTH.HEROQUESTS[hq.mythId];
      const hero = s.nobles[hq.heroId];
      hq.finished = true;
      hq.won = won;
      if (!won) {
        hero.wounded = 3;
        this.addRes({ fame: -10, clanMood: -10, magic: -2 });
        hq.log.push(`CAST BACK! Static tears ${hero.name} from Before-Time. They wake battered inside the Shrine (wounded 3 seasons).`);
        this.logSaga(`Heroquest "${myth.name}" failed; ${hero.name} returned wounded from Before-Time.`, 'myth');
        return;
      }
      hero.hqDone++;
      if (hero.stats[myth.primarySkill] < 5) hero.stats[myth.primarySkill]++;
      if (!s.heroquestsDone.includes(myth.id)) s.heroquestsDone.push(myth.id);
      if (!s.boons.includes(myth.boon.id)) s.boons.push(myth.boon.id);

      const b = hq.bonusLoot;
      this.addRes({
        fame: 16 + b.fame,
        clanMood: 10 + b.clanMood,
        magic: 2 + b.magic,
        goods: b.goods,
        food: b.food,
        steeds: b.steeds + (myth.boon.id === 'boon_forge' ? 15 : 0),
        lancers: b.lancers,
        people: b.people,
        wardragon: b.wardragon + (myth.boon.id === 'boon_door' ? -10 : -4)
      });
      if (b.allMood || myth.boon.id === 'boon_route') {
        const d = (b.allMood || 0) + (myth.boon.id === 'boon_route' ? 12 : 0);
        Object.keys(s.neighbors).forEach(nid => this.addNeighborMood(nid, d));
      }
      Object.keys(b.neighborMood).forEach(nid => this.addNeighborMood(nid, b.neighborMood[nid]));
      if (myth.boon.id === 'boon_cathedral') {
        Object.values(s.nobles).forEach(n => { n.wounded = 0; });
      }
      hq.log.push(`HEROQUEST TRIUMPH! ${hero.name} returns bathed in astral light bearing "${myth.boon.name}" (+16 Fame)!`);
      this.logSaga(`HEROQUEST COMPLETED: ${hero.name} walked "${myth.name}" and brought back "${myth.boon.name}"!`, 'major');
    }

    closeHeroquest() {
      if (this.state && this.state.activeHQ && this.state.activeHQ.finished) {
        this.state.activeHQ = null;
      }
    }

    // ---- TRIBAL MOOT & KINGSHIP ENDGAME ----
    getKingshipStatus() {
      const s = this.state;
      const friendlyClans = Object.values(s.neighbors).filter(n => n.mood >= 35);
      const alliedClans = Object.values(s.neighbors).filter(n => n.mood >= 55 || n.inTribe);
      const canFormTribe = !s.tribe.formed && friendlyClans.length >= 3 && s.fame >= 55;
      const tribeCount = s.tribe.formed ? (1 + s.tribe.members.length) : 1;
      const canClaimCrown = s.tribe.formed && tribeCount >= 4 && s.heroquestsDone.length >= 3 && s.fame >= 250 && s.wardragon < 78;
      return {
        friendlyCount: friendlyClans.length,
        alliedCount: alliedClans.length,
        tribeFormed: s.tribe.formed,
        tribeCount,
        heroquests: s.heroquestsDone.length,
        fame: s.fame,
        wardragon: s.wardragon,
        canFormTribe,
        canClaimCrown
      };
    }

    callTribalMoot(tribeName) {
      const s = this.state;
      const st = this.getKingshipStatus();
      if (!st.canFormTribe) {
        return { ok: false, msg: 'Need at least 3 Friendly clans (35+ mood) and 55+ Fame to convene a Tribal Moot.' };
      }
      const act = this._consumeAction();
      if (!act.ok) return act;

      const willing = Object.values(s.neighbors)
        .filter(n => n.mood >= 35 || (n.mood >= 20 && n.favors >= 1))
        .sort((a, b) => b.mood - a.mood);

      const joined = [];
      willing.forEach(nb => {
        const score = nb.mood + nb.favors * 16 + this.ringBest('lead') * 4 + (this.hasBoon('boon_door') ? 14 : 0);
        if (score >= 46) {
          nb.inTribe = true;
          nb.mood = clamp(nb.mood + 14, -90, 100);
          joined.push(nb.id);
        }
      });

      if (joined.length >= 2) {
        s.tribe.formed = true;
        s.tribe.name = tribeName || `${s.clanName.replace(/^Clan\s+/i, '')} Concord`;
        s.tribe.members = joined;
        this.addRes({ fame: 18, clanMood: 10, magic: 2 });
        const names = joined.map(id => s.neighbors[id].name).join(', ');
        const msg = `THE TRIBE IS BORN! At the Canyon Amphitheater, ${names} unite with ${s.clanName} to found the ${s.tribe.name}! Your Chief is acclaimed Tribal Sovereign (+18 Fame)!`;
        this.logSaga(msg, 'major');
        s.lastReport = { kind: 'moot', title: `TRIBE FORMED: ${s.tribe.name}`, img: 'img/ev_moot.png', text: msg };
        return { ok: true, formed: true, report: s.lastReport };
      }
      this.addRes({ fame: 4 });
      const msg = 'Chieftains debated hotly beneath the Titan Ribs, yet fell one banner short of formal confederation. Strengthen standing or call in Favors before trying again.';
      this.logSaga(msg, 'diplomacy');
      s.lastReport = { kind: 'moot', title: 'Tribal Moot Adjourned', img: 'img/ev_moot.png', text: msg };
      return { ok: true, formed: false, report: s.lastReport };
    }

    inviteToTribe(neighborId) {
      const s = this.state;
      const nb = s.neighbors[neighborId];
      if (!s.tribe.formed) return { ok: false, msg: 'Form a Tribe first via a Tribal Moot.' };
      if (!nb || nb.inTribe) return { ok: false, msg: 'Already a member of our Tribe.' };
      if (nb.mood < 40) return { ok: false, msg: `${nb.name} needs 40+ standing to join the ${s.tribe.name}.` };
      const act = this._consumeAction();
      if (!act.ok) return act;
      nb.inTribe = true;
      s.tribe.members.push(nb.id);
      this.addRes({ fame: 8, clanMood: 4 });
      const msg = `${nb.name} raises their banner alongside the ${s.tribe.name}! (+8 Fame)`;
      this.logSaga(msg, 'major');
      return { ok: true, msg };
    }

    claimCrown(overrideEnding) {
      const s = this.state;
      const st = this.getKingshipStatus();
      if (!overrideEnding && !st.canClaimCrown) {
        return { ok: false, msg: 'To claim the Crown of Wardragon Pass: Unite 4+ clans in a Tribe, complete 3+ Heroquests, hold 250+ Fame, and keep Wardragon Hum below 78.' };
      }
      // Determine which of the 3 Victory Endings fits the player's reign!
      let endId = overrideEnding;
      if (!endId) {
        if (s.heroquestsDone.length >= 4 || (s.creed === 'The Walking Myth' && s.heroquestsDone.length >= 3)) {
          endId = 'myth';
        } else if (s.stats.raidsWon >= 4 || s.creed === 'The Iron Lance' || Object.values(s.neighbors).filter(n => n.tribute).length >= 2) {
          endId = 'iron';
        } else {
          endId = 'signal';
        }
      }
      return this.triggerEnding(endId);
    }

    triggerEnding(endId) {
      const s = this.state;
      const chief = s.nobles[s.ring[0]];
      const ENDINGS = {
        signal: {
          id: 'signal',
          title: 'KING OF WARDRAGON PASS: THE OPEN SIGNAL',
          subtitle: 'True Unifier Ending · Sovereign of the Free Concord',
          img: 'img/end_signal.png',
          summary: `In Year ${s.year}, ${chief.name} of ${s.clanName} receives the turquoise circlet atop Signal-Rib Hold as eight banners lower in consent. No gate is welded shut; no road demands tribute. Caravans of centaurs, green couriers, free bioroids, and astral spirits cross the sunlit glass bridges freely — proving that a door chosen by free folk can never become a prison. Far to the north, the Wardragon sleeps in quiet ash beneath blooming desert sage.`
        },
        iron: {
          id: 'iron',
          title: 'KING OF WARDRAGON PASS: THE IRON SOVEREIGN',
          subtitle: 'Conqueror Ending · Peace Forged in Chrome & Lance',
          img: 'img/end_iron.png',
          summary: `In Year ${s.year}, ${chief.name} claims the Iron Crown beneath blazing crimson-and-gold standards crowning the Titan's Ribs. Rivals bow before disciplined chrome lancers and roaring beacon citadels. Bandits vanish from the canyons and the Ash Sea pays fair toll — an order solemn, formidable, and held together by unblinking steel.`
        },
        myth: {
          id: 'myth',
          title: 'KING OF WARDRAGON PASS: THE SILENT SYMPHONY',
          subtitle: 'Mythic Transcendence Ending · Walkers of the Before-Time',
          img: 'img/end_myth.png',
          summary: `Having walked ${s.heroquestsDone.length} Myths of the Before-Time, ${chief.name} and ${s.clanName} mend more than borders — they heal the broken frequency of the War World itself. Translucent cyan light braids through blooming desert shrines, foil-winged riders circle in violet dusk, and wildflowers drape the colossal ridge of the Wardragon Trench forever.`
        },
        fall: {
          id: 'fall',
          title: 'ASHES OF THE HOLD',
          subtitle: 'Exile Ending · The Beacon Goes Dark',
          img: 'img/end_fall.png',
          summary: `In Year ${s.year}, hunger, frost, and relentless feuds extinguish the high beacon of ${s.clanName}. A quiet column of cloaked survivors and frost-scarred chrome mounts turns westward into the pale slate dunes of the Ash Sea, carrying only ${s.relic} and the memory of a crown that slipped away.`
        }
      };
      s.ending = ENDINGS[endId] || ENDINGS.signal;
      this.logSaga(`CHRONICLE FINALE: ${s.ending.title}`, 'major');
      this._recordMetaEnding(s.ending.id);
      return { ok: true, ending: s.ending };
    }

    _recordMetaEnding(endId) {
      if (typeof localStorage === 'undefined') return;
      try {
        const meta = JSON.parse(localStorage.getItem('kdp_meta_v1') || '{"endings":[]}');
        if (!meta.endings.includes(endId)) meta.endings.push(endId);
        meta.done = 1;
        localStorage.setItem('kdp_meta_v1', JSON.stringify(meta));
      } catch (_) {}
    }

    // ---- SEASONAL EVENTS ----
    pickSeasonEvent() {
      const s = this.state;
      if (!s.recentEvents) s.recentEvents = [];
      let pool = EVLIB.EVENTS.filter(ev => {
        if (ev.unique && s.usedEvents.includes(ev.id)) return false;
        const w = typeof ev.weight === 'function' ? ev.weight(s) : (ev.weight || 5);
        return w > 0;
      });
      // Avoid repeating any non-crisis event within the last 8 seasons
      const fresh = pool.filter(ev => !s.recentEvents.includes(ev.id) || ev.id === 'ev_wardragon_awakening');
      if (fresh.length) pool = fresh;
      if (!pool.length) return null;

      // Guarantee Wardragon Awakening if Wardragon Hum hits critical >= 85!
      let chosen = s.wardragon >= 85 ? pool.find(e => e.id === 'ev_wardragon_awakening') : null;
      if (!chosen) {
        const weights = pool.map(ev => typeof ev.weight === 'function' ? ev.weight(s) : (ev.weight || 5));
        const total = weights.reduce((a, b) => a + b, 0);
        let roll = this.rand() * total;
        chosen = pool[0];
        for (let i = 0; i < pool.length; i++) {
          roll -= weights[i];
          if (roll <= 0) { chosen = pool[i]; break; }
        }
      }
      if (chosen.unique) s.usedEvents.push(chosen.id);
      s.recentEvents.push(chosen.id);
      if (s.recentEvents.length > 8) s.recentEvents.shift();

      const ctx = chosen.setup ? chosen.setup(this) : {};
      const advice = {};
      this.ringNobles().forEach(n => {
        advice[n.id] = EVLIB.generateRingAdvice(chosen, n, s, ctx);
      });
      const expert = this.ringLeaderFor(chosen.domain || 'lead');
      s.activeEvent = {
        id: chosen.id,
        title: chosen.title,
        category: chosen.category,
        img: chosen.img,
        domain: chosen.domain || 'lead',
        expertId: expert ? expert.id : s.ring[0],
        ctx,
        prompt: typeof chosen.prompt === 'function' ? chosen.prompt(s, ctx) : chosen.prompt,
        choices: chosen.choices.map((c, idx) => ({ idx, label: c.label, short: c.short, stance: c.stance, cost: c.cost || null })),
        advice,
        resolved: false,
        outcomeText: '',
        deltas: []
      };
      s.seasonEventDone = true;
      return s.activeEvent;
    }

    canAfford(cost) {
      if (!cost || !this.state) return { ok: true, missing: '' };
      const s = this.state;
      if (cost.goods && s.goods < cost.goods) return { ok: false, missing: `Need ${cost.goods} Goods (have ${s.goods})` };
      if (cost.food && s.food < cost.food) return { ok: false, missing: `Need ${cost.food} Food (have ${s.food})` };
      if (cost.magic && s.magic < cost.magic) return { ok: false, missing: `Need ${cost.magic} Signal Magic (have ${s.magic})` };
      return { ok: true, missing: '' };
    }

    resolveEventChoice(choiceIdx) {
      const s = this.state;
      if (!s.activeEvent || s.activeEvent.resolved) return { ok: false, msg: 'No active event.' };
      const evDef = EVLIB.EVENTS.find(e => e.id === s.activeEvent.id);
      if (!evDef) return { ok: false, msg: 'Event definition missing.' };
      const ch = evDef.choices[choiceIdx] || evDef.choices[0];
      const aff = this.canAfford(ch.cost);
      if (!aff.ok) return { ok: false, msg: aff.missing };

      // Snapshot before values to compute crystal-clear delta badges!
      const before = {
        people: s.people, lancers: s.lancers, steeds: s.steeds, food: s.food,
        goods: s.goods, magic: s.magic, clanMood: s.clanMood, fame: s.fame, wardragon: s.wardragon,
        nb: Object.fromEntries(Object.keys(s.neighbors).map(k => [k, { m: s.neighbors[k].mood, f: s.neighbors[k].favors }]))
      };

      const text = ch.resolve(this, s.activeEvent.ctx || {});
      const deltas = [];
      const addD = (label, diff, invertGood) => {
        if (!diff) return;
        const good = invertGood ? diff < 0 : diff > 0;
        deltas.push({ text: `${diff > 0 ? '+' : ''}${diff} ${label}`, good });
      };
      addD('Folk', s.people - before.people);
      addD('Lancers', s.lancers - before.lancers);
      addD('Steeds', s.steeds - before.steeds);
      addD('Food', s.food - before.food);
      addD('Goods', s.goods - before.goods);
      addD('Signal Magic', s.magic - before.magic);
      addD('Mood', s.clanMood - before.clanMood);
      addD('Fame', s.fame - before.fame);
      addD('Wardragon Hum', s.wardragon - before.wardragon, true);
      Object.keys(s.neighbors).forEach(k => {
        const dm = s.neighbors[k].mood - before.nb[k].m;
        const df = s.neighbors[k].favors - before.nb[k].f;
        if (dm) deltas.push({ text: `${s.neighbors[k].name} ${dm > 0 ? '+' : ''}${dm}`, good: dm > 0 });
        if (df) deltas.push({ text: `${s.neighbors[k].name} ${df > 0 ? '+' : ''}${df} Favor`, good: df > 0 });
      });

      s.activeEvent.resolved = true;
      s.activeEvent.chosenIdx = choiceIdx;
      s.activeEvent.outcomeText = text;
      s.activeEvent.deltas = deltas;
      this.logSaga(`${evDef.title}: ${ch.short || ch.label}.`, 'event');
      this._checkCollapse();
      return { ok: true, outcomeText: text, deltas };
    }

    closeEvent() {
      if (this.state && this.state.activeEvent && this.state.activeEvent.resolved) {
        this.state.activeEvent = null;
      }
    }

    // ---- SEASON PROGRESSION & DEAD-AIR SACRED TIME ----
    endSeason() {
      const s = this.state;
      if (s.ending) return { ok: false, msg: 'Chronicle has concluded.' };
      if (s.activeEvent) return { ok: false, msg: 'Resolve the current Council Event first.' };
      if (s.activeHQ) return { ok: false, msg: 'Complete the active Heroquest first.' };
      if (s.season === 4) return { ok: false, msg: 'Confirm Dead-Air Magic Allocation to begin the new year.' };

      // Fire one season event first if none fired yet this season
      if (!s.seasonEventDone) {
        const ev = this.pickSeasonEvent();
        if (ev) return { ok: true, eventTriggered: true, event: ev };
      }

      // Compute seasonal economic tick
      const summary = [];
      const seasonId = DATA.SEASONS[s.season].id;

      // 1. Goods crafted + active trade routes
      const craftMult = (this.hasBlessing('bl_foundry') ? 1.25 : 1) * (this.hasBoon('boon_garden') ? 1.25 : 1);
      const hands = pct => this.hands(pct);
      const crafted = Math.round((hands(s.work.goods) * 0.14 + s.magicAlloc.craft * 3 + (this.hasBuilt('kiln') ? 8 : 0)) * craftMult);
      const routes = Object.values(s.neighbors).filter(n => n.tradeRoute).length;
      const routeMult = (this.hasBlessing('bl_caravan') ? 1.3 : 1) * (this.hasBoon('boon_route') ? 1.5 : 1);
      const routeGoods = Math.round(routes * BAL.route * routeMult);
      const upkeep = Object.values(s.structures).filter(x => x.built).reduce((a, b) => a + b.upkeep, 0) + Math.round(s.lancers / 10);
      const netGoods = crafted + routeGoods - upkeep;
      this.addRes({ goods: netGoods });
      summary.push(`Workshops & ${routes} trade route(s): ${netGoods >= 0 ? '+' : ''}${netGoods} Goods (upkeep -${upkeep}).`);

      // 2. Harvest in Salvage Season (season === 2)
      if (seasonId === 'harvest') {
        const harvMult = (this.hasBuilt('hydro') ? 1.24 : 1) * (this.hasBlessing('bl_yield') ? 1.25 : 1) * (this.hasBoon('boon_garden') ? 1.3 : 1);
        const luck = this.rand(), weather = luck < 0.2 ? 0.62 : luck > 0.85 ? 1.2 : 0.88 + this.rand() * 0.2;
        const harvest = Math.round((hands(s.work.food) * BAL.harvest + s.magicAlloc.harvest * 16) * harvMult * weather);
        this.addRes({ food: harvest });
        summary.push(`${luck < 0.2 ? 'BLIGHT YEAR: The terraces gave only' : luck > 0.85 ? 'GOLDEN HARVEST: Reaped' : 'SALVAGE HARVEST: Reaped'} +${harvest} Food from hydroponic & lichen terraces!`);
      } else {
        // Small foraging yield in Static/Signal
        const forage = this.forage(seasonId);
        if (forage > 0) this.addRes({ food: forage });
      }

      // 3. Seasonal Food Consumption
      const eaten = this.foodNeed(seasonId);
      if (s.food >= eaten) {
        s.food -= eaten;
        summary.push(`Folk and steeds ate ${eaten} Food (${s.food} left).`);
        const spoil = seasonId === 'frost' ? Math.round(Math.max(0, s.food - s.people * 0.8) * BAL.rot) : 0;
        if (spoil) { s.food -= spoil; summary.push(`${spoil} Food spoiled in overfull granaries.`); }
      } else {
        const short = eaten - s.food;
        s.food = 0;
        const starved = Math.max(4, Math.round(short * 0.35));
        this.addRes({ people: -starved, steeds: -Math.round(s.steeds * 0.12), clanMood: -14, fame: -4 });
        summary.push(`HUNGER! Granaries ran dry — ${starved} folk perished or left the Hold (-14 Mood).`);
        this.logSaga(`Famine struck during ${DATA.SEASONS[s.season].name}: ${starved} folk lost.`, 'bad');
      }

      // 4. Steed/Chassis Herd upkeep & growth
      if (seasonId === 'static' || seasonId === 'signal') {
        const herdGain = Math.round(3 + s.magicAlloc.herds * 3 + (s.work.build / 100) * 8);
        this.addRes({ steeds: herdGain });
      }

      // 5. Passive Fame, Wounded recovery & Wardragon Hum
      if (this.hasBuilt('archive')) this.addRes({ fame: 2 });
      Object.values(s.nobles).forEach(n => {
        if (n.wounded > 0) {
          n.wounded = Math.max(0, n.wounded - (this.hasBuilt('mendwell') || this.hasBlessing('bl_mend') ? 2 : 1));
        }
      });

      // Occasional hostile neighbor raid check (higher in Signal/Frost if a neighbor is Hostile/Feud!)
      const hostiles = Object.values(s.neighbors).filter(n => n.mood <= -24 && n.id !== 'roost');
      if (hostiles.length && (seasonId === 'signal' || seasonId === 'frost') && this.rand() < BAL.raidOdds) {
        const attacker = hostiles[Math.floor(this.rand() * hostiles.length)];
        const defense = this.lancersReady() * 2 + (s.work.patrol * 1.4) + (this.hasBuilt('palisade') ? 34 : 0) + (this.hasBuilt('railbat') ? 26 : 0) + (this.hasBlessing('bl_masonry') ? 15 : 0) + (this.getFlag('has_warhounds') ? 14 : 0);
        if (defense >= attacker.strength * (0.55 + this.rand() * 0.4)) {
          this.addRes({ fame: 6, steeds: 4, clanMood: 3 });
          const rMsg = `${attacker.name} probed our outer pastures under dusk dust, but our watch patrols and Chrome Lancers cleanly drove them back (+6 Fame, +4 Chrome Steeds)!`;
          summary.push(`DEFENSE: ${rMsg}`);
          this.logSaga(`Repelled a raid from ${attacker.name}.`, 'war');
          s.lastReport = { kind: 'defense', title: `RAID REPELLED — ${attacker.name}`, img: 'img/ev_raid.png', text: rMsg };
        } else {
          const share = 0.12 + this.rand() * 0.1;
          const stolenS = Math.min(s.steeds, 5 + Math.round(s.steeds * share));
          const stolenG = Math.min(s.goods, 5 + Math.round(s.goods * share * 1.5));
          const burnt = Math.round(s.food * share), slain = this.randInt(3, 9);
          this.addRes({ steeds: -stolenS, goods: -stolenG, food: -burnt, people: -slain, lancers: -2, clanMood: -8 });
          const rMsg = `Under cover of canyon wind, raiders from ${attacker.name} struck our outer corrals before dawn, making off with ${stolenS} Chrome Steeds and ${stolenG} Goods and burning ${burnt} Food (${slain} folk and 2 Lancers fell defending the fence).`;
          summary.push(`RAIDED! ${attacker.name} struck our pastures (-${stolenS} Steeds, -${stolenG} Goods, -${burnt} Food, -${slain} Folk).`);
          this.logSaga(`Raided by ${attacker.name}: lost ${stolenS} Steeds and ${stolenG} Goods.`, 'bad');
          s.lastReport = { kind: 'raid', title: `HOLD RAIDED BY ${attacker.name.toUpperCase()}!`, img: 'img/ev_raid.png', text: rMsg };
        }
      }

      const fromSeasonName = DATA.SEASONS[s.season].name;
      // Advance Season
      s.season++;
      s.ridden = 0;
      s.seasonEventDone = false;

      if (s.season >= 4) {
        // Enter Dead-Air Season (Sacred Time)!
        s.season = 4;
        s.actionsLeft = 0;
        s.pendingDeadAir = true;
        // Replenish annual Signal Magic pool
        const shrinesTotal = Object.values(s.shrines).reduce((a, sh) => a + sh.level, 0);
        const magicGain = 4 + shrinesTotal
          + (this.hasBuilt('beacon') ? 1 : 0)
          + (this.hasBlessing('bl_clarity') ? 2 : 0)
          + (this.hasBoon('boon_sheet') ? 2 : 0);
        this.addRes({ magic: magicGain });
        // Calm or stir Wardragon Hum slightly
        const wdDelta = 3 - (this.hasBuilt('beacon') ? 2 : 0) - (this.hasBlessing('bl_clarity') ? 2 : 0) - (this.hasBoon('boon_door') ? 3 : 0);
        this.addRes({ wardragon: wdDelta });
        summary.push(`DEAD-AIR SACRED TIME arrives: +${magicGain} Signal Magic gathered from beacons and shrines.`);
      } else {
        s.actionsLeft = s.maxActions;
      }

      s.lastSeasonSummary = { from: fromSeasonName, to: DATA.SEASONS[s.season].name, lines: summary };
      this._checkCollapse();
      return { ok: true, seasonSummary: summary, deadAir: s.season === 4 };
    }

    confirmDeadAir(alloc) {
      const s = this.state;
      if (s.season !== 4) return { ok: false, msg: 'Not currently in Dead-Air Season.' };
      const keys = ['harvest', 'herds', 'war', 'diplomacy', 'trade', 'craft', 'heroquest', 'mysteries'];
      const clean = {};
      let spent = 0;
      keys.forEach(k => {
        const v = clamp(Math.round(Number(alloc[k]) || 0), 0, 5);
        clean[k] = v;
        spent += v;
      });
      if (spent > s.magic) return { ok: false, msg: `Cannot allocate ${spent} Signal Magic (pool is ${s.magic}).` };

      s.magic -= spent;
      s.magicAlloc = clean;
      s.pendingDeadAir = false;

      // Annual Population Growth, Aging & Omen
      const growthRate = 0.035 + (s.clanMood >= 60 ? 0.02 : 0) + (this.hasBuilt('mendwell') ? 0.025 : 0) + (this.hasBoon('boon_cathedral') ? 0.03 : 0);
      const births = s.food > 80 ? Math.max(4, Math.round(s.people * growthRate)) : 0;
      this.addRes({ people: births, fame: s.tribe.formed ? 4 : 1 });

      // The Pass does not stand still: rivals grow, wariness and warmth both fade, and old triumphs stop cheering anyone
      Object.values(s.neighbors).forEach(n => {
        const base = DATA.NEIGHBORS.find(x => x.id === n.id);
        n.strength = Math.min(foeStart(base.strength) * 2, n.strength + Math.round(foeStart(base.strength) * BAL.foeGrowth));
        n.guard = Math.max(0, (n.guard || 0) - 0.2);
        if (!n.inTribe && !this.hasBlessing('bl_law')) n.mood += Math.round((base.mood - n.mood) * 0.08);
      });
      s.clanMood = Math.round(s.clanMood + (50 - s.clanMood) * 0.15);

      // Age advisers gently & check Mysteries magic bonus
      Object.values(s.nobles).forEach(n => { if (!n.dead) n.age++; });
      if (clean.mysteries >= 2 && this.rand() < 0.65) {
        this.unlockNextUnknownMyth();
      }
      if (clean.diplomacy >= 2) {
        Object.keys(s.neighbors).forEach(nid => this.addNeighborMood(nid, 3));
      }

      // Advance to Year N+1, Static Season
      s.year++;
      s.season = 0;
      s.actionsLeft = s.maxActions;
      s.seasonEventDone = false;

      // Generate Dead-Air Omen text
      const omens = [
        'A turquoise comet crosses Pilgrim\'s Stair — the Signal burns clear over open roads.',
        'The Titan Ribs hummed a calm 440-cycle chord at midnight — harvest prospects look bright.',
        'Iron sparks drifted down from the northern Trench — guard your pastures and watch the borders.',
        'Luminous sheet-spirits danced above the Antenna Fields — a propitious year to walk a Before-Time Myth.'
      ];
      const omen = s.wardragon >= 55
        ? 'WARNING OMEN: Crimson heat pulses beneath the Wardragon Trench! Calm the Pass through Signal Magic, Heroquests, or Unity before old feuds awaken the War!'
        : omens[(s.year + spent) % omens.length];

      s.yearOmen = omen;
      s.lastSeasonSummary = {
        from: `Dead-Air (Year ${s.year - 1})`,
        to: `Static Season (Year ${s.year})`,
        lines: [
          births ? `New Year Dawn: +${births} folk born across the Hold.` : 'Lean winter: no net population gain this Dead-Air.',
          `Signal Magic allocated: ${spent} spent, ${s.magic} held in reserve.`,
          `OMEN: ${omen}`
        ]
      };
      this.logSaga(`Year ${s.year} dawns (${births ? `+${births} folk born` : 'lean winter'}). Dead-Air Omen: ${omen}`, 'major');
      this._checkCollapse();
      return { ok: true, year: s.year, births, omen };
    }

    _checkCollapse() {
      const s = this.state;
      if (s.ending) return;
      if (s.people < 70 || (s.clanMood <= 0 && s.food <= 0)) {
        this.triggerEnding('fall');
      }
    }

    // ---- Serialization ----
    serialize() { return JSON.stringify(this.state); }
    deserialize(json) {
      const parsed = typeof json === 'string' ? JSON.parse(json) : json;
      if (!parsed || !parsed.clanName || !parsed.ring) throw new Error('Invalid KDP save payload');
      if (parsed.version < 2) { // sagas begun under the gentler rules: rivals take up their new strength
        Object.values(parsed.neighbors).forEach(n => { n.strength = foeStart(n.strength); n.guard = 0; });
        parsed.version = 2;
      }
      this.state = parsed;
      return this.state;
    }
  }

  const KDP_SIM = { KdpSim, moodLabel, clanMoodLabel };
  if (typeof module !== 'undefined' && module.exports) module.exports = KDP_SIM;
  root.KDP_SIM = KDP_SIM;
})(typeof window !== 'undefined' ? window : globalThis);
