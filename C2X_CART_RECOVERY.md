# CARL 2 EXTREME — cartridge recovery

13 October 2026. Read this and `C2X_BONUS_CARTS_STATUS.md` before continuing the original GLM brief. The original 30-game scope remains the target. Previous statements that all 30 games were playable or that stage counts proved completion were incorrect.

## What actually exists

The runtime contains 30 catalog entries, **16 shelf games**, and **14 entries without any stages**. Four shelf games (`mega`, `mx`, `vania`, `kirby`) are the original five-stage prototypes. The other twelve have expanded campaigns, with different amounts of remaining design and verification work.

There are 471 registered level definitions: five base levels and 466 cartridge definitions. This is not 466 original courses. World includes five legacy stages outside its modern 72-node route; CD has 21 main courses and 56 timeline variants. Conditional routes and hubs also need separate accounting.

## Repairs made in this recovery pass

- **World:** replaced the ID-seeded builder that produced the same four courses in seven regions. Regions now use meadows, cape shelves, cave roofs, bridge spans, forest canopies, broad chocolate rises, and guarded Valley approaches. Ghost houses, forts, castles, stars, and specials have different geometry. All 72 modern nodes resolve and occur once in the route; the seventh castle ends it. The old route skipped fourth courses and side stages, referenced nonexistent forts, and ended at the first castle. Double-exit courses now contain actual key rewards and keyholes.
- **Bros. 3:** rebuilt 56 courses and eight fort approaches around world-specific terrain and seven different route patterns. Water courses actually enable swimming; ice courses actually use slippery movement. Fixed the missing floor at the final keep's spawn. Added safer landings and upper paths where physical traversal exposed blocked approaches. Its current campaign is still 65 stages, not the full original brief's eight-world-finale design.
- **Dino Island:** replaced repeated stage bodies with 48 named regional journeys and six mastery courses. Each world now reaches both of its registered bosses. Added visible egg refill stations, including one inside every boss arena. A performs the Dino action without also invoking the base bong/tongue action; death resets egg and pound state. All 13 arena fights clear with ordinary egg attacks and refill pickups, without deaths or difficulty reduction. The enlarged bosses still need individual art and richer behaviors.
- **Bros. 1 and Land 2:** rebuilt repeated castle/guardian approaches. Land 2 now visits the Space guardian before awarding its coin; `sm214` leads to `sm215` instead of banking the coin early.
- **Lock-on:** reauthored eleven early acts so they differ from standalone Hedgecarl 3. Hydrocity chambers, Garden climbs, Carnival galleries, Ice Cap caves, and Launch Base machinery have distinct routes. The snowboard opener retains its working descent; the standalone game retains its independently tested campaign and ending.
- **Rewards:** repaired 167 orphan reward coordinates across 108 stage definitions. Rewards now attach to actual question blocks or monitors; five stages needed missing pickups added. Ordinary Sonic shield monitors have a valid icon and cue.
- **Runner and checks:** unknown campaign stage IDs now fail explicitly and restore base-game state, instead of silently disappearing from the route. Added terrain, reward, movement-rule, Space-guardian, and route checks. Removed a misleading duel check that counted initial boss health as a landed hit.
- **Shelf:** the four legacy games are visibly labeled “5-STAGE PROTOTYPE.” Existing saves, stage IDs, outfits, and earned clear flags are preserved.

The terrain audit ignores enemies and pickups. Repeated whole-map groups fell from **47 to 2**. The two remaining groups are intentional: the different submarine/plane vehicle finales share their entry map, and several different final bosses share a plain arena floor. CD timeline variants are excluded from that headline comparison. Distinct terrain is a useful regression guard, not proof that every course feels good.

Terrain comparison: [before and after](tools/shots/cart_recovery_layouts.png). Actual egg fight frame: [Dino supply station](tools/shots/recovery_dino_supply.png).

## All thirty cartridges: design disposition

“Expanded” means substantial content exists; it does not mean the original brief is fulfilled. Targets below refer to the original adaptation brief, not an asserted inventory of the source games.

| Cart | Current content | Identity and remaining acceptance work |
|---|---|---|
| `smb` | Expanded, 32 stages | Pipe routes, growth/fire, timed lifts, eight castle approaches and second quest. Finish a full route with lifts and normal damage; verify every intended warp destination. |
| `smb2` | Expanded, 20 stages | Carry/throw and four character choices. Recheck keys, potion rooms and vegetable supply after reward repairs; require encounters that use carrying rather than ordinary bong combat. |
| `smb3` | Recovery build, 65 stages | Eight terrain identities and working water/ice. Still needs the eight distinct world finales, a proper overworld/item route, and role-specific course rewards from the original brief. |
| `sml` | Expanded, 12 stages | Four kingdoms, superball and two different vehicle scenes. Test vehicle completion and actual superball reward routes; shared vehicle entry terrain is intentional. |
| `sml2` | Expanded, 34 definitions | Six zone choices, guardian coins, secrets, bunny/spin and House. Space guardian routing repaired. Finish the actual hub-selected six-zone route and all secret entrances. |
| `smw` | Recovery build, 72 modern + 5 legacy | Region-specific courses, cape, reserve and functioning keyholes. Full modern route is now traversable and correctly registered. A branching overworld, persistent switch effects and deliberate secret destinations remain required; current progression is linear. |
| `smw2` | Recovery build, 54 stages | Flutter, egg supply, pound detours, regional journeys, twelve world boss stages and final mastery fight. Boss fights pass. Still needs individual set-piece art/behavior and the original brief's collectible/scoring depth. |
| `son1` | Expanded, 19 acts | Six-zone pacing, rotor trials, fair first Wrecker fight. Keep first-boss jump-only regression; verify later platform/hazard pacing with a person. |
| `son2` | Reauthored, 20 acts | Distinct paired-zone routes, half-pipe trials, Super and finale. Earlier full normal-damage run cleared all 20 with zero deaths. Keep zone mechanics and safe Sky Chase lower route. |
| `hc3` | Expanded, 12 acts | Independent six-zone campaign, Carl/Tales, elemental actions and Launch finale. Preserve its own saves and ending. Recheck newly connected shield rewards in natural play. |
| `son3` | Reauthored early route, 24 definitions | Different early courses, later lock-on zones, three character routes, conditional shrine and Doomsday. Carl and Knucklehead campaign clears have evidence. Later zones still need deeper route/encounter polish and a full collectible-ending run. |
| `soncd` | Expanded, 21 courses + 56 variants | Speed-triggered time travel, generators, UFOs and timelines. Needs a deliberate past/present/future terrain pass: changed enemies or palettes alone do not satisfy era identity. Test all generator and return routes, not just one ending path. |
| `mega` | Five-stage prototype | First robot priority: six selectable bosses, acquired weapons and weakness cycle, then four fortress stages. Each stage must teach its boss weapon's use. |
| `mega2` | Planned, no stages | Eight bosses, six fortress stages, energy economy and a new weapon roster. Require different stage geography and fortress challenges from `mega`. |
| `mega3` | Planned, no stages | Eight bosses, four changed revisits and six fortress stages. Revisits must change routes and encounters, not merely replace the final boss. |
| `mega4` | Planned, no stages | Eight bosses, charge and two distinct fortress sequences. Build decoy and real fortress identities with different room rhythms. |
| `mx` | Five-stage prototype | Intro, eight bosses and four fortress stages; dash/wall/charge routes, armor and health/subtank hunt. Make stage choices affect revisits. |
| `mx2` | Planned, no stages | Eight bosses, optional hunter encounters and five fortress stages. Persistent optional encounters must affect the finale. |
| `mx3` | Planned, no stages | Eight bosses, optional rivals and four fortress stages. Give its character/upgrades and route consequences a separate identity. |
| `vania` | Five-stage prototype | First whip priority: actual whip reach/recovery, hearts/subweapons, six blocks and eighteen sections. Replace shared platformer attacks in committed combat. |
| `vania2` | Planned, no stages | Town/outdoor/mansion exploration, upgrades and a readable day/night loop. Do not make it a linear `vania` reskin. |
| `vania3` | Planned, no stages | Fifteen distinct branching stages and meaningful partner routes. Different partners need different traversal choices and encounters. |
| `vania4` | Planned, no stages | Eleven multi-section stages designed around directional whipping, hanging and environmental set pieces. |
| `vrondo` | Planned, no stages | Prologue, main/alternate stages and rescue routes. Alternate exits must lead to authored destinations; both characters need useful distinct routes. |
| `vsymph` | Planned, no stages | Connected castle with twenty-four normal/transformed sectors and bosses/minibosses. Movement upgrades must open real loops and shortcuts; this is not a linear stage list. |
| `kirby` | Five-stage prototype | First round priority: inhale, hold/spit, five substantial room chains, boss revisits and Extra Game. Floating alone is insufficient. |
| `kadventure` | Planned, no stages | Seven regions, thirty-five courses and copy abilities. Required and optional ability uses must change room interactions. |
| `kdream2` | Planned, no stages | Seven regions, partners, twenty-eight courses and seven rainbow receipts. Partner/ability combinations must matter to receipt routes. |
| `kstar` | Planned, no stages | Six different substantial modes plus arena and two skill games. Each mode needs its own objective and progression; six renamed linear runs are insufficient. |
| `kdream3` | Planned, no stages | Five regions, thirty courses, favors, partners and true finale. Favors need distinct readable actions and persistent completion. |

## Instructions for the next GLM implementation pass

1. Read the original brief's relevant family section and its official references. Confirm detailed source-game behavior before adding it; distinguish adaptation decisions from source facts.
2. Finish the current recovery builds' remaining campaign/progression gaps, then finish `mega`, `vania`, `kirby`, and `mx` as complete family foundations. Add their sequels only after the foundation's actual gameplay and save behavior pass. Keep all thirty targets on the ledger; do not reduce scope.
3. For each cart, write a short playable design before adding stage data: primary action, progression shape, world identities, resource rules, boss roster, optional goals and ending requirements.
4. Hand-author four contrasting representative courses first: introduction, midgame signature mechanic, route/secret course and late combination. Name each course's gameplay purpose. Reject the cart if those four feel interchangeable.
5. Expand by authored room/course recipes. Shared drawing and collision code is fine. Shared geography with shifted coordinates, longer runways, changed colors or enemy swaps is insufficient. The recovery builders are a starting point for further design, not permission to proliferate another template library.
6. Every boss needs a readable danger cue, a reachable attack window for the advertised controls, renewable required resources, and a useful checkpoint. A low-health player must be able to recover the fight after death. Different names/HP values do not create different bosses.
7. Connect every reward to a real pickup. Check the route to it and the route back; ensure that losing an optional ability cannot strand the campaign. Save only this cart's durable progression.
8. Keep stable stage IDs. New sequel stages must not collide with existing IDs such as `mega2` (already a stage in `mega`) or `smw2` (a legacy stage in `smw`). Never reset earned cosmetics or old saves to simplify a migration.
9. Wire both browser and VM script lists if adding files. Keep changes local to `c2x/`; other games share the base engine. Inspect the dirty workspace before each edit and preserve unrelated work.
10. Prove the normal route with actual controls and normal damage. Separately prove alternate character routes, resource refill, secret paths, continue after death, and final unlock conditions. Show a representative native browser session and verify keyboard/controller behavior and audio.
11. Update this matrix, the ledger, README and handoff with what actually passed. A loadable stage, reachable empty map, or a boss hit is not a completed campaign. Label prototypes on the shelf until their full acceptance requirements pass.

## Verification and limits

- `node tools/c2xcartcheck.js all`: 647 passing assertions covering catalog, saves, all 466 definition loads/renders, controls and route mechanics. It no longer contains the false-positive initial-health duel test.
- `node tools/c2xvarietycheck.js`: checks the catalog, independent character/emerald routes, terrain reuse in repaired campaigns, actual reward cells, water/ice flags and Space coin routing.
- `node tools/c2xcoursecheck.js`: all 191 Bros. 3/modern World/Dino courses have passing physical traversals, including repaired failures. The combined evidence is `tools/_cart_recovery_coverage.log`. Foes are removed and boss arenas stay open in this check; it proves traversal, not combat or human difficulty.
- `node tools/c2xdinobosscheck.js`: all thirteen real Dino arenas clear using normal egg controls and the actual refill stations, without deaths or focus-group difficulty reductions.
- `node tools/c2xhedgecheck.js` and `node tools/c2xsonicfeelcheck.js`: shared Sonic regressions, actual first-boss jump win, specific zone mechanics and reward/dispatch checks.
- `CART=son3 CHAR=carl ASSIST=0 node tools/c2xplay.js`: updated full Carl route clears; the final run recorded six deaths and no errors. Knucklehead's changed route also cleared in this pass; that run preceded the final reward-coordinate correction.

The normal-damage World sample clears `sxa1` and reaches `sxa2` with no deaths; the full 72-node combat run and full 54-stage Dino campaign remain unverified. Full human variety/balance review, controller/audio review, all collectibles and every CD timeline route remain unverified. A branching World map and eight Bros. 3 world finales remain absent. No deployment or publish was performed.
