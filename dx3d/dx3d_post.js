'use strict';
// ================= DEUS EX NEVADA 3D: post-hub overrides (vignettes & Spooky Sands blackjack) =================
// Loaded after ../dx/dxstory.js and ../dx/dxh1..10.js to bridge the two 2D-canvas UI scenes into DOM modals.

// Map legacy 'lam' floor/crate pickup typo from 3 hub maps cleanly onto 'w_lam'
if (typeof giveItem === 'function' && typeof ITEMS !== 'undefined' && !ITEMS.lam && ITEMS.w_lam) {
  const _giveItem = giveItem;
  giveItem = function (id, n, q) { return _giveItem(id === 'lam' ? 'w_lam' : id, n, q); };
  const _iconOf = iconOf;
  iconOf = function (id) { return _iconOf(id === 'lam' ? 'w_lam' : id); };
}

// Override dxstory.js vignette() for crisp full-screen portrait vignettes
async function vignette(title, sub, fn, o = {}) {
  CV.vignette = { title, sub, bg: o.bg || '#140a14' };
  CV.vigLeft = o.left || null;
  CV.vigRight = null;
  CV.left = o.left || null;
  const el = $('#conv-overlay');
  if (el) { el.hidden = false; el.className = 'vignette'; }
  await fadeIn(.08);
  await startConv(fn, null);
  await fadeOut(.08);
  CV.vignette = null;
  CV.vigLeft = null;
  CV.vigRight = null;
  if (el) { el.hidden = true; el.className = ''; }
  post.fade = 0;
}

// Override dxh8.js blackjack() with interactive DOM felt card table
function blackjack() {
  const deck = () => {
    const d = [];
    for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push(r);
    for (let i = d.length - 1; i > 0; i--) { const j = rnd(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
    return d;
  };
  const val = h => { let t = 0, a = 0; for (const c of h) { if (c === 1) { a++; t += 11; } else t += Math.min(10, c); } while (t > 21 && a--) t -= 10; return t; };
  const nm = c => c === 1 ? 'A' : c === 11 ? 'J' : c === 12 ? 'Q' : c === 13 ? 'K' : String(c);
  let bet = 10, d = deck(), ph = [], dh = [], state = 'bet', msgT = 'Place your bet.';

  return waitModal(finish => {
    function settle() {
      while (val(dh) < 17) dh.push(d.pop());
      const pv = val(ph), dv = val(dh); state = 'done';
      if (pv > 21) msgT = 'BUST. HOUSE WINS.';
      else if (dv > 21 || pv > dv) {
        const win = pv === 21 && ph.length === 2 ? Math.floor(bet * 2.5) : bet * 2;
        P.cred += win; msgT = 'YOU WIN ' + fmtc(win) + '!'; sfx('get');
        F.bjWins = (F.bjWins || 0) + 1;
        if (F.bjWins === 5) chatSay('card counter carl', 1);
      } else if (pv === dv) { P.cred += bet; msgT = 'PUSH.'; }
      else msgT = 'HOUSE WINS.';
    }
    function deal() {
      if (P.cred < bet) { msgT = 'Not enough credits.'; render(); return; }
      if (d.length < 15) d = deck();
      P.cred -= bet; ph = [d.pop(), d.pop()]; dh = [d.pop(), d.pop()];
      state = 'play'; msgT = '';
      if (val(ph) === 21) settle();
      render();
    }
    const cardHtml = (c, hid) => `<div class="bj-card ${hid ? 'hid' : (c === 1 || c > 10 ? 'red' : '')}">${hid ? '?' : nm(c)}</div>`;
    function render() {
      UI.fns = {};
      const body = `<div class="bj-table">
        <div class="small dim">DEALER ${state === 'done' ? `(${val(dh)})` : ''}</div>
        <div class="bj-cards">${dh.map((c, i) => cardHtml(c, state === 'play' && i === 1)).join('') || '<span class="dim">—</span>'}</div>
        <div class="small dim">CARL ${state !== 'bet' ? `(${val(ph)})` : ''}</div>
        <div class="bj-cards">${ph.map(c => cardHtml(c, false)).join('') || '<span class="dim">—</span>'}</div>
      </div>
      <p><span class="grn">CREDITS: <b>${fmtc(P.cred)}</b></span> · <span class="hi">BET: <b>${fmtc(bet)}</b></span> · <b>${esc(msgT)}</b></p>
      <div class="foot">
        <div class="row">
          ${state === 'play'
            ? UI.btn('HIT', () => { ph.push(d.pop()); if (val(ph) >= 21) settle(); render(); }, 'go') + UI.btn('STAND', () => { settle(); render(); })
            : UI.btn('DEAL', deal, 'go') + UI.btn('BET +10', () => { bet = Math.min(500, bet + 10); render(); }) + UI.btn('BET -10', () => { bet = Math.max(10, bet - 10); render(); })}
        </div>
        ${UI.btn('LEAVE TABLE', () => UI.close())}
      </div>`;
      UI.win('blackjack', 'BLACKJACK — THE SPOOKY SANDS', body, { onClose: finish });
    }
    render();
  });
}

// Fix Akihabara peace resolution (Red Chat + Lurkers):
// - Sets F.bongTo = 'peace' alongside F.peace = 1 so neither leader offers the individual bong hand-in
//   or war/peace options again after they sit together under the canal bridge.
// - Marks both ak_bongq and ak_way completed, adds truce note, and gives bespoke post-peace dialogue.
// - Allows brokering peace from either Big Red or The Silent One once both sides have heard the idea.
if (typeof CONV !== 'undefined' && CONV.bigred && CONV.silent) {
  const resolveAkibaPeace = async () => {
    F.peace = 1;
    F.bongTo = 'peace';
    F.gbBadge = 1;
    learnCode('8008');
    addNote('Red Chat & Lurkers truce: Gatebox employee badge acquired, canal service door code 8008.');
    goalDone('ak_bongq', 600);
    goalDone('ak_way', 300);
    if (!F.peaceSP) { F.peaceSP = 1; giveSP(400, 'diplomacy'); }
    await T('N', 'Later that night, under the canal bridge, Big Red and the Silent One sit on either side of the Dragon\'s Bong in the rain and do not say anything for forty minutes. Nobody streams it. It is the most watched thing that never aired.');
    chatSay('...', 1); chatSay('peace', 1); chatSay('they didnt stream it', 1);
    rel('redchat', 'lurker', 0); rel('lurker', 'redchat', 0);
  };

  CONV.bigred = async (e) => {
    if (F.peace || F.bongTo === 'peace') {
      await T('BIGRED', 'Forty minutes under the bridge in the rain, man. Nobody streamed a second of it. Best collab I never did. Keep the bong — you earned it. You\'ve got our Gatebox badge and the Lurkers\' canal code (8008). Go wreck the tower.');
      return;
    }
    if (F.bongTo === 'red') {
      await T('BIGRED', 'THE BONG IS HOME. CHAT IS HOME. Here, the badge, take it, take two. Raid the tower for me.');
      return;
    }
    if (F.bongTo === 'lurk') {
      await T('BIGRED', 'You gave the Dragon\'s Bong to the Lurkers?! Chat is in shambles, man. Utter shambles. Don\'t expect a badge from me.');
      return;
    }
    if (!e.met) {
      await T('BIGRED', 'RAID! RAID! ...Oh. It\'s one guy. One small guy. What\'s up, small guy, welcome to the stream house.');
      await T('CARL', 'I need a Gatebox badge.');
      await T('BIGRED', 'Everybody needs something. I need the Dragon\'s Bong back. Idol Linda took it, and she told everybody the Lurkers did it, and the Lurkers told everybody we did it, and now we\'re at war over a thing neither of us has.');
    }
    const c = await C([
      { t: 'Give him the Dragon\'s Bong.', if: () => invFind('w_bong') && !F.bongTo && !F.peace },
      'Where\'s the bong now?',
      { t: '[DENIAL] I\'m a Gatebox employee. Normal. Human. Lost my badge.', if: () => !F.gbBadge },
      { t: 'The Silent One agreed — meet under the canal bridge with the bong, no streams.', if: () => F.peaceSilent && invFind('w_bong') && !F.peace && !F.bongTo },
      { t: 'What if I ended the war?', if: () => !(F.peaceSilent && invFind('w_bong')) },
      'Later.',
    ]);
    if (c === 0) {
      removeItem(invFind('w_bong')); F.bongTo = 'red';
      await T('BIGRED', 'OH MY GOD. CHAT. CHAT. THE BONG. IT\'S BACK. ...Okay. You know what? It doesn\'t want to stay here. It\'s been looking at you this whole time. Keep it. It chose you. Here\'s the badge.');
      giveItem('w_bong'); F.gbBadge = 1; goalDone('ak_bongq', 400); goalDone('ak_way', 200);
      addNote('Red Chat gave you a Gatebox employee badge. The front desk will let you through.');
    } else if (c === 1) {
      await T('BIGRED', 'Pink Tower. Penthouse. Display case. She keeps it next to a picture of herself holding it. Elevator code is on a cube somewhere in this house, if you\'re nosy, which you are.');
      goal('ak_bongq', 'Recover the Dragon\'s Bong from Idol Linda\'s penthouse.', 1);
    } else if (c === 2) {
      if (sk('denial') >= 2) {
        await T('BIGRED', '...You know what, I respect the commitment. Here. We stole like forty of these.');
        F.gbBadge = 1; goalDone('ak_way', 200);
      } else {
        await T('BIGRED', 'You\'re not a Gatebox employee, man. Gatebox employees don\'t have... all that. Respectfully.');
      }
    } else if (c === 3) {
      await T('BIGRED', '...Without chat? No overlay? Just rain and glass? ...Alright, small guy. Once.');
      await resolveAkibaPeace();
    } else if (c === 4) {
      await T('BIGRED', 'End it? Bring the bong to BOTH of us. At the same time. In the same room. Ha! The Silent One would never.');
      F.peaceIdea = 1;
    }
  };

  CONV.silent = async (e) => {
    await T('N', 'The Silent One sits in the dark in front of an arcade cabinet, hood up. They don\'t speak. They type. The words appear on the cabinet screen.');
    if (F.peace || F.bongTo === 'peace') {
      await T('SILENT', '>> ...');
      await T('SILENT', '>> forty minutes. rain. no chat. best stream.');
      await T('SILENT', '>> keep the bong. canal door: 8008. go.');
      return;
    }
    if (F.bongTo === 'lurk') {
      await T('SILENT', '>> keep it. it watched you the whole time. code: 8008. go.');
      return;
    }
    if (F.bongTo === 'red') {
      await T('SILENT', '>> ...');
      await T('SILENT', '>> you gave it to the loud one.');
      await T('SILENT', '>> ...we saw.');
      return;
    }
    await T('SILENT', '>> ...');
    await T('SILENT', '>> you\'re the one with the loud chat.');
    await T('CARL', 'They\'re not that loud. Okay, they\'re loud.');
    const c = await C([
      { t: 'Give them the Dragon\'s Bong.', if: () => invFind('w_bong') && !F.bongTo && !F.peace },
      'I need to get into Gatebox Tower.',
      { t: 'Big Red says the war could end if you were in the same room.', if: () => F.peaceIdea && !F.peace && !F.bongTo },
      'Leave.',
    ]);
    if (c === 0) {
      removeItem(invFind('w_bong')); F.bongTo = 'lurk';
      await T('SILENT', '>> ...');
      await T('SILENT', '>> it\'s warm. it was always warm.');
      await T('SILENT', '>> keep it. it watched you the whole time. canal door to gatebox: 8008.');
      giveItem('w_bong'); learnCode('8008'); addNote('Lurkers: Gatebox canal service door 8008.');
      goalDone('ak_bongq', 400); goalDone('ak_way', 200);
    } else if (c === 1) {
      await T('SILENT', '>> bring us what was taken. then we talk.');
      goal('ak_bongq', 'Recover the Dragon\'s Bong from Idol Linda\'s penthouse.', 1);
    } else if (c === 2) {
      await T('SILENT', '>> ...');
      await T('SILENT', '>> if he comes. without his chat.');
      await T('SILENT', '>> he won\'t.');
      F.peaceSilent = 1;
      if (invFind('w_bong') && F.peaceIdea) {
        await T('CARL', 'What if I bring the bong, and him, and nobody streams it?');
        await T('SILENT', '>> ...');
        await T('SILENT', '>> nobody has ever asked that.');
        await T('SILENT', '>> yes.');
        await resolveAkibaPeace();
      } else {
        goal('ak_bongq', 'Recover the Dragon\'s Bong from Idol Linda\'s penthouse.', 1);
      }
    }
  };
}

// Fix Sparky's garage roof conversation (dxh3b.js):
// Guard against repeating the intro/choices/SP reward once the transmitter decision (or flee) is already made.
if (typeof CONV !== 'undefined' && CONV.sparky) {
  CONV.sparky = async (e) => {
    if (F.tx === 'running') {
      if (F.signalSent) {
        await T('SPARKY', 'Loud and clear all the way to Reno. Best broadcast I\'ve ever wired. Stay safe out there, agent.');
      } else if (F.night && F.pxTalked) {
        await T('SPARKY', 'The rig\'s still warm and broadcasting! Use the roof terminal to send Pilot X\'s signal.');
      } else {
        await T('SPARKY', 'Still broadcasting the warehouse map loud and clear. Thanks for looking the other way, agent — I won\'t forget it.');
      }
      return;
    }
    if (F.tx === 'off') {
      if (F.night && F.pxTalked && !F.signalSent) {
        await T('SPARKY', 'Need it back on for Pilot X? Hit the roof terminal — you didn\'t break it, so it\'ll spin right back up.');
      } else {
        await T('SPARKY', 'Transmitter\'s powered down, not smashed. I can live with that. Take care of yourself down there.');
      }
      return;
    }
    if (F.tx === 'destroyed') {
      await T('SPARKY', 'She\'s toast. Half a microwave and three weeks of soldering, gone. ...I\'ve got spare parts over at the motel if I ever need a backup.');
      return;
    }
    if (F.sparkyFled) {
      await T('SPARKY', 'I\'m staying out of your way! The generator and the terminal are right there — just don\'t shoot the radio guy!');
      return;
    }
    await T('SPARKY', 'Whoa whoa whoa. I\'m not armed. I\'m a radio guy. Look, I\'m holding a soldering iron. That\'s the scariest thing up here.');
    await T('CARL', 'What is this thing broadcasting?');
    await T('SPARKY', 'A map. Every warehouse in Nevada where Pretend Co. is sitting on recalled pills. The Buffered can\'t come to us, so we tell them where to go. That\'s the propaganda. It\'s a pharmacy directory.');
    chatPoll('the transmitter', ['DESTROY IT', 'TURN IT OFF', 'LEAVE IT']);
    const c = await C([
      'I\'m shutting it down. Step away.',
      'Turn it off yourself. Don\'t break it. Maybe someone needs it later.',
      'Leave it running. I\'ll tell them it was already off.',
      '[DENIAL] I didn\'t come up here. I\'m not on this roof.',
    ]);
    if (c === 0) {
      F.sparkyFled = 1;
      await T('SPARKY', 'Okay. Okay. You\'re going to break it. I\'m going to go cry in a stairwell.');
      e.ai = 'civ'; e.state = 'flee'; e.threat = P;
      goal('lot_tx_break', 'Destroy the transmitter generator (or use the roof terminal).', 1);
    } else if (c === 1) {
      await T('SPARKY', '...Off. Not broken. Okay. Okay, I can live with that.');
      F.tx = 'off';
      goalDone('lot_tx', 400);
    } else {
      await T('SPARKY', 'You\'re... serious? You\'re FATCO.');
      await T('CARL', 'I\'m having a complicated week.');
      F.tx = 'running';
      if (!F.sparkyMercySP) { F.sparkyMercySP = 1; giveSP(100, 'mercy'); }
      goalDone('lot_tx', 0);
      infolink('YOKO', 'Carl, the transmitter\'s still broadcasting. ...I\'m going to log that as an equipment fault.');
    }
  };
}

// Fix Gatebox Tower -> Canal Tunnel service exit spawn:
// Leaving gatebox_tower via the east canal service door (y) used to warp to 'street' (3,3) next to the
// Akihabara street ladder instead of right outside the Gatebox service door at the east end of akiba_canal.
if (typeof MAPS !== 'undefined' && MAPS.akiba_canal && MAPS.gatebox_tower) {
  if (!MAPS.akiba_canal.ents.some(e => e.k === 'spawn' && e.id === 'gb_out')) {
    MAPS.akiba_canal.ents.push(spawnPt('gb_out', Math.PI, { x: 55, y: 2 }));
  }
  if (MAPS.gatebox_tower.key && MAPS.gatebox_tower.key.y) {
    MAPS.gatebox_tower.key.y.at = 'gb_out';
  }
  const _akCanalEnter = MAPS.akiba_canal.enter;
  MAPS.akiba_canal.enter = function (M, first) {
    if (typeof _akCanalEnter === 'function') _akCanalEnter.call(this, M, first);
    if (P && P.x > 50) {
      const d = doorById('gbservice');
      if (d) d.unlocked = 1;
    }
  };
}

// Fix Maya Damm getting executed before Carl can reach her in Hoover Dam's Turbine Gallery (dam_inside):
// Hacking the Robo Rangers on dam_top sets rel('friend','mj',-1) and rel('friend','miws',-1), causing the
// nearby Malljestic commandos and Man in White Suit in dam_inside to gun down Maya (team:'friend', 30 HP)
// seconds after entering. Treat her as a neutral protected hostage until Carl reaches and frees her.
if (typeof MAPS !== 'undefined' && MAPS.dam_inside && MAPS.dam_inside.key && MAPS.dam_inside.key.y) {
  MAPS.dam_inside.key.y.team = 'civ';
  MAPS.dam_inside.key.y.invuln = 1;
}
