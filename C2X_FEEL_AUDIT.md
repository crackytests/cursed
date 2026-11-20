# C2X bonus carts — feel audit and fix plan

19 November 2026. Read this before touching any bonus cart. It replaces the "add more stages" direction in C2X_BONUS_CARTS_GLM_PLAN.md / C2X_CART_RECOVERY.md with one rule: **a cart is not done until it plays like its family, and stage count does not matter until then.**

## 1. The real problem

The October expansion and recovery measured the wrong thing. Ledgers count definitions (471), traversal passes (191) and render draw calls (2.7M). None of that measures whether Super Carl Bros. feels like Mario or Hedgecarl feels like Sonic. The bots prove you *can* finish a course, not that it plays right.

Root cause: **every cart runs Carl's own body.** `playerUpdate()` in `c2x/xplat.js` is the CARL 2 EXTREME movement, and the families only nudge it:

| | Carl base (`LIMIT`, xplat.js:11, :197) | What the family adds | What the family is missing |
|---|---|---|---|
| Walk | top 2.1 px/f, accel .35, ground friction .68 (stops in ~4 frames) | plumbers: nothing | Mario: no run button, no momentum, no skid. Carl stops dead; Mario slides. |
| Jump | vy 5.7, grav .32, early release +.45 | plumbers +1.5 vy (~5 tiles) | Mario: run speed doesn't raise the jump; air control is full Carl. |
| Attack | A = bong boomerang + hookshot, C = flamethrower | `nolite` only on smb2, sml2, smw2, all Sonic | SMB, SML, SMW, SMB3, Mega, X, Vania, Kirby still throw the bong and use the lighter. Vania's whip outfit literally says "IT IS STILL A BONG". Mega's buster is the bong. |
| Terrain | 16px square grid, **zero slopes** (no `slope` anywhere in c2x/) | Sonic: loops are scripted entities, speed pads | Sonic without slopes is a fast flat runner. No slope gain/loss, no rolling downhill, no ramps launching you. This is most of why the Hedgecarl carts don't feel right. |
| Speed | — | Sonic top 4.4 (xhedge.js:33), ground accel .1 | Sonic top 6, roll ~16; accel .047, low ground friction. Current numbers are too high on accel and too low on top speed, so it feels twitchy and slow at the same time. |
| Kirby | — | `PUFF`: second jump = one slow float | No inhale, no spit, no swallow, no copy. Carl says "I'M NOT INHALING." as the joke, but that removes the game. |

So the content in the expanded carts is mostly fine. The bodies are wrong. Fixing the body per family fixes every stage in that family at once; adding stages on a wrong body multiplies the problem.

## 2. Current state (checked today)

- Everything from the October expansion is **uncommitted**: xcarts, xmario, xsmw2, xhedge/2/3, xmega, xvania, xcarby and 13 check tools are untracked; xbonus.js lost ~1,100 lines vs HEAD (moved into the family files). One bad checkout loses all of it. **Commit this state first** (c2x/ + tools/c2x* + C2X_*.md only; other projects are dirty in the same tree).
- 16 carts on the shelf, 14 catalog entries with no stages. Twelve "expanded", four 5-stage prototypes (mega, mx, vania, kirby).
- Check suites: see §7 for today's results.

## 3. Per-family body spec

Each family gets its own movement function, selected by `RULES`, called from `playerUpdate()` where `speedRun()` is called today (xplat.js:196). Keep Carl's base for the main game only. Numbers are per 60 Hz frame at 16px tiles; the source games use near-identical scales, so use them as starting values and tune by hand.

### Plumber (`mario`: smb, smb2, smb3, sml, sml2, smw, smw2)
- **Run button.** Hold A to run (that's the SNES/NES layout: B jump, Y/B run). Walk top 1.5, run top 2.5 (smw "P-speed" 3.0 after ~1 s of running). Accel ~.06 walk / .09 run. Release: decel ~.05, not ×.68.
- **Skid** when reversing at speed (decel .2, skid dust + sfx). This single thing is most of the "Mario" feeling.
- **Jump height scales with horizontal speed**: vy 4.0 standing → 5.0 at full run. Hold-B lowers gravity on the way up (~.12 held / .45 released). Air control at half ground accel, can't exceed current run cap in air.
- **Stomp** is the main attack. Remove the bong and lighter from every plumber cart (`nolite: 1`, and no bong unless fire power: A while small/big = run, A tap while fire = fireball, which plumbFire already does).
- smb2 keeps pick/throw (already works) but uses the same run/skid body. Its four characters change jump/float only (DREAMERS already does that).
- sml: lighter body (GB feel): no skid, slightly floatier.
- smw: spin jump on C, cape float on held B after P-speed. smw2: flutter on held B (exists) + egg aim.

### Speed (`hedge`: son1, son2, hc3, son3, soncd)
- **Slopes first.** Add 45° and 22.5° slope tiles (e.g. `/ \ ( )` — check SOLID string at xplat.js:57 for free chars) with height-map collision. Gravity along the slope: `vx += .125 * sin(angle)` on ground, `.078` while rolling uphill / `.3125` rolling downhill. Without this no amount of stage work makes it feel like Sonic.
- Numbers: accel .047, decel 0.5, friction .047, top 6 (rings carts), roll friction .023, roll top 16, jump 6.5, grav .21875, air accel .094.
- Loops become real slope geometry where possible; keep the scripted loop entity only for full 360s.
- Ring loss: scatter rings on hit (check `RULES.rings` already handles "no bux no mercy" — verify the scatter, it's the Sonic feel of getting hit).
- Camera: look-ahead in the run direction (Sonic camera leads; Carl camera centres). Small change, big feel.

### Robot (`mega`: mega, mega2-4, mx, mx2-3)
- **No acceleration**: walk 1.375 constant, instant stop (a 1-frame "inch" step when tapping). Jump vy 4.87, grav .25, full air control.
- **Buster**: A fires a straight pellet, max 3 on screen, no boomerang. Remove bong + lighter.
- **Knockback on hit** + i-frames, spikes = death (exists).
- mx: dash (exists), wall slide + kick (exists), charge (exists) — move the charge to the buster, not the bong.
- Weapon get + menu (Start) + weakness table. This is the core loop of the series and doesn't exist yet. Without it mega/mx are "platformer with a robot skin".
- Stage select screen (8 portraits, any order). Then fortress chain.

### Whip (`vania`: vania, vania2-4, vrondo, vsymph)
- **Whip**: A = 16-frame attack with ~6 windup frames, then a 40px horizontal hitbox for ~4 frames; Carl is rooted while whipping on ground. No bong, no lighter.
- Walk 1.0 constant, committed jump (exists), **knockback flings you backward in a fixed arc on hit** (the famous pit death).
- **Stairs** (diagonal, up/down to board, can't jump off). Required for anything to look like Castlevania.
- Hearts + one subweapon on Up+A (axe arc, dagger straight, holy water fire). Candles drop them (candles exist).
- vania4: 8-direction whip + whip-hang on rings (reuse the ring/hang code from the base game — it already exists). vsymph: different body entirely (free air control, backdash, RPG stats) — treat as its own family later.

### Round (`kirby`: kirby, kadventure, kdream2, kstar, kdream3)
- **Inhale**: hold A = suck cone (~40px), pulls foes/blocks, mouth-full state. A again = spit star (projectile), Down = swallow.
- **Float**: multiple puffs (up to ~6) with slow fall, A while floating exhales an air puff (exists) and ends float.
- Slow walk 1.0 with dash on double-tap. Slide on Down+B.
- kadventure on: swallow gives copy ability. Start with 4 (fire = reuse the lighter, cutter = boomerang = reuse the bong, spark, stone) — the existing Carl tools become abilities, which is also the funny version.

## 4. Per-cart verdict

"Body" = needs its family body from §3. "Fix" = cart-specific work after the body.

| Cart | State | Verdict / what makes it feel like the game |
|---|---|---|
| smb | 32 stages, full clear | Body. Remove bong/lighter. Then retune pits/lifts for run-jump distances (runs will be longer than Carl's). Keep. |
| smb2 | 20 stages | Body. Already has the right core (pick/throw). Check character jump differences feel distinct. |
| smb3 | 65 stages, "recovery" | Body + P-meter flight for raccoon. Missing the overworld map and world finales; **build the map before more stages** — the map is SMB3's identity. Cut stage count if needed. |
| sml | 12 stages | Light body. Good scope. Least work in the plumber family. |
| sml2 | 34 defs | Body. Map/zones already exist. Keep. |
| smw | 72 nodes, linear | Body + cape. A linear 72-stage list doesn't feel like SMW; needs the branching map + switch palaces. Consider cutting to ~30 good nodes with real branches. |
| smw2 | 54 stages | Body (flutter/egg exist). Bosses are shared "enlarged" bosses — need distinct ones. Lower priority. |
| son1, son2, hc3, son3 | 12–24 acts | **Slopes + speed body first.** Then rebuild the first act of each by hand on slopes and check it feels right before converting the rest. Expect most current acts to need terrain rework because they were authored for a flat grid. |
| soncd | 21 + 56 variants | Same. The 56 era variants are palette/enemy swaps — that's the multiplication problem. Freeze until son1 feels right. |
| mega | 5-stage prototype | Body + buster + weapon get + stage select. Then 8 robot masters + fortress. Highest value of the unbuilt work. |
| mx | 5-stage prototype | Has the best existing feel pieces (dash/wall/charge). Move charge to buster, add stage select/armor. |
| mega2-4, mx2-3 | none | Don't build until mega/mx pass the feel check. They share 90% of the code; each is then mostly stages + bosses + one new mechanic (mega2: none, mega3: slide + dog, mega4: charge, mx2: hunters, mx3: second character). |
| vania | 5-stage prototype | Body (whip, stairs, knockback, subweapons). Then 6 blocks. |
| vania2-4, vrondo | none | After vania. vania4 = 8-way whip + hang. vrondo = vania body + second character + branches. vania2 is a town/day-night game: different structure, build late. |
| vsymph | none | Different genre (metroidvania RPG). Biggest single item on the list. Build last, or cut. |
| kirby | 5-stage prototype | Body (inhale/spit/float). |
| kadventure, kdream2, kdream3 | none | After kirby + copy abilities. |
| kstar | none | 6 mini-games in one cart. Build last, or cut. |

## 5. Fix order

1. **Commit the current state** (scoped to c2x/, tools/c2x*, C2X_*.md). Nothing else until this is done.
2. **Feel harness** (one tool, `tools/c2xfeel.js`): for each family, drive the real `playerUpdate()` with scripted input and print numbers: frames to top speed, top speed, stop distance, jump height standing/running in tiles, max jump distance, skid frames. Assert each against the §3 table with a tolerance. This is what was missing in October — it's the only automated check that measures "feel".
3. **Plumber body** → smb. Hand-play smb 1-1..1-4 in Chrome (the user, or me via claude-in-chrome). Fix gap distances that the new body breaks (c2xreach/c2xplay will find them). Then roll the body to sml, smb2, sml2, smb3, smw, smw2 in that order, rerunning each cart's bot.
4. **Mega body + buster + weapon/stage select** → mega, then mx.
5. **Whip body + stairs** → vania.
6. **Inhale body** → kirby.
7. **Slopes + speed body** → son1 first act by hand → rest of son1 → son2 → hc3/son3 → soncd. Slopes are the biggest engine change, so they come after the cheaper wins, but they're the biggest feel gain for five carts.
8. Only now: sequels in each family (mega2-4, mx2-3, vania4, vrondo, kadventure, kdream2/3), each built on its finished body.
9. Last or cut: vania2, vsymph, kstar (different structures, not reskins).

Each step: harness passes → bot clears the cart (`CART=<id> ASSIST=0 node tools/c2xplay.js`) → 5 minutes of real hands in Chrome → commit.

## 6. Stop doing

- No more definition counts, terrain-uniqueness percentages or draw-call totals as progress. Progress = carts that pass the feel harness and a human run.
- No timeline/era variant generators (soncd's 56) until the base course is good.
- Don't build sequels on a body that hasn't passed.
- Don't keep the bong/lighter in a cart "for the joke". The joke is Carl's lines and the parody names; the controls have to be the real game's.

## 7. Check results today

- `node tools/c2xcartcheck.js all`: 675/675 PASS, exit 0.
- `node tools/c2xvarietycheck.js`: 16/30 playable, 2 repeated terrain groups (sml6/sml12 vehicle entry, shared boss arena floor — intentional).

So nothing is *crashing* right now: the October repairs hold. What's left is entirely §1 — wrong bodies and missing core mechanics — which none of these suites test.

## 8. Progress log

**19 Nov 2026 — plumber body landed (step 3, first pass).**
- `plumbRun` / `plumbJump` / `plumbGrav` in `c2x/xmario.js`, hooked from `playerUpdate()` for every `RULES.blocks` cart. SMB1 numbers: walk 1.56, run 2.56 (hold A), skid with dust, standing jump 4.3 tiles, full-run jump 5 tiles, hold-B float. Dino Island always runs (no run button). Ice courses scale accel/skid ×.4.
- Bong and lighter removed from all seven plumber carts (A = run / fireball / Dino tongue; `nolite: 1` everywhere). Air meter off for plumbers.
- Bosses in Land 2 (4) and Bros. 3 (2) now take stomps; they were only hittable by the bong. Axe bosses and SMB2's vegetable bosses are unchanged.
- `tools/c2xfeel.js`: all 6 plumber carts PASS. Before: SMB reached top speed in 6 frames, stopped in 4 px, no run.
- `c2xcartcheck.js all`: 675/675 after updating six tests that encoded Carl inputs (walk-only reach, bong attacks). Every one was a test-input change; the game routes they check still hold.
- Planner (`c2xbfs.js`) gained run-held macros; bot (`c2xplay.js`) stomps foes ahead in plumber carts.

**19 Nov 2026 (later).**
- Fixed (all carts): a successful boss stomp also cost a heart — Carl still overlaps the boss on the frames after the bounce, while rising, which `bossTouch` counted as contact. Now an 12-frame grace after a bump (`xbonus.js`).
- Title: hold DOWN + START unlocks the bonus shelf (`XMETA.bonus`, separate from clears).
- Bot status on the plumber body: smb3 and smw2 full clears; smb clears to 8-2; smw first castle; sml2/smw castle B/smb2 snake/smb 8-2 boss not yet beaten by the bot. Cause: the bot's plumber boss AI (stomp timing onto a 20px moving target), not the bosses — a scripted drop lands the stomp cleanly. sml4 stalls at the fish-on-ledge section (bot swim steering). **Needs a human pass on these four bosses before more bot work.**

**19 Nov 2026 — MEGA CARL rework (b85ea70 + tuning).**
- Robot body: walk 1.375 / X 1.5, no momentum, jump-release cut, grav .25. Jump 5.3 (3.2 tiles, MM1 is 2.8) because the stages are built on 3-tile walls. `c2xfeel.js` mega + mx PASS.
- A = buster (3 on screen, bounces off hats; player shots cancel enemy shots one-for-one), C cycles owned weapons, energy per weapon (refill at stage start + bux). Bong/lighter gone from mega/mx.
- Six masters (`robotMaster` + own think()): Memo, Fax, Paper, Staple, Toner, Shred; weakness loop memo←shred←toner←fax←paper←staple←memo; 14 HP (buster 1, weak 4) like MM's 28 bars. Fortress ends at Dr. Wilee's desk (28 HP, jump-shot reachable, dives every second pass).
- Ladders: tile '!' (L was taken by the night-light foe). Stage select is a scene-level (`def.scene`, hooked in playLevel), route via `megaNext`.
- Verified: each master spawns and dies to its weak weapon with real inputs in 5–10 s; Wilee dies to buster in ~26 s (invincible probe). Bot clears Memo's whole stage but loses his fight (crude boss AI); masters were slowed after it. **Needs a human run of all six + fortress.**
- Not done: MX (only body/buster/weapons, no masters/select yet), fortress stages 3–4, refights, E-tanks.
