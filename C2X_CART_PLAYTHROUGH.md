# Sequential cart playtest — 2026-10-13–14

Request: play the available carts one at a time and repair strange enemy placements, unreachable objects, and broken routes.

All 16 currently playable carts have reached their endings in this review, one cart at a time. Controller runs use the actual game loop with enemies and normal damage (`ASSIST=0`). Placement inspection and movement-only route checks are separate evidence; a successful flood inspection does not prove a physical jump is possible. Direct stage entries are diagnostic restarts, not a claim of an uninterrupted campaign clear.

| Cart | Current result |
| --- | --- |
| Super Carl Bros. | Fresh full 32-course campaign replay PASS after the shared fixes; nine deaths. |
| Super Carl Bros. 2 | All 20 courses played across diagnostic restarts; ending reached. Repairs below. |
| Super Carl Bros. 3 | All 65 main courses played; final castle repair replay reaches the ending. |
| Super Carl Land | Full 12-course campaign replay reaches the ending, including both vehicles; one death. |
| Super Carl Land 2 | Full 34-stage campaign PASS, including all six secret courses; 21 deaths and no script errors. |
| Super Carl World | Full 72-course campaign PASS; seven deaths. Five unused legacy definitions inspected. |
| Super Carl World 2: Dino Island | Full 54-course campaign PASS; two deaths. All 13 boss fights also pass without difficulty reduction. |
| Carl the Hedgecarl | All 19 main courses played across restarts; ending reached. |
| Hedgecarl 2 | Full 20-course campaign PASS; one death. |
| Hedgecarl 3 | All 12 courses played across restarts; ending reached. |
| Carl 3 & Knucklehead | Both full routes PASS: Carl 23 stages/five deaths; Knucklehead 21 stages/nine deaths. |
| Hedgecarl CD | Full route and time-travel replay PASS after the lamp repair; 20 deaths, no script errors. |
| Mega Carl | All five courses played across restarts; ending PASS. |
| Mega Carl X | Full five-course prototype PASS; five deaths, no script errors. |
| Carlvania | All five courses across restarts; full-health final fight and ending PASS without deaths. |
| Carlby | Full five-course prototype PASS; five deaths, no script errors. |

The other 14 catalog entries have no playable stages. They cannot be included in a playthrough until implemented. The four Mega/X/Vania/Carlby carts are still five-stage prototypes.

## Super Carl Bros.

- Corrected four walkers whose feet were below their intended platforms (`smb21`, `smb31`).
- Registered the previously ignored `1` map marker as a visible extra-life pickup, with a guard against awarding it twice.
- Widened two platforms in the first sky bonus area. Actual jump physics reaches the extra life from the existing vine landing.
- Widened the tight treetop transitions in `smb53`. One old jump offered only two successful pixel positions for takeoff; a later gap prevented the route planner from reaching the exit.
- Added the missing last lift chain in `smb63`; the old course had a 21-cell void after the checkpoint.
- Reset the plumber clock on respawn. A timeout previously consumed all remaining lives through immediate repeat deaths.

Evidence: `tools/_cart_walk_smb.log` (first 18 course clears), `tools/_cart_walk_smb_tail.log` (next seven clears), `tools/_cart_walk_smb_finish.log` (six later clears), and `tools/_cart_walk_smb_finalcastle.log` (final castle and ending PASS). The earlier incomplete files include control failures used for diagnosis; they are not independent campaign passes. `tools/_cart_walk_smb_repaired_routes.log` proves both repaired courses; `tools/_cart_walk_smb_secrets.log` covers the sky extra life. The separate plumber mechanics checks cover timer retry, extra-life award, lifts and the axe.

Final regression: `tools/_cart_walk_smb_regression.log` clears the full campaign on the updated movement/retry code, with enemies and normal damage, nine deaths and no script errors.

## Super Carl Bros. 2

- Removed the duplicate pickup/throw handling. One A press now picks up and retains an item; the next press throws it.
- Outfit boxes without a stage override use the cart's existing hidden costume; collecting them no longer crashes or writes an undefined outfit ID.
- Corrected bonus-room pipe tops in four courses, added the missing return pipe, and repaired a reversed pipe fill.
- Replaced two unintended carnival drums in the sand bonus room with the authored stone wall.
- Put the floating mask and shell enemies onto the floor.
- Added a real key source before the first locked gate, removed the extra locked column, and supplied the floor beneath the gate.
- Moved the potion landing below the bonus-room ceiling.
- On death, restore dream-cart pickups and clear the carried object, so losing a key cannot trap the retry.
- Boss arenas now provide a visible, replenishing vegetable patch. Unusable axe markers are omitted from dream bosses that have no bridge-collapse action.
- Supplied supporting terrain beneath two exits that were placed over voids.
- Plumber jumps now clear the three- and four-tile item blocks. Other series retain their jump height.

Checks: `node tools/c2xcartcheck.js smb2` passes native input pickup/throw, regrowing vegetable supply, actual key collection and gate crossing, lost-key retry, outfit collection, and potion arrival. `tools/_cart_walk_smb2.log`, `tools/_cart_walk_smb2_tail.log`, `tools/_cart_walk_smb2_middle.log`, and `tools/_cart_walk_smb2_finish.log` cover all 20 main courses across restarts; the last reaches the ending (PASS). Twenty-one deaths in the last ten courses show this is a completion and placement check, not proof of polished difficulty. Extra characters and every optional bonus-room route are not yet fully played.

## Super Carl Bros. 3

- Closed a two-cell break in the final boss bridge, immediately before the axe landing. The repeated pit deaths exposed a copied bridge length that ended early.
- Shared outfit and jump fixes also apply to this cart.

Evidence: `tools/_cart_walk_smb3.log` clears the 64 regular courses and reaches the final keep; `tools/_cart_walk_smb3_keep.log` replays the repaired keep and reaches the ending (PASS, one death). Placement inspection covers all 65 stage definitions without remaining flags. Other character roles and all hidden rewards are not yet fully played.

## Super Carl Land

- Corrected the turtle inside the pyramid gallery and the mushroom enemy below its platform.
- Bound the two bonus-room entrances and returns to actual pipe tops; moved a cellar arrival below its ceiling.
- Replaced an ignored vine marker with a real vine block and added the missing second vine reward.
- Supplied the attic landing and the platform route to its extra life. Actual jump physics from the vine landing passes.
- Restored six bullet-desk enemies omitted by incomplete map-builder calls in the lantern course.
- Down now moves the submarine/plane downward.
- Removed the instruction card that kept covering the vehicle screen, and wait for the vehicle ending before advancing the cart.
- Losing a vehicle now uses the regular one-life retry instead of jumping immediately to Game Over with lives still available.

Checks: `node tools/c2xcartcheck.js sml` passes the real instruction-card start, vertical controls, ending handoff, bonus-route jump physics, grenade and superball mechanics. `tools/_cart_walk_sml_plane.log` clears the plane through normal controls without deaths. Full final replay: `tools/_cart_walk_sml_final.log`.

## Super Carl Land 2

- Up enters a map door; walking past it lets the player choose another zone. Added zone labels and updated the controls card.
- Kept the map available after the sixth coin. Revisited zone doors still lead to their secret courses, and the House opens at the far end of the map. Previously the last secret became inaccessible.
- Lowered the map arch coins into normal jump reach.
- Restored six missing bullet-desk placements and registered the omitted electric-enemy marker. Placed its floating enemies onto their platforms.
- Added missing steps over the mall wall and repaired jumps in the pumpkin and terminal courses.
- Replaced three vegetables that this cart could not pick up with extra-life rewards.
- Duplicate bunny rewards now provide coins instead of leaving an uncollectible bunny in the room.

Checks: native map-coin collection, walking past doors, Up selection, all-six-coin secret access, House routing, electric-enemy creation and duplicate rewards are covered by `node tools/c2xcartcheck.js sml2`. `tools/_cart_walk_sml2_final.log` clears all 34 stage definitions, including all six secrets and the House (PASS, 21 deaths, no script errors). The in-game boss easing after losses is active; this is not a claim of a deathless or expert run.

## Super Carl World

- Moved the island turtle off the gap in the third course.
- Shared pickup, retry, clock, jump and usable-axe fixes apply to the campaign.
- Corrected mechanics tests that were accidentally loading a Dino Island course when checking World.

Evidence: `tools/_cart_walk_smw.log` clears the full 72-course route (PASS, seven deaths, no script errors). Placement inspection also includes five unused legacy definitions. The individual keyhole check passes; every alternate keyhole route has not been played in this run.

## Super Carl World 2: Dino Island

- The loader now uses the actual enemy table, replacing the incomplete character list. This restores 35 authored shy enemies that were previously discarded.
- Mounted hits cost a heart as well as popping the passenger bubble. Previously the automatically returning mount granted unlimited shields and the heart meter never depleted.
- Recovery still returns the player to a valid riding state.
- Updated falling tests to compare real cape/flutter descents with normal falls, rather than accepting a negative velocity during the rising part of a jump.

Evidence: `tools/_cart_walk_smw2.log` clears all 54 courses (PASS, two deaths, no script errors). `tools/_cart_walk_dino_bosses.log` clears all 13 bosses with actual eggs and resupply, no deaths, no invulnerability override, and no difficulty reduction. Native mechanics checks verify enemy creation, mounted heart loss, recovery, and a second hit costing another heart.

## Carl the Hedgecarl

- Raised the shared special-stage portal so its full ring stands above the floor rather than sinking into the tiles.
- Added reachable rings just beyond the late Starlight checkpoint, before its spikes and moving enemy.
- Improved the test player's use of the game's existing roll attack. This is a controller change, not enemy invulnerability or an enemy nerf.

Evidence: `tools/_cart_walk_son1.log` clears the first 12 acts and diagnoses the late checkpoint; `tools/_cart_walk_son1_tail.log` clears the remaining seven courses and reaches the ending (PASS, no deaths in that segment). All 19 stage definitions have clean placement checks after the portal repair. Full emerald collection is not claimed.

## Hedgecarl 2

`tools/_cart_walk_son2.log` clears all 20 stages (PASS, one death, no script errors). Placement inspection is clean. The shared portal-height fix applies here too. Its original route differences from the prior recovery are preserved.

## Hedgecarl 3

- Kept the snowboard dismount marker separate from Land 2's electric-enemy marker, and made the dismount line visible.
- Added reachable rings after the Ice Cap dismount checkpoint.
- Moved the late Ice Cap checkpoint out of its sealed boss room and added rings before re-entry.
- Corrected the test planner's copying of the snowboard state; its previous retry controls could head backward after dismounting.

Evidence: `tools/_cart_walk_hc3.log` plays the first eight acts and diagnoses the Ice Cap retry; `tools/_cart_walk_hc3_tail.log` clears the final four acts and reaches the ending (PASS, no deaths in that segment). The air-action tests distinguish Carl's shield, Tales's flight, and Knucklehead's glide. All 12 definitions pass placement inspection. Tales's full campaign is not claimed.

## Carl 3 & Knucklehead

- Preserved its longer campaign and Knucklehead's separate finale.
- Added a reachable ring supply at its own Ice Cap checkpoint.
- Shared portal and snowboard-marker repairs apply to this cart. Its late Ice Cap checkpoint also moved out of the sealed boss room, with rings on the approach.

Evidence: `tools/_cart_walk_son3.log` clears Carl's complete 23-stage route (PASS, five deaths); `tools/_cart_walk_son3_knux.log` clears Knucklehead's complete 21-stage route (PASS, nine deaths). Both use enemies and ordinary damage. Placement inspection covers all 24 definitions. The optional all-emerald shrine and Doomsday epilogue are not claimed by these runs.

## Hedgecarl CD

- Corrected two past-era Collision Chaos drums embedded in the floor.
- Removed checkpoints inside sealed CD boss rooms. All 21 boss-era definitions now have a checkpoint before the arena and reachable rings on the approach. This repairs the retry that previously placed a ringless player directly beside the boss.
- The exposed Workbench lamp now accepts normal spin-jump contact during the sweep. Its protected phase still rejects damage. A native-input check damages it without throwing a weapon.
- Improved the test controller to wait for the grinder's descending weak spot before throwing. The full-health final fight also passes alone without deaths or difficulty reduction.

Evidence: tools/_cart_walk_soncd_lamp.log clears the updated full seven-zone route and ending, including naturally triggered time travel (33 stage IDs, PASS, 20 deaths, all in Wacky Workbench). The earlier tools/_cart_walk_soncd_complete.log includes 37 stage IDs across its different time-travel choices. This remains a difficulty-review hotspot, not a claim of polished balance. tools/_cart_walk_soncd_grinder.log independently clears the final boss at full health with no deaths. All 77 definitions pass placement inspection; every generator, good-future branch and optional special stage has not been played. Native checks cover a death at the repaired Workbench checkpoint and collecting rings on retry.

## Mega Carl

All five prototype courses were played with foes and normal damage. The first two clear in tools/_cart_walk_mega_final.log; tools/_cart_walk_mega_tail.log clears the last three and reaches the ending (PASS, six deaths in that segment). All five definitions pass placement inspection. No terrain or enemy-placement repair was required here.

The controller now includes the disappearing-block phase in its search, lights the prototypes' checkpoints through actual movement, and jumps over nearby guarded enemies. These are test-controller repairs; the blocks, spikes and enemies keep their game behavior. This five-course prototype still lacks the full robot-master selection and weapon campaign in the original brief.

## Mega Carl X

tools/_cart_walk_mx.log clears all five courses and reaches the ending with ordinary damage (PASS, five deaths, no script errors). Its tall walls, ice and timed-block sections were crossed through actual controls. All five definitions pass placement inspection. No map/enemy-placement repair was required. Full armor, weapons, selection and eight-boss scope remain outside this prototype.

## Carlvania

The first four courses clear in tools/_cart_walk_vania_final.log. tools/_cart_walk_vania_keep.log clears the full-health Count and reaches the ending (PASS, no deaths). All five definitions pass placement inspection. No map/enemy-placement repair was required.

Earlier boss failures came from test controls that stood beyond the throw's range and cut dodge jumps short. The successful replay uses the prototype's existing attacks, including its lighter, with ordinary damage and no difficulty reduction. A dedicated whip/subweapon system and the full castle campaign are still missing from this five-course prototype.

## Carlby's Dream Desk

tools/_cart_walk_kirby.log clears all five prototype courses and the ending using actual jumps/flight and the existing attacks (PASS, five deaths, no script errors). All five definitions pass placement inspection. No map/enemy-placement repair was required. Inhale/spit, room chains, revisits and Extra Game remain missing from this prototype.

## Final acceptance record

- Every playable cart has an ending-clear log; the table explicitly distinguishes full runs from diagnostic restarts. Both lock-on character routes were played. No invulnerability-assist mode was enabled in these controller runs. The game's existing difficulty reduction after boss losses remains active unless a fight explicitly reports no losses.
- tools/_cart_placements_complete.log inspects all 466 bonus definitions, including CD era variants and World's unused legacy definitions, with no remaining placement flags. Connected-space inspection is an upper bound, not a proof of every optional jump.
- tools/_cart_checks_complete.log records 668 passing shared checks covering catalog, saves, 466-stage load/update/render, movement, items, retries and time travel. tools/_cart_variety_complete.log checks reward bindings, campaign routes and distinct terrain. Only the two documented intentional terrain-reuse groups remain.
- tools/_cart_sonic_feedback_complete.log verifies the first Sonic boss can be defeated with six normal jumps, no throws, no deaths and no difficulty reduction. It also checks the second Sonic cart's 20 distinct courses and zone identities.

Not fully played: every optional reward/warp/keyhole route, every character role, all CD generator/good-future/special-stage routes, the all-emerald shrine/Doomsday campaign, and the unused World legacy courses. Four carts are still five-course prototypes; 14 catalog entries have no stages. These playtests do not complete the original 30-game production brief, replace human pacing review, or certify every secret. Workbench remains a difficulty-review hotspot. No commit, push or deployment was made.

## Follow-up: invisible first-boss projectiles — 14 October 2026

The user's report exposed a gap in the earlier review: campaign completion and initial-stage rendering did not prove that active attacks were visible. King Bosser emitted XS.fireball, but that shared sprite did not exist; the collision still worked while drawFX skipped it. The same reference scan also found the missing XS.pellet used by other families.

Added the shared fireball and pellet art. tools/_smb_boss_fireball_before.log reproduces the failure. tools/_smb_boss_fireball_after.log passes a real first-boss firing test at both low and high heights, checking opaque colored pixels inside each live projectile's bounds. tools/_projectile_assets_after.log checks all 19 explicitly named projectile sprite assets and visible pellet rendering with all three caller palettes. The low/high fight captures in tools/shots/smb_first_boss_fireball_low.png and smb_first_boss_fireball_high.png were inspected visually. The plumber mechanics and catalog checks pass. Other full cart campaigns were not replayed for this art-only repair.
