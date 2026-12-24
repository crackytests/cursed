// GATEBOX: LIFE IN THE UNDERCITY (gatebox/)
// 1991-1994 Japanese dark biomechanical-scrapyard cyberpunk OVA & 68k-X CG art pipeline via Codex CLI imagegen.
// Usage: node tools/gbgen.js [wave=1|2|3|4|5|6] [only=name,name] [jobs=4] [force=1] [list=1]
'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'gatebox', 'src');
const REF = path.join(ROOT, 'ref');
const GEN = path.join(os.homedir(), '.codex', 'generated_images');
const CODEX = path.join(process.env.APPDATA || '', 'npm', 'node_modules', '@openai', 'codex', 'bin', 'codex.js');

const args = Object.fromEntries(process.argv.slice(2).map(s => s.split('=')));
const only = args.only ? args.only.split(',') : null;
const waveFilter = args.wave ? String(args.wave).split(',') : null;
const JOBS = +(args.jobs || 4);
const FORCE = !!args.force;

const NO_TEXT = 'CRITICAL: NO text, NO letters, NO numbers, NO kanji, NO signage words, NO logos, NO speech bubbles, NO UI, NO borders, NO frames, NO watermarks.';

const STYLE_BG = (scene, pal) =>
  `1991-1994 Japanese dark cyberpunk OVA and mature manga painted key background art for a classic X68000 / PC-98 computer RPG: dense hyper-detailed architectural perspective, cluttered brutalist wet concrete megastructures, tangled overhead industrial cables, venting steam pipes, corroded riveted steel girders, and baroque biomechanical ribbed conduits; crisp hand-inked G-pen outlines with heavy black ink shadow blocks and fine cross-hatching, rich atmospheric analog gouache painting, palette dominated by ${pal}. Scene: ${scene} NO foreground portrait characters unless distant tiny silhouettes. ${NO_TEXT} Landscape 3:2.`;

const STYLE_CG = (scene, pal) =>
  `1991-1994 Japanese dark cyberpunk OVA dramatic event CG painting for a classic X68000 / PC-98 RPG: kinetic intense composition, dense hand-inked G-pen linework, heavy black ink shadows and cross-hatching, gritty realistic human proportions, intricate salvaged mechanical prosthetics and baroque biomechanical ribbed armor details, rich atmospheric analog gouache shading, palette dominated by ${pal}. Scene: ${scene} ${NO_TEXT} Landscape 3:2.`;

const STYLE_PORT = (desc) =>
  `1991-1994 Japanese dark cyberpunk OVA and mature manga character bust portrait for a classic X68000 / PC-98 RPG: ONE character alone, head-and-shoulders to mid-torso standing three-quarter view facing slightly left, centered with generous top and side margin, on a COMPLETELY SOLID FLAT UNIFORM DARK SLATE-GRAY (#3c4048) background with ZERO texture, ZERO steam, ZERO vignette, ZERO floor shadow, ZERO border. Crisp hand-inked black G-pen outlines with fine ink cross-hatching, realistic gritty proportions, intense expressive dark manga eyes with tiny sharp white ink glints, intricate weathered industrial clothing and biomechanical cybernetic details, rich muted analog gouache cel-shading. Subject: ${desc} ${NO_TEXT} Square 1:1.`;

// [wave, prompt, optionalRefPath]
const M = {
  // ==================== WAVE 6: finales, New Year, RERUN (9) ====================
  cg_fin_table: [6, STYLE_CG(
    'A tense midnight summit of an undercity crime syndicate around a long table made of a salvaged freight door in a rain-dripping smuggler tunnel: hard-faced bosses in patched coats, one with a rusted prosthetic arm, an empty chair at the head of the table facing the viewer, hanging lamps, crates steaming behind them. The important subject sits in the upper half of the frame; the lower half is simple floor, table or shadow.',
    'lamp amber, rust red, teal rain haze, ink black'
  )],
  cg_fin_hearing: [6, STYLE_CG(
    'A lone undercity resident seen from behind standing at the center of a vast obsidian and brass corporate hearing chamber, three tiers of shadowed executives behind tall desks looking down, one cold window wall showing polluted night sky, a single overhead light. The important subject sits in the upper half of the frame; the lower half is simple floor, table or shadow.',
    'obsidian black, polished brass, cold magenta, pale lamplight'
  )],
  cg_fin_gate: [6, STYLE_CG(
    'The instant a colossal corporate bulkhead gate is forced open by a crowd of undercity workers with cutting torches and pry bars, white light and steam pouring through the crack, behind it rows of translucent sleeping pods with lids beginning to rise, a lone figure in front with an arm raised. The important subject sits in the upper half of the frame; the lower half is simple floor, table or shadow.',
    'torch orange, phosphor green, pale cyan pod light, wet black'
  )],
  cg_fin_charter: [6, STYLE_CG(
    'A whole neighborhood crammed into the atrium of a half-buried 1990s shopping mall at night, lit by paper lanterns and noodle steam, people standing on broken escalators, a long hand-made banner cloth with no writing hanging above a table where one person leans down to sign a large sheet, everyone leaning in to watch. The important subject sits in the upper half of the frame; the lower half is simple floor, table or shadow.',
    'lantern amber, warm noodle steam, weathered teal concrete, soft red'
  )],
  cg_fin_signal: [6, STYLE_CG(
    'A lone figure wired into a towering wall of old CRT televisions in a flooded cable vault, chalk diagrams glowing on the concrete all around, a huge crack in the wall behind splitting open with red light turning to bone white, every screen showing the same burst of static. The important subject sits in the upper half of the frame; the lower half is simple floor, table or shadow.',
    'phosphor green, blood red, bone white chalk, deep indigo'
  )],
  cg_fin_road: [6, STYLE_CG(
    'A battered smuggler van airborne through an exploding barrier at a desert interstate checkpoint at night, headlights blazing, crates tumbling out of the open rear doors, patrol lights scattering behind, a colossal megacity tower shrinking on the horizon under a sky full of stars. The important subject sits in the upper half of the frame; the lower half is simple floor, table or shadow.',
    'headlight amber, desert violet, turquoise tail glow, ink black'
  )],
  cg_fin_menu: [6, STYLE_CG(
    'A giant fast-food boulevard at night in a purple corporate food city, every enormous illuminated menu board going blank and dark at once, a crowd in the street sharing home-cooked food from pots and folding tables under strings of small bulbs, steam rising, faces lit warm. The important subject sits in the upper half of the frame; the lower half is simple floor, table or shadow.',
    'franchise purple, warm bulb gold, teal soda glow, soft black'
  )],
  cg_newyear: [6, STYLE_CG(
    'New Year night on the roof ducts of an undercity slum far beneath a megacity: a small group of neighbors sharing a blanket and steaming noodle bowls, looking up at sparks falling from the layers above like fireworks through a gap in the concrete ceiling. The important subject sits in the upper half of the frame; the lower half is simple floor, table or shadow.',
    'spark gold, deep blue concrete, lantern amber, faint magenta'
  )],
  cg_rerun: [6, STYLE_CG(
    'A dim back room in an undercity squat: three adults slumped on old mall benches, faces blissful and empty, lit by a soft golden glow from small glass vials in their hands, a faint ghostly sunny suburban street projected over the wet concrete wall behind them like a dream leaking out, uneasy and sad mood. The important subject sits in the upper half of the frame; the lower half is simple floor, table or shadow.',
    'sickly gold, bruised violet, damp concrete grey, ink black'
  )],

  // ==================== WAVE 1: Title Key Art & 8 Undercity Locations (9) ====================
  bg_title: [1, STYLE_BG(
    'A breathtaking towering subterranean megacity canyon at night looking up from the lowest scrap-iron slums toward an impossibly high colossal concrete-and-steel corporate spire disappearing into polluted clouds: multi-tiered corrugated apartments bolted onto giant structural pillars, crisscrossing steel catwalks, tangled giant biomechanical ribbed coolant conduits dripping steam, glowing sodium-amber street food stalls far below, and a lone silhouetted drifter in a tattered high-collar work coat standing on a wet steel balcony rail in the lower right foreground gazing upward.',
    'deep oil-slate indigo, oxidized iron gray, blazing sodium-amber streetlight glow, and rusted vermilion'
  )],
  bg_tenement: [1, STYLE_BG(
    'Inside a cramped subterranean concrete sleeping capsule apartment in a stacked megacity under-slum: raw cast-concrete bunk alcove wired with exposed braided coolant hoses and ribbed biomechanical ventilation ducts, a dented steel desk holding a glowing warm-amber vintage CRT computer monitor, stacked instant ration tins, wet condensation pipes overhead, and a narrow grimy slit window showing glowing distant neon girders outside.',
    'cold concrete charcoal, damp slate blue, warm sodium desk-lamp amber, and sickly CRT phosphor green'
  )],
  bg_mall: [1, STYLE_BG(
    'The Buried Prototype Mall beneath a corporate megacity: the cavernous half-crushed atrium of an abandoned 1990s shopping mall whose broken skylights are pierced by colossal concrete foundation pillars supporting the newer city above; old recessed storefronts converted into cluttered scrap-iron stalls and makeshift apartments draped with laundry cables, a glowing steam-filled corner noodle counter with hanging red paper lanterns, and wet cracked terrazzo floors reflecting warm amber and teal light.',
    'weathered concrete teal, oxidized rust brown, warm lantern orange-amber, and deep shadow indigo'
  )],
  bg_foundry: [1, STYLE_BG(
    'Vast brutalist subterranean biomechanical ration foundry and scrap metalworks: towering riveted steel hydraulic presses, overhead iron gantry cranes, glowing orange molten slag chutes, conveyor belts lined with unmarked silver protein ration cans, heavy ribbed rubber-and-steel steam ducts, drifting sparks and dense industrial haze under harsh hanging sodium floodlamps.',
    'molten furnace orange, soot obsidian, dark rusted iron, and cold steel gray'
  )],
  bg_baja: [1, STYLE_BG(
    'A rain-slicked subterranean freight sluice and smuggler loading bay at the edge of a corporate megacity: colossal half-raised blast doors opening onto a fog-choked ruined elevated interstate highway at twilight, a battered boxy armored cargo hover-van parked under flickering amber warning strobes, stacked insulated thermal food crates and bright cyan coolant drums, wet steel floor grates and billowing exhaust steam.',
    'midnight rain slate, hazard sodium amber, vivid Baja-cyan coolant highlights, and gunmetal charcoal'
  )],
  bg_clinic: [1, STYLE_BG(
    'A cluttered underground cybernetic ripper-clinic and biomechanical junkyard workshop: a worn hydraulic surgical chair beneath a multi-armed articulating brass inspection lamp, steel wall racks hung with salvaged bone-white ceramic servo-arms, ribbed flexible hydraulic tendons, exposed circuit spines, glass specimen jars, and stacked green-glowing oscilloscope diagnostic monitors amidst heavy shadow.',
    'aged bone ivory, dark oil-green shadow, cold surgical steel, and eerie oscilloscope emerald'
  )],
  bg_vault: [1, STYLE_BG(
    'The flooded Sub-Conduit Broadcast Vault deep beneath an ancient ruined mall: a dark cathedral-like subterranean server chamber with ankle-deep black reflective water, rusted iron pillar trusses, a towering jury-rigged monolith of vintage CRT monitors glowing emerald-green wired into thick braided umbilical cables, and glowing geometric occult chalk diagrams drawn on a dry concrete dais facing a faint pulsing crimson mist crack in the rear bulkhead.',
    'abyssal shadow black, luminous CRT emerald-cyan, dark corroded bronze, and eerie deep crimson'
  )],
  bg_pods: [1, STYLE_BG(
    'The Middle Layer Sleeping Mainframe Cathedral inside a corporate megacity: a dizzying vertical gothic-industrial chasm of dark steel balconies and catwalks where hundreds of translucent biomechanical chrysalis sleeping pods hang in vertical honeycombs, wired by pulsing ribbed umbilical conduits into towering dark central data monoliths bathed in cold eerie cyan-violet mist and pale diagnostic lights.',
    'cold mainframe slate-blue, eerie cryogenic cyan, bruised violet shadow, and pale ivory highlights'
  )],
  bg_spire: [1, STYLE_BG(
    'The Lower Spire Compliance Checkpoint separating the slums from the upper corporate city: an intimidating monumental brutalist lobby of polished black obsidian stone, towering brushed-brass security bulkheads, stark geometric biometric scanner arches bathed in harsh cold white halogen shafts, immaculate tiled floors reflecting armored automated sentry pedestals, and a massive sealed elevator gate at the far end.',
    'polished obsidian black, cold halogen white-blue, burnished corporate brass, and stark crimson warning accents'
  )],

  // ==================== WAVE 2: 2 Player Busts + 16 Living Citizens (18) ====================
  p_player_drifter: [2, STYLE_PORT(
    'Young adult undercity drifter with messy dark windblown ink hair, sharp watchful eyes with determined grit, a small bandage across the bridge of the nose, wearing a battered oil-stained dark olive-charcoal high-collar utility jacket over a ribbed grey knit shirt, buckled leather shoulder strap, and scratched metal transit tag.'
  )],
  p_player_tech: [2, STYLE_PORT(
    'Scrappy young adult undercity scrap-technician with short cropped black hair, brass-and-steel optical magnifying goggles pushed up on their forehead, grease smudge on cheekbone, sharp keen eyes, wearing a heavy charcoal-and-ochre insulated canvas work vest with exposed tool pouches and biomechanical wrist brace.'
  )],
  p_kiki: [2, STYLE_PORT(
    'KIKI BAJA, tough charismatic young woman inter-city food smuggler in gritty scrap-cyberpunk style: windswept dark indigo-black hair tied back loosely, fierce confident smirk, sharp ink eyes, wearing a battered scuffed leather-and-cobalt armored courier bomber jacket with a high popped shearling-and-steel collar, teal bandana around neck, and glowing cyan thermal cargo gauge clipped to strap.'
  )],
  p_ghost: [2, STYLE_PORT(
    'Based on the attached character reference, SPOOKY GHOST reimagined in dark 1992 baroque biomechanical cyberpunk manga style: a compact haunted automaton constructed from weathered tarnished brass plates, bone-ivory ceramic shoulder ribs, and coiled dark copper cables, housing a swirling translucent icy-cyan spectral phantom head with expressive hollow dark oval eyes and a mischievous theatrical grin floating above an armored rune-etched metallic collar.'
  ), path.join(REF, 'spooky ghost.webp')],
  p_face: [2, STYLE_PORT(
    'Based on the attached character reference, ORIGINAL FACE reimagined in gritty 1992 biomechanical cyberpunk OVA style: a weathered heavy industrial steel CRT monitor head mounted atop a dense bundle of ribbed black hydraulic cables, riveted metal chassis collar, and exposed cooling fins; across the curved dark glass screen glows an expressive emerald-green and cyan pixel-line human face with weary knowing eyes.'
  ), path.join(REF, 'old-face.webp')],
  p_yoko: [2, STYLE_PORT(
    'Based on the attached character reference, EARLY YOKO reimagined in gritty 1992 scrapyard cyberpunk manga style: a poised young female prototype diagnostic android with chin-length dark chestnut-indigo hair, serene sharp ink eyes, subtle hairline ceramic panel seams along her jaw and neck, wearing a weathered cobalt-blue and ivory utility lab-tunic with brass clasp and a fine mechanical optical earpiece.'
  ), path.join(REF, 'warworld  yoko.webp')],
  p_carl: [2, STYLE_PORT(
    'Based on the attached character reference, CARL DENTON reimagined in gritty 1992 dark cyberpunk manga style: a small nervous green-skinned humanoid dock courier with large expressive anxious ink eyes, a slightly faded backwards dark-charcoal cap, wearing an oversized grease-stained olive industrial courier jumpsuit with a crooked burgundy tie and a blank laminated chest ID badge.'
  ), path.join(REF, 'carl.png')],
  p_linda: [2, STYLE_PORT(
    'Based on the attached character reference, COMMISSIONER LINDA-09 reimagined in sharp 1992 dark biomechanical cyberpunk OVA style: an imperious cold-eyed corporate executive woman with voluminous swept bubblegum-pink inked hair, razor-sharp narrowed magenta eyes, porcelain pale shadowed cheekbones, wearing an architectural pitch-black and crimson-trimmed high-collared biomechanical corporate mantle with gleaming chrome collar clasps.'
  ), path.join(REF, 'CEO Linda.png')],
  p_marrow: [2, STYLE_PORT(
    'DR. MARROW, gaunt middle-aged underground cybernetic ripper-doctor: sunken intense eyes behind an asymmetrical brass-and-bone articulated magnifying visor-loupe over one eye, messy silver-streaked black hair, wearing a stained dark surgical leather apron over a baroque bone-white ribbed biomechanical neck brace and exposed hydraulic tubing.'
  )],
  p_kuroda: [2, STYLE_PORT(
    'FOREMAN KURODA SATO, broad-shouldered weathered foundry union veteran in his late forties: grim resolute eyes, buzzed salt-and-pepper hair, a heavy riveted gunmetal-steel mechanical lower jaw prosthetic bolted cleanly into his cheek, dark welding goggles around his neck, wearing a soot-darkened heavy canvas foundry jacket with reinforced steel shoulder plates.'
  )],
  p_vex: [2, STYLE_PORT(
    'VEX RUST-KNIFE KOGA, menacing scrap-gang boss in baroque biomechanical punk style: sharp angular scarred face with a cruel cocky grin, jagged spiked dark hair, wearing an intimidating asymmetrical jacket fused with bone-white armored chitin shoulder ridges, rusted steel rivets, dark leather straps, and coiled chain links.'
  )],
  p_sera: [2, STYLE_PORT(
    'SERA VOSS, fierce young revolutionary pamphleteer and pirate broadcaster: sharp defiant dark eyes, unkempt shoulder-length raven hair tucked behind one ear with an old wire-earpiece, smudge of printer ink on her cheek, wearing a worn olive-and-rust hooded industrial parka with strapped radio handset and utility satchel.'
  )],
  p_hector: [2, STYLE_PORT(
    'HECTOR VANCE, stressed ambitious corporate junior compliance auditor in his thirties: slicked-back dark hair with a loose damp strand, sharp nervous eyes with a polished chrome biometric monocle-lens over his right eye, sweating brow, wearing an immaculate tight high-collared dark charcoal corporate tunic with brass lapel pin and burgundy cravat.'
  )],
  p_tama: [2, STYLE_PORT(
    'OBA-CHAN TAMA, shrewd tough-hearted elderly noodle stall matriarch of the buried mall: deeply lined expressive warm-yet-fierce weathered face, tied dark cloth head-bandana, chunky thick brass-rimmed cyber-reading spectacles perched on her nose, wearing a faded indigo cook jacket with rolled sleeves and an oil-spotted heavy canvas apron.'
  )],
  p_niko: [2, STYLE_PORT(
    'NIKO WIRE REN, wiry sharp-eyed teenage undercity pod-splicer and data hacker: lean intense youth with dark braided hair woven with thin colorful optic-fiber data cables, cracked orange-tinted scrap-racer goggles resting on his brow, wearing a patched oversized dark slate tech-vest with dangling copper jack plugs.'
  )],
  p_gant: [2, STYLE_PORT(
    'OFFICER GANT, weary grizzled veteran corporate riot patrolman in his forties: tired shadowed eyes, five-o-clock stubble, scar across eyebrow, wearing heavy scratched matte-black brutalist riot chest armor with riveted shoulder pauldrons, high armored gorget, and a cracked visor helmet tucked under his arm.'
  )],
  p_mina: [2, STYLE_PORT(
    'MINA KUJO, hardworking exhausted young ration-factory assembler in her early twenties: earnest hopeful dark eyes with faint tired shadows underneath, dark hair tied back with a faded cloth headband, smudge of grease on her cheek, wearing faded blue-grey heavy factory coveralls over a worn cream undershirt.'
  )],
  p_null: [2, STYLE_PORT(
    'BROTHER NULL, eerie subterranean conduit scavenger and biomechanical fringe mystic: draped in a hooded dark oilcloth cowl structured over ribbed bone-ivory biomechanical cable-vertebrae along the shoulders, lower face wrapped in dark respirator gauze, one eye replaced by a dim glowing crimson glass aperture lens.'
  )],

  // ==================== WAVE 3: 5 Dramatic Event & Ending CG Plates (5) ====================
  cg_riot: [3, STYLE_CG(
    'A dramatic nocturnal undercity uprising inside the Buried Prototype Mall: silhouettes of furious workers and punks behind an overturned corrugated-steel barricade lit by blazing orange barrel fires and sparks, confronting an advancing line of towering matte-black riot-armored corporate enforcers with glaring white halogen shields amidst billowing clouds of blue-grey steam and falling flyers.',
    'blazing barricade orange-red, deep soot shadow, harsh riot-shield white, and cold steel blue'
  )],
  cg_heist: [3, STYLE_CG(
    'A high-stakes midnight black-market smuggler ambush in a rain-drenched concrete freight tunnel: bright golden muzzle flashes erupting from behind stacked thermal ration crates and a battered armored hover-van, sparks ricocheting off giant riveted steel support columns and biomechanical coolant pipes in pouring diagonal rain.',
    'nocturnal rain indigo, brilliant muzzle-flash gold, hazard amber, and gunmetal slate'
  )],
  cg_boardroom: [3, STYLE_CG(
    'Corporate Spire Executive Ascension: viewed from behind inside an austere monumental upper-city penthouse of polished black marble and towering glass girders, a lone sharp-shouldered executive silhouette in a high-collared dark coat stands before a vast floor-to-ceiling window overlooking a breathtaking twilight canyon of foggy brutalist megacity towers glowing with amber lights.',
    'twilight corporate violet-slate, obsidian black, burnished brass gold, and distant amber city glow'
  )],
  cg_awakening: [3, STYLE_CG(
    'The Middle Layer Pod-Layer Awakening: inside the colossal vertical biomechanical pod-cathedral, dozens of ribbed translucent chrysalis sleeping pods hiss wide open in billowing clouds of golden-lit cryogenic steam as awakened human silhouettes step onto steel catwalks while warm morning light pours down through cracked upper-city vents.',
    'warm dawn gold, cryogenic cyan mist, deep steel slate, and luminous ivory highlights'
  )],
  cg_alley: [3, STYLE_CG(
    'Tense low-angle undercity back-alley duel at midnight: two scarred street fighters facing off across wet cracked asphalt littered with tangled cables beneath dripping overhead steam pipes and corroded iron fire escapes, backlit by a single harsh sputtering sodium alley lamp casting dramatic elongated black ink shadows.',
    'harsh sodium amber-orange, deep pitch ink shadow, wet asphalt blue-gray, and rusted crimson'
  )],

  // ==================== WAVE 4: GATEBOX 2 — new citizens + new scene plates (8) ====================
  p_rosa: [4, STYLE_PORT(
    'ROSA GORDILLO, sturdy no-nonsense Latina line cook in her late thirties who walked out of a franchise city: thick dark curly hair tied up under a stained red-and-purple fast-food crew visor she wears backwards out of spite, burn scars on her forearms, tired amused eyes, a small gold cross, wearing a faded purple-and-orange franchise crew shirt with the logo patch torn off under a heavy grease-dark canvas apron, a chef knife roll strapped over one shoulder.'
  )],
  p_dez: [4, STYLE_PORT(
    'DEZ PELL, a gentle bewildered man in his mid-forties who just woke up after eleven years asleep in a corporate sleeping pod: pale soft skin that has not seen light, overgrown greying hair and beard trimmed badly with scissors, wide curious kind eyes, faint round cable-port scars at his temples and the base of his neck, wearing a thin translucent hospital-style pod gown under a too-big borrowed second-hand work jacket with someone else\'s name tape on it.'
  )],
  p_mercy: [4, STYLE_PORT(
    'MERCY-09, a domestic corporate care-assistant hologram: a softly glowing amber-and-pale-gold phosphor projection of a gentle young woman with a short neat bob haircut, calm attentive eyes and a small reassuring smile, visible horizontal scanlines and faint wireframe contour lines through her translucent form, wearing a high-collared caretaker uniform with a short cape and a slim 1990s headset microphone; she stands inside a dented brass-and-glass cylindrical projector jar with a riveted base and a coiled power cable.'
  )],
  bg_tenement_care: [4, STYLE_BG(
    'The same cramped subterranean concrete sleeping capsule, but quietly and completely optimized by a corporate care system: every surface wiped spotless and padded in soft cream-white and pale gold, the exposed pipes boxed in behind smooth panels, a perfectly made bunk with folded towels, a warm glowing brass-and-glass hologram projector jar on the desk, a tray with one perfectly portioned meal, and the narrow slit window replaced by a glowing screen showing a calm pastel sky.',
    'soft cream ivory, pale honey gold, quiet sterile blue-grey, and warm amber glow'
  )],
  cg_broadcast: [4, STYLE_CG(
    'Late-night pirate broadcast in a flooded underground cable vault: a towering jury-rigged stack of vintage CRT television monitors glowing emerald green, the central largest screen showing ORIGINAL FACE from the attached reference: a simple glowing green pixel-line cartoon face drawn in thin lines (two eyes, a nose line, a mouth line) mid-sentence, NOT a realistic human face, a cheap microphone on a bent stand in front of it, coiled cables in black ankle-deep water reflecting the green light, chalk geometry on a dry concrete dais, and a single folding chair with a ration tin on it for a guest.',
    'CRT phosphor emerald, abyssal black, wet bronze, and a faint crimson glow'
  ), path.join(REF, 'old-face.webp')],
  cg_pod_wake: [4, STYLE_CG(
    'Close dramatic view inside a vertical sleeping-pod cathedral: one translucent ribbed chrysalis pod hanging open with spilled cryogenic fluid dripping off a steel catwalk, a thin pale bearded man in a pod gown sitting on the grating clutching a borrowed jacket, while a wiry teenager with optic-fiber braids crouches beside him holding a flashlight and staring at the open pod numbered only by a blank glowing tag.',
    'cold cryogenic cyan, bruised violet shadow, pale ivory skin tones, and a warm flashlight amber'
  )],
  cg_kitchen: [4, STYLE_CG(
    'A pirate kitchen opening night inside a half-crushed buried 1990s shopping mall: a converted storefront with a hand-built steel stove made from a foundry drum, steam and flame rising, a tough line cook in a backwards franchise visor plating food onto mismatched plates for a crowd of tired workers, an elderly noodle-stall woman watching with folded arms, warm lantern light against cold concrete pillars.',
    'warm stove orange and lantern amber, cold concrete teal, deep shadow indigo, and chili red'
  )],
  cg_witness: [4, STYLE_CG(
    'Seen from a half-open doorway in a dim undercity stairwell: two people in a private intense moment under a single bare hanging bulb, one gripping the other\'s sleeve, faces half lit, laundry cables and dripping pipes overhead, wet concrete steps, the viewer clearly an unseen bystander partly hidden behind the door frame in the foreground darkness.',
    'single bulb amber, deep ink black, wet concrete blue-grey, and muted rust red'
  )],

  // ---------- WAVE 5: GATEBOX 2 phases 3-4 (City Two, I-80, rivals, fronts) ----------
  bg_gordita: [5, STYLE_BG(
    'The main street of a jointly-owned fast-food corporate megacity at dusk: a long canyon boulevard of stacked strip-mall storefronts climbing twelve stories, every facade a drive-thru window, giant unlit plastic menu boards, glowing purple, magenta and warm orange neon tubes with no readable words, steam from fryer vents, a river of tiny distant residents queueing at windows, teal soda fountains in planters, overhead cable bundles.',
    'franchise purple and magenta neon, fryer orange, teal soda glow, and dusk indigo'
  )],
  bg_plaza: [5, STYLE_BG(
    'An old civic plaza that survived inside a newer corporate food city: a cracked 1990s town square with a dry fountain, faded hamburger-chain red-and-yellow tiles underfoot, a bronze statue with its plaque pried off, folding tables of old people playing cards, the newer neon megastructure towering on every side and leaning over the square, laundry lines strung between lamp posts, late afternoon light.',
    'faded tomato red and mustard yellow tile, warm late-afternoon gold, and towering purple-grey megastructure'
  )],
  bg_window: [5, STYLE_BG(
    'Inside a vast bureaucratic drive-thru ration control center: rows of numbered service windows with sliding glass, conveyor chutes carrying identical paper-wrapped meal parcels, a raised supervisor booth with three different corporate-colored telephones (purple, red, teal), ceiling-hung menu screens showing only food pictograms, a long patient line of residents on foot behind yellow rope, fluorescent tubes.',
    'sterile fluorescent white, franchise purple, warm tray orange, and teal accents'
  )],
  bg_bottling: [5, STYLE_BG(
    'A cathedral-sized soda bottling works: enormous translucent tanks of glowing electric-teal liquid, spiralling bottle conveyor lines, steam, riveted catwalks, tired line workers in hairnets and rubber aprons as small figures, teal light reflecting off wet steel floors, pressure gauges and hoses.',
    'electric radioactive teal, wet steel grey, rubber black, and warning orange'
  )],
  bg_blocks: [5, STYLE_BG(
    'Franchise worker housing blocks in a fast-food city: identical narrow apartment towers made from stacked retired drive-thru kiosks and shipping containers, tiny balconies with potted chili plants and hidden hotplates, laundry, a hand-painted shutter, one window with a real family kitchen glowing warm while every other window glows the same corporate purple, rain.',
    'uniform franchise purple glow, one warm kitchen yellow, rain blue, and rust'
  )],
  bg_lot: [5, STYLE_BG(
    'An empty drive-thru parking lot at three in the morning on the edge of a fast-food megacity: one sodium lamp, a closed drive-thru speaker post glowing faint red, painted arrows on cracked asphalt, an old pickup truck with its tailgate down full of boxes, a few hooded figures sitting on curb stops in a quiet half-circle facing the speaker like a shrine, candles in paper cups, the highway overpass looming behind.',
    'sodium orange, speaker-post red, deep night navy, and candle gold'
  )],
  bg_i80: [5, STYLE_BG(
    'A ruined eight-lane interstate highway crossing a dead desert between two distant corporate megacity domes glowing on opposite horizons: cracked concrete, sun-bleached abandoned cars, a collapsed overpass, a rusted green highway sign with its words worn completely blank, tumbleweeds of cable, a lone armored food van with a broken taillight driving away toward the far glow at dusk.',
    'dusty dusk orange, bleached concrete, far-off city purple and teal glows, and deep blue shadow'
  )],
  cg_kfc_city: [5, STYLE_CG(
    'Arrival at a rumored chicken-chain megacity: a huge shared community fry kitchen under a red-and-white striped tent roof, rows of giant bubbling fryers worked by tired cheerful cooks in paper hats, steam and golden light, families eating real fried chicken at long tables, while high above on a glass sky-bridge executives eat sad grey reheated portions from little microwave boxes, a road-weary traveler with a duffel bag in the foreground looking surprised.',
    'fryer gold and warm red-and-white stripes, steam white, and cold sky-bridge blue-grey above'
  )],
  cg_front: [5, STYLE_CG(
    'Two lines of undercity residents facing each other across the wet floor of a half-buried 1990s shopping mall under broken escalators: on one side workers and neighbors with improvised shields made from shop shutters and pot lids, on the other side corporate riot officers in scratched visored armor with white care-attendants in clean uniforms behind them, a strip of floor between them littered with ration tins, everyone waiting, nobody moving yet, flares.',
    'flare red and amber, riot-visor blue, care-attendant white, and wet concrete grey'
  )],
  p_della: [5, STYLE_PORT(
    'DELLA TRI, a franchise district manager android in a jointly-owned fast-food corporate city: an elegant calm android woman in her apparent forties with a neat silver bob and gentle anxious eyes, wearing a tidy manager blazer in three mismatched panels of purple, red and teal, three different name tags pinned in a row on the lapel with no readable writing, a headset, holding a clipboard with three memos, faint seam lines at her jaw and wrists.'
  )],
  p_hollis: [5, STYLE_PORT(
    'HOLLIS PRATT, a broad weary soda bottling-plant line lead in his fifties: shaved head under a hairnet, thick grey mustache, teal-stained hands and forearms, safety goggles pushed up on his forehead, wearing a rubber apron over a sweat-stained work shirt with the logo patch cut off, a union pin made from a bottle cap, kind stubborn eyes.'
  )],
  p_lupe: [5, STYLE_PORT(
    'LUPE NAVARRO, a fierce warm Latina home cook in her early forties running an illegal kitchen: long black braid with a red bandana, flour on her cheek, gold hoop earrings, rolled sleeves showing a small chili-pepper tattoo, a wooden spoon tucked behind her ear, wearing a hand-sewn apron covered in patches over a faded franchise uniform she has cut the sleeves off of, a knowing half-smile.'
  )],
  p_benny: [5, STYLE_PORT(
    'BENNY OCAMPO, a gentle sleepless late-night mystic of a fast-food city in his thirties: shaggy hair, dark circles, soft serene stare, wearing a hooded thrift windbreaker over a faded night-shift drive-thru uniform, dozens of paper sauce packets and sugar packets sewn onto his jacket like prayer charms, a cardboard paper crown worn crooked, holding a paper cup candle.'
  )],
  p_tico: [5, STYLE_PORT(
    'TICO RUIZ, a quick grinning sauce smuggler in his late twenties: undercut hair with a bleached streak, thin mustache, gold tooth, wearing a padded delivery jacket with dozens of hidden pockets stuffed with little hot-sauce packets, a battered trucker cap, fingerless gloves, a car key on a long lanyard, sly friendly eyes.'
  )],
  p_june: [5, STYLE_PORT(
    'JUNE PARK, a sharp tiny Korean-American woman of seventy-one who remembers the city before the corporations: short white hair, big round glasses, cardigan over a sweatshirt, a reporter notebook and three pens in the pocket, a little cassette recorder on a strap, a stubborn amused expression, liver spots and laugh lines.'
  )],
  p_rival_ozzie: [5, STYLE_PORT(
    'OZZIE KETT, a relentlessly smiling corporate-sponsored opportunity coach hustling in the undercity: young man with perfect gelled hair, huge bright fake smile, a cheap shiny suit with a little spire-shaped corporate pin, a clipboard and a lanyard badge, a compliance scanner holstered on his hip, eyes that do not smile.'
  )],
  p_rival_dee: [5, STYLE_PORT(
    'DOLORES "DEE" VARGA, a heavyset scar-faced street muscle woman in her forties: cropped grey hair, broken nose, a heavy riveted salvage-steel prosthetic right arm, a long canvas duster with stolen contract slips stuck in the band of her hat, chewing on a toothpick, flat unimpressed stare.'
  )],
  p_rival_pim: [5, STYLE_PORT(
    'PIM ASHE, a charming lanky undercity talker in their mid-twenties: messy dyed lilac hair, freckles, a warm disarming grin, mismatched earrings, wearing a patched thrift cardigan over a mesh shirt with a dozen borrowed friendship bracelets on both wrists, holding a little notebook full of everyone\'s names.'
  )],
};

fs.mkdirSync(SRC, { recursive: true });
if (args.list) {
  for (const [k, [w]] of Object.entries(M)) console.log(`  W${w} ${k}`);
  console.log('Total:', Object.keys(M).length);
  process.exit(0);
}

const want = Object.keys(M).filter(k => {
  const [w] = M[k];
  if (only && !only.includes(k)) return false;
  if (waveFilter && !waveFilter.includes(String(w))) return false;
  const dst = path.join(SRC, k + '.png');
  if (!FORCE && fs.existsSync(dst) && fs.statSync(dst).size > 4096) return false;
  return true;
});

console.log(`GATEBOX Codex imagegen queue (${want.length}/${Object.keys(M).length}):`, want.join(', ') || '(none)');
if (!want.length) process.exit(0);

let quotaHit = false;
let okCount = 0, failCount = 0;
const QUOTA_RE = /usage.?limit|quota|rate.?limit|too many requests|\b429\b|billing|credits?.?exhausted|try again later|hit your limit|out of|limit reached|exceeded/i;

function one(name) {
  if (quotaHit) return Promise.resolve();
  return new Promise(res => {
    const [, prompt, ref] = M[name];
    const a = [
      'exec',
      ...(process.env.CXMODEL ? ['-m', process.env.CXMODEL] : []),
      '-c', 'model_reasoning_effort=low',
      '--skip-git-repo-check',
      '-s', 'read-only',
    ];
    if (ref && fs.existsSync(ref)) a.push('-i', ref, '--');
    a.push(`Use your built-in image generation tool to create exactly ONE image from this prompt, then stop (do not try to save or copy files${ref ? '; use the attached image only as a loose character likeness reference while transforming them fully into the requested gritty dark 1992 biomechanical cyberpunk style' : ''}). Prompt: ${prompt}`);
    const t0 = Date.now();
    const p = spawn(process.execPath, [CODEX, ...a], { cwd: SRC, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    p.stdout.on('data', d => out += d);
    p.stderr.on('data', d => out += d);
    p.on('close', () => {
      const m = /session id:\s*([0-9a-f-]+)/.exec(out);
      const dir = m && path.join(GEN, m[1]);
      const f = dir && fs.existsSync(dir) && fs.readdirSync(dir)
        .filter(x => /\.(png|jpg|jpeg|webp)$/i.test(x))
        .map(x => path.join(dir, x))
        .filter(fp => fs.statSync(fp).size > 4096)
        .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
      if (f) {
        fs.copyFileSync(f, path.join(SRC, name + '.png'));
        okCount++;
        console.log(`  OK   ${name.padEnd(18)} ${((Date.now() - t0) / 1000 | 0)}s`);
      } else {
        failCount++;
        const tail = out.slice(-420).replace(/\s+/g, ' ');
        console.log(`  FAIL ${name.padEnd(18)} ${tail}`);
        if (QUOTA_RE.test(out)) {
          quotaHit = true;
          console.log('  [QUOTA_HIT] Codex imagegen quota/rate limit reached — pausing queue immediately.');
        }
      }
      res();
    });
  });
}

(async () => {
  const q = want.slice();
  await Promise.all(Array.from({ length: JOBS }, async () => {
    while (q.length && !quotaHit) {
      const next = q.shift();
      if (next) await one(next);
    }
  }));
  console.log(`SUMMARY: ok=${okCount} fail=${failCount} quotaHit=${quotaHit}`);
  process.exit(quotaHit ? 2 : 0);
})();
