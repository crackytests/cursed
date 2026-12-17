// DEAD AIR: drive the menus with real mouse clicks. Same env as dabrowser.js.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
const server = http.createServer((req, res) => { let f = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!f.startsWith(root)) { res.writeHead(403).end(); return; } fs.readFile(f, (e, b) => { if (e) { res.writeHead(404).end(); return; } res.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream'); res.end(b); }); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://127.0.0.1:' + server.address().port + '/deadair/index.html'); await pg.waitForTimeout(800);
  let fails = 0; const step = async (label, expect) => { await pg.click(`#win button:has-text("${label}")`); await pg.waitForTimeout(200); const ok = await pg.evaluate(expect); console.log(ok ? 'ok  ' : 'FAIL', label); if (!ok) fails++; };
  await step('Enhancements', `UI.cur === 'enh'`); await step('Back', `UI.cur === 'title'`);
  await step('How to play', `UI.cur === 'help'`); await step('Back', `UI.cur === 'title'`);
  await step('New Game', `UI.cur === 'create'`); await step('Cattish', `UI.cc.race === 'cat'`);
  await step('Next: Class', `!!document.querySelector('#win h2').textContent.match(/class/i)`); await step('Bouncer', `UI.cc.cls.id === 'bouncer'`);
  await step('Next: Attributes', `!!UI.cc.attrs`); await step('+', `UI.cc.bonus >= 0`);
  await step('Begin', `!!G && UI.cur === 'card'`); await step('Continue', `UI.cur === 'card'`); await step('Continue', `UI.cur === 'read'`); await pg.screenshot({ path: 'tools/shots/da/click_letter.png' }); console.log(await pg.evaluate(`JSON.stringify(document.querySelector('#win .panel').getBoundingClientRect())`)); { const r = await pg.evaluate(`(() => { const b = document.querySelector('#win button.x').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; })()`); const top = await pg.evaluate(`document.elementFromPoint(${r[0]}, ${r[1]}).outerHTML.slice(0, 80)`); console.log('at x:', top); await pg.mouse.click(r[0], r[1]); await pg.waitForTimeout(200); const ok = await pg.evaluate(`!UI.open()`); console.log(ok ? 'ok   × closes the letter' : 'FAIL × did not close'); if (!ok) fails++; }
  await pg.keyboard.press('KeyI'); await pg.waitForTimeout(200); console.log(await pg.evaluate(`UI.cur`) === 'inv' ? 'ok   I opens inventory' : (fails++, 'FAIL inventory'));
  await step('name', `UI._sort === 'name'`); await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  // travel map: hovering a known place shows its name
  await pg.evaluate(`UI.close(); exitDungeon(); UI.travel()`); await pg.waitForTimeout(300);
  { const pos = await pg.evaluate(`(() => { const c = document.querySelector('#tmap'), r = c.getBoundingClientRect(), o = capitalOf('tonopah'), v = travelView(c, UI.tm); return [r.left + ((o.cx + .5) * 6 - v.x0) * v.z * r.width / c.width, r.top + ((o.cy + .5) * 6 - v.y0) * v.z * r.height / c.height]; })()`);
    await pg.mouse.move(pos[0], pos[1]); await pg.waitForTimeout(200); const hv = await pg.evaluate(`UI.tm.hover === capitalOf('tonopah').id`);
    console.log(hv ? 'ok   hovering Tonopah on the map names it' : 'FAIL map hover'); if (!hv) fails++; await pg.screenshot({ path: 'tools/shots/da/click_maphover.png' });
    const hidden = await pg.evaluate(`(() => { const l = W.locs.find(l => !isKnown(l)); return travelHit(document.querySelector('#tmap'), UI.tm, 0, 0) === null && !!l; })()`); }
  await pg.evaluate(`UI.close()`);
  await pg.evaluate(`UI.menu()`); await step('Save to slot 1', `!!saveMeta(1)`);
  console.log(errs.length ? errs.join('\n') : 'no errors', fails ? fails + ' FAILED' : 'ALL CLICKS OK'); await b.close(); server.close();
})();
