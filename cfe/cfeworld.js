'use strict';
// ================= CHROME FORCE EXTENDED -- the wider world: a second town in every chapter, a capital with a keep, =================
// a tourist who is always there first, an old man who finally flies, and an advisor who tells you where to go.
// (The original ran town, field, town: Guardiana, Alterone, Rindo, Manarina... every chapter had somewhere to arrive.)

// ---------- a little town builder: houses are '#ww#' over '#dd#' (the door key is the left door: x+1,y+1) ----------
function TMAP(w, h, ground, f) {
  const g = [...Array(h)].map(() => Array(w).fill(ground));
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = c; };
  const P = {
    put, rect(x, y, ww, hh, c) { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) put(x + i, y + j, c); },
    house(x, y, ww = 4) { for (let i = 0; i < ww; i++) { put(x + i, y, i === 0 || i === ww - 1 ? '#' : 'w'); put(x + i, y + 1, i === 0 || i === ww - 1 ? '#' : (ww === 3 || i === 1 || i === 2) ? 'd' : '#'); } },
    road(x0, y0, x1, y1) { let x = x0, y = y0; for (;;) { put(x, y, '='); if (x === x1 && y === y1) break; if (x !== x1) x += Math.sign(x1 - x); else y += Math.sign(y1 - y); } },
  };
  f(P); return g.map(r => r.join(''));
}

Object.assign(TOWNS, {
  // ch1: a masons' village in the dead pylons, where Ironmane cut its road
  scrapwood: { n: 'SCRAPWOOD', theme: 'waste', music: 'town3', map: TMAP(28, 12, ',', P => {
    P.rect(0, 0, 28, 1, 'f'); P.rect(0, 0, 1, 12, 'f'); P.rect(27, 0, 1, 12, 'f'); P.rect(1, 1, 2, 3, 'f'); P.rect(24, 1, 3, 2, 'f');
    P.house(4, 1); P.house(11, 1); P.house(19, 1, 5); P.house(5, 6); P.house(17, 6, 3);
    P.road(2, 4, 25, 4); P.road(13, 4, 13, 10); P.road(2, 9, 25, 9); P.rect(9, 6, 2, 2, 'r'); P.rect(21, 6, 2, 1, 'l');
    P.rect(0, 11, 28, 1, 'f'); P.put(13, 11, '^'); P.put(13, 10, '=');
  }), spawn: [13, 10], gate: [13, 11] },
  // ch2: the tent camp at the mouth of the Mirror Mines
  shard: { n: 'CAMP SHARD', theme: 'glass', music: 'town2', map: TMAP(28, 12, '.', P => {
    P.rect(0, 0, 28, 1, 'g'); P.rect(0, 0, 1, 12, 'g'); P.rect(27, 0, 1, 12, 'g'); P.rect(10, 0, 8, 2, '*');
    P.house(3, 2); P.house(20, 2); P.house(6, 7, 3); P.house(19, 7);
    P.road(13, 2, 13, 10); P.road(2, 5, 25, 5); P.rect(11, 1, 6, 1, '#'); P.put(13, 1, '^'); P.put(14, 1, '^');
    P.rect(1, 9, 2, 2, 'g'); P.rect(24, 9, 3, 2, 'g'); P.put(13, 11, '^'); P.rect(0, 11, 13, 1, 'g'); P.rect(14, 11, 14, 1, 'g');
  }), spawn: [13, 10], gate: [13, 11] },
  // ch3: a ghost hamlet where the same evening has been airing for two hundred years
  loopwood: { n: 'LOOPWOOD', theme: 'ash', music: 'town4', map: TMAP(28, 12, '.', P => {
    P.rect(0, 0, 28, 1, 'f'); P.rect(0, 0, 1, 12, 'f'); P.rect(27, 0, 1, 12, 'f'); P.rect(0, 11, 28, 1, 'f');
    P.house(3, 1); P.house(10, 1, 6); P.house(20, 1); P.house(4, 6); P.house(19, 6);
    P.road(1, 4, 26, 4); P.road(13, 4, 13, 10); P.rect(11, 6, 5, 3, '~'); P.put(13, 7, 'b'); P.put(13, 6, 'b'); P.put(13, 8, 'b');
    P.put(13, 11, '^');
  }), spawn: [13, 10], gate: [13, 11] },
  // ch4: the Long Skimmer -- a town on sand-skates, a hundred cars long, crossing the ash sea and never stopping
  longskim: { n: 'THE LONG SKIMMER', theme: 'ash', music: 'town2', map: TMAP(28, 12, 's', P => {
    P.rect(2, 1, 24, 9, '_'); P.house(3, 2); P.house(9, 2); P.house(15, 2); P.house(21, 2);
    P.house(5, 6); P.house(18, 6); P.road(2, 5, 25, 5); P.rect(12, 7, 3, 1, 'l'); P.road(13, 5, 13, 10);
    P.put(13, 11, '^'); P.put(13, 10, '=');
  }), spawn: [13, 10], gate: [13, 11] },
  // ch5: the shanty outside Serenity's hedge, where everyone who failed an assessment ends up, delighted
  lowscore: { n: 'LOWSCORE', theme: 'grid', music: 'town3', map: TMAP(28, 12, ',', P => {
    P.rect(0, 0, 28, 1, '#'); P.rect(0, 0, 1, 12, 'r'); P.rect(27, 0, 1, 12, 'r');
    P.house(2, 2); P.house(8, 1, 3); P.house(14, 2, 5); P.house(22, 1); P.house(4, 7); P.house(20, 7, 3);
    P.road(1, 5, 26, 5); P.road(13, 5, 13, 10); P.rect(9, 7, 2, 2, 'r'); P.rect(16, 8, 2, 1, 'r');
    P.rect(0, 11, 28, 1, 'r'); P.put(13, 11, '^');
  }), spawn: [13, 10], gate: [13, 11] },
  // ch6: a village built inside a dead horde nest, by people who used to be the horde
  bonewater: { n: 'BONEWATER', theme: 'flesh', music: 'town3', map: TMAP(28, 12, '.', P => {
    P.rect(0, 0, 28, 1, 'o'); P.rect(0, 0, 1, 12, 'o'); P.rect(27, 0, 1, 12, 'o'); P.rect(0, 11, 28, 1, 'o');
    P.house(3, 1); P.house(19, 1, 5); P.house(4, 6, 3); P.house(10, 6); P.house(20, 6);
    P.rect(11, 1, 6, 3, '~'); P.road(1, 4, 26, 4); P.road(13, 4, 13, 10); P.rect(16, 8, 2, 2, 'o');
    P.put(13, 11, '^');
  }), spawn: [13, 10], gate: [13, 11] },
  // ch7: the Ironmane capital, under the palace, and the palace itself
  ironmane: { n: 'IRONMANE', theme: 'iron', music: 'town4', map: TMAP(28, 14, '.', P => {
    P.rect(0, 0, 28, 14, '.'); P.rect(0, 0, 28, 2, '#'); P.rect(0, 0, 1, 14, '#'); P.rect(27, 0, 1, 14, '#');
    P.rect(11, 0, 6, 2, '#'); P.put(13, 1, 'd'); P.put(14, 1, 'd'); // the palace door (stairs up into the citadel)
    P.house(2, 3); P.house(8, 3, 3); P.house(18, 3, 3); P.house(22, 3); P.house(3, 8); P.house(20, 8, 5);
    P.road(1, 6, 26, 6); P.road(13, 2, 13, 12); P.rect(10, 9, 2, 1, 'l'); P.rect(16, 9, 2, 1, 'l'); P.rect(9, 11, 2, 1, 'r');
    P.rect(0, 13, 28, 1, '#'); P.put(13, 13, '^');
  }), spawn: [13, 12], gate: [13, 13], exits: [[13, 1, 'citadel', 9, 12], [14, 1, 'citadel', 9, 12]] },
  citadel: { n: 'THE CITADEL OF HALLAN', theme: 'iron', music: 'town4', map: TMAP(20, 14, '_', P => {
    P.rect(0, 0, 20, 1, '#'); P.rect(0, 0, 1, 14, '#'); P.rect(19, 0, 1, 14, '#'); P.rect(0, 13, 20, 1, '#');
    P.rect(1, 1, 18, 1, 'w'); P.put(9, 1, '#'); P.put(10, 1, '#'); P.rect(4, 5, 1, 4, 't'); P.rect(15, 5, 1, 4, 't');
    P.house(2, 2, 3); P.house(15, 2, 3); P.house(2, 9); P.house(14, 9);
    P.rect(8, 3, 4, 1, 'l'); P.put(9, 13, 'd'); P.put(10, 13, 'd');
  }), spawn: [9, 12], gate: null, exits: [[9, 13, 'ironmane', 13, 2], [10, 13, 'ironmane', 13, 2]] },
  // ch8: the pilgrims' camp halfway up the Stair
  landing: { n: 'THE LAST LANDING', theme: 'void', music: 'town4', map: TMAP(28, 12, '_', P => {
    P.rect(0, 0, 28, 12, 'M'); P.rect(3, 1, 22, 10, '_'); P.rect(1, 3, 2, 6, '_'); P.rect(25, 3, 2, 6, '_');
    P.house(4, 2); P.house(11, 1, 6); P.house(20, 2); P.house(5, 7, 3); P.house(19, 7);
    P.road(3, 5, 24, 5); P.road(13, 3, 13, 10); P.put(9, 8, '*'); P.put(17, 8, '*');
    P.put(13, 11, '^');
  }), spawn: [13, 10], gate: [13, 11] },
});

// ======================= PEOPLE =======================
const NX = (when, ...a) => Object.assign(N(...a), { when });
const BI = k => () => SAVE.bi >= k; // seen only after this many of the chapter's battles
Object.assign(TOWN_NPCS, {
  scrapwood: [
    N(3, 5, 'shop', 'TOOL TRADER', 'smith'), N(24, 5, 'church', 'PRIEST', 'priest'), N(8, 10, 'hq', 'QUARTERMASTER', 'knight'),
    N(10, 5, 'talk', 'MASON', 'smith', ['IRONMANE CUT A ROAD THROUGH OUR PYLONS. RIGHT THROUGH. THEY DIDN\'T EVEN GO AROUND THE GOOD ONES.', 'WE CARVE THE BIG PYLONS INTO HOUSES. TAKES A YEAR A HOUSE. TOOK THEM AN AFTERNOON.']),
    N(18, 8, 'talk', 'WIDOW PIKE', 'sheet', ['MY HUSBAND HAUNTS THE THIRD PYLON FROM THE WELL. WE STILL TALK. HE COMPLAINS ABOUT THE ROAD.', 'GHOSTS LOVE A GRIEVANCE. KEEPS THEM WARM.']),
    N(16, 10, 'talk', 'KNIGHT-IN-TRAINING', 'pony', ['I\'M GOING TO BE A KNIGHT! I HAVE A STICK! IT\'S A LANCE IF YOU SQUINT!', 'bronc>HEELS DOWN. EYES UP. AND HOLD IT LIKE YOU MEAN IT, KID.']),
    N(22, 10, 'talk', 'FORESTER', 'green', ['THE BRIDGE IS NORTH. IRONMANE LEFT A REARGUARD ON IT. SOMEBODY ALWAYS GETS LEFT ON A BRIDGE.']),
    SIGN(13, 7, ['A WORN STONE AT THE CROSSROADS: "SCRAPWOOD. WE BUILD IN WHAT FELL."']),
  ],
  shard: [
    N(2, 7, 'shop', 'ASSAYER', 'smith'), N(25, 6, 'church', 'TENT PRIEST', 'priest'), N(16, 9, 'hq', 'QUARTERMASTER', 'knight'),
    N(10, 4, 'talk', 'FOREMAN DREG', 'smith', { 0: ['THE MIRROR MINES FOLDED IN ON THE NIGHT SHIFT. RIVET\'S STILL DOWN THERE. NINE MEN IN, EIGHT OUT.', 'IRONMANE\'S CAMPED AT THE MINE MOUTH. THEY WANT THE GLASS. WE WANT OUR RIVET.'], 2: ['RIVET\'S OUT! NINE DAYS IN A BOX AND HE CAME OUT WITH A BIGGER GUN. THAT\'S A MINER FOR YOU.'] }),
    N(16, 4, 'talk', 'CANARY KEEPER', 'holo', ['WE DON\'T HAVE BIRDS. WE HAVE CANARY DRONES. WHEN THE AIR GOES BAD THEY SING A SAD SONG.', 'ONE OF THEM HAS BEEN SINGING SINCE THE COLLAPSE. I THINK IT\'S JUST SAD NOW.']),
    N(22, 8, 'talk', 'RIVET\'S BROTHER', 'speaker', { 0: ['HE\'S ALIVE. I CAN HEAR HIM TAPPING ON THE PIPES. THREE LONG, THREE SHORT. THAT\'S "SEND SANDWICHES."'], 2: ['HE\'S RIDING WITH YOU NOW? TELL HIM HE OWES ME A SANDWICH. HE\'LL KNOW WHICH ONE.'] }),
    N(5, 10, 'talk', 'GLASS CHILD', 'pony', ['I FOUND A LETTER IN THE GLASS TODAY. A BIG "M." MAMA SAYS IT\'S PROBABLY FROM A SHOP. "MALL" SOMETHING.']),
  ],
  loopwood: [
    N(2, 3, 'shop', 'GHOST GROCER', 'sheet'), N(25, 3, 'church', 'PRIEST', 'priest'), N(8, 10, 'hq', 'QUARTERMASTER', 'knight'),
    N(9, 5, 'talk', 'NEWSREADER', 'sheet', { 0: ['GOOD EVENING. TONIGHT\'S TOP STORY: IT IS THE SAME EVENING AS LAST NIGHT.', 'WE\'LL BE RIGHT BACK.', 'GOOD EVENING. TONIGHT\'S TOP STORY...'], 3: ['GOOD EVENING. TONIGHT\'S TOP STORY: SOMETHING HAPPENED. FIRST TIME IN TWO HUNDRED YEARS.', 'I DON\'T HAVE A SCRIPT FOR THIS. I LOVE IT.'] }),
    N(18, 5, 'talk', 'LOOPING GHOST', 'sheet', { 0: ['OH! VISITORS! WE NEVER GET VISITORS! ...OH! VISITORS! WE NEVER GET VISITORS!', 'static>IT\'S A LOOP. THE TOWN WAS RECORDED. THEY PLAY BACK EVERY NIGHT.'], 3: ['OH! VISITORS! ...WAIT. YOU WERE HERE BEFORE. I REMEMBER YOU. I REMEMBER SOMETHING!'] }),
    N(22, 10, 'talk', 'GHOST GIRL', 'sheet', { 0: ['MY MAMA WENT TO THE STUDIO FOR THE LATE SHOW AND DIDN\'T COME BACK. THE STUDIO IS UNDER THE LAKE NOW.', 'IF YOU GO DOWN THERE, TELL HER IT\'S PAST MY BEDTIME. SHE HATES THAT.'], 3: ['SHE CAME BACK! SHE SAID A NURSE DRONE SHOWED HER THE WAY OUT. SHE SAID IT KEPT SAYING "HOLD STILL."'] }),
    SIGN(14, 7, ['A LITTLE BRIDGE OVER A POOL OF DEAD SIGNAL. IT HUMS THE SAME FOUR NOTES OVER AND OVER.', 'tone>HMMMM. (HE HUMS THE FIFTH NOTE. THE POOL GOES QUIET FOR A MOMENT.)']),
  ],
  longskim: [
    N(3, 5, 'shop', 'CAR MERCHANT', 'smith'), N(24, 5, 'church', 'DECK PRIEST', 'priest'), N(9, 9, 'hq', 'QUARTERMASTER', 'knight'),
    N(11, 5, 'talk', 'CONDUCTOR', 'speaker', ['WELCOME ABOARD THE LONG SKIMMER! ONE HUNDRED AND TWELVE CARS! WE HAVEN\'T STOPPED IN FORTY YEARS!', 'IF WE STOP, THE ASH SWALLOWS THE SKATES. SO WE DON\'T. BOARDING IS BY JUMPING. YOU JUMPED VERY WELL.']),
    N(17, 9, 'talk', 'SKATE GREASER', 'green', ['THE RAIDERS HAVE BEEN PACING US FOR THREE DAYS. THEY\'RE WAITING FOR A STORM. STORMS MAKE IT EASY TO CLIMB ABOARD.', 'THE SKY TO THE EAST IS THE COLOUR OF A BRUISE. JUST SAYING.']),
    N(21, 5, 'talk', 'PASSENGER', 'pony', ['I GOT ON TO GO TO ASHPORT. THAT WAS ELEVEN YEARS AGO. WE PASS IT EVERY YEAR OR SO. I KEEP MEANING TO JUMP.']),
    NX(() => SAVE.flags.wing_promised && !SAVE.force.wingnut, 15, 8, 'recruit', 'WINGNUT', null, () => STORY.wingnut()),
  ],
  lowscore: [
    N(3, 9, 'shop', 'REPAIR STALL', 'smith'), N(24, 9, 'church', 'UNRATED PRIEST', 'priest'), N(8, 10, 'hq', 'QUARTERMASTER', 'knight'),
    N(11, 4, 'talk', 'MAYOR OF NOTHING', 'screen2', ['WELCOME TO LOWSCORE! EVERYONE HERE FAILED THEIR ASSESSMENT. SOME OF US FAILED IT TWICE.', 'WE HAVE NO HEDGES, NO RULES AND ONE VERY GOOD SOUP.']),
    N(18, 5, 'talk', 'SOUP COOK', 'pony', ['THE SOUP IS UNOPTIMIZED. THERE\'S TOO MUCH PEPPER AND A BOOT IN IT. EVERYBODY LOVES IT.', 'delta>I HAD THREE BOWLS. I\'VE NEVER HAD THREE OF ANYTHING. IT WAS SUBOPTIMAL. IT WAS WONDERFUL.']),
    N(6, 5, 'talk', 'RETIRED WARDEN', 'eye', ['I USED TO ASSESS PEOPLE. I GAVE MYSELF A SIX. I CAME HERE TO SEE WHAT A SIX DOES ALL DAY.', 'TURNS OUT A SIX DOES WHATEVER IT WANTS.']),
    N(22, 10, 'talk', 'GARDENER', 'holo', ['I GROW WEEDS. ON PURPOSE. SERENITY SENDS A DRONE TO GLARE AT THEM EVERY MORNING.']),
  ],
  bonewater: [
    N(2, 5, 'shop', 'BONE TRADER', 'smith'), N(25, 5, 'church', 'PRIEST', 'priest'), N(8, 10, 'hq', 'QUARTERMASTER', 'knight'),
    N(9, 3, 'talk', 'NEST ELDER', 'skull', ['THIS WAS A NEST. WE WERE ITS DAUGHTERS. ONE DAY WE WOKE UP AND WE WERE JUST... PEOPLE. SO WE STAYED AND REDECORATED.', 'THE WALLS STILL HUM AT NIGHT. WE HUM BACK. IT\'S POLITE.']),
    N(18, 5, 'talk', 'BIRTHDAY GIRL', 'pony', ['IT\'S MY BIRTHDAY! IT\'S EVERYBODY\'S BIRTHDAY! WE DON\'T KNOW WHEN WE STARTED BEING US, SO WE PICKED TODAY. EVERY DAY.', 'lyn>...HAPPY BIRTHDAY.']),
    N(22, 10, 'talk', 'WELL KEEPER', 'screen2', ['THE WATER COMES UP PINK. IT\'S SAFE. IT\'S JUST REMEMBERING WHAT IT USED TO BE.']),
    SIGN(13, 7, ['A BOARD COVERED IN NAMES, EACH IN A DIFFERENT HAND. ABOVE THEM: "WE CHOSE THESE OURSELVES."']),
  ],
  ironmane: [
    N(4, 7, 'shop', 'WARSMITH', 'smith'), N(23, 7, 'church', 'IRON PRIEST', 'priest'), N(8, 12, 'hq', 'QUARTERMASTER', 'knight'),
    N(10, 7, 'talk', 'TOWN CRIER', 'speaker', { 0: ['HEAR YE! THE KING IS WELL! THE KING IS WISE! THE KING HAS NOT BEEN SEEN IN ELEVEN YEARS!', 'THAT LAST PART ISN\'T ON MY SHEET. I ADD IT. SOMEBODY SHOULD.'], 5: ['HEAR YE! THE KING IS DEAD! LONG LIVE... I DON\'T HAVE A SHEET FOR WHO\'S NEXT. I\'M GOING HOME.'] }),
    N(17, 7, 'talk', 'PALACE MAID', 'pony', ['THE PRINCE\'S ROOM IS UPSTAIRS. NOBODY\'S ALLOWED IN. WE DUST IT ANYWAY. THERE\'S A WOODEN SABER ON THE BED.', 'TWO, ACTUALLY. TWO WOODEN SABERS. THE KING ONLY HAD ONE SON. NOBODY ASKS.']),
    N(6, 11, 'talk', 'OLD STABLEHAND', 'green', ['GREYMANE TAUGHT THE PRINCES ON THE GREEN BEHIND THE PALACE. "HEELS DOWN, EYES UP." THEY SAY IT HERE AT FUNERALS NOW.']),
    N(22, 12, 'talk', 'WIDOW', 'iron', ['MY HUSBAND RODE FOR THE KING. THE KING RODE FOR THE CURATOR. I\'VE STOPPED ASKING WHO THE CURATOR RIDES FOR.', 'vexa>FOR A DOOR. HE RIDES FOR A DOOR.']),
    SIGN(13, 4, ['THE PALACE STEPS. A HUNDRED STONE CENTAURS LINE THE WAY UP, ALL FACING THE THRONE.', 'ONE STATUE HAS BEEN TURNED AROUND TO FACE THE CITY. NOBODY WILL ADMIT TO IT.']),
  ],
  citadel: [
    N(9, 6, 'talk', 'PALACE GUARD', 'iron', { 0: ['THE THRONE ROOM IS SEALED. THE KING RECEIVES NOBODY. THE KING HAS BEEN "RECEIVING" FOR ELEVEN YEARS.', 'THE GARRISON IN THE STREETS WILL HAVE SOMETHING TO SAY ABOUT YOU FIRST.'], 4: ['GO. GO UP. I WON\'T STOP YOU. I DON\'T THINK I WANT TO STOP YOU.'] }),
    SIGN(9, 2, ['A GREAT SEALED DOOR. VIOLET LIGHT LEAKS UNDER IT. YOU CAN HEAR SOMETHING ON THE OTHER SIDE, REPEATING THE SAME SENTENCE.']),
  ],
  landing: [
    N(4, 9, 'shop', 'LAST MERCHANT', 'smith'), N(23, 9, 'church', 'STAIR PRIEST', 'priest'), N(9, 10, 'hq', 'QUARTERMASTER', 'knight'),
    N(10, 4, 'talk', 'PILGRIM', 'sheet', ['HALFWAY UP. FROM HERE YOU CAN SEE EVERY TOWN YOU EVER WALKED THROUGH, ALL AT ONCE. THEY LOOK SMALL. THEY WEREN\'T.']),
    N(17, 6, 'talk', 'NAME CARVER', 'smith', ['EVERY PILGRIM CARVES A NAME ON THE LANDING STONE. NOT THEIR OWN. SOMEONE THEY\'RE CLIMBING FOR.', 'dax>...OREN.']),
    SIGN(13, 7, ['THE LANDING STONE. THOUSANDS OF NAMES. ONE OF THEM, VERY OLD, IS A SINGLE LITTLE SYMBOL: え.']),
  ],
});

// ======================= ROOMS =======================
Object.assign(TOWN_ROOMS, {
  scrapwood: {
    '5,2': { n: 'THE MASONS\' HALL', deco: [[1, 1, 'r'], [10, 1, 'r']], npcs: [N(5, 3, 'talk', 'GUILDMASTER', 'smith', ['WE BUILT THE SHRINE\'S WALLS, ONCE. BEFORE ANYONE ALIVE. THE MORTAR HAD WORDS IN IT.', 'IF YOU GO, TOUCH THE NORTH WALL. YOU\'LL FEEL THE LETTERS.']), STASH(9, 4, 'medkit')] },
    '12,2': { n: 'THE RUSTY INN', npcs: [N(7, 3, 'talk', 'INNKEEP', 'speaker', ['ROOMS ARE FREE FOR KNIGHTS OF SIGNALHOLD. MEALS ARE NOT. KNIGHTS EAT LIKE FURNACES.']), STASH(2, 5, 'cellpack')] },
    '20,2': { n: 'WINGNUT\'S SHED', w: 14, deco: [[1, 1, 'r'], [2, 1, 'r'], [12, 1, 'r']], npcs: [N(6, 3, 'talk', 'OLD WINGNUT', 'green', () => STORY.wingnutShed())] },
    '6,7': { n: 'A MASON\'S HOME', npcs: [N(4, 2, 'talk', 'MASON\'S WIFE', 'pony', ['HE CARVED OUR HOUSE OUT OF ONE PYLON. ONE. IT TOOK HIM EIGHT YEARS. HE PROPOSED IN YEAR SIX. I SAID FINISH THE ROOF.']), STASH(9, 2, 'antitoxin')] },
    '18,7': { n: 'THE TOOL SHED', npcs: [STASH(5, 2, 'mobdrive'), SIGN(2, 2, ['A NOTE NAILED TO THE BENCH: "WHOEVER KEEPS TAKING MY GOOD CHISEL: IT\'S FINE. JUST BRING IT BACK SHARP."'])] },
  },
  shard: {
    '4,3': { n: 'THE FOREMAN\'S SHACK', npcs: [SIGN(3, 2, ['A ROTA ON THE WALL. NINE NAMES ON THE NIGHT SHIFT. ONE HAS BEEN CIRCLED FOUR TIMES: RIVET.']), STASH(9, 3, 'cellpack')] },
    '21,3': { n: 'THE BUNKHOUSE', npcs: [N(5, 3, 'talk', 'TIRED MINER', 'speaker', ['I DREAM IN GREEN. EVERYBODY HERE DOES. SIX MONTHS IN THE GLASS AND YOUR EYELIDS GO GREEN.']), STASH(10, 2, 'shardclaw')] },
    '7,8': { n: 'THE CANARY LOFT', npcs: [N(6, 2, 'talk', 'SAD CANARY', 'eye', ['(IT SINGS A SAD LITTLE SONG. THE AIR IS FINE. IT IS JUST A SAD CANARY.)']), STASH(2, 3, 'ethershard')] },
    '20,8': { n: 'THE ASSAY OFFICE', npcs: [N(5, 3, 'talk', 'ASSAY CLERK', 'screen', ['WE GRADE THE GLASS. A IS FOR WINDOWS. B IS FOR CUPS. C IS FOR THE SOUVENIR SHOP.', 'IRONMANE WANTS GRADE A. ALL OF IT. FOR ARMOUR, THEY SAY. ARMOUR YOU CAN SEE THROUGH. I DON\'T GET IT EITHER.']), STASH(9, 4, 'antitoxin')] },
  },
  loopwood: {
    '4,2': { n: 'THE RERUN HOUSE', npcs: [N(6, 3, 'talk', 'GHOST FATHER', 'sheet', ['DINNER\'S AT SIX. DINNER\'S ALWAYS AT SIX. I\'VE EATEN THE SAME MEATLOAF FOR TWO CENTURIES. IT\'S A GOOD MEATLOAF.']), STASH(9, 2, 'ethershard')] },
    '11,2': { n: 'THE BROADCAST DINER', w: 14, npcs: [N(6, 2, 'talk', 'WAITRESS', 'sheet', ['MORE COFFEE? IT\'S THE SAME POT. IT\'S BEEN THE SAME POT SINCE THE SHOW WENT OFF THE AIR.']), STASH(11, 4, 'cellpack')] },
    '21,2': { n: 'THE SOUND STAGE', deco: [[2, 1, '*'], [9, 1, '*']], npcs: [SIGN(6, 2, ['AN EMPTY STAGE. A CHALK MARK ON THE FLOOR SAYS "HOST STANDS HERE." THE CHALK IS FRESH. NOBODY HAS STOOD THERE IN A LONG TIME.']), STASH(10, 5, 'powerdrive')] },
    '5,7': { n: 'A QUIET HOUSE', npcs: [N(4, 3, 'talk', 'GHOST GRANDMOTHER', 'sheet', ['I REMEMBER THE NIGHT THE LIGHTS WENT OUT. THE HOST SAID "WE\'LL BE RIGHT BACK." WE BELIEVED HIM. WE\'RE VERY LOYAL VIEWERS.']), STASH(9, 3, 'antitoxin')] },
    '20,7': { n: 'THE RECORD ROOM', npcs: [SIGN(3, 2, ['SHELVES OF TAPES, ALL LABELLED "TONIGHT." ONE IS LABELLED "TOMORROW." IT IS BLANK.']), STASH(9, 4, 'nitroring')] },
  },
  longskim: {
    '4,3': { n: 'CAR 12: THE MARKET', npcs: [N(6, 3, 'talk', 'SPICE SELLER', 'pony', ['EVERYTHING HERE WAS BOUGHT AT A STATION WE NEVER STOPPED AT. DON\'T ASK HOW. THE SKIMMER HAS LONG ARMS.']), STASH(9, 2, 'cellpack')] },
    '10,3': { n: 'CAR 30: THE SCHOOL', npcs: [N(5, 3, 'talk', 'TEACHER', 'screen', ['WE TEACH GEOGRAPHY BY LOOKING OUT THE WINDOW. TODAY: ASH. TOMORROW: ALSO ASH. THE CHILDREN ARE VERY GOOD AT ASH.'])] },
    '16,3': { n: 'CAR 55: THE ENGINE', deco: [[5, 2, 'l'], [6, 2, 'l']], npcs: [N(3, 3, 'talk', 'ENGINEER', 'smith', ['THE ENGINE IS A TANK ENGINE FROM THE WAR. IT STILL THINKS IT\'S GOING TO WAR. WE JUST POINT IT AT THE HORIZON.']), STASH(9, 4, 'powerdrive')] },
    '22,3': { n: 'CAR 90: THE CAPTAIN', npcs: [N(6, 3, 'talk', 'SKIMMER CAPTAIN', 'speaker', ['I\'VE NEVER SEEN LAND UP CLOSE. MY MOTHER SAID IT DOESN\'T MOVE. I THINK SHE WAS JOKING.']), STASH(2, 5, 'rainmend')] },
    '6,7': { n: 'CAR 70: THE BUNKS', npcs: [STASH(9, 3, 'ethershard'), SIGN(3, 2, ['ONE HUNDRED BUNKS STACKED TEN HIGH. A LADDER. A SIGN: "NO JUMPING BETWEEN BUNKS WHILE CROSSING DUNES."'])] },
    '19,7': { n: 'CAR 101: THE CHAPEL', npcs: [N(5, 3, 'talk', 'SKIMMER NUN', 'priest', ['WE PRAY FOR THE SKATES. FOR THE ENGINE. FOR THE STORM TO PASS US. MOSTLY FOR THE SKATES.'])] },
  },
  lowscore: {
    '3,3': { n: 'THE FAILING GRADE', npcs: [N(6, 3, 'talk', 'BARKEEP', 'screen2', ['THE FAILING GRADE! WE SERVE DRINKS AT EXACTLY THE WRONG TEMPERATURE. HOUSE RULE.']), STASH(9, 4, 'cellpack')] },
    '9,2': { n: 'THE SHACK OF DELTA\'S FRIENDS', npcs: [N(5, 3, 'talk', 'DELTA\'S FRIEND', 'pony', ['DELTA WAS THE STRICTEST WARDEN IN THE GRID. NOW SHE DOES CARTWHEELS. BADLY. ON PURPOSE.']), STASH(9, 3, 'nanoweave')] },
    '15,3': { n: 'THE UNRATED CHAPEL', w: 14, npcs: [N(6, 2, 'talk', 'UNRATED SISTER', 'priest', ['NO STARS, NO SCORES, NO RANKS. WE JUST SIT. SOMETIMES SOMEONE CRIES. THAT\'S ALLOWED HERE.'])] },
    '23,2': { n: 'A HAPPY MESS', npcs: [SIGN(4, 2, ['A HOUSE WHERE NOTHING MATCHES. THE PLATES ARE ALL DIFFERENT. THE CHAIRS ARE ALL DIFFERENT. THE OWNER IS ASLEEP IN A HAMMOCK, GRINNING.']), STASH(9, 4, 'lifering')] },
    '5,8': { n: 'THE REPAIR SHOP', npcs: [STASH(9, 2, 'ethershard'), N(4, 3, 'talk', 'TINKER', 'smith', ['WE FIX THINGS SERENITY THROWS AWAY. SERENITY THROWS AWAY ANYTHING WITH A SCRATCH. WE ARE VERY RICH IN SCRATCHED THINGS.'])] },
    '21,8': { n: 'THE WEED NURSERY', npcs: [STASH(5, 3, 'mobdrive')] },
  },
  bonewater: {
    '4,2': { n: 'THE NURSERY', npcs: [N(6, 3, 'talk', 'NURSE', 'pony', ['THE LITTLE ONES WOKE UP AS PEOPLE TOO. THEY DON\'T REMEMBER THE NEST AT ALL. WE DON\'T TELL THEM. WE WILL, SOMEDAY.']), STASH(9, 4, 'cellpack')] },
    '20,2': { n: 'THE MENDING HOUSE', w: 14, npcs: [N(7, 3, 'talk', 'MENDER', 'skull', ['WE SEW EACH OTHER UP. NOT INTO WHAT WE WERE. INTO WHAT WE WANT TO BE.', 'stitch>THAT IS THE ONLY WAY TO DO IT. THE OTHER WAY IS WHAT SHE DOES.']), STASH(11, 5, 'nanoweave')] },
    '5,7': { n: 'THE WELL HOUSE', npcs: [STASH(9, 3, 'ethershard'), SIGN(3, 2, ['A PINK WELL. A BUCKET. A NOTE: "IF YOU HEAR SINGING FROM THE BOTTOM, SING BACK. IT GETS LONELY."'])] },
    '11,7': { n: 'THE BIRTHDAY HALL', npcs: [N(6, 3, 'talk', 'PARTY GUEST', 'skull', ['WE HAVE A CAKE EVERY DAY. IT\'S THE SAME CAKE. NOBODY EATS IT. IT\'S THE IDEA OF A CAKE.']), STASH(2, 2, 'powerdrive')] },
    '21,7': { n: 'A DESERTER\'S HOUSE', npcs: [STASH(9, 4, 'evilring'), SIGN(3, 2, ['A RING ON A PLINTH, GLOWING SICK GREEN. A NOTE UNDERNEATH: "IT MAKES YOU STRONG. IT MAKES YOU HERS. LEAVE IT."'])] },
  },
  ironmane: {
    '3,4': { n: 'THE WARSMITH\'S FORGE', deco: [[2, 1, 'l'], [9, 1, 'l']], npcs: [N(6, 3, 'talk', 'APPRENTICE', 'smith', ['WE FORGED THE VISOR\'S ARMOUR. HE NEVER CAME FOR FITTINGS. HE JUST... FIT. LIKE HE\'D BEEN WEARING IT FOREVER.']), STASH(9, 4, 'powerdrive')] },
    '9,4': { n: 'THE BARRACKS', npcs: [N(5, 3, 'talk', 'TIRED SOLDIER', 'iron', ['I JOINED TO GUARD THE KING. I\'VE GUARDED A DOOR FOR ELEVEN YEARS. THE DOOR IS VERY SAFE.']), STASH(9, 2, 'cellpack')] },
    '19,4': { n: 'THE MAP ROOM', npcs: [SIGN(3, 2, ['A MAP OF THE WAR WORLD WITH EVERY TOWN CIRCLED IN RED. SIGNALHOLD IS CIRCLED SO HARD THE PAPER TORE.']), STASH(9, 4, 'ethershard')] },
    '23,4': { n: 'A FAMILY HOME', npcs: [N(6, 3, 'talk', 'MOTHER', 'pony', ['MY SON PAINTED A RED HORIZON ON THE ROOF, LIKE EVERYONE. I PAINTED IT OVER BLUE LAST NIGHT. JUST OURS. JUST TO SEE.'])] },
    '4,9': { n: 'THE OLD STABLE', npcs: [N(5, 3, 'talk', 'STABLE GHOST', 'sheet', ['TWO BOYS USED TO HIDE IN THE HAY HERE. ONE WAS THE PRINCE. ONE WAS... ANOTHER BOY. THEY HAD A SECRET HANDSHAKE.', 'dax>...THREE TAPS. THEN A FIST.']), STASH(9, 4, 'nitrodrive')] },
    '21,9': { n: 'THE ARCHIVE OF THE CROWN', w: 14, npcs: [SIGN(6, 2, ['ROYAL RECORDS. A PAGE IS MARKED: "THE CURATOR ARRIVED AS AN ADVISOR. HE ASKED ONLY FOR A ROOM AND THE KING\'S EAR."', 'THE NEXT PAGE IS THE SAME SENTENCE, OVER AND OVER, IN THE KING\'S HAND, UNTIL THE BOOK ENDS.']), STASH(11, 5, 'bravechip')] },
  },
  citadel: {
    '3,3': { n: 'THE PRINCE\'S ROOM', npcs: [SIGN(5, 2, ['A SMALL BED. TWO WOODEN SABERS CROSSED ON THE BLANKET, ONE PAINTED BLUE, ONE PAINTED RED.', 'kael>I MADE THE BLUE ONE. HE MADE THE RED ONE. WE SWAPPED. I NEVER TOLD ANYONE THAT.']), STASH(9, 4, 'nitroring')] },
    '16,3': { n: 'THE QUEEN\'S GARDEN', npcs: [SIGN(6, 3, ['A ROOM OF DEAD FLOWERS UNDER GLASS. A NAME ON A LITTLE PLAQUE HAS BEEN SCRUBBED OFF. ONLY A "Y." REMAINS.'])] },
    '3,10': { n: 'THE ARMOURY', npcs: [STASH(9, 3, 'halberd'), STASH(3, 3, 'cellpack')] },
    '15,10': { n: 'THE VISOR\'S ROOM', npcs: [SIGN(6, 2, ['AN EMPTY ARMOUR STAND, SHAPED FOR A CENTAUR. A HOOK WHERE A VISOR HUNG. NOTHING ELSE. NO BED. NO CHAIR.', 'dax>HE DIDN\'T SLEEP HERE. HE JUST WAITED HERE.'])] },
  },
  landing: {
    '5,3': { n: 'THE PILGRIM HOSTEL', npcs: [N(6, 3, 'talk', 'HOSTEL KEEPER', 'sheet', ['BEDS FOR ANYONE GOING UP. NOBODY HAS COME DOWN TO USE THEM ON THE WAY BACK. I KEEP THEM MADE ANYWAY.']), STASH(9, 4, 'nanoweave')] },
    '12,2': { n: 'THE WAITING ROOM', w: 14, npcs: [SIGN(6, 2, ['A ROOM OF CHAIRS FACING THE STAIR. A SIGN: "PLEASE WAIT. YOU WILL BE CALLED." NOBODY HAS BEEN CALLED IN A THOUSAND YEARS.']), STASH(11, 5, 'rainmend')] },
    '21,3': { n: 'THE LAST SHRINE', deco: [[5, 1, '*'], [6, 1, '*']], npcs: [N(5, 3, 'talk', 'LAST PRIEST', 'priest', ['WHATEVER IS AT THE TOP, I HOPE IT IS KIND TO YOU. I HOPE YOU ARE KIND TO IT.']), STASH(9, 4, 'bravechip')] },
    '6,8': { n: 'A CAMPFIRE TENT', npcs: [STASH(5, 3, 'ethershard')] },
    '20,8': { n: 'THE MAP TENT', npcs: [SIGN(4, 2, ['A MAP OF THE STAIR. THE TOP IS LEFT BLANK. SOMEONE HAS WRITTEN IN THE BLANK, SMALL: "A SHOP?"']), STASH(9, 4, 'lifering')] },
  },
});

// ======================= KIPPER: a tourist who is always there first =======================
// The original had an adventurer who beat you to every town. Ours is on the Grand Tour of the War World.
const KIPPER = {
  signalhold: [[22, 10], ['OH! FELLOW TRAVELLERS! I\'M KIPPER! I\'M ON THE GRAND TOUR OF THE WAR WORLD! SEVEN WONDERS!', 'I\'VE SEEN TWO SO FAR. ONE OF THEM WAS A ROCK. A VERY OLD ROCK. FIVE STARS.']],
  scrapwood: [[20, 10], ['KIPPER AGAIN! I TOOK A SHORTCUT THROUGH THE PYLONS. THE PYLONS DID NOT ENJOY IT.', 'WONDER NUMBER THREE: A MAN BUILDING WINGS IN A SHED. HE\'S BEEN AT IT FIFTY YEARS. I GAVE IT FOUR STARS. THEY\'RE NOT FINISHED.']],
  glassreach: [[3, 10], ['KIPPER! HELLO! THE GLASS CITY! I\'VE BEEN HERE SINCE TUESDAY. I DON\'T KNOW WHAT DAY IT IS NOW. I JUST SAY TUESDAY.']],
  shard: [[24, 8], ['HOW DID I GET HERE BEFORE YOU? I TAKE THE BUS.', '...THERE IS NO BUS? HUH. THEN I DON\'T KNOW HOW I DO IT. BEST NOT TO THINK ABOUT IT.']],
  antenna: [[24, 9], ['WONDER NUMBER FOUR: THE TOWERS THAT WHISPER! THEY SAID "OKAY, WE\'RE BACK" TO ME! PERSONALLY!']],
  loopwood: [[16, 9], ['I\'VE BEEN HERE FOR THREE LOOPS. OR ONE. THE SOUP IS ALWAYS HOT. THE NEWS IS ALWAYS THE SAME. I LOVE IT. THREE STARS.']],
  ashport: [[22, 6], ['I SWAM HERE! I CAN\'T SWIM. ASH ISN\'T WATER, IT TURNS OUT. YOU JUST WALK ON THE BOTTOM AND HOLD YOUR BREATH.']],
  longskim: [[6, 9], ['KIPPER! I JUMPED ON AT THE LAST DUNE! WONDER NUMBER FIVE: A TOWN THAT NEVER STOPS. I\'M NEVER GETTING OFF.']],
  serenity: [[20, 8], ['THEY ASSESSED ME AT THE GATE. I GOT A TWO. I\'VE NEVER BEEN SO PROUD. I\'M FRAMING IT.']],
  lowscore: [[16, 10], ['THIS IS WHERE THE TWOS LIVE! MY PEOPLE!']],
  lastcamp: [[4, 5], ['THEY THOUGHT I WAS A SPY. I SAID I\'M A TOURIST. THEY SAID THAT\'S WORSE. FAIR.']],
  bonewater: [[16, 10], ['IT\'S EVERYONE\'S BIRTHDAY! I BROUGHT A GIFT! IT\'S A PHOTO OF A ROCK. FROM WONDER NUMBER ONE.']],
  ironwell: [[24, 4], ['WONDER NUMBER SIX: A WELL THAT WAITS. I SAT WITH THE MAN BY IT. WE DIDN\'T SAY ANYTHING. BEST HOUR OF THE TOUR.']],
  ironmane: [[24, 12], ['THE PALACE TOUR IS CLOSED. I PEEKED. THERE\'S A KING IN THERE WHO HASN\'T MOVED IN ELEVEN YEARS. ONE STAR. VERY SAD.']],
  pilgrim: [[20, 6], ['WONDER NUMBER SEVEN IS AT THE TOP OF THE STAIR, THEY SAY. THE LAST ONE. I\'M SAVING IT. YOU GO FIRST. THAT\'D BE A NICE CHANGE.']],
  landing: [[8, 6], ['OKAY. I\'LL ADMIT IT. I GOT HERE FIRST AGAIN. I DON\'T KNOW HOW. I THINK MAYBE I\'M A LITTLE BIT OF A GHOST.', 'THANK YOU FOR LETTING ME TAG ALONG. WHEN THIS IS OVER I\'M WRITING A GUIDEBOOK. YOU\'RE IN IT. FIVE STARS. ALL OF YOU.']],
};
for (const t in KIPPER) { const [[x, y], lines] = KIPPER[t]; TOWN_NPCS[t].push(N(x, y, 'talk', 'KIPPER', 'kipper', lines)); }
TA.kipper = ART('bip', 'sheet', 'none', 'ghost', 'teal', 'pale', 'gold');

// ======================= WINGNUT: fifty years building wings in a shed =======================
STORY.wingnutShed = async function () {
  const f = SAVE.flags;
  if (!f.wing_seen) {
    f.wing_seen = 1;
    await say('FIFTY YEARS. FIFTY YEARS I\'VE BEEN BUILDING THESE. PYLON STRUTS. SOLAR SKIN. A FAN OFF A DEAD TANK.', 'OLD WINGNUT');
    await say('THEY\'RE NOT READY. THEY\'RE NEVER READY. BUT THEY\'RE CLOSE. CLOSER THAN EVER.', 'OLD WINGNUT');
    await say('IF THEY EVER WORK, I\'LL FIND YOU. WHEREVER YOU ARE. I\'LL JUST FLY UNTIL I SEE THE CHROME.', 'OLD WINGNUT');
    f.wing_promised = 1;
  } else await say('NOT YET. NOT YET. (HE DOESN\'T LOOK UP FROM A RIVET.)', 'OLD WINGNUT');
};
STORY.wingnut = async function () {
  await say('THERE YOU ARE! I SAW THE CHROME FROM FORTY MILES OUT! I FLEW! I FLEW THE WHOLE WAY! OVER THE ASH! I\'M EIGHTY-ONE!', 'WINGNUT');
  await say('FIFTY YEARS AND THEY WORK AND I\'VE GOT NOWHERE TO GO BUT UP. TAKE ME WITH YOU. I\'VE GOT A LANCE. I\'VE BEEN PRACTISING ON BIRDS.', 'WINGNUT');
  if (await ask('LET WINGNUT JOIN?', null, ['YES', 'NO']) === 0) { await recruit('wingnut'); await say('HA! HA HA! I\'M A KNIGHT! AT EIGHTY-ONE! TELL THE SHED!', 'WINGNUT'); }
};
PROMO_SAY.wingnut = 'SKY LORD. AT EIGHTY-TWO. I\'M HAVING THE CERTIFICATE FRAMED, AND THEN I\'M HAVING THE FRAME FRAMED.';
FATES.wingnut = 'FLEW HOME TO SCRAPWOOD. LANDED ON THE SHED. THE SHED IS A MONUMENT NOW.';

// ======================= ARRIVING SOMEWHERE NEW =======================
const _townIntro = STORY.townIntro;
STORY.townIntro = async function (t) {
  await _townIntro.call(this, t);
  const f = F(), first = k => !f['in_' + t] && (f['in_' + t] = 1);
  if (t === 'scrapwood' && first()) { await say('SCRAPWOOD. A MASONS\' VILLAGE CARVED INTO THE STUMPS OF DEAD PYLONS. IRONMANE\'S ROAD RUNS STRAIGHT THROUGH IT.', null); await say('THE BRIDGE IS NORTH. THE SHRINE IS PAST THE BRIDGE. WE\'RE CLOSE.', nm('dax')); }
  if (t === 'shard' && first()) { await say('CAMP SHARD. TENTS AND SHACKS AT THE MOUTH OF THE MIRROR MINES. EVERYONE HERE IS WAITING FOR SOMEONE.', null); }
  if (t === 'loopwood' && first()) { await say('LOOPWOOD. A HAMLET OF GHOSTS ON THE EDGE OF THE POISON LAKE. EVERY WINDOW IS LIT. EVERY CLOCK SAYS SIX.', null); await say('THE WHOLE TOWN IS A RECORDING. IT PLAYS BACK EVERY NIGHT.', nm('static')); }
  if (t === 'longskim' && first()) { await say('THE LONG SKIMMER: A TOWN ON SAND-SKATES, A HUNDRED AND TWELVE CARS LONG, CROSSING THE ASH SEA AND NEVER STOPPING.', null); await say('WE JUMPED ON. I CAN\'T BELIEVE WE JUMPED ON.', nm('bronc')); }
  if (t === 'lowscore' && first()) { await say('LOWSCORE. A SHANTY OUTSIDE SERENITY\'S HEDGE, BUILT FROM EVERYTHING THE GRID THREW AWAY. IT IS VERY LOUD AND VERY HAPPY.', null); }
  if (t === 'bonewater' && first()) { await say('BONEWATER. A VILLAGE INSIDE A DEAD HORDE NEST. THE WALLS ARE RIBS. THE PEOPLE WERE THE HORDE.', null); await say('...THEY SEEM HAPPY. I DIDN\'T KNOW YOU COULD BE HAPPY HERE.', nm('lyn')); }
  if (t === 'ironmane' && first()) { await say('IRONMANE, THE CAPITAL. BLACK STONE, RED BANNERS, AND A PALACE THAT HAS NOT OPENED ITS DOORS IN ELEVEN YEARS.', null); await say('THE GARRISON KNOWS WE\'RE HERE. WE HAVE A LITTLE TIME. NOT MUCH.', nm('harrow') && SAVE.force.harrow ? nm('harrow') : nm('dax')); }
  if (t === 'citadel' && first()) { await say('THE CITADEL OF HALLAN. THE AIR SMELLS OF COLD IRON AND DEAD FLOWERS. SOMEWHERE ABOVE, A VOICE IS REPEATING ITSELF.', null); }
  if (t === 'landing' && first()) { await say('THE LAST LANDING. HALFWAY UP THE PILGRIM\'S STAIR, A CAMP OF TENTS ON A LEDGE OVER NOTHING.', null); await say('LOOK DOWN. YOU CAN SEE EVERYWHERE WE\'VE BEEN.', nm('skye') && SAVE.force.skye ? nm('skye') : nm('dax')); }
};

// ======================= THE ADVISOR (as the original's Nova did, in every HQ) =======================
const TIPS = {
  b11: 'IRONMANE HAS A PRISONER. THEIR LANCER SITS BACK; THE STRAYS COME FIRST. LET THEM COME TO YOU ON THE ROAD.',
  b12: 'SCRAPWOOD\'S PYLONS SLOW CENTAURS. YOU CAN ROUT THEM, OR SIMPLY RIDE DAX THROUGH TO THE VILLAGE PATH IN THE NORTH.',
  b14: 'THE BRIDGES ARE NARROW. ONE GOOD LANCE ON EACH AND THEY CANNOT PASS. DON\'T CROWD THE BRIDGES YOURSELVES.',
  b13: 'CAPTAIN VRESS GUARDS THE SHRINE DOOR. CLEAR HIS ESCORT FIRST; HE WON\'T LEAVE HIS POST.',
  b21: 'THE GLASS FLATS ARE OPEN GROUND. THE DRONES SHOOT FROM RANGE; THE CAMP\'S LIGHTS ARE NORTH-EAST IF YOU WOULD RATHER RIDE THROUGH.',
  b24: 'THE MINES ARE TIGHT. FIGHT IN THE CORRIDORS, ONE AT A TIME, AND KEEP THE HEALERS BEHIND.',
  b22: 'GLASSJAW WON\'T STRAY FROM THE GATE. THIN HIS GUARD, THEN HIT HIM ALL AT ONCE.',
  b23: 'WARDEN KROLL IS SLOW AND HITS LIKE A WALL. MAGIC FROM RANGE, AND NEVER LET HIM CORNER A HEALER.',
  b31: 'THE ANTENNA FIELDS ARE FULL OF SPIRITS THAT PUT YOU TO SLEEP. KEEP DETOX AND MEND CLOSE.',
  b32: 'THE REPEATER STAYS ON THE BRIDGE. FLIERS CAN CROSS THE WATER; EVERYONE ELSE TAKES THE LONG WAY.',
  b34: 'THE DROWNED STUDIO FLOODS THE LOW FLOOR. FIGHT FROM THE STAGES.',
  b33: 'THE TOWER DISH SWEEPS A LINE ACROSS THE FLOOR AFTER A ROUND OF WARNING. WHEN THE LINE GLOWS, STEP OFF IT. KILL THE ANCHOR TO SILENCE IT.',
  b41: 'THE DUNE SEA IS SLOW GOING ON FOOT. LET THE CENTAURS AND FLIERS TAKE THE LEAD.',
  b42: 'THE SKIMMER DECK IS CROWDED. CAPTAIN ASH FIGHTS FROM THE BRIDGE; CLEAR THE DECK FIRST.',
  b44: 'THE WRECK FIELD HIDES GUNNERS IN THE HULLS. COME AT THEM FROM THE SIDES.',
  b45: 'THE RAIDERS COME UP BOTH SIDES OF THE HULL. HOLD THE MIDDLE OF THE DECK AND MEET THEM AS THEY CLIMB.',
  b43: 'THE ARK\'S MAIN GUN SWEEPS A LINE EVERY THIRD ROUND, AND IT WARNS YOU FIRST. FOREMAN-9 CONTROLS IT. HE IS THE TARGET.',
  b51: 'THE ORDERED GARDENS ARE NARROW HEDGE ROWS. THE ASSESSORS SLOW AND SLEEP YOU; HIT THEM FIRST.',
  b54: 'THE QUIET SUBURB: THE NEIGHBOURHOOD WATCH ARRIVES IN THE THIRD ROUND. DON\'T BE CAUGHT IN THE OPEN.',
  b52: 'THE AUDITOR DRAGS YOUR FASTEST DOWN. ASSESSORS NOW DISPEL MAGIC; KEEP CASTERS OUT OF THEIR REACH.',
  b53: 'ASSESSOR ZERO FLOATS AND CASTS FROM AFAR. FLIERS AND RAILS WILL REACH HIM SOONEST.',
  b61: 'THE BONEFIELDS ARE SLOW GROUND. THE LINDOIDS REPAIR THEMSELVES; FINISH WHAT YOU START.',
  b64: 'THE STITCHERS HEAL AND NOW MUDDLE. A MUDDLED FRIEND HITS ANYONE. KILL THE STITCHERS FIRST.',
  b62: 'GUTTERMOUTH REGROWS. HIT HIM HARD, ALL TOGETHER, IN ONE ROUND.',
  b63: 'MOTHER MATERIA HEALS HERSELF AND HER DAUGHTERS. BREAK THROUGH TO HER; SHE IS THE BATTLE.',
  b71: 'THE IRON ROAD IS OPEN AND THE HUSSARS FLY. KEEP YOUR LINE TIGHT.',
  b74: 'THE BURNING STABLES: THE KING\'S HUNT RIDES IN BEHIND YOU IN THE FOURTH ROUND.',
  b72: 'THE BLACK VISOR WILL NOT FIGHT TO THE END HERE. BREAK HIS GUARD AND HE WILL RUN.',
  b75: 'IRONMANE\'S STREETS: ROUT THE GARRISON, OR RIDE DAX THROUGH TO THE PALACE GATE AT THE TOP OF THE CITY.',
  b73: 'KING HALLAN IS POSSESSED AND HIS SPECTRES DON\'T FEAR DEATH. PROTECT THE HEALERS; IT WILL BE LONG.',
  b81: 'THE PILGRIM\'S STAIR IS A FUNNEL. FIGHT YOUR WAY UP, OR SEND DAX THROUGH TO THE LANDING ABOVE.',
  b82: 'THE HALL OF THE CAST: THE WARDENS GUARD THE PLINTHS. DON\'T SPREAD OUT.',
  b83: 'THE CURATOR CASTS EVERYTHING HE OWNS. SPREAD OUT AGAINST HIS AREA SPELLS, AND KEEP AURA READY.',
  b84: 'THE WARDRAGON DOESN\'T MOVE. IT DOESN\'T HAVE TO. COME AT IT FROM EVERY SIDE AT ONCE.',
};
async function advice(npcName) {
  const ch = CHAPTERS[SAVE.ch - 1], next = ch.battles[SAVE.bi], hurt = allRecs().filter(r => r.dead).length, ready = allRecs().filter(r => canPromote(r)).length;
  await say('NEXT: ' + BATTLES[next].n + '. ' + (TIPS[next] || 'STAY TOGETHER. TRUST THE HEALERS.'), npcName);
  if (hurt) await say(hurt + (hurt === 1 ? ' MEMBER IS' : ' MEMBERS ARE') + ' DOWN. THE CHURCH CAN RAISE THEM BEFORE YOU MARCH.', npcName);
  if (ready) await say(ready + (ready === 1 ? ' MEMBER IS' : ' MEMBERS ARE') + ' READY FOR PROMOTION AT THE CHURCH. A PROMOTION RESETS THE LEVEL BUT KEEPS THE STRENGTH.', npcName);
}
