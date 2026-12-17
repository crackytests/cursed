# DEAD AIR — The Chronicles of the Great Basin, Chapter II

A Pretend Co. "1996 MS-DOS" first-person open-world RPG in the Daggerfall mold, shipped with the
**Basin Unity** community patch built in: Daggerfall Unity's quality-of-life upgrades as toggles
under *Enhancements*. Folder: `deadair/`. Plain JS + three.js (`../fo2/bake/three.module.min.js`).

## The game
- **The Great Basin**: fantasy Nevada, 72×96 map cells of 256 m (portrait, state-shaped), basin-and-range
  north–south ridges, four lakes (Pyramid, Tahoe, Walker, Mead). 17 realms, ~250 locations: 16 cities,
  ~38 towns, ~66 villages, ~126 procedural dungeons (cave, mine, crypt, keep, facility, studio) + 6 main-quest dungeons.
  Same Basin every time (`WORLD_SEED`). Continuous walkable terrain streamed per cell; fast travel between places.
- **Character creation**: 6 races (Basin Folk, Normal Human, Cattish — weaker on Mondays, Lindoid, Faceborn, Wraithkin),
  8 classes or a custom class (3 primary / 3 major / 6 minor skills, advantages + disadvantages that change skill speed,
  HP die, magicka multiplier), rolled attributes with bonus points.
- **Use-based skills** (24), level every 15 raises of class skills, attribute points on level-up.
- **Combat**: click to swing (or the 1996 right-drag slash/chop/thrust), bows with arrows, material tiers
  (Iron … Static), silver-or-better to hurt ghosts, armor per body part with condition, crits, disease, paralysis.
- **Spells**: 17 effects, 5 target types, Studio Guild spell shop + Spellmaker, hotbar keys 1–9.
- **Towns**: shops with hours and quality, banks (gold weighs 400/kg), taverns (rooms, drinks, rumours), temples,
  guild halls (Studio Guild, Bouncers' Union, Temple of Continuity, Night Shift) with ranks, training, work.
- **Talk**: Daggerfall-style Where is… (building / place → marks the map), News, Work, with Polite/Normal/Blunt tones
  rolled against Etiquette/Streetwise and reputation.
- **Procedural quests**: fetch / slay / rescue / deliver with deadlines, from guilds, nobles and commoners.
- **Crime**: pickpocketing, shelf theft, burglary, assault, murder → guards → surrender (fine/jail) or resist.
- **Travel**: foot / horse / wagon / stagecoach, cautiously or recklessly, inns or camping (ambush risk).
- **Calendar**: TV-season months (Firstcast … Finale), real weekdays (Mondays matter), shops close at night.

## Main quest (new lore, this cartridge only)
The Empress (Yoko) sends you to the Basin: Tonopah's broadcast drops to dead air at midnight and a ghost walks
the streets. You wake in **The Hull** (sea cave on Pyramid Lake) → the Regent **Backup Face** in Tonopah →
**Spooky Ghost** (former court magician, taken at the First Broadcast) after midnight → his **Last Tape** from
Old Facility 12 (Goldfield) is blank, his finale is inside the **Mic of Rhyolite** → three frequencies from
**Queen Linda** (Vegas, ledger from The Stockroom Beneath), **King Dyslexio** (Elko, Second Helmet from the Crypt of
the First Arrangement), **Pilot X** (Charleston Spire, shut down the Focus Group Moderator at Kyle Canyon Relay) →
**Rhyolite Deep**, where the Mic rests beside **the Engine** (Old Face, asleep: DO NOT WAKE. ASK FIRST.).
Seven main-quest endings by who gets the Mic: Ghost (THE FINALE), Empress via Regent (SAFE KEEPING), Linda (ALL SALES FINAL),
Dyslexio (EVERY VERSION), Pilot X (NO SPOILERS), wake the Face (ASK FIRST), speak into it yourself (DEAD AIR). Four more endings are available through the guilds. The Mic handover saves an illustrated *What became of them* sequence from the player’s deeds and personal encounters.

## People to come back for

- Queen Linda’s ribbon stays tied until the player opens it in the inventory. Returning it sealed earns a private errand. Reading it reveals the Mall’s claim on Nella Voss’s songs. Warn Nella, get her a written release, or keep her confidence to yourself.
- Big Earl remembers how his fight ended. His reunion, word at the Union hall, local gossip and ending use the same outcome. A dead Earl stays out of the tavern.
- The Caterpillar takes an account of the player’s past. Each ancestry has its own answers. The character sheet remembers the latest one. The Countess in Searchlight can hear it from the player and ask for advice of her own.
- Nella works in the Goldfield general store from 9 AM to 5 PM and sings at the Studio on Thursdays from 7 to 10 PM. Return another Thursday to hear about Vegas. If Nella accepts the written booking, Len Pike takes over the Goldfield chorus.
- Open the pocket radio with **T** or from the game menu. The AM dial stays tuned while travelling. The Basin Network is on 660, the Goldfield west cage is on 810, and the dance hour is on 1040. The west-cage call comes through outside after midnight until 4 AM. Old Facility 12 gives clear reception. Reading the names back, getting help and meeting a survivor are separate encounters.
- Personal ending cards reflect the state at handover, including undelivered letters and unreported names. Resuming an ending save reopens that sequence. Continuing in the Basin keeps the chosen Mic outcome for radio reception. The game menu can replay the saved cards.

## Basin Unity enhancements (from Daggerfall Unity)
Mouse look · click-to-attack (classic drag swing still there) · retro rendering 320×200 / 640×400 + palette
posterize · crosshair · tooltips · head bob · distant terrain · quest markers on compass + automap ·
travel map search + type filters + zoom · smaller dungeons for side quests · item stacking + inventory sort ·
loiter · modern talk window · spell hotbar · autosave · quicksave/quickload (F9 / Shift+F9) · instant repairs ·
notebook tab in the journal · FOV + sensitivity sliders. All in `OPTS` (localStorage `deadair_opts`).

## Files
`rng.js` seeds/noise · `data.js` tables · `world.js` province, terrain, towns, interiors, dungeons ·
`game.js` character, items, saves, scenes · `sim.js` frame update, combat, AI, spells, crime, rest, travel ·
`quests.js` main quest + endings + procedural work · `town.js` talk, shops, guild services ·
`art.js` painted textures/sprites/portraits/weapons · `audio.js` sequencer + sfx · `ui.js` windows · `render.js` three.js + HUD + input + loop.

## Tests
- `node tools/dastories.js` — personal story choices, venues, radio reception, returning witnesses, older saves and Mic epilogues.
- `node tools/datest.js` — world invariants (every dungeon connected, interiors/doors clear), combat, spells,
  whole main quest beat by beat, every ending offered, guild quest loop, shop, save/load, inn rest, levelling.
- `PLAYWRIGHT_PATH=… CHROME_PATH=… node tools/dabrowser.js` — real Chromium: every window + 31 screenshots (tools/shots/da).
- `… node tools/dahull.js` (SEEDS=8) — bot plays out of The Hull through the real frame loop for each class.

- `node tools/daaudit.js [section…]` — full audit (~4 min): data/art coverage, 10.8k items used/equipped, every spell + Spellmaker combo,
  260 dungeon layouts (reachability, doors, overlaps), a walker that physically visits every pile/target/door/exit in all 133 dungeons,
  1,673 interiors + town doors flood-filled with the real collision code, 235k dialog screens, every service, 100+ quests, crime, travel to all 257 places, main quest + all 7 endings, saves.
- `… node tools/daclick.js` (real mouse clicks through the menus), `… node tools/dagallery.js` (every monster/NPC/deco/texture drawn, every window opened).

## Aesthetic: Nevada through smoke (2026-11-09 rework)
It is Nevada as Carl sees it after one pull of something a rabbit-eared hitchhiker handed him on US-95. Intro cards (il_intro1/2)
set it up; every ending can close on the waking card (il_wake: the ship on the shoulder of US-95, a playing card on the dashboard).
- Each realm has a real-Nevada style (REGIONS[].st): vegas (1970s Strip neon: Vegas, Searchlight), mining (false-front boomtowns:
  Tonopah, Goldfield, Austin, Eureka, Ely, Gabbs, Lovelock), ranch (Elko, Winnemucca, Jackpot casinos), lodge (Tahoe, Pyramid,
  Charleston), alien (Caliente: Extraterrestrial Highway kitsch), ghost (Rhyolite ruins). Buildings wear generated facades
  (fa_<style>_<type>); neon glows at night in vegas/alien/ranch. Interiors use the style's walls/floors (casino carpet, checkerboard...).
- Climates: sage, playa (white), red (red rock), range, pine, lake (tufa). Ground textures g_*. Wonderland props scattered in
  the flora tables (giant mushrooms, cards, teacups, melting clocks, lone doors, stairs to nowhere, chess knights, slot machines,
  neon cacti, flamingos, a dead Cadillac, a smiling rock).
- Highways (world.js buildRoads): straight two-lane roads between settlements, asphalt + yellow line, telephone poles, billboards,
  neon motel signs near towns; drawn on the travel map.
- Sky dome with drifting lavender/peach bands and a moon with a face; the HAZE post shader (wobble, chromatic split, hue drift,
  violet vignette) — stronger at night and after Desert Smoke; toggle "Desert haze" in Enhancements.
- Wonderland cast: Heart Guards / Spade Soldiers (card soldiers), Jackalope, Grinning Coyote (fades in and out), Saguaro Walker;
  the Caterpillar on his mushroom (riddle hints + Desert Smoke) and the Never-Closes Diner (the Haberdasher and Bunny the waitress).

## Art
Sprites, first-person weapons, decorations and plants are Codex-generated: `node tools/dagen.js` (manifest inside; cast use ref/ images)
→ `deadair/src/*.png` on a key colour → `python -I tools/dapack.py` → `deadair/spr/<name>.png` (4-frame front-view strips, 96 px figures, 64 colours)
+ `deadair/spr/sprites.js`. art.js loads them at boot (`GEN`); the painted canvas art is the fallback for anything missing.
The player's hand is a dark leather glove so one set works for every race.

## Audit fixes (2026-11-09)
Menus unclickable; Cattish crash at character creation; north/south walls invisible indoors; monster pathing over ledges; diagonal corner slip;
unreachable corridor scraps and doors (now filled in); trainer inside the counter; rescued captives respawning; story rulers not paying crown quests;
chests/loot refilling on re-entry (now remembered in G.looted); stack selling; duplicate dungeon/building names; shop duplicates; walk-through furniture;
Rhyolite residents; map label overlap; bow grip; guild/temple clothing; locked doors could trap non-thieves (door bashing, no locks in The Hull).

## Not done
Human playtest (feel, balance, difficulty curve); weather; swimming skill has no underwater; no lycanthropy/vampirism,
no house buying, no letters of credit; README entry not added.
