'use strict';
// ================= CARL 2 EXTREME: the cart registry, the shelf, and cart saves =================
// CATALOG is the stable list of all 30 cartridges (C2X_BONUS_CARTS_GLM_PLAN.md section 3). Only `ready` carts
// are on the shelf; the rest are still in the warehouse. Never infer a cart's stages from table positions:
// playCart maps stable level IDs, and cart runs save stable stage IDs under `c2x_cart_saves`.

// ---------------- the stable catalog: 30 cartridges, in the plan's order ----------------
const CATALOG = [
  { id: 'smb', family: 'mario', name: 'SUPER CARL BROS.', short: 'SCB', col: '#db2424', bg: '#6d92ff', line: '1 PLAYER GAME', year: '1985ISH', ready: 1,
    howto: ['GROW: BIG TAKES THE HIT.', 'FIRE: A THROWS FIREBALLS.', 'PIPES: STAND ON TOP, HOLD DOWN.'],
    order: () => ['smb1', 'smb2', 'smb4', 'smb3', 'smb21', 'smb5', 'smb23', 'smb24', 'smb31', 'smb32', 'smb33', 'smb34', 'smb41', 'smb42', 'smb43', 'smb44', 'smb51', 'smb52', 'smb53', 'smb54', 'smb61', 'smb62', 'smb63', 'smb64', 'smb71', 'smb72', 'smb73', 'smb74', 'smb81', 'smb82', 'smb83', 'smb84'],
    end: r => r.x && r.x.q2done ? ['THE SECOND QUEST IS OVER.', 'HR IS CONCERNED.', 'LINDA IS STILL MEETING.'] : ['THANK YOU CARL!', 'BUT LINDA IS IN', 'ANOTHER MEETING.'],
    epilogue: async r => { // the second quest: ruder enemies, a shorter clock, and HR is watching
      if (!r.x) r.x = {};
      if (r.x.q2) { r.x.q2done = 1; saveCartX('smb'); return; }
      await showCard(['THE SECOND QUEST:', 'EVERYTHING IS RUDE NOW.'], 70, { sc: 2 });
      const yes = await choose(['YES', 'NO'], { x: 140, y: 130, cancel: 1 });
      if (yes !== 0) return;
      r.x.q2 = 1; saveCartX('smb'); saveCartRun('smb', 'smb1', r.bux, r.lives); // CONTINUE restarts the run, rude
    } },
  { id: 'smb2', family: 'mario', name: 'SUPER CARL BROS. 2: THE WRONG DREAM', short: 'SCB2', col: '#24b624', bg: '#004924', line: 'A DREAM. THE WRONG ONE.', year: '1988ISH', ready: 1, chars: ['carl', 'spooky', 'linda', 'pee'],
    howto: ['A PICKS UP. A THROWS.', 'SPARKY: HIGH JUMP.', 'LINDA FLOATS. PEE KID LIFTS.'],
    order: () => ['sm2a1', 'sm2a2', 'sm2a3', 'sm2b1', 'sm2b2', 'sm2b3', 'sm2c1', 'sm2c2', 'sm2c3', 'sm2d1', 'sm2d2', 'sm2d3', 'sm2e1', 'sm2e2', 'sm2e3', 'sm2f1', 'sm2f2', 'sm2f3', 'sm2g1', 'sm2g2'],
    end: ['YOU WOKE UP.', 'THE MEETING WAS REAL.', 'IT WAS ALWAYS REAL.'] },
  { id: 'smb3', family: 'mario', name: 'SUPER CARL BROS. 3: TERMS & CONDITIONS', short: 'SCB3', col: '#ff9224', bg: '#492400', line: 'THE WIND IS BACK', year: '1990ISH', ready: 1, end: ['THE LICENSE IS SIGNED.', 'IT AUTHORIZES NOTHING.'] },
  { id: 'sml', family: 'mario', name: 'SUPER CARL LAND', short: 'SCL', col: '#ffdb24', bg: '#924900', line: 'HANDHELD. LEGALLY.', year: '1989ISH', ready: 1,
    howto: ['A BOUNCES THE SUPERBALL.', 'IT RICOCHETS AND COLLECTS.', 'THE FINALES SHOOT BACK.'],
    order: () => ['sml1', 'sml2', 'sml3', 'sml4', 'sml5', 'sml6', 'sml7', 'sml8', 'sml9', 'sml10', 'sml11', 'sml12'],
    end: r => r.x && r.x.hard ? ['TATAXA WAS A DISPLAY.', 'SO WAS THE HARD MODE.', 'YOU DID IT TWICE.'] : ['TATAXA WAS A DISPLAY.', 'SO WAS LINDA. KIND OF.'] },
  { id: 'sml2', family: 'mario', name: 'SUPER CARL LAND 2: SIX GOLDEN BUX', short: 'SL2', col: '#24dbdb', bg: '#24246d', line: 'SIX COINS. ONE HOUSE.', year: '1992ISH', ready: 1,
    howto: ['MAP: UP ENTERS A ZONE.', 'DOWN+B: AIR SPIN.', 'SIX COINS OPEN THE HOUSE.'],
    // the route: intro, then the map picks zones (x.zone set by the door walk); cleared zones replay as
    // their secret course; the castle opens (from the map) once all six guardians have paid out
    order: () => {
      const ids = ['sm2int', 'sm2map'];
      for (let z = 0; z < 6; z++) { for (let n = 1; n <= (z === 1 ? 5 : 4); n++) ids.push('sm2' + z + n); ids.push('sm2' + z + 's'); }
      ids.push('sm2cas');
      return ids;
    },
    next: (r, id) => {
      if (!r.x) r.x = {};
      const zx = r.x.zone === undefined ? 0 : r.x.zone, done = r.x.zones || 0, coins = r.x.coins || 0;
      const bossId = 'sm2' + zx + (zx === 1 ? '5' : '4');
      if (id === 'sm2int') return 'sm2map';
      if (id === 'sm2map') return zx===6 ? coins===63 && done===63 ? 'sm2cas' : 'sm2map' : (done & (1 << zx)) ? 'sm2' + zx + 's' : 'sm2' + zx + '1';
      if (id === bossId) { // the guardian fell: bank the coin
        const nz = done | (1 << zx), nc = coins | (1 << zx);
        r.x.zones = nz; r.x.coins = nc; saveCartX('sml2');
        return 'sm2map';
      }
      const m = id.match(/^sm2(\d)(\d)$/);
      if (m) return 'sm2' + m[1] + (+m[2] + 1); // course 1->2->3->4
      if (/^sm2\ds$/.test(id)) return 'sm2map'; // the secret course loops home
      if (id === 'sm2cas') return null;
      return null;
    },
    end: r => r.x && r.x.coins === 63 ? ['THE HOUSE IS YOURS.', 'YOU NEVER LIVED HERE.', 'SIX GOLDEN BUX.'] : ['THE HOUSE IS YOURS.', 'YOU NEVER LIVED HERE.'] },
  { id: 'smw', family: 'mario', name: 'SUPER CARL WORLD', short: 'SCW', col: '#ffdb24', bg: '#24b6db', line: 'NOW WITH A DINO', year: '1990ISH', ready: 1, end: ['LINDA IS IN', 'ANOTHER MEETING.', '(AGAIN.)'] },
  { id: 'smw2', family: 'mario', name: 'SUPER CARL WORLD 2: DINO ISLAND', short: 'SW2', col: '#24b624', bg: '#126d36', line: 'RIDE THE DINO', year: '1995ISH', ready: 1,
    howto: ['A: TONGUE, THEN THROW EGGS.', 'DOWN+A: GROUND POUND.', 'HOLD B: FLUTTER OVER GAPS.'],
    end: ['DELIVERY ACCEPTED.', 'SAYS THE SENDER. TO HIMSELF.'] },
  { id: 'son1', family: 'hedge', name: 'CARL THE HEDGECARL', short: 'CTH', col: '#2449db', bg: '#00186d', line: 'BLAST PROCESSING', year: '1991ISH', voice: 'Pretend cooooo!', ready: 1,
    howto: ['B JUMP. DOWN ROLLS.', 'FIRST BOSS: JUMP AT POD.', 'A THROWS. UP+A AIMS HIGH.'],
    order: () => ['son1a', 'son1b', 'son1g3', 'son1d', 'son1m2', 'son1m3', 'son1sy1', 'son1sy2', 'son1sy3', 'son1e', 'son1l2', 'son1l3', 'son1p1', 'son1p2', 'son1p3', 'son1r1', 'son1r2', 'son1r3', 'son1c'],
    end: ['YOU GOT 0 EMERALDS.', 'IF YOU SKIPPED THE TRIALS.'] },
  { id: 'son2', family: 'hedge', name: 'HEDGECARL 2', short: 'HC2', col: '#2449db', bg: '#24246d', line: 'NOW WITH TALES', year: '1992ISH', voice: 'Pretend cooooo!', ready: 1,
    howto: ['B JUMP. DOWN+B SPIN DASH.', 'A THROWS. UP+A AIMS HIGH.', 'C: SUPER (7 EMERALDS, 50).'],
    order: () => ['son2a', 'son2a2', 'son2aq1', 'son2aq2', 'son2b', 'son2b2', 'son2d', 'son2d2', 'son2ht1', 'son2ht2', 'son2mv1', 'son2mv2', 'son2oo1', 'son2oo2', 'son2e', 'son2e2', 'son2e3', 'son2sk1', 'son2wf1', 'son2c'],
    end: ['TALES WANTS', 'A SPIN-OFF.', 'NO.'] },
  { id: 'hc3', family: 'hedge', name: 'HEDGECARL 3', short: 'HC3', col: '#2449db', bg: '#001024', line: 'NO LOCK NEEDED', year: '1994ISH', voice: 'Pretend cooooo!', ready: 1, chars: ['carl', 'tales'],
    howto: ['B JUMP. AGAIN IN AIR:', 'CARL SHIELD. TALES FLIES.'], end: ['THE LAUNCH WAS CANCELED.', 'KNUCKLEHEAD STILL SUSPECTS HIM.'] },
  { id: 'son3', family: 'hedge', name: 'CARL 3 & KNUCKLEHEAD', short: 'C3K', col: '#db2424', bg: '#24496d', line: 'LOCK-ON TECHNOLOGY', year: '1994ISH', voice: 'Pretend cooooo!', lock: 1, ready: 1, chars: ['carl', 'tales', 'knux'],
    howto: ['B JUMP. AGAIN IN AIR:', 'CARL SHIELD. TALES FLIES.', 'KNUX GLIDES AND CLIMBS.'],
    // the route: the 12 early acts, then the lock-on's own zones. Hidden Palace opens with all seven emeralds;
    // Knucklehead's route ends at Sky Sanctuary, with his own ending. The Doomsday chase is an epilogue
    order: r => {
      const x = r.x || (r.x = {});
      const ids = ['s3a1', 's3a2', 's3b1', 's3b2', 's3c1', 's3c2', 's3d1', 's3d2', 's3e1', 's3e2', 's3f1', 's3f2', 's3g1', 's3g2', 's3h1', 's3h2', 's3i1', 's3i2', 's3j1', 's3j2'];
      if (x.em === 127) ids.push('s3k1');
      ids.push('s3l1');
      if (r.char !== 'knux') ids.push('s3m1', 's3m2');
      return ids;
    },
    epilogue: async r => { // normal clear is already banked; the chase is an optional achievement
      if (r.char !== 'carl' || !r.x || r.x.sem !== 127 || r.x.doom) return;
      await showCard(['THE POD IS LEAVING.', 'CHASE IT?'], 70, { sc: 2 });
      const yes = await choose(['YES', 'NO'], { x: 140, y: 130, cancel: 1 });
      if (yes !== 0) return;
      for (let won = 0; !won;) {
        won = await hcDoomsday();
        if (won) { r.x.doom = 1; saveCartX('son3'); break; }
        await showCard(['THE POD GOT AWAY.', 'AGAIN?'], 60, { sc: 2 });
        const retry = await choose(['YES', 'NO'], { x: 140, y: 130, cancel: 1 });
        if (retry !== 0) break;
      }
    },
    end: r => r.char === 'knux' ? ['KNUCKLEHEAD: I GUARDED IT', 'FROM THE WRONG THIEF.', 'FOR THREE YEARS.'] : r.x && r.x.doom ? ['HYPER CARL CHASED THE POD.', 'THE OFFICE LEFT ORBIT.', 'NOBODY SIGNED ANYTHING.'] : ['THE LAUNCH WAS SABOTAGED.', 'WHOEVER WAS SUPPOSED TO', 'DO THAT. NOT CARL.'] },
  { id: 'soncd', family: 'hedge', name: 'HEDGECARL CD: OUT OF OFFICE', short: 'HCD', col: '#24dbdb', bg: '#241049', line: 'TIME TRAVEL. PAST BEDTIME.', year: '1993ISH', voice: 'Pretend cooooo!', ready: 1,
    howto: ['B JUMP. HOLD DOWN, TAP B: SPIN.', 'SUSTAIN SPEED PAST A SIGN = THE PAST.', 'BREAK BOTH GENERATORS FOR A GOOD FUTURE.'],
    end: r => r.x && r.x.stones === 127 ? ['A GOOD FUTURE EVERYWHERE.', 'EVERY FILE SAVED.', 'OUT OF OFFICE FOREVER.'] : ['SOME FUTURE WAS BAD.', 'OUT OF OFFICE ANYWAY.'] },
  { id: 'mega', family: 'mega', name: 'MEGA CARL', short: 'MC', col: '#2449db', bg: '#000024', line: 'PICK ANY ORDER. WE DID.', year: '1987ISH', ready: 1,
    howto: ['A SHOOTS. C SWITCHES WEAPON.', 'UP/DOWN: LADDERS.', 'BEAT A BOSS, TAKE HIS GUN.'],
    order: () => ['megasel', 'mega1', 'mega2', 'mega3', 'megast', 'megato', 'megash', 'mega4', 'mega5'], next: (r, id) => megaNext(r, id),
    end: ['DR. WILEE ESCAPED.', 'HE SAID SORRY.', 'HE WILL DO IT AGAIN.'] },
  { id: 'mega2', family: 'mega', name: 'MEGA CARL 2', short: 'MC2', col: '#4949ff', bg: '#000012', line: 'EIGHT MORE MISTAKES', year: '1988ISH', ready: 0, end: ['WILEE APOLOGIZED.', 'HE FORGOT TO SIGN IT.'] },
  { id: 'mega3', family: 'mega', name: 'MEGA CARL 3', short: 'MC3', col: '#4949b6', bg: '#000024', line: 'THE DOG IS REAL', year: '1990ISH', ready: 0, end: ['THE TICKET WAS FAKE.', 'THE SUPPORT WAS REAL.'] },
  { id: 'mega4', family: 'mega', name: 'MEGA CARL 4', short: 'MC4', col: '#ffdb24', bg: '#240036', line: 'CHARGE IT. LIKE A PHONE.', year: '1991ISH', ready: 0, end: ['WRONG BUILDING.', 'RIGHT FORTRESS.'] },
  { id: 'mx', family: 'mega', name: 'MEGA CARL X', short: 'MCX', col: '#12248f', bg: '#000012', line: 'NOW WITH WALLS.', year: '1993ISH', ready: 1, end: ['SIGNA WILL RETURN.', 'IN X2. AND X3.', 'AND X4 THROUGH X8.'] },
  { id: 'mx2', family: 'mega', name: 'MEGA CARL X2', short: 'MX2', col: '#12248f', bg: '#000024', line: 'ZERO RETURNS. SORT OF.', year: '1994ISH', ready: 0, end: ['ZERO IS WHOLE.', 'MOSTLY.'] },
  { id: 'mx3', family: 'mega', name: 'MEGA CARL X3', short: 'MX3', col: '#12248f', bg: '#240024', line: 'PAPERWORK IN THREE DIMENSIONS', year: '1995ISH', ready: 0, end: ['SIGNA WAS A SYMPTOM.', 'THE PAPERWORK IS FOREVER.'] },
  { id: 'vania', family: 'vania', name: 'CARLVANIA', short: 'CV', col: '#6d1212', bg: '#100008', line: 'WHAT IS A MAN?', year: '1986ISH', ready: 1, end: ['THE CASTLE FELL DOWN.', 'LINDA WAS NOT IN IT.', 'SHE NEVER IS.'] },
  { id: 'vania2', family: 'vania', name: 'CARLVANIA II: CARL\'S QUEST', short: 'CV2', col: '#6d1212', bg: '#0a0008', line: 'WALK. WAIT. WALK.', year: '1987ISH', ready: 0, end: ['THE PAPERWORK ROSE.', 'CARL WAS HELD RESPONSIBLE.'] },
  { id: 'vania3', family: 'vania', name: 'CARLVANIA III: DRACUBOSS\'S CURSE', short: 'CV3', col: '#6d1212', bg: '#120010', line: 'BRING FRIENDS. THEY LEAVE.', year: '1989ISH', ready: 0, end: ['THE CURSE IS BROKEN.', 'THE INVITES CANNOT BE EXPLAINED.'] },
  { id: 'vania4', family: 'vania', name: 'SUPER CARLVANIA IV', short: 'SCV4', col: '#4949db', bg: '#000010', line: 'THE WHIP GOES EVERY WAY', year: '1991ISH', ready: 0, end: ['THE CASTLE RENOVATED.', 'AROUND THE COMPLAINTS.'] },
  { id: 'vrondo', family: 'vania', name: 'CARLVANIA: RONDO OF BUX', short: 'CVR', col: '#db2424', bg: '#1c0008', line: 'RESCUE EVERYONE. BILL THE COUNT.', year: '1993ISH', ready: 0, end: ['EVERYONE WAS RESCUED.', 'THE BILL WENT TO THE COUNT.'] },
  { id: 'vsymph', family: 'vania', name: 'CARLVANIA: SYMPHONY OF THE MALL', short: 'CSM', col: '#b6b6db', bg: '#000012', line: 'THE CASTLE IS UPSIDE DOWN NOW', year: '1997ISH', ready: 0, end: ['THE CASTLE IS FULLY MAPPED.', 'THE LIBRARIAN IS PLEASED.'] },
  { id: 'kirby', family: 'carby', name: 'CARLBY\'S DREAM DESK', short: 'CDD', col: '#ff92b6', bg: '#db4992', line: 'NOW IN PINK', year: '1992ISH', ready: 1, end: ['THE DEADLINE', 'WAS MOVED.', 'TO YESTERDAY.'] },
  { id: 'kadventure', family: 'carby', name: 'CARLBY\'S ADVENTURE', short: 'KAD', col: '#ff92b6', bg: '#db6d92', line: 'COPY EVERYTHING', year: '1993ISH', ready: 0, end: ['THE STAPLER IS HOME.', 'THE NIGHT SHIFT DREAMS ON.'] },
  { id: 'kdream2', family: 'carby', name: 'CARLBY\'S DREAM DESK 2', short: 'CD2', col: '#ff92b6', bg: '#b64992', line: 'BRING THREE FRIENDS.', year: '1995ISH', ready: 0, end: ['THE AUDIT PASSED.', 'THE RECEIPTS WERE RAINBOWS.'] },
  { id: 'kstar', family: 'carby', name: 'CARLBY SUPER STAR', short: 'CSS', col: '#ffdb24', bg: '#db4992', line: 'EIGHT GAMES. ONE PINK GUY.', year: '1996ISH', ready: 0, end: ['EVERY MODE PLAYED.', 'EVERY MODE A MEETING.'] },
  { id: 'kdream3', family: 'carby', name: 'CARLBY\'S DREAM DESK 3', short: 'CD3', col: '#ffdbe0', bg: '#92497a', line: 'BE NICE. GET STARS.', year: '1997ISH', ready: 0, end: ['EVERY FAVOR DONE.', 'NOW HE WORKS HERE.'] },
];
// the shelf: only finished cartridges. WIP entries stay in the warehouse, not on the shelf masquerading as games
const CARTS = CATALOG.filter(c => c.ready);
// the compact controls card, per family. Shown before a first play and from the pause menu
const HOWTO = {
  mario: ['B JUMP. A THROWS THE BONG.', 'HOLD C. LIGHTER. UP+A HOOK.'],
  hedge: ['B JUMP. DOWN ROLLS.', 'SPIN: HOLD DOWN, TAP B.'],
  mega: ['A SHOOTS. C: WEAPON.', 'HOLD A. CHARGED BONG.'],
  vania: ['A WHIP. HOLD C. FLAME.', 'NO STEERING IN THE AIR.'],
  carby: ['B JUMP. B AGAIN: FLOAT.', 'A EXHALES.'],
};
const cartOf = id => CATALOG.find(c => c.id === id);

// ---------------- cart saves: `c2x_cart_saves`, versioned, keyed by stable cart ID ----------------
// Stores only what a run needs: the stable stage ID to resume at, bux, lives. Clear marks stay in
// XMETA.carts so old saves keep meaning what they always meant. Bad data never erases the payload.
const CARTSAVE_KEY = 'c2x_cart_saves', CARTSAVE_VER = 1;
let XCSAVE = null, XC_SAVE_ERR = 0;
function loadCartSaves() {
  let r = null;
  try { r = fetchStore(CARTSAVE_KEY); } catch (e) { r = null; }
  if (!r || typeof r !== 'object' || r.v !== CARTSAVE_VER || !r.carts || typeof r.carts !== 'object') return { v: CARTSAVE_VER, carts: {} };
  const out = { v: CARTSAVE_VER, carts: {} };
  for (const id in r.carts) {
    const e = r.carts[id];
    if (!cartOf(id) || !e || typeof e !== 'object') continue;
    // durable cart progression (emeralds, route flags): a flat object of scalars only
    let x = null;
    if (e.x && typeof e.x === 'object' && !Array.isArray(e.x)) {
      x = {};
      for (const k in e.x) { const v = e.x[k]; if (typeof v === 'number' && Number.isFinite(v) || typeof v === 'string' || typeof v === 'boolean') x[k] = v; }
    }
    // a saved run must point at a stable stage that belongs to that cart, with sane numbers
    const lv = typeof e.lv === 'string' && LEVELS.some(l => l.camp === id && l.id === e.lv) ? e.lv : null;
    if (!lv && !x) continue;
    const bux = Number.isFinite(e.bux) && e.bux >= 0 ? Math.floor(e.bux) : 0;
    const lives = Number.isFinite(e.lives) && e.lives >= 1 && e.lives <= 99 ? Math.floor(e.lives) : 5;
    out.carts[id] = Object.assign({ lv, bux, lives }, x ? { x } : {});
  }
  return out;
}
const cartSaves = () => XCSAVE || (XCSAVE = loadCartSaves());
const cartRunOf = id => cartSaves().carts[id] || null;
function writeCartSaves(s) {
  XCSAVE = s;
  try { localStorage.setItem(CARTSAVE_KEY, JSON.stringify(s)); XC_SAVE_ERR = 0; return true; }
  catch (e) { XC_SAVE_ERR = 1; return false; } // the notice goes on the shelf; the old payload is untouched
}
function saveCartRun(cartId, stageId, bux, lives) {
  const s = cartSaves();
  const e = { lv: stageId, bux: Math.max(0, bux | 0), lives: clamp(lives | 0, 1, 99) };
  if (RUN.x && typeof RUN.x === 'object' && Object.keys(RUN.x).length) e.x = RUN.x; // durable progression rides along
  s.carts[cartId] = e;
  return writeCartSaves(s);
}
function saveCartX(cartId) { // durable progression only: emeralds, flags. No resume position
  const s = cartSaves(), old = s.carts[cartId] || {};
  const e = { lv: old.lv || null, bux: old.bux || 0, lives: old.lives || 5 };
  if (RUN.x && Object.keys(RUN.x).length) e.x = RUN.x;
  if (!e.lv) delete e.lv;
  s.carts[cartId] = e;
  return writeCartSaves(s);
}
function eraseCartRun(cartId, keepX) { // restart erases the run; permanent progression survives unless keepX is false
  const s = cartSaves(), keep = keepX ? s.carts[cartId] && s.carts[cartId].x : null;
  delete s.carts[cartId];
  if (keep) s.carts[cartId] = { lv: null, bux: 0, lives: 5, x: keep };
  return writeCartSaves(s);
}

// ---------------- the shelf: pages of ten, five columns by two rows ----------------
// Pure so the check tool can drive it: n carts, selection i, one key press. Always returns a valid index.
function shelfNav(n, i, key) {
  const page = Math.floor(i / 10), pages = Math.max(1, Math.ceil(n / 10));
  if (key === 'left') return (i + n - 1) % n;
  if (key === 'right') return (i + 1) % n;
  if (key === 'up' || key === 'down') { const d = key === 'up' ? -5 : 5, j = i + d;
    if (j >= 0 && j < n) return j;
    return Math.min(i % 5 + 5 * (d > 0 ? 0 : pages - 1), n - 1); // wrap within the same column
  }
  if (key === 'page') { const p = (page + 1) % pages, slot = i % 10; return Math.min(n - 1, p * 10 + slot); }
  return i;
}
function drawCart(c, x, y, sel) {
  rectF(x, y, 48, 56, hex('#494949')); rectF(x, y, 48, 3, hex('#6d6d6d')); rectF(x + 4, y + 6, 40, 36, hex(c.col)); frameRect(x + 4, y + 6, 40, 36, BLACK);
  text(c.short, x + 24 - c.short.length * 3, y + 18, WHITE); for (let i = 0; i < 6; i++) rectF(x + 6 + i * 6, y + 48, 4, 8, hex('#b6924a'));
  if (sel) frameRect(x - 2, y - 2, 52, 60, hex('#ffdb24'));
  if (XMETA.carts[c.id]) { tint(x + 6, y + 30, 36, 9, hex('#24b624'), .9); text('DONE', x + 12, y + 31, WHITE, 0); }
}
async function bonusMenu() {
  const prev = scene; let i = 0, t = 0;
  const n = CARTS.length, pages = Math.max(1, Math.ceil(n / 10));
  const menu = scene = { update() { t++; }, draw() {
    skyD(0, H, '#100020', '#241049'); ctext('BONUS CARTS', 8, hex('#ffdb24'), BLACK, 2); ctext('OTHER GAMES. SIMPLIFIED MORE.', 30, UI.dim);
    const page = Math.floor(i / 10);
    for (let s = 0; s < 10; s++) {
      const k = page * 10 + s, x = 14 + (s % 5) * 60, y = 50 + Math.floor(s / 5) * 70;
      if (k >= n) { rectF(x, y, 48, 56, hex('#241036')); frameRect(x, y, 48, 56, hex('#36184f')); continue; } // empty socket on a short last page
      drawCart(CARTS[k], x, y - (k === i ? 4 + ((t >> 3) & 1) : 0), k === i);
    }
    ctext(CARTS[i].name, 186, WHITE, BLACK, 1);
    const run = cartRunOf(CARTS[i].id);
    ctext(['mx', 'vania', 'kirby'].includes(CARTS[i].id) ? '5-STAGE PROTOTYPE' : CARTS[i].line, 200, UI.dim);
    const st = XMETA.carts[CARTS[i].id] ? 'CLEARED' : run ? 'IN PROGRESS' : '';
    if (st) ctext(st, 212, XMETA.carts[CARTS[i].id] ? hex('#92ff49') : hex('#ffdb24'));
    if (XC_SAVE_ERR) ctext('SAVE FAILED', 212, hex('#ff2449'));
    if (pages > 1) { ctext('PAGE ' + (page + 1) + '/' + pages, 22, UI.dim); const bob = (t >> 4) & 1; triF(146 - bob, 27, 152 - bob, 22, 152 - bob, 32, UI.name); triF(174 + bob, 27, 168 + bob, 22, 168 + bob, 32, UI.name); ctext('C: PAGE', 262, UI.dim); }
  } };
  for (;;) {
    await nextFrame();
    let used = 0;
    if (pressed.left) { i = shelfNav(n, i, 'left'); used = 1; }
    if (pressed.right) { i = shelfNav(n, i, 'right'); used = 1; }
    if (pressed.up) { i = shelfNav(n, i, 'up'); used = 1; }
    if (pressed.down) { i = shelfNav(n, i, 'down'); used = 1; }
    if (pressed.c && pages > 1) { i = shelfNav(n, i, 'page'); used = 1; } // C flips pages. B backs out. That's the whole manual
    if (used) sfx('move');
    if (pressed.b) { sfx('tick'); break; }
    if (pressed.a || pressed.start) {
      sfx('ok');
      const c = CARTS[i], run = cartRunOf(c.id), cleared = XMETA.carts[c.id];
      const opts = !run || !run.lv ? [cleared ? 'REPLAY' : 'START'] : cleared ? ['CONTINUE', 'RESTART', 'REPLAY'] : ['CONTINUE', 'RESTART'];
      const pick = await choose(opts, { x: 118, y: 120, cancel: 1 });
      if (pick < 0) continue;
      let mode = opts[pick].toLowerCase();
      if (mode === 'restart') { // restart erases this run only. Unlocks, emeralds and other carts stay
        await showCard(['ERASE THIS RUN?'], 60, { sc: 2 });
        const yes = await choose(['YES', 'NO'], { x: 140, y: 130, cancel: 1 });
        if (yes !== 0) continue;
        eraseCartRun(c.id, true); mode = 'start';
      }
      let char = null;
      if (c.chars && c.chars.length > 1) { // who's playing. A pick, not a costume
        const ci = await choose(c.chars.map(k => ({ carl: 'CARL', tales: 'TALES', knux: 'KNUCKLEHEAD' }[k] || k.toUpperCase())), { x: 118, y: 120, cancel: 1 });
        if (ci < 0) continue;
        char = c.chars[ci];
      }
      await fadeOut(); await playCart(c, mode, char); music('title'); scene = menu; await fadeIn();
    }
  }
  scene = prev;
}
async function cartTitle(c) {
  let t = 0; music(null);
  scene = { update() { t++; }, draw() {
    cls(hex(c.bg));
    if (c.lock) { // a cart plugged into a cart. Looked up by stable ID, not by shelf position
      const plug = cartOf('hc3'); if (plug) drawCart(plug, 136, 112, false);
      drawCart(c, 136, 20 + Math.min(50, t), false); if (t > 50) ctext('CLICK.', 184, WHITE);
    }
    else { rectF(40, 40, 240, 60, hex(c.col)); frameRect(40, 40, 240, 60, BLACK); ctext(c.name, 64, WHITE, BLACK, c.name.length > 19 ? 1 : 2); }
    if (!c.lock || t > 50) ctext(c.lock ? c.name : c.line, c.lock ? 30 : 120, hex('#ffdb24'), BLACK, c.lock && c.name.length < 20 ? 2 : 1);
    ctext('(C)' + c.year + ' ' + PUB, 206, WHITE);
  } };
  RUN.words += words(c.name) + words(c.line);
  await fadeIn(.08); sfx('ok'); if (c.voice) speak(c.voice, { pitch: 1.3 });
  await readWait(110, 0, 110, 0); await fadeOut(.08);
}
function cartStages(c, r) {
  const ids = c.order ? c.order(r) : LEVELS.filter(l => l.camp === c.id).map(l => l.id);
  return ids.map(id => {
    const i = LEVELS.findIndex(l => l.id === id && l.camp === c.id);
    if (i < 0) throw new Error('Unknown stage in ' + c.id + ': ' + id);
    return i;
  });
}
async function playCart(c, mode = 'start', char) {
  const keep = { lv: RUN.lv, bux: RUN.bux, lives: RUN.lives, words: RUN.words, deaths: RUN.deaths, nerf: RUN.nerf };
  const saved = cartRunOf(c.id), run = mode === 'continue' ? saved : null;
  Object.assign(RUN, { camp: c.id, lives: run ? run.lives : 5, bux: run ? run.bux : 0, nerf: {} });
  RUN.x = Object.assign({}, saved && saved.x); // only this cartridge's durable progression
  if (char) RUN.x.char = char; else if (!RUN.x.char && c.chars) RUN.x.char = c.chars[0];
  RUN.char = RUN.x.char || 'carl';
  try {
  let seq = cartStages(c, RUN);
  let k = run ? Math.max(0, seq.findIndex(i => LEVELS[i].id === run.lv)) : 0;
  if (RUN.cartFrom) { k = clamp(RUN.cartFrom, 0, seq.length - 1); RUN.cartFrom = 0; }
  await cartTitle(c);
  if (mode !== 'continue') await bigCard(c.howto || HOWTO[c.family] || ['B JUMP.', 'A ACT. C ACT.'], 90);
    for (; k < seq.length;) {
    RUN.lv = seq[k];
    saveCartRun(c.id, LEVELS[seq[k]].id, RUN.bux, RUN.lives); // safe to quit any time after this
    const res = await playLevel(seq[k]);
    if (res === 'quit') break;
    if (res === 'over') { const cur = seq.findIndex((_, j) => LEVELS[seq[j]].id === LEVELS[RUN.lv].id); if (cur >= 0) k = cur; await gameOverScreen(); continue; } // a time warp may have moved the stage out from under us: respawn where we actually are
    if (c.order) { // emeralds earned during this run can open the shrine
      seq = cartStages(c, RUN);
      k = seq.indexOf(RUN.lv);
    }
    // where next: a route cart can pick the following stage as the run unfolds (time travel, era gates);
    // null means this was the last stage of this route
    let k2 = k + 1;
    if (c.next) {
      const nid = c.next(RUN, LEVELS[RUN.lv].id); // RUN.lv is the stage that actually finished, warp or not
      if (nid === null) k2 = seq.length;
      else k2 = seq.findIndex((_, j) => LEVELS[seq[j]].id === nid);
    }
    if (k2 < 0) throw new Error('Unknown next stage in ' + c.id);
    if (k2 >= seq.length) { const first = clearCart(c); if (c.epilogue) await c.epilogue(RUN); saveCartX(c.id); await cartOutro(c, first); break; }
    k = k2;
  }
  } finally {
  Object.assign(RUN, keep, { camp: null }); RUN.x = null; RUN.char = 'carl'; RULES = {};
  }
}
function clearCart(c) {
  const prize = OUTFITS.find(o => o.camp === c.id && o.clear), first = !XMETA.carts[c.id];
  XMETA.carts[c.id] = 1; if (prize) XMETA.got[prize.id] = 1; saveXM();
  eraseCartRun(c.id, true);
  return first;
}
async function cartOutro(c, first = clearCart(c)) {
  CUT = 1; music('sting');
  const prize = OUTFITS.find(o => o.camp === c.id && o.clear);
  const end = typeof c.end === 'function' ? c.end(RUN) : c.end;
  await bigCard(end, 110, { bg: hex(c.bg) });
  if (prize) await bigCard([prize.name, 'UNLOCKED'], 70, { bg: hex('#241049') });
  if (first && CARTS.every(k => XMETA.carts[k.id])) { music('walkout'); await bigCard(['ALL CARTS CLEARED.', '', 'LINDA:', 'MEETING ADJOURNED.'], 150, { bg: hex('#ff4900') }); }
  await fadeOut(.06);
}

// ---------------- level cards (every cart borrows these) ----------------
const CARDS = {
  nes: async L => { music(null); const S = carlSet(OUTFITS.find(o => o.id === RUN.outfit) || OUTFITS[0]); scene = { draw() { cls(BLACK); ctext('WORLD ' + L.tag, 80, WHITE, BLACK, 2); draw(S.stand[0], 134, 108, S.P); text('x ' + RUN.lives, 162, 116, WHITE); } }; RUN.words += 2; await fadeIn(.2); await readWait(90, 0, 90, 0); await fadeOut(.2); },
  zone: async L => { // the zone card: bands slide in, the name, the act
    music(null); let t = 0;
    scene = { update() { t++; }, draw() {
      cls(hex('#2449db')); const k = Math.min(1, t / 14);
      rectF(0, 0, 70 * k, H, hex('#db2424')); triF(70 * k, 0, 70 * k + 30, 0, 70 * k, H, hex('#db2424'));
      rectF(W - 320 * k, 150, 320, 40, hex('#ffdb24')); text(PUB, 10, 200 - 120 * k, WHITE, BLACK);
      text(L.name, W - 40 - 12 * L.name.length - (1 - k) * 200, 70, WHITE, BLACK, 2); text('ZONE', W - 88 + (1 - k) * 200, 94, WHITE, BLACK, 2); text('ACT ' + L.tag, W - 120, 160, hex('#db2424'), 0, 2);
    } };
    RUN.words += words(L.name) + 3; await fadeIn(.15); await readWait(100, 0, 100, 0); await fadeOut(.1);
  },
  ready: async L => { music(null); let t = 0; // READY. It blinks. That's the whole card
    scene = { update() { t++; }, draw() { cls(BLACK); ctext(L.name + ' STAGE', 70, hex('#6db6ff'), BLACK, 1); if ((t >> 3) & 1) ctext('READY', 104, WHITE, BLACK, 2); } };
    RUN.words += words(L.name) + 2; await fadeIn(.2); await readWait(90, 0, 90, 0); await fadeOut(.2); },
  vania: async L => { music(null); let t = 0; // the map: a path to the castle, you are the blinking dot
    scene = { update() { t++; }, draw() { cls(BLACK); ctext('STAGE 0' + L.tag, 40, WHITE, BLACK, 2); ctext(L.name, 64, hex('#db2424'), BLACK, 1);
      const cx = 60; rectF(cx + 180, 100, 24, 60, hex('#36242a')); triF(cx + 176, 100, cx + 192, 80, cx + 208, 100, hex('#36242a')); rectF(cx + 210, 120, 20, 40, hex('#36242a'));
      for (let k = 0; k < 5; k++) { const x = cx + k * 40, y = 150 - k * 6; rectF(x, y, 6, 6, k + 1 < +L.tag ? hex('#6d4949') : k + 1 === +L.tag ? ((t >> 3) & 1 ? hex('#ffdb24') : BLACK) : hex('#b69292')); if (k < 4) rectF(x + 6, y + 2, 34, 2, hex('#6d4949')); } } };
    RUN.words += words(L.name) + 2; await fadeIn(.15); await readWait(100, 0, 100, 0); await fadeOut(.15); },
  dream: async L => { music(null); let t = 0; const S = carlSet(OUTFITS.find(o => o.id === RUN.outfit) || OUTFITS[0]);
    scene = { update() { t++; }, draw() { cls(hex('#ffdbe0')); ctext(L.name, 60, hex('#db2449'), WHITE, 2); drawScaled(S.puff, 138, 100 + Math.sin(t * .08) * 6, S.P, 2); } };
    RUN.words += words(L.name); await fadeIn(.15); await readWait(90, 0, 90, 0); await fadeOut(.15); },
};
