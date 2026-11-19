# WHEN ON EARTH IS SPOOKY GHOST? (`when/`)

Gen-1 Game Boy cart (fax palette), Carmen Sandiego structure, plus a 1999 68k-X port.

## Files
- `when/wdata.js` + `when/wdata2.js` (expansion 1) + `when/wdata3.js` (expansion 2: replayability, also holds HEAR/TWISTS/MISHAPS): places, ghosts, clues, gags, loot. `pic()` is the Game Boy picture.
- `when/wcase.js`: the whole game (cases, time, witnesses, dossier, capture, finale, briefings, evidence shelf, career). It calls a `UI` object each version supplies, plus say/choose/ask/showCard/music/sfx.
- `when/wmain.js`: Game Boy screens + title (save key `when_meta`). Loads the shared engine + `linda/lcore.js` + `ghost/gcore.js`.
- `whenx/xmain.js`: 68k-X screens (on `pb/pbx.js` + `pb/fm.js`), save key `whenx_meta`. `whenx/whimg.js` = packed CG (tools/whgen.js -> whenx/src -> tools/whpack.py), `whenx/whfont.js` = MS Gothic bake (`python tools/pbfont.py whenx whfont.js`).

## Expansion (both versions)
36 eras (+Pompeii, Kitty Hawk, the Globe, Heian Kyoto, Akihabara 1999, the Galapagos, Hollywood 1927, Paris 1889, Stonehenge, the Ice Age, Machu Picchu, New Year's Eve 1999), 15 ghosts (+Noppera-Boo, Spooky Ghost 3000, Grandpa Spooks, Supookii-chan), 35 loot items, more dead-end and warm-trail gags, an EVIDENCE SHELF of recovered loot between cases.

## Expansion 2: replayability (both versions)
- 48 eras (+Olympia 776 B.C., Boston Harbor 1773, California 1849, a Chicago speakeasy 1925, the Great Wall, an Ohio arcade 1981, the Afterlife DMV, Troy, Bluff Creek 1967, the Big Top 1880, the Robot Uprising 2150, a pirate ship 1715), 19 ghosts (+Coach Spooks, the Great Spookdini, Count Spookula, Spooky Brah), 47 loot items, 4 witness lines per look (was 2).
- Case twists (TWISTS): from 2 solves, 60% of cases; every case after the ending. RUSH JOB (due Sat 5 PM), TIME STORM (+2 h per fax), HUNCH (a free look clue in the notebook), LONG WEEKEND (+2 stops, due Mon 9 AM), PAPARAZZI (warm-trail gags 85%), QUIET WEEK (no gags, no mishaps), AUDIT (no notebook), FRITZ (faxes 1-10 h). Solving a hard one = a commendation.
- Travel mishaps (MISHAPS): 22% per fax, a two-way choice; some cost hours for a free look clue, the fortune teller says where he goes next (or that you are off the trail), the wormhole gives 2 h back.
- Hideout tell: the first witness at the hideout usually hears his singing voice (HEAR), a last look clue.
- RECORDS between cases: EVIDENCE SHELF, PASSPORT (eras stamped, names a few never visited), MOST WANTED (ghosts booked and how often), SERVICE RECORD (solved/lost/commendations/fastest solve). Save fields stamps/caught/medals/best.
- Overtime: after the ending the career continues; Linda has post-game briefings, every case is twisted.

## Port extras
Painted CG per era, mugshots (the art carries each ghost's hat/quirk/voice prop, so they must match TRAITS), analog case clock, dossier with thumbnails of every ghost still matching, typed agent name, mouse (hover/click, right click backs out, wheel scrolls), FM versions of every cue.

## Loop
- Linda briefs: an absurd item is stolen from a place/era. "SUSPECT'S GENDER: GHOST."
- Route of 5-9 places (grows with rank). Each stop's three witnesses: two say where he went next, one says what he looks like (one of 5 traits, never repeated until all 5 are used). The last stop is the hideout: the 1st question warns you, the 2nd triggers capture.
- Wrong place: witnesses know nothing (DEAD lines); travel back is always offered.
- Clock: Mon 9 AM to Sun 5 PM. Questions cost 2/3/4.. h, a fax costs 3-6 h, nights are skipped (11 PM-7 AM). Warm trail: 40% chance per stop of a gag that costs hours (HOT).
- Dossier: set traits; when exactly one ghost matches, Linda signs. Capture with the right warrant = win; wrong/no warrant = he escapes.
- Ranks: INTERN, TEMP, ASSOCIATE, MIDDLE MANAGER, SENIOR VP OF GHOSTS at 0/1/3/5/7 solved; LINDA'S FAVORITE after the final case.

## The final case (new lore, this cart only)
At 8 solved: a photo is taken from Linda's desk. Suspect is the original Spooky Ghost; the route ends at THE PALOMINO LOUNGE, LAS VEGAS 1987. He says the other ten ghosts in the file are all other hims, each stealing something stupid so she will send someone (consistent with SG2: every woman he loved is Linda in another reality). Choice: LET HIM SING (photo ends up face up) or ARREST HIM NOW (face down).

## Test
`node tools/whtest.js` (`PORT=1` for whenx): data checks, a warrant button-mash regression, (every pair of ghosts differs in 2+ traits, 1200 generated cases each solvable from their own clues, every route has a way forward), then a bot plays a full career to the ending through the real loop, then 16 overtime cases (all twisted) and walks every RECORDS page.
