'use strict';
// ================= GATEBOX 2, PHASE 6: CONTENT =================
// Last jobs (every ending is something you plan, pay for and pull off), things to spend money on,
// RERUN (the drug), gigs on the Board, and more kinds of trouble. Rules are in gbmore2.js.
// Choice effects used here on top of gbdeep's: plan (a step is done, worth n), tally (finale points),
// finFight (settle this stage with a fight), rr (district Rerun level), habit, dose, toss (lose contraband), mult (gig pay).

// New art asks for its own name and uses the old picture until it exists.
const CG_FALLBACK = {
  cg_fin_table: 'cg_heist', cg_fin_hearing: 'cg_boardroom', cg_fin_gate: 'cg_riot', cg_fin_charter: 'cg_front',
  cg_fin_signal: 'cg_awakening', cg_fin_road: 'bg_i80', cg_fin_menu: 'bg_gordita', cg_newyear: 'cg_broadcast', cg_rerun: 'bg_tenement_care',
};

// ---- Last jobs ----
// Three steps, then a night in three parts. 4 of 6 points on the night wins it.
const PLANS = {
  syndicate: {
    name: 'THE EMPTY CHAIR', cg: 'cg_fin_table', at: 'baja',
    win: `The chair scrapes. You sit down in it. Nobody says anything, and then everybody does, all at once, about money.`,
    lose: `They let you leave. That's the insult. The chair's still empty, and everybody saw you look at it.`, loseFx: { cr: -300, heat: 12, stress: 15 },
    steps: [
      { at: 'mall', go: 'BUY THE STALLS', title: 'THE EMPTY CHAIR, 1: THE STALLS', cg: 'bg_mall',
        pages: [['', `The Rust-Claw had a boss once. There's a table in the Sluice with an empty chair at the end, and nobody's sat in it for two years. Before you can, the mall has to pay you instead of nobody.`]],
        choices: [
          { t: `Buy their debts. All of them.`, fx: { cost: 600, plan: 2, rep: { crime: 4, union: 3 } }, say: [['', `Eleven stall owners owe you now instead of somebody worse. You charge them half. They keep checking the paper for the trick.`]] },
          { t: `Walk the row and talk.`, check: { s: ['charm', 'nerve'], dc: 118, pass: { fx: { plan: 2 }, say: [['', `By the end of the row people are nodding before you get there. Word walked faster than you did.`]] }, fail: { fx: { stress: 8 }, say: [['', `Tama hears you out, pours you a tea, and says no for all eleven of them.`]] } } },
          { t: `Break one shutter. Just one.`, fx: { plan: 1, heat: 14, st: { sin: 5 }, rep: { union: -8 } }, say: [['', `It's enough. Everybody pays. Nobody says hi to you anymore on that side of the escalator.`]] } ] },
      { at: 'baja', go: 'MEET KIKI', title: 'THE EMPTY CHAIR, 2: THE ROAD', cg: 'bg_baja',
        pages: [['kiki', `So you want the chair. Cute. Whoever has the chair has to keep my road open. What does that look like when it's you?`]],
        choices: [
          { t: `Pay the checkpoints for a year.`, fx: { cost: 500, plan: 2, aff: { kiki: 6 } }, say: [['kiki', `A year. In advance. Okay. Okay, boss. I'm trying it out. Boss. I hate it.`]] },
          { t: `Drive the next run yourself.`, check: { s: ['nerve', 'grit'], dc: 122, pass: { fx: { plan: 2, aff: { kiki: 10 } }, say: [['kiki', `You took the drain curve at ninety. I closed my eyes. I never close my eyes.`]] }, fail: { fx: { hp: -18, cr: -80 }, say: [['', `You put the van in a wall. A soft wall, but a wall. Kiki makes you walk home so you can think about it.`]] } } },
          { t: `Tell her the road's hers. No cut.`, fx: { plan: 1, aff: { kiki: 14 } }, say: [['kiki', `...Huh. The last guy never figured that out.`]] } ] },
      { at: 'spire', go: 'VISIT GANT', title: 'THE EMPTY CHAIR, 3: THE LAW', cg: 'bg_spire',
        pages: [['gant', `I know what's happening Friday. Everybody knows. I can be on the other side of the district that night, or I can be at the door. What am I doing Friday?`]],
        choices: [
          { t: `Getting your roof fixed.`, fx: { cost: 400, plan: 2, aff: { gant: 8 } }, say: [['gant', `My kids' room leaks. How did you know my kids' room leaks? ...Fine. Other side of the district.`]] },
          { t: `Your job. Just slowly.`, check: { s: ['wit', 'charm'], dc: 124, pass: { fx: { plan: 2 }, say: [['gant', `Slowly. I can do slowly. I've been doing slowly for nineteen years.`]] }, fail: { fx: { heat: 10 }, say: [['gant', `I'm gonna pretend I didn't hear that. You've got maybe a day before I stop pretending.`]] } } },
          { t: `Whatever you want. I'm not hiding.`, fx: { plan: 1, heat: 6, st: { nerve: 2 } }, say: [['', `He looks at you a while. "Okay," he says. You have no idea which okay that was.`]] } ] },
    ],
    finale: [
      { title: 'THE TABLE', pages: [['', `Midnight in the Sluice. The table's an old freight door. Nine people, nine coats, one empty chair. Vex has her boots up on it. Nobody's told her to move them.`]],
        choices: [
          { t: `Put the ledger on the table.`, check: { s: ['wit', 'charm'], dc: 150, pass: { fx: { tally: 2 }, say: [['', `You read out who owes what. You read out what you're forgiving. By the third page people have sat up.`]] }, fail: { fx: {}, say: [['', `You lose your place on page two. Somebody laughs. It's the kind of laugh that decides things.`]] } } },
          { t: `Pay for everybody's year.`, fx: { cost: 800, tally: 1 }, say: [['', `Nine envelopes. They count them in front of you. It's rude and you let them.`]] },
          { t: `Wait for someone to offer.`, care: 1, fx: { stress: 6 }, say: [['', `Nobody offers.`]] } ] },
      { title: 'THE OTHER NAME', pages: [['', `An older man at the far end clears his throat. "There's another name. Somebody younger, somebody cheaper." He slides a photo across. It's a kid from the Stacks. They're maybe sixteen.`]],
        choices: [
          { t: `"Nobody that age sits here."`, check: { s: ['nerve', 'charm'], dc: 152, pass: { fx: { tally: 2, rep: { union: 6 } }, say: [['', `You put the photo in your own coat. Nobody asks for it back. That's a rule now, apparently. Your first one.`]] }, fail: { fx: { tally: 1 }, say: [['', `They drop it. They don't agree with you, they just drop it. You remember who looked away.`]] } } },
          { t: `Look at him until he stops.`, check: { s: ['grit', 'sin'], dc: 140, pass: { fx: { tally: 2 }, say: [['', `It takes eleven seconds. You count. He puts the photo back in his pocket and then takes it out again and gives it to you.`]] }, fail: { fx: {}, say: [['', `He looks right back. He's been doing this since before the city had a second floor.`]] } } },
          { t: `Say nothing.`, care: 1, fx: { st: { sin: 4 } }, say: [['', `The photo stays on the table for the rest of the night, face up.`]] } ] },
      { title: 'THE BOOTS', pages: [['vex', `Pretty. All of it. Real pretty. My boots are still on your chair, though.`]],
        choices: [
          { t: `Move them for her. (FIGHT)`, fx: { finFight: 'vex' }, say: [['vex', `Finally.`]] },
          { t: `Offer her the chair next to it.`, check: { s: ['charm', 'wit'], dc: 156, pass: { fx: { tally: 2, aff: { vex: 12 } }, say: [['vex', `Next to it. ...Nobody ever asked if I wanted to sit down. Yeah. Move over.`]] }, fail: { fx: {}, say: [['vex', `I don't sit next to things.`]] } } },
          { t: `Stand. You don't need a chair.`, care: 1, fx: { tally: 1 }, say: [['', `It gets a laugh. A good one, mostly. She doesn't move her boots.`]] } ] },
    ],
  },
  executive: {
    name: 'THE HEARING', cg: 'cg_fin_hearing', at: 'spire',
    win: `The light over you turns from white to gold. It's a slightly nicer bulb. Everybody stands up, so you do too.`,
    lose: `"We'll keep your file open," says somebody you can't see. The light goes off. You find the door by feel.`, loseFx: { comp: -12, stress: 18 },
    steps: [
      { at: 'spire', go: 'SEE HECTOR', title: 'THE HEARING, 1: A SPONSOR', cg: 'cg_boardroom',
        pages: [['hector', `Nobody applies for the forty-first floor. Somebody says your name in a room you're not in. I can be in the room. I'm just asking what I say when they ask what's in it for me.`]],
        choices: [
          { t: `A fee. A normal, legal fee.`, fx: { cost: 500, plan: 2, aff: { hector: 6 } }, say: [['hector', `"Consulting." Love it. It's not even a crime. That's what's so great about it.`]] },
          { t: `The truth: I'm better at this than you.`, check: { s: ['wit', 'nerve'], dc: 120, pass: { fx: { plan: 2 }, say: [['hector', `...Ow. Okay. No, you are. I'll say that. I'll say it nicer.`]] }, fail: { fx: { stress: 8, aff: { hector: -6 } }, say: [['hector', `Great feedback. I'm gonna need some time with that feedback.`]] } } },
          { t: `Say he taught me everything.`, fx: { plan: 1, aff: { hector: 10 } }, say: [['hector', `I did, though. Didn't I? I kind of did.`]] } ] },
      { at: 'pods', go: 'FIX THE NUMBERS', title: 'THE HEARING, 2: THE QUOTA', cg: 'bg_pods',
        pages: [['', `They want a number: forty more enrolled by the hearing. There's a list of forty people who are behind on rent. There's also a storeroom with forty empty pods nobody has inventoried since spring.`]],
        choices: [
          { t: `Enroll the storeroom.`, check: { s: ['wit', 'chrome'], dc: 124, pass: { fx: { plan: 2, st: { wit: 2 } }, say: [['', `Forty empty pods are now forty satisfied residents. They have names. One of them is named after the dog.`]] }, fail: { fx: { heat: 12, comp: -6 }, say: [['', `The system asks for a pulse. You hadn't thought about a pulse.`]] } } },
          { t: `Enroll the list.`, fx: { plan: 2, d: { podQuota: 12, unrest: 8 }, rep: { corp: 6, rebel: -14, union: -14 }, st: { sin: 8 } }, say: [['', `It takes one afternoon. They were all very tired. Several of them thanked you.`]] },
          { t: `Pay the forty people's rent.`, fx: { cost: 700, plan: 1, deed: 'mercy', rep: { union: 10 } }, say: [['', `You report the number as "retention." Technically nobody left. It's not what they asked for. It's a number, though.`]] } ] },
      { at: 'spire', go: 'TEA WITH LINDA-09', title: 'THE HEARING, 3: LINDA', cg: 'cg_boardroom',
        pages: [['linda', `If they promote you, you'll be in the office next to mine. I'd like to know who that is. Not the file. I wrote the file.`]],
        choices: [
          { t: `Tell her about the drip.`, check: { s: ['charm', 'wit'], dc: 122, pass: { fx: { plan: 2, aff: { linda: 10 } }, say: [['linda', `On your left foot. Every night. ...Mine was the right. Please don't repeat that.`]] }, fail: { fx: { stress: 6 }, say: [['linda', `That's a very nice story. It's fine. We'll try again next week.`]] } } },
          { t: `Bring a gift that costs too much.`, fx: { cost: 350, plan: 2, aff: { linda: 6 } }, say: [['linda', `This is a bribe. It's also a very good pen. I'll be reporting one of those things.`]] },
          { t: `"Whoever you need it to be."`, fx: { plan: 1, auth: -10 }, say: [['linda', `Yes. That's what I said, too.`]] } ] },
    ],
    finale: [
      { title: 'THE FIRST QUESTION', pages: [['', `A black room with three rows of desks going up into the dark. One light, on you. A voice says: "In your own words, what is the Undercity for?"`]],
        choices: [
          { t: `"It holds the building up."`, check: { s: ['wit', 'charm'], dc: 154, pass: { fx: { tally: 2 }, say: [['', `Silence. Then pens. A lot of pens. You said something they've all thought and never written down.`]] }, fail: { fx: {}, say: [['', `"That's structural," says the voice. "We asked what it's for."`]] } } },
          { t: `Read them the approved answer.`, care: 1, fx: { tally: 1, auth: -4 }, say: [['', `You say it perfectly. So did the last nine people. You can hear them checking a box.`]] },
          { t: `"People live there."`, check: { s: ['nerve', 'charm'], dc: 160, pass: { fx: { tally: 2, rep: { union: 6 } }, say: [['', `Somebody in the top row coughs, or laughs. "Noted," the voice says, a little slower than before.`]] }, fail: { fx: { comp: -4 }, say: [['', `"Reside," says the voice. "The word is reside."`]] } } } ] },
      { title: 'THE NAME', pages: [['', `"You'll have a reduction target. We'd like to see one now." A sheet lights up in front of you: everybody you know down there, in alphabetical order. A pen comes out of the desk by itself.`]],
        choices: [
          { t: `Cut a whole committee up here instead.`, check: { s: ['wit', 'nerve'], dc: 158, pass: { fx: { tally: 2, deed: 'mercy' }, say: [['', `You cut Committee Eleven. It turns out Committee Eleven is the third row. They take it surprisingly well. The first two rows are thrilled.`]] }, fail: { fx: { comp: -6 }, say: [['', `"That committee is in this room," says the voice.`]] } } },
          { t: `Cross out a name.`, care: 1, fx: { tally: 2, deed: 'snitch', st: { sin: 10 } }, say: [['', `You cross one out. It isn't hard. That's what you'll remember about it: that the pen was good, and it wasn't hard.`]] },
          { t: `Cross out your own.`, fx: { tally: 1, stress: 10 }, say: [['', `Nobody's done that before. They have to look up whether it counts.`]] } ] },
      { title: 'THE LAST QUESTION', pages: [['linda', `I have one. Off the record. If you get the office and the window... will you look down?`]],
        choices: [
          { t: `"Every morning."`, check: { s: ['charm', 'nerve'], dc: 150, pass: { fx: { tally: 2 }, say: [['linda', `...I'll have them turn the desk around. No further questions. It's fine.`]] }, fail: { fx: {}, say: [['linda', `I said that too. I meant it too.`]] } } },
          { t: `"No."`, fx: { tally: 1, st: { sin: 4 } }, say: [['linda', `Honest. We'll take it.`]] },
          { t: `Ask what the correct answer is.`, care: 1, fx: { auth: -5 }, say: [['linda', `That's what I was afraid of.`]] } ] },
    ],
  },
  revolution: {
    name: 'THE GATE', cg: 'cg_fin_gate', at: 'spire',
    win: `The gate doesn't break. It just stops deciding. It slides open like a door in a store, and everybody stands there for a second, because nobody planned what to do about an open door.`,
    lose: `The gate holds. Everybody goes home different ways, like you practiced. Two people don't make it home for three days.`, loseFx: { heat: 25, hp: -20, d: { unrest: -14 } },
    steps: [
      { at: 'foundry', go: 'TALK TO THE FLOOR', title: 'THE GATE, 1: THE WRENCHES', cg: 'bg_foundry',
        pages: [['kuroda', `Sera's people have words. My people have wrenches. They don't like each other. You want them at the same gate on the same night? Then you tell me why my line should stand next to hers.`]],
        choices: [
          { t: `Because they'll be shot at separately.`, check: { s: ['charm', 'nerve'], dc: 122, pass: { fx: { plan: 2, aff: { kuroda: 8 } }, say: [['kuroda', `Hm. That's not inspiring. It's right, though. I'll take right.`]] }, fail: { fx: { stress: 8 }, say: [['kuroda', `Shorter. Try it shorter. Come back when it's shorter.`]] } } },
          { t: `Strike fund. Here. Count it.`, fx: { cost: 600, plan: 2, rep: { union: 6 } }, say: [['kuroda', `Nobody ever brought the money first. They always bring the song first.`]] },
          { t: `Put one of hers on every press.`, fx: { plan: 1, d: { unrest: 6 } }, say: [['', `By Friday two of them are arguing about welding and one of them has moved in with a crane operator.`]] } ] },
      { at: 'pods', go: 'GET INSIDE', title: 'THE GATE, 2: THE SLEEPERS', cg: 'bg_pods',
        pages: [['dez', `If you open the gate and don't open these, you've just made a bigger room. There's a master release. I was asleep forty feet from it for six years. I can show you. I'd rather not go in, though.`]],
        choices: [
          { t: `Wire the release yourself.`, check: { s: ['chrome', 'wit'], dc: 124, pass: { fx: { plan: 2 }, say: [['', `Four wires and a relay. It'll wait for your signal. All the way down the row, people smile in their sleep.`]] }, fail: { fx: { hp: -14, heat: 10 }, say: [['', `It bites. A coolant alarm goes off somewhere, politely. You run.`]] } } },
          { t: `Hire Niko's hands.`, fx: { cost: 350, plan: 2, aff: { niko: 6 } }, say: [['niko', `Done. It took nine minutes. I'm charging you for the other fifty-one because of the vibe in there.`]] },
          { t: `Go in with Dez. Slowly.`, fx: { plan: 1, stress: 10, aff: { dez: 14 } }, say: [['dez', `That one was mine. It's so small. I remembered it bigger. ...Okay. The box is over here.`]] } ] },
      { at: 'vault', go: 'BOOK THE SHOW', title: 'THE GATE, 3: THE SIGNAL', cg: 'cg_broadcast',
        pages: [['face', `Okay so, everybody has to move at the same time, right? And nobody can know the time. So I say a thing on the show. A normal thing. What's the thing? It has to be something I'd never say. That's hard, I say a lot of things.`]],
        choices: [
          { t: `"No further questions."`, check: { s: ['wit', 'charm'], dc: 118, pass: { fx: { plan: 2, aff: { face: 6 } }, say: [['face', `Oh, that's good. I've never once been out of questions. Okay. When you hear that, go.`]] }, fail: { fx: { stress: 6 }, say: [['face', `I tried it and I kept going. I said "no further questions, except." I'm sorry, man. Let me practice.`]] } } },
          { t: `Buy him an hour with no jammer.`, fx: { cost: 400, plan: 2 }, say: [['face', `A whole hour? With the top of the signal? You guys are gonna hear my actual voice. I'm kind of nervous.`]] },
          { t: `Just let him be himself.`, fx: { plan: 1 }, say: [['face', `I'll say "good evening." I always lose the G to the jammer. If you hear the G, that's it. That's the revolution.`]] } ] },
    ],
    finale: [
      { title: 'GOOD EVENING', pages: [['', `Five to one. The whole ramp is full of people pretending to be on their way somewhere. Every TV on the wall fuzzes, clears, and Face says it. Nobody moves. They're all looking at you.`]],
        choices: [
          { t: `Walk. They'll follow.`, check: { s: ['nerve', 'charm'], dc: 152, pass: { fx: { tally: 2 }, say: [['', `Your shoes are the only sound for nine steps. On the tenth there's another pair. Then you can't count them.`]] }, fail: { fx: {}, say: [['', `You get to twenty steps and look back. There's maybe a dozen of you. The rest are still deciding.`]] } } },
          { t: `Hand out what you stockpiled.`, fx: { cost: 500, tally: 1 }, say: [['', `Masks, gloves, soup. It's hard to stay on the fence with somebody's soup in your hand.`]] },
          { t: `Wait for a better night.`, care: 1, fx: { stress: 8 }, say: [['', `You wait a minute too long. Some of them take it as an answer.`]] } ] },
      { title: 'THE LINE', pages: [['gant', `Don't. Please. I've got forty people behind me and half of them are nineteen. I'm asking. I don't usually ask.`]],
        choices: [
          { t: `Go through him. (FIGHT)`, fx: { finFight: 'gant' }, say: [['gant', `...Yeah. Okay.`]] },
          { t: `Ask what his kids think of the gate.`, check: { s: ['charm', 'wit'], dc: 158, pass: { fx: { tally: 2, aff: { gant: 12 } }, say: [['gant', `They think I open it. That's what they think my job is. ...Visors up. Everybody. Go get something to eat.`]] }, fail: { fx: { hp: -12 }, say: [['', `He almost does it. Then somebody behind him flinches, and it goes the way it goes.`]] } } },
          { t: `Sit down. Everybody sit down.`, care: 1, fx: { tally: 1 }, say: [['', `Six hundred people sit on a wet ramp. Gant's line doesn't have a formation for that.`]] } ] },
      { title: 'THE RELEASE', pages: [['', `The gate's seam is glowing. In your pocket there's a switch wired to eleven hundred pods. Some of them asked to be in there. You know that. You have to decide with your thumb.`]],
        choices: [
          { t: `Open them all.`, check: { s: ['nerve', 'wit'], dc: 150, pass: { fx: { tally: 2, d: { podQuota: -30 } }, say: [['', `A thousand sighs at once. It sounds like the building breathing out.`]] }, fail: { fx: { tally: 1, d: { podQuota: -12 } }, say: [['', `Half of them open. The other half blink orange and wait for a supervisor.`]] } } },
          { t: `Wake them. Let them open their own.`, check: { s: ['chrome', 'wit'], dc: 154, pass: { fx: { tally: 2, d: { podQuota: -20 } }, say: [['', `The lids unlock and stay shut. One by one, hands. Most of them push. Some of them don't, and that's theirs to do.`]] }, fail: { fx: {}, say: [['', `The switch wants a yes or a no. It's a GateBox switch. Of course it does.`]] } } },
          { t: `Put the switch away.`, care: 1, fx: { stress: 10 }, say: [['', `You tell yourself it's for later. You can hear them smiling.`]] } ] },
    ],
  },
  guildmaster: {
    name: 'THE CHARTER', cg: 'cg_fin_charter', at: 'mall',
    win: `Two hundred and eleven signatures. Some of them are drawings. Tama signs last, looks at the paper a long time, and says it needs a frame.`,
    lose: `You're nine names short, and the landlord's lawyer is folding up his chair. Tama's already sweeping. "Next month," she says.`, loseFx: { cr: -200, stress: 14 },
    steps: [
      { at: 'mall', go: 'COOK WITH TAMA', title: 'THE CHARTER, 1: THE COUNTER', cg: 'bg_mall',
        pages: [['tama', `A charter. So the mall belongs to the people in it. My husband tried that in '09. You know why it failed? He called a meeting. Don't call a meeting. Feed them. What are we feeding them?`]],
        choices: [
          { t: `Real pork. For everybody.`, fx: { cost: 500, plan: 2, aff: { tama: 10 }, d: { rationSupply: 4 } }, say: [['tama', `I haven't smelled that in eleven years. I'm not crying. It's the onions. There aren't any onions. Shut up.`]] },
          { t: `Whatever's here, but done right.`, check: { s: ['chrome', 'wit'], dc: 118, pass: { fx: { plan: 2, aff: { tama: 6 } }, say: [['tama', `You fixed the third burner. You fixed it and then you cooked on it. Hmph. Fine. You can stay.`]] }, fail: { fx: { hp: -8, stress: 4 }, say: [['tama', `That's a fire. That's not cooking. That's a fire.`]] } } },
          { t: `Potluck.`, fx: { plan: 1, rep: { union: 5 } }, say: [['', `Forty-one people bring the same tin of rat protein, forty-one different ways. It's the best meal of the year.`]] } ] },
      { at: 'foundry', go: 'READ THE LEASE', title: 'THE CHARTER, 2: THE FINE PRINT', cg: 'bg_foundry',
        pages: [['yoko', `I found the original mall lease in the relay room. It's ninety-nine years, and it says "occupants of record." If we can prove who the occupants of record are, it's not GateBox's mall. It never was. I need help reading page three hundred.`]],
        choices: [
          { t: `Read page three hundred.`, check: { s: ['wit', 'charm'], dc: 122, pass: { fx: { plan: 2, aff: { yoko: 8 } }, say: [['yoko', `"Any person who sweeps the floor." It really says that. Tama's been the legal owner since 2008.`]] }, fail: { fx: { stress: 10 }, say: [['yoko', `You fell asleep on it. That's okay. I put a blanket on you and a sticky note on the good part.`]] } } },
          { t: `Hire a lawyer with a real window.`, fx: { cost: 600, plan: 2 }, say: [['', `She comes down in shoes that cost more than the escalator. She reads it twice. She starts laughing and can't stop.`]] },
          { t: `Forge page three hundred.`, fx: { plan: 1, st: { sin: 5 }, heat: 6 }, say: [['yoko', `This is a very good forgery. It also says the same thing as the real one. You could have just... okay.`]] } ] },
      { at: 'tenement', go: 'KNOCK ON DOORS', title: 'THE CHARTER, 3: THE NAMES', cg: 'bg_tenement',
        pages: [['mina', `There's two hundred and forty capsules and nobody opens the door after nine. I've got a clipboard and I've got snacks. You take evens?`]],
        choices: [
          { t: `Take evens. All of them.`, check: { s: ['charm', 'grit'], dc: 120, pass: { fx: { plan: 2, stress: 8, aff: { mina: 8 } }, say: [['mina', `You got the guy in 114? He hasn't talked to anybody since the flood. What did he say? He said what? About me?`]] }, fail: { fx: { stress: 12 }, say: [['', `Door six tells you his whole divorce. It's one in the morning. You've got six names and one of them is a cat.`]] } } },
          { t: `Clear everybody's back rent first.`, fx: { cost: 800, plan: 2, deed: 'mercy', rep: { union: 8 } }, say: [['', `People open the door for that. They sign with the pen still shaking.`]] },
          { t: `Let Mina do the talking.`, fx: { plan: 1, aff: { mina: 10 } }, say: [['mina', `I got ninety-one! I ran out of snacks at sixty and just kept going!`]] } ] },
    ],
    finale: [
      { title: 'CHARTER NIGHT', pages: [['', `The whole mall's on the escalators, because that's where you can see from. There's soup. There's a man from GateBox Property in a folding chair with a stopwatch. He says you have until midnight. He says it like he's sorry.`]],
        choices: [
          { t: `Say one thing. Then hand over the pen.`, check: { s: ['charm', 'nerve'], dc: 148, pass: { fx: { tally: 2 }, say: [['', `"It's our floor. We sweep it." That's the whole speech. The line goes down the stairs and around the fountain.`]] }, fail: { fx: {}, say: [['', `You say nine things. The soup gets cold. People are nice about it.`]] } } },
          { t: `Open the kitchen all night.`, fx: { cost: 350, tally: 1 }, say: [['', `Nobody goes home while there's still broth. Nobody.`]] },
          { t: `Let the property man start.`, care: 1, fx: { stress: 5 }, say: [['', `He reads the building code. He reads all of it. You lose a third of the room.`]] } ] },
      { title: 'THE OFFER', pages: [['', `Ten forty. The property man takes you aside. "We'd like to give you the mall. You, personally. Manager, a salary, your name on the door. They'd still be tenants. Nicer tenants." He has the paper. It's real.`]],
        choices: [
          { t: `Read it out loud to everybody.`, check: { s: ['nerve', 'wit'], dc: 150, pass: { fx: { tally: 2, rep: { union: 8 } }, say: [['', `You read them the number. There's a noise in the room you've never heard two hundred people make. The line gets a lot faster.`]] }, fail: { fx: { tally: 1 }, say: [['', `You read it. Most of them laugh. A few of them look at you like they're waiting to see.`]] } } },
          { t: `Fold it into a boat for the fountain.`, fx: { tally: 1, stress: -10 }, say: [['', `It floats for almost a minute. A kid cheers for it.`]] },
          { t: `Think about it.`, care: 1, fx: { cr: 200 }, say: [['', `He gives you two hundred just for thinking. By eleven everybody knows you're thinking.`]] } ] },
      { title: 'NINE SHORT', pages: [['tama', `Nine names. It's eleven fifty. I know where there are nine people. They're the ones who think it isn't for them.`]],
        choices: [
          { t: `Go get them. Run.`, check: { s: ['grit', 'charm'], dc: 150, pass: { fx: { tally: 2 }, say: [['', `You come back down the ramp at 11:58 with nine people, a wheelchair, and somebody's grandmother on your back.`]] }, fail: { fx: {}, say: [['', `You get six. You were so close to the seventh door.`]] } } },
          { t: `Sign up Gant. He eats here.`, check: { s: ['wit', 'nerve'], dc: 154, pass: { fx: { tally: 2, aff: { gant: 10 } }, say: [['gant', `I'm not a resident. ...I'm here every day. I have a stool. I have a stool. Give me the pen.`]] }, fail: { fx: { tally: 1 }, say: [['gant', `I can't. I want you to know I looked at the pen for a while.`]] } } },
          { t: `Ask for more time.`, care: 1, fx: {}, say: [['', `The stopwatch clicks. He really is sorry. It doesn't help.`]] } ] },
    ],
  },
  conduit: {
    name: 'THE RADIO IN THE WALL', cg: 'cg_fin_signal', at: 'vault',
    win: `The crack goes from red to white, and then it says your name, with the right amount of static. Every screen in City One blinks once. You felt that. You did that.`,
    lose: `The chalk smears. Something that isn't quite a voice says "almost," and every light in the Vault goes out until morning.`, loseFx: { hp: -20, stress: 20, d: { riftLevel: 15 } },
    steps: [
      { at: 'vault', go: 'CHECK THE MATH', title: 'THE RADIO, 1: THE PROOF', cg: 'bg_vault',
        pages: [['ghost', `I've had the equation done since March. I'm very calm about it. It says the crack isn't a hole. It's an antenna. There's one term I can't resolve. I've labeled it "you." I don't love that. Look at it.`]],
        choices: [
          { t: `Solve for you.`, check: { s: ['wit', 'nerve'], dc: 126, pass: { fx: { plan: 2, aff: { ghost: 10 } }, say: [['ghost', `You're a constant. Huh. I had you down as a variable. I owe you an apology. This is it. That was it.`]] }, fail: { fx: { stress: 12 }, say: [['ghost', `You divided by zero. The room got cold. Please don't do that again in here.`]] } } },
          { t: `Buy him a real blackboard.`, fx: { cost: 400, plan: 2, aff: { ghost: 8 } }, say: [['ghost', `Slate. It's actual slate. I'm going to need everybody to leave for a second.`]] },
          { t: `Leave the term in.`, fx: { plan: 1 }, say: [['ghost', `Unresolved. Fine. Some proofs are just honest about it.`]] } ] },
      { at: 'mall', go: 'BUILD THE RECEIVER', title: 'THE RADIO, 2: THE PARTS', cg: 'bg_mall',
        pages: [['yoko', `You want a receiver with no off switch. I can build that. I want you to hear yourself say it, though. No off switch. Okay. I need copper, a cathode tube, and somebody to hold the flashlight and be honest with me.`]],
        choices: [
          { t: `Hold the flashlight. Solder too.`, check: { s: ['chrome', 'wit'], dc: 124, pass: { fx: { plan: 2, aff: { yoko: 8 } }, say: [['yoko', `Your hands don't shake. That's either really good or really bad. I'm going to put a switch in anyway. It's hidden. I'm not telling you where.`]] }, fail: { fx: { hp: -10, cr: -60 }, say: [['yoko', `That was the good tube. It's okay. It's okay. It isn't, but it's okay.`]] } } },
          { t: `Pay for everything new.`, fx: { cost: 550, plan: 2 }, say: [['', `It's all still in plastic. She peels it very slowly, for the sound.`]] },
          { t: `Use the vending machine.`, fx: { plan: 1, heat: 5 }, say: [['yoko', `It already talks. That's kind of cheating. ...It's a really good chassis, though.`]] } ] },
      { at: 'pods', go: 'ASK NULL', title: 'THE RADIO, 3: THE OTHER SIDE', cg: 'cg_awakening',
        pages: [['null', `You're going to answer it. I've been listening for nine years, and I never answered. I was afraid it was only talking to itself. If you go, take a question from me. It's a short one.`]],
        choices: [
          { t: `Take the question.`, fx: { plan: 2, stress: 10, aff: { null: 10 } }, say: [['null', `Ask it if it was ever quiet. That's all. Just, before us. Was it quiet?`]] },
          { t: `Bring him along.`, check: { s: ['charm', 'nerve'], dc: 122, pass: { fx: { plan: 2, aff: { null: 14 } }, say: [['null', `...I'd need a coat. I don't own a coat. I haven't been cold in nine years. Okay. Yes.`]] }, fail: { fx: { stress: 6 }, say: [['null', `No. No, I'm the one who listens. Somebody has to still be here after.`]] } } },
          { t: `Tell him it's just a wall.`, fx: { plan: 1, aff: { null: -8 } }, say: [['null', `Then you won't mind talking to it.`]] } ] },
    ],
    finale: [
      { title: 'TUNING', pages: [['', `Forty old TVs, one chair, and more copper than is reasonable. The crack hums a note that's just under a note. Ghost has the chalk. Face has gone quiet, which he never does. You put the headset on.`]],
        choices: [
          { t: `Match the hum.`, check: { s: ['wit', 'chrome'], dc: 156, pass: { fx: { tally: 2 }, say: [['', `It takes a while. Then your teeth stop buzzing, and you realize you're the same note.`]] }, fail: { fx: { hp: -10 }, say: [['', `Too sharp. The feedback takes out eleven TVs and your left ear, for a while.`]] } } },
          { t: `Let the machine tune it.`, care: 1, fx: { tally: 1, auth: -5 }, say: [['', `It finds a station. It isn't quite the right one. It's got a jingle.`]] },
          { t: `Hum back, badly.`, fx: { tally: 1, stress: -8 }, say: [['face', `That was flat. It was so flat, man. It liked it, though. Look. Look at the needle.`]] } ] },
      { title: 'IT ASKS FIRST', pages: [['', `It doesn't talk, exactly. You just know there's been a question, the way you know somebody's in the room. The question is: which one of you is the city?`]],
        choices: [
          { t: `"The people in it."`, check: { s: ['charm', 'wit'], dc: 156, pass: { fx: { tally: 2 }, say: [['', `The red gets lighter, one shade at a time, like something counting. It's counting everybody. It takes a while. There's a lot of us.`]] }, fail: { fx: {}, say: [['', `It shows you the pods, all the way down the row. "These?"`]] } } },
          { t: `"Neither of us. We just live here."`, check: { s: ['nerve', 'wit'], dc: 152, pass: { fx: { tally: 2 }, say: [['', `There's a pause. You get the strong feeling it's relieved.`]] }, fail: { fx: { stress: 10 }, say: [['', `It doesn't know what live means. It would like to. That's not a comfortable feeling to have pointed at you.`]] } } },
          { t: `Take the headset off.`, care: 1, fx: { stress: -5 }, say: [['', `Just for a second. The question's still there when you put it back on. It's gotten a bit shorter.`]] } ] },
      { title: 'THE SWITCH', pages: [['ghost', `This is the last term. It stays open, or it closes. If it stays open, somebody has to be on this end. Not all the time. But kind of all the time. I'm very calm.`]],
        choices: [
          { t: `"I'll take nights."`, check: { s: ['nerve', 'wit'], dc: 154, pass: { fx: { tally: 2, aff: { ghost: 10 } }, say: [['ghost', `Nights. I'll take days. I don't have a body, so I don't get tired. I get bored. It's worse.`]] }, fail: { fx: { hp: -12 }, say: [['', `It heard you say it. It didn't believe you.`]] } } },
          { t: `Ask everyone to take a shift.`, fx: { cost: 250, tally: 1 }, say: [['', `You make a sign-up sheet. For talking to the wall. It's full by morning. This district, man.`]] },
          { t: `Close it.`, care: 1, fx: { d: { riftLevel: -20 } }, say: [['ghost', `Okay. That's allowed. That's a perfectly good answer. I'm going to go stand over there.`]] } ] },
    ],
  },
  border_runner: {
    name: 'THE LONG RUN', cg: 'cg_fin_road', at: 'baja',
    win: `Behind you the checkpoint lights get small, then they're just stars that are too low. Kiki turns the radio up. It's Face, very faint. "-anyway, drive safe," he says, to nobody. To you.`,
    lose: `The van dies four miles out. You push it back in the rain. Kiki doesn't say anything until the tunnel. Then she says "again," and she isn't mad.`, loseFx: { cr: -350, heat: 15, stress: 12 },
    steps: [
      { at: 'baja', go: 'BUY YOUR OWN VAN', title: 'THE LONG RUN, 1: A SECOND VAN', cg: 'bg_baja',
        pages: [['kiki', `One van's a job. Two vans is a road. There's one for sale behind the pump house. It's ugly, it's loud, and it's got a raccoon. The raccoon conveys.`]],
        choices: [
          { t: `Buy it. And the raccoon.`, fx: { cost: 900, plan: 2, aff: { kiki: 8 }, flag: 'raccoon' }, say: [['kiki', `You named it? You already named it. Okay. Okay, he rides with you.`]] },
          { t: `Buy a wreck. Build it back.`, check: { s: ['chrome', 'grit'], dc: 124, pass: { fx: { cost: 300, plan: 2 }, say: [['', `It takes six nights. It starts on the seventh. You both pretend you always knew it would.`]] }, fail: { fx: { hp: -12, cr: -120 }, say: [['', `The engine block falls out. Like, out. It goes through the grate. You hear it land a while later.`]] } } },
          { t: `Steal the Compliance one.`, fx: { plan: 2, heat: 28, st: { sin: 5, nerve: 2 } }, say: [['kiki', `It has a siren. YOU GOT ONE WITH A SIREN.`]] } ] },
      { at: 'mall', go: 'LOAD THE VAN', title: 'THE LONG RUN, 2: THE CARGO', cg: 'bg_mall',
        pages: [['rosa', `Everybody carries food in. Nobody ever carried anything out. You want them to remember you up there? Bring them something that was made down here. I've got forty jars. I'm not giving them to somebody who drives like Kiki.`]],
        choices: [
          { t: `Forty jars, packed like eggs.`, check: { s: ['charm', 'chrome'], dc: 118, pass: { fx: { plan: 2, aff: { rosa: 10 } }, say: [['rosa', `You wrapped each one. In socks. Are those your socks? ...Take fifty.`]] }, fail: { fx: { stress: 8 }, say: [['rosa', `I heard one break. I heard it. Put them down.`]] } } },
          { t: `Buy one thing from every stall.`, fx: { cost: 600, plan: 2, rep: { union: 6 } }, say: [['', `Forty-one stalls. You end up with a van full of noodles, radios, one very good chair, and a painting of the drip.`]] },
          { t: `Tapes of Face's show.`, fx: { plan: 1, aff: { face: 6 } }, say: [['face', `You're taking me on the road? I've never been on the road. I've never been anywhere, man. Get a window seat.`]] } ] },
      { at: 'spire', go: 'LOOK AT THE CHECKPOINT', title: 'THE LONG RUN, 3: THE BOOTH', cg: 'bg_spire',
        pages: [['', `They've put a new barrier on the interstate: steel, a scanner, two cars with their engines running. There's a schedule on a clipboard inside the booth. You can see the clipboard from here. You can almost read it.`]],
        choices: [
          { t: `Read it from here.`, check: { s: ['wit', 'nerve'], dc: 120, pass: { fx: { plan: 2 }, say: [['', `Shift change at 2:10. Four minutes with one car. Somebody drew a little sun next to it.`]] }, fail: { fx: { heat: 10 }, say: [['', `You lean out too far. A light swings around and just stays there, on you, like it's thinking.`]] } } },
          { t: `Pay the guy who draws the suns.`, fx: { cost: 400, plan: 2 }, say: [['', `He's twenty. He wants to be an illustrator. He'll be "in the bathroom" at 2:10. You also bought a drawing.`]] },
          { t: `There's only one way through a barrier.`, fx: { plan: 1, st: { nerve: 2 } }, say: [['kiki', `Oh, I like you. I like you so much. We're gonna die. I like you so much.`]] } ] },
    ],
    finale: [
      { title: 'TWO TEN', pages: [['kiki', `Two vans, no lights, no radio. If we get split up, you don't stop for me. I mean it. I wouldn't stop for you. That's a lie. Don't stop, though.`]],
        choices: [
          { t: `Lead.`, check: { s: ['nerve', 'chrome'], dc: 154, pass: { fx: { tally: 2 }, say: [['', `You take the storm drain at eighty with the lights off. You know every inch of it. You didn't know you did.`]] }, fail: { fx: { hp: -10 }, say: [['', `You clip the wall. The mirror goes. Kiki flashes her lights once: still there.`]] } } },
          { t: `Follow her line exactly.`, fx: { tally: 1 }, say: [['', `She drives like she's mad at the road. You drive like you're her shadow. It works.`]] },
          { t: `Wait for a quieter night.`, care: 1, fx: { stress: 6 }, say: [['', `By the time you've talked yourself back into it, it's 2:12.`]] } ] },
      { title: 'THE BARRIER', pages: [['gant', `(on the loudspeaker) Kiki. And whoever that is. I know it's you two. I have a barrier and a really long shift. Can we not?`]],
        choices: [
          { t: `Floor it.`, check: { s: ['nerve', 'grit'], dc: 156, pass: { fx: { tally: 2, heat: 10 }, say: [['', `There's a bang, and then no sound at all, and you notice that none of your wheels are touching anything. It's kind of nice up here.`]] }, fail: { fx: { hp: -20 }, say: [['', `The barrier bends. So do you. The van's still moving, sort of, in a direction.`]] } } },
          { t: `Get out and settle it. (FIGHT)`, fx: { finFight: 'gant' }, say: [['gant', `You got out of the van. Nobody ever gets out of the van.`]] },
          { t: `Hand him a jar.`, check: { s: ['charm', 'wit'], dc: 152, pass: { fx: { tally: 2, aff: { gant: 10 } }, say: [['gant', `...What is this? This is really good. ...The scanner's been acting up. I'm gonna go hit it with something. For four minutes.`]] }, fail: { fx: {}, say: [['gant', `It's evidence now. I'm sorry. It smells amazing.`]] } } },
          { t: `Turn around.`, care: 1, fx: { stress: 8 }, say: [['', `You turn around. Kiki doesn't. So then you have to turn around again.`]] } ] },
      { title: 'THE FORK', pages: [['', `Ahead, the interstate splits. Left is City Two: purple glow, people who know your name. Right isn't on the map. The sign's been painted over. Somebody scratched an arrow into the paint.`]],
        choices: [
          { t: `Right. Obviously right.`, check: { s: ['nerve', 'wit'], dc: 150, pass: { fx: { tally: 2 }, say: [['kiki', `I've passed that sign two hundred times. Two hundred times I went left. Okay. Okay okay okay.`]] }, fail: { fx: {}, say: [['', `The road's gone after a mile. Just gone. You back up in the dark with your door open, looking for the edge.`]] } } },
          { t: `Left, then come back for right.`, fx: { tally: 1 }, say: [['kiki', `Smart. Boring. Smart. Write down where it was.`]] },
          { t: `Ask Kiki to choose.`, care: 1, fx: { stress: 4 }, say: [['kiki', `No, no. I've been driving you around all year. You pick one.`]] } ] },
    ],
  },
  franchise: {
    name: 'THE NIGHT THE MENU WENT DARK', cg: 'cg_fin_menu', at: 'boulevard',
    win: `Nobody orders anything. They just ask each other what they made. The menu boards come back on around four in the morning, and there's a new line at the bottom, unpriced: ASK YOUR NEIGHBOR.`,
    lose: `The boards come back on at 9:04. Everybody blinks, says thank you to nobody, and gets in line. Lupe wraps up forty plates without looking at you.`, loseFx: { menu: -20, stress: 14, cr: -150 },
    steps: [
      { at: 'blocks', go: 'ASK LUPE', title: 'THE MENU, 1: FORTY COOKS', cg: 'bg_blocks',
        pages: [['lupe', `One night. The boards go off, and people eat what the person next door made. That's it, that's the whole plan? I can cook for forty. The street's four thousand. You need forty of me. They exist. They're scared.`]],
        choices: [
          { t: `Go door to door for cooks.`, check: { s: ['charm', 'nerve'], dc: 118, pass: { fx: { plan: 2, aff: { lupe: 8 } }, say: [['lupe', `Forty-three! The lady in 9C makes dumplings. She's been making them with the window taped shut for six years.`]] }, fail: { fx: { menu: -6, stress: 6 }, say: [['', `They're polite. They say they don't cook. Behind every door, something smells incredible.`]] } } },
          { t: `Buy forty hot plates.`, fx: { cost: 500, plan: 2 }, say: [['lupe', `You just handed forty people an illegal appliance. Look at their faces. It's like you gave them a baby.`]] },
          { t: `Start with what we have.`, fx: { plan: 1, aff: { lupe: 6 } }, say: [['lupe', `Okay. Forty plates and a miracle. My mother did it with less. My mother also had a fire.`]] } ] },
      { at: 'bottling', go: 'TALK TO HOLLIS', title: 'THE MENU, 2: THE POWER', cg: 'bg_bottling',
        pages: [['hollis', `The boards run off the bottling plant's line. One lever. I've stood next to it for thirty years. If I pull it, everyone on my shift gets written up. So tell me what I tell my shift.`]],
        choices: [
          { t: `That I'll cover the fines.`, fx: { cost: 550, plan: 2, aff: { hollis: 8 } }, say: [['hollis', `In writing? You wrote it on a cup. ...It's got a signature. I've seen worse contracts.`]] },
          { t: `That they can say no.`, check: { s: ['charm', 'wit'], dc: 120, pass: { fx: { plan: 2, rep: { union: 6 } }, say: [['hollis', `Huh. Nobody's ever put that one up for a vote. Twenty-six to nothing. One guy abstained. He's asleep.`]] }, fail: { fx: { stress: 8 }, say: [['hollis', `That's nice. They've all got kids. Come back with something besides nice.`]] } } },
          { t: `Make it a maintenance fault.`, fx: { plan: 1, heat: 5 }, say: [['hollis', `Lever's been sticky since '31. I've got the paperwork. I've got so much paperwork.`]] } ] },
      { at: 'plaza', go: 'SIT WITH JUNE', title: 'THE MENU, 3: WHAT IT WAS', cg: 'bg_plaza',
        pages: [['june', `People won't know what to do with their hands, dear. They've never picked. Somebody has to tell them it's happened before. I have a tape of the last street fair. 2019. It's mostly my husband burning corn.`]],
        choices: [
          { t: `Play it on every speaker post.`, check: { s: ['chrome', 'wit'], dc: 118, pass: { fx: { plan: 2, aff: { june: 8 } }, say: [['june', `That's his laugh. That's him, on the whole boulevard. Oh. Oh, look at them all looking up.`]] }, fail: { fx: { stress: 6 }, say: [['', `It plays backward. It's still kind of a nice laugh.`]] } } },
          { t: `Pay for corn. Real corn.`, fx: { cost: 450, plan: 2 }, say: [['june', `I'm going to burn it exactly the way he did. On purpose. Somebody has to.`]] },
          { t: `Ask her to tell it herself.`, fx: { plan: 1, aff: { june: 10 } }, say: [['june', `Me? With a microphone? ...I'd need my good cardigan.`]] } ] },
    ],
    finale: [
      { title: 'NINE O\'CLOCK', pages: [['', `Hollis pulls the lever. The whole boulevard goes dark, one board at a time, like somebody blowing out candles. Four thousand people stand in the road looking up at nothing. A kid says, "What do we want?"`]],
        choices: [
          { t: `"What do YOU want?"`, check: { s: ['charm', 'wit'], dc: 148, pass: { fx: { tally: 2 }, say: [['', `The kid thinks harder than anybody's ever thought. "Soup," the kid says. Forty windows go up.`]] }, fail: { fx: {}, say: [['', `The kid starts crying. It's a hard question. You kneel down, and there goes the first minute.`]] } } },
          { t: `Start handing out plates.`, fx: { tally: 1, cost: 150 }, say: [['', `People take them because you're holding them out. That's how it's always worked here. It's a start.`]] },
          { t: `Wait and see.`, care: 1, fx: {}, say: [['', `Four thousand people are very good at waiting.`]] } ] },
      { title: 'DELLA', pages: [['della', `I have to turn it back on. There are three memos. They all say now. I've read them eleven times, and I keep noticing I'm still standing here.`]],
        choices: [
          { t: `"Eat something first."`, check: { s: ['charm', 'nerve'], dc: 152, pass: { fx: { tally: 2, aff: { della: 14 } }, say: [['della', `I don't require... It's spicy. It's spicy. I'm going to file that as an inspection. It'll take all night.`]] }, fail: { fx: {}, say: [['della', `I'd like to. I'm logging that I'd like to. I still have to go.`]] } } },
          { t: `Lose the memos for her.`, check: { s: ['wit', 'nerve'], dc: 150, pass: { fx: { tally: 2, heat: 8 }, say: [['', `They go in the fryer. Three quick hisses. Della watches them the whole way down. "Oh no," she says, and smiles.`]] }, fail: { fx: { heat: 6 }, say: [['', `There's a fourth memo. It's about the first three.`]] } } },
          { t: `Let her do her job.`, care: 1, fx: { menu: 5 }, say: [['', `She walks to the plant very, very slowly. It's the nicest thing she's allowed to do.`]] } ] },
      { title: 'WHAT IT TASTES LIKE', pages: [['benny', `The speaker's asking. The post. It wants to know if it can take your order. I think it's scared, man. What do I tell it?`]],
        choices: [
          { t: `"Tell it we're cooking for it, too."`, check: { s: ['wit', 'charm'], dc: 152, pass: { fx: { tally: 2 }, say: [['benny', `It went quiet. Good quiet. Then it said "thank you, drive around." It's never said thank you FIRST.`]] }, fail: { fx: {}, say: [['benny', `It just said your total. It's a really big total.`]] } } },
          { t: `Order the thing that isn't on it.`, fx: { tally: 1, stress: -8 }, say: [['', `A long crackle. "...We can do that," says the post, and it sounds as surprised as anybody.`]] },
          { t: `Order a number four.`, care: 1, fx: { menu: 5 }, say: [['', `Two tacos, a gordita, a drink. Benny looks at his shoes.`]] } ] },
    ],
  },
};

// New Year's Eve: how a year ends if you didn't pull off anything bigger. You can't fail it.
const NYE = [
  { title: 'DECEMBER 28, LATE', cg: 'cg_newyear', pages: [['', `The last night of 2039. The sirens are off for once. There are five or six places you could be, and that's new. In January there was one, and it dripped.`]],
    choices: [
      { t: `The mall, with everybody.`, fx: { nye: 'mall', stress: -10 }, say: [['', `There's soup, and somebody's got a horn. Nobody knows the words to the song. It doesn't have words.`]] },
      { t: `Home, with the person who has a key.`, need: { flag: 'has_lover' }, fx: { nye: 'home', stress: -20 }, say: [['', `You don't go anywhere. You don't do anything. It's the best plan either of you's had all year.`]] },
      { t: `The Vault. Somebody has to hold the sign.`, fx: { nye: 'vault', aff: { ghost: 5, face: 5 } }, say: [['', `The sign says 2040. The zero's backward. Nobody's going to say anything about the zero.`]] },
      { t: `The roof duct, by yourself.`, fx: { nye: 'roof', st: { nerve: 1 } }, say: [['', `You can see a slice of sky from here if you lie down flat. It's about as wide as your hand.`]] } ] },
  { title: 'ELEVEN FORTY', cg: 'cg_newyear', pages: [['', `Somebody goes around asking everybody the same thing: what did you do this year? You've got to say something. They're coming to you next.`]],
    choices: [
      { t: `"I paid rent. Mostly."`, fx: { nye: 'rent' }, say: [['', `It gets the biggest cheer of the night. People stand up.`]] },
      { t: `"I met some people."`, fx: { nye: 'people' }, say: [['', `It's quiet for a second. Then somebody says "yeah," and somebody else says "yeah."`]] },
      { t: `"I'm still deciding."`, fx: { nye: 'open' }, say: [['', `"You've got twenty minutes," somebody says. Everybody laughs, and you find out you're laughing.`]] } ] },
  { title: 'MIDNIGHT', cg: 'cg_newyear', pages: [['', `Way up top, they're setting off fireworks for people with windows. Down here you get what falls: a few sparks through the grate, slow, still lit. Everybody goes quiet and looks up. Ten. Nine.`]],
    choices: [
      { t: `Count with them.`, fx: { nye: 'count' }, say: [['', `Eight. Seven. You never noticed how many of these voices you know.`]] },
      { t: `Watch their faces instead.`, fx: { nye: 'faces' }, say: [['', `Orange light on all of them. You're going to remember this one.`]] },
      { t: `Catch a spark.`, fx: { nye: 'spark', hp: -1 }, say: [['', `It burns a tiny dot in your palm. It's still there in the morning. It's still there in March.`]] } ] },
];

// The last day of a citizen's life-story. $A is who loves you most, $B who likes you least. {CMD}/{AMB} are filled per life.
const LIFE_DAY = [
  { title: 'THE NIGHT BEFORE', pages: [['', `Tomorrow it's real: {AMB}. You can't sleep. There's a knock, and it's {A}, who also can't sleep, about your thing, which is a strange feeling.`]],
    choices: [
      { t: `Ask {A} to stand next to you tomorrow.`, fx: { tally: 1, aff: { $A: 6 } }, say: [['$A', `I was going to anyway. I just wanted you to ask.`]] },
      { t: `Go over all of it one more time.`, check: { s: ['wit', 'charm'], dc: 104, pass: { fx: { tally: 2 }, say: [['', `At four in the morning {A} asks one dumb question. It's the one everybody's going to ask. Now you've got an answer.`]] }, fail: { fx: { stress: 8 }, say: [['', `The more you go over it, the less it sounds like words.`]] } } },
      { t: `Go to bed.`, care: 1, fx: { stress: -10 }, say: [['', `You sleep. You dream you overslept. You didn't.`]] } ] },
  { title: 'SOMEBODY SAYS NO', pages: [['', `{B} is standing in the way. Actually in the way, arms out. "I've known you longer than you think," {B} says. "And I don't think you're the one who gets to do this."`]],
    choices: [
      { t: `Hear {B} out. Then go anyway.`, check: { s: ['charm', 'nerve'], dc: 106, pass: { fx: { tally: 2, aff: { $B: 12 } }, say: [['', `It takes ten minutes. {B} had a point about one thing. You say so. The arms come down.`]] }, fail: { fx: { stress: 8 }, say: [['', `You hear {B} out. It gets in your head a little. That was probably the idea.`]] } } },
      { t: `Don't slow down.`, check: { s: ['grit', 'nerve'], dc: 104, pass: { fx: { tally: 2, aff: { $B: -6 } }, say: [['', `{B} moves at the last second. Everybody moves at the last second, if you mean it.`]] }, fail: { fx: { hp: -10 }, say: [['', `{B} doesn't move. Okay. You go around, and it isn't very dignified.`]] } } },
      { t: `Pay {B} to have somewhere to be.`, fx: { cost: 200, tally: 1 }, say: [['', `{B} counts it. "I still don't think so," {B} says, from across the street.`]] },
      { t: `Go around.`, care: 1, fx: {}, say: [['', `You take the long way. {B} is still standing there. You can feel it on your back.`]] } ] },
  { title: 'THE THING ITSELF', pages: [['', `Everybody's here. More people than you told. {AMB}: it's the smallest amount of time between not having done it and having done it. You're standing in that part.`]],
    choices: [
      { t: `Do it your way.`, check: { s: ['nerve', 'wit'], dc: 104, pass: { fx: { tally: 2 }, say: [['', `There. That's it. It's done, and your hands are still doing it.`]] }, fail: { fx: {}, say: [['', `You freeze. It's only four seconds. Everybody's nice about it, which is the bad part.`]] } } },
      { t: `Do it with all of them.`, fx: { tally: 1, rep: { union: 4 } }, say: [['', `You wave them up. It's messier. It's louder. It's better, probably.`]] },
      { t: `Let somebody else go first.`, care: 1, fx: { stress: -5 }, say: [['', `They do it fine. It's fine. It's a little bit theirs now.`]] } ] },
];

// ---- Things to spend money on ----
// Works: you pay for something the whole district uses. They stay built, and they change the rules.
const WORKS = [
  { id: 'pumps',  loc: 'tenement', cost: 600,  who: 'mina',   name: 'PUMPS FOR THE STACKS',   desc: 'The drip stops. All of it. Stress -2 a day at home.', say: `I woke up and it was quiet. I thought I died. I'm so happy. I can't sleep at all.` },
  { id: 'burner', loc: 'mall',     cost: 450,  who: 'tama',   name: 'TAMA\'S SECOND BURNER',  desc: 'Rations up every week. Ramen at half price.', say: `Two burners. Now I have to talk to twice as many people. Thanks a lot. ...Thanks a lot.` },
  { id: 'school', loc: 'mall',     cost: 800,  who: 'yoko',   name: 'NIGHT SCHOOL',           desc: 'Every class teaches a little more. Classes are free.', say: `Nineteen people came. One of them is seventy. She already knew everything. She just wanted to come.` },
  { id: 'beds',   loc: 'clinic',   cost: 900,  who: 'marrow', name: 'SIX CLEAN BEDS',         desc: 'You heal faster. Getting off Rerun is half price.', say: `Mattresses. For the living. You've changed the entire atmosphere. I'll adapt.` },
  { id: 'press',  loc: 'foundry',  cost: 1400, who: 'kuroda', name: 'PRESS SEVEN',            desc: 'Foundry shifts pay +14. Rations up every week.', say: `Forty years I've asked for a seventh press. I had a speech ready. I don't need it now. You want to hear it?` },
  { id: 'gate',   loc: 'baja',     cost: 1000, who: 'kiki',   name: 'A GATE ON THE SLUICE',   desc: 'It opens for friends. Runs pay +12, fewer sweeps.', say: `It's got a buzzer. I've buzzed it like forty times. It buzzes BACK.` },
  { id: 'mast',   loc: 'vault',    cost: 1100, who: 'face',   name: 'A TALLER MAST',          desc: 'The show gets through. Pod quota falls every week.', say: `Good evening. GOOD evening. Did you hear that? With the G? I've got a G, man. I've got the whole alphabet.` },
  { id: 'lawyer', loc: 'spire',    cost: 1300, who: 'hector', name: 'A REAL LAWYER',          desc: 'Heat cools faster. One night in holding, at most.', say: `She's terrifying. She corrected my name. My own name. She was right.` },
  { id: 'room',   loc: 'plaza',    cost: 700,  who: 'june',   name: 'JUNE\'S READING ROOM',   desc: 'City Two: stress -3 a day while you\'re up there.', say: `Shelves, dear. I'd been keeping 1998 in a bathtub.` },
  { id: 'permit', loc: 'blocks',   cost: 1200, who: 'lupe',   name: 'A STOVE WITH A PERMIT',  desc: 'Back kitchen shifts pay +14 and stop costing you MENU.', say: `It's framed. I framed it. I cooked under it with the window open, and I waited for the knock, and it was a customer.` },
];
// Comforts: yours. They move with you.
const COMFORTS = [
  { id: 'bed',     cost: 180,  name: 'A REAL MATTRESS',      desc: 'It has springs. So do you, now. Stress -1 a day.', st: -1 },
  { id: 'lamp',    cost: 220,  name: 'A FAKE WINDOW',        desc: 'A light box with a hill on it. Stress -1 a day.', st: -1 },
  { id: 'locks',   cost: 240,  name: 'THREE GOOD LOCKS',     desc: 'And a fourth, just for show. Heat cools 1 faster.' },
  { id: 'vcr',     cost: 300,  name: 'A WORKING VCR',        desc: 'Rest works better. Tapes work twice as well.' },
  { id: 'table',   cost: 350,  name: 'A TABLE FOR SIX',      desc: 'Six chairs. Lets you throw a dinner.' },
  { id: 'fish',    cost: 400,  name: 'A FISH. A REAL ONE.',  desc: 'He\'s orange. People come over to look at him. Charm +4.' },
  { id: 'cabinet', cost: 650,  name: 'AN ARCADE CABINET',    desc: 'The neighbors come to play. One likes you more each day.' },
  { id: 'piano',   cost: 900,  name: 'HALF A PIANO',         desc: 'The low half. Charm +3, stress -1 a day.', st: -1 },
  { id: 'arm',     cost: 1200, name: 'MARROW\'S GOOD WORK',  desc: 'The wiring he should have done first time. Max HP +30.' },
  { id: 'sky',     cost: 2200, name: 'A WINDOW THAT OPENS',  desc: 'Onto a shaft. Still. Authorship +1, stress -2.', st: -2 },
];
// Nights out: money that turns into people, or doesn't.
const NIGHTS = [
  { id: 'round',  cost: 80,   every: 1,  name: 'BUY THE ROOM A ROUND',      desc: 'Everybody standing here likes you a bit more.' },
  { id: 'rent',   cost: 120,  every: 2,  name: 'PAY SOMEBODY\'S RENT',      desc: 'Quietly. Whoever\'s worst off. They\'ll work out who it was.' },
  { id: 'cards',  cost: 100,  every: 3,  loc: 'baja', name: 'THE CARD TABLE',  desc: 'In the Sluice. They\'re all cheating.' },
  { id: 'dinner', cost: 220,  every: 7,  home: 1, needs: 'table', name: 'THROW A DINNER', desc: 'At home. Your four favorite people, in one room.' },
  { id: 'baths',  cost: 300,  every: 7,  loc: 'spire', name: 'THE SPIRE BATHS', desc: 'Hot water, no rust. Stress to zero. You\'ll miss it.' },
  { id: 'noodle', cost: 500,  once: 1,   loc: 'mall', name: 'A NOODLE WITH YOUR NAME', desc: 'On the board at the counter, forever.' },
  { id: 'board',  cost: 2000, once: 1,   name: 'A BILLBOARD. OF YOU.',       desc: 'Forty feet tall. There\'s no reason to do this.' },
  { id: 'wake',   cost: 400,  every: 2,  loc: 'pods', name: 'BUY SOMEBODY OUT',  desc: 'Pay off a sleeper\'s contract. It costs more every time.' },
  { id: 'cot',    cost: 240,  loc: 'clinic', habit: 1, name: 'THREE DAYS ON THE COT', desc: 'Marrow locks the door. You get off Rerun.' },
];
const WAKE_LINES = [
  `The lid comes up. A woman blinks at you. "Is it Saturday?" she says. It's Tuesday. She thinks about that. "Okay," she says. "Tuesday."`,
  `He's been in there four years. He wants to know who won. You don't know who won what. He's already putting his shoes on.`,
  `She doesn't say thank you. She asks where the nearest noodles are, and she runs.`,
  `Somebody's brother. Somebody's been leaving a tin by that pod every week since spring. You wait with him till they come by with this week's tin.`,
  `He's angry. It was nice in there. He yells at you all the way up to the mall, and then he smells the mall, and he stops.`,
];
const NIGHT_SCENES = {
  cards: [
    { title: 'THE CARD TABLE', cg: 'cg_alley', pages: [['', `Five people around a cable spool. The dealer has a glass eye with a playing card painted on it, which you'd think would be against the rules. The pot's two hundred and change.`]],
      choices: [
        { t: `Play it straight.`, check: { s: ['wit', 'nerve'], dc: 112, pass: { fx: { cr: 220 }, say: [['', `You win with a pair of fours. You had nothing. You had less than nothing. You had fours.`]] }, fail: { fx: { stress: 5 }, say: [['', `He had the queen. She was in his eye the whole time.`]] } } },
        { t: `Cheat. Everybody else is.`, check: { s: ['sin', 'chrome'], dc: 100, pass: { fx: { cr: 300, st: { sin: 2 } }, say: [['', `You deal yourself a card from a different deck. It's a different color. Nobody says anything. Respect.`]] }, fail: { fx: { hp: -16, heat: 5 }, say: [['', `There are rules to cheating. Nobody told you the rules. They tell you now.`]] } } },
        { t: `Fold early and listen.`, care: 1, fx: { cr: 50, st: { wit: 1 } }, say: [['', `You get half your money back and a lot of gossip you can't unhear.`]] } ] },
    { title: 'THE CARD TABLE', cg: 'cg_alley', pages: [['', `Tonight there's a kid's birthday hat in the pot. Nobody will say whose. Everybody wants it back very badly.`]],
      choices: [
        { t: `Play for the hat.`, check: { s: ['charm', 'wit'], dc: 114, pass: { fx: { cr: 180, rep: { crime: 3 } }, say: [['', `You win the hat and give it to the guy who hasn't looked at it all night. He leaves pretty fast. The rest of them slide you the pot.`]] }, fail: { fx: { stress: 6 }, say: [['', `You lose to a man in tears. It's hard to be mad about it. You manage.`]] } } },
        { t: `Go all in, looking at nobody.`, check: { s: ['nerve', 'grit'], dc: 116, pass: { fx: { cr: 260 }, say: [['', `They fold. All of them. You had a grocery receipt and four cards.`]] }, fail: { fx: { cr: -60 }, say: [['', `They call. All of them.`]] } } },
        { t: `Cash out while you're even.`, care: 1, fx: { cr: 60 }, say: [['', `"Nobody leaves even," says the dealer, impressed, and counts it out.`]] } ] },
  ],
};

// ---- RERUN ----
// The drug. Somebody's good day, skimmed off the pod coolant and put in a vial.
const RERUN = {
  use: [
    `It's a Saturday. Somebody's Saturday. There's a sprinkler. You're nine, and nobody's mad at you. Then it's now again.`,
    `You're in a kitchen with yellow light. A woman you've never met is so happy to see you. You carry that around all day like it's yours.`,
    `A beach. You've never seen a beach. The person whose beach it was is asleep on Tier 4, and doesn't have it anymore.`,
    `It's the end of a movie, and you're holding somebody's hand. You don't know the movie. You still have the hand for about an hour.`,
  ],
  thin: [
    `Same Saturday. Same sprinkler. You notice this time that you can see the edge of the lawn, where it stops.`,
    `The yellow kitchen again. The woman says the same thing in the same way. You say it along with her.`,
    `It only lasts a minute now. You spend the minute worrying about it ending.`,
  ],
  lost: `You close your eyes for one more minute. When you open them it's tomorrow. Nobody woke you. You're pretty sure somebody tried.`,
  shakes: `Everything's a little too now today. The light's loud. You keep almost remembering a lawn. (No Rerun: stress up)`,
  clean: `You notice around noon that you haven't thought about it. Then you think about it. Still, though. Noon.`,
  hook: ['{A} was late to work. Said it was a Saturday. It was a Tuesday.', '{A} has started smiling at the wall. It isn\'t at anybody.', 'Somebody saw {A} buying vials behind the escalator. Two, not one.'],
};
// need.hooked binds {A} to somebody here who's on it; habitGe/habitLt are yours; rrGe is the district's.
const RERUN_CARDS = [
  { id: 'rr_offer', w: 6, need: { loc: ['mall', 'tenement', 'baja'], day: 6, nflag: 'rr_seen' }, title: 'SOMEBODY\'S GOOD DAY', cg: 'cg_rerun',
    pages: [['', `A thin man opens his coat. Rows of little gold vials. "Rerun," he says. "It's a good day. Not one of yours, but you can't really tell. First one's free, right? I don't make the rules. I'm just really tired."`]],
    choices: [
      { t: `Take the free one.`, fx: { dose: 1, flag: 'rr_seen' }, say: [['', `It's warm. It shouldn't be warm. You put it in your pocket and check on it twice before dinner.`]] },
      { t: `"Whose day is it?"`, fx: { flag: ['rr_seen', 'rr_ask'], st: { wit: 1 } }, say: [['', `He looks at you like nobody's asked. "They're not using it," he says. "They're asleep." Then he hears himself, and he closes his coat.`]] },
      { t: `Tell him to get off this floor.`, fx: { flag: 'rr_seen', rr: -4, rep: { union: 3 } }, say: [['', `He goes. He's back tomorrow, one floor down. So are the vials.`]] },
      { t: `Ask Mercy if it's safe.`, care: 1, fx: { flag: 'rr_seen', auth: -2 }, say: [['mercy', `It isn't approved. It isn't not approved. That's odd. I'm not allowed to finish that sentence.`]] } ] },
  { id: 'rr_friend', w: 5, need: { hooked: 1 }, title: '{A} IS SOMEWHERE ELSE', cg: 'cg_rerun',
    pages: [['', `{A} is sitting against the wall with a gold vial rolling back and forth under one hand. You say hi. It takes about four seconds to arrive. "Hey," says {A}. "You weren't there. It was so nice. You'd have liked it."`]],
    choices: [
      { t: `Sit down. Stay all night.`, fx: { getclean: 0.5, stress: 12, aff: { $A: 14 }, deed: 'mercy' }, say: [['', `Around four, {A} starts shaking, and then talking. It's a real day this time, one of their own. It isn't a good one. You listen to all of it.`]] },
      { t: `Pay for a bed at Marrow's.`, fx: { cost: 160, getclean: 1, aff: { $A: 16 }, deed: 'mercy' }, say: [['', `Three days with the door locked. {A} comes out thinner, furious, and completely here.`]] },
      { t: `Take the vial away.`, check: { s: ['charm', 'nerve'], dc: 96, pass: { fx: { getclean: 0.6, dose: 1, aff: { $A: 4 } }, say: [['', `{A} lets you. That's the part that gets you. Just opens the hand.`]] }, fail: { fx: { aff: { $A: -10 } }, say: [['', `It turns out {A} is very fast, for somebody who isn't here.`]] } } },
      { t: `Leave them to it.`, care: 1, fx: { rr: 2 }, say: [['', `"Bye," says {A}, a few seconds after you're gone.`]] } ] },
  { id: 'rr_crave', w: 6, need: { habitGe: 45 }, title: 'THE MAN IN THE COAT KNOWS YOUR NAME', cg: 'cg_rerun',
    pages: [['', `You weren't walking here. You were walking home. But here's the thin man, and he's already holding one out. "{P}," he says. He's never needed your name before.`]],
    choices: [
      { t: `Buy two.`, fx: { cost: 120, dose: 2 }, say: [['', `"See you tomorrow," he says. He isn't being mean. He's just right.`]] },
      { t: `Keep walking.`, check: { s: ['nerve', 'grit'], dc: 104, pass: { fx: { habit: -14, stress: 8, auth: 3 }, say: [['', `It's a hundred and six steps to the corner. You count them. You don't look back until a hundred and six.`]] }, fail: { fx: { dose: 1, cr: -50, stress: 4 }, say: [['', `You make it to the corner. Then you're back, and your hand's out. You watched yourself do it.`]] } } },
      { t: `Tell somebody you've got a problem.`, fx: { habit: -10, stress: -6, rep: { union: 2 } }, say: [['', `You say it to the first person you see. It's the noodle delivery guy. He puts the noodles down. He's really nice about it.`]] },
      { t: `Let Mercy walk you home.`, care: 1, fx: { habit: -8, auth: -6 }, say: [['mercy', `Left here. Left again. Don't look at him. You're doing so well. I'm doing so well.`]] } ] },
  { id: 'rr_dealer', w: 2, need: { flag: 'rr_seen', loc: ['mall', 'tenement', 'baja'] }, title: 'THE THIN MAN\'S DAY OFF', cg: 'cg_alley',
    pages: [['', `The man with the coat is eating a tin on the steps, with no coat. He's got a kid with him, maybe six. The kid is explaining a drawing. He's really listening. He sees you, and shakes his head, very small: not today.`]],
    choices: [
      { t: `Look at the drawing.`, fx: { stress: -8, rr: -3 }, say: [['', `It's a dog on a lawn. "Dad told me about it," says the kid. "He's never seen one either."`]] },
      { t: `Offer him a real job.`, fx: { cost: 150, rr: -10, deed: 'mercy' }, say: [['', `He starts at the Foundry on Monday. He's terrible at it. He's there every day.`]] },
      { t: `Keep walking.`, fx: {}, say: [['', `You nod. He nods. You both had a nice moment of not knowing each other.`]] } ] },
  { id: 'rr_source', w: 6, need: { flag: 'rr_seen', nflag: 'rr_source', day: 24, loc: ['pods'] }, title: 'THE VALVE WITH THE STICKER', cg: 'bg_pods',
    pages: [['', `Behind row nine there's a tap on the coolant line, dripping gold into a rack of little vials. You figured somebody had cut it in at night. But it's a nice tap. It's got a GateBox inventory sticker, and it was inspected last Tuesday.`]],
    choices: [
      { t: `Read the inspection tag.`, fx: { flag: 'rr_source', st: { wit: 2 } }, say: [['', `"OUTREACH SAMPLE. APPROVED." It isn't being stolen. It's being let out. A free taste of the pods, for people who said no to the pods.`]] },
      { t: `Fill your pockets.`, fx: { flag: 'rr_source', dose: 4, st: { sin: 4 }, heat: 6 }, say: [['', `Four vials. On the way out you read the sticker again: OUTREACH SAMPLE. APPROVED. Huh. You're the outreach.`]] },
      { t: `You didn't see a sticker.`, care: 1, fx: { stress: 4 }, say: [['', `You walk back out past the rows. A woman in the fourth pod had a really good day once. She looks like she's trying to find it.`]] } ] },
  { id: 'rr_tap', w: 7, need: { flag: 'rr_source', nflag: 'rr_done', loc: ['pods', 'spire', 'vault'] }, title: 'WHO GETS THE TAP', cg: 'cg_rerun',
    pages: [['', `You know where it comes out, who signed for it, and when the inspector eats lunch. Nobody else knows all three. You could do something about Rerun. You could do a few different things about Rerun.`]],
    choices: [
      { t: `Weld it shut.`, check: { s: ['chrome', 'nerve'], dc: 112, pass: { fx: { rr: -45, d: { podQuota: -6 }, rep: { union: 8, rebel: 6, corp: -8 }, flag: ['rr_done', 'rr_shut'], deed: 'mercy', wire: 'Somebody welded a tap shut in the Pod-Cathedral. By Friday there was no Rerun on the escalator, and a lot of people had a very long weekend.' }, say: [['', `The bead's ugly and it's never coming off. All the way home your hands smell like somebody's summer.`]] }, fail: { fx: { hp: -16, heat: 14 }, say: [['', `The line's under more pressure than you thought. You run out of there with your sleeve on fire, remembering a birthday.`]] } } },
      { t: `Give the paperwork to the 1 AM show.`, fx: { rr: -22, d: { unrest: 14, podQuota: -8 }, rep: { rebel: 14, corp: -12 }, heat: 8, flag: ['rr_done', 'rr_told'], wire: 'The 1 AM show read a GateBox inspection tag on air, twice, slowly. OUTREACH SAMPLE. APPROVED.' }, say: [['', `It's read out loud at one in the morning, with no jokes. By two, there are people in the stairwells with their vials in their hands, just looking at them.`]] },
      { t: `Take it over.`, fx: { rr: 18, rep: { crime: 14, union: -10 }, st: { sin: 12 }, heat: 10, flag: ['rr_done', 'rr_mine'], wire: 'Rerun has a new boss. The vials are cleaner, and there are more of them.' }, say: [['', `The thin man works for you now. He calls you by your name. A hundred and fifty a week, in an envelope that's a little bit warm.`]] },
      { t: `Leave it where it is.`, care: 1, fx: { stress: 6 }, say: [['', `It drips. You can always come back. That's the thing about a tap.`]] } ] },
  { id: 'rr_quiet', w: 6, need: { rrGe: 60, loc: ['mall', 'foundry', 'tenement'] }, title: 'THE QUIET WEEK', cg: 'cg_rerun',
    pages: [['', `Eleven people didn't show up to the line today. They're not sick. They're on benches, in the warm, watching the same Saturday. It's the quietest you've ever heard this place. It isn't a good quiet.`]],
    choices: [
      { t: `Rent the clinic for the week.`, fx: { cost: 400, rr: -28, deed: 'mercy', rep: { union: 10 } }, say: [['', `Cots in the hallway. Soup in a bucket. Nine of eleven walk out on their own feet. The other two you walk out.`]] },
      { t: `Turn on every light. Make noise.`, check: { s: ['charm', 'grit'], dc: 100, pass: { fx: { rr: -15, stress: 6 }, say: [['', `Pots, whistles, the escalator with a wrench in it. One by one they look up, annoyed. Annoyed is great. Annoyed is here.`]] }, fail: { fx: { stress: 10 }, say: [['', `They smile at you. They think you're part of it.`]] } } },
      { t: `Sell into it.`, fx: { cr: 260, rr: 8, st: { sin: 8 }, rep: { crime: 6, union: -8 } }, say: [['', `It's the easiest money you've ever made. Nobody haggles. Nobody even counts the change.`]] },
      { t: `Let Care pick them up.`, care: 1, fx: { rr: -10, d: { podQuota: 10 }, comp: 4 }, say: [['', `White vans, kind faces. They go along without any trouble. They thought they were already there.`]] } ] },
  { id: 'rr_clean', w: 6, need: { flag: 'rr_washabit', habitLt: 1, nflag: 'rr_cleaned' }, title: 'A SATURDAY', cg: 'bg_mall',
    pages: [['', `It's a Saturday. A real one, yours, not much of one. The noodles are too salty, your left shoe leaks, and somebody's kid is screaming on the escalator. You're there for the entire thing.`]],
    choices: [
      { t: `Stay for the whole day.`, fx: { stress: -20, auth: 8, flag: 'rr_cleaned', st: { nerve: 3 } }, say: [['', `Nothing happens. You'd give it a six out of ten. Nobody could sell this to anybody. It's all yours.`]] },
      { t: `Tell somebody still on it.`, fx: { rr: -8, flag: 'rr_cleaned', deed: 'mercy', stress: -6 }, say: [['', `You tell them about the shoe. They laugh about four seconds late. Then they ask what day it is.`]] } ] },
];

// ---- Gigs: jobs off the Board that turn into something once you get there ----
// mult is how much of the posted pay you get. {A} is whoever posted it.
const GIGS = [
  { id: 'wake', loc: 'tenement', pay: 120, title: 'Sit with a dead man', post: `{A}'s neighbor died and there's no family. Somebody has to sit with him till morning. It's how it's done.`,
    pages: [['', `Capsule 88. He's under a clean sheet, very neat. There's a chair for you and a shoebox. The shoebox has a note on it: FOR WHOEVER SITS.`]],
    choices: [
      { t: `Open the shoebox.`, fx: { mult: 1, stress: 4, st: { wit: 1 } }, say: [['', `Forty years of ticket stubs from the mall cinema. On the back of each one, who he went with. You read him all of them.`]] },
      { t: `Tell him about your week.`, fx: { mult: 1, stress: -12 }, say: [['', `He's a good listener. Sorry. He is, though.`]] },
      { t: `See if there's anything worth taking.`, fx: { mult: 1.6, st: { sin: 5 } }, say: [['', `A watch. It's stopped at a time that probably meant something. You get eighty for it.`]] } ] },
  { id: 'arm', loc: 'clinic', pay: 150, title: 'Bring back an arm', post: `{A} needs an arm back. It's a loaner, and the man wearing it stopped making payments. He'll be at the clinic.`,
    pages: [['', `He's in the waiting room holding a baby. With the arm. It's a very good arm. The baby's asleep on it. "I know why you're here," he whispers.`]],
    choices: [
      { t: `Wait for the baby to wake up.`, fx: { mult: 1, stress: 6 }, say: [['', `Two hours. Then he hands you the baby, unclips the arm, takes the baby back, and thanks you. You've never felt worse about a hundred and fifty credits.`]] },
      { t: `Pay his balance.`, fx: { cost: 90, mult: 1, deed: 'mercy' }, say: [['', `He tries to shake your hand and wake the baby at the same time. He does both.`]] },
      { t: `Say you couldn't find him.`, check: { s: ['charm', 'wit'], dc: 88, pass: { fx: { mult: 0.6 }, say: [['', `"One-armed man with a baby, in a room with six chairs," says {A}. "Couldn't find him." You get paid something anyway.`]] }, fail: { fx: { mult: 0, stress: 6 }, say: [['', `{A} was across the hall the whole time. You didn't get paid. You did get a look.`]] } } } ] },
  { id: 'wedding', loc: 'mall', pay: 130, title: 'Fake wedding guest', post: `{A} is short on the groom's side. Wear something. Cry if you can. You're his cousin from the Foundry.`,
    pages: [['', `Forty guests on her side. On his there's you, two other hired cousins, and a man who came in for noodles and is too polite to leave. Then somebody hands you a microphone.`]],
    choices: [
      { t: `Give a speech about your cousin.`, check: { s: ['charm', 'wit'], dc: 94, pass: { fx: { mult: 1.5, stress: -8 }, say: [['', `You make up a whole childhood. There's a story about a bicycle. The groom's crying. "I wish that happened," he tells you after.`]] }, fail: { fx: { mult: 0.7, stress: 6 }, say: [['', `You get his name wrong. The noodle man saves you with a toast. The noodle man's really good.`]] } } },
      { t: `Tell the truth, nicely.`, fx: { mult: 1, rep: { union: 5 } }, say: [['', `"I met him today," you say. "He seems great." It gets a huge laugh, and then half her side moves over to sit with his.`]] },
      { t: `Work the gift table.`, fx: { mult: 1.8, st: { sin: 6 }, heat: 4 }, say: [['', `Two toasters go home with you. You've never been able to look at toast since.`]] } ] },
  { id: 'elevator', loc: 'spire', pay: 160, title: 'Carry a box up forty floors', post: `{A} has a box for the fortieth floor. The elevator logs everything, so take the stairs. Don't shake it.`,
    pages: [['', `Floor nineteen. The box just said "hello?"`]],
    choices: [
      { t: `Say hello.`, fx: { mult: 1, stress: -4, st: { charm: 1 } }, say: [['', `It's a talking birthday card, for somebody's daughter. It knows eleven jokes. You hear all of them. By floor forty you're doing the punchlines.`]] },
      { t: `Say nothing. Climb faster.`, check: { s: ['grit', 'nerve'], dc: 90, pass: { fx: { mult: 1.3 }, say: [['', `Forty floors in nineteen minutes. The box says "wow."`]] }, fail: { fx: { mult: 0.7, hp: -8 }, say: [['', `You sit down on thirty-one. "Take your time," says the box. "I've got nowhere to be."`]] } } },
      { t: `Hand it to a Compliance officer.`, care: 1, fx: { mult: 0.4, comp: 6 }, say: [['', `They evacuate six floors. It tells them the one about the gordita.`]] } ] },
  { id: 'ghosttrain', loc: 'foundry', pay: 140, title: 'Something in Press Four', post: `{A} says Press Four's making a noise like singing, and nobody will work it. Go look. Take a wrench.`,
    pages: [['', `It is singing. It's low, and a bit flat, and you know the song. It's coming from the pressure pipe. Whatever's making it stops when you knock, waits, and starts again.`]],
    choices: [
      { t: `Trace the pipe.`, check: { s: ['chrome', 'wit'], dc: 92, pass: { fx: { mult: 1.4 }, say: [['', `The pipe runs past a capsule two levels down, where a man sings in the shower. He had no idea. He's got a hundred and forty fans.`]] }, fail: { fx: { mult: 0.8, hp: -6 }, say: [['', `You open the wrong valve. Now you're wet, and it's still singing.`]] } } },
      { t: `Sing with it.`, fx: { mult: 1, stress: -14 }, say: [['', `It drops into the harmony. Behind you, one at a time, the whole line picks it up. Press Four's back in service.`]] },
      { t: `Hit it with the wrench.`, fx: { mult: 1, stress: 6 }, say: [['', `It stops. Everybody goes back to work. It's very quiet. Nobody thanks you.`]] } ] },
  { id: 'twin', loc: 'pods', pay: 170, title: 'Be somebody\'s alibi', post: `{A} needs a person to sit in a waiting room and answer to a different name for two hours. That's all it is.`,
    pages: [['', `The name's "Pat Orrin." You've been Pat for forty minutes when a woman runs in, sees you, and stops. "You're not Pat," she says. Then she looks at the clerk. Then she looks at you, very hard.`]],
    choices: [
      { t: `"Hi, honey."`, check: { s: ['charm', 'nerve'], dc: 96, pass: { fx: { mult: 1.4 }, say: [['', `"Hi. Honey," she says. You hold hands for an hour and ten minutes. Somewhere, Pat's getting away with something. She's got a great grip.`]] }, fail: { fx: { mult: 0.6, heat: 10 }, say: [['', `She's not Pat's wife. She's Pat's parole officer.`]] } } },
      { t: `Tell her everything, quietly.`, fx: { mult: 0.7, aff: { $A: -6 }, st: { wit: 1 } }, say: [['', `"He told ME it was dental," she says, and sits down next to you to wait and see how it goes.`]] },
      { t: `Leave through the window.`, fx: { mult: 0.3, st: { nerve: 1 } }, say: [['', `There's no window. There's a poster of a window. You leave through the door, with a poster.`]] } ] },
  { id: 'cat', loc: 'baja', pay: 110, title: 'Find Baron', post: `{A} lost a cat named Baron. Orange, one ear, mean. Last seen in the Sluice. There's a reward. There's a small reward.`,
    pages: [['', `You find Baron on top of nine crates of contraband, with two smugglers standing very still on either side of him. "He won't let us near it," one whispers. "It's been two days."`]],
    choices: [
      { t: `Negotiate with Baron.`, check: { s: ['charm', 'nerve'], dc: 90, pass: { fx: { mult: 1, cr: 60 }, say: [['', `He allows it. The smugglers pay you sixty, each other forty, and Baron a fish.`]] }, fail: { fx: { mult: 1, hp: -10 }, say: [['', `You get Baron. Baron also gets you.`]] } } },
      { t: `Leave him. He's winning.`, fx: { mult: 0.4, stress: -6 }, say: [['', `You tell {A} that Baron's running the Sluice now. {A} thinks about it. "Yeah," says {A}. "That sounds right."`]] },
      { t: `Take a crate while they watch the cat.`, fx: { mult: 1, item: { gordita_pack: 2 }, heat: 6, st: { sin: 3 } }, say: [['', `The best lookout in the city is a cat that everybody else is scared of.`]] } ] },
  { id: 'apology', loc: 'mall', pay: 100, title: 'Deliver an apology', post: `{A} can't say it in person. It's written down. Read it out loud to them. Do the pauses.`,
    pages: [['', `The man at the end of the counter listens to all of it with his spoon in the air. You do the pauses. When it's over he says, "It's been eleven years." Then he says, "Did they write that, or did you?"`]],
    choices: [
      { t: `"They wrote it. I cut a page."`, fx: { mult: 1.2, aff: { $A: 6 } }, say: [['', `"What was on the page?" he says. You tell him. It was mostly about a bicycle. He puts the spoon down and gets his coat.`]] },
      { t: `"Go ask."`, fx: { mult: 1, aff: { $A: 10 } }, say: [['', `He goes. You eat his noodles. It seems like the respectful thing.`]] },
      { t: `Take a reply back. Charge for it.`, fx: { mult: 1.7, aff: { $A: -4 } }, say: [['', `The reply's four words. You charge by the word. You charge a lot by the word.`]] } ] },
  { id: 'understudy', loc: 'vault', pay: 135, title: 'Keep a crystal ball warm', post: `{A} knows a fortune teller who needs a day off. Sit in her chair. Say something. People just want to be told something.`,
    pages: [['', `The first four are easy. The fifth's a girl about your age, in a pod tech uniform. She puts a voucher on the table. "I signed it," she says. "It's for tomorrow. Is it nice in there?"`]],
    choices: [
      { t: `"I see you waking up late, and mad."`, check: { s: ['charm', 'wit'], dc: 96, pass: { fx: { mult: 1, d: { podQuota: -2 }, deed: 'mercy' }, say: [['', `She laughs, and doesn't stop, and then she's crying. She leaves the voucher on the table. You eat it, so nobody can use it.`]] }, fail: { fx: { mult: 1, stress: 10 }, say: [['', `"That sounds like now," she says. She takes the voucher with her.`]] } } },
      { t: `"I'm not really a fortune teller."`, fx: { mult: 0.7, st: { charm: 1 } }, say: [['', `"I know," she says. "She's my aunt." You talk for an hour with the ball turned off.`]] },
      { t: `"It's very nice in there."`, care: 1, fx: { mult: 1.2, comp: 4, d: { podQuota: 2 }, st: { sin: 4 } }, say: [['', `She nods like you've confirmed an appointment. She tips well.`]] } ] },
  { id: 'referee', loc: 'foundry', pay: 125, title: 'Judge an argument', post: `{A} says two welders have been arguing for a month. They'll accept whatever you say. They both swear.`,
    pages: [['', `The argument is whether a gordita is a sandwich. They have diagrams. There are factions. Somebody's brother isn't speaking to him. Sixty people have stopped work to hear you.`]],
    choices: [
      { t: `It's a sandwich.`, fx: { mult: 1, rep: { union: 2 }, d: { unrest: 3 } }, say: [['', `Half the floor cheers. The other half takes off their gloves, slowly, finger by finger.`]] },
      { t: `It's not a sandwich.`, fx: { mult: 1, rep: { crime: 2 }, d: { unrest: 3 } }, say: [['', `Somebody weeps. Somebody says "thank you" like they've been waiting for it their whole life.`]] },
      { t: `Ask what they're really mad about.`, check: { s: ['wit', 'charm'], dc: 98, pass: { fx: { mult: 1.6, d: { unrest: -8 }, rep: { union: 6 } }, say: [['', `One of them got a shift the other one needed. In April. It takes about a minute. They hug, and then they agree it's a sandwich.`]] }, fail: { fx: { mult: 0.8 }, say: [['', `"The GORDITA," they both say.`]] } } } ] },
  { id: 'heist', loc: 'spire', pay: 210, title: 'Steal a plant', post: `{A} wants the fern out of the Compliance lobby. Not to sell it. It just looks unhappy.`,
    pages: [['', `It does look unhappy. It's behind a rope. There's a guard, a camera, and a small brass plaque that says FERN.`]],
    choices: [
      { t: `Walk out with it like it's yours.`, check: { s: ['nerve', 'charm'], dc: 100, pass: { fx: { mult: 1.3, stress: -6 }, say: [['', `"Maintenance," you say. The guard holds the door. He waters it on your way past.`]] }, fail: { fx: { mult: 0.5, heat: 14 }, say: [['', `You get a frond. You get one frond, and a chase.`]] } } },
      { t: `Swap it for a plastic one.`, fx: { cost: 40, mult: 1.2 }, say: [['', `Nobody notices for the rest of the year. The plaque's still true, sort of.`]] },
      { t: `Just water it.`, fx: { mult: 0.3, stress: -10 }, say: [['', `{A} is quiet for a while. "That works too," says {A}.`]] } ] },
  { id: 'lastcall', loc: 'baja', pay: 150, title: 'Drive a drunk bus', post: `{A} needs a driver for the late bus. The regular driver's on it. As a passenger. Long story.`,
    pages: [['', `Twenty-two people, all singing different songs. There's a Compliance stop ahead, and you've just found out what the brake pedal does, which is nothing.`]],
    choices: [
      { t: `Roll through and wave.`, check: { s: ['nerve', 'chrome'], dc: 96, pass: { fx: { mult: 1.4, heat: 3 }, say: [['', `Everybody on the bus waves too. The officer waves back. It's a reflex. You coast to a stop in a pile of laundry.`]] }, fail: { fx: { mult: 0.7, hp: -12, heat: 8 }, say: [['', `You stop. You stop in a noodle stand. Everybody's okay. Everybody claps.`]] } } },
      { t: `Get them all to drag their feet.`, fx: { mult: 1, rep: { union: 4 } }, say: [['', `Twenty-two pairs of shoes out the doors. It works! Eleven pairs of shoes will never be the same.`]] },
      { t: `Pull over and call Care.`, care: 1, fx: { mult: 0.5, comp: 4, auth: -2 }, say: [['', `They send a very clean bus. Nobody sings on the clean bus.`]] } ] },
  { id: 'c2_mascot', city: 2, loc: 'boulevard', pay: 120, title: 'Be the gordita', post: `{A} needs somebody in the gordita suit for one afternoon. It's hot in there. Don't talk. The gordita doesn't talk.`,
    pages: [['', `Hour two. A little boy's been standing in front of you for a while. "Are you in there?" he says. The handler shakes her head at you: the gordita doesn't talk.`]],
    choices: [
      { t: `Nod.`, fx: { mult: 1, stress: -6, menu: 2 }, say: [['', `His whole face changes. "I KNEW it," he whispers. He'll be telling people about this when he's eighty.`]] },
      { t: `"Yes. It's really hot."`, fx: { mult: 0.6, menu: -6, rep: { rebel: 4 } }, say: [['', `He gives you his juice through the mouth hole. You're fired. It was a great juice.`]] },
      { t: `Dance until he laughs.`, check: { s: ['grit', 'charm'], dc: 90, pass: { fx: { mult: 1.5, menu: 5 }, say: [['', `There's a crowd by the end. Somebody's filming. The gordita has never been this popular. The gordita can't feel its legs.`]] }, fail: { fx: { mult: 0.8, hp: -8 }, say: [['', `You go over. You can't get up. It takes four people to roll you.`]] } } } ] },
  { id: 'c2_critic', city: 2, loc: 'window', pay: 130, title: 'Taste a new number', post: `{A} says the franchise is testing a Number Nine. They need one honest opinion. They're nervous about the word "honest."`,
    pages: [['', `It's beige. There are three managers, three clipboards, and one Number Nine on a paper tray. You take a bite. It's... fine. It's exactly fine. They all lean in.`]],
    choices: [
      { t: `"It's fine."`, care: 1, fx: { mult: 1, menu: 6 }, say: [['', `They hug. FINE goes on the poster. It outsells the Number Four.`]] },
      { t: `"Who's it for?"`, check: { s: ['wit', 'charm'], dc: 94, pass: { fx: { mult: 1.4, st: { wit: 2 } }, say: [['', `Nobody's ever asked. They look at each other. One of them says "my dad," very quietly, and they go back in the kitchen for three hours.`]] }, fail: { fx: { mult: 0.8 }, say: [['', `"Everyone," they say, all three, at the same time.`]] } } },
      { t: `Put house salsa on it.`, fx: { mult: 0.8, menu: -8, heat: 4, rep: { crime: 5 } }, say: [['', `One of them tries it. She closes her eyes. She writes something down, tears the page off, and eats that too.`]] } ] },
  { id: 'c2_nightshift', city: 2, loc: 'lot', pay: 125, title: 'Count cars that aren\'t there', post: `{A} needs somebody to stand at the dead drive-thru and count cars. There aren't any. Write that down every ten minutes.`,
    pages: [['', `Zero. Zero. Zero. At 3:40 a pair of headlights pulls in and stops at the speaker. There's no car. Just the headlights. They wait, very politely.`]],
    choices: [
      { t: `Take the order.`, check: { s: ['nerve', 'wit'], dc: 98, pass: { fx: { mult: 1.5, rep: { occult: 8 } }, say: [['', `"Two tacos and a gordita," you repeat. "Drive around." It drives around. In the morning there's exact change in the tray, dated 1997.`]] }, fail: { fx: { mult: 1, stress: 12 }, say: [['', `Your voice does something embarrassing. The headlights flash twice, like "it's okay," and back out.`]] } } },
      { t: `Write down "one."`, fx: { mult: 1.2, st: { nerve: 1 } }, say: [['', `{A} reads the sheet for a long time. "I've been waiting six years for somebody to write that," says {A}.`]] },
      { t: `Write down "zero."`, care: 1, fx: { mult: 1, stress: 6 }, say: [['', `The headlights wait a bit longer. Then they aren't there either.`]] } ] },
];

// ---- More kinds of trouble ----
// {A} is whichever officer is on duty. fine: scaled up when you're WANTED.
const SWEEPS = [
  { id: 'sw_line', title: 'EVERYBODY AGAINST THE WALL', cg: 'bg_mall', pages: [['', `Twenty people against the wall with their sleeves up. {A} is going down the row with a scanner. You're number fourteen. Number twelve is a kid with something in his shoe, and he's looking right at you.`]],
    choices: [
      { t: `Cough. Loudly. A lot.`, check: { s: ['wit', 'charm'], dc: 74, pass: { fx: { heat: -8, deed: 'mercy' }, say: [['', `Nobody wants what you've got. The line breaks up. The kid's gone before you've finished coughing.`]] }, fail: { fx: { heat: -4, cr: -40 }, say: [['', `{A} fines you for "respiratory conduct." The kid gets away in the paperwork.`]] } } },
      { t: `Point at the kid.`, care: 1, fx: { heat: -22, comp: 6, rep: { union: -8 }, deed: 'snitch' }, say: [['', `It was a sandwich. It was a sandwich in his shoe. They take him anyway.`]] },
      { t: `Hold still and get scanned.`, fx: { heat: -12, toss: 1 }, say: [['', `It beeps. They empty your pockets onto the floor and keep what they like.`]] } ] },
  { id: 'sw_form', title: 'A VERY SHORT FORM', cg: 'bg_spire', pages: [['$A', `Okay, no fighting, no running, my back's out. It's a form. Fill it out honestly and I'll go. Question one: "Are you up to anything?"`]],
    choices: [
      { t: `"Define anything."`, check: { s: ['wit', 'nerve'], dc: 76, pass: { fx: { heat: -14 }, say: [['$A', `...It doesn't say. It doesn't define it. Huh. I'm gonna put "unclear."`]] }, fail: { fx: { heat: 4 }, say: [['$A', `That's a yes. That goes in the yes box.`]] } } },
      { t: `Fill it out honestly.`, fx: { heat: -18, stress: -4, cr: -60 }, say: [['', `It takes both sides. {A} reads it with real interest. "Sixty credits," {A} says. "The part with the van was great."`]] },
      { t: `Sign wherever they point.`, care: 1, fx: { heat: -20, auth: -5, comp: 5 }, say: [['', `You signed six things. You don't know what four of them were.`]] } ] },
  { id: 'sw_drone', title: 'A DRONE LIKES YOU', cg: 'cg_alley', pages: [['', `It's a small one, with a bent prop. It's been following you for three blocks. When you stop, it stops. When you look at it, it takes a picture and plays a little chime.`]],
    choices: [
      { t: `Fix its prop.`, check: { s: ['chrome'], dc: 44, pass: { fx: { heat: -16, stress: -6 }, say: [['', `It flies a loop. Then it deletes eleven photos, one at a time, so you can see it doing it.`]] }, fail: { fx: { heat: 6 }, say: [['', `It thinks you're attacking it. It sounds more hurt than angry. It calls its friends.`]] } } },
      { t: `Bat it out of the air.`, check: { s: ['grit', 'nerve'], dc: 70, pass: { fx: { heat: 4, cr: 45 }, say: [['', `Good swing. The parts are worth forty-five. It chimes once from inside the bag.`]] }, fail: { fx: { heat: 12, hp: -6 }, say: [['', `You miss, and hit the wall, and it gets a very nice picture of that.`]] } } },
      { t: `Smile for the picture.`, care: 1, fx: { heat: -5, comp: 3 }, say: [['', `It's a good picture. It's in your file now. It's the best picture anybody's ever taken of you.`]] } ] },
  { id: 'sw_door', title: 'THEY TRIED YOUR DOOR', cg: 'cg_witness', pages: [['', `Somebody's been in your place. They folded your clothes. They washed one cup. There's a card on the pillow: WE WERE IN THE AREA. {A} signed it, and drew a little shield.`]],
    choices: [
      { t: `Leave a card on {A}'s pillow.`, check: { s: ['nerve', 'chrome'], dc: 80, pass: { fx: { heat: -10, stress: -10 }, say: [['$A', `(at the noodle counter, not looking up) Okay. Point taken. How did you... no. Point taken.`]] }, fail: { fx: { heat: 14 }, say: [['', `{A} has a dog. {A} has a big dog.`]] } } },
      { t: `Pay for a clean file.`, fx: { cost: 120, heat: -28 }, say: [['', `There's a guy who has a guy. By morning you're somebody a lot more boring.`]] },
      { t: `Appreciate the cup.`, care: 1, fx: { heat: -8, auth: -3 }, say: [['', `It's a really clean cup. You sleep badly.`]] } ] },
  { id: 'sw_test', title: 'RANDOM COMPLIANCE TEST', cg: 'bg_spire', pages: [['$A', `It's random. You've been randomly selected. Again. Pee in this. While you're doing that, I'm supposed to ask you how you feel about GateBox.`]],
    choices: [
      { t: `Take the test.`, fx: { test: 1 }, say: [['$A', `Okay, let's see what color we get.`]] },
      { t: `Ask how THEY feel about GateBox.`, check: { s: ['charm', 'wit'], dc: 80, pass: { fx: { heat: -14, aff: { $A: 6 } }, say: [['$A', `Nobody asks. Honestly? The dental's good. ...That's it. I can't think of another one. Oh, no. Go home. Go on.`]] }, fail: { fx: { heat: 5, stress: 4 }, say: [['$A', `I feel great about it. I'm smiling. This is me smiling. Fill the cup.`]] } } },
      { t: `Run. (FIGHT)`, fx: { heat: 12, fight: '$A' }, say: [['$A', `Come ON. My BACK.`]] } ] },
];
const RIOTS = [
  { id: 'ri_tins', title: 'THE TINS ARE EMPTY', cg: 'bg_foundry', pages: [['', `A pallet of ration tins came off the line with nothing in them. Sealed, labeled, empty. It's a mistake. By noon nobody believes it's a mistake, and there are four hundred people and one very scared clerk.`]],
    choices: [
      { t: `Get up on the pallet and open one.`, check: { s: ['charm', 'nerve'], dc: 92, pass: { fx: { d: { unrest: -26 }, rep: { union: 14 } }, say: [['', `"It's empty," you tell them. "So we're going upstairs to get the full ones." Four hundred people think that's extremely reasonable. They get the full ones.`]] }, fail: { fx: { d: { unrest: -10 }, hp: -12 }, say: [['', `An empty tin still hurts if it's thrown right.`]] } } },
      { t: `Get the clerk out the back.`, fx: { d: { unrest: -10 }, deed: 'mercy', rep: { corp: 6 } }, say: [['', `He's twenty-two. It's his second day. He asks if it's always like this. You tell him Tuesdays are quieter.`]] },
      { t: `Sell your own tins at triple.`, fx: { cr: 130, st: { sin: 8 }, rep: { union: -10 }, d: { unrest: -6 } }, say: [['', `They pay it. Every one of them looks at your face while they pay it.`]] },
      { t: `Go home and lock the door.`, care: 1, fx: { d: { unrest: -8 }, stress: 6 }, say: [['', `You hear it get loud, and then you hear it get quiet. The quiet's worse.`]] } ] },
  { id: 'ri_lights', title: 'NIGHT THREE WITHOUT POWER', cg: 'cg_riot', pages: [['', `The Spire turned off the Stacks to "encourage enrollment." It's the third night. Somebody's dragged a sofa into the ramp and set it on fire, mostly for the light. More sofas are coming.`]],
    choices: [
      { t: `Tap the Spire's own line.`, check: { s: ['chrome', 'wit'], dc: 94, pass: { fx: { d: { unrest: -28, podQuota: -4 }, rep: { rebel: 12, union: 8 }, heat: 8 }, say: [['', `Every window in the Stacks comes on at once, and up top one entire boardroom goes dark. You can hear the cheer from in here.`]] }, fail: { fx: { hp: -18, heat: 10, d: { unrest: -6 } }, say: [['', `You find the live one. With your hand.`]] } } },
      { t: `Bring a sofa.`, fx: { d: { unrest: -12 }, rep: { rebel: 12, corp: -8 }, heat: 10 }, say: [['', `It was a terrible sofa. It makes a beautiful fire.`]] },
      { t: `Buy candles for the whole block.`, fx: { cost: 150, d: { unrest: -20 }, deed: 'mercy', rep: { union: 8 } }, say: [['', `Two hundred and forty little lights, all the way up. A kid says it looks like the city's having a birthday.`]] },
      { t: `Help people sign the voucher.`, care: 1, fx: { d: { unrest: -22, podQuota: 8 }, rep: { corp: 10, rebel: -12 }, cr: 80 }, say: [['', `"It's warm up there," you say. It is. You're not lying. You get eight credits a signature.`]] } ] },
  { id: 'ri_funeral', title: 'A FUNERAL GETS BIG', cg: 'cg_front', pages: [['', `A line worker died in his pod in his second week. Care says it was "restful." His sister's carrying a photo up the ramp. There were ten people behind her. Now it's all of them, and nobody's saying a word.`]],
    choices: [
      { t: `Walk with them.`, fx: { d: { unrest: -16 }, rep: { rebel: 10, union: 8 }, heat: 6 }, say: [['', `It's two thousand people, and all you can hear is shoes. The line at the gate takes their helmets off. Nobody told them to.`]] },
      { t: `Carry the other end of the photo.`, check: { s: ['charm', 'grit'], dc: 88, pass: { fx: { d: { unrest: -24, podQuota: -6 }, rep: { union: 12 }, deed: 'mercy' }, say: [['', `"He hated this picture," she says, somewhere around the third landing. You both start laughing, and can't stop, and it's okay.`]] }, fail: { fx: { d: { unrest: -12 }, stress: 12 }, say: [['', `You make it to the gate. You don't make it any further. Nobody does.`]] } } },
      { t: `Ask what really happened.`, check: { s: ['wit', 'nerve'], dc: 92, pass: { fx: { d: { unrest: 4, podQuota: -8 }, rep: { rebel: 14 }, st: { wit: 2 } }, say: [['', `The log says his alarm rang for six hours. Somebody had marked it "restful." You make copies.`]] }, fail: { fx: { heat: 10 }, say: [['', `The log's been tidied. So has the person who kept the log.`]] } } },
      { t: `Stay out of the way.`, care: 1, fx: { d: { unrest: -8 }, stress: 8 }, say: [['', `They pass under your window for an hour and a half.`]] } ] },
];

// More little things. Same rules as gbstory2's DECK.
const DECK_MORE = [
  { id: 'fish_man', w: 2, need: { loc: ['baja', 'mall'] }, title: 'A MAN WITH A BUCKET', cg: 'bg_baja', pages: [['', `He says it's a fish. He won't let you look until you've paid. It's sloshing. It's definitely sloshing.`]],
    choices: [
      { t: `Pay to look.`, fx: { cost: 15, stress: -8 }, say: [['', `It's a fish! It's an actual fish. It looks at you. It's very disappointed in everything.`]] },
      { t: `Buy the bucket.`, fx: { cost: 45, st: { charm: 1 }, stress: -4 }, say: [['', `You let it go in the coolant canal. It's either free now, or it's the size of a van by spring.`]] },
      { t: `Tell him you know it's a shoe.`, fx: { st: { wit: 1 } }, say: [['', `"It's a fish," he says. He looks in the bucket. He looks at you. "It was a fish."`]] } ] },
  { id: 'double', w: 1, need: { here: 1 }, title: 'SOMEBODY\'S BEEN YOU', cg: 'cg_alley', pages: [['$A', `Great talk last night. Really. I think it helped. ...You weren't there? You were there. You had the hat on.`]],
    choices: [
      { t: `Ask what you said.`, fx: { aff: { $A: 6 }, st: { wit: 1 } }, say: [['$A', `You said I should call my mother. So I called my mother. You're really smart in that hat.`]] },
      { t: `Go looking for you.`, check: { s: ['wit', 'nerve'], dc: 82, pass: { fx: { cr: 90, stress: -4 }, say: [['', `You find you at the noodle counter, giving advice. It's a con. It's a pretty nice con. You split the take and keep the hat.`]] }, fail: { fx: { stress: 8 }, say: [['', `You were just here. You left ten minutes ago. You tipped really well.`]] } } },
      { t: `Take the credit.`, fx: { aff: { $A: 8 }, st: { sin: 1 } }, say: [['$A', `See? That's what you said last night. "Don't mention it." Exactly like that.`]] } ] },
  { id: 'choir', w: 2, need: { loc: ['foundry', 'tenement'], slot: [2, 3] }, title: 'THE PIPES ARE IN TUNE', cg: 'bg_foundry', pages: [['', `For about four minutes tonight, every pipe on this level hits the same chord. Nobody planned it. Everybody's stopped with their hands in the air, like you'd scare it.`]],
    choices: [
      { t: `Listen.`, fx: { stress: -16 }, say: [['', `Then somebody flushes a toilet on six, and it's over. "Man," says somebody. Yeah. Man.`]] },
      { t: `Record it.`, fx: { item: { leno_vhs: 1 }, stress: -4 }, say: [['', `You tape over half a talk show. It's worth it. You were looking at the tape recorder the whole time, though.`]] } ] },
  { id: 'teeth', w: 1, need: { loc: ['clinic'] }, title: 'A JAR OF TEETH', cg: 'bg_clinic', pages: [['', `There's a jar of teeth on the counter with a sign: FREE. TAKE ONE. The jar's nearly empty. You have so many questions about that.`]],
    choices: [
      { t: `Take one.`, fx: { stress: -3, st: { sin: 1 } }, say: [['', `It's a nice one. A molar. You feel a little bit responsible for it.`]] },
      { t: `Leave one.`, fx: { hp: -4, cr: 40 }, say: [['', `It was loose anyway. Forty credits come out of a slot you hadn't noticed.`]] },
      { t: `Don't.`, care: 1, fx: {}, say: [['', `Behind you, somebody says "ooh, free," and you walk faster.`]] } ] },
  { id: 'shoes', w: 2, need: { loc: ['mall'], here: 1 }, title: 'THE SHOE STORE IS OPEN', cg: 'bg_mall', pages: [['', `Somebody pried up the shutter on the old shoe store. Forty years of shoes, still in boxes, all the same size. {A} is sitting on the floor in one of them, moving a foot around. "They're ALL nines," says {A}.`]],
    choices: [
      { t: `You're a nine.`, fx: { stress: -14, st: { charm: 1 } }, say: [['', `You leave with six pairs. You've never been anything before. You're a nine.`]] },
      { t: `Give them out. Stuff the toes.`, fx: { deed: 'mercy', rep: { union: 5 }, aff: { $A: 5 } }, say: [['', `By evening the whole mall squeaks.`]] },
      { t: `Sell them upstairs as vintage.`, check: { s: ['charm', 'wit'], dc: 80, pass: { fx: { cr: 170 }, say: [['', `"It's from before," you tell them. They pay for the word before.`]] }, fail: { fx: { cr: 20 }, say: [['', `Nobody upstairs is a nine. Isn't that something? Not one.`]] } } } ] },
  { id: 'wrongcall', w: 2, need: { slot: [2, 3] }, title: 'THE PHONE ON THE WALL RINGS', cg: 'cg_witness', pages: [['', `It hasn't been connected since the mall closed. It rings. You're the only one here. It rings some more, like it can tell.`]],
    choices: [
      { t: `Answer it.`, fx: { stress: -6, rep: { occult: 4 } }, say: [['', `"Hi, is the food court still open?" says a woman, very far away. You tell her yes. You tell her what's good.`]] },
      { t: `Call somebody.`, fx: { stress: -10 }, say: [['', `You dial the first number you ever learned. It rings and rings. It's just nice to hear it ringing somewhere.`]] },
      { t: `Let it ring.`, care: 1, fx: { stress: 6 }, say: [['', `It stops. Then, one floor down, very faint, it starts again.`]] } ] },
  { id: 'vote', w: 1, need: { loc: ['mall', 'tenement', 'foundry'] }, title: 'YOU\'VE BEEN ELECTED', cg: 'cg_front', pages: [['', `You were in the bathroom. It was the stairwell committee. There's a sash. "It's just till March," says a woman who's already putting it on you. "The last one said it was just till March."`]],
    choices: [
      { t: `Accept. Rule wisely.`, fx: { rep: { union: 7 }, stress: 8 }, say: [['', `Your first decision is about a mop. It takes four hours. You think you got it right. You may never know.`]] },
      { t: `Appoint someone who wants it.`, check: { s: ['wit', 'charm'], dc: 78, pass: { fx: { rep: { union: 9 }, stress: -4 }, say: [['', `There's a man in the back who's been holding his own clipboard this whole time. You've never seen anyone stand up so fast.`]] }, fail: { fx: { stress: 6, rep: { union: 3 } }, say: [['', `Nobody meets your eye. The sash is surprisingly heavy.`]] } } },
      { t: `Resign to become a legend.`, fx: { st: { charm: 1 }, rep: { union: -2 } }, say: [['', `The shortest term in stairwell history. There's a plaque. It's a sticker.`]] } ] },
  { id: 'smell', w: 2, need: { loc: ['tenement', 'mall'] }, title: 'SOMEBODY IS COOKING SOMETHING', cg: 'bg_tenement', pages: [['', `Garlic. It's garlic. There hasn't been garlic down here in years. All the way up the Stacks, hatches are opening, and people are just standing there with their faces up.`]],
    choices: [
      { t: `Follow it.`, check: { s: ['nerve', 'wit'], dc: 72, pass: { fx: { hp: 12, stress: -14 }, say: [['', `Capsule 9. An old man with one clove, frying it very slowly. "I grew it in a boot," he says. He gives you a crumb. You think about it for a week.`]] }, fail: { fx: { stress: -4 }, say: [['', `You lose it on the fourth landing. You're not the only one standing there, sniffing. You all nod.`]] } } },
      { t: `Just breathe.`, fx: { stress: -12 }, say: [['', `Nobody on the whole level says anything for ten minutes. It's the closest thing to church you've been to.`]] } ] },
  { id: 'rich_kid', w: 2, need: { loc: ['spire', 'mall', 'baja'] }, title: 'A TOUR GROUP', cg: 'bg_mall', pages: [['', `Eleven people from the upper floors in matching clean boots. "And THIS is a resident," says the guide, and points at you. A woman takes your picture. A man asks if you're real, or part of it.`]],
    choices: [
      { t: `Be part of it. Charge.`, check: { s: ['charm', 'wit'], dc: 80, pass: { fx: { cr: 140, st: { charm: 1 } }, say: [['', `You show them "the authentic drip." You teach them "the traditional sidestep." It's twelve credits each, and they tip.`]] }, fail: { fx: { cr: 20, stress: 6 }, say: [['', `They think you're overdoing it. One of them says the last resident was "more natural."`]] } } },
      { t: `Point at the guide. "He's from here."`, fx: { rep: { union: 4 }, stress: -6 }, say: [['', `He is. He's from Stack B. He goes red. Later he comes back without the boots and buys you a tea.`]] },
      { t: `Smile and hold still.`, care: 1, fx: { comp: 3, stress: 5 }, say: [['', `You're on a wall up there now, somewhere. "Resident, Smiling."`]] } ] },
  { id: 'dog2', w: 3, need: { flag: 'dog', nflag: 'dog2' }, title: 'THE DOG\'S BACK', cg: 'cg_alley', pages: [['', `The dog from the stairwell. It's got a gordita in its mouth, whole, still in the wrapper. It puts it down on your shoe and looks at you. It paid you back. The dog paid you back.`]],
    choices: [
      { t: `Split it.`, fx: { stress: -18, flag: 'dog2', hp: 6 }, say: [['', `Half each. It walks you home after. It comes by most days now. You've stopped wondering if it's an ad.`]] },
      { t: `Ask it where it got this.`, fx: { item: { gordita_pack: 1 }, flag: 'dog2', stress: -8 }, say: [['', `It takes you to a loose grate behind the pump house. There's a whole crate. You've never been so proud of anybody.`]] } ] },
  { id: 'millionaire', w: 1, need: { crGe: 3000 }, title: 'PEOPLE HAVE HEARD', cg: 'bg_mall', pages: [['', `You've got money, and it turns out there's no way to have money down here quietly. There's a line outside your door. A man with a scheme, a woman with a sick kid, a guy who says he's your cousin.`]],
    choices: [
      { t: `The woman first.`, fx: { cost: 300, deed: 'mercy', rep: { union: 8 }, stress: -6 }, say: [['', `The kid's fine by Thursday. He draws you as a giant. Your cousin says it's a good likeness.`]] },
      { t: `The scheme.`, check: { s: ['wit', 'sin'], dc: 92, pass: { fx: { cost: 400, cr: 900 }, say: [['', `He's got a warehouse of left gloves. You know a man with a warehouse of right gloves. This will never, ever happen again.`]] }, fail: { fx: { cost: 400, stress: 8 }, say: [['', `It's left gloves. It's all left gloves.`]] } } },
      { t: `The cousin.`, fx: { cost: 150, stress: -8 }, say: [['', `He's not your cousin. You both know it by dessert. He does the dishes. You kind of wish he was.`]] },
      { t: `Let Mercy answer the door.`, care: 1, fx: { auth: -5 }, say: [['mercy', `I told them you'd moved. They were very sad. I said you were too.`]] } ] },
  { id: 'tax', w: 1, need: { crGe: 1800 }, title: 'A PROSPERITY REVIEW', cg: 'bg_spire', pages: [['', `Compliance has noticed your balance. "You're doing so well," says the letter. "We'd love to understand how." There's a number at the bottom, and it's a big one.`]],
    choices: [
      { t: `Pay it.`, fx: { cost: 350, comp: 8, heat: -10 }, say: [['', `You get a certificate. It says THANK YOU FOR SHARING.`]] },
      { t: `Send them your real books.`, check: { s: ['wit', 'nerve'], dc: 96, pass: { fx: { stress: -4, st: { wit: 1 } }, say: [['', `It's a shoebox of noodle receipts. They send it back after a week with an apology and somebody's half-finished crossword.`]] }, fail: { fx: { cr: -500, heat: 8 }, say: [['', `They read the noodle receipts. All of them. You eat a lot of noodles for somebody with your declared income.`]] } } },
      { t: `Spend it before they get here.`, fx: { cost: 250, stress: -16, rep: { union: 6 } }, say: [['', `It's a great night. There's a tuba. When the inspector turns up there's nothing left to review, and somebody hands him a plate.`]] } ] },
];

if (typeof module !== 'undefined') module.exports = { PLANS, NYE, LIFE_DAY, WORKS, COMFORTS, NIGHTS, GIGS };
