// WHEN ON EARTH IS SPOOKY GHOST? check: data sanity, every case is solvable from its clues,
// then a bot plays the whole career (sign-in -> 8 cases -> the lounge -> ending) through the real loop.
// node tools/whtest.js          (PORT=1: the 68k-X port in whenx/, same checks)
const fs = require('fs'), vm = require('vm'), assert = require('assert');
process.chdir(__dirname + '/..');
const el = () => ({ style: {}, addEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 768, height: 512 }), getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }) });
const LS = {};
const ctx = { removeEventListener() {}, document: { getElementById: el, documentElement: {} }, addEventListener() {}, innerWidth: 800, innerHeight: 720, performance: { now: () => 0 },
  requestAnimationFrame() {}, navigator: {}, localStorage: { getItem: k => LS[k] ?? null, setItem: (k, v) => { LS[k] = v; }, removeItem() {} }, console, Math, setInterval() {}, Date, Promise, JSON, Object };
ctx.window = ctx; vm.createContext(ctx);
const PORT = !!process.env.PORT, START = PORT ? 'a' : 'start';
for (const f of PORT ? ['pb/fm', 'whenx/whfont', 'pb/pbx', 'when/wdata', 'when/wdata2', 'when/wdata3', 'when/wcase', 'whenx/xmain'] : ['js/engine', 'js/audio', 'js/art', 'linda/lcore', 'ghost/gcore', 'when/wdata', 'when/wdata2', 'when/wdata3', 'when/wcase', 'when/wmain'])
  vm.runInContext(fs.readFileSync(f + '.js', 'utf8').replace(/\nboot\(\);\s*$/, '\n'), ctx, { filename: f });
const X = s => vm.runInContext(s, ctx);

// ---- data ----
const SUSPECTS = X('SUSPECTS'), TRAITS = X('TRAITS'), PLACES = X('PLACES'), TCLUE = X('TCLUE');
for (const t of TRAITS) for (const v of t.vals) assert(TCLUE[v] && TCLUE[v].length, 'no clue for ' + v);
for (const s of SUSPECTS) s.t.forEach((v, i) => assert(TRAITS[i].vals.includes(v), s.id + ' bad trait ' + v));
for (let i = 0; i < SUSPECTS.length; i++) for (let j = i + 1; j < SUSPECTS.length; j++)
  assert(SUSPECTS[i].t.filter((v, k) => v !== SUSPECTS[j].t[k]).length >= 2, 'too alike: ' + SUSPECTS[i].id + ' / ' + SUSPECTS[j].id);
for (const p of PLACES.concat([X('LOUNGE')])) { assert(p.cl.length === 3 && p.who.length === 3, p.id); if (!PORT) p.pic(); }
for (const [, id] of X('ITEMS')) assert(X('PLACE')[id], 'item place ' + id);
const long = [];
for (const p of PLACES) for (const s of [p.name]) if (s.length > 23) long.push(s);
assert(!long.length, 'names too long for the menu: ' + long);

// ---- every generated case can be solved from what the witnesses say ----
const W = X('WMETA');
for (const solved of [0, 3, 7, 8]) for (let n = 0; n < 300; n++) {
  W.solved = solved; W.done = 0;
  const C = X('makeCase()');
  assert(new Set(C.route).size === C.route.length, 'route repeats');
  const sel = {};
  C.lines.forEach(ls => ls.filter(l => l.trait).forEach(l => {
    const v = Object.keys(TCLUE).find(v => TCLUE[v].includes(l.s)); const t = TRAITS.find(t => t.vals.includes(v)); sel[t.k] = v; }));
  const m = X('matches')(sel);
  assert(m.length === 1 && m[0] === C.sus, 'case not solvable: ' + C.sus.id + ' ' + JSON.stringify(sel));
  C.route.slice(0, -1).forEach((id, j) => assert(X('destsFor')(id).includes(C.route[j + 1]), 'no way forward'));
}
for (const v of TRAITS[1].vals) assert(X('HEAR')[v], 'no hideout tell for ' + v);
for (const m of X('MISHAPS')) assert(m.o.length === 2 && m.o.every(o => o[0].length <= 20), 'mishap ' + m.s);
console.log('data ok:', PLACES.length, 'places,', SUSPECTS.length, 'ghosts');

// ---- full career through the real loop; the bot cheats by reading the case ----
for (const k in LS) delete LS[k];
X('CS = null'); X("loadWM('when_meta')");
const kb = X('kb'), KEYS = ['up', 'down', 'left', 'right', 'a', 'b', 'start', 'select'];
let T = 0, frames = 0;
const tick = () => new Promise(r => setImmediate(r));
// the port's 768x512 present() is slow in node: step the game every frame, draw every 25th (draw errors still surface)
const step = async () => { T += 17; frames++; if (PORT && frames % 25) X('step()'); else X('acc = 16.7; loop(' + T + ')'); await tick(); };
const press = async k => { for (const q of KEYS) kb[q] = 0; kb[k] = 1; await step(); kb[k] = 0; await step(); };
let post = false, recI = -1; const twSeen = new Set();
const opts0 = m => m.opts[0];
const want = (opts, C) => {
  const PLACE = X('PLACE');
  if (opts[0] === 'INVESTIGATE') {
    if (C.warrant !== C.sus.id) return 2;
    const j = C.route.indexOf(C.at);
    return j === C.route.length - 1 ? 0 : (C.inv[C.at] ? 1 : 0);
  }
  if (opts.includes('SEND TO LINDA')) {
    const bad = TRAITS.findIndex(t => C.sel[t.k] !== C.sus.t[TRAITS.indexOf(t)]);
    return bad >= 0 ? bad : C.warrant === C.sus.id ? 7 : 5;
  }
  if (opts[0] === '?') { const t = TRAITS.find(t => t.vals.join() === opts.slice(1).join()); return opts.indexOf(C.sus.t[TRAITS.indexOf(t)]); }
  if (PLACE[C.at] && opts.join() === PLACE[C.at].who.join()) return 0;
  if (opts.every(o => PLACES.some(p => p.name === o) || o === X('LOUNGE').name)) return opts.indexOf(PLACE[C.route[C.route.indexOf(C.at) + 1]].name);
  if (opts[0] === 'NEXT CASE') return post && recI < 0 ? 1 : 0;
  if (opts[0] === 'EVIDENCE SHELF') return recI < 5 ? recI : 4;
  if (opts[0] === 'HE SAID GOOD EVENING.') return 2;
  if (opts[1] === 'NEW AGENT') return post ? 0 : 1;
  if (opts[0] === 'LET HIM SING') return 0;
  return 0;
};
(async () => {
  // regression: sign a warrant, then mash A (HAT -> "?") — the warrant must survive; a conflicting hat must void it
  X('makeCase()'); const CW = X('CS'); TRAITS.forEach((t, i) => { CW.sel[t.k] = CW.sus.t[i]; });
  X('run(dossier)'); await step();
  for (let i = 0; i < 5; i++) await press('down'); // SEND TO LINDA
  for (let i = 0; i < 12; i++) await press('a');   // send, read Linda, keep mashing
  assert(CW.warrant === CW.sus.id, 'warrant lost to button mashing');
  X('run(dossier)'); await step(); await press('a'); await press('down'); await press('down'); await press('a'); // hat -> some other value
  await step();
  const hatOk = CW.sel.hat === CW.sus.t[0] || CW.sel.hat === undefined;
  assert(hatOk ? CW.warrant === CW.sus.id : CW.warrant === null, 'warrant vs file mismatch');
  for (let i = 0; i < 30 && (X('menus').length || X('dlg')); i++) { await press('b'); await press('a'); }
  console.log('warrant regression ok');
  X('CS = null'); X('dlg = null; menus.length = 0');
  X('boot()');
  for (let i = 0; i < 5; i++) await step();
  X('anyKey = true');
  const results = [];
  let lastSolved = 0, lastLost = 0;
  while (frames < (+process.env.MAXF || 900000)) {
    const menus = X('menus'), dlg = X('dlg'), C = X('CS'), Wm = X('WMETA');
    if (Wm.solved !== lastSolved || Wm.lost !== lastLost) { results.push(Wm.solved > lastSolved ? 'W' : 'L'); lastSolved = Wm.solved; lastLost = Wm.lost; }
    if (C && C.twist) twSeen.add(C.twist.id);
    if (!post && Wm.done && X('card') && X('card').lines.includes('CASE CLOSED')) { console.log('career:', results.join(''), 'solved', Wm.solved, 'lost', Wm.lost, 'done', Wm.done, 'ending', Wm.ending, 'frames', frames); assert(Wm.done === 1 && Wm.lost === 0 && Wm.ending === 'song', 'career did not finish clean'); post = true; results.length = 0; }
    if (post && Wm.solved + Wm.lost >= 9 + 16) break;
    if (menus.length) {
      const m = menus[menus.length - 1], tg = want(m.opts, C);
      assert(tg >= 0, 'bot lost at menu ' + m.opts);
      if (m.i !== tg) await press('down'); else { if (opts0(m) === 'EVIDENCE SHELF') recI++; if (opts0(m) === 'NEXT CASE' && tg === 1) recI = 0; await press('a'); }
    } else if (dlg || X('card')) await press('a');
    else if (X('scene') && X('scene').update && !X('busy')) await press(START); // title
    else if (X('busy') && !C) await press(START); // name entry: "A"
    else await step();
  }
  const Wm = X('WMETA');
  console.log('overtime:', results.join(''), 'twists', [...twSeen].join(' '), 'stamps', Wm.stamps.length, 'booked', Object.keys(Wm.caught).length, 'medals', Wm.medals, 'best', Wm.best, 'records walked', recI >= 5, 'frames', frames);
  assert(post && recI >= 5 && twSeen.size >= 5 && Wm.lost <= 2, 'overtime failed');
  console.log('OK');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
