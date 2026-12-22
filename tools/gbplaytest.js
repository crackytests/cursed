// GATEBOX playtest bot: plays the real page in Chromium by pressing the buttons a player can see.
// Logs every string drawn per screen, flags text that runs off-screen or gets cut, odd tokens, stuck screens,
// and page errors. Usage: node tools/gbplaytest.js [steps=4000] [runs=3] [shots=0] [lives=1]
'use strict';
const path = require('path');
const fs = require('fs');
const PW = process.env.PLAYWRIGHT_PATH || 'C:/Users/jeremy/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright';
const { chromium } = require(PW);
const arg = k => { const a = process.argv.find(x => x.startsWith(k + '=')); return a ? a.split('=')[1] : null; };
const STEPS = +(arg('steps') || 4000), RUNS = +(arg('runs') || 3), SHOTS = arg('shots');
const ROOT = path.join(__dirname, '..');
const OUT = arg('out') || path.join(ROOT, 'gatebox', 'playtest');
fs.mkdirSync(OUT, { recursive: true });

// Runs inside the page: instruments drawing, then plays.
function install() {
  const L = window.__PT = { strs: {}, issues: [], clicks: {}, modes: {}, cut: {} };
  const mode = () => {
    const W = UI.W;
    if (!W || ['boot', 'title', 'help', 'chronicle', 'create', 'lives', 'ending'].includes(UI.mode)) return UI.mode;
    if (W.pendingCombat) return 'combat';
    if (UI.after) return 'after';
    if (W.pendingEvent) return 'event:' + (W.pendingEvent.kind || 'misc');
    if (UI.showReplay || (W.pendingShow && !UI.schedRun)) return 'show';
    if (UI.apPick) return 'approach';
    return UI.mode;
  };
  L.mode = mode;
  const note = (k, s) => { if (L.issues.length < 4000 && !L.issues.some(i => i.k === k && i.s === s)) L.issues.push({ k, s, m: mode(), day: UI.W && UI.W.day }); };
  const T = window.text;
  window.text = function (s, x, y, c, sh) {
    s = String(s);
    const m = mode();
    (L.strs[m] = L.strs[m] || {})[s] = 1;
    if (/undefined|NaN|\[object|\bnull\b|\{[A-Z]\}|\$[A-Z]|Infinity/.test(s)) note('token', s);
    const w = tw(s);
    if (x + w > 758 || x < 0 || y < 0 || y > 500) note('offscreen', `${s} @${x},${y} w${w}`);
    return T.apply(this, arguments);
  };
  const DW = window.drawWrapped;
  window.drawWrapped = function (s, x, y, maxPx, maxLines) {
    const n = wrapT(String(s || ''), maxPx).length;
    if (n > maxLines) note('cut', `${maxLines}/${n} lines: ${String(s).slice(0, 140)}`);
    return DW.apply(this, arguments);
  };
  const TT = window.truncText;
  window.truncText = function (s, px) {
    const r = TT.apply(this, arguments);
    if (r !== String(s || '')) { const m = mode(); (L.cut[m] = L.cut[m] || {})[String(s)] = 1; }
    return r;
  };
  const B = window.btn;
  window.btn = function (x, y, w, h, label) {
    const n = HOT.length;
    const r = B.apply(this, arguments);
    if (HOT.length > n) HOT[HOT.length - 1].label = label;
    else (L.disabled = L.disabled || {})[mode() + ' | ' + label] = 1;
    return r;
  };
}

// One player decision. Mostly wanders like a person; always gets through scenes.
function step(seed) {
  const L = window.__PT, W = UI.W;
  const rnd = Math.random;
  mainScene.draw();
  const m = L.mode();
  L.modes[m] = (L.modes[m] || 0) + 1;
  const hot = HOT.filter(h => h.label !== undefined || true);
  const lab = h => String(h.label === undefined ? '(area)' : h.label);
  const pick = h => { if (!h) h = hot[(rnd() * hot.length) | 0]; L.clicks[m + ' | ' + lab(h)] = (L.clicks[m + ' | ' + lab(h)] || 0) + 1; L.last = m + ' | ' + lab(h); h.fn(); };
  const find = re => hot.filter(h => re.test(lab(h)));
  if (!hot.length) { L.stuck = (L.stuck || 0) + 1; if (L.stuck > 5) { L.issues.push({ k: 'stuck', s: m, day: W && W.day }); UI.setMode('hub'); UI.after = null; } return; }
  L.stuck = 0;
  const any = list => list[(rnd() * list.length) | 0];
  // Screens that only go one way
  if (m === 'boot') return pick(hot[0]);
  if (m === 'title') { const c = find(/CONTINUE/); return pick(UI.W && c.length && rnd() < 0.9 ? c[0] : rnd() < 0.5 ? find(/NEW LIFE/)[0] : any(hot)); }
  if (m === 'create') {
    const o = hot.filter(h => lab(h) === '');
    if (rnd() < 0.5 && o.length) pick(any(o));
    if (rnd() < 0.3) pick(any(find(/^(DRIFTER|TECH|KAI|REINA|SHIN|MIRA)$/)));
    return pick(find(/BEGIN LIFE/)[0]);
  }
  if (m === 'ending') { const e = find(/ENDLESS/); return pick(e.length ? e[0] : any(hot)); }
  if (m === 'after') return pick(find(/OKAY/)[0] || hot[0]);
  if (m === 'show') { const c = find(/CALL-IN/); return pick(c.length && rnd() < 0.4 ? c[0] : find(/GOOD NIGHT/)[0]); }
  if (m === 'combat') return pick(any(hot.filter(h => h.label !== undefined)) || hot[0]);
  if (m.startsWith('event')) {
    const nx = find(/NEXT/); if (nx.length) return pick(nx[0]);
    const ch = find(/^\[\d\]/);
    const mer = find(/ASK MERCY/), pb = find(/PUSH BACK/);
    if (pb.length && rnd() < 0.25) return pick(pb[0]);
    if (mer.length && rnd() < 0.2) return pick(mer[0]);
    return pick(ch.length ? any(ch) : any(hot));
  }
  if (m === 'approach') { const c = find(/^\[\d\]/); return pick(c.length && rnd() < 0.85 ? any(c) : find(/NOT YET/)[0]); }
  // Free roam: don't leave the game, don't reload saves constantly
  const ok = hot.filter(h => !/TITLE SCREEN|^LOAD$|RETURN TO TITLE/.test(lab(h)));
  const back = find(/BACK/);
  L.inScreen = L.lastMode === m ? (L.inScreen || 0) + 1 : 0;
  L.lastMode = m;
  if (m !== 'hub' && L.inScreen > 3 + rnd() * 5 && back.length) return pick(back[0]);
  if (m === 'hub') {
    // A person mostly works, travels, talks, plans
    const w = rnd();
    const rd = find(/THE ROAD|CHICKEN CITY|AT THE BOARD/);
    if (rd.length && rnd() < 0.3) return pick(any(rd));
    if (w < 0.12) return pick(any(find(/PLANNER/)));
    if (w < 0.3) { const a = ok.filter(h => h.label === undefined); if (a.length) return pick(any(a)); }
    if (w < 0.42) { const s = find(/WAIT|SERVE/); if (s.length) return pick(s[0]); }
  }
  if (m === 'schedule') {
    const ex = find(/EXECUTE|FAST-FORWARD|DONE —/); if (ex.length && rnd() < 0.45) return pick(ex[0]);
  }
  return pick(any(ok));
}

(async () => {
  const browser = await chromium.launch();
  const all = { strs: {}, issues: [], clicks: {}, modes: {}, cut: {}, disabled: {} };
  for (let run = 0; run < RUNS; run++) {
    const page = await browser.newPage({ viewport: { width: 1152, height: 768 } });
    const errs = [];
    page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
    page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
    await page.goto('file:///' + path.resolve(ROOT, 'gatebox', 'index.html').replace(/\\/g, '/'));
    await page.evaluate(() => localStorage.clear());
    await page.waitForTimeout(600);
    await page.evaluate(install);
    await page.evaluate(`window.__step = ${step}`);
    // lives=1: every life unlocked, and each run starts as a different citizen
    if (arg('lives')) await page.evaluate(run => { const m = loadMeta(); m.lives = CITIZENS.map(c => c.id); store(META_KEY, m); UI.startLife(CITIZENS[(run * 7 + 3) % CITIZENS.length].id); }, run);
    let shotN = 0;
    for (let s = 0; s < STEPS; s += 25) {
      const info = await page.evaluate(([s0, run]) => {
        for (let i = 0; i < 25; i++) {
          try { window.__step(s0 * 7 + i * 131 + run * 977); }
          catch (e) { window.__PT.issues.push({ k: 'throw', s: String(e && e.stack || e).slice(0, 400), last: window.__PT.last, day: UI.W && UI.W.day }); UI.after = null; if (UI.W) { UI.W.pendingEvent = null; UI.W.pendingCombat = null; } UI.setMode(UI.W ? 'hub' : 'title'); }
        }
        return { m: window.__PT.mode(), day: UI.W && UI.W.day, loc: UI.W && UI.W.player.loc };
      }, [s, run]).catch(e => ({ err: String(e) }));
      if (info.err) { errs.push(info.err); break; }
      if (SHOTS && s % +SHOTS === 0) {
        await page.waitForTimeout(40);
        await page.screenshot({ path: path.join(OUT, `r${run}_${String(shotN++).padStart(3, '0')}_${info.m.replace(/[:]/g, '-')}_d${info.day}.png`) });
      }
    }
    const res = await page.evaluate(() => ({ L: window.__PT, W: UI.W && { day: UI.W.day, loc: UI.W.player.loc, cr: UI.W.player.credits, debt: UI.W.player.debt, arcs: UI.W.arcsDone.length, ended: UI.W.player.ended, endless: UI.W.player.endless, auth: UI.W.player.auth, menu: UI.W.player.menu, c2: UI.W.flags.c2_seen, kfc: UI.W.flags.kfc_done } }));
    console.log(`run ${run}: ${JSON.stringify(res.W)} errors=${errs.length} issues=${res.L.issues.length}`);
    for (const e of errs.slice(0, 8)) console.log('   ERR', e.slice(0, 300));
    for (const [m, o] of Object.entries(res.L.strs)) Object.assign(all.strs[m] = all.strs[m] || {}, o);
    for (const [m, o] of Object.entries(res.L.cut)) Object.assign(all.cut[m] = all.cut[m] || {}, o);
    Object.assign(all.disabled, res.L.disabled || {});
    for (const [k, v] of Object.entries(res.L.clicks)) all.clicks[k] = (all.clicks[k] || 0) + v;
    for (const [k, v] of Object.entries(res.L.modes)) all.modes[k] = (all.modes[k] || 0) + v;
    for (const i of res.L.issues) if (!all.issues.some(j => j.k === i.k && j.s === i.s)) all.issues.push(i);
    all.errs = (all.errs || []).concat(errs);
    await page.close();
  }
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(all, null, 1));
  const strs = Object.entries(all.strs).map(([m, o]) => `## ${m}\n` + Object.keys(o).sort().join('\n')).join('\n\n');
  fs.writeFileSync(path.join(OUT, 'strings.txt'), strs);
  console.log('modes', JSON.stringify(all.modes));
  console.log('issues by kind', JSON.stringify(all.issues.reduce((a, i) => (a[i.k] = (a[i.k] || 0) + 1, a), {})));
  console.log('page errors', (all.errs || []).length);
  await browser.close();
})();
