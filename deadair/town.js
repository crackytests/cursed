'use strict';
// ===== DEAD AIR: talking, shops, guild services. Returns dialog objects {title, text, opts:[{n,f}]} that ui.js draws =====
const RUMORS = [
  'They say the Regent in Tonopah is a backup of somebody. Runs the place better than the original did, I hear.',
  'My cousin swears the Queen in Vegas keeps a store open every hour of every day, including hours that don\'t exist.',
  'Don\'t go near Rhyolite after dark. Or before dark.',
  'King Dyslexio wrote a book. Every copy\'s different and every copy\'s right, apparently.',
  'A green fella came through last week, said he was a normal human. Nice manners. Big head.',
  'Pilot X told my sister what she was getting for her birthday, then said "no spoilers." She hasn\'t spoken to him since.',
  'Rats in the cellars carry Static Fever. The Temple will cure it, for a price.',
  'The Studio Guild will teach you to throw lightning, if you\'ve got the coin.',
  'Bouncers\' Union is hiring. They\'re always hiring. Makes you wonder.',
  'The broadcast out of Tonopah cuts out at midnight. Every night. Dead air.',
  'I heard a laugh track out in the sage last night. Nobody was laughing.',
  'They say there\'s a ship in Pyramid Lake. A ship! In the desert!',
  'Haven\'t seen the Empress in years. Her letters still come, though. Always know exactly what you were up to.',
  'Men in white suits were asking about a parcel. I didn\'t tell them anything. I didn\'t know anything.',
  'If you\'re going to rob a house, don\'t. But if you do, do it at night, and don\'t tell me.',
  'Buy a horse. Walking across the Basin takes weeks. I did it once. I\'m still tired.',
  'The Night Shift runs out of a laundromat. Only open at night. Nobody does laundry there.',
  'Gold weighs more than you\'d think. Four hundred coins to the kilo. Use the bank.',
  'There\'s a caterpillar on a mushroom out past Tonopah. Smokes like a chimney. Answers every question with a question.',
  'They say there\'s a diner south of Goldfield where it\'s always teatime. Nobody\'s ever seen the check.',
  'Saw a coyote grinning at me last night. Then I saw just the grin.',
  'The playing cards out on the playa? Don\'t pick them up. They count.',
  'Drive US-95 long enough and the white line starts telling you jokes.',
  'Vegas is all neon and no clocks. The Queen likes it that way. Time\'s bad for business.',
  'My grandpa swore the moon out here has a face. Grandpa also swore a lot of things.',
  'You ever notice there\'s no road out of the Basin? Just roads to more Basin.',
];
const MQ_RUMORS = { 1: 'The Regent at Tonopah has been asking for an agent from the Empress. You look like the type.', 2: 'If you want to see the Tonopah ghost, you have to be in the streets between midnight and three.', 3: 'White suits came through heading south, toward Goldfield. Carrying something small and very carefully.', 4: 'The ghost only comes out after midnight. Everybody knows that.', 5: 'Three crowns, three keys to Rhyolite. Linda, Dyslexio, and that masked fellow at Charleston.', 6: 'The ground near Rhyolite has been humming. My dog won\'t stop howling at it.', 7: 'Whoever has the Mic has the Basin. Or the Basin has them.' };
const TONES = ['polite', 'normal', 'blunt'];
let TONE = 'normal';
// which subject each rumour above belongs to, in order: people only pass on what they would actually know
const RUMOR_TOPIC = ['crown', 'town', 'odd', 'crown', 'odd', 'crown', 'under', 'town', 'town', 'old', 'odd', 'odd', 'crown', 'road', 'town', 'road', 'town', 'town', 'odd', 'road', 'odd', 'odd', 'road', 'crown', 'old', 'road'];
function compass(dx, dz) { const a = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360; return ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round(a / 45) % 8]; }
function reaction(e) {
  const p = G.p, reg = W.locs[G.where.loc] ? W.locs[G.where.loc].reg : regionAt(S.player.x, S.player.z);
  const sk = TONE === 'polite' ? 'etiquette' : TONE === 'blunt' ? 'streetwise' : null;
  if (sk) useSkill(sk, .5);
  const v = 48 + (p.rep[reg] || 0) * 2 + (attr(p, 'per') - 50) / 2 + (sk ? skill(p, sk) / 2 : (skill(p, 'etiquette') + skill(p, 'streetwise')) / 6) - (p.crime[reg] || 0) * 3 + (e.look % 20) - 10 + toneFit(e, TONE) * 30;
  return Math.random() * 100 < v;
}
const pickLine = (L, e) => L[(e.look + Math.floor(Math.random() * 97)) % L.length];
// a refusal in their own voice; if it was your tone that did it, they say so
function busy(e) { const P = persona(e); if (!P) return ['I don\'t have time for this.', 'Ask someone else.', 'Do I know you?', 'Not now.', 'Hmph.'][Math.floor(Math.random() * 5)]; return pickLine(toneFit(e, TONE) < 0 ? P.A.rude : P.A.no, e); }
// an answer in their own voice: warmer if you spoke to them the way they like
// the 'right tone' phrase shows once per conversation (e.warmed is cleared when a conversation starts, in ui.js)
function says(e, text) { const P = persona(e); if (!P || toneFit(e, TONE) <= 0 || e.warmed) return text; e.warmed = 1; return P.A.warm + text; }
function dunno(e) { const P = persona(e); return P ? pickLine(P.A.dunno, e) : 'I wouldn\'t know.'; }
function hereLoc() { return G.where.k === 'ext' ? townHere() : W.locs[G.where.loc]; }

function talkTo(e) {
  if (e.storyId) return localTalk(e);
  const portrait = e;
  if (e.role === 'engine') { const d = engineTalk(); return { title: 'The Engine', who: e, text: d.text, opts: d.opts }; }
  if (e.role === 'ghost' || e.role === 'ruler') {
    const d = mqTalk(e); if (!d) return nobleTalk(e);
    // the story rulers still pay out on any crown work you finished for them
    let rep = []; if (e.role === 'ruler') { const o = hereLoc(); rep = questReport(o, genTown(o).blds.findIndex(b => b.type === 'palace')); }
    return correspondenceTalk(e, { ...d, title: e.n, who: e, text: (rep.length ? rep.join('\n') + '\n\n' : '') + d.text, opts: d.opts || [{ n: 'Goodbye', f: null }] });
  }
  if (e.role === 'caterpillar') return caterpillarTalk(e);
  if (e.role === 'hatter' || e.role === 'waitress') return dinerTalk(e);
  if (e.role === 'captive') {
    const q = G.quests.find(q => q.id === e.qid);
    const earlWarning = e.n === 'Gus the Doorman' && lastDeed(EARL)?.k === 'robbed' ? ' “Earl told me about his pockets. I’ll walk out behind you, thanks.”' : '';
    return { title: e.n, who: e, text: q.line ? q.line + earlWarning : 'You came! I thought nobody was coming. I can find my own way out from here — just tell them I\'m alive.', opts: [{ n: 'Go. Get out of here.', f: () => { q.rescued = 1; S.ents.splice(S.ents.indexOf(e), 1); journal(`Freed ${e.n}. Back to ${q.giver.n} at ${q.giver.bn}, ${W.locs[q.giver.loc].n}.`); msg(`${e.n} slips away toward the exit.`); return null; } }] };
  }
  if (e.role === 'recipient') {
    const q = G.quests.find(q => q.id === e.qid), it = G.p.inv.find(i => i.qid === q.id);
    if (!it) return { title: e.n, who: e, text: 'You were supposed to bring me something. Where is it?' };
    return { title: e.n, who: e, text: `Ah, from ${q.giver.n}? About time.`, opts: [{ n: 'Hand over the parcel', f: () => { removeItem(G.p, it); q.state = 'done'; G.p.gold += q.reward; if (q.src && G.p.guilds[q.src]) G.p.guilds[q.src].rep += 5; journal(`DONE: ${q.title}. Paid ${q.reward} gold.`); ev({ t: 'sfx', s: 'gold' }); S.ents.splice(S.ents.indexOf(e), 1); return { title: e.n, who: e, text: `Here — ${q.reward} gold, as agreed. Now forget my face.` }; } }] };
  }
  if (e.role === 'guard') { const reg = hereLoc() ? hereLoc().reg : 0; return { title: e.n, who: e, text: (G.p.crime[reg] || 0) > 0 ? 'You! Halt in the name of the crown!' : ['Move along.', 'Keep the peace, citizen.', 'Nothing to see here.', 'Watch yourself after dark. Things come in off the flats.'][e.look % 4] }; }
  if (S.kind === 'int' && ['keeper', 'trainer', 'member'].includes(e.role)) return serviceTalk(e);
  return commonTalk(e);
}

// ---------- DF-style small talk: who they are decides what they know and how they like to be asked ----------
function commonTalk(e) {
  const P = persona(e), d = { title: e.n, who: e, sub: P ? P.A.n : '', text: P ? P.greet : ['Yes?', 'What do you want?', 'Can I help you?', 'Hello there.', 'Mm?'][e.look % 5], tone: 1, opts: [] };
  if (P) d.opts.push({ n: 'Who are you?', f: () => ({ ...d, text: reaction(e) ? says(e, `${e.n}. ${P.job[0].toUpperCase() + P.job.slice(1)}. ${P.quirk}\n\n(Knows about: ${P.A.knows.map(k => TOPICS[k].ask).join(', ')}.)`) : busy(e) }) });
  d.opts.push({ n: 'Ask about...', f: () => askTopic(e) });
  d.opts.push({ n: 'Where is... (a building)', f: () => whereBuilding(e) });
  d.opts.push({ n: 'Where is... (a place)', f: () => wherePlace(e) });
  d.opts.push({ n: 'Any news?', f: () => ({ ...d, text: reaction(e) ? says(e, rumor(e)) : busy(e) }) });
  d.opts.push({ n: 'Any work?', f: () => commonerWork(e, d) });
  d.opts.push({ n: 'Goodbye', f: null });
  return d;
}
// the two story subjects are told differently by people who know different things
const MQ_TAKES = {
  ghost: { old: 'The court magician. Went out with the First Broadcast, they say, and won\'t lie down. Comes out after midnight in Tonopah. Harmless. Loud, but harmless.', odd: 'Seen him. Sheet over his head like a kid\'s costume, only the kid is a hundred years old. Asks everybody about a tape.', town: 'After midnight in Tonopah the tavern empties out onto the street to watch him. Good for business. He never buys a drink.', crown: 'The Regent won\'t talk about him. The Regent won\'t talk about anything from before he was copied.' },
  mic: { old: 'The Mic of Rhyolite. Every broadcast ever made goes through it. Whoever holds it gets the last word. That\'s the idea, anyway.', under: 'Rhyolite Deep. Something big is sleeping down there and the Mic is right beside it. The rock hums. Don\'t whistle.', crown: 'Every crown in the Basin wants that Mic. The Queen wants to sell it, the King wants to read it, the masked man already knows who gets it.', road: 'Rhyolite\'s south of Goldfield, off 95. Nobody goes. The road\'s fine. It\'s the arriving.' },
};
function askTopic(e) {
  const P = persona(e), d = { title: e.n, who: e, sub: P ? P.A.n : '', text: 'About what?', tone: 1, opts: [] }, back = { n: 'Back', f: () => askTopic(e) };
  const answer = (know, text) => () => ({ ...d, text: !know ? dunno(e) : reaction(e) ? says(e, text()) : busy(e), opts: [back] });
  for (const k in TOPICS) d.opts.push({ n: TOPICS[k].ask[0].toUpperCase() + TOPICS[k].ask.slice(1), f: answer(knowsTopic(e, k), () => { const F = TOPICS[k].facts; return F[(e.look + Math.floor(G.t / 60)) % F.length]; }) });
  const take = T => (P ? P.A.knows : Object.keys(T)).map(k => T[k]).find(Boolean);
  if (G.mq.stage >= 2) d.opts.push({ n: 'The haunting in Tonopah', f: answer(!!take(MQ_TAKES.ghost), () => take(MQ_TAKES.ghost)) });
  if (G.mq.stage >= 5) d.opts.push({ n: 'The Mic of Rhyolite', f: answer(!!take(MQ_TAKES.mic), () => take(MQ_TAKES.mic)) });
  d.opts.push({ n: 'Back', f: () => talkTo(e) });
  return d;
}
function rumor(e) {
  const P = persona(e), ok = RUMORS.filter((_, i) => !P || P.A.knows.includes(RUMOR_TOPIC[i])), r = Math.random();
  if (r < .3 && MQ_RUMORS[G.mq.stage]) return MQ_RUMORS[G.mq.stage];
  if (r < .4 && isMonday()) return 'Cattish folk at the tavern are in a foul mood. Must be Monday.';
  return ok.length ? ok[(e.look + Math.floor(G.t / 60)) % ok.length] : dunno(e);
}
function whereBuilding(e) {
  const o = hereLoc(), P = persona(e), d = { title: e.n, who: e, text: 'Where to?', tone: 1, opts: [] };
  if (!o || o.kind === 'dungeon') return { ...d, text: 'Around here? There\'s nothing around here.' };
  const T = genTown(o), types = [...new Set(T.blds.map(B => B.type))].filter(t => t !== 'house');
  for (const t of types) d.opts.push({ n: BUILDINGS[t].n, f: () => {
    const back = [{ n: 'Back', f: () => whereBuilding(e) }];
    if (P && !P.A.blds.includes(t)) return { ...d, text: dunno(e), opts: back }; // not a place this sort of person goes
    if (!reaction(e)) return { ...d, text: busy(e), opts: back };
    const from = G.where.k === 'ext' ? S.player : { x: T.blds[G.where.b].dx, z: T.blds[G.where.b].dz };
    const B = T.blds.filter(b => b.type === t).sort((a, b) => Math.hypot(a.x - from.x, a.z - from.z) - Math.hypot(b.x - from.x, b.z - from.z))[0];
    G.marker = { x: B.dx, z: B.dz, loc: o.id, label: B.n };
    const dist = Math.round(Math.hypot(B.x - from.x, B.z - from.z));
    return { ...d, text: says(e, dist < 15 ? `${B.n}? You're practically standing in it.` : `${B.n}. About ${dist} paces ${compass(B.x - from.x, B.z - from.z)} of here.${OPTS.questMarkers ? ' (Marked on your map.)' : ''}`), opts: back };
  } });
  d.opts.push({ n: 'Back', f: () => talkTo(e) });
  return d;
}
function wherePlace(e) {
  const o = hereLoc(), P = persona(e), d = { title: e.n, who: e, text: 'Where to?', tone: 1, opts: [] }, reg = o ? o.reg : regionAt(S.player.x, S.player.z);
  const list = W.byReg[reg].map(i => W.locs[i]).filter(l => !isKnown(l)).slice(0, 8);
  if (!list.length) return { ...d, text: 'You know this country as well as I do.', opts: [{ n: 'Back', f: () => talkTo(e) }] };
  for (const l of list) d.opts.push({ n: l.n, f: () => {
    const back = [{ n: 'Back', f: () => wherePlace(e) }];
    if (P && l.kind === 'dungeon' && !P.A.sites.includes(l.theme)) return { ...d, text: dunno(e), opts: back }; // town folk don't know where the bad holes are
    if (!reaction(e)) return { ...d, text: busy(e), opts: back };
    discover(l.id); const from = o || { cx: S.player.x / CELL, cy: S.player.z / CELL };
    return { ...d, text: says(e, `${l.n}? That's ${l.kind === 'dungeon' ? 'a bad place' : 'a ' + l.kind} out ${compass(l.cx - from.cx, l.cy - from.cy)} of here. ${l.kind === 'dungeon' ? 'Don\'t say I didn\'t warn you.' : ''} (Added to your travel map.)`), opts: back };
  } });
  d.opts.push({ n: 'Back', f: () => talkTo(e) });
  return d;
}
function commonerWork(e, d) {
  const P = persona(e);
  if (!reaction(e)) return { ...d, text: busy(e) };
  if ((e.look + Math.floor(G.t / MIN_DAY)) % 4) return { ...d, text: P ? pickLine(P.A.no, e) : 'Work? Not from me.' };
  const o = hereLoc(); if (!o || o.kind === 'dungeon') return { ...d, text: 'Not out here.' };
  const T = genTown(o), B = T.blds.find(b => b.type === 'tavern') || T.blds[0];
  const q = genQuest('commoner', o, B.i, e.n); q.giver.n = `the keeper of ${B.n}`;
  if (G.quests.some(x => x.state === 'active' && x.title === q.title)) return { ...d, text: 'Already told you my troubles.' };
  return { ...d, text: `${P ? P.A.work : 'Well, now that you mention it... '}${q.title.toLowerCase().replace(/^./, c => c.toUpperCase())}. Report to ${B.n} when it's done; they'll pay you ${q.reward} gold. I'm good for it. They're good for it.`, opts: [{ n: 'I\'ll do it', f: () => { acceptQuest(q); return null; } }, { n: 'No thanks', f: () => talkTo(e) }] };
}
// the roadside oddities
function caterpillarTalk(e) {
  const F = G.mq.flags, d = { title: 'The Caterpillar', who: e, text: '(A large blue caterpillar in a very small cowboy hat looks down at you from the top of a mushroom. A smoke ring the shape of a question mark drifts past.)\n\n"Who... are... you?"', opts: [] };
  d.opts.push({ n: '"I\'m a normal human."', f: () => {
    if (story().origin !== 3) { story().origin = 3; journal('I told the Caterpillar I was a normal human. He remembered the way I parked.'); }
    return { ...d, text: '"Normal." (A long pull on the hookah.) "Normal is a road you only see in the rear-view mirror. You came down US-95 in a ship, little green human. I watched you park. Crooked."', opts: [{ n: 'Back', f: () => caterpillarTalk(e) }] };
  } });
  d.opts.push({ n: 'Tell him where you came from', f: () => originTalk(e) });
  d.opts.push({ n: '"What is all this?"', f: () => ({ ...d, text: '"The Basin? It is Nevada, the way Nevada sees itself when nobody is driving. The casinos dream they are palaces. The mines dream they are kingdoms. The highway dreams it is going somewhere." (Smoke.) "And you, perhaps, are dreaming all of it. Or it is dreaming you. Does it matter, if the gold still spends?"', opts: [{ n: 'Back', f: () => caterpillarTalk(e) }] }) });
  d.opts.push({ n: '"Where should I go?"', f: () => ({ ...d, text: caterpillarHint(), opts: [{ n: 'Back', f: () => caterpillarTalk(e) }] }) });
  if (!F.smokeGift) d.opts.push({ n: '"Can I try that?"', f: () => { F.smokeGift = 1; addItem(G.p, mkMisc('smoke', 3)); return { ...d, text: '"One side makes you taller..." (It hands down three hand-rolled somethings.) "...and the other side makes you see what you already saw, only more so. Desert Smoke. Do not drive."', opts: [{ n: 'Back', f: () => caterpillarTalk(e) }] }; } });
  d.opts.push({ n: 'Goodbye', f: null }); return d;
}
function caterpillarHint() {
  const st = G.mq.stage;
  return ['"Out. Out of the hole you came in. Every story starts by leaving a cave."', '"Tonopah. A face that is a copy of a face runs it. Ask him what is wrong with the night."', '"Walk the streets of Tonopah when the clocks say nothing good. Midnight. Somebody wants an audience."',
    '"Goldfield. Old Facility 12. Men in white took a tape there. Men in white take everything there."', '"Bring the tape to the man in the sheet. After midnight. He sleeps late."', '"Three crowns, three forks. The Queen of hearts and neon, the King who reads every way, the masked man who knows the ending."',
    '"Rhyolite. Go down. All the way down. Mind the man who produces."', '"Who gets the microphone? Ask the face that is asleep. Nobody ever asks the face."', '"The show is over. Or it is a rerun. I can never tell with you people."'][Math.min(st, 8)];
}
function dinerTalk(e) {
  const hat = e.role === 'hatter', d = { title: e.n, who: e, text: hat ? '"No room! No room!" (Every seat at the long table is empty.) "Sit down, sit down, it is always six o\'clock here, we never get to the dishes. Coffee? Tea? Coffee that thinks it is tea?"' : '"Hi hon, I\'m late, I\'m late, I\'m always late, it\'s six o\'clock and it\'s been six o\'clock since nineteen seventy-one. What can I get you?"', opts: [] };
  d.opts.push({ n: 'Order the special (5 gold)', f: () => { if (G.p.gold < 5) return { ...d, text: '"Nobody pays here. Everybody has to, though."', opts: [{ n: 'Back', f: () => dinerTalk(e) }] }; G.p.gold -= 5; G.p.hp = G.p.maxhp; G.p.fat = maxFat(G.p); ev({ t: 'sfx', s: 'heal' }); return { ...d, text: 'A slice of pie that tastes like every pie you ever had, and a coffee that is still hot when you finish it, and when you finish it again. You feel completely restored.', opts: [{ n: 'Back', f: () => dinerTalk(e) }] }; } });
  d.opts.push({ n: hat ? '"Why is a raven like a writing desk?"' : '"What time is it?"', f: () => ({ ...d, text: hat ? '"Because they both end up in Nevada eventually. Everything does. Have you SEEN the gift shops?"' : '"Six! It\'s always six. The clock stopped when the Broadcast started and nobody\'s had the heart to tell it."', opts: [{ n: 'Back', f: () => dinerTalk(e) }] }) });
  d.opts.push({ n: 'Any news?', f: () => ({ ...d, text: rumor(e), opts: [{ n: 'Back', f: () => dinerTalk(e) }] }) });
  d.opts.push({ n: 'Goodbye', f: null }); return d;
}
function nobleTalk(e) {
  if (typeof COURT !== 'undefined' && COURT[REGIONS[hereLoc().reg].id]) return courtTalk(e, hereLoc());
  const o = hereLoc(), d = { title: e.n, who: e, text: `You stand before ${e.n}, ruler of ${REGIONS[o.reg].title === 'Wastes' ? 'nothing in particular' : 'the ' + REGIONS[o.reg].title + ' of ' + REGIONS[o.reg].n}.`, opts: [] };
  d.opts.push({ n: 'Any news?', f: () => ({ ...d, text: rumor(e) }) });
  const rep = questReport(o, genTown(o).blds.findIndex(b => b.type === 'palace'));
  if (rep.length) d.text += '\n\n' + rep.join('\n');
  d.opts.push({ n: 'Is there work for me?', f: () => {
    if ((G.p.rep[o.reg] || 0) < -5) return { ...d, text: 'The crown does not employ criminals.' };
    const q = genQuest('noble', o, genTown(o).blds.findIndex(b => b.type === 'palace'), e.n); q.reward = Math.round(q.reward * 1.5);
    return { ...d, text: `The crown has a task. ${q.title}. Do it by ${dateStr(q.due)} and you'll have ${q.reward} gold.`, opts: [{ n: 'Accept', f: () => { acceptQuest(q); return null; } }, { n: 'Decline', f: () => nobleTalk(e) }] };
  } });
  d.opts.push({ n: 'Goodbye', f: null });
  return d;
}

// ---------- shops + services ----------
const STOCK = new Map();
function shopStock(o, B) {
  const wk = Math.floor(G.t / (MIN_DAY * 7)), key = o.id + ':' + B.i;
  if (STOCK.has(key) && STOCK.get(key).wk === wk) return STOCK.get(key).items;
  const r = makeRng(B.seed + wk), lvl = G.p.level + B.quality, mats = MATERIALS.filter(m => m.lvl <= lvl);
  const items = [], mat = () => r.pick(mats.slice(Math.max(0, mats.length - 3 - B.quality % 2))).id;
  if (B.type === 'general') { items.push(mkMisc('torch', 6), mkMisc('arrows', 80), mkMisc('ration', 8), mkMisc('potion_heal', 2), mkBook(r.pick(Object.keys(BOOKS))), mkBook(r.pick(Object.keys(BOOKS))), mkArmor('boots', 'leather'), mkArmor('cuirass', 'leather'), mkArmor('helm', 'leather')); if (o.kind !== 'village') items.push(mkMisc('horse'), mkMisc('cart')); }
  if (B.type === 'armorer') for (let i = 6 + B.quality * 2; i > 0; i--) items.push(mkArmor(r.pick(Object.keys(ARMOR)), r.pick(['leather', 'chain', 'chain', 'plate', 'plate']), mat()));
  if (B.type === 'weapons') { for (let i = 6 + B.quality * 2; i > 0; i--) items.push(mkWeapon(r.pick(Object.keys(WEAPONS)), mat())); items.push(mkMisc('arrows', 120)); }
  if (B.type === 'alchemist') items.push(mkMisc('potion_heal', 6 + B.quality), mkMisc('potion_magicka', 4 + B.quality), mkMisc('potion_fat', 5), mkMisc('potion_cure', 3));
  if (B.type === 'tavern') items.push(mkMisc('ration', 10));
  if (B.quality >= 4 && ['armorer', 'weapons', 'general'].includes(B.type)) items.push(r.chance(.5) ? mkJewel(r.pick(['ring', 'amulet']), r.pick(ENCHANTS).id) : Object.assign(mkWeapon(r.pick(Object.keys(WEAPONS)), mat()), { ench: r.pick(ENCHANTS).id }));
  // one of each: identical weapons/armour show once
  const seen = new Set(), uniq = items.filter(it => { const k = it.k + it.id + (it.kind || '') + (it.mat || '') + (it.ench || ''); if (it.k !== 'weapon' && it.k !== 'armor') return true; if (seen.has(k)) return false; seen.add(k); return true; });
  STOCK.set(key, { wk, items: uniq }); return uniq;
}
function buyPrice(it, B) { const p = G.p; return Math.max(1, Math.round(itemValue(it) * clamp(1.55 - skill(p, 'mercantile') * .004 - (attr(p, 'per') - 50) * .003, .9, 1.8) * (.8 + B.quality * .08))); }
function sellPrice(it, fence) { const p = G.p; if (it.k === 'quest' || it.k === 'letter') return 0; return Math.max(1, Math.round(itemValue(it) * (fence ? .7 : clamp(.32 + skill(p, 'mercantile') * .003 + (attr(p, 'per') - 50) * .002, .2, .75)))); }
function buyItem(o, B, it, n) {
  const stock = shopStock(o, B), unit = it.n ? buyPrice({ ...it, n: 1 }, B) : buyPrice(it, B); n = it.n ? Math.min(n || 1, it.n) : 1;
  const price = unit * n; if (G.p.gold < price) { msg('You cannot afford that.'); return false; }
  G.p.gold -= price; useSkill('mercantile', .5);
  if (it.k === 'misc' && MISC[it.id].deed) { G.p[MISC[it.id].deed] = 1; msg(`You now own a ${MISC[it.id].deed === 'horse' ? 'horse' : 'wagon'}. Travel will be faster${MISC[it.id].deed === 'cart' ? '. Outdoors or by a dungeon exit, your inventory has a WAGON section: load up to ' + WAGON_MAX + ' kg into it' : ''}.`); stock.splice(stock.indexOf(it), 1); return true; }
  if (it.n && it.n > n) { it.n -= n; addItem(G.p, { ...it, uid: ITEM_UID++, n }); } else { stock.splice(stock.indexOf(it), 1); addItem(G.p, it); }
  ev({ t: 'sfx', s: 'gold' }); return true;
}
function sellItem(o, B, it, fence) {
  const one = it.n > 1 ? { ...it, uid: ITEM_UID++, n: 1 } : it; // stacks go one at a time
  const pr = sellPrice(one, fence); if (!pr) { msg('Nobody will buy that.'); return; }
  G.p.gold += pr; if (one === it) removeItem(G.p, it); else it.n--; if (o) shopStock(o, B).push(one); useSkill('mercantile', .5); ev({ t: 'sfx', s: 'gold' });
}
function repairCost(it) { return Math.ceil((100 - it.cond) / 100 * itemValue({ ...it, cond: 100 }) * .25); }
function repairItem(it, discount) {
  const c = Math.ceil(repairCost(it) * (discount ? .5 : 1)); if (G.p.gold < c) { msg('You cannot afford the repair.'); return; }
  G.p.gold -= c; if (!OPTS.instantRepair) { const h = Math.ceil((100 - it.cond) / 25); G.t += h * 60; msg(`The repair takes ${h} hour${h > 1 ? 's' : ''}.`); }
  it.cond = 100; ev({ t: 'sfx', s: 'equip' });
}
function guildOf(B) { return Object.keys(GUILDS).find(k => GUILDS[k].bld === B.type); }
function bestReq(gid) { return Math.max(...GUILDS[gid].req.map(s => skill(G.p, s))); }
function checkPromotion(gid) {
  const m = G.p.guilds[gid]; if (!m) return null; const Gd = GUILDS[gid];
  if (m.rank < Gd.ranks.length - 1 && m.rep >= (m.rank + 1) * 10 && bestReq(gid) >= Gd.need[m.rank + 1]) { m.rank++; journal(`Promoted to ${Gd.ranks[m.rank]} of the ${Gd.n}.`); ev({ t: 'sfx', s: 'level' }); return `You have been promoted to ${Gd.ranks[m.rank]}.`; }
  return null;
}
function serviceTalk(e) {
  const o = S.o, B = S.B, type = B.type, gid = guildOf(B), mem = gid && G.p.guilds[gid], d = { title: e.n, who: e, sub: B.n, text: '', opts: [] };
  const back = () => serviceTalk(e);
  const rep = questReport(o, B.i); if (rep.length) d.text += rep.join('\n') + '\n\n';
  const promo = gid && checkPromotion(gid); if (promo) d.text += promo + '\n\n';
  d.text += { tavern: 'Welcome in. Room, drink, or trouble?', general: 'Take a look around. Everything has a price.', armorer: 'Need something between you and the world?', weapons: 'Pointy end goes in the other fellow.', alchemist: 'Remedies, tonics, effects.', bank: `Bank of the Basin. You have ${G.p.bank} gold on deposit.`, temple: 'Continuity keeps. How may the Temple help you?', palace: 'The court is in session.', house: 'What are you doing in my house?' }[type] || (gid ? `Welcome to the ${GUILDS[gid].n}.${mem ? ' Good to see you, ' + GUILDS[gid].ranks[mem.rank] + '.' : ''}` : 'Yes?');
  if (['general', 'armorer', 'weapons', 'alchemist', 'tavern'].includes(type)) { d.opts.push({ n: 'Buy', f: () => { ev({ t: 'shop', o, B, mode: 'buy' }); return null; } }); if (type !== 'tavern') d.opts.push({ n: 'Sell', f: () => { ev({ t: 'shop', o, B, mode: 'sell' }); return null; } }); }
  if (type === 'armorer' || type === 'weapons' || (gid === 'bouncers' && mem)) d.opts.push({ n: 'Repair' + (gid ? ' (member rate)' : ''), f: () => { ev({ t: 'shop', o, B, mode: 'repair', discount: !!gid }); return null; } });
  if (type === 'tavern') {
    const cost = 10 + G.p.level * 2;
    d.opts.push({ n: `Rent a room (${cost} gold)`, f: () => { if (G.p.gold < cost) return { ...d, text: 'Rooms aren\'t free, friend.', opts: [{ n: 'Back', f: back }] }; G.p.gold -= cost; G.room = { loc: o.id, b: B.i, until: G.t + MIN_DAY }; ev({ t: 'rest' }); return null; } });
    d.opts.push({ n: 'Buy a drink (2 gold)', f: () => { if (G.p.gold < 2) return { ...d, text: 'No coin, no drink.' }; G.p.gold -= 2; G.p.fat = Math.min(maxFat(G.p), G.p.fat + 15); return { ...d, text: 'You knock it back. The barkeep leans in: "' + rumor(e) + '"', opts: [{ n: 'Back', f: back }] }; } });
  }
  if (type === 'bank') {
    d.opts.push({ n: 'Deposit all gold', f: () => { G.p.bank += G.p.gold; G.p.gold = 0; ev({ t: 'sfx', s: 'gold' }); return serviceTalk(e); } });
    for (const amt of [100, 1000]) d.opts.push({ n: `Withdraw ${amt}`, f: () => { const a = Math.min(amt, G.p.bank); G.p.bank -= a; G.p.gold += a; ev({ t: 'sfx', s: 'gold' }); return serviceTalk(e); } });
    d.opts.push({ n: 'Withdraw all', f: () => { G.p.gold += G.p.bank; G.p.bank = 0; ev({ t: 'sfx', s: 'gold' }); return serviceTalk(e); } });
  }
  if (type === 'temple') {
    const free = !!mem, hc = free ? 0 : Math.ceil((G.p.maxhp - G.p.hp) * .8) + 5;
    d.opts.push({ n: `Healing (${hc ? hc + ' gold' : 'free'})`, f: () => { if (G.p.gold < hc) return { ...d, text: 'The Temple asks only a small offering. Smaller than you have, apparently.', opts: [{ n: 'Back', f: back }] }; G.p.gold -= hc; G.p.hp = G.p.maxhp; ev({ t: 'sfx', s: 'heal' }); return { ...d, text: 'Continuity restores what was. You are whole.', opts: [{ n: 'Back', f: back }] }; } });
    if (G.p.diseases.length) d.opts.push({ n: `Cure disease (${free ? 'free' : '120 gold'})`, f: () => { if (!free && G.p.gold < 120) return { ...d, text: 'You cannot afford the cure.' }; if (!free) G.p.gold -= 120; G.p.diseases = []; return { ...d, text: 'The fever leaves you.', opts: [{ n: 'Back', f: back }] }; } });
    d.opts.push({ n: 'Donate 100 gold', f: () => { if (G.p.gold < 100) return { ...d, text: 'Generous thought.' }; G.p.gold -= 100; G.p.rep[o.reg] = (G.p.rep[o.reg] || 0) + 1; if (mem) mem.rep += 1; return { ...d, text: 'Continuity remembers.', opts: [{ n: 'Back', f: back }] }; } });
  }
  if (gid) {
    if (!mem) d.opts.push({ n: `Join the ${GUILDS[gid].n}`, f: () => {
      if (bestReq(gid) < 20) return { ...d, text: `Come back when one of these is at 20: ${GUILDS[gid].req.map(s => SKILLS[s][0]).join(', ')}.`, opts: [{ n: 'Back', f: back }] };
      if (gid === 'nightshift' && G.p.rep[o.reg] > 10) return { ...d, text: 'You\'re a little too respectable for us.', opts: [{ n: 'Back', f: back }] };
      G.p.guilds[gid] = { rank: 0, rep: 0 }; journal(`Joined the ${GUILDS[gid].n} as ${GUILDS[gid].ranks[0]}.`); ev({ t: 'sfx', s: 'quest' });
      return { ...d, text: `Welcome, ${GUILDS[gid].ranks[0]}. ${GUILDS[gid].d}`, opts: [{ n: 'Back', f: back }] };
    } });
    else {
      d.opts.push({ n: 'Ask for work', f: () => {
        if (G.quests.some(q => q.state === 'active' && q.src === gid)) return { ...d, text: 'Finish the job you have first.', opts: [{ n: 'Back', f: back }] };
        const q = genQuest(gid, o, B.i, e.n);
        return { ...d, text: `${q.title}. You have until ${dateStr(q.due)}. Pays ${q.reward} gold.`, opts: [{ n: 'Accept', f: () => { acceptQuest(q); return null; } }, { n: 'Decline', f: back }] };
      } });
      d.opts.push({ n: 'Training', f: () => trainMenu(e, gid) });
      d.opts.push({ n: 'My standing', f: () => ({ ...d, text: `Rank: ${GUILDS[gid].ranks[mem.rank]}. Reputation: ${mem.rep}.${mem.rank < 5 ? ` Next rank needs reputation ${(mem.rank + 1) * 10} and one of ${GUILDS[gid].req.map(s => SKILLS[s][0]).join(', ')} at ${GUILDS[gid].need[mem.rank + 1]}.` : ''}`, opts: [{ n: 'Back', f: back }] }) });
    }
    if (gid === 'studio') { d.opts.push({ n: 'Buy spells', f: () => { ev({ t: 'spellshop' }); return null; } }); if (mem) d.opts.push({ n: 'Spellmaker', f: () => { ev({ t: 'spellmaker' }); return null; } }); }
    if (gid === 'nightshift' && mem) d.opts.push({ n: 'Fence goods (70%)', f: () => { ev({ t: 'shop', o, B, mode: 'sell', fence: 1 }); return null; } });
  }
  d.opts.push({ n: 'Goodbye', f: null });
  return d;
}
function trainMenu(e, gid) {
  const mem = G.p.guilds[gid], cap = 30 + mem.rank * 12, d = { title: e.n, who: e, text: `Training costs time and coin. I can take you as far as ${cap}.`, opts: [] };
  for (const s of GUILDS[gid].req) {
    const v = skill(G.p, s), cost = 30 + v * 6;
    d.opts.push({ n: `${SKILLS[s][0]} ${v} → ${v + 1} (${cost} gold)`, f: () => {
      if (v >= cap) return { ...d, text: 'You\'ve outgrown what I can teach you at your rank.' };
      if (G.p.gold < cost) return { ...d, text: 'Lessons aren\'t free.' };
      if (G.p.fat < maxFat(G.p) * .3) return { ...d, text: 'You\'re too tired to train. Rest first.' };
      G.p.gold -= cost; G.t += 180; G.p.fat = Math.round(G.p.fat * .5);
      const sk = G.p.skills[s]; sk.v++; sk.xp = 0; if (sk.role) { G.p.prog++; if (G.p.prog >= 15) levelUp(); }
      msg(`Your ${SKILLS[s][0]} skill has increased to ${sk.v}.`); return trainMenu(e, gid);
    } });
  }
  d.opts.push({ n: 'Back', f: () => serviceTalk(e) });
  return d;
}
