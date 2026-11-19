'use strict';
// ================= WHEN ON EARTH IS SPOOKY GHOST? — cases, places, suspects =================
if (typeof PALS !== 'undefined') { // Game Boy only; the 68k-X port loads this file for the data
  PALS.fax = [[244, 240, 222], [156, 178, 206], [64, 76, 140], [18, 16, 42]];
  PALS.offFax = Array(4).fill([150, 150, 160]);
}

// ---------- picture helpers (the photo window is y 12..87) ----------
const PY = 12, PB = 88;
function ell(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry; if (dx * dx + dy * dy <= 1) px(x, y, c); } }
function tri(ax, ay, bx, by, cx, cy, c) {
  for (let y = Math.min(ay, by, cy) | 0; y <= Math.max(ay, by, cy); y++) {
    const xs = [];
    for (const [x1, y1, x2, y2] of [[ax, ay, bx, by], [bx, by, cx, cy], [cx, cy, ax, ay]])
      if ((y >= y1 && y < y2) || (y >= y2 && y < y1)) xs.push(x1 + (y - y1) * (x2 - x1) / (y2 - y1));
    if (xs.length >= 2) rect(Math.round(Math.min(...xs)), y, Math.round(Math.max(...xs) - Math.min(...xs)) + 1, 1, c);
  }
}
const dith = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = (j & 1); i < w; i += 2) px(x + i, y + j, c); };
const sky = c => rect(0, PY, W, PB - PY, c);
const gnd = (y, c) => rect(0, y, W, PB - y, c);
const stars = (n, s, c = 0, y1 = PB) => { for (let i = 0; i < n; i++) px(hash(i, 1, s) * W, PY + hash(i, 2, s) * (y1 - PY), c); };
const guy = (x, y, c = 3, hat) => { ell(x, y, 3, 3, c); rect(x - 3, y + 3, 7, 9, c); rect(x - 3, y + 12, 2, 5, c); rect(x + 2, y + 12, 2, 5, c); if (hat) rect(x - 4, y - 4, 9, 2, c); };
const col = (x, y, h, c = 0) => { rect(x, y, 6, h, c); rect(x - 1, y, 8, 2, 2); rect(x - 1, y + h - 2, 8, 2, 2); for (let i = 1; i < 5; i += 2) rect(x + i, y + 2, 1, h - 4, 1); };

// ---------- places: cl = clues that point TO this place ----------
const PLACES = [
  { id: 'rome', name: 'ROME', when: '44 B.C.', who: ['A SENATOR', 'A LION', 'TOGA SALESMAN'],
    sit: 'THE SENATE IS IN SESSION. EVERYONE IS HOLDING A KNIFE AND ACTING CASUAL.',
    cl: ['HE ASKED WHERE THE SENATE MEETS. SAID HE WANTED TO SEE THE STABBING "AS A FAN."', 'HE TRADED HIS SHEET FOR A TOGA. SAID IT WAS THE SAME THING BUT "MORE IMPERIAL."', 'HE WAS PRACTICING LATIN. "VENI, VIDI, VEGAS."'],
    pic() { sky(1); gnd(70, 2); rect(30, 34, 100, 4, 0); tri(30, 34, 80, 20, 130, 34, 0); for (let x = 36; x < 126; x += 16) col(x, 38, 32); for (let i = 0; i < 5; i++) guy(22 + i * 30, 66, 3); for (let i = 0; i < 5; i++) rect(26 + i * 30, 68, 5, 1, 0); } },
  { id: 'giza', name: 'GIZA', when: '2560 B.C.', who: ['A FOREMAN', 'A CAMEL', 'A MUMMY (TRAINEE)'],
    sit: 'THE PYRAMID IS HALF BUILT. THE FOREMAN BLAMES THE SCHEDULE. THE SCHEDULE IS ALSO HALF BUILT.',
    cl: ['HE WANTED TO SEE THE BIG TRIANGLE BEFORE IT WAS FINISHED. "BEFORE IT WAS COOL."', 'HE ASKED IF A MUMMY IS JUST A GHOST WHO COMMITTED.', 'HE SAID HE WAS GOING TO WALK LIKE AN EGYPTIAN. HE MADE US WATCH. HE HAS NO LEGS.'],
    pic() { sky(0); ell(130, 26, 7, 7, 2); gnd(72, 1); tri(20, 72, 62, 30, 104, 72, 2); rect(48, 30, 30, 14, 0); tri(48, 44, 62, 30, 76, 44, 2); rect(56, 26, 2, 18, 3); rect(56, 26, 16, 1, 3); tri(96, 72, 122, 46, 148, 72, 3); dith(20, 74, 140, 12, 2); } },
  { id: 'moon', name: 'THE MOON', when: '1969', who: ['ASTRONAUT #1', 'ASTRONAUT #2', 'THE GUY IN THE CAR'],
    sit: 'TWO ASTRONAUTS ARE ARGUING ABOUT WHO GETS TO GO FIRST. A THIRD IS WAITING IN THE CAR. THE CAR IS IN ORBIT.',
    cl: ['HE WANTED TO HAUNT SOMEWHERE WITH NO AIR. "NO ONE CAN HEAR YOU BOO."', 'HE ASKED FOR A FLAG HE COULD PLANT ON HIS OWN HEAD.', 'HE SAID "ONE SMALL STEP." THEN HE FLOATED AWAY. HE IS VERY PROUD OF THE BIT.'],
    pic() { sky(3); stars(40, 3); ell(128, 30, 10, 10, 1); ell(125, 28, 3, 2, 2); gnd(66, 1); ell(40, 76, 14, 4, 2); ell(110, 80, 18, 4, 2); rect(70, 40, 1, 26, 0); rect(71, 40, 14, 9, 0); rect(72, 42, 5, 3, 2); ell(52, 58, 4, 4, 0); rect(48, 61, 9, 8, 0); rect(95, 54, 14, 10, 2); tri(92, 64, 95, 54, 95, 64, 2); rect(98, 50, 8, 4, 0); } },
  { id: 'dino', name: 'THE CRETACEOUS', when: '66,000,000 B.C.', who: ['A T-REX', 'A FERN', 'A SMALL MAMMAL'],
    sit: 'A T-REX IS TRYING TO CLAP. IT CANNOT. IT IS VISIBLY UPSET. THERE IS A BRIGHT LIGHT IN THE SKY THAT NOBODY IS MENTIONING.',
    cl: ['HE WANTED TO MEET THE BIG LIZARDS "BEFORE THE THING HAPPENS."', 'HE PACKED AN UMBRELLA. "FOR THE METEOR."', 'HE SAID HE WAS GOING WHERE EVERYONE IS EXTINCT AND NOBODY KNOWS IT YET.'],
    pic() { sky(1); ell(136, 24, 4, 4, 0); for (let i = 0; i < 10; i++) px(132 - i * 2, 28 + i, 0); gnd(74, 2); ell(76, 50, 18, 10, 3); ell(98, 36, 9, 7, 3); rect(98, 38, 10, 3, 1); rect(64, 58, 6, 18, 3); rect(82, 58, 6, 18, 3); tri(58, 50, 30, 64, 58, 56, 3); rect(90, 48, 5, 2, 3); rect(92, 50, 1, 3, 3); for (let x = 6; x < 40; x += 8) tri(x, 74, x + 4, 50, x + 8, 74, 3); } },
  { id: 'versailles', name: 'VERSAILLES', when: '1789', who: ['MARIE ANTOINETTE', 'A PEASANT', 'A CAKE'],
    sit: 'THE QUEEN IS HOSTING A CAKE TASTING. THE PEASANTS WERE NOT INVITED. THEY ARE OUTSIDE. THEY ARE ALSO TASTING.',
    cl: ['HE ASKED WHERE THE CAKE PARTY WAS. "THE ONE BEFORE THE HEAD THING."', 'HE BOUGHT A POWDERED WIG. FOR HIS HEAD. HE IS A SHEET.', 'HE SAID HE WAS OFF TO A PALACE WITH MORE MIRRORS THAN GUESTS. "MY KIND OF ROOM. NOBODY SHOWS UP IN THEM."'],
    pic() { sky(0); rect(10, 30, 140, 44, 1); rect(10, 28, 140, 3, 2); for (let x = 16; x < 146; x += 14) { rect(x, 36, 8, 14, 2); rect(x, 54, 8, 16, 2); ell(x + 4, 36, 4, 3, 2); } gnd(74, 2); ell(80, 64, 14, 6, 0); rect(68, 52, 24, 12, 0); rect(72, 44, 16, 8, 0); rect(79, 38, 2, 6, 3); for (let i = 0; i < 3; i++) rect(68, 56 + i * 4, 24, 1, 1); } },
  { id: 'woodstock', name: 'WOODSTOCK', when: '1969', who: ['A HIPPIE', 'A WET HIPPIE', 'THE MUD'],
    sit: 'IT HAS BEEN RAINING FOR THREE DAYS. NOBODY HAS NOTICED. A MAN HAS BEEN PLAYING THE SAME CHORD SINCE TUESDAY.',
    cl: ['HE WANTED TO GO TO THE BIG FARM CONCERT WITH ALL THE MUD.', 'HE TIE-DYED HIS SHEET. IT DID NOT TAKE. HE SAID GHOST-WHITE IS "A STATEMENT."', 'HE ASKED WHICH YEAR HAD THE MOST PEACE AND THE FEWEST SHOWERS.'],
    pic() { sky(2); for (let i = 0; i < 60; i++) rect(hash(i, 3) * 160, PY + hash(i, 4) * 60, 1, 3, 1); gnd(60, 3); dith(0, 60, 160, 28, 2); rect(50, 30, 60, 26, 0); tri(44, 30, 80, 16, 116, 30, 1); rect(54, 34, 52, 18, 2); for (let i = 0; i < 9; i++) ell(10 + i * 18, 70 + (i & 1) * 6, 4, 4, 1); } },
  { id: 'atlantis', name: 'ATLANTIS', when: '9600 B.C.', who: ['A COUNCILMAN', 'A MERMAN (EARLY)', 'A LIFEGUARD'],
    sit: 'THE CITY COUNCIL HAS VOTED THAT THE OCEAN IS "NOT A CONCERN AT THIS TIME." THE OCEAN IS IN THE ROOM.',
    cl: ['HE BOUGHT WATER WINGS AND A TICKET TO A CITY THAT DOES NOT EXIST YET. OR ANYMORE. HE WAS VAGUE.', 'HE ASKED FOR DIRECTIONS TO "THE WET ONE. THE CITY. YOU KNOW."', 'HE SAID HE WANTED TO SEE AN EMPIRE RIGHT BEFORE IT GOT DAMP.'],
    pic() { sky(1); ell(80, 50, 40, 22, 0); for (let x = 50; x < 112; x += 12) col(x, 38, 26, 1); tri(60, 38, 80, 22, 100, 38, 2); gnd(64, 2); for (let x = 0; x < 160; x += 8) ell(x + 4, 64, 5, 2, 2); dith(0, 66, 160, 22, 3); } },
  { id: 'camelot', name: 'CAMELOT', when: '537 A.D.', who: ['SIR LANCELOT', 'A SQUIRE', 'THE ROUND TABLE'],
    sit: 'THE KNIGHTS ARE IN A MEETING ABOUT WHETHER TO BUY A SQUARE TABLE. THE MEETING HAS NO HEAD. THAT IS THE PROBLEM.',
    cl: ['HE WANTED A SEAT AT A TABLE WITH NO HEAD. "MY KIND OF FURNITURE."', 'HE ASKED IF A SWORD IN A STONE COUNTS AS A PARKING SPOT.', 'HE SAID HE WAS GOING TO JOIN THE KNIGHTS. "THE KNIGHT SHIFT." NOBODY LAUGHED. HE SAID IT AGAIN.'],
    pic() { sky(1); rect(20, 30, 120, 44, 2); for (let x = 20; x < 140; x += 10) rect(x, 26, 6, 4, 2); rect(10, 18, 20, 56, 3); rect(130, 18, 20, 56, 3); for (const x of [10, 130]) for (let i = 0; i < 20; i += 7) rect(x + i, 14, 4, 4, 3); rect(66, 48, 28, 26, 3); ell(80, 48, 14, 10, 3); gnd(74, 1); rect(76, 66, 8, 8, 2); rect(79, 54, 2, 12, 0); rect(77, 58, 6, 1, 0); } },
  { id: 'tombstone', name: 'TOMBSTONE', when: '1881', who: ['THE SHERIFF', 'THE PIANO', 'A TUMBLEWEED'],
    sit: 'THE SALOON PIANO PLAYER WAS SHOT. THE PIANO IS STILL PLAYING. NOBODY IS ASKING QUESTIONS.',
    cl: ['HE ASKED WHERE A GHOST COULD GET A TOMBSTONE. WE SENT HIM TO THE TOWN.', 'HE PRACTICED SAYING "THIS TOWN AIN\'T BIG ENOUGH FOR THE ONE OF ME."', 'HE WANTED SPURS. HE HAS NO FEET. HE BOUGHT THEM ANYWAY. HE WEARS THEM ON HIS ELBOWS.'],
    pic() { sky(0); ell(30, 28, 8, 8, 1); gnd(70, 1); rect(40, 32, 80, 38, 2); rect(36, 28, 88, 6, 3); rect(70, 50, 20, 20, 3); rect(72, 52, 7, 10, 1); rect(81, 52, 7, 10, 1); rect(48, 40, 14, 8, 1); rect(98, 40, 14, 8, 1); rect(52, 18, 56, 10, 3); text('SALOON', 62, 20, 0); ell(140, 76, 6, 5, 3); dith(134, 72, 12, 9, 2); } },
  { id: 'mars', name: 'MARS COLONY', when: '2187', who: ['THE MAYOR (A POTATO)', 'A ROVER (RETIRED)', 'A COLONIST'],
    sit: 'THE COLONY\'S ONLY POTATO HAS BEEN ELECTED MAYOR. ITS APPROVAL RATING IS VERY HIGH. IT HAS NOT DONE ANYTHING.',
    cl: ['HE ASKED WHICH PLANET WAS "RED, BUT IN A FUN WAY."', 'HE PACKED SUNSCREEN FOR A PLACE VERY FAR FROM THE SUN. HE IS NOT GOOD AT PLANETS.', 'HE SAID HE WAS GOING WHERE THE ROVERS GO TO RETIRE.'],
    pic() { sky(2); ell(30, 26, 3, 3, 0); gnd(62, 1); dith(0, 62, 160, 26, 2); ell(70, 62, 30, 22, 0); rect(40, 62, 60, 4, 1); ell(70, 62, 26, 18, 1); ell(70, 62, 22, 14, 0); rect(110, 48, 30, 14, 3); rect(112, 44, 10, 4, 3); ell(114, 62, 4, 4, 3); ell(136, 62, 4, 4, 3); ell(70, 52, 5, 4, 2); rect(68, 56, 4, 3, 2); } },
  { id: 'hq', name: 'PRETEND CO. HQ', when: '1999', who: ['A RECEPTIONIST', 'THE MICROWAVE', 'AN INTERN'],
    sit: 'YOU ARE BACK AT YOUR OWN OFFICE. THE BREAK ROOM MICROWAVE HAS BEEN PROMOTED OVER THREE PEOPLE. ONE OF THEM IS YOU.',
    cl: ['HE ASKED WHERE THE STUDIO WAS THAT "MAKES THE GAMES ABOUT ME."', 'HE ASKED TO SEE THE BOSS. HE SAID "HER" VERY SOFTLY. THEN HE LEFT.', 'HE WANTED A YEAR WHEN THE CARTRIDGES WERE STILL WARM.'],
    pic() { sky(1); for (let x = 0; x < 160; x += 16) rect(x, PY, 8, 50, 0); rect(0, 62, 160, 26, 2); rect(30, 50, 100, 14, 3); rect(34, 52, 92, 2, 2); blit(SPR.ceo.down[0], 72, 34); text('PRETEND CO.', 48, 16, 3); rect(116, 38, 16, 12, 3); rect(118, 40, 9, 8, 0); rect(128, 41, 2, 2, 1); } },
  { id: 'bang', name: 'THE BIG BANG', when: '13.8 BILLION B.C.', who: ['NOTHING', 'EVERYTHING', 'A HYDROGEN ATOM'],
    sit: 'THERE IS NOTHING HERE. THEN, ALL AT ONCE, THERE IS EVERYTHING. IT IS VERY LOUD. SOMEONE IS ALREADY COMPLAINING ABOUT THE NOISE.',
    cl: ['HE SAID HE WANTED TO SEE THE ORIGINAL. "BEFORE ALL THE REMAKES."', 'HE ASKED WHERE THE PARTY STARTED. HE MEANT ALL PARTIES.', 'HE BOUGHT EARPLUGS. "FOR THE BEGINNING."'],
    pic() { sky(3); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; for (let r = 8; r < 70; r += 3) px(80 + Math.cos(a) * r, 50 + Math.sin(a) * r * .55, r < 30 ? 0 : 1); } ell(80, 50, 12, 9, 0); ell(80, 50, 6, 5, 1); stars(30, 9, 2); } },
  { id: 'titanic', name: 'THE TITANIC', when: '1912', who: ['THE BANDLEADER', 'A LIFEBOAT', 'THE ICEBERG'],
    sit: 'THE SHIP IS SINKING. THE BAND IS STILL PLAYING. THE BAND HAS DECIDED TO TAKE REQUESTS.',
    cl: ['HE WANTED A CRUISE WITH A "SHORT ITINERARY."', 'HE ASKED IF THE ICE IN HIS DRINK WAS "THE BIG ONE."', 'HE SAID HE WAS GOING TO SING ON A SHIP WHERE THE BAND NEVER STOPS.'],
    pic() { sky(3); stars(25, 13, 1, 50); gnd(62, 2); tri(10, 44, 110, 44, 104, 66, 0); rect(10, 44, 96, 10, 0); rect(10, 54, 94, 6, 3); for (let x = 30; x < 90; x += 18) { rect(x, 26, 10, 18, 1); rect(x, 26, 10, 4, 3); } tri(120, 62, 136, 30, 152, 62, 0); tri(128, 62, 136, 44, 144, 62, 1); dith(0, 62, 160, 26, 3); } },
  { id: 'edo', name: 'EDO', when: '1603', who: ['A SAMURAI', 'A NINJA', 'THE WAITER'],
    sit: 'A SAMURAI AND A NINJA ARE ON A FIRST DATE. IT IS GOING WELL. THE NINJA KEEPS VANISHING TO THE RESTROOM.',
    cl: ['HE WANTED TO BE A NINJA. WE TOLD HIM HE IS ALREADY HARD TO SEE.', 'HE ASKED WHERE THE SHOGUN LIVES. HE WANTED TO PITCH HIM A VARIETY SHOW.', 'HE PRACTICED BOWING. HE KEPT FALLING THROUGH THE FLOOR.'],
    pic() { sky(0); ell(124, 30, 12, 12, 1); gnd(72, 2); rect(40, 34, 80, 38, 1); tri(28, 36, 80, 18, 132, 36, 3); tri(40, 50, 80, 38, 120, 50, 3); rect(48, 52, 64, 20, 0); for (let x = 50; x < 110; x += 10) rect(x, 52, 1, 20, 2); rect(10, 40, 3, 32, 3); tri(2, 44, 11, 30, 20, 44, 3); } },
  { id: 'vikings', name: 'A LONGSHIP', when: '793 A.D.', who: ['A VIKING', 'A SEMINAR LEADER', 'A GOAT'],
    sit: 'THE VIKINGS HAVE STOPPED RAIDING TO ATTEND A CONFLICT-RESOLUTION SEMINAR. THEY ARE TAKING IT VERY SERIOUSLY. ONE IS CRYING.',
    cl: ['HE ASKED WHERE TO FIND THE GUYS WITH HORNS. WE SAID THEY DID NOT HAVE HORNS. HE WAS DEVASTATED.', 'HE WANTED A BOAT WITH A DRAGON ON THE FRONT AND NO RULES.', 'HE SAID HE WAS GOING NORTH TO "PILLAGE A LITTLE. EMOTIONALLY."'],
    pic() { sky(1); gnd(64, 2); dith(0, 64, 160, 24, 3); rect(20, 56, 120, 10, 3); tri(20, 56, 8, 40, 26, 56, 3); tri(140, 56, 152, 40, 134, 56, 3); ell(152, 38, 4, 3, 3); rect(78, 18, 3, 38, 3); rect(56, 22, 46, 26, 0); for (let i = 0; i < 4; i++) rect(56, 26 + i * 6, 46, 2, 1); for (let x = 30; x < 132; x += 12) ell(x, 54, 5, 5, 1); } },
  { id: 'end', name: 'THE END OF THE UNIVERSE', when: '10^100 A.D.', who: ['THE LAST STAR', 'A MUG SALESMAN', 'A JANITOR'],
    sit: 'THE LAST STAR IS GOING OUT. SOMEONE IS SELLING COMMEMORATIVE MUGS. THE MUGS SAY "I WAS THERE." THEY ARE NOT SELLING.',
    cl: ['HE WANTED TO PLAY THE LAST SHOW EVER. "A REAL CLOSER."', 'HE ASKED WHEN THE LIGHTS GO OUT. ALL OF THEM. HE WANTED A GOOD SEAT.', 'HE SAID HE WAS GOING WHERE NOBODY CAN HECKLE. BECAUSE OF THE NOBODY.'],
    pic() { sky(3); ell(80, 40, 6, 6, 2); ell(80, 40, 3, 3, 1); gnd(70, 3); rect(100, 58, 30, 12, 2); rect(100, 56, 30, 2, 1); for (let i = 0; i < 4; i++) { rect(103 + i * 7, 50, 5, 6, 1); rect(108 + i * 7, 52, 1, 2, 1); } rect(30, 54, 1, 16, 2); rect(26, 52, 9, 3, 2); guy(44, 52, 2); } },
  { id: 'mall', name: 'THE MALL OF THE FUTURE', when: '2077', who: ['THE FOOD COURT', 'A MALL COP', 'A PRETZEL'],
    sit: 'THE FOOD COURT HAS ACHIEVED SENTIENCE. IT WANTS A PRETZEL. NOBODY KNOWS WHAT HAPPENS IF IT GETS ONE.',
    cl: ['HE ASKED FOR A MALL WHERE THE ESCALATORS GO SIDEWAYS IN TIME.', 'HE WANTED TO SHOP SOMEWHERE THE COUPONS EXPIRE BEFORE THEY ARE PRINTED.', 'HE SAID "I AM GOING TO THE FUTURE TO BUY PANTS." HE DOES NOT WEAR PANTS.'],
    pic() { sky(1); for (let y = 18; y < 70; y += 18) { rect(0, y, 160, 3, 3); for (let x = 6; x < 160; x += 30) rect(x, y + 4, 22, 11, 0); } tri(60, 88, 110, 30, 118, 30, 2); rect(0, 70, 160, 18, 2); ell(130, 60, 10, 8, 3); ell(130, 60, 5, 4, 1); ell(130, 60, 2, 2, 3); } },
  { id: 'florence', name: 'FLORENCE', when: '1503', who: ['LEONARDO', 'THE MODEL', 'A HELICOPTER (EARLY)'],
    sit: 'LEONARDO IS PAINTING A WOMAN. SHE HAS BEEN TOLD TO "SMILE LIKE YOU KNOW A SECRET." SHE DOES NOT KNOW A SECRET. SHE IS PANICKING.',
    cl: ['HE ASKED WHERE TO FIND THE GUY WHO DRAWS HELICOPTERS BEFORE HELICOPTERS.', 'HE WANTED HIS PORTRAIT DONE. IT CAME OUT AS A BLANK CANVAS. HE TIPPED ANYWAY.', 'HE SAID HE WAS OFF TO SEE A SMILE NOBODY CAN EXPLAIN.'],
    pic() { sky(1); rect(0, 70, 160, 18, 2); rect(50, 20, 56, 50, 3); rect(54, 24, 48, 42, 1); ell(78, 40, 9, 11, 2); rect(68, 50, 20, 16, 2); rect(74, 44, 8, 1, 3); rect(30, 58, 3, 24, 3); rect(118, 58, 3, 24, 3); tri(130, 30, 146, 22, 150, 30, 3); rect(138, 30, 2, 8, 3); } },
  { id: 'cave', name: 'LASCAUX', when: '17,000 B.C.', who: ['A CAVEMAN', 'HIS LAWYER', 'A MAMMOTH'],
    sit: 'A CAVEMAN HAS INVENTED THE WHEEL. ANOTHER CAVEMAN HAS ALREADY SUED. THE TRIAL IS BY ROCK.',
    cl: ['HE WANTED TO SEE THE FIRST PAINTINGS. "SOMEONE HAS TO BE THE FIRST CRITIC."', 'HE ASKED FOR A CAVE WITH HORSES ON THE WALLS AND NO HORSES IN IT.', 'HE SAID HE WAS GOING BACK BEFORE WORDS. "I DO MY BEST WORK WITHOUT A SCRIPT."'],
    pic() { sky(3); ell(80, 56, 76, 46, 2); ell(80, 64, 60, 30, 1); ell(56, 46, 10, 5, 3); rect(48, 50, 2, 6, 3); rect(62, 50, 2, 6, 3); tri(64, 42, 72, 38, 68, 46, 3); ell(104, 44, 7, 4, 3); rect(98, 47, 2, 4, 3); rect(108, 47, 2, 4, 3); gnd(78, 3); ell(80, 74, 7, 7, 3); ell(80, 74, 3, 3, 1); } },
  { id: 'disco', name: 'STUDIO 54', when: '1978', who: ['THE DOORMAN', 'A DISCO BALL', 'A MAN DOING THE HUSTLE'],
    sit: 'A MAN IS DOING THE HUSTLE. IT IS ALSO A HUSTLE. HE IS SELLING TIMESHARES BETWEEN MOVES.',
    cl: ['HE ASKED WHERE A GHOST COULD GET PAST A VELVET ROPE. WE SAID "THROUGH IT." HE CRIED A LITTLE.', 'HE WANTED A CLUB WHERE THE BALL IS MADE OF MIRRORS AND NOBODY CAN SEE HIM IN ANY OF THEM.', 'HE SAID HE WAS GOING TO BOOGIE "LIKE IT IS 1978." HE WAS ALREADY AT A PRECISE YEAR.'],
    pic() { sky(3); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; for (let r = 12; r < 70; r += 2) px(80 + Math.cos(a) * r, 26 + Math.sin(a) * r, (i & 1) ? 2 : 1); } ell(80, 26, 10, 10, 0); for (let y = 18; y < 36; y += 4) rect(70, y, 20, 1, 2); for (let x = 72; x < 90; x += 4) rect(x, 16, 1, 20, 2); gnd(70, 2); for (let i = 0; i < 8; i++) rect(i * 20 + ((i & 1) * 10), 70 + (i & 1) * 9, 10, 9, 1); guy(40, 52, 0); guy(120, 52, 0, 1); } },
  { id: 'dream', name: 'INSIDE A DREAM', when: 'THURSDAY?', who: ['YOUR TEACHER', 'A HORSE (YOU)', 'YOUR TEETH'],
    sit: 'YOU HAVE A TEST YOU DID NOT STUDY FOR. YOUR TEETH ARE LOOSE. YOU ARE ALSO A HORSE. THE TEST IS ABOUT HORSES.',
    cl: ['HE ASKED HOW TO GET SOMEWHERE THAT ONLY EXISTS WHEN YOU ARE ASLEEP.', 'HE SAID HE WANTED TO SHOW UP AT A SCHOOL WITHOUT PANTS. "SO, AS USUAL."', 'HE ASKED WHAT DAY IT WAS. WE SAID TUESDAY. HE SAID "NO. THE OTHER ONE. THE SOFT ONE."'],
    pic() { sky(1); for (let y = PY; y < PB; y++) rect(Math.round(Math.sin(y * .3) * 6) + 20, y, 4, 1, 0); ell(110, 30, 14, 8, 0); ell(100, 28, 8, 6, 0); rect(40, 50, 40, 26, 3); rect(44, 54, 32, 18, 0); text('A+B=?', 46, 58, 3); ell(130, 66, 10, 6, 2); rect(124, 70, 2, 10, 2); rect(134, 70, 2, 10, 2); ell(140, 60, 4, 4, 2); gnd(80, 2); } },
  { id: 'library', name: 'ALEXANDRIA', when: '48 B.C.', who: ['A LIBRARIAN', 'A SCROLL', 'A SMALL FIRE'],
    sit: 'A LIBRARIAN IS SHUSHING A FIRE. THE FIRE IS BEING VERY LOUD ABOUT IT.',
    cl: ['HE ASKED TO RETURN A SCROLL THAT WAS 2,000 YEARS OVERDUE. IT HAD NOT BEEN WRITTEN YET.', 'HE WANTED THE BIGGEST LIBRARY IN THE WORLD. "BEFORE THE ACCIDENT."', 'HE ASKED IF THEY HAD ANY BOOKS ON HIM. THEY DID NOT. HE WAS HURT.'],
    pic() { sky(0); rect(0, 22, 160, 50, 1); for (let x = 6; x < 160; x += 22) { rect(x, 26, 16, 44, 2); for (let y = 30; y < 68; y += 8) { rect(x + 1, y, 14, 5, 3); rect(x + 3, y + 1, 2, 3, 0); rect(x + 9, y + 1, 3, 3, 0); } } gnd(72, 2); tri(120, 72, 128, 56, 136, 72, 3); tri(124, 72, 128, 62, 132, 72, 0); guy(80, 54, 3); } },
  { id: 'saturn', name: 'SATURN\'S RINGS', when: '3001', who: ['A RING', 'A SPACE TRUCKER', 'SATURN'],
    sit: 'SATURN HAS PUT A RING ON IT. THE RINGS ARE CONSIDERING THEIR OPTIONS. A MOON IS PRETENDING NOT TO LISTEN.',
    cl: ['HE WANTED TO GO WHERE THE PLANETS WEAR JEWELRY.', 'HE ASKED FOR A PLACE WITH RINGS, BUT "NOT A WEDDING. NOT AGAIN."', 'HE SAID HE WAS GOING TO THE SIXTH ONE OUT. HE COUNTED ON HIS SHEET.'],
    pic() { sky(3); stars(40, 23); ell(80, 50, 22, 22, 1); dith(58, 44, 44, 4, 2); ell(80, 50, 64, 10, 2); ell(80, 50, 54, 7, 3); ell(80, 50, 22, 6, 1); rect(58, 50, 44, 8, 1); ell(140, 24, 4, 4, 2); } },
  { id: 'roswell', name: 'ROSWELL DINER', when: '1947', who: ['THE WAITRESS', 'A COWBOY', 'A "MAN" AT THE COUNTER'],
    sit: 'THERE IS AN ALIEN AT THE COUNTER. EVERYONE IS PRETENDING NOT TO NOTICE. THE ALIEN IS ALSO PRETENDING NOT TO NOTICE.',
    cl: ['HE ASKED FOR A DINER WHERE "THE WEIRD GUY AT THE COUNTER IS NOT ME, FOR ONCE."', 'HE WANTED PIE IN THE DESERT RIGHT AFTER A SAUCER CRASHED.', 'HE SAID HE WAS GOING WHERE THE GOVERNMENT SAYS NOTHING HAPPENED.'],
    pic() { sky(0); gnd(68, 1); rect(20, 30, 120, 38, 2); ell(20, 49, 6, 19, 2); ell(140, 49, 6, 19, 2); rect(20, 30, 120, 6, 3); text('DINER', 66, 31, 0); for (let x = 28; x < 132; x += 16) rect(x, 40, 12, 10, 0); ell(60, 44, 3, 3, 3); ell(108, 44, 4, 4, 1); rect(105, 43, 2, 2, 3); rect(110, 43, 2, 2, 3); ell(132, 22, 14, 4, 3); ell(132, 20, 6, 4, 2); } },
];
// the last case's lounge — never a random stop
const LOUNGE = { id: 'lounge', name: 'THE PALOMINO LOUNGE', when: 'LAS VEGAS, 1987', who: ['THE BARTENDER', 'AN EMPTY TABLE', 'THE PIANO'],
  sit: 'A SMALL LOUNGE. NINE TABLES. NOBODY AT ANY OF THEM. A SPOTLIGHT IS ON, POINTING AT A STOOL.',
  cl: ['HE SAID HE WAS GOING BACK TO "THE ROOM WHERE I MET HER. ONE OF THE HERS."', 'HE ASKED FOR A YEAR WITH SHOULDER PADS AND ONE TABLE THAT WAS NEVER EMPTY.', 'HE BOUGHT A DESERT, A NEON SIGN AND A NIGHT IN 1987. HE PAID IN CUE CARDS.'],
  pic() { sky(3); stars(18, 33, 2, 40); rect(10, 20, 50, 12, 2); text('LOUNGE', 17, 23, 0); ell(110, 54, 18, 6, 1); rect(108, 32, 4, 22, 0); dith(92, 20, 36, 34, 1); rect(106, 48, 8, 12, 2); gnd(74, 2); for (let i = 0; i < 4; i++) { ell(20 + i * 22, 70, 7, 2, 1); rect(19 + i * 22, 70, 2, 8, 1); } } };
const PLACE = Object.fromEntries(PLACES.concat([LOUNGE]).map(p => [p.id, p]));

// ---------- the dossier: every Spooky Ghost on file ----------
const TRAITS = [
  { k: 'hat', name: 'HAT', vals: ['FEDORA', 'TOP HAT', 'FEZ', 'STETSON', 'BERET', 'TRAFFIC CONE'] },
  { k: 'voice', name: 'SINGS', vals: ['CROONER', 'YODEL', 'OPERA', 'RAP', 'KAZOO'] },
  { k: 'drink', name: 'DRINKS', vals: ['MARTINI', 'MILK', 'PRUNE JUICE', 'ESPRESSO', 'SOUP'] },
  { k: 'ride', name: 'RIDES', vals: ['JET SKI', 'UNICYCLE', 'HEARSE', 'BLIMP', 'SHOPPING CART'] },
  { k: 'quirk', name: 'QUIRK', vals: ['TAP SHOES', 'MUSTACHE', 'MONOCLE', 'PET CRAB', 'FAKE TAN', 'GOATEE'] },
];
const SUSPECTS = [
  { id: 'prime', name: 'SPOOKY GHOST', t: ['FEDORA', 'CROONER', 'MARTINI', 'JET SKI', 'TAP SHOES'], final: 1,
    bio: 'THE ORIGINAL. LOUNGE SINGER. BELIEVES HE IS A SECRET AGENT. HE IS NOT. NOT AT LARGE: AT MEDIUM. MS. LINDA HAS ASKED THAT THIS FILE NOT BE DISCUSSED.' },
  { id: 'herr', name: 'HERR SPOOK', t: ['FEDORA', 'YODEL', 'MILK', 'UNICYCLE', 'MUSTACHE'],
    bio: 'FROM A REALITY WHERE THE ALPS WON. YODELS AT FUNERALS. HIS OWN, MOSTLY. RIDES A UNICYCLE "FOR HEIGHT."' },
  { id: 'junior', name: 'SPOOKY GHOST JR.', t: ['TRAFFIC CONE', 'KAZOO', 'MILK', 'SHOPPING CART', 'PET CRAB'],
    bio: 'HE IS NINE. HE HAS BEEN NINE FOR 300 YEARS. THE CRAB IS NAMED GERALD. GERALD IS THE BRAINS.' },
  { id: 'esq', name: 'SPOOKY GHOST, ESQ.', t: ['TOP HAT', 'OPERA', 'PRUNE JUICE', 'HEARSE', 'MONOCLE'],
    bio: 'A LAWYER FROM A WORLD OF LAWYERS. HAS SUED TIME ITSELF. TIME SETTLED. DRIVES HIS OWN HEARSE "TO SAVE ON FEES."' },
  { id: 'cowboy', name: 'COWBOY SPOOKY', t: ['STETSON', 'YODEL', 'SOUP', 'BLIMP', 'MUSTACHE'],
    bio: 'THE FASTEST SHEET IN THE WEST. AFRAID OF HORSES, SO HE RIDES A BLIMP. IT TAKES HIM THREE DAYS TO ENTER A SALOON.' },
  { id: 'spooke', name: 'MONSIEUR SPOOKE', t: ['BERET', 'CROONER', 'ESPRESSO', 'UNICYCLE', 'MUSTACHE'],
    bio: 'A MIME FROM A REALITY WHERE MIMES TALK. HE IS THE ONLY ONE WHO DOES NOT. HE SINGS, THOUGH. THE RULES ARE UNCLEAR.' },
  { id: 'dj', name: 'DJ SPOOKS', t: ['TRAFFIC CONE', 'RAP', 'ESPRESSO', 'JET SKI', 'FAKE TAN'],
    bio: 'DROPS BEATS. DROPS MICS. DROPS HIS KEYS A LOT. THE TAN IS SPRAY-ON. HE IS A SHEET, SO IT IS THE WHOLE SHEET.' },
  { id: 'sultan', name: 'THE SULTAN OF SPOOK', t: ['FEZ', 'OPERA', 'SOUP', 'SHOPPING CART', 'TAP SHOES'],
    bio: 'RULES A KINGDOM OF ONE ROOM IN A PARKING GARAGE. HIS THRONE HAS WHEELS. THE WHEELS SQUEAK. HE SAYS IT IS "PROCESSIONAL."' },
  { id: 'doc', name: 'DR. SPOOKENSTEIN', t: ['TOP HAT', 'KAZOO', 'ESPRESSO', 'BLIMP', 'PET CRAB'],
    bio: 'MAD SCIENTIST. HAS BUILT A MAN FROM PARTS. THE MAN IS ALSO A GHOST. NOBODY IS SURE WHAT HE WAS GOING FOR.' },
  { id: 'evil', name: 'SPOOKY GHOST (EVIL)', t: ['FEDORA', 'RAP', 'PRUNE JUICE', 'HEARSE', 'GOATEE'],
    bio: 'FROM THE EVIL REALITY. YOU CAN TELL BY THE GOATEE. HOLDS DOORS OPEN, BUT SARCASTICALLY. RETURNS LIBRARY BOOKS, BUT ONE DAY LATE.' },
  { id: 'baron', name: 'BARON VON BOO', t: ['BERET', 'OPERA', 'MARTINI', 'UNICYCLE', 'MONOCLE'],
    bio: 'MINOR NOBILITY. VERY MINOR. OWNS ONE DUCHY, WHICH IS A SHED. CALLS THE MONOCLE "THE OTHER EYE."' },
];
const SUS = Object.fromEntries(SUSPECTS.map(s => [s.id, s]));
const traitOf = (s, k) => s.t[TRAITS.findIndex(t => t.k === k)];

// witness lines about the suspect, one set per trait value
const TCLUE = {
  FEDORA: ['HE WORE A FEDORA. TIPPED IT AT EVERYONE. EVEN THE WALLS.', 'HE HAD ONE OF THOSE HATS DETECTIVES WEAR. HE SAID IT WAS "FOR UNDERCOVER."'],
  'TOP HAT': ['A TALL HAT. VERY TALL. HE HAD TO DUCK UNDER THE MOON.', 'HE HAD A TOP HAT. HE PULLED A RABBIT OUT OF IT. THE RABBIT WAS ALSO A GHOST.'],
  FEZ: ['LITTLE RED HAT WITH A TASSEL. HE KEPT FLICKING THE TASSEL AT ME.', 'HE WORE A FEZ. HE SAID "FEZZES ARE COOL." NOBODY HAD ASKED.'],
  STETSON: ['BIG COWBOY HAT. HE SAID "HOWDY" LIKE IT WAS A QUESTION.', 'HE HAD A TEN-GALLON HAT. IT WAS FULL OF SOUP.'],
  BERET: ['A LITTLE FLAT HAT. TILTED. HE KEPT SIGHING AT PAINTINGS.', 'HE WORE A BERET AND SAID EVERYTHING WAS "SO BOURGEOIS." INCLUDING WATER.'],
  'TRAFFIC CONE': ['HE WAS WEARING A TRAFFIC CONE. ON HIS HEAD. AS A HAT. HE SAID IT WAS "A LOOK."', 'ORANGE HAT. POINTY. CARS KEPT DRIVING AROUND HIM.'],
  CROONER: ['HE SANG TO THE COAT CHECK GIRL. SMOOTH. LOW. SHE CHECKED HIM.', 'HE CROONS. HE CROONED AT A FIRE HYDRANT. THE HYDRANT LOOKED AWAY.'],
  YODEL: ['HE YODELED. INDOORS. THE ECHO FILED A COMPLAINT.', 'HE MADE A SOUND LIKE A GOAT FALLING DOWN A MOUNTAIN. HE CALLED IT "SINGING."'],
  OPERA: ['HE SANG ONE HIGH NOTE. ALL OUR GLASSES BROKE. HE BOWED.', 'HE WAS SINGING OPERA. IN ITALIAN. HE DOES NOT SPEAK ITALIAN. NEITHER DOES THE OPERA.'],
  RAP: ['HE WAS FREESTYLING. "I AM A GHOST AND I AM FLOATING / I HAVE NO RHYMES, I AM JUST NOTING."', 'HE RAPPED AT ME FOR TWENTY MINUTES. MOSTLY ABOUT HOW HE HAS NO LEGS.'],
  KAZOO: ['HE PLAYED A KAZOO. THE WHOLE TIME. EVEN WHILE TALKING.', 'HE HUMMED INTO A LITTLE PLASTIC THING. HE CALLED IT "MY INSTRUMENT."'],
  MARTINI: ['HE ORDERED A MARTINI. SHAKEN. THEN STIRRED. THEN SHAKEN AGAIN.', 'HE ASKED FOR A DRY MARTINI. IT FELL THROUGH HIM. HE ORDERED ANOTHER.'],
  MILK: ['HE ORDERED A GLASS OF MILK. "STRAIGHT UP." HE WINKED.', 'HE HAD A MILK MUSTACHE. ON TOP OF HIS OTHER STUFF.'],
  'PRUNE JUICE': ['HE ASKED FOR PRUNE JUICE. "A WARRIOR\'S DRINK." NOBODY ELSE AGREED.', 'HE WAS DRINKING SOMETHING BROWN AND SAD. PRUNE JUICE, HE SAID. PROUDLY.'],
  ESPRESSO: ['HE HAD NINE ESPRESSOS. HE IS VIBRATING. HE WAS ALREADY TRANSLUCENT. NOW HE IS BLURRY.', 'HE ORDERED A TINY COFFEE AND HELD IT WITH HIS PINKY OUT. HE HAS NO PINKY.'],
  SOUP: ['HE DRANK SOUP FROM A GLASS. WITH A STRAW. CHUNKY SOUP.', 'HE ORDERED SOUP AT THE BAR. "ON THE ROCKS."'],
  'JET SKI': ['HE LEFT ON A JET SKI. THERE WAS NO WATER. HE DID NOT LET THAT STOP HIM.', 'HE PARKED A JET SKI OUTSIDE. HE SAID HE "DOES HIS OWN STUNTS."'],
  UNICYCLE: ['HE RODE OFF ON A UNICYCLE. VERY SLOWLY. WE WATCHED FOR AN HOUR.', 'ONE WHEEL. ONE GHOST. ZERO BALANCE.'],
  HEARSE: ['HE DROVE A HEARSE. HE SAID IT WAS "MORE OF A LIMO, FOR ME."', 'BLACK CAR. LONG. HE WAS DRIVING IT AND ALSO LYING IN THE BACK. BOTH.'],
  BLIMP: ['HE LEFT IN A BLIMP. IT SAID "SPOOKY" ON THE SIDE. HE WAVED THE WHOLE TIME.', 'A BLIMP WAS PARKED OVER THE HOUSE. IT TOOK HIM FORTY MINUTES TO GET IN.'],
  'SHOPPING CART': ['HE ROLLED AWAY IN A SHOPPING CART. ONE WHEEL WAS BROKEN. HE WAS PROUD OF THAT ONE.', 'HE PUSHED HIMSELF AROUND IN A CART. HE SAID "MY CHARIOT." HE MEANT IT.'],
  'TAP SHOES': ['HE HAS NO FEET, BUT HE WAS WEARING TAP SHOES. WE COULD HEAR HIM COMING.', 'TAP, TAP, TAP. ALL NIGHT. HE SAID IT WAS "MY ENTRANCE."'],
  MUSTACHE: ['HE HAD A BIG MUSTACHE. IT WAS DRAWN ON. WITH MARKER. ON THE SHEET.', 'A MUSTACHE. HE TWIRLED IT WHENEVER ANYONE SAID HIS NAME.'],
  MONOCLE: ['ONE EYE HAD A LITTLE WINDOW IN IT. HE CALLED IT "THE GOOD EYE."', 'HE HAD A MONOCLE. IT KEPT FALLING THROUGH HIM. HE KEPT PICKING IT UP. PROUDLY.'],
  'PET CRAB': ['HE HAD A CRAB WITH HIM. THE CRAB DID MOST OF THE TALKING.', 'THERE WAS A CRAB ON HIS SHOULDER. IT PINCHED ME. HE APOLOGIZED FOR IT.'],
  'FAKE TAN': ['HE WAS ORANGE. A GHOST. ORANGE. HE SAID HE "JUST GOT BACK FROM THE BEACH."', 'HE HAD A TAN. SPRAY-ON. HE MISSED A SPOT. HE IS MOSTLY SPOT.'],
  GOATEE: ['LITTLE POINTY BEARD. HE STROKED IT AND SAID "EXCELLENT" A LOT.', 'HE HAD A GOATEE. VERY EVIL LOOKING. HE TOLD ME HE WAS "NOT EVIL, JUST DIFFERENT."'],
};
// witnesses on a dead-end trail
const DEAD = [
  'A GHOST? NO. BUT A MAN IN A HAT SOLD ME THIS SPOON. IT IS NOT A SPOON.', 'NEVER SEEN HIM. I AM ALSO NOT FROM HERE. OR NOW.',
  'I SAW SOMETHING WHITE GO BY. IT WAS A SHEEP. IT WAS DEFINITELY A SHEEP.', 'NO GHOSTS HERE. WE HAD ONE. HE MOVED TO THE SUBURBS.',
  'DID HE HAVE A NAME TAG? NO? THEN I CANNOT HELP YOU. I ONLY REMEMBER NAME TAGS.', 'YOU ARE THE THIRD AGENT TODAY. THE OTHER TWO WERE ALSO YOU. FROM LATER.',
  'I DO NOT TALK TO COPS. YOU ARE NOT A COP? THEN I DO NOT TALK TO YOU EITHER.', 'NOTHING STRANGE HERE. EXCEPT FOR ALL OF IT. BUT THAT IS NORMAL.',
  'A SPOOKY WHAT? I THOUGHT YOU SAID "SPORTY COAT." I HAVE SEEN SO MANY.', 'SORRY, I ONLY SPEAK IN THIS EXACT SENTENCE.',
  'NO. BUT IF YOU FIND HIM, HE OWES ME TWELVE DOLLARS AND A SONG.', 'I SAW NOTHING. I AM PAID TO SEE NOTHING. I AM VERY GOOD AT MY JOB.',
];
// the trail is warm: something happens to you
const HOT = [
  ['A BARBERSHOP QUARTET BLOCKS THE DOOR. THEY WILL NOT MOVE UNTIL THE SONG ENDS. IT IS A LONG SONG.', 2],
  ['A CUE CARD IS TAPED TO THE WALL: "GOOD EVENING, AGENT. PAUSE FOR APPLAUSE." YOU PAUSE. NOTHING.', 1],
  ['SOMEONE HAS PUT A WHOOPEE CUSHION ON EVERY CHAIR IN THIS ERA.', 1],
  ['A TRAPDOOR OPENS. YOU FALL ONE FOOT. A NOTE READS "IT WAS A SMALL TRAP. BUDGET."', 1],
  ['A SPOTLIGHT HITS YOU. A CROWD WAITS. YOU HAVE TO DO A NUMBER BEFORE THEY LET YOU LEAVE.', 2],
  ['A SIGN SAYS "THIS WAY TO THE GHOST." IT POINTS AT A SECOND SIGN. THAT ONE SAYS "MADE YOU LOOK."', 1],
];
const ITEMS = [
  ['THE MOON\'S LAUGH TRACK', 'moon'], ['NAPOLEON\'S HEIGHT', 'versailles'], ['THE LETTER Q', 'library'], ['WEDNESDAY', 'dream'],
  ['THE POINT OFF THE TOP OF THE GREAT PYRAMID', 'giza'], ['ALL THE LEFT SOCKS', 'mall'], ['THE MONA LISA\'S EYEBROWS', 'florence'],
  ['THE NUMBER 7', 'bang'], ['THE CONCEPT OF BRUNCH', 'woodstock'], ['A BUCKET OF GRAVITY', 'saturn'], ['THE FIRST DAD JOKE', 'cave'],
  ['THE TITANIC\'S BRAKES', 'titanic'], ['THE SWORD (THE STONE IS STILL THERE)', 'camelot'], ['THE SALOON DOORS. BOTH HALVES.', 'tombstone'],
  ['THE MAYOR OF MARS (A POTATO)', 'mars'], ['THE DISCO BALL\'S SHINE', 'disco'], ['THE OCEAN\'S PERMIT', 'atlantis'], ['THE LAST STAR\'S LAST TWINKLE', 'end'],
  ['THE ALIEN\'S PIE', 'roswell'], ['A NINJA (HE HAS NOT BEEN SEEN)', 'edo'], ['THE VIKINGS\' FEELINGS', 'vikings'], ['THE T-REX\'S ARMS (THE GOOD PART)', 'dino'],
  ['ROME. JUST ROME. ALL OF IT.', 'rome'],
];
const RANKS = ['INTERN', 'TEMP', 'ASSOCIATE', 'MIDDLE MANAGER', 'SENIOR VP OF GHOSTS', 'LINDA\'S FAVORITE'];
