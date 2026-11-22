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
