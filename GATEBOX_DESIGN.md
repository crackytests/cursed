# GATEBOX: LIFE IN THE UNDERCITY (`gatebox/`)

**Pretend Co. · 1994 · 68k-X Home Computer (768×512 @ 4:3, 16-Color Ordered Bayer Dither out of 4096, YM2151 FM Audio)**

*Gunparade March + Lunatic Dawn II + Princess Maker 2 — A living-world cyberpunk sandbox RPG in District 09 beneath GateBox Mega City One (2039).*

Open [`gatebox/index.html`](gatebox/index.html) locally in any browser (zero build step; works cleanly over both `file://` and HTTP).

---

## 1. Setting & Lore Grounding (`ref/GATEBOX_MEGACITIES.md`)

Set in **District 09 ("The Sump")**, the multi-tiered Undercity beneath **GateBox Mega City One** in 2039:
- **Sub-Conduit Vault (`vault`, Tier -2):** Flooded cable vault beneath the old mall where **Original Face** broadcasts from a bolted CRT monolith beside **Spooky Ghost's** chalk occult-math sigils sealing the Red Curse.
- **Capsule Stacks (`tenement`, Tier -1):** Dripping corrugated concrete sleeping tubes where rent hits every 7 days.
- **Kiki's Smuggler Sluice (`baja`, Tier -1):** Rain-drenched freight tunnel opening onto Interstate 80 toward the neighboring **GateBox–Pizza Hut–Taco Bell** city (hot Gorditas, Baja Blast, and banned 1990s Leno/Conan VHS tapes).
- **Buried Prototype Mall (`mall`, Tier 0):** The half-crushed 1990s shopping mall over which Mega City One was built — storefronts converted into apartments, **Oba-chan Tama's** noodle counter, and **Early Yoko's** relay bench.
- **Conduit Foundry (`foundry`, Tier 0):** Brutalist ration-canning works and hydraulic metalworks led by union veteran **Foreman Kuroda Sato**.
- **Dr. Marrow's Ripper-Ward (`clinic`, Tier 0):** Biomechanical surgery bay lined with bone-ivory servo-limbs and green oscilloscopes.
- **Middle Layer Pod-Cathedral (`pods`, Tier +1):** Vertiginous vertical chasm of translucent biomechanical sleeping cocoons whose dreaming residents power the GateBox mainframe.
- **Lower Spire Compliance Gate (`spire`, Tier +2):** Polished obsidian-and-brass bulkhead dividing District 09 from **Commissioner Linda-09's** Executive Spire.

---

## 2. Core Mechanical Trifecta

### A. *Gunparade March* — 16 Autonomous Living Citizens & 16×16 Social Web
- **16 Fully Simulated Inhabitants:** `Kiki Baja`, `Spooky Ghost`, `Original Face`, `Early Yoko`, `Carl Denton`, `Commissioner Linda-09`, `Dr. Marrow`, `Foreman Kuroda Sato`, `Vex "Rust-Knife" Koga`, `Sera Voss`, `Hector Vance`, `Oba-chan Tama`, `Niko "Wire" Ren`, `Officer Gant`, `Mina Kujo`, and `Brother Null`.
- Every citizen has a real wallet (`credits`), `debt`, `salary`, weekly `rent`, 6 core stats, `stress`, `morale`, `heat`, daily 4-slot schedule, personal `ambition` progress bar (`0..100%`), and a live **16×16 pairwise relationship matrix** (`affinity`, `trust`, `tag`: `STRANGER`, `ACQUAINTANCE`, `FRIEND`, `PARTNER`, `ALLY`, `LOVER`, `RIVAL`, `ENEMY`, `DEBTOR`).
- Every time slot (`MORNING 07:00`, `MIDDAY 13:00`, `EVENING 19:00`, `LATE NIGHT 01:00`), all 16 citizens move dynamically based on shifts, financial desperation, stress, rivalries, romances, and ambitions — executing autonomous shifts, mutual loans, gossip/rumor propagation, shakedowns & brawls, Compliance arrests, faction defections, romances, and **Ambition Milestones** that reshape the district without the player.
- **Direct Social Verbs:** `CHAT`, `GOSSIP` (trade rumors that shift NPC-to-NPC opinions!), `GIFT ITEM`, `LEND / BORROW`, `BRIBE`, `EXTORT`, `RECRUIT CREW` (up to 2 active partners), `CONFESS / BOND`, `POST BAIL`, and `CONFRONT`.

### B. *Lunatic Dawn II* — Open-World Sandbox, Finances, Dynamic Contracts & Squad Skirmishes
- **No Scripted Plot:** Start from 5 origins (`Sub-Basement Drifter`, `Buried Mall Wrench`, `Disgraced Spire Clerk`, `Sluice Gutter-Runner`, `Conduit Signal-Listener`) with custom name and portrait, then live freely as a **Criminal**, **Union Worker/Guildmaster**, **Revolutionary**, **Corporate Executive**, or **Conduit Mystic** — or betray factions mid-run.
- **Dynamic Fixer Board:** Procedurally generates contracts bound to **actual live NPC states** (collecting real debts from indebted citizens, auditing real high-heat suspects, smuggling hot parcels, rallying workers, splicing pod-nodes, or delivering favorite gifts).
- **Economy, Cyberware & Housing:** Dynamic scarcity & lockdown pricing across 18 items (rations, contraband Gorditas & Banned VHS, weapons, bio-chitin armor, and Kishiro/Nirasawa cyber-augments), weekly rent with 8% debt interest, and 4 upgradeable residences (`Dripping Pipe Capsule` → `Buried Mall Loft` → `Foundry Iron Safehouse` → `Lower Spire Glass Suite`).
- **Tactical Turn-Based Squad Skirmish (`gbcombat.js`):** Fight alongside up to 2 recruited NPC crewmates using `STRIKE`, `CHROME TECH` (armor-piercing arc-shock + stun), `PARLEY / TALK` (de-escalate mid-fight without bloodshed!), `GUARD` (counter-strikes + SP recovery), `PATCH`, or `FLEE`. Defeated NPCs are sent to Dr. Marrow's Clinic for 3 days; defeated players wake on Marrow's table with a 45 Cr medical bill rather than a cheap game-over.

### C. *Princess Maker 2* — 7-Day Weekly Schedule Planner, Stats & 8 Multi-Axis Endings
- **Dual Time Control:** Play slot-by-slot in Free Roam OR open the **Weekly Schedule Planner (`[2]`)** to assign 7 days of Jobs, Training/Study, Smuggling, or Rest (with quick career presets), then run an animated day-by-day execution that automatically pauses whenever an **Emergent AI Director Event** interrupts.
- **Emergent AI Story Director:** Watches live district metrics (`Unrest`, `Ration Supply`, `Pod Quota`, `Red Rift`, `Heat`, `Debt`, live NPC rivalries & poverty) to synthesize unscripted branching scenes (`Buried Mall Riot`, `Compliance Sweep`, `Street Drama`, `Gutter Ambush`, `Late-Night Plea`, `Midnight Taco-Hut Convoy`, `Spire Executive Briefing`, `Red-Conduit Surge`, `Care Foreclosure`).
- **8 Life & District Endings** (sealable anytime once qualified, or at New Year 2040, with Endless Sandbox continuation + persistent `gb_undercity_meta_v1` Chronicles):
  1. `SYNDICATE SOVEREIGN`
  2. `SPIRE EXECUTIVE DIRECTOR`
  3. `ARCHITECT OF THE FREE SUMP`
  4. `PILLAR OF THE BURIED MALL`
  5. `GHOST IN THE CONDUIT`
  6. `INTERSTATE 80 LEGEND`
  7. `POD-SEDATED CITIZEN` (Burnout / Foreclosure Bad Ending)
  8. `SURVIVOR OF DISTRICT 09`

---

## 3. 68k-X Visual Aesthetic & Art Pipeline (Nirasawa × Kishiro × Otomo)

- **Hardware Target:** Native `768×512` 68k-X hi-res framebuffer (`pb/pbx.js`) displayed at 4:3 (1.125 tall pixel aspect ratio), subtle scanline grille, 16-dot Japanese PC bitmap font (`gbfont.js`), double-beveled riveted industrial windows, and 6 original YM2151-style FM synth tracks (`pb/fm.js`).
- **32 Bespoke Codex-Generated Illustrations → 50 Packed 16-Color Ordered-Bayer Assets (`gatebox/gbimg.js`):**
  - Generated via [`tools/gbgen.js`](tools/gbgen.js) (with strict quota-detection auto-pause) and converted via [`tools/gbpack.py`](tools/gbpack.py) using [`tools/hkconv.py`](tools/hkconv.py)'s CIE-Lab perceptual 16-color 4×4 ordered Bayer ditherer snapped to the 12-bit (4096-color) 68k-X gamut:
  - **9 Full-Screen `768×512` Location & Title CGs:** `bg_title`, `bg_tenement`, `bg_mall`, `bg_foundry`, `bg_baja`, `bg_clinic`, `bg_vault`, `bg_pods`, `bg_spire`.
  - **18 Keyed `168×212` Standing Portraits + 18 `52×64` Card Thumbnails:** 2 customizable player portraits (`player_drifter`, `player_tech`) + all 16 living citizens.
  - **5 Full-Screen `768×512` Dramatic Event & Ending CGs:** `cg_riot`, `cg_heist`, `cg_boardroom`, `cg_awakening`, `cg_alley`.

---

## 4. Controls, Files & Verification

- **Controls:** Full mouse support everywhere · `1–8` Bottom Command Dock shortcuts · `1–4` Event choices · `ESC` Back · `F` Fullscreen.
- **Saves:** Isolated `localStorage` keys (`gb_undercity_auto_v1`, `gb_undercity_slot_v1_1..3`, `gb_undercity_meta_v1`).
- **Headless Simulation & Harmony Audit (`node tools/gbtest.js`):** **10 PASS, 0 FAIL** — verifies all 50 packed 68k-X assets, 60-day autonomous AI simulation (16/16 wallets changing, pairwise relationship shifts, ambition milestones, rumor spread, emergent events), all Gunparade social verbs, Princess Maker 2 weekly schedule execution, Lunatic Dawn contracts/market/housing, tactical squad skirmish + Parley, all endings + save/load round-trip, and 6-track FM harmony/loop alignment.
- **Real-Browser Playwright Chromium Audit (`node tools/gbbrowser.js`):** **PASS, 0 console/page errors** — walks through Boot, Title, How To Play, Character Creation, District Map travel, Buried Mall Hub, NPC Interaction, 7-day Weekly Schedule execution, 16-Citizen Directory, Contracts, Market, District Balance, Reload/Continue persistence, Emergent Flashpoint Event (`cg_riot`), Squad Skirmish, and Ending Epilogue, capturing 13 visual audit shots in `gatebox/shots/`.
- **Official 1994 68k-X Promotional Trailer (`node tools/gbtrailer.js`):** Captures 14 shots (`1,554` frames @ `1280×720` 30fps = `51.8s`, 0 errors) combining live 68k-X gameplay framed in riveted X68000 CRT telemetry wings, all 8 vertical district plates, all 16 keyed citizen portraits, animated PM2 Weekly Schedule execution, live emergent riot flashpoints, and squad combat with a synthesized 48kHz stereo YM2151 FM × dark cyberpunk OVA soundtrack and 47 synced SFX cues:
  - [`gatebox/trailer.mp4`](gatebox/trailer.mp4) (`74.13 MB`, H.264 + AAC)
  - [`trailer/gatebox-life-in-the-undercity-trailer.mp4`](trailer/gatebox-life-in-the-undercity-trailer.mp4)
  - [`trailer/gb-contact-sheet.jpg`](trailer/gb-contact-sheet.jpg) & [`tools/shots/gb_trailer_contact.jpg`](tools/shots/gb_trailer_contact.jpg)

---

## 5. GATEBOX 2: "Somebody Lives Here" (upgrade, phases 0–4 built)

The idea: make the people deeper before making the map bigger. New citizens are marked **[NEW]**.

### Phase 0: voice pass & clean choices (built)
- All text was rewritten in the house voice (`ref/HOST_VOICE.md`): `gbdata.js`, every event, contract, wire line and milestone.
- Choice labels carry no stat numbers. A cost stays in the label as "(60 Cr)", and a skill check shows its odds (GOOD ODDS / FAIR ODDS / LONG SHOT). The numbers appear afterwards on the **WHAT CHANGED** card, which is built by diffing a before/after snapshot (`GBD.snap` / `GBD.diff`).
- Citizens greet you by state: `talk.broke/stressed/driven` alternate with the affinity lines.

### Phase 1: deeper, not bigger (built)
- **Stories** (`gbstory.js` `ARCS`): every citizen has one. That's 3 beats each for the original 16, plus 4 each for Rosa, Dez and Mercy.
  - A beat fires when its `need` passes, the citizen is where you are, and at least 2 days have passed since their last beat. It can also be opened from their screen ("! WANTS TO TALK").
  - Beats are paged scenes with choices. A choice can depend on flags set in other people's stories: Ghost↔Null, Marrow→Niko's sister, Linda→Sera, Tama names Rosa or Mina, Vex's apology needs "why".
  - A finished story is written to meta `lives`, which Phase 5 uses.
- **Scenes you walk in on** (`WITNESS` + `PAIR_SCENES`) replace the old street-clash event.
  - They come from the live 19×19 web: a feud (≤ −40), LOVERs, or a debt.
  - Both people speak in their own `say` lines.
  - Ten signature pairs (Face+Ghost, Tama+Vex, Kiki+Rosa, ...) have their own scenes.
- **FACE AT 1AM** (`FACE_SHOW`):
  - The sim logs the day's stories into `W.today` (arrests, brawls, loans, defections, romances, milestones, jobs, snitching, mercy, riots, story beats, Care use).
  - At 01:00 Face builds a show in host voice from up to three of them. It sometimes includes a call-in job, which raises that contract's pay.
  - The show only interrupts nights that touch you or people you know. Every show is kept as LAST SHOW [0]. During a planned week it goes into the log instead.
- **Contract approaches**: HAND IT OVER / TALK / LEAN ON THEM, SCOUT FIRST (+15, costs a slot), PAY THE PATROL/GUARD, PAY IT YOURSELF (covers the target's debt; counts as a mercy), FILE IT BLANK or TIP THEM OFF (audits), and SELL OUT (Compliance pays 1.2×, the client finds out, counts as snitching).
- **WANTED** (heat ≥ 70): Spire-owned places won't sell to you or hire you, sweeps get likelier, and bribes cost double. **BARRED** (rep ≤ −30 with a place's owner) works the same way.
- **Crew loyalty** (0–10, starts at 6):
  - −2 when your rep with their faction drops by 8 or more in a day; +1 when it rises.
  - At 8 or more: +12 Cr per shift and +4 attack.
  - At 0 they leave in the night with 10% of your credits.
- **Titles from deeds** (see YOU [9]): NEIGHBOR, COMPANY MAN, SHAKEDOWN ARTIST, BAIL BONDSMAN, BRAWLER, SOMEBODY, YOUR OWN AUTHOR, WELL CARED FOR, REGULAR LISTENER. Each comes with a small edge.

### Phase 2: GateBox Care / Authorship (built)
- **MERCY-09** [NEW] is the Care unit in a jar that comes with your lease. She is fixed at your home and can't be fought, recruited or extorted.
  - Every event that has a "care" answer marks it.
  - ASK MERCY [M] picks that answer for you (stress −8, Authorship −5).
- **Authorship** starts at 100 and sets how much Mercy filters:
  - 70+: you see everything.
  - 40–69: one option is hidden.
  - 15–39: you see her pick and one other.
  - Under 15: you see only her pick.
  - PUSH BACK [P] shows everything again, at a stress cost (+6/12/20) and for +2/3/4 Authorship.
  - Picking a non-care answer gives +1.
- Other things that cost Authorship:
  - She covers short rent with a Civic Stipend (−8, pod quota +1); you can turn this off on the YOU screen.
  - MERCY PLANS the week (−6).
  - QUIET MODE at stress 80 or more.
  - Gossip with her (−2).
- Below 40 the capsule art changes to the spotless `bg_tenement_care`. At 0 she offers you a berth (the pod ending).
- Her story branches:
  - She learns: she asks you why, then hears Tama's first "no", then asks you to unplug her. Unplugged (`mercy_free`), she stops filtering, joins the Guild, and romance opens up.
  - She soothes (Authorship under 40): it ends at the berth.

### New citizens
- **Rosa Gordillo** [NEW] (Guild): a line cook who defected from the franchise in City Two. Her story is "A Dish With No Name": a rival of Kiki, a franchise cease-and-desist, opening night (`cg_kitchen`).
- **Dez Pell** [NEW] (Rebel): woke up in Pod 2216 and still reads as asleep, so he can't be arrested, has no heat, and pays no rent. His story "Form 9-A" ties into Niko's sister and Linda (`cg_pod_wake`).
- **MERCY-09** [NEW] (Corp, then Guild if unplugged): see Phase 2.

### Phase 3: every year different (built, `gbwide.js` + `gbstory2.js`)
- **Omens.** The year rolls two of ten, for example RATION FAMINE, COMPLIANCE AUDIT, LENO TAPE CRAZE, WET YEAR, OPEN ROAD, RED YEAR, A LONELY YEAR.
  - Each one moves prices, pay, stress, sweep odds, heat or Mercy's pull, and weights the deck.
  - A new year (day 337) rolls new omens and a new rival. Face reads the omens on air.
- **The other hustler.** Each year brings a new one: Ozzie Crane (corp), Dolores "Dee" Varga (crime) or Pim Lasko (union).
  - They roam their three places and take contracts off the Board.
  - At 70+ power they own their turf, and prices there go up 15%.
  - Every contract you finish knocks their power down.
  - When they're at your Board, the hub shows a button. You can:
    - talk;
    - take a job back (a check);
    - settle it outside (a check; win and they leave the district);
    - split the board (needs 16 affinity; you get a 25 Cr weekly cut);
    - walk away.
- **The deck.** 42 "little things": 30 in City One, 12 in City Two. Each has needs (place, time, who's here, debt, menu standing, items, flags).
  - Weighted by omen tags, and never one of the last 8 drawn.
  - `{A}` is bound to somebody actually standing there.
- **Fronts.** Five kinds: THE SWEEP, QUOTA DRIVE, THE STRIKE, RATION CUT, RED NIGHT.
  - Each is called 7 days ahead on the wire, at least 28 days apart. An omen can favor one.
  - Citizens sign up through faction, their affinity with each leader, and how much they like you. Your crew follows you.
  - DISTRICT → THIS YEAR shows both sides and lets you join one or stay out.
  - On the day the scene runs. Strength comes from grit + nerve + faction influence, and your side gets a push. The result moves influence, unrest and lockdown, and the wire says who won.
  - A front you miss still happens.

### Phase 4: INTERSTATE 80 (built)
- **The road.** Kiki's van leaves from Baja Sluice for City Two and comes back from Lot 3.
  - The fare is 60 Cr, free if Kiki likes you (aff 25+) or under the OPEN ROAD omen. You can carry crates.
  - The trip is three legs drawn from twelve: dust storm, toll, a hitcher, a flat, a dead mall, radio, the joint checkpoint, the billboard, another van, driving at night, a car in trouble, stars.
  - Each leg takes a time slot. Crates pay out on arrival, and some legs cost you one.
- **City Two** (Gordita Boulevard / Wendy's Plaza): six places with their own map, board, jobs, homes, shops and music.
  - Places: Gordita Boulevard, Wendy's Plaza, The Window (Ration Control), Baja Bottling Works, Franchise Family Blocks, Drive-Thru Lot 3.
  - Food instead of pods. MENU standing (0–100, shown in the top bar) sets your daily allotment:
    - 30+: HP and less stress.
    - 70+: twice the stress relief and cheaper food.
    - Below 30: a bad beep and more stress.
  - Window and Bottling shifts raise your standing. Lupe's back kitchen and heat lower it.
  - Gorditas are cheap there. Leno tapes sell high.
- **Six new citizens** [NEW], each with a 3-beat story:

  | Citizen | Faction | Who they are | Story |
  |---|---|---|---|
  | Della Tri | corp | district-manager android | One Memo |
  | Hollis Pratt | union | bottling line lead | Not a Flavor: the franchise renamed his union Team Fizz |
  | Lupe Navarro | crime | back-kitchen cook; Rosa's old line partner | A Kitchen With a Door |
  | Benny Ocampo | occult | sits at the speaker post where Face's show leaks up the interstate | Hear the Order |
  | Tico Ruiz | crime | sauce smuggler; Kiki's partner | The Hot One |
  | June Park | rebel | 71, plaza historian with tapes | Put the Plaque Back |

  There are four new pair scenes across the two cities.
- **Moving.** You can lease the Franchise Family Unit, but only while you're in City Two. Homes, travel and schedules are per city. Your week swaps when you cross.
- **New ending: A LIFE ON GORDITA BOULEVARD.** Live in City Two with Bond 50+ with two neighbors there.
- **The chicken city.** Tico drives you from Lot 3 (two legs) to test Face's microwave-chicken rumor. The fryers are on the floor with everyone. The microwave is upstairs on the executives' sky-bridge.
- Art wave 5 (`tools/gbgen.js wave=5`, 18 images): seven backgrounds, `cg_kfc_city`, `cg_front`, six citizen portraits and three rival portraits.

### Phase 5: Everybody Lives Here (Taikō Risshiden-style, built)
- Seeing a citizen's story through (meta `lives`) unlocks their life. NEW GAME -> LIVE AS SOMEBODY opens a 5×5 picker (locked lives are silhouettes). `?alllives` in the URL unlocks all 25 for testing.
- Playing as X (`createWorld({ lifeId })`, `GBL.setup`):
  - X is removed from `W.npcs`; everybody's `pRel` comes from X's row of the web (a LOVER becomes your partner), then that row is deleted. `GBD.ensure` and `GBW.ensure` never re-add X.
  - X's home (life homes for the Sluice, Vault, clinic and window, hidden from the market), wallet, debt, stats, +40 rep with their own faction, a week built around their job, and their role as career title. City Two people start in City Two, already registered.
  - Mercy starts free (no ASK MERCY); Face has no 1 AM show (you are the show); Kiki drives her own van for free with a neighbor riding shotgun; Tico skips the KFC truck.
- Role command: once a day at their place, `★ <CMD>` in LOCAL ACTIONS (shows ambition %). It costs a slot and opens one of three role scenes (`LIVES[id].jobs`, kind `role`). Choices carry `fx.amb` (scaled ×0.6 in `GBL.fx`); a life takes about 20–35 role days.
- At 100% a `life_done` scene offers to close the book on the life (`ENDING_MAP['life_<id>']`, its own epilogue) or keep living (offered again a month later). CHRONICLES shows LIVES LIVED.
- Content that needs X as a separate person is skipped by `GBL.mentions` (arc beats, deck cards, pair scenes, fronts, road legs, rival lines, greetings and TALK lines). Board givers, riot/sweep speakers and ending checks fall back to whoever is left.

### Files
- `gatebox/gbstory.js`: content (arcs, scenes, show copy, titles, Mercy lines).
- `gatebox/gbdeep.js`: rules (`GBD.*`).
- `gatebox/gbstory2.js`: phase 3–4 content (City Two arcs, omens, rivals, deck, fronts, road).
- `gatebox/gbwide.js`: phase 3–4 rules (`GBW.*`): year, rival, deck, fronts, road, City Two board and allotment.
- `gatebox/gblife.js`: Phase 5, `LIVES` (25 lives: intro, role command, 3 role scenes, epilogue) and rules `GBL.*`.
- `gatebox/gbtalk.js`: `TALK`, extra things people say (more per tier, a 1 AM line, lines about a neighbor standing there). `npcGreeting` rotates the pool by time slot.
- Relationships: one partner each (you count), citizen couples need two adults within 15 years (androids and Mercy don't pair up), feelings soft-cap near the ends. Old saves are cleaned up on load.
- Hooks in `gbsim.js` / `gbcombat.js`.
- Screens in `gbview.js` (event pages, WHAT CHANGED card, FACE AT 1AM, approach picker, YOU).
- Old saves are upgraded on load by `GBD.ensure`.
- Art wave 4 (`tools/gbgen.js`): `p_rosa`, `p_dez`, `p_mercy`, `bg_tenement_care`, `cg_broadcast` (Face from `ref/old-face.webp`), `cg_pod_wake`, `cg_kitchen`, `cg_witness`.
- Verify:
  - `node tools/gbtest.js`: 35 checks (the 35th plays every life 120 days, then seals it). Every story (25) can be seen to its end; text fits (every box a player reads); tiers, rent, sleepers, WANTED, loyalty, save upgrade; 720 sim days; omens, rival, deck, fronts, both road trips, KFC, the franchise ending; citizen data whole; extra dialogue fits and rotates.
  - `node tools/gbplaytest.js steps=5000 runs=3 shots=1`: Chromium bot that plays like a person and logs every drawn string; flags cut text, bad tokens, page errors. `lives=1` starts each run as a different citizen.
  - `node tools/gbbrowser.js`: Chromium, 54 shots in `gatebox/shots/` (25–40 are phases 3–4, 41–54 are lives).

## Phase 6: last jobs, money, RERUN (2026-12-24)

- **Endings are jobs** (`PLANS`, `GBM.begin/startStep`). DISTRICT rows open a plan screen with a checklist (`GBM.reqs`): 60 days in town, rep 75-80, two finished stories from a list, money, plus one thing particular to that ending. Then three setups in three places (4 days apart, 0-2 points each) and a night in three parts. Checks get +3 per setup point and +5 per crew member, -10 flat. 4 of 6 points wins. Losing costs something and you can go again in 10 days. Letting Mercy choose every time never wins.
- New Year's Eve (`NYE`) is the survivor ending: three scenes you can't fail. A citizen's own ending is three scenes (`LIFE_DAY`) with whoever likes them most and least; 3 of 6 points.
- The ending screen has three pages: the moment, the epilogue, where everybody ended up (`GBM.fates`, from real sim state).
- **SPEND IT** (Market tab): 10 district works (permanent rule changes), 10 comforts, 9 nights out. BUY SOMEBODY OUT costs 100 more every time, so there's always something to pay for.
- **RERUN**: somebody's good day, skimmed off pod coolant. Big stress relief and +10 on checks that day; builds a habit (tolerance, shakes, lost days). Neighbors 21+ can get hooked: help them or sell to them. Never a gift. A card chain finds out GateBox lets it out on purpose, then: weld it shut, tell the show, take it over.
- **Variety**: 2 gigs on the Board (jobs that open a scene, 15), 5 more sweeps and 3 more riots on a rotation with cooldowns, 12 more little things plus 8 RERUN cards, deck chance .15 to .22.
- Practice slows: shift rep at 40 and 70, Board rep at 50, stats at 45, 65 and 80. Life ambition scale is now x0.45.
- Files: `gatebox/gbmore.js` (content), `gatebox/gbmore2.js` (rules, `GBM.*`). `PART=0/4 .. 3/4 node tools/gbtest.js` runs the suite in parallel quarters.

### FACE AT 1AM, rebuilt (2026-12-24)

- All of Face's on-air copy is in `gatebox/gbshow.js`; rules are `showDue / buildShow / answerShow` in `gbdeep.js`. Replaces the old nightly show described above.
- Airs once a week (about 56 a year). A riot, a front or the KFC trip can bring a special after 4 days. It no longer gets swallowed when you run a planned week.
- Each show: up to three different kinds of news, one bit from `SHOW_BITS` (39: an argument, a caller, or Ghost), a question you can answer (or just listen), then sign-off and maybe a job. Bits don't repeat until he's done all that fit; some wait for the right week (an omen, your bank balance, high unrest). Lines are picked by longest unused.
- What he believes: `ref/HOST_VOICE.md` section 4b. He likes trade. He's against force, lying and deciding for people. He says the hard thing plainly.

### TODO: new images (not made yet, Codex was out of quota until Dec 26, 7:02 PM)

Nine pictures are written up as wave 6 in `tools/gbgen.js`. The game asks for them by name already and shows an older picture until they exist (`CG_FALLBACK` in `gbmore.js`), so no code changes are needed.

| Image | For | Standing in now |
|---|---|---|
| `cg_fin_table` | Syndicate, THE EMPTY CHAIR | `cg_heist` |
| `cg_fin_hearing` | Executive, THE HEARING | `cg_boardroom` |
| `cg_fin_gate` | Revolution, THE GATE | `cg_riot` |
| `cg_fin_charter` | Guild, THE CHARTER | `cg_front` |
| `cg_fin_signal` | Conduit, THE RADIO IN THE WALL | `cg_awakening` |
| `cg_fin_road` | Interstate, THE LONG RUN | `bg_i80` |
| `cg_fin_menu` | City Two, THE NIGHT THE MENU WENT DARK | `bg_gordita` |
| `cg_newyear` | New Year's Eve | `cg_broadcast` |
| `cg_rerun` | the drug | `bg_tenement_care` |

1. `CXMODEL=gpt-6.1-sol node tools/gbgen.js wave=6 jobs=4`
2. `python -I tools/gbpack.py`
3. `node tools/gbbrowser.js`, then look at shots 13, 55-62.
