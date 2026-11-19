# C2X cart graphics audit

14 October 2026. All 16 playable carts pass the graphics audit after the repairs below. All 466 bonus definitions were rendered, including CD timelines and World's five retained legacy definitions. The existing shared checks also pass: 675 assertions.

## Repairs

- Held vegetables, bombs, keys, potions and carryable enemies now remain visible above Carl's head. Held and thrown objects share their appearance; thrown enemies retain their own art.
- Shelmon's missing head is restored. Its renderer was passing an entire animation array where it needed one frame. This affected several plumber carts, not only the dream campaign.
- Gate Bar's low and high attacks now paint the entire 70-by-8 damage bar. Both attacks previously had collision without a corresponding graphic. The repair uses bright hazard stripes without changing attack timing or collision.
- The Ice Cap snowboard now appears beneath the player in both standalone Hedgecarl 3 and Carl 3 & Knucklehead.
- Bunny Cap's ears and Tail Suit's striped raccoon tail now appear. These outfits declared accessories that the shared sprite builder did not implement.
- Land 2's active bunny power displays ears while retaining the selected outfit. Land 2 and World's spin jumps use the existing spinning frames. Tanuki statue mode uses a stone palette. Temporary spin/statue states clear on respawn and cart changes.
- The earlier shared fireball and pellet repairs remain in place. The first Bros. boss still passes visible-pixel checks at both firing heights.

## Cartridge coverage

| Playable cartridge | Definitions | Declared character variants checked | Result |
|---|---:|---|---|
| SUPER CARL BROS. | 32 | carl | PASS |
| SUPER CARL BROS. 2: THE WRONG DREAM | 20 | carl, spooky, linda, pee | PASS |
| SUPER CARL BROS. 3: TERMS & CONDITIONS | 65 | raccoon, tanuki, frog, hammer | PASS |
| SUPER CARL LAND | 12 | carl | PASS |
| SUPER CARL LAND 2: SIX GOLDEN BUX | 34 | carl | PASS |
| SUPER CARL WORLD | 77 | carl | PASS |
| SUPER CARL WORLD 2: DINO ISLAND | 54 | carl | PASS |
| CARL THE HEDGECARL | 19 | carl | PASS |
| HEDGECARL 2 | 20 | carl | PASS |
| HEDGECARL 3 | 12 | carl, tales | PASS |
| CARL 3 & KNUCKLEHEAD | 24 | carl, tales, knux | PASS |
| HEDGECARL CD: OUT OF OFFICE | 77 | carl | PASS |
| MEGA CARL | 5 | carl | PASS |
| MEGA CARL X | 5 | carl | PASS |
| CARLVANIA | 5 | carl | PASS |
| CARLBY'S DREAM DESK | 5 | carl | PASS |

The map pass covered 33,972 camera views across each map's width and height at four animation phases. Additional coverage included:

- 116 named sprite/palette/tile references, valid frame shapes and opaque palette entries.
- All 39 outfits: ten poses with four frames each, four rolling frames and the puff sprite. Every declared accessory must change its sprite's pixels.
- Rewards, shields, transformation effects and all seven held-object kinds.
- 99 cart/enemy cases: native movement, attack frames, emitted shots and knockout effects.
- 76 distinct boss factories at full and reduced health, with 640 update frames per health setting.
- Eight visible-pixel checks for bunny power, spin jumps, statue mode, both native snowboard starts and both Gate Bar attacks. Each Gate Bar attack paints 412 colored pixels within its actual damage bounds. Snowboard checks sample pixels beyond the character's silhouette.
- Eight vehicle/special scene loops through their return: submarine, plane, rotator, half-pipe, shrine, blue plate, UFO and Doomsday.
- 48 completed UI sequences: title, stage card and ending for every playable cart.

The checker deliberately injects missing sprites, missing palette colors and a shot without art to confirm that these failures are detected. The discovery run recorded 116 instances of the shared Shelmon frame mistake and one unrendered Gate Bar attack. Final result: zero reported graphics issues and zero script errors across 2,736,559 draw calls.

## Evidence and rerunning

- Graphics checker: tools/c2xgraphicscheck.js; run node tools/c2xgraphicscheck.js.
- Final log: tools/_cart_graphics_complete.log.
- Final structured coverage: tools/_cart_graphics_results.json.
- Pre-repair frame/attack findings: tools/_cart_graphics_results_before.json.
- Shared controls/save/item/retry checks: tools/_cart_checks_graphics_complete.log; run node tools/c2xcartcheck.js all.
- Inspected pictures: tools/shots/cart_graphics_repairs.png, gatebar_slam.png and gatebar_slam2.png. The repair sheet is an art/state fixture; the two Gate Bar captures use the real boss renderer and its own emitted attacks. Recreate them with node tools/c2xgraphicsscreens.js.

The regression run also exposed a timing mistake in an existing retry test: it waited 200 frames beside active foes before checking ring collection, allowing a second death. That test now resumes when the real retry becomes visible, with the game's normal damage and retry protection unchanged. All 675 checks pass afterward.

## Limits

This pass checks rendering with the actual game code and inspects captured images. Enemy/boss graphics fixtures park the player and suppress player damage so attacks can remain on screen; they do not prove campaign completion, combat fairness or difficulty. The earlier normal-damage campaign evidence remains in C2X_CART_PLAYTHROUGH.md; full campaigns were not replayed for this graphics pass.

Finite animation samples do not certify every combination of characters, powers, secrets and timing, or browser display effects. Mega Carl, Mega Carl X, Carlvania and Carlby's Dream Desk remain five-course prototypes. Fourteen catalog entries have no stages and therefore no playable graphics to check: Mega Carl 2–4, Mega Carl X2–X3, Carlvania II–IV, Rondo of Bux, Symphony of the Mall, Carlby's Adventure, Dream Desk 2, Super Star and Dream Desk 3. This audit does not complete the original thirty-game expansion. No commit, push or deployment was made.
