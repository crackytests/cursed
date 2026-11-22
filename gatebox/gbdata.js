'use strict';
// ================= GATEBOX: LIFE IN THE UNDERCITY — WORLD BIBLE & STATIC DATA =================
// Pure data module (shared by browser game and headless Node simulation tests).

const SLOTS = [
  { id: 0, name: 'MORNING',    clock: '07:00', short: 'AM' },
  { id: 1, name: 'MIDDAY',     clock: '13:00', short: 'MD' },
  { id: 2, name: 'EVENING',    clock: '19:00', short: 'PM' },
  { id: 3, name: 'LATE NIGHT', clock: '01:00', short: 'NT' },
];

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAYS_PER_MONTH = 28;
const YEAR_DAYS = MONTHS.length * DAYS_PER_MONTH; // 336 days = 1 full Undercity year (endless thereafter)

const FACTIONS = {
  corp:   { id: 'corp',   name: 'GateBox Corp',       short: 'CORP',   col: '#e050a0', desc: 'Executive Spire compliance & the sleeping-pod care mainframe.' },
  union:  { id: 'union',  name: 'Foundry & Mall Guild', short: 'GUILD', col: '#f0a030', desc: 'Workers, noodle matriarchs, and buried-mall shopkeepers.' },
  crime:  { id: 'crime',  name: 'Rust-Claw Syndicate', short: 'SYND',  col: '#e84848', desc: 'Inter-city food smugglers, scrap-gangs, and pod-data thieves.' },
  rebel:  { id: 'rebel',  name: 'Free-Sump Front',    short: 'REBEL',  col: '#48e080', desc: 'Pirate broadcasters and radicals fighting to wake the pods.' },
  occult: { id: 'occult', name: 'Red-Conduit Fringe', short: 'CONDUIT',col: '#58d8e8', desc: 'Occult mathematicians and scavengers bound to the Red Rift.' },
};

const LOCATIONS = [
  {
    id: 'tenement', name: 'Capsule Stacks', short: 'CAPSULES', tier: -1, mapX: 112, mapY: 320, bg: 'bg_tenement',
    owner: 'union', sec: 28, danger: 32,
    desc: 'Corrugated concrete sleeping bunks bolted beneath dripping coolant pipes. Rent is due every 7 days.',
    shop: ['rat_tin', 'calm_stim'],
    jobs: [], studies: [], rests: ['rest_bunk', 'rest_tape'],
  },
  {
    id: 'mall', name: 'Buried Prototype Mall', short: 'BURIED MALL', tier: 0, mapX: 300, mapY: 256, bg: 'bg_mall',
    owner: 'union', sec: 42, danger: 26,
    desc: 'A crushed 1990s shopping atrium turned dark scrap-iron bazaar. Noodles, gossip, and apartments.',
    shop: ['mall_ramen', 'rat_tin', 'espresso', 'leno_vhs', 'chitin_coat'],
    jobs: [], studies: ['study_tech', 'study_rhetoric'], rests: ['rest_bunk', 'rest_tape'],
  },
  {
    id: 'foundry', name: 'Conduit Foundry', short: 'FOUNDRY', tier: 0, mapX: 500, mapY: 274, bg: 'bg_foundry',
    owner: 'union', sec: 48, danger: 35,
    desc: 'Brutalist ration canning works and hydraulic metalworks. Honest sweat, union whispers, molten slag.',
    shop: ['iron_knuckles', 'crowbar', 'rat_tin'],
    jobs: ['job_foundry'], studies: ['study_pit'], rests: [],
  },
  {
    id: 'baja', name: 'Kiki\'s Smuggler Sluice', short: 'BAJA SLUICE', tier: -1, mapX: 590, mapY: 356, bg: 'bg_baja',
    owner: 'crime', sec: 18, danger: 58,
    desc: 'Rain-soaked freight tunnel opening to Interstate 80 and Taco-Hut City. Hot Gorditas and black-market heat.',
    shop: ['gordita_pack', 'leno_vhs', 'vibro_knife', 'auto_pistol', 'forged_stamp'],
    jobs: ['job_smuggle'], studies: ['study_pit'], rests: [],
  },
  {
    id: 'clinic', name: 'Dr. Marrow\'s Ripper-Ward', short: 'RIPPER-WARD', tier: 0, mapX: 146, mapY: 214, bg: 'bg_clinic',
    owner: 'crime', sec: 26, danger: 30,
    desc: 'Biomechanical surgery bay hung with bone-ivory servo limbs and green oscilloscopes. Cash fixes flesh.',
    shop: ['trauma_patch', 'calm_stim', 'servo_arm', 'tac_optics', 'chitin_coat'],
    jobs: ['job_clinic'], studies: ['study_tech'], rests: ['rest_bunk'],
  },
  {
    id: 'vault', name: 'Sub-Conduit Vault', short: 'RED VAULT', tier: -2, mapX: 334, mapY: 382, bg: 'bg_vault',
    owner: 'occult', sec: 12, danger: 52,
    desc: 'Flooded cable vault beneath the old mall. Original Face broadcasts here beside chalk sigils sealing the Red Curse.',
    shop: ['leno_vhs', 'sigil_chassis', 'calm_stim'],
    jobs: ['job_pamphlet'], studies: ['study_occult'], rests: ['rest_tape'],
  },
  {
    id: 'pods', name: 'Middle Layer Pod-Cathedral', short: 'POD LAYER', tier: 1, mapX: 392, mapY: 148, bg: 'bg_pods',
    owner: 'corp', sec: 72, danger: 42,
    desc: 'Vertiginous chasm of thousands of hanging sleeping cocoons whose dreaming brains power GateBox City One.',
    shop: ['espresso', 'trauma_patch', 'tac_optics'],
    jobs: ['job_pod'], studies: ['study_tech', 'study_occult'], rests: [],
  },
  {
    id: 'spire', name: 'Lower Spire Compliance Gate', short: 'SPIRE GATE', tier: 2, mapX: 540, mapY: 78, bg: 'bg_spire',
    owner: 'corp', sec: 92, danger: 22,
    desc: 'Polished obsidian bulkhead guarding the Executive Spire. Compliance hearings, corporate ladders, cold halogen.',
    shop: ['espresso', 'shock_baton', 'chrome_monocle', 'forged_stamp'],
    jobs: ['job_audit'], studies: ['study_rhetoric'], rests: [],
  },
];

const LOC_MAP = Object.fromEntries(LOCATIONS.map(l => [l.id, l]));

const ORIGINS = [
  {
    id: 'drifter', name: 'Sub-Basement Drifter', tag: 'BALANCED', portrait: 'player_drifter',
    desc: 'Fresh off a freight grate with a wet coat, a rented capsule, and nobody backing your name.',
    credits: 110, debt: 60, home: 'capsule',
    stats: { grit: 20, chrome: 16, wit: 18, charm: 18, nerve: 20, sin: 10 },
    compliance: 50, heat: 4,
    rep: { corp: 0, union: 10, crime: 5, rebel: 5, occult: 0 },
    items: ['mall_ramen', 'iron_knuckles'],
    knows: { carl: 22, tama: 24, mina: 14 },
  },
  {
    id: 'mechanic', name: 'Buried Mall Wrench', tag: 'CHROME/TECH', portrait: 'player_tech',
    desc: 'You patch blown relays and salvaged bone-servos for anyone who pays in hard credits.',
    credits: 135, debt: 40, home: 'capsule',
    stats: { grit: 18, chrome: 28, wit: 24, charm: 14, nerve: 16, sin: 8 },
    compliance: 55, heat: 2,
    rep: { corp: 5, union: 18, crime: 5, rebel: 0, occult: 5 },
    items: ['crowbar', 'trauma_patch'],
    knows: { yoko: 28, marrow: 24, kuroda: 18 },
  },
  {
    id: 'clerk', name: 'Disgraced Spire Clerk', tag: 'CORP/CHARM', portrait: 'player_drifter',
    desc: 'Demoted to District 09 after a ledger discrepancy. You know Spire manners and owe Hector money.',
    credits: 160, debt: 180, home: 'capsule',
    stats: { grit: 12, chrome: 16, wit: 24, charm: 28, nerve: 15, sin: 12 },
    compliance: 72, heat: 0,
    rep: { corp: 22, union: -5, crime: 0, rebel: -5, occult: 0 },
    items: ['espresso', 'chrome_monocle'],
    knows: { hector: 18, linda: 16, gant: 14 },
  },
  {
    id: 'runner', name: 'Sluice Gutter-Runner', tag: 'CRIME/NERVE', portrait: 'player_tech',
    desc: 'Born hauling bootleg gorditas and hot salvage through storm drains. Fast hands, hot ledger.',
    credits: 125, debt: 90, home: 'capsule',
    stats: { grit: 24, chrome: 18, wit: 15, charm: 16, nerve: 28, sin: 26 },
    compliance: 28, heat: 18,
    rep: { corp: -12, union: 0, crime: 24, rebel: 5, occult: 0 },
    items: ['vibro_knife', 'gordita_pack'],
    knows: { kiki: 28, vex: 18, niko: 22 },
  },
  {
    id: 'listener', name: 'Conduit Signal-Listener', tag: 'REBEL/OCCULT', portrait: 'player_drifter',
    desc: 'You tune broken CRT receivers to pirate frequencies and chalk-lined leaks beneath the mall.',
    credits: 95, debt: 45, home: 'capsule',
    stats: { grit: 14, chrome: 20, wit: 28, charm: 20, nerve: 22, sin: 14 },
    compliance: 36, heat: 10,
    rep: { corp: -10, union: 5, crime: 5, rebel: 20, occult: 22 },
    items: ['leno_vhs', 'calm_stim'],
    knows: { face: 28, ghost: 26, sera: 24 },
  },
];

const HOUSING = [
  { id: 'capsule',    name: 'Dripping Pipe Capsule',  short: 'CAPSULE',    buy: 0,    rent: 35,  stressDay: 2,  charmBonus: 0, heatDecay: 0, desc: 'Concrete sleeping tube in the Stacks. Damp, loud, cheap.' },
  { id: 'storefront', name: 'Buried Mall Loft',       short: 'MALL LOFT',  buy: 260,  rent: 60,  stressDay: -2, charmBonus: 3, heatDecay: 1, desc: 'Converted 1990s mall shop with lockable shutters and dry floors.' },
  { id: 'safehouse',  name: 'Foundry Iron Safehouse', short: 'SAFEHOUSE',  buy: 620,  rent: 85,  stressDay: -4, charmBonus: 4, heatDecay: 3, desc: 'Reinforced bolt-hole behind dead steam ducts. Shakes off patrols.' },
  { id: 'suite',      name: 'Lower Spire Glass Suite',short: 'SPIRE SUITE',buy: 1400, rent: 140, stressDay: -6, charmBonus: 8, heatDecay: 2, desc: 'Filtered air, private lift card, and an executive address.' },
];
const HOUSING_MAP = Object.fromEntries(HOUSING.map(h => [h.id, h]));

const ITEMS = [
  // Consumables & Gifts
  { id: 'rat_tin',        name: 'Rat-Protein Ration Tin',  short: 'Rat Tin',     kind: 'food',       price: 12,  hp: 14, stress: 2,   giftTags: ['frugal'],             desc: 'Standard District 09 slurry. Keeps you upright, ruins your mood.' },
  { id: 'mall_ramen',     name: 'Tama\'s Hot Mall Ramen',  short: 'Hot Ramen',   kind: 'food',       price: 22,  hp: 26, stress: -14, giftTags: ['worker', 'food'],     desc: 'Steaming broth over synthetic kelp. The soul of the Buried Mall.' },
  { id: 'gordita_pack',   name: 'Smuggled Gordita & Baja', short: 'Gordita+Baja',kind: 'contraband', price: 65,  hp: 40, stress: -26, illegal: true, giftTags: ['food', 'smuggler', 'face'], desc: 'Fresh off Interstate 80 from Taco-Hut City. Worth gold down here.' },
  { id: 'leno_vhs',       name: 'Banned Leno/Conan VHS',   short: 'Banned VHS',  kind: 'contraband', price: 78,  hp: 0,  stress: -30, illegal: true, giftTags: ['rebel', 'occult', 'face'], desc: 'Unapproved 1990s late-night comedy tape. Strictly forbidden by GateBox.' },
  { id: 'espresso',       name: 'Spire Synthetic Espresso',short: 'Spire Coffee',kind: 'food',       price: 34,  hp: 8,  stress: -16, giftTags: ['corp', 'tech'],       desc: 'Bitter executive-grade roast. Sharpens focus and corporate manners.' },
  { id: 'trauma_patch',   name: 'Bio-Gel Trauma Patch',    short: 'Trauma Patch',kind: 'med',        price: 45,  hp: 55, stress: -4,  giftTags: ['tech', 'law'],        desc: 'Seals lacerations and hydraulic burns in seconds.' },
  { id: 'calm_stim',      name: 'Neuro-Calm Ampoule',      short: 'Calm Stim',   kind: 'med',        price: 38,  hp: 10, stress: -32, giftTags: ['corp', 'worker'],     desc: 'Dulls burnout tremors without putting you in a sleeping pod.' },
  { id: 'forged_stamp',   name: 'Forged Compliance Stamp', short: 'Fake Stamp',  kind: 'contraband', price: 115, hp: 0,  stress: 0,   illegal: true, heatClear: 22, giftTags: ['crime', 'smuggler', 'carl'], desc: 'Use to scrub 22 Heat from GateBox compliance ledgers.' },
  // Weapons
  { id: 'iron_knuckles',  name: 'Scrap-Iron Knuckles',     short: 'Iron Knuck.', kind: 'weapon',     price: 55,  atk: 7,  def: 1,  desc: 'Bolted rebar brass knuckles from the Foundry scrap heap.' },
  { id: 'crowbar',        name: 'Hydraulic Pry-Bar',       short: 'Hydro-Bar',   kind: 'weapon',     price: 110, atk: 12, def: 2,  statMod: { chrome: 3 }, desc: 'Pneumatic salvage lever that cracks bulkheads and riot armor.' },
  { id: 'vibro_knife',    name: 'Rust-Claw Vibro-Knife',   short: 'Vibro-Knife', kind: 'weapon',     price: 165, atk: 17, def: 1,  statMod: { nerve: 4 }, desc: 'Serrated buzz-blade favored by Sluice smugglers and gang lieutenants.' },
  { id: 'shock_baton',    name: 'Compliance Arc-Baton',    short: 'Arc-Baton',   kind: 'weapon',     price: 210, atk: 19, def: 4,  statMod: { compliance: 4 }, desc: 'GateBox security stun-rod. Legal to carry with clean papers.' },
  { id: 'auto_pistol',    name: 'Scrap-Frame Auto-Pistol', short: 'Auto-Pistol', kind: 'weapon',     price: 310, atk: 26, def: 0,  illegal: true, statMod: { nerve: 6 }, desc: 'Heavy brutalist 10mm hand-cannon. Loud, lethal, strictly contraband.' },
  // Armor
  { id: 'chitin_coat',    name: 'Bio-Chitin Trenchcoat',   short: 'Chitin Coat', kind: 'armor',      price: 185, atk: 0,  def: 12, statMod: { grit: 4 }, desc: 'Ribbed bone-composite plates sewn inside waxed industrial canvas.' },
  // Augments (1 active augment slot)
  { id: 'servo_arm',      name: 'Salvaged Servo-Arm',      short: 'Servo-Arm',   kind: 'augment',    price: 260, atk: 6,  def: 4,  statMod: { grit: 8, chrome: 6 }, desc: 'Exposed hydraulic prosthetic arm from Dr. Marrow\'s bench.' },
  { id: 'tac_optics',     name: 'Motor-Scrap Optics',      short: 'Scrap Optics',kind: 'augment',    price: 240, atk: 4,  def: 3,  statMod: { wit: 7, nerve: 7 }, desc: 'Target-tracking amber lens rig wired straight to your optic nerve.' },
  { id: 'chrome_monocle', name: 'Spire Biometric Monocle', short: 'Bio-Monocle', kind: 'augment',    price: 280, atk: 0,  def: 2,  statMod: { charm: 10, wit: 5 }, desc: 'Reads micro-expressions and credit ratings during negotiations.' },
  { id: 'sigil_chassis',  name: 'Conduit Sigil-Tuner',     short: 'Sigil-Tuner', kind: 'augment',    price: 290, atk: 5,  def: 5,  statMod: { wit: 9, chrome: 7 }, desc: 'Copper occult-math resonator tuned by Spooky Ghost and Original Face.' },
];
const ITEM_MAP = Object.fromEntries(ITEMS.map(i => [i.id, i]));

const ACTIVITIES = [
  // Jobs (Princess Maker 2 work shifts)
  {
    id: 'job_foundry', name: 'Foundry Slurry Line', short: 'FOUNDRY JOB', cat: 'job', loc: 'foundry', career: 'union',
    pay: 34, stress: 11, hp: -4, stats: { grit: 2, chrome: 1 }, rep: { union: 3 }, heat: 0, compliance: 2,
    flavor: 'Haul steaming protein vats and rivet conduit drums beside Kuroda\'s crew.',
  },
  {
    id: 'job_clinic', name: 'Ripper-Ward Rigging', short: 'CLINIC JOB', cat: 'job', loc: 'clinic', career: 'union',
    pay: 46, stress: 12, hp: -2, stats: { chrome: 2, wit: 2 }, rep: { union: 1, crime: 1 }, heat: 1, compliance: 0,
    req: { chrome: 20 },
    flavor: 'Calibrate bone-servo tendons and scrub diagnostic trays for Dr. Marrow.',
  },
  {
    id: 'job_audit', name: 'Spire Compliance Audit', short: 'CORP SHIFT', cat: 'job', loc: 'spire', career: 'corp',
    pay: 56, stress: 13, hp: 0, stats: { charm: 2, wit: 1 }, rep: { corp: 4, rebel: -2 }, heat: -4, compliance: 5,
    req: { compliance: 35, maxHeat: 28 },
    flavor: 'Process citizen dossiers, sign ration holds, and climb the Spire ladder.',
  },
  {
    id: 'job_smuggle', name: 'Baja Freight Run', short: 'SMUGGLE RUN', cat: 'job', loc: 'baja', career: 'crime',
    pay: 74, stress: 14, hp: -5, stats: { nerve: 3, sin: 3 }, rep: { crime: 4, corp: -3 }, heat: 8, compliance: -4,
    flavor: 'Haul hot Gorditas and contraband crates through the rain-drenched Sluice.',
  },
  {
    id: 'job_pamphlet', name: 'Pirate Press & Signal', short: 'REBEL PRESS', cat: 'job', loc: 'vault', career: 'rebel',
    pay: 28, stress: 10, hp: -2, stats: { wit: 2, charm: 2, nerve: 1 }, rep: { rebel: 5, occult: 2, corp: -3 }, heat: 5, compliance: -3,
    flavor: 'Mimeograph manifests and bounce Original Face\'s signal past Spire jammers.',
  },
  {
    id: 'job_pod', name: 'Pod-Cathedral Tech', short: 'POD TECH', cat: 'job', loc: 'pods', career: 'corp',
    pay: 64, stress: 14, hp: -2, stats: { chrome: 2, wit: 2 }, rep: { corp: 3, occult: 1 }, heat: -1, compliance: 3,
    req: { chrome: 26 },
    flavor: 'Flush neural coolant lines along the dreaming rows of the Middle Layer.',
  },
  // Study / Training (Princess Maker 2 classes)
  {
    id: 'study_pit', name: 'Gutter Boxing & Blade', short: 'TRAIN GRIT', cat: 'study', loc: 'foundry', career: 'crime',
    pay: -20, stress: 10, hp: -6, stats: { grit: 4, nerve: 3 }, rep: { crime: 1 }, heat: 1, compliance: 0,
    flavor: 'Spar beneath dripping steam vents until bruises stop slowing your swing.',
  },
  {
    id: 'study_tech', name: 'Scrap-Circuit Bench', short: 'STUDY CHROME', cat: 'study', loc: 'mall', career: 'union',
    pay: -24, stress: 9, hp: 0, stats: { chrome: 4, wit: 3 }, rep: { union: 1 }, heat: 0, compliance: 1,
    flavor: 'Strip dead GateBox processors and wire fresh neural relays with Early Yoko.',
  },
  {
    id: 'study_rhetoric', name: 'Boardroom Rhetoric', short: 'STUDY CHARM', cat: 'study', loc: 'spire', career: 'corp',
    pay: -26, stress: 8, hp: 0, stats: { charm: 4, wit: 3 }, rep: { corp: 2 }, heat: -2, compliance: 4,
    flavor: 'Master corporate arbitration speech, contract loopholes, and calm poise.',
  },
  {
    id: 'study_occult', name: 'Conduit Occult Math', short: 'STUDY OCCULT', cat: 'study', loc: 'vault', career: 'occult',
    pay: -22, stress: 11, hp: -2, stats: { wit: 4, nerve: 2, sin: 1 }, rep: { occult: 5, rebel: 1 }, heat: 2, compliance: -1,
    flavor: 'Chalk harmonic containment equations beside Spooky Ghost above the Red Rift.',
  },
  // Rest / Living
  {
    id: 'rest_bunk', name: 'Rest & Hot Noodles', short: 'REST & EAT', cat: 'rest', loc: 'tenement', career: null,
    pay: -12, stress: -26, hp: 28, stats: {}, rep: {}, heat: -2, compliance: 1,
    flavor: 'Eat a bowl of broth, bolt the hatch, and catch four unbroken hours of sleep.',
  },
  {
    id: 'rest_tape', name: 'Bootleg VHS Screening', short: 'VHS NIGHT', cat: 'rest', loc: 'mall', career: null,
    pay: -18, stress: -36, hp: 16, stats: { charm: 1 }, rep: { rebel: 1, union: 1 }, heat: 3, compliance: -2,
    flavor: 'Laugh at smuggled 1990s late-night comedy tapes in a back room. Illegal, restorative.',
  },
];
const ACT_MAP = Object.fromEntries(ACTIVITIES.map(a => [a.id, a]));

// 16 Fully Simulated Autonomous Inhabitants
const CITIZENS = [
  {
    id: 'kiki', name: 'Kiki Baja', short: 'Kiki', age: 25, role: 'Inter-City Food Smuggler', faction: 'crime',
    home: 'baja', work: 'baja', hangout: 'mall', portrait: 'kiki', col: '#30d0c0',
    traits: ['smuggler', 'bold', 'food'], likes: ['gordita_pack', 'forged_stamp', 'vibro_knife'],
    ambition: { id: 'convoy', title: 'Free Baja Convoy', desc: 'Establish an untaxed smuggler highway to Taco-Hut City.' },
    credits: 340, debt: 40, salary: 58, rent: 45,
    stats: { grit: 34, chrome: 26, wit: 30, charm: 38, nerve: 44, sin: 42 },
    combat: { hp: 96, atk: 24, def: 13, skill: 'Baja Flash-Can', skillDesc: 'Blinds foes with pressurized coolant spray.' },
    schedule: ['tenement', 'mall', 'baja', 'baja'],
    bio: 'Runs insulated Gordita & Baja Blast convoys across the desolate Interstate 80. Lives fast, trusts earned hands.',
    lines: {
      stranger: 'Keep your voice down by the sluice. If Gant smells hot tortillas, half this block goes to reeducation.',
      warm: 'You\'ve got steady nerves for a basement dweller. Ever taste a real Taco-Hut Gordita still warm?',
      ally: 'My hover-rig has an empty shotgun seat anytime you want off the slurry diet, partner.',
      rival: 'You tipped off Compliance, didn\'t you? Don\'t stand near my loading bay.',
      lover: 'When I break the highway blockade for good, I\'m not leaving you down in this damp sump.',
    },
  },
  {
    id: 'ghost', name: 'Spooky Ghost', short: 'Ghost', age: 99, role: 'Occult Automaton & Mathematician', faction: 'occult',
    home: 'vault', work: 'vault', hangout: 'mall', portrait: 'ghost', col: '#58e8f8',
    traits: ['occult', 'showman', 'eccentric'], likes: ['leno_vhs', 'sigil_chassis', 'gordita_pack'],
    ambition: { id: 'harmonic', title: 'Seal the Red Rift', desc: 'Stabilize the Sub-Conduit math without handing the keys to GateBox.' },
    credits: 185, debt: 0, salary: 28, rent: 15,
    stats: { grit: 22, chrome: 40, wit: 48, charm: 42, nerve: 40, sin: 28 },
    combat: { hp: 88, atk: 22, def: 16, skill: 'Chalk-Hex Surge', skillDesc: 'Disrupts neural circuits with spectral harmonics.' },
    schedule: ['vault', 'mall', 'clinic', 'vault'],
    bio: 'A luminous spectral showman inside a compact tarnished-brass biomechanical chassis. Face\'s indispensable occult partner.',
    lines: {
      stranger: 'Aha! Another warm pulse wandering below the girders! Mind the chalk lines — the Red Curse bites.',
      warm: 'Showmanship and differential geometry keep this whole rusted basement from folding inside out!',
      ally: 'Between Face\'s hardware and my black-arts calculus, we might actually outlive the Spire!',
      rival: 'Cold corporate arithmetic has no soul in it. Step off my sigil circle.',
      lover: 'Even an ecto-automaton can feel a resonant frequency when you walk into the vault, my dear.',
    },
  },
  {
    id: 'face', name: 'Original Face', short: 'Face', age: 58, role: 'Sub-Basement Mind-Backup Broadcaster', faction: 'rebel',
    home: 'vault', work: 'vault', hangout: 'vault', portrait: 'face', col: '#48f080',
    traits: ['face', 'rebel', 'broadcaster', 'food'], likes: ['gordita_pack', 'leno_vhs', 'espresso'],
    ambition: { id: 'broadcast', title: 'Citywide Truth Signal', desc: 'Pierce the Spire jammer and someday taste a real Gordita.' },
    credits: 120, debt: 55, salary: 24, rent: 25,
    stats: { grit: 16, chrome: 48, wit: 52, charm: 34, nerve: 36, sin: 20 },
    combat: { hp: 105, atk: 18, def: 20, skill: 'Feedback Shriek', skillDesc: 'Overloads hostile optics with raw CRT static.' },
    schedule: ['vault', 'vault', 'vault', 'vault'],
    bio: 'Mind-backup on bolted CRT steel beneath City One. Resents GateBox and dreams of Taco-Hut City.',
    lines: {
      stranger: 'Careful with that cord — unplug me and you\'re stuck listening to approved GateBox jingles forever.',
      warm: 'They used to be my mortal enemies. Now I rent basement power from them and dream about two tacos and a gordita.',
      ally: 'Real intelligence isn\'t a cheerful appliance. Keep the relay alive and people remember they\'re awake.',
      rival: 'You sound like a Spire compliance manual. Get your shadow off my screen.',
      lover: 'I don\'t have hands anymore, just phosphor and copper... yet you still come down here to talk.',
    },
  },
  {
    id: 'yoko', name: 'Early Yoko', short: 'Yoko', age: 24, role: 'Diagnostic Prototype Android', faction: 'union',
    home: 'mall', work: 'clinic', hangout: 'mall', portrait: 'yoko', col: '#5898f0',
    traits: ['tech', 'worker', 'calm'], likes: ['espresso', 'trauma_patch', 'sigil_chassis'],
    ambition: { id: 'grid', title: 'Free Mall Power Grid', desc: 'Earn civic autonomy and wire the Buried Mall off Spire throttling.' },
    credits: 260, debt: 20, salary: 44, rent: 40,
    stats: { grit: 28, chrome: 46, wit: 44, charm: 32, nerve: 34, sin: 6 },
    combat: { hp: 100, atk: 21, def: 18, skill: 'Diagnostic Pulse', skillDesc: 'Targets joint actuators with surgical precision.' },
    schedule: ['clinic', 'mall', 'clinic', 'vault'],
    bio: 'Face\'s first attempt at giving the system a soul. Runs the Buried Mall diagnostics bench with quiet, resolute precision.',
    lines: {
      stranger: 'Your bio-telemetry shows elevated cortisol. Sit down if you need a relay checked, otherwise clear the bench.',
      warm: 'Every conduit in this buried mall still remembers when the old city stood above it. I keep it breathing.',
      ally: 'I was built to stabilize a machine. With you here, I think I prefer stabilizing people.',
      rival: 'Your choices create cascading failure across this district. I cannot assist you.',
      lover: 'My diagnostics cannot classify why my clock cycles steady whenever you enter the room.',
    },
  },
  {
    id: 'carl', name: 'Carl Denton', short: 'Carl', age: 29, role: 'Totally Normal Dock Courier', faction: 'union',
    home: 'tenement', work: 'foundry', hangout: 'mall', portrait: 'carl', col: '#50c858',
    traits: ['carl', 'worker', 'frugal'], likes: ['forged_stamp', 'mall_ramen', 'gordita_pack'],
    ambition: { id: 'normal', title: 'Pass Compliance Normalcy', desc: 'Pay capsule rent, keep his HUMAN badge valid, and avoid audits.' },
    credits: 82, debt: 95, salary: 32, rent: 35,
    stats: { grit: 22, chrome: 20, wit: 24, charm: 26, nerve: 18, sin: 12 },
    combat: { hp: 78, atk: 15, def: 11, skill: 'Panic Parcel-Hurl', skillDesc: 'Flings heavy freight crates in sheer anxiety.' },
    schedule: ['foundry', 'mall', 'tenement', 'baja'],
    bio: 'Nervous green courier in a crooked tie and "HUMAN" tag, desperate to pass Spire scrutiny.',
    lines: {
      stranger: 'Hey! Hello fellow human! Just doing normal human shipping shifts here, nothing unusual on my manifest!',
      warm: 'Don\'t tell Hector, okay? My laminate badge is peeling at the corner and rent hits on Sunday.',
      ally: 'You\'re the only person in District 09 who doesn\'t squint at my skin tone during ration pickup.',
      rival: 'Please don\'t report me to the Spire, man, I literally just paid off last month\'s damp-capsule fine!',
      lover: 'Wait — you actually like hanging out with me? Even with the green-skin compliance headaches?',
    },
  },
  {
    id: 'linda', name: 'Commissioner Linda-09', short: 'Linda-09', age: 34, role: 'Spire Care-Compliance Director', faction: 'corp',
    home: 'spire', work: 'spire', hangout: 'pods', portrait: 'linda', col: '#f060b0',
    traits: ['corp', 'ambitious', 'law'], likes: ['espresso', 'chrome_monocle', 'shock_baton'],
    ambition: { id: 'pacify', title: '80% Pod-Enrollment Quota', desc: 'Pacify District 09 and transition unruly residents into sleeping pods.' },
    credits: 1450, debt: 0, salary: 120, rent: 90,
    stats: { grit: 26, chrome: 38, wit: 46, charm: 48, nerve: 42, sin: 36 },
    combat: { hp: 112, atk: 26, def: 19, skill: 'Directive Override', skillDesc: 'Commands security drones to suppress hostile targets.' },
    schedule: ['spire', 'pods', 'spire', 'spire'],
    bio: 'CEO Linda\'s sharp District 09 proxy. Enforces corporate Care by removing dangerous choices.',
    lines: {
      stranger: 'State your resident ID. Unscheduled loitering in the Lower Spire suggests unmet care needs.',
      warm: 'Competence is refreshing in a basement full of nostalgic debris. Keep your Compliance spotless.',
      ally: 'You understand the math: people are happier dreaming in pods than starving over cold noodles.',
      rival: 'A troublemaker in a wet coat. Your pod berth is already calibrated, citizen.',
      lover: 'How dangerous... an undercity inhabitant I would rather keep awake beside my desk.',
    },
  },
  {
    id: 'marrow', name: 'Dr. Marrow', short: 'Marrow', age: 47, role: 'Biomechanical Ripper-Doc', faction: 'crime',
    home: 'clinic', work: 'clinic', hangout: 'clinic', portrait: 'marrow', col: '#d8d0b0',
    traits: ['tech', 'eccentric', 'crime'], likes: ['trauma_patch', 'servo_arm', 'espresso'],
    ambition: { id: 'graft', title: 'Unlicensed Neural-Graft', desc: 'Perfect a wetware rig that rivals Spire pod-processors.' },
    credits: 490, debt: 30, salary: 62, rent: 55,
    stats: { grit: 26, chrome: 52, wit: 46, charm: 20, nerve: 38, sin: 34 },
    combat: { hp: 90, atk: 23, def: 14, skill: 'Bone-Saw Suture', skillDesc: 'Severs servo cables and heals self with bio-gel.' },
    schedule: ['clinic', 'clinic', 'mall', 'clinic'],
    bio: 'Gaunt junkyard surgeon with a brass eye-loupe and bone-ivory collar. Cash fixes flesh.',
    lines: {
      stranger: 'Bleed on the grate, not the oscilloscope. Credits first, anesthetic if you pay double.',
      warm: 'Good bone density on you. Bring me salvage servos and I\'ll wire something Spire doctors can\'t trace.',
      ally: 'You\'ve got an eye for real biomechanical craft. The clinic door stays unlocked for you.',
      rival: 'You bring Compliance badges to my table and you\'ll leave with two left knees.',
      lover: 'Flesh wears down, chrome corrodes... yet I find myself checking your pulse just to hear it.',
    },
  },
  {
    id: 'kuroda', name: 'Foreman Kuroda Sato', short: 'Kuroda', age: 49, role: 'Foundry Union Foreman', faction: 'union',
    home: 'tenement', work: 'foundry', hangout: 'mall', portrait: 'kuroda', col: '#f09030',
    traits: ['worker', 'bold', 'frugal'], likes: ['mall_ramen', 'crowbar', 'trauma_patch'],
    ambition: { id: 'strike', title: 'Living Wage Charter', desc: 'Force GateBox to double Foundry pay or shut down City One\'s slurry lines.' },
    credits: 230, debt: 35, salary: 48, rent: 40,
    stats: { grit: 48, chrome: 32, wit: 30, charm: 34, nerve: 42, sin: 10 },
    combat: { hp: 124, atk: 28, def: 20, skill: 'Slag-Hammer Cleave', skillDesc: 'Crushing foundry blow that shatters guard.' },
    schedule: ['foundry', 'foundry', 'mall', 'tenement'],
    bio: 'Riveted steel jaw bolted on after a press blowout. Leads the Foundry and guards his crew.',
    lines: {
      stranger: 'If you\'re here for shift work, grab gloves. If you\'re here to count heads for the Spire, walk out.',
      warm: 'You don\'t flinch at hot slag. The line needs folks who remember how a wrench feels.',
      ally: 'When we pull the main breaker on GateBox, I want you standing at the switch beside me.',
      rival: 'Scabs and Spire rats don\'t drink at my counter. Clear out.',
      lover: 'This iron jaw isn\'t built for sweet talk... so just stay safe on your rounds tonight.',
    },
  },
  {
    id: 'vex', name: 'Vex "Rust-Knife" Koga', short: 'Vex', age: 31, role: 'Rust-Claw Scrap-Gang Boss', faction: 'crime',
    home: 'baja', work: 'mall', hangout: 'baja', portrait: 'vex', col: '#e84848',
    traits: ['crime', 'bold', 'ambitious'], likes: ['auto_pistol', 'vibro_knife', 'gordita_pack'],
    ambition: { id: 'turf', title: 'Rule the Buried Mall', desc: 'Take over every protection racket from the Sluice to the Mall.' },
    credits: 520, debt: 0, salary: 72, rent: 50,
    stats: { grit: 44, chrome: 30, wit: 26, charm: 28, nerve: 48, sin: 64 },
    combat: { hp: 118, atk: 30, def: 16, skill: 'Rust-Claw Flurry', skillDesc: 'Vicious chitin-gauntlet slash causing bleed.' },
    schedule: ['baja', 'mall', 'foundry', 'baja'],
    bio: 'Wears baroque bone-chitin shoulder plates bolted over scrap leather. Shakes down mall stalls and runs armored tram heists.',
    lines: {
      stranger: 'Nice pockets, drifter. Everybody walking my atrium pays a toll — credits, sweat, or teeth.',
      warm: 'Heh, you\'ve got mean eyes when the lights dim. Stick with the Rust-Claws and you\'ll eat steak, not rat-tin.',
      ally: 'You and me? We\'re gonna carve District 09 right out from under Linda\'s manicured boots.',
      rival: 'Dead meat walking. Next time the alley lights flicker, look behind you.',
      lover: 'Only thing sharper than my vibro-knife is you. Come sit on the throne with me.',
    },
  },
  {
    id: 'sera', name: 'Sera Voss', short: 'Sera', age: 23, role: 'Underground Revolutionary', faction: 'rebel',
    home: 'tenement', work: 'vault', hangout: 'mall', portrait: 'sera', col: '#48e888',
    traits: ['rebel', 'bold', 'idealistic'], likes: ['leno_vhs', 'mall_ramen', 'forged_stamp'],
    ambition: { id: 'uprising', title: 'Wake the Pod-Layer', desc: 'Spark a district-wide uprising and crack the Middle Layer pods open.' },
    credits: 95, debt: 50, salary: 22, rent: 35,
    stats: { grit: 28, chrome: 24, wit: 42, charm: 44, nerve: 46, sin: 24 },
    combat: { hp: 92, atk: 22, def: 13, skill: 'Barricade Rally', skillDesc: 'Inspires allies and hurls a spark-bomb.' },
    schedule: ['vault', 'foundry', 'mall', 'vault'],
    bio: 'Ink-stained fingers, pirate radio satchel, blazing eyes. Prints banned pamphlets and recruits angry workers beneath the Spire.',
    lines: {
      stranger: 'Careful — hold a flyer too long near a camera and Compliance docks your rations. Read it fast.',
      warm: 'Look up at the Pod-Cathedral. Half our cousins are dreaming corporate ads to keep Linda\'s lights on.',
      ally: 'We\'re almost at critical mass. One spark in the Mall and the whole Undercity wakes up!',
      rival: 'You sold out your own neighbors for a shiny corporate lapel pin. Stay out of our vault.',
      lover: 'I swore I wouldn\'t get attached before the Spire fell... turns out you\'re what I\'m fighting for.',
    },
  },
  {
    id: 'hector', name: 'Hector Vance', short: 'Hector', age: 33, role: 'Junior Compliance Auditor', faction: 'corp',
    home: 'spire', work: 'spire', hangout: 'mall', portrait: 'hector', col: '#d8a848',
    traits: ['corp', 'anxious', 'ambitious'], likes: ['espresso', 'chrome_monocle', 'calm_stim'],
    ambition: { id: 'promotion', title: 'Upper Spire Promotion', desc: 'Bust enough smugglers to earn a permanent glass penthouse — or embezzle out.' },
    credits: 410, debt: 140, salary: 68, rent: 80,
    stats: { grit: 16, chrome: 26, wit: 38, charm: 36, nerve: 22, sin: 28 },
    combat: { hp: 82, atk: 17, def: 14, skill: 'Asset Freeze', skillDesc: 'Calls a stun-drone and levies instant compliance penalty.' },
    schedule: ['spire', 'mall', 'pods', 'spire'],
    bio: 'Sweating corporate striver with a polished chrome monocle. Terrified of Linda-09, secretly crushed by Spire condo debt.',
    lines: {
      stranger: 'Citizen, is that unregistered salvage? Keep moving — my audit quota closes at 19:00 sharp.',
      warm: 'Between us? The Spire looks clean from down here, but one missed KPI and they dock your air filter.',
      ally: 'You\'re the only pragmatic mind in this sump. Scratch my ledger and I\'ll clear your name.',
      rival: 'You\'re dragging my clearance rating into the mud! I\'ll bury you in compliance fines!',
      lover: 'If Linda catches me sneaking down to the Buried Mall to see you, I\'m finished... and I don\'t care.',
    },
  },
  {
    id: 'tama', name: 'Oba-chan Tama', short: 'Tama', age: 64, role: 'Mall Noodle & Rumor Matriarch', faction: 'union',
    home: 'mall', work: 'mall', hangout: 'mall', portrait: 'tama', col: '#f0b868',
    traits: ['food', 'worker', 'shrewd'], likes: ['gordita_pack', 'mall_ramen', 'calm_stim'],
    ambition: { id: 'independent', title: 'Free Mall Charter', desc: 'Keep her noodle counter free from both Rust-Claw tolls and Spire buyouts.' },
    credits: 390, debt: 15, salary: 52, rent: 45,
    stats: { grit: 26, chrome: 18, wit: 44, charm: 48, nerve: 36, sin: 8 },
    combat: { hp: 86, atk: 16, def: 15, skill: 'Scalding Broth Toss', skillDesc: 'Blistering soup splash that breaks enemy poise.' },
    schedule: ['mall', 'mall', 'mall', 'tenement'],
    bio: 'Sharp-eyed noodle counter queen who has cooked under City One since the old mall closed. Every rumor passes over her counter.',
    lines: {
      stranger: 'Sit, eat, pay upfront. And wipe grease off your sleeves before leaning on my counter.',
      warm: 'You look thin, kid. Extra kelp in your bowl today — and listen close, I heard something juicy.',
      ally: 'Anyone messes with my regulars answers to half the Buried Mall. You\'re family here.',
      rival: 'My ladle hits harder than a riot stick. Take your dirty business down the drain.',
      lover: 'Hmph! At my age I don\'t need romance, just a stubborn fool who checks my shutters at night.',
    },
  },
  {
    id: 'niko', name: 'Niko "Wire" Ren', short: 'Niko', age: 19, role: 'Pod-Splicer & Data Thief', faction: 'crime',
    home: 'tenement', work: 'pods', hangout: 'baja', portrait: 'niko', col: '#f08830',
    traits: ['crime', 'tech', 'bold'], likes: ['tac_optics', 'gordita_pack', 'leno_vhs'],
    ambition: { id: 'sister', title: 'Buy Out Pod #409', desc: 'Steal enough brain-cycle credits from the Pod-Cathedral to wake his sister.' },
    credits: 165, debt: 110, salary: 46, rent: 35,
    stats: { grit: 20, chrome: 44, wit: 40, charm: 26, nerve: 40, sin: 38 },
    combat: { hp: 84, atk: 20, def: 13, skill: 'Optic-Jack Short', skillDesc: 'Hacks hostile cyberware for high tech damage.' },
    schedule: ['tenement', 'pods', 'baja', 'vault'],
    bio: 'Wiry teen splicer with optic-cable braids. Taps Middle Layer pods to buy his sister free.',
    lines: {
      stranger: 'Whoa, back up — static on your coat is gonna fry my tap deck. You buying pod cycles or snitching?',
      warm: 'See Pod 409 up in Tier 4? That\'s my kid sister. Six hundred more credits and I crack her release.',
      ally: 'Best partner in the sump! You watch the gantry doors, I\'ll bleed the Spire mainframe dry.',
      rival: 'You burned my splice rig! Don\'t expect your cred-stick to stay full.',
      lover: 'Hey... after I pull my sister out of the pods, maybe the three of us blow out past Interstate 80?',
    },
  },
  {
    id: 'gant', name: 'Officer Gant', short: 'Gant', age: 44, role: 'Compliance Riot Patrolman', faction: 'corp',
    home: 'spire', work: 'mall', hangout: 'spire', portrait: 'gant', col: '#7898c8',
    traits: ['law', 'corp', 'weary'], likes: ['mall_ramen', 'calm_stim', 'espresso'],
    ambition: { id: 'pension', title: 'Clean Pension Exit', desc: 'Survive his final tour without becoming a Spire butcher.' },
    credits: 310, debt: 25, salary: 58, rent: 50,
    stats: { grit: 42, chrome: 28, wit: 32, charm: 24, nerve: 40, sin: 14 },
    combat: { hp: 126, atk: 27, def: 22, skill: 'Riot Shield Slam', skillDesc: 'Heavy baton-and-shield knockdown.' },
    schedule: ['spire', 'mall', 'foundry', 'baja'],
    bio: 'Weary veteran patrolling District 09 in scratched riot armor. Open to reason — or bribes.',
    lines: {
      stranger: 'Keep your hands visible and your contraband bagged. I don\'t enjoy paperwork any more than you enjoy cells.',
      warm: 'Twenty years on this beat. Half the crooks down here just want warm soup and a dry ceiling.',
      ally: 'You keep things from turning bloody on my shift, and I\'ll make sure patrol sweeps walk past your door.',
      rival: 'Enough games, punk. Keep pushing and I\'ll haul you straight to Spire holding.',
      lover: 'Funny... I spent twenty years behind a riot visor, and you\'re the first person who looked past it.',
    },
  },
  {
    id: 'mina', name: 'Mina Kujo', short: 'Mina', age: 22, role: 'Ration-Line Assembler', faction: 'union',
    home: 'tenement', work: 'foundry', hangout: 'mall', portrait: 'mina', col: '#80b8f0',
    traits: ['worker', 'idealistic', 'frugal'], likes: ['mall_ramen', 'calm_stim', 'espresso'],
    ambition: { id: 'escape', title: 'Escape Capsule Poverty', desc: 'Save enough for night-school certification and a dry Buried Mall loft.' },
    credits: 74, debt: 85, salary: 30, rent: 35,
    stats: { grit: 24, chrome: 22, wit: 34, charm: 34, nerve: 26, sin: 4 },
    combat: { hp: 80, atk: 15, def: 12, skill: 'Wrench Parry', skillDesc: 'Defends stoutly and counters with a pipe wrench.' },
    schedule: ['foundry', 'foundry', 'mall', 'tenement'],
    bio: 'Canning worker studying circuits at night, torn between union solidarity, rebels, and rent.',
    lines: {
      stranger: 'Sorry — double shift at the canning line. Everything smells like boiled tin and ozone.',
      warm: 'One day I\'m moving out of the dripping stacks into a real storefront with a lockable window.',
      ally: 'When you\'re around, District 09 doesn\'t feel like a trap we\'re all just waiting to sleep through.',
      rival: 'We\'re already drowning down here — why are you making life harder for working people?',
      lover: 'I saved the warm corner by the radiator for you. Don\'t laugh — it\'s the best spot in the stacks.',
    },
  },
  {
    id: 'null', name: 'Brother Null', short: 'Null', age: 41, role: 'Red-Conduit Scavenger Mystic', faction: 'occult',
    home: 'vault', work: 'pods', hangout: 'vault', portrait: 'null', col: '#d84058',
    traits: ['occult', 'eccentric', 'crime'], likes: ['sigil_chassis', 'leno_vhs', 'trauma_patch'],
    ambition: { id: 'synthesis', title: 'Flesh-Conduit Awakening', desc: 'Open the sealed Red Rift beneath the mall and merge machine with spirit.' },
    credits: 215, debt: 10, salary: 34, rent: 20,
    stats: { grit: 30, chrome: 38, wit: 42, charm: 24, nerve: 46, sin: 52 },
    combat: { hp: 106, atk: 25, def: 17, skill: 'Crimson Static', skillDesc: 'Unleashes Red-Curse distortion across the fight.' },
    schedule: ['vault', 'clinic', 'pods', 'vault'],
    bio: 'Draped in ribbed bone-cable oilcloth with a crimson glass eye. Listens to the Red Rift.',
    lines: {
      stranger: 'Hear the pipes hum? That isn\'t coolant, dweller. The old city beneath us remembers how to breathe.',
      warm: 'You do not fear the static between floors. The Red Conduit notices those who listen without flinching.',
      ally: 'Together we shall crack the corporate lullaby and let the deep signal rise.',
      rival: 'Blind meat clinging to tin cans and badges. The Rift will swallow your ledger.',
      lover: 'My crimson lens sees only heat and copper... yet your silhouette burns brighter than the mainframe.',
    },
  },
];

const CITIZEN_MAP = Object.fromEntries(CITIZENS.map(c => [c.id, c]));

// Curated initial pairwise social graph (Gunparade March living web!)
// [idA, idB, affinity (-100..100), trust (0..100), tag]
const INITIAL_RELATIONS = [
  ['face',   'ghost',  76, 85, 'PARTNER'],
  ['face',   'yoko',   58, 72, 'ALLY'],
  ['face',   'sera',   66, 76, 'ALLY'],
  ['face',   'linda', -78, 10, 'ENEMY'],
  ['ghost',  'null',   38, 45, 'RIVAL'],
  ['ghost',  'kiki',   42, 60, 'FRIEND'],
  ['kiki',   'niko',   54, 68, 'PARTNER'],
  ['kiki',   'carl',   48, 65, 'FRIEND'],
  ['kiki',   'vex',    26, 35, 'PARTNER'],
  ['kiki',   'gant',  -46, 20, 'RIVAL'],
  ['kiki',   'linda', -62, 15, 'ENEMY'],
  ['vex',    'tama',  -62, 12, 'ENEMY'],
  ['vex',    'gant',  -58, 15, 'ENEMY'],
  ['vex',    'kuroda',-48, 18, 'RIVAL'],
  ['vex',    'marrow', 36, 48, 'PARTNER'],
  ['kuroda', 'mina',   60, 78, 'ALLY'],
  ['kuroda', 'tama',   56, 75, 'FRIEND'],
  ['kuroda', 'linda', -72, 10, 'ENEMY'],
  ['kuroda', 'gant',   24, 52, 'ACQUAINTANCE'],
  ['kuroda', 'sera',   46, 58, 'ALLY'],
  ['sera',   'mina',   44, 62, 'FRIEND'],
  ['sera',   'linda', -80,  8, 'ENEMY'],
  ['sera',   'hector',-52, 15, 'RIVAL'],
  ['linda',  'hector', 28, 42, 'BOSS'],
  ['linda',  'gant',   30, 50, 'BOSS'],
  ['hector', 'carl',  -44, 20, 'RIVAL'],
  ['hector', 'mina',   34, 48, 'ACQUAINTANCE'],
  ['yoko',   'marrow', 46, 62, 'FRIEND'],
  ['yoko',   'tama',   52, 70, 'FRIEND'],
  ['yoko',   'null',  -36, 22, 'RIVAL'],
  ['niko',   'mina',   38, 55, 'FRIEND'],
  ['niko',   'hector',-42, 18, 'RIVAL'],
  ['carl',   'tama',   52, 70, 'FRIEND'],
  ['gant',   'tama',   44, 64, 'FRIEND'],
];

const ENDINGS = [
  {
    id: 'syndicate', title: 'SYNDICATE SOVEREIGN', cg: 'cg_heist', col: '#e84848',
    reqText: 'Crime Rep >= 60, Credits >= 800, Sin >= 45',
    summary: 'You seized District 09\'s smuggling sluices, scrap-gangs, and underground ledgers. Even the Spire pays your toll.',
    epilogue: 'From the rain-slicked mouth of Kiki\'s Sluice to the flickering stalls of the Buried Mall, every crate of hot Gorditas and stolen pod cycles moves at your nod. Officer Gant drinks quietly at the corner bar while Linda-09 sends polite couriers instead of riot squads. You never left the Undercity — you bought it.',
  },
  {
    id: 'executive', title: 'SPIRE EXECUTIVE DIRECTOR', cg: 'cg_boardroom', col: '#f060b0',
    reqText: 'Corp Rep >= 65, Compliance >= 75, Credits >= 900',
    summary: 'You climbed out of the sump into obsidian glass, trading street solidarity for an executive desk above the smog.',
    epilogue: 'The air up here smells like chilled ozone and fresh espresso. Through the sweeping concrete-and-glass window you watch tiny sodium dots burn far down in the Buried Mall. Linda-09 signs your promotion order with a cool smile — and somewhere below, your former neighbors whisper your name like a warning.',
  },
  {
    id: 'revolution', title: 'ARCHITECT OF THE FREE SUMP', cg: 'cg_awakening', col: '#48e888',
    reqText: 'Rebel Rep >= 65, District Unrest >= 55 or 3+ Rebel Allies',
    summary: 'Barricades rose in the Mall, Original Face\'s signal broke the jammer, and the Middle Layer sleeping pods hissed open.',
    epilogue: 'At dawn the biometric arches at the Lower Spire gate lay cracked in steam. Thousands stepped down from the dreaming cocoons into cold, real air while Kuroda\'s foundry whistle blew across the canyon. GateBox\'s lullaby is broken — now comes the messy, glorious work of building a free city.',
  },
  {
    id: 'guildmaster', title: 'PILLAR OF THE BURIED MALL', cg: 'bg_mall', col: '#f0a030',
    reqText: 'Union Rep >= 60, Owned Storefront+, Debt == 0, Heat < 30',
    summary: 'Honest wages, debt paid in full, neighbors defended. You turned a crushed corporate basement into a real neighborhood.',
    epilogue: 'Tama hands you the spare brass key to the atrium shutters before retiring to her upper bunk. Between Kuroda\'s fair-wage charter, Early Yoko\'s independent power grid, and your own thriving shop, District 09 stops feeling like leftovers and starts feeling like home.',
  },
  {
    id: 'conduit', title: 'GHOST IN THE CONDUIT', cg: 'bg_vault', col: '#58e8f8',
    reqText: 'Occult Rep >= 60, Wit >= 55, Bond >= 55 with Ghost or Face',
    summary: 'With Spooky Ghost\'s chalk calculus and Original Face\'s broadcast core, you rewrote the Red Curse into a free network.',
    epilogue: 'The flooded vault glows emerald and bone-ivory as the crimson static resolves into a clean harmonic chord. GateBox\'s mainframe can no longer tell where its code ends and the Undercity\'s ghosts begin. Whenever a CRT flickers in City One, your laughter rides the carrier wave.',
  },
  {
    id: 'border_runner', title: 'INTERSTATE 80 LEGEND', cg: 'bg_baja', col: '#30d0c0',
    reqText: 'Bond >= 65 with Kiki Baja, Credits >= 550, Nerve >= 45',
    summary: 'You packed your gear onto Kiki\'s armored hover-rig, smashed through the fog on Interstate 80, and left City One behind.',
    epilogue: 'Behind you, Mega City One shrinks into a smoking column of wet girders and neon promises. Ahead through the twilight fog glow the hazard-amber ramps of Gordita Boulevard and rumors of a microwave skyline beyond. Two tacos, a cold Baja Blast, and an open road.',
  },
  {
    id: 'pod_sedated', title: 'POD-SEDATED CITIZEN', cg: 'bg_pods', col: '#9888d8',
    reqText: 'Burnout Collapse or Spire Debt Foreclosure (Bad Ending)',
    summary: 'Exhaustion and debt caught up. GateBox Care gently carried you into a warm Middle Layer pod where dinner is always ready.',
    epilogue: 'The chrysalis lid seals with a soft hydraulic sigh. Inside the dream, the capsule never leaks, the noodles never run out, and you never owe anyone a single credit. Somewhere far outside the glass, your cortical cycles keep the Spire elevators humming.',
  },
  {
    id: 'survivor', title: 'SURVIVOR OF DISTRICT 09', cg: 'cg_alley', col: '#d8c8a0',
    reqText: 'Complete Year 2039 alive on your own unscripted terms',
    summary: 'Neither kingpin nor executive, neither martyr nor sleeper — you lived a whole year in the Undercity and stayed yourself.',
    epilogue: 'Rain rattles across the corrugated roof as the 2040 shift siren wails through the pipes. Friends rose, rivals fell, fortunes flipped twice over the winter, and through it all you kept your jacket dry and your name your own. Tomorrow is another shift.',
  },
];

const ENDING_MAP = Object.fromEntries(ENDINGS.map(e => [e.id, e]));

if (typeof module !== 'undefined') {
  module.exports = {
    SLOTS, MONTHS, DAYS_PER_MONTH, YEAR_DAYS, FACTIONS, LOCATIONS, LOC_MAP,
    ORIGINS, HOUSING, HOUSING_MAP, ITEMS, ITEM_MAP, ACTIVITIES, ACT_MAP,
    CITIZENS, CITIZEN_MAP, INITIAL_RELATIONS, ENDINGS, ENDING_MAP,
  };
}
