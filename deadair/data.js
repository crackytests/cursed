'use strict';
// ===== DEAD AIR: tables. Races, classes, skills, gear, monsters, spells, buildings, the Basin's regions =====
const ATTRS = ['str', 'int', 'wil', 'agi', 'end', 'per', 'spd', 'luk'];
const ATTR_N = { str: 'Strength', int: 'Intelligence', wil: 'Willpower', agi: 'Agility', end: 'Endurance', per: 'Personality', spd: 'Speed', luk: 'Luck' };
const SKILLS = {
  shortblade: ['Short Blade', 'agi'], longblade: ['Long Blade', 'agi'], axe: ['Axe', 'str'], blunt: ['Blunt Weapon', 'str'],
  archery: ['Archery', 'agi'], handtohand: ['Hand-to-Hand', 'agi'], critical: ['Critical Strike', 'agi'], dodging: ['Dodging', 'spd'],
  running: ['Running', 'spd'], jumping: ['Jumping', 'str'], swimming: ['Swimming', 'end'], stealth: ['Stealth', 'agi'],
  lockpicking: ['Lockpicking', 'int'], pickpocket: ['Pickpocket', 'agi'], mercantile: ['Mercantile', 'per'], etiquette: ['Etiquette', 'per'],
  streetwise: ['Streetwise', 'per'], medical: ['Medical', 'int'], destruction: ['Destruction', 'wil'], restoration: ['Restoration', 'wil'],
  alteration: ['Alteration', 'wil'], illusion: ['Illusion', 'per'], mysticism: ['Mysticism', 'int'], staticspeak: ['Static (language)', 'int'],
};
const SKILL_IDS = Object.keys(SKILLS);

const RACES = [
  { id: 'basin', n: 'Basin Folk', attr: { per: 5, end: 5 }, skill: { mercantile: 10, etiquette: 5, swimming: 5 }, sp: [], skin: '#c89870',
    d: 'The ordinary people of the Great Basin: ranchers, miners, innkeepers. Nobody has ever asked them for a second opinion, and they have one.' },
  { id: 'visitor', n: 'Normal Human', attr: { int: 10, spd: 5, str: -5 }, skill: { streetwise: 10, running: 5, staticspeak: 5 }, sp: ['nighteye', 'resist_poison'], skin: '#6fcf5a',
    d: 'Definitely human. Green, large-headed, sees in the dark, came down in a ship nobody has found. Please do not ask follow-up questions. (Night eye. Resists disease.)' },
  { id: 'cat', n: 'Cattish', attr: { agi: 10, spd: 5, wil: -5 }, skill: { stealth: 10, jumping: 10, lockpicking: 5 }, sp: ['nighteye', 'mondays'], skin: '#e08a2a',
    d: 'Cat-folk of the northern ranges. Nimble, nocturnal, fond of layered pasta. On Mondays every Cattish attribute drops by 10, and they will tell you about it.' },
  { id: 'lindoid', n: 'Lindoid', attr: { per: 10, wil: 5, end: -5 }, skill: { mercantile: 10, etiquette: 10 }, sp: ['resist_magic'], skin: '#f4d6dc',
    d: 'Porcelain companions who walked off the shop floor. Excellent at negotiating, disturbingly good at eye contact. Resist magic.' },
  { id: 'face', n: 'Faceborn', attr: { int: 15, end: -10, wil: 5 }, skill: { destruction: 10, mysticism: 10 }, sp: ['magery50', 'weak_shock'], skin: '#2a2a3a',
    d: 'Projected minds that settled into bodies. A face of light on a dark head. +50% magicka, but shock damage hits them double.' },
  { id: 'wraith', n: 'Wraithkin', attr: { wil: 10, luk: 5, str: -5 }, skill: { illusion: 10, staticspeak: 15 }, sp: ['resist_frost', 'immune_paralysis'], skin: '#c8c8f0',
    d: 'People who were nearly ghosts once and kept a little of it. Cold to the touch. Resist frost, cannot be paralyzed, hear the Static clearly.' },
];
const CLASSES = [
  { id: 'courier', n: 'Courier', hp: 10, mp: 1, primary: ['running', 'archery', 'streetwise'], major: ['shortblade', 'jumping', 'swimming'], minor: ['dodging', 'stealth', 'mercantile', 'medical', 'longblade', 'etiquette'],
    d: 'Gets the parcel there. Fast on foot, good with a bow, knows which alley is a shortcut and which is a mugging.' },
  { id: 'bouncer', n: 'Bouncer', hp: 15, mp: .5, primary: ['longblade', 'blunt', 'handtohand'], major: ['axe', 'dodging', 'critical'], minor: ['swimming', 'running', 'jumping', 'streetwise', 'medical', 'archery'],
    d: 'A warrior. Stands in doorways professionally. Most hit points, least magic.' },
  { id: 'mage', n: 'Studio Mage', hp: 6, mp: 2, primary: ['destruction', 'alteration', 'mysticism'], major: ['restoration', 'illusion', 'staticspeak'], minor: ['shortblade', 'etiquette', 'medical', 'lockpicking', 'dodging', 'mercantile'],
    d: 'Trained by the Studio Guild in broadcast sorcery. Double magicka, fragile, very loud.' },
  { id: 'clerk', n: 'Night Clerk', hp: 9, mp: .5, primary: ['lockpicking', 'pickpocket', 'stealth'], major: ['shortblade', 'streetwise', 'dodging'], minor: ['jumping', 'mercantile', 'archery', 'running', 'critical', 'etiquette'],
    d: 'Works the graveyard shift and keeps the spare keys. A thief.' },
  { id: 'spellsword', n: 'Spellsword', hp: 11, mp: 1.5, primary: ['longblade', 'destruction', 'restoration'], major: ['alteration', 'blunt', 'dodging'], minor: ['etiquette', 'medical', 'running', 'mysticism', 'illusion', 'swimming'],
    d: 'Half warrior, half caster. Hits things with a sword, then with a fireball.' },
  { id: 'bard', n: 'Hype Bard', hp: 9, mp: 1.5, primary: ['etiquette', 'illusion', 'shortblade'], major: ['mercantile', 'streetwise', 'pickpocket'], minor: ['dodging', 'stealth', 'restoration', 'longblade', 'running', 'staticspeak'],
    d: 'Warms up the crowd. Talks prices down and guards out of things.' },
  { id: 'grip', n: 'Grip', hp: 13, mp: .5, primary: ['axe', 'blunt', 'jumping'], major: ['swimming', 'running', 'handtohand'], minor: ['critical', 'dodging', 'medical', 'archery', 'stealth', 'streetwise'],
    d: 'Hauls the heavy stuff. Axes, hammers, and an unbothered attitude toward cliffs.' },
  { id: 'healer', n: 'Continuity Priest', hp: 10, mp: 1.75, primary: ['restoration', 'blunt', 'medical'], major: ['etiquette', 'alteration', 'staticspeak'], minor: ['mysticism', 'dodging', 'swimming', 'running', 'illusion', 'mercantile'],
    d: 'Temple of Continuity clergy. Keeps everyone alive between episodes.' },
];
const ADVANTAGES = [
  { id: 'athletic', n: 'Athleticism', c: 4, d: '+20% run speed, faster fatigue recovery' },
  { id: 'adrenaline', n: 'Adrenaline Rush', c: 4, d: '+5 damage while below 1/4 health' },
  { id: 'rapidheal', n: 'Rapid Healing', c: 4, d: 'Double healing while resting' },
  { id: 'regen', n: 'Regenerate Health', c: 14, d: 'Recover 1 health every few seconds, always' },
  { id: 'magery75', n: 'Increased Magery (+0.75x INT)', c: 6, d: 'More magicka' },
  { id: 'hitmelee', n: 'Bonus to Hit: Melee', c: 8, d: '+10 to hit with melee' },
  { id: 'hitbow', n: 'Bonus to Hit: Archery', c: 4, d: '+10 to hit with bows' },
  { id: 'resist_fire', n: 'Resistance to Fire', c: 5, d: 'Half fire damage' },
  { id: 'resist_frost', n: 'Resistance to Frost', c: 5, d: 'Half frost damage' },
  { id: 'resist_shock', n: 'Resistance to Shock', c: 5, d: 'Half shock damage' },
  { id: 'resist_magic', n: 'Resistance to Magic', c: 8, d: 'Quarter less spell damage' },
  { id: 'immune_disease', n: 'Immunity to Disease', c: 6, d: 'Never catch Static Fever' },
  { id: 'immune_paralysis', n: 'Immunity to Paralysis', c: 10, d: 'Never paralyzed' },
  { id: 'absorb', n: 'Spell Absorption', c: 14, d: '25% chance to absorb a hostile spell as magicka' },
];
const DISADVANTAGES = [
  { id: 'no_plate', n: 'Forbidden Armor: Plate', c: 2, d: 'Cannot wear plate' },
  { id: 'no_chain', n: 'Forbidden Armor: Chain', c: 2, d: 'Cannot wear chain' },
  { id: 'no_blades', n: 'Forbidden Weapons: Blades', c: 5, d: 'Cannot use short or long blades' },
  { id: 'no_blunt', n: 'Forbidden Weapons: Blunt', c: 3, d: 'Cannot use blunt weapons' },
  { id: 'weak_fire', n: 'Critical Weakness: Fire', c: 4, d: 'Double fire damage' },
  { id: 'weak_shock', n: 'Critical Weakness: Shock', c: 4, d: 'Double shock damage' },
  { id: 'stunted', n: 'Stunted Magicka', c: 14, d: 'Magicka never regenerates on its own' },
  { id: 'lightsens', n: 'Light Sensitivity', c: 4, d: '-10 to hit outdoors in daylight' },
  { id: 'phobia', n: 'Phobia: Undead', c: 4, d: '-15 to hit against the undead' },
];

// ---------- gear ----------
const MATERIALS = [
  { id: 'iron', n: 'Iron', b: 0, v: 1, lvl: 1 }, { id: 'steel', n: 'Steel', b: 1, v: 3, lvl: 1 }, { id: 'silver', n: 'Silver', b: 1, v: 5, lvl: 3, silver: 1 },
  { id: 'chrome', n: 'Chrome', b: 2, v: 8, lvl: 5 }, { id: 'gold', n: 'Gold', b: 3, v: 12, lvl: 7 }, { id: 'platinum', n: 'Platinum', b: 4, v: 20, lvl: 9 },
  { id: 'neon', n: 'Neon', b: 5, v: 30, lvl: 11 }, { id: 'diamond', n: 'Diamond', b: 6, v: 45, lvl: 13 }, { id: 'static', n: 'Static', b: 8, v: 70, lvl: 16 },
];
const MAT = Object.fromEntries(MATERIALS.map(m => [m.id, m]));
const WEAPONS = {
  dagger: { n: 'Dagger', sk: 'shortblade', d: [2, 6], w: .5, v: 20, sp: 1.4 }, shortsword: { n: 'Shortsword', sk: 'shortblade', d: [2, 9], w: 1.5, v: 40, sp: 1.25 },
  longsword: { n: 'Longsword', sk: 'longblade', d: [2, 14], w: 3, v: 90, sp: 1 }, broadsword: { n: 'Broadsword', sk: 'longblade', d: [3, 13], w: 3.5, v: 80, sp: 1 },
  claymore: { n: 'Claymore', sk: 'longblade', d: [3, 20], w: 6, v: 160, sp: .8, h2: 1 },
  axe: { n: 'Hand Axe', sk: 'axe', d: [2, 12], w: 3, v: 60, sp: 1 }, waraxe: { n: 'War Axe', sk: 'axe', d: [3, 18], w: 7, v: 140, sp: .8, h2: 1 },
  mace: { n: 'Mace', sk: 'blunt', d: [2, 12], w: 4, v: 70, sp: .95 }, flail: { n: 'Flail', sk: 'blunt', d: [3, 14], w: 5, v: 90, sp: .9 },
  boompole: { n: 'Boom Pole', sk: 'blunt', d: [2, 10], w: 3, v: 40, sp: 1.05, h2: 1 }, warhammer: { n: 'Warhammer', sk: 'blunt', d: [4, 18], w: 8, v: 150, sp: .75, h2: 1 },
  shortbow: { n: 'Short Bow', sk: 'archery', d: [2, 10], w: 1, v: 70, sp: 1, bow: 1, h2: 1 }, longbow: { n: 'Long Bow', sk: 'archery', d: [3, 15], w: 2, v: 130, sp: .85, bow: 1, h2: 1 },
};
const ARMOR = { // slot ac by kind; plate uses the material bonus fully, chain half, leather none
  helm: { n: 'Helm', slot: 'head', w: 2 }, cuirass: { n: 'Cuirass', slot: 'chest', w: 8 }, gauntlets: { n: 'Gauntlets', slot: 'hands', w: 1.5 },
  greaves: { n: 'Greaves', slot: 'legs', w: 4 }, boots: { n: 'Boots', slot: 'feet', w: 2 }, shield: { n: 'Shield', slot: 'shield', w: 5 },
};
const ARMOR_KIND = { leather: { n: 'Leather', ac: 1, wm: .5, vm: .5 }, chain: { n: 'Chain', ac: 3, wm: .8, vm: 1 }, plate: { n: 'Plate', ac: 5, wm: 1.1, vm: 1.6 } };
const SLOTS = ['head', 'chest', 'hands', 'legs', 'feet', 'shield', 'weapon', 'ring', 'amulet'];
const MISC = {
  potion_heal: { n: 'Potion of Healing', w: .2, v: 40, use: { heal: 40 }, stack: 1 }, potion_magicka: { n: 'Potion of Magicka', w: .2, v: 50, use: { mp: 40 }, stack: 1 },
  potion_fat: { n: 'Potion of Stamina', w: .2, v: 25, use: { fat: 60 }, stack: 1 }, potion_cure: { n: 'Potion of Cure Disease', w: .2, v: 60, use: { cure: 1 }, stack: 1 },
  arrows: { n: 'Arrows', w: .02, v: 1, stack: 1 }, torch: { n: 'Torch', w: .5, v: 3, light: 1 }, ration: { n: 'Trail Ration', w: .3, v: 4, use: { fat: 20 }, stack: 1 },
  gem_garnet: { n: 'Garnet', w: .05, v: 60, stack: 1 }, gem_jade: { n: 'Jade', w: .05, v: 110, stack: 1 }, gem_ruby: { n: 'Ruby', w: .05, v: 250, stack: 1 },
  gem_turq: { n: 'Turquoise', w: .05, v: 90, stack: 1 }, gold_record: { n: 'Gold Record', w: .5, v: 180 }, headshot: { n: 'Signed Headshot', w: .05, v: 3, stack: 1 },
  smoke: { n: 'Desert Smoke', w: .02, v: 15, use: { fat: 30, smoke: 1 }, stack: 1 },
  horse: { n: 'Deed: Horse', w: 0, v: 1200, deed: 'horse' }, cart: { n: 'Deed: Wagon', w: 0, v: 600, deed: 'cart' },
  potion_str: { n: 'Elixir of Strength', w: .2, v: 70, use: { str: 10 }, stack: 1 }, potion_invis: { n: 'Potion of Invisibility', w: .2, v: 90, use: { invis: 30 }, stack: 1 },
  // gathered off the land (life.js HERBS) and taken from kills (TROPHY): alchemy, enchanting and smithing stock
  herb_sage: { n: 'Sagebrush Leaves', w: .05, v: 3, stack: 1 }, herb_juniper: { n: 'Juniper Berries', w: .05, v: 4, stack: 1 }, herb_pinyon: { n: 'Pinyon Nuts', w: .05, v: 5, stack: 1 },
  herb_pear: { n: 'Prickly Pear', w: .1, v: 4, stack: 1 }, herb_tule: { n: 'Tule Root', w: .1, v: 3, stack: 1 }, herb_cap: { n: 'Desert Cap', w: .05, v: 6, stack: 1 },
  tr_antler: { n: 'Jackalope Antler', w: .2, v: 12, stack: 1 }, tr_pelt: { n: 'Coyote Pelt', w: 1, v: 20, stack: 1 }, tr_venom: { n: 'Spider Venom', w: .1, v: 18, stack: 1 },
  tr_wing: { n: 'Static Bat Wing', w: .1, v: 10, stack: 1 }, tr_saguaro: { n: 'Saguaro Heart', w: .5, v: 15, stack: 1 }, tr_bone: { n: 'Bone Dust', w: .1, v: 8, stack: 1 },
  tr_ecto: { n: 'Ectoplasm', w: .1, v: 30, stack: 1 }, tr_static: { n: 'Static Residue', w: .1, v: 60, stack: 1 }, tr_core: { n: 'Golem Core', w: 2, v: 45, stack: 1 },
  tr_porcelain: { n: 'Porcelain Shard', w: .2, v: 25, stack: 1 }, tr_horn: { n: 'Imp Horn', w: .2, v: 15, stack: 1 }, scrap: { n: 'Scrap Metal', w: 1, v: 6, stack: 1 },
};
// flora you can pick (render/world flora kind -> herb), what a kill leaves behind, and what the benches make
const HERBS = { sage: 'herb_sage', juniper: 'herb_juniper', pinyon: 'herb_pinyon', cactus: 'herb_pear', reed: 'herb_tule', mushroom: 'herb_cap' };
const TROPHY = { rat: 'tr_antler', coyote: 'tr_pelt', spider: 'tr_venom', bat: 'tr_wing', saguaro: 'tr_saguaro', skeleton: 'tr_bone', zombie: 'tr_bone', ghost: 'tr_ecto', wraith: 'tr_static',
  golem: 'tr_core', husk: 'tr_porcelain', imp: 'tr_horn', thug: 'scrap', rogue: 'scrap', hackmage: 'scrap', exec: 'scrap', guard: 'scrap', sponsor: 'scrap' };
const ALCHEMY = [
  { out: 'potion_heal', need: { herb_sage: 2, herb_pear: 1 } }, { out: 'potion_magicka', need: { herb_cap: 2, herb_juniper: 1 } },
  { out: 'potion_fat', need: { herb_pinyon: 2, herb_tule: 1 } }, { out: 'potion_cure', need: { tr_bone: 1, herb_sage: 1, herb_tule: 1 } },
  { out: 'potion_str', need: { tr_antler: 1, tr_saguaro: 1 } }, { out: 'potion_invis', need: { tr_ecto: 1, herb_cap: 1 } },
  { out: 'smoke', n: 3, need: { herb_sage: 1, herb_cap: 1 } },
];
// two of a trophy put its enchantment on a plain weapon, armour piece or jewel
const INSCRIBE = { tr_antler: 'fort_spd', tr_pelt: 'fort_agi', tr_venom: 'dmg', tr_wing: 'fort_luk', tr_saguaro: 'regen', tr_bone: 'res_frost', tr_ecto: 'light',
  tr_static: 'res_shock', tr_core: 'fort_str', tr_porcelain: 'fort_int', tr_horn: 'res_fire' };
const JEWELRY = { ring: { n: 'Ring', slot: 'ring', w: .05, v: 60 }, amulet: { n: 'Amulet', slot: 'amulet', w: .1, v: 80 } };
// flavour text for the inventory's description panel (ui.js itemDesc), by item id
const ITEM_DESC = {
  // weapons
  dagger: 'Short, quick and easy to hide. Every prospector carries one for the rope, and most of them for the other thing.',
  shortsword: 'A cavalry blade cut down for close work. Quick in a doorway.',
  longsword: 'The knight\'s sword. Somebody in every town claims theirs came west on a wagon.',
  broadsword: 'A heavy, wide blade that chops more than it thrusts.',
  claymore: 'A two-handed greatsword taller than a ten-year-old. It wins arguments from across a saloon.',
  axe: 'A camp hatchet that\'s been asked to do more than kindling.',
  waraxe: 'A double-bitted war axe on a long haft. Slow to swing, slower to forget.',
  mace: 'A flanged iron head on a wooden handle. Armor does not help much.',
  flail: 'A spiked ball on a short chain. Hard to block and hard to aim.',
  boompole: 'A film-crew boom pole with the microphone still taped to the end. The Studio Guild swears by it.',
  warhammer: 'A square-headed hammer on a long haft. Built for denting plate, and the people inside it.',
  shortbow: 'A short recurve bow. Easy to draw on horseback.',
  longbow: 'A tall bow of mountain yew. Hits hard at long range, if your arms are up to it.',
  // armor
  helm: 'Keeps your head on and the sun off.', cuirass: 'Covers chest and back. The heaviest piece and the most important one.',
  gauntlets: 'Armored gloves. You can still count change in them, slowly.', greaves: 'Leg armor. You will hear yourself coming.',
  boots: 'Armored boots for desert stone and dungeon floors.', shield: 'Strapped to the off arm. Takes the blow so you don\'t have to.',
  // jewelry
  ring: 'A plain band, until somebody puts a spell in it.', amulet: 'Worn on a chain at the throat. The Basin\'s enchanters like the room to work.',
  // potions and supplies
  potion_heal: 'Red and thick, and it tastes of cinnamon and pennies. Closes cuts while you watch.',
  potion_magicka: 'Blue and fizzing. It refills the part of you that spells come out of.',
  potion_fat: 'A bitter green tonic. It puts the spring back in your legs.',
  potion_cure: 'A temple-blessed draught that breaks a fever and whatever brought it.',
  potion_str: 'A cloudy elixir. For a couple of minutes you could lift a stagecoach.',
  potion_invis: 'It tastes of nothing at all, and for a while that is what you look like too.',
  arrows: 'Fletched shafts for a bow. You can pick some back up after a fight.',
  torch: 'Pitch-soaked rags on a stick. Lights a dungeon for about ten minutes.',
  ration: 'Jerky, hardtack and a dried apple wrapped in wax paper. It keeps you on your feet.',
  smoke: 'A hand-rolled cigarette from a stranger on US-95. It makes the Basin breathe, and it gets stranger every time.',
  // valuables
  gem_garnet: 'A dark red garnet. Any jeweler or pawnbroker will buy it.', gem_jade: 'A cool green stone, polished smooth.',
  gem_ruby: 'A ruby the color of a casino carpet. Worth a good deal.', gem_turq: 'Sky-blue Nevada turquoise, webbed with brown.',
  gold_record: 'A framed gold record for a song nobody remembers. The frame is worth more than the song.',
  headshot: 'A glossy signed photo of a lounge act. The signature might even be real.',
  horse: 'Proof that you own a horse. Overland travel is faster.',
  cart: 'Proof that you own a wagon. Outdoors, or at a dungeon entrance, the inventory has a WAGON section: load up to 750 kg into it and carry none of the weight.',
  // gathered and trophies
  herb_sage: 'Silver-grey sagebrush leaves. Alchemy stock.', herb_juniper: 'Dusty blue juniper berries. Alchemy stock.',
  herb_pinyon: 'Rich pinyon pine nuts. Alchemy stock, and a fair snack.', herb_pear: 'A prickly pear fruit, spines mostly removed. Alchemy stock.',
  herb_tule: 'A starchy lakeshore tule root. Alchemy stock.', herb_cap: 'A pale desert mushroom that shouldn\'t grow out here. Alchemy stock.',
  tr_antler: 'An antler off a jackalope, so they are real after all. Enchanters want them.', tr_pelt: 'A coyote pelt, still grinning slightly.',
  tr_venom: 'A vial of spider venom. Handle with gloves.', tr_wing: 'A bat wing that crackles with static when you touch it.',
  tr_saguaro: 'The wet green heart of a walking cactus.', tr_bone: 'Fine dust ground from old bones. Necromancers and alchemists buy it.',
  tr_ecto: 'Ectoplasm in a stoppered jar. It hums at the frequency of an empty channel.', tr_static: 'TV static you can hold. Worth a lot to the Studio Guild.',
  tr_core: 'The glowing core of a speaker golem. Still warm.', tr_porcelain: 'A shard off a porcelain companion. There is a painted eyelash on it.',
  tr_horn: 'A small curled imp horn.', scrap: 'Twisted scrap metal. A smith can make something of it.',
};
const ENCHANTS = [ // magic items: passive while worn/held
  { id: 'fort_str', n: 'of Strength', a: 'str', mag: 10 }, { id: 'fort_agi', n: 'of the Cat', a: 'agi', mag: 10 }, { id: 'fort_int', n: 'of Insight', a: 'int', mag: 10 },
  { id: 'fort_end', n: 'of Stamina', a: 'end', mag: 10 }, { id: 'fort_spd', n: 'of Haste', a: 'spd', mag: 10 }, { id: 'fort_luk', n: 'of Fortune', a: 'luk', mag: 10 },
  { id: 'regen', n: 'of Mending', regen: 1 }, { id: 'res_fire', n: 'of the Salamander', res: 'fire' }, { id: 'res_frost', n: 'of the North', res: 'frost' },
  { id: 'res_shock', n: 'of Grounding', res: 'shock' }, { id: 'light', n: 'of Light', light: 1 }, { id: 'dmg', n: 'of Wounding', dmg: 4 },
];

// ---------- monsters ----------
// spr: sprite painter id (art.js). need: material id required to hurt. rng: ranged spell element. und: undead. hum: armed human (drops gear)
const MONSTERS = {
  rat: { n: 'Jackalope', lvl: 1, hp: [6, 12], ac: 0, dmg: [1, 3], hit: 35, spd: 3.4, h: .6, dis: .08, spr: 'rat' },
  bat: { n: 'Static Bat', lvl: 1, hp: [4, 9], ac: 1, dmg: [1, 4], hit: 40, spd: 4.6, h: .8, fly: 1, spr: 'bat' },
  spider: { n: 'Sage Spider', lvl: 2, hp: [12, 20], ac: 1, dmg: [2, 6], hit: 45, spd: 3.2, h: .8, para: .1, spr: 'spider' },
  imp: { n: 'Chat Imp', lvl: 3, hp: [10, 18], ac: 2, dmg: [1, 4], hit: 45, spd: 3.6, h: 1, fly: 1, rng: 'shock', rdmg: [3, 8], spr: 'imp' },
  skeleton: { n: 'Rerun Skeleton', lvl: 3, hp: [18, 28], ac: 2, dmg: [2, 8], hit: 50, spd: 2.6, h: 1.8, und: 1, spr: 'skeleton' },
  thug: { n: 'White Suit', lvl: 3, hp: [20, 30], ac: 3, dmg: [2, 9], hit: 50, spd: 3, h: 1.8, hum: 1, spr: 'whitesuit' },
  zombie: { n: 'Laugh Track', lvl: 4, hp: [30, 44], ac: 1, dmg: [3, 10], hit: 50, spd: 1.8, h: 1.8, und: 1, dis: .1, spr: 'zombie' },
  hackmage: { n: 'Hack Mage', lvl: 5, hp: [22, 32], ac: 2, dmg: [2, 6], hit: 45, spd: 2.8, h: 1.8, hum: 1, rng: 'fire', rdmg: [6, 14], spr: 'hackmage' },
  ghost: { n: 'Dead Air', lvl: 6, hp: [24, 36], ac: 4, dmg: [4, 10], hit: 55, spd: 2.6, h: 1.9, fly: 1, und: 1, need: 'silver', spr: 'deadair' },
  husk: { n: 'Lindoid Husk', lvl: 6, hp: [40, 55], ac: 5, dmg: [4, 11], hit: 55, spd: 2.6, h: 1.8, spr: 'husk' },
  rogue: { n: 'Spade Soldier', lvl: 7, hp: [45, 60], ac: 6, dmg: [5, 14], hit: 60, spd: 3, h: 1.9, hum: 1, spr: 'bouncer' },
  golem: { n: 'Boom Golem', lvl: 9, hp: [70, 90], ac: 6, dmg: [6, 16], hit: 60, spd: 2, h: 2.6, spr: 'golem' },
  focus: { n: 'Focus Group', lvl: 11, hp: [60, 80], ac: 5, dmg: [5, 12], hit: 60, spd: 2.4, h: 2, rng: 'shock', rdmg: [10, 20], spr: 'focus' },
  wraith: { n: 'Static Wraith', lvl: 12, hp: [60, 80], ac: 7, dmg: [8, 18], hit: 65, spd: 3.2, h: 2.1, fly: 1, und: 1, need: 'silver', rng: 'frost', rdmg: [8, 16], spr: 'wraith' },
  sponsor: { n: 'Sponsor', lvl: 14, hp: [100, 130], ac: 8, dmg: [10, 24], hit: 70, spd: 3, h: 2.6, rng: 'fire', rdmg: [14, 26], spr: 'sponsor' },
  exec: { n: 'Network Executive', lvl: 16, hp: [140, 180], ac: 9, dmg: [12, 28], hit: 75, spd: 3, h: 2.2, hum: 1, rng: 'magic', rdmg: [16, 30], spr: 'exec' },
  coyote: { n: 'Grinning Coyote', lvl: 4, hp: [20, 30], ac: 3, dmg: [3, 9], hit: 55, spd: 4, h: 1.1, fade: 1, spr: 'rat' },
  saguaro: { n: 'Saguaro Walker', lvl: 5, hp: [40, 56], ac: 5, dmg: [4, 10], hit: 50, spd: 1.6, h: 2.5, spr: 'golem' },
  guard: { n: 'Heart Guard', lvl: 10, hp: [70, 90], ac: 7, dmg: [6, 16], hit: 70, spd: 3.4, h: 1.9, hum: 1, spr: 'guard' },
};
const THEMES = {
  cave: { n: 'Cave', mon: ['rat', 'bat', 'spider', 'imp', 'golem', 'wraith'], wall: 'rock', floor: 'dirt', ceil: 'rock', light: 0xffb070, deco: ['rock', 'bones', 'mushroom', 'mushroom', 'clock', 'door'] },
  mine: { n: 'Mine', mon: ['rat', 'spider', 'thug', 'golem', 'rogue', 'sponsor'], wall: 'minewall', floor: 'dirt', ceil: 'beams', light: 0xffc080, deco: ['crate', 'barrel', 'cart', 'rock', 'slot', 'card'] },
  crypt: { n: 'Crypt', mon: ['rat', 'skeleton', 'zombie', 'ghost', 'wraith', 'exec'], wall: 'cryptwall', floor: 'flag', ceil: 'cryptwall', light: 0x9fc0ff, deco: ['bones', 'coffin', 'urn', 'clock', 'stairs'] },
  keep: { n: 'Keep', mon: ['rat', 'thug', 'hackmage', 'rogue', 'sponsor', 'exec'], wall: 'brick', floor: 'flag', ceil: 'wood', light: 0xffa860, deco: ['barrel', 'crate', 'banner', 'table', 'chess', 'teacup'] },
  lab: { n: 'Facility', mon: ['thug', 'hackmage', 'husk', 'focus', 'golem', 'exec'], wall: 'labwall', floor: 'labfloor', ceil: 'labceil', light: 0xd0fff0, deco: ['console', 'tank', 'crate', 'card', 'door'] },
  studio: { n: 'Studio', mon: ['imp', 'zombie', 'ghost', 'focus', 'wraith', 'sponsor'], wall: 'studiowall', floor: 'carpet', ceil: 'rig', light: 0xff70d0, deco: ['camera', 'light', 'chair', 'teacup', 'flamingo'] },
};

// ---------- spells ----------
// cost math lives in game.js; s = school skill. tg: which targets make sense
const EFFECTS = {
  fire: { n: 'Damage: Fire', s: 'destruction', el: 'fire', dmg: 1, base: 6, k: 1.1, hostile: 1 },
  frost: { n: 'Damage: Frost', s: 'destruction', el: 'frost', dmg: 1, base: 6, k: 1.1, hostile: 1 },
  shock: { n: 'Damage: Shock', s: 'destruction', el: 'shock', dmg: 1, base: 6, k: 1.1, hostile: 1 },
  magic: { n: 'Damage: Magic', s: 'destruction', el: 'magic', dmg: 1, base: 8, k: 1.3, hostile: 1 },
  heal: { n: 'Heal', s: 'restoration', base: 5, k: .8 },
  balm: { n: 'Restore Fatigue', s: 'restoration', base: 3, k: .3 },
  cure: { n: 'Cure Disease', s: 'restoration', base: 20, k: 0, nomag: 1 },
  fortify: { n: 'Fortify Strength', s: 'restoration', base: 10, k: .9, dur: 1 },
  shield: { n: 'Shield', s: 'alteration', base: 8, k: .6, dur: 1 },
  paralyze: { n: 'Paralyze', s: 'alteration', base: 25, k: 0, dur: 1, hostile: 1, nomag: 1 },
  jump: { n: 'Jumping', s: 'alteration', base: 6, k: .3, dur: 1 },
  light: { n: 'Light', s: 'illusion', base: 4, k: 0, dur: 1, nomag: 1 },
  invis: { n: 'Invisibility', s: 'illusion', base: 30, k: 0, dur: 1, nomag: 1 },
  open: { n: 'Open', s: 'mysticism', base: 10, k: .4 },
  mark: { n: 'Mark', s: 'mysticism', base: 15, k: 0, nomag: 1 },
  recall: { n: 'Recall', s: 'mysticism', base: 40, k: 0, nomag: 1 },
  locate: { n: 'Locate Objective', s: 'mysticism', base: 20, k: 0, nomag: 1 },
};
const TARGETS = { self: { n: 'Caster', m: 1 }, touch: { n: 'Touch', m: 1 }, target: { n: 'Target at Range', m: 1.5 }, around: { n: 'Area Around Caster', m: 2 }, area: { n: 'Area at Range', m: 2.5 } };
const SPELLS = [ // sold by the Studio Guild; also the starting picks
  { id: 'spark', n: 'Spark', tg: 'target', el: 'shock', fx: [{ e: 'shock', mag: [4, 10] }] },
  { id: 'fireball', n: 'Fireball', tg: 'area', el: 'fire', fx: [{ e: 'fire', mag: [10, 24] }] },
  { id: 'frostbite', n: 'Frostbite', tg: 'touch', el: 'frost', fx: [{ e: 'frost', mag: [8, 18] }] },
  { id: 'heal', n: 'Heal', tg: 'self', fx: [{ e: 'heal', mag: [10, 28] }] },
  { id: 'balm', n: 'Second Wind', tg: 'self', fx: [{ e: 'balm', mag: [30, 60] }] },
  { id: 'cure', n: 'Cure Static Fever', tg: 'self', fx: [{ e: 'cure' }] },
  { id: 'light', n: 'Key Light', tg: 'self', fx: [{ e: 'light', dur: 120 }] },
  { id: 'open', n: 'Open', tg: 'touch', fx: [{ e: 'open', mag: [20, 40] }] },
  { id: 'shield', n: 'Shield', tg: 'self', fx: [{ e: 'shield', mag: [15, 25], dur: 60 }] },
  { id: 'invis', n: 'Off Camera', tg: 'self', fx: [{ e: 'invis', dur: 30 }] },
  { id: 'paralyze', n: 'Freeze Frame', tg: 'touch', el: 'magic', fx: [{ e: 'paralyze', dur: 6 }] },
  { id: 'mark', n: 'Mark', tg: 'self', fx: [{ e: 'mark' }] },
  { id: 'recall', n: 'Recall', tg: 'self', fx: [{ e: 'recall' }] },
  { id: 'locate', n: 'Locate Objective', tg: 'self', fx: [{ e: 'locate' }] },
  { id: 'fortify', n: 'Grip Strength', tg: 'self', fx: [{ e: 'fortify', mag: [10, 10], dur: 60 }] },
  { id: 'jump', n: 'Big Air', tg: 'self', fx: [{ e: 'jump', mag: [10, 20], dur: 30 }] },
  { id: 'dead_air', n: 'Dead Air', tg: 'target', el: 'magic', fx: [{ e: 'magic', mag: [15, 30] }] },
];

// ---------- buildings ----------
const BUILDINGS = {
  tavern: { n: 'Tavern', sign: 'mug', open: [0, 24], names: ['The Silver Dollar', 'The Lucky Horseshoe', 'The Mad Tea Lounge', 'The Dusty Mic', 'The Last Call', 'The Rerun Room', 'The Laugh Track', 'The Canned Applause', 'The Off Air', 'The Green Room', 'The Sagebrush Arms', 'The Dead Spot', 'The Long Commercial'] },
  general: { n: 'General Store', sign: 'bag', open: [6, 20], names: ['{S} Dry Goods', '{S} General', 'Everything Store', '{S} Provisions', 'Craft Services'] },
  armorer: { n: 'Armorer', sign: 'shield', open: [7, 19], names: ['{S} Plate & Chain', 'The Dented Helm', '{S} Armory', 'Wardrobe Department'] },
  weapons: { n: 'Weaponsmith', sign: 'sword', open: [7, 19], names: ['{S} Blades', 'The Sharp Edge', '{S} Smithy', 'Props Department'] },
  alchemist: { n: 'Alchemist', sign: 'flask', open: [8, 18], names: ['{S} Tinctures', 'The Bubbling Flask', 'Remedies of {S}', 'Makeup & Effects'] },
  bank: { n: 'Bank', sign: 'coin', open: [8, 15], names: ['Bank of {T}', '{T} Savings & Loan', 'First Basin Bank'] },
  temple: { n: 'Temple of Continuity', sign: 'eye', open: [0, 24], names: ['Temple of Continuity'] },
  studio: { n: 'Studio Guild', sign: 'star', open: [0, 24], names: ['Studio Guild Hall'] },
  bouncers: { n: "Bouncers' Union", sign: 'fist', open: [0, 24], names: ["Bouncers' Union Local {N}"] },
  nightshift: { n: 'Night Shift', sign: 'key', open: [18, 6], names: ['{S} All-Night Laundromat'] },
  palace: { n: 'Palace', sign: 'crown', open: [0, 24], names: ['Palace of {T}'] },
  diner: { n: 'Diner', sign: 'mug', open: [0, 24], names: ['The Never-Closes Diner'] },
  house: { n: 'Residence', sign: null, open: [6, 22], names: ['House of {S}'] },
};
const GUILDS = {
  studio: { n: 'Studio Guild', bld: 'studio', ranks: ['Intern', 'Runner', 'Assistant', 'Associate', 'Producer', 'Showrunner'], req: ['destruction', 'alteration', 'mysticism', 'restoration', 'illusion'], need: [0, 22, 30, 40, 50, 60],
    d: 'Broadcast sorcerers. Sell spells; members use the Spellmaker.' },
  bouncers: { n: "Bouncers' Union", bld: 'bouncers', ranks: ['Doorman', 'Bouncer', 'Head Bouncer', 'Security Chief', 'Enforcer', 'Union Boss'], req: ['longblade', 'blunt', 'axe', 'handtohand', 'archery', 'shortblade'], need: [0, 22, 30, 40, 50, 60],
    d: 'Fighters for hire. Members get repairs at cost and combat training.' },
  temple: { n: 'Temple of Continuity', bld: 'temple', ranks: ['Novice', 'Acolyte', 'Keeper', 'Archivist', 'Canon', 'High Continuity'], req: ['restoration', 'medical', 'etiquette', 'mysticism'], need: [0, 22, 30, 40, 50, 60],
    d: 'Keepers of what happened. Members are healed and cured free.' },
  nightshift: { n: 'Night Shift', bld: 'nightshift', ranks: ['Temp', 'Graveyard', 'Keyholder', 'Night Manager', 'District Manager', 'The Owner'], req: ['lockpicking', 'pickpocket', 'stealth', 'streetwise'], need: [0, 22, 30, 40, 50, 60],
    d: 'Thieves. They will fence anything, including things that were yours.' },
};

// ---------- the province ----------
// map is portrait like the state; x,y in 0..1, north at the top
const MAP_W = 72, MAP_H = 96, CELL = 256;
const REGIONS = [
  { id: 'jackpot', n: 'Jackpot', x: .66, y: .05, cl: 'sage', st: 'ranch', ruler: 'Baron JB Garfield', c: 'jb', title: 'Barony', town: { lay: 'strip', marks: ['catsign', 'pylon'], walls: null } },
  { id: 'winnemucca', n: 'Winnemucca', x: .38, y: .12, cl: 'playa', st: 'ranch', ruler: 'Duke HU-MAN', c: 'human', title: 'Duchy', town: { lay: 'main', marks: ['statue', 'windmill'], walls: 'palisade' } },
  { id: 'elko', n: 'Elko', x: .76, y: .18, cl: 'range', st: 'ranch', ruler: 'King Dyslexio', c: 'dyslexio', title: 'Kingdom', mq: 1, town: { lay: 'plaza', marks: ['monolith'], walls: 'stone' } },
  { id: 'pyramid', n: 'Pyramid', x: .14, y: .2, cl: 'lake', st: 'lodge', ruler: 'Count Bruce', c: 'bruce', title: 'County', town: { lay: 'shore', marks: ['pool', 'ramp'], walls: null } },
  { id: 'lovelock', n: 'Lovelock', x: .32, y: .27, cl: 'playa', st: 'mining', ruler: 'Boy-Baron Pee Kid', c: 'peekid', title: 'Barony', town: { lay: 'ring', marks: ['padlock'], walls: null } },
  { id: 'tahoe', n: 'Tahoe', x: .07, y: .36, cl: 'pine', st: 'lodge', ruler: 'Duke New Face', c: 'newface', title: 'Duchy', town: { lay: 'scatter', marks: ['gazebo', 'flagpole'], walls: null } },
  { id: 'austin', n: 'Austin', x: .45, y: .37, cl: 'range', st: 'mining', ruler: 'The Chat of Austin', c: 'chat', title: 'Commonwealth', town: { lay: 'cross', marks: ['screen'], walls: 'stone' } },
  { id: 'eureka', n: 'Eureka', x: .62, y: .36, cl: 'sage', st: 'mining', ruler: 'Count Tycoon X', c: 'tycoonx', title: 'County', town: { lay: 'main', marks: ['stack', 'headframe'], walls: 'stone' } },
  { id: 'ely', n: 'Ely', x: .86, y: .4, cl: 'pine', st: 'mining', ruler: 'The Pumpkin King, Margrave of Ely', c: 'pumpkin', title: 'March', town: { lay: 'plaza', marks: ['xmastree'], walls: 'palisade' } },
  { id: 'gabbs', n: 'Gabbs', x: .27, y: .46, cl: 'playa', st: 'mining', ruler: 'Inspector-Count Pee Boy', c: 'peeboy', title: 'County', town: { lay: 'cross', marks: ['clocktower'], walls: null } },
  { id: 'tonopah', n: 'Tonopah', x: .5, y: .54, cl: 'sage', st: 'mining', ruler: 'Chamberlain Backup Face (Regent)', c: 'backupface', title: 'Regency', mq: 1, town: { lay: 'main', marks: ['headframe', 'tank'], walls: 'stone' } },
  { id: 'caliente', n: 'Caliente', x: .86, y: .6, cl: 'sage', st: 'alien', ruler: 'Duke Roscoe Nine-Planets', c: 'roscoe', title: 'Duchy', town: { lay: 'ring', marks: ['saucer', 'dish'], walls: null } },
  { id: 'goldfield', n: 'Goldfield', x: .5, y: .66, cl: 'playa', st: 'mining', ruler: 'Baron Mr. White', c: 'white', title: 'Barony', town: { lay: 'cross', marks: ['obelisk'], walls: 'stone' } },
  { id: 'rhyolite', n: 'Rhyolite', x: .46, y: .77, cl: 'red', st: 'ghost', ruler: 'nobody (abandoned)', title: 'Wastes', mq: 1, town: { lay: 'main', marks: ['well'], walls: null } },
  { id: 'charleston', n: 'Charleston', x: .6, y: .8, cl: 'pine', st: 'lodge', ruler: 'Pilot X, Masked Warden', c: 'pilotx', title: 'Spire', mq: 1, town: { lay: 'plaza', marks: ['spire'], walls: 'stone' } },
  { id: 'vegas', n: 'Vegas', x: .76, y: .85, cl: 'red', st: 'vegas', ruler: 'Queen Linda', c: 'linda', title: 'Kingdom', mq: 1, town: { lay: 'strip', marks: ['fountain', 'pylon'], walls: 'stone' } },
  { id: 'searchlight', n: 'Searchlight', x: .72, y: .95, cl: 'red', st: 'vegas', ruler: 'Countess Linda Lite', c: 'lindalite', title: 'County', town: { lay: 'cross', marks: ['searchlight', 'fountain'], walls: null } },
];
const CLIMATE = { // ground texture (spr/g_*), tint, flora (weighted by repeats), sky + fog. A desert seen through smoke.
  sage: { n: 'High Desert', gt: 'g_sage', g: [0xd8c8a0, 0xb0a888], flora: ['sage', 'sage', 'sage', 'juniper', 'rock', 'rockface', 'signpost', 'card', 'clock'], sky: 0x8ab4e8, fog: 0xe0c8b8 },
  playa: { n: 'Playa', gt: 'g_playa', g: [0xf0e8e0, 0xc8b8a0], flora: ['rock', 'bones', 'sage', 'card', 'door', 'chess', 'teacup', 'stairs', 'car'], sky: 0x9cc8f0, fog: 0xf0e0e8 },
  red: { n: 'Red Rock', gt: 'g_red', g: [0xe8a878, 0xb87050], flora: ['joshua', 'joshua', 'cactus', 'rock', 'rockface', 'slot', 'flamingo', 'neoncactus', 'car'], sky: 0x80a8e8, fog: 0xf0b898 },
  range: { n: 'Mountain Range', gt: 'g_sage', g: [0xc8b898, 0x989080], flora: ['juniper', 'pinyon', 'pinyon', 'rock', 'sage', 'stairs', 'mushroom', 'clock'], sky: 0x7aa8e0, fog: 0xc8c0d8 },
  pine: { n: 'Pine Forest', gt: 'g_pine', g: [0xb8b0a0, 0x908878], flora: ['pine', 'pine', 'pine', 'pinyon', 'rock', 'mushroom', 'mushroom', 'door'], sky: 0x78a0d8, fog: 0xb8c0d0 },
  lake: { n: 'Lakeshore', gt: 'g_shore', g: [0xe0d8c8, 0xb8b098], flora: ['reed', 'reed', 'tufa', 'tufa', 'sage', 'cottonwood', 'rock', 'teacup', 'mushroom'], sky: 0x88b8f0, fog: 0xd8d0e8 },
};
const NAMES = {
  first: ['Dale', 'Rhonda', 'Wade', 'Merle', 'Tammy', 'Earl', 'Darla', 'Clint', 'Opal', 'Hank', 'Lorna', 'Buck', 'Verna', 'Luther', 'Glenda', 'Royce', 'Faye', 'Delbert', 'Inez', 'Cody', 'Juniper', 'Sage', 'Rusty', 'Pearl', 'Otis', 'Mabel', 'Virgil', 'Twyla', 'Amos', 'Lupe', 'Wendell', 'Coral', 'Ignacio', 'Bonnie', 'Thaddeus', 'Ruth', 'Ansel', 'Dot', 'Ferris', 'Winona'],
  last: ['Hollister', 'Pratt', 'Dunmore', 'Quill', 'Varga', 'Sorensen', 'Cobb', 'Mendez', 'Lusk', 'Ashby', 'Thorne', 'Kincaid', 'Pell', 'Holt', 'Morrow', 'Vane', 'Quist', 'Barlow', 'Echols', 'Fenn', 'Garrity', 'Haskins', 'Ibarra', 'Jessup', 'Keel', 'Lowry', 'Mapes', 'Nunn', 'Oakes', 'Petty', 'Rook', 'Spratt', 'Tull', 'Upham', 'Voss', 'Wilder', 'Yates'],
  pre: ['Jackrabbit', 'Tumbleweed', 'Rabbit Hole', 'Teacup', 'Looking Glass', 'Silver', 'Gold', 'Copper', 'Sage', 'Dust', 'Salt', 'Rattle', 'Coyote', 'Juniper', 'Pinyon', 'Raven', 'Shadow', 'Lonesome', 'Bitter', 'Cinder', 'Tin', 'Quartz', 'Ruby', 'Echo', 'Static', 'Signal', 'Antenna', 'Neon', 'Mica', 'Borax', 'Tumble', 'Mule', 'Hollow', 'Brass', 'Granite', 'Iron', 'Lantern', 'Rerun', 'Broadcast', 'Ghost', 'Wild Horse'],
  suf: [' Wells', ' Springs', ' Gulch', ' Flat', ' Butte', ' Ridge', ' Hollow', ' Crossing', ' Creek', ' Mesa', ' Wash', ' Canyon', ' Junction', ' Rest', ' Bluff', ' Peak', ' Station', 'ville', 'ton', ' City'],
  dun: ['{P} Mine', 'Old Facility {N}', 'Crypt of {L}', '{P} Caverns', 'Ruins of {P} Keep', 'Abandoned Studio {A}', "{L}'s Den", '{P} Tunnels', 'Tomb of {F} {L}', 'Fort {L}', 'The {P} Sink', 'Sector {N} Annex'],
};
const MONTHS = ['Firstcast', 'Rerun', 'Sweeps', 'Upfront', 'Pilot', 'Midseason', 'Hiatus', 'Summer Repeat', 'Premiere', 'Fall Lineup', 'Ratings', 'Finale'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const BOOKS = {
  book_basin: { n: 'A Short History of the Basin', t: 'Before the Empire, the Basin was a sea. Then it was a desert. Then the Broadcast came and it became a desert that was watched. The seventeen realms of the Basin answer, in theory, to Empress Yoko. In practice they answer to whoever is standing in the room.' },
  book_ghost: { n: 'The Court Magician of Tonopah', t: 'He was a lounge performer before he was a court magician, and a court magician before he was a ghost. He did the real thing. Coins, doves, the sawing of a volunteer in half, the crossing of realities. At the First Broadcast he stood in the bridge position and was taken into the working. Since then the late shows in Tonopah have been interrupted by a man in a sheet who insists the show must go on.' },
  book_face: { n: 'On the Engine Below Rhyolite', t: 'Every child in the Basin knows the Engine is a face. A great face of light, asleep under Rhyolite, that once saw what everything could become and built it before asking who should hold the controls. The Mic of Rhyolite is said to wake it. Every crown in the Basin wants the Mic. None of them has asked the Face.' },
  book_linda: { n: 'Her Majesty Regrets Nothing', t: 'Queen Linda of Vegas built the Mall of the Future with her own hands and a great many contracts. The Mall is outside ordinary time; the gift shop is outside ordinary pricing. She would like it noted that she had the idea first, and that anyone who says otherwise owes her money.' },
  book_dys: { n: 'The Arrangement (Abridged)', t: 'A treatise by His Majesty Dyslexio of Elko. "The HOMO BASIC reads a word once, in one order, and believes he has read it. We see every version at once. We are not broken. We are early." It runs to nine hundred pages. The abridgement is eight hundred and ninety.' },
  book_pilot: { n: 'No Spoilers: A Guide to the Spire', t: 'The Masked Warden of Charleston, called Pilot X, answers every question about the future with "no spoilers". Visitors find this infuriating. Visitors who listened closely found that he had, in fact, told them everything.' },
  book_cat: { n: 'Why Mondays (A Cattish Complaint)', t: 'It is not that we are weaker on Mondays. It is that Monday is stronger. Science has not looked into this because science, too, does not want to get up.' },
  book_carl: { n: 'Field Guide to Normal Humans', t: 'Normal Humans are green, have large heads, and see well in the dark. They say they are from around here. If one asks you to deny knowing him when the men in white suits arrive, it is polite to do so.' },
};
