// KING OF WARDRAGON PASS (kdp/) — Interactive Folio UI Renderer
(function (root) {
  'use strict';

  const DATA = root.KDP_DATA;
  const MYTH = root.KDP_MYTH;
  const { moodLabel, clanMoodLabel } = root.KDP_SIM;

  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const $ = id => document.getElementById(id);

  class KdpUI {
    constructor(app) {
      this.app = app;
      this.activeTab = 'hold';
      this.selectedNeighbor = 'glassreach';
      this.selectedMapTarget = { kind: 'neighbor', id: 'glassreach' };
      this.selectedSagaSub = 'chronicle';
      this.selectedMythLore = 'hq_door';
      this.selectedEventSpeaker = null;
      this.ringSwapSlot = null;
      this.warCfg = {
        targetId: 'ironmane',
        kind: 'cattle',
        lancers: 16,
        foot: 24,
        commanderId: 'kestrel',
        magic: 0,
        maneuver: 'charge',
        objective: 'steeds'
      };
      this.hqCfg = {
        mythId: 'hq_door',
        heroId: 'vesper',
        magic: 2
      };
      this.deadAirDraft = null;
      this.createState = {
        step: 0,
        name: 'Clan Signal-Rib',
        emblem: '☼',
        answers: []
      };
      this.toastTimer = null;
    }

    toast(msg) {
      const el = $('toast');
      if (!el) return;
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => el.classList.add('hidden'), 3600);
    }

    // ==================== TITLE & PRESETS ====================
    renderTitle() {
      $('topbar').classList.add('hidden');
      $('ribbon').classList.add('hidden');
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      $('view-title').classList.add('active');
      $('modal-root').classList.add('hidden');

      const hasSave = this.app.hasAnySave();
      $('btn-continue').disabled = !hasSave;

      const list = $('preset-list');
      list.innerHTML = DATA.PRESET_CLANS.map(p => `
        <div class="preset-card" data-preset="${p.id}">
          <div class="pn"><span>${esc(p.emblem)} ${esc(p.name)}</span><span style="color:var(--terracotta);font-size:11px;">START &rarr;</span></div>
          <div class="pd"><strong>${esc(p.tagline)}</strong> — ${esc(p.desc)}</div>
        </div>
      `).join('');
      list.querySelectorAll('.preset-card').forEach(card => {
        card.onclick = () => {
          this.app.audio.sfxPage();
          this.app.startPreset(card.dataset.preset);
        };
      });

      // Read-only cross-cartridge Pretend Co. scanner badge on Title
      const found = [];
      try {
        if (localStorage.getItem('cf_save')) found.push('Chrome Force');
        if (localStorage.getItem('cf2_save')) found.push('Chrome Force II');
        if (localStorage.getItem('ch_meta_v1')) found.push('Carnage Heart');
        const meta = JSON.parse(localStorage.getItem('kdp_meta_v1') || '{"endings":[]}');
        const endStr = meta.endings && meta.endings.length
          ? `<div style="margin-top:4px;color:var(--cerulean-lt);">CROWN ARCHIVE: ${meta.endings.length}/4 ENDINGS REACHED (${meta.endings.join(', ').toUpperCase()})</div>` : '';
        const cartStr = found.length
          ? `<div style="margin-top:4px;color:var(--gold-lt);">SIGNAL RESONANCE: ${found.join(' · ')} detected (+1 Starting Magic)</div>` : '';
        $('title-meta-note').innerHTML = `<strong>THE LAW OF THE PASS:</strong> Keep the Signal burning. Never weld a door shut out of fear.${cartStr}${endStr}`;
      } catch (_) {}
    }

    // ==================== CLAN CREATION WIZARD ====================
    startCreation() {
      this.createState = { step: 0, name: 'Clan Signal-Rib', emblem: '☼', answers: [] };
      $('topbar').classList.add('hidden');
      $('ribbon').classList.add('hidden');
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      $('view-create').classList.add('active');
      this.renderCreation();
    }

    renderCreation() {
      const cs = this.createState;
      const total = DATA.CREATION_QUESTIONS.length;
      const rootEl = $('view-create');

      if (cs.step < total) {
        const q = DATA.CREATION_QUESTIONS[cs.step];
        const pips = DATA.CREATION_QUESTIONS.map((_, i) =>
          `<div class="q-pip ${i < cs.step ? 'done' : i === cs.step ? 'cur' : ''}"></div>`).join('');

        rootEl.innerHTML = `
          <div class="create-left">
            <div class="art-frame create-art">
              <img src="${q.img}" alt="${esc(q.title)}">
            </div>
            <div class="panel" style="flex:0 0 auto;">
              <div class="panel-hdr"><span><span class="tag">CHRONICLE</span>BEFORE-TIME MEMORY</span><span>${cs.step + 1} / ${total}</span></div>
              <div class="panel-body" style="font-size:12px;color:var(--ink-soft);">
                Each answer shapes your clan's founding strengths, ancient feuds, Signal Magic, starting structures, and Mythic lore — just as in <em>King of Dragon Pass</em>.
                <div style="margin-top:8px;display:flex;gap:8px;">
                  <button class="btn sm" id="btn-cr-back">${cs.step === 0 ? '&larr; Title' : '&larr; Previous Question'}</button>
                  <button class="btn sm teal" id="btn-cr-rand">Randomize Remaining</button>
                </div>
              </div>
            </div>
          </div>

          <div class="panel create-right">
            <div class="panel-hdr"><span><span class="tag">ORIGIN</span>${esc(q.title)}</span><span>CLAN CREATION</span></div>
            <div class="panel-body">
              <div class="q-progress">${pips}</div>
              <p class="event-prose">${esc(q.prompt)}</p>
              <div>
                ${q.choices.map((c, idx) => `
                  <button class="choice-btn" data-cidx="${idx}">
                    <div class="cl">${esc(c.label)}</div>
                    <div class="ch">${esc(c.hint)}</div>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        `;

        rootEl.querySelectorAll('.choice-btn').forEach(b => {
          b.onclick = () => {
            this.app.audio.sfxPage();
            cs.answers[cs.step] = Number(b.dataset.cidx);
            cs.step++;
            this.renderCreation();
          };
        });
        $('btn-cr-back').onclick = () => {
          this.app.audio.sfxClick();
          if (cs.step === 0) this.renderTitle();
          else { cs.step--; this.renderCreation(); }
        };
        $('btn-cr-rand').onclick = () => {
          this.app.audio.sfxChime();
          while (cs.answers.length < total) {
            const qq = DATA.CREATION_QUESTIONS[cs.answers.length];
            cs.answers.push(Math.floor(Math.random() * qq.choices.length));
          }
          cs.step = total;
          this.renderCreation();
        };
      } else {
        // Final naming & banner step
        rootEl.innerHTML = `
          <div class="create-left">
            <div class="art-frame create-art">
              <img src="img/tula_panorama.png" alt="Signal-Rib Hold">
            </div>
          </div>
          <div class="panel create-right">
            <div class="panel-hdr"><span><span class="tag">CHARTER</span>NAME YOUR CLAN &amp; BANNER</span><span>READY</span></div>
            <div class="panel-body">
              <p class="event-prose">Your ancestors' choices are carved into the ribs of the fallen titan. Name your clan and raise its banner over Wardragon Pass.</p>
              <label style="display:block;font-weight:700;font-family:var(--serif);margin-bottom:4px;">Clan Name</label>
              <input id="inp-clan-name" type="text" maxlength="26" value="${esc(cs.name)}" style="width:100%;padding:8px 10px;border:2px solid var(--ink);font-family:var(--serif);font-size:15px;background:#fffdf7;margin-bottom:12px;">

              <label style="display:block;font-weight:700;font-family:var(--serif);margin-bottom:4px;">Clan Banner Emblem</label>
              <div class="emblem-row">
                ${DATA.CLAN_EMBLEMS.map(em => `<button class="emblem-opt ${cs.emblem === em ? 'active' : ''}" data-em="${em}">${em}</button>`).join('')}
              </div>

              <div style="background:var(--parchment-2);border:1.5px solid var(--ink);padding:9px;font-size:12px;margin-bottom:14px;">
                <strong>Ancestral Record:</strong><br>
                ${DATA.CREATION_QUESTIONS.map((q, i) => `• ${esc(q.title)}: <em>${esc(q.choices[cs.answers[i] || 0].label)}</em>`).join('<br>')}
              </div>

              <div style="display:flex;gap:10px;justify-content:space-between;">
                <button class="btn" id="btn-cr-prev">&larr; Review Answers</button>
                <button class="btn primary lg" id="btn-cr-launch">LIGHT THE SIGNAL BEACON &rarr;</button>
              </div>
            </div>
          </div>
        `;
        rootEl.querySelectorAll('.emblem-opt').forEach(b => {
          b.onclick = () => {
            this.app.audio.sfxClick();
            cs.emblem = b.dataset.em;
            cs.name = $('inp-clan-name').value.trim() || cs.name;
            this.renderCreation();
          };
        });
        $('btn-cr-prev').onclick = () => { cs.step = total - 1; this.renderCreation(); };
        $('btn-cr-launch').onclick = () => {
          this.app.audio.sfxChime();
          const nm = $('inp-clan-name').value.trim() || 'Clan Signal-Rib';
          this.app.finishCreation(nm, cs.emblem, cs.answers);
        };
      }
    }

    // ==================== MAIN GAME REFRESH ====================
    switchTab(tab) {
      this.activeTab = tab;
      document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      const el = $('view-' + tab);
      if (el) el.classList.add('active');
      this.renderActiveTab();
    }

    renderAll() {
      const s = this.app.sim.state;
      if (!s) return this.renderTitle();

      $('topbar').classList.remove('hidden');
      $('ribbon').classList.remove('hidden');

      const seas = DATA.SEASONS[s.season] || DATA.SEASONS[0];
      $('top-emblem').textContent = s.emblem;
      $('top-clan-name').textContent = s.clanName.toUpperCase();
      $('top-clan-sub').textContent = `YEAR ${s.year} · ${s.tribe.formed ? s.tribe.name.toUpperCase() : s.creed.toUpperCase()}`;

      const sp = $('pill-season');
      sp.textContent = `${seas.roman} · ${seas.short}`;
      sp.style.borderColor = seas.color;
      sp.style.background = seas.color + '33';

      $('res-people').textContent = s.people;
      $('res-lancers').textContent = s.lancers;
      $('res-steeds').textContent = s.steeds;
      $('res-food').textContent = s.food;
      $('pill-food').classList.toggle('warn', s.food < Math.round(s.people * 0.25));
      $('res-goods').textContent = s.goods;
      $('res-magic').textContent = s.magic;
      $('res-mood').textContent = `${clanMoodLabel(s.clanMood)} (${s.clanMood})`;
      $('pill-mood').classList.toggle('warn', s.clanMood < 32);
      $('res-fame').textContent = s.fame;

      const ap = $('ap-badge');
      if (s.season === 4) {
        ap.textContent = 'SACRED TIME';
        ap.classList.add('empty');
        $('btn-end-season').textContent = 'ALLOCATE MAGIC';
      } else {
        ap.textContent = `AP: ${s.actionsLeft}/${s.maxActions}`;
        ap.classList.toggle('empty', s.actionsLeft === 0);
        $('btn-end-season').textContent = s.seasonEventDone ? 'END SEASON →' : 'COUNCIL & END →';
      }

      document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === this.activeTab));
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      const curView = $('view-' + this.activeTab);
      if (curView) curView.classList.add('active');

      this.renderActiveTab();
      this.renderModals();
    }

    renderActiveTab() {
      if (this.activeTab === 'hold') this.renderHold();
      else if (this.activeTab === 'ring') this.renderRing();
      else if (this.activeTab === 'map') this.renderMap();
      else if (this.activeTab === 'diplo') this.renderDiplo();
      else if (this.activeTab === 'war') this.renderWar();
      else if (this.activeTab === 'myth') this.renderMyth();
      else if (this.activeTab === 'saga') this.renderSaga();
    }

    // ==================== TAB 1: HOLD (TULA) ====================
    renderHold() {
      const s = this.app.sim.state;
      const seas = DATA.SEASONS[s.season];
      const builtCount = Object.values(s.structures).filter(x => x.built).length;
      const upkeep = Object.values(s.structures).filter(x => x.built).reduce((a, b) => a + b.upkeep, 0);
      const ks = this.app.sim.getKingshipStatus();

      const el = $('view-hold');
      el.innerHTML = `
        <div class="workspace-pad">
          <div class="hold-main">
            <div class="art-frame tula-hero">
              <img src="img/tula_panorama.png" alt="Signal-Rib Hold">
              <button class="hotspot-pin" style="left:56%;top:22%;" data-jump="myth">☼ SIGNAL BEACON</button>
              <button class="hotspot-pin" style="left:16%;top:50%;" data-jump="hold-work">⚘ HYDRO TERRACES</button>
              <button class="hotspot-pin" style="left:82%;top:68%;" data-jump="war">⚔ CHROME CORRALS</button>
              <button class="hotspot-pin" style="left:36%;top:35%;" data-jump="ring">☖ RIB COUNCIL HALL</button>
              <button class="hotspot-pin" style="left:72%;top:40%;" data-jump="map">◈ PASS GATEWAY</button>
              <div class="tula-overlay">
                <div class="tula-plaque">
                  <h2>${esc(s.emblem)} ${esc(s.clanName)} — Titan-Rib Hold</h2>
                  <p><strong>${esc(seas.name)}:</strong> ${esc(seas.desc)} <em>(${esc(seas.hint)})</em></p>
                </div>
                <div class="tula-plaque" style="max-width:30%;text-align:right;">
                  <div style="font-family:var(--mono);font-size:10.5px;color:var(--cerulean-lt);">WARDRAGON HUM</div>
                  <div style="font-family:var(--serif);font-size:15px;font-weight:700;color:${s.wardragon >= 55 ? '#ff8f73' : '#e8c373'};">${s.wardragon} / 100 ${s.wardragon >= 75 ? '· CRITICAL!' : s.wardragon >= 55 ? '· RESTLESS' : '· SLEEPING'}</div>
                  <div style="font-size:10.5px;color:#cbd5e1;">Relic: ${esc(s.relic)}</div>
                </div>
              </div>
            </div>

            <div class="hold-bottom">
              <div class="panel">
                <div class="panel-hdr"><span><span class="tag">LABOR</span>WORKFORCE ALLOCATION</span><span id="wk-total">100%</span></div>
                <div class="panel-body">
                  <div class="slider-row"><span>⚘ Hydro-Farms</span><input type="range" min="5" max="80" value="${s.work.food}" data-wk="food"><span class="val" data-wk-val="food">${s.work.food}%</span></div>
                  <div class="slider-row"><span>⚒ Salvage/Goods</span><input type="range" min="5" max="80" value="${s.work.goods}" data-wk="goods"><span class="val" data-wk-val="goods">${s.work.goods}%</span></div>
                  <div class="slider-row"><span>⛨ Canyon Watch</span><input type="range" min="5" max="80" value="${s.work.patrol}" data-wk="patrol"><span class="val" data-wk-val="patrol">${s.work.patrol}%</span></div>
                  <div class="slider-row"><span>♞ Herds &amp; Upkeep</span><input type="range" min="5" max="80" value="${s.work.build}" data-wk="build"><span class="val" data-wk-val="build">${s.work.build}%</span></div>
                  <div style="border-top:1px dashed var(--ink-soft);padding-top:7px;margin-top:4px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <span style="font-size:11.5px;color:var(--ink-soft);">Structure upkeep: <strong>-${upkeep} Goods/season</strong></span>
                    <button class="btn sm gold" id="btn-train-lancers">OUTFIT +5 LANCERS (15G)</button>
                  </div>
                </div>
              </div>

              <div class="panel">
                <div class="panel-hdr"><span><span class="tag">FEED</span>SEASON LEDGER &amp; CROWN PULSE</span><span>Y${s.year}</span></div>
                <div class="panel-body">
                  <div style="margin-bottom:7px;padding:6px 8px;background:var(--parchment-2);border:1.5px solid var(--ink);font-size:12px;">
                    <strong>Kingship Path:</strong>
                    Tribe ${ks.tribeFormed ? `<span style="color:var(--sage);font-weight:700;">✓ ${ks.tribeCount}/4 clans</span>` : `(${ks.friendlyCount}/3 friendly)`} ·
                    Heroquests <strong>${ks.heroquests}/3+</strong> ·
                    Fame <strong>${ks.fame}/250</strong>
                    ${ks.canClaimCrown ? ' <button class="btn sm primary" id="btn-hold-crown" style="margin-left:6px;">CLAIM CROWN!</button>' : ''}
                  </div>
                  ${s.lastSeasonSummary ? `
                    <div style="margin-bottom:7px;padding:6px 8px;background:#eef3ee;border:1.5px solid var(--sage);font-size:11.5px;">
                      <strong style="color:var(--sage);font-family:var(--mono);font-size:10.5px;">LEDGER · ${esc(s.lastSeasonSummary.from.toUpperCase())} → ${esc(s.lastSeasonSummary.to.toUpperCase())}</strong><br>
                      ${s.lastSeasonSummary.lines.map(l => `• ${esc(l)}`).join('<br>')}
                    </div>
                  ` : (s.yearOmen ? `<div style="margin-bottom:7px;padding:6px 8px;background:#f7f1e1;border:1px solid var(--gold);font-size:11.5px;"><strong>Year ${s.year} Omen:</strong> <em>${esc(s.yearOmen)}</em></div>` : '')}
                  <div class="saga-feed">
                    ${s.chronicle.slice(0, 5).map(c => `
                      <div class="saga-entry ${c.kind}"><span class="saga-date">Y${c.year} ${esc(c.season)}</span>${esc(c.text)}</div>
                    `).join('')}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <aside class="hold-side">
            <div class="panel" style="flex:1;">
              <div class="panel-hdr"><span><span class="tag">WORKS</span>HOLD STRUCTURES</span><span>${builtCount} / ${Object.keys(s.structures).length}</span></div>
              <div class="panel-body">
                <div class="struct-grid">
                  ${Object.values(s.structures).map(st => {
                    const cost = this.app.sim.hasBlessing('bl_masonry') ? Math.round(st.cost * 0.8) : st.cost;
                    return `
                      <div class="struct-item ${st.built ? 'built' : ''}">
                        <div>
                          <div class="st-name">${st.icon} ${esc(st.name)} ${st.built ? '<span style="color:var(--sage);font-size:11px;">[BUILT]</span>' : ''}</div>
                          <div class="st-fx">${esc(st.effect)} (Upkeep: ${st.upkeep}G)</div>
                        </div>
                        ${st.built ? '' : `<button class="btn sm teal" data-build="${st.id}" ${s.goods < cost || s.actionsLeft <= 0 ? 'disabled' : ''}>BUILD (${cost}G)</button>`}
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          </aside>
        </div>
      `;

      el.querySelectorAll('.hotspot-pin').forEach(p => {
        p.onclick = () => {
          this.app.audio.sfxClick();
          const j = p.dataset.jump;
          if (j !== 'hold-work') this.switchTab(j);
        };
      });

      el.querySelectorAll('input[data-wk]').forEach(inp => {
        inp.oninput = () => {
          const k = inp.dataset.wk;
          const w = { ...s.work, [k]: Number(inp.value) };
          const clean = this.app.sim.setWorkAllocation(w, k);
          ['food', 'goods', 'patrol', 'build'].forEach(key => {
            const sl = el.querySelector(`input[data-wk="${key}"]`);
            const vl = el.querySelector(`span[data-wk-val="${key}"]`);
            if (sl) sl.value = clean[key];
            if (vl) vl.textContent = clean[key] + '%';
          });
        };
      });

      el.querySelectorAll('button[data-build]').forEach(b => {
        b.onclick = () => {
          const res = this.app.sim.buildStructure(b.dataset.build);
          if (res.ok) { this.app.audio.sfxChime(); this.toast(res.msg); this.app.autosave(); this.renderAll(); }
          else { this.app.audio.sfxBad(); this.toast(res.msg); }
        };
      });

      $('btn-train-lancers').onclick = () => {
        const res = this.app.sim.trainLancers(5);
        if (res.ok) { this.app.audio.sfxHorn(); this.toast(res.msg); this.app.autosave(); this.renderAll(); }
        else { this.app.audio.sfxBad(); this.toast(res.msg); }
      };

      const crBtn = $('btn-hold-crown');
      if (crBtn) crBtn.onclick = () => this.switchTab('saga');
    }

    // ==================== TAB 2: CLAN RING ====================
    renderRing() {
      const s = this.app.sim.state;
      const seatedSet = new Set(s.ring);
      const reserves = Object.values(s.nobles).filter(n => !n.dead && !seatedSet.has(n.id));

      const cardHTML = (n, seatIdx) => {
        const isChief = seatIdx === 0;
        const cult = DATA.CULTS[n.patron];
        const skills = DATA.SKILL_KEYS.map(k => {
          const v = n.stats[k];
          return `<div class="${v >= 4 ? 'hi' : ''}">${k.toUpperCase()}: ${v}</div>`;
        }).join('');
        return `
          <div class="noble-card ${isChief ? 'chief' : ''}">
            <div class="noble-top">
              <img class="noble-port" src="${n.img}" alt="${esc(n.name)}">
              <div style="flex:1;min-width:0;">
                <div class="noble-name">${isChief ? '♛ ' : ''}${esc(n.name)}</div>
                <div class="noble-role">${esc(n.role)}</div>
                <div class="noble-meta">${esc(n.species)} · Age ${n.age} · ${esc(cult ? cult.name : n.patron)}</div>
                ${n.wounded > 0 ? `<div style="color:var(--crimson);font-weight:700;font-size:11px;">✚ Wounded (${n.wounded} seasons)</div>` : ''}
                ${n.hqDone > 0 ? `<div style="color:var(--cerulean);font-weight:700;font-size:11px;">✦ Heroquester (×${n.hqDone})</div>` : ''}
              </div>
            </div>
            <div class="skill-mini-grid">${skills}</div>
            <div class="noble-bio">"${esc(n.motto)}"</div>
            <div style="display:flex;gap:5px;justify-content:space-between;margin-top:auto;">
              ${seatIdx >= 0 ? `
                ${!isChief ? `<button class="btn sm gold" data-chief="${n.id}">MAKE CHIEF</button>` : '<span style="font-family:var(--mono);font-size:10.5px;color:var(--terracotta);font-weight:700;">CLAN CHIEF</span>'}
                <button class="btn sm" data-swapslot="${seatIdx}">${this.ringSwapSlot === seatIdx ? 'SELECT RESERVE →' : 'REPLACE SEAT'}</button>
              ` : `
                <button class="btn sm teal" data-seat="${n.id}" ${this.ringSwapSlot === null ? 'disabled' : ''}>SEAT IN SLOT #${this.ringSwapSlot !== null ? this.ringSwapSlot + 1 : '?'}</button>
              `}
            </div>
          </div>
        `;
      };

      const el = $('view-ring');
      el.innerHTML = `
        <div class="workspace-pad">
          <div class="panel" style="flex:1.7;">
            <div class="panel-hdr"><span><span class="tag">RING</span>THE SEVEN-SEAT CLAN COUNCIL</span><span>BEST SKILLS GUIDE EVENTS &amp; MISSIONS</span></div>
            <div class="panel-body">
              <div class="ring-grid">
                ${s.ring.map((nid, idx) => cardHTML(s.nobles[nid], idx)).join('')}
              </div>
            </div>
          </div>

          <div class="panel" style="flex:0.88;">
            <div class="panel-hdr"><span><span class="tag">NOBLES</span>RESERVE NOTABLES (${reserves.length})</span><span>${this.ringSwapSlot !== null ? `REPLACING SEAT #${this.ringSwapSlot + 1}` : 'CLICK REPLACE ON A SEAT'}</span></div>
            <div class="panel-body">
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${reserves.map(n => cardHTML(n, -1)).join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll('button[data-chief]').forEach(b => {
        b.onclick = () => {
          const res = this.app.sim.setChief(b.dataset.chief);
          this.app.audio.sfxVoice(s.nobles[b.dataset.chief]);
          this.toast(res.msg);
          this.renderAll();
        };
      });
      el.querySelectorAll('button[data-swapslot]').forEach(b => {
        b.onclick = () => {
          const idx = Number(b.dataset.swapslot);
          this.ringSwapSlot = this.ringSwapSlot === idx ? null : idx;
          this.app.audio.sfxClick();
          this.renderRing();
        };
      });
      el.querySelectorAll('button[data-seat]').forEach(b => {
        b.onclick = () => {
          if (this.ringSwapSlot === null) return;
          const res = this.app.sim.appointToRing(this.ringSwapSlot, b.dataset.seat);
          this.ringSwapSlot = null;
          this.app.audio.sfxVoice(s.nobles[b.dataset.seat]);
          this.toast(res.msg);
          this.renderAll();
        };
      });
    }

    // ==================== TAB 3: INTERACTIVE PASS MAP ====================
    renderMap() {
      const s = this.app.sim.state;
      const home = DATA.HOME_COORD;
      const sel = this.selectedMapTarget;

      // Build SVG overlay: trade routes, tribe bonds, Signal-Rib Hold, 8 neighbors, 6 exploration sites
      const lines = [];
      Object.values(s.neighbors).forEach(nb => {
        if (nb.tradeRoute) {
          lines.push(`<line x1="${home.x}" y1="${home.y}" x2="${nb.x}" y2="${nb.y}" stroke="#f0c869" stroke-width="2.6" stroke-dasharray="7 5" opacity="0.9"/>`);
        }
        if (nb.inTribe) {
          lines.push(`<line x1="${home.x}" y1="${home.y}" x2="${nb.x}" y2="${nb.y}" stroke="#5bb5c6" stroke-width="3.5" opacity="0.88"/>`);
        }
      });

      const sitePins = Object.values(s.sites).map(st => {
        const done = st.status === 'surveyed';
        const isSel = sel.kind === 'site' && sel.id === st.id;
        return `
          <g class="map-pin" data-kind="site" data-id="${st.id}" transform="translate(${st.x},${st.y})">
            <polygon points="0,-13 13,0 0,13 -13,0" fill="${done ? '#4f7b5e' : '#2a3647'}" stroke="${isSel ? '#f0c869' : '#f3ebd7'}" stroke-width="${isSel ? 3 : 2}"/>
            <text y="4" text-anchor="middle" fill="#fff7e6" font-size="11" font-weight="700">${done ? '✓' : '?'}</text>
            <text y="25" text-anchor="middle" class="map-label" style="font-size:10.5px;fill:${done ? '#c2f0d0' : '#f0c869'};">${esc(st.name)}</text>
          </g>
        `;
      }).join('');

      const clanPins = Object.values(s.neighbors).map(nb => {
        const isSel = sel.kind === 'neighbor' && sel.id === nb.id;
        const ml = moodLabel(nb.mood);
        const ringCol = nb.inTribe ? '#5bb5c6' : nb.mood <= -20 ? '#d9534f' : nb.mood >= 35 ? '#72c28b' : '#f3ebd7';
        return `
          <g class="map-pin" data-kind="neighbor" data-id="${nb.id}" transform="translate(${nb.x},${nb.y})">
            <circle class="pin-ring" r="${isSel ? 20 : 16}" fill="${nb.color}" stroke="${isSel ? '#f0c869' : ringCol}" stroke-width="${isSel ? 3.5 : 2.5}"/>
            <text y="5" text-anchor="middle" fill="#fff8ec" font-size="15" font-weight="700">${nb.banner}</text>
            <text y="31" text-anchor="middle" class="map-label">${esc(nb.name)}</text>
            <text y="43" text-anchor="middle" class="map-label" style="font-size:9.5px;fill:${nb.mood <= -20 ? '#ffb3ad' : '#d6ecf0'};">${esc(ml.text)}${nb.inTribe ? ' ★TRIBE' : ''}</text>
          </g>
        `;
      }).join('');

      const homePin = `
        <g transform="translate(${home.x},${home.y})">
          <circle r="21" fill="#b85838" stroke="#f0c869" stroke-width="3.5"/>
          <text y="6" text-anchor="middle" fill="#fff8ec" font-size="18" font-weight="700">${esc(s.emblem)}</text>
          <text y="35" text-anchor="middle" class="map-label" style="fill:#ffe08c;font-size:13px;">${esc(s.clanName)}</text>
        </g>
      `;

      // Side Inspector
      let sideHTML = '';
      if (sel.kind === 'site') {
        const st = s.sites[sel.id];
        const leaders = this.app.sim.ringNobles();
        sideHTML = `
          <div class="art-frame" style="aspect-ratio:4/3;margin-bottom:8px;">
            <img src="${st.img}" alt="${esc(st.name)}">
          </div>
          <h3 style="font-family:var(--serif);margin:0 0 4px;">${esc(st.name)}</h3>
          <div style="font-family:var(--mono);font-size:11px;color:var(--cerulean);margin-bottom:6px;">
            STATUS: ${st.status.toUpperCase()} · HAZARD TIER ${st.difficulty} / 5
          </div>
          <p style="margin:0 0 10px;font-size:12.5px;">${esc(st.desc)}</p>
          ${st.status === 'surveyed'
            ? `<div class="outcome-box" style="font-size:12.5px;"><strong>Mapped Archive:</strong> ${esc(st.rewards.lore)}</div>`
            : `
              <label style="font-size:11.5px;font-weight:700;display:block;margin-bottom:4px;">Expedition Leader (Lore / Craft / War):</label>
              <select id="sel-exp-leader" style="width:100%;padding:6px;border:1.5px solid var(--ink);margin-bottom:8px;font-family:var(--serif);">
                ${leaders.map(n => `<option value="${n.id}">${esc(n.name)} (Lore ${n.stats.lore} / Craft ${n.stats.craft} / War ${n.stats.war})</option>`).join('')}
              </select>
              <button class="btn primary" style="width:100%;" id="btn-launch-explore" ${s.actionsLeft <= 0 ? 'disabled' : ''}>DISPATCH EXPEDITION (1 ACTION)</button>
            `}
        `;
      } else {
        const nb = s.neighbors[sel.id] || s.neighbors.glassreach;
        const ml = moodLabel(nb.mood);
        const cult = DATA.CULTS[nb.patron];
        sideHTML = `
          <h3 style="font-family:var(--serif);margin:0 0 2px;font-size:17px;">${nb.banner} ${esc(nb.name)}</h3>
          <div style="font-family:var(--mono);font-size:11px;color:var(--cerulean);margin-bottom:6px;">${esc(nb.region)} · Patron: ${esc(cult ? cult.name : nb.patron)}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
            <span class="mood-pill ${ml.cls}">${esc(ml.text)} (${nb.mood})</span>
            <span class="mood-pill mid">Strength: ${nb.strength}</span>
            <span class="mood-pill mid">Favors Owed: ${nb.favors}</span>
            ${nb.tradeRoute ? '<span class="mood-pill ok">Trade Route</span>' : ''}
            ${nb.inTribe ? '<span class="mood-pill ally">Tribe Member</span>' : ''}
          </div>
          <p style="margin:0 0 10px;font-size:12.5px;">${esc(nb.desc)}</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <button class="btn teal" id="btn-map-diplo">OPEN DIPLOMACY</button>
            <button class="btn crimson" id="btn-map-raid">PLAN RAID</button>
            <button class="btn sm gold" id="btn-map-caravan" ${s.actionsLeft <= 0 ? 'disabled' : ''}>SEND CARAVAN (1 AP)</button>
            <button class="btn sm" id="btn-map-gift" ${s.actionsLeft <= 0 || s.goods < 15 ? 'disabled' : ''}>SEND GIFT 15G (1 AP)</button>
          </div>
        `;
      }

      const el = $('view-map');
      el.innerHTML = `
        <div class="workspace-pad">
          <div class="map-stage">
            <div class="map-frame">
              <img class="map-bg" src="img/pass_map.png" alt="Illustrated map of Wardragon Pass">
              <svg class="map-svg" viewBox="0 0 1000 562" preserveAspectRatio="xMidYMid meet">
                ${lines.join('')}
                ${sitePins}
                ${clanPins}
                ${homePin}
              </svg>
            </div>
          </div>
          <aside class="map-side">
            <div class="panel" style="flex:1;">
              <div class="panel-hdr"><span><span class="tag">ATLAS</span>${sel.kind === 'site' ? 'FRONTIER SITE' : 'NEIGHBOR DOSSIER'}</span><span>CLICK MAP PINS</span></div>
              <div class="panel-body">${sideHTML}</div>
            </div>
            <div class="panel" style="flex:0 0 auto;">
              <div class="panel-body" style="padding:8px 10px;font-size:11px;display:flex;justify-content:space-between;color:var(--ink-soft);">
                <span><strong>Legend:</strong> ● Clans &nbsp; ◆ Ruins</span>
                <span><span style="color:var(--gold);font-weight:700;">---</span> Trade &nbsp; <span style="color:var(--cerulean);font-weight:700;">━━</span> Tribe</span>
              </div>
            </div>
          </aside>
        </div>
      `;

      el.querySelectorAll('.map-pin').forEach(p => {
        p.onclick = () => {
          this.app.audio.sfxClick();
          this.selectedMapTarget = { kind: p.dataset.kind, id: p.dataset.id };
          if (p.dataset.kind === 'neighbor') this.selectedNeighbor = p.dataset.id;
          this.renderMap();
        };
      });

      const expBtn = $('btn-launch-explore');
      if (expBtn) expBtn.onclick = () => {
        const lid = $('sel-exp-leader').value;
        const res = this.app.sim.exploreSite(sel.id, lid);
        if (res.ok) {
          this.app.audio[res.report.ok ? 'sfxChime' : 'sfxBad']();
          this.app.autosave();
          this.renderAll();
        } else { this.app.audio.sfxBad(); this.toast(res.msg); }
      };

      const dBtn = $('btn-map-diplo');
      if (dBtn) dBtn.onclick = () => { this.selectedNeighbor = sel.id; this.switchTab('diplo'); };
      const rBtn = $('btn-map-raid');
      if (rBtn) rBtn.onclick = () => { this.warCfg.targetId = sel.id; this.switchTab('war'); };
      const cBtn = $('btn-map-caravan');
      if (cBtn) cBtn.onclick = () => {
        const res = this.app.sim.sendEnvoy(sel.id, 'caravan');
        this.app.audio[res.ok ? 'sfxChime' : 'sfxBad']();
        this.toast(res.msg); this.app.autosave(); this.renderAll();
      };
      const gBtn = $('btn-map-gift');
      if (gBtn) gBtn.onclick = () => {
        const res = this.app.sim.sendEnvoy(sel.id, 'gift', 15);
        this.app.audio[res.ok ? 'sfxChime' : 'sfxBad']();
        this.toast(res.msg); this.app.autosave(); this.renderAll();
      };
    }

    // ==================== TAB 4: DIPLOMACY & TRIBAL MOOT ====================
    renderDiplo() {
      const s = this.app.sim.state;
      const nb = s.neighbors[this.selectedNeighbor] || s.neighbors.glassreach;
      const ml = moodLabel(nb.mood);
      const ks = this.app.sim.getKingshipStatus();

      const el = $('view-diplo');
      el.innerHTML = `
        <div class="workspace-pad">
          <div class="panel" style="flex:1.45;">
            <div class="panel-hdr"><span><span class="tag">CLANS</span>EIGHT POWERS OF WARDRAGON PASS</span><span>${ks.tribeFormed ? `TRIBE: ${esc(s.tribe.name)}` : `${ks.friendlyCount} FRIENDLY`}</span></div>
            <div class="panel-body">
              <div class="diplo-list">
                ${Object.values(s.neighbors).map(c => {
                  const m = moodLabel(c.mood);
                  return `
                    <div class="clan-row ${c.id === nb.id ? 'selected' : ''}" data-nb="${c.id}">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                        <strong style="font-family:var(--serif);font-size:13.5px;">${c.banner} ${esc(c.name)}</strong>
                        <span class="mood-pill ${m.cls}">${esc(m.text)} (${c.mood})</span>
                      </div>
                      <div style="font-size:11px;color:var(--ink-soft);margin-bottom:5px;">${esc(c.region)} · ${c.traits.join(' · ')}</div>
                      <div style="font-family:var(--mono);font-size:10.5px;display:flex;gap:8px;flex-wrap:wrap;">
                        <span>PWR ${c.strength}</span>
                        <span>FAVORS ${c.favors}</span>
                        ${c.tradeRoute ? '<span style="color:var(--sage);font-weight:700;">✓ ROUTE</span>' : ''}
                        ${c.inTribe ? '<span style="color:var(--cerulean);font-weight:700;">★ TRIBE</span>' : ''}
                        ${c.feud ? '<span style="color:var(--crimson);font-weight:700;">⚔ FEUD</span>' : ''}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <aside class="map-side" style="flex:0.95;">
            <div class="panel" style="flex:1;">
              <div class="panel-hdr"><span><span class="tag">ENVOY</span>${esc(nb.name)}</span><span>${s.actionsLeft} AP</span></div>
              <div class="panel-body">
                <p style="margin:0 0 8px;font-size:12.5px;">${esc(nb.desc)}</p>
                <div style="display:flex;flex-direction:column;gap:6px;">
                  <button class="btn teal" data-mis="caravan" ${s.actionsLeft <= 0 ? 'disabled' : ''}>Send Trade Caravan (Profit Goods)</button>
                  <button class="btn gold" data-mis="gift" data-amt="15" ${s.actionsLeft <= 0 || s.goods < 15 ? 'disabled' : ''}>Send Modest Gift (15 Goods → Mood+)</button>
                  <button class="btn gold" data-mis="gift" data-amt="25" ${s.actionsLeft <= 0 || s.goods < 25 ? 'disabled' : ''}>Send Lavish Gift (25 Goods → Mood++ &amp; +1 Favor)</button>
                  <button class="btn" data-mis="route" ${s.actionsLeft <= 0 || nb.tradeRoute || nb.mood < 10 || s.goods < 18 ? 'disabled' : ''}>Establish Permanent Trade Route (18G, Mood 10+)</button>
                  <button class="btn" data-mis="favor" ${s.actionsLeft <= 0 || nb.favors <= 0 ? 'disabled' : ''}>Call In Favor (${nb.favors} owed → +45 Food, +20 Goods)</button>
                  <button class="btn" data-mis="ally" ${s.actionsLeft <= 0 || nb.mood < 35 ? 'disabled' : ''}>Swear Beacon Alliance (Friendly 35+ → +10 Fame, +1 Favor)</button>
                  ${s.tribe.formed && !nb.inTribe ? `<button class="btn teal" id="btn-invite-tribe" ${s.actionsLeft <= 0 || nb.mood < 40 ? 'disabled' : ''}>Invite into ${esc(s.tribe.name)} (Mood 40+)</button>` : ''}
                  ${(nb.feud || nb.mood < 0) ? `<button class="btn" data-mis="feud" ${s.actionsLeft <= 0 || s.goods < 22 ? 'disabled' : ''}>Settle Feud / Pay Wergild (22 Goods)</button>` : ''}
                  <button class="btn crimson" data-mis="tribute" ${s.actionsLeft <= 0 ? 'disabled' : ''}>Demand Road Tribute (Intimidate)</button>
                </div>
              </div>
            </div>

            <div class="panel" style="flex:0 0 auto;">
              <div class="panel-hdr"><span><span class="tag">MOOT</span>TRIBAL CONFEDERATION</span></div>
              <div class="panel-body">
                ${s.tribe.formed ? `
                  <div style="font-size:12.5px;margin-bottom:6px;"><strong>${esc(s.tribe.name)}</strong> unites <strong>${1 + s.tribe.members.length}</strong> clans across Wardragon Pass (4+ needed for Crown)!</div>
                  <button class="btn primary" style="width:100%;" id="btn-diplo-crown" ${ks.canClaimCrown ? '' : 'disabled'}>${ks.canClaimCrown ? '♛ CONVENE CORONATION MOOT!' : `CROWN: ${ks.tribeCount}/4 CLANS · ${ks.heroquests}/3 HQ · ${ks.fame}/250 FAME`}</button>
                ` : `
                  <div style="font-size:12px;margin-bottom:8px;">Form a Tribe by uniting 3+ Friendly clans (35+ mood) with 55+ Fame.</div>
                  <button class="btn primary" style="width:100%;" id="btn-call-moot" ${!ks.canFormTribe || s.actionsLeft <= 0 ? 'disabled' : ''}>CONVENE TRIBAL MOOT (1 ACTION)</button>
                `}
              </div>
            </div>
          </aside>
        </div>
      `;

      el.querySelectorAll('.clan-row').forEach(r => {
        r.onclick = () => { this.app.audio.sfxClick(); this.selectedNeighbor = r.dataset.nb; this.renderDiplo(); };
      });
      el.querySelectorAll('button[data-mis]').forEach(b => {
        b.onclick = () => {
          const res = this.app.sim.sendEnvoy(nb.id, b.dataset.mis, Number(b.dataset.amt || 15));
          this.app.audio[res.ok ? 'sfxChime' : 'sfxBad']();
          this.toast(res.msg); this.app.autosave(); this.renderAll();
        };
      });
      const invBtn = $('btn-invite-tribe');
      if (invBtn) invBtn.onclick = () => {
        const res = this.app.sim.inviteToTribe(nb.id);
        this.app.audio[res.ok ? 'sfxChime' : 'sfxBad']();
        this.toast(res.msg); this.app.autosave(); this.renderAll();
      };
      const mootBtn = $('btn-call-moot');
      if (mootBtn) mootBtn.onclick = () => {
        const res = this.app.sim.callTribalMoot();
        this.app.audio[res.ok && res.formed ? 'sfxChime' : 'sfxHorn']();
        this.app.autosave(); this.renderAll();
      };
      const crBtn = $('btn-diplo-crown');
      if (crBtn) crBtn.onclick = () => {
        const res = this.app.sim.claimCrown();
        if (res.ok) { this.app.audio.playMusic('ending'); this.renderAll(); }
        else this.toast(res.msg);
      };
    }

    // ==================== TAB 5: WAR & RAIDS ====================
    renderWar() {
      const s = this.app.sim.state;
      const wc = this.warCfg;
      const rested = this.app.sim.lancersReady();
      wc.lancers = Math.min(wc.lancers, rested);
      const maxFoot = Math.floor(s.people * 0.35);
      wc.foot = Math.min(wc.foot, maxFoot);
      wc.magic = Math.min(wc.magic, Math.min(3, s.magic));
      const target = s.neighbors[wc.targetId] || s.neighbors.ironmane;
      const leaders = this.app.sim.ringNobles();
      if (!leaders.find(n => n.id === wc.commanderId)) wc.commanderId = leaders[0].id;
      const cmd = s.nobles[wc.commanderId];
      const odds = this.app.sim.raidOdds(wc);

      const el = $('view-war');
      el.innerHTML = `
        <div class="workspace-pad">
          <div class="war-grid">
            <div class="panel">
              <div class="panel-hdr"><span><span class="tag">RAID</span>TACTICAL EXPEDITION PLANNER</span><span>${s.actionsLeft} AP</span></div>
              <div class="panel-body">
                <label style="font-weight:700;font-family:var(--serif);">1. Target Clan</label>
                <div class="pill-group">
                  ${Object.values(s.neighbors).map(nb => `
                    <button class="pill-opt ${wc.targetId === nb.id ? 'active' : ''}" data-wt="${nb.id}">${nb.banner} ${esc(nb.name)} (${nb.strength})</button>
                  `).join('')}
                </div>

                <label style="font-weight:700;font-family:var(--serif);">2. Mission Type</label>
                <div class="pill-group">
                  <button class="pill-opt ${wc.kind === 'cattle' ? 'active' : ''}" data-wk="cattle">Chrome Steed Raid (Low Risk)</button>
                  <button class="pill-opt ${wc.kind === 'skirmish' ? 'active' : ''}" data-wk="skirmish">Salvage Raid (Balanced)</button>
                  <button class="pill-opt ${wc.kind === 'battle' ? 'active' : ''}" data-wk="battle">Full Battle (High Fame &amp; Tribute)</button>
                </div>

                <label style="font-weight:700;font-family:var(--serif);">3. Commit Forces &amp; Signal Magic</label>
                <div class="slider-row"><span>Chrome Lancers</span><input type="range" min="0" max="${rested}" value="${wc.lancers}" id="sl-war-l"><span class="val">${wc.lancers}/${rested} rested</span></div>
                <div class="slider-row"><span>Foot Thanes</span><input type="range" min="0" max="${maxFoot}" value="${wc.foot}" id="sl-war-f"><span class="val">${wc.foot}/${maxFoot}</span></div>
                <div class="slider-row"><span>Signal Magic</span><input type="range" min="0" max="${Math.min(3, s.magic)}" value="${wc.magic}" id="sl-war-m"><span class="val">${wc.magic}</span></div>

                <label style="font-weight:700;font-family:var(--serif);">4. Opening Maneuver</label>
                <div class="pill-group">
                  ${[['charge','Charge (+Atk/+Risk)'],['ambush','Ambush (Surprise)'],['maneuver','Maneuver (Balanced)'],['skirmish','Skirmish (Low Loss)'],['parley','Parley / Probe']].map(([k, lbl]) => `
                    <button class="pill-opt ${wc.maneuver === k ? 'active' : ''}" data-wm="${k}">${lbl}</button>
                  `).join('')}
                </div>

                <label style="font-weight:700;font-family:var(--serif);">5. Primary Objective</label>
                <div class="pill-group">
                  ${[['steeds','Drive Off Chrome Steeds'],['goods','Plunder Salvage Goods'],['casualties','Break Enemy Strength']].map(([k, lbl]) => `
                    <button class="pill-opt ${wc.objective === k ? 'active' : ''}" data-wo="${k}">${lbl}</button>
                  `).join('')}
                </div>

                <button class="btn crimson lg" style="width:100%;margin-top:6px;" id="btn-launch-raid" ${s.actionsLeft <= 0 || (wc.lancers + wc.foot) < 10 ? 'disabled' : ''}>SOUND THE WAR HORNS — LAUNCH RAID (1 ACTION)</button>
              </div>
            </div>

            <div class="panel">
              <div class="panel-hdr"><span><span class="tag">BRIEF</span>COMMANDER &amp; FORCE ESTIMATE</span><span>WINS: ${s.stats.raidsWon}</span></div>
              <div class="panel-body">
                <div class="art-frame" style="aspect-ratio:4/3;margin-bottom:10px;">
                  <img src="img/ev_raid.png" alt="Chrome lancer desert charge">
                </div>
                <label style="font-weight:700;font-family:var(--serif);display:block;margin-bottom:4px;">War Commander</label>
                <select id="sel-war-cmd" style="width:100%;padding:6px;border:1.5px solid var(--ink);margin-bottom:10px;font-family:var(--serif);">
                  ${leaders.map(n => `<option value="${n.id}" ${n.id === wc.commanderId ? 'selected' : ''}>${esc(n.name)} — Combat ${n.stats.war}/5 · Leadership ${n.stats.lead}/5</option>`).join('')}
                </select>
                <div style="display:flex;gap:10px;align-items:center;background:var(--parchment-2);border:1.5px solid var(--ink);padding:8px;">
                  <img src="${cmd.img}" alt="${esc(cmd.name)}" style="width:54px;height:54px;border:2px solid var(--ink);object-fit:cover;">
                  <div style="font-size:12px;">
                    <strong>Target: ${esc(target.name)}</strong> (Est. Strength ${Math.round(odds.theirs)}${target.guard > 0.1 ? ', ON GUARD' : ''})<br>
                    <strong>Committed:</strong> ${wc.lancers} Lancers + ${wc.foot} Foot + ${wc.magic} Signal ·
                    <strong style="color:var(--cerulean);">Est. Power: ${Math.round(odds.ours)}</strong><br>
                    <span style="color:var(--ink-soft);">Tip: Lancers who ride out cannot raid again or guard the Hold this season. Leave enough at home to protect ${esc(s.clanName)} against rival raids during Signal &amp; Frost.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll('button[data-wt]').forEach(b => b.onclick = () => { wc.targetId = b.dataset.wt; this.app.audio.sfxClick(); this.renderWar(); });
      el.querySelectorAll('button[data-wk]').forEach(b => b.onclick = () => { wc.kind = b.dataset.wk; this.app.audio.sfxClick(); this.renderWar(); });
      el.querySelectorAll('button[data-wm]').forEach(b => b.onclick = () => { wc.maneuver = b.dataset.wm; this.app.audio.sfxClick(); this.renderWar(); });
      el.querySelectorAll('button[data-wo]').forEach(b => b.onclick = () => { wc.objective = b.dataset.wo; this.app.audio.sfxClick(); this.renderWar(); });
      $('sl-war-l').oninput = e => { wc.lancers = Number(e.target.value); this.renderWar(); };
      $('sl-war-f').oninput = e => { wc.foot = Number(e.target.value); this.renderWar(); };
      $('sl-war-m').oninput = e => { wc.magic = Number(e.target.value); this.renderWar(); };
      $('sel-war-cmd').onchange = e => { wc.commanderId = e.target.value; this.renderWar(); };
      $('btn-launch-raid').onclick = () => {
        const res = this.app.sim.launchRaid(wc);
        if (res.ok) {
          this.app.audio.sfxHorn();
          this.app.autosave();
          this.renderAll();
        } else { this.app.audio.sfxBad(); this.toast(res.msg); }
      };
    }

    // ==================== TAB 6: SHRINES & HEROQUESTS ====================
    _bestHeroForMyth(myth, living) {
      if (!living.length) return null;
      return living.slice().sort((a, b) => {
        const sa = (a.stats[myth.primarySkill] || 1) * 2 + (a.stats[myth.secondarySkill] || 1) + (a.patron === myth.cult ? 1.5 : 0);
        const sb = (b.stats[myth.primarySkill] || 1) * 2 + (b.stats[myth.secondarySkill] || 1) + (b.patron === myth.cult ? 1.5 : 0);
        return sb - sa;
      })[0];
    }

    renderMyth() {
      const s = this.app.sim.state;
      const hc = this.hqCfg;
      if (!s.knownMyths.includes(hc.mythId)) {
        hc.mythId = s.knownMyths[0] || 'hq_door';
        hc._autoPick = true;
      }
      const myth = MYTH.HEROQUESTS[hc.mythId];
      const living = Object.values(s.nobles).filter(n => !n.dead && n.wounded === 0);
      if (hc._autoPick || !living.find(n => n.id === hc.heroId)) {
        const best = this._bestHeroForMyth(myth, living);
        if (best) hc.heroId = best.id;
        hc._autoPick = false;
      }
      hc.magic = Math.min(hc.magic, Math.min(5, s.magic));

      const el = $('view-myth');
      el.innerHTML = `
        <div class="workspace-pad">
          <div class="panel" style="flex:1.45;">
            <div class="panel-hdr"><span><span class="tag">PANTHEON</span>SHRINES, TEMPLES &amp; BLESSINGS</span><span>SIGNAL MAGIC: ${s.magic}</span></div>
            <div class="panel-body">
              <div class="cult-grid">
                ${Object.values(DATA.CULTS).map(c => {
                  const sh = s.shrines[c.id];
                  const lvlLbl = sh.level === 0 ? 'No Shrine' : sh.level === 1 ? 'Shrine Built' : 'Great Temple';
                  const upgCost = sh.level === 0 ? 22 : 36;
                  return `
                    <div class="cult-card">
                      <div style="display:flex;justify-content:space-between;align-items:center;">
                        <strong style="font-family:var(--serif);font-size:13.5px;color:${c.color};">${esc(c.name)}</strong>
                        <span class="mood-pill ${sh.level > 0 ? 'ok' : 'mid'}">${lvlLbl}</span>
                      </div>
                      <div style="font-size:11px;color:var(--ink-soft);">${esc(c.domain)} — ${esc(c.epithet)}</div>
                      <div style="display:flex;gap:5px;flex-wrap:wrap;margin:4px 0;">
                        ${sh.level < 2 ? `<button class="btn sm teal" data-shrine="${c.id}" ${s.actionsLeft <= 0 || s.goods < upgCost ? 'disabled' : ''}>${sh.level === 0 ? `BUILD SHRINE (${upgCost}G)` : `UPGRADE TEMPLE (${upgCost}G)`}</button>` : ''}
                        ${sh.level >= 1 ? `<button class="btn sm gold" data-sac="${c.id}" ${s.actionsLeft <= 0 || s.goods < 14 ? 'disabled' : ''}>OFFER 14G (+${2 + sh.level} MAGIC)</button>` : ''}
                      </div>
                      <div style="border-top:1px dashed rgba(25,32,42,0.22);padding-top:5px;display:flex;flex-direction:column;gap:4px;">
                        ${c.blessings.map(bl => {
                          const has = sh.blessings.includes(bl.id);
                          return `
                            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11px;">
                              <span><strong>${esc(bl.name)}:</strong> ${esc(bl.desc)}</span>
                              ${has ? '<span style="color:var(--sage);font-weight:700;">✓ ACTIVE</span>' :
                                `<button class="btn sm" data-bless="${c.id}:${bl.id}" ${sh.level < 1 || s.actionsLeft <= 0 || s.goods < bl.cost ? 'disabled' : ''}>${bl.cost}G</button>`}
                            </div>
                          `;
                        }).join('')}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <aside class="map-side" style="flex:0.95;">
            <div class="panel" style="flex:1;">
              <div class="panel-hdr"><span><span class="tag">BEFORE-TIME</span>HEROQUEST SANCTUARY</span><span>DONE: ${s.heroquestsDone.length}/6</span></div>
              <div class="panel-body">
                <div class="art-frame hq-art-compact">
                  <img src="${myth.img}" alt="${esc(myth.name)}">
                </div>
                <label style="font-weight:700;font-family:var(--serif);font-size:12px;">Select Learned Myth (${s.knownMyths.length}/6 Known)</label>
                <select id="sel-hq-myth" style="width:100%;padding:5px 6px;border:1.5px solid var(--ink);margin:3px 0 6px;font-family:var(--serif);">
                  ${s.knownMyths.map(mid => {
                    const m = MYTH.HEROQUESTS[mid];
                    const done = s.heroquestsDone.includes(mid);
                    return `<option value="${mid}" ${mid === hc.mythId ? 'selected' : ''}>${done ? '✓ ' : ''}${esc(m.name)} (${esc(m.subtitle)})</option>`;
                  }).join('')}
                </select>
                <div style="background:var(--parchment-2);border:1.5px solid var(--ink);padding:6px 8px;font-size:11.5px;margin-bottom:6px;">
                  <strong>Boon: ${esc(myth.boon.name)}</strong> — ${esc(myth.boon.desc)}<br>
                  <span style="color:var(--cerulean);">Key Skills: ${myth.primarySkill.toUpperCase()} &amp; ${myth.secondarySkill.toUpperCase()}</span> ·
                  <a href="#" id="lnk-read-myth" style="color:var(--terracotta);font-weight:700;">Read Myth Lore &rarr;</a>
                </div>

                <label style="font-weight:700;font-family:var(--serif);font-size:12px;">Choose Heroquester (Best match auto-selected)</label>
                <select id="sel-hq-hero" style="width:100%;padding:5px 6px;border:1.5px solid var(--ink);margin:3px 0 6px;font-family:var(--serif);">
                  ${living.map(n => `<option value="${n.id}" ${n.id === hc.heroId ? 'selected' : ''}>${esc(n.name)} (${myth.primarySkill.toUpperCase()} ${n.stats[myth.primarySkill]} · ${myth.secondarySkill.toUpperCase()} ${n.stats[myth.secondarySkill]} · Lore ${n.stats.lore})</option>`).join('')}
                </select>

                <div class="slider-row" style="margin-bottom:8px;"><span>Commit Magic</span><input type="range" min="0" max="${Math.min(5, s.magic)}" value="${hc.magic}" id="sl-hq-mag"><span class="val">${hc.magic}</span></div>

                <button class="btn primary lg" style="width:100%;" id="btn-start-hq" ${s.actionsLeft <= 0 || s.heroquestsDone.includes(hc.mythId) || s.lastHqYear === s.year || !living.length ? 'disabled' : ''}>
                  ${s.heroquestsDone.includes(hc.mythId) ? '✓ MYTHIC BOON ALREADY WON' : s.lastHqYear === s.year ? `HEROQUEST COMPLETE THIS YEAR (NEXT IN YEAR ${s.year + 1})` : 'ENTER BEFORE-TIME — BEGIN HEROQUEST (1 AP)'}
                </button>
              </div>
            </div>
          </aside>
        </div>
      `;

      el.querySelectorAll('button[data-shrine]').forEach(b => b.onclick = () => {
        const res = this.app.sim.buildShrine(b.dataset.shrine);
        this.app.audio[res.ok ? 'sfxChime' : 'sfxBad']();
        this.toast(res.msg); this.app.autosave(); this.renderAll();
      });
      el.querySelectorAll('button[data-sac]').forEach(b => b.onclick = () => {
        const res = this.app.sim.sacrificeForMagic(b.dataset.sac);
        this.app.audio[res.ok ? 'sfxChime' : 'sfxBad']();
        this.toast(res.msg); this.app.autosave(); this.renderAll();
      });
      el.querySelectorAll('button[data-bless]').forEach(b => b.onclick = () => {
        const [cid, bid] = b.dataset.bless.split(':');
        const res = this.app.sim.sacrificeForBlessing(cid, bid);
        this.app.audio[res.ok ? 'sfxChime' : 'sfxBad']();
        this.toast(res.msg); this.app.autosave(); this.renderAll();
      });
      $('sel-hq-myth').onchange = e => { hc.mythId = e.target.value; hc._autoPick = true; this.renderMyth(); };
      $('sel-hq-hero').onchange = e => { hc.heroId = e.target.value; };
      $('sl-hq-mag').oninput = e => { hc.magic = Number(e.target.value); this.renderMyth(); };
      $('lnk-read-myth').onclick = e => {
        e.preventDefault();
        this.selectedSagaSub = 'myths';
        this.selectedMythLore = hc.mythId;
        this.switchTab('saga');
      };
      $('btn-start-hq').onclick = () => {
        const res = this.app.sim.startHeroquest(hc.mythId, hc.heroId, hc.magic);
        if (res.ok) {
          this.app.audio.playMusic('myth');
          this.app.audio.sfxChime();
          this.renderAll();
        } else { this.app.audio.sfxBad(); this.toast(res.msg); }
      };
    }

    // ==================== TAB 7: SAGA, MYTH LIBRARY & KINGSHIP CROWN ====================
    renderSaga() {
      const s = this.app.sim.state;
      const ks = this.app.sim.getKingshipStatus();
      const sub = this.selectedSagaSub;

      let content = '';
      if (sub === 'chronicle') {
        content = `
          <div class="saga-feed">
            ${s.chronicle.map(c => `<div class="saga-entry ${c.kind}"><span class="saga-date">YEAR ${c.year} · ${esc(c.season)}</span>${esc(c.text)}</div>`).join('')}
          </div>
        `;
      } else if (sub === 'myths') {
        if (!this._userPickedMythLore && !s.knownMyths.includes(this.selectedMythLore) && s.knownMyths.length) {
          this.selectedMythLore = s.knownMyths[0];
        }
        const m = MYTH.HEROQUESTS[this.selectedMythLore] || MYTH.HEROQUESTS.hq_door;
        const known = s.knownMyths.includes(m.id);
        content = `
          <div style="display:grid;grid-template-columns:260px 1fr;gap:12px;height:100%;">
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${MYTH.MYTH_ORDER.map(mid => {
                const mm = MYTH.HEROQUESTS[mid];
                const isKnown = s.knownMyths.includes(mid);
                const done = s.heroquestsDone.includes(mid);
                return `
                  <button class="btn ${mid === m.id ? 'teal' : ''}" style="justify-content:space-between;text-align:left;" data-mlore="${mid}">
                    <span>${done ? '✓ ' : isKnown ? '◈ ' : '▫ '}${esc(mm.name)}</span>
                  </button>
                `;
              }).join('')}
              <div style="margin-top:8px;font-size:11.5px;color:var(--ink-soft);">
                Build Shrines, explore ruins, or invest Signal Magic in Mysteries during Dead-Air to uncover all 6 Before-Time Myths.
              </div>
            </div>
            <div style="overflow-y:auto;">
              ${known ? `
                <div style="display:grid;grid-template-columns:280px 1fr;gap:14px;align-items:start;">
                  <div class="art-frame" style="aspect-ratio:4/3;"><img src="${m.img}" alt="${esc(m.name)}"></div>
                  <div>
                    <h2 style="font-family:var(--serif);margin:0 0 3px;">${esc(m.name)}</h2>
                    <div style="font-family:var(--mono);font-size:11px;color:var(--cerulean);margin-bottom:10px;">${esc(m.subtitle)} · BOON: ${esc(m.boon.name)}</div>
                    ${m.loreText.map(p => `<p class="event-prose" style="font-size:14px;margin-bottom:9px;">${esc(p)}</p>`).join('')}
                  </div>
                </div>
              ` : `
                <div style="padding:30px;text-align:center;color:var(--ink-soft);font-family:var(--serif);font-size:15px;">
                  This Before-Time Myth is not yet remembered by your clan's scribes.<br>
                  Raise a Shrine to <strong>${esc(DATA.CULTS[m.cult].name)}</strong> or explore frontier ruins to recover its text.
                </div>
              `}
            </div>
          </div>
        `;
      } else {
        // Crown & Victory Progress
        content = `
          <div style="display:grid;grid-template-columns:1.1fr 1fr;gap:14px;">
            <div>
              <h2 style="font-family:var(--serif);margin:0 0 8px;">Path to King of Wardragon Pass</h2>
              <p style="font-size:13px;margin:0 0 12px;">To unite the fractured Post-War Pass and claim the Crown before a rival warlord or the awakening Wardragon ends the peace, achieve these four milestones:</p>

              <div class="struct-item ${ks.tribeFormed && ks.tribeCount >= 4 ? 'built' : ''}" style="margin-bottom:8px;">
                <div><div class="st-name">1. Unite a Great Tribe (4+ Clans)</div><div class="st-fx">${ks.tribeFormed ? `${s.tribe.name} unites ${ks.tribeCount} of 4 required clans (invite Friendly neighbors in Diplomacy).` : `Win 3+ Friendly clans (35+ mood) & 55 Fame, then call a Moot in Diplomacy.`}</div></div>
                <strong>${ks.tribeFormed ? `${ks.tribeCount}/4` : `${ks.friendlyCount}/3`}</strong>
              </div>

              <div class="struct-item ${ks.heroquests >= 3 ? 'built' : ''}" style="margin-bottom:8px;">
                <div><div class="st-name">2. Prove Mythic Legitimacy (Heroquests)</div><div class="st-fx">Walk at least 3 Before-Time Myths (max 1 per year; 4+ unlocks the Silent Symphony mythic ending!).</div></div>
                <strong>${ks.heroquests} / 3+</strong>
              </div>

              <div class="struct-item ${ks.fame >= 250 ? 'built' : ''}" style="margin-bottom:8px;">
                <div><div class="st-name">3. Renown Across the Mesas</div><div class="st-fx">Earn 250+ Fame through treaties, feasts, expeditions, Heroquests, or valor.</div></div>
                <strong>${ks.fame} / 250</strong>
              </div>

              <div class="struct-item ${ks.wardragon < 78 ? 'built' : ''}" style="margin-bottom:12px;">
                <div><div class="st-name">4. Keep the Sleeping Wardragon Calm</div><div class="st-fx">Prevent the northern Trench's war-directive from surging past 78.</div></div>
                <strong>${ks.wardragon} / 78 max</strong>
              </div>

              <button class="btn primary lg" style="width:100%;" id="btn-claim-crown" ${ks.canClaimCrown ? '' : 'disabled'}>
                ${ks.canClaimCrown ? '♛ CONVENE THE HIGH COUNCIL & CLAIM THE CROWN!' : 'COMPLETE ALL 4 MILESTONES TO CLAIM THE CROWN'}
              </button>
            </div>

            <div>
              <div class="art-frame" style="aspect-ratio:4/3;margin-bottom:10px;">
                <img src="img/ev_moot.png" alt="Grand Tribal Moot">
              </div>
              <div style="background:var(--parchment-2);border:1.5px solid var(--ink);padding:9px;font-size:12px;">
                <strong>Active Mythic Boons (${s.boons.length}):</strong><br>
                ${s.boons.length ? s.boons.map(bid => {
                  const m = Object.values(MYTH.HEROQUESTS).find(x => x.boon.id === bid);
                  return `✦ <strong>${esc(m.boon.name)}</strong> — ${esc(m.boon.desc)}`;
                }).join('<br>') : '<em>None yet. Walk a Heroquest in Tab [6] to win permanent mythic power!</em>'}
              </div>
            </div>
          </div>
        `;
      }

      const el = $('view-saga');
      el.innerHTML = `
        <div class="workspace-pad">
          <div class="panel" style="flex:1;">
            <div class="panel-hdr">
              <span><span class="tag">ARCHIVE</span>CLAN SAGA, BEFORE-TIME MYTHS &amp; CROWN</span>
              <div style="display:flex;gap:5px;">
                <button class="btn sm ${sub === 'chronicle' ? 'gold' : 'dark'}" data-sub="chronicle">CHRONICLE (${s.chronicle.length})</button>
                <button class="btn sm ${sub === 'myths' ? 'gold' : 'dark'}" data-sub="myths">MYTH LIBRARY (${s.knownMyths.length}/6)</button>
                <button class="btn sm ${sub === 'crown' ? 'gold' : 'dark'}" data-sub="crown">CROWN PATH ${ks.canClaimCrown ? '★' : ''}</button>
              </div>
            </div>
            <div class="panel-body">${content}</div>
          </div>
        </div>
      `;

      el.querySelectorAll('button[data-sub]').forEach(b => b.onclick = () => {
        this.app.audio.sfxPage();
        this.selectedSagaSub = b.dataset.sub;
        this.renderSaga();
      });
      el.querySelectorAll('button[data-mlore]').forEach(b => b.onclick = () => {
        this.app.audio.sfxPage();
        this._userPickedMythLore = true;
        this.selectedMythLore = b.dataset.mlore;
        this.renderSaga();
      });
      const crBtn = $('btn-claim-crown');
      if (crBtn) crBtn.onclick = () => {
        const res = this.app.sim.claimCrown();
        if (res.ok) { this.app.audio.playMusic('ending'); this.renderAll(); }
        else this.toast(res.msg);
      };
    }

    // ==================== MODALS: EVENT, HEROQUEST, DEAD-AIR, REPORT, ENDING ====================
    renderModals() {
      const s = this.app.sim.state;
      const mr = $('modal-root');

      // Priority 1: Ending Theater
      if (s.ending) {
        const e = s.ending;
        mr.classList.remove('hidden');
        mr.innerHTML = `
          <div class="ending-folio">
            <img class="ending-art" src="${e.img}" alt="${esc(e.title)}">
            <div class="ending-copy">
              <h1>${esc(e.title)}</h1>
              <div class="sub">${esc(e.subtitle)}</div>
              <p>${esc(e.summary)}</p>
              <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:14px 0;font-family:var(--mono);font-size:12px;">
                <div style="background:#232f3f;padding:8px;border:1px solid var(--gold);">YEARS RULED<br><strong style="font-size:17px;color:var(--gold-lt);">${s.year}</strong></div>
                <div style="background:#232f3f;padding:8px;border:1px solid var(--gold);">HEROQUESTS<br><strong style="font-size:17px;color:var(--cerulean-lt);">${s.heroquestsDone.length} / 6</strong></div>
                <div style="background:#232f3f;padding:8px;border:1px solid var(--gold);">FINAL FAME<br><strong style="font-size:17px;color:var(--gold-lt);">${s.fame}</strong></div>
                <div style="background:#232f3f;padding:8px;border:1px solid var(--gold);">TRIBE CLANS<br><strong style="font-size:17px;color:#8ad4a5;">${s.tribe.formed ? 1 + s.tribe.members.length : 1}</strong></div>
              </div>
              <div style="display:flex;gap:10px;justify-content:flex-end;">
                <button class="btn gold" id="btn-end-title">RETURN TO TITLE FOLIO</button>
                <button class="btn primary" id="btn-end-new">BEGIN A NEW CHRONICLE</button>
              </div>
            </div>
          </div>
        `;
        $('btn-end-title').onclick = () => { this.app.sim.state = null; this.app.audio.playMusic('title'); this.renderTitle(); };
        $('btn-end-new').onclick = () => { this.app.sim.state = null; this.startCreation(); };
        return;
      }

      // Priority 2: Active Heroquest Astral Folio (with dedicated Station Outcome Beat!)
      if (s.activeHQ) {
        const hq = s.activeHQ;
        const myth = MYTH.HEROQUESTS[hq.mythId];
        const hero = s.nobles[hq.heroId];
        const po = hq.pendingOutcome;
        const st = (!hq.finished && !po) ? myth.stations[hq.stationIdx] : null;
        mr.classList.remove('hidden');
        mr.innerHTML = `
          <div class="modal-folio astral">
            <div class="panel-hdr" style="background:#141a29;border-color:var(--cerulean-lt);">
              <span><span class="tag" style="background:var(--cerulean-lt);">HEROQUEST</span>${esc(myth.name)}</span>
              <span>RESOLVE: ${'♦ '.repeat(hq.resolve)}${'◇ '.repeat(Math.max(0, hq.maxResolve - hq.resolve))}</span>
            </div>
            <div class="event-split">
              <div class="event-art-col">
                <div class="art-frame event-art-box" style="border-color:var(--cerulean-lt);">
                  <img src="${myth.img}" alt="${esc(myth.name)}">
                </div>
                <div style="display:flex;gap:9px;align-items:center;background:#242f44;border:1.5px solid var(--cerulean-lt);padding:8px;">
                  <img src="${hero.img}" alt="${esc(hero.name)}" style="width:54px;height:54px;border:2px solid var(--gold-lt);object-fit:cover;">
                  <div style="font-size:12px;">
                    <strong style="color:var(--gold-lt);">${esc(hero.name)}</strong> · Heroquester<br>
                    <span style="font-family:var(--mono);font-size:11px;color:#cde4ec;">LEAD ${hero.stats.lead} · WAR ${hero.stats.war} · TRD ${hero.stats.trade} · LORE ${hero.stats.lore} · SIG ${hero.stats.signal} · CRF ${hero.stats.craft}</span>
                  </div>
                </div>
                <div style="background:#141a28;border:1px solid #445874;padding:8px;max-height:140px;overflow-y:auto;font-size:11.5px;color:#d6e2ec;">
                  ${hq.log.map(l => `<div style="margin-bottom:4px;">• ${esc(l)}</div>`).join('')}
                </div>
              </div>

              <div>
                ${po ? `
                  <div style="font-family:var(--mono);font-size:11px;color:${po.passed ? 'var(--cerulean-lt)' : '#ff9482'};margin-bottom:6px;">
                    ${esc(po.stationTitle.toUpperCase())} · ${po.passed ? '✦ MYTHIC SUCCESS' : '✕ ASTRAL SETBACK'}
                  </div>
                  <div class="hq-outcome-card ${po.passed ? '' : 'fail'}">
                    <p class="event-prose" style="margin:0;">${esc(po.text)}</p>
                    ${po.bonusChips && po.bonusChips.length ? `
                      <div class="delta-strip">
                        ${po.bonusChips.map(ch => `<span class="delta-chip ${po.passed ? 'good' : 'bad'}">${esc(ch)}</span>`).join('')}
                      </div>
                    ` : ''}
                  </div>
                  <button class="btn gold lg" style="width:100%;" id="btn-hq-next">
                    ${hq.finished ? (hq.won ? 'CLAIM MYTHIC BOON →' : 'AWAKEN IN THE SHRINE →') : `ADVANCE TO STATION ${hq.stationIdx + 2} OF ${myth.stations.length} →`}
                  </button>
                ` : !hq.finished ? `
                  <div style="font-family:var(--mono);font-size:11px;color:var(--cerulean-lt);margin-bottom:4px;">STATION ${hq.stationIdx + 1} OF ${myth.stations.length}</div>
                  <h2 style="font-family:var(--serif);color:var(--gold-lt);margin:0 0 10px;">${esc(st.title)}</h2>
                  <p class="event-prose">${esc(st.prompt)}</p>
                  ${st.choices.map((c, idx) => `
                    <button class="choice-btn" data-hqchoice="${idx}">
                      <div class="cl">${esc(c.label)}</div>
                      <div class="ch">Test: ${c.skill.toUpperCase()} (Diff ${c.diff})</div>
                    </button>
                  `).join('')}
                ` : `
                  <h2 style="font-family:var(--serif);color:${hq.won ? 'var(--gold-lt)' : '#ff9482'};margin:0 0 10px;">
                    ${hq.won ? `✦ HEROQUEST VICTORIOUS!` : `✕ CAST BACK FROM BEFORE-TIME`}
                  </h2>
                  <p class="event-prose">
                    ${hq.won
                      ? `${esc(hero.name)} returns from Before-Time carrying the permanent Mythic Boon <strong>${esc(myth.boon.name)}</strong>: ${esc(myth.boon.desc)}`
                      : `Astral static tore ${esc(hero.name)} back into the waking shrine. Tend their wounds, study the Myth Library, and prepare more Signal Magic before walking again.`}
                  </p>
                  <button class="btn gold lg" style="width:100%;" id="btn-hq-close">RETURN TO ${esc(s.clanName.toUpperCase())} &rarr;</button>
                `}
              </div>
            </div>
          </div>
        `;
        mr.querySelectorAll('button[data-hqchoice]').forEach(b => b.onclick = () => {
          const res = this.app.sim.resolveHeroquestChoice(Number(b.dataset.hqchoice));
          this.app.audio[res.passed ? 'sfxChime' : 'sfxBad']();
          this.app.autosave();
          this.renderAll();
        });
        const nx = $('btn-hq-next');
        if (nx) nx.onclick = () => {
          this.app.sim.advanceHeroquest();
          this.app.audio.sfxPage();
          this.renderAll();
        };
        const cl = $('btn-hq-close');
        if (cl) cl.onclick = () => {
          this.app.sim.closeHeroquest();
          this.app.audio.playMusic('hold');
          this.app.autosave();
          this.renderAll();
        };
        return;
      }

      // Priority 3: Interactive Clan Ring Event Folio (with Adviser Vote Highlight, Clan Snapshot & Delta Chips!)
      if (s.activeEvent) {
        const ev = s.activeEvent;
        const ring = this.app.sim.ringNobles();
        if (!this.selectedEventSpeaker || !ring.find(n => n.id === this.selectedEventSpeaker)) {
          this.selectedEventSpeaker = ev.expertId || ring[0].id;
        }
        const spk = s.nobles[this.selectedEventSpeaker] || ring[0];
        const adv = ev.advice[spk.id] || { text: 'The Ring awaits your decree, Chief.', recommendIdx: -1 };
        const voteCounts = ev.choices.map(() => 0);
        ring.forEach(n => {
          const a = ev.advice[n.id];
          if (a && a.recommendIdx >= 0 && a.recommendIdx < voteCounts.length) voteCounts[a.recommendIdx]++;
        });
        const ctxNb = ev.ctx && ev.ctx.neighborId ? s.neighbors[ev.ctx.neighborId] : null;
        const ctxNbMood = ctxNb ? moodLabel(ctxNb.mood) : null;

        mr.classList.remove('hidden');
        mr.innerHTML = `
          <div class="modal-folio">
            <div class="panel-hdr">
              <span><span class="tag">${esc(ev.category)}</span>${esc(ev.title)}</span>
              <span>YEAR ${s.year} · ${DATA.SEASONS[s.season].short}</span>
            </div>
            <div class="event-split">
              <div class="event-art-col">
                <div class="art-frame event-art-box">
                  <img src="${ev.img}" alt="${esc(ev.title)}">
                </div>
                <div class="ring-debate-box">
                  <div style="font-family:var(--mono);font-size:10px;color:#a8bccf;margin-bottom:5px;display:flex;justify-content:space-between;">
                    <span>CLAN RING DELIBERATION (CLICK ANY ADVISER)</span>
                    <span style="color:var(--gold-lt);">★ RING SPECIALIST (${ev.domain.toUpperCase()})</span>
                  </div>
                  <div class="ring-portraits">
                    ${ring.map(n => `
                      <button class="ring-medallion ${n.id === spk.id ? 'active' : ''} ${n.id === ev.expertId ? 'expert' : ''}" data-spk="${n.id}" title="${esc(n.name)} (${esc(n.role)})">
                        <img src="${n.img}" alt="${esc(n.name)}">
                      </button>
                    `).join('')}
                  </div>
                  <div class="speech-bubble">
                    <div class="speech-speaker">${esc(spk.name)} <span style="font-weight:400;color:#9eb3c4;">— ${esc(spk.role)}${spk.id === ev.expertId ? ' ★' : ''}</span></div>
                    <div>"${esc(adv.text)}"</div>
                  </div>
                </div>
              </div>

              <div>
                <p class="event-prose">${esc(ev.prompt)}</p>
                ${!ev.resolved ? `
                  <div>
                    ${ev.choices.map(c => {
                      const isRec = adv.recommendIdx === c.idx;
                      const vc = voteCounts[c.idx] || 0;
                      const aff = this.app.sim.canAfford(c.cost);
                      return `
                        <button class="choice-btn ${isRec && aff.ok ? 'favored' : ''}" data-evchoice="${c.idx}" ${aff.ok ? '' : 'disabled style="opacity:0.55;cursor:not-allowed;"'}>
                          <div class="cl">${esc(c.label)}</div>
                          <div class="choice-meta">
                            <span>Ring support: ${vc} / ${ring.length} ${vc === 1 ? 'adviser' : 'advisers'}</span>
                            ${!aff.ok ? `<span style="color:var(--crimson);font-weight:700;">✕ ${esc(aff.missing)}</span>` : isRec ? `<span class="rec-tag">★ ${esc(spk.name)} favors this</span>` : ''}
                          </div>
                        </button>
                      `;
                    }).join('')}
                  </div>
                  <div class="ctx-snapshot">
                    <div class="ctx-hdr">${esc(s.clanName)} Stores &amp; Context</div>
                    <div class="ctx-stats">
                      <span>FOOD: <strong>${s.food}</strong></span>
                      <span>GOODS: <strong>${s.goods}</strong></span>
                      <span>LANCERS: <strong>${s.lancers}</strong></span>
                      <span>STEEDS: <strong>${s.steeds}</strong></span>
                      <span>SIGNAL: <strong>${s.magic}</strong></span>
                      <span>WARDRAGON: <strong>${s.wardragon}/100</strong></span>
                    </div>
                    ${ctxNb ? `
                      <div style="margin-top:6px;padding-top:6px;border-top:1px dashed rgba(25,32,42,0.22);display:flex;align-items:center;gap:8px;">
                        <strong>${ctxNb.banner} ${esc(ctxNb.name)}:</strong>
                        <span class="mood-pill ${ctxNbMood.cls}">${esc(ctxNbMood.text)} (${ctxNb.mood})</span>
                        <span>Favors owed: <strong>${ctxNb.favors}</strong></span>
                      </div>
                    ` : ''}
                  </div>
                ` : `
                  <div class="outcome-box">
                    <div style="font-family:var(--mono);font-size:10.5px;color:var(--cerulean);font-weight:700;margin-bottom:5px;">COUNCIL DECREE RESOLVED</div>
                    ${esc(ev.outcomeText)}
                    ${ev.deltas && ev.deltas.length ? `
                      <div class="delta-strip">
                        ${ev.deltas.map(d => `<span class="delta-chip ${d.good ? 'good' : 'bad'}">${esc(d.text)}</span>`).join('')}
                      </div>
                    ` : ''}
                  </div>
                  <button class="btn primary lg" style="width:100%;" id="btn-ev-close">CONTINUE CHRONICLE &rarr;</button>
                `}
              </div>
            </div>
          </div>
        `;
        mr.querySelectorAll('button[data-spk]').forEach(b => b.onclick = () => {
          this.selectedEventSpeaker = b.dataset.spk;
          this.app.audio.sfxVoice(s.nobles[b.dataset.spk]);
          this.renderModals();
        });
        mr.querySelectorAll('button[data-evchoice]').forEach(b => b.onclick = () => {
          const res = this.app.sim.resolveEventChoice(Number(b.dataset.evchoice));
          if (!res.ok) { this.app.audio.sfxBad(); this.toast(res.msg); return; }
          this.app.audio.sfxPage();
          this.app.autosave();
          this.renderAll();
        });
        const ec = $('btn-ev-close');
        if (ec) ec.onclick = () => {
          this.app.sim.closeEvent();
          this.selectedEventSpeaker = null;
          this.app.audio.sfxClick();
          this.renderAll();
        };
        return;
      }

      // Priority 4: Dead-Air Sacred Time Allocation Modal
      if (s.season === 4 && s.pendingDeadAir) {
        if (!this.deadAirDraft) {
          this.deadAirDraft = { harvest: 1, herds: 1, war: 1, diplomacy: 1, trade: 1, craft: 1, heroquest: 0, mysteries: 0 };
          // Trim to available magic
          let tot = Object.values(this.deadAirDraft).reduce((a, b) => a + b, 0);
          const ks = Object.keys(this.deadAirDraft);
          while (tot > s.magic) {
            for (const k of ks) { if (this.deadAirDraft[k] > 0 && tot > s.magic) { this.deadAirDraft[k]--; tot--; } }
          }
        }
        const draft = this.deadAirDraft;
        const spent = Object.values(draft).reduce((a, b) => a + b, 0);
        const rem = s.magic - spent;
        const defs = [
          ['harvest', '⚘ Hydro-Harvest', 'Boosts Salvage Season food yield'],
          ['herds', '♞ Chrome Steeds', 'Increases annual steed chassis breeding'],
          ['war', '⚔ War & Defense', 'Raises raid & Hold battle power'],
          ['diplomacy', '☖ Diplomacy', 'Improves envoys & passive neighbor standing'],
          ['trade', '✦ Caravan Trade', 'Boosts caravan Goods profit'],
          ['craft', '⚒ Craft & Forging', 'Increases seasonal Goods output'],
          ['heroquest', '☼ Heroquesting', 'Improves Before-Time station checks'],
          ['mysteries', '◈ Mysteries', '2+ points can uncover a lost Before-Time Myth']
        ];
        mr.classList.remove('hidden');
        mr.innerHTML = `
          <div class="modal-folio" style="max-width:860px;">
            <div class="panel-hdr" style="background:var(--plum);">
              <span><span class="tag">SACRED TIME</span>DEAD-AIR SEASON — YEAR ${s.year} MAGIC RITUAL</span>
              <span>RESERVOIR LEFT: ${rem} / ${s.magic}</span>
            </div>
            <div class="panel-body">
              <p class="event-prose" style="font-size:14px;">All radios drop to serene white noise beneath the Titan Ribs. Allocate your annual <strong>Signal Magic</strong> across clan priorities for Year ${s.year + 1}. Unspent points remain in your reservoir for Heroquests, raids, and crisis miracles!</p>
              <div class="alloc-grid">
                ${defs.map(([k, lbl, desc]) => `
                  <div class="alloc-card">
                    <div><strong style="font-family:var(--serif);">${lbl}</strong><div style="font-size:11px;color:var(--ink-soft);">${desc}</div></div>
                    <div style="display:flex;align-items:center;gap:6px;">
                      <button class="btn sm" data-da="${k}:-1" ${draft[k] <= 0 ? 'disabled' : ''}>−</button>
                      <strong style="font-family:var(--mono);width:18px;text-align:center;">${draft[k]}</strong>
                      <button class="btn sm teal" data-da="${k}:1" ${rem <= 0 || draft[k] >= 5 ? 'disabled' : ''}>+</button>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">
                <span style="font-size:12px;color:var(--ink-soft);">Keeping <strong>${rem}</strong> Signal Magic in reserve for Heroquests &amp; Battles.</span>
                <button class="btn primary lg" id="btn-da-confirm">COMPLETE RITUAL — DAWN YEAR ${s.year + 1} &rarr;</button>
              </div>
            </div>
          </div>
        `;
        mr.querySelectorAll('button[data-da]').forEach(b => b.onclick = () => {
          const [k, d] = b.dataset.da.split(':');
          draft[k] = Math.max(0, Math.min(5, draft[k] + Number(d)));
          this.app.audio.sfxClick();
          this.renderModals();
        });
        $('btn-da-confirm').onclick = () => {
          const res = this.app.sim.confirmDeadAir(draft);
          if (res.ok) {
            this.deadAirDraft = null;
            this.app.audio.sfxChime();
            this.toast(`Year ${res.year} dawns! ${res.births ? `+${res.births} folk born.` : ''}`);
            this.app.autosave();
            this.renderAll();
          } else { this.toast(res.msg); }
        };
        return;
      }

      // Priority 5: Illustrated Battle / Exploration / Moot Report
      if (s.lastReport) {
        const rep = s.lastReport;
        mr.classList.remove('hidden');
        mr.innerHTML = `
          <div class="modal-folio" style="max-width:860px;">
            <div class="panel-hdr">
              <span><span class="tag">${esc(rep.kind.toUpperCase())}</span>${esc(rep.title)}</span>
              <span>DISPATCH</span>
            </div>
            <div class="event-split" style="grid-template-columns:0.95fr 1.15fr;">
              <div class="art-frame event-art-box"><img src="${rep.img}" alt="${esc(rep.title)}"></div>
              <div>
                ${rep.phases ? rep.phases.map(p => `<p class="event-prose" style="font-size:14px;margin-bottom:8px;">${esc(p)}</p>`).join('')
                  : `<p class="event-prose">${esc(rep.text)}</p>`}
                <button class="btn primary lg" style="width:100%;" id="btn-rep-close">ACKNOWLEDGE DISPATCH &rarr;</button>
              </div>
            </div>
          </div>
        `;
        $('btn-rep-close').onclick = () => {
          s.lastReport = null;
          this.app.audio.sfxClick();
          this.renderAll();
        };
        return;
      }

      mr.classList.add('hidden');
      mr.innerHTML = '';
    }

    // ==================== SAVE/LOAD & MANUAL MODALS ====================
    openSaveModal() {
      const mr = $('modal-root');
      const slots = this.app.listSlots();
      const fmtDate = ts => {
        if (!ts) return '';
        try { return new Date(ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
        catch (_) { return ''; }
      };
      mr.classList.remove('hidden');
      mr.innerHTML = `
        <div class="modal-folio" style="max-width:700px;">
          <div class="panel-hdr"><span><span class="tag">VAULT</span>CHRONICLE SAVE SLOTS</span><button class="btn sm dark" id="btn-m-close">CLOSE</button></div>
          <div class="panel-body">
            ${slots.map(sl => `
              <div class="struct-item" style="margin-bottom:8px;">
                <div>
                  <div class="st-name">${esc(sl.label)}</div>
                  <div class="st-fx">${sl.meta ? `${esc(sl.meta.clanName)} · Year ${sl.meta.year} · Fame ${sl.meta.fame}${sl.meta.savedAt ? ` · Saved ${fmtDate(sl.meta.savedAt)}` : ''}` : 'Empty Chronicle Slot'}</div>
                </div>
                <div style="display:flex;gap:6px;">
                  ${this.app.sim.state && sl.key !== 'auto' ? `<button class="btn sm gold" data-sv="${sl.key}">${sl.meta ? 'OVERWRITE' : 'SAVE'}</button>` : ''}
                  ${sl.meta ? `<button class="btn sm teal" data-ld="${sl.key}">LOAD</button>` : ''}
                  ${sl.meta && sl.key !== 'auto' ? `<button class="btn sm crimson" data-del="${sl.key}">DELETE</button>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      $('btn-m-close').onclick = () => { mr.classList.add('hidden'); };
      mr.querySelectorAll('button[data-sv]').forEach(b => b.onclick = () => {
        this.app.saveSlot(b.dataset.sv);
        this.app.audio.sfxChime();
        this.toast('Chronicle inscribed to slot!');
        this.openSaveModal();
      });
      mr.querySelectorAll('button[data-ld]').forEach(b => b.onclick = () => {
        if (this.app.loadSlot(b.dataset.ld)) {
          this.app.audio.sfxPage();
          mr.classList.add('hidden');
          this.renderAll();
        }
      });
      mr.querySelectorAll('button[data-del]').forEach(b => b.onclick = () => {
        this.app.deleteSlot(b.dataset.del);
        this.app.audio.sfxClick();
        this.toast('Save slot cleared.');
        this.openSaveModal();
      });
    }

    openManualModal() {
      const mr = $('modal-root');
      mr.classList.remove('hidden');
      mr.innerHTML = `
        <div class="modal-folio" style="max-width:780px;">
          <div class="panel-hdr"><span><span class="tag">CODEX</span>FIELD GUIDE — KING OF WARDRAGON PASS</span><button class="btn sm dark" id="btn-m-close">CLOSE</button></div>
          <div class="panel-body" style="font-size:13px;">
            <h3 style="font-family:var(--serif);margin:0 0 6px;">How to Rule &amp; Unite Wardragon Pass</h3>
            <p><strong>Turn Rhythm:</strong> Each Year turns through four active seasons (<em>Static, Signal, Salvage, Glass-Frost</em>) with <strong>2 Clan Actions</strong> per season plus an interactive Council Event, followed by <strong>Dead-Air Season</strong> (Sacred Time) where you allocate annual Signal Magic.</p>
            <p><strong>Listen to Your 7-Seat Clan Ring:</strong> On every Council Event, click your seven Advisers' portraits! The gold star (★) highlights the Ring's highest specialist for that dilemma, and each adviser speaks from their own Patron cult and post-War worldview.</p>
            <p><strong>Heroquests (1 per Year):</strong> Build Shrines or explore ruins to learn Before-Time Myths, read their lore in <strong>[7] SAGA &rarr; MYTH LIBRARY</strong> for clues, then send a matching Noble into Before-Time in <strong>[6] SHRINES &amp; HEROQUESTS</strong> to win permanent Mythic Boons!</p>
            <p><strong>Hard Years:</strong> Folk and steeds eat every season, some harvests fail, and overfull granaries spoil in Frost. Rivals grow stronger each year, raided clans stay on guard, and <strong>two setbacks</strong> end a Heroquest. Read the myth before you walk it.</p>
            <p><strong>Winning the Crown:</strong> Unite <strong>4+ clans</strong> into a Tribe via Tribal Moot, complete <strong>3+ Heroquests</strong>, earn <strong>250+ Fame</strong>, and keep the sleeping <strong>Wardragon Hum</strong> below 78 — then claim the Crown of Wardragon Pass to unlock one of 3 distinct Sovereign Endings!</p>
            <p style="font-size:12px;color:var(--ink-soft);"><strong>Hotkeys:</strong> Keys <code>1–7</code> switch governance screens · <code>Esc</code> closes utility dialogs · Fully playable offline over <code>file://</code>.</p>
          </div>
        </div>
      `;
      $('btn-m-close').onclick = () => { mr.classList.add('hidden'); };
    }
  }

  root.KdpUI = KdpUI;
})(typeof window !== 'undefined' ? window : globalThis);
