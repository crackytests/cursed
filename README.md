# PRETEND CO.

Lost games from a studio that never existed.

**Play online:** https://crackytests.github.io/cursed/ — or open any `index.html` locally (no build step).

| Game | Link |
|---|---|
| CARL: Above & Below Nevada | https://crackytests.github.io/cursed/ |
| CEO LINDA | https://crackytests.github.io/cursed/linda/ |
| SPOOKY GHOST: Live From Beyond | https://crackytests.github.io/cursed/ghost/ |
| TP: Throwing In The Towel | https://crackytests.github.io/cursed/tp/ |
| PEE KID³: Third Time's the Charm | https://crackytests.github.io/cursed/pk/ |
| FACE: What Could Happen | https://crackytests.github.io/cursed/face/ |
| YOKO: What Happened | https://crackytests.github.io/cursed/yoko/ |
| CARL 2: Hu-Man Boogaloo | https://crackytests.github.io/cursed/carl2/ |
| CARL 2 EXTREME | https://crackytests.github.io/cursed/c2x/ |
| CARL 3: Return to Sender | https://crackytests.github.io/cursed/carl3/ |
| CARL: Resident Human | https://crackytests.github.io/cursed/rh/ |
| CARL: This Is a Stick Up! | https://crackytests.github.io/cursed/su/ |
| JB GARFIELD: The Missing Original | https://crackytests.github.io/cursed/mo/ |
| SAVE THE WORLD: A Pretend Co. Gaiden | https://crackytests.github.io/cursed/stw/ |
| THE END: A Pretend Co. Gaiden | https://crackytests.github.io/cursed/end/ |
| FACE: BEFORE THE STREAM | https://crackytests.github.io/cursed/orig/ |
| NEO MONDAY: The Cat Who Knew Too Little | https://crackytests.github.io/cursed/neomonday/ |
| EYE OF THE BEHOLDEN II: The Legend of Dark Monday | https://crackytests.github.io/cursed/dm/ |
| MALL OF THE FUTURE: KONBINI WARS | https://crackytests.github.io/cursed/kw/ |
| ROMANCING STREAM: The Ten Cartridges | https://crackytests.github.io/cursed/rsopus/ |
| CARL DENTON: Deus Ex Nevada | https://crackytests.github.io/cursed/dx/ |
| CARL DENTON: Deus Ex Nevada — 3D | https://crackytests.github.io/cursed/dx3d/ |
| DEAD AIR: The Chronicles of the Great Basin | https://crackytests.github.io/cursed/deadair/ |
| VISITOR: The Normalcy | https://crackytests.github.io/cursed/vn/ |
| CHROME FORCE: Requiem of the Wardragon | https://crackytests.github.io/cursed/cf/ |
| CHROME FORCE EXTENDED | https://crackytests.github.io/cursed/cfe/ |
| WHEN ON EARTH IS SPOOKY GHOST? | https://crackytests.github.io/cursed/when/ |
| WHEN ON EARTH IS SPOOKY GHOST? PC-Enhanced Edition | https://crackytests.github.io/cursed/whenx/ |
| KING OF WARDRAGON PASS | https://crackytests.github.io/cursed/kdp/ |
| KING OF WARDRAGON PASS (68k-X) | https://crackytests.github.io/cursed/kdpx/ |

**Generation 0 — home computer (HOME-8, 1983, 4 colors per scene)**
- `orig/` — FACE: BEFORE THE STREAM (the prequel: an illustrated adventure in three acts. Two old versions of the same man build a machine to escape a future that loves its people too much to let them leave. Act I: the house that cares. Act II: two routes, and the Curse. Act III: a piece of each, and the first broadcast. Three endings; design in ORIGIN_DESIGN.md)

**Generation 1 — handheld (160×144, 4 shades)**
- `index.html` — CARL: Above & Below Nevada
- `linda/` — CEO LINDA
- `ghost/` — SPOOKY GHOST: Live From Beyond
- `tp/` — TP: Throwing In The Towel
- `when/` — WHEN ON EARTH IS SPOOKY GHOST? (a Carmen Sandiego-style detective cart: sign in as one of CEO Linda's agents, get faxed through time by the office copier, question witnesses across 48 eras from the Big Bang to the Robot Uprising, and narrow nineteen alternate-reality Spooky Ghosts down to one so Linda will sign the warrant before Sunday 5 PM. Ranks from INTERN to SENIOR VP OF GHOSTS, random case twists and fax mishaps, a records room (evidence shelf, era passport, most wanted, service record); eight cases unlock the last one, a photo stolen from Linda's own desk, which ends in a Las Vegas lounge in 1987. The game lives in `when/wcase.js`, shared with the port below. Test: `node tools/whtest.js`. See [design](WHEN_DESIGN.md).)
- `whenx/` — WHEN ON EARTH IS SPOOKY GHOST? PC-Enhanced Edition: the 1999 68k-X port (768x512, 16-color painted CG for every era and a mugshot for every ghost, FM soundtrack, mouse, a dossier that shows the faces still matching, typed sign-in). Same cases and story as the cart. Test: `PORT=1 node tools/whtest.js`. Art: `node tools/whgen.js` then `python tools/whpack.py`.

**Generation 2 — SUPER-16 (320×224, 512 colors, FM sound)**
- `pk/` — PEE KID³: Third Time's the Charm
- `face/` — FACE: What Could Happen (shoot-'em-up, FACE-FX chip)
- `yoko/` — YOKO: What Happened (adventure + support battles, YKO-1 chip; it closes the generation)
- `carl2/` — CARL 2: Hu-Man Boogaloo (action RPG + arguments + pseudo-3D + a dance-off, BONG-FX chip; it came out anyway)
- `c2x/` — CARL 2 EXTREME: The No-Reading Edition (the console port: a side-scrolling platformer "simplified for console players and Nintendo fans". The bong is a boomerang, a hookshot and an underwater snorkel; a Bic lighter burns walls of text; rope swings, a water level, seven outfits; rescue CEO Linda from DYSLEXIO, who is sure dyslexics are the superior life form. Beat it for nine BONUS CARTS: SUPER CARL BROS., SUPER CARL WORLD, CARL THE HEDGECARL, HEDGECARL 2, CARL 3 & KNUCKLEHEAD, MEGA CARL, CARLVANIA, CARLBY'S DREAM DESK and MEGA CARL X, each with its own rules, boss and outfits)
- `stw/` — SAVE THE WORLD: A Pretend Co. Gaiden (16-bit epic RPG: active-time battles, combos, save crystals, an airship on the WORLD-FX scaling chip; out of continuity)
- `end/` — THE END: A Pretend Co. Gaiden (it plays backwards: from the ending at level 99 back through four shades and plain text to the publisher logo)
- `cf/` — CHROME FORCE: Requiem of the Wardragon (a Shining Force tactics RPG on the War World long after the War ended everything: chrome centaurs, laser sabers, synthwave cut-in battles; 8 chapters, 32 battles with mid-fight reinforcements, 30 recruits (some hidden indoors), walk-in houses with searchable chests, promotions, an ARCHIVE OF BEFORE where the stream's cast survives only as ruins; design in CF_DESIGN.md)
- `cfe/` — CHROME FORCE EXTENDED: Requiem of the Wardragon (the remaster, taken to the original Shining Force's scope and look: painted three-frame battle scenes with your unit seen from behind and the enemy facing you, recoloured per character, promoted forms, and painted battle floors; a second town in every chapter, including a town that never stops moving and a capital with a citadel; 34 battles with ride-through goals and countdown hazards; a tourist who's always there first; an inventor who finally flies; AURA, MUDDLE, DISPEL and a cursed ring; an advisor in HQ; design in CFE_DESIGN.md, bot `node tools/cfeplay.js`)

**Generation 3 — HYPER-32 (320×224, early 3D: polygon people over prerendered backdrops)**
- `carl3/` — CARL 3: Return to Sender (the first HYPER-32 game: early 3D, chunky polygon people over prerendered backdrops, a road trip across Nevada; his explanations become jobs)
- `rh/` — CARL: RESIDENT HUMAN (a HYPER-32 spin-off on CARL 3's engine: Carl signs a lease for a normal apartment in THE RESIDENCES AT TOMORROW; whatever he says becomes an obligation; THINGS I SAID; five chapters, four endings; design in RH_DESIGN.md)
- `su/` — CARL: THIS IS A STICK UP! (GTA1/2-style top-down crime cart on CARL 3's engine: Carl robs Vice Versa, Nevada with a stick, and it works because nobody has met anyone who believes that hard in a stick. 16 missions in three acts, cars, cops, the A.S.S., odd jobs, rampages, stunt jumps, cheat codes, walk-in interiors, a psychedelic Below; design in SU_DESIGN.md)
- `mo/` — JB GARFIELD: THE MISSING ORIGINAL (Resident Evil structure and a Silent Hill story on CARL 3's engine: JB takes a missing-person case at the closed Meridian Continuity Center, where every clock says Friday and the front door welcomes him back as Subject 41. Fixed cameras, tank controls, scarce ammo, saves cost blank tapes, and noir narration that strains as the evidence points at him. Three acts, 29 rooms, four endings; design in MO_DESIGN.md)
- `rsopus/` — ROMANCING STREAM: THE TEN CARTRIDGES (full-scale Romancing SaGa 1 clone: 15 towns on 6 lands with ship routes, 26 dungeons, 20 monster families, 52 quests + fixers' guild, event rank + battle rank, expiring content, formations, statuses, elements, combined attacks, 8 magic schools with opposed pairs, guardians before each of the ten cartridges, personal stories for every hero and recruit; design in RSOPUS_DESIGN.md)

**68k-X — home computer (512×256, 4096 colors, FM sound)**
- `neomonday/` — NEO MONDAY: The Cat Who Knew Too Little (Snatcher-style detective adventure, including Case 2: The Static)
- `dm/` — EYE OF THE BEHOLDEN II: The Legend of Dark Monday (first-person party dungeon crawler)
- `kw/` — MALL OF THE FUTURE: KONBINI WARS (convenience-store management simulation)
- `dx/` — CARL DENTON: DEUS EX NEVADA (a Deus Ex immersive sim, top-down: a government hands Carl an ID that says SPECIES: HUMAN, and the price of keeping it is hunting the people it's lying to. Augmentations, skills, stealth, lockpicks and keypads, ten hubs from Mall Island to below Nevada, four endings; design in DX_DESIGN.md)
- `dx3d/` — CARL DENTON: DEUS EX NEVADA — 3D (the same ten hubs, story files and four endings as `dx/`, played first-person in three.js: lit 3D maps built from the top-down grids, viewmodel weapons, Vegas skyline. Tools: `node tools/dx3dcheck.js`, `tools/dx3dtrailer.js`.)
- `deadair/` — DEAD AIR: The Chronicles of the Great Basin (a "1996 MS-DOS" first-person open-world RPG in the Daggerfall mold, with Daggerfall Unity's upgrades built in as the Basin Unity *Enhancements* menu. Fantasy Nevada: 17 realms and ~250 towns, cities and dungeons, use-based skills, spellmaking, guilds with their own stories, courts ruled by the cast, a stagecoach, a 41-track soundtrack, and a main quest from Yoko's letter to the Mic of Rhyolite with seven endings. Design in DEADAIR_DESIGN.md; tests: `node tools/datest.js`, `node tools/daaudit.js`.)
- `vn/` — VISITOR: THE NORMALCY (Vampire: The Masquerade – Bloodlines with aliens, top-down: Los Angeles is full of visitors pretending to be people, and Carl has been breaking their First Rule, Be Normal, on stream for years. Pick a species, feed, keep your Normalcy and your Humanity, choose a side; five endings; design in VN_DESIGN.md)
- `kdp/` — KING OF WARDRAGON PASS (1999 Pretend Co. Chronicle Series: a faithful *King of Dragon Pass* clan-governance, diplomacy, raid-planning, and interactive Heroquest strategy game set on the post-War War World of *Chrome Force*, illustrated in a Moebius × Enki Bilal Franco-Belgian *bande dessinée* folio aesthetic with 42 bespoke Codex-generated paintings. Includes the 7-question ancestral Clan Creation quiz + 3 presets, 5 seasons with annual Dead-Air Sacred Time magic allocation, 14 painted original post-War notables for your 7-seat Clan Ring with live adviser debate on every event, an interactive illustrated Pass Map of 8 neighboring clans and 6 frontier ruins, multi-stage tactical raid planning, 6 Pantheon cults with 12 blessings, 6 full 4-station interactive Before-Time Heroquests awarding permanent Mythic Boons, Tribal Moot unification, Wardragon Awakening crisis, and 4 playable endings. Works offline over `file://` and HTTP; design in KDP_DESIGN.md; tests: `node tools/kdptest.js` (34 PASS), `node tools/kdpbrowser.js` (Chromium E2E & visual shots).)
- `kdpx/` — KING OF WARDRAGON PASS (68k-X): the console-style port for streaming. Same sim, events and myths as `kdp/` (loaded untouched), with big type, pad/keyboard/mouse, full-screen council scenes, animated raids and an FM soundtrack. Test: `node tools/kdpxtest.js shots|play|real|perf`. Art: `node tools/kdpxgen.js wait=1` then `python tools/kdpxpack.py`; rerun `python tools/kdpxfont.py` after adding new characters.

FACE: BEFORE THE STREAM happens before everything else; THE END's last text prompt leads to it.
FACE and YOKO are a pair: play FACE first. Both read the saves of every other PRETEND CO. game.
CARL 2 is the sequel to CARL, released after the generation ended. It's where the series jumps the shark.

Controls (Gen 0): arrows pick, Z/X confirm, Enter = Start. THINK in the menu gives you a hint.

Controls (Gen 2): arrows move, Z = A, X/Space = B, C = C, Enter = Start. F = fullscreen.

See `HANDOFF.md` for how everything is built and tested.
Reference art, character bibles and source material are in `ref/`.
