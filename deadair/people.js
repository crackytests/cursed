'use strict';
// ===== DEAD AIR: the folk of the Basin (ported from srtokyo/people.js) =====
// An NPC's `look` decides who they are, the same way every time: look % 8 is the archetype (and so the sprite
// n_commoner1..8), the rest seeds the name, the job and the quirk. Each archetype knows some subjects and not others,
// can direct you to some places and not others, and warms to one tone (Polite / Normal / Blunt) and bristles at another.

const TOPICS = {
  crown: { ask: 'the crowns', facts: [
    'Seventeen realms and every one of them has a crown on it. Most answer to the Empress, on paper. The paper is in Tonopah.',
    'Queen Linda holds Vegas and Searchlight. She sells everything, and she keeps the receipts. Every receipt.',
    'King Dyslexio rules Elko from a throne made of his own books. He means every word of them. That is the frightening part.',
    'The Regent in Tonopah is a backup of a face. Nobody is sure whose. He keeps better hours than the original ever did.',
    'Pilot X watches Charleston from the Spire behind a mask. He knows how it all ends and he will not tell you.' ] },
  road: { ask: 'the roads', facts: [
    'US-95 runs north to south through the whole Basin. Stay on it after dark. The sage moves when nobody is driving.',
    'A horse is the cheapest thing that will save your life out here. A cart if you have more to carry than your sins.',
    'The playa looks flat and easy. It is flat. It is not easy. Water every hour or the mirages start selling you things.',
    'Caravans run Vegas to Tonopah twice a month. Men in white suits have been riding along. They never buy anything.',
    'Every road out of the Basin bends back into it. Some folks say that is geography. Some folks say it is a decision.' ] },
  under: { ask: 'the mines', facts: [
    'Every hill in the Basin has a hole in it and every hole has a story, and the stories mostly end at the bottom.',
    'Old Facility 12 at Goldfield was a mine before it was anything else. Now the white suits keep it, and they keep it locked.',
    'Static Fever comes up out of the cellars with the rats. A Temple cure costs less than a funeral, not by much.',
    'Down deep you can hear the broadcast through the rock. Old shows. Laugh tracks. Nobody up top is laughing.',
    'Silver for the things that will not lie down. Plain steel goes straight through them and makes them angry.' ] },
  odd: { ask: 'strange things', facts: [
    'A caterpillar on a mushroom past Tonopah. Hat, hookah, opinions. Answer him straight and he will point you right.',
    'There is a diner where it has been six o\'clock since nineteen seventy-one. The pie is very good. Do not ask for the check.',
    'Playing cards stand guard at the palaces now. Flat as paper from the side. Do not look at them from the side.',
    'Some nights a grin hangs over the sage with no coyote around it. It is never smiling at you. Probably.',
    'Folks say the whole Basin is somebody\'s dream on a long drive. Folks also say the gold still spends, so who cares.' ] },
  old: { ask: 'the old days', facts: [
    'Before the First Broadcast there were towns here and nothing else. After it, there were kingdoms. Same towns.',
    'The court magician in Tonopah was on the air when the First Broadcast went out. He went with it. Some of him came back.',
    'Rhyolite emptied in a night. The bank stayed open. Nobody went in to ask why.',
    'My granddad said the Old Face built the first transmitter out of a cash register and a dream. He also said he met Elvis.',
    'Every night at midnight the signal out of Tonopah drops to nothing. Dead air. It has done that since the beginning.' ] },
  town: { ask: 'the towns', facts: [
    'The Night Shift runs out of a laundromat and the Bouncers\' Union out of whatever bar is still standing. Both are hiring.',
    'The Studio Guild teaches spells. Lightning, mostly. Fire on special. Their rates are in the window.',
    'Vegas never closes and never has clocks. Tonopah closes at dark and has too many. Pick your poison.',
    'Taverns rent rooms by the night. Rest anywhere else and something with too many teeth comes calling.',
    'Bank of the Basin will hold your gold in any town and give it back in any other. It is the one honest thing out here.' ] },
};

// tone: +1 liked, -1 hated. blds / sites: what they can give directions to (building types / dungeon themes)
const ARCHETYPES = [
  { id: 'rancher', n: 'rancher', knows: ['road', 'odd'], blds: ['tavern', 'general', 'weapons', 'armorer', 'diner'], sites: ['cave', 'keep'], tone: { normal: 1, polite: -1 },
    jobs: ['runs cattle on the north range', 'breaks horses for the Duke\'s stables', 'drives stock down to Tonopah twice a year', 'keeps forty head and one bad-tempered mule', 'sheriff, retired, ranching now'],
    quirks: ['Lost three steers to something last month. Did not leave tracks. Left a grin.', 'I have ridden every mile of 95. Some of them twice, and they were different.', 'Never took a crown\'s coin. Never will.', 'My horse can smell a mirage. Better than I can.'],
    greet: ['Afternoon.', '(He tips his hat.) Help you?', 'Well. You are not from around here.'],
    no: ['Can\'t help you there.', 'Got stock to see to.', 'Nope.'],
    rude: ['You can drop the fancy talk, friend.', 'Do not "sir" me. Say what you want.'],
    dunno: ['Couldn\'t tell you. I do not go into town much.', 'Ask somebody who stays indoors.', 'Not a thing I would know.'],
    warm: 'Plain talk. Good. ', work: 'Since you asked straight. ' },
  { id: 'frontier', n: 'homesteader', knows: ['town', 'crown', 'road'], blds: ['general', 'tavern', 'bank', 'temple', 'alchemist', 'palace', 'diner'], sites: ['crypt'], tone: { polite: 1, blunt: -1 },
    jobs: ['keeps a homestead on the creek', 'runs the boarding house by the church', 'washes and mends for half the town', 'teaches the young ones their letters', 'sells eggs, pies and opinions'],
    quirks: ['I came out on a wagon at fourteen. I have buried two husbands and one mule. I miss the mule.', 'Everything that happens in this town, I hear about over the washing line.', 'I wrote to the Empress once. She wrote back. She knew my sister\'s name.', 'I do not hold with the Night Shift. I do hold with their money.'],
    greet: ['Good day to you.', 'Well, hello there. Mind the step.', '(She wipes her hands on her apron.) Yes?'],
    no: ['I have bread in the oven, I really must go.', 'Not today, thank you.', 'I would rather not say.'],
    rude: ['Well! Somebody was raised in a barn.', 'You can ask nicely or you can ask someone else.'],
    dunno: ['Oh, I would not know about that.', 'That is men\'s talk, and they do not know either.', 'Not a thing I have heard.'],
    warm: 'Now there\'s good manners. ', work: 'I hate to ask a stranger, but. ' },
  { id: 'prospector', n: 'prospector', knows: ['under', 'old', 'odd'], blds: ['tavern', 'general', 'bank', 'alchemist', 'weapons'], sites: ['mine', 'cave', 'crypt', 'lab'], tone: { blunt: 1, polite: -1 },
    jobs: ['works a claim nobody else wants', 'has been looking for the mother lode since before the Broadcast', 'sells maps; some of them are of real places', 'digs for silver, finds mostly trouble', 'swamper at the assay office when the claim runs dry'],
    quirks: ['I have been down every hole from here to Rhyolite. Came back up from most of them.', 'Heard a laugh track a mile underground once. I laughed. Couldn\'t help it.', 'Silver. Always carry silver. Do not ask me why, just do it.', 'I knew the court magician, before. He owed me two dollars. Still does.'],
    greet: ['Eh? What\'s that?', '(He squints at you.) You a claim jumper?', 'Speak up, sonny.'],
    no: ['Git.', 'I got a claim to work.', 'That\'s my business.'],
    rude: ['All them fine words. You selling shares?', 'Talk plain or don\'t talk.'],
    dunno: ['If it ain\'t underground I don\'t know it.', 'Ask a townie.', 'Beats me.'],
    warm: 'Ha! Finally, somebody who talks like a person. ', work: 'Now listen here. ' },
  { id: 'clerk', n: 'shopgirl', knows: ['town', 'crown'], blds: ['general', 'alchemist', 'bank', 'armorer', 'tavern', 'palace', 'studio', 'diner'], sites: ['studio'], tone: { normal: 1, blunt: -1 },
    jobs: ['works the counter at her pa\'s store', 'bakes for the diner and the palace both', 'takes the post in from the caravans', 'clerks at the bank three days a week', 'sells tickets at the theatre when there is a show'],
    quirks: ['Everybody comes to the store sooner or later. I know what they buy. That tells you everything.', 'I want to go to Vegas. Pa says it eats people. I want to see it try.', 'The Queen\'s men bought every candle in the store last week. Every one.', 'I heard Nella Voss sing at the Goldfield Studio one Thursday. The till rang in the same key.'],
    greet: ['Hi! Can I help you find something?', '(She shifts the bread basket.) Oh! Hello.', 'You new in town?'],
    no: ['Sorry, I can\'t. Pa\'s waiting.', 'I better not.', 'Hm. Nope.'],
    rude: ['Hey. Be nice.', 'You don\'t have to bark at me.'],
    dunno: ['Gosh, I wouldn\'t know.', 'I don\'t go out past the edge of town.', 'No idea. Sorry!'],
    warm: 'Oh, you\'re nice. ', work: 'Actually, maybe you could help me. ' },
  { id: 'farmhand', n: 'farmhand', knows: ['road', 'odd', 'town'], blds: ['tavern', 'general', 'bouncers', 'nightshift', 'weapons', 'diner'], sites: ['cave', 'keep'], tone: { polite: 1, blunt: -1 },
    jobs: ['hires out for the harvest, any harvest', 'mucks stables at the coaching inn', 'drives the hay wagon to the Duke\'s', 'wants to join the Bouncers\' Union; growing into it', 'tends the alfalfa and the irrigation ditch'],
    quirks: ['I saw the playing cards march once. They were in step. Gave me a chill.', 'I am saving for a horse. Then I am going to see the whole Basin.', 'Nobody ever calls me "sir". (He grins.) I like it.', 'Followed a white rabbit two miles into the sage once. It had a pocket watch. I am not making that up.'],
    greet: ['Howdy.', '(He pushes his straw hat back.) Uh, hi.', 'Hey there.'],
    no: ['Aw, I dunno. I better not.', 'I got chores.', '(He shrugs.)'],
    rude: ['Hey, no need to get sore.', '(He backs off a step.) Okay, okay.'],
    dunno: ['Shucks. Couldn\'t say.', 'Nobody tells me that kind of thing.', 'Dunno.'],
    warm: '(He brightens.) Well, since you asked so nice. ', work: 'Say, you look handy. ' },
  { id: 'widow', n: 'widow', knows: ['old', 'crown', 'odd'], blds: ['temple', 'bank', 'palace', 'general', 'alchemist', 'house'], sites: ['crypt', 'keep'], tone: { polite: 1, blunt: -1 },
    jobs: ['widow of the old assayer; owns half the street', 'keeps the Temple flowers and the Temple gossip', 'sits on the town council, whether they like it or not', 'lends money, at interest, to people she disapproves of', 'once a lady-in-waiting at the Tonopah court'],
    quirks: ['I remember the night of the First Broadcast. Every radio in town turned itself on.', 'The Regent has his original\'s handwriting. Exactly. I have letters.', 'I carry a parasol in the rain, the sun, and the dark. It has a silver tip.', 'My late husband went into Rhyolite for the bank\'s gold. The bank kept him.'],
    greet: ['(She looks at you over her spectacles.) Yes?', 'Good afternoon, young person.', 'Well? Speak up.'],
    no: ['I think not.', 'Good day.', 'That is none of your concern.'],
    rude: ['I beg your pardon.', 'In my day we said "good afternoon" first.'],
    dunno: ['I do not concern myself with such things.', 'Ask the men at the tavern. They will lie, but they will answer.', 'That is not a subject for a lady.'],
    warm: 'How refreshing. Somebody with manners. ', work: 'Since you are clearly well brought up. ' },
  { id: 'miner', n: 'miner', knows: ['under', 'town', 'old'], blds: ['tavern', 'bouncers', 'weapons', 'armorer', 'general', 'temple', 'nightshift'], sites: ['mine', 'cave', 'lab'], tone: { blunt: 1, polite: -1 },
    jobs: ['hard-rock man, twelve-hour shifts', 'powder man; still has all his fingers', 'shift boss on the deep level', 'mucker at the Goldfield works, before the white suits came', 'timbers the shafts; nobody thanks you till one falls'],
    quirks: ['You can hear the radio in the rock down there. Old shows. We don\'t talk about it.', 'The white suits laid off the whole Goldfield crew. Paid us double to forget the place.', 'I spend it at the tavern. All of it. Every week.', 'The rats down deep carry the Fever. The big ones carry knives.'],
    greet: ['What.', '(He wipes soot off his face.) Yeah?', 'Make it quick, my shift\'s at six.'],
    no: ['Nah.', 'Not my business.', 'Got a shift.'],
    rude: ['Lot of fancy words for a man on the surface.', 'Say it straight.'],
    dunno: ['Don\'t know. Don\'t care.', 'If it ain\'t in a mine or a bar I wouldn\'t know.', 'Ask a clerk.'],
    warm: 'Ha. You talk like a miner. ', work: 'You look like you can swing a pick. ' },
  { id: 'merchant', n: 'trader', knows: ['road', 'crown', 'town'], blds: ['general', 'bank', 'palace', 'tavern', 'alchemist', 'armorer', 'weapons', 'nightshift', 'studio'], sites: ['keep', 'lab', 'studio'], tone: { normal: 1, blunt: -1 },
    jobs: ['rides with the Vegas caravan', 'buys low in Elko, sells high in Vegas', 'carries goods the crowns would rather not see', 'sells patent tonics from a painted wagon', 'factor for one of the Queen\'s trading houses'],
    quirks: ['I have sold to every crown in the Basin. Every one of them haggles.', 'The Queen knows to the penny what I made last year. I never told her.', 'Dyslexio paid me in books once. They were worth more than gold. I resent that.', 'Men in white suits ride with my caravan. Pay well. Never sleep.'],
    greet: ['Friend! What can I do for you?', '(He spreads his hands.) Welcome, welcome.', 'Buying or selling?'],
    no: ['Not for any price. Well. Not for your price.', 'I am closing up.', 'That would cost you more than you have.'],
    rude: ['Easy. Nobody does business that way.', 'Sharp tongue. You would make a poor trader.'],
    dunno: ['Ah, that is not my line of goods.', 'I trade on the road. Ask someone who stays put.', 'No idea, friend.'],
    warm: 'A pleasure to deal with a reasonable person. ', work: 'There may be some profit in this for you. ' },
];
// who you meet depends on the kind of country: weights per archetype, in the order above
const CROWD = { ranch: [5, 3, 1, 2, 4, 2, 0, 1], lodge: [2, 3, 1, 3, 1, 3, 1, 2], mining: [1, 2, 3, 2, 1, 1, 5, 2], alien: [2, 2, 2, 2, 2, 2, 2, 2], ghost: [0, 0, 4, 0, 0, 2, 3, 1], vegas: [1, 3, 1, 4, 1, 2, 1, 5] };
const PNAMES = {
  m: ['Dale', 'Wade', 'Merle', 'Earl', 'Clint', 'Hank', 'Buck', 'Luther', 'Royce', 'Delbert', 'Cody', 'Rusty', 'Otis', 'Virgil', 'Amos', 'Wendell', 'Ignacio', 'Thaddeus', 'Ansel', 'Ferris'],
  f: ['Rhonda', 'Tammy', 'Darla', 'Opal', 'Lorna', 'Verna', 'Glenda', 'Faye', 'Inez', 'Juniper', 'Pearl', 'Mabel', 'Twyla', 'Lupe', 'Coral', 'Bonnie', 'Ruth', 'Dot', 'Winona', 'Sage'],
  young: ['Becky', 'Daisy', 'Josie', 'Lettie', 'Nell', 'Clara', 'Hattie', 'Sadie', 'Rosie', 'Mae'],
  old: ['Gus', 'Zeke', 'Jeb', 'Ezra', 'Cyrus', 'Silas', 'Abner', 'Elmer'],
  nick: ['Dusty', 'Slim', 'Shorty', 'Red', 'Tex', 'Lucky', 'Smokey', 'Hoss'],
};
function personLook(r, reg) { // pick who this is for the country they are in
  const R = REGIONS[reg] || REGIONS[0], w = CROWD[R.st] || CROWD.alien;
  let t = r() * w.reduce((a, b) => a + b, 0), a = 0; while (a < 7 && (t -= w[a]) >= 0) a++;
  return r.int(100000) * 8 + a;
}
function persona(e) {
  if (!e || e.look === undefined || !['commoner', 'resident', 'patron'].includes(e.role)) return null;
  const A = ARCHETYPES[e.look % 8], r = makeRng(e.look);
  return { A, job: r.pick(A.jobs), quirk: r.pick(A.quirks), greet: r.pick(A.greet) };
}
function personName(look, last) {
  const a = look % 8, r = makeRng(look ^ 0x51ed), fam = last || r.pick(NAMES.last);
  if (a === 1 || a === 5) return (a === 5 ? 'Widow ' : '') + r.pick(PNAMES.f) + ' ' + fam;
  if (a === 3) return r.pick(PNAMES.young) + ' ' + fam;
  if (a === 2) return r.pick(['Old ', 'Old ', '']) + r.pick(PNAMES.old) + (r.chance(.5) ? ' "' + r.pick(PNAMES.nick) + '"' : '') + ' ' + fam;
  if (a === 6) return r.pick(PNAMES.m) + (r.chance(.4) ? ' "' + r.pick(PNAMES.nick) + '"' : '') + ' ' + fam;
  return r.pick(PNAMES.m) + ' ' + fam;
}
// how this person takes the tone you are using: +1 liked, -1 hated, 0 indifferent
function toneFit(e, tone) { const P = persona(e); return P ? (P.A.tone[tone] || 0) : 0; }
function knowsTopic(e, k) { const P = persona(e); return !P || P.A.knows.includes(k); }
