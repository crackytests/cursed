# CHROME FORCE EXTENDED: Requiem of the Wardragon

This is a remaster of CHROME FORCE (`cf/`, 1993 SUPER-16), built in `cfe/`. CF1 stays in `cf/` as it was published.

The goal is to bring the game up to the scope and look of the original Shining Force. The two guides in `ref/` were the source. *Shining Force Game Guide Book* (Tokuma Shoten) covers all 30 battles, every town map, the shops and the hidden recruits. *Shining Force Setting Compendium* covers the battle-scene art and the magic and weapon pages. Both are scans, so I read them as page images; the guide's page N is PDF page N-1.

## What the original had that CF didn't, and what CFE does about it

| Shining Force | CF (1993) | CFE |
|---|---|---|
| Battle scenes: the player's unit seen **from behind**, bottom-right and close to the camera; the enemy facing you, top-left; a painted terrain backdrop; each attack is idle, then wind-up, then strike. | Procedural chrome rigs side-on over a synthwave grid. | Painted 3-frame sheets (idle, wind-up, strike) in Shining Force's framing, over painted battle floors. See *Graphics* below. |
| Promoted units get new battle sprites. | Recolour only. | 14 promoted-class sheets. |
| About 17 towns and castles. A chapter runs **town, field, town** (Guardiana, Alterone, Rindo, Manarina...). | 8 towns, one per chapter. | 17 places: a second town in every chapter, plus the Ironmane capital with its Citadel upstairs. |
| A moving town: Pao, the caravan train. | None. | **The Long Skimmer**, a town on sand-skates crossing the ash sea that never stops. |
| Battles in towns and on ships; "rout them **or** reach X" goals; two-stage castle fights. | Fields only; rout or kill the boss. | **b45 Ash Storm** (on the Skimmer's deck) and **b75 Ironmane Streets** (rout the garrison or ride to the palace gate). Ride-through goals on b12, b21, b81 and b75. |
| The **Laser Eye**: a gun that counts down and sweeps a line. | None. | Map hazards that charge for a round, light up the line they'll hit, then fire on everyone standing on it, friend or foe. **The Tower Dish** (b33) and **the Ark's Main Gun** (b43); killing the boss shuts each one down. |
| Boken, the adventurer who reaches every town first. | None. | **Kipper**, a ghost tourist on the Grand Tour of the War World, already waiting in 16 towns. He has a payoff at the Last Landing. |
| Kokichi, the old inventor who spends 50 years building wings, then flies to join you. | None. | **Wingnut**: visit his shed in Scrapwood (chapter 1) and he flies in to the Long Skimmer in chapter 4. He is the 31st recruit, with painted portraits. |
| Nova, the advisor in every HQ. | Quartermaster (roster, depot, talk). | HQ **ADVICE**: what the next field is, how to win it, and who is down or ready to promote. Every battle has a tip. |
| AURA, MUDDLE, DISPEL. | Not there. | **AURA** (area heal: Vicar, Priest); **MUDDLE** (confusion, Assistant/Oracle/Wizard; Stitchers now use it); **DISPEL** (silence, Priest/Oracle/Wizard; Assessors now use it). Muddled allies won't take orders and may hit friends. |
| Shower of Cure, Brave Apple, cursed rings, mobility items. | Partial. | **Rain of Mending** (heal everyone within 2), **Brave Chip** (+1 level), **Mobility Drive** (+1 MOV), **Evil Ring** (+12 ATK, drains HP, can't be removed until the church lifts it for 100 gold), **Life Ring** (self-repair), **Null Ring**. |
| Chests everywhere in towns. | Stashes in 36 rooms. | Over 40 new rooms, each with stashes. |

The route screen still links each chapter's fields, but the road now runs both ways: **BACK TO** lists every town the chapter has reached. That keeps CF1's recruits who wait in a town after a battle reachable once the road has moved on.

## The new places

| Ch | Town | Arrive after | What it is |
|---|---|---|---|
| 1 | SCRAPWOOD | Scrapwood forest (b12) | A masons' village carved into dead pylons. Wingnut's shed is here. |
| 2 | CAMP SHARD | The Glass Flats (b21) | The tent camp at the mouth of the Mirror Mines, waiting for Rivet. |
| 3 | LOOPWOOD | Transmitter Bridge (b32) | A ghost hamlet that replays the same evening. The loop breaks after the Drowned Studio. |
| 4 | THE LONG SKIMMER | Skimmer Deck (b42) | The moving town, a hundred and twelve cars long. Ash Storm is fought on its deck. |
| 5 | LOWSCORE | The Quiet Suburb (b54) | The shanty of everyone who failed an assessment, delighted about it. |
| 6 | BONEWATER | The Bonefields (b61) | A village inside a dead horde nest, where every day is everyone's birthday. |
| 7 | IRONMANE + THE CITADEL | Ironmane Walls (b72) | The capital, with two floors. The prince's room holds two wooden sabers. |
| 8 | THE LAST LANDING | Pilgrim's Stair (b81) | A pilgrims' camp halfway up the Stair, where every name carved is someone else's. |

Townsfolk lines are staged by how many of the chapter's battles are won (`{ 0: lines, 2: lines }`), so a town changes as the chapter goes on.

## Graphics

- **`tools/cfegen.js`** generates the art with Codex. It produces:
  - 43 battle sheets: 17 ally body types seen from behind, 20 enemy types seen from the front, and 6 bosses;
  - 14 promoted-class sheets;
  - 10 painted battle floors;
  - 3 portraits.

  The style references in `cfe/src/ref/` are crops from the compendium. They are shown to the model and never shipped.
- **Recolouring.** Shared sheets are painted to a template: neutral grey chrome, pure **green** cloth and **cyan** energy. `tools/cfeconv.py` keys out the magenta and splits the three poses by connected pieces, so a lance crossing into the next third stays with its own pose. It scales each sheet to a fixed height (allies 108 px, enemies 92 px, bosses 136–176 px) and reduces all three frames to one shared 15-colour, 9-bit palette.

  Each palette entry is tagged as chrome, accent, glow or keep. At runtime, `cfe/cfebfx.js` repaints a shared sheet per character from its CF1 art keys: chrome ramp, accent ramp and glow colour. Bronc and Harrow share the lancer sheet but keep their gold and ivory. Bosses keep their own colours.
- **Battle floors.** These are 320×224 with 30 colours each, so a scene stays within Mega Drive limits (two 15-colour sprites plus the floor and UI). The battle's theme picks the floor; indoor and deck battles override it with `floor: 'hall' | 'temple' | 'deck'`.
- **The cut-in** (`cfebattle.js`, `cutFighters`). The enemy stands on the left at baseline y 158 and your unit on the right at y 198, each with a shadow. An attack holds the idle pose, holds the wind-up (with a small draw-back, longer before a crit), then strikes; the defender flashes and shakes. Spells use the wind-up as the cast and the strike as the release. Heals and buffs show the caster alone. Any unit without a sheet falls back to the CF1 painter.
- All of this is generated into `cfe/cfebspr.js`, about 2 MB. Regenerate it with `python -I tools/cfeconv.py [preview.png]`.

## Files

`cfe/` is a fork of `cf/` with every file renamed `cfe*`. The save keys are `cfe_save`, `cfe_meta` and `cfe_opt`.

New files:
- `cfeworld.js`: the town builder, the 9 new maps, their NPCs and rooms, Kipper, Wingnut, the new arrival scenes, the battle tips and `advice()`.
- `cfebfx.js`: sheet decoding, recolouring and floors.
- `cfebspr.js`: the generated art data.

Changed files:
- `cfemaps.js`: chapter `towns`, `townOf`/`townsReached`, b45 and b75, reach goals, hazards and floors. `growBattles` now shifts reach goals and hazard lines too.
- `cferules.js`: MUDDLE, DISPEL, the cursed and life rings, reach wins, and `hazardStep`. The AI avoids charging lines.
- `cfebattle.js`: the cut-in, hazard rounds, reach markers, status icons and the new items.
- `cfeui.js`: cursed equipment, UNCURSE at the church, ADVICE in HQ and the new field items.
- `cfedata.js`: the new spells, items, learn lists and Wingnut.

## Tests

- `node tools/cfeplay.js` (env `SEED`, `TRANSCRIPT=file`) checks every map, town, room, door and floor exit, then plays the whole campaign headless. The bot rides back to every reached town to talk to everyone. Current result: all 34 battles cleared with 0 losses, all 31 recruits joined, and no unstaged-line leaks ("[object Object]") in the transcript.
- `node tools/cfeshot.js cut:<b>|map:<b>|town:<id>|room:<town>:<x,y>|title...` takes screenshots.
- `node tools/cfebrowser.js` runs in real Chromium (same `PLAYWRIGHT_PATH`/`CHROME_PATH` as CF1). It holds 60 fps on the title, town, battle and cut-in, with no console errors.

Not checked by a person: difficulty for a human player, audio by ear, gamepad.

## Towns and tiles with depth (second pass)

`cfe/cfetiles.js` replaces `tileAtMap` and `drawUnit` from `cfeart.js`; the later declarations win, so no call sites changed.

- **Tiles.** Every terrain code is repainted in true colour with 4–5 tone ramps, then indexed. The light comes from the top left. Each land has its own base colours (`LANDS`), and rooms use a warm interior set.
  - Ground flows across tile edges.
  - Flagstones are laid in staggered courses, with curbs where a road meets ground.
  - Walls are coursed stone that darkens toward the ground. Windows have a sky reflection and a sill; doors are arched.
  - Water is animated, with glints and a bright shoreline.
  - Cliffs have a lit lip and strata.
  - Trees vary by land: round lush trees, dead steel pylons, crystal or obelisks.
  - Rubble and bones vary from tile to tile.
  - Planks for decks and floors; embers flicker.
- **Over the tiles** (`drawTileExtras`, in both town and battle scenes):
  - any run of wall tops with doors or windows under it gets a hipped, shingled roof rising 11 px above the wall, with an eave shadow and a smoking chimney;
  - tall things cast shadows to their right and below;
  - lamps glow.
- **Map sprites.** Each chibi is shaded once per palette: lit top-left edges, shaded bottom-right edges, and a fall-off toward the feet.
- **Dressing** (`cfe/cfedeco.js`, applied to every town at load):
  - barrels and crates at house corners, flowers under the windows;
  - lamps along the roads, a stall by the shop, a well (or a fountain in the cleaner lands) in the most open ground;
  - trees in the open, a signpost at the gate that you can read, and a few fences.

  A blocking prop is kept only if a flood fill from the spawn still reaches the gate, every door, every exit and everyone you can talk to.
- **Rooms** get shelves on the back wall, a rug, a table, potted plants, and beds where people sleep. They are checked the same way from the doorway.
- **Life.**
  - Townsfolk wander a step at a time, never more than two tiles from home. They don't move while you're talking or when you're standing right next to them.
  - Each town has two critters that suit its land: scrap rats, glass beetles, ash crows, lawn drones, pink moths or wisps.

New codes, walkable: `p` (flowers), `u` (rug).
New codes, blocking: `B` (barrel), `X` (crate), `:` (fence), `O` (well), `U` (fountain), `L` (lamp), `S` (stall), `Y` (signpost), `T` (tree), `K` (shelf), `A` (table), `Z` (bed), `P` (plant).

## The interface (third pass)

`cfe/cfeui2.js` replaces the engine's `panel()` and cfeui's `bar()`, so every window in the game changes at once.

- **Windows** have a dark outline, a two-step chrome bevel lit from the top left, a gold hairline and gold rivets in the corners. The fill is six fixed blues mixed by an ordered dither, the way a Mega Drive would draw it, rather than a smooth gradient.
- **Bars** are recessed troughs with a lit three-tone tube and tick marks every 8 px.
- **Icons** come from one painted sheet of 24 (`tools/cfegen.js` `icons`, sliced into `UICON` by `tools/cfeconv.py`), each at 24 px for menus and 12 px for lists:
  - the four actions of the diamond menu (sabers, staff, satchel, shield) and search, each in its own framed slot, with the chosen one gold and bobbing;
  - a pointing chrome gauntlet as the menu cursor;
  - an icon beside every item in shops, inventories and the depot (`itemIcon(id)`), plus coin, scroll, star and skull for later use.
- **The map cursor** is a set of breathing gold brackets with a dark edge.
- **The status screen** shows the member's own painted battle sprite, in their colours and their promoted form.
