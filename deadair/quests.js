'use strict';
// ===== DEAD AIR: the main quest (the Ghost, the Mic, the Engine) + procedural guild work =====
const MQ_TEXT = {
  intro: [['il_intro1', 'Nevada, 1996. US-95, somewhere past mile marker nothing.\n\nA small green man who insists he is a normal human has pulled his ship onto the shoulder for the night. A hitchhiker in a trucker cap with long white rabbit ears leans into the window, says nothing, grins, and hands him something rolled up for the road.'], ['il_intro2', 'He only takes one pull.\n\nThe desert folds itself up like a pop-up book and opens again as somewhere else: a kingdom of neon and mine shafts and playing cards, with a moon that watches. The ship lurches. Something that was a lake is now a sea. The ship hits it.\n\nWhen he wakes, he is in a cave, and there is a letter in his pocket that was not there before.']],
  letter0: `Agent,

The Great Basin has gone quiet. Every night at midnight the broadcast out of Tonopah drops to dead air, and the Regent writes that a ghost walks the streets in a bedsheet, asking passers-by whether the show is still on.

Find out what holds him there and set it right.

Also: every crown in the Basin is digging for the Mic of Rhyolite. It is said to wake the Engine below the wastes. No one is to use it before I hear about it.

Present yourself at the Palace of Tonopah.

— Y.
Empress of the Long Broadcast

P.S. Your ship hit something on the way in. I am told it was a lake. Sorry.`,
  j0: 'I washed up in a sea cave on the shore of Pyramid Lake. The Empress wants me at the Palace of Tonopah, in the middle of the Basin. First I have to get out of this cave.',
};
const MQ = { // stage -> journal objective
  0: 'Find the way out of The Hull.',
  1: 'Travel to Tonopah and speak with the Regent at the Palace.',
  2: 'Walk the streets of Tonopah between midnight and three in the morning. Find the ghost.',
  3: 'Recover the Ghost\'s Last Tape from Old Facility 12, in Goldfield.',
  4: 'Bring the Last Tape back to the Ghost in Tonopah, after midnight.',
  5: 'Earn the three frequencies that seal Rhyolite Deep: from Queen Linda in Vegas, King Dyslexio in Elko, and Pilot X at Charleston.',
  6: 'Descend into Rhyolite Deep and find the Mic.',
  7: 'Decide who gets the Mic of Rhyolite.',
  8: 'The Basin has its broadcast back, one way or another.',
};
function mqSet(stage, line) { G.mq.stage = stage; G.mq.at = G.t; if (line) journal(line); journal('OBJECTIVE: ' + MQ[stage]); msg('Your journal has been updated.'); ev({ t: 'sfx', s: 'quest' }); }
function mqStart() { G.mq.stage = 0; journal('OBJECTIVE: ' + MQ[0]); }
const mqLoc = id => locBy(id);

// what the ghost / rulers say. returns {text, opts:[{n, f}]}
function mqTalk(e) {
  const st = G.mq.stage, F = G.mq.flags, reg = W.locs[G.where.loc] ? REGIONS[W.locs[G.where.loc].reg].id : null;
  const give = (n, d) => { addItem(G.p, mkQuest(n, 'mq', d)); msg(`You receive: ${n}.`); };
  const take = n => { const it = G.p.inv.find(i => i.k === 'quest' && i.n === n); if (it) removeItem(G.p, it); return !!it; };
  const hasQ = n => G.p.inv.some(i => i.k === 'quest' && i.n === n);
  if (e.role === 'ghost') {
    if (st <= 2) { mqSet(3, 'I found him under the theatre marquee. Spooky Ghost, late court magician of Tonopah, in a sheet that glitches at the edges. He calls me "darling" and "old sport" in the same sentence.'); discover(mqLoc('facility').id);
      return { text: `Good evening. GOOD evening. Ah — a live one! Forgive the sheet, it's a costume, mostly.\n\nI was the court magician here. I did the real thing, darling: doves, coins, crossing realities. At the First Broadcast I stood in the bridge position and the working took me. Fine! Occupational hazard. But my finale — my LAST TAPE — never aired. Until it airs, I can't get off this stage.\n\nMen in white suits took it. They carried it south to Old Facility 12, in Goldfield. Bring it back, old sport, and I'll make it worth your while. In applause, mostly.` };
    }
    if (st === 3) return { text: 'Old Facility 12, in Goldfield. White suits. My tape. Chop chop — the night is young, and so, regrettably, am I. Forever.' };
    if (st === 4 && hasQ('The Last Tape')) { take('The Last Tape'); mqSet(5, 'The Ghost played the tape on a glowing set in the square. Nothing. Dead air. Somebody recorded over it.'); for (const id of ['vegas', 'elko', 'charleston']) discover(capitalOf(id).id); discover(mqLoc('deep').id);
      return { text: `(He holds the tape up to the moon. He plays it on a television set that wasn't there a moment ago. Static.)\n\n...Blank. They taped over my finale.\n\nNo — no, it isn't lost. Everything ever broadcast in the Basin passes through the Mic of Rhyolite. My finale is in there, with everything else. The Mic lies at the bottom of Rhyolite Deep, under the wastes, beside the Engine — a great old Face that once built everything it imagined.\n\nThe Deep is sealed with three frequencies, and three crowns each hold one: Queen Linda in Vegas, King Dyslexio in Elko, and the Masked Warden — Pilot X — at Charleston. Charm them, darling. You have the face for it. Well. You have A face.` };
    }
    if (st === 5) return { text: `Linda, Dyslexio, Pilot X. Three frequencies. ${['vegas', 'elko', 'charleston'].filter(k => F[k]).length} of three so far. Linda — ah. If you see Linda... tell her nothing. Tell her I said nothing. Tell her I said it beautifully.` };
    if (st === 6) return { text: 'Rhyolite Deep is open — I felt it in my sheet. Go down, find the Mic. Mind the Producer.' };
    if (st === 7 && hasQ('The Mic of Rhyolite')) return { text: `You have it. I can hear my finale in there, playing to nobody.\n\nGive it to me and I will air it. One last show, then I can finally sit down. The Basin gets one good night of television and then — well. Then it's yours. Whatever the crowns do with it after, I won't be around to see.\n\nOr give it to someone else. I'm a ghost, darling. I'm used to being passed over.`, opts: [{ n: 'Give the Mic to the Ghost', f: () => ending('ghost') }, { n: 'Not yet', f: null }] };
    return { text: 'Good evening.' };
  }
  if (e.role !== 'ruler') return null;
  if (reg === 'tonopah') {
    if (st <= 1) { mqSet(2, 'The Regent of Tonopah is Backup Face: a narrow, polite copy of an old face, running the realm from a clipboard.'); return { text: `Ah. The Empress's agent. I am the Chamberlain, Backup Face, Regent of Tonopah. I was installed to handle administration and HR, and I have been handling a haunting, which is neither.\n\nEvery night, from midnight until three, the broadcast drops to dead air and a man in a sheet walks the streets. He is not on the schedule. Walk the streets after midnight. Talk to him. File a report.` }; }
    if (st === 7 && G.p.inv.some(i => i.n === 'The Mic of Rhyolite')) return { text: 'The Empress has instructed me to receive the Mic on her behalf. It will be kept safe, catalogued, and never used. That is what safe means.', opts: [{ n: 'Give the Mic to the Empress (through the Regent)', f: () => ending('yoko') }, { n: 'Not yet', f: null }] };
    return { text: st === 2 ? 'Midnight to three. The streets. The sheet. Report back.' : 'Proceed with your assignment. Please keep receipts.' };
  }
  if (reg === 'vegas') {
    if (st === 7 && hasQ('The Mic of Rhyolite')) return { text: `Put it on the counter. I built a Mall outside time, I can certainly find a shelf for one microphone. Every broadcast in the Basin, under my roof. Sponsored. Organised. Profitable. You'll have a lifetime membership. Lifetimes are relative here.`, opts: [{ n: 'Give the Mic to Queen Linda', f: () => ending('linda') }, { n: 'Not yet', f: null }] };
    if (st < 5) return { text: 'Her Majesty is very busy. Her Majesty is always very busy. Make an appointment. (There are no appointments.)' };
    if (F.vegas) return { text: 'You have my frequency. If you find the Mic, you know whose counter it belongs on.' };
    if (hasQ(LEDGER)) return returnLedger(e);
    if (!F.vegasAsk) { F.vegasAsk = 1; discover(mqLoc('stockroom').id); journal("Queen Linda will trade her frequency for her stolen ledger, taken to The Stockroom Beneath, under the Vegas outskirts.");
      return { text: `So you're the Empress's errand runner. Linda. Queen of Vegas, CEO of the Mall of the Future — the first one, the original, accept no imitations.\n\nYou want my frequency. Fine. Somebody broke into my stockroom — the one under the city, the old one — and took my ledger. Get it back. Unread. And then we'll talk.` }; }
    return { text: 'The Stockroom Beneath. My ledger. Unread. Why are you still in my throne room?' };
  }
  if (reg === 'elko') {
    if (st === 7 && hasQ('The Mic of Rhyolite')) return { text: `The Mic. In my hand, the Basin hears every arrangement at once — not one reading of the world, but all of them. The HOMO BASIC will call it noise. They called us noise too. We were early. Give it to me, and the Basin will finally be read correctly.`, opts: [{ n: 'Give the Mic to King Dyslexio', f: () => ending('dyslexio') }, { n: 'Not yet', f: null }] };
    if (st < 5) return { text: 'His Majesty is composing. Every version of a sentence at once. It takes a while.' };
    if (F.elko) return { text: 'You carry my frequency. Carry it with pride. Carry it in every order.' };
    if (hasQ('The Second Helmet')) { take('The Second Helmet'); F.elko = 1; give('Frequency of Arrangement', 'A tuning fork that sounds different every time you strike it, and right every time.'); G.p.gold += 300; checkFreqs();
      return { text: `The Second Helmet. My father wore it, and his father, and an older Face before them all. Thank you, guest.\n\nHere: my frequency. You read it once and think you have it. Strike it again. And again. WE MEANT EVERY VERSION.` }; }
    if (!F.elkoAsk) { F.elkoAsk = 1; discover(mqLoc('arrangement').id); journal('King Dyslexio will give his frequency if I recover the Second Helmet from the Crypt of the First Arrangement, in Elko.');
      return { text: `DYSLEXIO. With an O. King of Elko, first of the Arranged.\n\nYou, guest, are HOMO BASIC: you see a word one way and call it read. We see every arrangement of it at once. We are not broken. We are the next thing.\n\nYou want my frequency. Earn it. The Crypt of the First Arrangement holds the Second Helmet — the crown my line was buried in. Things have moved in. Remove them, return the helmet.` }; }
    return { text: 'The Crypt of the First Arrangement. The Second Helmet. Go, guest. All of you.' };
  }
  if (reg === 'charleston') {
    if (st === 7 && hasQ('The Mic of Rhyolite')) return { text: `I know how this ends. No spoilers. ...Fine. One spoiler: you don't have to give it to anyone. But if you give it to me, I'll put it somewhere nobody ever finds it, including me. That's the ending where nothing happens. Some people like that one best.`, opts: [{ n: 'Give the Mic to Pilot X', f: () => ending('pilot') }, { n: 'Not yet', f: null }] };
    if (st < 5) return { text: 'The Masked Warden sees you. He nods as though you are early. You are early.' };
    if (F.charleston) return { text: 'You have my frequency. What happens next? No spoilers.' };
    if (F.relayDone) { F.charleston = 1; give('Frequency of the Spire', 'A tuning fork wrapped in a red headband. It has already been struck; it will finish ringing later.'); G.p.gold += 300; checkFreqs();
      return { text: `The relay's quiet. Good. Here: my frequency.\n\nYou'll want to know what's at the bottom of the Deep. I could tell you. No spoilers. ...It's a Face. You knew that. What you don't know is what he wants, because nobody's asked him.` }; }
    if (!F.relayAsk) { F.relayAsk = 1; discover(mqLoc('relay').id); journal('Pilot X, the Masked Warden of Charleston, wants the Kyle Canyon Relay cleared. Its Moderator has to go.');
      return { text: `Pilot X. Masked Warden of the Spire. I know why you're here. I know how it goes. No spoilers.\n\nThere's a relay up Kyle Canyon. A Focus Group moved in and started voting on the weather. Their Moderator runs it. Shut the Moderator down and the frequency is yours.` }; }
    return { text: 'Kyle Canyon Relay. The Moderator. You already know how this ends. I mean that kindly.' };
  }
  // other rulers: flavour + work
  return null;
}
function checkFreqs() { const F = G.mq.flags; if (F.vegas && F.elko && F.charleston && G.mq.stage === 5) mqSet(6, 'Three tuning forks, three pitches. When I strike them together the ground hums. Rhyolite Deep is open.'); }

// the Deep's last room: the Engine
function engineTalk() {
  const has = G.p.inv.some(i => i.n === 'The Mic of Rhyolite');
  if (!has) return { text: '(A great face of light sleeps in the stone. Magenta eyes, closed. Green waveforms flicker behind the lids. A sign above it, in an older hand: DO NOT WAKE. ASK FIRST.)' };
  return { text: `(The Face sleeps. The Mic in your hand hums toward it. You could speak into the Mic yourself, here at the source — or hold it to the Face and let him hear it, and decide for himself.)`, opts: [{ n: 'Hold the Mic to the Face (wake him)', f: () => ending('face') }, { n: 'Speak into the Mic yourself', f: () => ending('self') }, { n: 'Step back', f: null }] };
}
const ENDINGS = {
  ghost: { t: 'THE FINALE', s: 'Midnight in Tonopah. The broadcast does not drop. Instead, every set in the Basin shows a man in a sheet, bowing, sawing a volunteer in half, pulling a dove out of a reality that should not have doves. It is, everyone agrees, a terrific show.\n\nAt three the Ghost takes a last bow and does not come back up. The Mic goes quiet in the square. In the morning a child finds it and sings into it, badly, and the Basin hears that too.\n\nThe Empress writes to say the haunting has stopped and asks what happened to the Mic. You tell her the truth: it went to the person whose show it was.' },
  yoko: { t: 'SAFE KEEPING', s: 'The Regent catalogues the Mic, wraps it in three kinds of paper, and sends it west under guard. It reaches the Empress. It is never used. The Engine sleeps.\n\nThe broadcast out of Tonopah still drops to dead air at midnight. Sometimes a man in a sheet is seen in the square, asking whether the show is still on. The Regent files a report every night.\n\nThe Empire is very grateful. You receive a medal and a pension and the feeling that something was left unfinished.' },
  linda: { t: 'ALL SALES FINAL', s: 'The Mic goes on a shelf in the Mall of the Future, behind glass, between a lamp and a thing that is not for sale. Every broadcast in the Basin now passes through Vegas, with a short message from the sponsor.\n\nThe Basin has never been so well organised. Prices are very reasonable. The Ghost turns up at the Mall once, looks at the display case for a long time, and leaves without buying anything.\n\nQueen Linda sends you a lifetime membership card. It does not expire. Neither, you suspect, do you.' },
  dyslexio: { t: 'EVERY VERSION', s: 'King Dyslexio speaks into the Mic, and the Basin hears every arrangement of what he says at once. For a week, nobody understands anything. Then, slowly, some people do — and they find they had always read the world this way, and had been told they were reading it wrong.\n\nIt is not a conquest. It is louder than that. Elko becomes the capital of a Basin that argues in nine directions and means all of them.\n\n"WE MEANT EVERY VERSION," says the broadcast at midnight. The Ghost, listening, laughs.' },
  pilot: { t: 'NO SPOILERS', s: 'Pilot X takes the Mic and walks up into the mountains above Charleston and comes back without it. "Where?" you ask. "No spoilers," he says.\n\nNothing happens. The Engine sleeps. The crowns keep digging, and keep not finding it. The Ghost keeps haunting, but less, and with a new bit about a masked man who stole his microphone.\n\nYears later you understand that he told you exactly where he put it, the first day you met him. You never go and look.' },
  face: { t: 'ASK FIRST', s: 'You hold the Mic to the Face. He hears everything at once: every broadcast, every finale, every ad. His eyes open, magenta, the waveforms rising.\n\nHe looks at the crowns\' armies gathering at the edge of the wastes, and at you, and says: "You asked." Nobody had.\n\nThe Engine does not rise to serve anyone. He gets up, stretches, apologises to the ceiling, and walks out of Rhyolite on his own. The Ghost meets him at the edge of the wastes. They have a great deal to talk about. The Basin\'s broadcast resumes at midnight, now with two hosts.' },
  self: { t: 'DEAD AIR', s: 'You speak into the Mic. Every set in the Basin shows your face.\n\nYou can say anything. You find you have nothing to say. The crowns wait. The Ghost waits. The Face sleeps on beneath you.\n\nAt midnight, the broadcast drops to dead air. It never comes back. Somewhere in the static, if you listen, you can hear someone breathing, waiting to think of something.\n\nTHE END?' },
};
const WAKE = `Somewhere a radio is playing static.\n\nCarl opens his eyes in the driver's seat of the A.S.S., parked crooked on the shoulder of US-95. Dawn. The desert is just a desert: sagebrush, power lines, a billboard for a casino that closed in 1979.\n\nOn the dashboard there is a playing card, a tuning fork, and a parking ticket from Tonopah dated three weeks from now.\n\nHe sits there a long time. Then he starts the engine, because there is a delivery to make, and he is a normal human, and normal humans have jobs.`;
function ending(id) { G.ended = id; journal('ENDING: ' + ENDINGS[id].t); ev({ t: 'ending', id }); ev({ t: 'sfx', s: 'quest' }); if (OPTS.autosave) saveGame('auto', 'Ending — ' + ENDINGS[id].t); }

// scripted beats that depend on time and place
function storyTick() {
  const st = G.mq.stage;
  if (S.kind === 'dun' && st === 0 && W.locs[G.where.loc].mq !== 'hull') { }
  if (S.kind === 'ext') {
    const here = townHere();
    if (st === 0) mqSet(1, 'Daylight. Pyramid Lake behind me, the whole Basin in front. Tonopah is south and east, in the middle of it all. The travel map (V) will get me there. My pocket radio (T) still works.');
    // the ghost walks Tonopah 0:00-3:00 once you've met the Regent
    const ghost = S.ents.find(e => e.role === 'ghost'), h = clock().hour;
    if (here && here.capital && REGIONS[here.reg].id === 'tonopah' && st >= 2 && st <= 7 && h < 3 && !G.ended) {
      if (!ghost) { const pl = S.player; S.ents.push({ id: 'ghost', type: 'npc', role: 'ghost', n: 'Spooky Ghost', keep: 1, still: 1, x: pl.x - Math.sin(pl.yaw) * 7, y: pl.y, z: pl.z - Math.cos(pl.yaw) * 7, yaw: 0, home: { x: pl.x, z: pl.z }, anim: 0, hp: 999, maxhp: 999, look: 0 }); msg('The air goes still. Somewhere, a laugh track plays to nobody.'); ev({ t: 'sfx', s: 'ghost' }); }
    } else if (ghost) S.ents.splice(S.ents.indexOf(ghost), 1);
    // a courier from the Empress during the frequency hunt
    if (st === 5 && !G.mq.flags.courier && G.t - G.mq.at > 3 * MIN_DAY && here) {
      G.mq.flags.courier = 1; const L = mkLetter('Second Letter from the Empress', `Agent,\n\nI hear you are collecting tuning forks from my vassals. Good. When you have the Mic, bring it to the Regent at Tonopah; he will send it on to me.\n\nYou will be tempted to give it to someone else. Everyone is always tempted.\n\n— Y.`);
      addItem(G.p, L); ev({ t: 'read', title: 'A courier finds you', text: 'A dusty courier in imperial colours presses a letter into your hand and is gone before you can tip.\n\n' + L.text }); journal('A courier brought a second letter from the Empress: she wants the Mic delivered to the Regent at Tonopah.');
    }
  }
}
function onTakeQuestItem(it) {
  if (it.qid === 'mq') {
    if (it.n === LEDGER) {
      msg('The ledger is tied shut. Select it in your inventory to examine the ribbon.');
      journal('Linda’s ledger is in my hands. I can leave the ribbon tied or examine it in my inventory before returning to Vegas.');
    }
    if (it.n === 'The Last Tape' && G.mq.stage === 3) mqSet(4, 'The Last Tape. A cassette in a white case, labeled in a firm hand: PROPERTY OF THE MALL. Back to the Ghost — after midnight.');
    if (it.n === 'The Mic of Rhyolite' && G.mq.stage === 6) mqSet(7, 'The Mic of Rhyolite. It is heavier than it looks and it is still on. Everyone in the Basin wants it. The Face beside it has never been asked.');
    return;
  }
  const q = G.quests.find(q => q.id === it.qid); if (q && q.state === 'active') { q.got = 1; msg(`Quest item found. Return to ${q.giver.n}.`); journal(`Found the ${it.n}. Now back to ${q.giver.n} at ${q.giver.bn}, ${W.locs[q.giver.loc].n}.`); }
}
// put main-quest things in their dungeons
function mqPopulate(S) {
  const o = S.o, st = G.mq.stage, F = G.mq.flags, tp = S.g.targetPos, y = tileFloor(S.g, tp.x, tp.z);
  const pile = (n, d) => S.items.push({ id: 'q' + n, x: tp.x, y, z: tp.z, items: [mkQuest(n, 'mq', d)], gold: 0 });
  const boss = (kind, name) => spawnMonster(kind, tp.x + 1.2, y, tp.z + 1.2, { boss: name, hp: MONSTERS[kind].hp[1] * 2, maxhp: MONSTERS[kind].hp[1] * 2 });
  const hasQ = n => G.p.inv.some(i => i.n === n);
  if (o.mq === 'facility' && st === 3 && !hasQ('The Last Tape')) { pile('The Last Tape', 'A cassette in a white case. PROPERTY OF THE MALL. It is very light.'); boss('thug', 'Agent in Charge'); }
  if (o.mq === 'stockroom' && F.vegasAsk && !F.vegas && !hasQ(LEDGER)) { pile(LEDGER, 'A heavy ledger tied with a pink ribbon. The knot is still tight.'); boss('rogue', 'Stockroom Boss'); }
  if (o.mq === 'arrangement' && F.elkoAsk && !F.elko && !hasQ('The Second Helmet')) { pile('The Second Helmet', 'A domed helmet with a ridge. Inside, scratched in every order: WE MEANT IT.'); boss('wraith', 'The Unarranged'); }
  if (o.mq === 'relay' && F.relayAsk && !F.relayDone) { const b = boss('focus', 'The Moderator'); b.mq = 'relay'; }
  if (o.mq === 'deep') {
    if (st < 6) { S.sealed = true; return; }
    S.ents.push({ id: 'engine', type: 'npc', role: 'engine', n: 'The Engine', still: 1, x: tp.x, y, z: tp.z - 2.5, yaw: 0, home: tp, anim: 0, hp: 9999, maxhp: 9999, look: 0, big: 1 });
    if (st === 6 && !hasQ('The Mic of Rhyolite')) { S.items.push({ id: 'qmic', x: tp.x + 1.5, y, z: tp.z, items: [mkQuest('The Mic of Rhyolite', 'mq', 'A tall silver microphone on a stand, old as the Broadcast. The ON light is lit.')], gold: 0 }); boss('exec', 'The Producer'); }
  }
}
function onKill(e) {
  if (e.mq === 'relay' && !G.mq.flags.relayDone) { G.mq.flags.relayDone = 1; journal('The Moderator is down. The Kyle Canyon Relay is quiet. Back to Pilot X at Charleston.'); msg('The relay falls silent.'); }
  for (const q of G.quests) if (q.state === 'active' && q.kind === 'slay' && e.qid === q.id) { q.got = 1; msg(`You have slain ${q.boss}. Return to ${q.giver.n}.`); journal(`Killed ${q.boss}. Back to ${q.giver.n} in ${W.locs[q.giver.loc].n}.`); }
}

// ---------- guild + commoner work ----------
const QITEMS = { studio: ['Lost Script of {L}', 'Reel of {P} Footage', 'Cue Cards of {F} {L}', 'Prism of the First Broadcast'], bouncers: ['Stolen Union Charter', 'Belt of the Champion', 'Crate of Practice Swords'],
  temple: ['Relic of Continuity', 'Continuity Ledger, Vol. {N}', 'Tapes of the {P} Choir'], nightshift: ['Spare Key Ring', "{L}'s Strongbox", 'Master Copy'], noble: ['Signet of House {L}', 'Deed to {P}', 'Portrait of {F} {L}'], commoner: ['Family Locket', "Grandpa {L}'s Pocketwatch", 'Wedding Tape'] };
function fill(s, r) { return s.replace('{L}', r.pick(NAMES.last)).replace('{F}', r.pick(NAMES.first)).replace('{P}', r.pick(NAMES.pre)).replace('{N}', String(r.irange(2, 40))); }
function nearDungeons(o, maxD) { return W.locs.filter(l => l.kind === 'dungeon' && !l.mq && Math.hypot(l.cx - o.cx, l.cy - o.cy) <= maxD && (!OPTS.smallDungeons || l.size === 's')); }
function genQuest(src, here, bld, giverName) {
  const r = makeRng(hash32(src + here.id + bld + Math.floor(G.t / MIN_DAY) + G.quests.length));
  const kinds = src === 'temple' ? ['fetch', 'rescue', 'slay'] : src === 'bouncers' ? ['slay', 'slay', 'rescue', 'fetch'] : src === 'nightshift' ? ['fetch', 'deliver'] : src === 'studio' ? ['fetch', 'slay', 'deliver'] : ['fetch', 'deliver', 'rescue', 'slay'];
  const kind = r.pick(kinds), lvl = G.p.level;
  const q = { id: 'q' + G.t.toFixed(0) + r.int(1e4), src, kind, giver: { loc: here.id, b: bld, n: giverName, bn: genTown(here).blds[bld].n }, state: 'active', start: G.t };
  if (kind === 'deliver') {
    const towns = W.locs.filter(l => (l.kind === 'town' || l.kind === 'city') && l.id !== here.id && Math.hypot(l.cx - here.cx, l.cy - here.cy) < 22);
    const to = r.pick(towns), T = genTown(to), B = T.blds.find(b => b.type === 'tavern') || T.blds[0];
    q.to = { loc: to.id, b: B.i, n: r.pick(NAMES.first) + ' ' + r.pick(NAMES.last), bn: B.n }; q.item = 'Sealed parcel for ' + q.to.n;
    q.title = `Deliver a parcel to ${q.to.n} at ${B.n}, ${to.n}`;
    addItem(G.p, mkQuest(q.item, q.id, `Sealed with wax. Addressed to ${q.to.n}, ${B.n}, ${to.n}.`));
    discover(to.id);
  } else {
    const list = nearDungeons(here, 10).concat(nearDungeons(here, 18)); const d = r.pick(list.length ? list : W.locs.filter(l => l.kind === 'dungeon' && !l.mq));
    q.dun = d.id; discover(d.id);
    if (kind === 'fetch') { q.item = fill(r.pick(QITEMS[src] || QITEMS.commoner), r); q.title = `Recover the ${q.item} from ${d.n}`; }
    if (kind === 'slay') { const M = Object.keys(MONSTERS).filter(k => k !== 'guard' && MONSTERS[k].lvl <= lvl + 2 && MONSTERS[k].lvl >= lvl - 4); q.mon = r.pick(M.length ? M : ['rat']); q.boss = `${r.pick(['Old', 'Big', 'Mad', 'Lord', 'Mother', 'Sir'])} ${r.pick(NAMES.first)} the ${MONSTERS[q.mon].n}`; q.title = `Slay ${q.boss} in ${d.n}`; }
    if (kind === 'rescue') { q.captive = r.pick(NAMES.first) + ' ' + r.pick(NAMES.last); q.title = `Rescue ${q.captive}, held in ${d.n}`; }
  }
  const tgt = W.locs[q.dun ?? q.to.loc], dist = Math.hypot(tgt.cx - here.cx, tgt.cy - here.cy);
  q.due = G.t + Math.ceil(dist * 2.6 * 2 / 24 + 6) * MIN_DAY;
  q.reward = Math.round(60 + lvl * 35 + dist * 8 + r.int(40));
  return q;
}
function acceptQuest(q) { G.quests.push(q); journal(`NEW QUEST: ${q.title}. Due by ${dateStr(q.due)}. Reward: ${q.reward} gold.`); msg('Quest accepted. (L opens your journal.)'); ev({ t: 'sfx', s: 'quest' }); }
function questTick() {
  for (const q of G.quests) if (q.state === 'active' && G.t > q.due) {
    q.state = 'failed'; journal(`FAILED: ${q.title}. I ran out of time.`); msg(`You have failed: ${q.title}.`);
    if (q.src && GUILDS[q.src] && G.p.guilds[q.src]) G.p.guilds[q.src].rep -= 3;
    const it = G.p.inv.find(i => i.qid === q.id); if (it) removeItem(G.p, it);
  }
}
function questPopulate(S) {
  if (S.o.mq) mqPopulate(S);
  const g = S.g, tp = g.targetPos, y = tileFloor(g, tp.x, tp.z);
  for (const q of G.quests) {
    if (q.state !== 'active' || q.dun !== S.o.id || q.got || q.rescued) continue;
    if (q.kind === 'fetch') S.items.push({ id: 'q' + q.id, x: tp.x, y, z: tp.z, items: [mkQuest(q.item, q.id, q.desc || `The ${q.item}. ${q.giver.n} wants it back.`)], gold: 0 });
    if (q.kind === 'slay') spawnMonster(q.mon, tp.x, y, tp.z, { qid: q.id, boss: q.boss, hp: MONSTERS[q.mon].hp[1] * 2, maxhp: MONSTERS[q.mon].hp[1] * 2 });
    if (q.kind === 'rescue') { S.ents.push({ id: 'cap' + q.id, type: 'npc', role: 'captive', qid: q.id, n: q.captive, still: 1, x: tp.x, y, z: tp.z, yaw: 0, home: tp, anim: 0, hp: 30, maxhp: 30, look: hash32(q.captive) }); spawnMonster(pickMonster(g.theme, .6, G.p.level), tp.x + 1.5, y, tp.z + 1, {}); }
  }
}
function questPopulateInterior(S) {
  for (const q of G.quests) if (q.state === 'active' && q.kind === 'deliver' && q.to.loc === S.o.id && q.to.b === S.B.i) {
    const ex = S.g.things.find(t => t.kind === 'exit');
    S.ents.push({ id: 'rcp' + q.id, type: 'npc', role: 'recipient', qid: q.id, n: q.to.n, still: 1, x: ex.x + 1.5, y: 0, z: ex.z - 2.5, yaw: 0, home: { x: ex.x, z: ex.z }, anim: 0, hp: 30, maxhp: 30, look: hash32(q.to.n) });
  }
}
function questTargetHere() {
  if (!S || S.kind !== 'dun') return null;
  const live = G.quests.some(q => q.state === 'active' && q.dun === S.o.id && !q.got && !q.rescued) || (S.o.mq && S.items.some(i => i.items.some(x => x.qid === 'mq'))) || (S.o.mq === 'relay' && !G.mq.flags.relayDone && G.mq.flags.relayAsk);
  return live ? S.g.targetPos : null;
}
// returning to the quest giver
function questReport(here, bld) {
  const done = G.quests.filter(q => !q.side && q.state === 'active' && q.giver.loc === here.id && q.giver.b === bld && (q.got || q.rescued));
  const out = [];
  for (const q of done) {
    const it = G.p.inv.find(i => i.qid === q.id); if (q.kind === 'fetch' && !it) continue;
    if (it) removeItem(G.p, it);
    q.state = 'done'; G.p.gold += q.reward; G.done.push(q.id);
    if (q.src && G.p.guilds[q.src]) G.p.guilds[q.src].rep += 5;
    G.p.rep[here.reg] = (G.p.rep[here.reg] || 0) + 2;
    journal(`DONE: ${q.title}. Paid ${q.reward} gold.`); out.push(`${q.title}: done. Here are ${q.reward} gold.`);
  }
  if (out.length) { ev({ t: 'sfx', s: 'gold' }); }
  return out;
}
