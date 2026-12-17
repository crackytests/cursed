'use strict';
// ===== DEAD AIR: ripples. The Basin remembers what you did and how you did it.
// - Named human bosses (court + guild stories) parley before they fight: talk them down (Etiquette), scare them off (Streetwise,
//   Strength), pay them off, or fight. Beaten, they go down; spare them, rob them, or finish them. Killing pays a bounty;
//   sparing earns realm standing, and a few days later they turn up in town with a story and something for you.
// - G.deeds is the record. Rumours repeat it, townsfolk recognise you for it, rulers follow up on it with a gift, capitals
//   change their mood, guild halls pay their head dues, and the ending closes with what became of everyone.
// - Guilds pitch for the Mic of Rhyolite: four more endings. Loaded after guilds.js. =====

// ---------- the people you can spare ----------
// at: building type they turn up in (in the quest giver's town). gift: what they press on you the first time.
const NAMED = {
  'The Pan Handler': { short: 'the Pan Handler', at: 'tavern',
    hail: 'Easy, easy. It\'s a pan. You know what a pan is worth to a man who never had one?',
    report: '"You let the Pan Handler walk." (JB considers this for a long time.) "Good. A cat understands second chances. We get nine."',
    back: ['You! You\'re the one who let me go. I wash dishes here now. Turns out I like pans better clean. Here: the crew\'s stash, before they could spend it.', 'Dishes don\'t fight back. I recommend it.'], gift: () => 120,
    rumorSpared: 'The Pan Handler washes dishes at the tavern in Jackpot now. Somebody gave him a second chance and he took it.', rumorKilled: 'The Pan Handler\'s crew broke up after he died. Somebody did the Baron\'s dirty work, and did it for good.',
    epiSpared: 'The Pan Handler washed dishes in Jackpot for nine years and never stole another pan. He did once steal a colander, but he brought it back.', epiKilled: 'Nobody in Jackpot talks about the Pan Handler. The Founding Pan is back in the kitchen. The lasagna does not taste quite the same.' },
  'HU-MAN Batch 5 (Improved)': { short: 'Batch Five', at: 'tavern',
    hail: 'Citizen! I am HU-MAN. The newer one. Focus groups prefer my jaw by eleven points. Please step aside.',
    report: '"You... didn\'t break him?" (He looks at his hands for a while.) "Where will he go? ...Every show needs a backup. Maybe he can be mine."',
    back: ['They told me I was improved. I tried being improved in a tavern. Nobody wanted it. I am learning to be a man instead. It is hard. Take this; the Committee sent it to me and I do not want it.', 'Nine percent of people prefer me. I found them. We have a club.'], gift: () => Object.assign(mkJewel('ring', 'fort_end'), { title: 'The Improved Ring' }),
    rumorSpared: 'There\'s a second HU-MAN drinking in Winnemucca. Same jaw. Quieter. Says he\'s "learning". Nobody knows what to make of him.', rumorKilled: 'The Sequel Committee lost their new HU-MAN in a cave. They say the old one paid someone to make sure.',
    epiSpared: 'Batch Five never became Duke. He opened a support group for the improved. Attendance was eleven points above projections.', epiKilled: 'The Sequel Committee never shipped another HU-MAN. Somewhere in a cave there is a jaw that tested very well.' },
  'The Stunt Coordinator': { short: 'the Stunt Coordinator', at: 'tavern',
    hail: 'Whoa, whoa! We have permits! Mostly! Do you know what this jump is going to do for the ratings?',
    report: '"You talked him down. Nobody jumps me today." (The shark relaxes, a little.) "Thank you. Truly."',
    back: ['I quit stunts. I teach swimming lessons now. Nobody jumps anything. Have my old megaphone; I don\'t need to yell any more.', 'Kick, kick, kick. Nobody gets jumped.'], gift: () => Object.assign(mkWeapon('mace', 'chrome'), { title: 'The Megaphone' }),
    rumorSpared: 'The stunt man who wanted to jump the Count teaches swimming at Pyramid now. The kids love him. The Count watches from the tub.', rumorKilled: 'The stunt crew at Pyramid packed up after their coordinator didn\'t come back. Nobody\'s jumping anything there now.',
    epiSpared: 'The Stunt Coordinator taught three generations of Pyramid children to swim. None of them ever jumped a shark.', epiKilled: 'The ramp at Pyramid rotted where it stood. Nobody ever finished the jump.' },
  'Miss Nose, Hall Monitor': { short: 'Miss Nose', at: 'general',
    hail: 'Where is your hall pass? Do you HAVE a hall pass? I didn\'t think so.',
    report: '"You didn\'t hurt Miss Nose? Is that allowed? Can you be nice to someone who took the key? Is that what grown-ups do?"',
    back: ['...Fine. I was wrong about the key. The generator runs either way. Here is a hall pass. The best kind: the kind nobody sees. Don\'t make me regret it.', 'Walking, not running. Thank you.'], gift: () => mkMisc('potion_invis', 2),
    rumorSpared: 'Miss Nose minds the store in Lovelock now. Still checks your hall pass. Lets you through anyway.', rumorKilled: 'Nobody checks hall passes in Lovelock any more. Miss Nose went into a cave over a bathroom key and didn\'t come back.',
    epiSpared: 'Miss Nose became the gentlest hall monitor in the Basin. She still asked for the pass. She never once checked it.', epiKilled: 'Lovelock never had another hall monitor. The children ran in the halls. It was, on balance, fine.' },
  'The Director': { short: 'the Director', at: 'tavern',
    hail: 'CUT! Who let you on set? Do you know the day rate on this saucer?',
    report: '"The Director lives? Then he shall make a picture about ME. A true one. My good side. I have only good sides."',
    back: ['I\'m shooting a new picture: THE GREEN MAN WHO WAS RIGHT. The Duke\'s idea. He\'s very good in it. Here, an advance on your consulting fee.', 'Action! ...No? Just me? Okay.'], gift: () => 150,
    rumorSpared: 'The Director\'s making a picture about the Duke of Caliente now. The Duke plays himself. Badly. Everyone\'s going to see it.', rumorKilled: 'INVASION OF THE GREEN MEN never got finished. The Director\'s still in that cave, and so is the ending.',
    epiSpared: 'THE GREEN MAN WHO WAS RIGHT premiered in Caliente to a standing ovation from one Duke. It ran for forty years.', epiKilled: 'INVASION OF THE GREEN MEN was never finished. Collectors still argue about the ending.' },
  'The Man in the Stained Suit': { short: 'the man in the stained suit', at: 'tavern',
    hail: '(He keeps brushing at the stain.) It won\'t come out. Mr. White sent you. Of course he did. He can\'t stand to look at me.',
    report: '"You let him go." (Mr. White removes one glove, looks at it, and puts it back on.) "Perhaps the stain was not the man\'s fault. Thank you for being... clean about it."',
    back: ['I took the suit off. I wear denim now. Denim forgives everything. Mr. White pays me to stay out of his sight. I\'d like you to have a share.', 'Denim. Honestly. Try it.'], gift: () => 100,
    rumorSpared: 'One of Mr. White\'s men in Goldfield wears denim now. Just denim. Mr. White pays him to stay out of sight.', rumorKilled: 'Mr. White\'s men in Goldfield won\'t talk about the one with the stain. Their own suits have never been cleaner.',
    epiSpared: 'The man from the stained suit wore denim for the rest of his life and never once looked back.', epiKilled: 'Goldfield never saw another stain. Mr. White kept looking for one.' },
  'Big Earl, Bar-Brawl King': { short: 'Big Earl', at: 'tavern',
    hail: 'You\'re Union. I can smell the clipboard. Come on then, champ. Or buy me a drink and walk away.',
    report: '"You let Big Earl walk?" (A long pause.) "...The Union could use a man that size on a door. I\'ll make a call."',
    back: ['Earl\'s door. Earl\'s rules. The Union hired me, can you believe it? Best bouncer they\'ve got. Drinks are on me, every time.', 'Nobody gets past Earl. Except you.'], gift: () => mkMisc('potion_heal', 3),
    rumorSpared: 'Big Earl works the door for the Union now. The bar fights stopped overnight. Somebody beat him fair and let him keep his pride.', rumorKilled: 'Big Earl\'s dead. The bars are quieter. A few folks miss the fights.',
    epiSpared: 'Big Earl kept the door for thirty years. Nobody got past him. He let you in every time without asking.', epiKilled: 'They still talk about Big Earl in the bars. The stories get bigger every year. So does Earl.' },
  'The Night Manager': { short: 'the Night Manager', at: 'tavern',
    hail: 'Union muscle. In my fence. Tell you what: I\'ll give you a cut to walk away. Twenty percent. That\'s management.',
    report: '"You let the Night Manager go?" (They look at each other.) "Union says we don\'t beat on people who\'ve given up. Union also says... fine. It\'s done."',
    back: ['No hard feelings. Okay, some hard feelings. But you didn\'t put me in the ground, and in my line of work that\'s a favour. Here\'s one back.', 'Business is business.'], gift: () => 150,
    rumorSpared: 'The old Night Manager drinks alone these days. Lost the fence, kept his teeth. He tips well.', rumorKilled: 'The Night Shift lost their Night Manager to the Union. The laundromats have been quiet. Too quiet, some say.',
    epiSpared: 'The old Night Manager went straight. Mostly. He ran an honest laundromat in a town nobody visits.', epiKilled: 'The Night Shift never named another Night Manager. They just left the office empty.' },
  'Shop Steward Brick': { short: 'Brick', at: 'tavern',
    hail: '(He does not move.) The Charter stays. That\'s the job. ...Unless you\'ve got a better job?',
    report: '"Brick walked? Brick never walks. You must have said something good."',
    back: ['I quit the Union. Turns out I like standing still for money, not for principles. The Shift has me minding a dryer. Here.', '(He does not move. He nods, though.)'], gift: () => 90,
    rumorSpared: 'Shop Steward Brick quit the Union. He minds a dryer for the Night Shift now. He doesn\'t move. The dryer doesn\'t either.', rumorKilled: 'They found Brick right where he always stood. He never moved, not even at the end.',
    epiSpared: 'Brick minded a dryer for the rest of his life. It was never once stolen.', epiKilled: 'The Union put up a statue of Brick, in the exact spot he stood. Nobody could tell the difference.' },
  'The Editor': { short: 'the Editor', at: 'tavern',
    hail: 'Shh. I\'m working. Every broadcast has a better version inside it. I\'m just finding it. You\'d like to be in a better version, wouldn\'t you?',
    report: '"You spared the Editor?" (The keeper writes it down.) "Continuity notes that. Perhaps he can learn to leave things as they happened."',
    back: ['I don\'t cut any more. I watch. It\'s terrible, all of it, exactly as it happened. I\'ve never been happier. Take these; they kept me awake through the worst of it.', 'Everything as it happened. Every awful frame.'], gift: () => mkMisc('potion_magicka', 3),
    rumorSpared: 'The Studio\'s old Editor sits in the tavern watching the broadcasts all night. Doesn\'t touch a frame. Just watches.', rumorKilled: 'The Studio lost its Editor. The old broadcasts are safe now. Nobody\'s sure whether that\'s a good thing.',
    epiSpared: 'The Editor watched every broadcast ever made, uncut, and wrote a review of each. He was kind to all of them.', epiKilled: 'Nobody ever cut the old broadcasts again. They are as long and as strange as they always were.' },
  'The Repo Man': { short: 'the Repo Man', at: 'bank',
    hail: 'Ah. The new District Manager. I have a clause for this. (He licks a finger and turns a page.) Clause nine: everything is negotiable.',
    report: '"The Repo Man walks?" (A dryer stops.) "...We can work with a man who has a clause for everything."',
    back: ['Clause twelve: when spared, return the favour. Here. It is a deed to nothing in particular, but it cashes.', 'Everything is negotiable. Even this conversation.'], gift: () => 250,
    rumorSpared: 'The Repo Man works at the bank now. Reads every contract twice. Nobody\'s been repossessed in weeks.', rumorKilled: 'The Repo Man is dead. The Night Shift has its safehouses back, and the bank has a lot of unclaimed paperwork.',
    epiSpared: 'The Repo Man wrote the Basin\'s banking laws. Every one of them has a clause for mercy.', epiKilled: 'Nobody ever repossessed a Night Shift safehouse again. The paperwork is still unclaimed.' },
};
const SPARED = ['spared', 'robbed', 'talked', 'scared', 'bought'];
const DID = { spared: s => `let ${s} walk`, robbed: s => `turned out ${s}'s pockets and let them go`, talked: s => `talked ${s} down`, scared: s => `ran ${s} off`, bought: s => `paid ${s} off`, killed: s => `put ${s} in the ground` };

// ---------- the courts, after ----------
const RIPCOURT = {
  jackpot: { did: 'brought the Founding Pan home', enter: 'Jackpot smells of lasagna.', rumor: 'Jackpot\'s eating again. The Founding Pan came home and the Baron cooked for the whole town.',
    follow: '(JB slides a foil-wrapped square across the desk.) "First lasagna out of the Founding Pan. The town saved you a slice. Don\'t ask what day it was made."', gift: () => mkMisc('potion_fat', 2), epi: 'Jackpot ate from the Founding Pan every Sunday. JB never worked a Monday again.' },
  winnemucca: { did: 'saved the Duke of Winnemucca from his sequel', enter: 'The statue of the Duke in Winnemucca has a new plaque.', rumor: 'The Duke in Winnemucca kept his throne. The new model\'s gone, one way or another.',
    follow: f => f.hugh ? '"Friend." (He tries the word out.) "Friend. Hugh had a quiet week. I liked it. The Committee sent me this; I want you to have it."' : '"CITIZEN! The ratings are up eleven points since you saved me! Take this; the Committee sent it."', gift: () => 150,
    epi: f => f.hugh ? 'Duke Hugh ruled Winnemucca for thirty years: untested, unimproved, and well liked.' : 'HU-MAN stayed HU-MAN. The focus groups loved him to the end.' },
  pyramid: { did: 'stopped them jumping the Count', enter: 'The stunt ramp at Pyramid is a diving board now. Nobody uses it.', rumor: 'Nobody\'s jumping the shark in Pyramid. The Count\'s tub is quiet again.',
    follow: '(Bruce surfaces.) "It\'s been quiet. I\'ve been reading. Did you know sharks never stop swimming? I stopped. It\'s lovely. Here: these came up from the bottom of the lake."', gift: () => mkMisc('gem_turq', 2), epi: 'Count Bruce was never jumped. He lived to a great age, in a tub, reading.' },
  lovelock: { did: 'got the bathroom key back', enter: 'Lovelock has a new sign: RESTROOMS OPEN. Underneath, in crayon: THANK YOU.', rumor: 'The bathrooms in Lovelock are open again. The Boy-Baron cried. Is that weird? It\'s not weird.',
    follow: '"Did you know the generator still works? With the bathrooms open? Why did they lie? Do you want a juice box? You can have two juice boxes. Is two enough?"', gift: () => mkMisc('potion_fat', 2), epi: 'Lovelock\'s bathrooms were never locked again. The Boy-Baron grew up to ask very good questions.' },
  tahoe: { did: 'brought back the reel of the rescue', enter: 'The lodge at Tahoe keeps its curtains open now.', rumor: 'The Duke of Tahoe seems lighter lately. Somebody brought him something he\'d been missing.',
    follow: f => f.reelWatched ? '"I watch it sometimes. Not often. His hands, and then mine. Thank you. This was in the can with the reel; it belongs with you."' : '"It\'s still sealed. I check on it. Knowing it is there is enough. This was in the can with the reel; it belongs with you."', gift: () => mkMisc('gem_jade', 1),
    epi: f => f.reelWatched ? 'Duke New Face watched the reel once a year and never needed to again. His hands were steady.' : 'The reel stayed sealed in the lodge at Tahoe. New Face never opened it. He didn\'t need to.' },
  austin: { did: 'did what the Chat decided', enter: 'The big screen in Austin scrolls your name now and then. Usually spelled wrong.', rumor: 'Chat in Austin won\'t stop talking about you. Then again, Chat won\'t stop talking.',
    follow: '<pogfrog> ITS THEM\n<mod_mandy> Chat. Behave.\n<backseat_bob> we made u a thing\n(A gold record drops out of the bottom of the screen.)', gift: () => mkMisc('gold_record', 1), epi: 'The Chat of Austin governed by poll for a century. Your poll is still pinned.' },
  eureka: { did: 'broke BULK-01', enter: 'Eureka\'s smokestacks are running half-time. Tycoon X calls it "a pause".', rumor: 'Eureka\'s runaway suit is scrap. Tycoon X says "spoilers", but he\'s smiling.',
    follow: '"Spoilers." (He slides a box across. Inside: a piece of BULK-01, still warm.) "For your mantel. Or your anvil."', gift: () => mkMisc('tr_core', 2), epi: 'Tycoon X never built another BULK. He said it was for business reasons. Spoilers.' },
  ely: { did: 'brought Santa\'s List to Ely', enter: 'Ely\'s Christmas tree has a pumpkin on top again.', rumor: 'The Pumpkin King in Ely got his List. Nobody\'s sure if it\'s Christmas or Halloween there now. Both, maybe.',
    follow: f => f.pumpkinSanta ? '"HO. HO. HO." (Better this time.) "I have been practising! The children are confused but supportive. Here is a present. I wrapped it in a pumpkin."' : '"Halloween was wonderful this year. Everyone said so. Here; I brought you something back from home."', gift: () => mkMisc('potion_invis', 1),
    epi: f => f.pumpkinSanta ? 'The Pumpkin King was Santa for nine Christmases. Every present came in a pumpkin. Nobody complained.' : 'The Pumpkin King went home to Halloween and came back to Ely every winter, to visit.' },
  gabbs: { did: 'brought Kuma home', enter: 'The clock tower in Gabbs has a new notice: LOST & FOUND. PEE BOY & KUMA, INSPECTORS.', rumor: 'Pee Boy and Kuma are back on the case in Gabbs.',
    follow: '"Kuma wanted to thank you personally. Kuma is shy. Here is what Kuma found while lost. It is a map. It might be a map. It might be a stain."', gift: () => 120, epi: 'Pee Boy and Kuma solved four hundred cases in Gabbs. Kuma always came out.' },
  caliente: { did: 'got the Duke\'s ray-gun back', enter: 'In Caliente the saucer\'s lights stay on all night.', rumor: 'The Duke of Caliente has his ray-gun back. He points it at the moon every night. Nothing happens. He seems happy.',
    follow: '"TAKE ME TO YOUR... no. YOU are the leader of nothing, and I respect it. Here: a commemorative zap."', gift: () => Object.assign(mkJewel('ring', 'res_shock'), { title: 'Commemorative Zap' }), epi: 'Duke Roscoe pointed his ray-gun at the moon every night of his reign. On the last night, the moon blinked.' },
  goldfield: { did: 'took care of the stain on Mr. White\'s suit', enter: 'Goldfield\'s obelisk has been scrubbed white again.', rumor: 'Goldfield\'s quieter. Mr. White\'s men walk around in very clean suits.',
    follow: '"You may wipe your feet." (Mr. White hands you a small, very clean envelope.) "For services rendered. Discreetly."', gift: () => 150, epi: 'Mr. White never found another stain. He kept looking.' },
  searchlight: { did: 'found Mystery Shopper #7', enter: 'Searchlight\'s searchlights spell out FIVE STARS on the clouds.', rumor: 'Searchlight got five stars. The Countess framed the review and hung it over the throne.',
    follow: '"Five stars! FIVE! Queen Linda sent a fruit basket! Here, take the fruit. I\'m keeping the basket."', gift: () => mkMisc('potion_heal', 2), epi: 'Searchlight stayed the best-reviewed franchise in the Basin. Countess Linda Lite never stopped saying thank you.' },
};
// ---------- the guilds, after ----------
const RIPGUILD = {
  studio: { head: 'The Studio Guild has a new Showrunner. First thing they did was cancel the laugh track.', banned: 'The Studio Guild keeps a list of people who aren\'t allowed on set. There\'s a new name on it.',
    epi: 'As Showrunner, you never once ran a rerun.', epiBanned: 'The Studio Guild cut you out of every broadcast. You were never on television again.',
    pitch: '"The Mic? Every broadcast ever made, in one hand. Give it to the Guild and we will air something new every night, forever. The Basin will finally have a show worth staying up for."' },
  temple: { head: 'The Temple has a new High Continuity. They say the whole Basin got catalogued in a week.', banned: 'The Temple wrote a name in the Book of Discontinuities. They say it\'s yours.',
    epi: 'As High Continuity, you made sure nothing that happened was ever forgotten, even the embarrassing parts.', epiBanned: 'The Temple of Continuity recorded you exactly once, in the margin, in red.',
    pitch: '"Bring us the Mic and we will archive it with every broadcast that ever went through it. Nothing will ever be lost again. Nothing new will ever air, either. Is that so bad?"' },
  bouncers: { head: 'The Union has a new Boss. They say nobody has got past a door since.', banned: 'There\'s somebody the Union won\'t let in anywhere. Any bar, any door, any town.',
    epi: 'As Union Boss, you kept every door in the Basin. Nobody got in who shouldn\'t, and almost everybody who should.', epiBanned: 'No Union door in the Basin ever opened for you again. You learned to love the back entrance.',
    pitch: '"The Mic? We don\'t want it. We want to stand in front of it. Give it to the Union and nobody goes near the Deep again. Not the crowns, not the Empress. Door policy."' },
  nightshift: { head: 'The Night Shift has a new Owner. The dryers run on time now.', banned: 'The Night Shift stopped laundering for someone. Word is they won\'t even take that person\'s socks.',
    epi: 'As the Owner, you laundered half the Basin\'s money and none of its sins.', epiBanned: 'The Night Shift never washed so much as a sock for you again.',
    pitch: '"Everyone wants the Mic. That makes it the most valuable thing in the Basin. Give it to the Shift and we\'ll sell it. In pieces. To everyone. Nobody gets the whole thing, and we get rich. That\'s peace, the Night Shift way."' },
};
// four more endings: a guild you rose in takes the Mic
Object.assign(ENDINGS, {
  g_studio: { t: 'PRIME TIME', s: 'The Studio Guild puts the Mic on the air at midnight, and the dead air never comes back. There is a new episode every night: the crowns, the mines, the lake that used to be a sea. The Basin finds it is watching itself, and it cannot look away.\n\nThe Ghost gets a recurring role. He is very good. He finally takes his bow every night, and every night he comes back for an encore.\n\nNobody in the Basin sleeps much any more. Nobody minds.' },
  g_temple: { t: 'THE ARCHIVE', s: 'The Temple of Continuity files the Mic in the deepest vault in the Basin, beside every broadcast that ever passed through it. Nothing will ever be lost again. Every word anyone ever said is safe, catalogued and cross-referenced.\n\nNothing new airs. At midnight the broadcast out of Tonopah still drops to dead air, and the Temple writes that down too.\n\nThe Ghost comes to the Archive sometimes, to listen to his old shows. He says they hold up.' },
  g_bouncers: { t: 'DOOR POLICY', s: 'The Union puts a door on Rhyolite Deep and a Bouncer on the door, and the Bouncer does not move. The crowns send armies. The armies are told they are not on the list.\n\nThe Engine sleeps under the best door staff in history. The Mic stays down there with it, and nobody uses it, because nobody gets in.\n\nThe Ghost asks to be let in, once. He is not on the list either. He takes it well.' },
  g_nightshift: { t: 'FENCED', s: 'The Night Shift sells the Mic of Rhyolite. In pieces. To everyone. Every crown in the Basin buys a piece, and every crown is sure theirs is the important one.\n\nNo one ever has the whole thing, so no one can wake the Engine, and so there is peace: the expensive kind, the Night Shift kind. The laundromats never close again.\n\nThe Ghost buys a piece too. It is the part with the off switch. He keeps it in his sheet.' },
});

// ---------- the record ----------
const here = () => { const o = hereLoc(); return o ? o : { id: -1, reg: regionAt(S.player.x, S.player.z) }; };
function deed(k, who, q, extra = {}) {
  const loc = q && q.giver ? q.giver.loc : here().id, reg = loc >= 0 ? W.locs[loc].reg : here().reg;
  (G.deeds = G.deeds || []).push({ k, who, loc, reg, t: G.t, q: q ? q.id : null, ...extra });
}
const deeds = () => G.deeds || [];
const lastDeed = who => deeds().filter(d => d.who === who && (SPARED.includes(d.k) || d.k === 'killed')).pop();
// which story quest a named boss belongs to (the slay target, or the guard on a fetch)
function bossQuest(e) { return G.quests.find(q => q.state === 'active' && (q.id === e.qid || (q.guard && q.guard[1] === e.boss && S.o && q.dun === S.o.id))); }

// ---------- parley ----------
const hum = e => e.type === 'mon' && MONSTERS[e.kind].hum;
const _questPopulate2 = questPopulate;
questPopulate = function (S) { _questPopulate2(S); for (const e of S.ents) if (e.boss && hum(e) && bossQuest(e)) { e.parley = 1; e.still = 1; } };
function parleyTick(e, d) {
  e.state = 'idle';
  if (d < 9 && los(e.x, e.z, S.player.x, S.player.z)) { e.yaw = Math.atan2(S.player.x - e.x, S.player.z - e.z); if (!e.hailed) { e.hailed = 1; msg(`${e.boss}: "${(NAMED[e.boss] || {}).hail || 'That\'s close enough. Say your piece, or draw.'}"`); msg('(Talk with E, or draw steel.)'); } }
}
function bribeCost(e) { return 40 + MONSTERS[e.kind].lvl * 25; }
function resolveBoss(e, how) {
  const q = bossQuest(e);
  if (q) { q.how = how; if (q.kind === 'slay') { q.got = 1; journal(`${e.boss}: ${{ talked: 'talked down', scared: 'ran off', bought: 'paid off', spared: 'beaten and spared', robbed: 'beaten, robbed and let go' }[how]}. Back to ${q.giver.n}.`); } }
  deed(how, e.boss, q, { mon: e.kind });
  S.ents.splice(S.ents.indexOf(e), 1); ev({ t: 'sfx', s: 'door' });
}
function parleyTalk(e) {
  const p = G.p, N = NAMED[e.boss] || {}, d = { title: e.boss, who: e, text: N.hail || 'That\'s close enough. Say your piece.', opts: [] }, fight = () => { e.parley = 0; alertMon(e); return null; };
  const tryIt = (key, skillId, ch, ok, fail) => () => {
    e.tried = e.tried || {}; e.tried[key] = 1; useSkill(skillId, 2);
    if (Math.random() * 100 < clamp(ch, 5, 92)) { resolveBoss(e, key); return { ...d, text: ok, opts: [{ n: 'Goodbye', f: null }] }; }
    e.parley = 0; alertMon(e); return { ...d, text: fail, opts: [{ n: '(Fight)', f: null }] };
  };
  const lv = MONSTERS[e.kind].lvl, talk = skill(p, 'etiquette') * .8 + (attr(p, 'per') - 50) / 2 - lv * 2 + 15, fear = skill(p, 'streetwise') * .6 + (attr(p, 'str') - 50) / 2 + p.level * 3 - lv * 3 + 15, cost = bribeCost(e);
  e.tried = e.tried || {};
  if (!e.tried.talked) d.opts.push({ n: `[Etiquette] "Nobody needs to get hurt today. Walk away." (${Math.round(clamp(talk, 5, 92))}%)`, f: tryIt('talked', 'etiquette', talk, `(${e.boss} looks at you for a long moment, then lowers their guard.) "...Yeah. Yeah, all right. I'm going."`, `"Nice speech." (They raise their fists.)`) });
  if (!e.tried.scared) d.opts.push({ n: `[Streetwise] "Leave now, or leave in pieces." (${Math.round(clamp(fear, 5, 92))}%)`, f: tryIt('scared', 'streetwise', fear, `(${e.boss} sizes you up, and doesn't like what they see.) "Fine! Fine. I was leaving anyway."`, '"Big talk." (They come at you.)') });
  d.opts.push({ n: `"Here's ${cost} gold. Go and spend it somewhere else."`, f: () => { if (p.gold < cost) return { ...d, text: '"You don\'t have it. Don\'t insult me."', opts: d.opts }; p.gold -= cost; ev({ t: 'sfx', s: 'gold' }); resolveBoss(e, 'bought'); return { ...d, text: `(${e.boss} counts it twice.) "Pleasure doing business."`, opts: [{ n: 'Goodbye', f: null }] }; } });
  d.opts.push({ n: '(Draw steel)', f: fight });
  return d;
}
function downTalk(e) {
  const d = { title: e.boss, who: e, text: `(${e.boss} is on the ground, done.) "All right! All right. You win."`, opts: [] };
  d.opts.push({ n: '"Get out of here. Don\'t let me see you again."', f: () => { resolveBoss(e, 'spared'); return { ...d, text: '(They pick themselves up and limp away without looking back.)', opts: [{ n: 'Goodbye', f: null }] }; } });
  d.opts.push({ n: '"Empty your pockets first."', f: () => { const P = e.pocket || { items: [], gold: 0 }; G.p.gold += P.gold; for (const it of P.items) addItem(G.p, it); resolveBoss(e, 'robbed'); return { ...d, text: `(They turn out their pockets: ${P.gold} gold${P.items.length ? ' and ' + P.items.map(itemName).join(', ') : ''}. Then they go.)`, opts: [{ n: 'Goodbye', f: null }] }; } });
  d.opts.push({ n: '(Finish them)', f: () => { killEnt(e); return null; } });
  return d;
}
const _onKill = onKill;
onKill = function (e) {
  const q = e.boss && bossQuest(e);
  _onKill(e);
  if (e.storyId) recordLocalDeath(e);
  if (e.role === 'returned' && e.who === EARL) deed('killed', e.who, null, { mon: lastDeed(e.who)?.mon });
  if (e.boss && hum(e)) { if (q) q.how = 'killed'; deed('killed', e.boss, q, { mon: e.kind }); }
  else if (e.type === 'npc' && KO_ROLES.has(e.role)) deed('murder', e.n);
};
const _knockOut = knockOut;
knockOut = function (e) { _knockOut(e); if (e.type === 'npc') deed('ko', e.n); };

// ---------- payouts: a bounty for the dead, standing for the spared ----------
function rippleFinish(q) {
  const who = q.boss || (q.guard && q.guard[1]), N = NAMED[who]; if (!N || !q.how) return;
  const reg = W.locs[q.giver.loc].reg;
  if (q.how === 'killed') { const b = Math.round((q.reward || 300) * .25); G.p.gold += b; q.note = `(A bounty of ${b} gold for ${N.short}, paid in full.)`; }
  else { G.p.rep[reg] = (G.p.rep[reg] || 0) + 3; q.note = (who === EARL ? EARL_FATES[q.how].report : N.report) + `\n\n(Your standing in ${REGIONS[reg].n} rises.)`; }
}
const _courtFinish = courtFinish;
courtFinish = function (rid, q, flags) { rippleFinish(q); _courtFinish(rid, q, flags); deed('court', rid, q, { flags: { ...(flags || {}) } }); };
const _gsFinish = gsFinish;
gsFinish = function (gid, q) { rippleFinish(q); _gsFinish(gid, q); if (q.step === GSTORY[gid].steps.length - 1) deed('head', gid, q); };
const _gsBan = gsBan;
gsBan = function (rid) { _gsBan(rid); deed('banned', rid, null); };

// ---------- rumours, recognition ----------
function deedLine(d) {
  if (d.who === EARL && EARL_FATES[d.k]) return EARL_FATES[d.k].rumor;
  if (d.k === 'court') return RIPCOURT[d.who] && RIPCOURT[d.who].rumor;
  if (d.k === 'head') return RIPGUILD[d.who].head;
  if (d.k === 'banned') return RIPGUILD[d.who].banned;
  if (NAMED[d.who]) return d.k === 'killed' ? NAMED[d.who].rumorKilled : NAMED[d.who].rumorSpared;
  if (d.k === 'murder') return `Somebody killed ${d.who} in ${REGIONS[d.reg].n}. In broad daylight, they say. The guards are jumpy.`;
  if (d.k === 'ko') return `Somebody's been laying folk out cold in ${REGIONS[d.reg].n}. ${d.who} was one of them. People walk in pairs now.`;
  return null;
}
function deedRumor(e) {
  const o = hereLoc(), reg = o ? o.reg : -1;
  const near = deeds().filter(d => (d.reg === reg || ['court', 'head', 'banned'].includes(d.k) || NAMED[d.who]) && (!['murder', 'ko'].includes(d.k) || (d.reg === reg && G.t - d.t < 7 * MIN_DAY)));
  const lines = [...new Set(near.filter(d => !NAMED[d.who] || lastDeed(d.who) === d).map(deedLine).filter(Boolean))];
  return lines.length ? lines[(e.look + Math.floor(G.t / 240)) % lines.length] : null;
}
const _rumor = rumor;
rumor = function (e) { const r = deedRumor(e); return r && Math.random() < .5 ? r : _rumor(e); };
const GIFTS = ['potion_heal', 'potion_fat', 'ration', 'herb_sage', 'potion_magicka'];
function recognise(e) {
  const o = hereLoc(); if (!o || e.recog) return null;
  e.recog = 1; const key = 'L' + e.look; G.recog = G.recog || {}; if (G.recog[key]) return null;
  const mine = deeds().filter(d => d.reg === o.reg && (d.k === 'court' || NAMED[d.who] || d.k === 'murder' || d.k === 'head'));
  const d = mine.pop(); if (!d || Math.random() < .4) return null;
  G.recog[key] = G.t;
  if (d.k === 'murder') { grudge(e); return `(${e.n} goes pale and takes a step back.) "You're the one who killed ${d.who}. Stay away from me."`; }
  const did = d.k === 'court' ? RIPCOURT[d.who].did : d.k === 'head' ? `run the ${GUILDS[d.who].n}` : DID[d.k](NAMED[d.who].short);
  if (d.who === EARL && ['robbed', 'scared'].includes(d.k)) return `(${e.n} steps aside.) "Earl told us how that went. There’s room for you. Just go on through."`;
  const it = mkMisc(GIFTS[e.look % GIFTS.length], 1); addItem(G.p, it);
  return `(${e.n} looks at you twice.) "Wait. You're the one who ${did}! Here, take this. No, I insist." (You receive ${itemName(it)}.)`;
}
const _commonTalk = commonTalk;
commonTalk = function (e) { const d = _commonTalk(e), r = recognise(e); if (r) d.text = r + '\n\n' + d.text; return d; };

// ---------- the ones who come back ----------
function returnsAt(S) {
  if (!S.B) return [];
  const seen = new Set();
  return deeds().filter(d => SPARED.includes(d.k) && NAMED[d.who] && d.loc === S.o.id && G.t - d.t >= 2 * MIN_DAY && !seen.has(d.who) && seen.add(d.who) && lastDeed(d.who) === d)
    .filter(d => d.who !== EARL || !d.q || G.done.includes(d.q))
    .filter(d => genTown(S.o).blds.find(b => b.type === NAMED[d.who].at) === S.B);
}
const _lifePopulate = lifePopulate;
lifePopulate = function (S) {
  _lifePopulate(S);
  syncStoryCast();
  for (const d of returnsAt(S)) { const s = roomSpot(S.g, S.g.rooms[0]); S.ents.push({ id: 'R' + d.who, type: 'npc', role: 'returned', who: d.who, n: d.who.replace(/,.*$/, ''), spr: d.mon ? 'm_' + d.mon : null, look: hash32(d.who), x: s.x, y: 0, z: s.z, yaw: 0, home: s, still: 1, anim: 0, hp: 60, maxhp: 60 }); }
};
function returnTalk(e) {
  if (e.who === EARL) return earlTalk(e);
  const N = NAMED[e.who]; G.met = G.met || {};
  if (!G.met[e.who]) {
    G.met[e.who] = G.t; const g = N.gift(); let got;
    if (typeof g === 'number') { G.p.gold += g; got = g + ' gold'; } else { addItem(G.p, g); got = itemName(g); }
    ev({ t: 'sfx', s: 'gold' }); journal(`Ran into ${e.n} again, in ${S.o.n}. ${got}.`);
    return { title: e.n, who: e, text: `"${N.back[0]}"\n\n(You receive ${got}.)`, opts: [{ n: 'Goodbye', f: null }] };
  }
  return { title: e.n, who: e, text: `"${N.back[1]}"`, opts: [{ n: 'Goodbye', f: null }] };
}
const _talkTo2 = talkTo;
talkTo = function (e) {
  if (e.down && e.boss) return downTalk(e); // beaten beats talked-to: KO clears the parley
  if (e.parley && !e.aggro) return parleyTalk(e);
  if (e.role === 'returned') return returnTalk(e);
  return _talkTo2(e);
};

// ---------- rulers follow up; capitals change their mood ----------
const _courtTalk = courtTalk;
courtTalk = function (e, o) {
  const rid = courtRid(o), q = courtQuest(rid), was = q && q.state, d = _courtTalk(e, o), R = RIPCOURT[rid], done = deeds().find(x => x.k === 'court' && x.who === rid);
  G.follow = G.follow || {};
  if (rid === 'searchlight' && d?.opts?.some(x => x.n === 'Goodbye') && d.opts.length > 1) liteOrigin(e, d);
  if (R && was === 'done' && done && !G.follow[rid] && G.t - done.t >= 2 * MIN_DAY && d && d.opts && d.opts.length > 1) {
    G.follow[rid] = G.t; const f = done.flags || {}, g = R.gift(); let got;
    if (typeof g === 'number') { G.p.gold += g; got = g + ' gold'; } else { addItem(G.p, g); got = itemName(g); }
    d.text = (typeof R.follow === 'function' ? R.follow(f) : R.follow) + `\n\n(You receive ${got}.)\n\n` + d.text; ev({ t: 'sfx', s: 'gold' });
  }
  return d;
};
const _spawnTownsfolk = spawnTownsfolk;
spawnTownsfolk = function () {
  _spawnTownsfolk();
  const o = townHere(); if (!o || !o.capital) return;
  const rid = REGIONS[o.reg].id, R = RIPCOURT[rid]; G.entered = G.entered || {};
  if (R && deeds().some(d => d.k === 'court' && d.who === rid) && G.t - (G.entered[o.id] ?? -1e9) > 12 * 60) { G.entered[o.id] = G.t; msg(R.enter); }
};

// ---------- the guild hall: dues for the head, a pitch for the Mic ----------
const _serviceTalk2 = serviceTalk;
serviceTalk = function (e) {
  const d = _serviceTalk2(e), gid = S.B && guildOf(S.B), mem = gid && G.p.guilds[gid];
  if (!d?.opts || gsBanned(gid)) return d;
  if (S.B.type === 'tavern' && S.o === capitalOf('goldfield') && G.stories?.dead?.len && G.stories.rollCall === 'heard') {
    offer(d, 'Leave the west-cage list with the keeper', () => bringNames(e));
  }
  if (gid === 'studio' && S.o === capitalOf('vegas')) studioBooking(e, d);
  if (!mem) return d;
  if (gid === 'bouncers') unionFollowup(e, d);
  const at = d.opts.findIndex(o => o.n === 'Goodbye'), add = o => d.opts.splice(at < 0 ? d.opts.length : at, 0, o), back = () => serviceTalk(e);
  const say = text => ({ title: e.n, who: e, sub: S.B.n, text, opts: [{ n: 'Back', f: back }] });
  G.dues = G.dues || {};
  if (mem.rank === GUILDS[gid].ranks.length - 1 && G.t - (G.dues[gid] ?? -1e9) >= 7 * MIN_DAY) add({ n: 'Collect your dues (200 gold)', f: () => { G.dues[gid] = G.t; G.p.gold += 200; ev({ t: 'sfx', s: 'gold' }); return say(`"${GUILDS[gid].ranks[mem.rank]}. Your share of the week, as always." (You receive 200 gold.)`); } });
  if (G.mq.stage >= 5 && G.mq.stage <= 7 && mem.rank >= 3 && !G.ended) {
    const mic = G.p.inv.find(i => i.n === 'The Mic of Rhyolite');
    add({ n: mic && G.mq.stage === 7 ? 'The Mic of Rhyolite (you have it)' : 'The Mic of Rhyolite', f: () => ({ title: e.n, who: e, sub: S.B.n, text: RIPGUILD[gid].pitch, opts: (mic && G.mq.stage === 7 ? [{ n: `Give the Mic to the ${GUILDS[gid].n}`, f: () => { removeItem(G.p, mic); ending('g_' + gid); return null; } }] : []).concat([{ n: 'Back', f: back }]) }) });
  }
  return d;
};

// ---------- the epilogue: "What became of them", one painted slide per fate (spr/ep_*.png, dagen.js) ----------
const EPKEY = { 'The Pan Handler': 'panhandler', 'HU-MAN Batch 5 (Improved)': 'batch5', 'The Stunt Coordinator': 'stunt', 'Miss Nose, Hall Monitor': 'missnose', 'The Director': 'director',
  'The Man in the Stained Suit': 'stain', 'Big Earl, Bar-Brawl King': 'earl', 'The Night Manager': 'nightmgr', 'Shop Steward Brick': 'brick', 'The Editor': 'editor', 'The Repo Man': 'repo' };
function courtSlide(rid, f) {
  if (rid === 'winnemucca') return f.hugh ? 'ep_winnemucca_hugh' : 'ep_winnemucca';
  if (rid === 'tahoe') return f.reelWatched ? 'ep_tahoe_watched' : 'ep_tahoe_sealed';
  if (rid === 'ely') return f.pumpkinSanta ? 'ep_ely_santa' : 'ep_ely_home';
  return 'ep_' + rid;
}
function epilogue(endingId = G.micEnding || G.ended) {
  const D = deeds(), out = [];
  for (const rid of Object.keys(RIPCOURT)) { const d = D.find(d => d.k === 'court' && d.who === rid); if (!d) continue; const f = { ...G.mq.flags, ...(d.flags || {}) }, e = RIPCOURT[rid].epi; out.push([courtSlide(rid, f), typeof e === 'function' ? e(f) : e]); }
  for (const who of Object.keys(NAMED)) { const d = lastDeed(who); if (d) out.push(d.k === 'killed' ? ['ep_' + EPKEY[who] + '_k', NAMED[who].epiKilled] : ['ep_' + EPKEY[who] + '_s', who === EARL ? earlEpilogue(d.k) : NAMED[who].epiSpared]); }
  for (const d of D) if (d.k === 'head') out.push(['ep_head_' + d.who, RIPGUILD[d.who].epi]); else if (d.k === 'banned') out.push(['ep_banned_' + d.who, RIPGUILD[d.who].epiBanned]);
  const murders = D.filter(d => d.k === 'murder').length, kos = D.filter(d => d.k === 'ko').length;
  if (murders) out.push(['ep_murder', `In ${murders > 1 ? 'more than one town' : 'one town'}, people still lock their doors when they hear your name.`]);
  else if (kos >= 3) out.push(['ep_ko', 'In the taverns they still tell stories about the stranger who laid people out cold and never once finished the job.']);
  for (const slide of storySlides(endingId)) {
    const court = slide[0] === 'c_lindalite' && out.find(([art]) => art === 'ep_searchlight');
    if (court) court[1] += ' ' + slide[1];
    else out.push(slide);
  }
  return out;
}
// the ending screen gets a "What became of them" button that plays these (ui.js)
const _ending = ending;
ending = function (id) { G.micEnding = id; G.epi = epilogue(id); _ending(id); };
