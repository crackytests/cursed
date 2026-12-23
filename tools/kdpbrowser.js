// KING OF WARDRAGON PASS (kdp/) — Real Chromium E2E & Visual Verification Suite
// Run: node tools/kdpbrowser.js -> writes tools/shots/kdp_*.png
'use strict';
const path = require('path'), fs = require('fs'), http = require('http');

const pwPath = process.env.PLAYWRIGHT_PATH || (fs.existsSync('J:/games/trine_star_saga/node_modules/playwright-core') ? 'J:/games/trine_star_saga/node_modules/playwright-core' : 'playwright');
const { chromium } = require(pwPath);
const chromePath = process.env.CHROME_PATH || (fs.existsSync('C:/Users/jeremy/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe') ? 'C:/Users/jeremy/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe' : undefined);

const root = path.resolve(__dirname, '..');
const out = path.join(__dirname, 'shots');
fs.mkdirSync(out, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.resolve(root, '.' + rel);
  if (!f.startsWith(root)) return res.writeHead(403).end();
  if (rel.endsWith('/')) f = path.join(f, 'index.html');
  fs.readFile(f, (e, b) => {
    if (e) return res.writeHead(404).end();
    res.setHeader('Content-Type', MIME[path.extname(f)] || 'application/octet-stream');
    res.end(b);
  });
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const b = await chromium.launch({ headless: true, executablePath: chromePath });
  const pg = await b.newPage({ viewport: { width: 1280, height: 760 } });
  const errs = [];
  pg.on('pageerror', e => errs.push('PAGEERR: ' + e.message));
  pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE: ' + m.text()); });
  pg.on('response', r => { if (r.status() >= 400) errs.push(`HTTP ${r.status()}: ${r.url()}`); });

  const shot = async name => {
    const p = path.join(out, 'kdp_' + name + '.png');
    await pg.screenshot({ path: p });
    console.log('  SHOT:', p);
  };
  const checkImgs = async label => {
    const bad = await pg.evaluate(() => {
      return [...document.querySelectorAll('img')]
        .filter(img => img.offsetParent !== null)
        .filter(img => !img.complete || img.naturalWidth < 100)
        .map(img => img.getAttribute('src'));
    });
    if (bad.length) errs.push(`Broken visible images on ${label}: ${bad.join(', ')}`);
    console.log(`  IMG CHECK (${label}):`, bad.length ? 'FAIL ' + bad.join(',') : 'OK');
  };

  try {
    await pg.goto(`http://127.0.0.1:${port}/kdp/index.html`, { waitUntil: 'networkidle' });
    await pg.evaluate(() => { localStorage.setItem('cf_save', '{"ok":1}'); });
    await pg.reload({ waitUntil: 'networkidle' });
    await pg.waitForTimeout(350);
    await checkImgs('title');
    await shot('01_title');

    // 2. Clan Creation Wizard
    await pg.click('#btn-new-create');
    await pg.waitForTimeout(300);
    await checkImgs('creation');
    await shot('02_creation');

    // Finish creation quickly via Randomize -> Launch
    await pg.click('#btn-cr-rand');
    await pg.waitForTimeout(250);
    await pg.click('#btn-cr-launch');
    await pg.waitForTimeout(350);
    await checkImgs('hold');
    await shot('03_hold');

    // 4. Clan Ring Tab
    await pg.click('#tab-ring');
    await pg.waitForTimeout(350);
    await checkImgs('ring');
    await shot('04_ring');

    // 5. Interactive Illustrated Pass Map
    await pg.click('#tab-map');
    await pg.waitForTimeout(350);
    await checkImgs('map');
    await shot('05_map');

    // 6. Trigger an Interactive Council Event & click 2 advisers!
    await pg.click('#btn-end-season');
    await pg.waitForTimeout(350);
    await pg.click('.ring-medallion[data-spk="vesper"]');
    await pg.waitForTimeout(200);
    await checkImgs('event_council');
    await shot('06_event_council');

    // Resolve event (pick first enabled choice) & close it
    await pg.click('.choice-btn[data-evchoice]:not([disabled])');
    await pg.waitForTimeout(200);
    await pg.click('#btn-ev-close');
    await pg.waitForTimeout(200);

    // 7. Shrines & Interactive Heroquest Modal!
    await pg.click('#tab-myth');
    await pg.waitForTimeout(300);
    await checkImgs('myth_tab');
    await pg.click('#btn-start-hq');
    await pg.waitForTimeout(350);
    await checkImgs('heroquest_modal');
    await shot('07_heroquest');

    // Finish Heroquest & inspect Dead-Air Sacred Time Modal
    await pg.evaluate(() => {
      const sim = KDPDBG.sim();
      while (sim.state.activeHQ && !sim.state.activeHQ.finished) sim.resolveHeroquestChoice(0);
      sim.closeHeroquest();
      sim.state.season = 4;
      sim.state.pendingDeadAir = true;
      sim.state.magic = 9;
      KDPDBG.app.ui.renderAll();
    });
    await pg.waitForTimeout(300);
    await shot('08_deadair');

    // 9. Inspect Epilogue Ending Theater
    await pg.evaluate(() => {
      const sim = KDPDBG.sim();
      sim.state.pendingDeadAir = false;
      sim.triggerEnding('signal');
      KDPDBG.app.ui.renderAll();
    });
    await pg.waitForTimeout(350);
    await checkImgs('ending');
    await shot('09_ending_signal');

    console.log('\nBROWSER ERRORS:', errs.length ? errs.join('\n') : 'NONE (0 errors)');
    if (errs.length) process.exitCode = 1;
  } finally {
    await b.close();
    server.close();
  }
})();
