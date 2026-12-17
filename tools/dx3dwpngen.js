// DEUS EX NEVADA 3D (dx3d) first-person weapon & tool viewmodels via Codex built-in imagegen -> dx3d/src/<name>.png
// usage: node tools/dx3dwpngen.js [only=a,b] [jobs=5] [list=1] [redo=1]      then: python -I tools/dx3dwpnpack.py
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'dx3d', 'src'), GEN = path.join(os.homedir(), '.codex', 'generated_images');
const args = Object.fromEntries(process.argv.slice(2).map(s => s.split('=')));
const only = args.only ? args.only.split(',') : null, JOBS = +(args.jobs || 5);
const CODEX = path.join(process.env.APPDATA || '', 'npm', 'node_modules', '@openai', 'codex', 'bin', 'codex.js');
const MODEL = process.env.CXMODEL || 'gpt-6.1-sol';

const CEL = 'drawn like a hand-painted animation cel from a 1994 Japanese cyberpunk spy OVA (Snatcher / Policenauts meets Deus Ex): crisp clean black ink outlines, flat cel colours with hard-edged two-tone shadows, glossy metallic specular highlights, cool moody nocturnal cyberpunk palette of charcoal steel, deep navy, olive drab, seafoam-teal, and sharp neon accents, no soft airbrush gradients, no outline glow';
const BG_MAG = 'No text, no labels, no watermark, no border, no floor, no cast shadow. Background: one flat solid pure magenta #FF00FF everywhere around the hand and weapon.';
const BG_GRN = 'No text, no labels, no watermark, no border, no floor, no cast shadow. Background: one flat solid pure bright lime green #00FF00 everywhere around the hand and weapon.';

const HAND = (d, key = 'magenta') => [
  `First-person weapon view sprite for a 1996 Japanese PC cyberpunk immersive-sim FPS, ${CEL}: the player's RIGHT hand with pale seafoam-teal alien skin (#5ac8a8) wearing a dark charcoal fingerless tactical glove, with the sleeve cuff of a dark navy-black cyberpunk trenchcoat (with a tiny brass cuff button), entering from the BOTTOM-RIGHT corner of the image, forearm angled up and to the left, ${d} Seen exactly as the player sees their own right hand while looking forward in a first-person shooter. Only the trenchcoat sleeve, gloved teal hand, and held item; the forearm MUST run cleanly off the bottom-right corner edge. ${key === 'green' ? BG_GRN : BG_MAG} Square image.`,
  key,
];

const M = {
  w_fists: [
    `First-person empty-hand view sprite for a 1996 Japanese PC cyberpunk stealth game, ${CEL}: the player's EMPTY RIGHT HAND with pale seafoam-teal alien skin (#5ac8a8) wearing a dark charcoal fingerless tactical glove, with the sleeve cuff of a dark navy-black cyberpunk trenchcoat (with a tiny brass cuff button), entering from the BOTTOM-RIGHT corner of the image, forearm angled up and to the left. The hand is completely EMPTY — holding NOTHING (no gun, no weapon, no tool, no object) — clenched into a ready martial-arts fist or loosely curled fingers raised in front of the player, pale seafoam-teal fingers clearly visible through the fingerless glove. Only the trenchcoat sleeve and empty gloved teal hand; the forearm MUST run cleanly off the bottom-right corner edge. ${BG_MAG} Square image.`,
    'magenta',
  ],
  w_pistol: HAND('holding a boxy matte-gunmetal 10mm futuristic corporate security pistol with crisp amber iron sights and a small bright yellow warning stripe on the slide, barrel pointed straight forward into the distance slightly left of centre.'),
  w_spistol: HAND('holding a sleek matte-black futuristic sci-fi stealth pistol with a long cylindrical black acoustic muzzle barrel extension and tiny bright green glowing iron sights, barrel pointed straight forward into the distance slightly left of centre.'),
  w_xbow: HAND('holding a compact dark-wood and matte-steel tactical wrist mini-crossbow with curved charcoal prod arms, taut steel bowstring, and a bright neon-green-fletched tranquilizer dart loaded in the groove, pointed straight forward into the distance slightly left of centre.'),
  w_rifle: HAND('holding a compact dark olive-drab and gunmetal military assault rifle with curved magazine, top carry rail with tiny glowing green reflex optic, and chunky underbarrel 20mm grenade launcher tube, pointed straight forward into the distance slightly left of centre.'),
  w_shotgun: HAND('holding a rugged short-barrelled sawed-off pump-action combat shotgun with worn dark walnut timber grip and forend and twin weathered steel barrels, pointed straight forward into the distance slightly left of centre.'),
  w_sniper: HAND('holding a long matte-charcoal precision sniper rifle topped with a prominent cylindrical 4x optical scope showing a sharp cyan glass lens glint and slotted muzzle brake, pointed straight forward into the distance slightly left of centre.'),
  w_gep: HAND('holding a chunky 1990s cyberpunk anime mecha-style olive-drab sci-fi heavy cannon tube with a boxy retro green-screen targeting viewfinder mounted on top and yellow-black caution stripes near the front rim, pointed forward slightly left of centre.'),
  w_law: HAND('holding a compact olive-green single-use disposable military rocket launcher tube (LAW) with a bold yellow painted band along the housing and flip-up iron sight, pointed forward into the distance slightly left of centre.'),
  w_flame: HAND('holding a heavy industrial gunmetal flamethrower nozzle with a weathered crimson-red pressurized napalm canister slung underneath and a bright amber-yellow pilot flame flickering at the steel muzzle, pointed forward slightly left of centre.'),
  w_plasma: HAND('holding an experimental dark slate-navy and brushed-gunmetal sci-fi plasma rifle with four exposed glowing electric-cyan plasma cooling coils running along the side of the barrel, pointed straight forward into the distance slightly left of centre.'),
  w_knife: HAND('gripping a sharp matte-steel tactical combat knife with serrated spine, steel crossguard, and dark cord-wrapped handle, gleaming blade angled up and slightly left.'),
  w_baton: HAND('gripping a heavy matte-black corporate security riot baton nightstick with a crisp yellow band near the handle and rubberized grip, angled up and slightly left.'),
  w_crowbar: HAND('gripping a weathered crimson-red forged steel crowbar prybar with chipped red paint, worn bare steel edges, and a hooked split claw curving to the left at the top, angled up and slightly left.'),
  w_prod: HAND('gripping a chunky dark-steel and blue electric riot prod stunner with twin short metallic prongs at the tip crackling with bright electric-cyan lightning arcs and a glowing cyan charge gauge on the casing, angled up and slightly left.'),
  w_bong: HAND('gripping a legendary glowing emerald crystalline glass katana-bong ("The Dragon\'s Bong"): a sculpted translucent emerald-green glass water chamber base above the hand, a long razor-edged luminous jade-green crystalline glass blade-neck rising up and slightly left with bright mint specular highlights, and a small angled glass downstem bowl jutting from the lower chamber.'),
  w_smoke: HAND('holding a quirky makeshift "Smoke Cannon" weapon: a dark forest-green industrial leaf-blower tube duct-taped to a clear-and-emerald glass bowl mounted on top with a glowing fiery orange ember and crisp cel-shaded wisps of pale grey smoke curling out the muzzle, pointed forward slightly left of centre.'),
  w_lam: HAND('holding up a boxy olive-drab military demolition proximity charge (LAM explosive pack) in the palm, ribbed gunmetal casing with a metal mounting clasp and two tiny glowing indicator lights (one red LED and one bright green LED), ready to throw or plant.'),
  w_gasnade: HAND('holding up a rugged olive-green cylindrical metal tear-gas grenade canister with a bold yellow hazard band around the middle, steel safety spoon lever, and pull-ring pin in the fingers, ready to throw.'),
  w_empnade: HAND('holding up a compact spherical metallic cobalt-blue EMP grenade with a glowing electric-cyan equatorial pulse band, ribbed steel top collar, and pull-ring pin in the palm, ready to throw.'),
  w_scramnade: HAND('holding up a compact high-tech dark indigo-violet cylindrical bot-scrambler grenade with two tiny chrome antenna nubs on top, glowing amber-gold telemetry LEDs, and steel safety spoon lever, ready to throw.', 'green'),
  w_lockpick: HAND('delicately pinching a slim polished-steel mechanical lockpick and L-shaped tension wrench between the pale teal fingers, fine hooked chrome tips pointing up and slightly left.'),
  w_multitool: HAND('holding a chunky crimson-red and dark gunmetal electronic bypass multitool with a tiny glowing emerald diagnostic readout screen and two thin chrome circuit probes extending from the top, angled up and slightly left.'),
  w_medkit: HAND('holding a compact rugged white-and-steel field medical trauma kit case with a bold crimson red cross emblem on the front and silver metal latch clasps, angled up and slightly left.'),
  w_biocell: HAND('holding a chunky dark navy-steel cylindrical bioelectric energy cell canister with a thick glass core glowing bright electric cyan inside and twin brushed-steel terminal contacts on top, angled slightly left.'),
};

fs.mkdirSync(SRC, { recursive: true });
const kc = {};
for (const [n, [, key]] of Object.entries(M)) kc[n] = key;
fs.writeFileSync(path.join(SRC, 'keys.json'), JSON.stringify(kc, null, 1));

if (args.list) { console.log(Object.keys(M).length, 'weapons:', Object.keys(M).join(', ')); process.exit(0); }
const want = Object.keys(M).filter(n => (!only || only.includes(n)) && (args.redo || !fs.existsSync(path.join(SRC, n + '.png'))));
console.log('dx3dwpngen to generate:', want.length, want.join(' ') || '(none)');

function one(name) {
  return new Promise(res => {
    const [prompt] = M[name], out = path.join(SRC, name + '.png');
    const a = ['exec', '-m', MODEL, '-c', 'model_reasoning_effort=low', '--skip-git-repo-check', '-s', 'read-only'];
    a.push(`Use your built-in image generation tool to create exactly ONE image from this prompt, then stop (do not try to save or copy files). Prompt: ${prompt}`);
    const t0 = Date.now();
    const p = spawn(process.execPath, [CODEX, ...a], { cwd: SRC, stdio: ['ignore', 'pipe', 'pipe'] });
    let log = '';
    p.stdout.on('data', d => log += d);
    p.stderr.on('data', d => log += d);
    p.on('close', () => {
      const m = /session id:\s*([0-9a-f-]+)/.exec(log);
      const dir = m && path.join(GEN, m[1]);
      const f = dir && fs.existsSync(dir) && fs.readdirSync(dir)
        .filter(x => x.endsWith('.png'))
        .map(x => path.join(dir, x))
        .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
      if (f) {
        fs.copyFileSync(f, out);
        console.log('ok', name, ((Date.now() - t0) / 1000 | 0) + 's');
      } else {
        console.log('FAIL', name, log.slice(-350).replace(/\s+/g, ' '));
      }
      res();
    });
  });
}

(async () => {
  const q = want.slice();
  await Promise.all(Array.from({ length: JOBS }, async () => { while (q.length) await one(q.shift()); }));
  console.log('dx3dwpngen done');
})();
