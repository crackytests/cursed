// KING OF WARDRAGON PASS (68k-X port) art through Codex's built-in image tool -> kdpx/src/<name>.png   (same mechanics as tools/tkgen.js)
// usage: node tools/kdpxgen.js [only=a,b] [jobs=5] [list=1] [redo=1] [wait=1: sleep through Codex usage limits]      then: python tools/kdpxpack.py
// The event, myth, ending and map plates are NOT regenerated: kdpxpack.py re-cuts the desktop game's own kdp/src paintings.
'use strict';
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'kdpx', 'src'), GEN = path.join(os.homedir(), '.codex', 'generated_images');
const args = Object.fromEntries(process.argv.slice(2).map(s => s.split('=')));
const only = args.only ? args.only.split(',') : null, JOBS = +(args.jobs || 5);
const CODEX = path.join(process.env.APPDATA || '', 'npm', 'node_modules', '@openai', 'codex', 'bin', 'codex.js');
const K = f => path.join(ROOT, 'kdp', 'src', f + '.png'), X = f => path.join(SRC, f + '.png');

const LOOK = 'Hand-painted art for a 1993 Japanese home-computer strategy game, in the clear-line style of 1970s-80s French science-fiction comics: fine clean black ink contours, flat luminous watercolour colour areas with simple hard-edged shadows, large readable shapes, sunlit ochre, turquoise, terracotta rust and slate blue.';
const NOTXT = 'No text, no letters, no numbers, no border, no frame, no watermark.';
const KEY = { green: '#00FF00', magenta: '#FF00FF' };
const FLAT = k => `Background: one flat solid pure ${k} ${KEY[k]} everywhere around the figure, with no shadow, no ground and no glow on it. Do not use that ${k} anywhere in the figure. ${NOTXT}`;

const BUST = (id, d, k = 'green') => [[K('p_' + id)], `${LOOK} A large talking-portrait cut-out of ONE character, the exact same person as the attached reference portrait (same face or head, same clothes and colours). Waist-up, body turned three-quarters toward the LEFT, looking left as if addressing a council, one hand making a natural speaking gesture, the head near the top of the image with a little margin, the waist cut off by the bottom edge of the image. Character: ${d} Portrait-format image, taller than wide. ${FLAT(k)}`];
const STRIP = (d, poses, k = 'green') => [[K('ev_raid')], `${LOOK} Battle sprites. A horizontal strip of exactly 4 separate full-body poses of the SAME character in one row, evenly spaced with wide clear gaps between them, identical scale, standing on the same ground line, seen exactly from the side. The attached picture only shows the art style and world. Character: ${d} The four poses, left to right: ${poses} Wide landscape image. ${FLAT(k)}`];
const HORSE = 'pose 1 galloping with legs gathered under the body; pose 2 galloping with legs stretched fully out; pose 3 striking forward with the weapon thrust ahead; pose 4 fallen, collapsed on its side on the ground, defeated.';
const FOOT = 'pose 1 mid-stride with the two legs spread WIDE apart, both feet touching the ground far from each other; pose 2 the passing step, clearly different from pose 1: standing tall on one straight leg while the other knee is lifted and passes close beside it, feet together under the body; pose 3 attacking forward with the weapon; pose 4 fallen, lying on the ground, defeated.';
const HOLDREF = 'The attached painting is the exact scene. Repaint the SAME scene with the identical camera, identical layout, and every building, rib and road in the same position and size; change only the season, light and weather:';

const M = {
  // ---------- the hold: one camera, five seasons (hold_static is painted first, the rest repaint it) ----------
  hold_static: [[K('tula_panorama')], `${LOOK} Wide establishing view, 4:3 landscape, of a clan settlement built inside the curved rusted iron ribcage of a fallen titan on a desert canyon plateau. The attached painting is the reference for the world and colours, but use this new, calmer and more open layout with NO large foreground characters, and seven clearly separated landmarks: far left, stepped green hydroponic glass terraces with a small waterfall; left of centre, a round domed adobe council hall with a red banner; centre, one tall stone beacon tower with a turquoise-and-gold signal flame on top; just right of the tower and a little lower, a small tiled library with a round window; lower centre, a brick glass-kiln and workshop yard with one chimney; lower right, a fenced corral with a few shining chrome horses; far right, a tall stone gateway with a road leading out to distant mesas. Tiny figures only. The top tenth is open sky. The bottom quarter is plain empty rocky foreground. Fresh pale dusty spring morning. ${NOTXT}`],
  hold_signal: [[X('hold_static')], `${LOOK} ${HOLDREF} blazing high summer noon, deep turquoise sky, towering white clouds, hard short shadows, colourful caravan awnings. 4:3 landscape. ${NOTXT}`],
  hold_harvest: [[X('hold_static')], `${LOOK} ${HOLDREF} golden amber autumn late afternoon, the terraces ripe gold, long warm shadows, orange haze, small smoke plumes. 4:3 landscape. ${NOTXT}`],
  hold_frost: [[X('hold_static')], `${LOOK} ${HOLDREF} bitter winter, pale blue-grey light, snow and glittering glass-frost on every roof, rib and ledge, icicles, lamps lit in the windows. 4:3 landscape. ${NOTXT}`],
  hold_deadair: [[X('hold_static')], `${LOOK} ${HOLDREF} sacred midnight, deep indigo and violet sky full of stars and a faint turquoise aurora, the beacon burning bright, hundreds of tiny golden lanterns lit through the settlement. 4:3 landscape. ${NOTXT}`],
  // ---------- rooms and fields ----------
  title: [[K('title_keyart')], `${LOOK} Title screen painting, 4:3 landscape, heroic and simple. The attached painting is the reference for the world. Seen from behind and slightly below: ONE lone chrome centaur rider (human upper body in a tattered crimson cloak, gleaming chrome horse body) stands on a red rock ledge at the lower right holding a long banner lance upright, facing an enormous canyon pass. Across the canyon the skeletal ribs of a titan curve up around a small glowing settlement, and far behind it the colossal silhouette of a sleeping mechanical dragon forms the mountain ridge with one faint ember of red light. Huge crescent moon, turquoise-to-orange dusk sky. The upper half of the picture is open sky left empty for a logo. ${NOTXT}`],
  council: [[K('ev_council')], `${LOOK} Empty interior background, 4:3 landscape: the clan council hall at night inside giant rusted iron ribs, a big round stone table in the lower middle with a glowing turquoise lamp at its centre and seven empty carved seats, tall hanging faded banners, warm lantern light at both sides, a high arched window showing stars. The attached painting is the reference for the room. NO people at all. Calm, dark, uncluttered, readable behind characters. ${NOTXT}`],
  shrine: [[K('ev_shrine')], `${LOOK} Empty interior background, 4:3 landscape: a quiet shrine cave at dusk with six carved stone niches in a row, each with a different small glowing relic: a turquoise lamp, a white cloth veil, a green sprouting plant, a pink glass heart, a red iron visor, a golden compass. Polished dark floor, thin incense smoke. NO people. ${NOTXT}`],
  field: [[K('ev_raid')], `${LOOK} Side-view battlefield background, wide landscape: empty flat red-ochre desert ground filling the lower half, completely clear with only small stones and cracks; behind it a line of distant mesas and ruined concrete pylons, turquoise sky with long clouds. The attached painting is the reference for the world. NO people, NO creatures. ${NOTXT}`],
  // ---------- the fourteen notables, cut out ----------
  b_kestrel: BUST('kestrel', 'a weathered centaur marshal in his fifties, silver braided hair, indigo scarf over blue-and-steel shoulder armour, holding a steel lance.'),
  b_vesper: BUST('vesper', 'a cleric whose head is an ivory-and-brass cathode-ray monitor inside an ochre linen hood, one calm eye drawn on the pale turquoise screen, terracotta vestments.', 'magenta'),
  b_shroud: BUST('shroud', 'a white linen sheet-spirit with dark oval eyes and round amber spectacles, sitting in the glass-and-brass collar of a mechanical walker body with brass arms.'),
  b_coraline: BUST('coraline', 'a porcelain-and-chrome android woman with dusty rose-pink hair in a loose ponytail, fine silver seams on her cheek, a patched terracotta-and-charcoal apothecary jacket buttoned to the neck.'),
  b_pip: BUST('pip', 'a small green-skinned courier with large black eyes, leather aviator cap and brass goggles, slate-blue vest, mail satchel, holding a ledger.', 'magenta'),
  b_claxon: BUST('claxon', 'a burly smith whose head is a cast-bronze horn loudspeaker on an iron collar, crimson scarf, leather apron, a big hammer over his shoulder.'),
  b_celeste: BUST('celeste', 'a serene pale archivist woman with a sleek black bob, a thin gold arc above her brows, a high-collared ivory-and-slate tunic, holding a flat glass tablet.'),
  b_sable: BUST('sable', 'a lean sun-weathered woman scout with windswept grey hair, a brass-and-emerald optical lens over her left eye, high-collared jade armour under a sand cloak, a long rifle on her back.', 'magenta'),
  b_tarn: BUST('tarn', 'an exiled centaur tactician, sharp face with a scarred crimson-glass visor band across his eyes, charcoal-and-silver plate, tattered burnt-ochre mantle.'),
  b_marrow: BUST('marrow', 'an ancient seer in a smooth ivory mask with black ink dots and one turquoise tear-line, plum-and-ochre shawls, holding a glowing glass vacuum-tube lantern.'),
  b_gale: BUST('gale', 'a tanned grinning sand-ship captain with wild salt-and-pepper hair, brass goggles around his neck, crimson bandana, patched canvas coat with rope knots.'),
  b_static: BUST('static', 'a gentle towering monk whose head is a rectangular steel broadcast monitor showing soft pastel vertical colour bars, deep indigo robes with copper hems, holding a small bell.'),
  b_lyra: BUST('lyra', 'a fearless young adult woman sky-scout with windswept bronze hair, leather flight cap, slate-and-amber armoured vest, folded gold-foil mechanical wings behind her shoulders.'),
  b_varn: BUST('varn', 'a dignified elder centaur lawspeaker with a trimmed white beard, oxidised-gold breastplate with geometric lines, dark burgundy mantle, holding a brass scroll cylinder.'),
  // ---------- battle strips: ours face right, theirs face left ----------
  s_lancer: STRIP('a clan chrome lancer facing RIGHT: a centaur with a gleaming silver chrome horse body and a human rider torso in a turquoise cloak and ochre scarf, holding a long glowing energy lance.', HORSE, 'magenta'),
  s_foot: STRIP('a clan foot warrior facing RIGHT: a sturdy desert fighter on two legs in an ochre poncho, turquoise sash and steel cap, with a rail-rifle fitted with a bayonet.', FOOT, 'magenta'),
  s_ironmane: STRIP('an Ironmane raider facing LEFT: a black iron centaur with a crimson plume, crimson cloak, spiked black armour and a heavy iron lance.', HORSE),
  s_glassreach: STRIP('a Glassreach knight facing LEFT: a tall two-legged knight in faceted translucent teal-glass armour with a white tabard and a long glass-bladed halberd.', FOOT, 'magenta'),
  s_choir: STRIP('a Static Choir monk facing LEFT: a warrior monk with a cathode-ray monitor for a head, purple robes, swinging a big bronze bell on a staff.', FOOT),
  s_serenity: STRIP('a Serenity warden facing LEFT: a tall elegant alabaster-white and gold automaton guard in long ivory robes, carrying a golden surveyor staff.', FOOT),
  s_ossuary: STRIP('a Pink Ossuary defender facing LEFT: a porcelain-and-chrome android fighter with short rose-pink hair, full rose-and-steel plate armour, and one oversized salvaged machine arm as a weapon.', FOOT),
  s_skimmers: STRIP('an Ash-Sea raider facing LEFT: a desert sailor in an orange canvas coat, goggles and bandana, with a boarding pike and hook.', FOOT),
  s_roost: STRIP('a Courier Roost guard facing LEFT: a small green-skinned goblin-like courier with goggles, a golden-yellow scarf, a big backpack and a crossbow.', FOOT, 'magenta'),
  s_wardens: STRIP('a Pale Warden facing LEFT: a stoic guardian in a heavy pale blue-grey hooded cloak over steel armour, with a tall tower shield and a long spear.', FOOT),
};
const AFTER = { hold_signal: 1, hold_harvest: 1, hold_frost: 1, hold_deadair: 1 };
if (args.list) { console.log(Object.keys(M).join(' ')); process.exit(0); }
fs.mkdirSync(SRC, { recursive: true });
const want = Object.keys(M).filter(k => (!only || only.includes(k)) && (args.redo || !fs.existsSync(X(k))));
console.log('to generate:', want.length, want.join(' ') || '(none)');
function one(name) {
  return new Promise(res => {
    const [refs, prompt] = M[name], t0 = Date.now();
    const a = ['exec', '-m', process.env.CXMODEL || 'gpt-6.1-sol', '-c', 'model_reasoning_effort=low', '--skip-git-repo-check', '-s', 'read-only'];
    for (const r of refs) a.push('-i', r);
    a.push('--', `Use your built-in image generation tool to create exactly ONE image from this prompt, then stop (do not try to save or copy files). Prompt: ${prompt}`);
    const p = spawn(process.execPath, [CODEX, ...a], { cwd: SRC, stdio: ['ignore', 'pipe', 'pipe'] }); let out = '';
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', () => {
      const m = /session id:\s*([0-9a-f-]+)/.exec(out), dir = m && path.join(GEN, m[1]);
      const f = dir && fs.existsSync(dir) && fs.readdirSync(dir).filter(x => x.endsWith('.png')).map(x => path.join(dir, x)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
      if (f) { fs.copyFileSync(f, X(name)); console.log('ok', name, ((Date.now() - t0) / 1000 | 0) + 's'); }
      else {
        const lim = /usage limit/i.test(out), sec = /resets_in_seconds\D+(\d+)/.exec(out);
        if (lim && args.wait) { until = Math.max(until, Date.now() + ((sec ? +sec[1] : 1800) + 90) * 1000); console.log('LIMIT', name, 'retry at', new Date(until).toLocaleTimeString()); return res('again'); }
        if (lim) stop = true;
        console.log('FAIL', name, out.slice(-300).replace(/\s+/g, ' '));
      }
      res();
    });
  });
}
// what the game misses most comes first; the seasons (which have a palette-swap stand-in) come last
const RANK = ['s_lancer', 's_ironmane', 's_foot', 'b_varn', 'b_shroud', 'b_coraline', 'b_pip', 'b_celeste', 'b_claxon', 'b_tarn', 'b_sable', 'b_marrow', 'b_static', 'b_lyra', 'b_gale', 'hold_frost', 'hold_deadair'];
const rank = k => k === 'hold_static' ? -1 : RANK.includes(k) ? RANK.indexOf(k) : 50;
let until = 0, stop = false;
(async () => {
  const q = want.slice().sort((a, b) => rank(a) - rank(b));
  await Promise.all(Array.from({ length: JOBS }, async () => {
    while (q.length && !stop) {
      while (Date.now() < until) await new Promise(r => setTimeout(r, 5000));
      const i = q.findIndex(k => !AFTER[k] || fs.existsSync(X('hold_static'))); if (i < 0) { await new Promise(r => setTimeout(r, 2000)); continue; }
      const n = q.splice(i, 1)[0]; if (await one(n) === 'again') q.unshift(n);
    }
  }));
  console.log('done');
})();
