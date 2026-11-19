// WHEN ON EARTH IS SPOOKY GHOST? (68k-X port) art: codex image generation for every manifest entry missing from whenx/src/.
// usage: node tools/whgen.js [only=name,name] [jobs=3]      (same codex recipe as tools/pbgen.js)
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'whenx', 'src'), GEN = path.join(os.homedir(), '.codex', 'generated_images');
fs.mkdirSync(SRC, { recursive: true });
const args = Object.fromEntries(process.argv.slice(2).map(s => s.split('=')));
const only = args.only ? args.only.split(',') : null, JOBS = +(args.jobs || 3);
const CODEX = path.join(process.env.APPDATA || '', 'npm', 'node_modules', '@openai', 'codex', 'bin', 'codex.js');
const GHOSTREF = path.join(ROOT, 'whenx', 'ref_ghost.png'), LINDAREF = path.join(ROOT, 'ref', 'CEO Linda.png');

// the places come straight from the game data
const ctx = {}; vm.createContext(ctx);
for (const f of ['when/wdata.js', 'when/wdata2.js', 'when/wdata3.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
const PLACES = vm.runInContext('PLACES.concat([LOUNGE])', ctx), SUSPECTS = vm.runInContext('SUSPECTS', ctx);

const BG = s => `Background CG for a 1992 Japanese PC-98 / Sharp X68000 comedy detective game about time travel, hand-painted late-80s anime background art with hard-edged cel shapes and strong graphic shadows, bright, funny and slightly absurd, rich but limited palette, clear readable composition with a focal point in the middle. Scene: ${s}. No readable text, no UI, no border. Landscape 3:2.`;
const MUG = s => `Mugshot portrait CG for a 1992 Japanese PC-98 comedy detective game, 90s anime cel illustration, thick clean black ink outlines, flat saturated cel colors with one hard shadow tone. The character is a cartoon GHOST: a floating white bedsheet ghost with two big black oval eyes and a wide black grinning mouth, exactly like the attached reference (same face and shape, but clean anime cel style, no glitch effects). Facing the viewer, centered, in front of a police height chart, comic deadpan. He is a version of the same ghost from another reality, accessorized: ${s} Plain flat background behind the chart, no text, no numbers. Portrait aspect 2:3.`;
const M = {
  title: [`Key art for a 1992 Japanese PC-98 comedy time-travel detective game: a cartoon white bedsheet ghost with big black oval eyes and a wide grin (the attached reference, anime cel style) in a fedora and tap shoes, holding a martini, tumbling through a swirling time vortex full of clocks, a pyramid, a dinosaur, the moon and a disco ball, while far below a tiny trench-coated agent chases him with a magnifying glass. Leave the upper third mostly vortex sky for a logo. Thick ink lines, flat cel colors. No text. Landscape 3:2.`, GHOSTREF],
  office: [BG('the corner office of a ruthless 1990s Japanese-American media company CEO: dark wood desk, pink and black art-deco decor, a city skyline window at night, a framed photo lying face down on the desk, a big beige office photocopier in the corner glowing with a strange swirling time portal in its glass, a filing cabinet labeled with ghost silhouettes')],
  linda: [`Character portrait CG for a 1992 Japanese PC-98 game, 90s anime cel illustration, bust shot, thick ink outlines, flat cel colors with hard shadow. CEO LINDA from the attached reference: an attractive stern corporate woman, pink swept-up ponytail, pink eyeshadow, dark lips, black high-collar pinstripe uniform with a pink tie. Same design exactly. Arms folded, one eyebrow raised, unimpressed. Plain flat dark pink background, no text. Portrait aspect 2:3.`, LINDAREF],
  fax: [BG('a close-up of a beige 1990s office photocopier mid-copy, the scanner light sweeping, and a person-shaped sheet of paper sliding out of the tray into a glowing swirl of clocks and stars, cosmic blue light spilling out')],
  lounge_ghost: [`Event CG for a 1992 Japanese PC-98 game, 90s anime cel illustration, cinematic: in a small empty 1980s Las Vegas lounge with nine empty tables, a cartoon white bedsheet ghost (the attached reference, anime cel style, big black oval eyes) wearing a fedora sits on a stool in a single spotlight, singing softly into an old microphone, a martini on a little table, one framed photo propped against it. Melancholy, warm, funny-sad. No text. Landscape 3:2.`, GHOSTREF],
};
for (const p of PLACES) M['bg_' + p.id] = [BG(`${p.name}, ${p.when}. ${p.sit.toLowerCase()} Show this absurd situation clearly, with a few comical background characters`)];
const ACC = { 'FEZ': 'a little red fez with a tassel', 'TOP HAT': 'a tall black top hat', 'FEDORA': 'a gray fedora', 'STETSON': 'a big cowboy stetson', 'BERET': 'a black beret',
  'TRAFFIC CONE': 'an orange traffic cone worn as a hat', 'TAP SHOES': 'shiny black tap shoes dangling below the sheet', 'MUSTACHE': 'a big curly mustache drawn on the sheet', 'MONOCLE': 'a gold monocle',
  'PET CRAB': 'a small red crab perched on his shoulder', 'FAKE TAN': 'the whole sheet sprayed orange like a fake tan', 'GOATEE': 'a small pointed black goatee' };
const SOUND = { CROONER: 'holding an old ribbon microphone', YODEL: 'mid-yodel with a hand cupped to his mouth', OPERA: 'one arm flung out mid-aria', RAP: 'gold chain, holding a microphone sideways', KAZOO: 'a kazoo in his mouth' };
for (const s of SUSPECTS) M['mug_' + s.id] = [MUG(`${ACC[s.t[0]]}, ${ACC[s.t[4]]}, ${SOUND[s.t[1]]}. Personality: ${s.bio.toLowerCase()}`), GHOSTREF];

const want = Object.keys(M).filter(k => (!only || only.includes(k)) && !fs.existsSync(path.join(SRC, k + '.png')));
console.log('to generate:', want.length, want.join(' ') || '(none)');
function one(name) {
  return new Promise(res => {
    const [prompt, ref] = M[name];
    const a = ['exec', ...(process.env.CODEX_MODEL ? ['-m', process.env.CODEX_MODEL] : []), '-c', 'model_reasoning_effort=low', '--skip-git-repo-check', '-s', 'read-only'];
    if (ref) a.push('-i', ref, '--');
    a.push(`Use your built-in image generation tool to create exactly ONE image from this prompt, then stop (do not try to save or copy files${ref ? '; use the attached image only as the character reference' : ''}). Prompt: ${prompt}`);
    const p = spawn(process.execPath, [CODEX, ...a], { cwd: SRC, stdio: ['ignore', 'pipe', 'pipe'] }); let out = '';
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', () => {
      const m = /session id:\s*([0-9a-f-]+)/.exec(out), dir = m && path.join(GEN, m[1]);
      const f = dir && fs.existsSync(dir) && fs.readdirSync(dir).filter(x => x.endsWith('.png')).map(x => path.join(dir, x)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
      if (f) { fs.copyFileSync(f, path.join(SRC, name + '.png')); console.log('ok', name); }
      else console.log('FAIL', name, out.slice(-400).replace(/\s+/g, ' '));
      res();
    });
  });
}
(async () => { const q = want.slice(); await Promise.all(Array.from({ length: JOBS }, async () => { while (q.length) await one(q.shift()); })); console.log('done'); })();
