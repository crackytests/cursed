# KING OF WARDRAGON PASS (`kdp/`)

*Pretend Co. Chronicle Series · 1999 · Post-War War World Myth-Strategy*

Open [`kdp/index.html`](kdp/index.html) locally in any browser (zero build step; works cleanly offline over both `file://` and HTTP).

---

## 1. Premise & Continuity (Chrome Force / Post-War War World)

A faithful **King of Dragon Pass** (A Sharp, 1999) clan-governance, diplomacy, raid-planning, and interactive Heroquest strategy simulation set in the **post-War War World** of *Chrome Force* (`cf/`, `cf2/`, `signalhold/`), rendered as a cohesive **1970s–1980s Franco-Belgian *bande dessinée* graphic-novel folio** fusing **Moebius (Jean Giraud)** *ligne claire* sunlit ochre-and-turquoise architecture with **Enki Bilal** chalk-pastel oxidized-slate melancholy.

- **Canon Guardrails Respected (`CF_DESIGN.md` & `ref/DARK_NIGHTS_METAL_AND_WAR_WORLD.md`):**
  - The stream's own cast never appear as literal NPCs — they exist solely as distant **Before-Time Myth, Pantheon, Archives, and Heroquests**:
    - **The Signal (`え`)** — the One Who Belonged to Himself, who walked freely through the Gate of Leaving.
    - **Saint of the Sheet** — astral founder who taught spirits to step free of dying bodies and inhabit machines.
    - **Lady Y.** — remembered only from plaques signed `"Y."` in the Ordered Gardens, architect of order and unsettlingly helpful supervision.
    - **Mother Materia** — the bittersweet myth of the self-repairing bioroids (`"a Linda, not the Linda"`), reclaimed by free menders who stitch bodies without erasing identity.
    - **Iron Tycoon X** — stamped `"X"` on ancient titan rivets and heirloom red visors warning `"No spoilers."`
    - **The First Courier** — patron of green-skinned desert messengers swearing by the Unbroken Route.
  - All **14 Nobles / Clan Ring Advisers** and **8 Neighboring Clans** are original post-War inhabitants in the *Chrome Force* house style (chrome centaurs, CRT-screen clerics, sheet-spirits inside brass salvage walkers, free rose-haired bioroids, little green couriers, speaker-headed smiths, retired holo-archivists, and glass-flat rail scouts).

---

## 2. Core *King of Dragon Pass* Systems Implemented

1. **7-Myth Clan Creation Questionnaire + 3 Quick-Start Presets:**
   - Answer seven illustrated ancestral questions spanning the Long Silence, the One Who Walked Away, the Rose-Haired Stranger, the Oldest Scar, the Hearth Relic, the Twitching Titan, and the Clan Creed — directly shaping starting population, lancers, steeds, structures, feuds, Signal Magic, and known Myths (or launch immediately with *Clan Signal-Rib*, *Clan Chrome-Lance*, or *Clan Hollow-Sheet*).
2. **5 Atmospheric Seasons & Annual Dead-Air Sacred Time:**
   - **Static**, **Signal**, **Salvage (Harvest)**, and **Glass-Frost** (2 Clan Actions per season + reactive illustrated Council Events), culminating in **Dead-Air Season** (Sacred Time) where you allocate annual **Signal Magic** across 8 clan priorities (`Hydro-Harvest`, `Chrome Steeds`, `War & Defense`, `Diplomacy`, `Caravan Trade`, `Craft & Forging`, `Heroquesting`, `Mysteries`) and receive a yearly Pass Omen.
3. **7-Seat Clan Ring & Live Council Deliberation:**
   - Appoint any 7 of 14 unique painted notables onto the Clan Ring and designate your **Clan Chief**.
   - On every Council Event, **all 7 seated advisers** offer distinct, in-character commentary tailored to their personality, Patron cult, and skills (with a gold `★` highlighting the Ring's highest specialist for that dilemma).
4. **7 Governance Screens (`[1]`–`[7]`):**
   - **`[1] HOLD`:** Panoramic view of Signal-Rib Hold inside the curving titan ribs with clickable hotspots, live 4-way Workforce Allocation sliders, 8 buildable Clan Structures, Lancer outfitting, and Wardragon Hum tracker.
   - **`[2] CLAN RING`:** Full 7-seat Council roster with painted portraits, 6 KoDP skills (`LEAD`, `WAR`, `TRADE`, `LORE`, `SIGNAL`, `CRAFT`), Chief switching, and Reserve Noble seating.
   - **`[3] PASS MAP`:** High-resolution illustrated cartographic map of Wardragon Pass overlaid with interactive pins for all **8 Neighboring Clans** (*Ironmane Riders*, *Glassreach Weavers*, *The Static Choir*, *Serenity Assessors*, *Pink Ossuary*, *Ash-Sea Skimmers*, *Courier Roost*, *Pale Wardens*), live Trade Route / Tribe lines, and **6 Frontier Exploration Sites**.
   - **`[4] DIPLOMACY`:** Send Trade Caravans, Gifts, Permanent Trade Routes, Call In Favors, Settle Feuds, Demand Tribute, Swear Alliances, Invite Clans into your Tribe, Convene a **Tribal Moot**, and **Claim the Crown of Wardragon Pass**.
   - **`[5] WAR & RAIDS`:** Authentic KoDP tactical expedition planner — choose Target Clan, Mission Type (`Steed Raid` / `Salvage Raid` / `Full Battle`), Lancers & Foot sliders, Commander, Signal Magic (`0–3`), Opening Maneuver (`Charge`, `Ambush`, `Maneuver`, `Skirmish`, `Parley`), and Primary Objective.
   - **`[6] SHRINES & HEROQUESTS`:** Raise Shrines and Great Temples across all 6 Pantheon Cults, sacrifice Goods for **12 Blessings** and Signal Magic, and enter **6 Full 4-Station Interactive Heroquests** (max 1 per year, with dedicated Station Outcome Beats) in Before-Time (*How the Face Walked Through the Door*, *The Saint Who Wore a Tank*, *The Garden of Optimal Angles*, *The Pink Cathedral of Unstitched Parts*, *The Forging of the Forty Thousand Frames*, *The First Courier Across the Crater*) to win permanent **Mythic Boons**.
   - **`[7] SAGA & CROWN`:** Complete season-by-season Clan Chronicle, full readable **Before-Time Myth Library** (with real clues for Heroquesting!), and 4-milestone Kingship Victory tracker (4+ clan Tribe, 3+ Heroquests, 145+ Fame, Wardragon Hum < 78) leading to **4 Playable Endings** (`The Open Signal`, `The Iron Sovereign`, `The Silent Symphony`, `Ashes of the Hold`).

---

## 3. Art Pipeline, Architecture & Verification

- **42 Bespoke Codex-Generated Paintings (`kdp/img/*.png`):** Generated via [`tools/kdpgen.js`](tools/kdpgen.js) and finished via [`tools/kdpconv.py`](tools/kdpconv.py) — 3 widescreen panoramas & map (`title_keyart`, `tula_panorama`, `pass_map`), 14 painted Adviser portraits (`p_*.png`), 15 illustrated Event/Domain plates (`ev_*.png`), 6 visionary astral Heroquest plates (`hq_*.png`), and 4 widescreen Epilogue Ending paintings (`end_*.png`).
- **Files in `kdp/`:** `index.html`, `moebius.css`, `kdpdata.js`, `kdpmyth.js`, `kdpevents.js`, `kdpsim.js`, `kdpaudio.js`, `kdpui.js`, `kdpmain.js`.
- **Isolated Storage:** `kdp_saves_v1` (Autosave + 3 Archive Folio Slots) and `kdp_meta_v1` (Ending tracker + read-only cross-cartridge resonance scan of `cf_save`, `cf2_save`, `ch_meta_v1`, `carl_meta`).
- **Verification Suites:**
  - `node tools/kdptest.js` — **34 PASS, 0 FAIL** (verifies all 42 art assets, data links, creation & presets, ring management, economy, diplomacy, raids, exploration, shrines, 4-station Heroquests with Station Outcome Beats, 7-adviser advice across all 34 events, zero hardcoded clan/unseated adviser names, zero-resource softlock immunity, mood tier alignment, Wardragon 85+ Awakening crisis, 3 full multi-year bot campaigns reaching Sovereign Crown Victory, Save/Load round-trip, and all 4 endings).
  - `node tools/kdpbrowser.js` — Real Chromium E2E & visual verification (`tools/shots/kdp_01..09.png`), **0 console/page/HTTP errors**, all visible images verified loaded.
