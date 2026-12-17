// Exercise the same dialogue callbacks, clock, population, inventory and ending hooks as the game.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert/strict');
const dir = path.join(__dirname, '../deadair'), slots = new Map();
const ctx = vm.createContext({ console, localStorage: { getItem: k => slots.get(k) ?? null, setItem: (k, v) => slots.set(k, String(v)) } });
const scripts = [...fs.readFileSync(path.join(dir, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)];
for (const [, file] of scripts) {
  if (file === 'spr/sprites.js') break;
  vm.runInContext(fs.readFileSync(path.join(dir, file), 'utf8'), ctx, { filename: file });
}
const run = js => vm.runInContext(js, ctx);
run(`
  function fresh(race = 'lindoid') {
    newGame(newCharacter({ name: 'Traveler', race, cls: CLASSES[0], attrs: Object.fromEntries(ATTRS.map(k => [k, 60])) }));
    G.p.gold = 1000; OPTS.autosave = false; EV.length = 0;
  }
  function at(day,h) { G.t = day * MIN_DAY + 60 * h; }
  function visit(town, type) {
    const c = capitalOf(town), b = genTown(c).blds.find(b => b.type === type);
    if (!b) throw Error('Missing venue: ' + town + ' ' + type);
    enterBuilding(c.id, b.i);
  }
  function actor(role) { const e = S.ents.find(x => x.storyId === role || x.role === role); if (!e) throw Error('Missing actor ' + role + ' in ' + placeName()); return e; }
  function speak(role) { return talkTo(actor(role)); }
  function pick(d, part) { const o = d.opts.find(x => x.n.includes(part)); if (!o) throw Error('Missing ' + part + ' among ' + d.opts.map(x => x.n)); return o.f?.(); }
  function palace(id) { visit(id, 'palace'); return speak('ruler'); }
  function getBook() {
    G.mq.stage = 5; at(10, 12); palace('vegas'); enterDungeon(locBy('stockroom').id);
    const book = S.items.flatMap(p => p.items).find(it => it.n === LEDGER);
    addItem(G.p, book); onTakeQuestItem(book); return book;
  }
  function ghost() { at(11,1); enterTownAt(capitalOf('tonopah').id); storyTick(); return speak('ghost'); }
  function captions(id) { return epilogue(id).map(x => x[1]).join(' '); }
`);
function check(name, js) { assert.ok(run(js), name); console.log('OK   ' + name); }
check('sealed book inspection and private letter', `fresh(); const book = getBook(); useItem(G.p, book); pick(inspectLedger(), 'Leave'); const gp = G.p.gold;
  const first = palace('vegas'); const late = palace('vegas');
  pick(pick(late, 'off the books'), 'Take her envelope');
  const sealOk = EV.some(e => e.t === 'ledger') && !story().readLedger && G.mq.flags.vegas && G.p.gold === gp + 400 && !first.opts.some(o => o.n.includes('off the books'));
  pick(ghost(), 'envelope'); sealOk && story().letter === 'delivered' && !G.p.inv.some(i => i.n === PRIVATE_LETTER) && !ghost().opts.some(o => /envelope/.test(o.n))`);
check('all eleven Mic endings preserve the delivered confidence', `
  Object.keys(ENDINGS).length === 11 && Object.keys(ENDINGS).every(id => { ending(id); return G.micEnding === id && G.epi.some(([k,line]) => k === 'c_linda' && (id === 'ghost' ? line.includes('last bow') : id === 'g_temple' ? line.includes('Archive') : line.includes('two people'))); })`);
check('opening and warning leaves Linda unaware', `fresh(); getBook(); pick(inspectLedger(), 'Untie'); visit('goldfield','general'); pick(speak('nella'), 'what Linda owns');
  const ret = palace('vegas'); const canBargain = ret.opts.some(o => o.n.includes('release'));
  pick(ret, 'retied'); !canBargain && story().ledger === 'quiet' && captions().includes('hummed privately') && !palace('vegas').opts.some(o => o.n.includes('off the books'))`);
check('bargain, bring carbon, save and load', `fresh(); getBook(); pick(inspectLedger(), 'Untie'); pick(palace('vegas'), 'release'); visit('goldfield','general');
  pick(speak('nella'), 'carbon'); saveGame('branch'); loadGame('branch'); story().carbonGiven && captions().includes('own signature') && !speak('nella').opts.some(o => o.n.includes('carbon'))`);
check('a retied ledger can remain a secret', `fresh(); getBook(); pick(inspectLedger(), 'Untie'); pick(palace('vegas'), 'retied'); captions().includes('claim on Nella') && !story().warned`);
check('every ancestry can claim, deny and revise; the Countess hears your own words', `RACES.every(r => {
  fresh(r.id); at(10,12); const c = W.locs.find(l => l.odd === 'caterpillar'); enterTownAt(c.id); spawnTownsfolk();
  let cat = actor('caterpillar'); pick(pick(talkTo(cat), 'where you came'), ORIGINS[r.id][0]); pick(originTalk(cat), 'my business'); pick(originTalk(cat), ORIGINS[r.id][1]);
  const l = pick(palace('searchlight'), 'privately'); const heard = l.text.includes(ORIGINS[r.id][1]); pick(l,'Try an afternoon');
  return heard && captions().includes('bought a peach'); })`);
check('a Thursday performance, later invitation, actual booking and a new singer', `fresh(); at(10,18); visit('goldfield','studio');
  const empty = !S.ents.some(e => e.storyId); at(10,19); houseSchedule(); pick(speak('nella'),'Stay for a song');
  const once = !speak('nella').opts.some(o => o.n.includes('whole room')); at(10,22); houseSchedule(); const shut = !S.ents.some(e => e.storyId);
  at(17,20); houseSchedule(); pick(speak('nella'),'whole room'); visit('vegas','studio'); pick(speak('keeper'),'one set'); visit('goldfield','studio'); pick(speak('nella'),'engagement');
  houseSchedule(); const swap = !S.ents.some(e => e.storyId === 'nella') && speak('len').text.includes('octave'); visit('vegas','studio');
  const vegasSet = pick(speak('nella'),'Vegas set'); empty && once && shut && swap && vegasSet.text.includes('second row') && captions().includes('night you came') && captions().includes('both ways')`);
check('the second Thursday can change the way Nella performs', `saveGame('vegas-set'); fresh(); at(10,19); visit('goldfield','studio'); hearStudioSet(); at(17,19); houseSchedule();
  pick(speak('nella'), 'finish it yourself'); const solo = pick(speak('nella'),'Stay for a song'); const personal = captions().includes('afraid to hold');
  loadGame('vegas-set'); solo.text.includes('holds the note') && personal`);
check('a dead regular stays absent after waiting and reload', `at(18,19); visit('vegas','studio'); killEnt(actor('nella')); houseSchedule(); saveGame('fallen'); loadGame('fallen');
  !S.ents.some(e => e.storyId === 'nella') && captions().includes('Nella’s height') && !captions().includes('printed Nella')`);
check('radio depends on frequency, place, hour, and a surviving witness', `fresh(); at(12,12); enterTownAt(locBy('facility').id); const day = listenRadio(810);
  at(13,1); enterTownAt(capitalOf('vegas').id); const far = listenRadio(810); enterTownAt(locBy('facility').id); const hiss = listenRadio(800); listenRadio(810); answerRadio(); 
  const pending = captions().includes('yet to receive'); saveGame('names'); loadGame('names'); at(13,9); visit('goldfield','tavern'); pick(speak('len'), 'three names');
  houseSchedule(); const face = speak('ruth'); ending('self'); G.ended = null;
  !day.roll && !far.roll && !hiss.roll && pending && face.text.includes('knew the voice') && radioSignal(660).channel === 'Dead air' && captions('self').includes('paper copy')`);
check('hearing the roll alone cannot invent a rescue or a voice recognition', `fresh(); at(13,1); enterTownAt(locBy('facility').id); listenRadio(810);
  at(13,9); visit('goldfield','tavern'); const unheard = !S.ents.some(e => e.storyId === 'ruth'); pick(speak('len'),'three names'); houseSchedule();
  unheard && !story().answeredRadio && speak('ruth').text.includes('those names looks like')`);
check('all Earl resolutions persist through real reunions and endings', `['talked','bought','scared','spared','robbed','killed'].every(how => {
  fresh(); at(12,12); visit('tonopah','bouncers'); const o = S.o, B = S.B; G.p.guilds.bouncers = {rank:1,rep:10};
  const q = gsAccept('bouncers',0,o,B); enterDungeon(q.dun); const boss = S.ents.find(e => e.boss === EARL);
  if (how === 'killed') killEnt(boss); else resolveBoss(boss,how); gsFinish('bouncers',q); at(15,12); visit('tonopah','tavern');
  if (how === 'killed') return !S.ents.some(e => e.who === EARL) && epilogue().some(([k]) => k === 'ep_earl_k');
  const e = actor('returned'), f = EARL_FATES[how], d = talkTo(e); if (d.text !== f.reunion) return false; pick(d,f.act); const gold = G.p.gold;
  if (talkTo(e).opts.some(a => a.n === f.act) || G.p.gold !== gold) return false;
  if (f.hall) { visit('tonopah','bouncers'); pick(speak('keeper'),'about Earl'); if (speak('keeper').opts.some(o => o.n.includes('about Earl'))) return false; }
  return epilogue().filter(([k]) => k.startsWith('ep_earl')).length === 1 && captions().includes(f.epi) && deedLine(lastDeed(EARL)) === f.rumor;
})`);
check('old saves and untouched subplots produce no invented personal history', `fresh(); delete G.stories; delete G.micEnding; G.mq.flags.vegas = 1;
  saveGame('old'); loadGame('old'); !epilogue().length && !palace('vegas').opts.some(o => o.n.includes('books'))`);
check('an undelivered letter remains undelivered in the saved ending', `fresh(); getBook(); palace('vegas'); pick(pick(palace('vegas'), 'off the books'), 'Take her envelope');
  ending('ghost'); const snapshot = JSON.stringify(G.epi); saveGame('curtain'); EV.length = 0; loadGame('curtain');
  const intact = JSON.stringify(G.epi) === snapshot && G.epi.some(x => x[1].includes('blank where a delivery signature')) && EV.some(e => e.t === 'ending' && e.id === 'ghost');
  G.ended = null; G.mq.stage = 8; pick(palace('vegas'), 'undelivered envelope');
  intact && !G.p.inv.some(it => it.n === PRIVATE_LETTER) && story().letter === 'returned' && JSON.stringify(G.epi) === snapshot`);
check('a late death supersedes Earl’s earlier reunion', `fresh(); at(3,12); visit('tonopah','bouncers'); G.p.guilds.bouncers = {rank:1, rep:10};
  const job = gsAccept('bouncers',0,S.o,S.B); enterDungeon(job.dun); resolveBoss(S.ents.find(e => e.boss === EARL),'robbed'); gsFinish('bouncers',job);
  at(6,12); visit('tonopah','tavern'); const returned = actor('returned'); killEnt(returned); visit('tonopah','tavern');
  !S.ents.some(e => e.who === EARL) && epilogue().filter(x => x[0].startsWith('ep_earl')).every(x => x[0] === 'ep_earl_k') && deedLine(lastDeed(EARL)) === NAMED[EARL].rumorKilled`);
check('the tavern keeper can act if the shift-board witness dies', `fresh(); at(13,1); enterTownAt(locBy('facility').id); listenRadio(810);
  at(13,9); visit('goldfield','tavern'); killEnt(actor('len')); const keeper = speak('keeper'); pick(keeper,'west-cage list');
  houseSchedule(); const home = !!actor('ruth'); killEnt(actor('ruth')); saveGame('witnesses'); loadGame('witnesses');
  home && !S.ents.some(e => e.storyId === 'ruth' || e.storyId === 'len') && captions().includes('small cross') && captions().includes('tavern keeper kept')`);
check('eleven postgame dials and the archived midnight gap', `fresh(); at(12,12); enterTownAt(capitalOf('goldfield').id);
  const formats = Object.keys(ENDINGS).map(id => { ending(id); G.ended = null; return radioSignal(660).text; });
  G.micEnding = 'g_temple'; at(13,0); const gap = radioSignal(660).channel; at(13,10); const tape = radioSignal(810);
  new Set(formats).size === 11 && gap === 'Midnight gap' && tape.channel === 'Archive playback' && !tape.roll`);
check('old completed saves recover the Mic outcome from their journal', `fresh(); ending('self'); G.ended = null; G.mq.stage = 8; delete G.micEnding; delete G.stories;
  saveGame('legacyafter'); loadGame('legacyafter'); G.micEnding === 'self' && radioSignal(660).channel === 'Dead air'`);
check('Searchlight remembers advice separately from a revised origin', `fresh(); at(10,12);
  const cater = W.locs.find(l => l.odd === 'caterpillar'); enterTownAt(cater.id); spawnTownsfolk(); pick(talkTo(actor('caterpillar')), 'normal human');
  pick(pick(palace('searchlight'),'privately'),'Stay if'); deed('court','searchlight',null,{flags:{}});
  enterTownAt(cater.id); spawnTownsfolk(); pick(originTalk(actor('caterpillar')),ORIGINS.lindoid[1]); const panels = epilogue();
  panels.filter(x => ['c_lindalite','ep_searchlight'].includes(x[0])).length === 1 && panels.some(x => x[1].includes('employee photograph') && x[1].includes('kept the advice'))`);
console.log('ALL OK');
