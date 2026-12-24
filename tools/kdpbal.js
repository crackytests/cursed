// KING OF WARDRAGON PASS: difficulty check. Three kinds of player each rule many clans; prints how often they lose things.
// usage: node tools/kdpbal.js [runs=300] [years=15] [check=1: exit 1 if the game has drifted too easy or too cruel]
'use strict';
const { KdpSim } = require('../kdp/kdpsim.js'), MYTH = require('../kdp/kdpmyth.js'), DATA = require('../kdp/kdpdata.js');
const arg = Object.fromEntries(process.argv.slice(2).map(s => s.split('='))), RUNS = +(arg.runs || 300), YEARS = +(arg.years || 15);
const PRE = ['preset_signal', 'preset_iron', 'preset_myth'];
function play(kind, seed) {
  const sim = new KdpSim(seed * 7919 + 13); sim.startFromPreset(PRE[seed % 3]); const s = sim.state, R = () => sim.rand(), any = a => a[Math.floor(R() * a.length)], good = kind === 'skilled';
  const o = { raids: 0, raidWin: 0, hq: 0, hqWin: 0, hungry: 0, broke: 0, seasons: 0, raided: 0, held: 0, end: null, year: 0, famine: 0 };
  const ready = () => sim.lancersReady ? sim.lancersReady() : s.lancers;
  const raid = () => { const T = Object.values(s.neighbors).filter(n => !n.inTribe && (kind === 'random' || n.mood < 25)); if (!T.length) return false;
    const t = good ? T.sort((a, b) => a.strength - b.strength)[0] : any(T), L = Math.round(ready() * .7), F = Math.floor(s.people * .2); // what the raid screen suggests
    const cfg = { targetId: t.id, kind: good ? 'cattle' : any(['cattle', 'skirmish', 'battle']), lancers: L, foot: F, commanderId: sim.ringLeaderFor('war').id, magic: good ? Math.min(2, s.magic) : 0, maneuver: good ? 'ambush' : any(['charge', 'ambush', 'maneuver']), objective: any(['steeds', 'goods']) };
    if (good && sim.raidOdds) { const q = sim.raidOdds(cfg); if (q.ours < q.theirs * 1.05) return false; }
    const r = sim.launchRaid(cfg); if (r.ok) { o.raids++; if (r.report.win) o.raidWin++; } return r.ok; };
  const quest = () => { if (s.lastHqYear === s.year) return false; const m = s.knownMyths.map(k => MYTH.HEROQUESTS[k]).find(m => !s.heroquestsDone.includes(m.id)), H = Object.values(s.nobles).filter(n => !n.dead && !n.wounded); if (!m || !H.length) return false;
    const fit = n => n.stats[m.primarySkill] * 2 + n.stats[m.secondarySkill] + (n.patron === m.cult ? 1.5 : 0), h = kind === 'random' ? any(H) : H.sort((a, b) => fit(b) - fit(a))[0];
    if (!sim.startHeroquest(m.id, h.id, Math.min(good ? 4 : 2, s.magic)).ok) return false; o.hq++;
    while (!s.activeHQ.finished) { const C = m.stations[s.activeHQ.stationIdx].choices; sim.resolveHeroquestChoice(good ? C.findIndex(c => c.style === 'myth') : kind === 'casual' && R() < .5 ? C.findIndex(c => c.style === 'myth') : Math.floor(R() * C.length)); sim.advanceHeroquest(); }
    if (s.activeHQ.won) o.hqWin++; sim.closeHeroquest(); return true; };
  const build = () => { const st = (good ? ['hydro', 'palisade', 'archive', 'kiln', 'mendwell'] : Object.keys(s.structures)).map(k => s.structures[k]).find(x => !x.built); return st ? sim.buildStructure(st.id).ok : false; };
  const gift = () => { const n = Object.values(s.neighbors).filter(n => !n.inTribe && n.mood < 42).sort((a, b) => b.mood - a.mood)[0]; return n && s.goods >= 25 ? sim.sendEnvoy(n.id, 'gift', 25).ok : false; };
  const van = () => sim.sendEnvoy(any(Object.values(s.neighbors).filter(n => n.mood > -20).concat(s.neighbors.roost)).id, 'caravan').ok;
  const shrine = () => { const c = Object.keys(DATA.CULTS).find(k => !s.shrines[k].level); return c ? sim.buildShrine(c).ok : false; };
  const tribe = () => { const k = sim.getKingshipStatus(); if (k.canClaimCrown) return sim.claimCrown().ok; if (k.canFormTribe) return sim.callTribalMoot().ok; const n = s.tribe.formed && Object.values(s.neighbors).find(n => !n.inTribe && n.mood >= 40); return n ? sim.inviteToTribe(n.id).ok : false; };
  const train = () => s.lancers < 50 ? sim.trainLancers(5).ok : false, explore = () => { const x = Object.values(s.sites).find(x => x.status !== 'surveyed'); return x ? sim.exploreSite(x.id, sim.ringLeaderFor('lore').id).ok : false; };
  while (!s.ending && s.year <= YEARS) {
    s.lastReport = null; const all = [raid, raid, quest, build, gift, van, shrine, tribe, train, explore];
    if (s.season === 4) { const a = {}; let left = Math.max(0, s.magic - (good ? 4 : 0)); for (const k of good ? ['harvest', 'diplomacy', 'heroquest', 'harvest', 'craft'] : ['harvest', 'herds', 'war', 'diplomacy', 'trade', 'craft']) if (left > 0) { a[k] = (a[k] || 0) + 1; left--; } sim.confirmDeadAir(a); o.year = s.year; continue; }
    if (good) { const need = s.food / s.people, f = need < .5 ? 65 : need < .9 ? 55 : 42; sim.setWorkAllocation({ food: f, goods: 70 - Math.min(50, f), patrol: 18, build: 5 }, 'food'); }
    for (let i = 0; i < 12 && s.actionsLeft > 0 && !s.ending; i++) { const pick = !good ? any(all) : tribe() ? null : quest() ? null : s.goods < 30 ? (i % 2 ? raid : van) : any([build, shrine, gift, gift, raid, explore, train]); if (pick) pick(); s.lastReport = null; }
    if (s.ending) break; let r = sim.endSeason();
    if (r.eventTriggered) { const C = s.activeEvent.choices.filter(c => sim.canAfford(c.cost).ok), ex = s.activeEvent.advice[s.activeEvent.expertId], c = good && ex && C.find(c => c.idx === ex.recommendIdx) || any(C); sim.resolveEventChoice(c.idx); sim.closeEvent(); if (s.ending) break; r = sim.endSeason(); }
    const t = (r.seasonSummary || []).join(' '); o.seasons++; if (/HUNGER/.test(t)) o.hungry++; if (s.goods < 20) o.broke++; if (/RAIDED!/.test(t)) o.raided++; if (/DEFENSE:/.test(t)) o.held++;
  }
  o.end = s.ending && s.ending.id; o.year = s.year; o.food = s.food / Math.max(1, s.people); o.goods = s.goods; o.people = s.people; o.fame = s.fame; return o;
}
const pct = (a, b) => b ? Math.round(a / b * 100) : 0, res = {};
for (const kind of ['skilled', 'casual', 'random']) { const L = Array.from({ length: RUNS }, (_, i) => play(kind, i)), sum = k => L.reduce((a, o) => a + o[k], 0), med = k => L.map(o => o[k]).sort((a, b) => a - b)[RUNS >> 1], won = L.filter(o => o.end && o.end !== 'fall'), y = won.map(o => o.year).sort((a, b) => a - b);
  res[kind] = { 'raids won %': pct(sum('raidWin'), sum('raids')), 'myths won %': pct(sum('hqWin'), sum('hq')), 'hungry seasons %': pct(sum('hungry'), sum('seasons')), 'reigns with a famine %': pct(L.filter(o => o.hungry).length, RUNS), 'seasons under 20 goods %': pct(sum('broke'), sum('seasons')), 'raids on us held %': pct(sum('held'), sum('held') + sum('raided')), 'raids on us /yr': +((sum('held') + sum('raided')) / sum('seasons') * 4).toFixed(2), 'crowned %': pct(won.length, RUNS), 'crown year (median)': y[y.length >> 1] || '-', 'fell %': pct(L.filter(o => o.end === 'fall').length, RUNS), 'end people': med('people'), 'end goods': med('goods'), 'end food per head': +med('food').toFixed(2) }; }
console.table(Object.fromEntries(Object.keys(res.skilled).map(k => [k, Object.fromEntries(Object.keys(res).map(r => [r, res[r][k]]))])));
if (arg.check) { const s = res.skilled, c = res.casual, bad = [[s['raids won %'] >= 65 && s['raids won %'] <= 92, 'skilled raids 65-92'], [c['raids won %'] >= 30 && c['raids won %'] <= 65, 'casual raids 30-65'], [s['myths won %'] >= 60 && s['myths won %'] <= 90, 'skilled myths 60-90'], [c['myths won %'] >= 25 && c['myths won %'] <= 60, 'casual myths 25-60'], [c['reigns with a famine %'] >= 40, 'casual meets famine'], [s['crowned %'] >= 50, 'skilled can still win'], [s['fell %'] <= 15, 'skilled rarely falls'], [res.random['fell %'] + 0 >= 20, 'careless rule fails']].filter(x => !x[0]); console.log(bad.length ? 'FAIL: ' + bad.map(x => x[1]).join('; ') : 'PASS: difficulty in range'); process.exit(bad.length ? 1 : 0); }
