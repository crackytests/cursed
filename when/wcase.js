'use strict';
// ================= WHEN ON EARTH IS SPOOKY GHOST? — the game itself, shared by the Game Boy cart and the 68k-X port =================
// Each version supplies UI (screens, music cues it wants, menu positions) plus say/choose/ask/showCard/sfx/music/wait/fadeIn/fadeOut.
let WKEY = 'when_meta', WMETA = null;
function loadWM(key) { WKEY = key; WMETA = Object.assign(FRESH(), fetchStore(key) || {}); }
const FRESH = () => ({ boots: 0, name: '', solved: 0, lost: 0, done: 0, ending: '', loot: [], stamps: [], caught: {}, medals: 0, best: 0 });
const saveWM = () => store(WKEY, WMETA);
const RANK_AT = [0, 1, 3, 5, 7], FINAL_AT = 8;
const rankOf = () => WMETA.done ? 5 : RANK_AT.filter(n => WMETA.solved >= n).length - 1;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DUE = 6 * 24 + 17; // SUNDAY 5 PM
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN', 'MON'];
const clockStr = h => DAYS[Math.min(7, (h / 24) | 0)] + ' ' + ((h % 12) || 12) + (h % 24 < 12 ? 'AM' : 'PM');
const dueStr = () => ({ 0: 'SUNDAY, 5 PM', '-24': 'SATURDAY, 5 PM', 16: 'MONDAY, 9 AM' })[CS.due - DUE];
const pos = k => Object.assign({}, (UI.pos || {})[k]);

// ---------- a case ----------
let CS = null;
function makeCase() {
  const final = !WMETA.done && WMETA.solved >= FINAL_AT;
  const sus = final ? SUS.prime : pick(SUSPECTS.filter(s => !s.final));
  const it = final ? ['A PHOTO FROM MY DESK', 'hq'] : pick(ITEMS);
  const tw = !final && (WMETA.done || (WMETA.solved >= 2 && Math.random() < .6)) ? pick(TWISTS) : null;
  const n = final ? 6 : Math.min(9, 5 + rankOf()) + (tw && tw.stops || 0);
  const route = [it[1]].concat(shuffle(PLACES.map(p => p.id).filter(id => id !== it[1])).slice(0, n - (final ? 2 : 1)));
  if (final) route.push('lounge');
  const order = shuffle(TRAITS.map(t => t.k));
  // each stop before the hideout: two "where next" lines and one "what he looks like" line, in a random seat
  const lines = route.slice(0, -1).map((id, j) => {
    const next = shuffle(PLACE[route[j + 1]].cl), tv = traitOf(sus, order[j % 5]);
    return shuffle([{ s: next[0] }, { s: next[1] }, { s: pick(TCLUE[tv]), trait: 1 }]);
  });
  CS = { sus, item: it[0], from: PLACE[it[1]], route, lines, final, at: null, h: 9, inv: {}, dests: {}, back: {}, seen: {}, hot: {}, warrant: null, sel: {}, log: [],
    twist: tw, due: DUE + (tw && tw.due || 0) };
  if (tw && tw.id === 'hunch') CS.log.push({ at: 'hq', s: 'LINDA\'S HUNCH: ' + pick(TCLUE[traitOf(sus, pick(order))]), trait: 1 });
  DBG.when = CS;
  return CS;
}
const stopOf = id => CS.route.indexOf(id);
const isHideout = id => stopOf(id) === CS.route.length - 1;
function destsFor(id) {
  if (CS.dests[id]) return CS.dests[id];
  const j = stopOf(id), lead = j >= 0 && j < CS.route.length - 1 ? CS.route[j + 1] : CS.back[id];
  const others = shuffle(PLACES.map(p => p.id).filter(x => x !== id && x !== lead)).slice(0, lead ? 3 : 4);
  return (CS.dests[id] = shuffle((lead ? [lead] : []).concat(others)));
}
const matches = sel => SUSPECTS.filter(s => TRAITS.every((t, i) => !sel[t.k] || s.t[i] === sel[t.k]));

// ---------- time ----------
async function spend(hrs) {
  for (let i = 0; i < hrs && CS.h < CS.due; i++) { CS.h++; sfx('tick'); await wait(5); }
  const hod = CS.h % 24;
  if (CS.h < CS.due && (hod >= 23 || hod < 7)) {
    const to = CS.h - hod + (hod >= 23 ? 31 : 7);
    await say(pick(['YOU SLEEP IN A TIMESHARE. IT IS SHARED WITH A KNIGHT. HE SNORES IN LATIN.', 'YOU NAP IN A HAMMOCK BETWEEN TWO CENTURIES.',
      'THE AGENCY HAS BOOKED YOU A MOTEL. IT IS THE SAME MOTEL IN EVERY ERA. THE ICE MACHINE IS ALWAYS BROKEN.', 'YOU SLEEP. YOU DREAM OF A HORSE TAKING A TEST.',
      'YOU SLEEP IN THE TIME COPIER\'S PAPER TRAY. IT IS WARM. IT SMELLS LIKE TONER AND THE FUTURE.']));
    CS.h = Math.min(CS.due, to);
  }
}

// ---------- investigating ----------
const PROPS = ['A POTTED PLANT', 'THE CURTAIN', 'A GHOST-SHAPED COAT RACK', 'HIS OWN SHEET', 'A VERY THIN LAMP', 'A CARDBOARD CUTOUT OF HIMSELF', 'A SLIGHTLY LARGER GHOST'];
async function investigate(p) {
  const k = await choose(p.who.slice(), Object.assign(pos('witness'), { cancel: 1 }));
  if (k < 0) return null;
  const n = CS.inv[p.id] || 0; CS.inv[p.id] = n + 1;
  await spend(2 + n);
  if (CS.h >= CS.due) return 'time';
  const j = stopOf(p.id);
  if (isHideout(p.id)) {
    if (n === 0) {
      await say(Math.random() < .7 ? HEAR[traitOf(CS.sus, 'voice')] : pick(['YOU JUST MISSED HIM. NO, WAIT. YOU DID NOT. HE IS VERY CLOSE.', 'HE WENT IN THE BACK. HE SAID TO TELL ANYONE WHO ASKS THAT HE WENT IN THE FRONT.']), p.who[k]);
      return null;
    }
    return capture(p);
  }
  if (j >= 0) {
    if (!CS.hot[p.id] && Math.random() < (twistIs('fame') ? .85 : twistIs('quiet') ? 0 : .4)) { CS.hot[p.id] = 1; const [s, hrs] = pick(HOT); sfx('alert'); await say(s); await spend(hrs); if (CS.h >= CS.due) return 'time'; }
    const l = CS.lines[j][k];
    CS.log.push({ at: p.id, s: l.s, trait: l.trait });
    await say(l.s, p.who[k]);
    return null;
  }
  const s = DEAD[(hash(k, p.name.length, CS.route.length + CS.sus.name.length) * DEAD.length) | 0];
  CS.log.push({ at: p.id, s });
  await say(s, p.who[k]);
  return null;
}

// ---------- the dossier ----------
async function dossier() {
  for (;;) {
    UI.dossier(matches(CS.sel).length);
    const opts = TRAITS.map(t => t.name + ': ' + (CS.sel[t.k] || '?')).concat(['SEND TO LINDA', 'FILES', 'BACK']);
    const m = await choose(opts, Object.assign(pos('dossier'), { cancel: 1 }));
    if (m < 0 || m === 7) return;
    if (m < 5) {
      const t = TRAITS[m], v = await choose(['?'].concat(t.vals), Object.assign(pos('trait'), { cancel: 1 }));
      if (v < 0) continue;
      CS.sel[t.k] = v ? t.vals[v - 1] : undefined;
      // a signed warrant only dies if the file now rules its ghost out (clearing a trait to ? is fine), and Linda says so
      if (CS.warrant && !matches(CS.sel).includes(SUS[CS.warrant])) {
        CS.warrant = null; sfx('dingbad');
        await say('YOU CHANGED THE FILE. IT NO LONGER DESCRIBES THE GHOST I SIGNED FOR. I HAVE TORN UP THE WARRANT. SEND ME A NEW ONE.', 'LINDA');
      }
    } else if (m === 5) {
      const ms = matches(CS.sel);
      if (!ms.length) await say('NO GHOST ON FILE LOOKS LIKE THAT. ARE YOU MAKING THEM UP? DO NOT MAKE THEM UP.', 'LINDA');
      else if (ms.length > 1) await say('THAT IS ' + ms.length + ' GHOSTS. I CAN ONLY SIGN FOR ONE. IT IS A BUDGET THING.', 'LINDA');
      else { CS.warrant = ms[0].id; sfx('ding'); await say('WARRANT SIGNED: ' + ms[0].name + '. I DID NOT READ IT. I NEVER READ THEM.', 'LINDA'); return; }
    } else await files();
  }
}
async function files() {
  for (;;) {
    UI.files();
    const i = await choose(SUSPECTS.map(s => s.name), Object.assign(pos('files'), { cancel: 1 }));
    if (i < 0) return;
    UI.file(SUSPECTS[i]);
    await say(SUSPECTS[i].bio);
  }
}

// ---------- travel ----------
async function travel(p) {
  const ds = destsFor(p.id);
  const i = await choose(ds.map(id => PLACE[id].name), Object.assign(pos('travel'), { cancel: 1, dests: ds }));
  if (i < 0) return null;
  const to = PLACE[ds[i]];
  if (!CS.back[to.id] && stopOf(to.id) < 0) CS.back[to.id] = p.id;
  await UI.fax(to);
  if (!twistIs('quiet') && Math.random() < .22) await mishap(to);
  await spend(twistIs('fritz') ? 1 + rnd(10) : 3 + rnd(4) + (twistIs('storm') ? 2 : 0));
  return to;
}
const twistIs = id => CS.twist && CS.twist.id === id;
// something goes wrong in the fax: a choice, some hours, sometimes a free clue
async function mishap(to) {
  const m = pick(MISHAPS), c = await ask(m.s, 'MISHAP', m.o.map(o => o[0]));
  const [, hrs, reward, txt] = m.o[Math.max(0, c)];
  await say(txt);
  if (reward === 'clue') { const l = pick(TCLUE[traitOf(CS.sus, pick(TRAITS).k)]); CS.log.push({ at: to.id, s: l, trait: 1 }); await say(l, 'WITNESS'); }
  if (reward === 'lead') {
    const j = stopOf(to.id);
    await say(j < 0 ? 'SHE SAYS: "YOU ARE GOING THE WRONG WAY." SHE SAYS IT KINDLY.' : j === CS.route.length - 1 ? 'SHE SAYS: "WHERE YOU ARE GOING, HE ALREADY IS. BRING THE PAPERS."' : 'SHE SAYS: "AFTER THIS, HE GOES TO ' + PLACE[CS.route[j + 1]].name + '."', 'FORTUNE TELLER');
  }
  if (hrs < 0) CS.h = Math.max(0, CS.h + hrs); else await spend(hrs);
}

// ---------- the case loop ----------
async function arriveAt(p, dark) {
  CS.at = p.id;
  if (!WMETA.stamps.includes(p.id)) { WMETA.stamps.push(p.id); saveWM(); }
  await UI.arrive(p, dark);
  if (!CS.seen[p.id]) { CS.seen[p.id] = 1; await say(p.sit); }
}
async function playCase() {
  await UI.fax(CS.from); await spend(2);
  await arriveAt(CS.from);
  for (;;) {
    if (CS.h >= CS.due) return 'time';
    const p = PLACE[CS.at];
    UI.place(p);
    const m = await choose(['INVESTIGATE', 'TRAVEL', 'DOSSIER', 'NOTES'], Object.assign(pos('cmd'), { cmd: 1 }));
    let r = null;
    if (m === 0) r = await investigate(p);
    else if (m === 1) { const to = await travel(p); if (to) await arriveAt(to, 1); }
    else if (m === 2) await dossier();
    else {
      const ns = CS.log.filter(l => l.trait || l.at === CS.at);
      if (twistIs('audit')) await say('YOUR NOTEBOOK IS WITH ACCOUNTING. THEY SENT YOU A RECEIPT FOR IT. THE RECEIPT IS BLANK.');
      else if (!ns.length) await say('YOUR NOTEBOOK IS EMPTY. YOU DREW A HORSE IN IT. IT IS NOT A GOOD HORSE.');
      else for (const l of ns) await say(l.s, l.trait ? 'ABOUT HIM' : 'HERE');
    }
    if (r) return r;
  }
}

// ---------- capture ----------
const CAUGHT = {
  herr: 'HE YODELS ONE LAST TIME. THE ALPS YODEL BACK FROM ACROSS TIME. HE GOES QUIETLY.',
  junior: 'HE ASKS IF HE CAN CALL HIS MOM. HIS MOM IS ALSO SPOOKY GHOST. GERALD THE CRAB HANDS OVER THE LOOT.',
  esq: 'HE SAYS "I WILL BE REPRESENTING MYSELF." HE LOSES. TO HIMSELF. HE OBJECTS. HE OVERRULES IT.',
  cowboy: 'HE TIPS HIS STETSON. IT IS STILL FULL OF SOUP. YOU ARE NOW ALSO SOUP.',
  spooke: 'HE MIMES BEING TRAPPED IN A BOX. YOU PUT HIM IN A REAL BOX. HE LOOKS RELIEVED.',
  dj: 'HE DROPS THE MIC. THEN HIS KEYS. THEN THE LOOT. "MY BAD."',
  sultan: 'HE ORDERS HIS ARMY TO SEIZE YOU. HIS ARMY IS THE SHOPPING CART. IT ROLLS AWAY WITHOUT HIM.',
  doc: 'HE SCREAMS "IT\'S ALIVE!" ABOUT NOTHING IN PARTICULAR. THE CRAB TESTIFIES AGAINST HIM FOR A REDUCED SENTENCE.',
  evil: 'HE SAYS "CURSES." THEN "SORRY. THAT WAS RUDE." EVEN HIS EVIL IS POLITE.',
  baron: 'HE DEMANDS TO BE ARRESTED BY SOMEONE OF NOBLE BIRTH. YOU SAY YOU ARE A RANK. HE ACCEPTS.',
  noppera: 'HE SHOWS YOU HIS FACELESS FACE, TO TERRIFY YOU. IT IS A FACE. IT IS SMILING. HE ASKS IF YOU WERE SCARED. YOU SAY YES. HE GOES QUIETLY, DELIGHTED.',
  astro: 'HE SAYS "HOUSTON, WE HAVE A PROBLEM." HOUSTON SAYS "WE KNOW. IT IS YOU." HE COMES DOWN QUIETLY.',
  grandpa: 'HE SAYS HE WILL GO QUIETLY IF YOU LISTEN TO ONE STORY. THE STORY IS FOUR HOURS LONG. HE GOES QUIETLY. YOU DO NOT.',
  idol: 'THE IDOL BOWS AND THANKS THE FANS. THE CRAB CRIES. THE CRAB WAS THE WHOLE FAN CLUB.',
  coach: 'HE BLOWS THE KAZOO. "TAKE A KNEE, AGENT." YOU DO NOT. HE TAKES A KNEE HIMSELF. HE GOES QUIETLY, DOING LAPS AROUND YOU.',
  spookdini: 'YOU CUFF HIM. HE ESCAPES. YOU CUFF HIM AGAIN. HE ESCAPES. THEN HE ASKS HOW YOUR DAY WAS. YOU TELL HIM. FOR AN HOUR. HE CANNOT GET AWAY.',
  count: 'HE HISSES AND SWIRLS HIS CAPE. IT IS A COSTUME-SHOP CAPE. IT STICKS TO THE SHEET. HE IS NOW WRAPPED UP LIKE A BURRITO. HE GOES QUIETLY, EMBARRASSED.',
  brah: 'HE SAYS "TOTALLY FAIR, BRAH." HE HANDS OVER THE LOOT AND A GLASS OF OCEAN. IT IS MILK.',
};
async function capture(p) {
  const s = CS.sus;
  if (s.final) return finale(p);
  sfx('alert'); UI.capture(p, s);
  await say('YOU CORNER ' + s.name + ' BEHIND ' + pick(PROPS) + '!');
  if (CS.warrant === s.id) {
    sfx('caught');
    await say((CAUGHT[s.id] || 'HE GOES QUIETLY. HE HAS BEEN PRACTICING.').replace('A RANK', 'A ' + RANKS[rankOf()]));
    WMETA.caught[s.id] = (WMETA.caught[s.id] || 0) + 1;
    await say('THE ' + CS.item + ' IS RECOVERED. IT IS SLIGHTLY DAMP. EVERYTHING HE TOUCHES IS.');
    return 'win';
  }
  sfx('dingbad');
  if (!CS.warrant) await say('"MAY I SEE YOUR WARRANT?" YOU DO NOT HAVE ONE. HE LEAVES ON HIS ' + traitOf(s, 'ride') + '. SLOWLY. LEGALLY, YOU MAY ONLY WATCH.');
  else await say('YOUR WARRANT IS FOR ' + SUS[CS.warrant].name + '. THIS IS ' + s.name + '. HE IS RELEASED WITH AN APOLOGY AND A MUFFIN BASKET.');
  return 'escape';
}

// ---------- the last case ----------
async function finale(p) {
  const s = CS.sus, G = 'SPOOKY GHOST';
  music(null); UI.lounge(p, s);
  await wait(40);
  await say('A SPOTLIGHT. A STOOL. A GHOST IN A FEDORA, SINGING TO NINE EMPTY TABLES.');
  if (CS.warrant !== s.id) {
    await say('GOOD EVENING. YOU DO NOT HAVE THE PAPERS. THAT IS ALL RIGHT. NOBODY EVER DOES.', G);
    await say('HE TAPS TWICE IN SHOES HE CANNOT WEAR, AND IS GONE.');
    return 'escape';
  }
  await say('GOOD EVENING. PAUSE FOR APPLAUSE.', G);
  await wait(70);
  await say('THAT WAS THE PAUSE. YOU DID NOT CLAP. THAT IS FINE. SHE DID NOT EITHER.', G);
  await say('YOU ARE FROM HER. I KNEW SHE WOULD SEND SOMEBODY. I HOPED IT WOULD BE HER. IT IS NEVER HER. SHE SENDS PEOPLE. THAT IS WHAT SHE DOES, IN EVERY ONE OF THEM.', G);
  await say('THE PHOTO? IT WAS TAKEN HERE. THAT TABLE. 1987. ONE OF THE HERS SAT RIGHT THERE. SHE DID NOT CLAP. SHE STAYED, THOUGH. TO THE END OF THE SET.', G);
  await say('THE OTHER ONES IN YOUR FILE. THE YODELER. THE BOY WITH THE CRAB. THEY ARE ME. OTHER ME. EVERY ONE OF US STEALS SOMETHING STUPID, SO SHE WILL SEND SOMEONE. SO SHE WILL LOOK.', G);
  const c = await ask('ONE MORE SONG, AGENT? THEN I COME QUIETLY. I ALWAYS COME QUIETLY.', G, ['LET HIM SING', 'ARREST HIM NOW']);
  if (c === 0) {
    WMETA.ending = 'song';
    music('grecep'); mus.rate = .8; if (UI.song) UI.song();
    await say('HE SINGS. IT IS NOT GOOD. IT IS NOT BAD. IT IS ONE MAN, ON ONE STOOL, MEANING ALL OF IT.');
    await say('YOU REALIZE YOU ARE SITTING AT THE TABLE. YOU DO NOT REMEMBER SITTING DOWN.');
    await say('WHEN IT ENDS, YOU CLAP. HE LOOKS AT YOU LIKE NOBODY HAS DONE THAT IN TWELVE REALITIES.');
    mus.rate = 1;
  } else {
    WMETA.ending = 'cuffs';
    await say('HE HOLDS OUT HIS WRISTS. THE CUFFS GO RIGHT THROUGH. YOU BOTH PRETEND THEY DID NOT.');
  }
  await say('THANK YOU. YOU HAVE BEEN A WONDERFUL AUDIENCE. YOU HAVE BEEN THE ONLY AUDIENCE.', G);
  return 'win';
}

// ---------- Linda's office ----------
async function briefing() {
  music('office'); UI.office(); await fadeIn();
  const L = 'LINDA', nm = WMETA.name;
  if (CS.final) {
    await say('AGENT ' + nm + '. CLOSE THE DOOR.', L);
    await say('A PHOTO WAS TAKEN FROM MY DESK. LAST NIGHT. FROM THIS OFFICE. IN THIS CENTURY. THAT HAS NEVER HAPPENED.', L);
    await say('WHO IS IN THE PHOTO IS NOT RELEVANT. I DO NOT KNOW WHO IS IN THE PHOTO. GET IT BACK.', L);
    await say('THE SUSPECT IS SPOOKY GHOST. THE ORIGINAL. HE WEARS A FEDORA. HE CROONS. HE DRINKS MARTINIS, OR THINKS HE DOES. YOU WILL HAVE TO PROVE THE REST.', L);
    await say('SUNDAY, 5 PM. AND AGENT. IF HE SAYS ANYTHING, DO NOT WRITE IT DOWN.', L);
    return;
  }
  if (WMETA.done) await say(pick(['AGENT ' + nm + '. THE PHOTO IS ON MY DESK. WE DO NOT DISCUSS THE PHOTO. HERE IS A CASE.', 'AGENT ' + nm + '. THE OTHER ONES ARE STILL STEALING. HE SAID WHY. I WAS NOT LISTENING. GO.', 'AGENT ' + nm + '. OVERTIME. THE PAY IS THE SAME. THE TIME IS OVER.']), L);
  else await say(pick(['AGENT ' + nm + '. SIT. NOT THERE.', 'AGENT ' + nm + '. YOU ARE LATE. YOU ARE ALSO EARLY. IT IS A TIME AGENCY.', 'AGENT ' + nm + '. GOOD. YOU ARE STILL ALIVE. THAT SAVES ME A FORM.']), L);
  await say(CS.item + ' HAS BEEN STOLEN FROM ' + CS.from.name + ', ' + CS.from.when + '.', L);
  await say('A SPOOKY GHOST WAS SEEN AT THE SCENE. ONE OF THEM. THERE ARE SEVERAL. IT IS A WHOLE THING.', L);
  await say('SUSPECT\'S GENDER: GHOST.', L);
  if (CS.twist) { sfx('alert'); await say(CS.twist.brief, 'LINDA - ' + CS.twist.tag); }
  if (!WMETA.solved && !WMETA.lost) {
    await say('ASK WITNESSES. THEY WILL TELL YOU WHERE AND WHEN HE WENT NEXT, AND WHAT HE LOOKED LIKE.', L);
    await say('PUT HIS LOOKS IN THE DOSSIER. WHEN ONLY ONE GHOST MATCHES, SEND IT TO ME AND I SIGN THE WARRANT. NO WARRANT, NO ARREST. WE ARE A BUSINESS.', L);
    await say('IF THE WITNESSES KNOW NOTHING, YOU WENT THE WRONG WAY. GO BACK.', L);
  }
  await say('BRING HIM IN BY ' + dueStr() + '. THE TIME COPIER IS DOWN THE HALL. TRY NOT TO GET FAXED INTO A WALL.', L);
}
async function debrief(r) {
  music('office'); UI.office({ photo: CS.final && r === 'win' ? (WMETA.ending === 'song' ? 'up' : 'down') : 0 }); await fadeIn();
  const L = 'LINDA';
  if (r === 'win') {
    const old = rankOf();
    if (CS.final) { WMETA.done = 1; WMETA.solved++; saveWM(); return; }
    WMETA.solved++; if (!WMETA.loot.includes(CS.item)) WMETA.loot.push(CS.item);
    WMETA.best = Math.max(WMETA.best, CS.due - CS.h); if (CS.twist && CS.twist.hard) WMETA.medals++;
    saveWM();
    await say(pick(['GOOD. THE ' + CS.item + ' IS BACK. WE ARE BILLING HIM FOR SHIPPING.', 'ACCEPTABLE. I HAVE SEEN WORSE AGENTS. I HAVE FIRED THEM.', 'HE IS IN HOLDING. HOLDING IS A CLOSET. HE SEEMS TO LIKE IT.']), L);
    if (CS.twist && CS.twist.hard) { sfx('get'); await say('YOU SOLVED IT UNDER ' + CS.twist.tag + ' CONDITIONS. THAT IS A COMMENDATION. IT IS A STICKER. I PUT IT ON YOUR FILE.', L); }
    if (rankOf() > old) { sfx('get'); await say('YOU ARE NOW A ' + RANKS[rankOf()] + '. THE PAY IS THE SAME. THE TITLE IS LONGER.', L); }
    if (!WMETA.done && WMETA.solved >= FINAL_AT) await say('DO NOT GO HOME TONIGHT. I MAY NEED YOU. FOR A PERSONAL MATTER. THAT IS NOT PERSONAL.', L);
  } else {
    WMETA.lost++; saveWM();
    if (r === 'time') await say('IT IS SUNDAY. 5 PM. SOMEWHERE IN TIME, ' + CS.sus.name + ' IS TAKING A BOW. WITH OUR ' + CS.item + '.', L);
    await say(pick(['THAT IS COMING OUT OF YOUR CHECK. YOUR CHECK IS A COUPON.', 'I DID NOT SEE THAT. I AM CHOOSING NOT TO HAVE SEEN THAT.', 'FILE IT AS A LOSS. FILE IT UNDER "YOU."']), L);
  }
}
// the evidence shelf: every recovered item, with Linda's opinion of the collection
async function shelf() {
  const n = WMETA.loot.length;
  if (!n) return say('THE EVIDENCE SHELF IS EMPTY. I HAD IT DUSTED ANYWAY.', 'LINDA');
  for (let i = 0; i < n; i += 3) await say(WMETA.loot.slice(i, i + 3).join('. ') + '.', 'EVIDENCE SHELF');
  await say(n >= ITEMS.length ? 'EVERY ITEM. THE SHELF IS FULL. I AM HAVING A SECOND SHELF BUILT. FOR YOU TO FILL. NO PRESSURE.' : n + ' OF ' + ITEMS.length + '. THE REST ARE STILL OUT THERE. SOMEWHERE. SOMEWHEN.', 'LINDA');
}

// the records room: shelf, passport, most wanted, service record
async function records() {
  for (;;) {
    const c = await choose(['EVIDENCE SHELF', 'PASSPORT', 'MOST WANTED', 'SERVICE RECORD', 'BACK'], Object.assign(pos('next'), { cancel: 1 }));
    if (c < 0 || c === 4) return;
    if (c === 0) await shelf();
    if (c === 1) {
      const all = PLACES.concat([LOUNGE]), got = all.filter(p => WMETA.stamps.includes(p.id)), left = shuffle(all.filter(p => !got.includes(p)));
      await say(got.length + ' OF ' + all.length + ' ERAS STAMPED.', 'PASSPORT');
      if (!left.length) await say('EVERY PAGE IS FULL. THE PASSPORT OFFICE HAS ASKED YOU TO STOP. THEY ARE IN 1640. THEY ARE TIRED.', 'LINDA');
      else await say((left.length <= 3 ? 'STILL MISSING: ' : 'NEVER BEEN: ') + left.slice(0, 3).map(p => p.name).join(', ') + '.', 'PASSPORT');
    }
    if (c === 2) {
      const gs = SUSPECTS.filter(s => !s.final), got = gs.filter(s => WMETA.caught[s.id]);
      await say(got.length + ' OF ' + gs.length + ' GHOSTS BOOKED.', 'MOST WANTED');
      for (let i = 0; i < got.length; i += 3) await say(got.slice(i, i + 3).map(s => s.name + ' X' + WMETA.caught[s.id]).join('. ') + '.', 'BOOKED');
      if (got.length < gs.length) await say('STILL AT LARGE: ' + (gs.length - got.length) + '. THEY ARE OUT THERE. STEALING STUPID THINGS.', 'LINDA');
    }
    if (c === 3) {
      await say('AGENT ' + WMETA.name + ', ' + RANKS[rankOf()] + '. SOLVED ' + WMETA.solved + '. LOST ' + WMETA.lost + '. COMMENDATIONS ' + WMETA.medals + '.', 'SERVICE RECORD');
      await say(WMETA.best ? 'FASTEST SOLVE: ' + WMETA.best + ' HOURS TO SPARE.' : 'NO SOLVES YET. THE FILE IS MOSTLY WHITESPACE.', 'SERVICE RECORD');
    }
  }
}

// ---------- ending ----------
async function ending() {
  music(null);
  const L = 'LINDA';
  await say('YOU ARE BACK. YOU HAVE THE PHOTO.', L);
  await say('DID HE SAY ANYTHING.', L);
  const c = await choose(['HE SAID GOOD EVENING.', 'NO.', 'HE SANG.'], pos('ending'));
  await wait(40);
  await say(['GOOD EVENING.', 'GOOD.', 'OF COURSE HE DID.'][c], L);
  await wait(60);
  await say('...WAS IT ANY GOOD?', L);
  await wait(50);
  await say('DO NOT ANSWER THAT. FILE IT.', L);
  await fadeOut();
  music('gend');
  await UI.card(['THE PHOTO IS BACK', 'ON HER DESK.'], 150);
  await UI.card(WMETA.ending === 'song' ? ['FACE UP.'] : ['FACE DOWN.'], 120);
  await UI.card(['SOMEWHERE IN 1987,', 'A GHOST FINISHES A SET', 'TO ONE FULL TABLE.'], 200, 'red');
  await UI.card(['WHEN ON EARTH IS', 'SPOOKY GHOST?', '', 'CASE CLOSED', 'AGENT ' + WMETA.name, RANKS[5], '', '(C)1999 PRETEND CO.']);
}

// ---------- career ----------
async function signIn() {
  if (WMETA.name) {
    const c = await choose(['AGENT ' + WMETA.name, 'NEW AGENT'], Object.assign(pos('signin'), { cancel: 1 }));
    if (c < 0) return false;
    if (c === 0) return true;
  }
  const name = await UI.nameEntry();
  WMETA = Object.assign(FRESH(), { boots: WMETA.boots, name }); saveWM();
  return true;
}
async function careerLoop() {
  for (;;) {
    makeCase();
    await fadeOut(); await briefing();
    await fadeOut(); UI.dark();
    const r = await playCase();
    await fadeOut();
    await debrief(r);
    if (CS.final && r === 'win') { await ending(); await fadeOut(); return; }
    for (;;) {
      const c = await choose(['NEXT CASE', 'RECORDS', 'CLOCK OUT'], pos('next'));
      if (c === 1) { await records(); continue; }
      if (c === 2) { await say('GO HOME. COME BACK. THOSE ARE THE ONLY TWO THINGS.', 'LINDA'); await fadeOut(); return; }
      break;
    }
  }
}
