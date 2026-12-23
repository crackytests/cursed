// KING OF WARDRAGON PASS (kdp/) — 1970s-80s Franco-Belgian sci-fi bande dessinee art generation via Codex CLI imagegen.
// Usage: node tools/kdpgen.js [only=name,name] [jobs=5] [force=1] [list=1]
'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'kdp', 'src');
const GEN = path.join(os.homedir(), '.codex', 'generated_images');
const CODEX = path.join(process.env.APPDATA || '', 'npm', 'node_modules', '@openai', 'codex', 'bin', 'codex.js');

const args = Object.fromEntries(process.argv.slice(2).map(s => s.split('=')));
const only = args.only ? args.only.split(',') : null;
const JOBS = +(args.jobs || 5);
const FORCE = !!args.force;

const WORLD = 'Far-future post-war desert science-fantasy world centuries after an ancient conflict: colossal rusted iron machine ribs jutting from ochre canyons, chrome-bodied centaur riders, hooded clerics with vintage glass CRT screens for heads, luminous translucent sheet-spirits inside brass salvage walkers, porcelain-and-chrome androids, little green-skinned desert couriers, turquoise glass flats, leaning rusted radio spires, and terraced mineral adobe settlements.';

const STYLE_WIDE = `1970s-1980s European Franco-Belgian science-fiction graphic novel painting (classic ligne claire heavy-paper comic album art): razor-sharp fine black dip-pen ink linework with intricate cross-hatching and mineral dot stippling, hand-painted luminous watercolor, chalk-pastel and weathered gouache washes, iconic palette of sunlit ochre parchment, desert cerulean turquoise, terracotta canyon rust, oxidized slate-blue, weathered charcoal, and muted crimson accents, melancholic poetic post-industrial grandeur, full bleed edge-to-edge. CRITICAL: NO text, NO letters, NO numbers, NO speech bubbles, NO borders, NO frames, NO logos, NO watermarks. Wide landscape 16:9. ${WORLD}`;

const STYLE_PORT = `1970s-1980s European Franco-Belgian science-fiction graphic novel character bust portrait (classic ligne claire comic album painting): exquisite fine black dip-pen ink linework, delicate stipple hatching, hand-painted chalk-pastel and watercolor gouache shading, cool porcelain-pale highlights paired with oxidized slate-blue shadows and warm sunlit ochre, terracotta, and desert turquoise accents, expressive poetic stillness, textured painterly atmospheric backdrop filling the entire frame edge-to-edge. CRITICAL: NO text, NO letters, NO numbers, NO speech bubbles, NO borders, NO frames, NO watermarks. Square 1:1. ${WORLD}`;

const STYLE_SCENE = `1970s-1980s European Franco-Belgian science-fiction graphic novel narrative illustration (classic ligne claire comic album art): crisp fine black dip-pen technical ink linework, expressive cross-hatching and rock stippling, painterly watercolor and chalk-pastel washes in sunlit ochre, cerulean turquoise sky, terracotta rust, oxidized slate-blue, bruised plum twilight, and warm amber highlights, rich architectural storytelling composition, full bleed edge-to-edge. CRITICAL: NO text, NO letters, NO numbers, NO speech bubbles, NO comic panel borders, NO watermarks. Landscape 4:3. ${WORLD}`;

const STYLE_MYTH = `1970s-1980s European Franco-Belgian visionary surrealist astral graphic novel painting: luminous mythic desert-and-cosmos dreamscape, crisp fine black dip-pen ink contours with stippled shading, floating geometric monoliths, radiant turquoise, antique gold, ochre, rose-quartz, and deep indigo watercolor and chalk-pastel washes, sacred cosmic awe and poetic stillness, full bleed edge-to-edge. CRITICAL: NO text, NO letters, NO numbers, NO borders, NO watermarks. Landscape 4:3.`;

const M = {
  // ---- 3 Core Panoramas & Map (16:9) ----
  title_keyart: `${STYLE_WIDE} Subject: Sweeping epic vista of a vast desert canyon pass at golden-slate dusk — on a foreground terracotta mesa ridge, three cloaked chrome centaur riders (human upper bodies in weathered ochre scarves and scratched steel pauldrons joined to sleek articulated chrome horse bodies) pause beside a lone hooded CRT-screen mystic, gazing across an immense sunlit canyon where the colossal bleached iron ribs of a fallen ancient machine shelter a terraced lantern-lit oasis settlement; far beyond rise shimmering turquoise glass flats, distant leaning radio antenna spires, and a massive pale crescent moon in a painterly turquoise-and-slate sky.`,

  tula_panorama: `${STYLE_WIDE} Subject: Architectural panoramic view of Signal-Rib Hold, a post-war clan settlement nestled snugly inside the curving colossal rusted iron ribcage of a fallen ancient titan on a desert canyon plateau: warm ochre adobe-and-steel terraced houses stacked along the ribs, a central tall stone-and-iron beacon tower burning with a turquoise-amber signal flame, spinning canvas wind-vanes, a terraced green hydroponic oasis garden on the left, a stone corral with chrome-limbed steeds and riders on the right, distant layered red-ochre mesas and turquoise haze.`,

  pass_map: `1970s-1980s European Franco-Belgian graphic novel illustrated overhead cartographic fantasy-scifi terrain map painted on warm sun-aged ochre parchment paper with fine black dip-pen ink contours, topographic cross-hatching, and delicate watercolor washes. CRITICAL: ABSOLUTELY NO text, NO words, NO letters, NO numbers, NO labels, NO compass letters, NO legend boxes, NO borders — pure illustrated landscape cartography only! Wide landscape 16:9. Distinct illustrated terrain zones across the map: upper-center dramatic dark jagged canyon walls with a half-buried colossal iron ridge; upper-left shimmering pale turquoise-emerald fractured glass flats; far-left swirling rust-orange and slate-blue dry sand dunes with faint skimmer tracks; center lush canyon basin crossed by an ancient cracked stone highway and monumental curved fallen iron ribs sheltering a tiny terraced settlement; right-center dense valley of leaning rusted steel radio spires; lower-right pristine concentric alabaster terraced rings and geometric emerald gardens; lower-center pale chalky basin with rose-quartz arches; lower-left dark iron-fortified rocky ridge road.`,

  // ---- 14 Council Adviser & Notable Portraits (1:1) ----
  p_kestrel: `${STYLE_PORT} Subject: KESTREL, a weathered fifty-year-old chrome centaur marshal bust: noble sun-creased angular face with cool pale-blue eyes, silver-white hair tied in a rough braid, faded indigo desert scarf wrapped over scarred titanium-and-cerulean shoulder armor with brass rivets, resting an oxidized steel lance shaft beside his shoulder, sunlit terracotta canyon cliff backdrop.`,

  p_vesper: `${STYLE_PORT} Subject: SISTER VESPER, a serene desert cleric whose head is a compact weathered ivory-and-brass vintage glass cathode-ray monitor framed inside an ochre linen monastic hood; on her glowing pale-turquoise glass screen appears a minimalist hand-inked peaceful eye and delicate golden waveform line; she wears layered terracotta-and-slate vestments with brass rosary relays against a warm candlelit shrine wall.`,

  p_shroud: `${STYLE_PORT} Subject: UNCLE SHROUD, an enigmatic astral spirit inhabiting an antique brass-and-slate mechanical salvage walker: a gracefully draped sun-bleached off-white linen cloth floating inside a high glass-and-brass armored cockpit collar with braided copper cables, two expressive dark hollow oval eye-slits behind slightly tilted round amber-tinted antique wire spectacles, poetic sly composure against twilight indigo radio towers.`,

  p_coraline: `${STYLE_PORT} Subject: CORALINE-7, a thoughtful free porcelain-and-chrome android surgeon-mender: pale serene woman in her thirties with voluminous dusty rose-pink hair swept up in a practical loose ponytail, faint inked hairline seam-lines of oxidized silver along her cheekbone and neck collar, wearing a tailored patched terracotta-and-charcoal apothecary jacket with delicate brass stitching needles clipped to the lapel, warm plaster alcove backdrop.`,

  p_pip: `${STYLE_PORT} Subject: PIP THE GREEN, a shrewd earnest little green-skinned desert courier factor: compact moss-emerald humanoid traveler with large glossy obsidian-black eyes, fine expressive ink lines, battered ochre leather aviator cap with brass goggles pushed up on the forehead, wearing a slate-blue vest crossed with waxed canvas mail-satchel straps and holding a tiny brass astrolabe, dusty sunlit desert trade-post backdrop.`,

  p_claxon: `${STYLE_PORT} Subject: FORGEMASTER CLAXON, a burly industrial artisan whose head is an ornate weathered cast-bronze acoustic horn speaker welded onto a heavy armored iron collar wrapped in a frayed crimson desert scarf, faint warm amber pilot-light glowing deep inside the brass horn mesh, soot-smudged leather smith apron with drifting forge embers against oxidized blue-grey foundry steel.`,

  p_celeste: `${STYLE_PORT} Subject: CELESTE-IV, a former archival administrator woman of serene melancholy: immaculate cool alabaster complexion, sleek jet-black chin-length bobbed hair, delicate gold geometric arc resting above her eyebrows, faint translucent cerulean holographic ring floating behind her head, wearing a high-collared ivory-and-slate architectural tunic inside a sunlit white geometric archway.`,

  p_sable: `${STYLE_PORT} Subject: SABLE GLASS-EYE, a sharp-eyed desert rail-scout from the Glass Flats: lean sun-weathered woman with windswept storm-grey hair streaked with sea-green, an intricate brass-and-emerald optical glass monocle lens fitted cleanly over her left eye, high-collared weathered jade armor plates under a sand-colored desert cloak, crystalline turquoise glass cliffs behind her.`,

  p_tarn: `${STYLE_PORT} Subject: TARN THE RED-VISOR, a stoic exiled chrome lancer tactician: sharp angular face half-concealed by an antique scarred crimson-glass tactical visor-band across his eyes, weathered charcoal-and-silver knight collar plates, tattered burnt-ochre mantle over broad shoulders, moody slate-blue industrial twilight backdrop.`,

  p_marrow: `${STYLE_PORT} Subject: ELDER MARROW, an ancient desert lore-seer: slender draped figure wearing a pale bone-ivory smooth ceramic mask decorated with intricate black ink stipple dots and a single vertical turquoise tear-line, wrapped in weathered plum-and-ochre desert shawls, holding a softly glowing antique glass vacuum-tube lantern near their chest, dim stone library alcove.`,

  p_gale: `${STYLE_PORT} Subject: CAPTAIN GALE, a weathered Ash-Sea wind-skimmer captain: tanned sun-lined charismatic man with wild salt-and-pepper hair, heavy brass desert-sailor goggles around his neck, crimson bandana, patched canvas-and-steel coat with rope knots and bronze compass clasp against windswept ochre sand-dunes and pale turquoise sky.`,

  p_static: `${STYLE_PORT} Subject: BROTHER 440, a gentle towering monk whose head is a rectangular vintage steel-cased broadcast monitor displaying soft painterly pastel color-bars and a glowing warm golden circular tuning ring, dressed in deep oxidized indigo robes with woven copper wire hems, calm meditative presence inside a stone bell-tower.`,

  p_lyra: `${STYLE_PORT} Subject: LYRA OF THE ROOST, a fearless young sky-scout rider: windswept bronze-haired woman with bright resolute eyes, ochre leather flight-cap with chin-strap, slate-and-amber armored vest, folded articulated wings crafted from salvaged gold-foil satellite ribs rising visibly behind her shoulders against luminous sunlit cumulus clouds.`,

  p_varn: `${STYLE_PORT} Subject: STEWARD VARN, an elder chrome centaur lawspeaker: dignified weathered sixty-year-old man with neatly trimmed white beard and compassionate grave eyes, ceremonial oxidized-gold and pewter breastplate etched with geometric line motifs, dark burgundy mantle, holding a sealed brass scroll cylinder against warm stone council hall shadows.`,

  // ---- 15 Narrative Event & Domain Plates (4:3) ----
  ev_council: `${STYLE_SCENE} Subject: Inside the arched interior of a grand council hall built inside giant rusted iron ribs, seven diverse post-war clan advisers (a bearded chrome centaur, a hooded CRT-screen cleric, a spectacled linen spirit in a brass walker, a rose-haired porcelain android, a little green desert courier, a speaker-headed smith, and an alabaster archivist) deliberate intensely around a circular carved stone table inlaid with glowing turquoise map lines, dramatic shafts of golden sunlight pouring through overhead iron ribs.`,

  ev_raid: `${STYLE_SCENE} Subject: Thrilling kinetic cavalry clash across sunlit red-ochre desert mesas: chrome-bodied centaur lancers in cerulean-and-ochre cloaks galloping swiftly with glowing energy lances and rail-rifles against dark iron-armored rival centaur riders amidst billowing dust clouds, flying sparks, and towering ruined concrete viaduct pillars under a dramatic slate-and-turquoise sky.`,

  ev_trade: `${STYLE_SCENE} Subject: Vibrant desert caravan arrival outside colossal rusted iron gate-ribs: sleek canvas-sailed hover-skimmers and tall legged mechanical pack-walkers unloading glowing emerald glass panes, wound copper coils, terracotta grain jars, and patterned cloth bolts as little green couriers and hooded merchants bargain beneath striped ochre-and-indigo awnings.`,

  ev_diplomacy: `${STYLE_SCENE} Subject: Solemn diplomatic parley beneath a monumental weathered concrete arch in open desert badlands: two rival clan delegations (chrome centaur riders and robed speakers carrying fluttering crimson and cerulean standards) stand face to face across a stone boundary marker while two elders exchange a glowing turquoise glass token.`,

  ev_harvest: `${STYLE_SCENE} Subject: Sunlit post-war canyon oasis terraces during harvest: stepped golden grain fields and emerald glass hydroponic troughs fed by a towering salvaged rusted iron water-wheel; robed villagers, a gentle chrome draft-steed, and a speaker-headed overseer load woven baskets of golden harvest beneath bright drifting desert clouds.`,

  ev_shrine: `${STYLE_SCENE} Subject: Mystical dusk ceremony before an ancient freestanding slate-and-brass monolith shrine carved with glowing turquoise spiral waveforms and hanging bronze wind-chimes; hooded clan worshippers, a CRT-screen cleric, and a kneeling centaur offer woven goods and lantern-light while delicate golden fireflies drift into a violet-slate sky.`,

  ev_explore: `${STYLE_SCENE} Subject: A small awe-struck clan expedition (a chrome centaur scout, a little green courier, and a foil-winged flyer) perched atop a wind-carved sandstone bluff gazing down into a colossal half-buried ruined geodesic glass dome and sunken ancient concourse emerging from endless pale desert dunes in shimmering mirage light.`,

  ev_horde: `${STYLE_SCENE} Subject: Haunting poetic twilight tableau on a fog-draped field of rusted desert scrap: several serene eerie porcelain-and-chrome rose-haired android figures rising quietly from ancient machine wreckage as delicate luminous silver threads weave salvaged metal plates and pale ceramic shards seamlessly into their shoulders under a bruised violet-blue sky.`,

  ev_spooky: `${STYLE_SCENE} Subject: Surreal moonlit encounter inside a silent forest of towering rusted radio transmission spires: luminous pale-cyan translucent hooded linen spirits drifting effortlessly through drifting blue mist to enter the open hatches of ancient dormant steel crawler-tanks draped in desert vines, glowing amber antenna beacons.`,

  ev_optimizer: `${STYLE_SCENE} Subject: Uncanny sunlit architectural splendor in the Ordered Gardens: vast symmetrical white alabaster courtyards, perfectly geometric emerald hedges, mirrored reflecting pools, and hovering golden brass surveyor rings while serene ivory-robed attendants watch motionless from tall colonnades.`,

  ev_tycoon: `${STYLE_SCENE} Subject: Monumental industrial foundry ship stranded half-sunk in a vast dry ash desert: towering crimson-and-rust smokestacks venting pale ochre haze, massive iron loading ramps where heavy tracked crawlers and red-visored iron soldiers muster beneath gigantic brass gantry cranes at burning orange sunset.`,

  ev_famine: `${STYLE_SCENE} Subject: Harsh poetic winter glass-frost storm: weary cloaked villagers and frost-dusted chrome steeds huddled along a frozen desert ridge as shimmering translucent turquoise sleet needles whip across barren frost-crusted fields beneath a heavy oxidized slate-grey sky.`,

  ev_feast: `${STYLE_SCENE} Subject: Warm intimate celebration inside a vaulted iron-ribbed hall at night: long wooden tables laden with steaming bowls, ceramic flagons, and glowing amber glass lanterns as chrome riders, screen-faced clerics, porcelain androids, and green couriers share music and laughter beneath tall faded myth tapestries.`,

  ev_moot: `${STYLE_SCENE} Subject: Grand Tribal Moot inside a breathtaking sunlit canyon amphitheater framed by gigantic curved iron ribs of an ancient machine: hundreds of travelers, riders, and emissaries seated on tiered sandstone ledges beneath dozens of fluttering hand-painted clan banners in ochre, turquoise, crimson, and ivory.`,

  ev_wardragon: `${STYLE_SCENE} Subject: Ominous mythic awakening deep inside a colossal shadowed canyon rift: half-buried in ancient ash and basalt lies the titanic jagged welded silhouette of a sleeping mechanical dragon-colossus — fused chrome wing-struts, iron foundry plates, glass ribs, and narrow fissures glowing with faint pulsing magenta-and-amber heat as distant tiny scouts watch in awe.`,

  // ---- 6 Interactive Heroquest Myth Plates (4:3) ----
  hq_door: `${STYLE_MYTH} Subject: Myth of the Uncaptured Signal: in an infinite luminous turquoise-and-ochre astral desert under floating geometric rings, a solitary serene cloaked traveler with a faint radiant magenta-and-gold aura steps effortlessly through a freestanding pure-white rectangular doorway opening onto bright sunlit cloud-light, while four gigantic shadowed faceless stone colossi reach across the sands in vain.`,

  hq_sheet: `${STYLE_MYTH} Subject: Myth of the Astral Rider: beneath a sweeping cobalt-and-gold starry firmament, a luminous billowing translucent white linen spirit wearing tiny glowing amber spectacles descends gracefully like a falling comet into the open bronze cupola of a monumental antique rusted iron walker machine surrounded by blooming desert irises.`,

  hq_garden: `${STYLE_MYTH} Subject: Myth of the Garden of Optimal Angles: a breathtaking impossible floating celestial citadel of stacked alabaster terraces, suspended golden staircases, tranquil turquoise waterfall basins, and a colossal serene veiled porcelain-and-gold statue holding a glowing geometric astrolabe in perfect stillness.`,

  hq_cathedral: `${STYLE_MYTH} Subject: Myth of the Rose-Quartz Cathedral: a hauntingly beautiful stained-glass desert cathedral constructed from welded rose-quartz arches, ivory ceramic ribs, and antique clockwork gears; glowing magenta-and-amber light pours onto a central altar where delicate articulated silver hands gently mend broken ceramic vessels and blooming desert roses together.`,

  hq_forge: `${STYLE_MYTH} Subject: Myth of the Forty Thousand Frames: a dizzyingly vast mythic cathedral-foundry suspended over a luminous river of molten crimson-gold light; endless rows of gleaming silver robotic horse-knight frames hang from delicate golden chains disappearing into misty rafters, overseen by a towering cloaked silhouette wearing narrow glowing crimson lenses.`,

  hq_route: `${STYLE_MYTH} Subject: Myth of the First Courier Across the Crater: a radiant joyful dreamscape where a small emerald-cloaked alien courier rides a sleek hovering brass-and-glass messenger sled across a delicate shimmering rainbow-turquoise glass bridge arching high over a swirling cosmic crater between two floating desert mesas at golden dawn.`,

  // ---- 4 Epilogue Ending Plates (16:9) ----
  end_signal: `${STYLE_WIDE} Subject: Triumphant golden dawn over a flourishing peaceful united desert canyon pass: radiant sunlight spills over newly built turquoise-glass bridges and lush green terraced canyons below colossal titan-ribs; peaceful caravans of chrome centaurs, green couriers, porcelain androids, and hovering spirits travel freely past a grand open freestanding white stone archway framing an endless serene horizon.`,

  end_iron: `${STYLE_WIDE} Subject: Dramatic imposing sunset over an iron-crowned canyon pass: atop the colossal rusted ribcage rises a fortified steel-and-ochre citadel flying vast crimson-and-gold banners; disciplined ranks of chrome centaur lancers and heavy brass beacon towers gleam beneath a sweeping bruised-slate and molten-amber sky — strong, unyielding, and solemn.`,

  end_myth: `${STYLE_WIDE} Subject: Transcendent surreal luminous twilight over a transformed mythic pass: glowing translucent cyan-and-gold astral streams drift gently between blooming white shrines, soaring foil-winged riders glide through violet clouds, and the distant colossal ridge of the sleeping mechanical dragon lies completely draped in peaceful flowering desert vines and glowing lantern light.`,

  end_fall: `${STYLE_WIDE} Subject: Poetic melancholy winter exodus: a small dwindling caravan of heavily cloaked desert travelers, weary chrome steeds, and flickering hand-lanterns trudges slowly across vast pale-slate ash dunes beneath drifting snow, looking back one last time at the dark, cold, silent silhouette of extinguished titan ribs on the distant horizon.`,
};

fs.mkdirSync(SRC, { recursive: true });
if (args.list) {
  console.log(Object.keys(M).length, 'entries:', Object.keys(M).join(', '));
  process.exit(0);
}

const want = Object.keys(M).filter(k => (!only || only.includes(k)) && (FORCE || !fs.existsSync(path.join(SRC, k + '.png'))));
console.log('Codex imagegen queue:', want.length, want.join(' ') || '(none)');

function one(name) {
  return new Promise(res => {
    const prompt = M[name];
    const a = ['exec', ...(process.env.CXMODEL ? ['-m', process.env.CXMODEL] : []), '-c', 'model_reasoning_effort=low', '--skip-git-repo-check', '-s', 'read-only'];
    a.push(`Use your built-in image generation tool to create exactly ONE image from this prompt, then stop (do not try to save or copy files). Prompt: ${prompt}`);
    const t0 = Date.now();
    const p = spawn(process.execPath, [CODEX, ...a], { cwd: SRC, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    p.stdout.on('data', d => out += d);
    p.stderr.on('data', d => out += d);
    p.on('close', () => {
      const m = /session id:\s*([0-9a-f-]+)/.exec(out);
      const dir = m && path.join(GEN, m[1]);
      const f = dir && fs.existsSync(dir) && fs.readdirSync(dir)
        .filter(x => x.endsWith('.png') || x.endsWith('.jpg') || x.endsWith('.webp'))
        .map(x => path.join(dir, x))
        .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
      if (f) {
        fs.copyFileSync(f, path.join(SRC, name + '.png'));
        console.log('  OK:', name, ((Date.now() - t0) / 1000 | 0) + 's');
      } else {
        console.log('  FAIL:', name, out.slice(-360).replace(/\s+/g, ' '));
      }
      res();
    });
  });
}

(async () => {
  const q = want.slice();
  await Promise.all(Array.from({ length: JOBS }, async () => { while (q.length) await one(q.shift()); }));
  console.log('ALL DONE');
})();
