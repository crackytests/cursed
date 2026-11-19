// verify the title-menu BONUS CARTS change in the real engine, both lock states
const V = require('./c2xvm.js');

async function walkToBonus(clears) {
  const LS = {};
  if (clears) LS['c2x_meta'] = JSON.stringify({ boots: 1, clears: 1, best: null, got: {}, carts: {} });
  const ctx = V.load(LS);
  V.G.R(ctx, 'run(boot)');
  // pressed[] is recomputed from kb[] every tick, so taps go through kb (as a real keydown would)
  const tap = async (flag) => { V.G.R(ctx, `kb.${flag} = 1`); await V.G.step(ctx, 3); V.G.R(ctx, `kb.${flag} = 0`); await V.G.step(ctx, 3); };
  // boot: anyKey wait -> publisher -> legal -> splash -> title (anyKey is set by real input in a browser)
  await tap('start'); V.G.R(ctx, 'anyKey = true');
  const sceneStr = () => V.G.R(ctx, 'scene && scene.draw ? scene.draw.toString() : ""');
  for (let i = 0; i < 600 && !sceneStr().includes('PRESS START'); i++) await V.G.step(ctx, 1);
  if (!sceneStr().includes('PRESS START')) return { ok: 0, why: 'no title after boot' };
  await V.G.step(ctx, 60); // let the title's fadeIn settle before the tap (the edge must land while the while is parked)
  await tap('start'); // open the title menu
  const menu = V.G.R(ctx, 'MENUS.length ? { opts: MENUS[MENUS.length - 1].opts, i: MENUS[MENUS.length - 1].i } : null');
  if (!menu || !menu.opts.includes('BONUS CARTS')) {
    // maybe the tap raced another fade — wait longer and re-check before giving up
    for (let i = 0; i < 240 && !V.G.R(ctx, 'MENUS.length'); i++) await V.G.step(ctx, 1);
  }
  const menu2 = V.G.R(ctx, 'MENUS.length ? { opts: MENUS[MENUS.length - 1].opts, i: MENUS[MENUS.length - 1].i } : null');
  if (!menu2 || !menu2.opts.includes('BONUS CARTS')) return { ok: 0, why: 'menu missing BONUS CARTS', menu: menu || menu2 };
  const bi = menu2.opts.indexOf('BONUS CARTS');
  for (let k = 0; k < bi; k++) await tap('down');
  const sel = V.G.R(ctx, 'MENUS.length ? MENUS[MENUS.length - 1].i : -1');
  if (sel !== bi) return { ok: 0, why: 'cursor wrong', want: bi, got: sel };
  await tap('a'); // select
  await V.G.step(ctx, 120);
  const card = V.G.R(ctx, 'CARD ? CARD.lines : null');
  const shelf = sceneStr().includes('OTHER GAMES');
  if (!clears) {
    if (!card || !card.join(' ').includes('UNLOCKS AFTER')) return { ok: 0, why: 'locked card missing', card };
    // let the card pass; should return to the title cleanly
    await V.G.step(ctx, 240);
  } else {
    if (!shelf) return { ok: 0, why: 'shelf did not open', card };
    const n = V.G.R(ctx, 'CARTS.length');
    return { ok: 1, shelf: n };
  }
  return { ok: 1, back: sceneStr().includes('PRESS START') ? 'title' : 'somewhere else' };
}

(async () => {
  console.log('locked save  :', JSON.stringify(await walkToBonus(0)));
  console.log('cleared save :', JSON.stringify(await walkToBonus(1)));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });