# CARL 2 EXTREME: the full bonus-cart library

**Implementation brief for a GLM agent · 10 October 2026**

## Recovery update — 13 October 2026

Read C2X_CART_RECOVERY.md and C2X_BONUS_CARTS_STATUS.md first. They supersede historical completion claims and give the actual thirty-entry audit, repaired campaigns, remaining design gaps, evidence gates and next-agent work order. The full targets in this brief remain required. There are sixteen playable shelf entries, including four prototypes; fourteen entries have no stages.

## Assignment

Expand every existing bonus cartridge in `c2x/` into a substantial game that follows the campaign structure and defining mechanics of its original inspiration. Add further entries from the five series already represented: the plumber games, Hedgecarl, Mega Carl, Carlvania, and Carlby. The final catalog contains **30 playable cartridges**: the existing nine, a new standalone Hedgecarl 3, and twenty additional entries.

The user explicitly confirmed the split:

- **HEDGECARL 3** is a complete standalone campaign based on Sonic 3.
- **CARL 3 & KNUCKLEHEAD** is the full lock-on campaign based on Sonic 3 & Knuckles, including later zones, character routes, and its own finale.

Deliver this large assignment in tested waves. Waves divide the work; they do not reduce final scope. Finish a complete cartridge before calling it implemented. A title screen, five sample stages, one recycled boss, or a renamed campaign does not meet the brief.

Keep the no-reading comedy, Carl's identity, console presentation, and local play without a build step. More scope means richer play, not longer exposition. New locations, bosses, situations, and crossover roles are **EXTREME remix continuity**, not additions to established stream canon.

This document is a plan. No gameplay changes were made while preparing it.

## Read first

1. `HANDOFF.md`, especially CARL 2 EXTREME. Early bonus-cart counts are historical; use the verified runtime inventory below.
2. `c2x/index.html`, `xmain.js`, `xplat.js`, `xboss.js`, `xlevels.js`, `xbonus.js`, `xbart.js`, `xart.js`, and `xmusic.js`.
3. `tools/c2xvm.js`, `g2vm.js`, `c2xbfs.js`, `c2xreach.js`, `c2xplay.js`, `c2xflow.js`, and `c2xshot.js`.
4. `CARL_CHARACTER_BIBLE.md`, `CEO_LINDA_CHARACTER_BIBLE.md`, and the bible for any other cast member used. Read `PEE_WEE_KID_AND_COMPANY.md` before adapting the kids.
5. The official references at the end. Verify detailed source-game behavior before implementing it. Original releases and modern remakes are not interchangeable.

Inspect the working tree before editing. It already contains unrelated modified and untracked work. Preserve it. Do not reset files, delete untracked work, commit, push, or publish unless separately asked.

## 1. Verified starting point

The roster was verified by loading the existing headless harness on 10 October 2026.

| Existing ID | Current title | Current content | Main gap |
|---|---|---|---|
| `smb` | SUPER CARL BROS. | 5 stages; King Bosser | No full eight-world campaign; warp is a banner |
| `smw` | SUPER CARL WORLD | 5 stages; the Intern | No branching overworld, working cape flight, or exit collection |
| `son1` | CARL THE HEDGECARL | 5 acts; Dr. Robuxnik | Incomplete zone roster; no emerald campaign |
| `son2` | HEDGECARL 2 | 5 acts; Mecha Hu-Man | Tales is decorative; missing most zones and special stages |
| `son3` | CARL 3 & KNUCKLEHEAD | 5 acts; Knucklehead | Early Sonic 3 zones mixed with glide/climb; no complete lock-on story |
| `mega` | MEGA CARL | 5 stages; Staple Man | Linear progression; no boss selection or acquired weapons |
| `vania` | CARLVANIA | 5 stages; Count Dracuboss | Short castle; no full whip/subweapon campaign |
| `kirby` | CARLBY'S DREAM DESK | 5 stages; King Dededue | Floating exists; inhaling and full room chains do not |
| `mx` | MEGA CARL X | 5 stages; Signa | Dash/charge/wall kicks exist; no eight-boss progression or upgrade hunt |

There are **50 `LEVELS` entries: five base-game levels and 45 bonus stages**, and **25 outfits**. Base level IDs: `lot`, `mall`, `canyon`, `lake`, `keep`.

Integration facts that must shape the implementation:

- Classic scripts share globals. Browser and headless loader both have explicit script lists.
- `LEVELS` contains base levels first. `game()` stops at the first entry with `camp`.
- `playCart()` filters by `camp`, plays a linear list, and treats its final entry as completion.
- `saveX()` deliberately skips the base-game save when `RUN.camp` is set. There is **no persistent bonus campaign save**.
- `XMETA.carts` records clears; `XMETA.got` stores permanent cosmetic unlocks.
- Shelf layout is two rows of five. Vertical navigation contains a hardcoded ten-slot calculation.
- The lock-on title draws `CARTS[2]`, a positional reference rather than a Hedgecarl 3 lookup.
- Closet dots assume a small outfit count and will overflow with thirty carts.
- `RULES`, `bonusPre`, `bonusAir`, `bonusPost`, `bonusWorld`, and `tools()` are existing mechanics hooks.
- `BONUS_ENTS`, `FOES`, `BOSSES`, `XTHEMES`, `CARDS`, `OUTFITS`, and `BACKS` are existing extension tables.
- `LB(w, h = 14)` supports tall maps, but existing arenas are 20 tiles wide and many bosses assume floor row 12.
- All current goals return `clear`. Warp text does not choose a destination.
- The bong, hookshot, lighter, fuel HUD and snorkel still run through shared `tools()`. Explicit cart controls must replace accidental access everywhere.
- `respawnState()` resets abilities. Permanent upgrades must be reapplied after death/room load.
- Shared `store()` swallows storage errors. A campaign-save UI cannot assume its return means success.
- Reachability tests remove foes and pre-burn text walls. The play bot can become invulnerable after repeated boss losses and logs `BOT ASSIST`. Neither proves fair combat.

## 2. Definition of full scope

Use the source as a structural reference: world count, route shape, movement, combat, boss progression, collectibles, secrets and ending conditions. Author Carl-specific geometry, art, dialogue and music using the project's existing methods.

Counts below are **deliverable targets for the parody**, not claims that every original has been exhaustively cataloged. In Wave 1, create a source-comparison table with verified original structure, proposed adaptation, and deliberate differences. Do not silently import a remake's extras.

Every cartridge needs:

- Its own shelf entry, title, compact controls card, appropriate progression screen, ending and credits.
- A complete normal route and coherent difficulty curve, with distinct bosses where the source has them.
- Real effects for signature actions: cape flight, copied abilities, robot weapons and shields are not cosmetics.
- Persistent progress, safe continue/restart/replay, and clear checkpoint rules.
- Secrets affecting routes, rewards, completion or endings; more than one hidden outfit box.
- One hidden outfit and one clear outfit, preserving existing IDs and earned rewards.
- Appropriate health, failure and resource rules.
- Authored stages/room graphs. No scope inflation through mirrored corridors, palette swaps, or repeated minibosses.
- Automated checks for nontrivial new mechanics and a real-browser control/visual pass.

Do not force every source into five horizontal courses. World maps, connected castles, robot selectors and collections need their own progression structures while reusing renderer, input, sound, collision and entity helpers.

Pacing goals: most action carts should support roughly one to three hours of first-time play; the largest maps/castles/suites may take longer. These are design targets, not promises or justification for padding. Short originals such as Dream Land remain shorter complete games with meaningful extra modes.

## 3. Final catalog

Existing IDs stay unchanged. New stage IDs must be globally unique; use cart prefixes even when a legacy stage shares the cart's name.

| # | ID | Cartridge | Inspiration | Required campaign target |
|---|---|---|---|---|
| 01 | `smb` | SUPER CARL BROS. | Super Mario Bros. | 8 worlds × 4 stages = 32 |
| 02 | `smb2` | SUPER CARL BROS. 2: THE WRONG DREAM | Western Super Mario Bros. 2 | 7 worlds, 20 substantial stages |
| 03 | `smb3` | SUPER CARL BROS. 3: TERMS & CONDITIONS | Super Mario Bros. 3 | 8 worlds; 56 courses, 8 forts, 8 finales |
| 04 | `sml` | SUPER CARL LAND | Super Mario Land | 4 kingdoms × 3 stages; 2 vehicle finales included |
| 05 | `sml2` | SUPER CARL LAND 2: SIX GOLDEN BUX | Super Mario Land 2 | 6 zones × 4 courses, 6 secrets, intro and final castle |
| 06 | `smw` | SUPER CARL WORLD | Super Mario World | 72 authored course nodes; 96 counted exits |
| 07 | `smw2` | SUPER CARL WORLD 2: DINO ISLAND | Yoshi's Island | 6 worlds × 8 stages, plus 6 extras |
| 08 | `son1` | CARL THE HEDGECARL | Sonic the Hedgehog | 6 zones × 3 acts, plus Final Zone |
| 09 | `son2` | HEDGECARL 2 | Sonic the Hedgehog 2 | 11 zones; 20 acts/set pieces |
| 10 | `hc3` | HEDGECARL 3 | Sonic 3 standalone | 6 zones × 2 acts; independent ending |
| 11 | `son3` | CARL 3 & KNUCKLEHEAD | Sonic 3 & Knuckles | 24 regular acts across 13 zones; conditional Doomsday finale |
| 12 | `soncd` | HEDGECARL CD: OUT OF OFFICE | Sonic CD | 7 zones × 3 acts; authored time variants |
| 13 | `mega` | MEGA CARL | Mega Man | 6 selectable bosses, 4 fortress stages |
| 14 | `mega2` | MEGA CARL 2 | Mega Man 2 | 8 bosses, 6 fortress stages |
| 15 | `mega3` | MEGA CARL 3 | Mega Man 3 | 8 bosses, 4 revisits, 6 fortress stages |
| 16 | `mega4` | MEGA CARL 4 | Mega Man 4 | 8 bosses, 4 decoy-fortress and 4 real-fortress stages |
| 17 | `mx` | MEGA CARL X | Mega Man X | Intro, 8 bosses, 4 fortress stages |
| 18 | `mx2` | MEGA CARL X2 | Mega Man X2 | Intro, 8 bosses, 3 optional hunter fights, 5 fortress stages |
| 19 | `mx3` | MEGA CARL X3 | Mega Man X3 | Intro, 8 bosses, optional rivals, 4 fortress stages |
| 20 | `vania` | CARLVANIA | Castlevania | 6 blocks with 18 substantial sections |
| 21 | `vania2` | CARLVANIA II: CARL'S QUEST | Simon's Quest | 5 towns, 5 mansions, 12 outdoor sectors, final castle |
| 22 | `vania3` | CARLVANIA III: DRACUBOSS'S CURSE | Dracula's Curse | 15 distinct stages in a branching campaign |
| 23 | `vania4` | SUPER CARLVANIA IV | Super Castlevania IV | 11 long multi-section stages |
| 24 | `vrondo` | CARLVANIA: RONDO OF BUX | Rondo of Blood | Prologue, 8 main stages, 4 alternates, rescue routes |
| 25 | `vsymph` | CARLVANIA: SYMPHONY OF THE MALL | Symphony of the Night | 12 normal + 12 transformed sectors; 24 bosses/minibosses |
| 26 | `kirby` | CARLBY'S DREAM DESK | Kirby's Dream Land | 5 full areas, room chains, boss revisits and Extra Game |
| 27 | `kadventure` | CARLBY'S ADVENTURE | Kirby's Adventure | 7 regions; 35 main courses, region bosses and finale |
| 28 | `kdream2` | CARLBY'S DREAM DESK 2 | Kirby's Dream Land 2 | 7 regions; 28 courses, 7 bosses, 7 rainbow receipts |
| 29 | `kstar` | CARLBY SUPER STAR | Kirby Super Star | 6 substantial modes, arena and 2 small skill games |
| 30 | `kdream3` | CARLBY'S DREAM DESK 3 | Kirby's Dream Land 3 | 5 regions × 6 courses; 30 favors, 5 bosses, true finale |

Counts exclude loading cards, tiny connectors, galleries and duplicate versions of counted stages. Track variants separately rather than inflating headline stage counts.

## 4. Shared implementation work

### 4.1 Files and callers

Use classic scripts and existing tables. The smallest maintainable organization is a shared cart runner plus five family files, not thirty engines or a plugin framework.

| File/area | Required work |
|---|---|
| `c2x/xbonus.js` | Shared bonus helpers; fix behavior once; remove relocated registrations |
| New `c2x/xcarts.js` | Registry, paged shelf, cart continue/restart/replay, progress and shared transitions |
| New `c2x/xmario.js` | Plumber rules and seven campaigns |
| New `c2x/xhedge.js` | Speed rules, special stages, five campaigns, character routes and lock-on |
| New `c2x/xmega.js` | Classic/X campaigns, weapons, selectors, upgrades and fortresses |
| New `c2x/xvania.js` | Whip rules, six campaigns, rooms and branches |
| New `c2x/xcarby.js` | Inhale/copy/partner rules, five campaigns and Super Star modes |
| `c2x/xplat.js` | Attacks, health/HUD, slopes/platforms, checkpoints, ability resets |
| `c2x/xboss.js` | Necessary shared arena floor/exit/chained-fight fixes |
| `c2x/xbart.js` | Original bonus art, tiles, backdrops, outfits and tracks |
| `c2x/xart.js` | Required Carl poses/accessories; preserve recognizable silhouette |
| `c2x/xmain.js` | Progress loading, bonus entry, closet pagination, base-game isolation |
| `c2x/index.html`, `tools/c2xvm.js` | Identical explicit script order |
| `tools/c2xbfs.js`, `c2xreach.js`, `c2xplay.js` | New actions, routes, selectors and alternate scenes; no bot-only bypasses |
| `tools/c2xshot.js`, `c2xsheet*.js` | Stable stage selection and new art/UI/boss coverage |
| New `tools/c2xcartcheck.js` | Small structural/self-check harness for catalog, saves, transitions and critical mechanics |
| `README.md`, `HANDOFF.md`, this plan | Implemented roster, controls, save keys, differences, tests and remaining work |

Other games share `g2/engine2.js`, `g2/fm.js`, `pk/pkart.js`, `g2/cast.js` and `carl2/c2art.js`. Make local `c2x/` changes rather than changing those libraries for a cart.

Proposed local load order: `xmusic`, `xart`, `xplat`, `xboss`, `xlevels`, `xbart`, `xbonus`, `xcarts`, `xmario`, `xhedge`, `xmega`, `xvania`, `xcarby`, `xmain`. Functions may reference later functions at runtime; earlier initialization must not dereference unloaded values. Avoid duplicate global `const` names.

Move only the registrations/runner needed for organization, retaining validation/error behavior. Split large stage data further only when needed, using plain files rather than a registration language.

### 4.2 Shelf and campaign menus

- Pages of ten carts, five columns × two rows: three pages.
- Visible page controls; arrows navigate rows/slots. Handle a partial final page.
- Show full selected title, page, normal clear and full completion without clipping.
- A/Enter select, B returns; one consistent documented use for C/page navigation.
- Offer START/CONTINUE/RESTART/REPLAY when applicable; preserve last shelf selection.
- Restart changes only the selected run; it preserves permanent unlocks and other campaigns.
- Compact controls card before first play, also reachable from pause.
- Paginate/scroll the closet; replace overflowing dots and wrap long unlock hints.
- Replace positional lock-on art with the explicit `hc3` lookup.
- All carts unlock after the first base clear, as now. Do not gate later carts behind earlier bonus clears.

### 4.3 Saves and compatibility

Add **`c2x_cart_saves`**, a versioned JSON object keyed by stable cart ID. Keep `c2x_save` and existing `c2x_meta` intact.

Store only what a run needs: stable stage/room and checkpoint IDs, character/route/mode, completed exits/bosses, abilities/items, resources, secrets and statistics. Persist durable connected-room changes; reset temporary enemies/projectiles. Do not serialize functions, entities, Sets or VM objects.

1. Save stable IDs, never `LEVELS` indexes/table positions.
2. Keep `son3` for the combined game; add `hc3`. Existing `son3` clears and `knux`/`hyper` rewards remain earned.
3. Old clears still mean the old reward was earned. Track expanded-campaign completion separately; do not erase an old clear or convert it to new 100%.
4. Preserve every old outfit ID; standalone `hc3` receives new outfit IDs.
5. Autosave durable clears, rewards, exits and safe checkpoints. SAVE & QUIT resumes at the documented safe checkpoint without losing discoveries.
6. Reload cannot duplicate currency, consumables, weapons, favors, treasures or rewards. Define checkpoint pickup persistence.
7. Restart confirms erasing that run only. Keep permanent outfits and base progress.
8. Validate loaded IDs, field types, finite values and route/mode enums. Recover a safe checkpoint when possible. Bad JSON/unknown versions must not crash boot or erase the original payload.
9. Verify local storage writes; show a brief failure notice instead of false SAVED. Preserve playable state and previous stored data after an exception.
10. Guaranteed cleanup around cart play restores base level, resources, words/deaths, nerf state and outfit selection policy; clears temporary abilities, projectiles and input/cutscene locks; keeps global unlocks.
11. `RUN.cartFrom` is test-only and cleared after use. It must not start another cart halfway through.
12. Normal clear and full completion are explicit conditions, never the last registered level or number of goals touched.

A new all-library reward can require all 30 expanded normal clears. Preserve the older all-cart achievement rather than revoke it.

### 4.4 Progression without overbuilding

Use plain authored tables/functions:

- Sequential: explicit ordered stable stage IDs.
- World maps: nodes, normal/secret exits, explicit unlock links.
- Robot games: stage selector, weapon rewards, then a fortress sequence.
- Connected games: room exits, durable flags and ability/item gates.
- Super Star: mode menu, per-mode progress and explicit suite completion.

Use direct shared-runner branches and family functions where modes truly differ. Do not add an event bus, quest engine, serializable script language or universal campaign abstraction.

Distinguish stage clear, secret exit, room transition, special-stage return, boss reward and campaign clear. Death stays in the correct route; quitting a minigame/arena resolves its promise and unfreezes input.

### 4.5 Controls and physics

Keep **B jump, A primary action, C secondary action, Enter pause**, arrows for movement/direction. A inhales in Carlby, lashes in Carlvania and shoots in Mega Carl. C selects weapons, uses subweapons or drops an ability. Explain direction/button combinations in a safe room.

Cosmetic outfits, playable character choice and acquired abilities have separate state. Hyper clothes do not grant Hyper; a cape outside Super Carl World does not grant flight.

Scope bong boomerang, hookshot, lighter, TL;DR, fuel HUD and snorkel to games that use them. They cannot bypass weapon gates, armor, whip timing or inhale puzzles. Preserve the five base-game levels' behavior.

Use appropriate health: small/big/fire states, rings and drowning, robot energy/tanks, whip health/subweapon currency, and Carlby health/mouth/copy states. Never leave a changed `LIMIT.maxHP` active after returning to the main game.

Extend existing helpers only for needed slopes/momentum, one-way/moving platforms with riders, ladders/stairs, room exits, breakable gates, held objects, projectiles and explicit arena floors. High speed must not tunnel through walls or hide required landings beyond the camera.

## 5. Plumber cartridges

### 01. SUPER CARL BROS. — `smb` — expand existing

**Campaign:** 32 courses across eight worlds, each with three traversal stages and a castle. World 1 teaches blocks/power states; 2 adds water and bridges; 3 introduces night terrain and hammer staff; 4 adds maze pipes and highlands; 5 emphasizes bullet corridors and treetops; 6 has icy footholds and moving lifts; 7 mixes water, bridges and castle routing; 8 is the demanding final approach and maze keep. Retain the recognizable existing starter course.

**Required play:** small/big/fire states, running and jump arcs, brick/block rules, shell kicks and stomp chains, fireballs, stars, pipes with destinations, moving platforms, swimming, stage timer, and eight castle encounters. Powerups affect collision and attacks, rather than merely equipping an outfit.

**Bosses/secrets:** seven Bosser impostors with different obstacles or attack mixes, then true King Bosser. Axe and combat finishes both work. Hidden coin rooms, vine routes, 1UPs and at least three actual warp connections. Warps skip routes without awarding skipped full-completion marks.

**Ending/rewards:** finish the other-meeting gag with an actual rescue payoff. A second quest changes enemy pressure and hazards. Preserve `eight` and `fire`. Track all 32 courses and the second quest separately from normal clear.

**Acceptance:** small Carl can finish without an unavailable item; growth/shrinking cannot trap him inside a ceiling; every pipe/warp reaches a valid destination; both castle finish methods unblock progression.

### 02. SUPER CARL BROS. 2: THE WRONG DREAM — `smb2` — new

**Campaign:** seven dream worlds, three stages each except the two-stage finale: 20 substantial courses. Themes: grassy onboarding, desert excavation, waterfall/vine offices, frozen loading docks, whale mail routes, long desert towers, and cloud-bound conference machinery. Courses include multiple rooms and vertical routes.

**Required play:** pick up and throw vegetables, enemies and keys; dig sand; climb vines; charge a crouch jump; ride safe enemies; use bombs to open passages; potion creates a temporary alternate room. No ordinary stomp kill. Choose between balanced Carl, high-jump Spooky Ghost, float-jump Linda and fast-lifting Pee Kid between stages. These are remix roles, not new stream-canon anatomy.

**Bosses/secrets:** projectile-return audit clerks, an office bomber, three-headed facilities snake, flame contractor and final frog executive BOSSWART. Key guardians pursue while the key is held. Alternate-room coins feed an optional bonus game.

**Ending/rewards:** the dream meeting was scheduled while Carl slept. Hidden DREAM CAP and clear NIGHT MANAGER outfits. Full completion covers dream seals and all worlds; changing character preserves progress.

**Acceptance:** required throwable objects respawn when needed; keys cannot be permanently lost; all four characters can finish the main route; lift/float differences matter in play.

### 03. SUPER CARL BROS. 3: TERMS & CONDITIONS — `smb3` — new

**Campaign:** eight maps: grass, desert, water, giant retail, sky, ice, pipe works and corporate war. Target 56 ordinary courses, eight forts, and eight world finales including the final keep. Optional map paths, locks/bridges, roaming hammer patrols, item houses and short skill rooms sit outside that count.

**Required play:** run meter with actual flight, tail swipe/descent, raccoon/tanuki/frog/hammer roles, inventory items used on the map, carried shells, slopes, vines, auto-scroll airships and different underwater handling. Tanuki statue, Frog swimming and Hammer attacks each have a practical use.

**Bosses/secrets:** seven regional managers with distinct patterns, fortress boom-boom staff, and King Bosser's floor-breaking final fight. Three hidden whistles have real destination rules. Include a giant/small-course switch and vertically connected sky tower.

**Ending/rewards:** Linda issues a license with no authorized use. Hidden TAIL SUIT and clear TANUKI DIRECTOR. Full completion counts course nodes, world gates and unique optional map challenges.

**Acceptance:** map items consume once; fortress clears unlock the correct routes; flight requires speed and decays correctly; whistles cannot strand the player behind a mandatory unopened gate.

### 04. SUPER CARL LAND — `sml` — new

**Campaign:** four kingdoms of three courses: Nevada pyramids, drowned port, statue country and paper-lantern sky. Twelve short complete stages, including submarine and airplane finales.

**Required play:** four-shade handheld treatment within the existing viewport, compact sprites, explosive turtle shells and bouncing superball shots that collect coins. Submarine/airplane sections are actual auto-scrolling shooter scenes with movement, evasion and shots, not platform courses with vehicle art.

**Bosses/secrets:** sphinx toll collector, seahorse dockmaster, stone usher and TATAXA's multi-wave aircraft finale. Hidden bonus rooms, high/low exits and a short ladder bonus.

**Ending/rewards:** Linda was an automated reception display until the final kingdom. Hidden SUPERBALL and clear SKY PILOT. Hard replay changes enemy placement and shot pressure.

**Acceptance:** superball corners/coin collection work; vehicles remain inside screen bounds; death/continue returns to the proper shooter scene and checkpoint.

### 05. SUPER CARL LAND 2: SIX GOLDEN BUX — `sml2` — new

**Campaign:** freely choose Tree Desk, Space Lot, Macro Mall, Pumpkin Department, Carl Machine or Turtle Terminal. Four courses and one secret per zone, a safe intro, and multi-section final castle: 32 course nodes.

**Required play:** zone map, six boss coins, bunny ears with controlled descent, spin jumps, low gravity, oversized household scenery, underwater routes, checkpoints and secret bell exits. Zones differ in scale/motion rather than only palette.

**Bosses/secrets:** six zone guardians followed by WARCARL's three power-state phases. Secret courses provide rewards and alternate map links. Every zone can be chosen first.

**Ending/rewards:** Carl reclaims a house he never owned. Hidden BUNNY CAP and clear LANDLORD. Full completion records all exits and six recovered coins.

**Acceptance:** each starting choice works; last coin opens the castle once; continue retains finished zones; game over never silently deletes permanent progress.

### 06. SUPER CARL WORLD — `smw` — expand existing

**Campaign:** 72 authored course nodes, 96 counted exits. Regions: Dino Island, Donut Plains, Vanilla Dome, Twin Bridges, Forest of Illusion, Chocolate Department and Valley of Bosser. Include four switch palaces, five Star Desk nodes and eight Special courses within the 72-node budget. Allocate the remaining course/fort/castle/ghost-house nodes in a checked manifest before building.

**Required play:** branching overworld, normal/keyhole exits, persistent switch blocks, reserve item, spin jump, cape takeoff/flight/dive/recovery, Dino tongue and swallowed-shell behaviors, mount loss/recapture, climbable fences, rotating platforms and readable ghost-house loops. Replace the existing 'CAPE: IT DOES NOTHING' description because it now works.

**Bosses/secrets:** seven regional office-kid castles, at least four distinct fortress encounters, optional ghost guardians and King Bosser's vehicle finale. Forest normal exits may loop while secrets unlock the onward route. Star and Special courses are substantive.

**Ending/rewards:** Linda's annual meeting includes the rescued dinosaurs. Preserve `cape` and `dino`. The 96 counter counts exit IDs, not stage objects, pickups or repeated clears.

**Acceptance:** map paths survive reload; key/keyhole interactions work; mounted/unmounted routes work as designed; cape cannot bypass the final-clear flag; all 96 exits are attainable.

### 07. SUPER CARL WORLD 2: DINO ISLAND — `smw2` — new

**Campaign:** six worlds of eight courses, each with mid-world/end-world bosses, plus six extra courses. Themes: chalk offices, caves, jungle logistics, sunset cliffs, snowy loading docks and lava administration. Forty-eight main courses plus six extras.

**Required play:** Carl rides a dino carrying a small parcel-Carl mascot. Tongue, egg production, visible aim/ricochet, flutter jump, ground pound, transformations and a recoverable passenger bubble after a hit. A recovery timer creates pressure without deleting progress.

**Bosses/secrets:** twelve enlarged-enemy set pieces using scenery/eggs rather than just HP. Stars, red receipts and flowers feed each course's documented 100-point target. Extra courses test mastery.

**Ending/rewards:** delivery accepted; recipient disputes being the sender. Hidden EGG COURIER and clear DINO EXPRESS. Perfect scores and extra clears form full completion.

**Acceptance:** egg preview matches trajectory; ricochet respects walls; passenger recovery remains reachable; transformations return to valid positions; scores cannot be farmed by dying.

## 6. Hedgecarl cartridges

### Shared speed-family work

Support real slopes, rolling momentum, moving-platform riders, crush detection, springs, ring scatter/recovery and readable camera lead. Supply speed-safe upper routes and recoverable slow routes. Running, rolling, jumping, underwater motion, drowning and character actions need separate correct rules.

Special stages are playable alternate scenes with authored layouts, escalating difficulty, input, success/failure and safe return. Entry costs cannot be repeatedly collected after reload. Emeralds save once; normal clears do not require perfect special-stage play.

### 08. CARL THE HEDGECARL — `son1` — expand existing

**Campaign:** Green Hell, Marble Hell, Spring Yard Sale, Labyrinth, Starlight Parking and Scrap Brain, three acts each, then Final Zone: 19 acts. Act 3 generally contains a zone-specific Robuxnik machine; pursuit/traversal finishes may serve Labyrinth/Scrap Brain instead of repeated wrecking balls.

**Required play:** momentum/slopes, rolling, spin-jump damage, springs, seesaws, spike logs, lava blocks, conveyors, water/air pressure and rescued robot animals. **No spin dash in the normal campaign.** Existing scripted loops can remain but do not substitute for terrain physics.

**Bosses/secrets:** six zone machines/set pieces and final cylinder trap. Six rotating-maze special stages award six emeralds; qualifying stage-end rings grant entry. High routes reward speed without making low routes unavoidable deaths.

**Ending/rewards:** standard ending and all-emerald restoration. Preserve `speedy`/`super`; Super clothes remain cosmetic. Do not add Sonic-2-style transformation to this source's normal rules.

**Acceptance:** all 19 acts work without spin dash; all six emeralds persist; hits scatter rings, zero-ring hits kill, and special-stage failure returns safely.

### 09. HEDGECARL 2 — `son2` — expand existing

**Campaign:** Emerald Hell, Chemical Hell, Aquatic Ruin, Casino Night, Hill Top, Mystic Cave and Oil Ocean use two acts each; Metropolis has three; Sky Chase, Wing Fortress and Death Egg have one each: 20 acts/set pieces.

**Required play:** spin dash, broader routes, ascending chemical liquid, oil buoyancy, casino bumpers, screws/gears, vine switches and an actual sky ride. Select Carl, Tales, or Carl with useful AI Tales. Tales helps hit enemies and returns after being lost, without making Carl invulnerable. Do not grant Sonic-3-style flight by default.

**Bosses/secrets:** machines for the main zones, Wing Fortress laser/capsule encounter, then Mecha Hu-Man plus large Robuxnik walker. Seven perspective half-pipe stages use ring targets and checkpoint entry. Seven emeralds permit ring-fueled Super Carl.

**Ending/rewards:** solo/Tales variants and emerald payoff. Preserve `tails`/`metal`. Normal clear, emerald set and route secrets have separate marks.

**Acceptance:** absent Tales cannot soft-lock courses; half-pipe controls/return work; Super drains rings and ends safely; final pair is winnable without inherited rings or random drops.

### 10. HEDGECARL 3 — `hc3` — new standalone

**Campaign:** Angel Island, Hydrocity, Marble Garden, Carnival Night, Ice Cap and Launch Base: two acts each, twelve total. Act transitions, minibosses and main-zone bosses. Launch Base gets the standalone multi-phase climax followed by credits. It does not automatically enter Mushroom Hill.

**Required play:** Carl instant shield, Tales limited flight/swimming, fire/bubble/lightning shield actions, ropes, water currents, rotating top lifts, directly controllable carnival drums, snowboard descent and launch machinery. Carl/Tales are selectable. Knucklehead is a rival, **not a playable glide/climb mode**.

**Bosses/secrets:** act-1 miniboss and act-2 encounter per zone, larger Launch Base finale. Seven Blue-Sphere-style stages grant normal emeralds; checkpoint bonus rooms offer rings/lives. Super uses rings. No Super Emerald shrine or Hyper transformation here.

**Ending/rewards:** Knucklehead repeatedly believes Carl is the thief. Resolve this launch threat with a real standalone ending. New hidden INSTANT SHIELD and clear ELEMENTAL CARL outfits. Its save, clear and completion remain independent of `son3`.

**Acceptance:** `hc3` never activates `RULES.knux`; all six zones and final phases are reachable; clearing it never clears `son3`; normal emeralds do not become combined-game Super Emeralds.

### 11. CARL 3 & KNUCKLEHEAD — `son3` — full lock-on campaign

**Campaign:** the six Hedgecarl 3 zones, then Mushroom Hill, Flying Battery, Sandopolis, Lava Reef, Hidden Palace, Sky Sanctuary and Death Egg. Early six: 12 acts; next four: eight; Hidden Palace/Sky Sanctuary: one each; Death Egg: two. **24 regular acts**, plus emerald-qualified Doomsday on Carl's route.

**Separate-game requirements:** dedicated title, character selection, combined-route state, campaign save, endings, transitions and completion ledger. Not an alias for `hc3`, not two names for five stages. Early geometry may share authored builders, but combined routes/events are explicit variants. Do not duplicate twelve unchanged maps and call the split complete.

**Characters:** Carl, Tales or Knucklehead. Only Knucklehead receives glide/climb, lower jump and breakable-wall routes. Give him alternate starts or substantial routes in all six early zones, different boss circumstances, his own Sky Sanctuary climax and ending. Carl/Tales continue through Death Egg. Tales does not receive a fictional Hyper form because Carl has one. Verify/record the source's different emerald/form gates per character.

**Later zones:**

| Zone | Required identity |
|---|---|
| Mushroom Hill | Pulleys, mushroom bounces, changing vegetation and a pursuit |
| Flying Battery | Hang bars, cages, exterior wind and prison machinery |
| Sandopolis | Sand slides, pyramids, rising sand, light-controlled ghosts |
| Lava Reef | Hot rock platforms, lava timing, cooling transition and drill pursuit |
| Hidden Palace | Playable rival/shrine scene; not an invented full two-act zone |
| Sky Sanctuary | Collapsing clouds and successive metal-rival encounters |
| Death Egg | Gravity rooms, orbital machinery and two-stage Robuxnik finale |
| Doomsday | Ring-fueled chase with evasion, attacks, failure and retry; not credits animation |

**Collectibles/endings:** normal emeralds then shrine-activated Super Emerald trials. Explicit character and ring rules for Super/Hyper forms. Doomsday/strongest ending are optional achievements, not the only valid normal clear. Preserve existing `knux`/`hyper` unlocks.

**Acceptance:** test the entire character-route matrix, including legitimate termination points. Knucklehead cannot require Carl-only jump height or an unavailable Death Egg path. `hc3`/`son3` never cross-write. Hyper is gameplay-earned; a failed Doomsday retry cannot erase normal clear.

### 12. HEDGECARL CD: OUT OF OFFICE — `soncd` — new

**Campaign:** Palm Tree Panic, Collision Chaos, Tidal Tempest, Quartz Quadrant, Wacky Workbench, Stardust Speedway and Metallic Madness: three acts each. Acts 1/2 support present/past/good-future/bad-future states; act 3 reflects the achieved future and ends in a boss. Twenty-one main acts with separately counted variants.

**Required play:** sustain speed after a time sign, travel to a plausible corresponding position, destroy past generators, and create good futures through play. Add appropriate spin/peel movement, bounce-workbench hazards, tubes, resizing passages and real Metal Carl race.

**Bosses/secrets:** seven puzzle machines, rival race and seven UFO-style special stages entered through stage-end ring targets. Time stones offer an alternate good-future route. Linda's receptionist rescue is remix-only, not new relationship canon.

**Ending/rewards:** good/bad-future endings and all-stones completion. Hidden CD JACKET and clear TIME OFF. Time states change routes, enemies, scenery and resources rather than only color.

**Acceptance:** time travel never spawns inside walls; state variants do not duplicate pickups; bosses need no rare stone; race is controllable/retryable and cannot be won by waiting.

## 7. Mega Carl cartridges

### Shared robot-family work

Build genuine stage selection, a usable weapon menu, ammo pickups, boss weaknesses, earned utility moves, health upgrades/tanks where appropriate, and persistent boss rewards. A boss's weapon must behave differently in trajectory, range, timing or terrain interaction; eight differently colored bong throws are not eight weapons.

Give every robot stage three authored sections: its mechanic's introduction, a harder combination, and a boss approach. Vary vertical/horizontal routing. Each fortress stage has its own traversal or encounter structure. Rematch rooms do not count as eight new stages.

Keep source-specific slide/charge/dash availability. Default attacks must make normal bosses beatable; a mandatory special-weapon obstacle needs a reachable refill or failure reset. Weaknesses accelerate fights rather than hide them behind unavailable equipment. Document weapon damage/energy costs, resistances and a checked weakness cycle.

### 13. MEGA CARL — `mega` — expand existing

**Campaign:** six stages in any order, then four Wilee fortress stages. The current Memo/Fax/Paper stages become full boss stages. Preserve the old Staple encounter as a fortress guardian or substantially rework it; it cannot stand in for every robot boss.

| Boss | Stage identity | Earned weapon |
|---|---|---|
| MEMO MAN | Cutting conveyors, paper screens, timed blades | RETURN CUTTER: arcing cut/return shot |
| FAX MAN | Power lifts, live wire ladders, electrical timing | FAX BEAM: three-direction discharge |
| PAPER MAN | Carry blocks, drop platforms, heavy machinery | PAPER ARM: lift/throw designated heavy blocks |
| FREEZE NOTICE | Ice shelves, slippery ladders, thawing passages | FREEZE FORM: terrain-skimming freezing shot |
| HEAT DESK | Furnaces, flame cycles, molten floors | HEAT CIRCULAR: shield plus forward flame |
| SHRED MAN | Explosive crates, demolition gaps, falling debris | SHRED BOMB: thrown delayed explosion |

**Required play:** ladders, boss shutters, short basic buster shots, ammo bars, magnet-platform utility pickup, life/weapon refills and six real weapon rewards. No slide or charge in this first entry. Special-weapon pickups remain after death.

**Fortress:** ascent with the platform utility, moving-block guardian, clone-Carl duel, rematch gauntlet and multi-phase Wilee machine distributed across four stages. Each required utility puzzle has a refill strategy.

**Ending/rewards:** Wilee asks Carl to file the victory. Preserve `megasuit`/`proto`. Completion includes all bosses, utility pickup and fortress clear.

**Acceptance:** choose each of six bosses first; the basic shot can beat each; PAPER ARM handles only marked objects; ammo depletion cannot lock a fortress; weapon rewards apply once and survive reload.

### 14. MEGA CARL 2 — `mega2` — new

**Campaign:** eight selectable stages and six Wilee stages. The eight-boss selector and equipment are visible from the start; fortress unlocks only after all eight clears.

| Boss | Stage identity | Weapon |
|---|---|---|
| METAL MANAGER | Conveyor foundry and rotating presses | Circular saw shot with aim |
| AIR AUDITOR | Clouds, gusts and disappearing aerial enemies | Rising tornado burst |
| BUBBLE CLERK | Waterfalls, spike ceilings and underwater lanes | Ground-following bubble |
| QUICK REPLY | Fast security beams with safe alcoves | Short rapid return arc |
| CRASH REPORT | Lift shafts, explosive walls and turret crossings | Attaching timed explosive |
| FLASH MEETING | Reflective floor, darkness and stop/start patrols | Limited time stop |
| HEAT DESK II | Lava, appearing blocks and a visible long-gap solution | Charged fire dash/projectile |
| WOOD CABINET | Forest conveyors and leaf volleys | Leaf shield that can be launched |

**Required play:** eight weapons, energy tanks, three earned utility devices for lift/jet/bridge travel, ammo management and boss-select replay. No slide and no ordinary charged basic shot.

**Fortress:** dragon pursuit, falling-block boss, armored tank, turret puzzle, rematch stage, then false/true Wilee endings. Turret-puzzle ammunition is recoverable after failure; no forced whole-campaign restart.

**Ending/rewards:** Wilee returns his apology form unsigned. Hidden METAL MANAGER and clear WILEE DISGUISE outfits. Track utilities and secrets separately from clear.

**Acceptance:** all eight first choices work; the time-stop state unfreezes after death/pause; utility devices obey ammo/collision; fortress puzzle is recoverable with an empty weapon bar.

### 15. MEGA CARL 3 — `mega3` — new

**Campaign:** eight bosses, four altered stage revisits containing paired imitation-boss encounters, then six fortress stages. Revisits are changed routes with new hazards, not replay commands pointing at unchanged cleared stages.

| Boss | Stage identity | Weapon |
|---|---|---|
| SPARK MANAGER | Timed generators, vertical lifts | Large charged spark |
| MAGNET MAIL | Magnetic pulls, lifts and moving platforms | Homing magnetic notice |
| GEMINI CLERKS | Reflective caverns and coordinated enemies | Ricocheting beam |
| HARD DEADLINE | Heavy presses, drilling routes | Heavy fist with limited steering |
| TOP PRIORITY | Spin platforms and momentum hazards | Contact spin attack |
| SNAKE OIL | Organic pipes and surface-crawling foes | Wall/floor-following snake |
| NEEDLE FILE | Pin beds and narrow safe jump lanes | Fast repeated needles |
| SHADOW SHIFT | Dark stairs, hidden machines | Multi-direction returning star |

**Required play:** slide under low passages, eight weapons, RUSH DELIVERY utility companion with coil/jet/marine forms, health/weapon tanks and replayable first-wave stages. No normal basic-shot charge yet.

**Bosses/secrets:** four revisit pairs imitate earlier weapon behaviors; fortress includes breakable construction guardian, clone puzzle, rematches and successive Wilee machines. Proto Carl appears in genuine duels/short assist scenes rather than only a costume.

**Ending/rewards:** the emergency support ticket was opened by Wilee. Hidden DELIVERY DOG and clear PROTO SCARF outfits. Main eight, revisits and fortress are separate progress steps.

**Acceptance:** slide changes collision safely; each utility form has a reason to exist; revisit gates unlock once; mimic bosses differ from merely recolored first-wave bosses; no charge accidentally leaks from `mx`.

### 16. MEGA CARL 4 — `mega4` — new

**Campaign:** eight robot stages, four decoy fortress stages, reveal, then four actual Wilee stages. The false finale must lead to a second complete fortress campaign.

| Boss | Stage identity | Weapon |
|---|---|---|
| BRIGHT BRIEF | Alternating light, timed dark jumps | Flash/stun field |
| TOAD NOTICE | Rain, flowing water and slippery approaches | Full-screen rain attack |
| DRILL REPORT | Excavation, collapsing floor | Drill projectile for breakable walls |
| PHARAOH FILE | Sand, torch timing, high/low routes | Held/aimed charged sun shot |
| RING MANAGER | Collapsing ring bridges and wide gaps | Out-and-back ring |
| DUST DEPARTMENT | Compression presses and movable junk | Splitting debris shot |
| DIVE CLERK | Flooded base and underwater currents | Homing torpedo |
| SKULL STAFF | Bone machinery and defensive duels | Temporary protective barrier |

**Required play:** slide plus charged basic buster, eight acquired weapons, utility companion, optional balloon/wire-type adapters, energy tanks and secret rooms. Charging is properly canceled/released across room loads.

**Bosses/secrets:** eight robots, four distinct decoy machines, real-fortress bosses, rematches and final capsule. The coerced researcher reveal is a short deadpan scene with a concrete consequence rather than a long lore speech.

**Ending/rewards:** Carl has defeated the wrong director and must travel to the right building. Hidden CHARGE HELMET and clear DOUBLE FORTRESS outfits.

**Acceptance:** charge timing affects shot size/damage; decoy clear never awards final clear; adapters do not become required before acquisition; both fortresses resume correctly.

### 17. MEGA CARL X — `mx` — expand existing

**Campaign:** introductory Central Hallway, eight selectable bosses, four Signa fortress stages. Existing CC Penguin, Spark Manager and Storm Email become three of eight full boss stages.

| Boss | Stage/weapon identity |
|---|---|
| CC PENGUIN | Ice factory; ice projectile and charged ice platform |
| SPARK MANAGER X | Power grid; electric spark/wall interaction |
| STORM EMAIL | Airship; sustained wind projectile |
| ARMORED ARCHIVE | Mine lifts; rolling armored shot |
| LAUNCH ORDER | Submerged docks; seeking volley |
| BOOMER BRIEF | Vertical tower; returning cutter/item retrieval |
| STING NONDISCLOSURE | Camouflaged forest; spread sting/temporary charged defense |
| FLAME PRINTER | Furnace/conveyors; fire wave |

**Required play:** wall slide/kick, charge tiers, acquired dash boots, eight weapons with charged versions after the appropriate arm upgrade, four armor capsules, eight health upgrades and four refillable subtanks. Dr. Lite capsules actually grant equipment; old instructions alone are not an upgrade.

**Progression:** dash does not appear automatically before the leg upgrade in this entry. Make CC Penguin's leg capsule unmissable on its normal route; the other first-choice stages remain completable before acquisition. Boss clears cause at least three authored environment changes in other stages, opening alternate routes or changing hazards.

**Bosses/secrets:** intro rival VILE FORMS, eight guardians, fortress rematches/rival, and a multi-phase Signa finale. Four capsules and hidden advanced attack have valid access conditions. Preserve `xsuit`/`zero` cosmetics.

**Acceptance:** each first choice works without the dash boots; upgrades survive death; charge-tier collision/damage is checked; stage changes persist; no unexplained automatic dash/capsule bypass in tests.

### 18. MEGA CARL X2 — `mx2` — new

**Campaign:** intro, eight selectable bosses, optional three hunter battles tied to stage availability, then five fortress stages. Optional hunter encounters recover ZERO CARL parts and alter the late encounter/ending.

| Boss | Stage/weapon identity |
|---|---|
| WIRE SPONGE | Weather tower, rain/electrical timing; tether weapon |
| WHEEL CLERK | Moving highway, wheel crushers; rolling blade |
| BUBBLE BUDGET | Submerged finance plant; bubble stream |
| FLAME STAGGER | Vertical furnace chase; charged flame rush |
| MORPH MOTHS | Recycling plant and evolving enemy; dust/silk shot |
| MAGNA CENTIPEDE | Alarm-driven warehouse; magnetic tail projectile |
| CRYSTAL STALL | Crystal caves and slowed machinery; crystal/time field |
| OVERDRIVE REPORT | Desert bikes and long momentum jumps; sonic slice |

**Required play:** dash available from the start, earned air dash, double-charge arm behavior, four armor upgrades, eight hearts, four tanks, ride bikes and stage-specific obstacles. Hunters have different machine/arena/flying combat patterns and save their rewards independently.

**Endings/rewards:** collecting all three parts changes the ZERO CARL confrontation and finale; missing them still gives a valid campaign and complete normal ending. Hidden AIR DASH and clear REBUILT ZERO outfits.

**Acceptance:** hunter appearances have documented deterministic rules; missed optional encounters never prevent normal clear; each parts combination restores correctly; air dash is unavailable before its upgrade; time/crystal state resets after boss/room exit.

### 19. MEGA CARL X3 — `mx3` — new

**Campaign:** intro, eight selectable bosses, optional rival/interceptor routes, four Doppler/Signa fortress stages. Rival outcomes affect later obstacles and final support.

| Boss | Stage/weapon identity |
|---|---|
| BLIZZARD BUFFALO | Frozen loading yards; frost shield |
| TOXIC STOCK | Flooded chemical plant; acid burst |
| TUNNEL RHINO | Drilling shafts; tunneling projectile |
| VOLT CATFISH | Power station and charge lifts; electric field |
| CRUSH CRAWFISH | Heavy ship machinery; close-range claw wave |
| NEON TIGER | Jungle security lights; splitting light shot |
| GRAVITY BEETLE | Cargo airport and gravity pockets; gravity well |
| BLAST HORNET | Insect factory and aerial lanes; seeking swarm |

**Required play:** advanced armor/air-dash directions, eight hearts/four tanks, ride-armor variants with real traversal uses, optional chips, and limited playable ZERO CARL support following documented source-like restrictions. Do not promise a second full campaign and implement a cosmetic swap.

**Bosses/secrets:** two interceptors and VILE FORMS optional fights with explicit consequences, eight main guardians, rematches and escalating final Signa phases. Secret gold armor is conditionally awarded, never overwrites or invalidates a normal upgrade set.

**Ending/rewards:** support/rival-state ending variants. Hidden RIDE ARMOR and clear GOLD X outfits.

**Acceptance:** each armor vehicle has valid enter/exit positions; optional rival outcomes do not soft-lock later rooms; temporary Zero play returns to X correctly; gold/chip eligibility cannot be accidentally reset or granted twice.

## 8. Carlvania cartridges

### Shared whip-family work

Implement a real whip with startup, reach, recovery and upgrade states; subweapons with distinct arcs/costs; candles and breakable walls; stairs/ladder handling; knockback/invulnerability; appropriate health and checkpoint recovery. The classic entry has committed jumps; later entries use their own air-control rules.

C must use the subweapon instead of the base lighter. Currency for subweapons must be distinguishable from actual health. Multi-shot upgrades and stage drops need clear persistence rules. Every gate requiring a subweapon has a guaranteed source or an alternate valid solution.

### 20. CARLVANIA — `vania` — expand existing

**Campaign:** six blocks, three substantial sections per block: entrance/banquet hall, ruined chapel, outer walls/towers, underground laboratory, clock tower, and the final keep. Eighteen sections with checkpoints inside long sequences.

**Required play:** committed jump arcs, whip timing/upgrades, stairs, axe/cross/holy-water/dagger/stopwatch analogues, subweapon ammunition, double/triple shot, moving platforms, wall food and deliberate enemy combinations. The whip uses the bong's silhouette if desired but acts as a whip, not a boomerang.

**Bosses:** giant bat auditor, Medusa HR, dual mummy clerks, hulking filing monster with flea assistant, DEATH BENEFITS, then two-phase Count Dracuboss. Expand the current Count rather than duplicating him for all six blocks.

**Ending/rewards:** the castle falls while the lease survives. Preserve `whip`/`alucarl` outfits. A harder replay increases encounter pressure; ordinary completion does not depend on replay.

**Acceptance:** stairs do not snag the player; whip startup and range matter; subweapon currency is not health; knockback cannot leave Carl in permanent collision; every boss is beatable with a normal loadout.

### 21. CARLVANIA II: CARL'S QUEST — `vania2` — new

**Campaign:** five towns, five mansions, twelve connecting sectors, and final castle. Towns: Noticeville, Quieton, Ledger Bay, Grave Junction and Lateborough. Outdoor sectors include forest, cemetery, marsh, cliffs, lake and ferry crossing. Maintain a connected map, not a stage-selector imitation.

**Required play:** day/night cycle with changed enemies/town access, NPC clues, purchases, whip progression, crystal/item gates, ferryman travel and five cursed contract fragments. Clues remain short but are useful: deliberate obscurity never requires an unexplained wait/kneel action with no environmental hint.

**Bosses/secrets:** DEATH BENEFITS, CARMILLA ACCOUNTS and the restored Count as major battles; mansions also contain traps, exploration and guardians. Different time/completion outcomes produce three ending variants. Time spent paused does not punish the player.

**Ending/rewards:** Carl assembles a body of paperwork and is held responsible for it. Hidden NIGHT WALKER and clear CURSE HOLDER outfits. Full completion covers fragments, upgrades and optional secrets rather than the fastest ending alone.

**Acceptance:** the cycle survives save/load; night cannot indefinitely trap Carl behind a town door; every required purchase has repeatable currency sources; clue/item gates can be solved from game information; all endings are reachable.

### 22. CARLVANIA III: DRACUBOSS'S CURSE — `vania3` — new

**Campaign:** fifteen unique stages in a branching route graph: village, clock tower, forest fork, marsh boat, haunted causeway, mountain cliffs, chapel, underground stream, drowned temple, tower ruins, castle approach, dungeon, gears, throne ascent and final keep. A normal route visits roughly nine to eleven; completion requires the alternatives too.

**Required play:** classic whip hero plus one active recruited companion. Remix roles: wall-climbing Pee Kid, spell-casting Linda, bat-form Spooky Ghost. Switching changes movement/combat and consumes the appropriate resources. No companion is globally compulsory; every route's gate must reflect who could actually be recruited before it.

**Bosses/secrets:** recruit encounters, stage bosses using environmental tactics, a split-body guardian, twin serpents, Death and a multi-phase Count. Branch choices create genuine different sequences and short companion endings.

**Ending/rewards:** Carl can return with help, but cannot explain why he invited them. Hidden COMPANION CLOAK and clear CURSE BREAKER outfits.

**Acceptance:** test the route/companion matrix; transformations cannot trap the player inside geometry; branch saves resume the chosen path; each legal party can finish its available route; no optional recruit is silently required for normal clear.

### 23. SUPER CARLVANIA IV — `vania4` — new

**Campaign:** eleven multi-section stages: grounds, woods, river/caves, rotating dungeon, castle entry, chandelier hall, library, treasure vault, clock tower, staircase gauntlet and final keep.

**Required play:** eight-direction whip, held limp-whip defense, marked swing hooks, stronger air control, moving architecture, rotating-room presentation and scaling/zoom effects using the existing renderer. Rotation changes a readable traversal setup; never apply an expensive whole-frame distortion in every ordinary room.

**Bosses/secrets:** skeletal horseman, water creature, rotating guardian, dancer pair, stone golem, armored knight, Death and Count, with additional stage guardians to cover the route. Whip use should solve more than horizontal combat.

**Ending/rewards:** the castle has renovated around Carl's complaints. Hidden SWING COAT and clear EIGHT DIRECTIONS outfits. Secret rooms and a second difficulty route contribute replay value.

**Acceptance:** all eight aim directions hit correctly; hooks attach/release without stale rope state; rotation transitions never lose the player/checkpoint; aiming does not also trigger the base hookshot.

### 24. CARLVANIA: RONDO OF BUX — `vrondo` — new

**Campaign:** carriage prologue, eight main stages and four alternate stages. Main route: burning town, grave road, chapel, docks, clock machinery, ghost ship, keep and final confrontation. Alternate passages are full courses tied to hidden doors/rescues rather than short bonus closets.

**Required play:** Richter-like Carl with backflip and item-crash attacks; unlock a contrasting Pee-Wee Kid role using animal/projectile-style attacks and different jump handling. Four rescue events open optional routes and story payoffs. Each prisoner can be found without random drops.

**Bosses/secrets:** distinct road/castle bosses, rival duel, Death, and Count's multi-phase finale. Item crashes consume resources and cannot be spammed infinitely. Alternate character gets its own brief ending treatment.

**Ending/rewards:** the rescue party submits the bill to the vampire. Hidden RONDO COAT and clear RESCUE CAST outfits. Track all rescue IDs and alternate exits.

**Acceptance:** both characters can clear the campaign; a rescue remains saved when Carl dies later in the stage; alternate routes reach the right rejoin; item-crash depletion cannot break boss victory or pause controls.

### 25. CARLVANIA: SYMPHONY OF THE MALL — `vsymph` — new

**Campaign:** a connected first castle with twelve sectors, then twelve transformed sectors unlocked by uncovering the false ending. Sector identities: entrance, marble gallery, laboratory, library, chapel, clock tower, outer wall, underground waterway, catacombs, arena, quarters and inverted administration. Target at least 120 meaningful rooms across both halves and 24 distinct bosses/minibosses. Small transition closets do not count toward this minimum.

**Required play:** Alucarl character role, equipment/inventory with actual stat/attack differences, experience growth, relic-gated double jump and bat/mist/wolf forms, map discovery, save rooms, warps, shop, familiars and readable ability gates. All of this is remix-only; Alucarl is not Carl's father or a claim about Carl's ancestry.

**Second half:** transformed sectors need authored routes, hazards, enemies and ability challenges. Reusing a room outline is fine; flipping the same image and duplicating enemies is insufficient. Maintain a genuine false-ending branch and a recoverable continuation into the second half.

**Bosses/secrets:** twenty-four encounters including armored guardians, clone role, giant corpse/filing monster, Death, mistaken director, and final Count/contract entity. Hidden weapon techniques and equipment rewards have useful bounded effects. Spell inputs are optional; main completion cannot require undocumented fighting-game commands.

**Ending/rewards:** false clear, normal resolution and full-castle conclusion. Hidden LIBRARIAN and clear NIGHT SYMPHONY outfits. Completion uses a map/secret ledger with a stated maximum, never an accidental >100% bug.

**Acceptance:** ability-gate reachability audit; acquired relics persist; no consumable is the sole permanent access key; transformed castle is navigable; false ending does not erase the save; every required boss and map room can be reached in normal play.

## 9. Carlby cartridges

### Shared round-family work

Implement mouth state, inhale range/line of sight, swallowed objects, spat stars, flight, exhale and damage. Copy-enabled games also need ability acquisition, loss/drop/recovery, attack poses and puzzles that genuinely use abilities. Original Dream Desk does not receive copied powers simply because later entries have them.

Bosses create stars or other guaranteed attack opportunities. No fight should require a random enemy spawn or an ability lost before the arena. Floating must not bypass every puzzle: use wind, narrow passages, water, switches and deliberate flight ceilings. Make hazards readable instead of covering every upper route with invisible collision.

Partners/helpers use bounded AI, return after getting lost, and cannot hold a required exit open forever. Keep their state separate from outfits. Every full-completion collectible has an authored acquisition method and a replay path.

### 26. CARLBY'S DREAM DESK — `kirby` — expand existing

**Campaign:** preserve Green Greens, Castle Lololol, Float Islands, Bubbly Clouds and Mt. Dededue. Expand the first four into at least six meaningful rooms each, with varied doors/vertical sections and a guardian. Mt. Dededue is a boss-revisit structure with new approaches and a real final fight, not a short flat floor. Five full areas can satisfy this short source without adding fake worlds.

**Required play:** inhale, hold enemies/objects in the mouth, spit stars, swallow for disposal, puff/float, exhale attacks, health pickups and temporary spicy/air projectile powerups. **No permanent copy abilities in the normal first game.** Distinguish inhale from exhale and the ordinary bong shot.

**Bosses:** tree accountant, pushing-block duo, cloud guardian, aerial cannon, and King Dededue with vacuum/jump/hammer phases. Stars generated by boss attacks make each fight possible without a held enemy.

**Extra Game:** unlock an actual harder campaign with altered enemy/hazard placement and stronger boss patterns; not only double HP. Standard clear stays available without it.

**Ending/rewards:** the deadline returns to its owner. Preserve `pink`/`kingcarl`. Extra Game and all area secrets form full completion.

**Acceptance:** inhale cannot pass through a wall; swallowed enemies cannot be spit again; held/spit stars and flight interact correctly; every boss is beatable empty-mouthed; normal and Extra progress remain separate.

### 27. CARLBY'S ADVENTURE — `kadventure` — new

**Campaign:** seven regions with five main courses each: Vegetable Valley, Ice Cream Intake, Butter Building, Grape Garden, Yogurt Yard, Orange Ocean and Rainbow Resort. Thirty-five multi-room courses plus regional bosses and final Star Stapler sequence. Region hubs offer museums, arenas and small bonus games outside the course count.

**Required play:** twenty ordinary copy behaviors: Fire, Ice, Freeze, Spark, Beam, Parasol, Cutter, Sword, Stone, Burning, Laser, Wheel, Hi Jump, Tornado, Needle, Backdrop, Throw, UFO, Hammer and Ball. Four limited/special states: Sleep, Mic, Crash and Light. Give each a real effect; local parody names are fine if help makes function clear.

**Puzzles:** burn/ice blocks, reflective laser surfaces, hammer stakes, limited light rooms, carried/throwable enemies, water routes and speed-wheel passages. UFO has bounded acquisition/persistence following the stated source comparison. Hidden switches unlock hub features and completion.

**Bosses/secrets:** regional guardians, mini-boss copy sources, Meta Knight-like META MANAGER duels, Dededue confrontation and final airborne/ground nightmare. A true ending sequence is playable, not just another text card.

**Ending/rewards:** Carl returns the stapler that keeps the night shift dreaming. Hidden COPY CAP and clear STAR STAPLER outfits. Full completion includes region switches and the secret final outcome.

**Acceptance:** all 24 stated abilities/states are implemented and obtainable; losing an ability cannot trap a required route; a late-game no-copy room remains completable; hub unlocks/ending flags survive reload.

### 28. CARLBY'S DREAM DESK 2 — `kdream2` — new

**Campaign:** seven regions of four courses: Grass Lot, Big Forest, Ripple Field, Iceberg Storage, Red Canyon, Cloud Park and Dark Castle. Twenty-eight courses, seven bosses and seven rainbow receipts.

**Required play:** seven core powers and three partners: grounded hamster intern, owl mailroom helper and fish temp. Partners change locomotion and combine with powers into **21 mechanically useful combinations**. Ground partner resists slipping and interacts with walls; owl manages aerial/wind sections; fish changes underwater actions. These are game mascots, not new facts about the stream cast.

**Secrets:** each region hides a receipt behind a specific ability/partner combination with a fair clue and replay access. Required partners/power sources must be available on the approach or through a valid backtrack. Ordinary completion works without all receipts.

**Bosses/endings:** seven guardians, then Dededue and an all-receipt DARK AUDIT confrontation. Normal and true ending paths remain distinct. Hidden HAMSTER HOOD and clear RAINBOW RECEIPT outfits.

**Acceptance:** all 21 combinations are real rather than color changes; partners never disappear while holding a permanent key; every receipt remains collectible after the boss; all-receipt reload selects the correct finale.

### 29. CARLBY SUPER STAR — `kstar` — new collection within a cart

**Campaign:** six substantial modes, an arena and two small skill games. Build a mode menu with independent saves/unlocks, not one linear 30-stage list.

| Mode | Required scope and distinct play |
|---|---|
| SPRING BREAK | Four-area compact introduction with copy abilities and bosses |
| DYNA BRIEF | Four substantial courses, giant bird boss and two hidden training rooms |
| GOURMET DEADLINE | Three actual timed food-collection race courses; score and speed both matter |
| THE GREAT DESK OFFENSIVE | Four connected exploration regions, at least 40 meaningful rooms, 60 unique treasures and an escape |
| REVENGE OF META MANAGER | Seven timed ship sections, machinery bosses, rival duel and vehicle escape |
| MILKY WAY REQUESTS | Seven authored planets, permanent ability pedestals, comet machine and wish-granter finale |
| THE ARENA | All eligible major bosses in a checked order/pool, limited recovery and saved best result |
| MEGATON MEMO / SAMURAI CARL | One timing/strength game and one reaction duel with real score records |

**Required play:** richer movesets for at least twelve copied abilities; attack variants keyed by direction/run/air input; an AI helper created from an ability and recoverable when separated. Helpers affect combat/puzzles but no simultaneous multiplayer networking is required. Milky Way's permanent ability collection differs from ordinary inhale-copy rules.

**Treasures:** sixty authored locations, unique IDs, short item jokes and meaningful puzzle/traversal gates. No random collectible scatter. The mode can be escaped before all treasures; later replay/continue can finish the set.

**Endings/rewards:** each substantial mode has a finish; suite normal clear requires all six, while arena/treasures/abilities/skill records are full completion. Hidden HELPER VEST and clear SUPER STAR outfits.

**Acceptance:** quitting one mode never resets another; all 60 treasures are reachable; timed modes pause safely; no helper is a permanent soft-lock point; permanent planet abilities reload correctly; arena defeat/retry cannot corrupt mode progress.

### 30. CARLBY'S DREAM DESK 3 — `kdream3` — new

**Campaign:** Grass Landlord, Ripple Intake, Sand Canon, Cloudy Park and Iceberg Audit: six courses each, five bosses, and true finale. Thirty courses each have a distinct optional favor; normal route does not require all favors.

**Required play:** soft illustrated/chalk aesthetic, eight core powers, six partner mascots and a simple goo helper. Eight powers × six partners means **48 purposeful combinations**, supported by a checked action table. Reuse the combination structure from Dream Desk 2 while adding actual differences in range, mobility, trajectory, terrain effects or utility.

**Favors:** thirty authored objectives, one per course: preserve flowers, escort a passenger, match a remembered pattern, recover an item, complete a partner challenge, or help an NPC with a specific ability. Each has a clear visual cue, short hint and permanent success mark. Do not repeat the same fetch objective thirty times.

**Bosses/endings:** five region guardians, Dededue-related normal conclusion and all-favor DARK MATTER OF POLICY/zero-like finale. The heart-star equivalent is awarded once per favor. Ordinary clear is meaningful even with missing favors.

**Ending/rewards:** Carl fixes everyone else's work and is asked to stay. Hidden CRAYON CARL and clear HEART STAR outfits.

**Acceptance:** all 48 combinations match their stated effect; every favor is obtainable from normal replay; failures can be retried without restarting the whole campaign; 30/30 unlocks the true finale exactly once; normal clear is preserved after an unsuccessful final attempt.

## 10. Content, art, music and voice standards

### Stage design sheet, required before building each campaign

Keep a compact manifest per cartridge in the design notes. Each stage/room entry includes:

| Field | Requirement |
|---|---|
| Stable ID | Unique, persisted safely, never inferred from registration position |
| Region/order | World/zone/branch/room and legitimate route connections |
| Introduced mechanic | One clear idea; avoid introducing several unfamiliar hazards at once |
| Escalation | How the middle combines that idea with known mechanics |
| Finish | Goal/boss/room exit and the exact progress it awards |
| Checkpoints | Safe location and retained/lost resource policy |
| Secrets | IDs, hint, required ability, reward and replay access |
| Art/music | Own visual identity and appropriate track |
| Validation | Main path, optional paths, boss, death/reload and screenshot coverage |

A typical substantial action course has an introduction, escalation and finish over multiple screens. Some should be vertical, some have alternate routes, and some have a clear set piece. Do not achieve a stage count by splitting a single corridor into many loading cards. Course length follows gameplay, not a universal tile-width minimum.

For each major region introduce at least two enemy behaviors or meaningful existing behavior combinations. Across a campaign, use several enemy roles: walking pressure, armor, projectile timing, aerial threats, traps and terrain interaction. A roster made entirely of the same walking enemy in different colors fails the identity check.

### Art

- Keep Carl's head, green/teal skin, large eyes, backward cap and recognizable proportions. Costumes adapt him, not replace him with an unrelated tall hero.
- Use root reference art for recurring cast; do not invent a new face from memory.
- Keep 320×224 and crisp pixel scaling. Handheld-inspired carts can use a smaller centered play area with intentional borders and their own shade palette.
- Use existing `spr`, `pal`/`pal0`, palette tables and drawing helpers. Do not add an asset pipeline/dependency for a few sprite variants.
- Remember palette indexing: `pal()` starts colors at 1; 0 is transparent. Bonus palettes put the outline at index 15. Check every new frame on a sprite sheet.
- Supply player action frames for every new visible mechanic: whip aim, inhale/mouth, sword/hammer/copy moves, slide, flight, character partner actions and vehicle entry.
- Region backdrops, terrain silhouettes and hazard shapes differ. Palette variation alone is insufficient for a new region.
- Test long names/HUD labels against the font. Existing bracket glyphs look like solid blocks; do not casually use unsupported punctuation in UI.
- Do not use fullscreen alpha fills that hit the slow engine path; reuse local `tint()` and existing efficient effects.

### Music

Use existing FM tools and bonus-track conventions. Write original tracks in the source's style; do not add ripped soundtracks or pretend one new tempo is a new composition.

Minimum identity coverage: a title/selection cue, distinct main-region tracks, at least one boss/major encounter cue and clear/ending cues. Large campaigns need several distinct region pieces; small handheld games can reuse their limited soundtrack deliberately. Acts in the same zone may use related arrangements. CD time states have related but audibly different arrangements; Super Star modes have their own identities.

Use `tools/musiclint.js c2x [track]` to detect drift and accidental clashes. The lint is diagnostic, not an automatic ban on intentional dissonance. Listen to new tracks in-browser because headless harnesses do not verify sound quality, audio unlock, or clipping.

### Writing and canon

- Carl reacts defensively, overexplains in miniature, recruits chat and still cares about people. Keep quips specific to what just happened.
- Deadpan corporate/fake-release humor is already the setting. Everyone takes the absurd situation seriously.
- Keep text short and skippable, with no cutscene hiding an instruction needed for survival.
- New content belongs to EXTREME remix continuity. It must not resolve Carl's parents, make Old Face his father, or rewrite the other games' events.
- TP remains outside shared story lore; do not recruit him as a normal in-world character.
- DYSLEXIO's current joke is the supremacy speech and word arrangements, not misspellings or mocking reading difficulty. Follow the later HANDOFF correction rather than its earlier summary.
- Outfits referencing transformations are cosmetics except when the campaign's own rules earn that transformation.
- Each campaign ending has an actual visual/gameplay payoff and a short joke. Do not end every one with the same 'another meeting' card.
- Keep new recurring people/places in a labeled remix-lore list, not an unqualified canon bible edit.

## 11. Implementation waves and dependency order

Work sequentially unless the user separately authorizes parallel agents. The GLM agent owns the complete assignment and should leave a precise continuation ledger if a run/session ends.

| Wave | Work | Exit condition |
|---|---|---|
| 1 | Baseline/source comparison, stable catalog and stage manifests; shelf, closet, saves, transitions, split registrations | Old data loads; every existing cart still starts/exits; 30-slot navigation works; independent `hc3`/`son3` identities established |
| 2 | Full `hc3` and full `son3`; speed terrain, shields, character routes and special stages | Standalone and combined campaigns both finish with the correct routes/endings; no cross-save or accidental shared abilities |
| 3 | Expand `son1`, `son2`, add `soncd` | Five complete speed carts, all special-stage return/collectible paths tested |
| 4 | Expand `smb`, `smw`; add `smb2`, `smb3`, `sml`, `sml2`, `smw2` | Seven complete plumber carts; all maps/secret exits/vehicles and full-completion counts checked |
| 5 | Expand `mega`, `mx`; add `mega2`, `mega3`, `mega4`, `mx2`, `mx3` | Seven robot carts; every boss selectable first where intended; complete weapons/upgrades/fortresses |
| 6 | Expand `vania`; add `vania2`, `vania3`, `vania4`, `vrondo`, `vsymph` | Six complete whip carts; branches, clues and both castle halves verified |
| 7 | Expand `kirby`; add `kadventure`, `kdream2`, `kstar`, `kdream3` | Five complete Carlby carts; all copy/partner tables and true-ending collectibles reachable |
| 8 | Whole-library polish, normal/100% endings, music/visual/browser checks, base regression and final documentation | All 30 normal clears verified; completion paths evidenced; no unfinished visible cart or undocumented blocker |

Inside every wave:

1. Read all callers of the shared hook to be changed and note affected games/tools.
2. Implement one complete vertical slice: selection → play → boss/goal → save → return → continue.
3. Add the smallest useful assert/self-check for new nontrivial rules.
4. Author the campaign's remaining stage manifest, then build real content.
5. Test its main route, optional routes, failed/depleted states, death/reload and visuals.
6. Update the ledger with actual finished counts and failures. Then move on.

Do not mark a wave complete because all names appear in the shelf. During implementation, incomplete entries are hidden from the player or clearly unavailable; they must not masquerade as finished games. All thirty must be playable for final delivery.

No fixed hour estimate is supplied. The dominant cost is authored content and playtesting, not adding registry rows. Do not compress this into one token-limited pass by reducing campaigns back to samples.

## 12. Required validation

The first commands below exist now. The expanded selectors/check commands are requirements for the implementation agent to add; they are not claimed to exist in the current repository.

### 12.1 Structural checks

Implement `node tools/c2xcartcheck.js catalog` with a nonzero failure exit status. Check:

- Exactly the intended 30 unique cart IDs; all five base stages still first and unchanged in identity.
- Unique global stage IDs; each cart references only registered stages/rooms.
- Every referenced rule profile, theme, sprite, track, boss, card, outfit, room exit and item ID exists.
- Each cart has hidden/clear outfit rewards and a reachable ending; no `prize.id` dereference on a missing reward.
- Explicit normal/full completion definitions; no last-array-entry inference.
- Main and optional stage counts match the manifest, with variants/connectors counted honestly.
- Every room/map exit has a valid destination; no branch ends unintentionally.
- Browser and VM script lists agree, with no duplicate globals or double registration.
- Menu navigation selects every cart, including page boundaries and a deliberately shortened final page fixture.
- `hc3`/`son3` are independent identities with independent rule/route/ending data.

### 12.2 Save and isolation checks

Implement `node tools/c2xcartcheck.js saves` using the existing harness's fake localStorage. Fixtures include:

- Empty storage; existing base save; existing meta with old clear/outfit flags.
- Existing `son3` clear with `knux`/`hyper`, and a separate new `hc3` run.
- Partially complete robot loadout, map with normal/secret exits, connected castle with durable pickups, CD state, and Super Star with two modes in progress.
- Invalid JSON, unknown version, removed stage ID, wrong field types, nonfinite/out-of-range resources.
- Storage writes that throw, without deleting the previous valid data or reporting success.

Assertions: boot works; old unlocks remain; main save is unchanged by cart play; each run can save/reload/restart without cross-writing; exit/currency/item rewards are idempotent; death/quit/normal clear/full clear leave clean main-game state; no test `cartFrom` leakage.

### 12.3 Mechanics checks

Implement `node tools/c2xcartcheck.js mechanics [family]` with focused scenarios, not tests that simply repeat implementation expressions. Required evidence includes:

| Family | Scenarios |
|---|---|
| Shared | Moving-platform rider, one-way landing, high-speed wall collision, checkpoint cleanup, variable-height boss arena, quit promise resolution |
| Plumber | Growth under ceiling, shell chain, actual warp, cape takeoff/recovery, keyhole persistence, held key recovery, egg ricochet and score idempotence |
| Hedge | Slope/roll momentum, ring scatter, zero-ring damage, shield action, drowning/bubble immunity, character-only moves, special-stage return, Super/Hyper drain, time-state safe spawn |
| Mega | Ammo exhaustion/refill, weakness damage, armor gate, first-choice stage, slide collision, charge cancellation, tank fill/use, rival branch and capsule persistence |
| Vania | Whip startup/range, stairs, subweapon cost, committed versus steerable jumps, transformation exit, day/night gate, companion branch, false-ending recovery |
| Carlby | Inhale obstruction, mouth disposal/spit, guaranteed boss stars, copy drop/recovery, every partner combination's stated effect, favor/treasure persistence, timed mode pause |

A mechanics table is not proof by itself. Test actual input/state transitions and inspect representative drawn frames.

### 12.4 Reachability and playthroughs

Existing commands:

```powershell
node tools/c2xflow.js 3000
node tools/c2xreach.js 0 1 2 3 4
node tools/c2xplay.js 0 400000
node tools/musiclint.js c2x
```

Extend reachability/shot tools with stable cart/stage selectors while keeping positional calls compatible. Required new form: `node tools/c2xreach.js --cart hc3` and equivalent cart filtering. Current index-based defaults will traverse the whole enlarged library, so do not accidentally run an unbounded enormous check when intending one changed campaign.

The planner must snapshot all state that affects a path: upgrades, character, room gates, time phase, moving-platform position and appearing-block clock. Add macros for the actual input actions. Connected routes and puzzles need authored scripted checks when a generic physical BFS cannot understand them. Do not teleport across a puzzle and report it reachable.

Extend the play bot with **`ASSIST=0`** to disable its current invulnerability fallback, and documented character/mode/route selectors for the new campaigns. Example commands after those extensions exist:

```powershell
$env:CART = 'hc3'
$env:ASSIST = '0'
node tools/c2xplay.js 0 200000
$env:CART = 'son3'
$env:CHAR = 'knux'
node tools/c2xplay.js 0 300000
Remove-Item Env:CART, Env:ASSIST, Env:CHAR -ErrorAction SilentlyContinue
```

Frame caps are starting budgets, not a license to skip late content. Tune/report them for longer campaigns. All 30 carts need an ordinary clear without hidden bot invulnerability. In-game documented focus-group difficulty relief may remain, but report where it was used. Separately test every boss at normal strength in a small encounter scenario and play representative difficult fights manually.

Full-completion checks must cover all secret exits/emeralds/parts/treasures/favors and legitimate alternate routes. Use deterministic scripted routes for these instead of expecting one generic bot to discover everything.

### 12.5 Visual/browser/audio checks

- Existing screenshots use `node tools/c2xshot.js <level> <tileX|-> <frames> [inputs] [prefix]`, plus its documented environment setup. Add stable stage selection for the enlarged roster.
- Capture and inspect every new region's opening/middle/finish, every new boss phase, every special-mode scene and representative secrets.
- Inspect all shelf pages, first/last outfit pages, title/controls/pause, long labels, game-over/continue, save failure, normal ending and full ending.
- Sprite-sheet checks cover new action frames, palettes, flip direction and character outfits.
- Bots can pass without drawing. Draw-frame exceptions, bad camera framing, invisible platforms and UI clipping must be caught by visual inspection.
- Run in a real browser from both local `index.html` and the project's local HTTP server. Check keyboard edges/held buttons, fullscreen scaling, focus loss, audio unlock, save persistence after refresh and transitions after pause/quit.
- Listen to new tracks. Check for looping drift, clipping, silent sound channels and awkward state changes.
- Keep browser frame work bounded: draw visible tiles/entities only where supported; avoid allocating all possible outfit frames every tick; special effects must not slow normal play.

Do not claim browser/audio verification from the headless harness. If a browser is unavailable, record that limitation explicitly and leave the relevant verification incomplete.

### 12.6 Base-game regression

After shared physics/control changes, verify all five base levels, rope/hookshot/snorkel/lighter/TL;DR behavior, original bosses, title/closet, continue/new game, Linda rescue and credits. Bonus-only health/weapons/input must not leak into base play. Preserve other games' files; run additional sibling checks only if a shared dependency actually changed.

## 13. Delivery, continuation ledger and stop conditions

For every completed cart report:

| Field | Evidence to record |
|---|---|
| Content | Actual stages/rooms/routes/bosses/secret counts versus target |
| Identity | Signature mechanics implemented and deliberate source differences |
| Progress | Normal clear, full-completion conditions, save/checkpoint behavior |
| Files | All touched source/test/data files and integration changes |
| Validation | Commands, exit status/results, route/character coverage and screenshots actually inspected |
| Assistance | Bot assist, documented difficulty relief, scripted shortcuts or untested fights |
| Remaining | Concrete unfinished behavior, reproduction steps and next action |

Maintain a short continuation ledger at the end of this file or in `C2X_BONUS_CARTS_STATUS.md` if this document would become unwieldy. Each cart has NOT STARTED / IN PROGRESS / IMPLEMENTED / VERIFIED. VERIFIED requires its acceptance checks; a shelf entry is not IMPLEMENTED. Record the current wave, the next exact task, pending failures and any newly introduced save schema.

If a session ends midway, preserve playable work and report exactly what remains. Never replace the planned scope with a broad claim that the library is complete. Do not delete hard unfinished content just to make a test green.

Final completion means:

- Thirty playable cartridges with complete normal campaigns and the specified signature systems.
- Standalone Hedgecarl 3 and full Carl 3 & Knucklehead are different games with independent progression/endings.
- Every existing cart is expanded, including the shorter Dream Desk's full rooms/Extra Game.
- Every required optional/full-completion path has reachability and state-persistence evidence.
- Existing main-game saves/outfits still work and new campaign saves behave honestly.
- Shelf/closet/HUD/text fit; local browser/audio checks are recorded accurately.
- No unfinished visible entries, unhandled promise transitions, broken reward references or undocumented game-blocking failures.
- README/HANDOFF match the implemented roster and provide the final test/controls/save notes.

## 14. Official reference anchors

These publisher references establish the relevant series and major mechanics. They are not an exhaustive stage-by-stage design guide. Counts above are the proposed adaptation targets; verify finer details and document differences while implementing.

- [Nintendo's Super Mario All-Stars manual](https://csassets.nintendo.com/noaext/image/private/t_KA_PDF/manual-wii_supermarioallstars?_a=BATCtdAA0): distinguishes the Western SMB2 controls from the other plumber games, describes SMB3 map/items, and covers power-state/stage/save behavior.
- [Nintendo's Super Mario World / Super Mario Advance 2 manual](https://www.nintendo.com/eu/media/downloads/games_8/emanuals/game_boy_advance_8/Manual_GameBoyAdvance_SuperMarioWorldSuperMarioAdvance2_EN_DE_FR_ES_IT.pdf): reference for cape, Dino/Yoshi, course-map and exit behavior. Treat port additions separately from the original.
- [Nintendo's Super Mario Land 2 page](https://www.nintendo.com/en-gb/Games/Game-Boy/Super-Mario-Land-2-6-Golden-Coins--275891.html): official entry reference for the six-coin campaign.
- [SEGA's Sonic Origins game descriptions](https://asia.sega.com/SonicOrigins/en/about/): CD time travel, Sonic 2's partner/special-stage identity, and the two-part origins of the combined Sonic 3 & Knuckles campaign.
- [SEGA's Sonic Origins Plus manual](https://manuals.sega.com/origins/en/index.html): character/mode and save behavior in the modern collection. Do not import Anniversary-only conveniences into an original-style campaign unnoticed.
- [Capcom's Mega Man Legacy Collection page](https://megaman.capcom.com/mmlc.html): anchors the classic series entries represented by Mega Carl 1–4.
- [Capcom's Mega Man X Legacy Collection page](https://megaman.capcom.com/mmxlc.html): anchors the distinct X series represented by X1–X3.
- [Konami's Castlevania collection announcement](https://www.konami.com/games/ca/en/topics/1254/): official distinction between original, Simon's Quest, Dracula's Curse and Super IV.
- [Konami's Simon's Quest history page](https://www.konami.com/games/castlevania/us/en-us/page/history_1987_fcd): five-fragment curse structure.
- [Konami's Super Castlevania IV history page](https://www.konami.com/games/castlevania/eu/en/page/history_1991_sfc): eleven-level campaign, rotating dungeon, whip/grappling identity and password recovery.
- [Konami's Symphony of the Night history page](https://www.konami.com/games/castlevania/us/en-us/page/history_1997_ps): official entry reference for the exploration/RPG departure from stage-based predecessors.
- [Nintendo's Kirby's Dream Collection manual](https://csassets.nintendo.com/noaext/image/private/t_KA_PDF/Wii_Kirby_Dream_Collection?_a=DATC1RAAZAA0): distinguishes Dream Land, Adventure, Dream Land 2, Super Star and Dream Land 3. Consult original-game electronic manuals for precise control/ability differences.

## 15. Ready-to-paste GLM handoff

> Implement the complete expansion in `C2X_BONUS_CARTS_GLM_PLAN.md`. Read the project handoff, relevant character bibles and actual `c2x/` code first. The assignment is 30 substantial bonus cartridges across the existing five parody series, including an independent standalone `hc3` Hedgecarl 3 and the full `son3` Carl 3 & Knucklehead lock-on campaign. Preserve unrelated working-tree changes and all existing saves/outfits. Follow the numbered waves, finish and verify one complete vertical slice before multiplying content, and update the continuation ledger with actual status and test evidence. Reuse the existing engine/tables; do not add dependencies or generic frameworks. Do not substitute renamed five-stage demos for full campaigns. Do not claim bot-assisted, headless or unchecked browser work as fully verified. No commits, pushes or publication. Continue through the agreed scope, and if a session ends, leave the exact next task and remaining failures so work can resume without losing context.

## Planning verification record

- Read the current cartridge runner, mechanics hooks, save/menu/closet code, explicit browser script order, boss arena behavior and headless/tool limitations.
- Loaded `tools/c2xvm.js` for a read-only inventory: 9 carts, 45 bonus stages, 5 base stages, 25 outfits.
- Confirmed the user wants standalone Hedgecarl 3 plus the full lock-on campaign.
- Created this plan only. No game implementation, playthrough, real-browser or audio verification was performed for this planning task.
- Document consistency check passed: 30 unique catalog IDs and 30 matching campaign specifications; all nine existing IDs preserved, with standalone `hc3` added.

## Implementation status

Progress is tracked in `C2X_BONUS_CARTS_STATUS.md` (the continuation ledger). Wave 1 (catalog, paged shelf, cart saves, family split, closet, checks) completed 2026-10-10 and is verified headless; the real-browser pass is still owed. Next: Wave 2.
