'use strict';
// ================= DEUS EX NEVADA 3D: LAS VEGAS EXPANSION =================
// Loaded after dx3d_post.js. Expands Hub 8 (Las Vegas) with:
//   1) Upgraded vegas_strip doorways, Strip directory, street slot machines, lively NPCs & MilBot shutdown hook
//   2) Interactive Slot Machine mini-game (slotMachineUI)
//   3) THE STARDUST MOTEL (vegas_motel) — Ricky "Two-Pairs" VIP Pass quest, Elvis Impersonator Convention feud, Doc Proper's locked surveillance suite + crouch vent
//   4) THE VELVET MIRAGE LOUNGE (vegas_lounge) — Lola Valentine's Order Stage Ledger heist, Sal's Cocktail Bar shop, playable slots, Repair Bot, Malljestic backroom + bar vent
//   5) THE PYRAMID OF PRETEND (vegas_pyramid) — Museum of Stage Magic exhibits (DeBierre, Expelled Ventriloquist, Old Face 1978 Prototype, Linda's 5 Bouquets), Malljestic Curfew Command Post (shut down Strip MilBot / whitelist Spooky Sands / unlock Impound Vault) + side vent

if (typeof MAPS !== 'undefined' && MAPS.vegas_strip && typeof mk === 'function') {

  // ---------- new Vegas speakers ----------
  defSpeaker('LOLA', { name: 'LOLA VALENTINE', col: hex('#ff78c8'), voice: [680, 40], port: 'civ4' });
  defSpeaker('CLERK', { name: 'NIGHT CLERK', col: hex('#70e8ff'), voice: [320, 35], port: 'civ6' });
  defSpeaker('COURIER', { name: 'RICKY "TWO-PAIRS"', col: hex('#ffd258'), voice: [390, 45], port: 'civ5' });
  defSpeaker('ELVIS2', { name: 'ELVIS (THE REAL ONE)', col: hex('#ffe060'), voice: [220, 28], port: 'casino' });
  defSpeaker('ELVIS3', { name: 'ELVIS (CERTIFIED)', col: hex('#ff9848'), voice: [265, 32], port: 'casino' });
  defSpeaker('BARTENDER', { name: 'SAL THE BARTENDER', col: hex('#d8b080'), voice: [280, 24], port: 'bartender' });

  // ---------- interactive Vegas Slot Machine modal ----------
  function slotMachineUI() {
    const SYMS = ['7', 'GHOST', 'PILL', 'CROWN', 'BAR', 'BONG'];
    const COLS = { '7': '#ff3868', GHOST: '#a8e8ff', PILL: '#58ff90', CROWN: '#ffe058', BAR: '#ff9048', BONG: '#60ffc8' };
    let reels = ['7', 'GHOST', 'CROWN'], msgT = 'Pull the lever. Five Pretend Dollars a spin.', spinning = false;
    return waitModal(finish => {
      function spin() {
        if (spinning) return;
        if (P.cred < 5) { msgT = 'Not enough credits. Need P$5.'; sfx('locked'); render(); return; }
        P.cred -= 5;
        sfx('vend');
        // Weighted fun odds so players actually hit wins & occasionally the 777 jackpot!
        const roll = Math.random();
        if (roll < 0.05) reels = ['7', '7', '7'];
        else if (roll < 0.14) { const s = pick(['GHOST', 'CROWN', 'BONG']); reels = [s, s, s]; }
        else if (roll < 0.28) { const s = pick(['PILL', 'BAR']); reels = [s, s, s]; }
        else if (roll < 0.56) { const s = pick(SYMS), o = pick(SYMS.filter(x => x !== s)); reels = [s, s, o]; }
        else { reels = [pick(SYMS), pick(SYMS), pick(SYMS)]; if (reels[0] === reels[1] && reels[1] === reels[2]) reels[2] = SYMS[(SYMS.indexOf(reels[2]) + 1) % SYMS.length]; }

        if (reels[0] === '7' && reels[1] === '7' && reels[2] === '7') {
          P.cred += 250; sfx('goal');
          msgT = '★ JACKPOT! 7-7-7! YOU WIN P$250! ★';
          if (!F.slotJackpot) { F.slotJackpot = 1; giveSP(100, 'luck'); chatSay('JACKPOT CARL!!!', 1); chatSay('777 RIGGED FOR CARL', 1); }
        } else if (reels[0] === reels[1] && reels[1] === reels[2]) {
          const pay = reels[0] === 'GHOST' || reels[0] === 'CROWN' || reels[0] === 'BONG' ? 50 : 25;
          P.cred += pay; sfx('get');
          msgT = `TRIPLE ${reels[0]}! YOU WIN ${fmtc(pay)}!`;
        } else if (reels[0] === reels[1] || reels[1] === reels[2] || reels[0] === reels[2]) {
          P.cred += 10; sfx('pickup');
          msgT = 'PAIR! YOU WIN P$10.';
        } else {
          msgT = pick(['House wins. The house always wins.', 'Nothing. Try again, high roller.', 'Almost! (Not almost.)', 'A coin clinks somewhere inside Nevada.']);
        }
        render();
      }
      function render() {
        UI.fns = {};
        const reelHtml = reels.map(s => `<div style="flex:1;min-width:86px;padding:16px 8px;background:#090514;border:2px solid #ffd24a;text-align:center;font-size:24px;font-weight:bold;color:${COLS[s] || '#fff'};letter-spacing:1px;">${s}</div>`).join('');
        const body = `<div style="display:flex;gap:10px;margin:12px 0;padding:12px;background:#1c0824;border:2px solid #ff48b0;">${reelHtml}</div>
          <p><span class="grn">CREDITS: <b>${fmtc(P.cred)}</b></span> · <span class="hi">COST: <b>P$5</b></span></p>
          <p style="min-height:24px;"><b>${esc(msgT)}</b></p>
          <p class="small dim">PAYOUTS: PAIR P$10 · TRIPLE PILL/BAR P$25 · TRIPLE GHOST/CROWN/BONG P$50 · 7-7-7 JACKPOT P$250</p>
          <div class="foot">
            <div class="row">${UI.btn('PULL LEVER (P$5)', spin, 'go')}</div>
            ${UI.btn('WALK AWAY', () => UI.close())}
          </div>`;
        UI.win('slots', 'VEGAS ONE-ARMED BANDIT', body, { onClose: finish });
      }
      render();
    });
  }

  // ---------- new Vegas texts & emails ----------
  txt('lv_guide', 'LAS VEGAS STRIP DIRECTORY',
    'WELCOME TO FABULOUS LAS VEGAS (CURFEW EDITION)\n\n' +
    'NORTH SIDE OF THE BOULEVARD:\n' +
    '  · THE PYRAMID OF PRETEND (West) — Museum of Stage Magic [SEIZED BY MALLJESTIC]\n' +
    '  · THE SPOOKY SANDS (Center) — Grand Casino & Lounge (Spooky Ghost live at 11:00)\n' +
    '  · THE VELVET MIRAGE (East) — Cocktails, Slots & VIP Backroom\n' +
    '  · PARIS NEVADA (Far East) — Mini-Eiffel Tower & Vegas Vic\n\n' +
    'SOUTH SIDE OF THE BOULEVARD:\n' +
    '  · THE CHAPEL OF LOVE (West) — 24hr Weddings & Crypt\n' +
    '  · LUCKY PAWN (West-Center) — Weapons, Gear & Upgrades\n' +
    '  · THE STARDUST MOTEL (Center) — Vacancy! Elvis Convention in Room 102\n' +
    '  · STORM DRAIN ALLEY (East of Stardust) — Flood Tunnels Under The Strip');

  txt('lv_motelbook', 'STARDUST MOTEL GUESTBOOK',
    'STARDUST MOTEL — FRONT DESK REGISTER\n\n' +
    'RM 102: "E. PRESLEY" & "E. PRESLEY (DIFFERENT)" — Note: arguing over rhinestones since Tuesday.\n' +
    'RM 104: "R. TWO-PAIRS" — Paid cash. Asked for extra door chains.\n' +
    'RM 106: VACANT — Housekeeping left curfew emergency rations inside.\n' +
    'RM 108: "DR. P. (LONG-TERM)" — Checked out in 1998. Left a computer still humming. Maintenance vent from Room 102 still needs a grate bolt.');

  txt('lv_rickynote', 'MALLJESTIC GUARD ROSTER',
    'STRIP CURFEW SHIFT SHEET (CONFIDENTIAL)\n\n' +
    'Front door at Spooky Sands: GUEST LIST ONLY.\n' +
    'Mall Walker unit deployed south boulevard until dawn.\n' +
    'Pyramid Command Post terminal login rotated to:\n' +
    '  USER: curfew   PASS: house\n\n' +
    'Reminder: Do NOT write the password on a shift sheet. —Sgt. Vance',
    { login: ['curfew', 'house'], note: 'Pyramid Curfew Command terminal: curfew / house' });

  txt('lv_rm108cube', 'VELVET MIRAGE SERVICE DATACUBE',
    'Lola — Malljestic slapped a padlock on the Mirage backroom and moved your stage trunk inside. I watched the sergeant punch the keypad code while eating a shrimp cocktail:\n\n' +
    'BACKROOM KEYPAD: 4207\n\n' +
    'If they change it, the old grease vent behind Sal\'s cocktail bar still fits somebody small. —M.',
    { code: '4207', note: 'Velvet Mirage backroom keypad: 4207 (or vent behind bar)' });

  txt('lv_rm106note', 'FAN LETTER TO JB GARFIELD',
    'DEAR MISTER GARFIELD,\n\n' +
    'I read Chapter 5 of THE BIG LITTER in an Akihabara alley and followed the trail all the way to Las Vegas. The dealer at the Spooky Sands says Chapter 6 is sitting on a barstool on the casino floor, right next to the slots.\n\n' +
    'P.S. Are you really an orange cat? My friend says you\'re a metaphor. I think you\'re both.');

  txt('lv_miragecube', 'BACKROOM STICKY NOTE',
    'VELVET MIRAGE IMPOUND OFFICE\n\n' +
    'Terminal login: mirage / velvet\n\n' +
    'Inventory seized from "Lola Valentine" (ex-Spooky Order): one (1) silver-clasped Illusionist Stage Ledger, three (3) collapsible top hats, one (1) rabbit (escaped through the bar vent).',
    { login: ['mirage', 'velvet'], note: 'Velvet Mirage backroom terminal: mirage / velvet' });

  txt('lv_ex_debierre', 'EXHIBIT A: DEBIERRE\'S ESCAPE CABINET (1929)',
    'THE GREAT DEBIERRE — FOUNDER OF THE SPOOKY ORDER\n\n' +
    'In 1929, Henri DeBierre locked himself inside a riveted steel ice-box, dropped it into Lake Mead, and stepped out onto the Palace Theatre stage four minutes later in dry evening wear.\n\n' +
    'Two years later, his protégé — billed only as "S. Ghost" — commissioned a refrigerated version for the Spooky Sands basement. The Great DeBierre stepped inside for a rehearsal and has not exited since.\n\n' +
    '(A museum curator\'s pencil note in the margin reads: "Board bylaws state an emeritus founder keeps voting rights while on site. He never left the site.")');

  txt('lv_ex_ventril', 'EXHIBIT B: THE EXPELLED VENTRILOQUIST (1954)',
    'HISTORICAL FOOTNOTE: THE ONE EXPULSION\n\n' +
    'The brass plaque at the Spooky Sands mentions "one ventriloquist (expelled)." Museum archives confirm his name was Arthur "Two-Voice" Krell.\n\n' +
    'Krell was expelled after his wooden dummy, Barnaby, began giving unauthorized financial advice about Pretend Co. stock during live performances — and accurately predicted the 1994 Chapel Dowry transfer forty years early.\n\n' +
    'The Spooky Order voted 11 to 1 for expulsion. The dummy abstained.');

  txt('lv_ex_proto', 'EXHIBIT C: THE 1978 PROTOTYPE (UNATTRIBUTED)',
    'EARLY SIGNAL CHASSIS — DONATED ANONYMOUSLY, 1978\n\n' +
    'Inside the velvet display case sits a cracked monochrome monitor with two crudely soldered waveform coils behind the glass. A faint magenta hum still leaks from the speaker grille.\n\n' +
    'Catalog card: "Built in a Las Vegas basement by an unnamed stage illusionist and a broadcast engineer. Supposedly capable of speaking to a person\'s other possible selves. Decommissioned when it started arguing with the magician about his fiancée."\n\n' +
    '(The serial plate on the back is stamped: FACE-00.)',
    { onRead: () => { if (!F.readProto78) { F.readProto78 = 1; giveSP(75, 'discovery'); chatSay('FACE-00!!', 1); chatSay('old face lore!!', 1); } } });

  txt('lv_ex_bouquets', 'EXHIBIT D: FIVE IDENTICAL BOUQUETS',
    'ACQUIRED FROM THE CHAPEL OF LOVE LOST-AND-FOUND\n\n' +
    'Five pink silk wedding bouquets, dated 1979, 1984, 1991, 1998, and "Last Thursday."\n\n' +
    'Each bouquet has a florist card signed by the same groom with a tiny doodle of a ghost in a tuxedo. On the back of the fifth card, someone wrote in sharp neat ink:\n\n' +
    '"You never finish the trick, darling. You only vanish. Next time I\'m keeping the theater." —L.');

  mail('lv_motel_m1', 'old.signal', 'doc.proper', '1978 Strip relay still warm',
    'Proper — the Pyramid museum put my first chassis behind velvet rope. Nobody plugged it in and it\'s STILL humming. Ghost never understood what we built. He thought it was a stage door. Linda saw it was a net. Keep your head down in the dam.');
  mail('lv_motel_m2', 'chapel.desk', 'stardust.mgr', 'Elvis overflow',
    'Sending two more Elvises your way for Room 102. One of them officiated the Ghost\'s fourth wedding, the other insists he officiated the fifth, and neither will stop singing "Suspicious Minds" in the lobby.');
  mail('lv_mirage_m1', 'vance.mj', 'white', 'Strip curfew sweeps',
    'We impounded the old Order woman\'s trunk in the Mirage backroom. Nothing dangerous — just stage ledgers, theater deeds, and old photos of CEO Linda before she bought the Strip. Keeping it locked under 4207 until pickup.');
  mail('lv_pyr_m1', 'vance.mj', 'curfew.post', 'Pyramid Command Post live',
    'Museum of Magic is now our Strip Curfew HQ. Laser tripwire is armed on the center arch, Mall Walker is patrolling the south curb, and Spooky Sands front door is locked to the VIP guest list. Nobody is getting into the casino without our stamp.');
  mail('lv_pyr_m2', 'ops.mj', 'vance.mj', 'RE: Pyramid Command Post live',
    'Vance, stop bragging on the curfew terminal. Somebody left a maintenance vent behind the ventriloquist exhibit wide open, and the Mall Walker keeps trying to arrest Elvis impersonators.');

  // ---------- new Vegas conversations ----------
  CONV.motel_clerk = async (e) => {
    if (!e.met) {
      await T('CLERK', 'Welcome to the Stardust Motel. Color TV, vibrating beds, and zero Malljestic checkpoints — mostly because they think the pool is a biohazard.');
      await T('CARL', 'Is it?');
      await T('CLERK', 'No comment. You need a room, or you just hiding from the big stompy robot outside?');
    }
    const c = await C([
      'Who\'s staying here right now?',
      { t: 'I want the key to Room 108. (P$60)', if: () => !P.keys.rm108 },
      { t: '[DENIAL] I\'m the Nevada Hotel Inspector. Normal human inspector. Hand over Room 108.', if: () => !P.keys.rm108 },
      'Just looking around.',
    ]);
    if (c === 0) {
      await T('CLERK', 'Room 102 has two Elvises having a theological crisis. Room 104 has Ricky Two-Pairs — used to run VIP passes for the Spooky Sands until Malljestic put him on a list. Room 108\'s been locked since some doctor checked out in \'98.');
    } else if (c === 1) {
      if (P.cred >= 60) {
        P.cred -= 60; giveKey('rm108', 'STARDUST ROOM 108 KEY');
        await T('CLERK', 'All yours, friend. If the old computer in there starts whispering about versions, just unplug it. We stopped charging it rent.');
      } else {
        await T('CLERK', 'Sixty Pretend Dollars, pal. Even during curfew, neon ain\'t free.');
      }
    } else if (c === 2) {
      if (sk('denial') >= 1) {
        giveKey('rm108', 'STARDUST ROOM 108 KEY');
        await T('CLERK', '...You\'re three feet tall with a backwards hat and a laminated card that says HUMAN. You know what? That\'s the most Nevada inspector I\'ve seen all year. Take the key.');
        chatSay('INSPECTOR CARL', 1);
      } else {
        await T('CLERK', 'Nice try, kid. The real hotel inspector wears a worse tie. Sixty bucks or pick the lock like everybody else.');
      }
    }
  };

  CONV.ricky = async (e) => {
    if (F.rickyHelped) {
      await T('COURIER', 'That VIP pass gets you straight past the Malljestic goons at the Spooky Sands front door. Stay sharp out there, Carl.');
      return;
    }
    if (!e.met) {
      await T('COURIER', 'Whoa! Don\'t shoot! Wait— you\'re not Malljestic. Malljestic guys are taller and way less... turquoise.');
      await T('CARL', 'I\'m Carl. I\'m trying to get into the Spooky Sands.');
      await T('COURIER', 'H-h-hey, lower your voice. I\'m Ricky. Used to run the high-roller guest list for the Sands before Malljestic locked the Strip down. I still got a valid VIP pass AND the curfew command password — but I\'m starting to Buffer, man. I can\'t make it past the patrols.');
      goal('lv_ricky', 'Help Ricky "Two-Pairs" in Stardust Motel Room 104 for a Spooky Sands VIP Pass.', 1);
    }
    const c = await C([
      { t: 'Take these Prop Pills. They\'ll steady your Buffering.', if: () => invFind('pills') },
      { t: 'There\'s a whole community in the flood tunnels with a medic. Tell Chad I sent you.', if: () => F.visited_vegas_tunnels },
      'I\'ll buy the VIP pass and curfew password for P$120.',
      'Hang tight. I\'ll come back.',
    ]);
    if (c === 0) {
      removeItem(invFind('pills'), 1);
      F.rickyHelped = 1; F.stripFront = 1;
      learnLogin('curfew', 'house');
      addNote('Spooky Sands VIP Pass (from Ricky): front casino doors are now open to Carl.');
      addNote('Pyramid Curfew Command terminal: curfew / house');
      giveItem('credits', 150);
      goalDone('lv_ricky', 300);
      await T('COURIER', 'Prop Pills?! Real recalled ones?! ...Oh man, my hands stopped shaking already! Here — take the Spooky Sands VIP pass, take my last P$150, and here\'s the login for the Malljestic Curfew Post inside the Pyramid: "curfew / house." Shut that walker bot down for me!');
      chatSay('GOOD GUY CARL', 1); chatSay('vip access unlocked!!', 1);
    } else if (c === 1) {
      F.rickyHelped = 1; F.stripFront = 1;
      learnLogin('curfew', 'house');
      addNote('Spooky Sands VIP Pass (from Ricky): front casino doors are now open to Carl.');
      addNote('Pyramid Curfew Command terminal: curfew / house');
      giveItem('mod_sil', 1);
      goalDone('lv_ricky', 350);
      await T('COURIER', 'A medic in the storm drain right outside?! You just saved my life, little man. Take my Spooky Sands VIP pass, the Pyramid Curfew login ("curfew / house"), and this silencer I lifted off a house guard. See you underground!');
      chatSay('TUNNEL RESCUE', 1); chatSay('free silencer pog', 1);
    } else if (c === 2) {
      if (P.cred >= 120) {
        P.cred -= 120; F.rickyHelped = 1; F.stripFront = 1;
        learnLogin('curfew', 'house');
        addNote('Spooky Sands VIP Pass (from Ricky): front casino doors are now open to Carl.');
        addNote('Pyramid Curfew Command terminal: curfew / house');
        goalDone('lv_ricky', 200);
        await T('COURIER', 'Deal! That\'s enough to bribe a cab out to Henderson. Here\'s the VIP pass for the Spooky Sands front door, and the Pyramid Curfew login: "curfew / house." Pleasure doing business.');
      } else {
        await T('COURIER', 'Come back with P$120 — or a bottle of Prop Pills. Either one gets me through the night.');
      }
    }
  };

  CONV.elvis_feud = async (e) => {
    if (F.elvisFeudDone) {
      await T('ELVIS2', 'Thank you. Thank you very much. Room 102 is a house of peace again.');
      return;
    }
    await T('ELVIS2', 'Hold it right there, little man! Tell this counterfeit rhinestone merchant which one of us is the REAL Elvis who married Spooky Ghost to Linda the fifth time!');
    await T('ELVIS3', 'Counterfeit?! I\'ve got a notarized Nevada Impersonator Union card! He\'s from the 1974 Vegas brunch circuit — he doesn\'t even own a white jumpsuit!');
    await T('CARL', 'Uh. You\'re both wearing the exact same vest.');
    chatPoll('WHO IS THE REAL ELVIS', ['ELVIS A', 'ELVIS B', 'BOTH', 'CARL IS ELVIS']);
    const c = await C([
      'You\'re both Elvis. Just like there are five Lindas, Nevada runs on duplicates.',
      'Left Elvis is the real Elvis. Look at that sideburn confidence.',
      'Right Elvis is certified. Can\'t argue with a union card.',
      '[DENIAL] Actually, I\'m Elvis. Thank you very much.',
    ]);
    F.elvisFeudDone = 1;
    if (c === 0) {
      await T('ELVIS2', '...Huh. Like the Lindas. You know what, brother? That\'s actually pretty deep.');
      await T('ELVIS3', 'We\'re a chorus, man. A rhinestone chorus. Here, split our gig tip, little buddy — and check the Chapel of Love basement if you want to see where Malljestic hides the Ghost\'s dowry gold.');
      chatSay('RHINESTONE CHORUS', 1);
    } else if (c === 3) {
      await T('ELVIS2', '...Wait. Look at the backwards cap. Look at the bow tie. The sheer commitment.');
      await T('ELVIS3', 'My god. He\'s the King. Take our tip jar, Your Majesty. Check the Chapel crypt — Malljestic stashed eleven million under the altar!');
      chatSay('CARL IS ELVIS', 1); chatSay('thank you very much', 1);
    } else {
      await T('ELVIS2', 'HA! Heard it from an impartial federal-looking little guy! Take seventy-five bucks for your judicial service — and if you hit the Chapel of Love, look behind the altar for the crypt!');
      chatSay('JUDGE CARL', 1);
    }
    giveItem('credits', 75);
    giveSP(150, 'arbitration');
  };

  CONV.lola = async (e) => {
    if (F.lolaDone) {
      await T('LOLA', 'The Order\'s ledger is safe, the martini glasses are cold, and the Ghost is still stalling on stage at eleven. Go make him finish the sentence, Carl.');
      return;
    }
    if (F.hasLedger) {
      F.lolaDone = 1; F.stripFront = 1;
      await T('LOLA', 'You actually got my Stage Ledger out of Malljestic\'s backroom?! Look at that silver clasp — not even a scratch.');
      await T('CARL', 'It was sitting next to three collapsible top hats and an escaped rabbit.');
      await T('LOLA', 'Haha! That\'s Barnaby Junior. Listen, honey — I sawed myself in half for the Ghost twice a night for ten years. DeBierre taught him the vanishing act, and he got so good at disappearing he forgot the second half of the trick: coming back.');
      await T('LOLA', 'Here — take these weapon mods my old stagehand left behind, P$200, and my lifelong Spooky Sands VIP guest slip. The Malljestic guards at the Sands front door have to honor it.');
      giveItem('mod_rel', 1);
      giveItem('mod_rec', 1);
      giveItem('credits', 200);
      addNote('Lola\'s VIP Guest Slip: Spooky Sands front door is now open.');
      goalDone('lv_lola', 400);
      chatSay('THE PRESTIGE!!', 1);
      return;
    }
    if (!e.met) {
      await T('LOLA', 'Well look who walked in out of the neon. Pull up a velvet stool, darling. I\'m Lola Valentine — retired stage assistant, Spooky Order class of \'86.');
      await T('CARL', 'You worked for Spooky Ghost?');
      await T('LOLA', 'Worked for him, caught his bow ties when he floated through walls, and watched CEO Linda walk into the green room in \'94 and buy the whole theater out from under us.');
    }
    const c = await C([
      'You look like you need a favor.',
      'Tell me about Ghost and Linda.',
      'I\'ll check back later.',
    ]);
    if (c === 0) {
      await T('LOLA', 'Malljestic turned our back office right behind that north door into an impound room and locked up my Order Stage Ledger. It\'s got the names of every magician they erased when Linda took over.');
      await T('LOLA', 'Get my ledger back from that backroom trunk. The door\'s got a keypad — somebody at the Stardust Motel saw the code — or if you\'re nimble, there\'s a grease vent right behind Sal\'s cocktail bar.');
      goal('lv_lola', 'Recover Lola Valentine\'s Order Stage Ledger from the Velvet Mirage backroom.', 1);
    } else if (c === 1) {
      await T('LOLA', 'Five weddings at the Chapel of Love, five versions of Linda, and every time the Ghost vanished before the reception. People think magic is about hiding things. Really it\'s about refusing to look at what\'s right in front of you.');
    }
  };

  // ---------- 1) PATCH vegas_strip WITH NEW ENTERABLE DOORWAYS, NPCS, DIRECTORY & SLOTS ----------
  {
    const rows = MAPS.vegas_strip.grid.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n').map(r => r.split(''));
    // North doorways (y = 13): Pyramid of Pretend (12..13), Velvet Mirage Lounge (63..64)
    rows[13][12] = 'y'; rows[13][13] = 'y';
    rows[13][63] = 'l'; rows[13][64] = 'l';
    // South doorway (y = 27): Stardust Motel (55..56)
    rows[27][55] = 'm'; rows[27][56] = 'm';
    // Strip Directory right outside the Storm Drain alley (67, 25) + sidewalk slots outside Velvet Mirage (59, 14) & (61, 14)
    rows[25][67] = 'a';
    rows[14][59] = 'b'; rows[14][61] = 'b';
    MAPS.vegas_strip.grid = rows.map(r => r.join('')).join('\n');

    Object.assign(MAPS.vegas_strip.key, {
      y: exitTo('vegas_pyramid', 'front', { label: 'PYRAMID OF PRETEND' }),
      l: exitTo('vegas_lounge', 'front', { label: 'VELVET MIRAGE LOUNGE' }),
      m: exitTo('vegas_motel', 'front', { label: 'STARDUST MOTEL' }),
      a: reader('lv_guide', { p: 'sign', label: 'LAS VEGAS STRIP DIRECTORY' }),
      b: pr('slot', { label: 'VEGAS SLOT MACHINE', frob: () => slotMachineUI() }),
    });

    // Turn the Storm Drain arrival spawn to face NORTH right out onto the blazing neon Strip!
    const drainSp = MAPS.vegas_strip.ents.find(e => e.k === 'spawn' && e.id === 'drain');
    if (drainSp) drainSp.face = -Math.PI / 2;

    // Add return spawns for the 3 new buildings + lively Strip NPCs & warm plaza lighting
    MAPS.vegas_strip.ents.push(
      spawnPt('pyramid_out', Math.PI / 2, { x: 13, y: 15 }),
      spawnPt('lounge_out', Math.PI / 2, { x: 63, y: 15 }),
      spawnPt('motel_out', -Math.PI / 2, { x: 55, y: 25 }),
      npc('civ', { x: 31, y: 15, ai: 'static', dir: 1, sprite: 'civ6', name: 'STRIP PROMOTER', talk: [
        'Velvet Mirage is open across the street! Ask for Lola — she used to work for the Ghost.',
        'Looking for a way past the Spooky Sands door? Word is a courier named Ricky is hiding in Room 104 of the Stardust Motel.',
        'Malljestic turned the Pyramid Museum into their Curfew HQ. Word is you can shut down that giant walker bot from their terminal.',
      ] }),
      npc('civ', { x: 49, y: 25, ai: 'static', dir: 3, sprite: 'civ2', name: 'HIGH ROLLER', talk: [
        'Look at those fountains! Even under martial law, Vegas never turns off the neon.',
        'Two Elvises checked into Room 102 at the Stardust and started dueling with karaoke mics.',
      ] }),
      light(8, .75, { x: 13, y: 16 }), light(9, .85, { x: 39, y: 16 }),
      light(8, .80, { x: 64, y: 16 }), light(8, .80, { x: 84, y: 18 }),
      light(8, .75, { x: 56, y: 24 }), light(8, .75, { x: 13, y: 24 }),
    );

    // Cross-map systemic effect: if Carl disabled the Strip Mall Walker from the Pyramid Curfew Terminal!
    const _stripEnter = MAPS.vegas_strip.enter;
    MAPS.vegas_strip.enter = function (M, first) {
      if (typeof _stripEnter === 'function') _stripEnter.call(this, M, first);
      if (F.vegasBotOff) {
        for (const e of M.ents) {
          if (e.k === 'npc' && e.t === 'milbot' && !e.dead) {
            e.team = 'civ'; e.ai = 'static'; e.hostile = 0; e.state = 'idle'; e.wpn = null; e.wpn2 = null;
            e.name = 'MALL WALKER (OFFLINE)';
          }
        }
      }
    };
  }

  // ---------- 2) NEW MAP: THE STARDUST MOTEL (vegas_motel, 38x28) ----------
  {
    const g = mk(38, 28, '%');
    g.fill(1, 20, 36, 7, ',');              // Lobby (tile)
    g.fill(12, 2, 14, 18, ':');             // Central pool courtyard (concrete)
    g.fill(15, 7, 8, 8, '~');               // Neon indoor motel pool
    g.fill(1, 1, 10, 19, '.');              // West wing rooms (carpet)
    g.fill(27, 1, 10, 19, '.');             // East wing rooms (carpet)
    // Structural walls & room dividers
    g.vline(11, 1, 19, '#'); g.vline(26, 1, 19, '#');
    g.hline(1, 10, 11, '#'); g.hline(26, 10, 11, '#');
    g.hline(1, 19, 14, '#'); g.hline(23, 19, 14, '#');
    // Doorways
    g.fill(17, 27, 4, 1, 'x');              // Exit to Strip
    g.put(11, 15, '+');                     // Room 102 (Elvis Convention)
    g.put(11, 5, 'k');                      // Room 108 (Locked Surveillance Suite)
    g.put(5, 10, 'v');                      // Hidden maintenance vent Room 102 <-> Room 108!
    g.put(26, 15, '+');                     // Room 104 (Ricky "Two-Pairs")
    g.put(26, 5, 'j');                      // Room 106 (Curfew Stash)
    // Lobby furnishings (y = 20..26)
    g.stamp(2, 20, `
..L..........L............L.......
.....c............................
..VVVVVVVVVg.......H.h...Q.Q......
..................................
..P....Q.Q..P........P....H.h...P.
................................Y.
..................................`);
    // Pool courtyard decor (open-air desert night sky above the glowing pool!)
    g.put(13, 4, 'L'); g.put(24, 4, 'L'); g.put(13, 17, 'L'); g.put(24, 17, 'L');
    g.put(13, 9, 'H'); g.put(13, 10, 'h'); g.put(24, 10, 'H'); g.put(24, 11, 'h');
    g.put(14, 3, 'P'); g.put(23, 3, 'P'); g.put(14, 18, 'P'); g.put(23, 18, 'P');
    g.put(18, 4, 'P'); g.put(19, 4, 'w');
    // Room 102 (Southwest: x=1..10, y=11..18) — Elvis Impersonator Convention
    g.stamp(2, 11, `
Z......Z
........
..e..f..
........
..H..h..
L......Q
........`);
    // Room 108 (Northwest: x=1..10, y=1..9) — Doc Proper's Surveillance Suite
    g.stamp(2, 2, `
Z.....B.
........
..D..t..
..h..q..
........
M......L
........`);
    // Room 104 (Southeast: x=27..36, y=11..18) — Ricky "Two-Pairs" Hideout
    g.stamp(28, 11, `
K......Z
........
.n...r..
........
.D...h..
K......L
........`);
    // Room 106 (Northeast: x=27..36, y=1..9) — Curfew Supply Suite
    g.stamp(28, 2, `
Z.....N.
........
..D..b..
........
..K....L
........
........`);

    defMap('vegas_motel', {
      name: 'STARDUST MOTEL', title: 'STARDUST MOTEL', sub: 'VACANCY · COLOR TV · CURFEW RATES',
      hub: 'vegas', music: 'lounge',
      f: ['carpet', 'tile', 'concrete', 'casino', 'neon'],
      w: ['office', 'neon', 'casino'],
      amb: .38, shadow: '#14081e', mem: '#1c0e2a',
      outRect: [12, 2, 26, 19],
      grid: g.str(),
      key: {
        x: exitTo('vegas_strip', 'motel_out', { label: 'THE STRIP' }),
        c: npc('civ', { id: 'motel_clerk', name: 'NIGHT CLERK', sprite: 'civ6', port: 'civ6', conv: 'motel_clerk', ai: 'static', dir: 1 }),
        g: reader('lv_motelbook', { p: 'sign', label: 'MOTEL GUESTBOOK' }),
        w: npc('buffered', { name: 'BUFFERING TOURIST', ai: 'static', dir: 1, talk: ['i-i-is the p-pool heated...'] }),
        e: npc('civ', { id: 'elvis_a', name: 'ELVIS (THE REAL ONE)', sprite: 'casino', port: 'casino', conv: 'elvis_feud', ai: 'static', dir: 0 }),
        f: npc('civ', { id: 'elvis_b', name: 'ELVIS (CERTIFIED)', sprite: 'casino', port: 'casino', conv: 'elvis_feud', ai: 'static', dir: 2 }),
        k: door({ id: 'rm108', lock: 1, str: .5, key: 'rm108', name: 'ROOM 108' }),
        j: door({ id: 'rm106', lock: 1, str: .4, name: 'ROOM 106' }),
        t: comp([['motel', 'vacancy', { mail: ['lv_motel_m1', 'lv_motel_m2'] }]], { c: { hackStr: .4 }, label: 'SURVEILLANCE TERMINAL' }),
        q: reader('lv_rm108cube', { p: 'cone', label: 'DATACUBE (MIRAGE CODE)' }),
        M: pr('mcrate', { label: 'SURVEILLANCE FOOTLOCKER', items: [['upg', 1], ['a_3006', 2], ['medkit', 1]] }),
        r: npc('civ', { id: 'ricky', name: 'RICKY "TWO-PAIRS"', sprite: 'civ5', port: 'civ5', conv: 'ricky', ai: 'static', dir: 2 }),
        n: reader('lv_rickynote', { p: 'cone', label: 'MALLJESTIC GUARD ROSTER' }),
        b: reader('lv_rm106note', { p: 'trash', label: 'FAN LETTER TO JB GARFIELD' }),
      },
      ents: [
        spawnPt('front', -Math.PI / 2, { x: 18, y: 25 }),
        item('pills', 2, { x: 34.5, y: 5.5 }),
        item('lockpick', 2, { x: 30.5, y: 7.5 }),
        item('multitool', 1, { x: 33.5, y: 7.5 }),
        item('credits', 65, { x: 29.5, y: 3.5 }),
        light(7, .7, { x: 18, y: 23 }), light(8, .75, { x: 18, y: 11 }),
        light(5, .6, { x: 6, y: 15 }), light(5, .6, { x: 6, y: 5 }),
        light(5, .6, { x: 32, y: 15 }), light(5, .6, { x: 32, y: 5 }),
      ],
    });
  }

  // ---------- 3) NEW MAP: THE VELVET MIRAGE LOUNGE & BACKROOM (vegas_lounge, 42x30) ----------
  {
    const g = mk(42, 30, '$');
    g.fill(1, 13, 40, 16, '.');             // Main Lounge & Slots (casino floor)
    g.fill(13, 15, 16, 11, ',');            // Velvet Lounge carpet center
    g.fill(1, 1, 40, 11, ':');              // Malljestic Impound Backroom (tile)
    g.hline(1, 12, 40, '$');                // Divider wall between Lounge and Backroom
    g.put(20, 12, 'k');                     // Backroom metal keypad door
    g.put(22, 13, 'p');                     // Keypad (4207)
    g.put(37, 12, 'v');                     // Sneaky grease vent behind the cocktail bar!
    g.fill(19, 29, 4, 1, 'x');              // Exit to Strip
    // West slot parlor + Repair Bot
    g.stamp(2, 14, `
s...s...s
.........
I.......I
.........
s...s...s
.........
I.......I
.........
s...s...s
.........
.........
.........
z........`);
    // Center Velvet Lounge booths + Lola Valentine
    g.stamp(14, 15, `
...Q..Q..Q....
..............
......l.......
..............
..H.h....H.h..
..............
..w........d..
..............
..H.h....H.h..`);
    // East Cocktail Bar (Sal) + Stage Piano + Jukebox
    g.stamp(31, 14, `
..o....L..
..........
.V........
.V....b...
.V........
.V........
.V........
.V........
.V........
........L.
........J.`);
    // North Malljestic Impound Backroom (x=1..40, y=1..11)
    g.stamp(2, 2, `
K.K..t..M...........c....D.D....N.N.N.
......................................
M.......K...........q....h............
......................................
1.............n...............m......2
......................................
..K.K.....................K.K.........
......................................`);

    defMap('vegas_lounge', {
      name: 'VELVET MIRAGE LOUNGE', title: 'VELVET MIRAGE', sub: 'COCKTAILS · SLOTS · BACKROOM IMPOUND',
      hub: 'vegas', music: 'lounge',
      f: ['casino', 'carpet', 'tile', 'concrete', 'neon'],
      w: ['casino', 'neon', 'dark'],
      amb: .44, shadow: '#180624', mem: '#240a34',
      grid: g.str(),
      key: {
        x: exitTo('vegas_strip', 'lounge_out', { label: 'THE STRIP' }),
        s: pr('slot', { label: 'VELVET MIRAGE SLOT MACHINE', frob: () => slotMachineUI() }),
        z: npc('repairbot', { name: 'MIRAGE REPAIR BOT' }),
        l: npc('civ', { id: 'lola', name: 'LOLA VALENTINE', sprite: 'civ4', port: 'civ4', conv: 'lola', ai: 'static', dir: 1 }),
        w: npc('civ', { ai: 'static', dir: 1, sprite: 'civ2', name: 'RETIRED SHOWGIRL', talk: [
          'Lola was the best assistant the Spooky Order ever had. Twice a night in the saw-box and never smudged her eyeliner.',
          'Malljestic thinks they own Vegas because they hung up a curfew banner. Vegas has survived worse than guys in white suits.',
        ] }),
        d: npc('civ', { ai: 'static', dir: 1, sprite: 'casino', name: 'OFF-DUTY DEALER', talk: [
          'Slots on the left actually pay out if you\'ve got patience. Unlike the Sands.',
          'Saw a Malljestic sergeant carry Lola\'s stage trunk into the backroom. Check behind the bar if you don\'t like padlocks.',
        ] }),
        b: npc('civ', { id: 'sal', name: 'SAL THE BARTENDER', sprite: 'bartender', port: 'bartender', ai: 'static', dir: 2, shop: {
          name: 'VELVET MIRAGE BAR',
          items: [['liquor', 8, 10], ['joint', 12, 8], ['pills', 45, 2], ['medkit', 55, 3], ['biocell', 45, 3], ['lockpick', 35, 3], ['multitool', 40, 3], ['a_10mm', 25, 4]],
        } }),
        J: pr('jukebox', { label: 'NEON JUKEBOX', frob: () => { sfx('ok'); msg('The jukebox plays a slow neon synth ballad about Nevada.'); } }),
        o: pr('piano'),
        k: door({ id: 'mirage_back', lock: 1, str: .6, code: '4207', name: 'MALLJESTIC IMPOUND OFFICE', metal: 1 }),
        p: keypad('4207', 'mirage_back', { label: 'BACKROOM KEYPAD' }),
        m: npc('mj', { route: 'r1', team: 'mj' }),
        n: npc('mj', { dir: 1, look: .8, team: 'mj' }),
        t: pr('mcrate', { label: 'LOLA\'S IMPOUNDED STAGE TRUNK', frob: () => {
          if (F.hasLedger) { msg('Empty now — only three collapsible top hats left.'); return; }
          F.hasLedger = 1; giveItem('medkit', 1); giveItem('credits', 80); sfx('goal');
          addNote('Recovered Lola Valentine\'s Order Stage Ledger. Return it to her in the Velvet Mirage Lounge.');
          msg('TOOK: ORDER STAGE LEDGER (+ Medkit & P$80)');
          chatSay('GOT THE LEDGER!!', 1);
        } }),
        c: Object.assign(seccomp([['mirage', 'velvet', {
          mail: ['lv_mirage_m1'],
          special: [
            ['BACKROOM DOOR: UNLOCK', () => { const d = doorById('mirage_back'); if (d) { d.unlocked = 1; openDoor(P.map, d, P); return 'Backroom door unlocked.'; } }],
            ['CAMERAS: DISABLE', () => { for (const e of P.map.ents) if (e.k === 'cam') e.off = 1; return 'Backroom security camera offline.'; }],
          ],
        }]], { c: { hackStr: .5, team: 'mj' } }), { label: 'IMPOUND TERMINAL' }),
        q: reader('lv_miragecube', { p: 'cone', label: 'BACKROOM STICKY NOTE' }),
      },
      routes: { r1: '1,2' },
      ents: [
        spawnPt('front', -Math.PI / 2, { x: 20, y: 27 }),
        cam(Math.PI / 2, { x: 20.5, y: 1.4, team: 'mj' }),
        item('a_762', 1, { x: 9.5, y: 9.5 }),
        item('biocell', 1, { x: 35.5, y: 9.5 }),
        light(8, .75, { x: 20, y: 21 }), light(7, .65, { x: 6, y: 20 }),
        light(7, .70, { x: 35, y: 20 }), light(7, .55, { x: 10, y: 6 }),
        light(7, .55, { x: 30, y: 6 }),
      ],
    });
  }

  // ---------- 4) NEW MAP: THE PYRAMID OF PRETEND — MUSEUM & CURFEW POST (vegas_pyramid, 44x32) ----------
  {
    const g = mk(44, 32, '#');
    g.fill(1, 15, 42, 16, '.');             // Grand Exhibition Hall (marble)
    g.fill(15, 16, 14, 14, ',');            // Central crimson runner carpet
    g.fill(1, 1, 29, 13, ';');              // Curfew Command Post (metal)
    g.fill(31, 1, 12, 13, ':');             // Malljestic Impound Vault (tile)
    g.hline(1, 14, 42, '#');                // Security bulkhead separating Museum from Command Post
    g.vline(30, 1, 13, '#');                // Vault wall
    g.put(21, 14, 'j');                     // Curfew Command security door
    g.put(3, 14, 'v');                      // Sneaky maintenance vent behind Exhibit B!
    g.put(30, 7, 'k');                      // Heavy Impound Vault door
    g.fill(20, 31, 4, 1, 'x');              // Exit to Strip
    // Museum Exhibition Hall (y = 15..30)
    g.stamp(2, 16, `
..............K..K........K..K..........
...I........L..............L........I...
....e..............................g....
............=..............=............
..1................m.................2..
............=..............=............
...I........I..............I........I...
........................................
....a..............................f....
............=..............=............
...I........P..............P........I...
............L..............L............
P.............n..........n.............P`);
    // North Curfew Command Post (x=1..29, y=1..13)
    g.stamp(2, 2, `
..N.N...........c...........
............................
..D..q..........w...........
..h.........................
............................
......R.R...........R.R.....
............................
..K...............n.........
............................`);
    // East Impound Vault (x=31..42, y=1..13)
    g.stamp(32, 2, `
M...M...M.
..........
K.......K.
..........
....t.....
..........
K.......K.
..........
M...M...M.`);

    defMap('vegas_pyramid', {
      name: 'PYRAMID OF PRETEND', title: 'PYRAMID OF PRETEND', sub: 'MUSEUM OF STAGE MAGIC · CURFEW COMMAND',
      hub: 'vegas', music: 'fatco',
      f: ['marble', 'carpet', 'tile', 'metal', 'concrete'],
      w: ['gold', 'dark', 'neon'],
      amb: .42, shadow: '#100c20', mem: '#1a1230',
      grid: g.str(),
      key: {
        x: exitTo('vegas_strip', 'pyramid_out', { label: 'THE STRIP' }),
        a: reader('lv_ex_debierre', { p: 'frozen', label: 'EXHIBIT A: DEBIERRE\'S ESCAPE CABINET' }),
        e: reader('lv_ex_ventril', { p: 'sign', label: 'EXHIBIT B: THE EXPELLED VENTRILOQUIST' }),
        f: reader('lv_ex_proto', { p: 'computer', label: 'EXHIBIT C: 1978 PROTOTYPE (FACE-00)' }),
        g: reader('lv_ex_bouquets', { p: 'shrine', label: 'EXHIBIT D: FIVE IDENTICAL BOUQUETS' }),
        m: npc('mj', { route: 'r1', team: 'mj' }),
        n: npc('mj', { dir: 1, look: .8, team: 'mj' }),
        w: npc('miws', { team: 'miws', dir: 1, look: .8 }),
        j: door({ id: 'pyrsec', lock: 1, str: .6, name: 'CURFEW COMMAND DOOR', metal: 1 }),
        k: door({ id: 'pyrvault', lock: 1, str: .8, name: 'MALLJESTIC IMPOUND VAULT', metal: 1 }),
        q: reader('lv_rickynote', { p: 'cone', label: 'CURFEW SHIFT SHEET' }),
        t: pr('mcrate', { label: 'CONFISCATED PROP PILLS CRATE', items: [['pills', 3], ['medkit', 2], ['credits', 200]] }),
        c: Object.assign(seccomp([['curfew', 'house', {
          mail: ['lv_pyr_m1', 'lv_pyr_m2'],
          special: [
            ['STRIP MILBOT: EMERGENCY SHUTDOWN', () => {
              if (F.vegasBotOff) return 'Strip Mall Walker is already offline.';
              F.vegasBotOff = 1; giveSP(300, 'hacking');
              chatSay('MILBOT SHUT DOWN!!', 1);
              setTimeout(() => infolink('YOKO', 'Nice work, Carl. The Mall Walker patrolling the Strip just powered down into sleep mode. The boulevard is a lot safer now.'), 350);
              return 'OVERRIDE SENT: Strip Mall Walker powered down.';
            }],
            ['SPOOKY SANDS FRONT DOOR: ADD VIP GUEST', () => {
              if (F.stripFront) return 'Denton, Carl is already on the Spooky Sands VIP list.';
              F.stripFront = 1; giveSP(150, 'hacking');
              addNote('Curfew Override: Carl added to Spooky Sands VIP guest list.');
              return 'ADDED: "Denton, Carl (Human, Verified)" to Spooky Sands VIP list.';
            }],
            ['IMPOUND VAULT DOOR: UNLOCK', () => {
              const d = doorById('pyrvault');
              if (d) { d.unlocked = 1; openDoor(P.map, d, P); return 'Impound vault unlocked.'; }
              return 'Vault door not found.';
            }],
            ['CAMERAS & LASERS: DISABLE', () => {
              for (const e of P.map.ents) if (e.k === 'cam' || e.k === 'laser') e.off = 1;
              return 'Pyramid cameras and laser tripwire disabled.';
            }],
          ],
        }]], { c: { hackStr: .6, team: 'mj' } }), { label: 'CURFEW COMMAND TERMINAL' }),
      },
      routes: { r1: '1,2' },
      ents: [
        spawnPt('front', -Math.PI / 2, { x: 21, y: 29 }),
        cam(Math.PI / 2, { x: 21.5, y: 1.4, team: 'mj' }),
        { k: 'laser', x: 19, y: 15.4, x2: 24, y2: 15.4, str: .5, team: 'mj' },
        item('upg', 1, { x: 36.5, y: 4.5 }),
        item('camo', 1, { x: 38.5, y: 4.5 }),
        item('w_shotgun', 1, { x: 34.5, y: 8.5 }),
        item('a_sabot', 2, { x: 36.5, y: 8.5 }),
        item('a_3006', 2, { x: 38.5, y: 8.5 }),
        item('multitool', 2, { x: 34.5, y: 4.5 }),
        light(8, .75, { x: 21, y: 24 }), light(7, .65, { x: 8, y: 21 }),
        light(7, .65, { x: 35, y: 21 }), light(8, .65, { x: 15, y: 7 }),
        light(7, .70, { x: 36, y: 7 }),
      ],
    });
  }
}
