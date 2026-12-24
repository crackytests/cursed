'use strict';
// ================= GATEBOX: LIFE IN THE UNDERCITY — 68k-X UI RENDERER & SCREENS =================

function drawTopBar(W) {
  const p = W.player;
  const loc = LOC_MAP[p.loc];
  const h = HOUSING_MAP[p.home];
  const rentIn = 7 - ((W.day - 1) % 7);

  rectF(0, 0, W_W(), 42, C.ink);
  rectF(0, 40, W_W(), 1, C.fr2);
  rectF(0, 41, W_W(), 1, C.blk);

  // Row 1: Date, Location, Finances, Vitals
  text(dateLabel(W), 10, 4, C.amb, C.blk);
  const locX = 188;
  text(loc.short, locX, 4, C.bone, C.blk);
  const ownFac = FACTIONS[W.district.locState[p.loc].owner];
  if (ownFac) text(`[${ownFac.short}]`, locX + tw(loc.short) + 6, 4, hx(ownFac.col), C.blk);

  text(`CR:${p.credits}`, 392, 4, C.hi, C.blk);
  text(`DEBT:${p.debt}`, 476, 4, p.debt > 150 ? C.red : C.dim, C.blk);
  text(`HP:${p.hp}`, 566, 4, p.hp < 35 ? C.red : C.grn, C.blk);
  text(`STR:${p.stress}%`, 626, 4, p.stress >= 75 ? C.red : p.stress >= 50 ? C.amb : C.cyn, C.blk);
  text(`HT:${p.heat}`, 710, 4, p.heat >= 45 ? C.red : C.dim, C.blk);

  // Row 2: Player Career, Crew, Alerts
  text(truncText(`${p.name} • ${p.careerTitle.toUpperCase()}`, 246), 10, 22, C.bone, C.blk);
  const crewStr = p.crew.length ? `CREW: ${p.crew.map(id => W.npcs[id] ? W.npcs[id].short : id).join(', ')}` : 'CREW: SOLO';
  text(truncText(crewStr, 150), 262, 22, p.crew.length ? C.cyn : C.dim, C.blk);
  const au = p.auth === undefined ? 100 : p.auth;
  text(`AUTH:${au}`, 420, 22, au >= 70 ? C.dim : au >= 40 ? C.amb : C.red, C.blk);
  const shut = GBD.shopState(W, p.loc);
  if (shut) {
    text(shut, 510, 22, (frame >> 4) & 1 ? C.red : C.org, C.blk);
  } else if (W.district.lockdownDays > 0 && !GBW.inC2(W)) {
    text(`LOCKDOWN ${W.district.lockdownDays}d`, 510, 22, C.red, C.blk);
  } else if (p.jailedDays > 0) {
    text(`HOLDING ${p.jailedDays}d`, 510, 22, C.mag, C.blk);
  } else if (GBW.inC2(W)) {
    text(`MENU:${p.menu}`, 510, 22, p.menu >= 70 ? C.grn : p.menu >= 30 ? C.amb : C.red, C.blk);
  } else {
    text(`HOME: ${h.short || 'CAPSULE'}`, 504, 22, C.dim, C.blk);
  }
  text(`RENT:${h.rent} (${rentIn}d)`, 644, 22, rentIn <= 1 ? C.amb : C.dim, C.blk);
}

function W_W() { return 768; }

function shortTag(tag) {
  return {
    STRANGER: 'NEW', ACQUAINTANCE: 'KNOWN', FRIEND: 'FRIEND', PARTNER: 'PARTNR',
    ALLY: 'ALLY', LOVER: 'LOVER', RIVAL: 'RIVAL', ENEMY: 'ENEMY',
    DEBTOR: 'DEBTOR', INTIMIDATED: 'SCARED', BOSS: 'BOSS',
  }[tag] || String(tag || '').slice(0, 6);
}

// ---- 1. Boot & Title Screens ----
function drawBoot(UI) {
  cls(C.blk);
  const a = Math.min(1, UI.bootT / 20);
  panel(144, 140, 480, 220, C.ink, C.amb);
  bigText('PRETEND CO.', 242, 166, C.amb, 2, C.blk);
  ctext('68k-X HI-RES SYSTEM // 768x512 16-COLOR DITHER', 214, C.bone, C.blk);
  ctext('YM2151 2-OP FM AUDIO + LIVING DISTRICT SIM', 238, C.cyn, C.blk);
  ctext('GATEBOX: LIFE IN THE UNDERCITY (1994)', 274, C.hi, C.blk);
  if ((frame >> 4) & 1) ctext('[ CLICK OR PRESS ANY KEY TO BOOT ]', 320, C.grn, C.blk);
  addHot(0, 0, 768, 512, () => UI.enterTitle());
}

function drawTitle(UI) {
  drawBG('bg_title', frame);
  // Subtle left-side halftone backing so typography shines while megacity spire dominates the right
  dither(0, 0, 320, 482, C.ink, 0.56);
  dither(0, 474, 768, 38, C.blk, 0.85);

  bigText('GATEBOX', 28, 22, C.amb, 3, C.blk);
  rectF(28, 76, 266, 2, C.org);
  text('LIFE IN THE UNDERCITY', 30, 84, C.bone, C.blk);
  text('DISTRICT 09 // MEGA CITY ONE · 2039', 30, 106, C.cyn, C.blk);
  text(`LIVING SANDBOX RPG · ${CITIZENS.length} CITIZENS`, 30, 126, C.dim, C.blk);

  panel(28, 164, 246, 232, C.pnl, C.fr2);
  const hasAuto = !!fetchStore(SAVE_AUTO_KEY);
  const meta = loadMeta();
  btn(44, 182, 214, 38, 'NEW LIFE', () => UI.openCreate(), { col: C.hi });
  btn(44, 228, 214, 38, 'CONTINUE', () => UI.loadAuto(), { dis: !hasAuto });
  btn(44, 274, 214, 38, `CHRONICLES (${ENDINGS.filter(e => meta.endings.includes(e.id)).length}/${ENDINGS.length})`, () => UI.setMode('chronicle'));
  btn(44, 320, 214, 38, 'HOW TO PLAY', () => { UI.helpPage = 0; UI.setMode('help'); });
  text(`RUNS: ${meta.runs || 0}   STORIES SEEN: ${(meta.lives || []).length}/${CITIZENS.length}`, 46, 368, C.dim, C.blk);

  ctext('(C) 1994 PRETEND CO. FOR 68k-X   |   MOUSE + KEYS   |   F: FULLSCREEN', 486, C.dim, C.blk);
}

// ---- 2. How to Play & Chronicles ----
function drawHelp(UI) {
  drawBG('bg_mall', frame);
  dither(0, 0, 768, 512, C.ink, 0.78);
  panel(54, 38, 660, 428, C.pnl, C.amb);
  const pages = [
    {
      title: 'HOW TO PLAY — A LIVING UNDERCITY',
      lines: [
        'Welcome to District 09 ("The Sump"), beneath GateBox Mega City One (2039).',
        '',
        `You're one person among ${CITIZENS.length} citizens who live here whether you show up or not.`,
        'Everybody has a job, a wallet, debts, a schedule, something they want, and an',
        'opinion of you and of everybody else.',
        '',
        '• FREE ROAM: Travel 8 districts, from the Sub-Conduit Vault up to Spire Gate,',
        '  talk/gossip/gift/bribe/extort/recruit/romance residents, work shifts, or take',
        '  dynamic contracts tied to who is actually broke, wanted, or ambitious.',
        '• Riots, sweeps, pleas and fights come out of what people actually do all day.',
        '  Nothing is on rails. Mostly. Everybody has a story if you stick around.',
      ],
    },
    {
      title: 'HOW TO PLAY — WEEKLY PLANNER & SURVIVAL',
      lines: [
        '• WEEK PLANNER (Princess Maker 2 Style): Open SCHEDULE to slot 7 days of Jobs,',
        '  Training, Smuggling, or Rest, then hit EXECUTE to live it day by day.',
        '  The planner automatically pauses if an emergent story scene erupts.',
        '',
        '• MONEY & RENT: Rent hits every 7 days. Miss rent and Debt grows with interest.',
        '  Move up: Pipe Capsule -> Mall Loft -> Iron Safehouse -> Spire Glass Suite.',
        '• STRESS & HEAT: Hit 100% Stress and you collapse into Dr. Marrow\'s clinic.',
        '  High Street Heat triggers Compliance Sweeps from Officer Gant & Linda-09!',
        '• TACTICAL SKIRMISH: Recruit up to 2 loyal citizens into your Crew to fight',
        '  beside you — or use PARLEY mid-fight to de-escalate without bloodshed!',
      ],
    },
    {
      title: 'HOW TO PLAY — PEOPLE, MERCY & THE SHOW',
      lines: [
        '• STORIES: When somebody has something to tell you, they get a ! mark. Be',
        '  where they are, and it happens. Every citizen\'s story has an end.',
        '• SCENES: Sometimes you walk in on two people. What you do there sticks.',
        '• FACE AT 1AM: Once a week Face goes over the news, argues with somebody, and',
        '  asks you something. You can answer. Sometimes there\'s a job in it.',
        '• MERCY-09: Your capsule comes with a care unit. She\'ll decide things for you.',
        '  It\'s easier. Every time she does, AUTHORSHIP drops and she hides more of',
        '  your options. PUSH BACK to see them. Whether that matters is up to you.',
        '• JOBS: When you turn in a contract, pick how: scout, pay, cover, or sell out.',
        '• WANTED at 70 Heat: corp-run places won\'t serve or hire you. BARRED: the',
        '  same, anywhere whose owner has you at -30 rep or worse.',
      ],
    },
    {
      title: 'HOW TO PLAY — EVERY YEAR, AND THE ROAD',
      lines: [
        '• OMENS: Each year rolls two, like RATION FAMINE or OPEN ROAD. They change',
        '  prices, pay, and what tends to happen. See DISTRICT -> THIS YEAR.',
        '• THE OTHER HUSTLER: Somebody new works the Fixer Board every year and takes',
        '  jobs before you do. Take them back, beat them outside, or split the board.',
        '• FRONTS: A sweep, a strike, a quota drive gets called a week ahead. People',
        '  pick sides by who they love. You can pick one, or stay home.',
        '• INTERSTATE 80: Kiki\'s van leaves from the Sluice for City Two, a food city',
        '  where your MENU standing decides dinner. You can move there for good.',
        '• EVERYBODY LIVES HERE: See somebody\'s story through, and a new game can be',
        '  their life: their home, their people, their goal, and one thing only they do.',
      ],
    },
    {
      title: 'HOW TO PLAY — MONEY, AND RERUN',
      lines: [
        '• SPEND IT: The Market has a SPEND IT tab. Pay for pumps, a press or a night',
        '  school and the whole district changes for good. Buy things for your place.',
        '  Throw a dinner. Lose a hundred at cards.',
        '• GIGS: Some jobs on the Board turn into something once you get there.',
        '• RERUN: Somebody else\'s good day, in a gold vial. It kills stress and makes',
        '  you sharper today. It builds a HABIT: it works less, then you need it.',
        '  Quit cold (it hurts for a while) or pay for three days on Marrow\'s cot.',
        '• It spreads. Neighbors can get hooked. You can help them, or sell to them.',
        '  It comes from somewhere. You could go and find out where.',
        '• PRACTICE: Reputation from plain shifts slows at 40, and stats slow at 45.',
        '  Board jobs hold up till 50. Stories and scenes always count in full.',
      ],
    },
    {
      title: 'HOW TO PLAY — PATHS & ENDINGS',
      lines: [
        'Live any life you want — and double-cross anyone along the way:',
        '  1. CRIMINAL (Rust-Claw / Baja): Smuggle gorditas, extort, rule the Sluice.',
        '  2. EMPLOYEE / GUILD: Work shifts, defend neighbors, own a Mall storefront.',
        '  3. REVOLUTIONARY: Print flyers, spark riots, wake the Middle Layer sleepers.',
        '  4. CORPORATE EXECUTIVE: Keep Compliance spotless, climb into Linda\'s Spire.',
        '  5. CONDUIT MYSTIC: Master occult math with Spooky Ghost & Original Face.',
        '  6. THE ROAD: Ride shotgun with Kiki, or move up the interstate for good.',
        '',
        'Endings are jobs you pull off. DISTRICT shows what each one needs. Then it\'s',
        'three setups and one big night. Or live to New Year, 2040, and keep going.',
        'Keys: 1-0 bottom bar & choices · 1-6 in fights · P push back · M ask Mercy',
        '      ESC back · F fullscreen.',
      ],
    },
  ];
  const pg = pages[UI.helpPage % pages.length];
  text(pg.title, 76, 58, C.hi, C.blk);
  const pn = `${(UI.helpPage % pages.length) + 1}/${pages.length}`;
  text(pn, 694 - tw(pn), 58, C.dim, C.blk);
  rectF(74, 80, 620, 2, C.fr);
  pg.lines.forEach((ln, i) => text(ln, 76, 96 + i * 24, ln.startsWith('•') || ln.startsWith('  ') ? C.bone : C.cyn, C.blk));

  btn(76, 416, 130, 32, '< PREV', () => { UI.helpPage = (UI.helpPage + pages.length - 1) % pages.length; });
  btn(216, 416, 130, 32, 'NEXT >', () => { UI.helpPage = (UI.helpPage + 1) % pages.length; });
  btn(560, 416, 134, 32, 'BACK', () => UI.setMode(UI.W ? 'hub' : 'title'), { col: C.amb });
}

function drawChronicle(UI) {
  drawBG('bg_vault', frame);
  dither(0, 0, 768, 512, C.ink, 0.78);
  panel(28, 28, 712, 456, C.pnl, C.amb);
  const meta = loadMeta();
  text('DISTRICT 09 CHRONICLES — UNLOCKED LIFE ENDINGS', 48, 44, C.hi, C.blk);
  text(`${ENDINGS.filter(e => meta.endings.includes(e.id)).length} / ${ENDINGS.length} SEALED`, 608, 44, C.cyn, C.blk);
  rectF(46, 66, 676, 2, C.fr);

  ENDINGS.forEach((e, i) => {
    const col = i % 2, row = (i / 2) | 0;
    const x = 46 + col * 342, y = 74 + row * 72;
    const got = meta.endings.includes(e.id);
    panel(x, y, 332, 68, got ? C.pnl2 : C.ink, got ? hx(e.col) : C.gry);
    text(truncText(got ? `★ ${e.title}` : `• ${e.title}`, 312), x + 10, y + 2, got ? hx(e.col) : C.dim, C.blk);
    drawWrapped(got ? e.summary : `Path: ${e.reqText}`, x + 10, y + 18, 312, 3, got ? C.bone : C.gry, C.blk, 15);
  });

  const lives = meta.lives || [];
  text(truncText(`STORIES SEEN THROUGH: ${lives.length}/${CITIZENS.length}${lives.length ? '  ·  ' + lives.map(id => CITIZEN_MAP[id] ? CITIZEN_MAP[id].short : id).join(', ') : ''}`, 500), 46, 444, C.cyn, C.blk);
  const lived = Object.keys(LIVES).filter(id => meta.endings.includes('life_' + id));
  text(`LIVES LIVED: ${lived.length}/${Object.keys(LIVES).length}`, 398, 368, C.hi, C.blk);
  drawWrapped(lived.length ? lived.map(id => CITIZEN_MAP[id].short).join(', ') : 'Finish somebody\'s story, then live it.', 398, 388, 320, 2, lived.length ? C.bone : C.gry, C.blk, 18);
  btn(580, 438, 142, 30, 'RETURN', () => UI.setMode(UI.W ? 'hub' : 'title'), { col: C.amb });
}

// ---- 3. Character Creation (Lunatic Dawn II Style) ----
function drawCreate(UI) {
  drawBG('bg_tenement', frame);
  dither(0, 0, 768, 512, C.ink, 0.70);

  panel(16, 14, 736, 36, C.pnl, C.amb);
  text('NEW INHABITANT REGISTRATION — DISTRICT 09 UNDERCITY', 28, 24, C.hi, C.blk);
  text('CHOOSE ORIGIN, PORTRAIT & NAME', 492, 24, C.cyn, C.blk);

  // Left: 5 Origins
  panel(16, 58, 256, 382, C.pnl, C.fr2);
  text('BACKGROUND ORIGIN', 30, 68, C.amb, C.blk);
  ORIGINS.forEach((o, i) => {
    const sel = UI.createOrigin === o.id;
    const y = 94 + i * 66;
    btn(26, y, 236, 58, '', () => { UI.createOrigin = o.id; UI.createPortrait = o.portrait; }, { sel });
    text(o.name, 36, y + 8, sel ? C.hi : C.bone, C.blk);
    text(`${o.tag}  CR:${o.credits}  DEBT:${o.debt}`, 36, y + 30, sel ? C.cyn : C.dim, C.blk);
  });

  // Center: Portrait + Name
  panel(282, 58, 214, 382, C.pnl, C.fr2);
  text('APPEARANCE & NAME', 298, 68, C.amb, C.blk);
  rectF(304, 92, 170, 214, C.ink);
  frameR(304, 92, 170, 214, C.fr2);
  drawPortrait(UI.createPortrait, 305, 93);
  btn(296, 314, 90, 26, 'DRIFTER', () => { UI.createPortrait = 'player_drifter'; }, { sel: UI.createPortrait === 'player_drifter' });
  btn(392, 314, 90, 26, 'TECH', () => { UI.createPortrait = 'player_tech'; }, { sel: UI.createPortrait === 'player_tech' });

  text('NAME (TYPE OR CLICK):', 296, 348, C.dim, C.blk);
  rectF(296, 368, 186, 26, C.ink);
  frameR(296, 368, 186, 26, C.amb);
  text(UI.createName + (((frame >> 4) & 1) ? '_' : ''), 304, 373, C.hi, C.blk);
  const presets = ['KAI', 'REINA', 'SHIN', 'MIRA'];
  presets.forEach((nm, i) => {
    btn(296 + i * 47, 400, 44, 24, nm, () => { UI.createName = nm; });
  });

  // Right: Origin Details & Stats
  const orig = ORIGINS.find(o => o.id === UI.createOrigin) || ORIGINS[0];
  panel(506, 58, 246, 382, C.pnl, C.fr2);
  text(orig.name.toUpperCase(), 518, 68, C.hi, C.blk);
  drawWrapped(orig.desc, 518, 92, 222, 4, C.bone, C.blk, 18);

  const statList = [
    ['GRIT', orig.stats.grit, C.red],
    ['CHROME', orig.stats.chrome, C.cyn],
    ['WIT', orig.stats.wit, C.blu],
    ['CHARM', orig.stats.charm, C.mag],
    ['NERVE', orig.stats.nerve, C.amb],
    ['SIN', orig.stats.sin, C.pur],
  ];
  statList.forEach(([lbl, val, col], i) => {
    const sy = 176 + i * 24;
    text(lbl, 518, sy, C.dim, C.blk);
    bar(586, sy + 4, 114, 10, val / 60, col);
    text(String(val), 708, sy, C.bone, C.blk);
  });

  text(`COMPLIANCE: ${orig.compliance}   HEAT: ${orig.heat}`, 518, 330, C.cyn, C.blk);
  text('STARTING GEAR:', 518, 356, C.amb, C.blk);
  text(orig.items.map(id => ITEM_MAP[id].short).join(', '), 518, 376, C.bone, C.blk);
  text('ACQUAINTANCES:', 518, 400, C.amb, C.blk);
  text(Object.keys(orig.knows).map(id => CITIZEN_MAP[id].short).join(', '), 518, 418, C.grn, C.blk);

  btn(16, 452, 130, 42, 'BACK', () => UI.setMode('title'));
  btn(158, 452, 302, 42, `LIVE AS SOMEBODY (${GBL.unlocked(loadMeta()).size}/${Object.keys(LIVES).length})`, () => UI.openLives(), { col: C.cyn });
  btn(472, 452, 280, 42, '► BEGIN LIFE IN DISTRICT 09', () => UI.startNewGame(), { col: C.hi, br: C.amb });
}

// ---- 3b. Everybody Lives Here: pick a citizen you've seen through ----
function drawLives(UI) {
  drawBG('bg_mall', frame);
  dither(0, 0, 768, 512, C.ink, 0.72);
  const open = GBL.unlocked(loadMeta());
  panel(16, 14, 736, 36, C.pnl, C.amb);
  text('EVERYBODY LIVES HERE — CHOOSE A LIFE', 28, 24, C.hi, C.blk);
  const cnt = `UNLOCKED ${open.size}/${CITIZENS.length}`;
  text(cnt, 740 - tw(cnt), 24, C.cyn, C.blk);

  panel(16, 58, 380, 382, C.pnl, C.fr2);
  CITIZENS.forEach((c, i) => {
    const x = 26 + (i % 5) * 73, y = 66 + ((i / 5) | 0) * 74, got = open.has(c.id), sel = UI.lifeSel === c.id;
    rectF(x, y, 60, 70, sel ? C.pnl3 : C.ink);
    frameR(x, y, 60, 70, sel ? C.hi : got ? hx(c.col) : C.gry);
    drawPortrait(c.portrait, x + 4, y + 3, { small: true, shade: !got });
    addHot(x, y, 60, 70, () => { UI.lifeSel = c.id; gbsfx('tick'); });
  });

  const c = CITIZEN_MAP[UI.lifeSel] || CITIZENS[0], L = LIVES[c.id], got = open.has(c.id);
  panel(404, 58, 348, 382, C.pnl, got ? hx(c.col) : C.fr2);
  text(truncText(got ? c.name : `${c.short}  (LOCKED)`, 324), 416, 68, got ? hx(c.col) : C.dim, C.blk);
  text(truncText(L.title || c.role, 324), 416, 88, C.bone, C.blk);
  text(truncText(`${FACTIONS[c.faction].name} · HOME: ${LOC_MAP[c.home].short}`, 324), 416, 106, hx(FACTIONS[c.faction].col), C.blk);
  rectF(414, 128, 328, 1, C.fr);
  text(`AMBITION: ${c.ambition.title.toUpperCase()}`, 416, 136, C.amb, C.blk);
  drawWrapped(c.ambition.desc, 416, 156, 324, 4, C.bone, C.blk, 18);
  text(truncText(`EACH DAY: ${L.cmd} AT ${LOC_MAP[L.at].short}`, 324), 416, 236, C.hi, C.blk);
  text(`CR:${L.credits || c.credits}  DEBT:${c.debt}`, 416, 258, C.cyn, C.blk);
  [['GRIT', 'grit'], ['CHROME', 'chrome'], ['WIT', 'wit'], ['CHARM', 'charm'], ['NERVE', 'nerve'], ['SIN', 'sin']].forEach(([lbl, k], i) => {
    const sx = 416 + (i % 2) * 164, sy = 282 + ((i / 2) | 0) * 22;
    text(lbl, sx, sy, C.dim, C.blk);
    bar(sx + 64, sy + 4, 60, 8, c.stats[k] / 64, C.amb);
    text(String(c.stats[k]), sx + 130, sy, C.bone, C.blk);
  });
  const how = got ? 'You know their story. Now live it.' : `See ${c.short}'s story through (${ARCS[c.id] ? ARCS[c.id].title : 'their story'}) in any life to live this one.`;
  drawWrapped(how, 416, 356, 324, 4, got ? C.grn : C.gry, C.blk, 18);

  btn(16, 452, 130, 42, 'BACK', () => UI.setMode('create'));
  btn(472, 452, 280, 42, got ? `► LIVE AS ${c.short.toUpperCase()}` : 'LOCKED', () => UI.startLife(c.id), { col: C.hi, br: C.amb, dis: !got });
}

// ---- 4. Main Undercity Hub ----
function drawHub(UI) {
  const W = UI.W;
  const p = W.player;
  const loc = LOC_MAP[p.loc];
  const s = effStats(W);
  drawBG(p.loc === GBD.homeLoc(W) ? GBD.homeBg(W) : loc.bg, frame);
  drawTopBar(W);

  // Center subtle location header floating cleanly over the open art window
  ditherPanel(250, 50, 258, 46, C.ink, 0.72, C.fr2);
  ctext(loc.name.toUpperCase(), 56, C.hi, C.blk, 379);
  const tense = W.district.locState[p.loc].tension;
  ctext(`SEC:${loc.sec}  UNREST:${W.district.unrest}%  TENSION:${tense}`, 74, C.dim, C.blk, 379);

  // Left Panel: Player Vitals, Quick Local Actions & Wire
  ditherPanel(10, 50, 232, 344, C.ink, 0.80, C.fr2);
  rectF(18, 58, 54, 66, C.pnl2);
  frameR(18, 58, 54, 66, C.amb);
  drawPortrait(p.portrait, 19, 59, { small: true });
  text(p.name, 78, 60, C.hi, C.blk);
  text(truncText(p.careerTitle, 154), 78, 78, C.cyn, C.blk);
  text(`COMP: ${p.compliance}`, 78, 96, p.compliance >= 60 ? C.grn : C.dim, C.blk);
  if (p.rr.habit) text(`RERUN ${p.rr.habit}`, 154, 96, p.rr.habit >= 60 ? C.red : C.amb, C.blk);
  const lov = p.lover && W.npcs[p.lover];
  text(lov ? `♥ ${lov.short}` : `CONTRACTS: ${p.completedContracts}`, 78, 112, lov ? C.mag : C.dim, C.blk);

  // Compact 2-column 6-stat grid
  const stPairs = [
    ['GRT', s.grit, C.red], ['CHM', s.charm, C.mag],
    ['CHR', s.chrome, C.cyn], ['NRV', s.nerve, C.amb],
    ['WIT', s.wit, C.blu], ['SIN', s.sin, C.pur],
  ];
  stPairs.forEach(([k, v, col], i) => {
    const cx = 20 + (i % 2) * 108, cy = 134 + ((i / 2) | 0) * 18;
    text(`${k}:${String(v).padStart(2, ' ')}`, cx, cy, col, C.blk);
    bar(cx + 58, cy + 4, 40, 8, v / 80, col);
  });

  rectF(18, 192, 216, 1, C.fr);
  text('LOCAL ACTIONS', 20, 198, C.amb, C.blk);
  // A life's own thing goes first; then the road, the wait, and whatever jobs still fit (4 rows).
  const role = GBL.canRole(W), roads = GBW.roads(W).slice(0, 2);
  const r0 = role ? 1 : 0;
  if (role) btn(20, 218, 212, 24, `★ ${GBL.life(W).cmd}`, () => UI.doRole(), {
    align: 'left', col: C.hi, dis: !role.ok, badge: `${p.lifeProg}%`, badgeCol: C.grn });
  const localActs = [...loc.jobs, ...loc.studies, ...loc.rests].slice(0, Math.max(0, 3 - r0 - roads.length));
  localActs.forEach((aid, j) => {
    const a = ACT_MAP[aid], i = j + r0;
    const chk = canDoActivity(W, aid);
    btn(20, 218 + i * 28, 212, 24, a.short, () => UI.doActivity(aid, true), {
      align: 'left', dis: !chk.ok,
      badge: a.pay >= 0 ? `+${a.pay}Cr` : `${a.pay}Cr`,
      badgeCol: a.pay >= 0 ? C.hi : C.dim,
    });
  });
  btn(20, 218 + (r0 + localActs.length) * 28, 212, 24, p.jailedDays > 0 ? 'SERVE HOLDING DAY' : 'WAIT / PASS SLOT', () => UI.passSlot(), {
    align: 'left', col: C.cyn,
  });
  roads.forEach((r, i) => {
    btn(20, 218 + (r0 + localActs.length + 1 + i) * 28, 212, 24, r.label + ' ►', () => UI.takeRoad(r.kind), {
      align: 'left', col: C.org, dis: !GBW.canTrip(W, r.kind).ok,
      badge: r.kind !== 'kfc' && GBW.fare(W) ? `${GBW.fare(W)}Cr` : null, badgeCol: C.dim,
    });
  });

  // Mini Wire feed at bottom of left panel
  rectF(18, 334, 216, 1, C.fr);
  text(GBW.inC2(W) ? 'THE WIRE: ►' : 'UNDERCITY WIRE: ►', 20, 338, hit(14, 334, 224, 58) ? C.hi : C.amb, C.blk);
  const latest = W.wire[0];
  if (latest) drawWrapped(latest.text, 20, 355, 212, 2, C.dim, C.blk, 16);
  addHot(14, 334, 224, 58, () => { UI.citTab = 'wire'; UI.setMode('citizens'); });

  // This year's other hustler, if they're standing at the Board here
  const rv = W.rival;
  if (rv && !rv.gone && rv.loc === p.loc && rv.lastMet !== W.day && !GBW.inC2(W)) {
    btn(256, 318, 246, 30, `${RIVALS[rv.id].short.toUpperCase()} IS AT THE BOARD ►`, () => UI.meetRival(), { col: hx(RIVALS[rv.id].col) });
  }

  // The big thing you're working on, when you're standing where it happens
  const pi = GBM.stepInfo(W);
  if (pi && pi.ready) btn(256, 280, 246, 30, `★ ${pi.go}`, () => UI.doPlanStep(), { col: C.hi, br: C.mag, hbr: C.hi });

  // Active contract quick-turn-in badge in center-bottom if ready at THIS location!
  const readyC = p.activeContracts.find(c => (c.targetId ? W.npcs[c.targetId].loc : c.loc) === p.loc);
  if (readyC) {
    btn(256, 356, 246, 34, `★ COMPLETE: ${truncText(readyC.title, 150)}`, () => UI.pickApproach(readyC.id), {
      col: C.hi, br: C.grn, hbr: C.hi,
    });
  }

  // Right Panel: Who Is Here Right Now (Gunparade March Live Presence!)
  const here = citizensAt(W, p.loc);
  ditherPanel(516, 50, 242, 344, C.ink, 0.80, C.fr2);
  text(`PRESENT HERE (${here.length})`, 526, 58, C.amb, C.blk);
  if (here.length > 5) {
    btn(688, 55, 28, 20, '<', () => { UI.herePage = Math.max(0, UI.herePage - 1); });
    btn(720, 55, 28, 20, '>', () => { UI.herePage = Math.min(Math.floor((here.length - 1) / 5), UI.herePage + 1); });
  }
  const startIdx = (UI.herePage || 0) * 5;
  const pageList = here.slice(startIdx, startIdx + 5);
  if (!pageList.length) {
    drawWrapped(GBW.inC2(W) ? 'Nobody you know is here right now. Try the Plaza, or wait a time slot.' : 'No residents are hanging around right now. Travel to the Buried Mall or wait a time slot.', 528, 108, 216, 4, C.dim, C.blk, 20);
  } else {
    pageList.forEach((n, i) => {
      const cy = 82 + i * 60;
      const isCrew = p.crew.includes(n.id);
      const isLov = p.lover === n.id;
      const on = hit(524, cy, 226, 56);
      rectF(524, cy, 226, 56, on ? C.pnl3 : C.pnl);
      frameR(524, cy, 226, 56, on ? C.amb : isLov ? C.mag : isCrew ? C.cyn : C.fr);
      rectF(528, cy + 4, 42, 48, C.ink);
      drawPortrait(n.portrait, 523, cy + 2, { small: true, clip: { x: 528, y: cy + 4, w: 42, h: 48 } });
      const story = GBD.arcReady(W, n.id);
      text(truncText(n.short + (isLov ? ' ♥' : isCrew ? ' ★' : ''), 102), 576, cy + 4, hx(n.col), C.blk);

      const rCol = n.pRel.aff >= 40 ? C.grn : n.pRel.aff <= -25 ? C.red : C.dim;
      const stag = shortTag(n.pRel.tag);
      text(stag, 744 - tw(stag), cy + 4, rCol, C.blk);
      if (story) text('!', 744 - tw(stag) - 14, cy + 4, (frame >> 4) & 1 ? C.grn : C.hi, C.blk);
      text(truncText(n.activity, 168), 576, cy + 22, C.bone, C.blk);
      text(`CR:${n.credits}  ${FACTIONS[n.faction].short}`, 576, cy + 38, C.dim, C.blk);
      addHot(524, cy, 226, 56, () => UI.openNPC(n.id));
    });
  }

  // Bottom Command Dock
  panel(10, 400, 748, 104, C.pnl, C.fr2);
  drawWrapped(UI.toast || loc.desc, 22, 404, 728, 2, UI.toastCol || C.bone, C.blk, 15);
  rectF(18, 436, 732, 1, C.fr);

  const nav = [
    ['[1] TRAVEL',       () => UI.setMode('map'),      C.cyn],
    ['[2] PLANNER',      () => UI.setMode('schedule'), C.hi],
    ['[3] WORK',         () => UI.setMode('work'),     C.amb],
    ['[4] CONTRACTS',    () => UI.setMode('contracts'),C.grn],
    ['[5] MARKET',       () => UI.setMode('market'),   C.bone],
    [`[6] CITIZENS`,     () => UI.setMode('citizens'), C.mag],
    ['[7] DISTRICT',     () => UI.setMode('district'), C.blu],
    ['[8] SAVE / MENU',  () => UI.setMode('save'),     C.dim],
    ['[9] YOU',          () => UI.setMode('you'),      C.org],
    ['[0] LAST SHOW',    () => UI.replayShow(),        C.grn],
  ];
  nav.forEach(([lbl, fn, col], i) => {
    const bx = 18 + (i % 5) * 147, by = 441 + ((i / 5) | 0) * 31;
    btn(bx, by, 142, 26, lbl, fn, { col, dis: i === 9 && !W.lastShow });
  });
}

// ---- 5. Gunparade March Resident Interaction Screen ----
function drawNPC(UI) {
  const W = UI.W;
  const n = W.npcs[UI.npcId];
  if (!n) { UI.setMode('hub'); return; }
  const def = CITIZEN_MAP[n.id];
  const loc = LOC_MAP[W.player.loc];
  const p = W.player;

  drawBG(loc.bg, frame);
  dither(0, 42, 768, 470, C.ink, 0.42);
  drawTopBar(W);

  // Standing 168x212 Keyed 68k-X Portrait
  ditherPanel(16, 52, 182, 224, C.ink, 0.72, hx(n.col));
  drawPortrait(n.portrait, 23, 58);

  // Right Citizen Living Dossier
  panel(208, 52, 544, 224, C.pnl, C.fr2);
  const age = (CITIZEN_MAP[n.id] || n).age; // data, not the save, so old saves pick up fixes
  text(truncText(age ? `${n.name} (${age})` : n.name, 232), 222, 62, hx(n.col), C.blk);
  const fac = FACTIONS[n.faction];
  const facBadge = `[${fac.name.toUpperCase()}]`;
  text(facBadge, 740 - tw(facBadge), 62, hx(fac.col), C.blk);
  text(truncText(`${n.role}  •  MOOD: ${n.mood}${n.hooked ? '  •  ON RERUN' : ''}`, 518), 222, 82, C.bone, C.blk);
  drawWrapped(def.bio, 222, 102, 516, 2, C.dim, C.blk, 17);

  // Living Economy + Ambition Bar
  text(truncText(`WALLET: ${n.credits} Cr   DEBT: ${n.debt} Cr   SALARY: ${n.salary}   HEAT: ${n.heat}`, 518), 222, 140, C.hi, C.blk);
  text(truncText(`AMBITION: ${def.ambition.title} (${n.ambitionProg}%)`, 334), 222, 160, C.amb, C.blk);
  bar(564, 164, 172, 10, n.ambitionProg / 100, C.amb);

  // Relationship to YOU
  const pr = n.pRel;
  const relLabel = pr.tag === 'ACQUAINTANCE' ? 'ACQUAINT.' : pr.tag;
  text(`RELATION: ${relLabel}`, 222, 184, pr.aff >= 40 ? C.grn : pr.aff <= -25 ? C.red : C.cyn, C.blk);
  text(`AFF:${pr.aff}`, 416, 184, C.mag, C.blk);
  bar(478, 188, 72, 8, (pr.aff + 100) / 200, pr.aff >= 0 ? C.grn : C.red);
  text(`TRS:${pr.trust}`, 560, 184, C.blu, C.blk);
  text(`FEAR:${pr.fear}`, 636, 184, C.pur, C.blk);
  if (pr.owedToPlayer > 0) text(`OWES YOU:${pr.owedToPlayer}`, 222, 204, C.hi, C.blk);
  if (ARCS[n.id]) {
    const done = W.arcsDone.includes(n.id), st = W.arcs[n.id] ? W.arcs[n.id].s : 0;
    const s = done ? `★ ${ARCS[n.id].title}` : `STORY ${st}/${ARCS[n.id].beats.length}`;
    text(truncText(s, 330), 740 - Math.min(330, tw(s)), 204, done ? C.hi : C.dim, C.blk);
  }

  // Top 3 Live NPC-to-NPC Connections (strictly bounded inside x<=742!)
  const rels = npcRelationsFor(W, n.id).slice(0, 3);
  text('SOCIAL WEB:', 222, 226, C.amb, C.blk);
  if (!rels.length) text('Keeps mostly to themselves.', 324, 226, C.dim, C.blk);
  else {
    let rx = 320;
    for (const r of rels) {
      const s = `${r.short}(${shortTag(r.tag).slice(0, 4)} ${r.aff > 0 ? '+' : ''}${r.aff})`;
      if (rx + tw(s) > 742) break;
      text(s, rx, 226, r.aff >= 30 ? C.grn : r.aff <= -25 ? C.red : C.bone, C.blk);
      rx += tw(s) + 10;
    }
  }
  text(truncText(`NOW: ${n.activity}`, 518), 222, 248, C.cyn, C.blk);

  // Dialogue Box (3 clean wrapped lines!)
  panel(16, 280, 736, 86, C.pnl, C.amb);
  text(n.name.toUpperCase(), 30, 285, hx(n.col), C.blk);
  let say = UI.npcMsg || npcGreeting(W, n);
  if (say.startsWith(n.short + ': "')) say = say.slice(n.short.length + 3).replace(/"( \[| \(|$)/, '$1');
  drawWrapped(say, 30, 302, 708, 4, C.bone, C.blk, 16);

  // Bottom Social Action Grid OR Gift Sub-picker
  panel(16, 370, 736, 134, C.pnl, C.fr2);
  if (UI.giftPick) {
    text(`CHOOSE GIFT FOR ${n.short.toUpperCase()} (FAVORITES: ${def.likes.map(id => ITEM_MAP[id].short).join(', ')})`, 30, 376, C.hi, C.blk);
    const giftable = p.inv.filter(x => x.qty > 0 && x.id !== 'rerun');
    if (!giftable.length) {
      text('Your pack is empty! Buy food, tapes, or gear at the Market.', 30, 412, C.dim, C.blk);
    } else {
      giftable.slice(0, 6).forEach((g, i) => {
        const it = ITEM_MAP[g.id];
        const bx = 28 + (i % 3) * 238, by = 400 + ((i / 3) | 0) * 32;
        btn(bx, by, 230, 26, `${it.short} (x${g.qty})`, () => {
          UI.giftPick = false;
          UI.doSocial(n.id, 'gift', g.id);
        }, { col: def.likes.includes(g.id) ? C.hi : C.bone });
      });
    }
    btn(622, 468, 118, 26, 'CANCEL', () => { UI.giftPick = false; });
    return;
  }

  const inCrew = p.crew.includes(n.id);
  const canBorrow = n.credits >= 150 && n.pRel.aff >= 30 && !(n.credits < 110 || n.debt > 40);
  const acts = [
    ['CHAT (+AFF)',       () => UI.doSocial(n.id, 'chat'),    C.grn, false],
    ['GOSSIP / RUMORS',   () => UI.doSocial(n.id, 'gossip'),  C.cyn, false],
    ['GIFT ITEM',         () => { UI.giftPick = true; },      C.hi,  false],
    [canBorrow ? 'BORROW 80 Cr' : 'LEND 60 Cr', () => UI.doSocial(n.id, 'loan'), C.amb, false],
    ['BRIBE (55 Cr)',     () => UI.doSocial(n.id, 'bribe'),   C.bone, p.credits < 55],
    ['EXTORT (GRIT)',     () => UI.doSocial(n.id, 'extort'),  C.red, n.id === 'face'],
    [inCrew ? 'DISMISS CREW' : 'RECRUIT CREW', () => UI.doSocial(n.id, 'recruit'), C.blu, n.id === 'face'],
    [p.lover === n.id ? '♥ PARTNERED' : 'CONFESS / BOND', () => UI.doSocial(n.id, 'romance'), C.mag, n.pRel.aff < 58 && p.lover !== n.id],
  ];
  const verbs = ['chat', 'gossip', 'gift', 'loan', 'bribe', 'extort', 'recruit', 'romance'];
  acts.forEach(([lbl, fn, col, dis], i) => {
    const bx = 26 + (i % 4) * 180, by = 376 + ((i / 4) | 0) * 36;
    btn(bx, by, 174, 30, lbl, fn, { col, dis: dis || !GBD.verbOk(W, n, verbs[i]) });
  });

  // Special row: Active contract turn-in, Bail, Confront, Back
  const matchC = p.activeContracts.find(c => c.targetId === n.id);
  const bail = GBD.hasTitle(W, 'bail') ? 80 : 110;
  if (GBD.arcReady(W, n.id)) {
    btn(26, 456, 210, 34, `! ${n.short.toUpperCase()} WANTS TO TALK`, () => UI.startStory(n.id), { col: C.grn, br: C.hi });
  } else if (matchC) {
    btn(26, 456, 210, 34, `★ DELIVER: ${truncText(matchC.title, 118)}`, () => UI.pickApproach(matchC.id), { col: C.hi, br: C.grn });
  } else if (n.jailedDays > 0) {
    btn(26, 456, 210, 34, `POST ${bail} Cr BAIL`, () => UI.doSocial(n.id, 'bail'), { col: C.hi, dis: p.credits < bail });
  } else if (GBD.verbOk(W, n, 'confront')) {
    btn(26, 456, 174, 34, 'CONFRONT (FIGHT!)', () => UI.doSocial(n.id, 'confront'), { col: C.red });
  }
  if (n.hooked && !n.jailedDays) {
    btn(244, 456, 178, 34, `HELP QUIT (${GBM.cleanCost(W)}Cr)`, () => UI.doRerun(n.id, 'helpClean'), { col: C.grn, dis: p.credits < GBM.cleanCost(W) });
    btn(428, 456, 166, 34, `SELL A RERUN (${hasItem(W, 'rerun')})`, () => UI.doRerun(n.id, 'sellDose'), { col: C.red, dis: !hasItem(W, 'rerun') });
  }
  btn(600, 456, 140, 34, 'BACK [ESC]', () => { UI.giftPick = false; UI.setMode('hub'); }, { col: C.amb });
}

// ---- 6. Princess Maker 2 Weekly Schedule Planner ----
function drawSchedule(UI) {
  const W = UI.W;
  const p = W.player;
  drawBG('bg_tenement', frame);
  dither(0, 42, 768, 470, C.ink, 0.78);
  drawTopBar(W);

  panel(14, 50, 740, 452, C.pnl, C.amb);
  text('WEEKLY SCHEDULE PLANNER (7 DAYS) — CLICK A DAY, THEN ASSIGN AN ACTIVITY', 28, 60, C.hi, C.blk);

  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  let estPay = 0, estStr = 0;
  days.forEach((d, i) => {
    const aid = p.schedule[i] || 'rest_bunk';
    const a = ACT_MAP[aid];
    if (a) { estPay += a.pay; estStr += a.stress; }
    const x = 24 + i * 103, y = 84;
    const sel = UI.schedDay === i;
    const running = UI.schedRun && UI.schedRun.idx === i;
    const done = UI.schedRun && i < UI.schedRun.idx;
    const bg = running ? C.pnl3 : done ? C.dgrn : sel ? C.pnl2 : C.ink;
    const br = running ? C.hi : sel ? C.amb : C.fr2;
    rectF(x, y, 97, 70, bg);
    frameR(x, y, 97, 70, br);
    ctext(d, y + 6, sel || running ? C.hi : C.amb, C.blk, x + 48);
    ctext(truncText(a ? a.short : 'REST', 88), y + 26, C.bone, C.blk, x + 48);
    ctext(a ? (a.pay >= 0 ? `+${a.pay}Cr` : `${a.pay}Cr`) : '', y + 46, a && a.pay >= 0 ? C.grn : C.dim, C.blk, x + 48);
    if (!UI.schedRun) addHot(x, y, 97, 70, () => { UI.schedDay = i; });
  });

  // If actively running week: show animated execution log instead of picker!
  if (UI.schedRun) {
    panel(24, 166, 720, 276, C.ink, C.cyn);
    text(`EXECUTING WEEK... DAY ${Math.min(7, UI.schedRun.idx + 1)} OF 7`, 40, 178, C.hi, C.blk);
    bar(340, 182, 380, 12, UI.schedRun.idx / 7, C.grn);
    UI.schedRun.logs.slice(0, 10).forEach((ln, i) => {
      text(truncText(ln, 688), 40, 208 + i * 22, i === 0 ? C.hi : C.bone, C.blk);
    });
    if (UI.schedRun.done) {
      btn(280, 454, 210, 36, 'DONE — BACK TO HUB', () => { UI.schedRun = null; UI.setMode('hub'); }, { col: C.hi, br: C.grn });
    } else {
      btn(540, 454, 204, 36, 'FAST-FORWARD WEEK', () => UI.fastForwardSchedule(), { col: C.amb });
    }
    return;
  }

  // Activity Picker (this city's activities, 3 columns)
  const c2 = GBW.inC2(W);
  ACTIVITIES.filter(a => (a.city || 1) === (c2 ? 2 : 1)).forEach((a, i) => {
    const col = i % 3, row = (i / 3) | 0;
    const x = 24 + col * 242, y = 166 + row * 54;
    const chk = canDoActivity(W, a.id);
    const active = p.schedule[UI.schedDay] === a.id;
    const tagCol = a.cat === 'job' ? C.hi : a.cat === 'study' ? C.cyn : C.grn;
    btn(x, y, 234, 48, '', () => {
      p.schedule[UI.schedDay] = a.id;
      UI.schedDay = (UI.schedDay + 1) % 7;
    }, { sel: active, dis: !chk.ok });
    text(a.name, x + 8, y + 6, chk.ok ? tagCol : C.gry, C.blk);
    const info = chk.ok
      ? `${a.pay >= 0 ? '+' : ''}${a.pay}Cr  STR${a.stress >= 0 ? '+' : ''}${a.stress}  ${Object.keys(a.stats).map(k => k.slice(0, 3).toUpperCase()).join('/')}`
      : `LOCKED: ${chk.reason}`;
    text(truncText(info, 218), x + 8, y + 26, chk.ok ? C.bone : C.red, C.blk);
  });

  // Presets & Summary
  const h = HOUSING_MAP[p.home];
  text(`EST. BASE PAY: ${estPay >= 0 ? '+' : ''}${estPay} Cr (BEFORE STAT BONUSES)  |  EST. STRESS: ${estStr >= 0 ? '+' : ''}${estStr}  |  WEEK RENT: -${h.rent} Cr`, 28, 392, C.cyn, C.blk);

  if (!c2) btn(24, 416, 114, 28, 'WORK WEEK', () => { p.schedule = ['job_foundry','job_foundry','job_foundry','job_foundry','study_tech','rest_bunk','rest_bunk']; });
  if (!c2) btn(144, 416, 114, 28, 'CORP CLIMB', () => { p.schedule = ['job_audit','study_rhetoric','job_audit','study_rhetoric','job_audit','rest_bunk','rest_bunk']; });
  if (!c2) btn(264, 416, 114, 28, 'SMUGGLER', () => { p.schedule = ['job_smuggle','study_pit','job_smuggle','rest_tape','job_smuggle','rest_bunk','rest_tape']; });
  if (!c2) btn(384, 416, 114, 28, 'REBEL/OCCULT', () => { p.schedule = ['job_pamphlet','study_occult','job_pamphlet','study_occult','job_foundry','rest_tape','rest_bunk']; });
  if (!c2) btn(504, 416, 114, 28, 'RECOVERY', () => { p.schedule = ['rest_bunk','rest_tape','rest_bunk','study_tech','rest_bunk','rest_tape','rest_bunk']; });
  if (c2) text('CITY TWO: WINDOW AND BOTTLING SHIFTS RAISE YOUR MENU STANDING. LUPE\'S KITCHEN LOWERS IT.', 28, 422, C.amb, C.blk);
  else if (!(W.flags && W.flags.mercy_free)) btn(624, 416, 120, 28, 'MERCY PLANS', () => UI.mercyPlan(), { col: C.amb });

  btn(24, 454, 130, 36, 'BACK [ESC]', () => UI.setMode('hub'));
  btn(474, 454, 270, 36, '► EXECUTE 7-DAY SCHEDULE', () => UI.startScheduleRun(), { col: C.hi, br: C.grn, dis: p.jailedDays > 0 });
}

// ---- 7. Direct Work / Study / Rest Menu ----
function drawWork(UI) {
  const W = UI.W;
  drawBG(LOC_MAP[W.player.loc].bg, frame);
  dither(0, 42, 768, 470, C.ink, 0.78);
  drawTopBar(W);

  panel(14, 50, 740, 452, C.pnl, C.amb);
  text('DIRECT SHIFT, TRAINING & REST (1 TIME SLOT EACH — AUTO-TRAVELS TO SITE)', 28, 60, C.hi, C.blk);

  ACTIVITIES.filter(a => (a.city || 1) === GBW.cityOf(W.player.loc)).forEach((a, i) => {
    const col = i % 2, row = (i / 2) | 0;
    const x = 24 + col * 362, y = 84 + row * 52;
    const chk = canDoActivity(W, a.id);
    const catCol = a.cat === 'job' ? C.hi : a.cat === 'study' ? C.cyn : C.grn;
    btn(x, y, 354, 48, '', () => UI.doActivity(a.id), { dis: !chk.ok });
    text(`${a.name}  @${LOC_MAP[a.loc].short}`, x + 10, y + 5, chk.ok ? catCol : C.gry, C.blk);
    const stats = Object.entries(a.stats).map(([k, v]) => `+${v}${k.slice(0, 3).toUpperCase()}`).join(' ');
    const line2 = chk.ok
      ? `${a.pay >= 0 ? '+' + a.pay : a.pay}Cr  STR${a.stress >= 0 ? '+' : ''}${a.stress}  ${stats || 'HEALS HP & STRESS'}`
      : `REQUIRES: ${chk.reason}`;
    text(truncText(line2, 336), x + 10, y + 26, chk.ok ? C.bone : C.red, C.blk);
  });

  btn(24, 454, 140, 36, 'BACK [ESC]', () => UI.setMode('hub'), { col: C.amb });
  text(truncText(UI.toast || 'Mastery raises job pay over time. Crewmates add +6 Cr per shift!', 550), 178, 464, C.cyn, C.blk);
}

// ---- 8. Vertical Cutaway District Map ----
function drawMap(UI) {
  const W = UI.W;
  const p = W.player;
  drawBG('bg_title', frame);
  dither(0, 42, 768, 470, C.ink, 0.72);
  drawTopBar(W);

  panel(12, 50, 502, 452, C.ink, C.fr2);
  const city = GBW.cityOf(p.loc);
  text(city === 2 ? 'CITY TWO · UP INTERSTATE 80 — CLICK TO TRAVEL' : 'DISTRICT 09 VERTICAL CUTAWAY — CLICK TO TRAVEL', 24, 58, C.hi, C.blk);

  // Horizontal verticality stratum bands
  const bands = city === 2 ? [
    [76,  'UP TOP · THE WINDOW', C.mag],
    [158, 'STREET · GORDITA BOULEVARD', C.amb],
    [232, 'BACK LOTS · PLAZA & BOTTLING', C.cyn],
    [342, 'EDGE OF TOWN · BLOCKS & LOT 3', C.org],
  ] : [
    [76,  'TIER +2 · LOWER SPIRE', C.mag],
    [146, 'TIER +1 · MIDDLE LAYER PODS', C.cyn],
    [224, 'TIER  0 · BURIED MALL & FOUNDRY', C.amb],
    [322, 'TIER -1 · SUB-BASEMENT & SLUICE', C.org],
    [388, 'TIER -2 · RED CONDUIT VAULT', C.red],
  ];
  bands.forEach(([by, lbl, col]) => {
    rectF(18, by, 490, 1, C.pnl3);
    text(lbl, 22, by + 3, col, C.blk);
  });

  // Transit shaft lines
  const edges = city === 2 ? [
    ['window', 'boulevard'], ['boulevard', 'plaza'], ['boulevard', 'bottling'],
    ['plaza', 'blocks'], ['blocks', 'lot'], ['bottling', 'lot'], ['plaza', 'lot'],
  ] : [
    ['spire', 'pods'], ['pods', 'mall'], ['pods', 'foundry'],
    ['mall', 'clinic'], ['mall', 'foundry'], ['mall', 'tenement'],
    ['mall', 'vault'], ['foundry', 'baja'], ['tenement', 'vault'], ['baja', 'vault'],
  ];
  const mx = l => clamp(Math.round(52 + (l.mapX - 80) * 0.74), 80, 444);
  const my = l => Math.round(44 + l.mapY * 1.02);
  for (const [a, b] of edges) {
    const la = LOC_MAP[a], lb = LOC_MAP[b];
    lineF(mx(la), my(la), mx(lb), my(lb), C.fr);
    lineF(mx(la) + 1, my(la), mx(lb) + 1, my(lb), C.pnl3);
  }

  // Location Nodes
  const selId = UI.mapSel && GBW.cityOf(UI.mapSel) === city ? UI.mapSel : p.loc;
  for (const l of LOCATIONS.filter(x => (x.city || 1) === city)) {
    const nx = mx(l), ny = my(l);
    const here = citizensAt(W, l.id);
    const own = FACTIONS[W.district.locState[l.id].owner];
    const isYou = p.loc === l.id;
    const isSel = selId === l.id;
    const hasCon = p.activeContracts.some(c => (c.targetId ? W.npcs[c.targetId].loc : c.loc) === l.id);
    const bx = nx - 58, by = ny - 20;
    rectF(bx, by, 116, 40, isSel ? C.pnl3 : C.pnl);
    frameR(bx, by, 116, 40, isYou ? C.grn : isSel ? C.hi : hx(own.col));
    ctext(truncText(l.short, 108), by + 4, isYou ? C.grn : C.bone, C.blk, nx);
    ctext(`${here.length} NPC${hasCon ? ' ★' : ''}${isYou ? ' [YOU]' : ''}`, by + 21, hasCon ? C.hi : C.dim, C.blk, nx);
    addHot(bx, by, 116, 40, () => {
      if (UI.mapSel === l.id && p.loc !== l.id) UI.doTravel(l.id);
      else UI.mapSel = l.id;
    });
  }

  // Right Location Inspector
  const sl = LOC_MAP[selId];
  const sHere = citizensAt(W, sl.id);
  const sOwn = FACTIONS[W.district.locState[sl.id].owner];
  panel(522, 50, 234, 452, C.pnl, C.amb);
  text(truncText(sl.name.toUpperCase(), 212), 534, 60, C.hi, C.blk);
  text(`CONTROL: ${sOwn.short}  SEC:${sl.sec}`, 534, 80, hx(sOwn.col), C.blk);
  drawWrapped(sl.desc, 534, 104, 210, 5, C.bone, C.blk, 18);

  rectF(534, 204, 210, 1, C.fr);
  text(`CITIZENS HERE (${sHere.length}):`, 534, 212, C.amb, C.blk);
  sHere.slice(0, 7).forEach((n, i) => {
    text(`• ${n.short} (${shortTag(n.pRel.tag)})`, 536, 234 + i * 20, hx(n.col), C.blk);
  });
  if (!sHere.length) text('(Empty right now)', 536, 234, C.dim, C.blk);

  if (p.loc !== sl.id) {
    btn(534, 412, 210, 38, `► TRAVEL TO ${sl.short}`, () => UI.doTravel(sl.id), { col: C.hi, br: C.grn, dis: p.jailedDays > 0 });
  } else {
    ctext('YOU ARE HERE', 422, C.grn, C.blk, 639);
  }
  text(city === 2 ? 'THE ROAD HOME LEAVES FROM LOT 3.' : 'THE ROAD TO CITY TWO LEAVES FROM THE SLUICE.', 24, 482, C.dim, C.blk);
  btn(534, 458, 210, 32, 'BACK [ESC]', () => UI.setMode('hub'));
}

// ---- 9. Lunatic Dawn II Dynamic Contracts Board ----
function drawContracts(UI) {
  const W = UI.W;
  const p = W.player;
  drawBG('bg_baja', frame);
  dither(0, 42, 768, 470, C.ink, 0.78);
  drawTopBar(W);

  // Left: Active Contracts (up to 3)
  panel(14, 50, 316, 404, C.pnl, C.grn);
  text(`ACTIVE CONTRACTS (${p.activeContracts.length}/3)`, 26, 60, C.grn, C.blk);
  if (!p.activeContracts.length) {
    drawWrapped('No active contracts. Accept jobs from the Undercity Fixer Board on the right!', 26, 94, 290, 4, C.dim, C.blk, 20);
  } else {
    p.activeContracts.forEach((c, i) => {
      const y = 86 + i * 116;
      const needLoc = c.targetId ? W.npcs[c.targetId].loc : c.loc;
      const hereNow = p.loc === needLoc;
      panel(24, y, 296, 108, C.pnl2, hereNow ? C.hi : C.fr);
      text(truncText(c.title, 220), 34, y + 4, C.hi, C.blk);
      text(`${c.pay}Cr`, 264, y + 4, C.grn, C.blk);
      drawWrapped(c.desc, 34, y + 21, 276, 4, C.bone, C.blk, 15);
      text(`DUE D${c.expiresDay}`, 222, y + 87, C.dim, C.blk);
      if (hereNow) {
        btn(34, y + 85, 180, 20, c.scouted ? 'DO IT (SCOUTED)' : 'DO IT...', () => UI.pickApproach(c.id), { col: C.hi, br: C.grn });
      } else {
        btn(34, y + 85, 174, 20, `TRAVEL -> ${LOC_MAP[needLoc].short}`, () => UI.doTravel(needLoc), { col: C.cyn });
      }
    });
  }

  // Right: Available Board
  panel(338, 50, 416, 404, C.pnl, C.amb);
  text('LIVE FIXER BOARD (GENERATED FROM NPC NEEDS)', 350, 60, C.hi, C.blk);
  let hov = null;
  if (!W.board.length) {
    text('Board cleared! New jobs post every 3 days.', 350, 100, C.dim, C.blk);
  } else {
    W.board.forEach((c, i) => {
      const y = 84 + i * 60;
      const fac = FACTIONS[c.faction];
      if (hit(348, y, 396, 54)) hov = c;
      rectF(348, y, 396, 54, hov === c ? C.pnl2 : C.ink);
      frameR(348, y, 396, 54, hov === c ? C.hi : hx(fac.col));
      text(truncText(c.title, 260), 356, y + 5, C.bone, C.blk);
      text(`+${c.pay}Cr`, 624, y + 5, C.hi, C.blk);
      text(`${W.npcs[c.giverId].short} [${fac.short}]  HT:${c.heatGain >= 0 ? '+' : ''}${c.heatGain}`, 356, y + 23, hx(fac.col), C.blk);
      text(truncText(c.desc, 290), 356, y + 37, C.dim, C.blk);
      btn(666, y + 24, 72, 24, 'TAKE', () => UI.takeContract(c.id), { col: C.grn, dis: p.activeContracts.length >= 3 });
    });
  }

  btn(14, 462, 140, 36, 'BACK [ESC]', () => UI.setMode('hub'), { col: C.amb });
  if (hov) drawWrapped(hov.desc, 168, 462, 580, 2, C.hi, C.blk, 17);
  else text(truncText(UI.toast || 'Point at a job to read all of it. Jobs come from what people actually need.', 580), 168, 472, C.bone, C.blk);
}

// ---- 10. Market, Pack, Equipment & Housing ----
function drawMarket(UI) {
  const W = UI.W;
  const p = W.player;
  const loc = LOC_MAP[p.loc];
  drawBG(loc.bg, frame);
  dither(0, 42, 768, 470, C.ink, 0.78);
  drawTopBar(W);

  const tab = UI.mktTab || 'shop';
  btn(14, 50, 182, 28, `SHOP (${loc.short})`, () => { UI.mktTab = 'shop'; }, { sel: tab === 'shop' });
  btn(200, 50, 128, 28, 'PACK & EQUIP', () => { UI.mktTab = 'pack'; }, { sel: tab === 'pack' });
  btn(332, 50, 150, 28, 'HOUSING & DEBT', () => { UI.mktTab = 'home'; }, { sel: tab === 'home' });
  btn(486, 50, 124, 28, 'SPEND IT', () => { UI.mktTab = 'spend'; }, { sel: tab === 'spend', col: C.hi });
  btn(614, 50, 140, 28, 'BACK [ESC]', () => UI.setMode('hub'), { col: C.amb });

  panel(14, 84, 740, 376, C.pnl, C.fr2);

  if (tab === 'spend') drawSpend(UI);
  else if (tab === 'shop') {
    const shut = GBD.shopState(W, p.loc);
    text(`MERCHANT STOCK AT ${loc.name.toUpperCase()}`, 28, 94, C.hi, C.blk);
    text(`RATIONS: ${W.district.rationSupply}%${W.district.lockdownDays ? '  [LOCKDOWN MARKUP]' : ''}`, 446, 94, C.cyn, C.blk);
    loc.shop.forEach((iid, i) => {
      const it = ITEM_MAP[iid];
      const price = itemPrice(W, iid, p.loc, false);
      const rh = loc.shop.length > 5 ? 55 : 62, y = 122 + i * rh;
      rectF(26, y, 716, rh - 4, C.ink);
      frameR(26, y, 716, rh - 4, it.illegal ? C.red : C.fr);
      text(`${it.name}${it.illegal ? ' [CONTRABAND]' : ''}`, 36, y + 1, it.illegal ? C.org : C.hi, C.blk);
      drawWrapped(it.desc, 36, y + 17, 580, 2, C.bone, C.blk, 15);
      btn(628, y + 10, 104, 32, shut ? shut : `BUY ${price}Cr`, () => UI.doBuy(iid), { col: C.grn, dis: !!shut || p.credits < price });
    });
  } else if (tab === 'pack') {
    // Equipped slots at top
    text('EQUIPPED GEAR & CYBERWARE:', 28, 94, C.hi, C.blk);
    const eqs = [
      ['WEAPON', p.equip.weapon],
      ['ARMOR', p.equip.armor],
      ['AUGMENT', p.equip.augment],
    ];
    eqs.forEach(([lbl, iid], i) => {
      const x = 28 + i * 240;
      const it = iid && ITEM_MAP[iid];
      panel(x, 116, 232, 48, C.pnl2, C.cyn);
      text(`${lbl}:`, x + 10, 124, C.dim, C.blk);
      text(it ? it.short : '(NONE)', x + 10, 142, it ? C.hi : C.gry, C.blk);
    });

    text('PACK INVENTORY (USE, EQUIP, OR SELL):', 28, 176, C.amb, C.blk);
    if (!p.inv.length) text('Pack is empty.', 28, 206, C.dim, C.blk);
    p.inv.slice(0, 6).forEach((entry, i) => {
      const it = ITEM_MAP[entry.id];
      const sellP = itemPrice(W, entry.id, p.loc, true);
      const y = 200 + i * 42;
      rectF(28, y, 712, 36, C.ink);
      frameR(28, y, 712, 36, C.fr);
      text(`${it.name} x${entry.qty}`, 38, y + 9, C.bone, C.blk);
      const verb = (it.kind === 'weapon' || it.kind === 'armor' || it.kind === 'augment') ? 'EQUIP' : 'USE';
      btn(536, y + 5, 92, 26, verb, () => UI.doUseItem(entry.id), { col: C.grn });
      btn(636, y + 5, 96, 26, `SELL ${sellP}`, () => UI.doSell(entry.id), { col: C.amb });
    });
  } else {
    // Housing & Debt
    text('LIVING QUARTERS & LEASES (UPGRADE FOR LOWER STRESS & HIGHER CHARM)', 28, 94, C.hi, C.blk);
    const city = GBW.cityOf(p.loc);
    const homes = HOUSING.filter(h => (GBW.cityOf(h.loc) === city && !h.life) || h.id === p.home);
    const rh = homes.length > 4 ? 53 : 62, tight = rh < 62;
    homes.forEach((h, i) => {
      const y = (tight ? 110 : 120) + i * rh;
      const cur = p.home === h.id;
      const owned = p.ownedHomes.includes(h.id);
      rectF(26, y, 716, rh - 4, cur ? C.pnl2 : C.ink);
      frameR(26, y, 716, rh - 4, cur ? C.grn : C.fr);
      text(`${h.name}  (RENT: ${h.rent} Cr/wk · STRESS/DAY: ${h.stressDay >= 0 ? '+' : ''}${h.stressDay})`, 36, y + (tight ? 2 : 6), cur ? C.grn : C.bone, C.blk);
      drawWrapped(h.desc, 36, y + (tight ? 18 : 24), 560, 2, C.dim, C.blk, tight ? 14 : 15);
      if (cur) text('[CURRENT]', 644, y + 18, C.grn, C.blk);
      else btn(610, y + (tight ? 9 : 12), 122, 32, owned ? 'MOVE IN' : `LEASE ${h.buy}Cr`, () => UI.doHousing(h.id), { col: C.hi, dis: !owned && p.credits < h.buy });
    });
    panel(26, 378, 716, 70, C.pnl2, C.red);
    text(`CURRENT DEBT: ${p.debt} Cr  (8% weekly interest if unpaid)`, 40, 390, p.debt > 0 ? C.red : C.grn, C.blk);
    btn(40, 414, 150, 26, 'PAY 50 Cr DEBT', () => UI.doPayDebt(50), { dis: p.debt <= 0 || p.credits <= 0, col: C.hi });
    btn(200, 414, 170, 26, 'PAY ALL DEBT', () => UI.doPayDebt(p.debt), { dis: p.debt <= 0 || p.credits < p.debt, col: C.grn });
  }

  panel(14, 466, 740, 36, C.pnl, C.fr);
  text(truncText(UI.toast || 'Charm lowers vendor prices. Contraband earns big profits but invites sweeps.', 716), 26, 476, C.bone, C.blk);
}

// ---- 11. Citizens Directory (16 AI Lives), Rumor Mill & Undercity Wire ----
function drawCitizens(UI) {
  const W = UI.W;
  drawBG('bg_vault', frame);
  dither(0, 42, 768, 470, C.ink, 0.80);
  drawTopBar(W);

  const tab = UI.citTab || 'list';
  btn(14, 50, 170, 28, `${CITIZENS.length} CITIZENS`, () => { UI.citTab = 'list'; }, { sel: tab === 'list' });
  btn(190, 50, 170, 28, `RUMOR MILL (${W.rumors.filter(r => r.playerKnows).length})`, () => { UI.citTab = 'rumors'; }, { sel: tab === 'rumors' });
  btn(366, 50, 170, 28, 'UNDERCITY WIRE', () => { UI.citTab = 'wire'; }, { sel: tab === 'wire' });
  btn(614, 50, 140, 28, 'BACK [ESC]', () => UI.setMode('hub'), { col: C.amb });

  if (tab === 'list') {
    panel(14, 84, 412, 416, C.pnl, C.fr2);
    const list = CITIZENS.map(c => W.npcs[c.id]).filter(Boolean);
    if (!W.npcs[UI.citSel]) UI.citSel = list[0].id;
    const page = UI.citPage || 0;
    const slice = list.slice(page * 8, page * 8 + 8);
    slice.forEach((n, i) => {
      const y = 92 + i * 46;
      const sel = UI.citSel === n.id;
      rectF(22, y, 396, 42, sel ? C.pnl3 : C.ink);
      frameR(22, y, 396, 42, sel ? C.amb : C.fr);
      text(truncText(n.name + (GBD.arcReady(W, n.id) ? ' !' : W.arcsDone.includes(n.id) ? ' ★' : ''), 186), 30, y + 4, hx(n.col), C.blk);
      text(`@${n.jailedDays ? 'HOLDING' : LOC_MAP[n.loc].short}`, 220, y + 4, n.jailedDays ? C.red : C.cyn, C.blk);
      text(`${FACTIONS[n.faction].short}  CR:${n.credits}  AFF:${n.pRel.aff}`, 30, y + 22, C.dim, C.blk);
      text(`AMB:${n.ambitionProg}%`, 334, y + 22, C.amb, C.blk);
      addHot(22, y, 396, 42, () => { UI.citSel = n.id; });
    });
    for (let pg = 0; pg * 8 < list.length; pg++) {
      btn(22 + pg * 106, 464, 100, 28, `PAGE ${pg + 1}`, () => { UI.citPage = pg; }, { sel: page === pg });
    }

    // Right live citizen dossier + 16x16 social web
    const n = W.npcs[UI.citSel] || Object.values(W.npcs)[0];
    const def = CITIZEN_MAP[n.id];
    panel(434, 84, 320, 416, C.pnl, hx(n.col));
    rectF(446, 94, 54, 66, C.ink);
    frameR(446, 94, 54, 66, hx(n.col));
    drawPortrait(n.portrait, 447, 95, { small: true });
    text(truncText(n.name, 236), 508, 96, hx(n.col), C.blk);
    text(truncText(n.role, 236), 508, 114, C.bone, C.blk);
    text(truncText(FACTIONS[n.faction].name, 236), 508, 132, hx(FACTIONS[n.faction].col), C.blk);
    text(truncText(`LOC: ${n.jailedDays ? 'SPIRE HOLDING' : LOC_MAP[n.loc].short}`, 236), 508, 150, C.cyn, C.blk);

    text(truncText(`CR:${n.credits}  DEBT:${n.debt}  HT:${n.heat}  STR:${n.stress}%`, 298), 446, 174, C.hi, C.blk);
    text(truncText(`AMBITION: ${def.ambition.title}`, 298), 446, 196, C.amb, C.blk);
    bar(446, 216, 294, 10, n.ambitionProg / 100, C.amb);
    text(truncText(`NOW: ${n.activity}`, 298), 446, 232, C.bone, C.blk);

    rectF(446, 254, 296, 1, C.fr);
    text('LIVE RELATIONSHIPS (NPC <-> NPC):', 446, 260, C.amb, C.blk);
    const rels = npcRelationsFor(W, n.id).slice(0, 6);
    rels.forEach((r, i) => {
      const ry = 282 + i * 22;
      const rc = r.aff >= 30 ? C.grn : r.aff <= -25 ? C.red : C.bone;
      text(truncText(r.short, 84), 448, ry, rc, C.blk);
      text(shortTag(r.tag), 542, ry, rc, C.blk);
      const afStr = `${r.aff >= 0 ? '+' : ''}${r.aff}`;
      text(afStr, 740 - tw(afStr), ry, rc, C.blk);
    });
    if (!rels.length) text('No strong ties formed yet.', 448, 282, C.dim, C.blk);

    if (n.jailedDays > 0) {
      const bail = GBD.hasTitle(W, 'bail') ? 80 : 110;
      btn(446, 456, 296, 34, `POST ${bail} Cr BAIL FOR ` + n.short.toUpperCase(), () => UI.doSocial(n.id, 'bail'), { col: C.hi, dis: W.player.credits < bail });
    } else if (n.loc === W.player.loc) {
      btn(446, 456, 296, 34, `TALK TO ${n.short.toUpperCase()} NOW`, () => UI.openNPC(n.id), { col: C.grn });
    } else {
      btn(446, 456, 296, 34, `TRAVEL TO ${LOC_MAP[n.loc].short} TO MEET`, () => UI.doTravel(n.loc), { col: C.cyn });
    }
  } else if (tab === 'rumors') {
    panel(14, 84, 740, 416, C.pnl, C.cyn);
    text('KNOWN RUMORS IN DISTRICT 09 (SPREAD THEM VIA GOSSIP TO SHIFT OPINIONS!)', 28, 94, C.hi, C.blk);
    const known = W.rumors.filter(r => r.playerKnows);
    if (!known.length) text('No rumors heard yet. Chat or Gossip with residents!', 28, 130, C.dim, C.blk);
    known.slice(0, 8).forEach((r, i) => {
      const y = 122 + i * 44;
      rectF(26, y, 716, 38, C.ink);
      frameR(26, y, 716, 38, C.fr);
      text(`DAY ${r.day} · KNOWN BY ${r.knownBy.length}/${CITIZENS.length}`, 36, y + 4, C.amb, C.blk);
      text(truncText(r.text, 692), 36, y + 20, C.bone, C.blk);
    });
  } else {
    panel(14, 84, 740, 416, C.pnl, C.amb);
    text('LIVE UNDERCITY WIRE — AUTONOMOUS SIMULATION LOG', 28, 94, C.hi, C.blk);
    W.wire.slice(0, 17).forEach((w, i) => {
      const col = w.cat === 'crime' ? C.red : w.cat === 'romance' ? C.mag : w.cat === 'corp' ? C.blu : w.cat === 'rebel' ? C.grn : w.cat === 'player' ? C.hi : C.bone;
      text(truncText(`[${w.date}] ${w.text}`, 712), 28, 120 + i * 21, col, C.blk);
    });
  }
}

// ---- 12. District Balance & Legacy Endings ----
function drawDistrict(UI) {
  const W = UI.W;
  const p = W.player;
  drawBG('bg_spire', frame);
  dither(0, 42, 768, 470, C.ink, 0.78);
  drawTopBar(W);

  // Left: Faction Influence & District Vitals
  panel(14, 50, 356, 404, C.pnl, C.fr2);
  text('FACTION POWER BALANCE', 28, 60, C.hi, C.blk);
  Object.values(FACTIONS).forEach((f, i) => {
    const y = 88 + i * 38;
    const inf = W.district.influence[f.id] || 0;
    const rep = p.rep[f.id] || 0;
    text(`${f.name}`, 28, y, hx(f.col), C.blk);
    text(`INF:${inf}%`, 214, y, C.bone, C.blk);
    text(`REP:${rep >= 0 ? '+' : ''}${rep}`, 286, y, rep >= 20 ? C.grn : rep <= -15 ? C.red : C.dim, C.blk);
    bar(28, y + 20, 326, 10, inf / 100, hx(f.col));
  });

  rectF(26, 286, 330, 1, C.fr);
  text('DISTRICT 09 VITALS', 28, 294, C.amb, C.blk);
  const vitals = [
    ['UNREST (Riot >=68%)', W.district.unrest, C.red],
    ['RATION SUPPLY',       W.district.rationSupply, C.grn],
    ['POD-ENROLL QUOTA',    W.district.podQuota, C.mag],
    ['RED-CONDUIT RIFT',    W.district.riftLevel, C.cyn],
    ['RERUN ON THE STREET', W.rerun, C.amb],
  ];
  vitals.forEach(([lbl, v, col], i) => {
    const y = 318 + i * 26;
    text(`${lbl}: ${v}%`, 28, y, C.bone, C.blk);
    bar(228, y + 4, 126, 10, v / 100, col);
  });

  // Right: 8 Legacy Endings & Milestone Sealing!
  panel(378, 50, 376, 404, C.pnl, C.amb);
  const elig = eligibleEndings(W);
  text('LIFE LEGACY & ENDINGS', 392, 60, C.hi, C.blk);
  text('CLICK ONE', 740 - tw('CLICK ONE'), 60, C.grn, C.blk);

  ENDINGS.filter(e => e.id !== 'pod_sedated').forEach((e, i) => {
    const y = 82 + i * 46;
    const ok = elig.includes(e.id);
    const on = hit(390, y, 352, 42), mine = W.plan && W.plan.id === e.id, rq = GBM.reqs(W, e.id);
    rectF(390, y, 352, 42, on ? C.pnl3 : ok || mine ? C.pnl2 : C.ink);
    frameR(390, y, 352, 42, on ? C.amb : mine ? C.hi : ok ? C.grn : C.fr);
    text(truncText(e.title, 340), 400, y + 4, ok ? hx(e.col) : C.bone, C.blk);
    text(!GBM.planOpen(W, e.id) ? 'Not yours. You have your own.' : mine ? `UNDER WAY: ${GBM.stepInfo(W).text}`.slice(0, 44) : ok ? 'You could start this now.' : `${rq.filter(r => r[1]).length} of ${rq.length} things you need`, 400, y + 22, mine ? C.hi : ok ? C.grn : C.dim, C.blk);
    addHot(390, y, 352, 42, () => { UI.planSel = e.id; UI.dropAsk = null; UI.setMode('plan'); });
  });

  btn(14, 462, 140, 36, 'BACK [ESC]', () => UI.setMode('hub'), { col: C.amb });
  btn(162, 462, 170, 36, 'THIS YEAR ►', () => UI.setMode('year'), { col: C.hi, br: C.grn });
  text(`DAY ${W.day}  •  YEAR ${W.year || 2039}${p.endless ? '  •  ENDLESS' : ''}`, 346, 472, C.cyn, C.blk);
}

// ---- 13. Save / Load / Options ----
function drawSave(UI) {
  const W = UI.W;
  drawBG(LOC_MAP[W.player.loc].bg, frame);
  dither(0, 42, 768, 470, C.ink, 0.80);
  drawTopBar(W);

  panel(124, 72, 520, 384, C.pnl, C.amb);
  text('SAVE LEDGER & SYSTEM MENU', 146, 86, C.hi, C.blk);
  rectF(144, 108, 480, 2, C.fr);

  for (let slot = 1; slot <= 3; slot++) {
    const k = SAVE_SLOT_PREFIX + slot;
    const raw = fetchStore(k);
    const y = 124 + (slot - 1) * 66;
    panel(144, y, 480, 56, C.ink, C.fr2);
    if (raw && raw.meta) {
      text(`SLOT ${slot}: ${raw.meta.name} • ${raw.meta.career}`, 158, y + 8, C.bone, C.blk);
      text(`DAY ${raw.meta.day} • CR:${raw.meta.credits} • ${raw.meta.loc}`, 158, y + 28, C.dim, C.blk);
    } else {
      text(`SLOT ${slot}: [ EMPTY ]`, 158, y + 18, C.gry, C.blk);
    }
    btn(468, y + 13, 68, 30, 'SAVE', () => UI.saveSlot(slot), { col: C.grn });
    btn(544, y + 13, 68, 30, 'LOAD', () => UI.loadSlot(slot), { col: C.cyn, dis: !raw });
  }

  btn(144, 336, 152, 34, 'HOW TO PLAY', () => { UI.helpPage = 0; UI.setMode('help'); });
  btn(308, 336, 152, 34, 'CHRONICLES', () => UI.setMode('chronicle'));
  btn(472, 336, 152, 34, 'TITLE SCREEN', () => { UI.saveAuto(); UI.setMode('title'); }, { col: C.red });

  btn(144, 400, 160, 36, 'BACK [ESC]', () => UI.setMode('hub'), { col: C.amb });
  text(truncText(UI.toast || 'Autosaves automatically every day.', 310), 316, 410, C.grn, C.blk);
}

// ---- 15. Tactical Squad Skirmish Screen ----
function drawCombat(UI) {
  const W = UI.W;
  const B = W.pendingCombat;
  if (!B) return;

  drawBG(B.bg || 'cg_alley', frame);
  dither(0, 280, 768, 232, C.ink, 0.76);
  drawTopBar(W);

  // Header
  ditherPanel(240, 48, 288, 28, C.ink, 0.80, C.red);
  ctext(`UNDERCITY SKIRMISH • TURN ${B.turn}`, 54, C.hi, C.blk, 384);

  // Draw ALL standing portraits FIRST (clipped cleanly above nameplates y=224!)
  B.allies.forEach((a, i) => {
    const x = 14 + i * 114, y = 76;
    if (a.flash > 0) a.flash--;
    drawPortrait(a.portrait, x, y, {
      dim: a.hp <= 0, flash: a.flash > 0,
      clip: { x: x, y: y, w: 126, h: 148 },
    });
  });
  B.foes.forEach((e, i) => {
    const x = 588 - i * 136, y = 76;
    if (e.flash > 0) e.flash--;
    drawPortrait(e.portrait, x, y, {
      flip: !e.shade, shade: e.shade, dim: e.hp <= 0, flash: e.flash > 0,
      clip: { x: x, y: y, w: 158, h: 148 },
    });
    if (e.hp > 0) addHot(x, y, 134, 204, () => { B.targetIdx = i; });
  });

  // Draw ALL HP/SP nameplate panels ON TOP so zero portrait ever obscures text!
  B.allies.forEach((a, i) => {
    const x = 14 + i * 114;
    panel(x, 224, 108, 56, C.pnl, i === 0 ? C.amb : C.cyn);
    text(truncText(a.short, 96), x + 6, 229, hx(a.col), C.blk);
    bar(x + 6, 248, 96, 8, a.hp / a.maxHp, a.hp < a.maxHp * 0.35 ? C.red : C.grn);
    text(`HP${a.hp} SP${a.sp}`, x + 6, 260, C.bone, C.blk);
  });
  B.foes.forEach((e, i) => {
    const x = 616 - i * 136;
    const sel = B.targetIdx === i;
    panel(x, 224, 130, 56, C.pnl, sel ? C.hi : C.red);
    text(truncText(e.short + (e.stun ? ' [STN]' : ''), 118), x + 8, 229, sel ? C.hi : C.red, C.blk);
    bar(x + 8, 248, 114, 8, e.hp / e.maxHp, C.red);
    text(`HP ${e.hp}/${e.maxHp}`, x + 8, 260, C.bone, C.blk);
  });

  // Bottom Left: Combat Log
  panel(14, 290, 412, 210, C.pnl, C.fr2);
  text('COMBAT FEED', 28, 300, C.amb, C.blk);
  if (B.done) {
    drawWrapped(B.summary, 28, 326, 384, 4, C.hi, C.blk, 20);
  }
  // Newest first, wrapped, until the panel is full
  let row = 0;
  const rows = B.done ? 4 : 8, y0 = B.done ? 412 : 324;
  B.log.forEach((ln, i) => {
    wrapT(ln, 374).forEach((part, j) => { if (row < rows) text(part, 28 + (j ? 12 : 0), y0 + 20 * row++, i === 0 ? C.bone : C.dim, C.blk); });
  });

  // Bottom Right: Tactical Commands
  panel(434, 290, 320, 210, C.pnl, C.amb);
  if (B.done) {
    ctext(B.outcome === 'win' ? 'SKIRMISH VICTORY' : B.outcome === 'parley' ? 'DE-ESCALATED' : B.outcome === 'flee' ? 'ESCAPED' : 'KNOCKED OUT', 330, B.outcome === 'lose' ? C.red : C.hi, C.blk, 594);
    btn(464, 404, 260, 44, '► CONTINUE', () => UI.finishSkirmish(), { col: C.hi, br: C.grn });
    return;
  }

  const pl = B.allies[0];
  text(`COMMANDS (${pl.short} SP: ${pl.sp}/${pl.maxSp})`, 448, 300, C.hi, C.blk);
  btn(446, 326, 144, 46, '[1] STRIKE', () => UI.doCombat('strike'), { col: C.hi });
  btn(598, 326, 144, 46, '[2] CHROME 12SP', () => UI.doCombat('tech'), { col: C.cyn, dis: pl.sp < 12 });
  btn(446, 380, 144, 46, '[3] PARLEY', () => UI.doCombat('parley'), { col: C.grn });
  btn(598, 380, 144, 46, '[4] GUARD +SP', () => UI.doCombat('guard'), { col: C.blu });
  btn(446, 434, 144, 46, '[5] PATCH', () => UI.doCombat('patch'), { col: C.mag });
  btn(598, 434, 144, 46, '[6] FLEE', () => UI.doCombat('flee'), { col: C.dim });
}

// ---- 16. Ending Epilogue Screen ----
// Three pages: the moment, the epilogue, and where everybody ended up.
function drawEnding(UI) {
  const W = UI.W, p = W.player;
  const e = ENDING_MAP[p.endingId] || ENDING_MAP.survivor;
  const col = hx(e.col);
  const hasLine = !!p.endLine && e.id !== 'pod_sedated';
  const pages = [...(hasLine ? ['moment'] : []), 'epilogue', 'fates'];
  const pg = pages[Math.min(UI.endPage || 0, pages.length - 1)], last = pg === 'fates';
  const cg = hasLine && p.endCg ? p.endCg : e.cg || 'bg_title';
  drawBG(pg === 'moment' ? cg : e.cg || cg, frame);

  if (pg === 'moment') {
    dither(0, 330, 768, 182, C.ink, 0.72);
    panel(34, 344, 700, 90, C.pnl, col);
    drawWrapped(p.endLine, 52, 356, 664, 4, C.bone, C.blk, 19);
  } else {
    dither(0, 90, 768, 422, C.ink, 0.72);
    panel(34, 24, 700, 56, C.pnl, col);
    ctext(last ? 'WHERE EVERYBODY ENDED UP' : 'GATEBOX: LIFE IN THE UNDERCITY — EPILOGUE', 32, C.dim, C.blk);
    ctext(`★ ${e.title} ★`, 52, col, C.blk);
  }
  if (pg === 'epilogue') {
    panel(34, 214, 700, 220, C.pnl, C.fr2);
    drawWrapped(e.epilogue, 52, 226, 664, 5, C.bone, C.blk, 21);
    rectF(50, 336, 668, 1, C.fr);
    drawWrapped(e.id === 'pod_sedated' ? '' : GBM.coda(W), 52, 342, 664, 2, col, C.blk, 17);
    const lov = p.lover && W.npcs[p.lover] ? W.npcs[p.lover].name : 'None';
    text(truncText(`${p.name} • ${p.careerTitle} • DAY ${W.day} • CR:${p.credits} • JOBS:${p.completedContracts}`, 664), 52, 386, C.hi, C.blk);
    text(truncText(`HOME: ${HOUSING_MAP[p.home].name}   PARTNER: ${lov}   STORIES: ${(W.arcsDone || []).length}   AUTHORSHIP: ${p.auth}`, 664), 52, 408, C.cyn, C.blk);
  } else if (last) {
    GBM.fates(W).forEach((f, i) => {
      const n = W.npcs[f.id], x = 34 + (i % 2) * 354, y = 90 + ((i / 2) | 0) * 116;
      panel(x, y, 346, 110, C.pnl, hx(n.col));
      drawPortrait(n.portrait, x + 8, y + 24, { small: true });
      text(n.name, x + 70, y + 8, hx(n.col), C.blk);
      drawWrapped(f.text, x + 70, y + 28, 266, 4, C.bone, C.blk, 18);
    });
  }
  if (!last) {
    btn(562, 444, 172, 44, 'NEXT ►', () => { UI.endPage = (UI.endPage || 0) + 1; }, { col: C.hi, br: C.grn });
    return;
  }
  btn(34, 444, 336, 44, '► CONTINUE IN ENDLESS SANDBOX', () => UI.continueEndless(), { col: C.hi, br: C.grn, dis: e.id === 'pod_sedated' });
  btn(398, 444, 336, 44, 'RETURN TO TITLE SCREEN', () => UI.setMode('title'), { col: C.amb });
}

// ---- One big thing: what it takes, what's next ----
function drawPlan(UI) {
  const W = UI.W, p = W.player, id = UI.planSel || 'survivor';
  const e = ENDING_MAP[id], P = PLANS[id], t = W.plan && W.plan.id === id ? W.plan : null;
  drawBG(P ? P.cg : 'cg_newyear', frame);
  dither(0, 42, 768, 470, C.ink, 0.78);
  drawTopBar(W);
  panel(14, 50, 740, 404, C.pnl, hx(e.col));
  text(e.title, 30, 62, hx(e.col), C.blk);
  if (P) text(P.name, 738 - tw(P.name), 62, C.dim, C.blk);
  drawWrapped(e.summary, 30, 84, 708, 2, C.bone, C.blk, 18);
  rectF(28, 126, 712, 1, C.fr);
  const open = GBM.planOpen(W, id), rq = GBM.reqs(W, id), ok = rq.every(r => r[1]);
  if (!open) drawWrapped('This one\'s about you, or somebody you already are. Your life has its own ending. Follow your own star.', 30, 140, 700, 3, C.amb, C.blk, 20);
  else if (!t) {
    text('FIRST, YOU NEED:', 30, 136, C.amb, C.blk);
    rq.forEach((r, i) => text(truncText(`${r[1] ? '★' : '•'} ${r[0]}`, 700), 40, 160 + i * 24, r[1] ? C.grn : C.bone, C.blk));
    drawWrapped(P ? 'Then there are three things to set up in three places, a few days apart, and then one night in three parts. How well you set up, who\'s in your crew, and whether you let Mercy decide all count on the night.' : 'You can\'t fail this one. You just have to be there.', 30, 330, 700, 3, C.cyn, C.blk, 20);
    btn(30, 408, 260, 36, P ? 'START IT' : 'GO OUT. SEE IT OFF.', () => UI.beginPlan(id), { col: C.hi, br: C.grn, dis: !ok || !!(W.plan && P) });
    if (W.plan && P) text(`You're already in the middle of ${PLANS[W.plan.id].name}.`, 306, 418, C.dim, C.blk);
  } else {
    const inf = GBM.stepInfo(W);
    P.steps.forEach((st, i) => {
      const y = 140 + i * 40, done = i < t.step, cur = i === t.step;
      rectF(30, y, 708, 34, cur ? C.pnl2 : C.ink); frameR(30, y, 708, 34, done ? C.grn : cur ? C.hi : C.fr);
      text(`${done ? '★' : '•'} ${st.go}`, 42, y + 9, done ? C.grn : cur ? C.hi : C.dim, C.blk);
      const l = LOC_MAP[st.at].name; text(l, 726 - tw(l), y + 9, C.dim, C.blk);
    });
    const fy = 260;
    rectF(30, fy, 708, 34, inf.final ? C.pnl2 : C.ink); frameR(30, fy, 708, 34, inf.final ? C.hi : C.fr);
    text('★★★ THE NIGHT', 42, fy + 9, inf.final ? C.hi : C.dim, C.blk);
    const l = LOC_MAP[P.at].name; text(l, 726 - tw(l), fy + 9, C.dim, C.blk);
    text(`HOW READY YOU ARE: ${t.pts}/6`, 30, 312, C.amb, C.blk); bar(230, 316, 200, 10, t.pts / 6, C.amb);
    text(`CREW WITH YOU: ${p.crew.length}/2`, 460, 312, p.crew.length ? C.cyn : C.dim, C.blk);
    text(inf.text, 30, 340, C.bone, C.blk);
    const asks = `THE NIGHT LEANS ON: ${GBM.nightAsks(id).map(k => k.toUpperCase()).join(', ')}`; text(asks, 738 - tw(asks), 340, C.cyn, C.blk);
    drawWrapped('If the night goes wrong you can try again after ten days. It costs you, though.', 30, 366, 700, 2, C.dim, C.blk, 18);
    btn(30, 408, 300, 36, inf.go, () => UI.doPlanStep(), { col: C.hi, br: C.grn, dis: !inf.ready });
    btn(580, 408, 158, 36, UI.dropAsk === id ? 'REALLY DROP IT?' : 'LET IT GO', () => UI.dropPlan(), { col: C.red });
  }
  btn(14, 462, 140, 36, 'BACK [ESC]', () => UI.setMode('district'), { col: C.amb });
  text(truncText(UI.toast || '', 580), 168, 472, C.bone, C.blk);
}

// ---- SPEND: works, comforts, nights out ----
function drawSpend(UI) {
  const W = UI.W, p = W.player, sub = UI.spendTab || 'works', city = GBW.cityOf(p.loc);
  [['works', 'FOR THE DISTRICT'], ['home', 'FOR THE PLACE'], ['night', 'FOR TONIGHT']].forEach(([k, l], i) =>
    btn(24 + i * 182, 90, 176, 24, l, () => { UI.spendTab = k; }, { sel: sub === k }));
  text(`${p.credits} Cr`, 742 - tw(`${p.credits} Cr`), 95, C.hi, C.blk);
  let rows;
  if (sub === 'works') rows = WORKS.filter(w => GBW.cityOf(w.loc) === city).map(w => ({ n: w.name, d: w.desc, c: w.cost, tag: LOC_MAP[w.loc].short, state: GBM.works(W, w.id) ? 'BUILT' : null, fn: () => UI.buyThing('buyWork', w.id) }));
  else if (sub === 'home') rows = COMFORTS.map(c => ({ n: c.name, d: c.desc, c: c.cost, state: GBM.comfort(W, c.id) ? 'YOURS' : null, fn: () => UI.buyThing('buyComfort', c.id) }));
  else rows = NIGHTS.filter(n => (!n.habit || GBM.habit(W)) && (!n.loc || GBW.cityOf(n.loc) === city) && !(n.id === 'cards' && p.lifeId === 'vex')).map(n => ({ n: n.name, d: n.desc, c: GBM.nightCost(W, n), state: GBM.nightOk(W, n), fn: () => UI.buyThing('doNight', n.id) }));
  rows.forEach((r, i) => {
    const x = 24 + (i % 2) * 362, y = 120 + ((i / 2) | 0) * 67, done = r.state === 'BUILT' || r.state === 'YOURS' || r.state === 'Done';
    rectF(x, y, 356, 63, done ? C.pnl2 : C.ink); frameR(x, y, 356, 63, done ? C.grn : C.fr);
    text(truncText(r.n, 236), x + 8, y + 5, done ? C.grn : C.hi, C.blk);
    drawWrapped(r.d, x + 8, y + 25, 236, 2, C.bone, C.blk, 17);
    if (done) text(r.state.toUpperCase(), x + 344 - tw(r.state.toUpperCase()), y + 23, C.grn, C.blk);
    else btn(x + 252, y + 9, 96, 26, `${r.c} Cr`, r.fn, { col: C.grn, dis: !!r.state || p.credits < r.c });
    if (r.tag && !done) ctext(r.tag, y + 41, C.dim, C.blk, x + 300);
    else if (r.state && !done) ctext(r.state, y + 41, C.amb, C.blk, x + 298);
  });
}

// ================= GATEBOX 2 SCREENS =================

// Rows the event modal shows, in order. Locked story options stay hidden; Mercy's filtered ones show as a dim line.
function eventRows(W, ev) {
  return GBD.visibleChoices(W, ev).filter(v => !v.locked);
}

function choiceLabel(ch) {
  let s = ch.label;
  if (ch.reqCredits) s += ` (${ch.reqCredits} Cr)`;
  if (ch.odds) s += ` [${ch.odds}]`;
  return s;
}

function speakerName(W, sp) {
  if (!sp) return '';
  if (sp === 'P' || sp === W.player.lifeId) return W.player.name;
  if (sp === 'R') return W.rival ? RIVALS[W.rival.id].short.toUpperCase() : '';
  return W.npcs[sp] ? W.npcs[sp].short.toUpperCase() : String(sp).toUpperCase();
}

// ---- Event / story scene ----
function drawEventModal(UI) {
  const W = UI.W;
  const ev = W.pendingEvent;
  if (!ev) return;
  if (UI.evFor !== ev) { UI.evFor = ev; UI.evPage = 0; }
  const pages = ev.pages || [['', ev.body]];
  const pg = Math.min(UI.evPage || 0, pages.length - 1);
  const last = pg >= pages.length - 1;
  const [sp, txt] = pages[pg];

  drawBG(ev.cg || LOC_MAP[W.player.loc].bg, frame);
  dither(0, 224, 768, 288, C.ink, 0.72);
  drawTopBar(W);

  // Whoever is talking on this page stands in front; scene pairs stand together.
  const a = (sp && W.npcs[sp]) ? sp : ev.speaker;
  const b = ev.speaker2 && ev.speaker2 !== a ? ev.speaker2 : (ev.speaker !== a ? ev.speaker : null);
  if (a && W.npcs[a]) drawPortrait(W.npcs[a].portrait, b ? 78 : 300, 52);
  if (b && W.npcs[b]) drawPortrait(W.npcs[b].portrait, 522, 52, { flip: true, dim: !!(sp && sp !== b) });
  if (ev.pic && !(a && W.npcs[a])) drawPortrait(ev.pic, 300, 52);

  panel(18, 250, 732, 248, C.pnl, C.amb);
  text(truncText(`★ ${ev.title}`, 470), 34, 262, C.hi, C.blk);
  rectF(32, 284, 704, 2, C.org);

  const rows = last ? eventRows(W, ev) : [];
  const nCh = rows.length;
  let ty = 294;
  const bodyLines = last ? Math.floor((484 - nCh * 26 - ty) / 20) : 6;
  if (sp) { text(speakerName(W, sp), 34, ty, sp === 'P' ? C.hi : hx(W.npcs[sp] ? W.npcs[sp].col : sp === 'R' && W.rival ? RIVALS[W.rival.id].col : '#f0d070'), C.blk); ty += 20; }
  drawWrapped(txt, 34, ty, 700, sp ? Math.max(1, bodyLines - 1) : bodyLines, sp ? C.bone : C.cyn, C.blk, 20);

  if (!last) {
    text(`${pg + 1}/${pages.length}`, 34, 470, C.dim, C.blk);
    btn(600, 462, 134, 28, 'NEXT ►', () => { UI.evPage = pg + 1; gbsfx('tick'); }, { col: C.hi });
    addHot(18, 286, 732, 170, () => { UI.evPage = pg + 1; gbsfx('tick'); });
    return;
  }

  // Mercy's controls, only when this scene has a "care" answer
  const ci = GBD.careIdx(ev);
  const tier = GBD.tier(W);
  if (ci >= 0 && W.player.lifeId !== 'mercy') { // nobody asks Mercy when you are Mercy
    btn(498, 257, 118, 22, 'ASK MERCY', () => UI.askMercy(), { col: C.amb });
    if (tier > 0 && !ev.pushed) btn(622, 257, 114, 22, 'PUSH BACK', () => UI.pushBack(), { col: C.red });
  }

  const y0 = 498 - 10 - nCh * 26;
  rows.forEach((r, i) => {
    const y = y0 + i * 26;
    if (r.hidden) {
      rectF(34, y, 700, 22, C.ink);
      text('— filtered by MERCY-09 —', 46, y + 3, C.gry, C.blk);
      return;
    }
    const dis = !!(r.ch.reqCredits && W.player.credits < r.ch.reqCredits);
    const tag = r.rec && tier > 0 ? 'MERCY PICKS' : null;
    btn(34, y, 700, 22, truncText(`[${i + 1}] ${choiceLabel(r.ch)}`, tag ? 570 : 680), () => UI.chooseEvent(r.i), {
      align: 'left', dis, col: dis ? C.gry : C.hi, badge: tag, badgeCol: C.amb,
    });
  });
}

// ---- Aftermath: what happened, then what changed ----
function drawAfter(UI) {
  const W = UI.W, A = UI.after;
  drawBG(A.cg || LOC_MAP[W.player.loc].bg, frame);
  dither(0, 42, 768, 470, C.ink, 0.55);
  drawTopBar(W);
  let sp = (A.say.find(x => x[0] && W.npcs[x[0]]) || [])[0];
  if (sp) drawPortrait(W.npcs[sp].portrait, 16, 60);
  else if (W.rival && A.say.some(x => x[0] === 'R')) { sp = 'R'; drawPortrait(RIVALS[W.rival.id].pic, 16, 60); }

  const x0 = sp ? 196 : 60, w = sp ? 556 : 648;
  const say = (A.say.length ? A.say : [['', A.msg]]).slice(0, 4);
  let hgt = 52;
  for (const [who, t] of say) hgt += (who ? 18 : 0) + 18 * Math.min(4, wrapT(t, w - 30).length) + 8;
  hgt = Math.max(120, Math.min(340, hgt));
  const py = 60 + ((340 - hgt) >> 1);
  panel(x0, py, w, hgt, C.pnl, C.amb);
  text(truncText(A.title, w - 30), x0 + 14, py + 10, C.hi, C.blk);
  rectF(x0 + 12, py + 32, w - 24, 2, C.org);
  let y = py + 42;
  for (const [who, t] of say) {
    if (y > py + hgt - 24) break;
    if (who) { text(speakerName(W, who), x0 + 14, y, who === 'P' ? C.hi : hx(W.npcs[who] ? W.npcs[who].col : who === 'R' && W.rival ? RIVALS[W.rival.id].col : '#f0d070'), C.blk); y += 18; }
    y += 18 * drawWrapped(t, x0 + 14, y, w - 30, 4, who ? C.bone : C.cyn, C.blk, 18) + 8;
  }

  panel(60, 408, 648, 62, C.ink, C.fr2);
  text('WHAT CHANGED', 72, 414, C.amb, C.blk);
  if (!A.lines.length) text('Nothing you can count. Something, though.', 72, 434, C.dim, C.blk);
  let cx = 72, cy = 434;
  for (const ln of A.lines) {
    const neg = /^Holding/.test(ln) || (/^(Heat|Stress|Debt|Pod quota|Rift)/.test(ln) ? /\+/.test(ln) : /-\d/.test(ln));
    const wdt = tw(ln) + 14;
    if (cx + wdt > 700) { cx = 72; cy += 17; if (cy > 452) break; }
    text(ln, cx, cy, neg ? C.red : C.grn, C.blk);
    cx += wdt;
  }
  if (A.arcDone) text(`★ ${CITIZEN_MAP[A.arcDone].short.toUpperCase()}'S STORY IS COMPLETE`, 72, 470 - 2, C.hi, C.blk);
  btn(566, 476, 142, 28, 'OKAY ►', () => UI.closeAfter(), { col: C.hi, br: C.grn });
  addHot(0, 42, 768, 430, () => UI.closeAfter());
}

// ---- FACE AT 1AM ----
// News, then the week's argument, then he asks you something, then sign-off. Each part is as many screens as it needs.
function showScreens(S) {
  const out = [];
  const add = (kind, h, l) => {
    let cur = null, y = 0;
    for (const [sp, t] of l) {
      const hgt = wrapT(t, 640).length * 18 + 6;
      if (!cur || y + hgt > 206) { out.push(cur = { kind, h, l: [] }); y = 0; }
      cur.l.push([sp, t]); y += hgt;
    }
  };
  add('news', 'THE WEEK', S.news);
  if (S.bit) {
    add('bit', S.bit.h, S.bit.l);
    out.push({ kind: 'ask', h: S.bit.h, l: [['face', S.bit.q]] });
    if (S.ans !== undefined) add('reply', S.bit.h, [['P', S.bit.a[S.ans].t], ...S.bit.a[S.ans].say]);
  }
  add('end', 'GOOD NIGHT', S.end);
  return out;
}
function drawShow(UI) {
  const W = UI.W, S = UI.showReplay || W.pendingShow;
  if (UI.showFor !== S) { UI.showFor = S; UI.showPg = 0; }
  const scr = showScreens(S), pg = Math.min(UI.showPg || 0, scr.length - 1), s = scr[pg];
  drawBG('cg_broadcast', frame);
  dither(0, 220, 768, 292, C.ink, 0.70);
  drawTopBar(W);
  ditherPanel(250, 50, 268, 30, C.ink, 0.8, C.grn);
  ctext(`FACE AT 1AM  ·  ${shortDate(Object.assign({}, W, { day: S.day }))}`, 58, C.grn, C.blk, 384);
  const guest = s.kind !== 'news' && s.kind !== 'end' && s.l.map(l => W.npcs[l[0]]).find(n => n && n.id !== 'face');
  if (guest) drawPortrait(guest.portrait, 560, 46);
  panel(18, 230, 732, 268, C.pnl, C.grn);
  text(truncText(s.h, 560), 34, 240, C.hi, C.blk);
  rectF(32, 258, 704, 1, C.grn);
  let y = 266;
  for (const [sp, t] of s.l) {
    const n = W.npcs[sp], col = sp === 'face' ? C.grn : sp === 'P' ? C.hi : n ? hx(n.col) : C.amb;
    text(sp === 'P' ? 'YOU' : sp === 'face' ? 'FACE' : n ? n.short.toUpperCase() : 'CALLER', 34, y, col, C.blk);
    y += 18 * drawWrapped(t, 104, y, 640, 4, sp === 'P' ? C.hi : C.bone, C.blk, 18) + 6;
  }
  const next = () => { UI.showPg = pg + 1; gbsfx('tick'); };
  if (s.kind === 'ask') {
    S.bit.a.forEach((a, i) => btn(34, 330 + i * 34, 700, 28, `[${i + 1}] ${a.t}${a.fx.cost ? ` (${a.fx.cost} Cr)` : ''}`, () => UI.answerShow(i), {
      align: 'left', col: S.ans === i ? C.hi : C.bone, dis: !!UI.showReplay || S.ans !== undefined || (a.fx.cost || 0) > W.player.credits,
    }));
  }
  text(`${pg + 1}/${scr.length}`, 34, 472, C.dim, C.blk);
  if (pg < scr.length - 1) {
    btn(600, 462, 134, 28, s.kind === 'ask' && S.ans === undefined ? 'JUST LISTEN ►' : 'NEXT ►', next, { col: C.hi });
    return;
  }
  const c = S.callin && W.board.find(x => x.id === S.callin);
  if (c && !UI.showReplay) {
    btn(90, 462, 330, 28, truncText(`TAKE IT (+${c.pay}Cr): ${c.title}`, 318), () => { UI.takeContract(c.id); UI.closeShow(); }, {
      col: C.grn, dis: W.player.activeContracts.length >= 3,
    });
  }
  btn(600, 462, 134, 28, 'GOOD NIGHT', () => UI.closeShow(), { col: C.hi });
}

// ---- Approach picker for a contract ----
function drawApproach(UI) {
  const W = UI.W;
  const c = W.player.activeContracts.find(x => x.id === UI.apPick);
  if (!c) { UI.apPick = null; return; }
  const list = GBD.approaches(W, c);
  const h = 96 + list.length * 34;
  const y0 = Math.max(60, 270 - (h >> 1));
  dither(0, 42, 768, 470, C.blk, 0.6);
  panel(124, y0, 520, h, C.pnl, C.hi);
  text(truncText(c.title, 380), 140, y0 + 10, C.hi, C.blk);
  text(`${c.pay}Cr`, 620 - tw(`${c.pay}Cr`), y0 + 10, C.grn, C.blk);
  text('HOW DO YOU WANT TO DO THIS?', 140, y0 + 32, C.amb, C.blk);
  list.forEach((ap, i) => {
    const y = y0 + 56 + i * 34;
    const dis = !!(ap.cost && W.player.credits < ap.cost);
    btn(140, y, 488, 28, `[${i + 1}] ${ap.label}`, () => UI.doContract(c.id, ap.id), {
      align: 'left', col: ap.id === 'sellout' ? C.red : C.hi, dis, badge: ap.hint, badgeCol: C.cyn,
    });
  });
  btn(508, y0 + h - 34, 120, 26, 'NOT YET', () => { UI.apPick = null; }, { col: C.amb });
}

// ---- YOU: authorship, titles, crew, stories ----
function drawYou(UI) {
  const W = UI.W, p = W.player;
  drawBG(GBD.homeBg(W), frame);
  dither(0, 42, 768, 470, C.ink, 0.80);
  drawTopBar(W);

  // Left: Authorship & Mercy
  panel(14, 50, 360, 214, C.pnl, C.amb);
  text('AUTHORSHIP', 28, 60, C.hi, C.blk);
  const free = W.flags && W.flags.mercy_free;
  text(`${p.auth}`, 344 - tw(`${p.auth}`), 60, p.auth >= 70 ? C.grn : p.auth >= 40 ? C.amb : C.red, C.blk);
  bar(28, 82, 330, 10, p.auth / 100, p.auth >= 70 ? C.grn : p.auth >= 40 ? C.amb : C.red);
  const tierTxt = free ? 'Mercy is off the network. She asks before she helps now.'
    : ['You decide everything. Mercy just watches and takes notes.',
       'Mercy hides one option she doesn\'t like. You can push back.',
       'Mercy shows you her answer and one other. Pushing back hurts.',
       'Mercy only shows you her answer. You can still say no. It costs.'][GBD.tier(W)];
  drawWrapped(tierTxt, 28, 100, 330, 2, C.bone, C.blk, 18);
  text(`ASKED MERCY: ${p.deeds.care || 0}   PUSHED BACK: ${p.deeds.push || 0}`, 28, 142, C.dim, C.blk);
  drawWrapped(`MERCY: "${GBD.mercyLine(W)}"`, 28, 162, 330, 3, C.amb, C.blk, 17);
  btn(28, 216, 330, 24, free ? 'MERCY PAYS RENT: SHE ASKS FIRST' : p.mercyRent ? 'MERCY PAYS RENT IF YOU\'RE SHORT: ON' : 'MERCY PAYS RENT IF YOU\'RE SHORT: OFF', () => {
    p.mercyRent = !p.mercyRent; gbsfx('tick');
  }, { col: p.mercyRent ? C.amb : C.dim, dis: !!free });
  text('Costs Authorship. Raises the pod quota.', 28, 244, C.dim, C.blk);

  // Left bottom: titles
  panel(14, 270, 360, 184, C.pnl, C.fr2);
  text('TITLES', 28, 280, C.hi, C.blk);
  TITLES.forEach((t, i) => {
    const y = 298 + i * 16;
    const got = p.titles.includes(t.id);
    const have = p.deeds[t.k] || 0;
    text(got ? `★ ${t.name}` : `• ${t.hint}`, 28, y, got ? C.hi : C.dim, C.blk);
    const r = got ? t.edge : `${Math.min(have, t.n)}/${t.n}`;
    if (!got) text(r, 360 - tw(r), y, C.dim, C.blk);
  });

  // Right: crew + stories
  panel(382, 50, 372, 404, C.pnl, C.fr2);
  text('CREW', 396, 60, C.hi, C.blk);
  if (!p.crew.length) text('Nobody yet. Recruit at 38+ affinity.', 396, 80, C.dim, C.blk);
  p.crew.forEach((id, i) => {
    const n = W.npcs[id]; if (!n) return;
    const y = 80 + i * 20;
    text(n.short, 396, y, hx(n.col), C.blk);
    bar(500, y + 4, 140, 8, (n.loyal || 0) / 10, (n.loyal || 0) >= 8 ? C.grn : (n.loyal || 0) <= 2 ? C.red : C.amb);
    text((n.loyal || 0) >= 8 ? 'LOYAL' : (n.loyal || 0) <= 2 ? 'SHAKY' : `${n.loyal}/10`, 650, y, C.dim, C.blk);
  });
  text('Hurt their people and they notice.', 396, 124, C.dim, C.blk);

  rectF(394, 146, 348, 1, C.fr);
  text(`STORIES (${W.arcsDone.length}/${CITIZENS.length})`, 396, 152, C.hi, C.blk);
  const ids = CITIZENS.map(c => c.id).filter(id => ARCS[id]);
  ids.forEach((id, i) => {
    const col = i % 2, row = (i / 2) | 0;
    const x = 396 + col * 176, y = 172 + row * 19;
    const st = W.arcs[id] ? W.arcs[id].s : 0;
    const tot = ARCS[id].beats.length;
    const done = W.arcsDone.includes(id);
    const ready = !done && GBD.currentBeat(W, id);
    const n = W.npcs[id];
    text(truncText(`${done ? '★' : ready ? '!' : '•'} ${n ? n.short : id}`, 120), x, y, done ? C.hi : ready ? C.grn : C.bone, C.blk);
    text(done ? 'DONE' : `${st}/${tot}`, x + 164 - tw(done ? 'DONE' : `${st}/${tot}`), y, done ? C.hi : C.dim, C.blk);
  });
  text('! = they have something to tell you', 396, 430, C.dim, C.blk);

  btn(14, 462, 140, 36, 'BACK [ESC]', () => UI.setMode('hub'), { col: C.amb });
  text(truncText(UI.toast || 'Titles come from what you do, not what you say.', 580), 168, 472, C.bone, C.blk);
}

// ---- THIS YEAR: omens, the other hustler, the front ----
function drawYear(UI) {
  const W = UI.W, p = W.player;
  drawBG('cg_front', frame);
  dither(0, 42, 768, 470, C.ink, 0.8);
  drawTopBar(W);

  panel(14, 50, 356, 404, C.pnl, C.fr2);
  text(`THIS YEAR: ${W.year || 2039}`, 28, 60, C.hi, C.blk);
  let y = 86;
  for (const o of GBW.omens(W)) {
    text(o.name, 28, y, C.amb, C.blk);
    y += 20 + 18 * drawWrapped(o.desc, 28, y + 20, 328, 3, C.bone, C.blk, 18) + 8;
  }
  text(`LITTLE THINGS SEEN THIS YEAR: ${W.deckSeen || 0}`, 28, y, C.dim, C.blk);
  if (W.flags.c2_seen) text(`CITY TWO MENU STANDING: ${p.menu}`, 28, y + 20, p.menu >= 70 ? C.grn : p.menu >= 30 ? C.amb : C.red, C.blk);

  const rv = W.rival, rd = rv && RIVALS[rv.id];
  rectF(26, 300, 332, 1, C.fr);
  text('THE OTHER HUSTLER', 28, 308, C.hi, C.blk);
  if (rd) {
    rectF(28, 330, 54, 66, C.pnl2);
    frameR(28, 330, 54, 66, hx(rd.col));
    if (rv.met) drawPortrait(rd.pic, 29, 331, { small: true });
    else ctext('?', 354, C.dim, C.blk, 55);
    text(rv.met ? rd.name : 'Somebody new', 92, 330, hx(rd.col), C.blk);
    const st = rv.gone ? 'GONE. LEFT THE DISTRICT.' : rv.pact ? 'PARTNERS. YOU GET A CUT.' : rv.power >= 70 ? `OWNS ${LOC_MAP[rd.locs[0]].short}. PRICES UP THERE.` : `WORKS ${rd.locs.map(l => LOC_MAP[l].short).join(', ')}`;
    text(truncText(st, 262), 92, 350, rv.gone ? C.grn : rv.power >= 70 ? C.red : C.bone, C.blk);
    if (!rv.gone) { text('POWER', 92, 372, C.dim, C.blk); bar(150, 376, 200, 10, rv.power / 100, hx(rd.col)); }
    text(`JOBS THEY TOOK: ${rv.stolen.length}`, 92, 392, C.dim, C.blk);
  }
  drawWrapped('Every job you finish is one they didn\'t get.', 28, 416, 328, 2, C.dim, C.blk, 18);

  panel(378, 50, 376, 404, C.pnl, C.amb);
  const f = W.front;
  if (!f) {
    text('NO FRONT CALLED', 392, 60, C.hi, C.blk);
    drawWrapped('Fronts get called a week ahead: a sweep, a quota drive, a strike, a ration cut, a red night. People pick sides by who they love. You can pick one too.', 392, 90, 348, 6, C.bone, C.blk, 20);
  } else {
    const def = FRONTS.find(x => x.id === f.id);
    const left = f.day - W.day;
    text(def.name, 392, 60, C.hi, C.blk);
    text(left > 0 ? `IN ${left} DAY${left > 1 ? 'S' : ''}` : 'TODAY', 740 - tw(left > 0 ? `IN ${left} DAY${left > 1 ? 'S' : ''}` : 'TODAY'), 60, C.red, C.blk);
    const side = (k, ids, yy) => {
      text(`${W.npcs[def[k]].short.toUpperCase()}: ${k === 'a' ? def.labelA : def.labelB}`, 392, yy, hx(W.npcs[def[k]].col), C.blk);
      drawWrapped(ids.map(id => W.npcs[id].short).join(', ') || 'Nobody yet.', 392, yy + 20, 348, 4, C.bone, C.blk, 18);
    };
    side('a', f.A, 90);
    side('b', f.B, 210);
    text(f.side ? `YOU: WITH ${W.npcs[def[f.side]].short.toUpperCase()}` : 'YOU: NOT ON A SIDE', 392, 332, f.side ? C.grn : C.dim, C.blk);
    btn(392, 360, 112, 28, `WITH ${W.npcs[def.a].short.toUpperCase()}`, () => UI.joinFront('a'), { sel: f.side === 'a', dis: left < 0 });
    btn(510, 360, 112, 28, `WITH ${W.npcs[def.b].short.toUpperCase()}`, () => UI.joinFront('b'), { sel: f.side === 'b', dis: left < 0 });
    btn(628, 360, 112, 28, 'STAY OUT', () => UI.joinFront('out'), { sel: !f.side, dis: left < 0 });
    drawWrapped('Friends at 40+ affinity lean your way. Your crew follows you.', 392, 400, 348, 2, C.dim, C.blk, 18);
  }

  btn(14, 462, 140, 36, 'BACK [ESC]', () => UI.setMode('district'), { col: C.amb });
  text(truncText(UI.toast || '', 590), 166, 472, C.cyn, C.blk);
}
