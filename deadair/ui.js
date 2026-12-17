'use strict';
// ===== DEAD AIR: windows. Title, character creation, inventory, sheet, maps, journal, spells, shops, talk, menus =====
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const UI = {
  cur: null, fns: {}, n: 0, modeIcons: {}, stack: [], seenTiles: null,
  open() { return !!this.cur; },
  btn(label, fn, cls = '', title = '') { const k = 'f' + (this.n++); this.fns[k] = fn; return `<button class="${cls}" data-k="${k}"${title ? ` title="${esc(title)}"` : ''}>${label}</button>`; },
  close() {
    this.cur = null; $('#win').hidden = true; $('#win').innerHTML = ''; this.fns = {};
    // grab the mouse back only if nothing else opened in the meantime (cards -> letter used to capture it under the letter)
    if (G && !G.dead && !G.ended && OPTS.mouselook && !window.BOT) setTimeout(() => { if (!this.cur && G && !G.dead && !G.ended) document.getElementById('view').requestPointerLock?.(); }, 0);
  },
  win(name, title, body, opts = {}) {
    // handlers were registered while the body string was built (before this call), so never clear fns here
    this.cur = name; const w = $('#win'); w.hidden = false; w.className = 'win ' + (opts.cls || '');
    w.innerHTML = `<div class="panel ${opts.wide ? 'wide' : ''}"><h2>${title}${opts.noclose ? '' : this.btn('×', () => this.close(), 'x')}</h2><div class="body">${body}</div></div>`;
    if (document.pointerLockElement) document.exitPointerLock();
    if (opts.after) opts.after(w);
  },
  key(e) {
    if (e.code === 'Escape') { e.preventDefault(); if (this.cur === 'title' || this.cur === 'card' || this.cur === 'create' || this.cur === 'dead' || this.cur === 'ending' || this.cur === 'arrest') return; this.close(); return; }
    const map = { KeyI: 'inv', KeyC: 'sheet', KeyM: 'automap', KeyV: 'travel', KeyL: 'journal', KeyB: 'spells', KeyT: 'radio' };
    if (map[e.code] === this.cur && (e.target.tagName !== 'INPUT' || e.target.type === 'range')) { this.close(); return; }
    if (this.cur === 'talk' && /^Digit[1-9]$/.test(e.code)) { const b = [...document.querySelectorAll('#win .opts button')][+e.code.slice(5) - 1]; if (b) b.click(); }
  },
  onEvent(e) {
    const h = { ledger: () => this.talk(inspectLedger()), bench: () => this.bench(e.kind), coach: () => this.coach(e.loc), talk: () => { e.e.warmed = 0; this.talk(talkTo(e.e)); }, loot: () => this.loot(e.it), shop: () => this.shop(e.o, e.B, e.mode, e), read: () => this.read(e.title, e.text), dead: () => this.dead(), arrest: () => this.arrest(), ending: () => this.ending(e.id), levelup: () => { }, rest: () => this.show('rest', { inn: true }), spellshop: () => this.spellshop(), spellmaker: () => this.spellmaker(), steal: () => this.steal() }[e.t];
    if (h) h();
  },
  tick() {
    if (!S || S.kind === 'ext') return;
    const g = S.g; if (!S.seen) S.seen = new Uint8Array(g.w * g.h);
    const pl = S.player, tx = Math.floor(pl.x / g.T), ty = Math.floor(pl.z / g.T);
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const x = tx + a, y = ty + b; if (x < 0 || y < 0 || x >= g.w || y >= g.h) continue; if (Math.abs(a) + Math.abs(b) <= 4 && los(pl.x, pl.z, (x + .5) * g.T, (y + .5) * g.T)) S.seen[y * g.w + x] = 1; }
  },
  show(name, arg) {
    if (!G) return;
    if (G.dead || G.ended) return;
    ({ radio: () => this.radio(), inv: () => this.inv(), sheet: () => this.sheet(), automap: () => this.automap(), travel: () => this.travel(), journal: () => this.journal(), spells: () => this.spells(), rest: () => this.rest(arg), menu: () => this.menu(), help: () => this.help() })[name]?.();
  },
  boot() {
    for (const m of ['grab', 'talk', 'steal', 'info']) this.modeIcons[m] = modeIcon(m);
    document.getElementById('win').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b && this.fns[b.dataset.k]) { AUDIO.sfx('click'); this.fns[b.dataset.k](b, e); } });
    this.title(); return loadSprites().then(() => { if (this.cur === 'title') paintTitle($('#titleart')); });
  },

  // ---------- title ----------
  title() {
    G = null; S = null;
    const last = ['auto', 'quick', 1, 2, 3, 4, 5, 6].map(n => ({ n, m: saveMeta(n) })).filter(x => x.m).sort((a, b) => b.m.real - a.m.real)[0];
    this.win('title', '', `<canvas id="titleart" width="640" height="400"></canvas><div class="titlecard"><p class="pub">PRETEND CO. PRESENTS</p><h1>DEAD AIR</h1><p class="sub">THE CHRONICLES OF THE GREAT BASIN · CHAPTER II</p>
      <div class="menu">${last ? this.btn('Continue', () => { loadGame(last.n); this.close(); }) : ''}${this.btn('New Game', () => this.create())}${this.btn('Load', () => this.loadMenu(true))}${this.btn('Enhancements', () => this.enh(true))}${this.btn('How to play', () => this.help(true))}${this.btn('Weapon workbench', () => { location.search = '?workbench'; })}</div>
      <p class="ed">MS-DOS · 1996 · PRETEND 3D ENGINE · BASIN UNITY ENHANCEMENTS v1.0</p></div>`, { cls: 'title', noclose: true, after: () => paintTitle($('#titleart')) });
    AUDIO.music('title');
  },
  loadMenu(fromTitle) {
    const slots = ['auto', 'quick', 1, 2, 3, 4, 5, 6].map(n => { const m = saveMeta(n); return `<div class="row">${m ? this.btn(`<b>${n === 'auto' ? 'AUTO' : n === 'quick' ? 'QUICK' : 'SLOT ' + n}</b> ${esc(m.label)} <i>${esc(m.date)} · level ${m.lvl}</i>`, () => { loadGame(n); this.close(); }, 'wide') : `<span class="empty">${n === 'auto' ? 'AUTO' : n === 'quick' ? 'QUICK' : 'SLOT ' + n} — empty</span>`}</div>`; }).join('');
    this.win('load', 'Load game', slots + (fromTitle ? this.btn('Back', () => this.title()) : ''), { noclose: fromTitle });
  },

  // ---------- character creation ----------
  create() {
    const st = this.cc = { name: 'Carl', race: 'visitor', cls: CLASSES[0], custom: null, attrs: null, bonus: 0 };
    this.ccStep1();
  },
  ccStep1() {
    const st = this.cc;
    const races = RACES.map(R => this.btn(`<b>${R.n}</b>`, () => { st.race = R.id; this.ccStep1(); }, st.race === R.id ? 'sel' : '')).join('');
    const R = RACES.find(r => r.id === st.race);
    this.win('create', 'Who are you?', `<label>Name <input id="ccname" maxlength="20" value="${esc(st.name)}"></label>
      <div class="cols"><div class="list">${races}</div><div class="desc"><canvas id="ccport" width="96" height="96"></canvas><p>${esc(R.d)}</p><p class="small">${Object.entries(R.attr).map(([a, v]) => `${ATTR_N[a]} ${v > 0 ? '+' : ''}${v}`).join(', ')}<br>${Object.entries(R.skill).map(([s, v]) => `${SKILLS[s][0]} +${v}`).join(', ')}</p></div></div>
      <div class="foot">${this.btn('Back', () => this.title())}${this.btn('Next: Class ›', () => { st.name = ($('#ccname').value.trim() || 'Carl').slice(0, 20); this.ccStep2(); }, 'go')}</div>`, { noclose: true, wide: 1, after: () => { const c = $('#ccport'); c.getContext('2d').drawImage(playerPortrait({ race: st.race }), 0, 0); } });
  },
  ccStep2() {
    const st = this.cc, c = st.cls;
    const list = CLASSES.map(C => this.btn(C.n, () => { st.cls = C; this.ccStep2(); }, c === C ? 'sel' : '')).join('') + this.btn('Custom class…', () => this.ccCustom(), c.custom ? 'sel' : '');
    const sk = a => a.map(s => SKILLS[s][0]).join(', ');
    this.win('create', 'Choose a class', `<div class="cols"><div class="list">${list}</div><div class="desc"><h3>${esc(c.n)}</h3><p>${esc(c.d || 'Your own design.')}</p>
      <p class="small"><b>Primary:</b> ${sk(c.primary)}<br><b>Major:</b> ${sk(c.major)}<br><b>Minor:</b> ${sk(c.minor)}<br><b>Hit points per level:</b> d${c.hp} · <b>Magicka:</b> ${c.mp}× INT
      ${c.adv && c.adv.length ? `<br><b>Advantages:</b> ${c.adv.map(id => ADVANTAGES.find(a => a.id === id).n).join(', ')}` : ''}${c.dis && c.dis.length ? `<br><b>Disadvantages:</b> ${c.dis.map(id => DISADVANTAGES.find(a => a.id === id).n).join(', ')}` : ''}
      <br><b>Skill advancement:</b> ×${advMult({ hp: c.hp, adv: c.adv || [], dis: c.dis || [] }).toFixed(2)} (higher is slower)</p></div></div>
      <div class="foot">${this.btn('‹ Back', () => this.ccStep1())}${this.btn('Next: Attributes ›', () => { st.attrs = null; this.ccStep3(); }, 'go')}</div>`, { noclose: true, wide: 1 });
  },
  ccCustom() {
    const st = this.cc, c = st.custom || (st.custom = { id: 'custom', custom: 1, n: 'Custom', hp: 10, mp: 1, primary: [], major: [], minor: [], adv: [], dis: [] });
    const role = s => c.primary.includes(s) ? 'P' : c.major.includes(s) ? 'M' : c.minor.includes(s) ? 'm' : '';
    const cycle = s => { for (const k of ['primary', 'major', 'minor']) c[k] = c[k].filter(x => x !== s); const r = role(s); const was = this._last && this._last[s]; const next = !was ? 'primary' : was === 'primary' ? 'major' : was === 'major' ? 'minor' : null; this._last = this._last || {}; this._last[s] = next; if (next && c[next].length < (next === 'minor' ? 6 : 3)) c[next].push(s); else this._last[s] = null; this.ccCustom(); };
    const skills = SKILL_IDS.map(s => this.btn(`${SKILLS[s][0]} <i>${role(s)}</i>`, () => cycle(s), role(s) ? 'sel' : '')).join('');
    const adv = ADVANTAGES.map(a => this.btn(`${a.n} <i>${a.c}</i>`, () => { c.adv = c.adv.includes(a.id) ? c.adv.filter(x => x !== a.id) : [...c.adv, a.id]; this.ccCustom(); }, c.adv.includes(a.id) ? 'sel' : '', a.d)).join('');
    const dis = DISADVANTAGES.map(a => this.btn(`${a.n} <i>${a.c}</i>`, () => { c.dis = c.dis.includes(a.id) ? c.dis.filter(x => x !== a.id) : [...c.dis, a.id]; this.ccCustom(); }, c.dis.includes(a.id) ? 'sel' : '', a.d)).join('');
    const okk = c.primary.length === 3 && c.major.length === 3 && c.minor.length === 6;
    this.win('create', 'Custom class', `<label>Class name <input id="ccn" maxlength="18" value="${esc(c.n)}"></label>
      <p class="small">Click a skill to cycle it: Primary (3) → Major (3) → Minor (6) → none. Advantages make skills advance slower; disadvantages make them faster.</p>
      <div class="cols3"><div class="list small">${skills}</div><div class="list small"><b>Advantages</b>${adv}</div><div class="list small"><b>Disadvantages</b>${dis}</div></div>
      <p>Hit points per level: ${[6, 8, 10, 12, 14, 16].map(v => this.btn('d' + v, () => { c.hp = v; this.ccCustom(); }, c.hp === v ? 'sel' : '')).join('')} · Magicka: ${[.5, 1, 1.5, 2, 3].map(v => this.btn(v + '×', () => { c.mp = v; this.ccCustom(); }, c.mp === v ? 'sel' : '')).join('')}</p>
      <p><b>Primary ${c.primary.length}/3 · Major ${c.major.length}/3 · Minor ${c.minor.length}/6</b> · Skill advancement ×${advMult(c).toFixed(2)}</p>
      <div class="foot">${this.btn('‹ Back', () => { c.n = $('#ccn').value || 'Custom'; this.ccStep2(); })}${okk ? this.btn('Use this class ›', () => { c.n = $('#ccn').value || 'Custom'; st.cls = c; this.ccStep2(); }, 'go') : ''}</div>`, { noclose: true, wide: 1 });
  },
  ccStep3() {
    const st = this.cc;
    if (!st.attrs) { const r = makeRng(Date.now()); st.attrs = {}; for (const a of ATTRS) st.attrs[a] = r.irange(40, 60); st.bonus = r.irange(6, 14); st.base = { ...st.attrs }; }
    const R = RACES.find(r => r.id === st.race);
    const rows = ATTRS.map(a => `<div class="row">${ATTR_N[a]} <b>${st.attrs[a] + (R.attr[a] || 0)}</b>${R.attr[a] ? ` <i>(${R.attr[a] > 0 ? '+' : ''}${R.attr[a]} race)</i>` : ''} ${this.btn('−', () => { if (st.attrs[a] > st.base[a]) { st.attrs[a]--; st.bonus++; this.ccStep3(); } })}${this.btn('+', () => { if (st.bonus > 0 && st.attrs[a] < 75) { st.attrs[a]++; st.bonus--; this.ccStep3(); } })}</div>`).join('');
    this.win('create', 'Attributes', `<div class="attrs">${rows}</div><p>Bonus points left: <b>${st.bonus}</b> ${this.btn('Reroll', () => { st.attrs = null; this.ccStep3(); })}</p>
      <p class="small">Strength: damage, carrying. Intelligence: magicka. Willpower: spell resistance. Agility: hitting things. Endurance: health. Personality: prices, talk. Speed: moving. Luck: a little of everything.</p>
      <div class="foot">${this.btn('‹ Back', () => this.ccStep2())}${this.btn('Begin ›', () => this.ccDone(), 'go')}</div>`, { noclose: true });
  },
  ccDone() {
    const st = this.cc, p = newCharacter({ name: st.name, race: st.race, cls: st.cls, attrs: st.attrs });
    this.close(); newGame(p); this.cards(MQ_TEXT.intro, () => this.read('A letter', MQ_TEXT.letter0));
  },

  // ---------- inventory ----------
  inv(sort) {
    const p = G.p, wag = wagonHere(); this._sort = sort || this._sort || 'none';
    const order = list => { const l = list.slice(); if (this._sort === 'name') l.sort((a, b) => itemName(a).localeCompare(itemName(b))); if (this._sort === 'weight') l.sort((a, b) => itemWeight(b) - itemWeight(a)); if (this._sort === 'value') l.sort((a, b) => itemValue(b) - itemValue(a)); return l; };
    const items = order(p.inv), stored = order(p.wagon || []), eqd = new Set(Object.values(p.eq));
    const meta = it => `<span class="w">${itemWeight(it).toFixed(1)}kg</span><span class="v">${itemValue(it)}g</span>`;
    const rows = items.map((it, i) => `<div class="row item ${eqd.has(it.uid) ? 'eq' : ''}" data-i="${i}">${this.btn(esc(itemName(it)) + (it.cond !== undefined ? ` <i>${Math.round(it.cond)}%</i>` : '') + (eqd.has(it.uid) ? ' <b>[worn]</b>' : ''), () => { useItem(p, it); if (this.cur === 'inv') this.inv(); }, 'wide')}${meta(it)}`
      + (wag && it.k !== 'quest' && !eqd.has(it.uid) ? this.btn('wagon', () => { const no = toWagon(p, it); if (no) msg(no); this.inv(); }, 'small') : '')
      + (it.k !== 'quest' ? this.btn('drop', () => { if (it.k === 'quest') return; removeItem(p, it); (S.items = S.items || []).push({ id: 'd' + it.uid, x: S.player.x - Math.sin(S.player.yaw) * .8, y: S.player.y, z: S.player.z - Math.cos(S.player.yaw) * .8, items: [it], gold: 0 }); this.inv(); }, 'small') : '') + '</div>').join('');
    // the wagon: a second list while you are next to it, a pointer to where it is otherwise
    const wagon = !p.cart ? '' : wag
      ? `<h3 class="wagon">WAGON · ${wagonWeight(p).toFixed(1)} / ${WAGON_MAX} kg</h3>` + (stored.map((it, i) => `<div class="row item" data-w="1" data-i="${i}">${this.btn(esc(itemName(it)), () => { fromWagon(p, it); this.inv(); }, 'wide')}${meta(it)}${this.btn('take', () => { fromWagon(p, it); this.inv(); }, 'small')}</div>`).join('') || '<p class="small">Empty. Press <b>wagon</b> on anything you carry to load it.</p>')
      : `<p class="small wagon">Your wagon (${wagonWeight(p).toFixed(0)} / ${WAGON_MAX} kg) waits outside. Open the inventory outdoors, or within a few steps of a dungeon's exit, to load and unload it.</p>`;
    const slots = SLOTS.map(s => { const it = p.inv.find(i => i.uid === p.eq[s]); return `<div class="slot"><i>${s}</i> ${it ? esc(itemName(it)) : '—'}</div>`; }).join('');
    this.win('inv', 'Inventory', `<div class="cols"><div class="list inv">${rows || '<p>You carry nothing.</p>'}${wagon}</div><div class="desc"><div id="idesc" class="idesc">Point at an item to read about it.</div><canvas id="invport" width="96" height="96"></canvas>${slots}
      <p>Gold: <b>${p.gold}</b> · Bank: ${p.bank}<br>Weight: ${encumbrance(p).toFixed(1)} / ${carryMax(p).toFixed(0)} kg${encumbrance(p) > carryMax(p) ? ' <b class="bad">OVERLOADED</b>' : ''}<br>Armor: ${['head', 'chest', 'hands', 'legs', 'feet'].map(s => totalAC(p, s).toFixed(0)).join('/')}${p.horse ? '<br>You own a horse.' : ''}${p.cart ? '<br>You own a wagon.' : ''}</p>
      <p class="small">Sort: ${['none', 'name', 'weight', 'value'].map(s => this.btn(s, () => this.inv(s), this._sort === s ? 'sel' : '')).join('')}</p></div></div>`, { wide: 1, after: () => {
        $('#invport').getContext('2d').drawImage(playerPortrait(p), 0, 0);
        for (const r of document.querySelectorAll('.list.inv .row.item')) { const it = (r.dataset.w ? stored : items)[+r.dataset.i], show = () => { $('#idesc').innerHTML = itemDesc(it); }; r.onmouseenter = show; r.addEventListener('focusin', show); }
      } });
  },
  // ---------- character sheet ----------
  sheet() {
    const p = G.p, R = RACES.find(r => r.id === p.race);
    const pts = p.pendingPts || 0;
    const attrs = ATTRS.map(a => `<div class="row">${ATTR_N[a]} <b>${attr(p, a)}</b>${attr(p, a) !== p.attrs[a] ? ` <i>(${p.attrs[a]})</i>` : ''}${pts ? this.btn('+', () => { if (p.pendingPts > 0 && p.attrs[a] < 100) { p.attrs[a]++; p.pendingPts--; if (a === 'end') p.maxhp += 0; this.sheet(); } }) : ''}</div>`).join('');
    const role = ['', 'P', 'M', 'm'];
    const skills = SKILL_IDS.slice().sort((a, b) => (p.skills[a].role || 9) - (p.skills[b].role || 9) || p.skills[b].v - p.skills[a].v).map(s => `<div class="row ${p.skills[s].role ? 'r' + p.skills[s].role : ''}">${SKILLS[s][0]} <i>${role[p.skills[s].role]}</i><b>${p.skills[s].v}</b></div>`).join('');
    const guilds = Object.entries(p.guilds).map(([g, m]) => `${GUILDS[g].n}: ${GUILDS[g].ranks[m.rank]} (rep ${m.rep})`).join('<br>') || 'none';
    this.win('sheet', esc(p.name), `<div class="cols3"><div><canvas id="shport" width="96" height="96"></canvas><p>${R.n} ${esc(p.cls.n)}<br>Level <b>${p.level}</b> <span class="small">(${p.prog}/15 to next)</span><br>Health ${p.hp}/${p.maxhp}<br>Fatigue ${Math.round(p.fat)}/${maxFat(p)}<br>Magicka ${Math.round(p.mp)}/${maxMp(p)}<br>Gold ${p.gold}<br>Kills ${p.kills}</p>${pts ? `<p class="hl">${pts} attribute point${pts > 1 ? 's' : ''} to spend.</p>` : ''}<div class="attrs">${attrs}</div></div>
      <div class="list small skills">${skills}</div><div class="small"><b>Guilds</b><br>${guilds}<br><br><b>Reputation</b><br>${Object.entries(p.rep).filter(([, v]) => v).map(([r, v]) => `${REGIONS[r].n}: ${v}`).join('<br>') || 'nobody knows you yet'}<br><br><b>Advantages</b><br>${p.cls.adv.map(id => ADVANTAGES.find(a => a.id === id).n).join(', ') || '—'}<br><b>Disadvantages</b><br>${p.cls.dis.map(id => DISADVANTAGES.find(a => a.id === id).n).join(', ') || '—'}<br><b>Race</b><br>${esc(R.d)}${G.stories?.origin !== undefined ? '<br><br><b>In your own words</b><br>“' + esc(originLine(G.stories.origin)) + '”' : ''}${p.diseases.length ? '<br><b class="bad">Static Fever</b>' : ''}</div></div>`, { wide: 1, after: () => $('#shport').getContext('2d').drawImage(playerPortrait(p), 0, 0) });
  },
  // ---------- automap / town map ----------
  automap() {
    this.win('automap', S.kind === 'ext' ? 'Map — ' + esc(placeName()) : 'Automap — ' + esc(placeName()), `<canvas id="amap" width="640" height="440"></canvas><p class="small">${S.kind === 'ext' ? 'Buildings by type. Red: your marker. Arrow: you.' : 'Explored areas. Yellow: exit. Red: objective (when known).'}</p>`, { wide: 1, after: () => drawAutomap($('#amap')) });
  },
  // ---------- travel map ----------
  travel() {
    if (S.kind !== 'ext') { msg('You must be outside to travel.'); return; }
    if (S.ents.some(e => e.type === 'mon' && e.aggro && Math.hypot(e.x - S.player.x, e.z - S.player.z) < 40)) { msg('You cannot travel with enemies nearby.'); return; }
    this.tm = this.tm || { filt: { city: 1, town: 1, village: 1, dungeon: 1, oddity: 1 }, sel: null, q: '', opt: { inns: true, cautious: true, coach: false } };
    const tm = this.tm;
    const f = Object.keys(tm.filt).map(k => this.btn({ city: 'cities', town: 'towns', village: 'villages', dungeon: 'dungeons', oddity: 'oddities' }[k], () => { tm.filt[k] = !tm.filt[k]; this.travel(); }, tm.filt[k] ? 'sel' : '')).join('');
    let panel = '<p class="small">Click a location. Mouse wheel zooms.</p>';
    if (tm.sel != null) {
      const o = W.locs[tm.sel], P2 = travelPlan(o, tm.opt);
      panel = `<h3>${esc(o.n)}</h3><p class="small">${o.kind === 'dungeon' ? THEMES[o.theme].n + ' (' + { s: 'small', m: 'medium', l: 'large' }[o.size] + ')' : o.kind} · ${REGIONS[o.reg].n}${o.capital ? ' · capital' : ''}</p>
        <p>${this.btn('Cautiously', () => { tm.opt.cautious = true; this.travel(); }, tm.opt.cautious ? 'sel' : '')}${this.btn('Recklessly', () => { tm.opt.cautious = false; this.travel(); }, !tm.opt.cautious ? 'sel' : '')}<br>
        ${this.btn('Stop at inns', () => { tm.opt.inns = true; this.travel(); }, tm.opt.inns ? 'sel' : '')}${this.btn('Camp out', () => { tm.opt.inns = false; this.travel(); }, !tm.opt.inns ? 'sel' : '')}<br>
        ${P2.coachOK ? this.btn('Stagecoach', () => { tm.opt.coach = !tm.opt.coach; this.travel(); }, tm.opt.coach ? 'sel' : '') : '<span class="small">No coach from here.</span>'}</p>
        <p>Time: <b>${P2.days ? P2.days + 'd ' : ''}${P2.rem}h</b> · Cost: <b>${P2.cost}g</b>${G.p.horse ? ' · on horseback' : ''}${G.p.cart ? ' · with wagon' : ''}<br><span class="small">Arrive ${dateStr(G.t + P2.hours * 60)}</span></p>
        ${this.btn('Begin journey', () => { const e = travelTo(o, tm.opt); if (e) { msg(e); this.travel(); } else this.close(); }, 'go')}`;
    }
    this.win('travel', 'The Great Basin', `<div class="cols"><div><canvas id="tmap" width="432" height="576"></canvas></div><div class="desc">${OPTS.travelSearch ? `<input id="tmq" placeholder="Find location…" value="${esc(tm.q)}">` : ''}<div class="small">${f}</div><div id="tmres" class="list small"></div>${panel}</div></div>`, { wide: 1, after: () => {
      const c = $('#tmap'); tm.zoom = tm.zoom || 1; drawTravel(c, tm);
      c.onclick = e => { const r = c.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width * c.width, my = (e.clientY - r.top) / r.height * c.height; const hit = travelHit(c, tm, mx, my); if (hit != null) { tm.sel = hit; this.travel(); } };
      c.onmousemove = e => { const r = c.getBoundingClientRect(), hit = travelHit(c, tm, (e.clientX - r.left) / r.width * c.width, (e.clientY - r.top) / r.height * c.height); if (hit !== tm.hover) { tm.hover = hit; drawTravel(c, tm); } };
      c.onmouseleave = () => { if (tm.hover != null) { tm.hover = null; drawTravel(c, tm); } };
      c.onwheel = e => { e.preventDefault(); tm.zoom = clamp((tm.zoom || 1) * (e.deltaY < 0 ? 1.25 : .8), 1, 4); const r = c.getBoundingClientRect(); tm.fx = (e.clientX - r.left) / r.width; tm.fy = (e.clientY - r.top) / r.height; drawTravel(c, tm); };
      const q = $('#tmq'); if (q) { const res = () => { tm.q = q.value; const s = q.value.toLowerCase(); $('#tmres').innerHTML = s.length < 2 ? '' : W.locs.filter(l => isKnown(l) && l.n.toLowerCase().includes(s)).slice(0, 8).map(l => this.btn(esc(l.n) + ` <i>${REGIONS[l.reg].n}</i>`, () => { tm.sel = l.id; this.travel(); })).join(''); }; q.oninput = res; res(); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
    } });
  },
  // ---------- journal ----------
  journal(tab) {
    tab = tab || this._jt || 'quests'; this._jt = tab;
    const tabs = ['quests', 'log', 'notes'].map(t => this.btn(t, () => this.journal(t), tab === t ? 'sel' : '')).join('');
    let body = '';
    if (tab === 'quests') {
      const act = G.quests.filter(q => q.state === 'active');
      body = `<div class="q main"><b>Main quest:</b> ${esc(MQ[G.mq.stage])}</div>` + (act.length ? act.map(q => `<div class="q"><b>${esc(q.title)}</b><br><span class="small">From ${esc(q.giver.n)}, ${esc(q.giver.bn)}, ${W.locs[q.giver.loc].n}. ${q.side ? 'No deadline' : 'Due ' + dateStr(q.due)}. ${q.reward} gold.${q.got || q.rescued ? ' <b>Done — report back.</b>' : ''}</span></div>`).join('') : '<p class="small">No other work.</p>')
        + `<p class="small">Finished: ${G.quests.filter(q => q.state === 'done').length} · Failed: ${G.quests.filter(q => q.state === 'failed').length}</p>`;
    } else if (tab === 'log') body = G.journal.slice(0, 80).map(j => `<div class="q"><i>${dateStr(j.t)}, ${timeStr(j.t)}</i><br>${esc(j.s)}</div>`).join('');
    else body = `<textarea id="notes" rows="14" placeholder="Your notes (the Basin Unity notebook)">${esc(G.notes.join('\n'))}</textarea><p class="small">Saved with your game.</p>`;
    this.win('journal', 'Journal — ' + dateStr(G.t), `<div class="tabs">${tabs}</div><div class="list journal">${body}</div>`, { wide: 1, after: () => { const n = $('#notes'); if (n) n.oninput = () => { G.notes = n.value.split('\n'); }; } });
  },
  // ---------- spells ----------
  spells() {
    const p = G.p;
    const rows = p.spells.map(sp => `<div class="row">${this.btn(`<b>${esc(sp.n)}</b> <i>${TARGETS[sp.tg].n} · ${sp.fx.map(f => EFFECTS[f.e].n).join(', ')}</i>`, () => { this.close(); IN.cast = sp.id; }, 'wide')}<span class="v">${spellCost(sp)} mp</span>${OPTS.hotbar ? this.btn(p.hot.includes(sp.id) ? `key ${p.hot.indexOf(sp.id) + 1}` : '+key', () => { if (p.hot.includes(sp.id)) p.hot = p.hot.filter(x => x !== sp.id); else if (p.hot.length < 9) p.hot.push(sp.id); this.spells(); }, 'small') : ''}${this.btn('forget', () => { p.spells = p.spells.filter(x => x !== sp); p.hot = p.hot.filter(x => x !== sp.id); this.spells(); }, 'small')}</div>`).join('');
    this.win('spells', 'Spellbook', `<div class="list">${rows || '<p>You know no spells. The Studio Guild sells them.</p>'}</div><p class="small">Magicka ${Math.round(p.mp)}/${maxMp(p)}. Keys 1–9 cast hotbar spells.</p>`);
  },
  spellshop() {
    const p = G.p, rows = SPELLS.filter(sp => !p.spells.some(s => s.id === sp.id)).map(sp => `<div class="row">${this.btn(`<b>${esc(sp.n)}</b> <i>${TARGETS[sp.tg].n} · ${sp.fx.map(f => EFFECTS[f.e].n).join(', ')} · ${spellCost(sp)} mp</i>`, () => { const g = spellGold(sp); if (p.gold < g) { msg('You cannot afford that spell.'); return; } p.gold -= g; p.spells.push(JSON.parse(JSON.stringify(sp))); if (p.hot.length < 9) p.hot.push(sp.id); AUDIO.sfx('gold'); this.spellshop(); }, 'wide')}<span class="v">${spellGold(sp)}g</span></div>`).join('');
    this.win('shop', 'Studio Guild — Spells', `<div class="list">${rows || '<p>You know every spell we sell.</p>'}</div><p>Gold: ${p.gold}</p>`, { wide: 1 });
  },
  spellmaker() {
    const sm = this.sm = this.sm || { n: 'New Spell', tg: 'target', fx: [{ e: 'fire', mag: [5, 10], dur: 10 }] };
    const sp = { id: 'u' + Date.now(), n: sm.n, tg: sm.tg, el: sm.fx.map(f => EFFECTS[f.e].el).find(Boolean), fx: sm.fx.map(f => ({ e: f.e, mag: EFFECTS[f.e].nomag ? undefined : f.mag.slice(), dur: EFFECTS[f.e].dur ? f.dur : undefined })) };
    const fxRows = sm.fx.map((f, i) => `<div class="row"><select data-i="${i}" class="sme">${Object.entries(EFFECTS).map(([k, E]) => `<option value="${k}"${k === f.e ? ' selected' : ''}>${E.n}</option>`).join('')}</select>
      ${EFFECTS[f.e].nomag ? '' : `mag <input type="number" min="1" max="100" data-i="${i}" data-w="0" class="smm" value="${f.mag[0]}">–<input type="number" min="1" max="100" data-i="${i}" data-w="1" class="smm" value="${f.mag[1]}">`}
      ${EFFECTS[f.e].dur ? `dur <input type="number" min="1" max="120" data-i="${i}" class="smd" value="${f.dur}">s` : ''} ${this.btn('remove', () => { sm.fx.splice(i, 1); if (!sm.fx.length) sm.fx.push({ e: 'heal', mag: [5, 10], dur: 10 }); this.spellmaker(); }, 'small')}</div>`).join('');
    this.win('shop', 'Spellmaker', `<label>Name <input id="smn" value="${esc(sm.n)}" maxlength="20"></label><p>Target: ${Object.entries(TARGETS).map(([k, T2]) => this.btn(T2.n, () => { sm.tg = k; this.spellmaker(); }, sm.tg === k ? 'sel' : '')).join('')}</p>
      ${fxRows}${sm.fx.length < 3 ? this.btn('+ effect', () => { sm.fx.push({ e: 'heal', mag: [5, 10], dur: 10 }); this.spellmaker(); }) : ''}
      <p>Casting cost: <b>${spellCost(sp)}</b> magicka · Price: <b>${spellGold(sp)}</b> gold</p>${this.btn('Create spell', () => { if (G.p.gold < spellGold(sp)) { msg('You cannot afford that.'); return; } G.p.gold -= spellGold(sp); G.p.spells.push(sp); if (G.p.hot.length < 9) G.p.hot.push(sp.id); msg(`You have created ${sp.n}.`); AUDIO.sfx('quest'); this.close(); }, 'go')}`, { wide: 1, after: w => {
      w.querySelector('#smn').oninput = e => { sm.n = e.target.value || 'Spell'; };
      w.querySelectorAll('.sme').forEach(s => s.onchange = () => { sm.fx[+s.dataset.i].e = s.value; this.spellmaker(); });
      w.querySelectorAll('.smm').forEach(s => s.onchange = () => { const f = sm.fx[+s.dataset.i]; f.mag[+s.dataset.w] = clamp(+s.value || 1, 1, 100); if (f.mag[0] > f.mag[1]) f.mag[1] = f.mag[0]; this.spellmaker(); });
      w.querySelectorAll('.smd').forEach(s => s.onchange = () => { sm.fx[+s.dataset.i].dur = clamp(+s.value || 1, 1, 120); this.spellmaker(); });
    } });
  },
  // ---------- talk ----------
  talk(d) {
    if (!d) { this.close(); return; }
    const opts = (d.opts || [{ n: 'Goodbye', f: null }]).map((o, i) => this.btn(`<i>${i + 1}</i> ${esc(o.n)}`, () => { const r = o.f ? o.f() : null; if (this.cur !== 'talk') return; r ? this.talk(r) : this.close(); })).join('');
    const tone = d.tone ? `<div class="tone">${TONES.map(t => this.btn(t, () => { TONE = t; this.talk(d); }, TONE === t ? 'sel' : '')).join('')}</div>` : '';
    this.win('talk', esc(d.title) + (d.sub ? ` <i>· ${esc(d.sub)}</i>` : ''), `<div class="talk"><canvas id="tport" width="96" height="96"></canvas><div class="said">${esc(d.text).replace(/\n/g, '<br>')}</div></div>${tone}<div class="opts">${opts}</div>`, { cls: OPTS.modernTalk ? 'modern' : '', after: () => { if (d.who) $('#tport').getContext('2d').drawImage(portraitOf(d.who), 0, 0); } });
  },
  // full-screen illustrated cards (intro, the waking)
  cards(list, done) {
    if (!list.length) { this.close(); if (done) done(); return; }
    const [img, text] = list[0];
    this.win('card', '', `<div class="card"><canvas id="cardimg" width="1280" height="800"></canvas><div class="cardtext">${esc(text).replace(/\n/g, '<br>')}</div>${this.btn('Continue ›', () => this.cards(list.slice(1), done), 'go')}</div>`, { cls: 'cards', noclose: true, after: () => { const c = $('#cardimg'), x = c.getContext('2d'), g = GEN[img]; x.fillStyle = '#000'; x.fillRect(0, 0, 1280, 800); if (STORY_PLATES[img]) paintStoryPlate(x, img); else if (g) x.drawImage(g, 0, 0, g.width / (SPRITES[img].n || 4), g.height, 0, 0, 1280, 800); else if (/^ep_/.test(img)) { const im = new Image(); im.onload = () => { if (document.body.contains(c)) x.drawImage(im, 0, 0, 1280, 800); }; im.src = 'spr/' + img + '.png'; } else paintTitle(c); } }); // ending slides load when shown
  },
  read(title, text) { this.win('read', esc(title), `<div class="letter">${esc(text).replace(/\n/g, '<br>')}</div>`); },
  // ---------- loot / steal / shop ----------
  loot(pile) {
    const p = G.p, own = pile.owned;
    const take = it => { if (own && !tryTheft()) return false; pile.items.splice(pile.items.indexOf(it), 1); addItem(p, it); if (it.k === 'quest') onTakeQuestItem(it); keepPile(pile); return true; };
    const rows = pile.items.map(it => `<div class="row">${this.btn(esc(itemName(it)), () => { take(it); this.loot(pile); }, 'wide', itemTip(it))}<span class="w">${itemWeight(it).toFixed(1)}kg</span><span class="v">${itemValue(it)}g</span></div>`).join('');
    const close = () => { if (!pile.items.length && !pile.gold && !pile.chest && S.items.includes(pile)) S.items.splice(S.items.indexOf(pile), 1); this.close(); };
    this.win('loot', pile.chest ? 'Chest' : pile.corpse ? 'Remains' : 'Loot', `${pile.gold ? `<p>${this.btn(`Take ${pile.gold} gold`, () => { if (own && !tryTheft()) return; p.gold += pile.gold; pile.gold = 0; keepPile(pile); AUDIO.sfx('gold'); this.loot(pile); })}</p>` : ''}<div class="list">${rows || '<p>Empty.</p>'}</div><div class="foot">${pile.items.length ? this.btn('Take all', () => { for (const it of pile.items.slice()) if (!take(it)) break; if (pile.gold && (!own || tryTheft())) { p.gold += pile.gold; pile.gold = 0; } keepPile(pile); this.loot(pile); }) : ''}${this.btn('Close', close)}</div>`);
  },
  // the workbenches (life.js): alchemy from herbs and trophies, tempering and mending at the anvil, inscribing enchantments
  bench(kind, sel) {
    const p = G.p, say = (m, s) => { msg(m); this.bench(kind, s); }, need = N => Object.entries(N).map(([id, n]) => `${n} ${esc(MISC[id].n)} <i>(${countItem(id)})</i>`).join(' + ');
    let body = '', help = '';
    if (kind === 'alchemy') {
      help = 'Brewing uses Medical and Intelligence. A failed brew wastes the ingredients. Herbs grow wild: look for sage, juniper, pinyon, cactus, reeds and mushrooms.';
      body = ALCHEMY.map(R => `<div class="row">${this.btn(esc((R.n ? R.n + ' × ' : '') + MISC[R.out].n), () => say(brew(R)), canMake(R.need) ? 'wide sel' : 'wide')}<span class="small">${need(R.need)}</span></div>`).join('');
    } else if (kind === 'anvil') {
      help = 'Temper a weapon or chain/plate armour up one material. Each step costs scrap metal (from armed humans); platinum and up also needs a golem core, static a static residue. Heavier metals need Strength. One scrap mends anything.';
      body = p.inv.filter(it => it.k === 'weapon' || it.k === 'armor').map(it => { const c = temperCost(it);
        return `<div class="row"><span class="wide">${esc(itemName(it))} <i>${Math.round(it.cond ?? 100)}%</i></span>${c ? this.btn(`→ ${MATERIALS[c.next].n}`, () => say(temper(it)), canMake(c.need) && attr(p, 'str') >= c.str ? 'sel' : '', `${Object.entries(c.need).map(([id, n]) => n + ' ' + MISC[id].n).join(' + ')} · Strength ${c.str}`) : ''}${(it.cond ?? 100) < 100 ? this.btn('Mend', () => say(mend(it))) : ''}</div>`; }).join('');
    } else if (sel === undefined) {
      help = 'Two of a trophy inscribe its virtue on a plain weapon or armour piece. Uses Mysticism and Intelligence; a slip ruins one trophy. Pick the item first.';
      body = p.inv.filter(inscribable).map(it => `<div class="row">${this.btn(esc(itemName(it)), () => this.bench(kind, it.uid), 'wide')}</div>`).join('');
    } else {
      const it = p.inv.find(i => i.uid === sel); if (!it) return this.bench(kind);
      help = `Inscribing: ${esc(itemName(it))}.`;
      body = Object.keys(INSCRIBE).map(tr => `<div class="row">${this.btn(`${esc(MISC[tr].n)} → ${esc(ENCHANTS.find(x => x.id === INSCRIBE[tr]).n)}`, () => say(inscribe(it, tr)), countItem(tr) >= 2 ? 'wide sel' : 'wide')}<span class="small">have ${countItem(tr)}</span></div>`).join('') + this.btn('‹ Back', () => this.bench(kind));
    }
    this.win('bench', BENCH_N[kind], `<p class="small">${help}</p><div class="list">${body || '<p>You have nothing to work on.</p>'}</div>`, { wide: 1 });
  },
  steal() {
    const o = W.locs[G.where.loc], B = S.B, stock = shopStock(o, B).filter(it => !(it.k === 'misc' && MISC[it.id].deed));
    const rows = stock.slice(0, 10).map(it => `<div class="row">${this.btn(esc(itemName(it)), () => { if (!tryTheft()) { this.close(); return; } stock.splice(stock.indexOf(it), 1); const all = shopStock(o, B); all.splice(all.indexOf(it), 1); it.stolen = 1; addItem(G.p, it); msg(`You pocket the ${itemName(it)}.`); this.steal(); }, 'wide')}<span class="v">${itemValue(it)}g</span></div>`).join('');
    this.win('loot', 'Shelves (stealing)', `<p class="small">Every grab is a Stealth check. If you're seen, the guards come.</p><div class="list">${rows}</div>`);
  },
  shop(o, B, mode, e) {
    const p = G.p, stock = shopStock(o, B); let rows = '';
    if (mode === 'buy') rows = stock.map(it => `<div class="row">${this.btn(esc(itemName(it)), () => { buyItem(o, B, it, it.n ? (it.id === 'arrows' ? 20 : 1) : 1); this.shop(o, B, mode, e); }, 'wide', itemTip(it))}<span class="w">${itemWeight(it.n ? { ...it, n: 1 } : it).toFixed(1)}kg</span><span class="v">${it.n ? buyPrice({ ...it, n: 1 }, B) + 'g ea' : buyPrice(it, B) + 'g'}</span></div>`).join('');
    if (mode === 'sell') rows = p.inv.filter(it => it.k !== 'quest' && it.k !== 'letter' && !Object.values(p.eq).includes(it.uid) && (e.fence || !it.stolen)).map(it => `<div class="row">${this.btn(esc(itemName(it)), () => { sellItem(o, B, it, e.fence); this.shop(o, B, mode, e); }, 'wide', itemTip(it))}<span class="v">${sellPrice(it, e.fence)}g</span></div>`).join('');
    if (mode === 'repair') rows = p.inv.filter(it => it.cond !== undefined && it.cond < 100).map(it => `<div class="row">${this.btn(esc(itemName(it)) + ` <i>${Math.round(it.cond)}%</i>`, () => { repairItem(it, e.discount); this.shop(o, B, mode, e); }, 'wide')}<span class="v">${Math.ceil(repairCost(it) * (e.discount ? .5 : 1))}g</span></div>`).join('');
    this.win('shop', `${esc(B.n)} — ${mode}`, `<div class="list">${rows || '<p>Nothing to ' + mode + '.</p>'}</div><p>Gold: <b>${p.gold}</b> · Weight ${encumbrance(p).toFixed(1)}/${carryMax(p).toFixed(0)}kg ${mode === 'sell' && !e.fence ? '<span class="small">(stolen goods only sell to a fence)</span>' : ''}</p><div class="foot">${this.btn('Buy', () => this.shop(o, B, 'buy', e))}${B.type !== 'tavern' ? this.btn('Sell', () => this.shop(o, B, 'sell', e)) : ''}</div>`, { wide: 1 });
  },
  // ---------- rest ----------
  coach(loc) {
    const o = W.locs[loc], L = coachLines(o);
    this.win('coach', 'Stagecoach — ' + esc(o.n), `<p>The driver spits and checks the traces. "We leave when you sit down."</p><div class="menu">${L.map(l => this.btn(`${esc(W.locs[l.to].n)} <i>${REGIONS[W.locs[l.to].reg].n === W.locs[l.to].n ? '' : REGIONS[W.locs[l.to].reg].n + ' · '}${l.via.length ? 'via ' + l.via.map(v => esc(W.locs[v].n)).join(', ') + ' · ' : ''}about ${l.mins < 60 ? l.mins + ' min' : Math.round(l.mins / 60) + ' h'} · ${l.fare}g</i>`, () => { const e = coachBoard(o, l); if (e) msg(e); this.close(); })).join('')}</div><p class="small">You ride on the bench in real time. Space hops off anywhere; E dozes until the next stop.</p>`);
  },
  rest(arg) {
    const why = canRest('loiter'); if (why && !(arg && arg.inn)) { msg(why); return; }
    const go = (h, m) => { const r = rest(h, m); const c = r.stopped ? r.stopped : r.interrupted ? 'You were interrupted!' : `${m === 'loiter' ? 'Waited' : 'Rested'} ${r.h || 0} hours. It is ${timeStr(G.t)}.`; this.win('rest', 'Rest', `<p>${c}</p><p>Health ${G.p.hp}/${G.p.maxhp}</p>`); if (OPTS.autosave && !r.interrupted && S.kind === 'int') saveGame('auto', 'Autosave — ' + placeName()); };
    this.win('rest', arg && arg.inn ? 'Your room' : 'Rest', `<p>It is ${timeStr(G.t)}, ${dateStr(G.t)}.</p><div class="menu">${this.btn('Rest until healed', () => go(0, 'heal'))}${[1, 4, 8].map(h => this.btn(`Rest ${h} hour${h > 1 ? 's' : ''}`, () => go(h, 'hours'))).join('')}${OPTS.loiter ? [1, 3, 6].map(h => this.btn(`Loiter ${h}h`, () => go(h, 'loiter'))).join('') : ''}</div><p class="small">${S.kind === 'int' ? 'Indoors: safe.' : S.kind === 'dun' ? 'Monsters may find you.' : 'Something may find you in the night.'}${OPTS.loiter ? ' Loitering passes time without healing (Basin Unity).' : ''}</p>`);
  },
  radio(tune) {
    const s = story(), freq = tune ?? s.frequency ?? 0;
    const signal = listenRadio(freq);
    S.lastBroadcast = signal.text;
    if (tune !== undefined) AUDIO.sfx(radioSound(freq, signal));
    const presets = [[660, 'Network'], [810, 'West cage'], [1040, 'Dance hour']];
    const band = freq || 660;
    const controls = presets.map(([k, n]) => this.btn(k + ' · ' + n, () => this.radio(k), k === freq ? 'sel' : '')).join('');
    const answer = signal.roll && !s.answeredRadio ? this.btn('Key the transmitter and read the names back', () => { answerRadio(); this.radio(); }, 'go') : '';
    const reply = signal.roll && s.answeredRadio ? '<p>“Copy. We heard you.” Three taps answer.</p>' : '';
    this.win('radio', 'Pocket radio', `<div class="receiver"><div class="receiver-display"><b>${freq ? freq + ' kHz' : 'OFF'}</b><span>${esc(signal.channel)}</span></div><label>AM tuning <input id="am-dial" type="range" min="540" max="1160" step="10" value="${band}" aria-label="AM frequency in kilohertz"></label><div class="presets">${controls}</div><p aria-live="polite">${esc(signal.text)}</p>${reply}${answer}<div class="foot">${freq ? this.btn('Power off', () => this.radio(0)) : ''}${this.btn(freq ? 'Keep listening on the road' : 'Put it away', () => this.close())}</div></div>`, { after: () => {
      $('#am-dial').onchange = e => { this.radio(Number(e.target.value)); $('#am-dial').focus(); };
    } });
  },
  // ---------- menus ----------
  menu() {
    const slots = [1, 2, 3, 4, 5, 6].map(n => { const m = saveMeta(n); return this.btn(`Save to slot ${n}${m ? ' <i>(' + esc(m.label) + ')</i>' : ''}`, () => { saveGame(n); msg('Game saved.'); this.close(); }, 'wide'); }).join('');
    this.win('menu', 'Game', `<div class="menu">${this.btn('Resume', () => this.close())}${this.btn('Pocket radio (T)', () => this.radio())}${G.micEnding && G.epi?.length ? this.btn('What became of them', () => this.cards(G.epi, () => this.menu())) : ''}${slots}${this.btn('Load', () => this.loadMenu())}${this.btn('Enhancements', () => this.enh())}${this.btn('How to play', () => this.help())}${this.btn('Quit to title', () => this.title())}</div>`);
  },
  enh(fromTitle) {
    const T2 = [['haze', 'Desert haze', 'The air shimmers and the colours drift, more at night and a lot more after Desert Smoke. Off: a clear, sober Basin.'], ['mouselook', 'Mouse look', 'Free look with the mouse (pointer lock). Off: arrow keys turn, click to use.'], ['clickAttack', 'Click to attack', 'Left click swings. Off: the 1996 way — hold right button and drag to swing.'], ['retro', 'Retro rendering', 'Render the scene, HUD, and weapon at 320×200 or 640×400.', [0, 1, 2], ['Off', '320×200', '640×400']], ['palette', 'Retro palette', 'Apply VGA-style colour bands to the scene, HUD, and weapon.'],
      ['crosshair', 'Crosshair', 'A crosshair in the middle of the screen.'], ['tooltips', 'Tooltips', 'Name whatever you are looking at.'], ['headbob', 'Head bob', 'Bob the view and weapon while walking.'], ['distant', 'Distant terrain', 'Draw twice as far outdoors, with far fog.'], ['questMarkers', 'Quest markers', 'Show objectives and asked-for buildings on the compass and automap.'],
      ['travelSearch', 'Travel map search', 'Find locations by name on the travel map.'], ['smallDungeons', 'Smaller dungeons', 'Guild and side quests only send you to small dungeons.'], ['stack', 'Stack items', 'Potions, arrows and gems stack in your pack.'], ['loiter', 'Loiter', 'Pass time anywhere without healing, even in town.'], ['modernTalk', 'Modern talk window', 'Larger, readable conversation window.'],
      ['hotbar', 'Spell hotbar', 'Assign spells to keys 1–9.'], ['autosave', 'Autosave', 'Save automatically after travel and resting at an inn.'], ['instantRepair', 'Instant repairs', 'Smiths repair while you wait.'], ['invert', 'Invert mouse Y', ''], ['music', 'Music', ''], ['sfx', 'Sound effects', '']];
    const rows = T2.map(([k, n, d, vals, labels]) => `<div class="row opt"><span><b>${n}</b><br><i>${d}</i></span>${vals ? vals.map((v, i) => this.btn(labels[i], () => { OPTS[k] = v; saveOpts(); RENDER.retro(); this.enh(fromTitle); }, OPTS[k] === v ? 'sel' : '')).join('') : this.btn(OPTS[k] ? 'ON' : 'off', () => { OPTS[k] = OPTS[k] ? 0 : 1; saveOpts(); AUDIO.apply(); if (k === 'haze' || k === 'palette') RENDER.retro(); this.enh(fromTitle); }, OPTS[k] ? 'sel' : '')}</div>`).join('');
    const sliders = `<div class="row opt"><span><b>Mouse sensitivity</b></span><input type="range" min=".3" max="3" step=".1" value="${OPTS.sens}" id="osens"></div><div class="row opt"><span><b>Field of view</b></span><input type="range" min="50" max="100" step="1" value="${OPTS.fov}" id="ofov"></div>`;
    this.win('enh', 'Enhancements <i>· Basin Unity</i>', `<p class="small">The 1996 release, plus the community patch's quality-of-life upgrades. Turn any of them off to play it the old way.</p><div class="list opts2">${rows}${sliders}</div>${fromTitle ? this.btn('Back', () => this.title()) : ''}`, { wide: 1, noclose: fromTitle, after: () => { $('#osens').oninput = e => { OPTS.sens = +e.target.value; saveOpts(); }; $('#ofov').oninput = e => { OPTS.fov = +e.target.value; saveOpts(); }; } });
  },
  help(fromTitle) {
    this.win('help', 'How to play', `<div class="letter small">
      <b>Move</b> WASD · <b>Look</b> mouse (click the view to capture it) · <b>Run</b> Shift · <b>Jump</b> Space<br>
      <b>Attack</b> left click (or hold right button and drag, with Click-to-attack off) · <b>Use / talk / open</b> E · <b>Sheathe / draw</b> Z (attacking draws it too) · <b>Sneak</b> X<br>
      <b>Stealing</b> is what you do while sneaking (X): E on a person picks their pocket, on shelves or someone's chest takes what's there, on a locked door picks the lock.<br>
      <b>Inventory</b> I · <b>Character</b> C · <b>Spellbook</b> B · <b>Cast hotbar spell</b> 1–9 · <b>Rest</b> R · <b>Map</b> M · <b>Travel</b> V · <b>Journal</b> L · <b>Menu</b> Esc<br>
      <b>Pocket radio</b> T · Tune the dial or leave a station playing as you travel.<br>      <b>Quicksave</b> F9 · <b>Quickload</b> Shift+F9<br><br>
      Skills improve by use. Every 15 raises to your primary, major and minor skills gains a level.<br>
      Shops keep hours. Gold is heavy: bank it. Buy a horse to travel faster. Guilds give work; temples heal.<br>
      Ask people <i>Where is…</i> and they will point (and mark your map). Dungeons are big; the automap remembers where you've been.<br>
      Some things can only be hurt by silver or better.<br><br>      Townsfolk keep a day: out by day, the tavern in the evening, home in bed at night. Keep your weapon away in town or the guard will have words. Don't linger in other people's houses.<br>      Fists and blades knock people out instead of killing them: loot them, leave them, or strike again to finish them. People remember who hit them.<br>      Beasts bare their teeth before they charge: back off and they let you go. Packs fight together. Sneak (X) past sleeping things.<br>      Pick herbs (E on sage, juniper, pinyon, cactus, reeds, mushrooms) and take trophies off kills. Workshops keep a bench in the back: brew at an alchemist or temple, temper and mend at a smith, inscribe enchantments at the Studio Guild.</div>${fromTitle ? this.btn('Back', () => this.title()) : ''}`, { wide: 1, noclose: fromTitle });
  },
  dead() { this.win('dead', 'You have died.', `<p>Your journey through the Basin ends here, on ${dateStr(G.t)}.</p><div class="menu">${this.btn('Load a game', () => this.loadMenu(true))}${this.btn('Title screen', () => this.title())}</div>`, { noclose: true, cls: 'dead' }); AUDIO.music(null); AUDIO.stinger('da_st_death'); },
  arrest() {
    this.win('arrest', 'HALT!', `<p>"Halt in the name of the crown! Surrender or die!"</p><div class="menu">${this.btn('Surrender', () => { const s = surrender(); this.win('arrest', 'The court', `<p>${esc(s)}</p>${this.btn('Continue', () => this.close())}`, { noclose: true }); })}${this.btn('Resist arrest', () => { resistArrest(); this.close(); })}</div>`, { noclose: true });
  },
  ending(id) {
    const E = ENDINGS[id];
    this.win('ending', E.t, `<div class="letter">${esc(E.s).replace(/\n/g, '<br>')}</div><p class="small">${esc(G.p.name)}, level ${G.p.level} ${esc(RACES.find(r => r.id === G.p.race).n)} ${esc(G.p.cls.n)} · ${dateStr(G.t)} · ${G.quests.filter(q => q.state === 'done').length} quests done · ${G.p.kills} kills</p><div class="menu">${G.epi && G.epi.length ? this.btn('What became of them ›', () => this.cards(G.epi, () => this.ending(id)), 'go') : ''}${this.btn('Wake up', () => this.cards([['il_wake', WAKE]], () => this.ending(id)))}${this.btn('Keep playing', () => { G.ended = null; G.mq.stage = 8; G.p.inv = G.p.inv.filter(i => i.n !== 'The Mic of Rhyolite'); this.close(); })}${this.btn('Title screen', () => this.title())}</div>`, { noclose: true, cls: 'ending', wide: 1 });
  },
};
// the inventory's description panel: what it is, what it does, where it is useful, how to use it
function itemDesc(it) {
  const p = G.p, out = [`<b>${esc(itemName(it))}</b>`], worn = Object.values(p.eq).includes(it.uid);
  const flav = it.k === 'quest' || it.k === 'letter' ? it.desc : ITEM_DESC[it.id];
  if (flav) out.push(`<i>${esc(flav)}</i>`);
  const tip = itemTip(it); if (tip) out.push(esc(tip));
  if (it.cond !== undefined) out.push(`Condition ${Math.round(it.cond)}%${it.cond < 100 ? ': one scrap metal mends it at an anvil' : ''}`);
  if (it.k === 'misc') {
    const u = MISC[it.id].use || {}, fx = [];
    if (u.heal) fx.push(`restores ${u.heal} health`); if (u.mp) fx.push(`restores ${u.mp} magicka`); if (u.fat) fx.push(`restores ${u.fat} fatigue`);
    if (u.cure) fx.push('cures disease'); if (u.str) fx.push(`+${u.str} Strength for two minutes`); if (u.invis) fx.push(`invisibility for ${u.invis} seconds`); if (u.smoke) fx.push('and the Basin gets strange');
    if (it.id === 'torch') fx.push('light for about ten minutes');
    if (fx.length) out.push('Use: ' + fx.join(', ') + '.');
    const brews = ALCHEMY.filter(R => R.need[it.id]).map(R => MISC[R.out].n);
    if (brews.length) out.push(`Alchemy (alchemist or temple bench): ${brews.join(', ')}.`);
    if (INSCRIBE[it.id]) out.push(`Enchanting (Studio bench): two of these turn a plain weapon, armour piece or jewel into one ${ENCHANTS.find(x => x.id === INSCRIBE[it.id]).n}.`);
    if (it.id === 'scrap') out.push('Smithing (anvil at a weaponsmith, armourer or Union hall): tempers a weapon or armour up one metal, or mends anything.');
    if (it.id === 'tr_core' || it.id === 'tr_static') out.push('Smithing: also needed to temper up to the top metals.');
  }
  const v = itemValue(it); out.push(`${itemWeight(it).toFixed(1)} kg${v ? ` · worth ${v} gold` : ''}`);
  const how = it.k === 'quest' ? (it.n === LEDGER ? 'Click to look at it.' : 'Click to read it. Quest items stay with you.')
    : it.k === 'book' || it.k === 'letter' ? 'Click to read it.'
    : it.k === 'misc' ? (MISC[it.id].deed ? 'Nothing to click: it works on its own.' : MISC[it.id].use || it.id === 'torch' ? 'Click to use it.' : 'Sell it, or keep it for crafting.')
    : worn ? 'Click to take it off.' : 'Click to equip it.';
  out.push(`<span class="hint">${how}</span>`);
  return out.join('<br>');
}
function itemTip(it) {
  if (it.k === 'weapon') { const W2 = WEAPONS[it.id]; return `${SKILLS[W2.sk][0]} · damage ${W2.d[0] + MAT[it.mat].b}-${W2.d[1] + MAT[it.mat].b}${W2.h2 ? ' · two-handed' : ''}${it.ench ? ' · ' + ENCH(it).n : ''}`; }
  if (it.k === 'armor') return `${ARMOR[it.id].slot} · armor ${armorAC(it).toFixed(1)}${it.ench ? ' · ' + ENCH(it).n : ''}`;
  if (it.k === 'jewel') return ENCH(it) ? ENCH(it).n : '';
  if (it.k === 'quest') return it.desc || '';
  return '';
}
function tryTheft() {
  const p = G.p, watch = S.ents.some(e => e.type === 'npc' && Math.hypot(e.x - S.player.x, e.z - S.player.z) < 10 && los(e.x, e.z, S.player.x, S.player.z));
  useSkill('stealth', 1);
  if (!watch) return true;
  const chance = clamp(skill(p, 'stealth') + skill(p, 'pickpocket') / 2 + (attr(p, 'agi') - 50) / 3 - 25, 5, 90);
  if (Math.random() * 100 < chance) return true;
  msg('You were seen!'); commitCrime('theft', 3, null, 1); return false;
}

// ---------- map painting ----------
const TYPE_COL = { tavern: '#e0a040', general: '#c0c060', armorer: '#8080c0', weapons: '#c06060', alchemist: '#60c080', bank: '#e0d040', temple: '#f0f0f0', studio: '#ff60e0', bouncers: '#c03030', nightshift: '#404060', palace: '#e0c0ff', house: '#806850' };
function drawAutomap(c) {
  const x = c.getContext('2d'); x.fillStyle = '#0c0a08'; x.fillRect(0, 0, c.width, c.height);
  const pl = S.player;
  if (S.kind === 'ext') {
    const o = townHere();
    const sc = 1.6, ox = c.width / 2 - pl.x * sc, oz = c.height / 2 - pl.z * sc;
    x.fillStyle = '#2a2418'; x.fillRect(0, 0, c.width, c.height);
    if (o) { const T2 = genTown(o); x.fillStyle = '#4a4034'; for (const q of T2.streets.concat(T2.squares)) x.fillRect(ox + q[0] * sc, oz + q[1] * sc, (q[2] - q[0]) * sc, (q[3] - q[1]) * sc); x.fillStyle = '#8a8a90'; for (const p of T2.props) x.fillRect(ox + (p.x - p.w / 2) * sc, oz + (p.z - p.d / 2) * sc, p.w * sc, p.d * sc); if (T2.walls) { x.strokeStyle = '#9a8a70'; x.lineWidth = 3; x.strokeRect(ox + (T2.cx - T2.walls.half) * sc, oz + (T2.cz - T2.walls.half) * sc, T2.walls.half * 2 * sc, T2.walls.half * 2 * sc); }
      for (const B of T2.blds) { x.fillStyle = TYPE_COL[B.type]; x.fillRect(ox + (B.x - B.w / 2) * sc, oz + (B.z - B.d / 2) * sc, B.w * sc, B.d * sc); x.fillStyle = '#000'; x.fillRect(ox + B.dx * sc - 1.5, oz + B.dz * sc - 1.5, 3, 3); }
      x.font = '12px VT323, monospace'; let ly = 14; for (const [t, col] of Object.entries(TYPE_COL)) { if (!T2.blds.some(B => B.type === t)) continue; x.fillStyle = col; x.fillRect(8, ly - 8, 8, 8); x.fillStyle = '#e0d0b0'; x.fillText(BUILDINGS[t].n, 20, ly); ly += 13; } }
    else { x.fillStyle = '#e0d0b0'; x.font = '16px VT323, monospace'; x.fillText('Wilderness. Use the travel map (V).', 20, 30); }
    const mk = markerPos(); if (mk) { x.fillStyle = '#ff2050'; x.beginPath(); x.arc(ox + mk.x * sc, oz + mk.z * sc, 5, 0, 7); x.fill(); x.fillStyle = '#ffd0d8'; x.fillText(G.marker ? G.marker.label : '', ox + mk.x * sc + 8, oz + mk.z * sc + 4); }
  } else {
    const g = S.g, seen = S.seen || new Uint8Array(g.w * g.h), sc = Math.min(c.width / g.w, c.height / g.h) * .95, ox = (c.width - g.w * sc) / 2, oy = (c.height - g.h * sc) / 2;
    for (let y = 0; y < g.h; y++) for (let xx = 0; xx < g.w; xx++) { const k = y * g.w + xx; if (g.solid[k] || !seen[k]) continue; const h = g.hgt[k], l = clamp(110 + h * 18, 40, 200); x.fillStyle = `rgb(${l},${l * .85},${l * .6})`; x.fillRect(ox + xx * sc, oy + y * sc, sc + .5, sc + .5); }
    for (const D of g.doors) if (seen[D.ty * g.w + D.tx]) { x.fillStyle = D.lock ? '#c03030' : '#8a5a2a'; x.fillRect(ox + D.tx * sc + sc * .3, oy + D.ty * sc + sc * .3, sc * .4, sc * .4); }
    const ex = g.things.find(t => t.kind === 'exit'); x.fillStyle = '#ffe040'; x.fillRect(ox + ex.x / g.T * sc - 3, oy + ex.z / g.T * sc - 3, 6, 6);
    const mk = markerPos(); if (mk) { x.fillStyle = '#ff2050'; x.beginPath(); x.arc(ox + mk.x / g.T * sc, oy + mk.z / g.T * sc, 5, 0, 7); x.fill(); }
    pl._sc = sc; var px = ox + pl.x / g.T * sc, py = oy + pl.z / g.T * sc;
  }
  if (S.kind === 'ext') { px = c.width / 2; py = c.height / 2; }
  x.save(); x.translate(px, py); x.rotate(-pl.yaw); x.fillStyle = '#40ff60'; x.beginPath(); x.moveTo(0, -8); x.lineTo(5, 6); x.lineTo(-5, 6); x.fill(); x.restore();
}
const REG_COL = REGIONS.map((R, i) => `hsl(${(i * 47) % 360},28%,${38 + (i % 3) * 5}%)`);
let TRAVEL_BASE = null;
function travelBase() {
  if (TRAVEL_BASE) return TRAVEL_BASE;
  const c = cv(MAP_W * 6, MAP_H * 6), x = c.getContext('2d');
  for (let j = 0; j < MAP_H; j++) for (let i = 0; i < MAP_W; i++) {
    const k = j * MAP_W + i; let col = '#1a1a22';
    if (W.land[k]) { col = W.water[k] ? '#2a5a80' : REG_COL[W.reg[k]]; }
    x.fillStyle = col; x.fillRect(i * 6, j * 6, 6, 6);
    if (W.land[k] && !W.water[k] && W.elev[k] > .5) { x.fillStyle = `rgba(255,255,255,${(W.elev[k] - .5) * .5})`; x.fillRect(i * 6, j * 6, 6, 6); }
  }
  // the highways
  x.strokeStyle = 'rgba(40,30,30,.75)'; x.lineWidth = 2; for (const R2 of W.roads) { x.beginPath(); x.moveTo(R2.ax / CELL * 6, R2.az / CELL * 6); x.lineTo(R2.bx / CELL * 6, R2.bz / CELL * 6); x.stroke(); }
  x.strokeStyle = 'rgba(240,200,60,.6)'; x.lineWidth = .7; x.setLineDash([3, 3]); for (const R2 of W.roads) { x.beginPath(); x.moveTo(R2.ax / CELL * 6, R2.az / CELL * 6); x.lineTo(R2.bx / CELL * 6, R2.bz / CELL * 6); x.stroke(); } x.setLineDash([]);
  // region borders
  x.fillStyle = 'rgba(0,0,0,.35)'; for (let j = 0; j < MAP_H; j++) for (let i = 0; i < MAP_W - 1; i++) { const k = j * MAP_W + i; if (W.reg[k] !== W.reg[k + 1]) x.fillRect(i * 6 + 5, j * 6, 1, 6); if (j < MAP_H - 1 && W.reg[k] !== W.reg[k + MAP_W]) x.fillRect(i * 6, j * 6 + 5, 6, 1); }
  x.font = 'bold 13px VT323, monospace'; x.textAlign = 'center'; for (const R of REGIONS) { x.fillStyle = 'rgba(0,0,0,.55)'; x.fillText(R.n.toUpperCase(), R.x * MAP_W * 6 + 1, R.y * MAP_H * 6 - 7); x.fillStyle = '#f0e0b8'; x.fillText(R.n.toUpperCase(), R.x * MAP_W * 6, R.y * MAP_H * 6 - 8); }
  return TRAVEL_BASE = c;
}
function travelView(c, tm) { const z = tm.zoom || 1, vw = c.width / z, vh = c.height / z; const fx = tm.fx ?? .5, fy = tm.fy ?? .5; return { z, x0: clamp(fx * c.width - vw / 2, 0, c.width - vw), y0: clamp(fy * c.height - vh / 2, 0, c.height - vh) }; }
function drawTravel(c, tm) {
  const x = c.getContext('2d'), v = travelView(c, tm); x.imageSmoothingEnabled = false;
  x.drawImage(travelBase(), v.x0, v.y0, c.width / v.z, c.height / v.z, 0, 0, c.width, c.height);
  const tp = (cx, cy) => [((cx + .5) * 6 - v.x0) * v.z, ((cy + .5) * 6 - v.y0) * v.z], labels = [];
  for (const o of W.locs) {
    if (!isKnown(o) || !tm.filt[o.kind]) continue;
    const [px, py] = tp(o.cx, o.cy), s = o.kind === 'city' ? 4 : o.kind === 'town' ? 3 : 2;
    x.fillStyle = o.kind === 'oddity' ? '#ff80ff' : o.kind === 'dungeon' ? (o.mq ? '#ff3060' : '#c04040') : o.kind === 'city' ? '#ffe080' : o.kind === 'town' ? '#f0f0f0' : '#a0d0a0';
    x.fillRect(px - s, py - s, s * 2, s * 2); x.strokeStyle = '#000'; x.strokeRect(px - s, py - s, s * 2, s * 2);
    if (o.id === tm.sel) { x.strokeStyle = '#40ff60'; x.lineWidth = 2; x.strokeRect(px - s - 3, py - s - 3, s * 2 + 6, s * 2 + 6); x.lineWidth = 1; }
    if (v.z > 1.6 || o.kind === 'city' || o.id === tm.sel) labels.push({ o, px, py, pri: o.id === tm.sel ? 0 : o.kind === 'city' ? 1 : 2 });
  }
  // names last, most important first, never on top of each other
  x.font = '12px VT323, monospace'; x.textAlign = 'left'; const used = [];
  for (const L of labels.sort((a, b) => a.pri - b.pri)) {
    const w = x.measureText(L.o.n).width + 4, r = { x0: L.px + 3, y0: L.py - 8, x1: L.px + 3 + w, y1: L.py + 5 };
    if (used.some(u => r.x0 < u.x1 && r.x1 > u.x0 && r.y0 < u.y1 && r.y1 > u.y0)) continue; used.push(r);
    if (L.pri === 0) { x.fillStyle = 'rgba(0,0,0,.7)'; x.fillRect(r.x0, r.y0, w, 13); }
    x.fillStyle = '#000'; x.fillText(L.o.n, L.px + 5, L.py + 4); x.fillStyle = L.pri === 0 ? '#80ff90' : '#fff4d8'; x.fillText(L.o.n, L.px + 4, L.py + 3);
  }
  if (tm.hover != null && isKnown(W.locs[tm.hover])) {
    const o = W.locs[tm.hover], [hx, hy] = tp(o.cx, o.cy), t1 = o.n, t2 = (o.kind === 'dungeon' ? THEMES[o.theme].n : o.kind === 'oddity' ? 'roadside oddity' : o.kind) + ' · ' + REGIONS[o.reg].n;
    x.font = '14px VT323, monospace'; const w = Math.max(x.measureText(t1).width, x.measureText(t2).width) + 10, bx = clamp(hx + 8, 2, c.width - w - 2), by = clamp(hy - 34, 2, c.height - 34);
    x.fillStyle = 'rgba(20,12,24,.88)'; x.fillRect(bx, by, w, 32); x.strokeStyle = '#ffd060'; x.strokeRect(bx + .5, by + .5, w - 1, 31);
    x.textAlign = 'left'; x.fillStyle = '#ffe8a0'; x.fillText(t1, bx + 5, by + 14); x.fillStyle = '#c8b8d8'; x.font = '12px VT323, monospace'; x.fillText(t2, bx + 5, by + 27);
  }
  const [ppx, ppy] = tp(S.player.x / CELL - .5, S.player.z / CELL - .5); x.fillStyle = '#40ff60'; x.beginPath(); x.arc(ppx, ppy, 4, 0, 7); x.fill(); x.strokeStyle = '#000'; x.stroke();
}
function travelHit(c, tm, mx, my) {
  const v = travelView(c, tm); let best = null, bd = 12;
  for (const o of W.locs) { if (!isKnown(o) || !tm.filt[o.kind]) continue; const px = ((o.cx + .5) * 6 - v.x0) * v.z, py = ((o.cy + .5) * 6 - v.y0) * v.z, d = Math.hypot(px - mx, py - my); if (d < bd) { bd = d; best = o.id; } }
  return best;
}
function paintTitle(c) {
  if (GEN.il_title && c.width < 1280) { c.width = 1280; c.height = 800; } // the painted title is 1280x800; the drawn fallback stays 640x400
  const x = c.getContext('2d'), w = c.width, h = c.height, r = makeRng(1996);
  if (GEN.il_title) { x.drawImage(GEN.il_title, 0, 0, GEN.il_title.width / (SPRITES.il_title.n || 1), GEN.il_title.height, 0, 0, w, h); x.fillStyle = 'rgba(10,0,20,.15)'; x.fillRect(0, 0, w, h); for (const el of document.querySelectorAll('.titlecard h1, .titlecard .sub')) el.style.visibility = 'hidden'; const tc = document.querySelector('.titlecard'); if (tc) tc.style.justifyContent = 'flex-end', tc.style.paddingBottom = '7vh'; return; }
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a0820'); g.addColorStop(.55, '#3a1a4a'); g.addColorStop(.75, '#c05a40'); g.addColorStop(1, '#2a1a10'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(255,255,255,${r() * .8})`; x.fillRect(r() * w, r() * h * .5, 1, 1); }
  x.fillStyle = '#f0e8d8'; x.beginPath(); x.arc(w * .78, h * .22, 26, 0, 7); x.fill();
  // basin and range silhouettes
  for (let L = 0; L < 3; L++) { x.fillStyle = ['#2a1830', '#1e1020', '#120a10'][L]; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, h * (.62 + L * .08) - Math.abs(Math.sin(i * .012 + L * 2)) * (50 - L * 12) - r() * 4); x.lineTo(w, h); x.fill(); }
  // a ghost in the distance, waving
  x.save(); x.translate(w * .22, h * .6); x.scale(2, 2); CAST.ghost(P(x), 0); x.restore();
  // an antenna tower
  x.strokeStyle = '#100810'; x.lineWidth = 2; x.beginPath(); x.moveTo(w * .62, h * .72); x.lineTo(w * .65, h * .38); x.lineTo(w * .68, h * .72); x.stroke(); x.fillStyle = '#ff3030'; x.fillRect(w * .65 - 2, h * .38 - 4, 4, 4);
}
