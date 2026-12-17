'use strict';
// ===== DEAD AIR: rules + state. Character, skills, items, time, travel, quests, crime, saves. No DOM =====
let G = null;            // the saved game
let S = null;            // the current scene (not saved; rebuilt from G.where)
const LOG = [];          // messages for the HUD; ui.js drains
const EV = [];           // one-shot events for ui/render/audio: {t:'popup'|'sfx'|'scene'|'hurt'|...}
function msg(s) { LOG.push({ s, t: Date.now() }); }
function ev(o) { EV.push(o); }
const OPTS_DEFAULT = { haze: 1, mouselook: 1, invert: 0, sens: 1, retro: 0, palette: 0, clickAttack: 1, crosshair: 1, headbob: 1, smallDungeons: 0, questMarkers: 1, travelSearch: 1,
  stack: 1, loiter: 1, modernTalk: 1, distant: 1, tooltips: 1, hotbar: 1, autosave: 1, fov: 65, music: 1, sfx: 1, instantRepair: 0 };
let OPTS = { ...OPTS_DEFAULT };
try { OPTS = { ...OPTS_DEFAULT, ...JSON.parse(globalThis.localStorage?.getItem('deadair_opts') || '{}') }; } catch { }
function saveOpts() { try { localStorage.setItem('deadair_opts', JSON.stringify(OPTS)); } catch { } }

// ---------- time ----------
// G.t = game minutes since 1 Firstcast 1996, 00:00
const MIN_DAY = 1440;
function clock(t = G.t) {
  const day = Math.floor(t / MIN_DAY), m = Math.floor(t % MIN_DAY);
  return { day, hour: m / 60, h: Math.floor(m / 60), mm: m % 60, mon: Math.floor(day / 30) % 12, dom: day % 30 + 1, year: 1996 + Math.floor(day / 360), wd: (day + 1) % 7 };
}
function dateStr(t) { const c = clock(t); return `${WEEKDAYS[c.wd]}, ${c.dom}${['th', 'st', 'nd', 'rd'][c.dom % 10 > 3 || (c.dom > 10 && c.dom < 14) ? 0 : c.dom % 10]} of ${MONTHS[c.mon]}, ${c.year}`; }
function timeStr(t) { const c = clock(t); return String(c.h).padStart(2, '0') + ':' + String(c.mm).padStart(2, '0'); }
const isNight = () => { const h = clock().hour; return h < 6 || h >= 20; };
const isMonday = () => !!G && clock().wd === 1;

// ---------- character ----------
const R_ = id => RACES.find(r => r.id === id), C_ = p => p.cls;
function has(p, id) { return R_(p.race).sp.includes(id) || p.cls.adv.includes(id) || p.cls.dis.includes(id); }
function attr(p, a) {
  let v = p.attrs[a] + (p.fx.fortify && a === 'str' ? p.fx.fortify.mag : 0);
  for (const it of equipped(p)) if (it.ench && ENCH(it).a === a) v += ENCH(it).mag;
  if (has(p, 'mondays') && isMonday()) v -= 10;
  return clamp(v, 1, 100);
}
const ENCH = it => ENCHANTS.find(e => e.id === it.ench);
function skill(p, s) { return p.skills[s].v; }
function maxMp(p) { return Math.round(attr(p, 'int') * (p.cls.mp + (p.cls.adv.includes('magery75') ? .75 : 0) + (has(p, 'magery50') ? .5 : 0))); }
function maxFat(p) { return attr(p, 'str') + attr(p, 'end'); }
function encumbrance(p) { return p.inv.reduce((s, it) => s + itemWeight(it), 0) + p.gold / 400; }
const carryMax = p => attr(p, 'str') * 1.6 + 20;
function advMult(c) { // custom class difficulty: more perks, slower skills
  const pts = c.adv.reduce((s, id) => s + ADVANTAGES.find(a => a.id === id).c, 0) - c.dis.reduce((s, id) => s + DISADVANTAGES.find(a => a.id === id).c, 0);
  return clamp(1 + pts / 30 + (c.hp - 10) / 40, .4, 3);
}
function newCharacter({ name, race, cls, attrs, bonusSkills }) {
  const R = R_(race), p = { name, race, cls: { ...cls, adv: cls.adv || [], dis: cls.dis || [] }, attrs: { ...attrs }, skills: {}, level: 1, prog: 0, hp: 0, maxhp: 0, fat: 0, mp: 0,
    gold: 140, bank: 0, inv: [], eq: {}, spells: [], hot: [], fx: {}, rep: {}, guilds: {}, crime: {}, diseases: [], horse: 0, cart: 0, mark: null, kills: 0, sheathed: true };
  for (const a in R.attr) p.attrs[a] = clamp(p.attrs[a] + R.attr[a], 10, 100);
  for (const s of SKILL_IDS) {
    const role = cls.primary.includes(s) ? 1 : cls.major.includes(s) ? 2 : cls.minor.includes(s) ? 3 : 0;
    let v = role === 1 ? 20 + (hash32(name + s) % 6) : role === 2 ? 14 + (hash32(name + s) % 5) : role === 3 ? 8 + (hash32(name + s) % 5) : 3 + (hash32(name + s) % 4);
    v += (R.skill[s] || 0) + ((bonusSkills || {})[s] || 0);
    p.skills[s] = { v: clamp(v, 1, 100), xp: 0, role };
  }
  p.maxhp = 25 + cls.hp + Math.floor((attrs.end - 50) / 10); p.hp = p.maxhp; p.fat = maxFat(p); p.mp = maxMp(p);
  return p;
}
// use-based advancement: every use adds tally; enough tally raises the skill; primary/major/minor raises count toward level
function useSkill(s, amt = 1) {
  const p = G.p, sk = p.skills[s]; if (!sk || sk.v >= 100) return;
  sk.xp += amt;
  const need = Math.ceil((4 + sk.v / 3) * advMult(p.cls) * (sk.role === 1 ? .8 : sk.role === 2 ? 1 : sk.role === 3 ? 1.25 : 1.6) * (1.3 - attr(p, SKILLS[s][1]) / 200));
  if (sk.xp >= need) {
    sk.xp = 0; sk.v++; msg(`Your ${SKILLS[s][0]} skill has increased to ${sk.v}.`); ev({ t: 'sfx', s: 'skill' });
    if (sk.role) { p.prog++; if (p.prog >= 15) levelUp(); }
  }
}
function levelUp() {
  const p = G.p; p.prog -= 15; p.level++;
  const gain = Math.max(2, Math.floor(p.cls.hp / 2 + (attr(p, 'end') - 50) / 10 + 1 + hash32(p.name + p.level) % Math.ceil(p.cls.hp / 2)));
  p.maxhp += gain; p.hp = p.maxhp; p.pendingPts = (p.pendingPts || 0) + 4 + (hash32('lv' + p.level + p.name) % 3);
  msg(`You are now level ${p.level}. (+${gain} health) Press C to spend attribute points.`); ev({ t: 'levelup' }); ev({ t: 'sfx', s: 'level' });
}

// ---------- items ----------
let ITEM_UID = 1;
function mkWeapon(id, mat) { return { uid: ITEM_UID++, k: 'weapon', id, mat, cond: 100 }; }
function mkArmor(id, kind, mat) { return { uid: ITEM_UID++, k: 'armor', id, kind, mat: kind === 'leather' ? 'iron' : mat, cond: 100 }; }
function mkMisc(id, n = 1) { return { uid: ITEM_UID++, k: 'misc', id, n }; }
function mkBook(id) { return { uid: ITEM_UID++, k: 'book', id }; }
function mkJewel(id, ench) { return { uid: ITEM_UID++, k: 'jewel', id, ench }; }
function mkQuest(n, qid, desc) { return { uid: ITEM_UID++, k: 'quest', n, qid, desc }; }
function mkLetter(n, text) { return { uid: ITEM_UID++, k: 'letter', n, text }; }
function itemName(it) {
  if (it.title) return it.title; // a named unique (court rewards)
  const e = it.ench ? ' ' + ENCH(it).n : '';
  if (it.k === 'weapon') return `${MAT[it.mat].n} ${WEAPONS[it.id].n}${e}`;
  if (it.k === 'armor') return (it.kind === 'leather' ? 'Leather' : `${MAT[it.mat].n} ${ARMOR_KIND[it.kind].n}`) + ' ' + ARMOR[it.id].n + e;
  if (it.k === 'misc') return MISC[it.id].n + (it.n > 1 ? ` (${it.n})` : '');
  if (it.k === 'book') return BOOKS[it.id].n;
  if (it.k === 'jewel') return `${JEWELRY[it.id].n}${e}`;
  return it.n;
}
function itemWeight(it) {
  if (it.k === 'weapon') return WEAPONS[it.id].w;
  if (it.k === 'armor') return ARMOR[it.id].w * ARMOR_KIND[it.kind].wm;
  if (it.k === 'misc') return MISC[it.id].w * (it.n || 1);
  if (it.k === 'book') return .5;
  if (it.k === 'jewel') return JEWELRY[it.id].w;
  return .1;
}
function itemValue(it) {
  let v = 1;
  if (it.k === 'weapon') v = WEAPONS[it.id].v * MAT[it.mat].v;
  else if (it.k === 'armor') v = 25 * ARMOR_KIND[it.kind].vm * (it.kind === 'leather' ? 1 : MAT[it.mat].v) * (ARMOR[it.id].w / 3);
  else if (it.k === 'misc') v = MISC[it.id].v * (it.n || 1);
  else if (it.k === 'book') v = 25;
  else if (it.k === 'jewel') v = JEWELRY[it.id].v;
  if (it.ench) v = v * 2 + 300;
  if (it.cond !== undefined) v *= .3 + .7 * it.cond / 100;
  return Math.max(1, Math.round(v));
}
function armorAC(it) { return it.kind === 'leather' ? 1 : ARMOR_KIND[it.kind].ac + MAT[it.mat].b * (it.kind === 'plate' ? 1 : .5); }
function equipped(p) { return Object.values(p.eq).map(uid => p.inv.find(i => i.uid === uid)).filter(Boolean); }
const weaponOf = p => p.inv.find(i => i.uid === p.eq.weapon);
function addItem(p, it) {
  if (it.k === 'misc' && MISC[it.id].stack && OPTS.stack) { const cur = p.inv.find(i => i.k === 'misc' && i.id === it.id); if (cur) { cur.n += it.n; return cur; } }
  p.inv.push(it); return it;
}
function removeItem(p, it, n) {
  if (n && it.n > n) { it.n -= n; return; }
  for (const s in p.eq) if (p.eq[s] === it.uid) delete p.eq[s];
  p.inv.splice(p.inv.indexOf(it), 1);
}
// the wagon, as in Daggerfall: 750 kg you don't have to carry. You can reach it outdoors or near a dungeon's way out, never inside a building
const WAGON_MAX = 750;
function wagonWeight(p) { return (p.wagon || []).reduce((s, it) => s + itemWeight(it), 0); }
function wagonHere() {
  if (!G.p.cart || !S) return false;
  if (S.kind === 'ext') return true;
  const ex = S.kind === 'dun' && S.g.things.find(t => t.kind === 'exit');
  return !!ex && Math.hypot(ex.x - S.player.x, ex.z - S.player.z) < 8;
}
function toWagon(p, it) { // whole stack; worn things and quest items stay on you
  if (it.k === 'quest') return 'You keep that on you.';
  if (Object.values(p.eq).includes(it.uid)) return 'Take it off first.';
  if (wagonWeight(p) + itemWeight(it) > WAGON_MAX) return `The wagon is full (${WAGON_MAX} kg).`;
  removeItem(p, it); const w = p.wagon ||= [];
  const cur = it.k === 'misc' && MISC[it.id].stack && w.find(i => i.k === 'misc' && i.id === it.id);
  if (cur) cur.n += it.n; else w.push(it);
  return null;
}
function fromWagon(p, it) { p.wagon.splice(p.wagon.indexOf(it), 1); addItem(p, it); }
function canEquip(p, it) {
  const c = p.cls;
  if (it.k === 'armor') { if (it.kind === 'plate' && c.dis.includes('no_plate')) return 'Your class forbids plate.'; if (it.kind === 'chain' && c.dis.includes('no_chain')) return 'Your class forbids chain.'; }
  if (it.k === 'weapon') { const sk = WEAPONS[it.id].sk; if ((sk === 'shortblade' || sk === 'longblade') && c.dis.includes('no_blades')) return 'Your class forbids blades.'; if (sk === 'blunt' && c.dis.includes('no_blunt')) return 'Your class forbids blunt weapons.'; }
  return null;
}
function equip(p, it) {
  const why = canEquip(p, it); if (why) { msg(why); return false; }
  const slot = it.k === 'weapon' ? 'weapon' : it.k === 'armor' ? ARMOR[it.id].slot : it.k === 'jewel' ? JEWELRY[it.id].slot : null; if (!slot) return false;
  if (p.eq[slot] === it.uid) { delete p.eq[slot]; return true; }
  if (slot === 'shield' && weaponOf(p) && WEAPONS[weaponOf(p).id].h2) delete p.eq.weapon;
  if (slot === 'weapon' && WEAPONS[it.id].h2) delete p.eq.shield;
  p.eq[slot] = it.uid; ev({ t: 'sfx', s: 'equip' }); return true;
}
function totalAC(p, slot) { let ac = 0; for (const it of equipped(p)) if (it.k === 'armor' && (ARMOR[it.id].slot === slot || ARMOR[it.id].slot === 'shield')) ac += armorAC(it) * (ARMOR[it.id].slot === 'shield' ? .6 : 1); return ac + (p.fx.shield ? 2 : 0); }
// random loot by level; r is an rng
function randomLoot(r, lvl, n) {
  const out = [], mats = MATERIALS.filter(m => m.lvl <= lvl + 2);
  for (let i = 0; i < n; i++) {
    const roll = r(), mat = r.pick(mats.slice(-4)).id;
    if (roll < .22) out.push(mkWeapon(r.pick(Object.keys(WEAPONS)), mat));
    else if (roll < .42) out.push(mkArmor(r.pick(Object.keys(ARMOR)), r.pick(['leather', 'chain', 'plate']), mat));
    else if (roll < .62) out.push(mkMisc(r.pick(['potion_heal', 'potion_heal', 'potion_magicka', 'potion_fat', 'potion_cure'])));
    else if (roll < .78) out.push(mkMisc(r.pick(['gem_garnet', 'gem_jade', 'gem_turq', 'gem_ruby', 'headshot', 'gold_record']), 1));
    else if (roll < .86) out.push(mkMisc('arrows', 5 + r.int(20)));
    else if (roll < .92) out.push(mkBook(r.pick(Object.keys(BOOKS))));
    else out.push(r.chance(.5) ? mkJewel(r.pick(['ring', 'amulet']), r.pick(ENCHANTS).id) : Object.assign(mkWeapon(r.pick(Object.keys(WEAPONS)), mat), { ench: r.pick(ENCHANTS).id }));
    const it = out[out.length - 1]; if (it.cond !== undefined) it.cond = 40 + r.int(61);
  }
  return out;
}
function useItem(p, it) {
  if (it.k === 'quest' && it.n === LEDGER) { ev({ t: 'ledger' }); return; }
  if (it.k === 'book') { ev({ t: 'read', title: BOOKS[it.id].n, text: BOOKS[it.id].t }); return; }
  if (it.k === 'letter') { ev({ t: 'read', title: it.n, text: it.text }); return; }
  if (it.k === 'quest') { ev({ t: 'read', title: it.n, text: it.desc || 'It is important to someone.' }); return; }
  if (it.k !== 'misc') { equip(p, it); return; }
  const M = MISC[it.id];
  if (M.deed) { msg(M.deed === 'cart' ? 'Your wagon follows you. Open the inventory outdoors or by a dungeon exit to load and unload it.' : 'Keep this deed. Travel uses it automatically.'); return; }
  if (it.id === 'torch') { p.fx.light = { t: 600 }; removeItem(p, it, 1); msg('You light a torch.'); return; }
  if (!M.use) { msg('You cannot use that.'); return; }
  if (M.use.heal) p.hp = Math.min(p.maxhp, p.hp + M.use.heal);
  if (M.use.mp) p.mp = Math.min(maxMp(p), p.mp + M.use.mp);
  if (M.use.fat) p.fat = Math.min(maxFat(p), p.fat + M.use.fat);
  if (M.use.cure) { p.diseases = []; msg('You feel the fever break.'); }
  if (M.use.smoke) { p.fx.smoke = { t: 180 }; msg('You take a long pull. The desert takes a long pull back.'); }
  if (M.use.str) p.fx.fortify = { t: 120, mag: M.use.str };
  if (M.use.invis) { p.fx.invis = { t: M.use.invis }; if (S) for (const e of S.ents) if (e.type === 'mon') e.aggro = false; }
  msg(`You use the ${MISC[it.id].n}.`); ev({ t: 'sfx', s: 'drink' }); removeItem(p, it, 1);
}

// ---------- spells ----------
function spellCost(sp, p = G.p) {
  let c = 0;
  for (const f of sp.fx) { const E = EFFECTS[f.e]; let x = E.base; if (f.mag) x += (f.mag[0] + f.mag[1]) / 2 * E.k * 1.6; if (f.dur) x += f.dur * (E.k ? .3 : .25); c += x; }
  c *= TARGETS[sp.tg].m;
  const sk = Math.max(...sp.fx.map(f => skill(p, EFFECTS[f.e].s)));
  return Math.max(3, Math.round(c * (1.35 - sk / 140)));
}
const spellGold = sp => spellCost(sp, { skills: Object.fromEntries(SKILL_IDS.map(s => [s, { v: 30 }])) }) * 12;
function resistMult(target, el) {
  if (!el) return 1;
  let m = 1;
  if (target === G.p) {
    if (has(G.p, 'resist_' + el)) m *= el === 'magic' ? .75 : .5;
    if (has(G.p, 'weak_' + el)) m *= 2;
    for (const it of equipped(G.p)) if (it.ench && ENCH(it).res === el) m *= .5;
  }
  return m;
}

// ---------- the save ----------
function newGame(p) {
  genWorld();
  G = { v: 1, p, t: 8 * 60 + 360 * MIN_DAY * 0 + 30 * MIN_DAY * 6 + 14 * MIN_DAY, where: null, quests: [], journal: [], notes: [], done: [], mq: { stage: 0, flags: {}, at: 0 }, found: [], seen: {}, uid: 0, tod: 0, buildingRep: {} };
  // starter kit
  const cls = p.cls, wsk = ['longblade', 'shortblade', 'axe', 'blunt', 'archery'].sort((a, b) => skill(p, b) - skill(p, a))[0];
  const wpn = { longblade: 'longsword', shortblade: 'shortsword', axe: 'axe', blunt: 'mace', archery: 'shortbow' }[wsk];
  equip(p, addItem(p, mkWeapon(wpn, 'iron')));
  if (wpn === 'shortbow') { addItem(p, mkMisc('arrows', 40)); addItem(p, mkWeapon('dagger', 'iron')); }
  equip(p, addItem(p, mkArmor('cuirass', 'leather', 'iron'))); equip(p, addItem(p, mkArmor('boots', 'leather', 'iron')));
  addItem(p, mkMisc('potion_heal', 2)); addItem(p, mkMisc('torch', 1)); addItem(p, mkMisc('ration', 3));
  // casters start with spells from their schools
  for (const sp of SPELLS) { const sk = EFFECTS[sp.fx[0].e].s; if (['spark', 'heal', 'light', 'open', 'frostbite'].includes(sp.id) && p.skills[sk].role && p.skills[sk].role <= 2) p.spells.push(JSON.parse(JSON.stringify(sp))); }
  if (p.cls.mp >= 1.5 && !p.spells.length) p.spells.push(JSON.parse(JSON.stringify(SPELLS[0])));
  p.hot = p.spells.slice(0, 5).map(s => s.id);
  addItem(p, mkLetter('Letter from the Empress', MQ_TEXT.letter0));
  journal(MQ_TEXT.j0);
  enterDungeon(locBy('hull').id);
  // like the old game, you come to deep inside: the way out is the first quest
  const tp = S.g.targetPos; S.player.x = tp.x; S.player.z = tp.z; S.player.y = tileFloor(S.g, tp.x, tp.z);
  S.ents = S.ents.filter(e => Math.hypot(e.x - tp.x, e.z - tp.z) > 10);
  S.items.push({ id: 'wreck', x: tp.x + 1.2, y: S.player.y, z: tp.z, items: [mkMisc('potion_heal', 1), mkMisc('arrows', 15), mkBook('book_carl')], gold: 25, corpse: 'wreck' });
  mqStart();
  if (OPTS.autosave) saveGame('auto', 'Autosave — The Hull');
}
function journal(s) { G.journal.unshift({ t: G.t, s }); }
function slotKey(n) { return 'deadair_save_' + n; }
function saveGame(n, label) {
  if (!G) return false;
  if (S) { const pl = S.player; G.pos = { x: pl.x, y: pl.y, z: pl.z, yaw: pl.yaw }; }
  G.uid = ITEM_UID; G.label = label || (G.p.name + ' — ' + placeName());
  try { localStorage.setItem(slotKey(n), JSON.stringify(G)); localStorage.setItem(slotKey(n) + '_meta', JSON.stringify({ label: G.label, date: dateStr(G.t), lvl: G.p.level, real: Date.now() })); return true; } catch (e) { msg('Save failed: ' + e.message); return false; }
}
function loadGame(n) {
  const s = localStorage.getItem(slotKey(n)); if (!s) return false;
  genWorld(); G = JSON.parse(s); ITEM_UID = G.uid || 1e5;
  if (!G.micEnding && (G.ended || G.mq.stage === 8)) {
    G.micEnding = G.ended || Object.keys(ENDINGS).find(id => G.journal.some(entry => entry.s === 'ENDING: ' + ENDINGS[id].t));
  }
  restoreScene();
  if (G.ended && ENDINGS[G.ended]) {
    if (!Array.isArray(G.epi)) G.epi = epilogue(G.ended);
    ev({ t: 'ending', id: G.ended });
  }
  return true;
}
function saveMeta(n) { try { return JSON.parse(localStorage.getItem(slotKey(n) + '_meta')); } catch { return null; } }

// ---------- scenes ----------
// G.where: {k:'ext', x,z} | {k:'int', loc, b} | {k:'dun', loc}
function placeName() {
  if (!G || !G.where) return '';
  const w = G.where;
  if (w.k === 'dun') return W.locs[w.loc].n;
  if (w.k === 'int') { const B = genTown(W.locs[w.loc]).blds[w.b]; return B.n + ', ' + W.locs[w.loc].n; }
  const k = cellOf(S ? S.player.x : w.x, S ? S.player.z : w.z), l = k >= 0 && W.locAt[k] >= 0 ? W.locs[W.locAt[k]] : null;
  return l ? l.n + ', ' + REGIONS[l.reg].n : 'Wilderness, ' + REGIONS[regionAt(S ? S.player.x : w.x, S ? S.player.z : w.z)].n;
}
function mkPlayer(x, y, z, yaw) { return { x, y, z, yaw, pitch: 0, vy: 0, ground: true, r: .35, eye: 1.6 }; }
function enterExterior(x, z, yaw = Math.PI) {
  G.where = { k: 'ext', x, z };
  S = { kind: 'ext', player: mkPlayer(x, heightAt(x, z), z, yaw), ents: [], shots: [], id: Math.random(), npcCell: -1 };
  discoverNear(x, z); ev({ t: 'scene' });
}
function gateSpot(o) { // outside the end of the street you come in by, facing in
  const cx = (o.cx + .5) * CELL, cz = (o.cy + .5) * CELL, T = genTown(o), [dx, dz] = [[0, -1], [1, 0], [0, 1], [-1, 0]][T.entry ?? 2], [gx, gz] = T.gate || [cx + dx * T.half, cz + dz * T.half], off = T.walls ? 18 : 10;
  return { x: gx + dx * off, z: gz + dz * off, yaw: Math.atan2(dx, dz) };
}
function enterTownAt(locId, gate = 'south') {
  const o = W.locs[locId]; const cx = (o.cx + .5) * CELL, cz = (o.cy + .5) * CELL;
  if (o.kind === 'dungeon') { enterExterior(cx, cz + 14, 0); discover(locId); return; }
  const G2 = gateSpot(o); enterExterior(G2.x, G2.z, G2.yaw);
  discover(locId);
}
function enterBuilding(locId, b) {
  const o = W.locs[locId], B = genTown(o).blds[b], g = genInterior(o, B);
  G.where = { k: 'int', loc: locId, b, from: { x: B.dx + Math.sin([Math.PI, Math.PI / 2, 0, -Math.PI / 2][B.door]) * 0, z: B.dz } };
  S = { kind: 'int', g, B, o, player: mkPlayer(g.start.x, 0, g.start.z, Math.PI), ents: [], shots: [], items: [], id: Math.random() };
  S.player.yaw = 0; populateTiles(S); ev({ t: 'scene' }); ev({ t: 'sfx', s: 'door' });
  msg(`You enter ${B.n}.`);
}
function exitBuilding() {
  const w = G.where, o = W.locs[w.loc], B = genTown(o).blds[w.b];
  const out = 2.2, dx = [0, 1, 0, -1][B.door], dz = [-1, 0, 1, 0][B.door];
  enterExterior(B.dx + dx * out, B.dz + dz * out, Math.atan2(-dx, -dz) + Math.PI);
  S.player.yaw = Math.atan2(dx, dz) + Math.PI;
  ev({ t: 'sfx', s: 'door' });
}
function enterDungeon(locId) {
  const o = W.locs[locId], g = genDungeon(o, OPTS.smallDungeons && !o.mq);
  G.where = { k: 'dun', loc: locId };
  S = { kind: 'dun', g, o, player: mkPlayer(g.start.x, g.hgt[Math.floor(g.start.z / g.T) * g.w + Math.floor(g.start.x / g.T)], g.start.z, 0), ents: [], shots: [], items: [], id: Math.random() };
  populateTiles(S); discover(locId); ev({ t: 'scene' }); ev({ t: 'sfx', s: 'door' });
  msg(`You enter ${o.n}.`);
  if (!G.seen['d' + locId]) { G.seen['d' + locId] = 1; journal(`Entered ${o.n} (${REGIONS[o.reg].n}).`); }
}
function exitDungeon() { const o = W.locs[G.where.loc]; enterTownAt(o.id); if (OPTS.autosave) saveGame('auto', 'Autosave — ' + o.n); }
function restoreScene() {
  const w = G.where, pos = G.pos;
  if (w.k === 'ext') enterExterior(pos ? pos.x : w.x, pos ? pos.z : w.z);
  else if (w.k === 'int') enterBuilding(w.loc, w.b);
  else enterDungeon(w.loc);
  if (pos && w.k === 'ext') { S.player.x = pos.x; S.player.z = pos.z; S.player.yaw = pos.yaw; }
  // a save inside a dungeon from before a generator change can point into rock: then you start at the entrance
  if (pos && w.k !== 'ext' && pos.x !== undefined && S.g.solid[tileAt(S.g, pos.x, pos.z)] === 0) { S.player.x = pos.x; S.player.z = pos.z; S.player.yaw = pos.yaw; S.player.y = tileFloor(S.g, pos.x, pos.z); }
}
// containers remember what was taken (no refilling chests by walking out and back in)
function keepPile(pile) { if (!pile.key) return; G.looted = G.looted || {}; G.looted[pile.key] = { items: pile.items, gold: pile.gold, lock: pile.lock || 0 }; }
function discover(id) { if (!G.found.includes(id)) { G.found.push(id); return true; } return false; }
function isKnown(o) { return o.kind === 'city' || o.kind === 'town' || G.found.includes(o.id); }
function discoverNear(x, z) {
  const ci = Math.floor(x / CELL), cj = Math.floor(z / CELL);
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const k = cellIdx(ci + a, cj + b); if (k >= 0 && W.locAt[k] >= 0 && discover(W.locAt[k])) msg(`You have discovered ${W.locs[W.locAt[k]].n}.`); }
}

// ---------- actors ----------
function spawnMonster(kind, x, y, z, extra = {}) {
  const M = MONSTERS[kind], r = makeRng(hash32(kind + x + z + G.t));
  const lvlScale = 1 + Math.max(0, G.p.level - M.lvl) * .06;
  const hp = Math.round(r.irange(M.hp[0], M.hp[1]) * lvlScale);
  const e = { id: 'm' + Math.random().toString(36).slice(2, 8), type: 'mon', kind, x, y, z, hp, maxhp: hp, cool: 0, state: 'idle', anim: 0, hurt: 0, para: 0, aggro: false, home: { x, z }, yaw: 0, ...extra };
  S.ents.push(e); return e;
}
function pickMonster(theme, tier, lvl) {
  const list = THEMES[theme].mon.filter(k => MONSTERS[k].lvl <= lvl + 3);
  const pool = list.length ? list : [THEMES[theme].mon[0]];
  return pool[Math.min(pool.length - 1, Math.floor(tier * pool.length))];
}
function populateTiles(S) {
  const g = S.g, r = makeRng(hash32('pop' + G.t + (S.o ? S.o.id : 0)));
  for (const t of g.things) {
    const y = tileFloor(g, t.x, t.z);
    if (t.kind === 'mon') { const m = spawnMonster(pickMonster(g.theme, t.tier, G.p.level), t.x, y, t.z), M = MONSTERS[m.kind]; if (S.kind === 'dun' && !M.und && !M.fly && r() < .35) m.asleep = true; } // some are sleeping: sneak past
    else if (t.kind === 'npc') S.ents.push({ id: t.pid ? 'P' + t.pid : 'n' + S.ents.length, pid: t.pid, type: 'npc', role: t.role, n: t.n, look: t.look, garb: t.garb, x: t.x, y, z: t.z, yaw: 0, home: { x: t.x, z: t.z }, anim: 0, hostile: false, hp: 60, maxhp: 60 });
    else if (t.kind === 'loot' || t.kind === 'chest') {
      const key = (S.kind === 'dun' ? 'd' + S.o.id : 'h' + S.o.id + ':' + S.B.i) + ':' + t.seed, kept = (G.looted || {})[key], lr = makeRng(t.seed);
      const pile = t.kind === 'loot' ? { id: 'l' + S.items.length, x: t.x, y, z: t.z, items: randomLoot(lr, G.p.level, lr.irange(1, 3)), gold: lr.chance(.6) ? lr.irange(5, 30 * G.p.level) : 0 }
        : { id: 'c' + S.items.length, x: t.x, y, z: t.z, chest: 1, lock: t.lock, owned: 1, items: randomLoot(lr, G.p.level, lr.irange(0, 2)), gold: lr.irange(0, 60) };
      pile.key = key; if (kept) { pile.items = kept.items; pile.gold = kept.gold; pile.lock = kept.lock ?? pile.lock; }
      if (t.kind === 'loot' && kept && !kept.items.length && !kept.gold) continue;
      S.items.push(pile);
    }
  }
  if (S.kind === 'dun') questPopulate(S);
  if (S.kind === 'int') questPopulateInterior(S);
  if (S.kind === 'int' && typeof lifePopulate === 'function') lifePopulate(S);
}
// tile scene floor + walls
function tileAt(g, x, z) { const tx = Math.floor(x / g.T), tz = Math.floor(z / g.T); return (tx < 0 || tz < 0 || tx >= g.w || tz >= g.h) ? -1 : tz * g.w + tx; }
function tileFloor(g, x, z) { const k = tileAt(g, x, z); return k < 0 ? 0 : g.hgt[k]; }
function doorAt(g, k) { const tx = k % g.w, ty = (k / g.w) | 0; return g.doors.find(D => D.tx === tx && D.ty === ty); }
const STEP_H = .8; // how high a ledge you can step up without jumping
function tileBlocked(g, k, fromH) {
  if (k < 0 || g.solid[k]) return true;
  const D = doorAt(g, k); if (D && !D.open) return true;
  return g.hgt[k] - fromH > STEP_H; // only climbing is limited: you can always drop off a ledge (and fall)
}
// move a circle through the world, sliding along walls. returns new {x,z}
function moveCircle(e, dx, dz) {
  const r = e.r || .35;
  if (S.kind === 'ext') {
    let nx = e.x + dx, nz = e.z + dz;
    if (!walkableCell(nx, nz)) return;
    const hit = (x, z) => extBlock(x, z, r);
    if (!hit(nx, e.z)) e.x = nx; if (!hit(e.x, nz)) e.z = nz;
    return;
  }
  const g = S.g, h0 = e === S.player ? Math.max(tileFloor(g, e.x, e.z), e.y) : tileFloor(g, e.x, e.z); // the player climbs from their feet, so a jump clears a taller ledge
  const blocked = (x, z) => { if (g.boxes) for (const b of g.boxes) if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) return true; for (const [ox, oz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r * .7, r * .7], [-r * .7, r * .7], [r * .7, -r * .7], [-r * .7, -r * .7]]) { if (tileBlocked(g, tileAt(g, x + ox, z + oz), h0)) return true; } return false; };
  if (!blocked(e.x + dx, e.z)) e.x += dx; if (!blocked(e.x, e.z + dz)) e.z += dz;
}
function extBlock(x, z, r) {
  const k = cellOf(x, z); const near = [];
  const ci = Math.floor(x / CELL), cj = Math.floor(z / CELL);
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const kk = cellIdx(ci + a, cj + b); if (kk >= 0 && W.locAt[kk] >= 0) near.push(W.locs[W.locAt[kk]]); }
  for (const o of near) {
    if (o.kind === 'dungeon') { const E = dungeonEntrance(o); if (Math.abs(x - E.x) < E.w / 2 + r && Math.abs(z - E.z) < E.d / 2 + r) return true; continue; }
    const T = genTown(o);
    if (Math.abs(x - T.cx) > T.half + 30 || Math.abs(z - T.cz) > T.half + 30) continue;
    for (const B of T.blds) if (Math.abs(x - B.x) < B.w / 2 + r && Math.abs(z - B.z) < B.d / 2 + r) return true;
    for (const p of T.props) if (Math.abs(x - p.x) < p.w / 2 + r && Math.abs(z - p.z) < p.d / 2 + r) return true;
    if (T.walls) { // walls with a gate in the middle of the sides a street leaves by (0 N, 1 E, 2 S, 3 W)
      const Wl = T.walls, H = Wl.half, gw = Wl.gw || 5, dx = x - T.cx, dz = z - T.cz, ax = Math.abs(dx), az = Math.abs(dz);
      if (Math.abs(ax - H) < 1 + r && az < H + 1 && !(Wl.gates.includes(dx > 0 ? 1 : 3) && az < gw)) return true;
      if (Math.abs(az - H) < 1 + r && ax < H + 1 && !(Wl.gates.includes(dz > 0 ? 2 : 0) && ax < gw)) return true;
    }
  }
  return false;
}
function floorAt(x, z) { if (S.kind === 'ext') { const h = heightAt(x, z); return h; } return tileFloor(S.g, x, z); }
// line of sight for tile scenes (DDA-ish sampling)
function los(ax, az, bx, bz) {
  if (S.kind === 'ext') return true;
  const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / .5), kb = tileAt(S.g, bx, bz);
  // a closed door blocks sight, except the one you are looking at (else you could never aim at a closed door to open it)
  for (let i = 1; i < n; i++) { const k = tileAt(S.g, ax + (bx - ax) * i / n, az + (bz - az) * i / n); if (k < 0 || S.g.solid[k]) return false; const D = k !== kb && doorAt(S.g, k); if (D && !D.open) return false; }
  return true;
}
