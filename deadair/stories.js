'use strict';
// Personal stories in the Basin. Saves predating these encounters acquire state on first use.
const LEDGER = "Queen Linda's Ledger";
const EARL = 'Big Earl, Bar-Brawl King';
const PRIVATE_LETTER = "Linda's private envelope";
const RELEASE = 'Carbon copy of the Voss release';
const CONTRACT = 'Vegas engagement slip';
const RECEIPT = 'Earl’s signed stool receipt';
const story = () => G.stories || (G.stories = {});
const goodbye = () => ({ n: 'Goodbye', f: null });
function speech(e, text, opts = [goodbye()]) { return { title: e.n, who: e, text, opts }; }
function handInPaper(name) {
  const paper = G.p.inv.find(it => it.k === 'quest' && it.n === name);
  if (paper) removeItem(G.p, paper);
}
function offer(d, n, f) {
  const i = d.opts.findIndex(o => o.n === 'Goodbye' || o.n === 'Not yet');
  d.opts.splice(i < 0 ? d.opts.length : i, 0, { n, f });
}

// Linda's knot. Reading the tooltip or selecting the closed book is harmless.
function inspectLedger() {
  const s = story(), title = LEDGER;
  if (s.readLedger) return { title, text: 'NELLA VOSS, GOLDFIELD. Voice lessons, six dollars. Interest payable in all future performances. A thumbprint in pink ink takes up the signature line.' };
  return { title, text: 'The pink ribbon goes twice around the cover. You could still put it back exactly as you found it.', opts: [
    { n: 'Leave the knot alone', f: null },
    { n: 'Untie the ribbon and read', f: () => {
      s.readLedger = true;
      let address = 'The address on file is the Goldfield general store.';
      if (s.vegasGig) address = 'I know where to find her in Vegas.';
      if (s.dead?.nella) address = 'The ink still looks fresh, even after her death.';
      journal('I opened Linda’s ledger. The Mall claims Nella Voss’s songs. ' + address);
      const d = inspectLedger();
      if (s.metNella) d.text += ' You know that thumb. Nella counts change with it.';
      return d;
    } },
  ] };
}
function returnLedger(e) {
  const s = story();
  function handOver(mode) {
    const book = G.p.inv.find(it => it.n === LEDGER);
    if (!book || G.mq.flags.vegas) return speech(e, 'The ledger is already behind the counter.');
    removeItem(G.p, book); G.mq.flags.vegas = 1; s.ledger = mode;
    addItem(G.p, mkQuest('Frequency of Commerce', 'mq', 'A tuning fork that hums at the pitch of a cash register.'));
    G.p.gold += 400; checkFreqs();
    if (mode === 'bargain') addItem(G.p, mkQuest(RELEASE, 'private', 'Six dollars. All rights to future performances struck out. Countersigned in pink ink.'));
    const words = { sealed: 'She slides one fingernail under the knot. “Still the way I tied it. Come back when we can talk about something that doesn’t go in the accounts.”',
      quiet: 'She slips the ledger under the counter. For a moment her hand stays on the cover. Then the till rings.',
      bargain: '“Six dollars for the lessons. Perpetual rights for the interest.” She looks at you. “It does sound worse out loud.” She strikes out the interest and gives you the carbon for Nella.' };
    journal(mode === 'bargain' ? 'Linda released Nella’s songs. I can take Nella the carbon.' : mode === 'sealed' ? 'I returned the ledger sealed. Linda invited me back to the Vegas palace.' : (s.warned ? 'I returned the ledger. Linda never asked whether I had spoken to Nella.' : 'I retied the ribbon and returned the ledger. I kept what I read to myself.'));
    return { ...speech(e, words[mode] + '\n\nYou receive the Frequency of Commerce and 400 gold.'), returnedLedger: true };
  }
  if (!s.readLedger) return handOver('sealed');
  const choices = [{ n: 'Hand her the retied ledger without a word', f: () => handOver('quiet') }];
  if (!s.warned && !s.dead?.nella) choices.push({ n: 'Ask her to release Nella’s songs', f: () => handOver('bargain') });
  choices.push({ n: 'Keep the ledger for now', f: null });
  return speech(e, '“My ledger.” Both her hands are on the counter. “Did you have any difficulty?”', choices);
}
function correspondenceTalk(e, d) {
  const s = story();
  if (e.role === 'ghost') {
    const letter = G.p.inv.find(it => it.n === PRIVATE_LETTER);
    if (letter && s.letter === 'carried') offer(d, 'Give him Linda’s envelope', () => {
      removeItem(G.p, letter); s.letter = 'delivered';
      journal('I gave Linda’s envelope to the Ghost. He read it with the television turned away.');
      return speech(e, 'He turns his back to the square. The sheet shakes once. “She remembered what time my mother got off work. We used to hold the curtain for her.” He folds the letter and puts it somewhere a pocket ought to be.');
    });
  } else if (courtRid(hereLoc()) !== 'vegas') return d;
  else if (G.mq.stage === 8 && s.letter === 'carried') {
    offer(d, 'Return her undelivered envelope', () => {
      const letter = G.p.inv.find(it => it.n === PRIVATE_LETTER);
      if (letter) removeItem(G.p, letter);
      s.letter = 'returned'; journal('I returned the sealed envelope to Linda.');
      return speech(e, '“Well. You brought it back.” She locks it in the drawer with the pink ribbon.');
    });
  } else if (s.ledger === 'bargain') {
    offer(d, 'Ask whether the release will hold', () => speech(e, '“The copy is yours. The entry is mine. Both say the same thing.” She has filed the pink ribbon under office expenses.'));
  } else if (s.ledger === 'sealed' && !s.letter && G.mq.stage < 8 && !d.returnedLedger) {
    offer(d, 'Ask what she wanted kept off the books', () => speech(e, '“An envelope for the man under the marquee. After midnight. If he wants you to know what it says, he’ll tell you.”', [
      { n: 'Take her envelope', f: () => {
        if (!s.letter) { s.letter = 'carried'; addItem(G.p, mkQuest(PRIVATE_LETTER, 'private', 'A sealed envelope. FOR THE MAGICIAN, AFTER THE SHOW.')); journal('Linda asked me to deliver a private envelope to the Ghost in Tonopah, midnight to three.'); }
        return speech(e, '“Thank you.” She forgets to give you a receipt.');
      } }, { n: 'Leave it with her', f: null },
    ]));
  }
  return d;
}

// What you say in the desert is yours. Linda Lite hears only the account you tell her in person.
const ORIGINS = {
  basin: ['I left the family spread with the gate still open.', 'They packed me lunch and told me to see the road.'],
  visitor: ['I pulled onto the shoulder because I was running away.', 'I promised somebody I would drive this far.'],
  cat: ['I slipped out while the whole house slept.', 'Nine lives. My family said to take one for myself.'],
  lindoid: ['I walked off Linda’s shop floor.', 'I handed my apron back. We left on good terms.'],
  face: ['I took this face when nobody was looking.', 'Somebody kept this face for me until I was ready.'],
  wraith: ['I heard them calling me back. I kept walking.', 'The living left a light on for me. I followed it.'],
};
function originLine(index) {
  if (index === 2) return 'Where I came from is my business.';
  return ORIGINS[G.p.race][index];
}
function originTalk(e) {
  const s = story(), choices = ORIGINS[G.p.race], tell = (line, index) => {
    if (s.origin === index) return speech(e, '“Word for word.” The Caterpillar gives a little nod.');
    const revised = s.origin !== undefined && s.origin !== index;
    s.origin = index; journal((revised ? 'I told the Caterpillar a different story. ' : 'I told the Caterpillar, “') + line + (revised ? '' : '”'));
    return speech(e, revised ? '“A different answer.” He tamps down the tobacco. “Same person doing the answering. Interesting.”' : '“Try saying that to somebody who has a front door.” He blows a pink ring. “The Countess of Searchlight has several. All automatic.”');
  };
  return speech(e, s.origin === undefined ? '“Start just before you left.”' : '“Is that still how you tell it?”', [
    ...choices.map((line, i) => ({ n: line, f: () => tell(line, i) })),
    { n: 'Where I came from is my business.', f: () => tell('Where I came from is my business.', 2) },
    goodbye(),
  ]);
}
function liteOrigin(e, d) {
  const s = story();
  if (s.origin === undefined) return;
  offer(d, 'Talk privately about leaving home', () => {
    const line = originLine(s.origin);
    const opening = s.origin !== 2 ? 'You tell her, “' + line + '”' : 'You leave your own beginnings out of it.';
    return speech(e, opening + '\n\nShe takes off her name badge. “Sometimes I get a whole afternoon off. I still put this on. Do you think I could go somewhere without it?”', [
      ...[['leave', 'Try an afternoon as yourself.'], ['stay', 'Stay if you like the work. You get to choose.']].map(([advice, n]) => ({ n, f: () => {
        if (s.advice === advice && s.toldLite === s.origin) return speech(e, '“I remember. I’ve been thinking about what you said.”');
        s.advice = advice; s.toldLite = s.origin;
        journal('I told Linda Lite, “' + n + '”');
        return speech(e, advice === 'leave' ? 'She puts the badge in a drawer. “Thursday. One afternoon. I’d like to buy a peach without someone asking for a refund.”' : 'She pins it back on, a little crooked. “I do like opening up in the morning. I thought that made me a poor original.”');
      } })), goodbye(),
    ]);
  });
}

// A living Earl keeps his job under every settlement. What he will do for you varies.
const EARL_FATES = {
  talked: { report: '“You got Earl to listen? We could use both of you on a door.”', rumor: 'Earl talked a whole room out of a fight. Says somebody once did that for him.',
    reunion: '“I waited for the punch. You just kept talking. You ever need somebody to sign their name beside yours?”', act: 'Ask Earl to vouch for you', answer: 'He signs a stool-repair receipt. It is the only paper he has. “Hand that in at a Union hall.”',
    hall: 'The steward turns the receipt over. “Earl puts his name on very little.” Your standing with the Union rises.',
    epi: 'Earl started keeping a pencil at the door. A few people he vouched for came back years later to sign for somebody else.' },
  bought: { report: '“He took your money? That sounds like Earl. We can afford him on Fridays.”', rumor: 'Big Earl works the door now. He can still tell you the price of walking away.',
    reunion: '“First time, you bought some peace. This time I’ve got the name of the steward charging twice for the same stools.”', act: 'Buy the steward’s name (25 gold)', answer: '“Gant. Ask the hall for the second stool book.” He pockets the coins separately. Different business.',
    hall: 'Two entries for each stool. The hall refunds the door staff and pays you a 60-gold finder’s fee.',
    epi: 'Earl kept two ledgers behind the bar. One listed debts. The other listed the people worth paying.' },
  scared: { report: '“He ran? Then give him a door with a bolt on his side.”', rumor: 'Earl asks who is outside before he opens the door these days.',
    reunion: '“I know that voice. Say what you want from over there.” A chair is wedged under the back handle.', act: 'Promise to give his door a wide berth', answer: 'You step back. He pulls the chair out halfway. “That’ll do for tonight.”',
    hall: '“He told us you stepped away when he asked. We put a second hand on his late shift anyway.”',
    epi: 'Earl learned every voice that came through the door. On late shifts he kept a chair close to the handle.' },
  spared: { report: '“He put his hands up and you stopped. That’s what I want on our doors.”', rumor: 'Earl serves water to anybody who taps out. House rule.',
    reunion: '“I remember the floor. I remember opening my eyes. Here. Old corner kit. Might be somebody else’s turn to get up.”', act: 'Accept his corner kit', answer: 'Three healing bottles, wrapped in the towel he threw in that night.',
    epi: 'Earl kept a towel over his shoulder for thirty years. When somebody threw it in, the fight was over. Even the winners learned the rule.' },
  robbed: { report: '“He’s alive. He says his pockets came home lighter. I’ll ask Gus to take the till.”', rumor: 'Earl still holds the door for strangers. He asks the new hands to count the till in pairs.',
    reunion: 'He holds the door. His other hand covers his pocket. “You can come through. That’s the job.”', act: 'Offer him his dignity back (40 gold)', answer: 'He counts it in front of you. “We’re square on money. I’ll tell Gus that much.”',
    hall: 'Gus left word at the desk. “I’ll work with them. I still want somebody else here when we count out.”',
    epi: 'Earl taught Gus to count a till with a witness. He held the door even for people he would never turn his back on.' },
};
function earlTalk(e) {
  const fate = lastDeed(EARL), s = story(), f = EARL_FATES[fate?.k];
  if (!f) return speech(e, 'Earl nods from the door.');
  if (s.earlFavor) {
    const again = { talked: '“My name’s still good on that receipt.”', bought: '“Gant. I’ll say the name twice. Same price.”', scared: 'He lifts one hand from the chair in greeting.', spared: '“Somebody taps out, you stop. That’s house policy now.”', robbed: 'He nods. “Our accounts are square.” His hand still covers his pocket.' };
    return speech(e, again[s.earlFavor]);
  }
  return speech(e, f.reunion, [{ n: f.act, f: () => {
    const cost = fate.k === 'bought' ? 25 : fate.k === 'robbed' ? 40 : 0;
    if (G.p.gold < cost) return speech(e, 'He watches you count it. You both know it comes up short.');
    G.p.gold -= cost; s.earlFavor = fate.k;
    if (fate.k === 'talked') addItem(G.p, mkQuest(RECEIPT, 'private', 'Three stools, one pencil signature. The ink has soaked through the paper.'));
    if (fate.k === 'spared') addItem(G.p, mkMisc('potion_heal', 3));
    journal('I saw Earl at his door again. ' + f.answer);
    return speech(e, f.answer);
  } }, goodbye()]);
}
function earlEpilogue(how) {
  const s = story(), base = EARL_FATES[how].epi;
  if (s.earlFavor !== how) return base;
  const later = { talked: s.earlHall ? 'Your name was the first in the hall book beside his.' : 'One signature went out on the back of a stool receipt.',
    bought: s.earlHall ? 'The staff got their stool money back.' : 'You had the steward’s name. What to do with it was yours to decide.',
    scared: 'He remembered the night you gave him room to pull the chair away.',
    spared: 'One corner kit left the bar in your hands.', robbed: 'When Gus asked about the forty gold, Earl said you had settled that part.' };
  return base + ' ' + later[how];
}
function unionFollowup(e, d) {
  const s = story(), f = EARL_FATES[s.earlFavor];
  if (!f?.hall || s.earlHall) return;
  offer(d, 'Ask at the desk about Earl', () => {
    s.earlHall = true;
    if (s.earlFavor === 'talked') { handInPaper(RECEIPT); G.p.guilds.bouncers.rep += 5; }
    if (s.earlFavor === 'bought') G.p.gold += 60;
    journal(f.hall); return speech(e, f.hall);
  });
}

// These regulars use the same venues when you leave, return, wait indoors or reload.
const LOCAL_CAST = {
  nella: { n: 'Nella Voss', look: 80003, spr: 'n_commoner4' },
  len: { n: 'Len Pike', look: 80006, spr: 'n_commoner7' },
  ruth: { n: 'Ruth Vale', look: 80009, spr: 'n_commoner2' },
};
function showNight() { const c = clock(); return c.wd === 4 && c.h >= 19 && c.h < 22; }
function syncStoryCast() {
  if (!S.B || !S.o.capital) return;
  const town = courtRid(S.o), type = S.B.type;
  if (!['goldfield', 'vegas'].includes(town) || !['studio', 'general', 'tavern'].includes(type)) return;
  if (genTown(S.o).blds.find(b => b.type === type) !== S.B) return;
  const s = story(), h = clock().h, show = showNight();
  const present = [];
  if (town === 'goldfield') {
    if (!s.vegasGig && ((type === 'studio' && show) || (type === 'general' && h >= 9 && h < 17))) present.push('nella');
    if ((show && type === 'studio') || (!show && type === 'tavern' && h >= 6)) present.push('len');
    if (s.rollCall === 'posted' && type === 'tavern' && h >= 6) present.push('ruth');
  } else if (type === 'studio' && s.vegasGig && h >= 17 && h < 22) present.push('nella');
  for (const e of S.ents.slice()) if (e.storyId && !present.includes(e.storyId)) S.ents.splice(S.ents.indexOf(e), 1);
  for (const id of present) {
    if (s.dead?.[id] || S.ents.some(e => e.storyId === id)) continue;
    const pos = roomSpot(S.g, S.g.rooms[0]);
    S.ents.push({ ...LOCAL_CAST[id], ...pos, id: 'local_' + id, storyId: id, type: 'npc', role: 'commoner', y: 0, yaw: 0, hp: 45, maxhp: 45, anim: 0, still: 1, home: pos });
  }
}
function hearStudioSet() {
  if (S.B.type !== 'studio' || S.o !== capitalOf('goldfield') || !showNight()) return;
  const performer = S.ents.find(e => e.storyId === 'nella') || S.ents.find(e => e.storyId === 'len');
  if (!performer || performer.down || performer.flee > 0 || S.setHeard === performer.storyId + clock().day) return;
  if (performer.storyId === 'nella') msg(nellaVerse());
  else {
    S.setHeard = 'len' + clock().day;
    ev({ t: 'sfx', s: 'chorusLow' }); msg('Len sings the west-cage chorus an octave down. His boots keep the time.');
  }
}
function nellaVerse() {
  const s = story(), day = clock().day, first = s.heardShow === undefined;
  if (first) { s.heardShow = day; journal('I heard Nella’s Thursday set in Goldfield. She asked me to come back another Thursday.'); }
  S.setHeard = 'nella' + day;
  ev({ t: 'sfx', s: 'chorus' });
  if (s.encouraged === 'solo') return 'Nella holds the note across the place where she once lost the verse. You can hear the chair legs settle as everybody leans in.';
  const verse = first ? 'She loses the second verse.' + (s.dead?.len ? ' She taps her heel and finds it again.' : ' From the back Len sings the first two words. She finds her way home.') : 'This time she leaves a deliberate space before the second verse. The room breathes with her.';
  return '“One lamp for the cage going under. One lamp for the cage coming home.” ' + verse;
}
function recordLocalDeath(e) {
  const s = story(); (s.dead ||= {})[e.storyId] = true;
  journal(e.n + ' died in ' + S.o.n + '.');
  if (e.storyId === 'len' && s.rollCall === 'heard') journal('The Goldfield tavern keeper can still telephone the hoist office.');
}
function localTalk(e) {
  const s = story();
  if (e.storyId === 'nella') return nellaTalk(e);
  if (e.storyId === 'ruth') {
    if (!s.metRuth) { s.metRuth = true; journal('I met Ruth Vale above ground in Goldfield.'); }
    return speech(e, s.answeredRadio ? '“Say ‘west cage’ again.” You do. She shuts her eyes. “I knew the voice before I knew your face. I counted those syllables the whole way up.”' : '“You carried that list? Here.” Ruth makes room on the bench. “I’d like you to know what one of those names looks like.”');
  }
  const d = speech(e, 'Len Pike has the shift board across his knees. “Somebody’s got to keep the pencil sharp.”');
  if (S.B.type === 'studio') {
    if (s.vegasGig || s.dead?.nella) d.text = 'Len leans into the empty space by the microphone. He takes the chorus down an octave. It fits him there.';
    else if (s.heardShow !== undefined) d.text = '“That little breath before the last line? That’s where you come in.” Len knows every word.';
    else d.text = 'Len mouths the words before Nella sings them. His work boots keep very careful time.';
    offer(d, 'Listen to the chorus', () => { ev({ t: 'sfx', s: (s.vegasGig || s.dead?.nella) ? 'chorusLow' : 'chorus' }); return speech(e, '“One lamp for the cage going under. One lamp for the cage coming home.” The last note hangs in the room.'); });
  }
  if (s.rollCall === 'heard') offer(d, 'Give him the three names and the cage number', () => bringNames(e));
  else if (!s.rollCall) offer(d, 'Ask about the shift board', () => speech(e, '“Network says everybody went home. Their lunch tins are still here. Try 810 after midnight out by Old Facility 12. Come tell me what you hear.”'));
  else d.text += ' Three grubby thumbprints mark the west-cage column.';
  return d;
}
function bringNames(e) {
  const s = story(), name = e.storyId === 'len' ? 'Len' : 'The tavern keeper';
  s.rollCall = 'posted'; s.rescuer = e.storyId === 'len' ? 'len' : 'keeper'; journal(name + ' sent the west cage down. Ruth, Ed and Mae came up. Ruth takes her coffee at the Goldfield tavern from 6 AM.');
  return speech(e, name + ' copies RUTH VALE, ED SHAW, MAE BELL onto a sleeve and calls the hoist office. Over the telephone you hear the cage bell, then three different people asking for coffee.');
}
function nellaTalk(e) {
  const s = story(), c = clock(); s.metNella = true;
  const d = speech(e, S.B.type === 'general' ? 'She counts your change in three-four time. “Nella Voss. I sing Thursdays, seven to ten at the Goldfield Studio. Come by when the shop is shut.”' :
    s.vegasGig ? '“A real dressing room! It’s a broom cupboard, but it’s on the contract.”' : 'Nella rests two fingers on the microphone. “Leave the door open. The night shift likes to listen from outside.”');
  if (S.B.type === 'studio' && s.vegasGig) {
    offer(d, 'Listen to the Vegas set', () => {
      if (!s.heardVegas) { s.heardVegas = true; journal('I heard Nella sing the west-cage song in Vegas.'); }
      ev({ t: 'sfx', s: 'chorus' });
      const verse = s.warned ? 'She hums the verse that never made it into Linda’s book.' : s.carbonGiven ? '“Words and music, Nella Voss.” She takes her time saying it.' : 'She sings the name of the west cage slowly enough for a stranger to catch it.';
      return speech(e, 'The pianist waits for her heel to come down. ' + verse + (s.encouraged === 'solo' ? ' She holds the high note on her own. Even the glasses stop clinking.' : ' She leaves room for the answer. In the second row someone has learned it.'));
    });
  }
  if (S.B.type === 'studio' && !s.vegasGig) {
    offer(d, 'Stay for a song', () => speech(e, nellaVerse()));
    if (s.heardShow !== undefined && c.day > s.heardShow && !s.encouraged) {
      d.text += ' “You came back. That gap before the second verse. What did it sound like from out there?”';
      const answer = how => {
        s.encouraged = how;
        journal('Nella wants one paid set in Vegas. Ask at the Vegas Studio desk, then bring her the terms.');
        const response = how === 'solo' ? 'She tries the note again and holds it until the room goes still.' : 'She holds out her hand for a beat and the room comes in together.';
        return speech(e, response + ' “If you’re ever at the Vegas Studio, see what one night pays. An actual number. I’ve done enough for exposure.”');
      };
      offer(d, 'The whole room knew the words. Leave a little space.', () => answer('room'));
      offer(d, 'I wanted to hear how you would finish it yourself.', () => answer('solo'));
    }
  }
  if (s.booking && !s.vegasGig) offer(d, 'Offer her the Vegas engagement', () => {
    handInPaper(CONTRACT); s.vegasGig = true; journal('Nella took the Vegas engagement. She rehearses at the Vegas Studio from five to ten.' + (s.dead?.len ? '' : ' Len has the Goldfield Thursday slot.'));
    return speech(e, '“Travel paid? My name on the door?” She reads those bits twice. “Tell them yes. I’ll do the chorus in my own key.”');
  });
  if (s.warned) d.text += ' She taps the private tune on her wrist when she sees you.';
  if (s.carbonGiven) d.text += ' Your carbon hangs in a little frame beside her things.';
  if (s.readLedger && !s.warned && s.ledger !== 'bargain') offer(d, 'Tell her what Linda owns', () => {
    s.warned = true; journal('I warned Nella about the claim on her songs. She kept her next verse off the contract.');
    return speech(e, 'She rubs the old pink ink on her thumb. “She can have the six dollars. The next verse is going to be instrumental.” She hums it into your ear so you’ll know it.');
  });
  if (s.ledger === 'bargain' && !s.carbonGiven) offer(d, 'Give her the carbon release', () => {
    handInPaper(RELEASE); s.carbonGiven = true; journal('I put the carbon release in Nella’s hands.');
    return speech(e, 'She reads the crossed-out line. Then she signs the bottom in her own ink. “Now there are two copies.”');
  });
  return d;
}
function studioBooking(e, d) {
  const s = story();
  if (!s.encouraged || s.booking || s.dead?.nella) return;
  offer(d, 'Ask what one set pays Nella Voss', () => {
    s.booking = true;
    addItem(G.p, mkQuest(CONTRACT, 'private', 'One set at the Vegas Studio. Fee: thirty gold. Return coach fare included. Space for the singer’s signature.'));
    journal('The Vegas Studio offered Nella thirty gold and coach fare. Bring the offer to her in Goldfield.');
    return speech(e, '“Thirty and the coach both ways.” The booking clerk puts it in writing. “Get her own yes on that. Singers get to say yes themselves.”');
  });
}

// A pocket transceiver. Only the west-cage channel accepts a reply; the network is one-way.
const NETWORK_AFTER = {
  ghost: 'The network keeps the three-o’clock slot empty. Someone has left a child’s song on the station tape.',
  yoko: 'Imperial time signal. At midnight the carrier cuts out on schedule.',
  linda: '“Basin Network, brought to you by the Mall.” The time signal has a sponsor now.',
  dyslexio: 'Two announcers read the same bulletin in different orders. Both sign off on the same beat.',
  pilot: 'A recorded voice asks where the Mic went. A second voice says, “No spoilers.”',
  face: 'Two hosts share the midnight desk. One is teaching the other how to leave room for applause.',
  g_studio: 'The continuity announcer introduces tonight’s new episode. The magician has second billing.',
  g_bouncers: 'The network carries an ordinary door-policy notice. Rhyolite Deep is closed to callers.',
  g_nightshift: 'Half a dozen stations claim to own this frequency. They agree about the weather.',
};
function radioSignal(freq) {
  const s = story(), h = clock().h, ending = G.micEnding || G.ended;
  if (!freq) return { channel: 'Power off', text: 'The needle rests against its stop.' };
  if (ending === 'self') return { channel: 'Dead air', text: 'Only the noise of your own receiver. Even the space between stations sounds empty.' };
  if (S.kind === 'dun') return { channel: 'No reception', text: 'The rock swallows the carrier. Try the surface.' };
  if ((ending === 'g_temple' || ending === 'yoko') && h < 3 && (freq === 660 || ending === 'g_temple')) return { channel: 'Midnight gap', text: 'The Tonopah signal has dropped out. The dial lamp stays lit.' };
  if (ending === 'g_temple') return { channel: 'Archive playback', text: 'A time check from the First Season. An index number follows. The tape winds back.' };
  if (freq === 660) {
    if (ending && NETWORK_AFTER[ending]) return { channel: 'Basin Network', text: NETWORK_AFTER[ending] };
    if (h < 3) return { channel: 'Tonopah carrier', text: 'The midnight gap. A hum where the announcer should be.' };
    return { channel: 'Basin Network', text: s.rollCall === 'posted' ? '“Correction to the Goldfield roll. Three workers were brought up in the west cage.”' : '“Goldfield night shift dismissed early. All hands accounted for.” The announcer turns a page.' };
  }
  if (freq === 1040) {
    let text = 'The dance-hour pianist plays the change back from a ten-dollar bill.';
    if (s.vegasGig && !s.dead?.nella) text = 'Tonight’s listings name Nella Voss at the Vegas Studio. Tickets at the door.';
    else if (!s.dead?.nella) text = 'Community calendar. Nella Voss sings at the Goldfield Studio, Thursdays from seven till ten in the evening.';
    return { channel: 'Dance Hour', text };
  }
  if (freq !== 810) return { channel: 'Between stations', text: 'A little hiss and a click each time you move the dial.' };
  if (h >= 4) return { channel: 'West cage · off shift', text: 'A timer clicks. Somebody has pencilled “midnight to four, Goldfield” beside the dial.' };
  if (S.kind !== 'ext') return { channel: 'Weak carrier', text: 'The walls break up the little signal. Try the road outside Goldfield.' };
  const {x, z} = S.player, site = locBy('facility'), dist = Math.hypot(x / CELL - site.cx - .5, z / CELL - site.cy - .5);
  const inRealm = REGIONS[regionAt(x, z)]?.id === 'goldfield';
  if (dist > 1 && !inRealm) return { channel: 'Out of range', text: 'No local carrier. The pencilled call sign belongs to a Goldfield mine.' };
  if (dist > 1 && heightAt(x, z) < site.h + 5) return { channel: 'Broken carrier', text: '“…cage … still down…” Higher ground would help. The antenna stands at the entrance to Old Facility 12.' };
  if (s.rollCall === 'posted') return { channel: 'West cage', text: 'Three taps on the channel. The shift is above ground.' };
  return { channel: 'West cage · clear', roll: true, text: '“Ruth Vale, Ed Shaw, Mae Bell. Three of us, west cage. The hoist office has gone home.” The voice reads the list again.' };
}
function listenRadio(freq) {
  const s = story(); s.frequency = freq;
  const signal = radioSignal(freq);
  if (signal.roll && !s.rollCall) {
    s.rollCall = 'heard';
    journal('810 kHz, west cage: Ruth Vale, Ed Shaw, Mae Bell. ' + (s.dead?.len ? 'Take the list to the Goldfield tavern keeper.' : 'Len Pike keeps the shift board at the Goldfield tavern after 6 AM, or the Studio during the Thursday set.'));
  }
  if (signal.channel === 'Broken carrier' && !s.radioLead) {
    s.radioLead = true; discover(locBy('facility').id); journal('A weak Goldfield transmission mentioned a cage. Try 810 kHz outside Old Facility 12 between midnight and four.');
  }
  return signal;
}
function answerRadio() {
  const s = story();
  if (s.answeredRadio || !radioSignal(s.frequency).roll) return;
  s.answeredRadio = true; journal('I read the names back. A woman in the west cage answered me.');
  ev({ t: 'sfx', s: 'radio' });
}
function radioSound(freq, signal) {
  if (!freq) return 'click';
  if (signal.roll || signal.channel === 'West cage') return 'cageCall';
  if (signal.channel === 'Dance Hour') return 'danceIdent';
  if (signal.channel === 'Basin Network') return 'networkIdent';
  return 'radio';
}
function radioTick() {
  const freq = G.stories?.frequency;
  if (!freq) return;
  const sig = listenRadio(freq);
  if (S.lastBroadcast === sig.text) return;
  S.lastBroadcast = sig.text;
  msg(freq + ' kHz · ' + sig.text); ev({ t: 'sfx', s: radioSound(freq, sig) });
}

// Slides are snapshots at handover. Private choices never become public rumours.
function storySlides(ending) {
  const s = G.stories;
  if (!s) return [];
  const slides = [], add = (art, line) => slides.push([art, line]);
  if (s.letter === 'delivered') {
    const after = ending === 'ghost' ? 'He carried it through his last bow. Linda kept the seat by the aisle empty until the house lights came up.' :
      ending === 'g_temple' ? 'It never went into the Archive. Linda had addressed it to one person and one person read it.' :
      'Whatever became of the microphone, two people knew what was in the envelope. Neither ever put it on the air.';
    add('c_linda', 'Linda still had the torn-off strip of gum from the flap. ' + after);
  } else if (s.ledger === 'sealed') add('c_linda', s.letter === 'carried' ? 'Linda’s envelope was still in your pocket when the Mic changed hands. The receipt in her drawer had a blank where a delivery signature should have been.' : 'Linda kept the pink ribbon in her desk. Once, she had given somebody every reason to look, and received her book back unopened.');
  else if (s.ledger === 'bargain') add('c_linda', s.carbonGiven ? 'Two copies of Nella’s release survived, one in the Mall’s books and one bearing Nella’s own signature. The small print stopped at six dollars.' : 'The Mall kept the crossed-out clause on file. Nella’s carbon copy was still folded in your pocket.');
  else if (s.warned) add('c_linda', 'Linda’s ledger accounted for every song Nella had signed away. One tune, hummed privately after your warning, never appeared on its pages.');
  else if (s.ledger === 'quiet' || s.readLedger) add('c_linda', s.ledger === 'quiet' ? 'The ribbon went back around the ledger. The claim on Nella’s songs stood. You could still remember the exact shape of her thumbprint.' : 'You learned what a six-dollar lesson could cost. At the moment the Mic changed hands, the open account was still in your keeping.');
  if (s.advice) add('c_lindalite', s.advice === 'leave' ? 'Linda Lite bought a peach on her afternoon off. The grocer gave her the bruised one for half price. She kept the receipt. It was the first one she had ever signed as a customer.' : 'Linda Lite went back to opening her own front door. In the employee photograph her badge sat a little crooked. She liked it that way.');
  if (s.advice && s.toldLite !== undefined && s.origin !== s.toldLite) slides[slides.length - 1][1] += ' You later changed the story you told in the desert. She kept the advice you gave her in person.';
  if (!s.advice && s.origin !== undefined) add('n_caterpillar', s.origin === 2 ? 'The Caterpillar was asked where you came from. He blew a smoke ring and let the question go through it.' : 'Asked where you came from, the Caterpillar repeated your own words. “' + originLine(s.origin) + '” He left the telling of the rest to you.');
  if (s.dead?.nella) add('fa_mining_studio', 'Somebody left the Goldfield microphone set at Nella’s height. On Thursdays the first minute belonged to her.');
  else if (s.vegasGig) {
    const chorus = s.dead?.len ? ' She kept a spare stool in the wings.' : ' In Goldfield, Len took the chorus down an octave. By winter people were singing it both ways.';
    const visit = s.heardVegas ? ' She kept the stub from the night you came to hear her.' : '';
    add('fa_vegas_studio_neon', 'Vegas printed Nella Voss on the bill in letters she could see from the cheap seats.' + chorus + visit);
  }
  else if (s.heardShow !== undefined) add('fa_mining_studio', s.booking ? 'Nella had an offer waiting in Vegas. She had still to give her answer when the house lights came up in Goldfield.' : s.encouraged === 'solo' ? 'Nella kept her Thursday set. People waited all week for the note she had once been afraid to hold.' : 'Nella kept her Thursday set. On the line where she lost the words that first time, she left a beat for the room to sing.');
  if (s.dead?.len && !s.rollCall) add('d_console', 'Len Pike left a groove in the shift board where his pencil always rested. Somebody laid his pencil back in it.');
  if (s.rollCall === 'posted') {
    let line = 'The shift board carried three thumbprints beside the west cage. Paper, pencil and a dirty sleeve had got three people home.';
    if (s.rescuer === 'keeper') line += ' The tavern keeper kept Len’s board by the telephone.';
    else if (s.dead?.len) line += ' After Len died, the three prints stayed on his board.';
    if (s.dead?.ruth) line += ' Later, someone pencilled a small cross beside Ruth’s print.';
    else if (s.metRuth) line += s.answeredRadio ? ' Ruth remembered the voice that read her name back, and the face she finally put to it.' : ' Ruth kept a place on the tavern bench for the person who carried her name.';
    if (ending === 'self' || ending === 'g_temple') line += ' The families kept the paper copy.';
    add('d_console', line);
  } else if (s.rollCall === 'heard') add('d_console', 'Your notebook still held three names and a cage number. When the Mic changed hands, the hoist office had yet to receive that list.' + (s.dead?.len ? ' Len’s pencil lay beside the tavern telephone.' : ''));
  return slides;
}
