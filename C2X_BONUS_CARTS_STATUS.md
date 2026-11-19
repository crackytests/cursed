# C2X bonus cartridges — current ledger

Updated 14 October 2026. The full scope is the thirty games in C2X_BONUS_CARTS_GLM_PLAN.md. Read C2X_CART_RECOVERY.md for the scope recovery and C2X_CART_PLAYTHROUGH.md for the sequential playtest, repairs and remaining acceptance limits.

**Actual runtime: 16 playable shelf entries, including four five-stage prototypes; 14 catalog entries have no stages. Twelve campaigns have expanded content. None of those numbers alone proves that the original full-game brief is complete. Previous “30 of 30 playable” and blanket “VERIFIED” statements were incorrect.**

There are 471 registered definitions: five base levels and 466 cartridge definitions. World has 72 modern nodes plus five retained legacy definitions. CD has 21 main courses and 56 timeline variants. Do not count hubs, small entry scenes, legacy duplicates or era variants as independent full courses.

## Current cartridge state

| ID | Definitions | State | Next acceptance work |
|---|---:|---|---|
| smb | 32 | Expanded; full automated route clear | Optional warp/reward routes and human pacing review |
| smb2 | 20 | All courses played; carry/key/retry repairs | Other characters, every bonus room and human difficulty review |
| smb3 | 65 | Recovery build | Distinct world finales, overworld/items, human role playtests |
| sml | 12 | Full automated clear including both vehicles | Optional rewards and human difficulty review |
| sml2 | 34 | Full automated clear of all six zones and secrets | Human controls/difficulty review |
| smw | 77 | Full automated 72-course route clear | Branching map, persistent switches, secret destinations and human feel |
| smw2 | 54 | Full automated campaign and 13 normal boss clears | Individual boss art/behaviors, collectibles/scoring and human feel |
| son1 | 19 | Expanded; first-boss/reward fixes | Human later-zone balance and collectibles |
| son2 | 20 | Reauthored; normal-damage clear evidence | Human balance and collectibles |
| hc3 | 12 | Expanded; independent campaign | Natural shield pickup/character/collectible playtests |
| son3 | 24 | Reauthored early route; clear evidence | Later-zone polish and full shrine/Doomsday collectible route |
| soncd | 77 | Full automated main-route/time-travel clear | Workbench difficulty, authored era geography and every generator/return route |
| mega | 5 | Prototype; automated ending clear | Six-boss selection/weapons + four fortress stages |
| mega2 | 0 | Planned | Eight bosses + six fortress stages |
| mega3 | 0 | Planned | Eight bosses, changed revisits + six fortress stages |
| mega4 | 0 | Planned | Charge and two fortress sequences |
| mx | 5 | Prototype; full automated clear | Intro, eight bosses, upgrades + four fortress stages |
| mx2 | 0 | Planned | Optional hunters and separate finale consequences |
| mx3 | 0 | Planned | Rivals, character/upgrade routes |
| vania | 5 | Prototype; automated ending clear | Whip/subweapons and eighteen substantial sections |
| vania2 | 0 | Planned | Town/mansion exploration and day/night progression |
| vania3 | 0 | Planned | Branching routes and partner choices |
| vania4 | 0 | Planned | Directional whip/hanging/environmental stages |
| vrondo | 0 | Planned | Alternate/rescue routes and two characters |
| vsymph | 0 | Planned | Connected normal/transformed castle and upgrade gates |
| kirby | 5 | Prototype; full automated clear | Inhale/spit, room chains, revisits and Extra Game |
| kadventure | 0 | Planned | Copy abilities and seven distinct regions |
| kdream2 | 0 | Planned | Partners, ability combinations and receipt routes |
| kstar | 0 | Planned | Six different modes, arena and skill games |
| kdream3 | 0 | Planned | Thirty favors, partner routes and true finale |

## Sequential playtest — 14 October 2026

All sixteen playable carts have ending-clear evidence from sequential normal-damage controller runs. Some courses use diagnostic restarts; the full per-cart record is C2X_CART_PLAYTHROUGH.md. All 466 bonus definitions have clean placement inspection. Repairs cover missing/floating enemies, item reach, pipes, keys, vehicle handoffs, retry clocks, sealed-arena checkpoints and the exposed Workbench lamp. The four prototypes retain their original limited scope; fourteen catalog entries remain unbuilt.

- Follow-up rendering repair: the first Bros. boss used an undefined fireball sprite. Added that sprite and the also-missing shared pellet; both firing heights now pass active-pixel checks. All 19 named projectile sprite references resolve, and pellets render with each caller palette. See the follow-up in C2X_CART_PLAYTHROUGH.md.

## Graphics audit — 14 October 2026

All sixteen playable carts pass the rendering audit across all 466 definitions, 39 outfits, 99 enemy cases, 76 boss factories, eight special/vehicle scenes and every title/card/ending. Repairs restore held objects and enemy heads, Gate Bar's invisible attack bars, snowboards, ears/tail accessories, spin graphics and statue coloring. The shared suite passes 675 checks. Read C2X_CART_GRAPHICS_AUDIT.md for the captures, exact coverage and fixture limits; this is graphics evidence, not a new claim of full campaign or scope completion.

## Recovery evidence

- Same-terrain groups: 47 before, 2 after, excluding CD timeline variants. Remaining reuse is intentional vehicle entry/final-boss arena terrain.
- Repaired World, Bros. 3 and Dino campaigns: all 191 courses have passing physical traversal checks. Repaired failures were retested; tools/_cart_recovery_coverage.log maps each stage to its passing log.
- All 167 orphan reward coordinates are repaired. Current reward maps refer to actual question blocks or monitors.
- All 72 modern World route nodes resolve exactly once. The first castle no longer ends the campaign. Missing stage IDs now raise an error and restore the base run instead of silently being skipped.
- Land 2 Space coin now follows its actual guardian fight.
- All thirteen Dino boss stages clear with actual egg refill stations and ordinary egg controls, without deaths or difficulty reduction.
- Updated full lock-on Carl route clears with normal damage: final run six deaths, no errors. Knucklehead route also cleared in this pass, before the last reward-coordinate correction.
- Sonic regression and first-boss jump-only checks pass. See C2X_SONIC_PLAYTEST.md for earlier full Sonic runs.
- The earlier recovery had 647 structural/save/definition-render/controls assertions. The current expanded checks also pass; see the sequential report for the latest evidence. These checks are separate from actual campaign clears. The old initial-health-as-hit duel check has been removed.

## Completion rules

Keep the original full-game targets. Finish a cart's defining mechanics and authored route before adding more entries in that family. Use C2X_CART_RECOVERY.md's per-cart matrix and GLM instructions; stage totals and unique geometry do not replace combat, secret-route, save, controller and human variety checks.

Shelf ready means playable enough to expose, not complete. The four old prototypes are labeled on the shelf. No cart should be described as VERIFIED unless its specific acceptance requirements and evidence are recorded here.

## Saves and integration

The stable catalog remains thirty IDs. Shelf navigation is paged and unlocked after the first base-game clear; the bonus menu entry is visible from the start. Only the sixteen ready entries appear.

c2x_cart_saves uses version 1, keyed by cart ID, with stable stage ID, bux, lives and an optional scalar x object. Character, emeralds, time stones and route flags remain isolated by cart. RESTART preserves durable progression; corrupt saves are not erased. Old cosmetics and clear flags remain earned, including prototype/legacy clears; do not reinterpret those as proof of a future expanded edition's completion.

Browser and VM use explicit matching script lists. New stage IDs must be globally unique and belong to the intended cart. The dirty workspace includes other projects: preserve their work. Select stages by stable ID rather than numeric table position.

## Remaining verification limits

Full 72-node World and 54-stage Dino combat campaigns remain unverified; the World sample clears its first course with zero deaths, and all Dino arena fights have separate real-input evidence. Human variety/balance, controller/audio, all collectibles and all CD timeline branches remain unverified. World currently progresses linearly, and Bros. 3 still lacks the original brief's eight world finales. No publishing or deployment occurred. The recovery is a substantial repair pass, not a claim that the full thirty-game expansion is finished.
