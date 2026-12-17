'use strict';
// ================= DEUS EX NEVADA 3D: HUD, Chat, Infolink, DOM Modals, Conversations, Saves, Flow =================
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- speakers & painted portraits ----------
const SPK = {};
function spk(id) { return SPK[id] || { name: id, col: WHITE, voice: [600, 40] }; }
function defSpeaker(id, o) { SPK[id] = Object.assign({ name: id, col: WHITE, voice: [600, 40] }, o); }

const PORT = {};
const PORT_EL = {}; // HTMLImageElement / HTMLCanvasElement cache for instant canvas & DOM rendering
function loadPortraits3D() {
  if (typeof PORTIMG === 'undefined' || typeof Image === 'undefined') return;
  for (const k in PORTIMG) {
    const im = new Image();
    im.src = PORTIMG[k];
    PORT_EL[k] = im;
  }
}
function portraitSrc(id) {
  const s = SPK[id];
  const pk = (s && s.port && PORTIMG && PORTIMG[s.port]) ? s.port : (PORTIMG && PORTIMG[id]) ? id : null;
  if (pk) return PORTIMG[pk];
  const b = PORT[id] || (s && PORT[s.port]) || PORT._;
  return b ? bufToDataURL(b) : '';
}
function portraitDrawable(id) {
  const s = SPK[id];
  if (s && s.port && PORT_EL[s.port] && PORT_EL[s.port].complete && PORT_EL[s.port].naturalWidth) return PORT_EL[s.port];
  if (PORT_EL[id] && PORT_EL[id].complete && PORT_EL[id].naturalWidth) return PORT_EL[id];
  const b = PORT[id] || (s && PORT[s.port]) || PORT._;
  return b ? bufToCanvas(b) : null;
}

// ---------- messages, chat, infolink, logs ----------
const CHATLOG = [], CONVLOG = [];
function msg(s) { G.msg.push({ s: String(s), t: 260 }); if (G.msg.length > 5) G.msg.shift(); }
function logConv(s) { CONVLOG.push(s); if (CONVLOG.length > 400) CONVLOG.shift(); }

const CHATNAMES = [
  'propfan99', 'xX_nevada_Xx', 'linda_stan', 'area51fun', 'ghostposting', 'jc_d', 'lurker_420',
  'pilotXfan', 'yokohelps', 'trueHUMAN', 'facewatcher', 'tp_irl', 'bongripper', 'denial_main',
  'stealthonly', 'pacifist_run', 'chaos_carl', 'mallrat', 'buffering_lol', 'notacop', 'theCommittee',
  'kuma_fan', 'housewins', 'drowned_town', 'aug_enjoyer', 'skillpoints', 'nanokey', 'm4ndolin',
  'littlecarl', 'gatebox_gal', 'JBnoir', 'spookyfan', 'flatlander', 'cranial', 'vent_crawler',
  'ratking', 'mr_white_fan', 'dentonDenton', 'ASS_spotter',
];
const CHATCOL = ['#ff8080', '#80ff80', '#80c0ff', '#ffd060', '#ff80ff', '#80ffff', '#ffa060', '#c0a0ff', '#a0ff40', '#ff6090'];

function chatSay(s, auto, user) {
  if (!OPT.chat && auto) return;
  const u = user || pick(CHATNAMES);
  const c = CHATCOL[(u.length * 7 + u.charCodeAt(0)) % CHATCOL.length];
  CHATLOG.push({ u, s: String(s), c, t: G.t, f: frame });
  if (CHATLOG.length > 300) CHATLOG.shift();
  if (!auto || rnd(3) === 0) sfx('chat');
}
const CHATR = {
  kill: ['F', 'rip', 'carl NO', 'thats a body', 'he killed him', 'so much for pacifist', 'violence carl', 'skill issue (his)', 'ok that was clean'],
  civkill: ['CARL', 'that was a civilian', 'bro', 'chat is that allowed', 'the game will remember that', 'yikes'],
  ko: ['nonlethal king', 'night night', 'eepy', 'pacifist run still alive', 'clean takedown', 'he is sleeping'],
  spotted: ['HE SAW YOU', 'spotted lol', 'run', 'stealth run over', 'abort abort', 'shoot first', 'nice going', '!!!'],
  alarm: ['ALARM', 'there goes the stealth bonus', 'hit the panel carl', 'bro set off the alarm', 'wee woo wee woo'],
  hurt: ['ow', 'medkit', 'use a medkit', 'hes bleeding', 'that looked bad', 'HP'],
  death: ['RIP', 'F', 'reload', 'quickload', 'skill issue', 'carl no', 'he was so young', 'did you save'],
  smoke: ['420 aug', 'medicinal', 'bioelectric energy +20 lmao', 'hit it', 'carl the canon smoker', 'the game encourages it'],
  enter: ['new area', 'explore everything', 'check the vents', 'there are always vents', 'read the emails', 'look for codes', 'loot everything'],
  hack: ['hacker', 'im in', 'hackerman', 'read the emails', 'turn off the cameras'],
  read: ['lore', 'reading is gameplay', 'skip', 'no read it', 'write that down'],
  idle: [
    'carl?', 'what are we doing', 'try the vent', 'bro its in 3D now', 'first person deus ex!!',
    'look at the statue', 'the lighting in this', 'every room has a vent', 'imagine this on a 3dfx card',
    'save the game', 'ok but where are the pills', 'sneak', 'carl crouch', 'we love carl',
    'carl is human confirmed', 'hi chat', 'first', 'bong', 'aim for the head carl', 'shoot the lamp out',
  ],
  lockpick: ['click click', 'lockpicking skill paying off', 'just use the multitool'],
  loot: ['loot goblin', 'take it all', 'inventory tetris', 'yoink'],
};
let chatIdle = 300;
function chatReact(kind) {
  const set = CHATR[kind]; if (!set) return;
  const n = kind === 'kill' || kind === 'death' || kind === 'alarm' ? 2 + rnd(3) : 1;
  for (let k = 0; k < n; k++) setTimeout(() => chatSay(pick(set), 1), k * 350 + rnd(300));
}
function chatTick() {
  if (--chatIdle <= 0) {
    chatIdle = 400 + rnd(900);
    chatSay(pick(CHATR.idle), 1);
    if (rnd(40) === 0) chatSay(pick(['it is not 2000', 'who is watching this', 'the parcel is still in transit', 'hello carl', 'dont go below']), 1, '[[[[[');
  }
}
function viewersTick() {
  if (frame % 300 === 0) {
    const base = 40 + (G.hubIdx || 0) * 30 + (P ? P.kills * 2 + P.alarms * 5 : 0);
    G.viewers = Math.max(1, Math.round(base + Math.sin(frame / 3000) * 12 + rnd(8)));
  }
}

// ---------- infolink ----------
const IL = { q: [], cur: null };
function infolink(who, s, o = {}) {
  return new Promise(r => IL.q.push({ who, s, r, o, hub: G.hub, at: G.t }));
}
function infolinkTick() {
  const c = IL.cur;
  if (!c) {
    while (IL.q.length && (IL.q[0].hub !== G.hub || G.t - IL.q[0].at > 90) && !IL.q[0].o.keep) {
      const d = IL.q.shift(); logConv(spk(d.who).name + ' (INFOLINK): ' + d.s); d.r();
    }
    if (IL.q.length) {
      IL.cur = IL.q.shift(); IL.cur.n = 0; IL.cur.t = 0;
      sfx('infolink'); logConv(spk(IL.cur.who).name + ' (INFOLINK): ' + IL.cur.s);
    }
    return;
  }
  c.n += 1.25; c.t++;
  const len = c.s.length;
  if (c.n < len && frame % 3 === 0 && c.s[c.n | 0] !== ' ') sfx('blip', spk(c.who).voice || [600, 40]);
  if (c.n >= len && c.t > len / 1.25 + 95 + len * (IL.q.length ? .7 : 1.1)) { IL.cur = null; c.r(); }
}

// ---------- notes / codes / logins / goals ----------
function addNote(s) { if (P.notes.includes(s)) return; P.notes.unshift(s); msg('NOTE ADDED'); sfx('note'); }
function learnCode(c) { P.codes[c] = 1; }
function learnLogin(u, p) { if (!P.logins.find(l => l[0] === u && l[1] === p)) P.logins.push([u, p]); }
function goal(id, s, sec) {
  if (P.goals.find(g => g.id === id)) return;
  if (F['gd_' + id]) {
    P.goals.unshift({ id, s, done: 1, sec: !!sec, hub: G.hub });
    return;
  }
  P.goals.unshift({ id, s, done: 0, sec: !!sec, hub: G.hub });
  msg((sec ? 'SECONDARY' : 'GOAL') + ': ' + s); sfx('goal');
}
function goalDone(id, sp) {
  const already = !!F['gd_' + id];
  F['gd_' + id] = 1;
  const g = P.goals.find(g => g.id === id);
  if (!g) { if (!already && sp) giveSP(sp); return; }
  if (g.done) return;
  g.done = 1; msg('COMPLETED: ' + g.s); sfx('goal');
  if (!already && sp) giveSP(sp);
}
function goalFail(id) { const g = P.goals.find(g => g.id === id); if (g && !g.done) { g.done = -1; msg('FAILED: ' + g.s); } }
const hasGoal = id => P.goals.find(g => g.id === id);
const goalIsDone = id => !!F['gd_' + id];
const hasItem = id => !!invFind(id);
function openKeypadTarget(e) {
  const M = P.map; e.used = 1; learnCode(e.code);
  if (e.door) { const d = Object.values(M.doors).find(d => d.id === e.door); if (d) { d.unlocked = 1; openDoor(M, d, P); } }
  if (e.onOpen) e.onOpen(M, e);
  msg('ACCESS GRANTED');
}

// ---------- eyecatch banner ----------
function showEyecatch(hub, title, sub) {
  const el = $('#eye'); if (!el) return;
  el.querySelector('.hub').textContent = (hub || 'NEVADA').toUpperCase() + ' // SECTOR';
  el.querySelector('.title').textContent = (title || '').toUpperCase();
  el.querySelector('.sub').textContent = (sub || '').toUpperCase();
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
}

// ---------- DOM Window Manager (exact srtokyo UI.win pattern) ----------
function safePointerLock(el) {
  try {
    const r = el && el.requestPointerLock && el.requestPointerLock();
    if (r && typeof r.catch === 'function') r.catch(() => {});
  } catch {}
}
const UI = {
  cur: null, fns: {}, n: 0, onClose: null, onKey: null,
  open() { return !!this.cur; },
  btn(label, fn, cls = '', opts = {}) {
    const k = 'f' + (this.n++);
    this.fns[k] = fn;
    const dis = opts.dis ? ' disabled' : '';
    const ttl = opts.title ? ` title="${esc(opts.title)}"` : '';
    return `<button class="${cls}" data-k="${k}"${dis}${ttl}>${label}</button>`;
  },
  win(name, title, body, opts = {}) {
    if (!this.cur) G.ui = (G.ui || 0) + 1;
    this.cur = name;
    this.onClose = opts.onClose || null;
    this.onKey = opts.onKey || null;
    const w = $('#win');
    w.hidden = false;
    w.className = 'win ' + (opts.cls || '');
    const closeBtn = opts.noclose ? '' : this.btn('×', () => this.close(), 'x');
    w.innerHTML = `<div class="panel ${opts.wide ? 'wide' : ''} ${opts.term ? 'term' : ''}"><h2><span class="t">${title}</span>${closeBtn}</h2><div class="body">${body}</div></div>`;
    const eye = $('#eye'); if (eye) eye.classList.remove('on');
    if (document.pointerLockElement) document.exitPointerLock?.();
    clearHeldInput();
    if (opts.after) opts.after(w);
  },
  close(val) {
    const cb = this.onClose;
    this.cur = null; this.onClose = null; this.onKey = null; this.fns = {};
    const w = $('#win'); w.hidden = true; w.innerHTML = ''; w.className = '';
    if (G.ui > 0) G.ui--;
    if (cb) cb(val);
    if (!this.cur && !CV.active && P && P.map && !P.dead && G.mode === 'game' && OPT.mouselook && !window.BOT) {
      setTimeout(() => { if (!this.cur && !CV.active && P && P.map && !P.dead) safePointerLock(document.getElementById('view')); }, 10);
    }
  },
  key(e) {
    if (this.onKey && this.onKey(e)) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      if (['title', 'newgame', 'dead', 'card'].includes(this.cur)) return;
      this.close();
    }
  },
};
if (typeof document !== 'undefined') {
  const _bindWin = () => {
    const w = $('#win');
    if (w && !w._bound) {
      w._bound = 1;
      w.addEventListener('click', e => {
        const b = e.target.closest('[data-k]');
        if (b && !b.disabled && UI.fns[b.dataset.k]) { sfx('ok'); UI.fns[b.dataset.k](b, e); }
      });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _bindWin);
  else _bindWin();
}

// Helper: promise-based modal wrapper
function waitModal(renderFn) {
  return new Promise(resolve => {
    let done = false;
    const finish = v => { if (!done) { done = true; resolve(v); } };
    renderFn(finish);
  });
}

// ---------- reading (datacubes, books, signs, newspapers) ----------
async function readText(id) {
  const t = typeof id === 'string' ? TEXTS[id] : id;
  if (!t) { msg('Nothing written here.'); return; }
  const title = t.title || 'DATACUBE';
  const body = typeof t.text === 'function' ? t.text() : t.text;
  if (t.onRead) t.onRead();
  if (t.note) addNote(t.note);
  if (t.code) learnCode(t.code);
  if (t.login) learnLogin(...t.login);
  if (t.logins) for (const l of t.logins) learnLogin(...l);
  if (!F['read_' + (t.id || title)]) { F['read_' + (t.id || title)] = 1; if (rnd(3) === 0) chatReact('read'); }
  sfx('read');
  return waitModal(finish => {
    UI.win('read', esc(title), `<div class="reader-body">${esc(body)}</div><div class="foot"><span class="small">ESC / E / ENTER to close</span>${UI.btn('CLOSE', () => UI.close(1))}</div>`, {
      onClose: finish,
      onKey: e => { if (['Escape', 'Enter', 'KeyE', 'Space'].includes(e.code)) { e.preventDefault(); UI.close(1); return true; } },
    });
  });
}

// ---------- tabbed agent interface (Inventory 8x5 grid, Augs, Skills, Goals, Notes, Map, Log) ----------
const TABS = ['INVENTORY', 'AUGS', 'SKILLS', 'GOALS', 'NOTES', 'MAP', 'LOG'];
function openScreen(tab = 'inventory') {
  sfx('menu');
  let ti = Math.max(0, TABS.indexOf(tab.toUpperCase()));
  let sel = null, augSel = 0, skSel = 0;

  return waitModal(finish => {
    function render() {
      UI.fns = {};
      const tabsHtml = `<div class="tabs">${TABS.map((t, i) => UI.btn(t, () => { ti = i; render(); }, i === ti ? 'sel' : '')).join('')}</div>`;
      const T = TABS[ti];
      let body = '';
      let after = null;

      if (T === 'INVENTORY') {
        const cells = Array(GRID_W * GRID_H).fill('<div class="inv-cell"></div>').join('');
        const itemsHtml = P.inv.map(it => {
          const d = ITEMS[it.id], url = bufToDataURL(iconOf(it.id));
          const bs = P.belt.indexOf(it.uid);
          const k = 'inv_' + it.uid;
          UI.fns[k] = () => {
            if (sel && ITEMS[sel.id].mod && d.weapon && sel !== it) { applyMod(sel, it); sel = null; }
            else sel = it;
            render();
          };
          const cls = 'inv-item' + (sel === it ? ' sel' : '') + (P.held === it ? ' held' : '');
          return `<div class="${cls}" data-k="${k}" style="left:${it.x * 54 + 2}px;top:${it.y * 38 + 2}px;width:${d.w * 54 - 2}px;height:${d.h * 38 - 2}px;" title="${esc(d.name)}">
            <img src="${url}" alt="">
            ${bs >= 0 ? `<span class="badge-belt">${bs}</span>` : ''}
            ${it.n > 1 ? `<span class="badge-cnt">${it.n}</span>` : ''}
          </div>`;
        }).join('');

        let infoHtml = '';
        if (sel && P.inv.includes(sel)) {
          const d = ITEMS[sel.id];
          let extra = '';
          if (d.weapon) {
            const w = WPN[d.weapon];
            const mods = Object.entries(sel.mods || {}).filter(([, v]) => v).map(([k, v]) => k.toUpperCase() + (v > 1 ? v : '')).join(' ');
            extra = `<p class="small">DMG <b>${w.dmg * (w.pellets || 1)}</b> · SKILL <b>${SKILLS[w.skill].name.replace('WEAPONS: ', '')}</b>${w.clip ? ` · CLIP <b>${sel.clip}/${clipSize(sel)}</b>` : ''}${mods ? `<br><span class="cyan">MODS: ${mods}</span>` : ''}</p>`;
          }
          if (sel.charge !== undefined) extra += `<p class="cyan small">CHARGE ${Math.round(sel.charge)}% ${P.charged[sel.id]?.on ? '(ACTIVE)' : ''}</p>`;
          const beltBtns = !d.mod ? `<div class="row small" style="margin-top:6px;">Belt: ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(s => UI.btn(String(s), () => {
            for (let j = 0; j < 10; j++) if (P.belt[j] === sel.uid) P.belt[j] = null;
            P.belt[s] = sel.uid; msg('BELT ' + s + ': ' + d.name); render();
          }, P.belt[s] === sel.uid ? 'sel' : '')).join('')}</div>` : '<p class="hi small">Click a weapon in your grid to install this mod.</p>';
          infoHtml = `<h3>${esc(d.name)}</h3><p>${esc(d.desc || '')}</p>${extra}
            <div class="row">
              ${d.use ? UI.btn('USE', () => { useItem(sel); if (!P.inv.includes(sel)) sel = null; render(); }, 'go') : ''}
              ${(d.weapon || d.tool || d.use) ? UI.btn('EQUIP', () => { autoBelt(sel); P.held = sel; msg('EQUIPPED ' + d.name); render(); }) : ''}
              ${UI.btn('DROP', () => { if (sel.id === 'idcard' || d.quest) msg("Carl won't drop that."); else { dropItem(sel); sel = null; render(); } }, 'danger')}
            </div>${beltBtns}`;
        } else {
          const ammoList = Object.entries(P.ammo).filter(([, v]) => v > 0).map(([a, v]) => `<span>${esc(AMMO[a].name)}: <b class="hi">${v}</b></span>`).join(' · ') || '<span class="dim">No ammo</span>';
          infoHtml = `<h3>AGENT INVENTORY</h3><p class="grn">CREDITS: <b>${fmtc(P.cred)}</b></p><p class="small">${ammoList}</p><p class="small dim">Click any item to inspect, equip, bind to belt (1-0), or combine weapon mods.</p>`;
        }
        const keysHtml = Object.keys(P.keys).map(id => `<span class="cyan">${esc(KEYNAMES[id] || id)}</span>`).join(', ') || '<span class="dim">(empty)</span>';
        const p = P.parts;
        const pStr = [['HEAD', p.head], ['TORSO', p.torso], ['L ARM', p.armL], ['R ARM', p.armR], ['L LEG', p.legL], ['R LEG', p.legR]]
          .map(([n, v]) => `<span style="color:${v > 66 ? '#48ff88' : v > 33 ? '#ffd24a' : '#ff4858'}">${n} ${Math.round(v)}%</span>`).join(' · ');

        body = `<div class="cols-inv">
          <div>
            <div class="inv-grid">${cells}${itemsHtml}</div>
            <div class="box-sub small" style="margin-top:8px;"><b>HEALTH:</b> ${pStr}<br><span class="cyan">BIOELECTRIC: ${Math.round(P.bio)}%</span>${P.pillT > 0 ? ' · <span class="mag">PROP PILLS ACTIVE</span>' : ''}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div class="box-sub">${infoHtml}</div>
            <div class="box-sub small"><b>NANOKEY RING:</b> ${keysHtml}</div>
          </div>
        </div>`;
      } else if (T === 'AUGS') {
        const allIds = AUG_SLOTS.flatMap(([s]) => AUG_PAIRS[s]);
        const curId = allIds[augSel] || 'drone', curA = AUGS[curId], curL = augLvl(curId);
        const rows = AUG_SLOTS.map(([slot, nm], i) => {
          const pair = AUG_PAIRS[slot].map((id, j) => {
            const idx = i * 2 + j, l = augLvl(id), on = !!P.augOn[id];
            const k = 'aug_' + idx; UI.fns[k] = () => { augSel = idx; render(); };
            const pips = l ? `<span class="pips">${Array.from({ length: AUGS[id].max }, (_, p) => `<i class="pip ${p < l ? (on ? 'grn' : 'on') : ''}"></i>`).join('')}</span>` : '<span class="dim small">—</span>';
            return `<div class="aug-card ${l ? 'inst' : ''} ${on ? 'on' : ''} ${augSel === idx ? 'sel' : ''}" data-k="${k}"><span>${esc(AUGS[id].name)}</span>${pips}</div>`;
          }).join('');
          return `<div class="aug-row"><span class="small dim">${nm}</span>${pair}</div>`;
        }).join('');
        body = `<p class="small"><span class="cyan">BIOELECTRIC: <b>${Math.round(P.bio)}%</b></span> · UPGRADE CANISTERS: <b class="hi">${invCount('upg')}</b> · DEFAULT: <span class="grn">EYE GLOW (F1)</span>, INFOLINK</p>
          <div class="cols">
            <div>${rows}</div>
            <div class="box-sub">
              <h3>${esc(curA.name)}</h3>
              <p>${esc(curA.desc)}</p>
              <p class="small dim">${curA.passive ? 'PASSIVE' : `DRAIN: ${curA.drain}/min`} · ${curL ? `LEVEL ${curL}/${curA.max}` : 'NOT INSTALLED (Install at a Medical Bot)'}</p>
              <div class="row">
                ${curL && !curA.passive ? UI.btn(P.augOn[curId] ? 'TURN OFF' : 'TURN ON', () => { toggleAug(curId); render(); }, P.augOn[curId] ? 'danger' : 'go') : ''}
                ${curL && curL < curA.max ? UI.btn('UPGRADE (1 CANISTER)', () => { upgradeAug(curId); render(); }, 'go', { dis: !invCount('upg') }) : ''}
              </div>
            </div>
          </div>`;
      } else if (T === 'SKILLS') {
        const ids = Object.keys(SKILLS), curId = ids[skSel], curS = SKILLS[curId], curL = sk(curId);
        const rows = ids.map((id, i) => {
          const l = sk(id), s = SKILLS[id];
          const pips = Array.from({ length: 3 }, (_, k) => `<i class="pip ${k < l ? 'on' : ''}"></i>`).join('');
          return UI.btn(`<span style="display:flex;justify-content:space-between;align-items:center;gap:12px;"><span>${esc(s.name)}</span><span class="pips">${pips} <i class="small dim" style="min-width:86px;text-align:right;">${SKILL_LV[l]}</i></span></span>`, () => { skSel = i; render(); }, i === skSel ? 'sel wide' : 'wide');
        }).join('');
        body = `<p>SKILL POINTS AVAILABLE: <b class="hi">${P.sp}</b></p>
          <div class="cols">
            <div class="list">${rows}</div>
            <div class="box-sub">
              <h3>${esc(curS.name)}</h3>
              <p>${esc(curS.desc)}</p>
              <p>${curL < 3 ? `NEXT LEVEL: <b class="hi">${SKILL_LV[curL + 1]}</b> (${curS.cost[curL]} SP)` : '<b class="grn">MASTERED</b>'}</p>
              ${curL < 3 ? UI.btn('UPGRADE SKILL', () => { buySkill(curId); render(); }, 'go', { dis: P.sp < curS.cost[curL] }) : ''}
            </div>
          </div>`;
      } else if (T === 'GOALS') {
        const fmt = g => `<p class="${g.done ? 'dim' : ''}">${g.done === 1 ? '<b class="grn">[DONE]</b> ' : g.done === -1 ? '<b class="red">[FAIL]</b> ' : '<b class="hi">[ACTIVE]</b> '}${esc(g.s)}</p>`;
        const prim = P.goals.filter(g => !g.sec).map(fmt).join('') || '<p class="dim">No active primary goals.</p>';
        const sec = P.goals.filter(g => g.sec).map(fmt).join('') || '<p class="dim">No secondary goals.</p>';
        body = `<div class="list"><h3>PRIMARY GOALS</h3>${prim}<h3>SECONDARY GOALS</h3>${sec}</div>`;
      } else if (T === 'NOTES') {
        body = `<div class="list">${P.notes.length ? P.notes.map(n => `<div class="box-sub" style="margin-bottom:4px;">• ${esc(n)}</div>`).join('') : '<p class="dim">Codes, logins and clues you discover appear here automatically.</p>'}</div>`;
      } else if (T === 'MAP') {
        body = `<p class="hi">${esc(P.map.d.name || P.map.id)} <span class="small dim">— ${esc(P.map.d.sub || '')}</span></p><canvas id="amap" width="720" height="420"></canvas><p class="small dim">Cyan: walls · Gold: doors · Brown: vents · Green: exits · Red arrow: Carl</p>`;
        after = () => drawAutomap3D($('#amap'));
      } else if (T === 'LOG') {
        body = `<div class="list">${CONVLOG.slice(-80).reverse().map(l => `<div class="small" style="border-bottom:1px solid rgba(52,104,154,.2);padding:2px 0;">${esc(l)}</div>`).join('') || '<p class="dim">No transmissions recorded yet.</p>'}</div>`;
      }

      UI.win('agent', `AGENT INTERFACE // ${T}`, `${tabsHtml}${body}<div class="foot"><span class="small dim">[TAB] Next Tab · [ESC] Resume</span>${UI.btn('RESUME', () => UI.close())}</div>`, {
        wide: true, after, onClose: finish,
        onKey: e => {
          if (e.code === 'Tab') { e.preventDefault(); ti = (ti + (e.shiftKey ? TABS.length - 1 : 1)) % TABS.length; sfx('move'); render(); return true; }
          if (e.code === 'KeyI' && T === 'INVENTORY') { e.preventDefault(); UI.close(); return true; }
          if (e.code === 'KeyM' && T === 'MAP') { e.preventDefault(); UI.close(); return true; }
          if (e.code === 'KeyG' && T === 'GOALS') { e.preventDefault(); UI.close(); return true; }
          if (e.code === 'KeyL' && T === 'LOG') { e.preventDefault(); UI.close(); return true; }
        },
      });
    }
    render();
  });
}

function drawAutomap3D(cv) {
  if (!cv || !P || !P.map) return;
  const M = P.map, x = cv.getContext('2d');
  x.fillStyle = '#040812'; x.fillRect(0, 0, cv.width, cv.height);
  const s = Math.min((cv.width - 20) / M.w, (cv.height - 20) / M.h);
  const ox = (cv.width - M.w * s) / 2, oy = (cv.height - M.h * s) / 2;
  for (let ty = 0; ty < M.h; ty++) for (let tx = 0; tx < M.w; tx++) {
    const i = ty * M.w + tx; if (!M.seen[i]) continue;
    const t = M.t[i];
    x.fillStyle = t === T_WALL ? '#4a7ab0' : t === T_DOOR ? '#ffd24a' : t === T_WATER || t === T_DEEP ? '#1a4a8a' : t === T_VENT ? '#a87838' : t === T_WIN || t === T_FENCE ? '#3a6a8a' : '#142038';
    x.fillRect(ox + tx * s, oy + ty * s, Math.ceil(s), Math.ceil(s));
  }
  for (const e of M.ents) {
    if (e.k === 'exit' && M.seen[(e.y | 0) * M.w + (e.x | 0)]) {
      x.fillStyle = '#40ff80'; x.fillRect(ox + e.x * s - 2, oy + e.y * s - 2, 5, 5);
    }
  }
  // Carl position + facing arrow
  const px = ox + P.x * s, py = oy + P.y * s;
  x.fillStyle = '#ff4050';
  x.beginPath(); x.arc(px, py, Math.max(3, s * .45), 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#ffd24a'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(P.aim) * Math.max(10, s * 1.6), py + Math.sin(P.aim) * Math.max(10, s * 1.6)); x.stroke();
}

function dropItem(it) {
  const M = P.map; removeItem(it, it.n || 1);
  spawnEnt(M, { k: 'item', item: it.id, n: it.n || 1, x: P.x + Math.cos(P.aim) * .6, y: P.y + Math.sin(P.aim) * .6, data: it });
  sfx('drop');
}
function applyMod(mod, wit) {
  const w = WPN[ITEMS[wit.id].weapon];
  if (!w.mods) { msg("That weapon can't be modified."); return; }
  const k = ITEMS[mod.id].mod; wit.mods = wit.mods || {};
  if (['las', 'sil', 'sco'].includes(k) && wit.mods[k]) { msg('Already has one.'); return; }
  if ((wit.mods[k] || 0) >= 5) { msg('Maxed out.'); return; }
  wit.mods[k] = (wit.mods[k] || 0) + 1;
  removeItem(mod); msg(ITEMS[mod.id].name + ' -> ' + w.name); sfx('get');
}

// ---------- computers, ATMs, security terminals (with real timed hacking + trace!) ----------
function computerUI(e) {
  const C = e.comp || { accounts: [], banner: 'PRETEND SOFT TERMINAL' }; e.comp = C;
  const kind = e.p === 'atm' ? 'ATM' : e.p === 'seccomp' ? 'SECURITY' : 'COMPUTER';
  const known = P.logins.filter(([u]) => C.accounts.some(a => a[0].toLowerCase() === u.toLowerCase()));
  sfx('boot');
  let view = 'login', acct = null, mailId = null, err = '', hacked = false, hackT = 0, detect = 0, timer = null;

  return waitModal(finish => {
    const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };
    const closeTerm = r => { stopTimer(); UI.close(r); };

    function tryLogin(u, p) {
      const a = C.accounts.find(a => a[0].toLowerCase() === u.toLowerCase() && a[1].toLowerCase() === p.toLowerCase());
      if (a) { acct = a; view = 'menu'; err = ''; sfx('ok'); learnLogin(a[0], a[1]); render(); return true; }
      err = 'LOGIN INCORRECT'; sfx('locked'); render(); return false;
    }

    function startHack() {
      view = 'hacking'; let prog = 0; sfx('hack'); render();
      stopTimer();
      timer = setInterval(() => {
        prog += 0.05 * (.3 + sk('computer') * .25) / (1 + (C.hackStr || .3));
        const bar = $('#hackbar'); if (bar) bar.style.width = Math.min(100, Math.round(prog * 100)) + '%';
        if (prog >= 1) {
          stopTimer(); hacked = true; view = 'menu'; acct = null;
          hackT = 9 + sk('computer') * 7; detect = 0; sfx('ok'); chatReact('hack');
          if (!e.hackedOnce) { e.hackedOnce = 1; P.xp.hack = (P.xp.hack || 0) + 1; }
          render();
          timer = setInterval(() => {
            detect += 0.1 / hackT;
            const tb = $('#tracebar'); if (tb) tb.style.width = Math.min(100, Math.round(detect * 100)) + '%';
            if (detect >= 1) {
              stopTimer(); msg('TRACE COMPLETE. DISCONNECTED.'); sfx('alarm'); hurtPlayer(4, 'zap');
              if (C.alarmOnTrace) triggerAlarm(P.map, e, P.x, P.y, C.team || 'fatco');
              closeTerm('traced');
            }
          }, 100);
        }
      }, 50);
    }

    function render() {
      UI.fns = {};
      const title = esc(C.banner || (kind === 'ATM' ? 'PRETEND BANK ATM' : kind === 'SECURITY' ? 'FATCO SECURITY NET' : 'PRETEND SOFT OS 2.1'));
      let body = '';
      if (view === 'hacking') {
        body = `<p class="grn">INTRUSION IN PROGRESS... BYPASSING AUTHENTICATION</p>
          <div style="background:#082414;border:1px solid #40d880;height:20px;margin:12px 0;"><div id="hackbar" style="background:#40ff88;height:100%;width:0%;"></div></div>
          <p class="small dim">${Array.from({ length: 6 }, () => Math.random().toString(16).slice(2, 30)).join('<br>')}</p>`;
      } else if (view === 'login') {
        const knownHtml = known.length ? `<div style="margin-top:10px;"><p class="small">KNOWN LOGINS (FROM NOTES):</p><div class="row">${known.map(([u, p]) => UI.btn(`${esc(u.toUpperCase())} / ${esc(p.toUpperCase())}`, () => tryLogin(u, p), 'go')).join('')}</div></div>` : '';
        body = `<div class="row"><label>USER: <input id="t_user" autocomplete="off"></label><label>PASS: <input id="t_pass" type="password" autocomplete="off"></label></div>
          ${err ? `<p class="red">${err}</p>` : ''}
          ${knownHtml}
          <div class="foot">
            <div class="row">
              ${UI.btn('LOGIN', () => tryLogin($('#t_user').value.trim(), $('#t_pass').value.trim()), 'go')}
              ${sk('computer') > 0 ? UI.btn('HACK TERMINAL', startHack, 'danger') : '<span class="small dim">Computer skill needed to hack</span>'}
            </div>
            ${UI.btn('LOGOUT', () => closeTerm('out'))}
          </div>`;
      } else if (view === 'menu') {
        const opt = acct ? (acct[2] || {}) : {
          mail: C.accounts.flatMap(a => (a[2] || {}).mail || []),
          special: C.accounts.flatMap(a => (a[2] || {}).special || []),
          atm: C.accounts.reduce((s, a) => s + ((a[2] || {}).atm || 0), 0),
        };
        const traceHtml = hacked ? `<div class="row between"><span class="red">TRACE PROGRESS</span><div style="flex:1;background:#2a0a0a;border:1px solid #ff4040;height:12px;"><div id="tracebar" style="background:#ff4040;height:100%;width:${Math.round(detect * 100)}%;"></div></div></div>` : '';
        const mailHtml = (opt.mail || []).map(id => {
          const m = MAIL[id]; if (!m) return '';
          return UI.btn(`<b>${esc((m.from || '').toUpperCase())}</b> — ${esc(m.subj || '')}`, () => {
            view = 'mail'; mailId = id;
            if (!F['mail_' + id]) { F['mail_' + id] = 1; if (m.onRead) m.onRead(); if (m.note) addNote(m.note); if (m.login) learnLogin(...m.login); }
            sfx('read'); render();
          }, 'wide');
        }).join('');
        const specHtml = (opt.special || []).map(([label, fn, cond]) => {
          if (cond && !cond()) return '';
          return UI.btn('> ' + esc(label.toUpperCase()), () => { const r = fn(e); if (r) msg(r); sfx('switch'); render(); }, 'go wide');
        }).join('');
        let atmHtml = '';
        if (opt.atm) {
          const left = opt.atm - (e.withdrawn || 0);
          atmHtml = UI.btn(left > 0 ? 'WITHDRAW ' + fmtc(left) : 'ACCOUNT EMPTY', () => { P.cred += left; e.withdrawn = opt.atm; msg('+' + fmtc(left)); sfx('vend'); render(); }, 'go wide', { dis: left <= 0 });
        }
        body = `${traceHtml}<p class="small">LOGGED IN AS: <b>${acct ? esc(acct[0].toUpperCase()) : 'ROOT (HACKED)'}</b></p>
          ${mailHtml ? `<p class="small">MAIL:</p><div class="list">${mailHtml}</div>` : ''}
          ${specHtml ? `<p class="small" style="margin-top:8px;">SYSTEM CONTROLS:</p><div class="list">${specHtml}</div>` : ''}
          ${atmHtml}
          <div class="foot"><span></span>${UI.btn('LOGOUT', () => closeTerm('out'))}</div>`;
      } else if (view === 'mail') {
        const m = MAIL[mailId];
        const mtxt = typeof m.text === 'function' ? m.text() : m.text;
        body = `<p class="small">FROM: <b>${esc(m.from || '')}</b> · TO: <b>${esc(m.to || '')}</b><br>SUBJ: <b>${esc(m.subj || '')}</b></p>
          <div class="reader-body" style="color:#a8ffc8;border-color:#40c070;">${esc(mtxt)}</div>
          <div class="foot">${UI.btn('< BACK', () => { view = 'menu'; render(); })}${UI.btn('LOGOUT', () => closeTerm('out'))}</div>`;
      }

      UI.win('comp', title, body, {
        term: true, wide: true,
        onClose: v => { stopTimer(); finish(v); },
        after: () => {
          const u = $('#t_user'), p = $('#t_pass');
          if (u) {
            u.focus();
            u.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); p.focus(); } };
            p.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); tryLogin(u.value.trim(), p.value.trim()); } };
          }
        },
      });
    }
    render();
  });
}

// ---------- keypad ----------
function keypadUI(e) {
  let typed = '', res = ''; sfx('menu');
  return waitModal(finish => {
    function press(k) {
      sfx('beep');
      if (k === 'C') { typed = ''; res = ''; render(); return; }
      if (k === '#') {
        if (typed === String(e.code)) {
          res = 'ACCEPTED'; sfx('ok'); render();
          setTimeout(() => { UI.close('ok'); openKeypadTarget(e); }, 280);
        } else { res = 'DENIED'; typed = ''; sfx('locked'); render(); }
        return;
      }
      if (typed.length < 8) { typed += k; res = ''; render(); }
    }
    function render() {
      UI.fns = {};
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '#'];
      const knownCodes = Object.keys(P.codes);
      const body = `<div class="kp-screen" style="color:${res === 'DENIED' ? '#ff4858' : '#58ff90'}">${res || typed.replace(/./g, '*') || '----'}</div>
        <div class="kp-grid">${keys.map(k => UI.btn(k, () => press(k))).join('')}</div>
        ${knownCodes.length ? `<p class="small dim" style="margin-top:8px;">Known codes: ${knownCodes.map(c => UI.btn(c, () => { typed = c; press('#'); })).join('')}</p>` : ''}
        <div class="foot">
          ${hasItem('multitool') ? UI.btn('BYPASS (MULTITOOL)', () => { UI.close('bypass'); useTools(P.map, e, 'multi', () => openKeypadTarget(e)); }, 'go') : '<span></span>'}
          ${UI.btn('CANCEL', () => UI.close('out'))}
        </div>`;
      UI.win('keypad', esc(e.label || 'SECURITY KEYPAD'), body, {
        onClose: finish,
        onKey: ev => {
          if (/^[0-9]$/.test(ev.key)) { press(ev.key); return true; }
          if (ev.code === 'Backspace') { typed = typed.slice(0, -1); render(); return true; }
          if (ev.code === 'Enter') { press('#'); return true; }
        },
      });
    }
    render();
  });
}

// ---------- shop / medbot / repairbot ----------
function shopUI(shop) {
  sfx('menu');
  const stock = (shop.items || []).map(r => r.slice());
  // Stock Riot Prod charger cells at gear/ammo/tech vendors if not already listed
  const sellsGear = stock.some(([id]) => id === 'a_tdart' || id === 'multitool' || id === 'a_10mm');
  if (sellsGear && !stock.some(([id]) => id === 'a_prodcell')) stock.push(['a_prodcell', 35, 4]);
  const shopKey = (shop.name || 'VENDOR') + '|';
  return waitModal(finish => {
    function render() {
      UI.fns = {};
      const rows = stock.map(([id, price, qty], k) => {
        const d = ITEMS[id];
        const skey = shopKey + id + '|' + k;
        const bought = (F.shopBought && F.shopBought[skey]) || 0;
        const left = qty === undefined ? 99 : Math.max(0, qty - bought);
        return `<div class="row between">${UI.btn(`${esc(d ? d.name : id)}${qty !== undefined ? ` (${left})` : ''}`, () => {
          if (left <= 0) return;
          if (P.cred < price) { msg('Not enough credits.'); sfx('locked'); return; }
          if (!giveItem(id, 1)) return;
          P.cred -= price;
          if (qty !== undefined) {
            if (!F.shopBought) F.shopBought = {};
            F.shopBought[skey] = bought + 1;
          }
          sfx('vend');
          if (shop.onBuy) shop.onBuy(id);
          render();
        }, 'wide', { dis: left <= 0 || P.cred < price, title: d?.desc })}<span class="${P.cred >= price ? 'hi' : 'red'}">${fmtc(price)}</span></div>`;
      }).join('');
      UI.win('shop', esc(shop.name || 'VENDOR'), `<p class="grn">YOUR CREDITS: <b>${fmtc(P.cred)}</b></p><div class="list">${rows}</div><div class="foot"><span></span>${UI.btn('DONE', () => UI.close())}</div>`, { wide: true, onClose: finish });
    }
    render();
  });
}

function medbotUI() {
  sfx('menu');
  return waitModal(finish => {
    function render() {
      UI.fns = {};
      const cans = P.inv.filter(it => it.id === 'aug');
      const canHtml = cans.length ? cans.map(it => {
        const slot = it.slot || 'legs';
        const pair = it.pair || AUG_PAIRS[slot] || AUG_PAIRS.legs;
        const slotName = (AUG_SLOTS.find(s => s[0] === slot) || [, slot.toUpperCase()])[1];
        const occupied = pair.some(a => augLvl(a));
        return `<div class="box-sub" style="margin-top:6px;"><p class="hi small">${slotName} CANISTER ${occupied ? '(SLOT OCCUPIED)' : '— CHOOSE ONE:'}</p>
          <div class="row">${pair.map(id => UI.btn(`<b>${esc(AUGS[id].name)}</b><br><span class="small dim">${esc(AUGS[id].desc)}</span>`, () => {
            installAug(id); removeItem(it); render();
          }, 'wide', { dis: occupied })).join('')}</div></div>`;
      }).join('') : '<p class="dim">No augmentation canisters in inventory.</p>';
      UI.win('medbot', 'MEDICAL BOT', `${UI.btn('HEAL ALL WOUNDS (FREE)', () => { for (const k in P.parts) P.parts[k] = 100; sfx('heal'); msg('Healed.'); render(); }, 'go wide')}
        <h3 style="margin-top:12px;">AUGMENTATION CANISTERS (${cans.length})</h3>${canHtml}
        <div class="foot"><span></span>${UI.btn('DONE', () => UI.close())}</div>`, { wide: true, onClose: finish });
    }
    render();
  });
}

async function repairUI(e) {
  if (P.bio >= 100) { msg('Energy is full.'); return; }
  if ((e.charges === undefined ? (e.charges = 3) : e.charges) <= 0) { msg('REPAIR BOT: RECHARGING. COME BACK LATER.'); return; }
  e.charges--; P.bio = 100; sfx('power');
  msg('BIOELECTRIC ENERGY RESTORED (' + e.charges + ' charges left)');
}

// ---------- conversations (cinematic bottom bar + big painted anime portraits!) ----------
const CV = { who: null, line: '', n: 0, opts: null, sel: 0, left: null, active: 0, vignette: null, _adv: null, _pick: null };
let CONVLOCK = Promise.resolve();
function startConv(id, e) {
  const p = CONVLOCK.then(() => startConv1(id, e));
  CONVLOCK = p.catch(() => {});
  return p;
}
async function startConv1(id, e) {
  const fn = typeof id === 'function' ? id : CONV[id];
  if (!fn) { msg('...'); return; }
  if (document.pointerLockElement) document.exitPointerLock?.();
  clearHeldInput();
  CV.active = 1; CV.e = e; CV.left = (e && (e.port || e.id)) || CV.left || null;
  if (e) { e.prevState = e.state; e.state = 'talk'; e.face = angTo(e, P); }
  const eye = $('#eye'); if (eye) eye.classList.remove('on');
  const el = $('#conv-overlay'); if (el) { el.hidden = false; el.className = CV.vignette ? 'vignette' : ''; }
  try { await fn(e); } catch (er) { console.error(er); }
  finally {
    CV.active = 0; CV.who = null; CV.opts = null; CV._adv = null; CV._pick = null;
    if (!CV.vignette && el) el.hidden = true;
    if (e && e.state === 'talk') e.state = e.prevState === 'talk' ? 'idle' : (e.prevState || 'idle');
    if (e) e.met = (e.met || 0) + 1;
    if (!CV.vignette && !UI.open() && P && P.map && !P.dead && G.mode === 'game' && OPT.mouselook && !window.BOT) {
      setTimeout(() => { if (!UI.open() && !CV.active) safePointerLock(document.getElementById('view')); }, 10);
    }
  }
}

function renderConvOverlay() {
  const el = $('#conv-overlay'); if (!el || !CV.active) return;
  const who = CV.who, s = spk(who || 'N');
  const vigHtml = CV.vignette ? `<div class="conv-banner"><h2>${esc(CV.vignette.title || '')}</h2>${CV.vignette.sub ? `<p>${esc(CV.vignette.sub)}</p>` : ''}</div>` : '';
  const leftWho = CV.vignette && CV.vigLeft ? CV.vigLeft : CV.left;
  const rightWho = CV.vignette
    ? (CV.vigLeft ? (CV.vigRight || (who && who !== 'N' && who !== CV.vigLeft ? who : null)) : (who === 'CARL' ? 'CARL' : null))
    : 'CARL';
  const leftSrc = leftWho && leftWho !== 'CARL' ? portraitSrc(leftWho) : '';
  const rightSrc = rightWho ? portraitSrc(rightWho) : '';
  const stageHtml = `<div class="conv-stage">
    ${leftSrc ? `<div class="conv-port ${who === leftWho ? 'speaking' : ''}"><img src="${leftSrc}" alt=""><div class="pname" style="color:${cssOf(spk(leftWho).col)}">${esc(spk(leftWho).name)}</div></div>` : '<div></div>'}
    ${rightSrc ? `<div class="conv-port ${who === rightWho ? 'speaking' : ''}"><img src="${rightSrc}" alt=""><div class="pname" style="color:${cssOf(spk(rightWho).col)}">${esc(spk(rightWho).name)}</div></div>` : '<div></div>'}
  </div>`;

  let boxHtml = '';
  if (CV.opts) {
    boxHtml = `<div class="conv-opts">${CV.opts.map((o, k) => `<button class="${k === CV.sel ? 'sel' : ''}" data-c="${k}"${o.dis ? ' disabled' : ''}><span class="num">${k + 1}.</span><span>${esc(o.t)}</span></button>`).join('')}</div>`;
  } else {
    const shown = CV.line.slice(0, CV.n | 0);
    const done = CV.n >= CV.line.length;
    boxHtml = `${who !== 'N' ? `<div class="conv-speaker" style="color:${cssOf(s.col)}">${esc(s.name)}</div>` : ''}
      <div class="conv-line ${who === 'N' ? 'narr' : ''}">${esc(shown)}${done ? '<span class="conv-cont">[CLICK / SPACE] ▼</span>' : ''}</div>`;
  }
  el.innerHTML = `${vigHtml}${stageHtml}<div class="conv-box" id="conv-box">${boxHtml}</div>`;
  const box = $('#conv-box');
  if (box) {
    box.onclick = ev => {
      const b = ev.target.closest('[data-c]');
      if (b && CV._pick && !b.disabled) { CV._pick(+b.dataset.c); return; }
      if (!CV.opts && CV._adv) CV._adv();
    };
  }
}

function convKey(e) {
  if (!CV.active) return;
  if (CV.opts) {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      do CV.sel = (CV.sel + 1) % CV.opts.length; while (CV.opts[CV.sel].dis);
      sfx('move'); renderConvOverlay();
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      do CV.sel = (CV.sel + CV.opts.length - 1) % CV.opts.length; while (CV.opts[CV.sel].dis);
      sfx('move'); renderConvOverlay();
    } else if (/^Digit[1-9]$/.test(e.code)) {
      const k = +e.code.slice(5) - 1;
      if (CV.opts[k] && !CV.opts[k].dis && CV._pick) CV._pick(k);
    } else if (['Enter', 'Space', 'KeyE'].includes(e.code)) {
      if (CV._pick && CV.opts[CV.sel] && !CV.opts[CV.sel].dis) CV._pick(CV.sel);
    }
  } else if (['Enter', 'Space', 'KeyE', 'KeyJ'].includes(e.code)) {
    if (CV._adv) CV._adv();
  }
}

async function T(who, line) {
  CV.who = who; CV.line = String(line); CV.n = 0; CV.opts = null;
  if (CV.vignette && CV.vigLeft) {
    if (who !== 'N' && who !== CV.vigLeft) CV.vigRight = who;
  } else if (who !== 'CARL' && who !== 'N') {
    CV.left = who;
  }
  logConv((who === 'N' ? '' : spk(who).name + ': ') + line);
  const v = spk(who).voice || [600, 40];
  let finished = false, lastBeep = -1;
  return new Promise(resolve => {
    let iv = null;
    const finish = () => {
      if (finished) return;
      if (CV.n < CV.line.length) { CV.n = CV.line.length; renderConvOverlay(); return; }
      finished = true; clearInterval(iv); CV._adv = null; sfx('tick'); resolve();
    };
    CV._adv = finish;
    renderConvOverlay();
    iv = setInterval(() => {
      if (CV.n < CV.line.length) {
        CV.n = Math.min(CV.line.length, CV.n + 2.2 * (OPT.textSpeed || 1));
        const ci = CV.n | 0;
        if (ci !== lastBeep && ci % 3 === 0 && CV.line[ci] && CV.line[ci] !== ' ' && who !== 'N') sfx('blip', v);
        lastBeep = ci;
        renderConvOverlay();
      }
    }, 24);
  });
}
const N2 = line => T('N', line);

function denialBonus(t) {
  F.denialUsed = F.denialUsed || {};
  if (F.denialUsed[t]) return;
  F.denialUsed[t] = 1;
  giveSP(100, 'denial');
  chatSay(pick(['HE COMMITTED', 'DENIAL WORKS', 'the bit. he stayed in the bit']), 1);
}

async function C(opts) {
  const list = opts.map((o, i) => typeof o === 'string' ? { t: o, i } : Object.assign({ i }, o)).filter(o => !o.if || o.if());
  const shown = list.map(o => {
    if (o.req) {
      const [s, l] = o.req;
      const ok = (SKILLS[s] ? sk(s) : augLvl(s)) >= l;
      return Object.assign({}, o, { t: '[' + (SKILLS[s] ? SKILLS[s].name.replace('WEAPONS: ', '') : AUGS[s].name) + '] ' + o.t, dis: !ok });
    }
    return o;
  }).filter(o => !(o.dis && o.hide));
  CV.opts = shown; CV.sel = Math.max(0, shown.findIndex(o => !o.dis)); CV.line = ''; CV.who = 'CARL';
  return new Promise(resolve => {
    CV._pick = k => {
      const o = shown[k] || shown[0];
      CV._pick = null; CV.opts = null; sfx('ok');
      logConv('> ' + o.t);
      if (/^\[DENIAL\]/.test(o.t)) denialBonus(o.t);
      resolve(o.i);
    };
    renderConvOverlay();
  });
}

// ---------- fullscreen cards (Disk Swap & Endings) ----------
function showCard(lines, t = 0, o = {}) {
  const arr = [].concat(lines);
  return waitModal(finish => {
    const html = arr.map((l, i) => i === 0 && l ? `<div class="head" style="color:${o.col ? cssOf(o.col) : '#ffd24a'}">${esc(l)}</div>` : `<div>${esc(l || ' ')}</div>`).join('');
    UI.win('card', '', `<div class="card-wrap"><div class="card-lines">${html}</div>${UI.btn('CONTINUE ›', () => UI.close(1), 'go center')}</div>`, {
      cls: 'cards', noclose: true, onClose: finish,
      onKey: e => { if (['Enter', 'Space', 'KeyE', 'Escape'].includes(e.code)) { e.preventDefault(); UI.close(1); return true; } },
    });
    if (t > 0) setTimeout(() => { if (UI.cur === 'card') UI.close(1); }, t * 17);
  });
}

async function pages(lines, col) {
  const chunks = [];
  let cur = [];
  for (const l of lines) {
    if (cur.length >= 9 && !l) { chunks.push(cur); cur = []; }
    else cur.push(l);
  }
  if (cur.length) chunks.push(cur);
  for (const ch of chunks) await showCard(ch, 0, { col });
}

function banner(s, t = 120) { msg(s); }

async function diskSwap(n, label) {
  G.noSave = 1; await fadeOut(.08); sfx('disk');
  await showCard(['PLEASE INSERT DISK ' + n, '', label || '', '', '(PRESS ENTER TO CONTINUE)'], 0, { col: hex('#ffd24a') });
  G.noSave = 0; post.fade = 0;
}

// ---------- travel, exits, worldTick ----------
function gotoMap(id, at, o = {}) {
  const prev = P.map;
  if (prev) {
    MAPSTATE[prev.id] = snapMap(prev);
    if (P.carry) { const b = P.carry; P.carry = null; b.hidden = 0; b.carried = 0; b.x = P.x; b.y = P.y; }
  }
  const M = buildMap(id); restoreMap(M, MAPSTATE[id]); saveFixups(M);
  P.map = M; G.mapId = id; G.mode = 'game';
  const sp = (at && M.ents.find(e => (e.k === 'spawn' || e.k === 'exit') && e.id === at))
    || M.ents.find(e => e.k === 'spawn' && e.id === 'start')
    || M.ents.find(e => e.k === 'spawn');
  if (sp) {
    P.x = sp.px !== undefined ? sp.px : sp.x + .5;
    P.y = sp.py !== undefined ? sp.py : sp.y + .5;
    if (sp.face !== undefined) P.aim = P.face = sp.face;
    if (sp.k === 'exit' && sp.out) { P.x += sp.out[0]; P.y += sp.out[1]; }
  }
  if (o.x !== undefined) { P.x = o.x; P.y = o.y; }
  if (M.id === 'akiba_canal' && P.x > 50) {
    const d = Object.values(M.doors).find(dd => dd.id === 'gbservice');
    if (d) d.unlocked = 1;
  }
  P.yaw = yawFromDxAng(P.aim); P.pitch = 0; P.zHeight = 0; P.vy = 0; P.ground = true;
  P.crouch = 0; P.busy = null; P.drone = null; delete P.augOn.drone; post.shake = 0;
  M.visDirty = 1; M.geoDirty = 1;
  G.hub = M.d.hub || G.hub;
  if (M.d.music && OPT.music) music(M.d.music);
  if (M.d.title && M.d.title !== G.lastTitle) {
    G.lastTitle = M.d.title; G.hubName = M.d.title; G.hubSub = M.d.sub || '';
    showEyecatch(HUBS[G.hub]?.name || G.hub, M.d.title, M.d.sub);
  }
  const first = !F['visited_' + id]; F['visited_' + id] = 1;
  if (first && rnd(2) === 0) chatReact('enter');
  if (M.d.enter) run(() => M.d.enter(M, first));
  if (first && M.d.first) run(() => M.d.first(M));
  computeVis(M, P.x, P.y);
  return M;
}

function checkExits(M) {
  for (const e of M.ents) {
    if (e.k === 'exit' && !e.frobbable && !e.off && !(e.crouch && !P.crouch)) {
      const w = e.w || 1, h = e.h || 1;
      if (P.x >= e.x && P.x < e.x + w && P.y >= e.y && P.y < e.y + h) {
        if (e.when && !e.when()) { if (!e.warned) { e.warned = 1; msg(e.no || "Can't go that way yet."); } continue; }
        e.warned = 0;
        if (e.fn) { run(() => e.fn(M, e)); return; }
        if (e.to === M.id) {
          const sp = M.ents.find(s => s.k === 'spawn' && s.id === e.at);
          if (sp) { P.x = sp.x + .5; P.y = sp.y + .5; if (sp.face !== undefined) { P.aim = sp.face; P.yaw = yawFromDxAng(P.aim); } M.visDirty = 1; sfx('door'); }
          return;
        }
        gotoMap(e.to, e.at);
        return;
      } else e.warned = 0;
    }
  }
}

function worldTick(M, cutscene) {
  G.t += DT; M.time += DT; pathBudget = 3;
  for (const e of M.ents.slice()) {
    if (e.gone) continue;
    if (e.k === 'npc') updateNPC(M, e);
    else if (e.k === 'proj') updateProj(M, e);
  }
  updateSecurity(M);
  for (const f of M.fx) f.t--;
  M.fx = M.fx.filter(f => f.t > 0);
  for (const n of M.noise) n.t--;
  M.noise = M.noise.filter(n => n.t > 0);
  if (M.d.tick) M.d.tick(M);
  if (!cutscene && typeof musicTick === 'function') musicTick(M);
  if (HUBS[G.hub] && HUBS[G.hub].tick) HUBS[G.hub].tick(M);
}

// ---------- saves ----------
const rle = a => { let s = '', c = a[0], n = 0; for (let i = 0; i <= a.length; i++) { if (i < a.length && a[i] === c && n < 9999) n++; else { s += c + ':' + n + ','; c = a[i]; n = 1; } } return s; };
const unrle = (s, len) => { const a = new Uint8Array(len); let i = 0; for (const part of s.split(',')) { if (!part) continue; const [c, n] = part.split(':').map(Number); a.fill(c, i, i + n); i += n; } return a; };
function saveFixups(M) {
  if (F.evidence && !F.gearBack && M.id !== 'det_cells' && typeof recoverGear === 'function') {
    recoverGear();
    setTimeout(() => infolink('YOKO', "Carl, somebody left your things in a bag outside ops. Your card too. I didn't ask who."), 1200);
  }
  if (F.peace) {
    if (!F.bongTo) F.bongTo = 'peace';
    F.gbBadge = 1;
    learnCode('8008');
    if (typeof rel === 'function') { rel('redchat', 'lurker', 0); rel('lurker', 'redchat', 0); }
    for (const gid of ['ak_bongq', 'ak_way']) {
      F['gd_' + gid] = 1;
      const g = P && P.goals && P.goals.find(x => x.id === gid);
      if (g && !g.done) g.done = 1;
    }
    const truceNote = 'Red Chat & Lurkers truce: Gatebox employee badge acquired, canal service door code 8008.';
    if (P && P.notes && !P.notes.includes(truceNote)) P.notes.unshift(truceNote);
  }
  if (F.tx === 'running') {
    F.sparkyMercySP = 1;
    F.gd_lot_tx = 1;
    const g = P && P.goals && P.goals.find(x => x.id === 'lot_tx');
    if (g && !g.done) g.done = 1;
  }
  if (M.id === 'dam_inside') {
    const maya = M.ents.find(e => e.id === 'maya');
    if (maya && !F.mayaSafe && !maya.dead) {
      maya.team = 'civ';
      maya.invuln = 1;
      maya.hp = maya.hpMax || 30;
    }
  }
  if (M.id === 'vegas_strip' && F.vegasBotOff) {
    for (const e of M.ents) {
      if (e.k === 'npc' && e.t === 'milbot' && !e.dead) {
        e.team = 'civ'; e.ai = 'static'; e.hostile = 0; e.state = 'idle'; e.wpn = null; e.wpn2 = null;
        e.name = 'MALL WALKER (OFFLINE)';
      }
    }
  }
  for (const e of M.ents) if (e.k === 'prop') {
    if (M.id === 'fatco_hq' && e.p === 'car' && e.x === 5 && e.y === 20) e.x = 10;
    if (M.id === 'fatco_hq' && e.p === 'computer' && e.x === 47 && e.y === 7) e.x = 48;
    if (M.id === 'gatebox_tower' && e.p === 'tanksp' && e.x === 30 && e.y === 28) e.x = 31;
    if (M.id === 'litterbox' && e.p === 'sofa' && e.x === 21 && e.y === 5) e.x = 18;
  }
  rebuildBlock(M); computeLight(M);
}
function serialize(label) {
  const M = P.map; MAPSTATE[M.id] = snapMap(M);
  const p = {};
  for (const k in P) if (!['map', 'carry', 'drone', 'busy', 'held', 'swing'].includes(k)) p[k] = P[k];
  p.heldUid = P.held ? P.held.uid : null;
  const seen = {}; for (const k in SEEN) seen[k] = rle(SEEN[k]);
  return {
    v: 2, label: label || (G.hubName || M.d.name || M.id),
    date: new Date().toISOString().slice(0, 16).replace('T', ' '),
    F, p, map: M.id, ms: MAPSTATE, seen, rel: REL, kn: KEYNAMES, hub: G.hub, hubIdx: G.hubIdx,
    chat: CHATLOG.slice(-40), conv: CONVLOG.slice(-150), uid: UID, lastTitle: G.lastTitle,
  };
}
function deserialize(s) {
  F = s.F; for (const k in MAPSTATE) delete MAPSTATE[k]; Object.assign(MAPSTATE, s.ms);
  for (const k in SEEN) delete SEEN[k];
  for (const k in REL) delete REL[k]; for (const a in s.rel) REL[a] = Object.assign({}, s.rel[a]);
  Object.assign(KEYNAMES, s.kn || {});
  P = Object.assign(newPlayer(), s.p); P.map = null;
  P.held = s.p.heldUid ? P.inv.find(it => it.uid === s.p.heldUid) || null : null;
  P.dead = 0;
  P.yaw = s.p.yaw !== undefined ? s.p.yaw : yawFromDxAng(P.aim);
  P.pitch = s.p.pitch || 0;
  UID = Math.max(UID, s.uid || 1);
  G.hub = s.hub; G.hubIdx = s.hubIdx; G.lastTitle = s.lastTitle;
  CHATLOG.length = 0; CHATLOG.push(...(s.chat || []));
  CONVLOG.length = 0; CONVLOG.push(...(s.conv || []));
  for (const k in s.seen) {
    const d = MAPS[k]; if (!d) continue;
    const rows = d.grid.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n');
    SEEN[k] = unrle(s.seen[k], Math.max(...rows.map(r => r.length)) * rows.length);
  }
  G.msg = []; IL.q.length = 0; IL.cur = null; G.cut = 0; G.deathShown = 0; G.mode = 'game';
  if (UI.open()) UI.close();
  G.ui = 0; CV.active = 0;
  const co = $('#conv-overlay'); if (co) { co.hidden = true; co.className = ''; }
  if (P.parts.head <= 0) P.parts.head = 1;
  if (P.parts.torso <= 0) P.parts.torso = 1;
  const M = buildMap(s.map); restoreMap(M, MAPSTATE[s.map]); saveFixups(M);
  P.map = M; G.mapId = s.map; G.hubName = M.d.title;
  if (M.d.music && OPT.music) music(M.d.music);
  M.visDirty = 1; M.geoDirty = 1; post.fade = 0; post.flash = 0;
  if (M.d.enter) run(() => M.d.enter(M, false, true));
}
function saveTo(slot, label) { try { store('dx_save_' + slot, serialize(label)); return true; } catch (e) { console.error(e); msg('SAVE FAILED'); return false; } }
function quickSave() { if (G.ui || G.cut || G.noSave || !P || !P.map) { msg("Can't save right now."); return; } if (saveTo('q', 'QUICKSAVE')) { msg('QUICKSAVED'); sfx('save'); } }
function quickLoad() { const s = fetchStore('dx_save_q'); if (!s) { msg('No quicksave.'); return; } deserialize(s); msg('QUICKLOADED'); }
function autoSave() { if (P && P.map && !P.dead) saveTo('auto', 'AUTOSAVE: ' + (G.hubName || '')); }

function saveUI(saving, fromTitle = false) {
  return waitModal(finish => {
    const rows = saving ? [1, 2, 3, 4, 5, 6, 7, 8] : ['q', 'auto', 1, 2, 3, 4, 5, 6, 7, 8];
    const html = rows.map(k => {
      const s = fetchStore('dx_save_' + k);
      const tag = typeof k === 'number' ? 'SLOT ' + k : k === 'q' ? 'QUICKSAVE' : 'AUTOSAVE';
      return UI.btn(`<b>${tag}</b> — ${s ? `${esc((s.label || '').slice(0, 28))} <span class="dim">${esc(s.date)}</span>` : '<span class="dim">EMPTY</span>'}`, () => {
        if (saving) { saveTo(k); msg('GAME SAVED'); sfx('save'); UI.close(true); }
        else if (s) { UI.close(true); deserialize(s); msg('GAME LOADED'); }
      }, 'wide', { dis: !saving && !s });
    }).join('');
    UI.win('save', saving ? 'SAVE GAME' : 'LOAD GAME', `<div class="list">${html}</div><div class="foot"><span></span>${UI.btn('CANCEL', () => { UI.close(false); if (fromTitle) toTitle(); })}</div>`, { onClose: finish, noclose: fromTitle });
  });
}

// ---------- menus, options, manual, credits, death, title, new game ----------
const fmtTime = t => { const m = (t / 60) | 0, h = (m / 60) | 0; return (h ? h + 'h ' : '') + (m % 60) + 'm'; };

function pauseMenu() {
  sfx('menu');
  return waitModal(finish => {
    const body = `<p class="small dim">${esc(G.hubName || '')} · TIME ${fmtTime(P ? P.timeT : 0)}</p>
      <div class="list">
        ${UI.btn('RESUME', () => UI.close('resume'), 'go center')}
        ${UI.btn('SAVE GAME', () => { UI.close('save'); run(() => saveUI(true)); }, 'center')}
        ${UI.btn('LOAD GAME', () => { UI.close('load'); run(() => saveUI(false)); }, 'center')}
        ${UI.btn('ENHANCEMENTS & OPTIONS', () => { UI.close('opt'); run(() => optionsUI(false)); }, 'center')}
        ${UI.btn('MANUAL & CONTROLS', () => { UI.close('man'); run(() => manualUI(false)); }, 'center')}
        ${UI.btn('QUIT TO TITLE', () => { UI.close('quit'); toTitle(); }, 'danger center')}
      </div>`;
    UI.win('pause', 'PAUSED', body, { onClose: finish });
  });
}

function optionsUI(fromTitle = false) {
  return waitModal(finish => {
    function render() {
      UI.fns = {};
      const toggles = [
        ['haze', 'OVA Neon Haze & Bloom', 'Cyberpunk OVA neon bloom, rain on lens, cel color grading and faint scanline.'],
        ['retro', 'Retro 3D Resolution', 'Render the 3D scene at 320×200 or 640×400 and scale up.', [0, 1, 2], ['Native', '320×200', '640×400']],
        ['palette', '12-bit Retro Palette', 'Quantize colors into 4096-color banded cel shading.'],
        ['mouselook', 'Mouse Look (Pointer Lock)', 'Free first-person look with the mouse.'],
        ['invert', 'Invert Mouse Y', 'Flip vertical look direction.'],
        ['headbob', 'Head & Weapon Bob', 'Subtle step motion while walking.'],
        ['chat', 'Live Chat Window', 'Infolink stream chat overlay.', [0, 1, 2], ['Off', 'Small', 'Big']],
        ['crosshair', 'Dynamic Accuracy Reticle', 'Deus Ex expanding/contracting crosshair.'],
        ['diff', 'Difficulty', 'Enemy accuracy, perception speed and damage.', [0, 1, 2], ['Easy', 'Normal', 'Hard']],
        ['music', 'Deus Ex 3D Soundtrack', 'Layered 90s cyberpunk synth, orchestral strings, breakbeats & dynamic combat/conversation mix.'],
        ['sfx', 'Sound Effects', 'Weapons, doors, alarms and UI audio.'],
      ];
      const rows = toggles.map(([k, name, desc, vals, labels]) => `<div class="opt-row">
        <span><b>${name}</b><br><span class="small dim">${desc}</span></span>
        <div class="row">${vals ? vals.map((v, i) => UI.btn(labels[i], () => { OPT[k] = v; saveOpt(); render(); }, OPT[k] === v ? 'sel' : '')).join('')
          : UI.btn(OPT[k] ? 'ON' : 'OFF', () => { OPT[k] = OPT[k] ? 0 : 1; saveOpt(); render(); }, OPT[k] ? 'sel' : '')}</div>
      </div>`).join('');
      const sliders = `<div class="opt-row"><span><b>Mouse Sensitivity</b></span><input type="range" id="osens" min="0.3" max="2.5" step="0.1" value="${OPT.sens}"></div>
        <div class="opt-row"><span><b>Field of View (${OPT.fov}°)</b></span><input type="range" id="ofov" min="55" max="100" step="1" value="${OPT.fov}"></div>`;
      UI.win('opt', 'ENHANCEMENTS & OPTIONS', `<div class="list">${rows}${sliders}</div><div class="foot"><span></span>${UI.btn('DONE', () => { UI.close(); if (fromTitle) toTitle(); })}</div>`, {
        wide: true, noclose: fromTitle, onClose: finish,
        after: () => {
          $('#osens').oninput = e => { OPT.sens = +e.target.value; saveOpt(); };
          $('#ofov').oninput = e => { OPT.fov = +e.target.value; saveOpt(); };
        },
      });
    }
    render();
  });
}

function manualUI(fromTitle = false) {
  let pg = 0;
  const pages = [
    ['WELCOME, AGENT DENTON (3D EDITION)', 'You are Carl Denton, the newest agent of FATCO — the Fascism Inc. Anti-Terrorist Coalition. Your laminated ID card says SPECIES: HUMAN.\n\nThis is the complete 10-hub, 35-map, 4-ending Carl Denton: Deus Ex Nevada rebuilt in first-person 3D on the srtokyo Three.js engine — putting you back behind the eyes of an augmented agent.\n\nThere is always another way in. Look up at the Statue of Linda-ty, crouch into the vents, shoot out the lamps, hack the security terminals, and read everything.'],
    ['FIRST-PERSON CONTROLS', 'MOVE: W A S D (or Arrow Up/Down)   ·   LOOK: Mouse (click screen to lock pointer; Arrow Left/Right also turn)\nFIRE / SWING: Left Click (or J)   ·   USE / TALK / OPEN / PICK UP / LOOT: E or Right Click\nJUMP: Space   ·   CROUCH (fits in 3D vents, stealthier): C or Ctrl   ·   WALK QUIETLY: Hold Shift\nBELT SLOTS: 1-9 and 0, or Mouse Wheel   ·   RELOAD / SWITCH AMMO: R   ·   HOLSTER / DROP BODY: X\nSCOPE / BINOCULARS ZOOM: Hold Z (or Right Click with scoped rifle)\nAUGMENTATIONS: F1-F8 (or Shift+1-8)   ·   AGENT SCREENS: Tab / I (Inv), G (Goals), M (Map), L (Log)\nCHAT SIZE: H   ·   QUICKSAVE: F9   ·   QUICKLOAD: F10   ·   FULLSCREEN: F   ·   PAUSE: Esc'],
    ['3D STEALTH, LIGHT & HEADSHOTS', 'Light is real: shadows, crouching, and brush hide you from guards. Watch the Stealth Eye top-left (Blue = hidden, Yellow = careful, Red = exposed).\n\nYou can look UP and shoot out streetlamps to darken a courtyard, or shoot security cameras off walls. Aiming at the upper third of a human target scores a 2.1x HEADSHOT. Sneaking behind a guard (you can see their back in 3D!) with the Baton or Riot Prod knocks them out cleanly.\n\nStand still to tighten your Deus Ex accuracy reticle before taking long shots.'],
    ['AUGS, SKILLS, HACKING & CHAT', 'Augmentation canisters hold two mutually-exclusive augs per slot — install them at Medical Bots and upgrade them with Upgrade Canisters. Active augs drain BIO energy (refill with Biocells, Repair Bots, or Carl\'s medicinal Joints).\n\nCOMPUTER lets you hack terminals (beat the Trace bar!). LOCKPICKING & ELECTRONICS make lockpicks and multitools go further. DENIAL opens dialogue options where Carl simply insists he is normal.\n\nPress H to resize or toggle the live Chat window.'],
  ];
  return waitModal(finish => {
    function render() {
      UI.fns = {};
      const [h, txt] = pages[pg];
      UI.win('man', `MANUAL (${pg + 1}/${pages.length})`, `<h3>${esc(h)}</h3><div class="reader-body">${esc(txt)}</div>
        <div class="foot">
          <div class="row">${UI.btn('< PREV', () => { pg--; render(); }, '', { dis: pg === 0 })}${UI.btn('NEXT >', () => { pg++; render(); }, '', { dis: pg === pages.length - 1 })}</div>
          ${UI.btn('CLOSE', () => { UI.close(); if (fromTitle) toTitle(); })}
        </div>`, { wide: true, noclose: fromTitle, onClose: finish });
    }
    render();
  });
}

function deathScreen() {
  return waitModal(finish => {
    const hasQ = !!fetchStore('dx_save_q');
    UI.win('dead', 'SIGNAL LOST // YOU ARE DEAD', `<p class="red" style="font-size:28px;text-align:center;">CARL DENTON — TERMINATED</p>
      <div class="list">
        ${UI.btn('LOAD QUICKSAVE (F10)', () => { quickLoad(); }, 'go center', { dis: !hasQ })}
        ${UI.btn('LOAD GAME', () => { UI.close(); G.deathShown = 0; run(() => saveUI(false, true)); }, 'center')}
        ${UI.btn('QUIT TO TITLE', () => { UI.close(); G.deathShown = 0; toTitle(); }, 'danger center')}
      </div>`, {
      noclose: true, onClose: finish,
      onKey: e => { if (e.code === 'F10' && hasQ) { e.preventDefault(); quickLoad(); return true; } },
    });
  });
}

function paintTitleArt(c) {
  if (!c) return;
  const x = c.getContext('2d'), w = c.width, h = c.height, r = makeRng(2000);
  const sky = x.createLinearGradient(0, 0, 0, h * .65);
  sky.addColorStop(0, '#040614'); sky.addColorStop(.6, '#120e2c'); sky.addColorStop(1, '#3c1438');
  x.fillStyle = sky; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) {
    x.fillStyle = r.chance(.2) ? '#ffffff' : r.chance(.5) ? '#88b4ff' : '#506498';
    x.fillRect(r.int(w), r.int(h * .48), r.chance(.15) ? 2 : 1, r.chance(.15) ? 2 : 1);
  }
  // Distant Nevada mesas
  x.fillStyle = '#120a1e';
  x.beginPath(); x.moveTo(0, h * .64);
  for (let px = 0; px <= w; px += 8) {
    const my = h * .62 - Math.abs(Math.sin(px * .014)) * 28 - Math.cos(px * .035) * 10;
    x.lineTo(px, my);
  }
  x.lineTo(w, h); x.lineTo(0, h); x.fill();
  // Mall skyline + Statue of Linda-ty silhouette
  x.fillStyle = '#160c24'; x.fillRect(w * .22, h * .53, w * .56, h * .14);
  x.fillStyle = '#ff50a8'; x.fillRect(w * .22, h * .53, w * .56, 2);
  x.fillStyle = '#40e8ff'; x.fillRect(w * .34, h * .49, w * .24, 2);
  for (let px = w * .24; px < w * .76; px += 12) {
    x.fillStyle = (px % 24 === 0) ? '#ff70c0' : '#60e8ff'; x.fillRect(px, h * .56, 5, 4);
    x.fillStyle = '#ffd870'; x.fillRect(px, h * .61, 5, 6);
  }
  // Statue of Linda-ty on left island
  x.fillStyle = '#2e6858';
  x.beginPath(); x.moveTo(w * .14, h * .62); x.lineTo(w * .17, h * .62); x.lineTo(w * .162, h * .44); x.lineTo(w * .148, h * .44); x.fill();
  x.fillRect(w * .164, h * .38, 4, 30);
  const tg = x.createRadialGradient(w * .166, h * .37, 1, w * .166, h * .37, 26);
  tg.addColorStop(0, '#fffce0'); tg.addColorStop(.3, '#ffc040'); tg.addColorStop(1, 'rgba(255,160,30,0)');
  x.fillStyle = tg; x.fillRect(w * .166 - 26, h * .37 - 26, 52, 52);
  // Lake Mead reflections
  const lake = x.createLinearGradient(0, h * .64, 0, h);
  lake.addColorStop(0, '#0b1830'); lake.addColorStop(.5, '#070a18'); lake.addColorStop(1, '#0c0512');
  x.fillStyle = lake; x.fillRect(0, h * .64, w, h * .36);
  for (let py = h * .66; py < h * .88; py += 5) {
    for (let px = w * .22; px < w * .78; px += 18) {
      x.fillStyle = (px % 36 === 0) ? 'rgba(255,80,168,0.35)' : 'rgba(64,232,255,0.3)';
      x.fillRect(px + Math.sin(py * .4) * 5, py, 10, 2);
    }
  }
}

function toTitle() {
  P = null; G.mode = 'title'; G.ui = 0; G.cut = 0; CV.active = 0; CV.vignette = null;
  IL.q.length = 0; IL.cur = null; post.fade = 0;
  const co = $('#conv-overlay'); if (co) co.hidden = true;
  if (document.pointerLockElement) document.exitPointerLock?.();
  const hasSave = ['auto', 'q', 1, 2, 3, 4, 5, 6, 7, 8].some(k => fetchStore('dx_save_' + k));
  UI.fns = {};
  UI.win('title', '', `<canvas id="titleart" width="640" height="400"></canvas>
    <div class="titlecard">
      <p class="pub">PRETEND SOFT · 3D ENGINE PORT</p>
      <h1>DEUS EX<span>NEVADA</span></h1>
      <p class="sub">CARL DENTON · FIRST-PERSON EDITION</p>
      <div class="menu">
        ${UI.btn('NEW GAME', () => run(newGameFlow), 'go center')}
        ${hasSave ? UI.btn('CONTINUE', () => {
          const best = ['auto', 'q', 1, 2, 3, 4, 5, 6, 7, 8].map(k => fetchStore('dx_save_' + k)).filter(Boolean).sort((a, b) => a.date < b.date ? 1 : -1)[0];
          if (best) { UI.close(); deserialize(best); }
        }, 'center') : ''}
        ${hasSave ? UI.btn('LOAD GAME', () => run(() => saveUI(false, true)), 'center') : ''}
        ${UI.btn('ENHANCEMENTS & OPTIONS', () => run(() => optionsUI(true)), 'center')}
        ${UI.btn('MANUAL & CONTROLS', () => run(() => manualUI(true)), 'center')}
      </div>
      <p class="ed">CARL DENTON: DEUS EX NEVADA × SRTOKYO 3D ENGINE · 10 HUBS · 35 MAPS · 4 ENDINGS</p>
    </div>`, { cls: 'title', noclose: true, after: () => paintTitleArt($('#titleart')) });
  if (OPT.music) music('title');
}

async function newGameFlow() {
  P = newPlayer(); F = {}; resetRel();
  for (const k in MAPSTATE) delete MAPSTATE[k];
  for (const k in SEEN) delete SEEN[k];
  CHATLOG.length = 0; CONVLOG.length = 0;
  for (const k in KEYNAMES) delete KEYNAMES[k];
  G.hub = ''; G.hubIdx = 0; G.lastTitle = ''; G.deathShown = 0;

  P.sp = 5000;
  const startSkills = { pistol: 1, lowtech: 0 };
  P.skills = Object.assign({}, startSkills);
  let skSel = 'pistol';

  const res = await waitModal(finish => {
    function render() {
      UI.fns = {};
      const ids = Object.keys(SKILLS);
      const rows = ids.map(id => {
        const l = sk(id), s = SKILLS[id], base = startSkills[id] || 0;
        const pips = Array.from({ length: 3 }, (_, k) => `<i class="pip ${k < l ? 'on' : ''}"></i>`).join('');
        return `<div class="row between" style="padding:2px 0;">
          ${UI.btn(esc(s.name), () => { skSel = id; render(); }, id === skSel ? 'sel wide' : 'wide')}
          <span class="pips">${pips}</span>
          <span class="small dim" style="min-width:86px;text-align:right;">${SKILL_LV[l]}</span>
          ${UI.btn('+', () => { buySkill(id); render(); }, 'go', { dis: l >= 3 || P.sp < s.cost[l] })}
          ${UI.btn('−', () => { P.skills[id] = l - 1; P.sp += s.cost[l - 1]; render(); }, '', { dis: l <= base })}
        </div>`;
      }).join('');
      const s = SKILLS[skSel];
      const body = `<div class="row between box-sub" style="margin-bottom:8px;">
        <div>AGENT: <b>DENTON, CARL</b> · SPECIES: <b class="grn">HUMAN</b> <span class="dim">(STAMPED, LAMINATED)</span></div>
        <div class="row">DIFFICULTY: ${UI.btn(['EASY', 'NORMAL', 'HARD'][OPT.diff], () => { OPT.diff = (OPT.diff + 1) % 3; saveOpt(); render(); })}</div>
      </div>
      <div class="cols">
        <div><p>SKILL POINTS: <b class="hi">${P.sp}</b></p><div class="list">${rows}</div></div>
        <div class="box-sub">
          <h3>${esc(s.name)}</h3>
          <p>${esc(s.desc)}</p>
          <p class="small dim" style="margin-top:16px;">FATCO notes: Agent Denton tested well on reflexes and poorly on everything involving being told what to do. Unspent points carry over.</p>
          <div style="margin-top:14px;text-align:center;"><img src="${portraitSrc('CARL')}" style="width:110px;height:132px;image-rendering:pixelated;border:2px solid var(--line-hi);" alt="Carl"></div>
        </div>
      </div>
      <div class="foot">
        ${UI.btn('‹ BACK', () => UI.close('back'))}
        ${UI.btn('BEGIN OPERATION ›', () => UI.close('go'), 'go')}
      </div>`;
      UI.win('newgame', 'FATCO PERSONNEL FILE — NEW AGENT', body, { wide: true, noclose: true, onClose: finish });
    }
    render();
  });

  if (res !== 'go') { toTitle(); return; }
  giveItem('idcard', 1, true); giveItem('w_pistol', 1, true); P.ammo['10mm'] = 18;
  giveItem('medkit', 2, true); giveItem('lockpick', 2, true); giveItem('multitool', 2, true);
  giveItem('w_baton', 1, true); P.cred = 50;
  P.held = P.inv.find(it => it.id === 'w_pistol');
  if (typeof startGame === 'function') await startGame();
  else gotoMap(Object.keys(MAPS)[0]);
}

// ---------- 2D HUD Renderer (drawn over Three.js 3D viewport every frame) ----------
function partColor(v) { return v > 66 ? '#38e870' : v > 33 ? '#f0d030' : v > 0 ? '#f04030' : '#4a1414'; }

function drawHUD3D(ctx, w, h, dt, project) {
  if (!P || !P.map || UI.open()) return;
  const M = P.map;
  const u = Math.max(1, Math.min(2.2, h / 460));
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Damage red flash / critical health pulse
  if (P.hurtT > 0) {
    ctx.fillStyle = `rgba(220, 20, 30, ${Math.min(.38, P.hurtT / 14 * .35)})`;
    ctx.fillRect(0, 0, w, h);
  }
  if ((P.parts.head < 25 || P.parts.torso < 25) && !P.dead) {
    ctx.fillStyle = `rgba(200, 10, 20, ${Math.abs(Math.sin(frame * .1)) * .16})`;
    ctx.fillRect(0, 0, w, h);
  }
  // Cloak / swimming underwater tint
  if (P.augOn.cloak || P.charged.camo?.on) {
    ctx.fillStyle = 'rgba(60, 140, 220, 0.10)'; ctx.fillRect(0, 0, w, h);
  }
  if (tAt(M, P.x, P.y) === T_DEEP) {
    ctx.fillStyle = 'rgba(18, 52, 96, 0.22)'; ctx.fillRect(0, 0, w, h);
  }

  // Sniper / Binoculars Scope Overlay
  if (P.zoom) {
    ctx.fillStyle = 'rgba(0,0,0,0.88)';
    const rad = Math.min(w, h) * .42;
    ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.arc(w / 2, h / 2, rad, 0, Math.PI * 2, true); ctx.fill();
    ctx.strokeStyle = '#58e8ff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(w / 2, h / 2, rad, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(88,232,255,0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(w / 2 - rad, h / 2); ctx.lineTo(w / 2 + rad, h / 2); ctx.moveTo(w / 2, h / 2 - rad); ctx.lineTo(w / 2, h / 2 + rad); ctx.stroke();
  }

  // Little Carl Spy Drone HUD frame
  if (P.drone) {
    ctx.strokeStyle = '#40ff88'; ctx.lineWidth = 3; ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.font = `${Math.round(24 * u)}px "VT323", monospace`; ctx.textAlign = 'center'; ctx.fillStyle = '#40ff88';
    ctx.fillText('LITTLE CARL DRONE FEED // [WASD] FLY  [SPACE/C] ALT  [CLICK] EMP DETONATE  [E] RECALL', w / 2, 46 * u);
  }

  // Projected 3D overlays (NPC ?/! suspicion, guard barks, overheard chatter, Vision Lv.3+ wallhack)
  ctx.font = `${Math.round(18 * u)}px "VT323", monospace`; ctx.textAlign = 'center';
  for (const e of M.ents) {
    if (e.k !== 'npc' || e.dead || e.down || e.gone || e.carried) continue;
    const ti = (e.y | 0) * M.w + (e.x | 0);
    const vis = M.vis[ti];
    const wallhack = !vis && P.augOn.vision >= 3 && dist(P, e) < 9;
    if (!vis && !wallhack) continue;
    const pt = project(e.x * TILE, npcHeight3D(e) + .22, e.y * TILE);
    if (!pt.vis || pt.d > 48) continue;
    if (wallhack) {
      const boxS = clamp(320 / pt.d, 14, 70);
      ctx.strokeStyle = hostileTo(e, P) ? '#ff5050' : '#40ff88'; ctx.lineWidth = 1.5;
      ctx.strokeRect(pt.x - boxS * .4, pt.y, boxS * .8, boxS * 1.4);
    }
    if (vis && (e.state === 'combat' || e.sus >= 1)) {
      ctx.fillStyle = '#ff3848'; ctx.fillText('!', pt.x, pt.y - 4);
    } else if (vis && e.sus > .05) {
      ctx.fillStyle = '#ffd24a'; ctx.fillText('?', pt.x, pt.y - 8);
      ctx.fillStyle = '#000a'; ctx.fillRect(pt.x - 18, pt.y - 4, 36, 5);
      ctx.fillStyle = '#ffd24a'; ctx.fillRect(pt.x - 18, pt.y - 4, Math.min(36, e.sus * 36), 5);
    }
  }
  for (const f of M.fx) {
    if (!f.txt || f.t <= 0) continue;
    const pt = project(f.x * TILE, 2.25 + (f.t0 - f.t) * .005, f.y * TILE);
    if (!pt.vis || pt.d > 38) continue;
    const ls = f.wrap ? wrapT(f.txt, 36) : [f.txt];
    ctx.font = `${Math.round(17 * u)}px "VT323", monospace`; ctx.textAlign = 'center';
    ls.forEach((l, idx) => {
      const tw2 = ctx.measureText(l).width + 10;
      const ly = pt.y - (ls.length - 1 - idx) * 18 * u;
      ctx.fillStyle = 'rgba(4,8,18,0.75)'; ctx.fillRect(pt.x - tw2 / 2, ly - 14 * u, tw2, 17 * u);
      ctx.fillStyle = cssOf(f.c || WHITE); ctx.fillText(l, pt.x, ly);
    });
  }

  // Frob 3D target brackets + center prompt
  if (FROB && FROB.label && !UI.open() && !CV.active) {
    const pt = project(FROB.x * TILE, FROB.z3 ?? 1.1, FROB.y * TILE);
    if (pt.vis) {
      const r = 22 * u, c = '#58e8ff';
      ctx.strokeStyle = c; ctx.lineWidth = 2;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        ctx.beginPath();
        ctx.moveTo(pt.x + sx * r, pt.y + sy * (r - 8 * u));
        ctx.lineTo(pt.x + sx * r, pt.y + sy * r);
        ctx.lineTo(pt.x + sx * (r - 8 * u), pt.y + sy * r);
        ctx.stroke();
      }
    }
    const [v, n] = FROB.label, label = `[E] ${v}${n ? ': ' + n : ''}`;
    ctx.font = `${Math.round(20 * u)}px "VT323", monospace`; ctx.textAlign = 'center';
    const tw2 = ctx.measureText(label).width + 18 * u;
    ctx.fillStyle = 'rgba(6,12,24,0.85)'; ctx.fillRect(w / 2 - tw2 / 2, h / 2 + 26 * u, tw2, 24 * u);
    ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 1.5; ctx.strokeRect(w / 2 - tw2 / 2, h / 2 + 26 * u, tw2, 24 * u);
    ctx.fillStyle = '#ffd24a'; ctx.fillText(label, w / 2, h / 2 + 44 * u);
  }

  // Dynamic Deus Ex Accuracy Crosshair + Aim Target Readout
  if (OPT.crosshair && !UI.open() && !CV.active && !P.dead) {
    const it = heldWeapon(), wp = it ? WPN[ITEMS[it.id].weapon] : null;
    const sp = wp && !wp.melee ? playerSpread(wp, it) : 0;
    const gap = Math.round((5 + sp * 110) * u), len = Math.round(7 * u);
    const col = AIM_TARGET ? (hostileTo(AIM_TARGET, P) ? '#ff4858' : '#48ff88') : 'rgba(235,245,255,0.88)';
    ctx.fillStyle = col;
    ctx.fillRect(w / 2 - 1, h / 2 - 1, 2, 2);
    ctx.fillRect(w / 2 - gap - len, h / 2 - 1, len, 2);
    ctx.fillRect(w / 2 + gap, h / 2 - 1, len, 2);
    ctx.fillRect(w / 2 - 1, h / 2 - gap - len, 2, len);
    ctx.fillRect(w / 2 - 1, h / 2 + gap, 2, len);
    if (AIM_TARGET && (P.augOn.target || dist(P, AIM_TARGET) < 12)) {
      ctx.font = `${Math.round(17 * u)}px "VT323", monospace`; ctx.textAlign = 'left';
      const hpPct = Math.max(0, Math.round(AIM_TARGET.hp / AIM_TARGET.hpMax * 100));
      ctx.fillStyle = 'rgba(4,8,18,0.75)';
      ctx.fillRect(w / 2 + gap + 12, h / 2 - 10 * u, 160 * u, 30 * u);
      ctx.fillStyle = col;
      ctx.fillText(`${AIM_TARGET.name || ''}  ${hpPct}%`, w / 2 + gap + 16, h / 2 + 4 * u);
      if (AIM_TARGET.wpn && WPN[AIM_TARGET.wpn]) {
        ctx.fillStyle = '#8aa4c8';
        ctx.fillText(WPN[AIM_TARGET.wpn].name, w / 2 + gap + 16, h / 2 + 17 * u);
      }
    }
  }

  // Top-Left: Carl Body Damage Paperdoll + BIO + AIR + Stealth Eye + Messages (hidden during cinematic convs)
  if (!CV.active) {
  const px0 = 12 * u, py0 = 12 * u, pw = 148 * u, ph = 92 * u;
  ctx.fillStyle = 'rgba(7,12,24,0.82)'; ctx.fillRect(px0, py0, pw, ph);
  ctx.strokeStyle = '#3870a8'; ctx.lineWidth = 1.5; ctx.strokeRect(px0, py0, pw, ph);
  // Carl silhouette (big alien head + torso + limbs)
  const p = P.parts, bx = px0 + 14 * u, by = py0 + 10 * u;
  ctx.fillStyle = partColor(p.head); ctx.beginPath(); ctx.ellipse(bx + 18 * u, by + 11 * u, 13 * u, 10 * u, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = partColor(p.torso); ctx.fillRect(bx + 9 * u, by + 23 * u, 18 * u, 21 * u);
  ctx.fillStyle = partColor(p.armL); ctx.fillRect(bx + 2 * u, by + 23 * u, 6 * u, 19 * u);
  ctx.fillStyle = partColor(p.armR); ctx.fillRect(bx + 28 * u, by + 23 * u, 6 * u, 19 * u);
  ctx.fillStyle = partColor(p.legL); ctx.fillRect(bx + 9 * u, by + 46 * u, 8 * u, 20 * u);
  ctx.fillStyle = partColor(p.legR); ctx.fillRect(bx + 19 * u, by + 46 * u, 8 * u, 20 * u);

  // BIO bar + AIR bar + Status
  const ix = px0 + 58 * u;
  ctx.font = `${Math.round(15 * u)}px "VT323", monospace`; ctx.textAlign = 'left';
  ctx.fillStyle = '#58e8ff'; ctx.fillText(`BIO ${Math.round(P.bio)}%`, ix, py0 + 18 * u);
  ctx.fillStyle = '#102034'; ctx.fillRect(ix, py0 + 22 * u, 78 * u, 9 * u);
  ctx.fillStyle = '#40e0ff'; ctx.fillRect(ix, py0 + 22 * u, 78 * u * clamp(P.bio / 100, 0, 1), 9 * u);

  // Stealth Eye
  const visV = clamp(playerVisibility(), 0, 1.2);
  ctx.fillStyle = '#8aa4c8'; ctx.fillText('VISIBILITY', ix, py0 + 46 * u);
  ctx.fillStyle = '#0c1624'; ctx.fillRect(ix, py0 + 50 * u, 42 * u, 16 * u);
  ctx.strokeStyle = '#3870a8'; ctx.strokeRect(ix, py0 + 50 * u, 42 * u, 16 * u);
  ctx.fillStyle = visV > .7 ? '#ff5040' : visV > .35 ? '#f0d030' : '#40a8ff';
  ctx.beginPath(); ctx.ellipse(ix + 21 * u, py0 + 58 * u, Math.max(3, visV * 16 * u), 5.5 * u, 0, 0, Math.PI * 2); ctx.fill();
  let maxSus = 0;
  for (const e of M.ents) if (e.k === 'npc' && !e.dead && !e.down && hostileTo(e, P)) maxSus = Math.max(maxSus, e.state === 'combat' ? 2 : e.sus);
  if (maxSus >= 2) { ctx.fillStyle = '#ff3848'; ctx.fillText('! ALERT', ix + 46 * u, py0 + 63 * u); }
  else if (maxSus > .05) { ctx.fillStyle = '#ffd24a'; ctx.fillText('? SUS', ix + 46 * u, py0 + 63 * u); }

  if (P.breath < 100) {
    ctx.fillStyle = '#80c8ff'; ctx.fillText('AIR', ix, py0 + 82 * u);
    ctx.fillStyle = '#102034'; ctx.fillRect(ix + 24 * u, py0 + 73 * u, 54 * u, 8 * u);
    ctx.fillStyle = '#80c8ff'; ctx.fillRect(ix + 24 * u, py0 + 73 * u, 54 * u * clamp(P.breath / 100, 0, 1), 8 * u);
  } else if (P.crouch) {
    ctx.fillStyle = '#ffd24a'; ctx.fillText('CROUCHING', ix, py0 + 82 * u);
  }
  if (M.alarm > 0 && ((frame >> 4) & 1)) {
    ctx.fillStyle = '#ff3848'; ctx.font = `${Math.round(22 * u)}px "VT323", monospace`;
    ctx.fillText('!! ALARM ACTIVE !!', px0, py0 + ph + 20 * u);
  }

  // Scrolling status messages (wrapped so long goals never clip; drop below active Infolink box)
  ctx.font = `${Math.round(17 * u)}px "VT323", monospace`; ctx.textAlign = 'left';
  let my = Math.max(py0 + ph + (M.alarm > 0 ? 38 : 20) * u, IL.cur ? 136 * u : 0);
  const maxMsgCh = Math.max(30, Math.floor((w - 270 * u) / (8.2 * u)));
  for (const m of G.msg) {
    if (m.t > 0) {
      m.t--;
      for (const line of wrapT(m.s, maxMsgCh)) {
        const tw2 = ctx.measureText(line).width + 10;
        ctx.fillStyle = 'rgba(4,8,16,0.65)'; ctx.fillRect(px0, my - 13 * u, tw2, 17 * u);
        ctx.fillStyle = m.t < 40 ? '#84a0c4' : '#e8f4ff'; ctx.fillText(line, px0 + 4, my);
        my += 18 * u;
      }
    }
  }
  }

  // Top-Center: Compact Compass Strip
  if (!CV.active) {
    const cmpW = 190 * u, cmpH = 22 * u, cmpX = (w - cmpW) / 2, cmpY = 10 * u;
    ctx.fillStyle = 'rgba(6,11,22,0.82)'; ctx.fillRect(cmpX, cmpY, cmpW, cmpH);
    ctx.strokeStyle = '#34689a'; ctx.lineWidth = 1.5; ctx.strokeRect(cmpX, cmpY, cmpW, cmpH);
    ctx.save(); ctx.beginPath(); ctx.rect(cmpX + 2, cmpY + 1, cmpW - 4, cmpH - 2); ctx.clip();
    ctx.font = `${Math.round(15 * u)}px "VT323", monospace`; ctx.textAlign = 'center'; ctx.fillStyle = '#58e8ff';
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      const d = ((-P.yaw - a) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      const tx = cmpX + cmpW / 2 - d / Math.PI * cmpW;
      ctx.fillText(dirs[i], tx, cmpY + 16 * u);
    }
    ctx.restore();
    ctx.fillStyle = '#ffd24a'; ctx.fillRect(cmpX + cmpW / 2 - 1, cmpY - 1, 2, 6 * u);
  }

  // Top-Center: Infolink Transmission Box with Painted Anime Portrait (guaranteed clear of Paperdoll & Chat)
  const il = IL.cur;
  if (il && !CV.active) {
    const rightLim = OPT.chat ? (w - 256 * u) : (w - 156 * u);
    const leftLim = 172 * u;
    const s = spk(il.who), iw = Math.min(410 * u, Math.max(220 * u, rightLim - leftLim)), ih = 84 * u;
    const ix0 = Math.max(leftLim, Math.min((w - iw) / 2, rightLim - iw)), iy0 = 38 * u;
    ctx.fillStyle = 'rgba(6,11,22,0.92)'; ctx.fillRect(ix0, iy0, iw, ih);
    ctx.strokeStyle = '#58b8ff'; ctx.lineWidth = 1.5; ctx.strokeRect(ix0, iy0, iw, ih);
    ctx.fillStyle = '#122646'; ctx.fillRect(ix0, iy0, iw, 20 * u);
    ctx.font = `${Math.round(16 * u)}px "VT323", monospace`; ctx.textAlign = 'left';
    ctx.fillStyle = cssOf(s.col); ctx.fillText('INFOLINK // ' + s.name, ix0 + 8 * u, iy0 + 15 * u);
    const pImg = portraitDrawable(il.who);
    if (pImg) ctx.drawImage(pImg, ix0 + 6 * u, iy0 + 24 * u, 46 * u, 54 * u);
    ctx.strokeStyle = '#3870a8'; ctx.strokeRect(ix0 + 6 * u, iy0 + 24 * u, 46 * u, 54 * u);
    const shown = il.s.slice(0, il.n | 0);
    const ls = wrapT(shown, Math.max(24, Math.floor((iw - 66 * u) / (8.2 * u)))).slice(-3);
    ctx.fillStyle = '#e8f4ff';
    ls.forEach((l, i) => ctx.fillText(l, ix0 + 60 * u, iy0 + 38 * u + i * 16 * u));
    if (il.n < il.s.length) {
      for (let b = 0; b < 10; b++) {
        const bh = Math.round(Math.abs(Math.sin(frame * .4 + b * .8)) * 9 * u) + 2;
        ctx.fillStyle = '#40ff80'; ctx.fillRect(ix0 + iw - 54 * u + b * 4.5 * u, iy0 + 16 * u - bh, 3 * u, bh);
      }
    }
  }

  // Top-Right: Augmentation Hotkeys (F1..F8)
  const hk = augHotkeys();
  if (!CV.active) {
  ctx.font = `${Math.round(15 * u)}px "VT323", monospace`; ctx.textAlign = 'left';
  hk.forEach((id, k) => {
    const aw = 132 * u, ah = 21 * u, ax = w - aw - 12 * u, ay = 12 * u + k * 24 * u;
    const on = !!P.augOn[id];
    ctx.fillStyle = on ? 'rgba(18,62,42,0.88)' : 'rgba(8,14,26,0.78)';
    ctx.fillRect(ax, ay, aw, ah);
    ctx.strokeStyle = on ? '#48ff88' : '#34689a'; ctx.strokeRect(ax, ay, aw, ah);
    ctx.fillStyle = on ? '#48ff88' : '#84a0c4'; ctx.fillText('F' + (k + 1), ax + 5 * u, ay + 15 * u);
    ctx.fillStyle = on ? '#ffffff' : '#b8d0ee'; ctx.fillText(AUGS[id].name.slice(0, 12), ax + 26 * u, ay + 15 * u);
  });
  }

  // Upper-Right (below Augs): Live Twitch-style CHAT Window (keeps lower-right weapon viewmodel 100% clear!)
  if (OPT.chat && !CV.active) {
    const cw = 232 * u, ch = (OPT.chat === 2 ? 196 : 106) * u;
    const cx = w - cw - 12 * u, cy = 12 * u + Math.max(1, hk.length) * 24 * u + 6 * u;
    ctx.fillStyle = 'rgba(5,8,16,0.76)'; ctx.fillRect(cx, cy, cw, ch);
    ctx.strokeStyle = '#304872'; ctx.strokeRect(cx, cy, cw, ch);
    ctx.fillStyle = '#10182a'; ctx.fillRect(cx, cy, cw, 18 * u);
    ctx.font = `${Math.round(15 * u)}px "VT323", monospace`; ctx.textAlign = 'left';
    ctx.fillStyle = '#b080ff'; ctx.fillText('CHAT', cx + 6 * u, cy + 13 * u);
    ctx.fillStyle = '#84a0c4'; ctx.textAlign = 'right';
    ctx.fillText(`${G.viewers} watching [H]`, cx + cw - 6 * u, cy + 13 * u);
    ctx.textAlign = 'left';
    const maxL = Math.floor((ch - 22 * u) / (15 * u)), lines = [];
    for (let k = CHATLOG.length - 1; k >= 0 && lines.length < maxL; k--) {
      const m = CHATLOG[k], ls = wrapT(m.u + ': ' + m.s, 28);
      for (let j = ls.length - 1; j >= 0 && lines.length < maxL; j--) {
        lines.unshift({ s: ls[j], c: j === 0 ? m.c : '#dce8fa', uLen: j === 0 ? m.u.length + 1 : 0 });
      }
    }
    lines.forEach((l, i) => {
      const ly = cy + 32 * u + i * 15 * u;
      if (l.uLen) {
        const pre = l.s.slice(0, l.uLen), rest = l.s.slice(l.uLen);
        ctx.fillStyle = l.c; ctx.fillText(pre, cx + 6 * u, ly);
        ctx.fillStyle = '#dce8fa'; ctx.fillText(rest, cx + 6 * u + ctx.measureText(pre).width, ly);
      } else {
        ctx.fillStyle = '#dce8fa'; ctx.fillText(l.s, cx + 6 * u, ly);
      }
    });
  }

  // Bottom Bar: Responsive 10-slot Quick Belt + Unified Weapon / Ammo / Credits Card (zero overlap at all aspect ratios)
  if (!CV.active) {
    const gap = 3 * u, aw = 224 * u;
    const sw = Math.min(42 * u, Math.max(28 * u, (w - aw - 38 * u - 9 * gap) / 10));
    const sh = 38 * u, bx0 = 12 * u, by0 = h - sh - 12 * u;
    for (let k = 1; k <= 10; k++) {
      const s = k % 10, sx = bx0 + (k - 1) * (sw + gap);
      const it = P.belt[s] && itemByUid(P.belt[s]), sel = it && P.held === it;
      ctx.fillStyle = sel ? 'rgba(28,68,118,0.92)' : 'rgba(8,14,26,0.82)';
      ctx.fillRect(sx, by0, sw, sh);
      ctx.strokeStyle = sel ? '#ffd24a' : '#34689a'; ctx.strokeRect(sx, by0, sw, sh);
      ctx.font = `${Math.round(13 * u)}px "VT323", monospace`; ctx.textAlign = 'left';
      ctx.fillStyle = sel ? '#ffd24a' : '#84a0c4'; ctx.fillText(String(s), sx + 3 * u, by0 + 11 * u);
      if (it) {
        const ic = bufToCanvas(iconOf(it.id));
        if (ic) {
          const sc = Math.min((sw - 6 * u) / ic.width, (sh - 12 * u) / ic.height);
          const dw = ic.width * sc, dh = ic.height * sc;
          ctx.drawImage(ic, sx + (sw - dw) / 2, by0 + 9 * u + (sh - 10 * u - dh) / 2, dw, dh);
        }
        if (it.n > 1) {
          ctx.textAlign = 'right'; ctx.fillStyle = '#fff';
          ctx.fillText(String(it.n), sx + sw - 3 * u, by0 + sh - 3 * u);
        }
      }
    }
    // Unified Weapon / Ammo / Credits Card cleanly to the right of belt
    const ax0 = bx0 + 10 * (sw + gap) + 6 * u;
    ctx.fillStyle = 'rgba(8,14,26,0.86)'; ctx.fillRect(ax0, by0, aw, sh);
    ctx.strokeStyle = '#34689a'; ctx.strokeRect(ax0, by0, aw, sh);
    ctx.textAlign = 'left'; ctx.font = `${Math.round(16 * u)}px "VT323", monospace`;
    const hw = heldWeapon();
    if (hw) {
      const wp = WPN[ITEMS[hw.id].weapon];
      ctx.fillStyle = '#e8f4ff'; ctx.fillText(wp.name.slice(0, 20), ax0 + 7 * u, by0 + 15 * u);
      if (wp.ammo && !wp.thrown) {
        const at = ammoType(hw);
        ctx.fillStyle = P.reloadT > 0 ? '#58e8ff' : hw.clip ? '#ffd24a' : '#ff4858';
        ctx.fillText(P.reloadT > 0 ? 'RELOADING...' : `${hw.clip} / ${P.ammo[at] || 0}  ${AMMO[at].name.split(' ')[0]}`, ax0 + 7 * u, by0 + 32 * u);
      } else if (wp.thrown) {
        ctx.fillStyle = '#ffd24a'; ctx.fillText('QTY: ' + (P.ammo[wp.ammo[0]] || 0), ax0 + 7 * u, by0 + 32 * u);
      } else {
        ctx.fillStyle = '#84a0c4'; ctx.fillText('MELEE', ax0 + 7 * u, by0 + 32 * u);
      }
    } else if (P.held) {
      ctx.fillStyle = '#e8f4ff'; ctx.fillText(ITEMS[P.held.id].name.slice(0, 20), ax0 + 7 * u, by0 + 24 * u);
    } else {
      ctx.fillStyle = '#84a0c4'; ctx.fillText('HANDS', ax0 + 7 * u, by0 + 24 * u);
    }
    // Credits right-aligned inside card
    ctx.textAlign = 'right'; ctx.fillStyle = '#48ff88';
    ctx.font = `${Math.round(18 * u)}px "VT323", monospace`;
    ctx.fillText(fmtc(P.cred), ax0 + aw - 8 * u, by0 + 16 * u);
  }

  // Busy (lockpicking / multitooling) progress bar + carry banner
  if (P.busy) {
    const bw2 = 220 * u, bh2 = 26 * u, x0 = (w - bw2) / 2, y0 = h - 102 * u;
    ctx.fillStyle = 'rgba(6,12,24,0.9)'; ctx.fillRect(x0, y0, bw2, bh2);
    ctx.strokeStyle = '#ffd24a'; ctx.strokeRect(x0, y0, bw2, bh2);
    ctx.fillStyle = '#ffb040'; ctx.fillRect(x0 + 3, y0 + 3, (bw2 - 6) * clamp(P.busy.t, 0, 1), bh2 - 6);
    ctx.font = `${Math.round(17 * u)}px "VT323", monospace`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.fillText((P.busy.kind === 'pick' ? 'PICKING LOCK ' : 'BYPASSING ') + Math.round((P.busy.target.str || 0) * 100) + '%', w / 2, y0 + 19 * u);
  }
  if (P.carry) {
    ctx.font = `${Math.round(20 * u)}px "VT323", monospace`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd24a';
    ctx.fillText('CARRYING: ' + (P.carry.name || 'BODY') + '  [CLICK / X TO DROP]', w / 2, h - 76 * u);
  }

  // Subtle click-to-capture hint aligned neatly bottom-left above belt
  if (OPT.mouselook && document.pointerLockElement !== document.getElementById('view') && !UI.open() && !CV.active && !window.BOT) {
    ctx.font = `${Math.round(16 * u)}px "VT323", monospace`; ctx.textAlign = 'left';
    const hint = 'CLICK VIEW TO LOCK MOUSE · [TAB] INVENTORY · [ESC] MENU';
    const hw2 = ctx.measureText(hint).width + 14 * u;
    ctx.fillStyle = 'rgba(6,12,24,0.72)'; ctx.fillRect(12 * u, h - 76 * u, hw2, 20 * u);
    ctx.fillStyle = '#58e8ff'; ctx.fillText(hint, 19 * u, h - 62 * u);
  }

  ctx.restore();
}

// ---------- boot helper ----------
let ARTBUILT = 0;
function buildArt3D() {
  if (ARTBUILT) return; ARTBUILT = 1;
  if (typeof buildMachines === 'function') buildMachines();
  if (typeof buildProps === 'function') buildProps();
  if (typeof buildIcons === 'function') buildIcons();
  if (typeof buildPeople === 'function') buildPeople();
  if (typeof buildPortraits === 'function') buildPortraits();
  loadPortraits3D();
}
function boot3D() {
  buildArt3D();
  const qMap = typeof location !== 'undefined' && new URLSearchParams(location.search).get('map');
  if (qMap && MAPS[qMap]) {
    P = newPlayer(); F = {}; resetRel();
    giveItem('idcard', 1, true); giveItem('w_pistol', 1, true); P.ammo['10mm'] = 24;
    giveItem('w_sniper', 1, true); P.ammo['3006'] = 10;
    giveItem('medkit', 2, true); giveItem('lockpick', 2, true); giveItem('multitool', 2, true); giveItem('w_baton', 1, true);
    P.cred = 50; P.held = P.inv.find(it => it.id === 'w_pistol');
    const qAt = new URLSearchParams(location.search).get('at') || undefined;
    gotoMap(qMap, qAt);
    return;
  }
  toTitle();
}
