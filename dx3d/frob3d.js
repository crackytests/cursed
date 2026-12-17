'use strict';
// ================= DEUS EX NEVADA 3D: first-person crosshair frobbing & interaction =================
function findFrob(M) {
  if (P.drone || P.busy) return null;
  const cands = [], reach = 2.15;
  const cf = Math.cos(P.aim) * Math.cos(P.pitch), sf = Math.sin(P.aim) * Math.cos(P.pitch), vf = Math.sin(P.pitch);
  const ox = P.x, oy = P.y, oz = P.zHeight + P.eyeH;

  const score = (x, y, z3, maxR = reach) => {
    const dx = x - ox, dy = y - oy, d = Math.hypot(dx, dy);
    if (d > maxR) return -1;
    const dz = (z3 - oz) / TILE;
    const len = Math.hypot(dx, dy, dz) || 1;
    const dot = (dx * cf + dy * sf + dz * vf) / len;
    if (d > .55 && dot < .68) return -1;
    if (d > .9 && !clearLine(M, ox, oy, x, y, 1)) return -1;
    return dot * 4.5 - d * 0.9;
  };

  // Nearby doors
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const tx = (P.x | 0) + dx, ty = (P.y | 0) + dy, i = ty * M.w + tx;
    const d = M.doors[i];
    if (d && inMap(M, tx, ty) && !d.broken) {
      const s = score(tx + .5, ty + .5, 1.35, 2.2);
      if (s > -1) cands.push({ s, kind: 'door', d, x: tx + .5, y: ty + .5, z3: 1.35 });
    }
  }

  for (const e of M.ents) {
    if (e.gone || e.carried || (e.hidden && !e.frob)) continue;
    let x = e.x, y = e.y, z3 = 1.0, kind = null, maxR = reach;
    if (e.k === 'prop') {
      const p = PROPS[e.p]; if (!p) continue;
      if (!(p.search || p.comp || p.read || p.vend || e.frob || e.text || e.comp || e.items || p.push || e.shop)) continue;
      const cx = clamp(P.x, e.x, e.x + p.fw), cy = clamp(P.y, e.y, e.y + p.fh);
      x = Math.hypot(cx - P.x, cy - P.y) < 1.3 ? cx : e.x + p.fw / 2;
      y = Math.hypot(cx - P.x, cy - P.y) < 1.3 ? cy : e.y + p.fh / 2;
      z3 = p.wall ? 1.45 : Math.min(1.6, propHeight3D(e.p) * .6);
      kind = 'prop';
      maxR = p.fw > 2 || p.fh > 2 ? 2.6 : 2.15;
    } else if (e.k === 'item') {
      kind = 'item'; z3 = 0.35; maxR = 2.0;
    } else if (e.k === 'npc') {
      if (!(e.conv || e.down || e.dead || e.med || e.repair || e.shop || e.frob || e.talk)) continue;
      if ((e.down || e.dead) && e.hidden) continue;
      kind = 'npc'; z3 = (e.down || e.dead) ? 0.3 : npcHeight3D(e) * .65; maxR = 2.5;
    } else if (e.k === 'cam' || e.k === 'turret' || e.k === 'laser') {
      if (e.dead || e.off) continue;
      kind = 'device';
      z3 = e.k === 'cam' ? 2.5 : e.k === 'turret' ? 1.0 : 1.0;
      if (e.k === 'laser') { x = (e.x + e.x2) / 2; y = (e.y + e.y2) / 2; }
      maxR = 2.4;
    } else if (e.k === 'exit' && e.frobbable) {
      kind = 'exit'; x = e.x + (e.w || 1) / 2; y = e.y + (e.h || 1) / 2; z3 = 1.2; maxR = 2.3;
    } else if (e.k === 'use') {
      kind = 'use'; x = e.x + .5; y = e.y + .5; z3 = 1.1; maxR = 2.2;
    }
    if (!kind) continue;
    const s = score(x, y, z3, maxR);
    if (s > -1) cands.push({ s, kind, e, x, y, z3 });
  }
  if (!cands.length) return null;
  cands.sort((a, b) => b.s - a.s);
  const f = cands[0];
  f.label = frobLabel(M, f);
  return f;
}

function frobLabel(M, f) {
  const held = P.held && ITEMS[P.held.id].tool;
  if (f.kind === 'door') {
    const d = f.d; if (d.broken) return null;
    if (d.open) return ['CLOSE', d.name];
    if (d.lock && !d.unlocked) {
      if (P.keys[d.key]) return ['UNLOCK', d.name + ' (KEY)'];
      if (d.code) return ['USE KEYPAD', d.name];
      if (held === 'pick' && d.pick !== 0) return ['PICK LOCK', d.name + ' ' + Math.round(d.str * 100) + '%'];
      return ['LOCKED', d.name + (d.pick === 0 ? " (CAN'T PICK)" : ' ' + Math.round(d.str * 100) + '%')];
    }
    return ['OPEN', d.name];
  }
  const e = f.e;
  if (f.kind === 'item') return ['PICK UP', ITEMS[e.item] ? ITEMS[e.item].name + (e.n > 1 ? ' x' + e.n : '') : e.item];
  if (f.kind === 'npc') {
    if (e.dead || e.down) {
      if ((e.items && e.items.length) || e.keyOnBody) return ['SEARCH', (e.dead ? 'BODY: ' : 'UNCONSCIOUS: ') + (e.name || '')];
      return ['CARRY', e.name || 'BODY'];
    }
    if (e.med) return ['USE', 'MEDICAL BOT'];
    if (e.repair) return ['USE', 'REPAIR BOT'];
    return ['TALK', e.name || ''];
  }
  if (f.kind === 'device') {
    const nm = e.k === 'cam' ? 'CAMERA' : e.k === 'turret' ? 'TURRET' : 'LASER TRIPWIRE';
    return [held === 'multi' ? 'BYPASS' : 'INSPECT', nm + ' ' + Math.round((e.str || .4) * 100) + '%'];
  }
  if (f.kind === 'exit') return [e.verb || 'GO', e.label || 'EXIT'];
  if (f.kind === 'use') return [e.verb || 'USE', e.label || ''];
  const p = PROPS[e.p];
  if (e.frob && e.label) return [e.verb || 'USE', e.label];
  if (e.comp || (p.comp && !e.text)) return ['USE', e.label || (e.p === 'atm' ? 'ATM' : e.p === 'seccomp' ? 'SECURITY TERMINAL' : 'COMPUTER')];
  if (e.shop) return ['SHOP', e.label || 'VENDOR'];
  if (p.vend && !e.items && !e.text) return ['BUY', 'PROP COLA (P$3)'];
  if (e.text || p.read) return ['READ', e.label || (e.p === 'bookshelf' ? 'BOOKS' : 'SIGN')];
  if (p.search || e.search || (e.items && e.items.length && !e.searched && !p.breakable)) {
    if (e.locked && !e.unlocked) return [held === 'pick' ? 'PICK LOCK' : 'LOCKED', e.label || e.p.toUpperCase()];
    return [e.searched ? 'SEARCHED' : 'SEARCH', e.label || e.p.toUpperCase()];
  }
  if (p.push) return ['PUSH', e.p === 'mcrate' ? 'METAL CRATE' : 'CRATE'];
  return ['USE', e.label || e.p];
}

async function frob(M, f) {
  if (!f || !f.label) return;
  P.reachT = 12; P.reachA = Math.atan2(f.y - P.y, f.x - P.x);
  const held = P.held && ITEMS[P.held.id].tool;
  if (f.kind === 'door') {
    const d = f.d;
    if (d.open) { closeDoor(M, d); return; }
    if (d.lock && !d.unlocked) {
      if (P.keys[d.key]) { d.unlocked = 1; msg('Unlocked with ' + (KEYNAMES[d.key] || 'the key') + '.'); sfx('unlock'); openDoor(M, d, P); return; }
      if (d.code) { keypadUI({ code: d.code, door: d.id }); return; }
      if (held === 'pick' && d.pick !== 0) { useTools(M, d, 'pick', () => { d.unlocked = 1; openDoor(M, d, P); msg('Lock picked.'); }); return; }
      sfx('locked');
      msg(d.code ? 'Locked. There must be a keypad.' : d.pick === 0 ? (d.hp ? 'Locked. No keyhole. Explosives might blow it.' : 'Locked tight. Needs a key, code, or terminal.') : 'Locked. Equip lockpicks on belt to pick it, or blow it open.');
      if (!F.hint_lock) { F.hint_lock = 1; chatSay('lockpicks are on your belt carl', 1); }
      return;
    }
    if (d.onOpen && d.onOpen(M, d) === false) return;
    openDoor(M, d, P);
    return;
  }
  const e = f.e;
  if (f.kind === 'item') {
    if (giveItem(e.item, e.n || 1)) { removeEnt(M, e); sfx('pickup'); if (e.onTake) e.onTake(M, e); }
    return;
  }
  if (f.kind === 'npc') {
    if (e.dead || e.down) {
      if ((e.items && e.items.length) || e.keyOnBody) { lootBody(e); return; }
      pickBody(M, e); return;
    }
    if (e.med) { await medbotUI(e); return; }
    if (e.repair) { await repairUI(e); return; }
    if (e.frob) { await e.frob(M, e); return; }
    if (hostileTo(e, P) && !(e.invuln && e.conv) && !e.talkHostile) { bark(M, e, 'spot', 1); return; }
    if (e.shop && !e.conv) { await shopUI(e.shop, e); return; }
    if (e.conv) { await startConv(e.conv, e); return; }
    if (e.talk) {
      const lines = typeof e.talk === 'function' ? e.talk(M, e) : e.talk;
      const arr = [].concat(lines);
      e.talkI = ((e.talkI || 0) + 1) % arr.length;
      M.fx.push({ txt: arr[e.talkI], x: e.x, y: e.y, t: 180, t0: 180, c: WHITE, wrap: 1 });
      logConv((e.name || '') + ': ' + arr[e.talkI]);
      e.face = angTo(e, P);
      return;
    }
    return;
  }
  if (f.kind === 'device') {
    if (held !== 'multi') { msg('Equip a multitool to bypass it.'); return; }
    useTools(M, e, 'multi', () => { e.off = 1; e.bypassed = 1; msg((e.k === 'cam' ? 'Camera' : e.k === 'turret' ? 'Turret' : 'Laser') + ' disabled.'); sfx('powerdown'); });
    return;
  }
  if (f.kind === 'exit') {
    if (e.when && !e.when()) { msg(e.no || 'Not now.'); return; }
    if (e.to === M.id) {
      const sp = M.ents.find(s => s.k === 'spawn' && s.id === e.at);
      if (sp) { P.x = sp.x + .5; P.y = sp.y + .5; M.visDirty = 1; }
      return;
    }
    gotoMap(e.to, e.at);
    return;
  }
  if (f.kind === 'use') { await e.fn(M, e); return; }
  const p = PROPS[e.p];
  if (e.frob) { await e.frob(M, e); return; }
  if (e.comp || (p.comp && !e.text)) { await computerUI(e); return; }
  if (e.shop) { await shopUI(e.shop, e); return; }
  if (p.vend && !e.items && !e.text) {
    if (P.cred < 3) { msg('Not enough credits.'); sfx('locked'); return; }
    P.cred -= 3; giveItem('soda'); sfx('vend'); return;
  }
  if (e.text || p.read) { await readText(e.text || (e.p === 'bookshelf' ? 'books' : 'nothing'), e); return; }
  if (p.search || e.search || (e.items && e.items.length && !e.searched && !p.breakable)) {
    if (e.locked && !e.unlocked) {
      if (held === 'pick') useTools(M, e, 'pick', () => { e.unlocked = 1; msg('Opened.'); });
      else { msg('Locked. Equip lockpicks to open.'); sfx('locked'); }
      return;
    }
    if (e.searched) { msg('Nothing else.'); return; }
    e.searched = 1; const items = e.items || rollCrate(e); let got = 0;
    for (const [id, n] of items) {
      if (giveItem(id, n || 1)) got++;
      else spawnEnt(M, { k: 'item', item: id, n, x: P.x, y: P.y });
    }
    if (!got) msg(pick(['Nothing useful.', 'Empty.', 'Receipts. Old ones.', 'A bent paperclip and a bad feeling.']));
    else sfx('pickup');
    if (e.onSearch) e.onSearch(M, e);
    return;
  }
  if (p.push) {
    const heavy = p.heavy && !(P.augOn.muscle || P.augOn.strength);
    if (heavy) { msg('Too heavy. (Microfibral Muscle could move it.)'); return; }
    const dx = Math.abs(Math.cos(P.aim)) >= Math.abs(Math.sin(P.aim)) ? Math.sign(Math.cos(P.aim)) : 0;
    const dy = dx ? 0 : Math.sign(Math.sin(P.aim));
    const nx = e.x + dx, ny = e.y + dy;
    if (canWalk(M, nx, ny, {}) && !(Math.floor(P.x) === nx && Math.floor(P.y) === ny)) {
      e.x = nx; e.y = ny; rebuildBlock(M); sfx('push');
    } else msg("It won't move that way.");
  }
}

function lootBody(e) {
  const names = [];
  if (e.keyOnBody) { giveKey(e.keyOnBody[0], e.keyOnBody[1]); e.keyOnBody = null; }
  for (const [id, n] of e.items || []) {
    if (giveItem(id, n || 1, true)) names.push(ITEMS[id].name + (n > 1 ? ' x' + n : ''));
  }
  e.items = []; sfx('pickup');
  msg(names.length ? 'Found: ' + names.join(', ') : 'Nothing.');
}

function useTools(M, target, kind, done) {
  const id = kind === 'pick' ? 'lockpick' : 'multitool';
  const skill = kind === 'pick' ? 'lockpicking' : 'electronics';
  const per = [.1, .25, .4, .75][sk(skill)];
  if (target.str === undefined) target.str = .4;
  P.busy = {
    t: 0, kind, target, x: P.x, y: P.y,
    onTick: () => {
      const it = invFind(id);
      if (!it) { msg('Out of ' + ITEMS[id].name + 's.'); P.busy = null; return; }
      removeItem(it);
      target.str = Math.max(0, target.str - per);
      sfx('pick'); makeNoise(M, P.x, P.y, 2, 'tool', P);
      if (target.str <= 0) { P.busy = null; done(); sfx('unlock'); if (!F.xp_tool) F.xp_tool = 1; }
    },
  };
}

function updateBusy(M) {
  const b = P.busy; if (!b) return;
  if (Math.hypot(P.x - b.x, P.y - b.y) > .35 || P.hurtT > 8) { P.busy = null; msg('Interrupted.'); return; }
  b.t += DT;
  if (b.t >= 1) { b.t = 0; b.onTick(); }
}

const KEYNAMES = {};
function giveKey(id, name) { P.keys[id] = 1; KEYNAMES[id] = name; msg('NANOKEY: ' + name); sfx('get'); }
