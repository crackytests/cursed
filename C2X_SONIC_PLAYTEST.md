# Sonic cartridge playtest — 2026-10-12

All five Sonic-family campaigns clear from title through outro after the fixes below. These runs use the real game loop, foes, collisions, keyboard actions, deaths, and normal retry behavior. `ASSIST=0` disables the play bot's invulnerability option. The game's existing boss difficulty reduction after deaths remains active; these results are not a claim of perfect or original-strength no-death runs.

## Campaign evidence

| Cart / character | Stages visited | Deaths | Result | Saved log in tools/ |
| --- | ---: | ---: | --- | --- |
| Carl the Hedgecarl / Carl | 19 | 5 | Title → ending PASS | `_sonic_son1_finalrun.log` |
| Hedgecarl 2 / Carl | 20 | 8 | Title → ending PASS | `_sonic_son2_whole_verified.log` |
| Hedgecarl 3 / Carl | 12 | 0 | Title → ending PASS | `_sonic_hc3_verified.log` |
| Hedgecarl 3 / Tales | 12 | 27 | Title → ending PASS | `_sonic_tales_verified.log` |
| Carl 3 & Knucklehead / Carl | 23 | 21 | Title → Death Egg ending PASS | `_sonic_son3_full_final.log` |
| Carl 3 & Knucklehead / Knucklehead | 21 | 12 | Title → Sky Sanctuary ending PASS | `_sonic_knux_full_verified.log` |
| Hedgecarl CD / Carl | 39 | 33 | Title → ending, including time warps PASS | `_sonic_cd_whole.log` |

Carl's combined-game run did not collect all emeralds, so its optional Hidden Palace stage was tested separately through route/resume assertions and actual shrine trial play. CD's 39 entries include present/past/bad-future transitions; the game contains 77 stage definitions, and this run does not visit every possible era variant.

## Game fixes

- Character and durable cart progress now load before route selection. Knucklehead ends at Sky Sanctuary; saved emeralds correctly open the shrine on resume; emeralds earned during play update the route. Replay state stays within its own cartridge.
- A normal completion and its reward are saved before the optional Doomsday chase. Interrupting that chase preserves the clear and restores the main campaign's state.
- Sonic deaths rebuild stage pickups and reset rings while preserving the checkpoint, stage finisher, and snowboard completion.
- A stage exit cannot bypass an undefeated boss. CD's boss exits now sit beyond the arena's right wall, where they remain reachable after victory.
- Canceled boss victory sequences cannot open a replacement arena or leave input frozen after a death.
- Carl's free diagonal hook throw reaches the ceiling crane without requiring a shield or flight. Its maximum travel now matches the existing aimed hook range.
- Launch Egg's final countdown now dips and exposes a damage window, allowing its last six HP to be removed. Previously that phase rejected every hit forever.
- Ordinary throws can crack Shatter; its closed form previously had no hitbox and could never be opened.
- Every special scene reads actual controls and restores a visible world after its fade. The half-pipe HUD shows the collection target.
- The rotating mazes populate enough collectibles, keep them in open corridors during rotation, and avoid placing lethal spikes directly over required pickups.
- UFO trials start Carl at a finite position, accept held steering, show an unclipped chances counter, and support cancellation and a time limit.
- Normal combined-game rings award normal emeralds; shrine rings award Super Emeralds. CD awards and saves Time Stones in the field used by its HUD and endings.
- Super activation preserves its 50-ring starting supply and drains one whole ring per second, preserving the HUD and extra-life thresholds. Lightning boost resets on landing; the bubble drop actually bounces.
- Doomsday obstacle collisions match their visible positions.
- Pause help uses each cart's controls and returns to a frozen pause screen.
- Removed an unused undeclared `FALSE` assignment in the shared Mario script that prevented strict browser startup before the Sonic scripts loaded.

## Checks

- `node tools/c2xhedgecheck.js`: all Sonic regressions PASS, including real throws against Shatter, the ceiling crane, and Launch Egg's final phase; save/route isolation; death recovery; shield actions; boss gates; canceled victory; and pause/help behavior.
- `node tools/c2xspecialcheck.js`: 35 playable wins using real inputs — six rotators, seven plate trials, seven half-pipes, seven shrine trials, seven UFO trials, and Doomsday. Cancellation, visible returns, and reward/save fields also PASS.
- `tools/c2xcartcheck.js all`: ALL CHECKS PASS. A final smoke rerun also loads, updates, and draws every bonus stage, including all 77 CD definitions. Its older duel checks measure limited hit interaction, so campaign clears and the focused regressions above are the evidence for actual Sonic boss completion.
- Physical reach checks for the previously stalled Green Hell 2, Marble Hell 1, and Casino Night course PASS. No game geometry was flattened to accommodate the bot.
- Browser checks confirmed startup, movement, a visible world after a UFO return, cart-specific help, and a frozen pause after returning from help. Screenshots: `tools/shots/sonic_special_return_browser.png` and `tools/shots/sonic_pause_return_browser.png`.

The playthrough tools also now preserve bumper cooldowns while planning, finish intermediate Sonic routes on a landing, plan underwater paths above the water line when needed, walk back to exits behind a defeated boss, forward damage-source positions, and report incomplete runs as failures. These repairs address false stalls without changing game difficulty.

## Remaining coverage limits

No full gamepad or audio listening pass, exhaustive difficulty balancing, full combined-game Tales campaign, or manual playthrough of every CD era variant was performed. Good-future flags, shrine access/resume, emerald awards, and the optional chase were checked separately rather than through one all-collectibles campaign.

## Player-feedback follow-up

The initial automated clears above did not establish comfortable human play. The user reported an inaccessible first boss and repetitive Hedgecarl 2 courses. This follow-up addresses those two problems directly.

- Wrecker now has a lower, larger pod that accepts normal jump attacks, six HP, a predictable pendulum, and a short recovery window after a successful jump hit. Its intro explains the attack. A checkpoint and ring monitor sit just before the arena.
- Eighteen Hedgecarl 2 courses were reauthored in their existing files, with distinct open hills, spin tunnels and upper shortcuts, dry/flooded ruin routes, safe-floor bumper galleries, conveyor factories, lava climbs, cave chambers, oil decks, and three different Metropolis layouts. Sky Chase additionally has flying enemies, a gentler wind, starting rings and a lower cloud route beneath its aerial shortcuts.
- Aquatic Ruin and Oil Ocean start dry. Required climbs have reachable intermediate landings; runway springs launch from floor level. Casino Night's first course now says Act 1.
- The first two carts now carry their missing family flags. Their rings launch rotator and half-pipe trials respectively; Hedgecarl 2's Super, wind and authored movement zones run through the existing family hook. Controls cards describe the actual actions.
- Existing cart IDs, stage IDs, route order, saves and unlocks are preserved. Reload the game to use the changed scripts.

Current evidence:

| Check | Result | Evidence in tools/ |
| --- | --- | --- |
| Wrecker, full six HP, movement and jump only | Win, no deaths or difficulty reduction | c2xsonicfeelcheck.js / _sonic_feel_final.log |
| Hedgecarl 2, all 20 acts from title through ending | PASS, ASSIST=0, zero deaths | _sonic_variety_final_campaign.log |
| Carl the Hedgecarl, first boss through ending | PASS, ASSIST=0, first boss cleared without a death | _sonic_firstboss_play.log |
| All 20 Hedgecarl 2 exits | Reachable with normal Carl physics | _sonic_variety_reach.log, _sonic_variety_reach_recheck.log, _sonic_variety_final_reach.log; latest Sky Chase also clears in the full run |
| Cart identity, real ring trial selection, Super activation, monitor placement | PASS | c2xsonicfeelcheck.js |
| Existing Sonic regressions, catalog, saves and stage smoke checks | PASS | _sonic_feedback_regressions.log, _sonic_feedback_catalog.log, _sonic_feedback_saves.log, _sonic_feedback_smoke.log |

Screenshots: tools/shots/sonic_firstboss_jump.png, tools/shots/sonic2_aquatic_dry_route.png, and tools/shots/sonic2_course_variety.png. Gamepad feel and exhaustive human difficulty testing remain unverified.
