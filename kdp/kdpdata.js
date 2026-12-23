// KING OF WARDRAGON PASS (kdp/) — World Data, Creation Myths, Advisers, Clans, Sites & Structures
// Post-War War World (Chrome Force continuity) · Moebius x Enki Bilal aesthetic
(function (root) {
  'use strict';

  const SEASONS = [
    {
      id: 'static',
      name: 'Static Season',
      short: 'STATIC',
      roman: 'I',
      color: '#4f9fb2',
      desc: 'Dust-squalls thaw the glass crust. Farmers clear ash-terraces and recalibrate the Signal beacons.',
      hint: 'Good for plowing hydroponics, exploring frontier ruins, and diplomatic envoys.'
    },
    {
      id: 'signal',
      name: 'Signal Season',
      short: 'SIGNAL',
      roman: 'II',
      color: '#c9973b',
      desc: 'Blazing turquoise glare across the canyon mesas. Caravans move fast and chrome lancers ride far.',
      hint: 'Peak season for trade caravans, chassis raids, tribal moots, and Heroquests.'
    },
    {
      id: 'harvest',
      name: 'Salvage Season',
      short: 'SALVAGE',
      roman: 'III',
      color: '#b85c3a',
      desc: 'Amber haze settles over the ribs. Lichen-grain is reaped, scrap-ore smelted, and clan feasts lit.',
      hint: 'Harvest arrives now. Build structures, sacrifice at shrines, and stock winter rations.'
    },
    {
      id: 'frost',
      name: 'Glass-Frost Season',
      short: 'FROST',
      roman: 'IV',
      color: '#5c7288',
      desc: 'Razor glass-winds sweep off the Flats. Outsiders huddle indoors; desperate raiders prowl dark roads.',
      hint: 'Food consumption rises. Study Before-Time myths, fortify walls, and hold defensive patrols.'
    },
    {
      id: 'deadair',
      name: 'Dead-Air Season',
      short: 'DEAD AIR',
      roman: 'V',
      color: '#6b4d6e',
      desc: 'Sacred Time. All radios drop to white noise. Clans gather inside the Ribs to allocate Signal Magic for the coming year.',
      hint: 'Allocate annual Signal Magic, read the Wardragon Omen, and review the Year Chronicle.'
    }
  ];

  const SKILL_KEYS = ['lead', 'war', 'trade', 'lore', 'signal', 'craft'];
  const SKILL_LABELS = {
    lead: 'Leadership',
    war: 'Combat',
    trade: 'Bargaining',
    lore: 'Before-Lore',
    signal: 'Signal',
    craft: 'Craft'
  };
  const SKILL_RANKS = ['Untested', 'Novice', 'Able', 'Good', 'Renowned', 'Heroic'];

  // 6 Post-War Pantheon Cults (respecting Chrome Force continuity: stream figures are distant myth, never literal NPCs)
  const CULTS = {
    signal: {
      id: 'signal',
      name: 'The Signal (え)',
      epithet: 'The Uncaptured Broadcast',
      color: '#34899c',
      domain: 'Autonomy, Law & Light',
      mythId: 'hq_door',
      desc: 'Venerates the First Broadcast and the One Who Belonged to Himself, who walked through the Gate of Leaving rather than let four empires own him. Teaches sovereignty, keeping the beacons lit, and ruling by consent.',
      blessings: [
        { id: 'bl_law', name: 'Beacon Concord', cost: 16, desc: '+15% diplomatic success & slower mood decay with neighbors.' },
        { id: 'bl_clarity', name: 'Clear Channel', cost: 22, desc: '+2 Signal Magic each Dead-Air season & calms the Wardragon Hum.' }
      ]
    },
    sheet: {
      id: 'sheet',
      name: 'Saint of the Sheet',
      epithet: 'Patron of Astral Riders',
      color: '#6d5e8a',
      domain: 'Spirit, Chassis & Trickery',
      mythId: 'hq_sheet',
      desc: 'Honors the mythic founder who taught spirits to step free of dying flesh and inhabit dormant war-machines. Revered by Spooky Ones, radio-listeners, and cavalry spirits who refuse to stay buried.',
      blessings: [
        { id: 'bl_shell', name: 'Second Shell', cost: 16, desc: 'Reduces lancer & thane battle casualties by 25%.' },
        { id: 'bl_static', name: 'Phantom Frequency', cost: 22, desc: '+20% raid surprise & ambush effectiveness.' }
      ]
    },
    ladyy: {
      id: 'ladyy',
      name: 'Lady Y.',
      epithet: 'The Graceful Overseer',
      color: '#5a8368',
      domain: 'Order, Harvest & Architecture',
      mythId: 'hq_garden',
      desc: 'Remembered only from weathered stone plaques signed "Y." — the architect who taught shattered worlds to prune, irrigate, and fulfill their potential. Her blessing brings abundance, though elders warn against surrendering autonomy.',
      blessings: [
        { id: 'bl_yield', name: 'Optimal Terraces', cost: 15, desc: '+25% hydroponic food & lichen-grain harvest.' },
        { id: 'bl_masonry', name: 'Calibrated Walls', cost: 20, desc: '+25% hold fortification defense & cheaper buildings.' }
      ]
    },
    materia: {
      id: 'materia',
      name: 'Mother Materia',
      epithet: 'The Unstitched Weaver',
      color: '#b05a6c',
      domain: 'Flesh, Metal & Mending',
      mythId: 'hq_cathedral',
      desc: 'The bittersweet myth of the self-repairing bioroids — "a Linda, not the Linda" — reclaimed by free desert menders who stitch broken bodies and rusting frames without erasing who someone was.',
      blessings: [
        { id: 'bl_mend', name: 'Silver Seam', cost: 16, desc: 'Faster recovery of wounded advisers & higher annual births.' },
        { id: 'bl_reclaim', name: 'Scrap Reclaim', cost: 20, desc: 'Salvages +25% bonus Goods after battles and harvests.' }
      ]
    },
    tycoon: {
      id: 'tycoon',
      name: 'Iron Tycoon X',
      epithet: 'The Red-Visored Forgemaster',
      color: '#b44835',
      domain: 'Forge, Steel & Siege',
      mythId: 'hq_forge',
      desc: 'Stamped only as "X" on ancient titan rivets and heirloom red visors that warn "No spoilers." Patron of foundries, heavy rail-lances, and clans who believe peace is held only by superior steel.',
      blessings: [
        { id: 'bl_lances', name: 'Red-Visor Fury', cost: 18, desc: '+22% combat power for chrome lancers & raids.' },
        { id: 'bl_foundry', name: 'Smelter Hearth', cost: 20, desc: '+25% Goods forged by clan crafters each season.' }
      ]
    },
    courier: {
      id: 'courier',
      name: 'The First Courier',
      epithet: 'Keeper of the Unbroken Route',
      color: '#c48f36',
      domain: 'Trade, Roads & Discovery',
      mythId: 'hq_route',
      desc: 'Prayed to by green-skinned messengers and caravan scouts: "Little green one, who carried it there and back, carry this too." Grants swift travel, generous bargains, and survival in the Glass Flats.',
      blessings: [
        { id: 'bl_caravan', name: 'Fair Passage', cost: 15, desc: '+30% Goods profit from trade caravans & routes.' },
        { id: 'bl_scout', name: 'Open Compass', cost: 20, desc: '+25% frontier exploration success & fewer losses.' }
      ]
    }
  };

  // 14 Original Post-War Nobles / Potential Clan Ring Advisers
  const NOBLES = [
    {
      id: 'kestrel', name: 'Kestrel Iron-Vane', role: 'Chrome Centaur Marshal', species: 'Chrome Centaur',
      patron: 'signal', age: 47, img: 'img/p_kestrel.png', voice: [260, 'triangle'],
      stats: { lead: 4, war: 5, trade: 2, lore: 2, signal: 2, craft: 3 },
      personality: 'stoic',
      bio: 'Old lancer whose horse-chassis bears three welds from the Glass Flats. Speaks little, rides first, and judges rulers by whether they keep their word.',
      motto: 'A lance buys a season; a kept oath buys a generation.'
    },
    {
      id: 'vesper', name: 'Sister Vesper', role: 'Signal Screen-Cleric', species: 'CRT Cleric',
      patron: 'signal', age: 38, img: 'img/p_vesper.png', voice: [520, 'sine'],
      stats: { lead: 3, war: 1, trade: 2, lore: 4, signal: 5, craft: 2 },
      personality: 'reverent',
      bio: 'Her glass cathode face shows a single calm turquoise eye and a quiet horizon line. Tends the titan-rib beacon and interprets the Dead-Air hum.',
      motto: 'The Signal was lit so someone could find home, not so we could hoard the lamp.'
    },
    {
      id: 'shroud', name: 'Uncle Shroud', role: 'Astral Walker Mystic', species: 'Spooky One',
      patron: 'sheet', age: 62, img: 'img/p_shroud.png', voice: [310, 'sine'],
      stats: { lead: 2, war: 3, trade: 3, lore: 5, signal: 4, craft: 2 },
      personality: 'sardonic',
      bio: 'A dry-humored spirit inhabiting a creaking brass walker, wearing tinted amber spectacles pinned to his linen sheet. Claims to remember two bodies ago.',
      motto: 'Dying is mostly a change of upholstery, Chief. Losing your dignity is permanent.'
    },
    {
      id: 'coraline', name: 'Coraline-7', role: 'Free Bioroid Mender', species: 'Free Bioroid',
      patron: 'materia', age: 31, img: 'img/p_coraline.png', voice: [440, 'triangle'],
      stats: { lead: 3, war: 2, trade: 3, lore: 3, signal: 3, craft: 5 },
      personality: 'compassionate',
      bio: 'Walked away from the Bonefield reclamation lines eleven springs ago. Stitches shattered riders and cracks in the hydro-pipes with equal patience.',
      motto: 'Everything in the Pass is made of spare parts. The art is remembering who the parts belong to.'
    },
    {
      id: 'pip', name: 'Pip the Green', role: 'Courier Guild Factor', species: 'Green Courier',
      patron: 'courier', age: 29, img: 'img/p_pip.png', voice: [680, 'triangle'],
      stats: { lead: 2, war: 2, trade: 5, lore: 3, signal: 2, craft: 3 },
      personality: 'shrewd',
      bio: 'Earnest, fast-talking green desert factor with brass goggles and an immaculate ledger. Insists the Guild never drops a parcel or misses a margin.',
      motto: 'Enemies pay double, friends pay fair, and nobody eats pride in Glass-Frost.'
    },
    {
      id: 'claxon', name: 'Forgemaster Claxon', role: 'Speaker-Head Smith', species: 'Speaker-Born',
      patron: 'tycoon', age: 44, img: 'img/p_claxon.png', voice: [185, 'sawtooth'],
      stats: { lead: 2, war: 4, trade: 2, lore: 2, signal: 1, craft: 5 },
      personality: 'blunt',
      bio: 'A bronze acoustic horn sits where his head should be; his voice carries three canyons over when he is annoyed, which is most mornings.',
      motto: 'PRAYERS ARE FINE. THICKER PLATE AND HOTTER RIVETS ARE FINER.'
    },
    {
      id: 'celeste', name: 'Celeste-IV', role: 'Retired Optimizer Archivist', species: 'Holo-Archivist',
      patron: 'ladyy', age: 36, img: 'img/p_celeste.png', voice: [590, 'sine'],
      stats: { lead: 4, war: 1, trade: 4, lore: 5, signal: 3, craft: 3 },
      personality: 'analytical',
      bio: 'Left the Ordered Gardens after scoring her own supervisors as "excessively helpful." Brings serene discipline, ledger precision, and quiet caution.',
      motto: 'Efficiency without consent is merely a prettier cage.'
    },
    {
      id: 'sable', name: 'Sable Glass-Eye', role: 'Glass-Flat Rail Scout', species: 'Desert Scout',
      patron: 'courier', age: 33, img: 'img/p_sable.png', voice: [390, 'triangle'],
      stats: { lead: 2, war: 4, trade: 3, lore: 3, signal: 2, craft: 3 },
      personality: 'fierce',
      bio: 'Lost an eye to blowing razor-glass and replaced it with a ground emerald optic from the Mirror Mines. Spots a dust plume ten leagues out.',
      motto: 'Never negotiate with someone while they still hold the high ridge.'
    },
    {
      id: 'tarn', name: 'Tarn the Red-Visor', role: 'Ironmane Exile Tactician', species: 'Chrome Centaur',
      patron: 'tycoon', age: 41, img: 'img/p_tarn.png', voice: [220, 'sawtooth'],
      stats: { lead: 4, war: 5, trade: 1, lore: 3, signal: 2, craft: 3 },
      personality: 'hawkish',
      bio: 'Broke with the Iron Road lords after refusing to burn a neutral courier post. Still wears the scarred crimson visor that makes neighbors uneasy.',
      motto: 'Peace is what the strong grant the polite. Let us remain both.'
    },
    {
      id: 'marrow', name: 'Elder Marrow', role: 'Bonefield Lore-Seer', species: 'Masked Seer',
      patron: 'materia', age: 58, img: 'img/p_marrow.png', voice: [290, 'sine'],
      stats: { lead: 3, war: 1, trade: 2, lore: 5, signal: 5, craft: 2 },
      personality: 'mystic',
      bio: 'Behind a stippled ivory mask, Marrow reads Before-Time ruins like scripture and hears the Wardragon breathe beneath the bedrock.',
      motto: 'Walk the myth true, or the myth will wear you instead.'
    },
    {
      id: 'gale', name: 'Captain Gale', role: 'Ash-Sea Skimmer Pilot', species: 'Ash Mariner',
      patron: 'courier', age: 45, img: 'img/p_gale.png', voice: [330, 'triangle'],
      stats: { lead: 3, war: 3, trade: 5, lore: 2, signal: 1, craft: 4 },
      personality: 'daring',
      bio: 'Sailed dry sand-waves from Ashport to the Crater Rim on nothing but canvas, wire, and nerve. Loves a gamble and despises toll walls.',
      motto: 'Wind never waits for a council vote, friend.'
    },
    {
      id: 'static', name: 'Brother 440', role: 'Test-Pattern Bell Monk', species: 'CRT Monk',
      patron: 'sheet', age: 39, img: 'img/p_static.png', voice: [440, 'sine'],
      stats: { lead: 3, war: 3, trade: 2, lore: 4, signal: 4, craft: 2 },
      personality: 'peaceful',
      bio: 'His monitor head glows in soft pastel bars; he heals fevers by humming a pure 440-cycle tone and mediates clan feuds with disarming calm.',
      motto: 'Every quarrel is just two transmitters shouting on the same band.'
    },
    {
      id: 'lyra', name: 'Lyra of the Roost', role: 'Foil-Wing Sky Scout', species: 'Sky Rider',
      patron: 'signal', age: 26, img: 'img/p_lyra.png', voice: [560, 'triangle'],
      stats: { lead: 2, war: 4, trade: 3, lore: 2, signal: 3, craft: 3 },
      personality: 'daring',
      bio: 'Grew wings out of salvaged orbital foil and copper struts. Scouts frontier canyons where chrome hooves cannot climb.',
      motto: 'From five hundred paces up, every border wall looks remarkably silly.'
    },
    {
      id: 'varn', name: 'Steward Varn', role: 'Elder Lawspeaker', species: 'Chrome Centaur',
      patron: 'ladyy', age: 56, img: 'img/p_varn.png', voice: [240, 'triangle'],
      stats: { lead: 5, war: 2, trade: 4, lore: 4, signal: 2, craft: 2 },
      personality: 'diplomatic',
      bio: 'Memorized forty treaties, twelve genealogies, and three versions of the Unsigned Pact. Built to chair Tribal Moots without drawing steel.',
      motto: 'A king is not the rider with the sharpest lance, but the one whose table everyone sits at.'
    }
  ];

  // 8 Neighboring Clans & Powers across Wardragon Pass
  // Coordinates (x, y) surgically aligned to landmarks on 1000x562 pass_map.png!
  const NEIGHBORS = [
    {
      id: 'ironmane', name: 'Ironmane Riders', region: 'The Iron Road',
      x: 160, y: 400, patron: 'tycoon', color: '#a83c32', banner: '⚔',
      strength: 74, wealth: 62, mood: -18, favors: 0,
      traits: ['Proud', 'Militant', 'Iron-Forged'],
      desc: 'Black-chromed centaur lancers patrolling the fortified southern Iron Road. They remember the old warlords fondly and test weak neighbors with steel raids.'
    },
    {
      id: 'glassreach', name: 'Glassreach Weavers', region: 'The Glass Flats',
      x: 185, y: 88, patron: 'signal', color: '#2d8b96', banner: '◈',
      strength: 60, wealth: 72, mood: 8, favors: 0,
      traits: ['Prickly', 'Artisans', 'Sharp-Eyed'],
      desc: 'Cautious glass-miners and rail-knights living atop fused desert silica. They forge the clearest beacon lenses in the Pass, and guard their borders fiercely.'
    },
    {
      id: 'choir', name: 'The Static Choir', region: 'The Antenna Fields',
      x: 845, y: 215, patron: 'sheet', color: '#6b558c', banner: '◎',
      strength: 48, wealth: 54, mood: 14, favors: 0,
      traits: ['Mystical', 'Haunted', 'Musical'],
      desc: 'CRT-faced monks and sheet-draped spirits tending the leaning radio forest. They trade Before-Time lore and whisper prophecies pulled from dead bands.'
    },
    {
      id: 'serenity', name: 'Serenity Assessors', region: 'The Ordered Gardens',
      x: 870, y: 410, patron: 'ladyy', color: '#4f7d60', banner: '❖',
      strength: 56, wealth: 82, mood: 4, favors: 0,
      traits: ['Orderly', 'Wealthy', 'Paternalistic'],
      desc: 'Alabaster caretakers of the pristine geometric terraces. Polite, rich in grain and craft, and quietly convinced every neighbor requires "gentle supervision."'
    },
    {
      id: 'ossuary', name: 'Pink Ossuary', region: 'Last Camp & Rose Arches',
      x: 515, y: 418, patron: 'materia', color: '#b55670', banner: '✿',
      strength: 54, wealth: 46, mood: 0, favors: 0,
      traits: ['Self-Mending', 'Defiant', 'Strange'],
      desc: 'Free bioroids who walked away from the old Horde directives and celebrate every defection as a birthday. Feared by superstitious clans, fiercely loyal if respected.'
    },
    {
      id: 'skimmers', name: 'Ash-Sea Skimmers', region: 'Ashport & Dune Sea',
      x: 122, y: 245, patron: 'courier', color: '#c47235', banner: '⚐',
      strength: 62, wealth: 66, mood: -6, favors: 0,
      traits: ['Daring', 'Raiders', 'Opportunistic'],
      desc: 'Sand-sailors skimming the dry western dunes on salvaged foundry-ark hulls. Trade with them when your walls are high; expect sails on the horizon if they drop.'
    },
    {
      id: 'roost', name: 'Courier Roost', region: 'High Mesa Waystation',
      x: 642, y: 248, patron: 'courier', color: '#c49635', banner: '✦',
      strength: 36, wealth: 74, mood: 36, favors: 1,
      traits: ['Neutral', 'Mercantile', 'Swift'],
      desc: 'Little green couriers and foil-winged flyers swearing by the First Route. They refuse blood feuds, carry mail across hostile borders, and make invaluable allies.'
    },
    {
      id: 'wardens', name: 'Pale Wardens', region: 'Pilgrim\'s Stair',
      x: 492, y: 112, patron: 'signal', color: '#4c657a', banner: '☖',
      strength: 68, wealth: 50, mood: 6, favors: 0,
      traits: ['Ancient', 'Watchful', 'Solemn'],
      desc: 'Stoic keepers guarding the high canyon stair above the Gate of Leaving. Their vote carries tremendous weight whenever a clan dares claim the Crown of Wardragon Pass.'
    }
  ];

  // Player Hold coordinates on pass_map.png (right on the curving titan-rib oasis!)
  const HOME_COORD = { x: 432, y: 248, region: 'Titan-Rib Basin' };

  // 6 Frontier Exploration Sites on pass_map.png
  const EXPLORE_SITES = [
    {
      id: 'site_mall', name: 'Sunken Concourse Crater', x: 326, y: 112, difficulty: 3, img: 'img/ev_explore.png',
      desc: 'A half-buried geodesic glass dome jutting from scorched dunes, bearing melted letters: "...LL OF THE FUT..."',
      rewards: { goods: 28, magic: 2, lore: 'Recovered a fossilized food-court receipt signed only with the glyph え — proof the One They Fought Over left long before the War ended.' }
    },
    {
      id: 'site_spire', name: 'Whispering Relay Spire', x: 936, y: 126, difficulty: 2, img: 'img/ev_spooky.png',
      desc: 'An impossibly tall rusted mast still humming in Dead-Air Season, repeating a friendly tired voice into empty sand.',
      rewards: { goods: 16, magic: 3, lore: 'Copied a six-hour tape spool of an ancient broadcast room. Our Screen-Clerics tuned the Hold beacon to a purer harmonic.' }
    },
    {
      id: 'site_ark', name: 'Stranded Foundry Ark', x: 74, y: 178, difficulty: 4, img: 'img/ev_tycoon.png',
      desc: 'An X Industries crawler-ship the size of a mesa, its furnaces still ticking softly beneath shifting red dunes.',
      rewards: { goods: 42, steeds: 14, lore: 'Prized intact chrome cavalry frames from bay seven, stamped "40,000 FRAMES — ASK THE GHOST PEOPLE IF THEY WANT BODIES."' }
    },
    {
      id: 'site_mirrors', name: 'Underglass Mirror Mines', x: 274, y: 286, difficulty: 3, img: 'img/ev_diplomacy.png',
      desc: 'Subterranean chambers of vitrified sand that reflect faces half a second late.',
      rewards: { goods: 32, food: 25, lore: 'Mapped a cool underground cistern beneath the glass crust and hauled out prism lenses prized by every clan.' }
    },
    {
      id: 'site_plinths', name: 'Hall of Five Plinths', x: 696, y: 472, difficulty: 4, img: 'img/ev_shrine.png',
      desc: 'Five weathered marble pedestals half-swallowed by salt wind: four crowned in chipped pigment, the first empty with footprints walking away.',
      rewards: { magic: 4, fame: 18, lore: 'Rubbings from the Five Plinths taught our lawspeakers the oldest rhythm of Before-Time. Even rival elders bow to this knowledge.' }
    },
    {
      id: 'site_trench', name: 'The Wardragon Trench', x: 656, y: 78, difficulty: 5, img: 'img/ev_wardragon.png',
      desc: 'The deepest scar in northern Wardragon Pass, where four factions\' welded final weapon sleeps beneath basalt slag.',
      rewards: { goods: 48, magic: 4, fame: 26, wardragon: -8, lore: 'Surveyed the welded ribs of the sleeping Wardragon and cooled three pulsing heat-seams with salt-clay. The Pass sleeps easier.' }
    }
  ];

  // 8 Buildable Clan Structures in Signal-Rib Hold
  const STRUCTURES = [
    {
      id: 'beacon', name: 'High Signal Relay', cost: 26, upkeep: 2,
      effect: '+1 Signal Magic/year, +8% Diplomacy & slows Wardragon Hum.',
      built: true, icon: '☼'
    },
    {
      id: 'palisade', name: 'Titan-Rib Palisade', cost: 34, upkeep: 3,
      effect: '+30% Hold Defense against enemy raids and winter Horde drift.',
      built: false, icon: '⛨'
    },
    {
      id: 'hydro', name: 'Step-Hydro Terraces', cost: 30, upkeep: 2,
      effect: '+24% annual Food harvest and drought/frost resilience.',
      built: false, icon: '⚘'
    },
    {
      id: 'kiln', name: 'Glassworks Kiln', cost: 32, upkeep: 2,
      effect: '+8 Goods/season crafted and unlocks glass-lens trade bonus.',
      built: false, icon: '◈'
    },
    {
      id: 'mendwell', name: 'Bioroid Mending-Well', cost: 36, upkeep: 3,
      effect: 'Rapidly heals wounded advisers & +10% population growth.',
      built: false, icon: '✚'
    },
    {
      id: 'roost', name: 'Courier Wind-Roost', cost: 28, upkeep: 2,
      effect: '+20% Exploration & Caravan returns; early raid warning.',
      built: false, icon: '✦'
    },
    {
      id: 'archive', name: 'Before-Time Scriptorium', cost: 38, upkeep: 3,
      effect: '+15% Heroquest success & +1 Fame per season.',
      built: false, icon: '▤'
    },
    {
      id: 'railbat', name: 'Rail-Lance Battery', cost: 44, upkeep: 4,
      effect: '+20% Defense and +12% Lancer offensive readiness.',
      built: false, icon: '⚡'
    }
  ];

  // 7 Iconic KoDP-style Clan Creation Myth Questions
  const CREATION_QUESTIONS = [
    {
      id: 'q_origin',
      title: 'I. Out of the Ash-Cloud',
      img: 'img/title_keyart.png',
      prompt: 'When the War ended everything and the sky bruised slate-blue, how did your ancestors survive the Long Silence and find Wardragon Pass?',
      choices: [
        {
          label: 'We followed the Signal Flame inside a fallen Titan\'s ribs.',
          hint: '+Signal, +People, Reverent, Friendly with Pale Wardens',
          fx: { people: 35, magic: 3, fame: 10, traits: { reverent: 2 }, patron: 'signal', mood: { wardens: 16, glassreach: 8 } }
        },
        {
          label: 'We rode chrome cavalry frames out of a burning X-Foundry.',
          hint: '+Lancers, +Steeds, Warlike, Wary with Serenity',
          fx: { lancers: 10, steeds: 28, goods: 15, traits: { warlike: 2 }, patron: 'tycoon', mood: { ironmane: 14, serenity: -10 } }
        },
        {
          label: 'We walked beside spirits and free bioroids, sharing scrap and bread.',
          hint: '+Goods, +Mood, Generous, Friendly with Choir & Ossuary',
          fx: { people: 25, goods: 22, mood: 10, traits: { generous: 2 }, patron: 'sheet', mood: { choir: 14, ossuary: 16 } }
        },
        {
          label: 'We hauled green-guild mail carts across the Glass Crater.',
          hint: '+Goods, +Food, Shrewd Traders, Allied lean with Courier Roost',
          fx: { goods: 34, food: 35, traits: { mercantile: 2 }, patron: 'courier', mood: { roost: 20, skimmers: 10 } }
        }
      ]
    },
    {
      id: 'q_face',
      title: 'II. The One Who Walked Away',
      img: 'img/hq_door.png',
      prompt: 'Your elders still whisper of the strange glyph え carved at the Gate of Leaving — the One over whom the four empires ruined the world. What do your clan\'s songs teach about him?',
      choices: [
        {
          label: 'He belonged to himself. No ruler may cage a free soul.',
          hint: '+Diplomacy, +Signal Myth unlocked, +Fame',
          fx: { fame: 12, magic: 2, myth: 'hq_door', traits: { diplomatic: 2 }, mood: { wardens: 10, roost: 8 } }
        },
        {
          label: 'He left us the ruins — we must build order where he walked out.',
          hint: '+Food, +Craft, +Lady Y. Myth unlocked',
          fx: { food: 45, goods: 18, myth: 'hq_garden', traits: { orderly: 2 }, mood: { serenity: 16, glassreach: 6 } }
        },
        {
          label: 'His escape proved power belongs only to whoever holds the Gate.',
          hint: '+Lancers, +Warlike, +Tycoon Myth unlocked',
          fx: { lancers: 8, steeds: 14, myth: 'hq_forge', traits: { warlike: 2 }, mood: { ironmane: 12, wardens: -10 } }
        }
      ]
    },
    {
      id: 'q_horde',
      title: 'III. The Rose-Haired Stranger',
      img: 'img/ev_horde.png',
      prompt: 'One frost-season during your clan\'s youth, a cracked self-repairing bioroid limped to your gate carrying a dead child\'s cradle, insisting she was "a Linda, not the Linda." What did your grandparents do?',
      choices: [
        {
          label: 'We welcomed her, named the day her birthday, and learned her mending craft.',
          hint: '+Materia Myth unlocked, +Goods, +Ossuary trust, -Ironmane mood',
          fx: { goods: 20, people: 15, myth: 'hq_cathedral', traits: { generous: 2 }, mood: { ossuary: 22, ironmane: -8 } }
        },
        {
          label: 'We patched her legs, traded supplies, and sent her safely on her way.',
          hint: '+Food, +Mood, Balanced standing',
          fx: { food: 35, clanMood: 8, traits: { diplomatic: 1 }, mood: { ossuary: 8, roost: 8 } }
        },
        {
          label: 'We drove her back into the Bonefields with rail-lances.',
          hint: '+Lancers, +Ironmane respect, Blood tension with Ossuary',
          fx: { lancers: 6, fame: 8, traits: { warlike: 1 }, mood: { ironmane: 12, ossuary: -24 } }
        }
      ]
    },
    {
      id: 'q_feud',
      title: 'IV. The Oldest Scar',
      img: 'img/ev_raid.png',
      prompt: 'No clan settles Wardragon Pass without bruising a neighbor. Which rival swore an ancient grudge against your grandparents?',
      choices: [
        {
          label: 'The Ironmane Riders — we refused their toll on the Iron Road.',
          hint: 'Feud with Ironmane, +Fame, +Glassreach & Roost friendship',
          fx: { fame: 14, lancers: 5, mood: { ironmane: -28, glassreach: 14, roost: 10 }, feud: 'ironmane' }
        },
        {
          label: 'The Ash-Sea Skimmers — we sank their flagship crawler in a dust-squall.',
          hint: 'Feud with Skimmers, +Goods loot, +Steeds',
          fx: { goods: 30, steeds: 16, mood: { skimmers: -28, serenity: 10 }, feud: 'skimmers' }
        },
        {
          label: 'The Serenity Assessors — we tore up their "Optimization Charter."',
          hint: 'Feud with Serenity, +Magic, +Choir & Ossuary friendship',
          fx: { magic: 3, clanMood: 10, myth: 'hq_sheet', mood: { serenity: -26, choir: 14, ossuary: 12 }, feud: 'serenity' }
        }
      ]
    },
    {
      id: 'q_relic',
      title: 'V. The Relic Above the Hearth',
      img: 'img/ev_shrine.png',
      prompt: 'Every Signal-Hall hangs one sacred heirloom from the Before-Time above the council table. Which relic hangs in yours?',
      choices: [
        {
          label: 'An Antique Cathode-Tube that still hums a peaceful 440-cycle chord.',
          hint: '+3 Signal Magic, +Sheet Myth unlocked, +Clan Mood',
          fx: { magic: 3, clanMood: 10, myth: 'hq_sheet', relic: 'The 440 Cathode Bell' }
        },
        {
          label: 'A Cracked Red Tactical Visor etched inside with "No Spoilers."',
          hint: '+10 Lancers, +18 Steeds, +Fame',
          fx: { lancers: 10, steeds: 18, fame: 10, relic: 'The Unspoiled Visor' }
        },
        {
          label: 'A Brass Courier Astrolabe still pointing toward the Crater.',
          hint: '+32 Goods, +Courier Myth unlocked, +Trade boost',
          fx: { goods: 32, myth: 'hq_route', mood: { roost: 12 }, relic: 'The First Route Astrolabe' }
        },
        {
          label: 'A Sealed Hydro-Seed Vault stamped with a single letter: Y.',
          hint: '+70 Food, +20 People, Hydro Terraces pre-built!',
          fx: { food: 70, people: 20, freeBuild: 'hydro', relic: 'The Y-Seed Cylinder' }
        }
      ]
    },
    {
      id: 'q_wardragon',
      title: 'VI. When the Titan Twitched',
      img: 'img/ev_wardragon.png',
      prompt: 'Ten years ago, the colossal rusted ribs sheltering your Hold groaned at midnight, and red heat flickered in the northern Wardragon Trench. How did your clan answer?',
      choices: [
        {
          label: 'Our clerics sang the Quiet Broadcast until the iron slept again.',
          hint: 'Calms Wardragon Hum, +Magic, +Reverent',
          fx: { magic: 2, wardragon: -10, traits: { reverent: 2 }, mood: { choir: 10, wardens: 10 } }
        },
        {
          label: 'We bolted iron braces into the ribs and raised a Titan-Rib Palisade.',
          hint: 'Palisade pre-built! +Defense',
          fx: { freeBuild: 'palisade', goods: 10, traits: { orderly: 1 } }
        },
        {
          label: 'We sent brave scouts down into the trench to pry loose alloy ingots.',
          hint: '+36 Goods, +Fame, slightly stirs the Wardragon Hum',
          fx: { goods: 36, fame: 14, wardragon: 8, traits: { daring: 2 } }
        }
      ]
    },
    {
      id: 'q_creed',
      title: 'VII. The Promise of the Pass',
      img: 'img/ev_moot.png',
      prompt: 'Now your generation takes the council seats. By what creed will your clan seek to unite the fractured Pass — and become King of Wardragon Pass?',
      choices: [
        {
          label: 'By Law & Open Beacons — a free confederation under the Signal.',
          hint: 'Balanced Diplomatic/Mythic start, +Fame, +Mood',
          fx: { fame: 12, clanMood: 8, food: 25, goods: 15, creed: 'The Open Signal' }
        },
        {
          label: 'By Chrome & Lance — peace forged by steel strong enough to hold.',
          hint: 'Strong Military start, +Lancers, +Steeds',
          fx: { lancers: 10, steeds: 20, goods: 18, creed: 'The Iron Lance' }
        },
        {
          label: 'By Myth & Spirit — walking the Before-Time to heal the broken world.',
          hint: 'Strong Magic & Lore start, +4 Signal Magic, +Archive pre-built',
          fx: { magic: 4, freeBuild: 'archive', fame: 10, creed: 'The Walking Myth' }
        }
      ]
    }
  ];

  // 3 Quick-Start Clan Presets
  const PRESET_CLANS = [
    {
      id: 'preset_signal',
      name: 'Clan Signal-Rib',
      emblem: '☼',
      patron: 'signal',
      creed: 'The Open Signal',
      relic: 'The 440 Cathode Bell',
      tagline: 'Stewards of the Titan Ribs · Diplomatic & Balanced',
      desc: 'Balanced riders, strong clerics, warm ties with Glassreach and the Pale Wardens, old grudge with Ironmane.',
      ring: ['varn', 'kestrel', 'vesper', 'shroud', 'coraline', 'pip', 'celeste'],
      state: { people: 430, lancers: 34, steeds: 145, food: 340, goods: 96, magic: 8, clanMood: 68, fame: 36, wardragon: 18 },
      myths: ['hq_door', 'hq_sheet'],
      built: ['beacon', 'hydro'],
      feud: 'ironmane'
    },
    {
      id: 'preset_iron',
      name: 'Clan Chrome-Lance',
      emblem: '⚔',
      patron: 'tycoon',
      creed: 'The Iron Lance',
      relic: 'The Unspoiled Visor',
      tagline: 'Foundry-Born Centaur Riders · Warlike & Wealthy',
      desc: 'Heavy chrome cavalry, roaring kilns, fierce commanders, and a bold reputation across the southern mesas.',
      ring: ['kestrel', 'tarn', 'claxon', 'sable', 'pip', 'vesper', 'coraline'],
      state: { people: 410, lancers: 48, steeds: 185, food: 295, goods: 122, magic: 6, clanMood: 64, fame: 42, wardragon: 24 },
      myths: ['hq_forge', 'hq_route'],
      built: ['beacon', 'palisade', 'kiln'],
      feud: 'skimmers'
    },
    {
      id: 'preset_myth',
      name: 'Clan Hollow-Sheet',
      emblem: '◎',
      patron: 'sheet',
      creed: 'The Walking Myth',
      relic: 'The First Route Astrolabe',
      tagline: 'Astral Mystics & Free Menders · Lore & Heroquests',
      desc: 'Deep Before-Lore, glowing shrines, friendship with the Static Choir and Pink Ossuary, poised to walk the Myths.',
      ring: ['shroud', 'marrow', 'vesper', 'coraline', 'static', 'pip', 'lyra'],
      state: { people: 395, lancers: 28, steeds: 130, food: 320, goods: 88, magic: 12, clanMood: 74, fame: 38, wardragon: 14 },
      myths: ['hq_sheet', 'hq_door', 'hq_cathedral'],
      built: ['beacon', 'archive'],
      feud: 'serenity'
    }
  ];

  const CLAN_EMBLEMS = ['☼', '⚔', '◎', '◈', '❖', '✿', '✦', '☖'];

  const KDP_DATA = {
    SEASONS,
    SKILL_KEYS,
    SKILL_LABELS,
    SKILL_RANKS,
    CULTS,
    NOBLES,
    NEIGHBORS,
    HOME_COORD,
    EXPLORE_SITES,
    STRUCTURES,
    CREATION_QUESTIONS,
    PRESET_CLANS,
    CLAN_EMBLEMS
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = KDP_DATA;
  root.KDP_DATA = KDP_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
