# Deus Ex Nevada playtest audit — 2026-10-18

The initial findings below describe the game before repair. Coordinates are zero-based map tiles.

## Follow-up repairs — 2026-10-18

- Repaired all three blocked passages and verified open/closed behavior from both sides.
- Sealed the two unused facility doors and the two false doors against FATCO's map boundary. Recessed the Vegas grate into a wall.
- Restored a single west-chamber HELIOS uplink, six boardroom chairs, and one ship at each landing site.
- Removed all nine overlapping generic prop copies while preserving authored contents and entity IDs used by saves.
- Left both Director Face TVs unchanged, as requested.
- Fixed the shared cause of repeated introductory messages: completed triggers now retain their `done` state when leaving a map and when saving/loading. Explicitly repeatable triggers still work.
- Checked all 31 signs and posters. Kept the space-218 joke at Carl's ship; gave the other two Lot signs their own directories. Replaced misassigned van graffiti on station maps and motel posters with relevant notices. Gave the four museum exhibits distinct text. Deliberately repeated advertisements and island directories remain shared.
- Rebuilt the single-file edition from this checkout and removed the bundler's hard-coded source/mirror paths.
- Added compatibility handling for older landing-site snapshots and moved furniture restored from older saves. Older saves made before trigger completion was recorded may replay an introduction once; subsequent returns retain its completed state.

Verification: all four automated ending runs pass; the movement sweep reaches all 566 current targets across 35 maps; 39 focused regression checks and the key/keypad interaction checks pass. Both the normal and single-file games pass the real-browser checks with no page errors. Updated evidence is in `tmp/dx-*-after.txt` and `tmp/dx-fixed-shots/`; `tools/dxfixcheck.js` covers the repaired behavior and save compatibility. The original evidence below is retained for comparison.

## Scope and results

- Automated campaign runs reached all four endings: Dark Age, HELIOS, Backstage, and Above. The Above run also used the cold policy (arresting Leo, destroying the transmitter, losing Pilot X).
- Movement checks reached 578 targets across all 35 maps, using movement keys and collision. These checks unlock doors, disable threats, and can start from different arrival points. They establish local accessibility, not that every intended doorway works.
- Inspected all 131 doors for blocked approaches and closed-door alternate paths. Five bad passages were reproduced with the door already open and Carl's normal collision radius.
- Existing key/keypad interaction checks passed. A real Edge browser test passed boot, movement, firing, reading, and dialogue with no page errors; 36 painted portraits loaded.
- Reviewed duplicate entity IDs, repeated special interactions, overlapping copies of props, and the single-file edition against the current source.

**Important limit:** this was an automated campaign and geometry audit, not an uninterrupted manual playthrough. The story runner teleports, resolves combat directly, and supplies some quest flags/items, including Above's seven ship parts. Its passing results do not prove an ordinary player can finish every route or collect every requirement. Combat difficulty, stealth feel, every dialogue branch, and every old save remain unverified.

## Confirmed findings

### 1. Gatebox's security gate is obstructed on the lobby side

`gatebox_tower`: gate `gbsec` at **(30,27)**; companion display tank at **(30,28)**.

The receptionist can grant access and open the gate, but the solid display occupies the approach directly below it. The two-row partition prevents stepping around it through the doorway. Reproduction from the north stops Carl at y=27.70 even with the gate open. The service route explains why the broad reachability test still passes.

Source: [dxh7.js](J:/games/gameboycarl/dx/dxh7.js:345), gate and display definitions at lines 387–388. Fix direction: relocate the display and keep both approach tiles clear.

### 2. FATCO's server-room door is blocked by Holt's computer

`fatco_hq`: door `server` at **(47,6)**; computer at **(47,7)**.

Unlocking/opening the door does not make it a usable passage. Movement from inside stops at y=6.70. The vent remains an alternative, but the paid-for lock route is defective.

Source: [dxh2.js](J:/games/gameboycarl/dx/dxh2.js:154), computer legend at line 341. Fix direction: move the computer off the doorway approach.

### 3. The Litter Box back-room door is blocked by a sofa

`litterbox`: door **(23,5)**; two-tile sofa anchored at **(21,5)** covers **(22,5)**.

The door opens, but Carl cannot get through from the back room into the bar; he stops at x=23.30. This obstructs access toward JB's computer, typewriter, and cellar. The back-room/sewer arrival makes the map-wide test pass despite the bad passage.

Source: [dxh3b.js](J:/games/gameboycarl/dx/dxh3b.js:244). Fix direction: move the sofa out of the approach tile.

### 4. Two doors in Below Nevada open into solid wall

`below_facility`: north-facing doors at **(16,36)** and **(52,36)** have wall immediately north at y=35. Both can be opened and entered from inside the room, but cannot be crossed into a corridor. The rooms have side entrances, so these are misleading dead doorways rather than a demonstrated campaign softlock.

Source: [dxh10.js](J:/games/gameboycarl/dx/dxh10.js:173). Fix direction: remove the unused doors or connect them to real corridors without breaching other room boundaries.

### 5. Seven HELIOS ending consoles instead of one

`below_core`: the intended west uplink at **(10,6)** plus six copies at **(49,4), (53,4), (57,4), (49,6), (53,6), (57,6)**.

The boardroom stamp uses `h` for chairs, but the map legend overrides `h` with the HELIOS tank and ending interaction. Consequently the east room contains six additional illuminated Yoko uplinks, each with the same `helios` ID and the same ending action. This contradicts the directions assigning Yoko to the west chamber and the Order to the east.

Source: [dxh10.js](J:/games/gameboycarl/dx/dxh10.js:339), legend at line 384. Fix direction: give the unique uplink its own glyph and preserve chair glyphs.

Screenshot: [HELIOS copies](J:/games/gameboycarl/tmp/dx-audit-shots/helios_duplicates.png).

### 6. Four overlapping ships at two landing sites

- `akiba_roof`: A.S.S. anchors **(6,4), (7,4), (8,4), (9,4)**.
- `vegas_tunnels`: A.S.S. anchors **(4,3), (5,3), (6,3), (7,3)**.

Each `a` creates a complete four-tile-wide ship; `aaaa` therefore creates four overlapping ships with four separate travel interactions and a seven-tile-wide combined footprint. The visual result is a ship with four repeated domes.

Source: [dxh7.js](J:/games/gameboycarl/dx/dxh7.js:112), [dxh8.js](J:/games/gameboycarl/dx/dxh8.js:133), ship footprint [dxart.js](J:/games/gameboycarl/dx/dxart.js:1317). Fix direction: one ship anchor per site.

Screenshot: [Akihabara ship](J:/games/gameboycarl/tmp/dx-audit-shots/akiba_roof_duplicates.png).

### 7. Nine pairs of props occupy identical coordinates

The generic map prop and an explicit richer prop are both created at these locations:

| Map | Prop | Coordinate |
|---|---|---|
| mall_island | locker | (64,16) |
| mall_island | bookshelf | (5,24) |
| mall_island | dumpster | (57,28) |
| statue_crown | crate | (8,13) |
| fatco_hq | bookshelf | (20,1) |
| lot_sewers | crate | (30,17) |
| lot_sewers | crate | (57,19) |
| air_hangar | crate | (3,21) |
| gatebox_tower | locker | (48,17) |

These are separate entities, not one prop with extra metadata. They overlap exactly, potentially obscuring the useful interaction or leaving another copy after one is removed. Fix direction: retain the authored/searchable/readable version and remove its generic duplicate.

### 8. An extra Director Face screen is in the women's restroom

`fatco_hq`: `facescreen` at **(47,31)** duplicates the office screen at **(29,1)**. Both have the same ID and full Director interaction, so the restroom screen can deliver the mission briefing. The restroom stamp's `f` resolves to the unique office screen definition. This placement is incongruous; confirm whether it is an intentional joke before changing it.

Source: [dxh2.js](J:/games/gameboycarl/dx/dxh2.js:295), shared interaction at line 337.

Screenshot: [Restroom screen](J:/games/gameboycarl/tmp/dx-audit-shots/fatco_hq_duplicates.png).

### 9. The single-file edition is stale

`dx/deus-ex-nevada-single.html` embeds different versions of **dxfrob.js, dxui.js, dxmain.js, dxh2.js, dxh3.js, dxh3b.js** from the files loaded by `dx/index.html`.

The current game's recent changes are therefore absent from the downloadable edition. Also, `bundle.py` reads from the separate hard-coded `J:\games\deusexcarl` directory and mirrors files into this checkout, so running it blindly could overwrite current edits. Fix direction: explicitly choose the authoritative source and regenerate the bundle from it.

## Wall holes and bypasses

The closed-door path scan found two alternate paths worth investigating:

- Statue storage B: a 30-step crouching route uses authored vents at (9,3) and (16,2). This is an intentional immersive-sim alternative, not a confirmed accidental wall hole.
- Vegas basement grate: the door at (76,23) stands in open floor and can be walked around. However the map transition occupies the locked door tile itself, so walking around it does **not** establish a lock bypass. The freestanding placement still looks unfinished.

Three other raw door-side alerts are exterior doors whose rear side is represented by a separate map, so wall behind them is expected. Two FATCO cell-area doors at (60,24) and (60,30) sit against the map boundary and merit visual cleanup, but were not counted as blocked required passages.

No unintended wall-hole progression bypass was confirmed in this pass. This is not proof that none exists under explosives, moved props, augmentation combinations, or old-save state.

## Evidence and rerunning

- [Geometry scan](J:/games/gameboycarl/tools/dxgeometryaudit.js), results [JSON](J:/games/gameboycarl/tmp/dx-geometry-audit.json).
- [Focused reproductions and duplication scan](J:/games/gameboycarl/tools/dxauditrepro.js), results [log](J:/games/gameboycarl/tmp/dx-repro-audit.txt).
- [35-map movement results](J:/games/gameboycarl/tmp/dx-walk-fast-audit.txt). The accelerated run omitted rendering/presentation while keeping movement, visibility, collision, and map updates.
- Ending results: [Dark Age](J:/games/gameboycarl/tmp/dx-play-audit.txt), [HELIOS](J:/games/gameboycarl/tmp/dx-helios-audit.txt), [Backstage](J:/games/gameboycarl/tmp/dx-backstage-audit.txt), [Above/cold](J:/games/gameboycarl/tmp/dx-above-cold-audit.txt).
- [Story transcript](J:/games/gameboycarl/tmp/dx-story-audit.txt), [key/keypad checks](J:/games/gameboycarl/tmp/dx-flows-audit.txt), [browser results](J:/games/gameboycarl/tmp/dx-browser-audit.txt).

The raw geometry JSON contains candidates, including the intentional transitions/vent route discussed above; use the findings here rather than treating every raw alert as a defect.
