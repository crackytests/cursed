'use strict';
// ===== DEAD AIR: the guild stories. Each guild has four jobs that open as you rise (ranks 1-4). The third is aimed at a rival
// guild and, once done, that guild shuts its doors on you for good (Studio <-> Temple, Bouncers <-> Night Shift: you can finish
// at most one of each pair). The fourth pays a unique piece and makes you head of the guild. Quests ride the court machinery
// (q.side, no deadline, questPopulate places the target, court.js adds a guard to fetch jobs). Loaded after life.js. =====
const GSTORY = {
  studio: { rival: 'temple',
    banned: '(The intern at the desk takes one look at you and presses a button. A laugh track plays. Nobody else laughs.) "We don\'t work with people who pray to the archive. Out."',
    steps: [
      { t: 'The Unaired Pilot', kind: 'fetch', item: 'Pilot Reel: "Basin After Dark"', desc: 'A film can, dented. The label is in grease pencil: BASIN AFTER DARK, PILOT, DO NOT AIR.', guard: ['imp', 'The Heckler'],
        ask: '"Runner. Good. Back in the old days the Guild shot a pilot nobody ever aired. Basin After Dark. The reel went missing and turned up in {D}, where a Chat Imp has taken to heckling it. Every night. We want our reel back."',
        remind: '"The pilot reel. {D}. The imp heckling it. Go."', done: '"Basin After Dark. (They hold it up to the light.) It\'s worse than I remembered. Perfect. Take this for your trouble."' },
      { t: 'Lost on Location', kind: 'rescue', captive: 'Benny the Intern', line: 'They sent you? For ME? Nobody\'s ever been sent for me. I was getting B-roll of the cave and the cave got B-roll of me. Tell them I got the shot.',
        ask: '"An intern went out to shoot cutaways in {D} and didn\'t come back. Interns don\'t come back sometimes; it\'s part of the job. But this one has the good camera. Bring them both home."',
        remind: '"Benny. The good camera. {D}."', done: '"Benny\'s back and so is the camera. The footage is mostly screaming, which is usable. Here."' },
      { t: 'Continuity Error', kind: 'fetch', item: 'Master Tape of the First Broadcast', desc: 'A reel in a lead case, stamped with the Temple\'s eye. The First Broadcast, as it really went out.', guard: ['skeleton', 'Archivist Prime'], strike: 1,
        ask: '"Now the real work. The Temple of Continuity keeps the Master Tape of the First Broadcast in {D}, guarded by a dead archivist who never clocked out. They say it must never be changed. We say everything can be improved in the edit.\n\nBring it to us. Understand: the Temple will know who took it. They will never have you again."',
        remind: '"The Master Tape. {D}. The Temple\'s dead archivist. Don\'t get sentimental."', done: '"The First Broadcast. Uncut. (Someone is already reaching for the razor blade.) The Temple has your name now, and not in a good way. You belong to us."' },
      { t: 'Cancelled', kind: 'slay', mon: 'focus', boss: 'The Test Audience',
        ask: '"Producer. One more. A Focus Group has gone feral in {D}. They call themselves the Test Audience and they have been cancelling things. Shows. Towns. A whole lake, last spring. Cancel them."',
        remind: '"The Test Audience. {D}. Don\'t let them score you."', done: '"Cancelled. (The whole Guild stands up and applauds; it is not canned.) The chair is yours, Showrunner. And this: the Headset. Whoever wears it runs the show."',
        reward: () => Object.assign(mkArmor('helm', 'plate', 'neon'), { ench: 'fort_int', title: 'Showrunner\'s Headset' }), gold: 600 },
    ] },
  temple: { rival: 'studio',
    banned: '(The keeper does not look up from the ledger.) "You stole from the Archive. It is written down. It will always be written down. Go."',
    steps: [
      { t: 'The Episode Guide', kind: 'fetch', item: 'The Complete Episode Guide (Vol. I)', desc: 'Every episode of the First Season, in order, with airdates. The binding smells of rerun.', guard: ['zombie', 'The Rerun'],
        ask: '"Acolyte. The first volume of the Episode Guide was taken to {D} by a Laugh Track that will not stop replaying itself. Without the Guide, how will anyone know what happened? Recover it."',
        remind: '"The Episode Guide, Volume One. {D}. Mind The Rerun; it has seen this before."', done: '"Volume One. (They check the spine, the pages, the airdates.) Nothing is missing. Continuity remembers you."' },
      { t: 'The Archivist\'s Absence', kind: 'rescue', captive: 'Sister Margo, Archivist', line: 'I was cataloguing the crypt. Then the crypt started cataloguing me. Tell the Temple I kept notes. I always keep notes.',
        ask: '"Sister Margo went to inventory {D} and has not filed a report in nine days. Margo always files. Find her."',
        remind: '"Sister Margo. {D}. She will have kept notes."', done: '"Margo is home, and her notes are flawless. Thank you, Keeper."' },
      { t: 'The Final Cut', kind: 'slay', mon: 'hackmage', boss: 'The Editor', strike: 1,
        ask: '"The Studio Guild has an Editor working out of {D}. Every night he cuts the old broadcasts: a line here, a scene there, until what happened did not happen. We will not allow it.\n\nStop him. The Studio will know whose hand did it, and they will never take you in again."',
        remind: '"The Editor. {D}. What he cuts is gone forever. Hurry."', done: '"The Editor is finished, and so is your welcome in the Studio Guild. Continuity is grateful. It is written."' },
      { t: 'The Retcon', kind: 'slay', mon: 'wraith', boss: 'The Retcon',
        ask: '"Canon. The worst thing has woken in {D}. A Static Wraith that changes what has already happened. Yesterday there were two moons. Did you know? Neither does anyone else. That is the Retcon\'s work. End it."',
        remind: '"The Retcon. {D}. Silver or better; it was never made of anything solid."', done: '"It is over, and it will stay over. Rise, High Continuity. Wear the Vestments; they remember everything, so you don\'t have to."',
        reward: () => Object.assign(mkArmor('cuirass', 'plate', 'platinum'), { ench: 'regen', title: 'Vestments of Continuity' }), gold: 600 },
    ] },
  bouncers: { rival: 'nightshift',
    banned: '(Three large people stand up at once.) "Union members only. And you are never going to be a Union member."',
    steps: [
      { t: 'Last Call', kind: 'slay', mon: 'thug', boss: 'Big Earl, Bar-Brawl King',
        ask: '"Bouncer. Big Earl has been knocking out our door staff and taking their stools. Stools! He holds court in {D}. Go and end his reign. Knock him out, finish him, either way. Just get the stools back in spirit."',
        remind: '"Big Earl. {D}. He leads with his left."', done: '"Big Earl is done. The door staff are sitting down again. Good work."' },
      { t: 'Man Down', kind: 'rescue', captive: 'Gus the Doorman', line: 'They jumped me on my break. On my BREAK. You tell the Union I want that in the grievance.',
        ask: '"Gus has been doorman at every bar in this realm for thirty years. Some crew grabbed him on his break and dragged him to {D}. Nobody takes a Union man on his break."',
        remind: '"Gus. {D}. He will want to file a grievance; let him."', done: '"Gus is home and the grievance is filed. Head Bouncer, you\'ve earned it."' },
      { t: 'Lights Out', kind: 'slay', mon: 'rogue', boss: 'The Night Manager', strike: 1,
        ask: '"The Night Shift runs a fence out of {D}, and their Night Manager has been selling our members\' stolen gear back to them. We\'re ending it.\n\nKnow this: once you put the Night Manager down, the Shift will never let you through a laundromat door again."',
        remind: '"The Night Manager. {D}. They fight dirty; so do we."', done: '"Lights out for the Night Manager. The Shift knows your name now. You\'re Union, through and through."' },
      { t: 'The Sponsor\'s Champion', kind: 'slay', mon: 'sponsor', boss: 'The Sponsor\'s Champion',
        ask: '"Enforcer. A Sponsor has bought itself a Champion and parked it in {D}, and it\'s charging admission to every fight in the Basin. Nobody charges admission to our fights. Win this one for the Union."',
        remind: '"The Sponsor\'s Champion. {D}. It fires back."', done: '"The Champion is down and the fights are free again. Union Boss: the rope is yours. Nobody gets past it."',
        reward: () => Object.assign(mkWeapon('flail', 'diamond'), { ench: 'dmg', title: 'The Velvet Rope' }), gold: 600 },
    ] },
  nightshift: { rival: 'bouncers',
    banned: '(The dryers stop. Every one of them.) "Union scab. We don\'t launder for you. We don\'t launder anything for you."',
    steps: [
      { t: 'The Lucky Quarter', kind: 'fetch', item: 'The Lucky Quarter', desc: 'A 1964 quarter, worn smooth. Every Night Shift laundromat has run on it at one time or another.', guard: ['rat', 'Jackpot the Jackalope'],
        ask: '"Graveyard. Our lucky quarter went walking. A jackalope took a liking to it and keeps it in {D}. Every machine we own has been running cold since. Get it back."',
        remind: '"The quarter. {D}. The jackalope is faster than it looks."', done: '"(They drop it in a dryer. Every dryer in the place starts at once.) That\'s the stuff."' },
      { t: 'Lefty\'s Bail', kind: 'rescue', captive: 'Lefty Morrow, Fence', line: 'Took you long enough. I was starting to fence the walls. Go on, tell them I didn\'t talk.',
        ask: '"Lefty got pinched by people who aren\'t the guard and are worse than the guard. They\'re holding him in {D}. Lefty knows where everything is. Get him out before he starts remembering it out loud."',
        remind: '"Lefty. {D}. Quietly."', done: '"Lefty\'s back and he didn\'t talk. Keyholder, then."' },
      { t: 'Union Busting', kind: 'fetch', item: 'The Bouncers\' Union Charter', desc: 'The founding charter of the Bouncers\' Union, signed in the blood of a man who would not move from a doorway.', guard: ['thug', 'Shop Steward Brick'], strike: 1,
        ask: '"The Bouncers\' Union keeps its founding Charter in {D}, guarded by a shop steward called Brick. Without it, every Union contract in the Basin is just a nice letter. We want it.\n\nOnce it\'s ours, the Union will know it was you. They don\'t forgive. Neither do we, but we\'re on your side."',
        remind: '"The Charter. {D}. Brick will not move."', done: '"(The Charter goes in a washing machine. Hot cycle.) The Union will never take you now. Night Manager, welcome to management."' },
      { t: 'The Repo Man', kind: 'slay', mon: 'exec', boss: 'The Repo Man',
        ask: '"District Manager. A Network Executive calling himself the Repo Man has been seizing our safehouses one at a time. He keeps the deeds on him, in {D}. Take him off the board."',
        remind: '"The Repo Man. {D}. He has a clause for everything."', done: '"No more Repo Man. The safehouses are ours again. You\'re the Owner now. The Owner wears these."',
        reward: () => Object.assign(mkArmor('gauntlets', 'chain', 'platinum'), { ench: 'fort_agi', title: 'The Owner\'s Gloves' }), gold: 600 },
    ] },
};
const gsId = (gid, i) => 'guild_' + gid + '_' + i;
function gsDone(gid) { return GSTORY[gid].steps.filter((_, i) => G.done.includes(gsId(gid, i))).length; }
function gsActive(gid) { return G.quests.find(q => q.side === 'guild_' + gid && q.state === 'active'); }
function gsBanned(gid) { return !!(G.p.banned || {})[gid]; }
// the k-th nearest ordinary dungeon from this hall, so each job goes somewhere new
function gsDungeon(o, i) { const d = l => Math.hypot(l.cx - o.cx, l.cy - o.cy) + (l.reg === o.reg ? 0 : 6); return W.locs.filter(l => l.kind === 'dungeon' && !l.mq).sort((a, b) => d(a) - d(b) || a.id - b.id)[i]; }
function gsAccept(gid, i, o, B) {
  const C = GSTORY[gid].steps[i], D = gsDungeon(o, i);
  const q = { id: gsId(gid, i), side: 'guild_' + gid, gid, step: i, src: 'gstory', kind: C.kind, giver: { loc: o.id, b: B.i, n: GUILDS[gid].n, bn: B.n }, state: 'active', start: G.t, due: 1e12, dun: D.id, reward: C.gold || 150 + i * 75 };
  if (C.kind === 'fetch') { q.item = C.item; q.desc = C.desc; q.guard = C.guard; }
  if (C.kind === 'slay') { q.mon = C.mon; q.boss = C.boss; }
  if (C.kind === 'rescue') { q.captive = C.captive; q.line = C.line; }
  q.title = `${GUILDS[gid].n}: ${C.t} (${D.n})`;
  discover(D.id); G.quests.push(q);
  journal(`NEW QUEST (${GUILDS[gid].n}): ${C.t}. ${C.kind === 'fetch' ? 'Recover ' + C.item : C.kind === 'slay' ? 'Defeat ' + C.boss : 'Rescue ' + C.captive} in ${D.n}. No deadline.`);
  msg('Quest accepted. (L opens your journal.)'); ev({ t: 'sfx', s: 'quest' });
  return q;
}
function gsFinish(gid, q) {
  const C = GSTORY[gid].steps[q.step], it = G.p.inv.find(i => i.qid === q.id); if (it) removeItem(G.p, it);
  q.state = 'done'; G.done.push(q.id); G.p.gold += q.reward;
  const mem = G.p.guilds[gid]; mem.rep += 10; let extra = '';
  if (C.reward) { const R = C.reward(); addItem(G.p, R); mem.rank = GUILDS[gid].ranks.length - 1; extra = ` and ${itemName(R)}. I am now ${GUILDS[gid].ranks[mem.rank]} of the ${GUILDS[gid].n}`; }
  journal(`DONE: ${q.title}. Paid ${q.reward} gold${extra}.`); msg(`You receive ${q.reward} gold${C.reward ? ' and ' + itemName(G.p.inv[G.p.inv.length - 1]) : ''}.`); ev({ t: 'sfx', s: C.reward ? 'level' : 'gold' });
  if (C.strike) gsBan(GSTORY[gid].rival);
}
// the rival shuts its doors: membership gone, its story over
function gsBan(rid) {
  (G.p.banned = G.p.banned || {})[rid] = 1;
  const was = !!G.p.guilds[rid]; delete G.p.guilds[rid];
  for (const q of G.quests) if (q.state === 'active' && (q.side === 'guild_' + rid || q.src === rid)) { q.state = 'failed'; const it = G.p.inv.find(i => i.qid === q.id); if (it) removeItem(G.p, it); }
  journal(`The ${GUILDS[rid].n} ${was ? 'has thrown me out' : 'has closed its doors to me'}. For good.`); msg(`The ${GUILDS[rid].n} will never have you now.`);
}
// in the hall: banned means banned; members get a "Guild business" line
const _serviceTalk = serviceTalk;
serviceTalk = function (e) {
  const gid = S.B && guildOf(S.B);
  if (gid && gsBanned(gid)) return { title: e.n, who: e, sub: S.B.n, text: GSTORY[gid].banned, opts: [{ n: 'Goodbye', f: null }] };
  const d = _serviceTalk(e);
  if (!gid || !G.p.guilds[gid] || !d || !d.opts) return d;
  const L = GSTORY[gid], mem = G.p.guilds[gid], back = () => serviceTalk(e), n = gsDone(gid), q = gsActive(gid), at = d.opts.findIndex(o => o.n === 'Goodbye');
  const add = o => d.opts.splice(at < 0 ? d.opts.length : at, 0, o);
  const say = text => ({ title: e.n, who: e, sub: S.B.n, text, opts: [{ n: 'Back', f: back }] });
  if (q) {
    const C = L.steps[q.step], ready = (q.got || q.rescued) && (q.kind !== 'fetch' || G.p.inv.some(i => i.qid === q.id));
    add(ready ? { n: `Report: ${C.t}`, f: () => { gsFinish(gid, q); return say(C.done + (q.note ? '\n\n' + q.note : '') + (C.strike ? `\n\n(The ${GUILDS[L.rival].n} will never have you now.)` : '')); } }
      : { n: `Guild business: ${C.t}`, f: () => say(fillD(C.remind, q)) });
  } else if (n < L.steps.length) {
    const C = L.steps[n], need = n + 1;
    if (mem.rank < need) add({ n: `Guild business (from ${GUILDS[gid].ranks[need]})`, f: () => say(`"There's work for a ${GUILDS[gid].ranks[need]}. You aren't one yet. Do jobs, train, come back."`) });
    else add({ n: `Guild business: ${C.t}`, f: () => ({ title: e.n, who: e, sub: S.B.n, text: gsAsk(gid, n, S.o), opts: [{ n: C.strike ? `Do it (lose the ${GUILDS[L.rival].n} for good)` : 'I\'ll do it', f: () => { gsAccept(gid, n, S.o, S.B); return null; } }, { n: 'Not now', f: back }] }) });
  }
  return d;
};
function gsAsk(gid, i, o) { const D = gsDungeon(o, i); return GSTORY[gid].steps[i].ask.replace(/\{D\}/g, D.n); }
