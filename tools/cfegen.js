// CHROME FORCE EXTENDED battle art: Codex image generation for battle sprite sheets and battle backdrops.
// usage: node tools/cfegen.js [only=key,key] [jobs=3] [list=1] [redo=1]
//   sheets  -> cfe/src/bs/<key>.png   (3 frames in a row on magenta: idle, wind-up, strike)
//   backdrops -> cfe/src/bg/<key>.png (a painted battle floor and sky, no characters)
// Same Codex mechanics as tools/cfgen.js (codex can't write the repo, so the PNG is copied out of ~/.codex/generated_images/<session>/).
// The style references in cfe/src/ref are Shining Force screenshots: they're shown to the model, never copied into the game.
// then: python -I tools/cfeconv.py  ->  cfe/cfeart2.js
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'cfe', 'src'), GEN = path.join(os.homedir(), '.codex', 'generated_images');
const args = Object.fromEntries(process.argv.slice(2).map(s => s.split('=')));
const only = args.only ? args.only.split(',') : null, JOBS = +(args.jobs || 3);
const CODEX = path.join(process.env.APPDATA || '', 'npm', 'node_modules', '@openai', 'codex', 'bin', 'codex.js');
const REF = n => path.join(SRC, 'ref', n);

const WORLD = 'The setting is a chrome space-opera world long after an apocalyptic war: knights are centaurs whose horse half is a chrome cavalry machine, weapons are laser sabers, rail guns and glowing lances; everyone is drawn in the friendly chunky style of early-90s Japanese console RPGs.';
const SHEET = 'Battle animation sprite sheet for a 1992 Sega Mega Drive tactical RPG, in the style of the attached Shining Force battle screenshots. EXACTLY THREE frames of the SAME character, side by side in ONE horizontal row, each frame centred in its own third of the image, the same size and standing on the same baseline, with a wide strip of empty magenta between frames so no part of one pose touches the next (shrink the character to fit inside its own third if it is huge): FRAME 1 IDLE (ready stance, weapon held), FRAME 2 WIND-UP (coiled, weapon or casting hand drawn far back), FRAME 3 STRIKE (lunging, weapon at full extension or the spell released). Only the pose changes between frames: same body, same colours, same scale. 16-bit pixel art: bold dark outlines, cel shading with 3 or 4 tone ramps, a little dithering, chunky readable silhouettes, full body visible with feet/hooves, large and filling the frame height. Flat pure magenta (#FF00FF) background everywhere, no floor, no cast shadow, no text, no frame borders, no grid lines.';
const ALLY = 'This is one of the PLAYER\'s units, so it is seen FROM BEHIND in a three-quarter rear view, like the archer and the green mage in the reference screenshots: we see the back of the head, the shoulders and the back armour, and the character faces UP and LEFT into the scene; the strike goes toward the upper-left.';
const FOE = 'This is an ENEMY, so it is seen from the FRONT in a three-quarter front view, facing RIGHT toward the viewer\'s right; the strike goes toward the right.';
const SWAP = 'Colour rules (the game recolours this sheet per character): paint ALL armour, metal, chrome and the machine body in neutral grey and silver with NO colour tint; paint the cloth accents (cape, plume, scarf, sash, trim, robe panels) in pure saturated GREEN; paint glowing energy (laser blade, weapon glow, visor light, spell sparks) in bright CYAN; skin is a natural tone. Do not use green or cyan anywhere else.';
const S = (side, body, poses) => ['bs', `${SHEET} ${side === 'a' ? ALLY : FOE} ${WORLD} ${SWAP} Character: ${body} Poses: ${poses}`, side === 'a' ? [REF('archer_back.png'), REF('bolt3.png')] : [REF('bolt1.png'), REF('bolt3.png')]];
const PROMO = (base, cls, look) => ['promo', base, cls, look]; // resolved below, once the base entries exist
const BOSS = (body, poses) => ['bs', `${SHEET} ${FOE} ${WORLD} This is a BOSS: bigger and grander than ordinary enemies, in its own full colours. Character: ${body} Poses: ${poses}`, [REF('bolt1.png'), REF('bolt3.png')]];
const LOOKP = 'Character portrait for a 1993 Sega Genesis tactical RPG, drawn in the exact style of the attached reference portraits: 16-bit pixel art, a bust shot with the head and shoulders filling a square frame, bold dark outlines, an anime face with large expressive eyes, cel shading with short 3 or 4 tone colour ramps and hand-placed checkerboard dithering, limited palette of about 15 colours. ONE single portrait only, a single flat solid-colour background, no text, no border. Square 1:1.';
const PT = (s, bg, base) => ['pt', `${LOOKP} ${WORLD} Background colour: ${bg}. Character: ${s}`, [...(base ? [path.join(SRC, 'pt', base.toLowerCase() + '.png')] : []), path.join(ROOT, 'cf', 'src', 'dax.png'), path.join(ROOT, 'cf', 'src', 'lyn.png')]];
const BG = s => ['bg', `Battle scene background for a 1992 Sega Mega Drive tactical RPG, in the style of the attached Shining Force battle screenshot: a wide view with the ground drawn in strong perspective as a flat battle floor filling the lower half, a distant horizon and sky above. NO characters, no creatures, no text, no UI. 16-bit pixel art with dithered gradients and a limited palette. Wide 16:9. ${WORLD} The scene: ${s}`, [REF('archer_back.png')]];
const SWING = 'idle holding the weapon ready; wind-up with the weapon drawn far back over the shoulder; strike swinging the weapon forward at full extension.';
const CAST = 'idle holding the staff; wind-up raising the staff high overhead as light gathers; strike thrusting the staff forward and releasing a burst of light.';

const M = {
  // ---------- the force, from behind (shared by class, recoloured per member) ----------
  a_cent_saber: S('a', 'a centaur knight: a human upper body in chrome plate armour with a short cape and a plumed helmet, joined to a chrome robotic horse body, wielding a laser saber (a sword whose blade is a beam of light).', SWING),
  a_cent_lance: S('a', 'a centaur lancer: a human upper body in heavy chrome plate armour with a plumed helmet and a tabard, joined to a chrome robotic horse body, holding a long lance with a glowing tip.', 'idle with the lance upright; wind-up with the lance couched and drawn back; strike thrusting the lance forward at full reach.'),
  a_cent_rail: S('a', 'a centaur sharpshooter: a human upper body in light chrome armour with a ponytail, joined to a chrome robotic horse body, holding a long rail rifle.', 'idle with the rifle across the chest; wind-up shouldering and aiming the rifle; strike firing with a bright muzzle flash and recoil.'),
  a_healer: S('a', 'a healer nun in long robes whose head is a small old CRT television set, holding a staff topped with a rabbit-ear antenna orb.', CAST),
  a_mage: S('a', 'a ghost: a white bedsheet with dark sunglasses, riding in the open cockpit of a small junky two-legged mechanical walker, holding a staff.', CAST),
  a_brawler: S('a', 'a lithe android woman with a long ponytail, chrome armour plates and glowing energy claws on her fists.', 'idle in a fighting stance; wind-up with one clawed fist pulled far back; strike with a lunging claw punch.'),
  a_ninja: S('a', 'a small agile ninja kid with a big round chrome helmet, a long scarf and glowing energy claws.', 'idle crouched and ready; wind-up coiled low to spring; strike leaping forward with a slashing claw.'),
  a_tiny: S('a', 'a small big-headed alien courier riding a little hover sled, aiming a rail crossbow.', 'idle holding the crossbow; wind-up drawing and aiming; strike firing a bolt of light.'),
  a_archer: S('a', 'a human sharpshooter in a long coat with a bandana, holding a rail rifle like a harpoon gun.', 'idle with the rifle lowered; wind-up shouldering and aiming; strike firing with a bright muzzle flash.'),
  a_warrior: S('a', 'a huge armoured warrior with broad pauldrons holding a big chainsaw axe.', 'idle with the axe on the shoulder; wind-up with the axe raised high overhead; strike chopping down hard.'),
  a_jet: S('a', 'a flying jet knight with wings made of satellite dishes and solar panels, holding a lance, hovering above the ground.', 'idle hovering with the lance ready; wind-up rising with the lance drawn back; strike diving forward with the lance.'),
  a_gunner: S('a', 'a bulky armoured gunner with a heavy riveted body and a large cannon on the arm.', 'idle with the cannon lowered; wind-up bracing and aiming the cannon; strike firing with a big muzzle blast.'),
  a_drone: S('a', 'a small floating round assistant drone with a screen for a face and two little mechanical arms holding a short staff.', CAST),
  a_hound: S('a', 'a robotic warhound, a big armoured wolf-dog made of chrome plates.', 'idle standing alert; wind-up crouched low, about to pounce; strike lunging forward jaws open.'),
  a_wyrm: S('a', 'a young dragon (wyrmling) with chrome-plated scales and small wings.', 'idle wings folded; wind-up rearing back and inhaling; strike breathing a cone of fire.'),
  a_ronin: S('a', 'a samurai robot ronin with a horned helmet and a long laser katana.', 'idle with the katana sheathed at the hip; wind-up in a deep drawing stance; strike with a full slash.'),
  a_monk: S('a', 'a monk in wrapped robes whose head is a boxy monitor showing a colour-bar test pattern, fighting with bare fists.', 'idle in a martial stance; wind-up with the palm drawn back; strike with a forward palm strike.'),
  // ---------- promoted forms (the base sheet is shown first so it stays the same unit, grander) ----------
  a_cent_saber_p: PROMO('a_cent_saber', 'NOVA LORD', 'a tall crowned helm with a star crest, a long flowing cape, ornate layered armour, a longer brighter saber'),
  a_cent_lance_p: PROMO('a_cent_lance', 'PALADIN', 'heavy ornate plate with a sun crest on the breastplate, a tall plume, a tabard, a great lance with a broad glowing head'),
  a_cent_rail_p: PROMO('a_cent_rail', 'STORM RIDER', 'sleek armour with lightning engravings, a storm cape, a longer crackling rail rifle'),
  a_healer_p: PROMO('a_healer', 'VICAR', 'a tall vicar headdress over the television head, grand layered robes with a stole, a staff crowned with a halo of light'),
  a_mage_p: PROMO('a_mage', 'WIZARD', 'a tall starry wizard hat on the ghost, a long cloak, a bigger walker with brass trim, a staff with a glowing orb'),
  a_brawler_p: PROMO('a_brawler', 'PRIMA', 'sleek ornate armour plates, a longer braided ponytail, a circlet, bigger glowing claws'),
  a_ninja_p: PROMO('a_ninja', 'MASTER', 'a fitted helmet with a headband, a long martial gi and scarf, bigger glowing claws, a calm master stance'),
  a_archer_p: PROMO('a_archer', 'SNIPER', 'a long captain coat, a scoped long rifle, an ammunition sash'),
  a_warrior_p: PROMO('a_warrior', 'GLADIATOR', 'gladiator plate with a lion-face chestplate, a crest, a huge double chainsaw axe'),
  a_jet_p: PROMO('a_jet', 'SKY LORD', 'grand wings of polished dishes and gleaming solar feathers, a command cape, a long lance'),
  a_gunner_p: PROMO('a_gunner', 'HEAVY GUNNER', 'heavier armour plates, a multi-barrel cannon on the shoulder, ammo belts'),
  a_drone_p: PROMO('a_drone', 'ORACLE', 'a crown of floating light rings above the drone, longer arms, a staff with a star'),
  a_hound_p: PROMO('a_hound', 'DIREHOUND', 'bigger and grizzled, heavier spiked armour plates, one glowing eye'),
  a_monk_p: PROMO('a_monk', 'ABBOT', 'grand abbot robes with a heavy prayer-bead necklace, a small halo ring above the monitor head'),
  // ---------- the enemy, from the front (shared by type, recoloured per foe) ----------
  e_stray: S('e', 'a scrap scavenger: a hunched humanoid in rusty junk armour with a skull mask and rusty claws.', 'idle hunched; wind-up claws raised; strike slashing forward.'),
  e_hound: S('e', 'a rusty robot hound with exposed gears and red eyes.', 'idle snarling; wind-up crouched; strike lunging with jaws open.'),
  e_cent_lance: S('e', 'a dark iron centaur lancer: horned helmet, black plate armour, a robotic horse body, a long lance.', 'idle with the lance upright; wind-up with the lance couched; strike charging with the lance thrust.'),
  e_cent_saber: S('e', 'a dark iron centaur knight: horned helmet, black plate armour, a robotic horse body, a laser saber.', SWING),
  e_cent_rail: S('e', 'a dark iron centaur railer: visored helmet, black armour, a robotic horse body, a long rail rifle.', 'idle with the rifle across the chest; wind-up aiming; strike firing with a bright muzzle flash.'),
  e_caster: S('e', 'a robed battle mage with a helmet and a staff.', CAST),
  e_brute: S('e', 'a hulking heavy brute in thick horned armour with a huge axe.', 'idle with the axe lowered; wind-up with the axe raised overhead; strike chopping down.'),
  e_flyer: S('e', 'a winged sky hussar, an armoured flying lancer with metal wings.', 'idle hovering; wind-up rising with the lance drawn back; strike diving with the lance.'),
  e_drone: S('e', 'a floating sniper drone: a round armoured shell with one big glowing eye and a gun barrel.', 'idle hovering; wind-up charging the barrel; strike firing a beam.'),
  e_crawler: S('e', 'a crystalline glass crawler, a low many-legged beast with jagged glass shards on its back.', 'idle low; wind-up rearing up; strike lunging with front claws.'),
  e_walker: S('e', 'a haunted junk walker: a rickety two-legged machine with a tattered sheet ghost riding it, holding a staff.', CAST),
  e_shell: S('e', 'an empty suit of heavy armour moving on its own, with glowing eye slits and a sword.', SWING),
  e_gunman: S('e', 'a soldier in a visored helmet and riveted armour holding a rivet gun.', 'idle with the gun lowered; wind-up aiming; strike firing a spray of rivets.'),
  e_tank: S('e', 'a small siege crawler tank on treads with one big cannon.', 'idle; wind-up raising the cannon; strike firing a big blast.'),
  e_raider: S('e', 'a wasteland raider with a skull mask, a mohawk and an axe.', SWING),
  e_warden: S('e', 'an immaculate warden android in smooth ivory armour with a visor and a laser saber.', SWING),
  e_bioroid: S('e', 'an uncanny android woman with a long ponytail, porcelain skin with seam lines, a fixed smile and claws.', 'idle standing too still; wind-up claws drawn back; strike slashing forward.'),
  e_mass: S('e', 'a lumbering heap of mismatched reassembled machine and body parts with many grasping arms.', 'idle swaying; wind-up arms rising; strike slamming forward.'),
  e_wyrm: S('e', 'a black war wyrmling, a young armoured dragon with red eyes.', 'idle; wind-up inhaling; strike breathing fire.'),
  e_ghost: S('e', 'a spectral sheet ghost drifting with long tattered trails and glowing claws.', 'idle drifting; wind-up claws raised; strike swooping forward.'),
  // ---------- bosses (their own colours) ----------
  b_visor: BOSS('THE BLACK VISOR: a tall centaur dark knight in black armour with a red visor slit and a red laser saber, a tattered black cape.', SWING),
  b_hallan: BOSS('KING HALLAN: a possessed old centaur king in purple and gold armour, a crown, a huge ornate axe, cold violet light in his eyes.', 'idle; wind-up with the axe raised overhead; strike with a crushing chop.'),
  b_materia: BOSS('MOTHER MATERIA: a towering horde queen made of pink cables, ribbons of synthetic flesh and porcelain plates, with long grasping claws and a cracked porcelain mask for a face.', 'idle swaying; wind-up arms and cables rising; strike lashing forward.'),
  b_curator: BOSS('THE CURATOR: an archive machine intelligence enthroned in a tower of old monitors and filing drawers, one huge glowing violet eye in the centre.', 'idle; wind-up the eye charging with light; strike firing a violet beam.'),
  b_wardragon: BOSS('THE WARDRAGON: a colossal dragon welded together from tanks, broadcast towers and armoured plates, glowing red and pink seams, huge jaws.', 'idle looming; wind-up rearing back with the jaws glowing; strike breathing a torrent of plasma.'),
  b_anchor: BOSS('THE ANCHOR: a giant broadcast machine with a huge old television for a head showing a static face, cable arms and a heavy body.', 'idle; wind-up screen flaring and arms raising; strike blasting static lightning.'),
  // ---------- portraits for the new faces (same look as cf/src, which are shown as style references) ----------
  WINGNUT: PT('WINGNUT, an 81-year-old inventor with wild white hair escaping a battered leather flying cap and brass goggles pushed up, a huge delighted gap-toothed grin, a grease-stained orange flight jacket, homemade wings of pylon struts and solar panels rising behind his shoulders.', 'sky blue'),
  'WINGNUT+': PT('WINGNUT, the same old inventor (the first attached image is him; keep the same face, cap, goggles and grin), now a SKY LORD: a polished brass-and-orange flight harness, his wings rebuilt grand and gleaming, a little medal on the jacket, the proudest old man alive.', 'sky blue', 'WINGNUT'),
  KIPPER: PT('KIPPER, a cheerful little ghost tourist: a white bedsheet ghost with two round eye holes, a straw sun hat, a camera on a strap, a teal tourist shirt pulled over the sheet, a fold-out map, beaming.', 'yellow'),
  // ---------- the interface: one sheet of icons, painted like the battle art ----------
  icons: ['ui', `A sheet of exactly 24 game interface icons for a 1992 Sega Mega Drive tactical RPG, painted in the same 16-bit style as the attached battle sprites: bold dark outlines, cel shading with 3-4 tone ramps lit from the top left, chunky readable shapes, polished chrome, gold and glowing cyan. ${WORLD} Lay them out in a strict grid of 6 columns and 4 rows; every icon is centred in its own equal square cell and fills most of it, with clear magenta space between cells. Flat pure magenta (#FF00FF) background everywhere. No text, no labels, no numbers, no grid lines, no frames around the icons. In reading order (left to right, top row first): ROW 1: 1 ATTACK: two crossed laser sabers with glowing cyan blades; 2 MAGIC: a short staff topped with a glowing violet spell orb and sparkles; 3 ITEM: a leather satchel with a gold buckle; 4 STAY: a round chrome shield with a gold rim; 5 SEARCH: a brass magnifying glass; 6 CURSOR: a chrome gauntlet hand pointing to the right with one finger. ROW 2: 7 a laser saber (single sword with a cyan beam blade); 8 a long lance with a glowing tip; 9 a long rail rifle; 10 a wooden staff with an antenna orb; 11 a pair of glowing energy claws; 12 a big chainsaw axe. ROW 3: 13 a heavy riveted arm cannon; 14 a gold ring with a red gem; 15 a white medkit box with a red cross; 16 a green circuit chip glowing; 17 a white feathered wing; 18 a blue ether crystal shard. ROW 4: 19 a small potion vial of green antidote; 20 a little rain cloud with silver drops; 21 a stack of gold coins; 22 a rolled parchment scroll with a wax seal; 23 a gold star medal; 24 a cracked chrome skull.`, [path.join(SRC, 'bs', 'a_cent_saber.png'), path.join(SRC, 'bs', 'b_visor.png')]],
  // ---------- battle floors ----------
  bg_waste: BG('a rust-red wasteland of scrub and dead power pylons under an 80s synthwave sunset (pale blue sky, a big striped orange sun on the horizon), cracked red earth for the battle floor.'),
  bg_glass: BG('a crater of fused green glass: glossy green-and-teal glass ground with crystal shards, ruined glass towers on the horizon under a teal dusk sky.'),
  bg_ash: BG('a grey ash plain beside a dead sea of ash, broken broadcast antennas on the horizon, a pale grey sky with a pink sun.'),
  bg_iron: BG('a black iron fortress courtyard with red banners and spiked walls, a dark stone-tiled floor, a blood-red sky.'),
  bg_grid: BG('an eerily perfect suburb: trimmed lawn and pristine white paving for the floor, identical houses and lamp posts on the horizon, a bright cyan sky.'),
  bg_flesh: BG('a pink organic land of bone-white ridges and fleshy ground, a pink cathedral of ribs on the horizon, a magenta dusk sky.'),
  bg_void: BG('a vast stair of purple stone climbing into space, starfield and nebula above, a polished violet stone floor.'),
  bg_hall: BG('the inside of a great stone keep: a perspective floor of stone tiles, pillars and torches along the walls, a high dark ceiling.'),
  bg_deck: BG('the deck of a big skimmer ship on an ash sea: wooden deck planks in perspective, masts and rigging, grey sky and dunes of ash.'),
  bg_temple: BG('the inside of a ruined broadcast temple: a tiled floor, giant dead television screens on the walls glowing faintly green, cables hanging from the dark.'),
};

for (const k in M) if (M[k][0] === 'promo') { const [, base, cls, look] = M[k], b = M[base];
  M[k] = ['bs', `${b[1]} PROMOTED FORM (${cls}): the FIRST attached image is this unit's base sheet; draw the SAME unit in the SAME three poses, camera and colour rules, now grander: ${look}.`, [path.join(SRC, 'bs', base + '.png'), ...b[2]]]; }
if (args.list) { console.log(Object.keys(M).length, 'entries'); process.exit(0); }
const file = k => path.join(SRC, M[k][0], k.replace(/[^A-Z0-9_]+/gi, '_').replace(/_$/, '_p').toLowerCase() + '.png');
for (const d of ['bs', 'bg', 'pt', 'ui']) fs.mkdirSync(path.join(SRC, d), { recursive: true });
const want = Object.keys(M).filter(k => (!only || only.includes(k)) && (args.redo || !fs.existsSync(file(k))));
console.log('to generate:', want.length, want.join(' | ') || '(none)');
function one(name) {
  return new Promise(res => {
    const [, prompt, refs] = M[name];
    const a = ['exec', ...(process.env.CXMODEL ? ['-m', process.env.CXMODEL] : []), '-c', 'model_reasoning_effort=low', '--skip-git-repo-check', '-s', 'read-only'];
    for (const r of refs) a.push('-i', r);
    a.push('--', `Use your built-in image generation tool to create exactly ONE image from this prompt, then stop (do not try to save or copy files; the attached images are only art-style references from a different game: copy their look and camera, never their characters). Prompt: ${prompt}`);
    const t0 = Date.now();
    const p = spawn(process.execPath, [CODEX, ...a], { cwd: SRC, stdio: ['ignore', 'pipe', 'pipe'] }); let out = '';
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', () => {
      const m = /session id:\s*([0-9a-f-]+)/.exec(out), dir = m && path.join(GEN, m[1]);
      const f = dir && fs.existsSync(dir) && fs.readdirSync(dir).filter(x => x.endsWith('.png')).map(x => path.join(dir, x)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
      if (f) { fs.copyFileSync(f, file(name)); console.log('ok', name, ((Date.now() - t0) / 1000 | 0) + 's'); }
      else console.log('FAIL', name, out.slice(-400).replace(/\s+/g, ' '));
      res();
    });
  });
}
(async () => { const q = want.slice(); await Promise.all(Array.from({ length: JOBS }, async () => { while (q.length) await one(q.shift()); })); console.log('done'); })();
