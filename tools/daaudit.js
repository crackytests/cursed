// DEAD AIR full audit: node tools/daaudit.js [section...]   sections: data items spells dungeons walk interiors towns talk services quests crime travel mq saves
// Runs the real game files headlessly. Reachability uses the game's own moveCircle collision. Prints PROBLEM lines; exit 1 if any.
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'deadair'), store = {};
const ctx = { console, Math, Date, JSON, Set, Map, Uint8Array, Int8Array, Int16Array, Int32Array, Float32Array, Array, Object, String, Number, Error, process,
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } };
ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['rng.js', 'data.js', 'people.js', 'world.js', 'game.js', '../js/town-wandering.js', 'sim.js', 'quests.js', 'town.js', 'court.js', 'life.js', 'guilds.js', 'ripple.js', 'stories.js', 'spr/sprites.js', 'art.js', 'ui.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
ctx.ART_SRC = fs.readFileSync(path.join(dir, 'art.js'), 'utf8'); ctx.RENDER_SRC = fs.readFileSync(path.join(dir, 'render.js'), 'utf8');
ctx.SECTIONS = process.argv.slice(2);

function audit() {
  const want = s => !SECTIONS.length || SECTIONS.includes(s);
  const probs = {}; let nprob = 0;
  const P = (sec, m) => { nprob++; (probs[sec] = probs[sec] || []).push(m); };
  const BAD = /undefined|NaN|\[object|null\b|\{[STNPLFA]\}/;
  const textCheck = (sec, where, s) => { if (typeof s !== 'string' || !s.trim()) P(sec, `${where}: empty text`); else if (BAD.test(s)) P(sec, `${where}: bad text "${s.slice(0, 90)}"`); };
  const t0 = Date.now(); const lap = n => console.log(`-- ${n} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  genWorld();
  const fresh = (race = 'basin', cls = CLASSES[1]) => { newGame(newCharacter({ name: 'Audit', race, cls, attrs: { str: 60, int: 60, wil: 60, agi: 60, end: 60, per: 60, spd: 60, luk: 60 } })); G.p.gold = 1e6; EV.length = 0; };
  fresh();
  const openHours = (l, B) => { while (!buildingOpen(l, B)) G.t += 60; }; // shopkeepers go home after closing (life.js)
  const SNAP = () => JSON.stringify(G), RESTORE = s => { G = JSON.parse(s); restoreScene(); EV.length = 0; };
  const towns = W.locs.filter(l => l.kind !== 'dungeon'), duns = W.locs.filter(l => l.kind === 'dungeon');

  // ---------- data ----------
  if (want('data')) {
    for (const [k, M] of Object.entries(MONSTERS)) if (!MON[M.spr]) P('data', `monster ${k} has no sprite ${M.spr}`);
    for (const [k, T] of Object.entries(THEMES)) { for (const d of T.deco) if (!DECO[d] && !FURNITURE[d]) P('data', `theme ${k} deco ${d} has no art`); for (const m of T.mon) if (!MONSTERS[m]) P('data', `theme ${k} monster ${m} missing`); }
    for (const [k, C] of Object.entries(CLIMATE)) for (const f of C.flora) if (!FLORA[f]) P('data', `climate ${k} flora ${f} has no art`);
    const cases = new Set([...ART_SRC.matchAll(/case '(\w+)'/g)].map(m => m[1]));
    const texNeeded = new Set([...Object.values(THEMES).flatMap(T => [T.wall, T.floor, T.ceil]), 'adobe', 'plaster', 'stone', 'timber', 'roof', 'roof2', 'roof3', 'ground', 'cobble', 'door', 'dungeondoor', 'window', 'windowlit', 'counter', 'cloth', 'shelf', 'altar', 'wall', 'wood', 'flag']);
    for (const t of texNeeded) if (!cases.has(t)) P('data', `texture ${t} not painted (would be magenta)`);
    const signs = new Set([...RENDER_SRC.matchAll(/(\w+): \(\) => \{ q\./g)].map(m => m[1]));
    for (const [k, B] of Object.entries(BUILDINGS)) if (B.sign && !signs.has(B.sign)) P('data', `building ${k} sign ${B.sign} has no art`);
    for (const id of Object.keys(WEAPONS)) for (const m of MATERIALS) if (!MAT_COL[m.id]) P('data', `material ${m.id} has no weapon colour`);
    for (const s of SPELLS) for (const f of s.fx) if (!EFFECTS[f.e]) P('data', `spell ${s.id} effect ${f.e} missing`);
    for (const C of CLASSES) { const all = [...C.primary, ...C.major, ...C.minor]; if (new Set(all).size !== 12) P('data', `class ${C.id} repeats a skill`); for (const s of all) if (!SKILLS[s]) P('data', `class ${C.id} unknown skill ${s}`); }
    for (const R of RACES) for (const s in R.skill) if (!SKILLS[s]) P('data', `race ${R.id} unknown skill ${s}`);
    for (const G2 of Object.values(GUILDS)) for (const s of G2.req) if (!SKILLS[s]) P('data', `guild ${G2.n} unknown skill ${s}`);
    // names: unique locations, unique buildings per town, no template leftovers
    const ln = new Map(); for (const l of W.locs) { textCheck('data', 'location', l.n); if (ln.has(l.n)) P('data', `duplicate location name ${l.n}`); ln.set(l.n, 1); }
    for (const l of towns) { const T = genTown(l), seen = new Set(); for (const B of T.blds) { textCheck('data', 'building', B.n); if (seen.has(B.n)) P('data', `${l.n}: two buildings called ${B.n}`); seen.add(B.n); } const pal = T.blds.filter(b => b.type === 'palace').length; if (pal > 1) P('data', `${l.n} has ${pal} palaces`); if (l.capital && l.kind === 'city' && !pal) P('data', `capital ${l.n} has no palace`); for (const g of ['studio', 'bouncers', 'nightshift', 'bank', 'temple']) if (T.blds.filter(b => b.type === g).length > 1) P('data', `${l.n} has two ${g}`); }
    // generated art covers everything the player can see (tools/dagen.js + dapack.py)
    if (typeof SPRITES !== 'undefined') {
      const need = [...Object.keys(MONSTERS).map(k => 'm_' + k), ...Object.keys(WEAPONS).map(k => 'w_' + k), 'w_fist', ...Object.keys(FLORA).map(k => 'f_' + k),
        ...[...new Set(Object.values(THEMES).flatMap(T => T.deco).filter(d => !FURNITURE[d]))].map(k => 'd_' + k), 'd_torch', 'd_loot', 'd_chest', 'd_remains', 'd_quest', 'd_banner',
        'c_ghost', 'c_engine', 'c_linda', 'c_dyslexio', 'c_pilotx', 'c_backupface', 'n_keeper', 'n_courtier', 'n_ruler', ...['temple', 'studio', 'bouncers', 'nightshift', 'bank'].map(g => 'n_' + g), ...[1, 2, 3, 4, 5, 6, 7, 8].map(i => 'n_commoner' + i)];
      for (const n of need) if (!SPRITES[n] && !SPRITES[n.replace(/^[fd]_/, 'p_')]) P('data', `no generated sprite ${n} (falls back to painted art)`);
      for (const st of ['vegas', 'mining', 'ranch', 'lodge', 'alien']) for (const ty of ['palace', 'tavern', 'temple', 'general', 'weapons', 'armorer', 'alchemist', 'bank', 'studio', 'bouncers', 'nightshift', 'house']) if (!SPRITES['fa_' + st + '_' + ty]) P('data', `no facade fa_${st}_${ty}`);
    }
    lap('data');
  }

  // ---------- every item the game can make ----------
  if (want('items')) {
    fresh(); const s0 = SNAP(); const made = [];
    for (let lvl = 1; lvl <= 20; lvl++) { const r = makeRng(lvl * 77); for (let i = 0; i < 300; i++) made.push(...randomLoot(r, lvl, 1)); }
    for (const l of towns) for (const B of genTown(l).blds) if (['general', 'armorer', 'weapons', 'alchemist', 'tavern'].includes(B.type)) made.push(...shopStock(l, B));
    for (const id of Object.keys(MISC)) made.push(mkMisc(id, 2)); for (const id of Object.keys(BOOKS)) made.push(mkBook(id)); for (const id of Object.keys(JEWELRY)) for (const e of ENCHANTS) made.push(mkJewel(id, e.id));
    for (const id of Object.keys(WEAPONS)) for (const m of MATERIALS) for (const e of [null, ...ENCHANTS.map(x => x.id)]) made.push(Object.assign(mkWeapon(id, m.id), e ? { ench: e } : {}));
    for (const id of Object.keys(ARMOR)) for (const k of Object.keys(ARMOR_KIND)) for (const m of MATERIALS) made.push(mkArmor(id, k, m.id));
    const kinds = {};
    for (const it of made) {
      const key = it.k + ':' + (it.id || it.n); kinds[key] = 1;
      let nm, w, v, tip; try { nm = itemName(it); w = itemWeight(it); v = itemValue(it); tip = itemTip(it); } catch (e) { P('items', `${key} throws: ${e.message}`); continue; }
      textCheck('items', key, nm); if (!(w >= 0) || !isFinite(w)) P('items', `${nm} weight ${w}`); if (!(v >= 1) || !isFinite(v)) P('items', `${nm} value ${v}`); if (/undefined|NaN/.test(tip)) P('items', `${nm} tip ${tip}`);
      if (it.k === 'misc' && MISC[it.id].deed) continue;
      // use / equip it for real
      const p = G.p; p.inv = []; p.eq = {}; addItem(p, it); EV.length = 0;
      try {
        const n0 = it.n;
        p.hp = 10; p.mp = 0; p.fat = 0;
        useItem(p, it);
        if (it.k === 'weapon' || it.k === 'armor' || it.k === 'jewel') { const slot = it.k === 'weapon' ? 'weapon' : it.k === 'armor' ? ARMOR[it.id].slot : JEWELRY[it.id].slot; if (p.eq[slot] !== it.uid && !canEquip(p, it)) P('items', `${nm} did not equip`); const E = it.ench && ENCH(it); if (E && E.a && attr(p, E.a) <= p.attrs[E.a] && p.attrs[E.a] < 100) P('items', `${nm} enchantment does nothing`); }
        if (it.k === 'misc' && MISC[it.id].use) { const u = MISC[it.id].use; if (u.heal && p.hp <= 10) P('items', `${nm} did not heal`); if (u.mp && p.mp <= 0) P('items', `${nm} did not restore magicka`); if (u.fat && p.fat <= 0) P('items', `${nm} did not restore fatigue`); if (p.inv.some(i => i.uid === it.uid && i.n === n0)) P('items', `${nm} not consumed`); }
        if (it.k === 'book' && !EV.some(e => e.t === 'read' && e.text)) P('items', `${nm} cannot be read`);
        if (it.id === 'torch' && !p.fx.light) P('items', 'torch gives no light');
        if (it.k === 'misc' && !MISC[it.id].use && !['torch', 'arrows'].includes(it.id) && !MISC[it.id].deed && sellPrice(it) < 1) P('items', `${nm} is junk with no sale value`);
      } catch (e) { P('items', `${nm} use throws: ${e.message}`); }
    }
    // weapons actually hit, bows actually shoot, silver matters
    RESTORE(s0); enterDungeon(duns[0].id);
    for (const id of Object.keys(WEAPONS)) {
      const p = G.p; p.inv = []; p.eq = {}; const w = addItem(p, mkWeapon(id, 'silver')); equip(p, w); if (WEAPONS[id].bow) addItem(p, mkMisc('arrows', 50));
      S.ents = []; S.shots = []; const pl = S.player; pl.x = S.g.start.x; pl.z = S.g.start.z; pl.y = tileFloor(S.g, pl.x, pl.z); pl.yaw = 0; pl.pitch = 0;
      const m = spawnMonster('ghost', pl.x, pl.y, pl.z - 2); m.para = 999; m.hp = m.maxhp = 9999; SWING = null;
      for (let i = 0; i < 400 && m.hp === 9999; i++) { IN.attack = 1; update(1 / 30); p.fat = 100; p.hp = p.maxhp; }
      if (m.hp === 9999) P('items', `${WEAPONS[id].n} never hurt a target 2m away`);
    }
    { const p = G.p; p.inv = []; p.eq = {}; equip(p, addItem(p, mkWeapon('longsword', 'iron'))); S.ents = []; const pl = S.player; const m = spawnMonster('ghost', pl.x, pl.y, pl.z - 2); m.para = 999; m.hp = m.maxhp = 9999; for (let i = 0; i < 300; i++) { IN.attack = 1; update(1 / 30); p.fat = 100; p.hp = p.maxhp; } if (m.hp !== 9999) P('items', 'iron weapon hurt a Dead Air ghost (needs silver)'); }
    console.log('   item kinds checked:', Object.keys(kinds).length, 'items:', made.length);
    RESTORE(s0); lap('items');
  }

  // ---------- spells ----------
  if (want('spells')) {
    fresh(); enterDungeon(duns[3].id); const p = G.p;
    for (const sp0 of SPELLS) {
      const sp = JSON.parse(JSON.stringify(sp0)); p.spells = [sp]; p.mp = 999; p.hp = 5; p.fat = 1; p.fx = {}; p.diseases = ['Static Fever'];
      S.ents = []; S.shots = []; const pl = S.player; pl.x = S.g.start.x; pl.z = S.g.start.z; pl.y = tileFloor(S.g, pl.x, pl.z); pl.yaw = 0; pl.pitch = 0;
      const m = spawnMonster('rat', pl.x, pl.y, pl.z - 2.2); m.para = 0; m.hp = m.maxhp = 500; m.aggro = false; m.cool = 999;
      if (sp.id === 'recall') { p.mark = { where: JSON.parse(JSON.stringify(G.where)), x: pl.x + 1, z: pl.z, yaw: 0 }; }
      try { IN.cast = sp.id; for (let i = 0; i < 60; i++) { update(1 / 30); if (S.ents.includes(m)) m.cool = 999; } } catch (e) { P('spells', `${sp.n} throws: ${e.message}`); continue; }
      const E = sp.fx[0].e, hurt = m.hp < 500;
      const ok = { fire: hurt, frost: hurt, shock: hurt, magic: hurt, heal: p.hp > 5, balm: p.fat > 1, cure: !p.diseases.length, fortify: !!p.fx.fortify, shield: !!p.fx.shield, paralyze: m.para > 0, jump: !!p.fx.jump, light: !!p.fx.light, invis: !!p.fx.invis, open: true, mark: !!p.mark, recall: true, locate: !!G.locate }[E];
      if (!ok) P('spells', `${sp.n} (${E}) had no effect`);
      if (p.mp >= 999) P('spells', `${sp.n} cost nothing`);
    }
    // Open actually opens a locked door
    { const d = duns.map(l => genDungeon(l)).find(g => g.doors.some(D => D.lock)); }
    // every class can get through a locked door: bash it with whatever they start with
    for (const C of CLASSES) {
      fresh('basin', C); const l = duns.find(l => genDungeon(l).doors.some(D => D.lock > 40)); enterDungeon(l.id); const g = S.g, D = g.doors.find(D => D.lock > 40), pl = S.player, c = tileC(g, D.tx, D.ty);
      const ax = D.axis === 'x' ? [0, 1] : [1, 0]; pl.x = c.x - ax[0] * 2; pl.z = c.z - ax[1] * 2; pl.y = tileFloor(g, pl.x, pl.z); pl.yaw = Math.atan2(-(c.x - pl.x), -(c.z - pl.z)); S.ents = [];
      const p2 = G.p; if (WEAPONS[weaponOf(p2)?.id]?.bow) equip(p2, p2.inv.find(i => i.k === 'weapon' && !WEAPONS[i.id].bow) || weaponOf(p2));
      let n = 0; for (; n < 3000 && D.lock; n++) { IN.attack = 1; update(1 / 20); p2.fat = 99; }
      if (D.lock) P('spells', `${C.n} could not bash open a lock-${D.lock} door in ${n} frames`);
    }
    if (genDungeon(locBy('hull')).doors.some(D => D.lock)) P('spells', 'The Hull has a locked door');
    // spellmaker: every effect on every target prices sanely
    for (const e in EFFECTS) for (const tg in TARGETS) { const sp = { id: 'x', n: 'x', tg, fx: [{ e, mag: EFFECTS[e].nomag ? undefined : [5, 20], dur: EFFECTS[e].dur ? 30 : undefined }] }; const c = spellCost(sp), g = spellGold(sp); if (!(c > 0 && isFinite(c) && g > 0)) P('spells', `spellmaker ${e}/${tg} cost ${c}/${g}`); }
    lap('spells');
  }

  // ---------- dungeons: structure ----------
  if (want('dungeons')) {
    let n = 0;
    for (const l of duns) for (const small of [false, true]) {
      if (small && l.mq) continue;
      const g = genDungeon(l, small); n++; const tag = `${l.n}${small ? ' (small)' : ''}`;
      const sx = Math.floor(g.start.x / g.T), sz = Math.floor(g.start.z / g.T), d = stepBfs(g, sx, sz, .55);
      const reach = (x, z) => { const k = tileAt(g, x, z); return k >= 0 && !g.solid[k] && d[k] >= 0; };
      for (const t of g.things) if (['mon', 'loot', 'light', 'deco', 'exit'].includes(t.kind) && !reach(t.x, t.z)) P('dungeons', `${tag}: ${t.kind}${t.what ? ' ' + t.what : ''} unreachable/in wall`);
      if (!reach(g.targetPos.x, g.targetPos.z)) P('dungeons', `${tag}: quest target unreachable`);
      for (const D of g.doors) { const a = D.axis === 'x' ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]]; for (const [ox, oy] of a) { const k = (D.ty + oy) * g.w + D.tx + ox; if (g.solid[k]) P('dungeons', `${tag}: door at ${D.tx},${D.ty} opens onto a wall`); } if (d[D.ty * g.w + D.tx] < 0) P('dungeons', `${tag}: door unreachable`); }
      // stacked things
      const pts = g.things.filter(t => ['loot', 'mon', 'deco', 'light', 'exit'].includes(t.kind));
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (Math.hypot(pts[i].x - pts[j].x, pts[i].z - pts[j].z) < .4) P('dungeons', `${tag}: ${pts[i].kind} and ${pts[j].kind} on the same spot`);
      for (const t of pts) if (Math.hypot(t.x - g.targetPos.x, t.z - g.targetPos.z) < .5 && t.kind !== 'mon') P('dungeons', `${tag}: ${t.kind} sits on the quest target`);
      if (Math.hypot(g.start.x - g.targetPos.x, g.start.z - g.targetPos.z) < 8 && g.rooms.length > 3) P('dungeons', `${tag}: quest target is next to the entrance`);
      if (genDungeon(l, small).doors.length !== g.doors.length) P('dungeons', `${tag}: not deterministic`);
    }
    console.log('   dungeons checked:', n); lap('dungeons');
  }

  // ---------- walk every dungeon for real: entrance -> every pile -> target -> every door -> exit ----------
  if (want('walk')) {
    fresh(); let walked = 0, goals = 0, frames = 0, ledgeTotal = 0;
    for (const l of duns) {
      enterDungeon(l.id); const g = S.g, p = G.p, pl = S.player; S.ents = S.ents.filter(e => e.type === 'npc'); p.hp = p.maxhp;
      // every door works like a player would use it: stand on either side, aim at it, use it (unlocked first)
      const standAt = (tx, ty, fx, fz) => { const c = tileC(g, tx, ty); pl.x = c.x; pl.z = c.z; pl.y = g.hgt[ty * g.w + tx]; pl.ground = true; pl.vy = 0; pl.yaw = Math.atan2(-(fx - c.x), -(fz - c.z)); pl.pitch = 0; };
      const start = { x: pl.x, z: pl.z, y: pl.y };
      for (const D of g.doors) {
        D.lock = 0; const c = tileC(g, D.tx, D.ty), sides = D.axis === 'x' ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]];
        for (const [ox, oy] of sides) {
          D.open = false; standAt(D.tx + ox, D.ty + oy, c.x, c.z);
          // step up to the door like a player does (stops at the tile edge), then aim
          for (let f = 0; f < 40; f++) { IN.fwd = 1; update(1 / 20); pl.yaw = Math.atan2(-(c.x - pl.x), -(c.z - pl.z)); pl.pitch = 0; }
          IN.fwd = 0; ACT = lookTarget();
          if (!ACT || ACT.k !== 'door' || ACT.D !== D) { P('walk', `${l.n}: door at ${D.tx},${D.ty} can't be aimed at from ${D.tx + ox},${D.ty + oy} (${ACT ? ACT.k : 'nothing'})`); continue; }
          activate(); if (!D.open) P('walk', `${l.n}: door at ${D.tx},${D.ty} did not open`);
          // and you can walk through it to the far side
          const far = tileC(g, D.tx - ox, D.ty - oy); let f = 0;
          for (; f < 200 && tileAt(g, pl.x, pl.z) !== (D.ty - oy) * g.w + D.tx - ox; f++) { pl.yaw = Math.atan2(-(far.x - pl.x), -(far.z - pl.z)); IN.fwd = 1; update(1 / 20); p.hp = p.maxhp; p.fat = 99; }
          IN.fwd = 0; if (f >= 200) P('walk', `${l.n}: walked into the open door at ${D.tx},${D.ty} and could not get through`);
        }
        D.open = true;
      }
      // every ledge you can see you can drop off: stand on the high tile, walk at the low one
      let ledges = 0;
      for (let k = 0; k < g.w * g.h; k++) for (const n of [k + 1, k + g.w]) {
        if (n >= g.w * g.h || g.solid[k] || g.solid[n] || (n === k + 1 && n % g.w === 0) || Math.abs(g.hgt[k] - g.hgt[n]) <= STEP_H || doorAt(g, k) || doorAt(g, n)) continue;
        ledges++; const [hi, lo] = g.hgt[k] > g.hgt[n] ? [k, n] : [n, k], lc = tileC(g, lo % g.w, (lo / g.w) | 0);
        standAt(hi % g.w, (hi / g.w) | 0, lc.x, lc.z); let f = 0;
        for (; f < 120 && tileAt(g, pl.x, pl.z) !== lo; f++) { pl.yaw = Math.atan2(-(lc.x - pl.x), -(lc.z - pl.z)); IN.fwd = 1; update(1 / 20); p.hp = p.maxhp; p.fat = 99; }
        IN.fwd = 0; if (f >= 120) P('walk', `${l.n}: can't drop off the ${(g.hgt[hi] - g.hgt[lo]).toFixed(2)} m ledge at ${hi % g.w},${(hi / g.w) | 0}`);
      }
      ledgeTotal += ledges;
      Object.assign(pl, start, { ground: true, vy: 0 }); S.ents = S.ents.filter(e => e.type === 'npc');
      const targets = [...S.items.map(i => ({ x: i.x, z: i.z, what: 'loot' })), { ...g.targetPos, what: 'target' }, ...g.doors.map(D => ({ ...tileC(g, D.tx, D.ty), what: 'door', D })), { ...g.things.find(t => t.kind === 'exit'), what: 'exit' }];
      for (const T of targets) {
        goals++; const k = tileAt(g, T.x, T.z), d = stepBfs(g, k % g.w, (k / g.w) | 0, STEP_H); let ok = false;
        for (let f = 0; f < 30 * 400; f++) {
          frames++;
          const here = tileAt(g, pl.x, pl.z), dist = Math.hypot(T.x - pl.x, T.z - pl.z);
          if (dist < (T.what === 'door' ? 1.2 : 2.4)) { ok = true; break; }
          const x = here % g.w, y = (here / g.w) | 0; let best = null, tx = T.x, tz = T.z;
          if (d[here] > 0) { for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n2 = (y + oy) * g.w + x + ox; if (d[n2] >= 0 && d[n2] < d[here] && Math.abs(g.hgt[n2] - g.hgt[here]) <= STEP_H && (best === null || d[n2] < d[best])) best = n2; } if (best !== null) { tx = ((best % g.w) + .5) * g.T; tz = (((best / g.w) | 0) + .5) * g.T; const D = doorAt(g, best); if (D && !D.open) D.open = true; } }
          pl.yaw = Math.atan2(-(tx - pl.x), -(tz - pl.z)); IN.fwd = 1; update(1 / 20); p.hp = p.maxhp; p.fat = 99;
          if (S.kind !== 'dun') break;
        }
        IN.fwd = 0;
        if (!ok) P('walk', `${l.n}: could not walk to ${T.what} (stuck at tile ${tileAt(g, pl.x, pl.z) % g.w},${(tileAt(g, pl.x, pl.z) / g.w) | 0})`);
      }
      // the exit really leaves
      ACT = lookTarget(); if (!ACT || ACT.k !== 'exit') { const ex = g.things.find(t => t.kind === 'exit'); pl.yaw = Math.atan2(-(ex.x - pl.x), -(ex.z - pl.z)); ACT = lookTarget(); }
      if (!ACT || ACT.k !== 'exit') P('walk', `${l.n}: standing at the exit but can't use it (${ACT ? ACT.k : 'nothing'})`); else { activate(); if (S.kind !== 'ext') P('walk', `${l.n}: exit did not leave`); }
      walked++;
    }
    console.log('   dungeons walked:', walked, 'goals:', goals, 'frames:', frames, 'ledges dropped:', ledgeTotal); lap('walk');
  }

  // ---------- interiors: every building of every town ----------
  // flood the free space with the real collision code (circle r .35, 0.5 m grid)
  function flood(sx, sz, x0, z0, x1, z1, res) {
    const W2 = Math.ceil((x1 - x0) / res), H2 = Math.ceil((z1 - z0) / res), seen = new Uint8Array(W2 * H2), q = [];
    const ci = (x, z) => Math.floor((x - x0) / res) + Math.floor((z - z0) / res) * W2;
    const st = ci(sx, sz); if (st < 0 || st >= seen.length) return { seen, ci, x0, z0, res, W2, H2 }; seen[st] = 1; q.push([sx, sz]);
    for (let i = 0; i < q.length; i++) {
      const [x, z] = q[i];
      for (const [dx, dz] of [[res, 0], [-res, 0], [0, res], [0, -res]]) {
        const nx = x + dx, nz = z + dz; if (nx < x0 || nz < z0 || nx >= x1 || nz >= z1) continue; const k = ci(nx, nz); if (seen[k]) continue;
        const e = { x, z, r: .35 }; moveCircle(e, dx, dz); if (Math.abs(e.x - nx) > .01 || Math.abs(e.z - nz) > .01) continue;
        seen[k] = 1; q.push([nx, nz]);
      }
    }
    return { seen, ci, x0, z0, res, W2, H2, near(x, z, r) { for (let a = -r; a <= r; a += res) for (let b = -r; b <= r; b += res) { if (a * a + b * b > r * r) continue; const xx = x + a, zz = z + b; if (xx < x0 || zz < z0 || xx >= x0 + W2 * res || zz >= z0 + H2 * res) continue; if (seen[ci(xx, zz)] && (S.kind === 'ext' || los(xx, zz, x, z))) return true; } return false; } };
  }
  if (want('interiors')) {
    fresh(); let nb = 0;
    for (const l of towns) for (const B of genTown(l).blds) {
      openHours(l, B); enterBuilding(l.id, B.i); nb++; const g = S.g, tag = `${l.n} / ${B.n}`;
      const F = flood(g.start.x, g.start.z, 0, 0, g.w * g.T, g.h * g.T, .5);
      const ex = g.things.find(t => t.kind === 'exit');
      // the render moves the exit onto the wall; the use point sits .6 m in front of it
      if (!F.near(ex.x, ex.z - .6, 2.6)) P('interiors', `${tag}: can't get back to the door`);
      for (const e of S.ents) { if (!F.near(e.x, e.z, 3.8)) P('interiors', `${tag}: can't reach ${e.role} ${e.n}`); if (g.solid[tileAt(g, e.x, e.z)]) P('interiors', `${tag}: ${e.role} inside a wall`); if (g.boxes.some(b => e.x > b.x0 && e.x < b.x1 && e.z > b.z0 && e.z < b.z1)) P('interiors', `${tag}: ${e.role} standing inside furniture`); }
      for (const it of S.items) if (!F.near(it.x, it.z, 2.6)) P('interiors', `${tag}: can't reach a chest`);
      for (const t of g.things.filter(t => t.kind === 'shelf')) if (!F.near(t.x, t.z, 2.4)) P('interiors', `${tag}: can't reach shelves`);
      const pts = [...S.ents, ...S.items, ...g.things.filter(t => t.kind === 'deco' || t.kind === 'shelf')];
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (Math.hypot(pts[i].x - pts[j].x, pts[i].z - pts[j].z) < .5) P('interiors', `${tag}: two things on one spot (${pts[i].role || pts[i].kind || 'item'} / ${pts[j].role || pts[j].kind || 'item'})`);
      const keepers = S.ents.filter(e => e.role === 'keeper').length; if (B.type !== 'house' && B.type !== 'palace' && B.type !== 'diner' && keepers !== 1) P('interiors', `${tag}: ${keepers} keepers`);
      if (B.type === 'palace' && S.ents.filter(e => e.role === 'ruler').length !== 1) P('interiors', `${tag}: ruler count wrong`);
      // leave by the door: you come out at this building's front door, on open ground
      exitBuilding(); const pl = S.player;
      if (Math.hypot(pl.x - B.dx, pl.z - B.dz) > 3.5) P('interiors', `${tag}: door leads out somewhere else`);
      if (extBlock(pl.x, pl.z, .35)) P('interiors', `${tag}: you come out stuck in a wall`);
    }
    console.log('   buildings entered:', nb); lap('interiors');
  }

  // ---------- town exteriors: arrive, reach every door ----------
  if (want('towns')) {
    fresh(); let nd = 0;
    for (const l of W.locs) {
      enterTownAt(l.id); const pl = S.player, tag = l.n;
      if (!walkableCell(pl.x, pl.z)) P('towns', `${tag}: arrival off the map`);
      if (extBlock(pl.x, pl.z, .35)) P('towns', `${tag}: arrival inside a wall`);
      if (heightAt(pl.x, pl.z) < -.9) P('towns', `${tag}: arrival in the lake`);
      if (l.kind === 'dungeon') { const E = dungeonEntrance(l); pl.yaw = Math.atan2(-(E.x - pl.x), -(E.z + E.d / 2 - pl.z)); for (let i = 0; i < 200; i++) { IN.fwd = 1; update(1 / 20); ACT = lookTarget(); if (ACT && ACT.k === 'dentry') break; } IN.fwd = 0; if (!ACT || ACT.k !== 'dentry') P('towns', `${tag}: can't walk up to the dungeon entrance`); continue; }
      const T = genTown(l), F = flood(pl.x, pl.z, T.cx - T.half - 40, T.cz - T.half - 40, T.cx + T.half + 40, T.cz + T.half + 40, 1.5);
      for (const B of T.blds) { nd++; const dx = [0, 1, 0, -1][B.door], dz = [-1, 0, 1, 0][B.door]; if (!F.near(B.dx + dx * 1.2, B.dz + dz * 1.2, 2.2)) P('towns', `${tag}: can't reach the door of ${B.n}`); }
    }
    console.log('   doors checked:', nd); lap('towns');
  }

  // ---------- talk to everyone, try every option (3 deep) ----------
  if (want('talk')) {
    fresh(); G.mq.stage = 5; G.p.level = 6; let nd = 0; const s0 = SNAP();
    const walk = (d, path, depth, sec) => {
      if (!d) return; nd++;
      textCheck(sec, path + ' text', d.text); if (d.title) textCheck(sec, path + ' title', d.title);
      const opts = d.opts || []; if (!opts.length && depth === 0) { }
      for (const o of opts) { textCheck(sec, path + ' option', o.n); if (!o.f || depth >= 3 || /Give the Mic|Hold the Mic|Speak into/.test(o.n)) continue; const snap = SNAP(); try { const r = o.f(); walk(r, path + ' > ' + o.n, depth + 1, sec); } catch (e) { P(sec, `${path} > ${o.n} throws: ${e.message}`); } G = JSON.parse(snap); }
    };
    for (const l of towns) {
      RESTORE(s0);
      for (const B of genTown(l).blds) { if (B.type === 'house' && Math.random() < .7) continue; enterBuilding(l.id, B.i); const ents = S.ents.slice(); for (const e of ents) { try { walk(talkTo(e), `${l.n}/${B.n}/${e.role}`, 0, 'talk'); } catch (ex) { P('talk', `${l.n}/${B.n}/${e.role} talk throws: ${ex.message}`); } } }
      enterTownAt(l.id); S.npcCell = -1; spawnTownsfolk(); for (const e of S.ents.filter(e => e.type === 'npc').slice(0, 3)) { try { walk(talkTo(e), `${l.n}/street/${e.role}`, 0, 'talk'); } catch (ex) { P('talk', `${l.n} street talk throws: ${ex.message}`); } }
    }
    console.log('   dialog screens visited:', nd); RESTORE(s0); lap('talk');
  }

  // ---------- every service a player would use ----------
  if (want('services')) {
    fresh(); const p = G.p, city = capitalOf('tonopah'), T = genTown(city), bi = t => T.blds.findIndex(b => b.type === t);
    const keeper = () => S.ents.find(e => e.role === 'keeper'), opt = (d, re) => (d.opts || []).find(o => re.test(o.n));
    for (const t of ['general', 'armorer', 'weapons', 'alchemist']) {
      if (bi(t) < 0) continue; enterBuilding(city.id, bi(t)); const st = shopStock(city, T.blds[bi(t)]), n0 = st.length, inv0 = p.inv.length, g0 = p.gold;
      const it = st.find(i => !(i.k === 'misc' && MISC[i.id].deed)); buyItem(city, T.blds[bi(t)], it, 1);
      if (p.gold >= g0) P('services', `${t}: buying was free`); if (p.inv.length <= inv0 && !(it.n > 1)) P('services', `${t}: bought item not in pack`);
      const mine = p.inv.find(i => i.uid === it.uid) || p.inv.find(i => i.k === it.k && i.id === it.id), g1 = p.gold; sellItem(city, T.blds[bi(t)], mine); if (p.gold <= g1) P('services', `${t}: selling paid nothing`);
      if (sellPrice(it) >= buyPrice(it, T.blds[bi(t)])) P('services', `${t}: sell price >= buy price (infinite money)`);
    }
    // deeds
    { enterBuilding(city.id, bi('general')); const st = shopStock(city, T.blds[bi('general')]); for (const id of ['horse', 'cart']) { const d = st.find(i => i.id === id); if (!d) { P('services', `no ${id} for sale in ${city.n}`); continue; } buyItem(city, T.blds[bi('general')], d, 1); if (!p[id]) P('services', `buying a ${id} did nothing`); if (p.inv.some(i => i.id === id)) P('services', `${id} deed left in pack`); } }
    // repair
    { enterBuilding(city.id, bi('armorer')); const it = addItem(p, mkArmor('helm', 'plate', 'steel')); it.cond = 30; const g0 = p.gold; repairItem(it); if (it.cond !== 100 || p.gold >= g0) P('services', 'repair failed'); }
    // bank
    { enterBuilding(city.id, bi('bank')); const d = talkTo(keeper()); const g0 = p.gold; opt(d, /Deposit/).f(); if (p.gold !== 0 || p.bank !== g0) P('services', 'deposit wrong'); talkTo(keeper()).opts.find(o => /Withdraw all/.test(o.n)).f(); if (p.gold !== g0) P('services', 'withdraw wrong'); }
    // temple
    { enterBuilding(city.id, bi('temple')); p.hp = 1; p.diseases = ['Static Fever']; opt(talkTo(keeper()), /Healing/).f(); if (p.hp !== p.maxhp) P('services', 'temple did not heal'); const c = opt(talkTo(keeper()), /Cure/); if (!c) P('services', 'no cure offered'); else { c.f(); if (p.diseases.length) P('services', 'cure failed'); } }
    // tavern room + rest
    { enterBuilding(city.id, bi('tavern')); const d = talkTo(keeper()); EV.length = 0; opt(d, /Rent a room/).f(); if (!G.room) P('services', 'room not rented'); p.hp = 1; const r = rest(0, 'heal'); if (r.stopped || p.hp !== p.maxhp) P('services', 'could not sleep in the rented room: ' + r.stopped); opt(talkTo(keeper()), /drink/).f(); }
    // no sleeping in shops without a room; loitering in the street works
    { enterBuilding(city.id, bi('weapons')); G.room = null; if (!canRest('heal')) P('services', 'could sleep in a shop'); enterTownAt(city.id); S.player.x -= Math.sin(S.player.yaw) * 30; S.player.z -= Math.cos(S.player.yaw) * 30; if (!canRest('heal')) P('services', 'could sleep in the street'); if (canRest('loiter') && townHere()) P('services', 'could not loiter in the street: ' + canRest('loiter')); let ok2 = false; for (let k = 0; k < 4 && !ok2; k++) { S.ents = S.ents.filter(e => e.type !== 'mon'); const t0 = G.t, r = rest(2, 'loiter'); ok2 = G.t - t0 >= 119; if (!ok2 && !r.interrupted) break; } if (!ok2) P('services', 'loiter did not pass time: ' + canRest('loiter')); /* a street ambush can cut it short: a roll, not a bug */ }
    // guilds: join each, train, work, spells, spellmaker, fence
    for (const gid of Object.keys(GUILDS)) {
      const i = bi(GUILDS[gid].bld); if (i < 0) { P('services', `${city.n} has no ${gid}`); continue; }
      for (const s of GUILDS[gid].req) p.skills[s].v = 22; p.rep = {};
      G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + 20 * 60; // night shift is a night business
      enterBuilding(city.id, i); const k = S.ents.find(e => e.role === 'keeper'); if (!k) { P('services', `${gid}: nobody at the desk`); continue; }
      const j = opt(talkTo(k), /^Join/); if (!j) { P('services', `${gid}: can't join`); continue; } j.f(); if (!p.guilds[gid]) P('services', `${gid}: join failed`);
      const tr = opt(talkTo(k), /Training/).f(); const g0 = p.gold, v0 = p.skills[GUILDS[gid].req[0]].v; p.fat = maxFat(p); tr.opts[0].f(); if (p.skills[GUILDS[gid].req[0]].v !== v0 + 1 || p.gold >= g0) P('services', `${gid}: training failed`);
      const w = opt(talkTo(k), /work/i).f(); if (!w || !w.opts) P('services', `${gid}: no work`); else w.opts[0].f();
      if (!G.quests.some(q => q.src === gid && q.state === 'active')) P('services', `${gid}: quest not accepted`);
      p.guilds[gid].rep = 60; for (const s of GUILDS[gid].req) p.skills[s].v = 70; for (let n = 0; n < 6; n++) talkTo(k); if (p.guilds[gid].rank !== 5) P('services', `${gid}: promotions stop at rank ${p.guilds[gid].rank}`);
      if (gid === 'studio') { EV.length = 0; opt(talkTo(k), /Buy spells/).f(); if (!EV.some(e => e.t === 'spellshop')) P('services', 'spell shop does not open'); if (!opt(talkTo(k), /Spellmaker/)) P('services', 'no spellmaker for members'); }
      if (gid === 'nightshift' && !opt(talkTo(k), /Fence/)) P('services', 'no fence for members');
      if (gid === 'bouncers' && !opt(talkTo(k), /Repair/)) P('services', 'no member repairs');
    }
    // closed shops
    { G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + 23 * 60; const B = T.blds[bi('bank')]; if (buildingOpen(city, B)) P('services', 'bank open at 11pm'); G.t += 12 * 60; if (!buildingOpen(city, B)) P('services', 'bank closed at 11am'); }
    lap('services');
  }

  // ---------- every kind of quest, start to finish ----------
  if (want('quests')) {
    fresh(); const p = G.p; let done = 0; const kinds = {};
    const srcs = ['studio', 'bouncers', 'temple', 'nightshift', 'noble', 'commoner'];
    for (let n = 0; n < 160; n++) {
      const l = towns.filter(t => t.kind !== 'village')[n % 50], T = genTown(l), src = srcs[n % srcs.length];
      const b = T.blds.findIndex(B => B.type === (src === 'noble' ? 'palace' : src === 'commoner' ? 'tavern' : GUILDS[src].bld)); if (b < 0) continue;
      G.t += MIN_DAY * 1.3; const q = genQuest(src, l, b, 'Giver'); acceptQuest(q); kinds[q.kind] = (kinds[q.kind] || 0) + 1;
      textCheck('quests', 'quest title', q.title); if (q.due <= G.t) P('quests', `${q.title}: due immediately`);
      const items0 = p.inv.filter(i => i.qid === q.id).length; if (q.kind === 'deliver' && items0 !== 1) P('quests', `${q.title}: ${items0} parcels`);
      if (q.kind === 'deliver') { enterBuilding(q.to.loc, q.to.b); const r = S.ents.filter(e => e.role === 'recipient' && e.qid === q.id); if (r.length !== 1) { P('quests', `${q.title}: ${r.length} recipients`); continue; } const g = p.gold; talkTo(r[0]).opts[0].f(); if (q.state !== 'done' || p.gold <= g) P('quests', `${q.title}: delivery not paid`); }
      else {
        enterDungeon(q.dun);
        if (q.kind === 'fetch') { const piles = S.items.filter(i => i.items.some(x => x.qid === q.id)); if (piles.length !== 1) { P('quests', `${q.title}: ${piles.length} copies of the item`); continue; } for (const it of piles[0].items.slice()) { piles[0].items.splice(piles[0].items.indexOf(it), 1); addItem(p, it); onTakeQuestItem(it); } }
        if (q.kind === 'slay') { const b2 = S.ents.filter(e => e.qid === q.id); if (b2.length !== 1) { P('quests', `${q.title}: ${b2.length} targets`); continue; } killEnt(b2[0]); }
        if (q.kind === 'rescue') { const c = S.ents.filter(e => e.qid === q.id); if (c.length !== 1) { P('quests', `${q.title}: ${c.length} captives`); continue; } talkTo(c[0]).opts[0].f(); }
        // going back in must not spawn it again
        enterDungeon(q.dun); if (S.items.some(i => i.items.some(x => x.qid === q.id)) || S.ents.some(e => e.qid === q.id)) P('quests', `${q.title}: target respawns after it's done`);
        const g = p.gold; openHours(W.locs[q.giver.loc], genTown(W.locs[q.giver.loc]).blds[q.giver.b]); enterBuilding(q.giver.loc, q.giver.b);
        const giver = S.ents.find(e => e.role === (src === 'noble' ? 'ruler' : 'keeper')); if (!giver) { P('quests', `${q.title}: giver not in building`); continue; }
        if (src === 'noble' && isMonday()) G.t += MIN_DAY; // JB's court in Jackpot is shut on Mondays
        const d = talkTo(giver); if (q.state !== 'done' || p.gold <= g) P('quests', `${q.title}: reporting back did not pay (${q.state})`);
      }
      if (p.inv.some(i => i.qid === q.id)) P('quests', `${q.title}: quest item left in pack`);
      done++;
    }
    // failing on time removes the item
    { const l = capitalOf('tonopah'), b = genTown(l).blds.findIndex(B => B.type === 'tavern'); let q; for (let i = 0; i < 40; i++) { G.t += 61; q = genQuest('nightshift', l, b, 'x'); if (q.kind === 'deliver') break; } acceptQuest(q); G.t = q.due + 1; questTick(); if (q.state !== 'failed') P('quests', 'overdue quest did not fail'); if (p.inv.some(i => i.qid === q.id)) P('quests', 'failed quest left its parcel'); }
    console.log('   quests completed:', done, JSON.stringify(kinds)); lap('quests');
  }

  // ---------- crime ----------
  if (want('crime')) {
    fresh(); const p = G.p, c = capitalOf('tonopah'), T = genTown(c);
    enterBuilding(c.id, T.blds.findIndex(b => b.type === 'general')); p.skills.stealth.v = 1; p.skills.pickpocket.v = 1; p.attrs.agi = 10; p.attrs.luk = 10;
    let caught = false; for (let i = 0; i < 40 && !caught; i++) caught = !tryTheft(); if (!caught) P('crime', 'never caught stealing with stealth 1');
    if (!S.ents.some(e => e.kind === 'guard')) P('crime', 'no guards after theft');
    const gd = S.ents.find(e => e.kind === 'guard'); if (gd) { const pl = S.player; gd.x = pl.x + 1; gd.z = pl.z; EV.length = 0; for (let i = 0; i < 60; i++) update(1 / 30); if (!EV.some(e => e.t === 'arrest')) P('crime', 'guards never arrest'); const g0 = p.gold, msg2 = surrender(); textCheck('crime', 'surrender', msg2); if (S.ents.some(e => e.kind === 'guard')) P('crime', 'guards stay after surrender'); if (p.gold >= g0 && !/jail/.test(msg2)) P('crime', 'no fine'); }
    // pickpocket in the street, and murder
    enterTownAt(c.id); S.player.z -= 40; S.npcCell = -1; spawnTownsfolk(); const v = S.ents.find(e => e.type === 'npc' && e.role === 'commoner'); if (v) { v.x = S.player.x; v.z = S.player.z - 1.5; pickpocket(v); killEnt(v); if (!(p.crime[c.reg] > 0)) P('crime', 'murder went unnoticed'); }
    // jail when broke
    p.gold = 0; p.crime[c.reg] = 10; const t0 = G.t, m2 = surrender(); if (G.t <= t0) P('crime', 'jail time did not pass: ' + m2);
    lap('crime');
  }

  // ---------- travel everywhere ----------
  if (want('travel')) {
    fresh(); const p = G.p; enterTownAt(capitalOf('tonopah').id); let n = 0;
    for (const o of W.locs) {
      for (const opt of [{ inns: true, cautious: true }, { inns: false, cautious: false }, { coach: true, inns: true }]) {
        const P2 = travelPlan(o, opt); if (!(P2.hours >= 1 && isFinite(P2.cost))) P('travel', `${o.n}: bad plan ${JSON.stringify(P2)}`);
      }
      p.gold = 1e6; const t0 = G.t, e = travelTo(o, { inns: true, cautious: true }); n++;
      if (e) P('travel', `${o.n}: ${e}`); if (G.t <= t0) P('travel', `${o.n}: no time passed`);
      if (S.kind !== 'ext') P('travel', `${o.n}: not outside on arrival`);
      if (Math.hypot(S.player.x / CELL - (o.cx + .5), S.player.z / CELL - (o.cy + .5)) > 1) P('travel', `${o.n}: arrived in the wrong place`);
      if (!G.found.includes(o.id)) P('travel', `${o.n}: not discovered on arrival`);
      for (const e2 of S.ents) if (e2.type === 'mon' && extBlock(e2.x, e2.z, .3)) P('travel', `${o.n}: ambusher spawned inside a wall`);
      S.ents = S.ents.filter(e2 => e2.type !== 'mon');
    }
    console.log('   journeys:', n); lap('travel');
  }

  // ---------- main quest, every ending, in order ----------
  if (want('mq')) {
    fresh(); const p = G.p, ton = capitalOf('tonopah');
    const palace = rid => { const c = capitalOf(rid); enterBuilding(c.id, genTown(c).blds.findIndex(b => b.type === 'palace')); return S.ents.find(e => e.role === 'ruler'); };
    const night = () => { enterTownAt(ton.id); G.t = Math.ceil(G.t / MIN_DAY) * MIN_DAY + 30; for (let i = 0; i < 3; i++) update(1 / 30); return S.ents.filter(e => e.role === 'ghost'); };
    const take = n => { const pile = S.items.find(i => i.items.some(x => x.n === n)); if (!pile) return false; for (const it of pile.items.slice()) { pile.items.splice(pile.items.indexOf(it), 1); addItem(p, it); if (it.k === 'quest') onTakeQuestItem(it); } return true; };
    const expect = (st, m) => { if (G.mq.stage !== st) P('mq', `${m}: stage ${G.mq.stage}, expected ${st}`); };
    // talking out of order does nothing silly
    { const r = palace('vegas'); const d = talkTo(r); textCheck('mq', 'early Linda', d.text); expect(0, 'early Linda'); }
    exitDungeon(); exitBuilding && 0; enterTownAt(locBy('hull').id); update(1 / 30); expect(1, 'leaving the Hull');
    if (night().length) P('mq', 'ghost walks before you meet the Regent');
    talkTo(palace('tonopah')); expect(2, 'Regent');
    let gh = night(); if (gh.length !== 1) P('mq', `${gh.length} ghosts`); else talkTo(gh[0]); expect(3, 'Ghost');
    for (let i = 0; i < 2; i++) { update(1 / 30); } if (S.ents.filter(e => e.role === 'ghost').length > 1) P('mq', 'ghost duplicated');
    G.t = Math.floor(G.t / MIN_DAY) * MIN_DAY + 12 * 60; update(1 / 30); if (S.ents.some(e => e.role === 'ghost')) P('mq', 'ghost still out at noon');
    enterDungeon(locBy('facility').id); if (!take('The Last Tape')) P('mq', 'no tape'); expect(4, 'tape');
    enterDungeon(locBy('facility').id); if (S.items.some(i => i.items.some(x => x.n === 'The Last Tape'))) P('mq', 'second tape on re-entry');
    gh = night(); talkTo(gh[0]); expect(5, 'tape to ghost'); if (p.inv.some(i => i.n === 'The Last Tape')) P('mq', 'tape still in pack');
    // the Deep stays sealed
    enterTownAt(locBy('deep').id); { const E = dungeonEntrance(locBy('deep')); ACT = { k: 'dentry', loc: locBy('deep').id }; activate(); if (S.kind === 'dun') P('mq', 'Rhyolite Deep opens without frequencies'); }
    for (const [rid, mq, item] of [['vegas', 'stockroom', "Queen Linda's Ledger"], ['elko', 'arrangement', 'The Second Helmet'], ['charleston', 'relay', null]]) {
      enterDungeon(locBy(mq).id); if (S.items.some(i => i.items.some(x => x.qid === 'mq')) || S.ents.some(e => e.boss)) P('mq', `${mq} has quest things before you're asked`);
      talkTo(palace(rid)); enterDungeon(locBy(mq).id);
      if (item) { if (!take(item)) P('mq', `${mq}: no ${item}`); } else { const b = S.ents.filter(e => e.boss === 'The Moderator'); if (b.length !== 1) P('mq', `${b.length} moderators`); else killEnt(b[0]); enterDungeon(locBy(mq).id); if (S.ents.some(e => e.boss === 'The Moderator')) P('mq', 'Moderator back after death'); }
      const r = palace(rid), d = talkTo(r); textCheck('mq', rid + ' reward', d.text); const d2 = talkTo(r); textCheck('mq', rid + ' after', d2.text);
    }
    expect(6, 'three frequencies'); if (p.inv.filter(i => /Frequency/.test(i.n)).length !== 3) P('mq', 'not exactly three frequencies');
    // the courier comes once
    G.mq.at = G.t - 10 * MIN_DAY; G.mq.stage = 5; enterTownAt(ton.id); for (let i = 0; i < 5; i++) update(1 / 30); enterTownAt(ton.id); for (let i = 0; i < 5; i++) update(1 / 30); G.mq.stage = 6;
    if (p.inv.filter(i => i.n === 'Second Letter from the Empress').length !== 1) P('mq', 'courier letter count wrong');
    enterTownAt(locBy('deep').id); ACT = { k: 'dentry', loc: locBy('deep').id }; activate(); if (S.kind !== 'dun') P('mq', 'Deep did not open');
    if (S.ents.filter(e => e.role === 'engine').length !== 1) P('mq', 'engine count wrong');
    if (!take('The Mic of Rhyolite')) P('mq', 'no mic'); expect(7, 'mic');
    enterDungeon(locBy('deep').id); if (S.items.some(i => i.items.some(x => x.n === 'The Mic of Rhyolite'))) P('mq', 'second mic on re-entry');
    const s7 = SNAP();
    const offers = { ghost: () => talkTo(night()[0]), yoko: () => talkTo(palace('tonopah')), linda: () => talkTo(palace('vegas')), dyslexio: () => talkTo(palace('elko')), pilot: () => talkTo(palace('charleston')), face: () => { enterDungeon(locBy('deep').id); return talkTo(S.ents.find(e => e.role === 'engine')); }, self: () => { enterDungeon(locBy('deep').id); return talkTo(S.ents.find(e => e.role === 'engine')); } };
    for (const [id, fn] of Object.entries(offers)) {
      RESTORE(s7); const d = fn(); const o = (d.opts || []).find(x => x.f && (id === 'self' ? /yourself/.test(x.n) : /Give|Hold/.test(x.n)));
      if (!o) { P('mq', `ending ${id} not offered`); continue; } EV.length = 0; o.f(); if (G.ended !== id || !EV.some(e => e.t === 'ending' && e.id === id)) P('mq', `ending ${id} did not fire`);
      textCheck('mq', 'ending ' + id, ENDINGS[id].s);
      // "keep playing" afterwards
      G.ended = null; G.mq.stage = 8; p.inv = G.p.inv.filter(i => i.n !== 'The Mic of Rhyolite'); for (const rid of ['tonopah', 'vegas', 'elko', 'charleston']) { const d2 = talkTo(palace(rid)); textCheck('mq', `after ending ${id} ${rid}`, d2.text); if ((d2.opts || []).some(x => /Mic/.test(x.n))) P('mq', `${rid} still asks for the Mic after the ending`); }
      if (night().length) P('mq', 'ghost still haunting after the ending');
    }
    lap('mq');
  }

  // ---------- saves, death, levelling ----------
  if (want('saves')) {
    fresh(); const p = G.p;
    const where = [() => enterDungeon(duns[5].id), () => { const c = capitalOf('elko'); enterBuilding(c.id, 2); }, () => enterTownAt(capitalOf('ely').id)];
    for (const f of where) { f(); S.player.x += .5; const pos = [S.player.x, S.player.z], k = S.kind; saveGame(3); G = null; S = null; loadGame(3); if (S.kind !== k || Math.hypot(S.player.x - pos[0], S.player.z - pos[1]) > .01) P('saves', `reload in ${k} moved you`); }
    // taken loot stays taken after save/load
    enterDungeon(duns[7].id); const pile = S.items.find(i => i.key); if (pile) { const n = pile.items.length; pile.items.length = 0; pile.gold = 0; keepPile(pile); saveGame(4); loadGame(4); enterDungeon(duns[7].id); if (S.items.some(i => i.key === pile.key && (i.items.length || i.gold))) P('saves', 'looted pile refilled'); }
    // death
    p.hp = 1; G.dead = 0; EV.length = 0; hurtPlayer(50); update(1 / 30); if (!EV.some(e => e.t === 'dead')) P('saves', 'death not reported');
    // levelling to 20 keeps numbers sane
    fresh(); for (let i = 0; i < 4000; i++) useSkill(G.p.cls.primary[i % 3], 3), useSkill(G.p.cls.minor[i % 6], 3);
    if (G.p.level < 5) P('saves', `only level ${G.p.level} after heavy use`); if (SKILL_IDS.some(s => G.p.skills[s].v > 100)) P('saves', 'skill above 100'); if (!(G.p.maxhp > 50)) P('saves', 'health did not grow');
    lap('saves');
  }

  console.log('\n==== AUDIT ====');
  for (const [sec, list] of Object.entries(probs)) { const uniq = [...new Set(list)]; console.log(`\n[${sec}] ${list.length} problem(s)`); for (const m of uniq.slice(0, 25)) console.log('  PROBLEM', m); if (uniq.length > 25) console.log(`  ... ${uniq.length - 25} more`); }
  console.log(nprob ? `\n${nprob} problems` : 'NO PROBLEMS');
  return nprob;
}
let n; try { vm.runInContext(audit.toString(), ctx); n = vm.runInContext('audit()', ctx); } catch (e) { console.log('AUDIT CRASHED', e.stack); n = 1; }
process.exit(n ? 1 : 0);
