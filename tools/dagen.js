// DEAD AIR art through Codex's built-in image tool: first-person weapons + billboard sprites -> deadair/src/<name>.png
// usage: node tools/dagen.js [only=a,b] [jobs=4] [list=1] [redo=1]      then: python -I tools/dapack.py
// Same mechanics as gothic/bake/gen.js: codex can't write the repo, so the PNG is copied out of ~/.codex/generated_images/<session>/.
const { spawn, spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'deadair', 'src'), GEN = path.join(os.homedir(), '.codex', 'generated_images');
const args = Object.fromEntries(process.argv.slice(2).map(s => s.split('=')));
const only = args.only ? args.only.split(',') : null, JOBS = +(args.jobs || 4);
const CODEX = path.join(process.env.APPDATA || '', 'npm', 'node_modules', '@openai', 'codex', 'bin', 'codex.js');

const KEYS = { green: ['#00FF00', [0, 255, 0]], magenta: ['#FF00FF', [255, 0, 255]], blue: ['#0000FF', [0, 0, 255]] };
const LOOK = 'Sprite art for a 1996 MS-DOS first-person fantasy RPG set in a desert frontier kingdom: hand-painted, slightly gritty, semi-realistic 90s PC game sprite look, muted earthy palette with a few strong accents, crisp readable silhouette, no outline glow';
const BG = k => `No text, no labels, no frame numbers, no border, no ground, no cast shadow. Background: one flat solid pure ${k} ${KEYS[k][0]} everywhere around the figure.`;
// a 4-frame strip, front view, the game shows it as a billboard that always faces the player
const STRIP = (d, act, k = 'green') => `${LOOK}. A horizontal sprite strip of exactly 4 animation frames of the SAME character in one row, left to right, evenly spaced with wide clear gaps, identical scale in every frame, feet on the same ground line, every frame seen from the FRONT facing the viewer, full body head to feet. Frames: 1 standing idle, feet together. 2 walking toward the viewer: the leg on the LEFT SIDE OF THE PICTURE steps forward toward the viewer (that boot is lower in the frame and bigger), the leg on the RIGHT SIDE OF THE PICTURE trails behind (that boot is higher, smaller, heel lifted). 3 the legs of frame 2 mirrored: now the leg on the RIGHT SIDE OF THE PICTURE steps forward (lower, bigger boot) and the left-side leg trails. The forward boot MUST switch sides between frames 2 and 3, they are not the same pose; long robes, skirts and capes swing open so the forward boot is clearly visible. 4 ${act}. Character: ${d} ${BG(k)} Wide landscape image.`;
const BEAST = (d, act, k = 'green') => `${LOOK}. A horizontal sprite strip of exactly 4 animation frames of the SAME creature in one row, left to right, evenly spaced with wide clear gaps, identical scale, seen from the FRONT facing the viewer, whole body visible. Frames: 1 idle, 2 moving (pose A), 3 moving (pose B), 4 ${act}. Creature: ${d} ${BG(k)} Wide landscape image.`;
const ONE = (d, k = 'green') => `${LOOK}. A single object sprite, whole object visible and centered with margin, seen from the front at eye level. Object: ${d} ${BG(k)} Square image.`;
const HAND = d => `First-person weapon view sprite for a 1996 MS-DOS fantasy RPG, hand-painted 90s PC game look: the player's RIGHT hand in a worn dark-brown leather glove, with a brown leather sleeve, entering from the BOTTOM-RIGHT corner of the image, forearm angled up and to the left, ${d} Seen exactly as the player sees their own hand while looking forward. Only the sleeve, gloved hand and weapon; the forearm must run off the bottom-right edge. ${BG('green')} Square image.`;
const ATK = 'swinging a weapon or striking toward the viewer';
const M = {
  // ---------- first-person hands ----------
  w_fist: [HAND('the hand clenched into a fist, raised as if about to punch forward.')],
  w_dagger: [HAND('gripping a plain steel dagger, short blade pointing up and slightly left.')],
  w_shortsword: [HAND('gripping a steel shortsword with a simple crossguard, blade pointing up and slightly left.')],
  w_longsword: [HAND('gripping a long steel longsword with a crossguard and leather-wrapped grip, the long blade pointing up and slightly left toward the top of the image.')],
  w_broadsword: [HAND('gripping a broad heavy steel broadsword with a wide blade and basket guard, blade pointing up and slightly left.')],
  w_claymore: [HAND('gripping a huge two-handed steel claymore greatsword with a long crossguard, the very long blade pointing up and left, reaching the top of the image.')],
  w_axe: [HAND('gripping a steel hand axe on a short wooden haft, the axe head up and to the left.')],
  w_waraxe: [HAND('gripping a big double-bladed steel war axe on a long wooden haft, the axe head up and to the left.')],
  w_mace: [HAND('gripping a flanged steel mace on a wooden handle, the head up and slightly left.')],
  w_flail: [HAND('gripping the wooden handle of a flail, a short chain hanging to a spiked steel ball.')],
  w_boompole: [HAND('gripping a long black metal boom pole, a film-set boom microphone in a fuzzy windscreen at its top end, pointing up and left.')],
  w_warhammer: [HAND('gripping a heavy two-handed steel warhammer with a big square head on a long haft, the head up and to the left.')],
  w_shortbow: [HAND('holding a short wooden recurve bow upright by its grip, an arrow nocked on the string pointing straight forward into the distance.')],
  w_longbow: [HAND('holding a tall wooden longbow upright by its grip, an arrow nocked on the string pointing straight forward into the distance.')],
  // ---------- monsters ----------
  m_rat: [BEAST('a huge mangy dusty-grey desert rat the size of a dog, red eyes, yellow teeth, naked pink tail.', 'lunging with jaws open')],
  m_bat: [BEAST('a large grey bat with ragged leathery wings spread wide, small glowing cyan eyes, tiny cyan static sparks crackling along its wings.', 'diving with fangs bared')],
  m_spider: [BEAST('a giant sage-grey-green desert spider with hairy legs and a bulbous abdomen, many small red eyes.', 'rearing up with front legs raised and fangs out', 'magenta')],
  m_imp: [STRIP('a small red horned imp the size of a child, mischievous grin, bat wings, holding up a blank white speech bubble sign on a stick like an internet chat message.', 'throwing a crackling purple-white spark bolt')],
  m_skeleton: [STRIP('an animated human skeleton in tatters of an old stage costume with sequins, holding a rusty sword.', ATK)],
  m_thug: [STRIP('an agent in a crisp all-white suit, white shirt, thin black tie, black sunglasses, white shoes, holding a steel baton.', ATK)],
  m_zombie: [STRIP('a shambling grey-green zombie in rotten 1950s studio audience clothes, mouth stretched in a frozen laughing grin, canned-laughter energy.', 'lunging with both arms out', 'magenta')],
  m_hackmage: [STRIP('a hooded sorcerer in dark green robes holding a glowing green-screened old laptop like a spellbook.', 'casting a fireball from one hand', 'magenta')],
  m_ghost: [STRIP('a grey translucent floating sheet-ghost made of TV static noise and snow, hollow black eye holes, no legs, ragged hem.', 'reaching forward with static arms')],
  m_husk: [STRIP('a cracked porcelain companion robot shaped like a shop-window mannequin, fully dressed in a faded pink shop uniform blouse, black pencil skirt and pink apron, pale pink-white glossy porcelain face and hands with dark crack lines, blank doll eyes, a pink headband, stiff jerky posture.', ATK)],
  m_rogue: [STRIP('a huge bald bouncer in a black t-shirt reading SECURITY, black cargo pants, arms like hams, brass knuckles.', 'throwing a big punch')],
  m_golem: [BEAST('a tall lumbering golem built from stacked black loudspeaker cabinets and amplifiers, a boom microphone arm for a head, one red ON light for an eye, cables for veins.', 'smashing down with both speaker fists')],
  m_focus: [STRIP('a three-headed person in a blue cardigan: three heads with different faces on one body, holding clipboards and pens, judging.', 'all three heads shouting and pointing')],
  m_wraith: [STRIP('a tall hooded wraith made of dark blue TV static, glowing pale-blue eyes, tattered floating robes, no legs.', 'reaching out with icy clawed static hands')],
  m_sponsor: [STRIP('a towering red horned demon in a sleek red business suit, a gold dollar-sign medallion on its chest, burning yellow eyes, cloven hooves.', 'hurling a fireball')],
  m_exec: [STRIP('a sinister grey-haired network television executive in a black pinstripe suit with a glowing red tie, briefcase in one hand.', 'thrusting a hand forward unleashing dark magic')],
  m_guard: [STRIP('a town guard of a desert frontier kingdom: steel kettle helm, chain shirt under a red tabard, leather boots, a spear and round wooden shield.', 'thrusting the spear')],
  // ---------- the cast (identity from the reference images) ----------
  c_ghost: [STRIP('SPOOKY GHOST from the attached reference image: a white bedsheet ghost with big black oval eyes and a wide happy grin with two little fangs, glowing white, faint cyan and magenta glitch lines around its edges, floating with no legs, arms like waving sheet flaps. Keep the design exactly but as a front-facing game sprite.', 'raising both sheet arms theatrically, taking a bow', 'magenta'), 'spooky ghost.webp'],
  c_linda: [STRIP('CEO LINDA from the attached reference image, as a queen: an attractive woman with a pink swept-up ponytail, pink eyeshadow, dark lips, black high-collar pinstripe uniform with pink stripes, pink tie, black boots. Keep her design and her beauty exactly.', 'one hand on her hip, the other pointing imperiously at the viewer', 'green'), 'CEO Linda.png'],
  c_dyslexio: [STRIP('KING DYSLEXIO: the OLD FACE from the attached reference image (a single dark projected face: glowing magenta-outlined eyes with green waveform irises, a small magenta hiragana え for a nose, a glowing magenta bar for a mouth, glowing green wireframe hands) wearing a tall crimson-and-purple domed war helmet with a central ridge and long cheek guards framing the face, a long dark purple cape, a crimson tunic. Regal and sincere.', 'raising one green wireframe hand to make a grand pronouncement', 'blue'), 'old-face.webp'],
  c_pilotx: [STRIP('PILOT X from the attached reference image: spiky wild black hair, a red headband, glowing yellow ringed eye visor, a small 天 mark on the nose, a pale teal long coat over a dark purple bodysuit. Keep the design exactly.', 'raising one finger to his lips: no spoilers', 'magenta'), 'pilot X.png'],
  c_backupface: [STRIP('BACKUP FACE, a narrow administrative version of the OLD FACE from the attached reference image: a dark projected head with simple glowing magenta eyes and a short magenta bar mouth, wearing a plain grey office suit, holding a clipboard. Polite and tired.', 'lifting the clipboard to read from it', 'blue'), 'old-face.webp'],
  c_engine: [ONE('THE ENGINE: the OLD FACE from the attached reference image as an enormous sleeping stone-and-circuit head set into a cave wall: a huge dark face of wireframe and circuitry, eyes closed with glowing magenta-outlined lids and faint green waveform light leaking from beneath them, a magenta え nose, a dim magenta bar mouth, cables trailing from it like roots.', 'blue'), 'old-face.webp'],
  // ---------- the twelve provincial rulers (cast from the other carts) ----------
  c_jb: [STRIP('JB GARFIELD from the attached reference image, as the sheriff-baron of a frontier casino town: the same big orange tabby cat detective standing upright, his trench coat and fedora kept, a tin sheriff star pinned to the lapel, a small gold baron chain. Keep his design exactly.', 'lifting the fedora brim with one paw and narrowing his eyes at the viewer'), 'jb garfield.webp'],
  c_human: [STRIP('HU-MAN, a focus-tested generic action hero as a frontier duke: an enormously muscular square-jawed man with a flat-top haircut and a too-perfect smile, a tight white t-shirt under a ducal blue sash with a gold medal, jeans, cowboy boots, a small gold coronet that looks like product packaging.', 'flexing one arm and giving a thumbs up')],
  c_bruce: [BEAST('BRUCE, a great white shark who rules a lake county: standing upright on his tail fin in a shallow wooden washtub of water, a small gold coronet on his head, a red lifeguard whistle on a cord, a weary unimpressed expression, scars from water-ski fins.', 'rearing up and splashing water out of the tub')],
  c_peekid: [STRIP('PEE KID from the attached reference image, as a boy-baron: the same small kid, his outfit kept, with an oversized paper crown and a baron sash that is much too big for him, standing with his knees pressed together, clearly needing the bathroom.', 'raising a hand to ask a question'), 'peekid.png'],
  c_newface: [STRIP('NEW FACE from the attached reference image, as the duke of a mountain lake lodge: his design kept exactly, wearing a lodge-green ducal coat with brass buttons over his usual outfit.', 'touching his own temple as if remembering something'), 'new face.webp'],
  c_chat: [STRIP('CHAT, the many-voiced council: a tall hooded figure in a long dark purple robe covered in tiny stitched usernames, whose face is a glowing old CRT screen full of tiny scrolling coloured chat lines and emoticons, small glowing speech bubbles floating around its head.', 'raising both arms as the speech bubbles burst outward')],
  c_tycoonx: [STRIP('TYCOON X, a masked industrialist count: a tall man in a sharp crimson three-piece suit with gold buttons, a smooth red metal visor hiding the top of his face, a confident smile, black gloves, a factory-gear lapel pin, a black cape with a red lining.', 'pointing a gloved finger at the viewer as if saying Spoilers')],
  c_pumpkin: [STRIP('THE PUMPKIN KING, a tall thin skeletal king with a big grinning carved jack-o-lantern for a head, glowing orange inside, wearing a red Santa Claus coat with white fur trim over a black pinstripe suit, a little gold crown on the pumpkin, long bony fingers.', 'holding up a Christmas ornament and admiring it')],
  c_peeboy: [STRIP('PEE BOY from the attached reference image, as an inspector-count: the same grown-up detective, his design kept exactly, with a magnifying glass and a long tan inspector coat with a small count medal.', 'crouching slightly and inspecting the ground through the magnifying glass'), 'peeboy.png'],
  c_roscoe: [STRIP('ROSCOE NINE-PLANETS, a 1950s B-movie Martian duke: green skin, a huge veined bald head inside a glass bubble helmet, a silver ray-gun on the hip, a silver jumpsuit with a high collar and a ducal purple cape, a scowl because people keep laughing at him.', 'shaking his fist angrily')],
  c_white: [STRIP('MR. WHITE, a baron who runs the men in white suits: a tall gaunt man in an immaculate white three-piece suit, white gloves, white fedora, white tie, pale skin, small dark glasses, a gold signet ring, perfectly still and polite.', 'adjusting his white gloves')],
  c_lindalite: [STRIP('LINDA LITE, a reduced-strength companion product modelled on CEO LINDA from the attached reference image: the same face and pink swept-up ponytail but softer and friendlier, a pastel pink and white version of the pinstripe uniform, a name badge reading LITE, a small countess tiara.', 'waving cheerfully with a customer-service smile'), 'CEO Linda.png'],
  // ---------- townsfolk ----------
  n_commoner1: [STRIP('a weathered rancher man in a faded denim shirt, leather vest, dusty jeans, cowboy boots and a battered brown hat.', 'tipping his hat')],
  n_commoner2: [STRIP('a frontier woman with a sunburnt face, braided red hair, a blue gingham dress with an apron and boots.', 'waving hello')],
  n_commoner3: [STRIP('an old prospector with a long grey beard, red long-johns shirt, suspenders, patched trousers, a pickaxe over his shoulder.', 'shaking a finger at the viewer')],
  n_commoner4: [STRIP('a young woman shopkeeper\'s daughter in a mustard-yellow blouse, brown skirt, short dark bob, carrying a basket of bread.', 'waving hello')],
  n_commoner5: [STRIP('a lanky young man in a plaid shirt, rolled-up sleeves, overalls and a straw hat.', 'shrugging')],
  n_commoner6: [STRIP('an older woman in a long dark purple dress and shawl, grey hair in a bun, spectacles, carrying a parasol.', 'pointing to the side giving directions')],
  n_commoner7: [STRIP('a stocky miner with a soot-smudged face, a hard leather cap with a candle, a grey work shirt and leather apron.', 'gesturing while talking')],
  n_commoner8: [STRIP('a dark-skinned traveling merchant with a neat mustache, a wide-brimmed black hat, a red sash over a white shirt, a small satchel.', 'spreading his hands in welcome')],
  n_keeper: [STRIP('a middle-aged shopkeeper with rolled sleeves, a long canvas apron, a pencil behind the ear and a measuring tape around the neck.', 'leaning forward with both hands open as if over a counter')],
  n_temple: [STRIP('a priest of the Temple of Continuity: long white robes with a magenta sash and green trim, an eye symbol embroidered on the chest, a kind serious face.', 'raising one hand in blessing')],
  n_studio: [STRIP('a sorcerer of the Studio Guild: deep purple hooded robes with hot-pink star embroidery, headphones around the neck, holding a short wand like a conductor\'s baton.', 'casting a spell with the baton')],
  n_bouncers: [STRIP('a muscular guild fighter in a black t-shirt, a red belt, black trousers, a leather bracer, arms crossed.', 'cracking his knuckles')],
  n_nightshift: [STRIP('a sly night-shift clerk thief in a dark grey work shirt with a name tag, a black cap pulled low, a huge ring of keys on the belt.', 'jingling the key ring')],
  n_bank: [STRIP('a prim bank teller in a white shirt, green visor cap, dark green waistcoat and sleeve garters.', 'counting coins')],
  n_courtier: [STRIP('a royal courtier in a purple doublet and cream hose, a feathered cap, holding a scroll.', 'unrolling the scroll')],
  n_ruler: [STRIP('a provincial noble ruler in a crimson robe with gold trim, a simple gold crown, a fur-trimmed mantle, a stern face.', 'raising a hand to command')],
  // ---------- decorations ----------
  d_crate: [ONE('a wooden shipping crate with iron corners')], d_barrel: [ONE('an old oak barrel with iron hoops')], d_cart: [ONE('a small wooden mine cart full of ore on rails, seen from the front')],
  d_bones: [ONE('a pile of old bones with a cattle skull on top')], d_mushroom: [ONE('a cluster of tall pale cave mushrooms with glowing teal caps')], d_coffin: [ONE('an upright old wooden coffin with a tarnished brass plate')],
  d_urn: [ONE('a tall clay funeral urn with painted bands')], d_banner: [ONE('a tall crimson banner with a golden sun emblem hanging from a black iron pole')], d_table: [ONE('a rough wooden table with a tin plate and a mug on it')],
  d_console: [ONE('a 1970s laboratory computer console with green monochrome screens, chunky colored buttons and dials')], d_tank: [ONE('a tall glass laboratory specimen tank full of glowing teal liquid with a dark shape floating inside, metal caps top and bottom')],
  d_camera: [ONE('an old studio television camera on a black tripod with a red tally light')], d_light: [ONE('a film studio spotlight on a tall black stand, its lamp glowing')], d_chair: [ONE('a canvas folding director\'s chair, the back reads DIR')],
  d_rock: [ONE('a weathered grey-brown desert boulder')], d_torch: [ONE('a wall torch: a wooden stick with a bright flickering flame on top, iron bracket', 'magenta')],
  d_loot: [ONE('a small heap of treasure: a leather sack, scattered gold coins, a gem, a dagger')], d_chest: [ONE('a closed wooden treasure chest bound with brass')],
  d_remains: [ONE('a slain creature\'s remains lying flat on the ground: a dark heap with a few bones and torn cloth, seen from the front at eye level, very low and wide')], d_quest: [ONE('a single important object on the floor: a small leather-wrapped bundle tied with a red cord, with a few golden sparkles above it', 'magenta')],
  // ---------- flora ----------
  f_sage: [ONE('a round silvery-grey-green sagebrush bush')], f_juniper: [ONE('a twisted desert juniper tree with blue-green foliage')], f_pinyon: [ONE('a small round pinyon pine tree')],
  f_pine: [ONE('a tall dark green mountain pine tree')], f_cactus: [ONE('a spiky Joshua tree with shaggy branching arms')], f_rock: [ONE('a weathered grey-brown desert boulder with lichen')],
  f_bones: [ONE('a sun-bleached cattle skull and ribs on the ground')], f_reed: [ONE('a clump of tall lakeshore reeds and cattails')], f_cottonwood: [ONE('a broad cottonwood tree with bright green leaves')],
};
// ================= NEVADA x WONDERLAND pass =================
// The Basin is Nevada as seen by a small green man who smoked something a hitchhiker gave him on US-95.
const DREAM = 'Real Nevada high-desert Americana reimagined as an Alice-in-Wonderland fever dream: slightly crooked impossible proportions, playing-card suits, keyholes, clock faces and teacups hidden in the details, saturated sunset colours';
const STYLE = {
  vegas: '1970s Las Vegas Strip: neon tubing, bulb-lined marquees, Googie atomic-age starbursts and boomerangs, pastel stucco, gold and turquoise',
  mining: '1900s Nevada silver-mining boomtown: weathered wooden false fronts, tin awnings, hand-painted signs, brick and timber, dusty',
  ranch: 'northern Nevada cowboy country in the 1970s: board-and-batten and brick, small-town casino neon, cattle brands, wagon wheels',
  lodge: 'Lake Tahoe and Reno in the 1960s: log and river-stone mountain lodges, A-frames, motor-court neon arrows, pine trim',
  alien: 'Extraterrestrial Highway roadside kitsch: corrugated metal, flying-saucer signs, little green men cutouts, 1970s diner chrome',
  ghost: 'the ruined Nevada ghost town of a dead mining boom: crumbling stone and brick shells, empty window holes, sun-bleached boards',
};
const TYPE = {
  palace: { vegas: 'the queen\'s grand 1970s casino-hotel entrance with a giant marquee and a crown-and-heart neon sign', mining: 'a two-story brick county courthouse with a clock tower whose clock has too many hands', ranch: 'a big ranch-house great hall with a crown cattle brand over the door', lodge: 'a grand stone-and-log lodge with a round looking-glass window', alien: 'a domed observatory hangar with a flying saucer on the roof' },
  tavern: { vegas: 'a cocktail lounge with a neon martini glass sign', mining: 'a saloon with swinging half doors and a balcony', ranch: 'a small-town casino bar with a neon horseshoe', lodge: 'a log tavern with a neon beer-mug sign', alien: 'an alien-themed diner bar with a neon saucer', ghost: 'a roofless ruined saloon front' },
  temple: { vegas: 'a 24-hour drive-up wedding chapel with heart and eye neon', mining: 'a white clapboard chapel with an eye painted in the steeple', ranch: 'a little stone church with an eye-shaped window', lodge: 'a log chapel with an eye-shaped stained-glass window', alien: 'a chapel shaped like a flying saucer with an eye on top' },
  general: { vegas: 'a pawn shop with three golden balls sign', mining: 'a general mercantile store', ranch: 'a ranch and feed supply store', lodge: 'a trading post', alien: 'a gas station convenience store with alien souvenirs' },
  weapons: { vegas: 'a knife and sword shop with a neon dagger', mining: 'a blacksmith forge with an anvil sign', ranch: 'a saddlery and knife shop', lodge: 'an axe and outfitters shop', alien: 'a ray-gun and blade surplus store' },
  armorer: { vegas: 'a costume and armor shop with showgirl feathers and helmets in the window', mining: 'a harness and armor maker', ranch: 'a western wear and boot store', lodge: 'a ski and armor shop', alien: 'a space suit and armor surplus store' },
  alchemist: { vegas: 'a 1970s drugstore pharmacy with a soda fountain and a neon mortar and pestle', mining: 'an apothecary with glass bottles in the window', ranch: 'a feed-store pharmacy', lodge: 'a herbalist cabin', alien: 'a glowing potion stand' },
  bank: { vegas: 'a bank with a giant neon dollar sign', mining: 'a stone bank with iron shutters', ranch: 'a brick savings and loan', lodge: 'a stone bank', alien: 'a bank shaped like a vault door', ghost: 'a ruined three-story stone bank shell' },
  studio: { vegas: 'a TV broadcast studio with an ON AIR neon and an antenna tower', mining: 'an old opera house turned radio station', ranch: 'a radio station with a tall antenna', lodge: 'a mountain TV relay studio', alien: 'a radar dish broadcast shack' },
  bouncers: { vegas: 'a boxing gym with a neon fist', mining: 'a union hall with a fist sign', ranch: 'a rodeo fighters hall', lodge: 'a lumberjack union hall', alien: 'a security guard post' },
  nightshift: { vegas: 'a 24-hour laundromat with a neon washing machine', mining: 'a night-time assay office', ranch: 'an all-night laundromat', lodge: 'an all-night laundromat', alien: 'an all-night laundromat with a saucer sign' },
  house: { vegas: 'a pastel motor-court motel room door with a numbered door and a window air conditioner', mining: 'a miner\'s cabin', ranch: 'a small ranch house', lodge: 'an A-frame cabin', alien: 'a trailer home with a satellite dish', ghost: 'a crumbling stone house shell' },
};
const FAC = (st, ty) => `Texture art for a 1996 MS-DOS first-person RPG: a flat, perfectly straight-on orthographic FRONT ELEVATION of one building facade. No perspective, no vanishing lines. The facade fills the ENTIRE image edge to edge: no sky, no ground, no street, no surroundings, no people. One entrance door at the bottom center of the image. Style: ${STYLE[st]}. ${DREAM}. Building: ${TYPE[ty][st]}. Signs use bold shapes and at most one short word. Hand-painted 90s PC game texture look. Landscape 3:2.`;
for (const ty of Object.keys(TYPE)) for (const st of Object.keys(TYPE[ty])) M['fa_' + st + '_' + ty] = [FAC(st, ty)];
const TILE = d => `Seamless tileable texture for a 1996 PC RPG: flat, straight-on, evenly lit, no perspective, a repeating pattern that tiles perfectly on all four edges, no objects, no text, no border. ${d}. Square.`;
Object.assign(M, {
  t_vegas: [TILE('pastel pink-and-turquoise stucco wall with tiny gold starbursts')], t_carpet: [TILE('a wild 1970s Las Vegas casino carpet: swirling paisley, playing-card suits and teacups in red, gold, purple and teal')],
  t_mining: [TILE('weathered grey-brown wooden plank siding with rusty nails')], t_ranch: [TILE('red brick wall with pale mortar')], t_lodge: [TILE('stacked round pine logs wall')],
  t_alien: [TILE('corrugated galvanized metal sheet wall with rivets')], t_ghost: [TILE('crumbling grey stone and broken brick ruin wall')], t_check: [TILE('a black and white checkerboard linoleum floor, slightly worn')],
  t_planks: [TILE('old wooden floor planks')], t_wallpaper: [TILE('a faded 1970s motel wallpaper with orange and brown flowers and small clock faces')],
  g_sage: [TILE('top-down Nevada high desert ground: tan gravel and dust with small grey-green sagebrush tufts')], g_red: [TILE('top-down red rock desert sand: rust-orange sand with red pebbles')],
  g_playa: [TILE('top-down white alkali playa: cracked pale clay hexagons')], g_pine: [TILE('top-down mountain forest floor: brown pine needles, cones and grey rocks')], g_shore: [TILE('top-down lakeshore: pale sand, smooth pebbles and dry reeds')],
  g_road: [TILE('top-down old asphalt two-lane highway surface, dark grey with cracks, NO lines')], g_rock: [TILE('straight-on layered sandstone cliff face, banded red, orange and cream')],
  // roadside + wonderland props (flora-style singles)
  p_joshua: [ONE('a tall shaggy Joshua tree with twisted branching arms ending in spiky leaf clusters')], p_tufa: [ONE('a tall knobbly tufa rock tower like a melted sandcastle, pale grey-beige')],
  p_mushroom: [ONE('a giant red-and-white spotted mushroom taller than a man, slightly drooping', 'green')], p_card: [ONE('a giant playing card (the three of hearts) stuck upright in the sand, slightly bent')],
  p_teacup: [ONE('a giant chipped porcelain teacup the size of a car, half sunk in sand, steam rising')], p_clock: [ONE('a giant melting pocket watch draped over a dead desert branch')],
  p_door: [ONE('a single ornate wooden door in its frame standing alone with nothing behind it')], p_stairs: [ONE('a wooden staircase climbing up to nowhere, ending in mid air')],
  p_chess: [ONE('a giant weathered stone chess knight statue')], p_slot: [ONE('an old 1970s slot machine half buried in sand, its lights still blinking')],
  p_neoncactus: [ONE('a saguaro cactus made of glowing pink and green neon tubing on a metal frame', 'blue')], p_flamingo: [ONE('a giant pink plastic lawn flamingo taller than a man')],
  p_car: [ONE('a rusty abandoned 1970s Cadillac convertible, seen from the front three-quarter')], p_rockface: [ONE('a big sandstone boulder with a faint sleepy smiling face in its cracks')],
  p_pole: [ONE('a single wooden telephone pole with a crossbar and glass insulators and sagging wires stubs')], p_billboard: [ONE('a weathered roadside billboard on wooden legs advertising an impossible attraction: a painted giant sleeping face and an arrow, with one short word')],
  p_motelsign: [ONE('a tall roadside neon motel sign with an arrow and a starburst, VACANCY')], p_signpost: [ONE('a crooked wooden signpost with many arrows pointing in every direction, some upside down')],
  p_moon: [ONE('a huge pale full moon with a faint sleepy smiling face, soft glow', 'blue')],
  // creatures + oddballs
  m_rat: [BEAST('a jackalope: a scruffy desert jackrabbit with small antelope antlers, wide crazy eyes.', 'leaping forward with antlers lowered')],
  m_rogue: [STRIP('a playing-card soldier: a man whose body IS a giant flat spade playing card (the nine of spades) with arms and legs, wearing a black cowboy hat and holding a pick handle like a club.', 'swinging the club', 'green')],
  m_guard: [STRIP('a royal card guard: a man whose body IS a giant flat heart playing card (the seven of hearts) with arms and legs, wearing a red Nevada-highway-patrol-style campaign hat, holding a long spear.', 'thrusting the spear', 'green')],
  m_coyote: [BEAST('a grinning desert coyote with an enormous unnaturally wide toothy grin, purple and grey striped fur, half transparent as if fading.', 'pouncing, the grin even wider', 'green')],
  m_saguaro: [STRIP('a walking saguaro cactus with stubby arms, legs made of roots, and a grumpy old-man face, wearing a tiny cowboy hat.', 'swinging a spiny arm', 'magenta')],
  n_caterpillar: [ONE('a big lazy blue-green caterpillar in a tiny cowboy hat lounging on top of a giant mushroom, smoking a long hookah, blowing smoke rings shaped like question marks', 'magenta')],
  n_hatter: [STRIP('a tall jittery diner owner in a huge battered top hat with a price tag stuck in the band, a paisley 1970s suit and a waiter\'s apron, holding a coffee pot.', 'pouring coffee with a grand flourish')],
  n_waitress: [STRIP('a diner waitress with long rabbit ears, a pink 1950s waitress uniform with an apron and name tag, roller skates, a pocket watch on a chain.', 'checking her pocket watch anxiously')],
  il_title: [`Painted title illustration for a 1996 MS-DOS RPG called DEAD AIR: dusk on a straight empty two-lane Nevada highway through the desert, a small battered alien starship parked crooked on the shoulder with its door open, a small green big-headed alien man in a black cap (match the attached reference) sitting on the ship's step smoking, staring at the horizon where the desert is unfolding into a dreamlike Wonderland: a giant teacup on a mesa, playing cards drifting like tumbleweeds, a distant neon casino glowing, a huge moon with a sleepy face, a white sheet ghost waving far away. Hand-painted 90s game box art, rich sunset colours. Landscape 16:10.`, 'carl.png'],
  il_intro1: [`Painted illustration for a 1996 PC RPG intro: night on US-95 in the Nevada desert, a hitchhiker with long white rabbit ears under a trucker cap leaning into the window of a small battered alien starship, handing over something rolled up, the hitchhiker's face hidden in shadow except a wide grin. Moody, cinematic, hand-painted. Landscape 16:10.`],
  il_intro2: [`Painted illustration for a 1996 PC RPG intro: a small green big-headed alien man in a black cap (match the attached reference) exhaling a huge cloud of smoke inside a cramped starship cockpit, and through the windshield the Nevada desert is folding up like a pop-up book into a strange kingdom of neon, mesas, playing cards and giant mushrooms under a moon with a face. Hand-painted, dreamy. Landscape 16:10.`, 'carl.png'],
  il_wake: [`Painted illustration for a 1996 PC RPG ending: dawn on the shoulder of a Nevada highway, a small battered alien starship parked crooked, seen through its dusty windshield from inside: on the dashboard a single playing card, a tuning fork and a parking ticket. Quiet, golden, a little sad. Hand-painted. Landscape 16:10.`],
});
// ================= ending slides: "What became of them" (ripple.js epilogue) =================
// Fallout-style closing slides, one quiet scene per fate. Full-bleed like il_*, but packed lazily (dapack writes them, sprites.js skips them).
const EP = d => `Painted epilogue slide for the ending of a 1996 MS-DOS RPG set in a dreamlike Nevada desert kingdom, matching the game's painted intro illustrations: hand-painted 90s PC game art, warm muted dusty palette with a few neon accents, soft film grain, a single quiet scene some years later that shows what became of someone. No text, no letters, no words, no captions, no signs with writing. Landscape 16:10. Scene: ${d}`;
const WS = 'a man in a crisp all-white suit, thin black tie and black sunglasses (one of the "white suits")', HOOD = 'a hooded sorcerer in dark green robes', HU = 'an enormously muscular square-jawed man with a flat-top haircut and a too-perfect smile, tight white t-shirt';
Object.assign(M, {
  ep_jackpot: [EP('JB GARFIELD from the attached reference (the big orange tabby cat detective in a trench coat and fedora, standing upright, a tin sheriff star) at the head of a long Sunday dinner table in a neon frontier casino town, serving lasagna from a huge old iron pan to a crowd of happy townsfolk, warm lamplight.'), 'jb garfield.webp'],
  ep_winnemucca_hugh: [EP(`${HU} under a blue ducal sash, older now, grey at the temples, sitting relaxed and content on a ranch-house porch in a quiet playa town at sunset, a cup of coffee, no crowd, finally at ease.`)],
  ep_winnemucca: [EP(`${HU} under a blue ducal sash and a small gold coronet, flexing on a rodeo stage for a cheering crowd in a playa town, people in the front row holding clipboards and scorecards.`)],
  ep_pyramid: [EP('a great white shark with a small gold coronet and reading glasses, sitting in a wooden washtub of water on the shore of a pale desert lake with tufa towers, reading a thick book; behind him an old abandoned wooden stunt ramp is quietly rotting.')],
  ep_lovelock: [EP('the kid from the attached reference, a little older, with an oversized paper crown and a baron sash, proudly cutting a ribbon in front of a small newly opened public restroom building in a dusty mining town while townsfolk clap.'), 'peekid.png'],
  ep_tahoe_watched: [EP('the man from the attached reference, in a lodge-green coat with brass buttons, sitting alone in a dark pine lodge watching the beam of an old film projector; on the makeshift screen a blurry figure carries a smaller figure through white corridors; his hands rest steady on his knees.'), 'new face.webp'],
  ep_tahoe_sealed: [EP('the man from the attached reference, in a lodge-green coat with brass buttons, standing at a big window of a pine lodge over a still mountain lake at dawn; on the mantel behind him a sealed old film can tied with string, untouched, and he looks at peace.'), 'new face.webp'],
  ep_austin: [EP('a tall hooded figure in a dark purple robe whose face is a glowing old CRT screen full of tiny scrolling coloured chat lines, presiding over a mountain mining town square where hundreds of townsfolk hold up voting paddles, glowing speech bubbles drifting up into the night.')],
  ep_eureka: [EP('a tall masked industrialist in a crimson three-piece suit with a smooth red visor over his eyes, standing in a quiet half-dark factory hall, a giant dismantled empty armour suit hanging in chains behind him, the smokestacks outside the windows idle; he is smiling.')],
  ep_ely_santa: [EP('a tall thin skeletal king with a glowing carved jack-o-lantern head and a little gold crown, in a red Santa coat with white fur, handing out presents wrapped inside pumpkins to delighted children in a snowy pine-forest mining town at night, a Christmas tree with a pumpkin on top.')],
  ep_ely_home: [EP('a tall thin skeletal king with a glowing jack-o-lantern head and a red Santa coat over his arm, walking away down a snowy road toward a glowing orange Halloween horizon, turning to wave back at a snowy town with a Christmas tree topped by a pumpkin.')],
  ep_gabbs: [EP('the detective from the attached reference in a long tan inspector coat, crouching with a magnifying glass beside his partner Kuma (a small brown bear in a tiny detective hat), both examining footprints in the dust of a playa mining town at dawn, a clock tower behind them.'), 'peeboy.png'],
  ep_caliente: [EP('a green-skinned 1950s B-movie Martian duke with a huge bald head in a glass bubble helmet and a purple cape, standing on a rooftop beside a parked flying saucer, pointing a silver ray-gun at an enormous full moon that seems to be blinking.')],
  ep_goldfield: [EP('a tall gaunt baron in an immaculate white three-piece suit, white gloves and small dark glasses, closely inspecting a spotless white stone obelisk with a magnifying glass in a gold-rush town, searching patiently for a stain that is not there.')],
  ep_searchlight: [EP('the woman from the attached reference but softer and friendlier, in a pastel pink and white pinstripe uniform with a small tiara, beaming in front of a bright franchise store at night, giant searchlights sweeping the clouds, holding a fruit basket.'), 'CEO Linda.png'],
  // the people you could spare
  ep_panhandler_s: [EP(`${WS}, jacket off, sleeves rolled up, happily washing a tall stack of dishes in a busy tavern kitchen, an old iron lasagna pan drying on the rack.`)],
  ep_panhandler_k: [EP('an empty quiet tavern kitchen in dusty afternoon light, an old iron lasagna pan on the stove, a white suit jacket hanging alone on a hook by the back door.')],
  ep_batch5_s: [EP(`${HU}, seated in a circle of folding chairs in a small church hall, leading a support group of other identical muscular men, all listening earnestly.`)],
  ep_batch5_k: [EP('the floor of a desert cave in torchlight, a fallen life-size cardboard standee of a muscular square-jawed action hero, a scorecard clipboard lying beside it in the dust.')],
  ep_stunt_s: [EP(`${HOOD} with the hood down and a megaphone around his neck, standing waist-deep in a calm desert lake teaching small children to swim, while a great white shark in a wooden washtub watches approvingly from the shore.`)],
  ep_stunt_k: [EP('a huge unfinished wooden stunt ramp rotting beside a pale desert lake at sunset, weeds and birds nesting in it, nobody around.')],
  ep_missnose_s: [EP(`${HOOD}, a stern older woman, behind the counter of a general store in a playa mining town, smiling slightly as a child runs past waving a paper hall pass.`)],
  ep_missnose_k: [EP('an empty school hallway in a small mining town, a hall monitor sash draped over a wooden chair, children\'s drawings on the walls, dust in the light.')],
  ep_director_s: [EP(`a tiny film premiere in a desert town: a green-skinned Martian duke in a glass bubble helmet and purple cape bowing on a little stage in front of a projector screen, ${HOOD} in the crowd clapping proudly.`)],
  ep_director_k: [EP('an abandoned film set deep in a cave: a cardboard flying saucer on wires, a tipped-over director\'s chair, an old film camera covered in dust and cobwebs.')],
  ep_stain_s: [EP('a relaxed man in a denim jacket and jeans sitting on the porch of a gold-rush town saloon, boots up, a neatly folded white suit with a small stain on the bench beside him.')],
  ep_stain_k: [EP('a tall gaunt man in an immaculate white suit and white gloves standing alone in an empty white room, staring at a spotless white wall.')],
  ep_earl_s: [EP('a giant burly bouncer in a white suit stretched over enormous shoulders, standing at a tavern door at night with arms crossed, giving a nod and holding the door open for a cloaked traveller.')],
  ep_earl_k: [EP('a dim crowded tavern, everyone raising mugs toward one empty oversized barstool beneath a painted portrait of a giant bouncer.')],
  ep_nightmgr_s: [EP('a small honest all-night laundromat in a nowhere town, a man whose body is a giant flat nine-of-spades playing card with arms and legs, in a black cowboy hat, carefully folding someone\'s laundry under a buzzing light.')],
  ep_nightmgr_k: [EP('an empty manager\'s office at the back of an all-night laundromat, a desk chair turned to the wall, a single bulb, a black cowboy hat left on the desk.')],
  ep_brick_s: [EP(`${WS}, enormous and stoic, standing perfectly still beside a single laundromat dryer as if guarding it with his life, other dryers spinning around him.`)],
  ep_brick_k: [EP('a stone statue of an enormous stoic man in a suit standing in a tavern doorway, townsfolk walking past it without a second look.')],
  ep_editor_s: [EP(`${HOOD} sitting alone in a dark tavern corner, rapt, watching the glow of an old television set, a pile of handwritten notes beside him, a small happy smile.`)],
  ep_editor_k: [EP('a dusty film editing desk in a cave, reels of tape, a splicing block and a razor blade, untouched for years.')],
  ep_repo_s: [EP('a grey-haired executive in a black pinstripe suit with a red tie, sitting at a bank desk in a frontier town, stamping papers with an unexpectedly kind expression.')],
  ep_repo_k: [EP('a tall pile of unclaimed paperwork, deeds and folders on a frontier bank counter, gathering dust in a beam of light.')],
  // the guilds
  ep_head_studio: [EP('a figure seen from behind in a director\'s chair in the middle of a bustling 1990s television studio, cameras, lights and crew all turned toward them, a red recording lamp glowing.')],
  ep_head_temple: [EP('a robed figure seen from behind in a vast candlelit archive of shelves full of film reels and tapes, writing in a huge ledger.')],
  ep_head_bouncers: [EP('a broad figure seen from behind standing at a velvet rope in front of a glowing doorway, a long queue of people waiting respectfully.')],
  ep_head_nightshift: [EP('a figure in a long coat seen from behind walking through a neon-lit all-night laundromat, dryers spinning, the staff nodding respectfully as they pass.')],
  ep_banned_studio: [EP('a heavy television studio door swinging shut in the viewer\'s face, a red recording lamp glowing above it, a velvet rope across it.')],
  ep_banned_temple: [EP('a huge open ledger on a lectern in a candlelit temple, one line struck through with thick red ink.')],
  ep_banned_bouncers: [EP('three huge bouncers standing shoulder to shoulder blocking a tavern door at night, arms crossed, unimpressed.')],
  ep_banned_nightshift: [EP('an all-night laundromat at night with its door locked and lights dimmed, a single lonely sock left on the doorstep.')],
  ep_murder: [EP('a frontier town at dusk, townsfolk hurriedly closing shutters and locking their doors as a lone cloaked figure walks down the middle of the street, seen from behind.')],
  ep_ko: [EP('a rowdy candlelit tavern, patrons laughing as one of them acts out knocking someone flat with a punch, everyone leaning in to hear the story.')],
});
// key colour per entry (read by dapack.py)
const kc = {}; for (const [n, [p]] of Object.entries(M)) kc[n] = /#FF00FF/.test(p) ? 'magenta' : /#0000FF/.test(p) ? 'blue' : 'green';
fs.mkdirSync(SRC, { recursive: true }); fs.writeFileSync(path.join(SRC, 'keys.json'), JSON.stringify(kc, null, 1));
if (args.list) { console.log(Object.keys(M).length, 'entries'); process.exit(0); }
const want = Object.keys(M).filter(n => (!only || only.includes(n)) && (args.redo || !fs.existsSync(path.join(SRC, n + '.png'))));
console.log('to generate:', want.length, want.join(' ') || '(none)');
const tries = {};
function one(name) {
  return new Promise(res => {
    const [prompt, ref] = M[name], out = path.join(SRC, name + '.png');
    const a = ['exec', '-m', process.env.CXMODEL || 'gpt-6.1-sol', '-c', 'model_reasoning_effort=low', '--skip-git-repo-check', '-s', 'read-only'];
    if (ref) a.push('-i', path.join(ROOT, 'ref', ref), '--');
    a.push(`Use your built-in image generation tool to create exactly ONE image from this prompt, then stop (do not try to save or copy files${ref ? '; use the attached image only as the character identity reference' : ''}). Prompt: ${prompt}`);
    const t0 = Date.now(), p = spawn(process.execPath, [CODEX, ...a], { cwd: SRC, stdio: ['ignore', 'pipe', 'pipe'] }); let log = '';
    p.stdout.on('data', d => log += d); p.stderr.on('data', d => log += d);
    p.on('close', () => {
      const m = /session id:\s*([0-9a-f-]+)/.exec(log), dir = m && path.join(GEN, m[1]);
      const f = dir && fs.existsSync(dir) && fs.readdirSync(dir).filter(x => x.endsWith('.png')).map(x => path.join(dir, x)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
      if (f) { fs.copyFileSync(f, out); console.log('ok', name, ((Date.now() - t0) / 1000 | 0) + 's');
        // walkers: the stride check (tools/stridecheck.py) must see the forward foot switch sides, else regenerate (3 tries)
        if (/walking toward the viewer/.test(prompt)) { const c = spawnSync('python', ['-I', path.join(__dirname, 'stridecheck.py'), 'deadair', name], { encoding: 'utf8' }); process.stdout.write(c.stdout); if (c.status === 1 && (tries[name] = (tries[name] || 0) + 1) < 3) { console.log('retry', name); return one(name).then(res); } } } else console.log('FAIL', name, log.slice(-300).replace(/\s+/g, ' '));
      res();
    });
  });
}
(async () => { const q = want.slice(); await Promise.all(Array.from({ length: JOBS }, async () => { while (q.length) await one(q.shift()); })); console.log('done'); })();
