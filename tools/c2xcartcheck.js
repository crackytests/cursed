// CARL 2 EXTREME structural + save checks for the bonus-cart library (C2X_BONUS_CARTS_GLM_PLAN.md section 12).
// node tools/c2xcartcheck.js [catalog|saves|smoke|mech|travel|plumb|all]   exit 1 on any failure.
// catalog: cart registry, stage references, browser/VM script agreement, shelf nav, save isolation.
// saves:   c2x_cart_saves fixtures on the fake localStorage: validation, isolation from c2x_save/c2x_meta,
//          write failure, restart scope, continue-by-stable-id. smoke: load + step + draw every bonus level.
// mech:    air actions, shields, super drain, big rings, boss duels, doomsday. travel: the soncd warp loop.
// plumb:   smb pipes/warps/power states/fireballs/lifts/the axe.
const { load, G } = require('./c2xvm');
const fs = require('fs'), path = require('path');
const which = process.argv[2] || 'all';
const KEYS = ['up', 'down', 'left', 'right', 'a', 'b', 'c', 'start'];
const fails = [];
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails.push(msg); };
// a level harness: boots one stage with the cart's rules, steps it, reads state
const mk = (id, camp, char) => {
  const ctx = load();
  G.R(ctx, 'RUN.got = {}; RUN.camp = ' + JSON.stringify(camp || null) + '; RUN.char = ' + JSON.stringify(char || 'carl') + '; RUN.x = {}; RUN.bux = 0; loadLevel(LEVELS.find(l => l.id === ' + JSON.stringify(id) + ')); LV.finish = () => {}; scene = worldScene; CUT = 0;');
  let T = ctx.__T || 0;
  return { ctx,
    step(k) { for (const n of KEYS) G.R(ctx, 'kb.' + n + '=' + (k[n] ? 1 : 0)); T = (ctx.__T || T) + 16.7; ctx.__T = T; G.R(ctx, 'loop(' + T + ')'); },
    st(expr) { return JSON.parse(G.R(ctx, 'JSON.stringify(' + expr + ')')); } };
};

// ---------------- catalog ----------------
function catalog() {
  const ctx = load();
  const artDir=path.join(__dirname,'..','c2x');
  const projectileRefs=[...new Set(fs.readdirSync(artDir).filter(p=>p.endsWith('.js')).flatMap(p=>[...fs.readFileSync(path.join(artDir,p),'utf8').matchAll(/spr:\s*XS\.([A-Za-z0-9_]+)/g)].map(m=>m[1])))];
  const missing=projectileRefs.filter(n=>!G.R(ctx,'!!XS['+JSON.stringify(n)+']'));
  check(missing.length===0,'catalog: every named projectile sprite exists ('+projectileRefs.length+' assets; missing '+missing.join(',')+')');
  for(const palette of ['foe','bf','bn']) {
    const pixels=G.R(ctx,`(()=>{cls(BLACK);SHOTS=[{x:100,y:100,spr:XS.pellet,P:XP.${palette}}];drawFX();return FB.filter(p=>p!==BLACK && (p&0xffffff)!==0 && (p>>>24)===255).length;})()`);
    check(pixels>=30,'catalog: shared pellets visibly render with the '+palette+' palette');
  }
  const EXPECT = ['smb', 'smb2', 'smb3', 'sml', 'sml2', 'smw', 'smw2', 'son1', 'son2', 'hc3', 'son3', 'soncd', 'mega', 'mega2', 'mega3', 'mega4', 'mx', 'mx2', 'mx3', 'vania', 'vania2', 'vania3', 'vania4', 'vrondo', 'vsymph', 'kirby', 'kadventure', 'kdream2', 'kstar', 'kdream3'];
  const KNOWN_RULES = ['blocks', 'speed', 'ball', 'rings', 'spindash', 'tales', 'knux', 'mega', 'vania', 'puff', 'mx', 'ice', 'hc3', 'c3k', 'nolite', 'son1', 'son2', 'soncd', 'sml', 'smb2', 'sml2', 'smw2', 'smwx', 'smb3'];
  const ITEMS = ['$', '+', '1', '*', 'F', 'X', 'animal', 'bux10', 'fire', 'bubble', 'zap', '1up', 'star', 'vine', 'veg', 'potion', 'dream', 'bunny'];
  const GOALS = ['flag', 'tape', 'door', 'star', 'sign'];
  const st = JSON.parse(G.R(ctx, `JSON.stringify((() => {
    const ITEMS = ${JSON.stringify(ITEMS)}, GOALS = ${JSON.stringify(GOALS)}, KNOWN_RULES = ${JSON.stringify(KNOWN_RULES)};
    const out = { ids: CATALOG.map(c => c.id), ready: CATALOG.filter(c => c.ready).map(c => c.id), carts: {}, levels: LEVELS.map(l => l.id), camp: LEVELS.filter(l => l.camp).length };
    for (const c of CATALOG) {
      const ls = LEVELS.filter(l => l.camp === c.id);
      out.carts[c.id] = { ready: !!c.ready, n: ls.length, levels: ls.map(l => ({ id: l.id, outfit: l.outfit || null, theme: l.theme, card: l.card || null, boss: l.boss ? l.boss.id : null, goal: l.goal || null, rules: l.rules ? Object.keys(l.rules) : [] })),
        hiddenOutfit: !!OUTFITS.find(o => o.camp === c.id && !o.clear), clearOutfit: !!OUTFITS.find(o => o.camp === c.id && o.clear), end: Array.isArray(c.end) && c.end.length > 0, family: c.family || null, short: c.short, name: c.name };
    }
    out.outfits = OUTFITS.map(o => o.id);
    out.themes = Object.keys(XTHEMES);
    out.bosses = Object.keys(BOSSES);
    out.cards = Object.keys(CARDS);
    out.tracks = Object.keys(TRACKS);
    out.badItems = []; out.badGoals = []; out.badRules = []; out.dupIds = LEVELS.map(l => l.id).filter((id, i, a) => a.indexOf(id) !== i);
    for (const l of LEVELS) { if (!l.camp) continue;
      for (const k in (l.items || {})) if (!ITEMS.includes(l.items[k])) out.badItems.push(l.id + ':' + k + '=' + l.items[k]);
      if (l.goal && !GOALS.includes(l.goal)) out.badGoals.push(l.id + ':' + l.goal);
      for (const k in (l.rules || {})) if (!KNOWN_RULES.includes(k)) out.badRules.push(l.id + ':' + k);
    }
    return out;
  })())`));

  check(st.ids.length === 30, 'catalog has 30 entries (got ' + st.ids.length + ')');
  check(new Set(st.ids).size === 30, 'catalog ids unique');
  check(JSON.stringify(st.ids) === JSON.stringify(EXPECT), 'catalog ids match the plan list in order');
  check(st.levels.length === new Set(st.levels).size && st.dupIds.length === 0, 'stage IDs globally unique (' + st.dupIds.join(',') + ')');
  check(st.camp === 401 + 65 + 4, '470 bonus stages registered (mega: select + 3 masters) (got ' + st.camp + ')');

  for (const id of st.ready) {
    const c = st.carts[id];
    check(c.n > 0, id + ': ready cart has stages (' + c.n + ')');
  }
  // (per-cart detail, evaluated in the vm where the level defs live)
  const detail = G.R(ctx, `(() => {
    const out = [];
    for (const c of CATALOG.filter(q => q.ready)) {
      const ls = LEVELS.filter(l => l.camp === c.id);
      const first = ls[0], last = ls[ls.length - 1];
      const start = (() => { try { const b = first.build(); return b.g.some(r => r.includes('@')); } catch (e) { return 'ERR ' + e.message; } })();
      const finish = last.boss ? BOSSES[last.boss.id] ? 'boss' : 'BOSS MISSING' : 'goal';
      out.push([c.id, start === true ? 'start-ok' : 'START-' + start, finish, ls.every(l => !l.outfit || OUTFITS.find(o => o.id === l.outfit)) ? 'outfits-ok' : 'OUTFIT MISSING',
        ls.every(l => XTHEMES[l.theme]) ? 'themes-ok' : 'THEME MISSING', ls.every(l => !l.card || CARDS[l.card]) ? 'cards-ok' : 'CARD MISSING',
        TRACKS[XTHEMES[first.theme].music] ? 'music-ok' : 'MUSIC MISSING', c.end ? 'end-ok' : 'END MISSING',
        OUTFITS.find(o => o.camp === c.id && !o.clear) ? 'hidden-ok' : 'HIDDEN OUTFIT MISSING', OUTFITS.find(o => o.camp === c.id && o.clear) ? 'clear-ok' : 'CLEAR OUTFIT MISSING'].join(' '));
    }
    return out.join(String.fromCharCode(10));
  })()`);
  let detailBad = 0;
  for (const line of detail.split('\n')) { const bad = /MISSING|ERR|START-/.test(line); if (bad) detailBad++; console.log((bad ? 'FAIL ' : 'PASS ') + line); if (bad) fails.push(line); }

  check(st.badItems.length === 0, 'all ?-block item refs valid (' + st.badItems.join(',') + ')');
  check(st.badGoals.length === 0, 'all goal styles valid (' + st.badGoals.join(',') + ')');
  check(st.badRules.length === 0, 'all rule keys known (' + st.badRules.join(',') + ')');

  // rules objects must not be shared across carts (hc3/son3 independence and general isolation)
  const shared = G.R(ctx, `(() => {
    const byRules = new Map(), out = [];
    for (const l of LEVELS) if (l.camp && l.rules) { const k = l.rules; if (!byRules.has(k)) byRules.set(k, new Set()); byRules.get(k).add(l.camp); }
    for (const [k, camps] of byRules) if (camps.size > 1) out.push([...camps].join('+'));
    return out.join(',');
  })()`);
  check(!shared, 'no rules object shared across carts (' + shared + ')');

  // browser and VM script lists agree (index.html sits in c2x/, so compare basenames)
  const html = fs.readFileSync(path.join(__dirname, '..', 'c2x', 'index.html'), 'utf8');
  const base = p => p.split('/').pop().replace(/\.js$/, '');
  const browser = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => base(m[1]));
  const filesSrc = fs.readFileSync(path.join(__dirname, 'c2xvm.js'), 'utf8');
  const mFiles = filesSrc.match(/const FILES = \[([^\]]+)\]/);
  const vmFiles = mFiles ? mFiles[1].match(/'([^']+)'/g).map(x => x.slice(1, -1)) : [];
  const norm = a => JSON.stringify(a.map(base));
  check(norm(browser) === norm(vmFiles), 'index.html and c2xvm.js script lists agree');

  // hc3 and son3: separate identities; son3 owns its stages; the route matrix is checked
  const info = JSON.parse(G.R(ctx, `JSON.stringify((() => ({
    hc3Ready: CATALOG.find(c => c.id === 'hc3').ready, son3Ready: CATALOG.find(c => c.id === 'son3').ready,
    son3Levels: LEVELS.filter(l => l.camp === 'son3').length, hc3Levels: LEVELS.filter(l => l.camp === 'hc3').length,
    son3C3k: LEVELS.filter(l => l.camp === 'son3').every(l => l.rules && l.rules.c3k === 1),
    hc3NoKnux: LEVELS.filter(l => l.camp === 'hc3').every(l => !l.rules.knux && !l.rules.c3k),
    route: (function () { const cart = CATALOG.find(c2 => c2.id === 'son3'); const out = {};
      for (const q of [['carl', 'carl', 0], ['carlE', 'carl', 127], ['tales', 'tales', 127], ['knux', 'knux', 127]]) { const run = { char: q[1], x: { em: q[2], sem: 0 } }; out[q[0]] = cart.order(run); }
      return out; })()
  }))())`));
  check(info.hc3Ready && info.son3Ready, 'hc3 and son3 are both on the shelf with separate campaigns');
  check(info.son3Levels === 24 && info.hc3Levels === 12, 'son3 owns 24 acts; hc3 owns 12 (' + info.son3Levels + '/' + info.hc3Levels + ')');
  check(info.son3C3k && info.hc3NoKnux, 'son3 stages carry the lock-on rule profile; hc3 never activates knux rules');
  check(info.route.carl.length === 23 && !info.route.carl.includes('s3k1') && info.route.carl.includes('s3m2'), 'route: carl without emeralds skips Hidden Palace and still reaches Death Egg');
  check(info.route.carlE.length === 24 && info.route.carlE.includes('s3k1'), 'route: carl with 7 emeralds takes Hidden Palace');
  check(info.route.tales.length === 24 && info.route.knux.length === 22 && info.route.knux[info.route.knux.length - 1] === 's3l1', 'route: knux ends at Sky Sanctuary; tales gets Hidden Palace');
  // shelf navigation: every cart reachable, pages of ten, short final page handled
  for (const n of [30, 23, 9]) {
    const pages = Math.max(1, Math.ceil(n / 10));
    let seen = new Set([0]), i = 0;
    for (let k = 0; k < n - 1; k++) { i = G.R(ctx, `shelfNav(${n}, ${i}, 'right')`); seen.add(i); }
    check(seen.size === n && i === n - 1, 'shelf right wrap visits all ' + n + ' carts');
    let bad = 0, pseen = new Set();
    for (let j = 0; j < n; j++) for (const key of ['up', 'down']) {
      const to = G.R(ctx, `shelfNav(${n}, ${j}, '${key}')`);
      if (!(to >= 0 && to < n)) bad++;
      if (key === 'page' || j % 10 === 0) {}
    }
    for (let j = 0; j < n; j += 3) pseen.add(Math.floor(G.R(ctx, `shelfNav(${n}, ${j}, 'page')`) / 10));
    check(bad === 0, 'shelf up/down stay in range for ' + n + ' carts');
    check(pseen.size === pages, 'shelf C key reaches every page (' + pseen.size + '/' + pages + ')');
    // bottom row of a short final page wraps into the same column at the top
    if (n % 10 < 5) {
      const j = n - 1, to = G.R(ctx, `shelfNav(${n}, ${j}, 'down')`);
      check(to === j % 5, 'short final page: down from last cart wraps to column top (' + j + ' -> ' + to + ')');
    }
  }
}

// ---------------- saves ----------------
async function saves() {
  // F1: empty storage boots, fresh container
  {
    const ctx = load();
    check(G.R(ctx, 'JSON.stringify(cartSaves())') === '{"v":1,"carts":{}}', 'F1 empty storage: fresh versioned container');
  }
  // F2: existing base save + meta survive cart play untouched; son3 clear + outfits stay earned
  {
    const base = JSON.stringify({ lv: 3, outfit: 'hog', words: 12, bux: 44 });
    const meta = JSON.stringify({ boots: 9, clears: 2, got: { knux: 1, hyper: 1, tux: 1 }, carts: { son3: 1, son1: 1 } });
    const ctx = load({ c2x_save: base, c2x_meta: meta, c2x_cart_saves: JSON.stringify({ v: 1, carts: { hc3: { lv: 'hc3x', bux: 5, lives: 3 } } }) });
    G.R(ctx, `saveCartRun('smb', 'smb2', 33, 4); saveCartRun('hc3', 'hc3a', 7, 2);`);
    const ls = ctx.__LS;
    check(ls.c2x_save === base, 'F2 base save untouched by cart saves');
    check(ls.c2x_meta === meta, 'F2 meta untouched; old son3 clear and knux/hyper outfits remain earned');
    const cs = JSON.parse(ls.c2x_cart_saves);
    check(cs.carts.smb && cs.carts.smb.lv === 'smb2' && cs.carts.smb.bux === 33 && cs.carts.smb.lives === 4, 'F2 cart run saved by stable stage id');
    check(cs.carts.hc3 && cs.carts.hc3.lv === 'hc3a', 'F2 independent hc3 run coexists with son3 clear');
  }
  // F3/F4: corrupt payloads never erase the original and never crash
  for (const [name, payload] of [['invalid JSON', '{nope'], ['unknown version', JSON.stringify({ v: 99, carts: { smb: { lv: 'smb1' } } })], ['wrong types', JSON.stringify({ v: 1, carts: { smb: { lv: 5, bux: 'x', lives: null } } })], ['removed stage', JSON.stringify({ v: 1, carts: { smb: { lv: 'nope' }, son1: { lv: 'son1d', bux: 3, lives: 2 } } })]]) {
    const ctx = load({ c2x_cart_saves: payload });
    const raw = ctx.__LS.c2x_cart_saves;
    const got = JSON.parse(G.R(ctx, `JSON.stringify(cartSaves())`));
    check(ctx.__LS.c2x_cart_saves === raw, 'F ' + name + ': original payload preserved');
    check(!got.carts.smb, 'F ' + name + ': bad run entry dropped');
    const keep = name === 'removed stage' ? got.carts.son1 : null;
    check(name !== 'removed stage' || (keep && keep.lv === 'son1d' && keep.bux === 3), 'F ' + name + ': valid sibling entry kept');
  }
  // F5: storage write failure is reported, not faked; previous data intact
  {
    const good = JSON.stringify({ v: 1, carts: { son1: { lv: 'son1b', bux: 3, lives: 2 } } });
    const ctx = load({ c2x_cart_saves: good });
    G.R(ctx, `localStorage.setItem = () => { throw new Error('quota'); };`);
    const ok = G.R(ctx, `saveCartRun('son1', 'son1d', 9, 3)`);
    check(ok === false && G.R(ctx, 'XC_SAVE_ERR') === 1, 'F5 write failure returns false and raises the flag');
    check(JSON.parse(ctx.__LS.c2x_cart_saves).carts.son1.lv === 'son1b', 'F5 previous stored run intact after failed write');
  }
  // F6: restart erases only that cart's run
  {
    const ctx = load({ c2x_cart_saves: JSON.stringify({ v: 1, carts: { son1: { lv: 'son1b', bux: 3, lives: 2 }, kirby: { lv: 'kirby2', bux: 8, lives: 4 } } }) });
    G.R(ctx, `eraseCartRun('son1')`);
    const cs = JSON.parse(ctx.__LS.c2x_cart_saves);
    check(!cs.carts.son1 && cs.carts.kirby, 'F6 restart erases only the selected run');
  }
  // F7: playCart continue resumes at the saved stable stage and restores the base run afterwards
  {
    const ctx = load({ c2x_cart_saves: JSON.stringify({ v: 1, carts: { son1: { lv: 'son1d', bux: 21, lives: 3 } } }), c2x_save: JSON.stringify({ lv: 2, outfit: 'hog', words: 5, bux: 9 }) });
    G.R(ctx, `
      const played = [];
      playLevel = async i => { played.push(LEVELS[i].id); if (played.length >= 2) return 'quit'; return 'clear'; };
      tally = async () => {}; cartTitle = async () => {}; bigCard = async () => {}; levelCard = async () => {};
      gameOverScreen = async () => {}; cartOutro = async () => {};
      RUN.lv = 2; RUN.bux = 9; RUN.lives = 5;
    `);
    {
      await (async () => {
      await G.R(ctx, `playCart(CATALOG.find(c => c.id === 'son1'), 'continue')`);
      const played = JSON.parse(G.R(ctx, 'JSON.stringify(played)'));
      check(played[0] === 'son1d' && played[1] === 'son1m2', 'F7 continue resumes at the saved stage in route order (' + played.join(' -> ') + ')');
      check(G.R(ctx, 'JSON.stringify({lv:RUN.lv,camp:RUN.camp,bux:RUN.bux})') === '{"lv":2,"camp":null,"bux":9}', 'F7 base run state restored after the cart');
      check(G.R(ctx, 'RUN.cartFrom || 0') === 0, 'F7 test-only cartFrom cleared after use');
      check(JSON.parse(ctx.__LS.c2x_cart_saves).carts.son1.lv === 'son1m2', 'F7 run re-saved at each stage entry');
      })();
    }
  }
}

// ---------------- smoke: load, update, and draw every bonus level ----------------
function smoke() {
  const ctx = load();
  const errs = [];
  ctx.console = Object.assign({}, console, { error: (...a) => errs.push(a.map(String).join(' ')) });
  const out = JSON.parse(G.R(ctx, `JSON.stringify((() => {
    const res = []; RUN.got = {};
    for (let i = 5; i < LEVELS.length; i++) {
      try {
        loadLevel(LEVELS[i]); LV.finish = () => {};
        const goal = ENTS.some(e => e.kind === 'goal');
        worldUpdate(); for (let f = 0; f < 20; f++) worldUpdate();
        worldDraw();
        res.push([LEVELS[i].id, goal ? 1 : 0, PL.dead ? 1 : 0].join(':'));
      } catch (e) { res.push(LEVELS[i].id + ':ERR:' + e.message); }
    }
    return res;
  })())`));
  for (const line of out) {
    const [id, goal, dead, err] = line.split(':');
    check(goal === '1' && err === undefined, 'smoke ' + id + (err ? ' -> ' + err : ''));
  }
  check(errs.length === 0, 'smoke: no console errors (' + (errs[0] || 'none') + ')');
}

// ---------------- soncd time travel: the full loop through the real cart runner ----------------
// plays zone-a blind with sign-aware ground crossings; act 1's generators are destroyed (good route),
// act 2's are left humming (bad route), so both futures and the route function are exercised.
async function travel() {
  const ctx = load();
  const R = s => G.R(ctx, s);
  R('anyKey = true; run(boot)');
  R(`titleScreen = async () => { await playCart(CATALOG.find(c => c.id === 'soncd'), 'start'); DBG.done = 1; };`);
  const want = [['cda1', 'present'], ['cda1p', 'past'], ['cda1g', 'good'], ['cda2', 'present'], ['cda2p', 'past'], ['cda2b', 'bad'], ['cda3b', 'bad']];
  const seen = [];
  let T = 0, lastId = '', settled = 0, lastMove = 0;
  for (let f = 0; f < 160000; f++) {
    for (const n of ['up', 'down', 'left', 'a', 'c', 'start']) R('kb.' + n + '=0');
    R('kb.right=1');
    // stay grounded when a time sign is just ahead so the speed crossing registers;
    // jump the moment a gap opens in the ground row so pit crossings don't depend on hop-cadence luck;
    // if the run stops making progress (a spike death-loop), flail for 60 frames to break the pattern
    const stuck = f - lastMove;
    const flail = stuck > 9000 && stuck % 9000 < 60;
    const k = flail ? 1 : R(`(function(){
      if (!LV || CUT || !ENTS) return 0;
      if (ENTS.some(e => e.kind === 'timesign' && e.x > PL.x - 4 && e.x - PL.x < 96)) return 0;
      if (PL.on) { const tx = (PL.x + PL.w) >> 4; for (let d = 1; d < 5; d++) if ((LV.g[12] || '')[tx + d] !== '#') return 1; }
      return ${f % 36 < 14} ? 1 : 0;
    })()`);
    R('kb.b=' + k);
    T += 16.7; R('loop(' + T + ')');
    for (let j = 0; j < 2; j++) await new Promise(r => setImmediate(r));
    if (!R('LV') || R('CUT')) continue;
    if (R(`LV.def.era === 'past' && RUN.x && !RUN.x.f1 && ${f % 20 === 0} ? 1 : 0`) === 1)
      R(`for (const e of ENTS) if (e.kind === 'generator' && !e.dying) hitFoe(e, 99, 'bong')`);
    const id = R('LV.def.id'), era = R(`LV.def.era || 'present'`);
    if (id !== lastId) { seen.push([id, era]); lastId = id; lastMove = f; }
    if (f - lastMove > 40000) { console.log('  travel stall in ' + id + '/' + era + ' at x=' + R('PL.x | 0') + ' y=' + R('PL.y | 0') + ' dead=' + R('PL.dead') + ' bux=' + R('RUN.bux') + ' lives=' + R('RUN.lives')); break; } // stalled: report where
    if (/^cd[a-g]3/.test(id)) { settled = 1; break; }
    if (R('typeof DBG.done') !== 'undefined') break;
  }
  const got = seen.slice(0, want.length);
  check(settled, 'travel: the run reaches a zone act 3 through real warps');
  check(JSON.stringify(got) === JSON.stringify(want), 'travel: stage chain matches the warp routes (' + JSON.stringify(got) + ')');
  check(R(`JSON.stringify(RUN.x && RUN.x.f1)`) === '"bad"', 'travel: the dirty timeline leaves the zone flag bad (f1=' + R(`RUN.x && RUN.x.f1`) + ')');
  const save = R(`(function(){ try { return JSON.parse(__LS.c2x_cart_saves).carts.soncd.lv; } catch (e) { return 'none'; } })()`);
  check(save === lastId, 'travel: the resume save tracks the traveled stage (' + save + ' / ' + lastId + ')');
}

// ---------------- plumber cart checks (smb): pipes, warps, power states, fireballs, lifts, the axe ----------------
async function plumb() {
  {
    const m=mk('smb3','smb');
    G.R(m.ctx,'ENTS=ENTS.filter(e=>!e.foe && e.kind!=="post");ARENA={x0:120*16,x1:140*16,saved:[]};LV.lock=ARENA.x0;BOSS=BOSSES.bosser();PL.x=121*16;PL.y=172;PL.on=true;camX=ARENA.x0;');
    const heights=new Set();let invisible=0;
    for(let f=0;f<180;f++) {
      m.step({});
      const rendered=m.st(`(()=>{const out=[];const all=SHOTS;for(const shot of all.filter(s=>s.fire && !s.dead && s.t===288)) {
        SHOTS=all.filter(s=>s!==shot);worldDraw();const before=FB.slice();SHOTS=all;worldDraw();let pixels=0;
        for(let y=Math.round(shot.y-camY);y<Math.round(shot.y-camY)+shot.h;y++)for(let x=Math.round(shot.x-camX);x<Math.round(shot.x-camX)+shot.w;x++)if(x>=0&&x<W&&y>=0&&y<H&&FB[y*W+x]!==before[y*W+x] && (FB[y*W+x]&0xffffff)!==0 && (FB[y*W+x]>>>24)===255)pixels++;
        out.push({y:shot.y,pixels});
      }return out;})()`);
      for(const shot of rendered){heights.add(shot.y);if(shot.pixels<20)invisible++;}
    }
    check(heights.has(177) && heights.has(150),'plumb: the first boss emits both low and high fireballs');
    check(heights.size===2 && invisible===0,'plumb: both first-boss fireballs visibly paint their active hitboxes');
  }
  {
    const m=mk('smb1','smb');
    G.R(m.ctx,'ENTS=ENTS.filter(e=>!e.foe); LV.g[8][16]="?"; LV.g[9][14]="."; LV.def.items=Object.assign({},LV.def.items,{"16,8":"F"}); PL.x=16*16+3; PL.y=172; PL.on=true;');
    for(let f=0;f<60;f++)m.step(f<30?{b:1}:{});
    for(let f=0;f<24;f++)m.step({left:1});
    for(let f=0;f<40;f++)m.step({right:f<26,b:1});
    check(m.st('PL.fire')===1, 'plumb: normal jump collects the flower above a four-tile item block');
  }
  {
    const m = mk('smb1', 'smb');
    G.R(m.ctx, 'LV.time=0;');
    await G.step(m.ctx, 250);
    const s=m.st('({time:LV.time,lives:RUN.lives,dead:PL.dead})');
    check(s.time>0 && s.lives===4 && !s.dead, 'plumb: timeout costs one life and resets the retry clock');
  }
  {
    const m = mk('smb1', 'smb');
    const s = m.st(`(() => {
      const e = ENTS.find(e=>e.kind==='oneup');
      if(!e) return {visible:false, gained:0};
      const n=RUN.lives; PL.x=e.x; PL.y=e.y; PL.dead=0;
      e.upd(e); e.upd(e);
      return {visible:typeof e.draw==='function', gained:RUN.lives-n};
    })()`);
    check(s.visible && s.gained===1, 'plumb: map extra life renders and awards exactly one life');
  }
  const ctx = load();
  const R = s => G.R(ctx, s);
  R('anyKey = true; run(boot)');
  // every pipe key sits on a real pipe top with headroom, and every destination is real
  const bad = JSON.parse(R(`(function(){
    const out = [];
    for (const L of LEVELS.filter(l => l.camp === 'smb' && l.pipes)) {
      const b = L.build();
      for (const k in L.pipes) {
        const [tx, ty] = k.split(',').map(Number);
        if (b.g[ty][tx] !== 'P' || b.g[ty - 1][tx] === 'P') out.push(L.id + ':' + k + ' not a pipe top');
        const spec = L.pipes[k];
        if (Array.isArray(spec)) {
          if (!b.g[spec[1]] || b.g[spec[1]][spec[0]] === undefined) out.push(L.id + ':' + k + ' room target off-map');
          else if (spec[1] + 1 < b.h && b.g[spec[1] + 1][spec[0]] !== '#' && b.g[spec[1] + 1][spec[0]] !== '=' && b.g[spec[1] + 1][spec[0]] !== 'B' && b.g[spec[1] + 1][spec[0]] !== '@' && b.g[spec[1] + 1][spec[0]] !== '.') out.push(L.id + ':' + k + ' room target not standable (' + b.g[spec[1] + 1][spec[0]] + ')');
        } else if (!LEVELS.find(l => l.id === spec.lv)) out.push(L.id + ':' + k + ' warp to missing stage ' + spec.lv);
      }
    }
    return JSON.stringify(out);
  })()`));
  check(bad.length === 0, 'plumb: every pipe key is a pipe top and every destination is real (' + (bad[0] || 'clean') + ')');
  // growth is ceiling-safe: under a 1-tile roof, big stays deferred, h stays 20
  {
    const m = mk('smb1', 'smb', 'carl');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe); PL.x = 40;');
    for (let f = 0; f < 40; f++) m.step({});
    G.R(m.ctx, 'LV.g[11] = LV.g[11].slice(); LV.g[11][2] = "."; LV.g[11][3] = "."; LV.g[10] = LV.g[10].slice(); LV.g[10][2] = "#"; LV.g[10][3] = "#"; PL.x = 40; PL.y = 172; PL.vx = 0; PL.vy = 0; PL.hurt = 0; plumbGrow(0);');
    const s1 = m.st('({ big: PL.big, h: PL.h, pend: PL.pendingBig | 0 })');
    check(s1.big === 1 && s1.h === 20 && s1.pend === 1, 'plumb: growth defers under a ceiling (big=' + s1.big + ' h=' + s1.h + ' pend=' + s1.pend + ')');
    G.R(m.ctx, 'LV.g[10][2] = "."; LV.g[10][3] = ".";');
    for (let f = 0; f < 60; f++) m.step({});
    const s2 = m.st('({ h: PL.h, pend: PL.pendingBig | 0 })');
    check(s2.h === 26 && s2.pend === 0, 'plumb: growth completes when the roof opens (h=' + s2.h + ')');
    G.R(m.ctx, 'PL.hurt = 0; ouch(1, "probe");');
    const s3 = m.st('({ big: PL.big | 0, h: PL.h })');
    check(s3.big === 0 && s3.h === 20, 'plumb: a hit shrinks big Carl back down (h=' + s3.h + ')');
  }
  // the fireball kills a foe and hurts a boss
  {
    const m = mk('smb21', 'smb', 'carl');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe); PL.fire = 1; PL.big = 1; PL.h = 26;');
    G.R(m.ctx, 'PL.face = 1; const g0 = makeFoe("n", PL.x + 48, PL.y + 2); g0.ai = () => 1; ENTS.push(g0); plumbFire();');
    for (let f = 0; f < 120; f++) m.step({});
    const s = m.st('({ fire: FIRE.length, dead: ENTS.filter(e2 => e2.foe).every(e2 => e2.dead) })');
    check(s.dead, 'plumb: the fireball flies and kills a goonba (left=' + s.fire + ')');
  }
  {
    const m = mk('smb3', 'smb', 'carl');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe && e2.kind !== "post");');
    G.R(m.ctx, 'ARENA = { x0: 0, x1: 320, saved: [] }; LV.lock = 0; LV.def = Object.assign({}, LV.def, { boss: { id: "bosser", at: 0 } }); BOSS = BOSSES.bosser(); BOSS.hp = BOSS.max; PL.fire = 1; PL.big = 1; PL.h = 26; RUN.bux = 99;');
    G.R(m.ctx, 'plumbFire();');
    for (let f = 0; f < 120; f++) m.step({});
    const hp = m.st('BOSS ? BOSS.hp : -1');
    check(hp >= 0 && hp < 10, 'plumb: the fireball reaches King Bosser (hp=' + hp + '/10)');
  }
  // a lift lands you and carries you
  {
    const m = mk('smb62', 'smb', 'carl');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe); PL.x = 33 * 16; PL.y = 60; PL.vx = 0; PL.vy = 0;');
    G.R(m.ctx, 'ENTS.push({ kind: "lift", x: 33 * 16 - 40, y: 150, x0: 33 * 16 - 40, y0: 150, w: 80, h: 8, axis: "y", range: 40, sp: .55, ph: 0, dx: 0, dy: 0, px: 0, py: 0, rider: 0, upd(e) { e.px = e.x; e.py = e.y; e.ph += e.sp; if (e.ph > e.range || e.ph < 0) e.sp = -e.sp; e.y = e.y0 + e.ph; e.dx = e.x - e.px; e.dy = e.y - e.py; return 1; }, draw() {} });');
    let rode = 0;
    for (let f = 0; f < 400; f++) { m.step({}); const st = m.st('(function(){ const l = ENTS.find(e2 => e2.kind === "lift" && e2.x < 490); if (!l) return null; return JSON.stringify({ ride: l.rider, on: PL.on | 0, feet: (PL.y + PL.h) | 0, ly: l.y | 0 }); })()'); if (!st) break; const o = JSON.parse(st); if (o.ride && o.on && Math.abs(o.feet - o.ly) < 6) rode++; }
    check(rode > 120, 'plumb: the lift lands Carl and carries him (' + rode + ' frames riding)');
  }
  // the axe finish: bridge out, boss gone, arena open
  {
    const m = mk('smb3', 'smb', 'carl');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe && e2.kind !== "post" && e2.kind !== "axe"); ARENA = { x0: 120 * 16, x1: 120 * 16 + 320, saved: [] }; LV.lock = 0; BOSS = BOSSES.bosser(); BOSS.hp = BOSS.max; RUN.bux = 99; PL.hp = LIMIT.maxHP; PL.star = 9999; ENTS.push({ kind: "axe", x: 2193, y: 174, w: 14, h: 18 });');
    G.R(m.ctx, 'PL.x = 2180; PL.y = 172; PL.vx = 0; camX = clamp(PL.x - 140, 0, LV.w * 16 - 320);');
    for (let f = 0; f < 300; f++) { m.step({ right: 1 }); await new Promise(r => setImmediate(r)); if (!m.st('BOSS')) break; }
    const s = m.st('({ gone: !BOSS, bridge: LV.g[12].filter(c2 => c2 === "B").length, x: PL.x | 0, dead: PL.dead | 0 })');
    check(s.gone && s.bridge === 0, 'plumb: the axe drops the bridge and Bosser (gone=' + s.gone + ', B=' + s.bridge + ', x=' + s.x + ', dead=' + s.dead + ')');
  }
}

(async () => {
  if (which === 'catalog' || which === 'all') { console.log('== catalog =='); catalog(); }
  if (which === 'saves' || which === 'all') await saves();
  if (which === 'smoke' || which === 'all') { console.log('== smoke =='); smoke(); }
  if (which === 'mech' || which === 'all') { console.log('== mech =='); await mech(); }
  if (which === 'travel' || which === 'all') { console.log('== travel =='); await travel(); }
  if (which === 'plumb' || which === 'all') { console.log('== plumb =='); await plumb(); }
  if (which === 'sml' || which === 'all') { console.log('== sml =='); await sml(); }
  if (which === 'smb2' || which === 'all') { console.log('== smb2 =='); await smb2(); }
  if (which === 'smb3' || which === 'all') { console.log('== smb3 =='); await smb3Checks(); }
  if (which === 'smw2' || which === 'all') { console.log('== smw2 =='); await smw2checks(); }
  if (which === 'smwx' || which === 'all') { console.log('== smwx =='); await smwxChecks(); }
  if (which === 'sml2' || which === 'all') { console.log('== sml2 =='); await sml2checks(); }
  console.log(fails.length ? fails.length + ' FAILURE(S)' : 'ALL CHECKS PASS');
  process.exit(fails.length ? 1 : 0); // CJS-safe exit; no top-level await anywhere in this file
})();

// ---------------- mechanics: the wave-2 hedge scenarios, stepped synchronously ----------------
async function mech() {
  {
    const ctx=load();
    const bad=JSON.parse(G.R(ctx,`JSON.stringify(LEVELS.filter(l=>l.camp&&l.boss).flatMap(l=>{RUN.got={};RUN.camp=l.camp;RUN.x={};loadLevel(l);return ENTS.filter(e=>e.kind==='post'&&e.x>=l.boss.at*16&&e.x<(l.boss.at+20)*16).map(e=>l.id);} ))`));
    check(bad.length===0,'hedge: boss checkpoints stay outside the sealed arenas ('+bad.join(',')+')');
    const m=mk('cde3','soncd');
    G.R(m.ctx,'PL.x=144*16+3;PL.y=172;PL.on=true;');m.step({});
    G.R(m.ctx,'PL.hurt=0;ouch(1,"probe",PL.x);');
    // Resume when the retry is visible; waiting 200 frames parked beside foes allowed a second death.
    for(let f=0;f<160 && m.st('PL.dead || post.fade>0');f++)await G.step(m.ctx,1);
    check(!m.st('PL.dead') && m.st('post.fade')===0,'hedge: the Workbench retry restores a visible, living player');
    check(m.st('PL.cx')<150*16 && m.st('RUN.bux')===0,'hedge: the Workbench checkpoint saves the pre-arena position');
    G.R(m.ctx,'kb.right=1;');await G.step(m.ctx,30);
    check(m.st('RUN.bux')>0,'hedge: normal controls reach rings after the Workbench checkpoint');
  }
  {
    const m=mk('cde3','soncd');
    G.R(m.ctx,'ENTS=ENTS.filter(e=>!e.foe);ARENA={x0:150*16,x1:170*16,saved:[]};BOSS=BOSSES.zapper();LV.lock=ARENA.x0;PL.x=193*16;PL.y=172;PL.on=true;RUN.bux=10;');
    await G.step(m.ctx,115);
    check(m.st('BOSS.hp')===10 && !m.st('BOSS.sweep'),'hedge: the Workbench lamp remains protected before its normal sweep');
    G.R(m.ctx,'PL.x=BOSS.x-24;PL.y=172;PL.vx=PL.vy=0;PL.on=true;');
    for(let f=0;f<20;f++)m.step({right:1,b:1});
    check(m.st('BOSS.hp')<10 && !m.st('PL.dead'),'hedge: a normal spin jump damages the exposed Workbench lamp without a thrown weapon');
  }
  {
    const m=mk('hc3e1','hc3');
    check(m.st('LV.g[9][88]')==='5' && !m.st('ENTS.some(e=>e.kind==="spark")'), 'hedge: the snowboard end marker remains a course marker');
  }
  {
    const m=mk('son1m3','son1');
    const s=m.st('(()=>{const e=ENTS.find(e=>e.kind==="bigring");return {feet:e.y+e.h,embedded:!!boxHit(e.x+1,e.y+1,e.w-2,e.h-2,solidAt)};})()');
    check(s.feet===12*16 && !s.embedded, 'hedge: the special-stage ring sits above its floor');
  }
  // hc3 Carl: B in the air is the instant shield, never a glide
  {
    const m = mk('hc3a1', 'hc3', 'carl');
    for (let f = 0; f < 30; f++) m.step({});
    m.step({ b: 1 }); m.step({}); m.step({ b: 1 });
    const s = m.st('({glide: PL.glide, insta: PL.insta > 0})');
    check(!s.glide && s.insta, 'hc3 Carl: air-B gives the instant shield, not a glide');
  }
  // son3 Knucklehead: glides. son3 Carl: does not
  {
    const m = mk('s3a1', 'son3', 'knux');
    for (let f = 0; f < 30; f++) m.step({});
    m.step({ b: 1 }); m.step({}); m.step({ b: 1 });
    check(m.st('PL.glide'), 'son3 Knucklehead: air-B glides');
    const m2 = mk('s3a1', 'son3', 'carl');
    for (let f = 0; f < 30; f++) m2.step({});
    m2.step({ b: 1 }); m2.step({}); m2.step({ b: 1 });
    const s = m2.st('({glide: PL.glide, insta: PL.insta > 0})');
    check(!s.glide && s.insta, 'son3 Carl: air-B is the shield, glide is Knucklehead-only');
  }
  // son3 Tales: flight engages and rises while held
  {
    const m = mk('s3b1', 'son3', 'tales');
    for (let f = 0; f < 30; f++) m.step({});
    m.step({ b: 1 }); m.step({}); m.step({ b: 1 });
    check(m.st('PL.fly'), 'son3 Tales: air-B engages flight');
    let rose = false;
    for (let f = 0; f < 40; f++) { m.step({ b: 1 }); if (m.st('PL.vy < -1')) rose = true; }
    check(rose, 'son3 Tales: holding B rises');
  }
  // rings are health: a hit at zero bux is death
  {
    const m = mk('hc3a1', 'hc3', 'carl');
    for (let f = 0; f < 5; f++) m.step({});
    m.step({ b: 1 });
    G.R(m.ctx, 'RUN.bux = 0; PL.hurt = 0; PL.vy = 2; ouch(1, "test");');
    for (let f = 0; f < 10; f++) m.step({});
    check(m.st('PL.dead'), 'hedge: a hit at zero bux kills');
  }
  // the instant shield swats a shot
  {
    const m = mk('hc3a1', 'hc3', 'carl');
    for (let f = 0; f < 30; f++) m.step({});
    G.R(m.ctx, 'SHOTS.push({ x: PL.x + 20, y: PL.y + 8, w: 6, h: 6, vx: -2, vy: 0, t: 100, solid: 0 }); PL.hurt = 0;');
    m.step({ b: 1 }); m.step({}); m.step({ b: 1 });
    for (let f = 0; f < 8; f++) m.step({});
    check(m.st('SHOTS.length') === 0, 'hc3: the instant shield deflects a shot');
  }
  // super: transform on C with seven emeralds, drains bux, ends dry
  {
    const m = mk('hc3a1', 'hc3', 'carl');
    G.R(m.ctx, 'RUN.x.em = 127; RUN.bux = 120; ENTS = ENTS.filter(e => !e.foe);');
    for (let f = 0; f < 25; f++) m.step({});
    m.step({ c: 1 });
    check(m.st('PL.super') === 1, 'hc3: seven emeralds + C transforms on the ground');
    G.R(m.ctx, 'RUN.bux = 1;');
    for (let f = 0; f < 1500 && m.st('PL.super'); f++) m.step({});
    check(!m.st('PL.super') && m.st('RUN.bux') < 1, 'hc3: super drains bux and ends dry (bux=' + m.st('RUN.bux') + ')');
  }
  // the big ring grants and SAVES the emerald; hc3 and son3 never cross-write
  {
    const ctx = load({ c2x_save: JSON.stringify({ lv: 1, outfit: 'classic', words: 0, bux: 0 }) });
    const before = ctx.__LS.c2x_save;
    G.R(ctx, 'RUN.got = {}; RUN.camp = "hc3"; RUN.char = "carl"; RUN.x = {}; RUN.bux = 60; loadLevel(LEVELS.find(l => l.id === "hc3a1")); LV.finish = () => {}; scene = worldScene; CUT = 0;');
    G.R(ctx, 'hcSpecial = async () => true;'); // the trial itself is exercised separately; here: the grant path
    const e = JSON.parse(G.R(ctx, 'JSON.stringify(ENTS.find(e2 => e2.kind === "bigring"))'));
    G.R(ctx, 'PL.x = PL.cx = ' + (e.x + 2) + '; PL.y = PL.cy = ' + (e.y + 10) + '; respawnState(); PL.x = PL.cx = ' + (e.x + 2) + '; PL.y = PL.cy = ' + (e.y + 10) + ';');
    let T = ctx.__T || 0;
    await (async () => {
      for (let f = 0; f < 90; f++) { T += 16.7; ctx.__T = T; G.R(ctx, 'loop(' + T + ')'); for (let j = 0; j < 2; j++) await new Promise(r => setImmediate(r)); }
      const em = G.R(ctx, '(RUN.x.em || 0)');
      check(em === 1, 'hc3: the big ring grants emerald 1 through the real entity');
      const cs = JSON.parse(ctx.__LS.c2x_cart_saves);
      check(cs.carts.hc3 && cs.carts.hc3.x && cs.carts.hc3.x.em === 1, 'hc3: the emerald saved immediately');
      check(ctx.__LS.c2x_save === before, 'hc3: base save untouched by the ring');
      G.R(ctx, 'RUN.camp = "son3"; RUN.x = { em: 3 }; saveCartX("son3");');
      const cs2 = JSON.parse(ctx.__LS.c2x_cart_saves);
      check(cs2.carts.hc3.x.em === 1 && cs2.carts.son3.x.em === 3, 'isolation: hc3 and son3 saves never cross-write');
    })();
  }
  // the snowboard ride ends on solid ground past the slope
  {
    const m = mk('hc3e1', 'hc3', 'carl');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe); RUN.bux = 99;');
    for (let f = 0; f < 500; f++) m.step({ right: 1 });
    const s = m.st('({done: LV.boardDone, x: PL.x | 0, dead: PL.dead})');
    check(s.done && !s.dead && s.x > 85 * 16, 'hc3: the snowboard run ends grounded past the slope (x=' + s.x + ')');
  }
  // Boss wins use c2xplay and c2xhedgecheck. The old duel counted initial HP as a hit.
  // doomsday: the scene resolves whatever the outcome and restores the world scene
  {
    const ctx = load();
    G.R(ctx, 'RUN.outfit = "classic"; RUN.char = "carl"; RUN.x = {}; loadLevel(LEVELS.find(l => l.id === "s3m2")); LV.finish = () => {}; scene = worldScene;');
    G.R(ctx, 'window = window || {}; window.__settled = undefined; hcDoomsday().then(v => { window.__settled = v; });');
    await (async () => {
      let T = ctx.__T || 0;
      for (let f = 0; f < 4000; f++) {
        const k = f % 40 < 20 ? { b: 1 } : {};
        if (f % 12 === 0) k.a = 1;
        for (const n of KEYS) G.R(ctx, 'kb.' + n + '=' + (k[n] ? 1 : 0));
        T += 16.7; ctx.__T = T; G.R(ctx, 'loop(' + T + ')');
        for (let j = 0; j < 2; j++) await new Promise(r => setImmediate(r));
        if (G.R(ctx, 'typeof window.__settled') !== 'undefined' && G.R(ctx, 'scene === worldScene')) break;
      }
      const settled = G.R(ctx, 'window.__settled');
      check(typeof settled === 'boolean' && G.R(ctx, 'scene === worldScene'), 'doomsday: the chase resolves and restores the world (' + settled + ')');
    })();
  }
}
// ---------------- SUPER CARL LAND: superball, shell bombs, the shooter scenes ----------------
async function sml() {
  {
    const m=mk('sml6','sml');
    G.R(m.ctx,'anyKey=true;LV.done=1;goalSeq(ENTS.find(e=>e.kind==="goal"));');
    for(let f=0;f<400&&!m.st('!!scene.__sml && !CARD');f++){m.step({a:f%24<2});await new Promise(r=>setImmediate(r));}
    G.R(m.ctx,'scene.__sml.hp=0;');
    await G.step(m.ctx,260);
    check(m.st('RUN.lives')===4 && m.st('RUN.deaths')===1 && !m.st('PL.dead'), 'sml: a vehicle loss costs one life and returns to the checkpoint');
  }
  {
    const m=mk('sml6','sml');
    G.R(m.ctx,'anyKey=true; var pilotDone=0; run(async()=>{pilotDone=await smlShooter("sub")?1:-1;});');
    for(let f=0;f<400&&!m.st('!!scene.__sml && !CARD');f++){m.step({a:f%24<2});await new Promise(r=>setImmediate(r));}
    check(m.st('!!scene.__sml'), 'sml: the vehicle starts through its real instruction cards');
    if(m.st('!!scene.__sml')) {
      const y=m.st('scene.__sml.y');
      G.R(m.ctx,'kb.a=0;kb.down=1;');await G.step(m.ctx,12);
      const down=m.st('scene.__sml.y');
      G.R(m.ctx,'kb.down=0;kb.up=1;');await G.step(m.ctx,24);
      check(down>y && m.st('scene.__sml.y')<down, 'sml: Down sinks and Up rises');
      G.R(m.ctx,'kb.up=0;scene.__sml.dist=scene.__sml.goal;');await G.step(m.ctx,88);
      check(m.st('pilotDone')===0, 'sml: the vehicle waits for its ending before advancing the cart');
      await G.step(m.ctx,60);
      check(m.st('pilotDone')===1 && m.st('scene===worldScene') && !m.st('CUT'), 'sml: completion returns a restored world scene');
    }
  }
  {
    const m=mk('sml5','sml');
    G.R(m.ctx,require('./c2xbfs'));
    const p=JSON.parse(G.R(m.ctx,`JSON.stringify((()=>{
      const e=ENTS.find(e=>e.kind==='oneup');
      ENTS=ENTS.filter(e=>!e.foe && e.kind!=='goal');
      ENTS.push(Object.assign({},e,{kind:'goal'}));
      PL.x=LV.def.vineTop[0]*16+3;PL.y=LV.def.vineTop[1]*16-4;PL.on=true;PL.hurt=0;
      return planRoute({goal:'goal',maxSims:20000});
    })())`));
    check(p.found, 'sml: actual jump physics reaches the attic extra life from the vine landing');
  }
  // the superball ricochets off a wall instead of dying and collects what it passes
  {
    const m = mk('sml1', 'sml', 'carl');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe); PL.fire = 1; PL.big = 1; PL.h = 26; PL.face = 1; PL.x = 560; PL.vx = 0; camX = clamp(PL.x - 140, 0, LV.w * 16 - 320);'); // stand near the pyramid wall
    G.R(m.ctx, 'plumbFire();'); // the superball flies right into it
    let flip = 0, flipF = -1, post = 0;
    for (let f2 = 0; f2 < 120; f2++) {
      m.step({});
      if (!flip && m.st('FIRE.length') === 1 && m.st('FIRE[0].vx < 0')) { flip = 1; flipF = f2; }
      else if (flip) post++;
    }
    check(flip && post >= 5, 'sml: the superball ricochets off the wall instead of dying (flips at frame ' + flipF + ', alive for ' + post + ' frames after)');
  }
  // a kicked shell with the fuse is a grenade
  {
    const m = mk('sml1', 'sml', 'carl');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe);');
    G.R(m.ctx, 'const sh = makeFoe("q", PL.x + 40, PL.y + 4); sh.shell = 1; sh.ai = shellAI; sh.sv = 1.2; sh.h = 14; sh.walk = 0; sh.kick = 1; ENTS.push(sh); ENTS.push(makeFoe("n", PL.x + 60, PL.y + 8));');
    for (let f = 0; f < 220; f++) m.step({});
    const s = m.st('({ gone: !ENTS.some(e2 => e2.kind === "troopa"), goonba: ENTS.filter(e2 => e2.kind === "goonba").every(e2 => e2.dead) })');
    check(s.gone && s.goonba, 'sml: the kicked shell explodes and takes the goonba with it');
  }
  // the shooter scenes run and can be cleared; the runner accepts the outcome
  {
    const ctx = load();
    const R = s => G.R(ctx, s);
    R('anyKey = true; run(boot)');
    R(`titleScreen = async () => { await playCart(CATALOG.find(c => c.id === 'sml')); DBG.done = 1; };`);
    R(`RUN.cartFrom = 5;`); // start the cart at sml6, the submarine finale
    let T = 0, seenScene = false, cleared = false;
    for (let f = 0; f < 240000; f++) {
      const k = { right: 1 }; if (R('typeof scene === "object" && scene && scene.__sml') === 1 || R('typeof scene === "object" && scene && scene.__sml')) {
        // the shooter scene is live: force the distance so the wiring, not the piloting, is tested
        if (!seenScene) seenScene = true;
        if (f % 200 === 0) R('scene.__sml.dist = scene.__sml.goal - 2; scene.__sml.over = 0;');
      } else {
        const k2 = { right: 1 }; if (R('LV && LV.def && LV.def.id') === '"sml6"') { for (let i = 0; i < 30; i++) k2.a = f % 6 < 2; } // muddle through the approach corridor
        k.a = f % 12 < 3 ? 1 : 0;
      }
      for (const n of ['up', 'down', 'left', 'right', 'a', 'b', 'c', 'start']) R('kb.' + n + '=' + (n === 'right' && !seenScene ? 1 : 0) + (n === 'a' && !seenScene && f % 12 < 3 ? 1 : 0) + (n === 'b' && !seenScene && f % 30 < 14 ? 1 : 0));
      T += 16.7; R('loop(' + T + ')');
      for (let j = 0; j < 2; j++) await new Promise(r => setImmediate(r));
      const id = R('LV && LV.def ? LV.def.id : null');
      if (id === 'sml7') { cleared = true; break; }
      if (R('typeof DBG !== "undefined" && DBG && DBG.done')) break;
    }
    check(seenScene && cleared, 'sml: the sub scene resolves a clear and the cart advances to sml7 (seen=' + seenScene + ' cleared=' + cleared + ')');
  }
}


// ---------------- SCB 2: the dream systems: throw, key door, potion room, float, high jump ----------------
async function smb2() {
  {
    const m=mk('sm2a3','smb2');
    G.R(m.ctx,'ENTS=ENTS.filter(e=>!e.foe); dreamSupply(110); PL.x=112*16+3; PL.y=172; PL.on=true;');
    m.step({a:1});
    check(m.st('PL.carry')==='veg', 'smb2: A pulls a vegetable from the visible arena patch');
    m.step({});m.step({a:1});
    for(let f=0;f<50;f++)m.step({});
    m.step({a:1});
    check(m.st('PL.carry')==='veg', 'smb2: the arena supply regrows after a throw');
  }
  {
    const m=mk('sm2a1','smb2');
    G.R(m.ctx,'ENTS=ENTS.filter(e=>!e.foe); ENTS.push(makeFoe("4",PL.x+8,PL.y));');
    m.step({a:1});
    check(m.st('PL.carry')==='shelmon' && !m.st('ENTS.some(e=>e.thrown)'), 'smb2: one A press keeps the picked enemy in hand');
    m.step({});m.step({a:1});
    check(m.st('PL.carry')===null && m.st('ENTS.some(e=>e.thrown)'), 'smb2: the next A press throws the carried enemy');
  }
  {
    const m=mk('sm2a1','smb2');
    G.R(m.ctx,'ENTS=ENTS.filter(e=>!e.foe); spawnItem("X",PL.x,PL.y-16);');
    m.step({});
    check(m.st('RUN.got.dreamcap')===1 && m.st('RUN.outfit')==='dreamcap', 'smb2: the outfit block awards the cart costume without crashing');
  }
  {
    const m=mk('sm2a2','smb2');
    G.R(m.ctx,'ENTS=ENTS.filter(e=>!e.foe); PL.x=148*16+3; PL.y=172; PL.on=true; PL.vx=0;');
    for(let f=0;f<60;f++)m.step(f<30?{b:1}:{});
    for(let f=0;f<20;f++)m.step({left:1}); // dream Carl always runs: a short step out
    for(let f=0;f<60;f++)m.step({right:f<14,b:1});
    check(m.st('PL.carry')==='dreamkey', 'smb2: the actual route supplies a collectible key');
    for(let f=0;f<300;f++)m.step({right:1,b:f%42<30});
    check(m.st('PL.x')>175*16 && !m.st('LV.g.some(row=>row[173]==="w")'), 'smb2: one key opens the complete gate');
  }
  {
    const m=mk('sm2a2','smb2');
    G.R(m.ctx,'bump(148,9); PL.carry="dreamkey"; die("pit");');
    await G.step(m.ctx,250);
    check(m.st('PL.carry')===null && m.st('LV.g[9][148]')==='?', 'smb2: dying restores the lost key source');
  }
  // the throw: a shelmon thrown at another kills it
  {
    const m = mk('sm2a1', 'smb2', 'carl');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe);');
    G.R(m.ctx, 'const v = makeFoe("4", PL.x + 14, PL.y + 4); ENTS.push(v); dreamAct();');
    G.R(m.ctx, 'const t = makeFoe("4", PL.x + 120, PL.y + 4); ENTS.push(t); PL.face = 1; dreamThrow();');
    for (let f = 0; f < 90; f++) m.step({});
    const s = m.st('({ target: ENTS.filter(e2 => e2.kind === "shelmon").every(e2 => e2.dead | 0), carry: PL.carry })');
    check(s.target, 'smb2: a picked shelmon thrown at another kills it (carry=' + s.carry + ')');
  }
  // the bomb: thrown at the Z arch, it detonates and cracks rock (all sync: no coroutines needed)
  {
    const m = mk('sm2b2', 'smb2', 'carl');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe); PL.carry = "bomb"; PL.face = 1; PL.x = 40 * 16; PL.vx = 0;');
    G.R(m.ctx, 'dreamThrow(); const b0 = ENTS.find(e2 => e2.thrown === "bomb"); if (b0) { b0.x = 37 * 16; b0.y = 7 * 16; b0.vx = 0; b0.vy = 0; b0.t = 2; }'); // park it by the wall, short fuse
    for (let f = 0; f < 40; f++) m.step({});
    const s = m.st('({ cracked: [5, 6, 7].some(y => LV.g[y][37] !== "Z"), gone: !ENTS.some(e2 => e2.thrown === "bomb") })');
    check(s.cracked, 'smb2: the thrown bomb detonates and cracks rock (cracked=' + s.cracked + ', bomb gone=' + s.gone + ')');
  }
  // the dream key unlocks the keep door
  {
    const m = mk('sm2a2', 'smb2', 'carl');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe); PL.carry = "dreamkey";');
    G.R(m.ctx, 'var D0X = 173, D0Y = 8; PL.x = D0X * 16 - 14; PL.y = D0Y * 16 + 16 - PL.h; PL.face = 1; PL.vx = 0; camX = clamp(PL.x - 140, 0, LV.w * 16 - 320);');
    for (let f = 0; f < 80; f++) m.step({ right: 1 });
    const s = m.st('({ open: tileAt(D0X, D0Y) !== "w", key: PL.carry })');
    check(s.open && s.key === null, 'smb2: the dream key unlocks the door and is spent (door=' + s.open + ' key=' + s.key + ')');
  }
  // Linda floats; Spooky jumps higher than Carl
  {
    let sp = 9, ca = 9;
    const spooky = mk('sm2a1', 'smb2', 'spooky');
    G.R(spooky.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe);');
    for (let f2 = 0; f2 < 12; f2++) { spooky.step({ b: 1 }); if (!spooky.st('PL.on')) sp = Math.min(sp, spooky.st('PL.vy')); }
    const carl = mk('sm2a1', 'smb2', 'carl');
    G.R(carl.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe);');
    for (let f2 = 0; f2 < 12; f2++) { carl.step({ b: 1 }); if (!carl.st('PL.on')) ca = Math.min(ca, carl.st('PL.vy')); }
    check(sp < ca - .6, 'smb2: Spooky jumps higher than Carl (spooky ' + sp + ' vs carl ' + ca + ')');
  }
  // the potion room: rides the plumbPipe in-level teleport; the key door in the room opens the same way
  {
    const m=mk('sm2a2','smb2');
    G.R(m.ctx,'ENTS=ENTS.filter(e=>!e.foe); PL.carry="potion"; PL.on=true; held.down=1; dreamPost(0);');
    await G.step(m.ctx,180);
    check(m.st('PL.x')>210*16 && !m.st('!!boxHit(PL.x,PL.y,PL.w,PL.h,solidAt)'), 'smb2: potion arrival leaves Carl outside the ceiling');
  }
}// ---------------- SCARL LAND 2 systems checks: the map door routing, the coin banking, bunny ears, the spin ----------------
async function sml2checks() {
  {
    const m=mk('sm213','sml2');
    check(m.st('ENTS.filter(e=>e.kind==="spark").length')>=2, 'sml2: authored electric enemies appear instead of leaving invisible map markers');
    G.R(m.ctx,'RUN.x.bunny=1;spawnItem("bunny",PL.x,PL.y);');
    check(!m.st('ENTS.some(e=>e.kind==="bunny")'), 'sml2: a duplicate bunny reward becomes coins instead of an uncollectible pickup');
  }
  {
    const m=mk('sm2map','sml2');
    for(let f=0;f<70;f++)m.step({right:1,a:1,b:1}); // momentum: Carl gets going slower now
    check(m.st('RUN.bux')>=3, 'sml2: the map arch coins are reachable with normal jump inputs');
    G.R(m.ctx,'PL.x=38*16+10;PL.y=172;PL.on=true;PL.vx=0;held.up=0;LV.done=0;sm2Post(0);');
    check(!m.st('LV.done'), 'sml2: walking past a door does not force a zone selection');
    G.R(m.ctx,'held.up=1;sm2Post(0);');
    check(m.st('LV.done')===1 && m.st('RUN.x.zone')===1, 'sml2: Up enters the selected later door');
  }
  // the map: walk into zone 0's door, the stage ends; next() routes to the zone
  {
    const ctx = load();
    const R = (s2) => G.R(ctx, s2);
    R('anyKey = true; run(boot)');
    R(`titleScreen = async () => { await playCart(CATALOG.find(c => c.id === 'sml2'), 'start'); DBG.done = 1; };`);
    let T = 0, sawCourse = false, advanced = 'none';
    for (let f = 0; f < 60000; f++) {
      for (const n of ['up', 'down', 'left', 'right', 'a', 'b', 'c', 'start']) R('kb.' + n + '=' + (n === 'right' || n === 'up' && R('LV && LV.def.id==="sm2map"') ? 1 : 0));
      T += 16.7; R('loop(' + T + ')');
      for (let j = 0; j < 2; j++) await new Promise(r2 => setImmediate(r2));
      const id = R('LV && LV.def ? LV.def.id : null');
      if (id && /^sm20\d/.test(id)) { sawCourse = true; advanced = id; break; } // the door walk launches zone 0
      if (R('typeof DBG !== "undefined" && DBG && DBG.done')) break;
    }
    check(sawCourse, 'sml2: the intro leads to the map and walking into a door launches zone 0 (course=' + advanced + ')');
  }
  // the route brain: coins bank at the guardian, the castle opens at 63
  {
    const ctx = load();
    const R = (s2) => G.R(ctx, s2);
    R('RUN.x = { zone: 0, zones: 0, coins: 0 };');
    R('saveCartRun = saveCartRun; saveCartX = saveCartX;');
    const nxt = (id, x2) => { R(x2); return R(`CATALOG.find(c => c.id === 'sml2').next(RUN, '${id}')`); };
    check(nxt('sm2int', 'RUN.x = { zone: 0 };') === 'sm2map', 'sml2: the intro routes to the map');
    check(nxt('sm2map', 'RUN.x = { zone: 2 };') === 'sm221', 'sml2: a door-walk launches the picked zone (zone 2 course 1)');
    check(nxt('sm201', 'RUN.x = { zone: 0 };') === 'sm202', 'sml2: course 1 routes to course 2');
    check(nxt('sm203', 'RUN.x = { zone: 0 };') === 'sm204', 'sml2: course 3 routes to the guardian');
    check(nxt('sm204', 'RUN.x = { zone: 0, zones: 0, coins: 0 };') === 'sm2map', 'sml2: the guardian clear banks and routes home');
    check(R('JSON.stringify([RUN.x.zones, RUN.x.coins])') === '[1,1]', 'sml2: the coin and the zone bit banked (zones/coins=' + R('JSON.stringify([RUN.x.zones, RUN.x.coins])') + ')');
    check(nxt('sm2map', 'RUN.x = { zone: 0, zones: 1 };') === 'sm20s', 'sml2: a cleared zone\'s door launches its secret course');
    check(nxt('sm20s', 'RUN.x = { zone: 0, zones: 1 };') === 'sm2map', 'sml2: the secret loops back to the map');
    check(nxt('sm254', 'RUN.x = { zone: 5, zones: 31, coins: 63 };') === 'sm2map', 'sml2: the sixth guardian opens the House while keeping the map accessible');
    check(nxt('sm2map', 'RUN.x = { zone:5, zones:63, coins:63 };')==='sm25s', 'sml2: every secret remains accessible after six coins');
    check(nxt('sm2map', 'RUN.x = { zone:6, zones:63, coins:63 };')==='sm2cas', 'sml2: the map House exit opens the castle');
    check(nxt('sm2cas', 'RUN.x = { zones: 63, coins: 63 };') === null, 'sml2: the castle ends the campaign');
  }
  // the guardian duel: sm2g1 engages (the factory works per zone)
  {
    const m = mk('sm204', 'sml2', 'carl');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe && e2.kind !== "post");');
    G.R(m.ctx, 'ARENA = { x0: 0, x1: 320, saved: [] }; LV.lock = 0; BOSS = BOSSES.sm2g1(); BOSS.hp = BOSS.max; RUN.bux = 99; PL.hp = LIMIT.maxHP;');
    let sawHit = false;
    for (let f = 0; f < 900; f++) { const o = m.st('BOSS ? { dx: BOSS.hitbox().x + BOSS.hitbox().w / 2 - PL.x - 5, on: PL.on } : null'); const k = {}; if (o) { k[o.dx > 0 ? 'right' : 'left'] = 1; k.a = 1; if (Math.abs(o.dx) < 56 && (o.on ? f % 2 === 0 : 1)) k.b = 1; } m.step(k); /* stomp it: plumbers do not throw bongs */ if(m.st('BOSS && BOSS.hp<BOSS.max'))sawHit=true; if(m.st('PL.dead'))break; }
    const s = m.st('({ engaged: BOSS && BOSS.hp < BOSS.max })');
    check(sawHit, 'sml2: actual input attacks damage the tree guardian');
  }
  // bunny ears bank; the spin jump pops a foe (both live in sm2Post, stepped with the live world)
  {
    const m = mk('sm20s', 'sml2', 'carl');
    G.R(m.ctx, 'RUN.x = {}; saveBunny({});');
    check(m.st('RUN.x.bunny') === 1, 'sml2: the bunny ears bank in x');
    const m2 = mk('sm201', 'sml2', 'carl');
    G.R(m2.ctx, 'RUN.x = { bunny: 1 };');
    G.R(m2.ctx, 'RUN.x = { bunny: 1 }; const q = makeFoe("4", PL.x, PL.y + 6); window.__shel = q; ENTS.push(q);'); // the shelmon at his belt
    m2.step({ b: 1 });
    for (let f = 0; f < 8; f++) m2.step({}); // rise past the shelmon
    m2.step({ down: 1, b: 1 }); // press down+B while falling: the spin engages
    for (let f = 0; f < 40; f++) m2.step({ down: 1 }); // spin through it as he descends
    const s2 = m2.st('({ gone: !!window.__shel.dead, spin: PL.spin | 0 })');
    check(s2.gone, 'sml2: the spin jump kills the shelmon it lands through (gone=' + s2.gone + ')');
  }
  // space lot runs at low gravity (set on the def, read by sm2Post)
  check(mk('sm211', 'sml2', 'carl').st('LV.def.lowg | 0') === 1, 'sml2: space lot runs at low gravity');
}

// ---------------- SUPER CARL WORLD 2: the dino systems ----------------
async function smw2checks() {
  {
    const m=mk('sw2a1','smw2');
    check(m.st('ENTS.filter(e=>e.kind==="shyguy").length')>=2, 'smw2: the authored shy enemies load from the enemy registry');
    G.R(m.ctx,'PL.dino=1;PL.hurt=0;PL.big=0;ouch(1,"probe");');
    check(m.st('PL.hp')===2 && !m.st('PL.dino'), 'smw2: a mounted hit pops the bubble and costs a heart');
    await G.step(m.ctx,110);
    check(m.st('PL.dino')===1, 'smw2: the mount returns after the recovery interval');
    G.R(m.ctx,'ouch(1,"probe");');
    check(m.st('PL.hp')===1, 'smw2: the returning mount does not grant infinite shields');
  }
  // mount: the course starts riding (after the spawn invuln the spare dino catches up)
  {
    const m = mk('sw2a1', 'smw2', 'carl');
    for (let f = 0; f < 80; f++) m.step({});
    const s = m.st('({ dino: PL.dino | 0 })');
    check(s.dino === 1, 'smw2: the course starts riding the dino');
  }
  // the tongue eats a foe into an egg
  {
    const m = mk('sw2a1', 'smw2', 'carl');
    for (let f = 0; f < 80; f++) m.step({ right: 0 });
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe); PL.face = 1;');
    G.R(m.ctx, 'const q = makeFoe("8", PL.x + 20, PL.y + 2); window.__q = q; ENTS.push(q);'); // right in front, facing him
    m.step({ a: 1 }); // tongue grab
    for (let f = 0; f < 20; f++) m.step({});
    const s = m.st('({ eggs: PL.eggs | 0, foeGone: !!window.__q.dead || ENTS.indexOf(window.__q) < 0 })');
    check(s.eggs >= 1 && s.foeGone, 'smw2: the tongue swallows a foe into the basket (eggs=' + s.eggs + ' gone=' + s.foeGone + ')');
  }
  // the egg: thrown, ricochets off a wall, respects it, kills a foe
  {
    const m = mk('sw2a1', 'smw2', 'carl');
    for (let f = 0; f < 80; f++) m.step({}); // the dino mounts once the spawn invuln lapses
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe); PL.eggs = 1; PL.face = 1; PL.x = 120 * 16; PL.vx = 0; camX = clamp(PL.x - 140, 0, LV.w * 16 - 320);');
    G.R(m.ctx, 'const q = makeFoe("8", PL.x + 90, PL.y + 2); window.__t = q; ENTS.push(q);');
    m.step({ a: 1 }); // throw
    let flip = 0, tdead = 0;
    for (let f = 0; f < 160; f++) { m.step({}); const vxv = m.st('(ENTS.filter(e2 => e2.thrown === "egg")[0] || { vx: 9 }).vx'); if (vxv < 0) flip = 1; if (m.st('window.__t.dead | 0')) tdead = 1; }
    check(flip && tdead, 'smw2: the egg flies, ricochets back and kills the shyguy (flip=' + flip + ' tdead=' + tdead + ')');
  }
  // the ground pound: DOWN+A cracks the Z floor
  {
    const m = mk('sw2g2', 'smw2', 'carl');
    for (let f = 0; f < 80; f++) m.step({}); // mount first
    G.R(m.ctx, 'LV.g[7][20] = "Z"; PL.x = 20 * 16 + 2; PL.y = 30; PL.vx = 0; PL.on = 0; camX = clamp(PL.x - 140, 0, LV.w * 16 - 320);');
    m.step({ down: 1, a: 1 }); // press down+A while airborne
    for (let f = 0; f < 60; f++) m.step({});
    const s = m.st('({ cracked: LV.g[7][20] !== "Z" })');
    check(s.cracked, 'smw2: the ground pound cracks the Z block');
  }
  // Flutter slows an actual fall.
  {
    const m=mk('sw2a1','smw2');
    G.R(m.ctx,'PL.dino=1;PL.x=80;PL.y=80;PL.vy=3;PL.on=false;');
    for(let f=0;f<12;f++)m.step({b:1});
    const slow=m.st('({y:PL.y,vy:PL.vy,on:PL.on})');
    const plain=mk('sw2a1','smw2');
    G.R(plain.ctx,'PL.dino=1;PL.x=80;PL.y=80;PL.vy=3;PL.on=false;');
    for(let f=0;f<12;f++)plain.step({});
    check(!slow.on && slow.vy>0 && slow.y+20<plain.st('PL.y'), 'smw2: held B slows a falling dino compared with releasing B');
  }
  // the passenger bubble: a hit dismounts, then a spare dino catches up
  {
    const m = mk('sw2a1', 'smw2', 'carl');
    G.R(m.ctx, 'PL.hurt = 0; ouch(1, "probe");');
    for (let f = 0; f < 220; f++) m.step({}); // the bubble (the hurt window) lapses; the spare dino catches up
    const s = m.st('({ remount: PL.dino | 0, alive: !PL.dead })');
    check(s.remount === 1 && s.alive, 'smw2: the bubble recovers into a spare dino (remount=' + s.remount + ')');
  }
}
// ---------------- SUPER CARL WORLD expansion checks: cape, spin, keyhole, reserve, manifest ----------------
async function smwxChecks() {
  // the manifest: 72 nodes, 96 exits
  {
    const ctx = load();
    const counts = JSON.parse(G.R(ctx, String.raw`(function(){
      const sx = LEVELS.filter(function (l) { return l.id.slice(0, 2) === 'sx'; });
      return JSON.stringify({ nodes: sx.length, exits: sx.reduce(function (a, l) { return a + (l.exits || 1); }, 0) });
    })()`));
    check(counts.nodes === 72 && counts.exits === 96, 'smwx: the manifest is 72 nodes / 96 exits (' + counts.nodes + '/' + counts.exits + ')');
  }
  // the cape slows an actual fall, not the rising part of a jump.
  {
    const m=mk('sxa1','smw');
    G.R(m.ctx,'RUN.outfit="cape";PL.x=80;PL.y=80;PL.vy=3;PL.on=false;');
    for(let f=0;f<12;f++)m.step({b:1});
    const c=m.st('({y:PL.y,vy:PL.vy,on:PL.on})');
    const plain=mk('sxa1','smw');
    G.R(plain.ctx,'RUN.outfit="classic";PL.x=80;PL.y=80;PL.vy=3;PL.on=false;');
    for(let f=0;f<12;f++)plain.step({b:1});
    check(!c.on && c.vy>0 && c.y+20<plain.st('PL.y'), 'smwx: the cape slows the falling player compared with the classic outfit');
  }
  // the spin jump kills a non-spiky foe, bounces a spiky one
  {
    const m = mk('sxa1', 'smw', 'carl');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe); RUN.outfit = "classic"; PL.vy = -1; PL.on = 0;');
    G.R(m.ctx, 'const q = makeFoe("n", PL.x, PL.y + 6); window.__q = q; ENTS.push(q);');
    m.step({ b: 1 });
    for (let f = 0; f < 30; f++) m.step({});
    const s = m.st('({ dead: !!window.__q.dead })');
    check(s.dead, 'smwx: the spin jump kills the goonba it lands through');
  }
  // the keyhole: with the dream key the w door becomes the secret exit and banks the bit
  {
    const m = mk('sxa4', 'smw', 'carl');
    G.R(m.ctx, 'RUN.x = {}; PL.carry = "dreamkey";');
    G.R(m.ctx, 'var KH = null; for (let y = 0; y < LV.h; y++) for (let x = 0; x < LV.w; x++) if (tileAt(x, y) === "w") KH = [x,y];');
    const s = m.st('({ hasDoor: KH })');
    check(!!s.hasDoor, 'smwx: double-exit course contains its actual keyhole');
    G.R(m.ctx, 'PL.x = (KH[0] - 1) * 16; PL.y = (KH[1] + 1) * 16 - PL.h; PL.face = 1; PL.vx = 0; camX = clamp(PL.x - 140, 0, LV.w * 16 - 320);');
    for (let f = 0; f < 40; f++) m.step({ right: 1 });
    for (let j = 0; j < 6; j++) await new Promise(r2 => setImmediate(r2));
    const s2 = m.st('({ bit: RUN.x.secretSeen | 0, key: PL.carry })');
    check(s2.bit > 0 && s2.key === null, 'smwx: the keyhole banks the secret bit and spends the key (bit=' + s2.bit + ')');
  }
  // the reserve: a killing hit on a small Carl burns the banked flower
  {
    const m = mk('sxa1', 'smw', 'carl');
    G.R(m.ctx, 'RUN.x = { reserve: "F" };');
    G.R(m.ctx, 'PL.hurt = 0; ouch(9, "probe");');
    const s = m.st('({ live: !PL.dead, fire: PL.fire | 0, reserve: RUN.x.reserve })');
    check(s.live && s.fire && s.reserve === null, 'smwx: the reserve flower catches the killing hit');
  }
  // the route: doubles chain, the last numbered routes to that region's ghost, the fort opens the castle
  {
    const ctx = load();
    const R = (s2) => G.R(ctx, s2);
    R('RUN.x = {};');
    const nxt = (id) => R(`CATALOG.find(c => c.id === 'smw').next(RUN, '${id}')`);
    check(nxt('sxa1') === 'sxa2' && nxt('sxa2') === 'sxa3', 'smwx: the doubles chain 1->2->3');
    check(nxt('sxa3') === 'sxa4' && nxt('sxa4') === 'sxsw1', 'smwx: fourth course and switch palace are reachable');
    check(nxt('sxagh5') === 'sxagh6', 'smwx: the ghost pair chains');
    check(nxt('sxagh6') === 'sxaf7', 'smwx: ghosts route to a registered fort');
    check(nxt('sxaf7') === 'sxcasa', 'smwx: the fort opens the castle');
    check(nxt('sxcasa') === 'sxb1' && nxt('sxcasg') === null, 'smwx: only the seventh castle ends the campaign');
    const route = JSON.parse(R(`JSON.stringify(CATALOG.find(c => c.id === 'smw').order(RUN))`));
    check(route.length === 72 && new Set(route).size === 72 && route.every(id => R(`!!LEVELS.find(l => l.id === '${id}' && l.camp === 'smw')`)), 'smwx: all 72 nodes appear once and resolve to actual levels');
  }
}
// ---------------- SCB 3: the P-meter, roles, and the route ----------------
async function smb3Checks() {
  // the manifest: 56 courses + 8 forts + the keep
  {
    const ctx = load();
    const cnt = JSON.parse(G.R(ctx, String.raw`(function(){
      const s3 = LEVELS.filter(function (l) { return l.camp === 'smb3'; });
      return JSON.stringify({ courses: s3.filter(function (l) { return /^s3[0-7][1-7]$/.test(l.id); }).length,
        forts: s3.filter(function (l) { return /^s3[0-7]f$/.test(l.id); }).length,
        keep: s3.filter(function (l) { return l.id === 's3keep'; }).length,
        rules: s3.every(function (l) { return l.rules.smb3 === 1 && l.rules.blocks === 1; }) });
    })()`));
    check(cnt.courses === 56 && cnt.forts === 8 && cnt.keep === 1, 'smb3: 56 courses + 8 forts + the keep (' + cnt.courses + '/' + cnt.forts + '/' + cnt.keep + ')');
    check(cnt.rules, 'smb3: every stage enables the SMB3 controls and blocks');
  }
  // the P-meter: fills at run speed, drains slow, full flight lifts
  {
    const m = mk('s301', 'smb3', 'raccoon');
    m.step({ right: 1, a: 1 });
    for (let f = 0; f < 200; f++) m.step({ right: 1, a: 1 }); // hold A: the P-meter only fills at a run
    const s = m.st('({ pw: (PL.pw | 0) })');
    check(s.pw >= 80, 'smb3: the P-meter fills at a run (' + s.pw + '/100)');
    m.step({ b: 1 });
    for (let f = 0; f < 14; f++) m.step({ b: 1, right: 1 });
    const t = m.st('({ air: (!PL.on) | 0, vy: PL.vy.toFixed(1) })');
    check(t.air === 1 && parseFloat(t.vy) < 2.4, 'smb3: the full-meter flight catches the fall (vy=' + t.vy + ')');
  }
  // the tail swipe kills a neighbor
  {
    const m = mk('s301', 'smb3', 'raccoon');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe); PL.pw = 0;');
    G.R(m.ctx, 'const q = makeFoe("n", PL.x - 10, PL.y - 2); window.__q = q; ENTS.push(q);');
    m.step({ down: 1, a: 1 });
    m.step({});
    const s = m.st('({ dead: !!window.__q.dead, tail: PL.tail | 0 })');
    check(s.dead, 'smb3: the tail swipe lands (tail=' + s.tail + ' dead=' + s.dead + ')');
  }
  // the tanuki statue stops foe attention; the frog swims level; the hammer throws
  {
    const m = mk('s301', 'smb3', 'tanuki');
    G.R(m.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe);');
    m.step({ down: 1, b: 1 });
    const s = m.st('({ statue: PL.statue | 0 })');
    check(s.statue > 80, 'smb3: the tanuki statue pose engages (' + s.statue + ' frames)');
    const f1 = mk('s301', 'smb3', 'frog');
    G.R(f1.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe); LV.water = 8; PL.x = 100; PL.y = 160; PL.vy = 2;');
    f1.step({});
    const f2 = f1.st('({ vy: PL.vy.toFixed(2) })');
    check(parseFloat(f2.vy) < .9, 'smb3: the frog swims level (vy=' + f2.vy + ')');
    const h1 = mk('s301', 'smb3', 'hammer');
    G.R(h1.ctx, 'ENTS = ENTS.filter(e2 => !e2.foe);');
    h1.step({ a: 1 }); // the first press throws the bong (Carl's classic)
    for (let f = 0; f < 3; f++) h1.step({});
    const n0 = h1.st('SHOTS.length');
    h1.step({ a: 1 }); // this press: the bong is airborne, the hammer flies too
    const h2 = h1.st('SHOTS.length');
    check(h2 === n0 + 1, 'smb3: the hammer role throws its arc (shots ' + n0 + ' -> ' + h2 + ')');
  }
  // the route: courses chain into the fort; the fort banks a gate and opens the next world
  {
    const ctx = load();
    const R = (s2) => G.R(ctx, s2);
    R('RUN.x = {};');
    const nxt = (id) => R(`CATALOG.find(c => c.id === 'smb3').next(RUN, '${id}')`);
    check(nxt('s301') === 's302', 'smb3: the courses chain');
    check(nxt('s307') === 's30f', 'smb3: the seventh course routes into the fort');
    check(nxt('s30f') === 's311', 'smb3: the fort clear opens the next world');
    check(nxt('s37f') === 's3keep', 'smb3: the final fort opens the keep');
    check(nxt('s3keep') === null, 'smb3: the keep ends the run');
    check(R('JSON.stringify(RUN.x.gates)') !== 'null', 'smb3: the fort banks its gate bit (' + R('JSON.stringify(RUN.x.gates)') + ')');
  }
}
