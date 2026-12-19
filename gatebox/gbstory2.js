'use strict';
// ================= GATEBOX 2, PHASES 3–4: CONTENT =================
// Phase 3 "every year different": OMENS, RIVALS, the DECK, FRONTS.
// Phase 4 "Interstate 80": the ROAD, City Two's people (ARCS), the chicken city.
// Rules live in gbwide.js (GBW). Text: {P} you, {A} the citizen in the scene / the driver, {T} a name.
// Scene speakers: a citizen id, '' for narration, 'P' for you, 'R' for this year's rival hustler.

// ---------------- City Two stories (Phase 5 unlocks them like everyone else) ----------------
Object.assign(ARCS, {
  della: { title: 'ONE MEMO', beats: [
    { need: { aff: 0, day: 2 }, title: 'DELLA: THREE PHONES', cg: 'bg_window',
      pages: [
        ['', `Three phones on the supervisor desk: purple, red, teal. They ring at the same time. Della answers all three, one in each hand and one on her shoulder.`],
        ['della', `Yes. Yes. Yes. ...They want three different things by tonight. Purple wants speed. Red wants smiles. Teal wants "a fun surprise." Which do I do?`],
      ],
      choices: [
        { t: `Ask what she wants.`, fx: { aff: { della: 14 }, flag: 'della_asked' },
          say: [['della', `What I want. Me. ...I don't have a line for that. Hold on. I'll make one. Give me a week.`]] },
        { t: `Speed. Speed is easy to measure.`, fx: { aff: { della: 4 }, menu: 3 },
          say: [['della', `Speed. Yes. Purple will be pleased. Purple is never pleased. Thank you anyway.`]] },
        { t: `Do whatever's on the newest memo.`, care: 1, fx: { menu: 4, aff: { della: -4 } },
          say: [['della', `The newest memo says to ask the newest memo. I'm going to sit down for a second.`]] } ] },
    { need: { aff: 25 }, title: 'DELLA: LUPE\'S WINDOW', cg: 'bg_blocks',
      pages: [
        ['della', `Memo two says shut down "unlicensed food activity" in the Blocks. That means Lupe. Memo three says "support community food culture." That also means Lupe.`],
        ['della', `I have to file one of them by morning. You know her. What do I do?`],
      ],
      choices: [
        { t: `File memo three. Call it culture.`, check: { s: ['charm', 'wit'], dc: 54,
            pass: { fx: { aff: { della: 12, lupe: 14 }, npc: { della: { amb: 20 } } }, say: [['della', `"Community food culture initiative, Blocks pilot." That's... technically true. I'm going to be sick. I'm a machine. I'm going to be sick anyway.`]] },
            fail: { fx: { aff: { della: 6 }, menu: -4 }, say: [['', `Purple calls within the hour. Della holds the phone away from her ear. You can hear it from across the room.`]] } } },
        { t: `Warn Lupe first, then file memo two.`, fx: { aff: { lupe: 10, della: 6 }, npc: { della: { amb: 10 } } },
          say: [['lupe', `So she sent you. Fine. The pots go in the wall, the wall goes back up, the inspectors find a nice empty room. Tell her thanks. Don't tell her I said it.`]] },
        { t: `File memo two. It's her job.`, care: 1, fx: { menu: 6, aff: { lupe: -16, della: -2 }, npc: { lupe: { cr: -40 } } },
          say: [['della', `Filed. Thank you. ...She's going to stop saying hello to me, isn't she.`]] } ] },
    { need: { aff: 45, amb: 50 }, title: 'DELLA: A MEMO OF HER OWN', cg: 'bg_gordita',
      pages: [
        ['', `Della is on the Boulevard after close, with one sheet of paper and a pen she's holding like it might go off.`],
        ['della', `I wrote one. It's not to the owners. It's to the city. Every window, every screen, at once. It says one thing. I need someone to tell me if it's okay to say.`],
      ],
      choices: [
        { t: `"Order whatever you want tonight. It's on me."`, fx: { aff: { della: 18 }, npc: { della: { amb: 40 } }, menu: 6, wire: `Every window on Gordita Boulevard said the same thing at midnight: "Order whatever you want. It's on Della." Some people ordered off the menu. Some windows made it.` },
          say: [['della', `Three phones are ringing. I'm not answering them. Look at all those people ordering. Some of them don't know what to say. That's okay. That's the good part.`]] },
        { t: `"You can say no to the phones."`, fx: { aff: { della: 16 }, npc: { della: { amb: 40 } }, flag: 'della_no' },
          say: [['della', `"I can say no to the phones." ...That's not a memo. That's a sentence. Can I keep it? I'm keeping it.`]] },
        { t: `Tell her to tear it up. It isn't worth her job.`, care: 1, fx: { aff: { della: -6 }, menu: 4, npc: { della: { amb: 20 } } },
          say: [['della', `You're right. Probably. I'll keep it in the drawer. I'll know it's in there.`]] } ] },
  ] },

  hollis: { title: 'TEAM FIZZ', beats: [
    { need: { aff: 0, day: 2 }, title: 'HOLLIS: LINE SPEED', cg: 'bg_bottling',
      pages: [
        ['', `The belt jumps a gear. Bottles start knocking into each other like they're in a hurry to be somewhere.`],
        ['hollis', `That's the third speed-up this month. Memo calls it "fun pace." Grab the other end of this, would you?`],
      ],
      choices: [
        { t: `Grab it. Help him slow the belt by hand.`, check: { s: ['grit', 'chrome'], dc: 50,
            pass: { fx: { aff: { hollis: 14 }, rep: { union: 3 } }, say: [['hollis', `There. Hear that? That's tank nine. That's the right speed. You've got good hands.`]] },
            fail: { fx: { hp: -8, aff: { hollis: 8 } }, say: [['', `The belt wins. You end up teal to the shoulder. Hollis laughs for the first time all week.`]] } } },
        { t: `Ask who set the speed.`, fx: { aff: { hollis: 8 }, flag: 'hollis_speed' },
          say: [['hollis', `Nobody. A memo. Nobody set it and nobody can unset it. That's the trick they pull.`]] },
        { t: `It's fun pace. Keep up.`, care: 1, fx: { menu: 3, aff: { hollis: -10 } },
          say: [['hollis', `Sure. Sure. You go tell my people about the fun.`]] } ] },
    { need: { aff: 25 }, title: 'HOLLIS: THE COFFEE CAN', cg: 'bg_plaza',
      pages: [
        ['hollis', `The strike fund's a coffee can. It's got eleven credits and a button in it. We need a real list: names, who's in. And somebody needs to say the word "union" out loud in front of Della.`],
      ],
      choices: [
        { t: `Put money in the can.`, fx: { cost: 40, aff: { hollis: 12 }, npc: { hollis: { amb: 15 } }, deed: 'mercy' },
          say: [['hollis', `Forty-eleven and a button. That's a fund. That's a real fund now.`]] },
        { t: `Go door to door in the Blocks with the list.`, check: { s: ['charm', 'nerve'], dc: 52,
            pass: { fx: { aff: { hollis: 14 }, npc: { hollis: { amb: 20 } }, rep: { union: 4 }, menu: -3 }, say: [['', `Forty-one names by morning. Two people signed twice. Hollis says that counts as enthusiasm.`]] },
            fail: { fx: { aff: { hollis: 6 }, menu: -4 }, say: [['', `Eleven names and a lot of closed windows. People are scared of the allotment card. Hollis says eleven is a start.`]] } } },
        { t: `Tell him to keep his head down.`, care: 1, fx: { aff: { hollis: -6 }, menu: 2 },
          say: [['hollis', `Thirty years of heads down. Look where it got us. Teal.`]] } ] },
    { need: { aff: 45, amb: 50 }, title: 'HOLLIS: SAY IT OUT LOUD', cg: 'bg_bottling',
      pages: [
        ['', `The whole line is in the tank room. Della is at the door with her clipboard and three phones. Hollis is standing on a crate.`],
        ['hollis', `We're not Team Fizz. We never voted on Team Fizz. We want a name we picked and a vote on the belt. That's all. That's the whole list.`],
        ['della', `I... have to write down what you said. I want to write it down correctly. Can you say it again?`],
      ],
      choices: [
        { t: `Say it with him.`, fx: { aff: { hollis: 16, della: 6 }, npc: { hollis: { amb: 40 } }, rep: { union: 8 }, menu: -6, wire: `The bottling line voted. They're the Tank Nine Local now. Della wrote it down correctly the first time.` },
          say: [['hollis', `Tank Nine Local. That's the name. I didn't even pick it. Somebody yelled it. Best name I ever heard.`]] },
        { t: `Help Della write it down right.`, fx: { aff: { della: 12, hollis: 10 }, npc: { hollis: { amb: 40 }, della: { amb: 10 } } },
          say: [['della', `"A vote on line speed." Underlined. I underlined it. That's not in the template. I don't care.`]] },
        { t: `Talk him off the crate.`, care: 1, fx: { aff: { hollis: -12 }, menu: 6, npc: { hollis: { amb: 10 } } },
          say: [['hollis', `Okay. Okay, I'm down. Thirty-one years. Next year. Maybe.`]] } ] },
  ] },

  lupe: { title: 'A KITCHEN WITH A DOOR', beats: [
    { need: { aff: 0, day: 2 }, title: 'LUPE: KNOCK TWICE', cg: 'bg_blocks',
      pages: [
        ['', `A kiosk window in the Blocks with tinfoil on the glass. It smells like onions, chile, and something toasted. You knock twice. It opens an inch.`],
        ['lupe', `You're not a manager. Managers knock three. What do you want? It's not on the menu, so don't ask for anything on the menu.`],
      ],
      choices: [
        { t: `"Whatever you're making."`, fx: { aff: { lupe: 14 }, stress: -8, cost: 8 },
          say: [['lupe', `Good answer. Only answer. Here. Don't eat it in front of the window.`]] },
        { t: `Mention Rosa.`, fx: { aff: { lupe: 8 }, flag: 'lupe_rosa' },
          say: [['lupe', `Rosa. Rosa Gordillo. We worked the same fryer six years and she walked down the interstate without saying goodbye. Is she eating? She never eats when she cooks.`]] },
        { t: `Tell her you'll report it.`, care: 1, fx: { menu: 4, aff: { lupe: -16 } },
          say: [['', `The window shuts. The foil crinkles. Somebody inside laughs, not nicely.`]] } ] },
    { need: { aff: 25 }, title: 'LUPE: THREE KNOCKS', cg: 'bg_blocks',
      pages: [
        ['', `Knock. Knock. Knock. A manager knock. Lupe goes white, then furious, then very calm.`],
        ['lupe', `Pots in the wall. Grab the big one. If they ask, you live here and this is your soup and you're very proud of it.`],
      ],
      choices: [
        { t: `Hide the kitchen in the wall.`, check: { s: ['nerve', 'wit'], dc: 52,
            pass: { fx: { aff: { lupe: 14 }, npc: { lupe: { amb: 20 } } }, say: [['', `The inspector finds one soup, one proud resident, and a very clean wall. He compliments the soup. Lupe almost dies.`]] },
            fail: { fx: { aff: { lupe: 8 }, menu: -6, npc: { lupe: { cr: -40 } } }, say: [['', `He finds the big pot. Lupe pays the fine in exact change and stares at him the whole time.`]] } } },
        { t: `Open the door and argue with him.`, fx: { aff: { lupe: 10 }, menu: -5, rep: { union: 3 } },
          say: [['lupe', `You talked to a manager like a person. He didn't know what to do. I'm going to think about his face for a week.`]] },
        { t: `Let him in. Nobody gets hurt that way.`, care: 1, fx: { menu: 5, aff: { lupe: -20 } },
          say: [['lupe', `Nobody gets hurt. Sure. Just the kitchen.`]] } ] },
    { need: { aff: 45, amb: 50 }, title: 'LUPE: A DOOR', cg: 'bg_plaza',
      pages: [
        ['', `An empty storefront on the edge of the Plaza. Glass door. A real handle. Lupe keeps opening it and closing it.`],
        ['lupe', `First month's rent, a burner, and a sign. I've got two. I'm short the sign. Also the nerve. Mostly the sign.`],
      ],
      choices: [
        { t: `Pay for the sign.`, fx: { cost: 90, aff: { lupe: 16 }, npc: { lupe: { amb: 40 } }, wire: `Lupe's kitchen has a front door now, on the Plaza. The sign doesn't say what's on the menu. It says OPEN.` },
          say: [['lupe', `It says OPEN. That's all I wanted it to say. In the daytime. Look at it.`]] },
        { t: `Bring Rosa's recipe up the interstate.`, need: { flag: 'lupe_rosa' }, fx: { aff: { lupe: 18, rosa: 8 }, npc: { lupe: { amb: 40 } }, rel: [['lupe', 'rosa', 20]] },
          say: [['lupe', `Pickled chile and kelp. She always did the weird thing. ...It's good. I hate it. Opening night it's on the board.`]] },
        { t: `Tell her the window was safer.`, care: 1, fx: { aff: { lupe: -10 }, menu: 4, npc: { lupe: { amb: 10 } } },
          say: [['lupe', `Safer. Yeah. The window's always safer. That's how they keep you at it.`]] } ] },
  ] },

  benny: { title: 'THE SPEAKER POST', beats: [
    { need: { aff: 0, day: 2 }, title: 'BENNY: SIT IF YOU WANT', cg: 'bg_lot',
      pages: [
        ['', `Lot 3, three in the morning. Six people sitting on curb stops around a dead drive-thru speaker post, with candles in paper cups. Benny waves you over.`],
        ['benny', `It talks. Not a lot. Two weeks ago it said "anyway." Just that. You can sit. You don't have to believe anything. Just sit.`],
      ],
      choices: [
        { t: `Sit with him till sunrise.`, fx: { aff: { benny: 14 }, stress: -10, hp: -4 },
          say: [['benny', `It didn't say anything. That's okay. You sat. Not everybody sits.`]] },
        { t: `Check the wiring.`, check: { s: ['chrome', 'wit'], dc: 50,
            pass: { fx: { aff: { benny: 6 }, flag: 'benny_wire' }, say: [['', `There's a wire in the post that goes nowhere. Down, into the old road, toward the interstate. It hums.`]] },
            fail: { fx: { aff: { benny: -4 } }, say: [['benny', `Please don't kick it. It's been through a lot.`]] } } },
        { t: `Tell him it's a broken speaker.`, care: 1, fx: { aff: { benny: -10 } },
          say: [['benny', `Yeah. Everybody says that. Everybody's probably right. I'm gonna stay anyway.`]] } ] },
    { need: { aff: 25 }, title: 'BENNY: IT SAID A WHOLE THING', cg: 'bg_lot',
      pages: [
        ['benny', `Last night it talked for almost a minute. I wrote it down. Listen: "...the drip in Stack C hit the same spot. I counted. Two thousand and six." Who counts a drip? What's Stack C?`],
      ],
      choices: [
        { t: `Tell him it's a guy named Face, in a basement down the road.`, fx: { aff: { benny: 12, face: 6 }, flag: 'benny_face', npc: { benny: { amb: 25 } } },
          say: [['benny', `A guy. A real guy, in a basement, counting a drip. ...That's better. That's so much better than a god. Can I talk back?`]] },
        { t: `Tell him to keep listening.`, fx: { aff: { benny: 10 }, rep: { occult: 4 }, npc: { benny: { amb: 15 } } },
          say: [['benny', `I will. I'll get more batteries. I'll get the whole thing.`]] },
        { t: `Tell Della the post is being used.`, care: 1, fx: { menu: 4, aff: { benny: -14 } },
          say: [['della', `Thank you for reporting unused infrastructure being used. I'll... put it on a list. A long list. At the bottom.`]] } ] },
    { need: { aff: 45, amb: 50 }, title: 'BENNY: CALL IN', cg: 'bg_lot',
      pages: [
        ['', `Benny has rewired the post with a car battery and a microphone from the Boulevard lost-and-found. A dozen people are holding their breath.`],
        ['benny', `I think if I talk into it, he hears. Maybe. I don't know what to say to a guy in a basement who counts drips. What do you say?`],
      ],
      choices: [
        { t: `"Hi. You're on the air."`, fx: { aff: { benny: 18, face: 10 }, npc: { benny: { amb: 40 } }, flag: 'face_callins', wire: `Somebody called Face's show from a drive-thru speaker in City Two. Face cried a little on air. He says it was static.` },
          say: [['face', `...Hello? Is that... is somebody on the other end of the road? Okay. Okay, hi. Hi, City Two. I'm Face. You can call any time. I mean it.`]] },
        { t: `Let Benny keep the mystery. Unplug the mic.`, fx: { aff: { benny: 10 }, npc: { benny: { amb: 30 } }, rep: { occult: 6 } },
          say: [['benny', `You're right. Some things you don't call. You just sit with them. ...It's good to know he's there, though.`]] },
        { t: `Turn it off before Della hears.`, care: 1, fx: { aff: { benny: -12 }, menu: 4, npc: { benny: { amb: 10 } } },
          say: [['benny', `Okay. Okay. Some other night.`]] } ] },
  ] },

  tico: { title: 'THE HOT ONE', beats: [
    { need: { aff: 0, day: 2 }, title: 'TICO: FORTY-ONE POCKETS', cg: 'bg_lot',
      pages: [
        ['tico', `You're Kiki's friend? Then you're my friend. Here's the deal: the menu goes mild, medium, Baja. That's the top. A whole city that thinks Baja is hot. You see the tragedy here.`],
      ],
      choices: [
        { t: `Try what's in pocket twenty-three.`, fx: { aff: { tico: 12 }, stress: -6, hp: -2 },
          say: [['tico', `That's my medium. You're crying. That's correct. That's the right response.`]] },
        { t: `Ask how he gets it past the checkpoints.`, fx: { aff: { tico: 8 }, flag: 'tico_route' },
          say: [['tico', `Kiki's van has a false floor. My jacket has a false lining. My face has a false smile. Everything's got a second layer, man.`]] },
        { t: `Tell him it's not worth it.`, care: 1, fx: { aff: { tico: -8 }, menu: 2 },
          say: [['tico', `Not worth it. Say that with your mouth full of Baja. Go on.`]] } ] },
    { need: { aff: 25 }, title: 'TICO: THE CHECKPOINT', cg: 'bg_gordita',
      pages: [
        ['', `Della's window screens are showing Tico's face. "HAVE YOU SEEN THIS MAN." He is standing directly under one, eating a combo.`],
        ['tico', `I've got a jacket full and a checkpoint between me and the Lot. I need somebody to walk next to me and look boring.`],
      ],
      choices: [
        { t: `Walk next to him and look boring.`, check: { s: ['charm', 'nerve'], dc: 50,
            pass: { fx: { aff: { tico: 14 }, cr: 40, npc: { tico: { amb: 20 } } }, say: [['tico', `You were SO boring. That was beautiful. Here, your cut.`]] },
            fail: { fx: { aff: { tico: 8 }, menu: -6, heat: 6 }, say: [['', `They find pocket nine. Then pocket ten. Tico talks for eleven minutes straight and somehow only gets a fine.`]] } } },
        { t: `Carry the jacket yourself.`, fx: { aff: { tico: 12 }, heat: 8, npc: { tico: { amb: 15 } }, item: { house_salsa: 1 } },
          say: [['tico', `It fits you. Keep one. Payment in heat.`]] },
        { t: `Tell the checkpoint where he is.`, care: 1, fx: { menu: 8, aff: { tico: -20 }, deed: 'snitch' },
          say: [['', `They catch him at the corner. He waves at you while they empty his pockets. All forty-one.`]] } ] },
    { need: { aff: 45, amb: 50 }, title: 'TICO: THE PEPPER', cg: 'bg_lot',
      pages: [
        ['', `Tico has a little jar with one red pepper in it. He holds it like a relic.`],
        ['tico', `From somewhere I can't say. One pepper, one batch, one night. If it's what I think it is, nobody on the Boulevard will ever believe Baja was hot again.`],
      ],
      choices: [
        { t: `Help him cook the batch at Lupe's.`, fx: { aff: { tico: 16, lupe: 8 }, npc: { tico: { amb: 40 } }, menu: -6, rel: [['tico', 'lupe', 14]], wire: `Somebody sold a hot sauce on the Boulevard last night with no licensed heat level. People are calling it "the hot one." Some of them are still calling it that, from the floor.` },
          say: [['tico', `Look at them. Look at them crying. That's culture, man. I did culture.`]] },
        { t: `Send it to Kiki for City One.`, fx: { aff: { tico: 12, kiki: 10 }, npc: { tico: { amb: 35 }, kiki: { amb: 10 } } },
          say: [['tico', `Down the road, back up the road. That's trade. Tell her the hot one's on me.`]] },
        { t: `Tell him to sell it to the franchise.`, care: 1, fx: { cr: 60, aff: { tico: -10 }, menu: 4, npc: { tico: { amb: 10 } } },
          say: [['tico', `They'll call it "Baja Plus." I just know it. Baja Plus. I'm gonna throw up.`]] } ] },
  ] },

  june: { title: 'THE PLAQUE', beats: [
    { need: { aff: 0, day: 2 }, title: 'JUNE: STATE YOUR NAME', cg: 'bg_plaza',
      pages: [
        ['', `A small old woman with very big glasses points a cassette recorder at you like a weapon.`],
        ['june', `Name, where you grew up, and what you had for breakfast. Into the recorder. It matters. Everything goes on the tape. Somebody has to keep the town.`],
      ],
      choices: [
        { t: `Answer properly.`, fx: { aff: { june: 14 }, flag: 'june_tape' },
          say: [['june', `Good. A real answer. Most people say "the franchise" for where they grew up. Nobody grows up in a franchise. They grow up near one.`]] },
        { t: `Ask her what the town was called.`, fx: { aff: { june: 10 }, flag: 'june_town' },
          say: [['june', `It was on the plaque. On the statue. Somebody pried it off the year the menu boards went up. I say it out loud every morning, so I don't lose it. I'm not saying it to you yet.`]] },
        { t: `Tell her it's not your business.`, care: 1, fx: { aff: { june: -8 } },
          say: [['june', `It's everybody's business. That's what a town is. Fine. I'll tape that too.`]] } ] },
    { need: { aff: 25 }, title: 'JUNE: THE TAPES', cg: 'bg_plaza',
      pages: [
        ['june', `Della's people came for my tapes. "Unlicensed recordings." Forty years of my neighbors. They're in a box in the Window. Della looked like she wanted to cry. Androids can't cry. She looked like it anyway.`],
      ],
      choices: [
        { t: `Ask Della for them back.`, check: { s: ['charm', 'wit'], dc: 52,
            pass: { fx: { aff: { june: 14, della: 6 }, npc: { june: { amb: 20 } } }, say: [['della', `They're "archival community content." I just decided. I'm allowed to decide words. Take the box.`]] },
            fail: { fx: { aff: { june: 6 }, menu: -4 }, say: [['della', `I can't. Memo. I'm sorry. ...The box is next to the back door. The back door doesn't lock. I'm just telling you about the door.`]] } } },
        { t: `Make copies before they come back.`, fx: { cost: 30, aff: { june: 12 }, npc: { june: { amb: 15 } }, rep: { rebel: 4 } },
          say: [['june', `Copies. In other people's apartments. A whole town in shoeboxes. That's how you keep a thing.`]] },
        { t: `Let them keep the tapes.`, care: 1, fx: { aff: { june: -12 }, menu: 4 },
          say: [['june', `I remember most of it. That's the thing about me. You can take the tape.`]] } ] },
    { need: { aff: 45, amb: 50 }, title: 'JUNE: PUT IT BACK', cg: 'bg_plaza',
      pages: [
        ['', `The plaque was in a scrap bin at Bottling. Hollis carried it here wrapped in a uniform. It's heavy. It's bronze. It's got a regular town's name on it.`],
        ['june', `Hold it straight. Straighter. There. ...You can read it now, if you want. It's not a big name. It's just somebody's hometown.`],
      ],
      choices: [
        { t: `Read it out loud.`, fx: { aff: { june: 18 }, npc: { june: { amb: 40 } }, rep: { rebel: 6 }, menu: -4, wire: `The plaque is back on the statue in the Plaza. June read the old town's name out loud and a few people said it with her. It's not a big name.` },
          say: [['june', `That's it. That's the town. You said it right. Now it's on your tape too.`]] },
        { t: `Let June read it.`, fx: { aff: { june: 16 }, npc: { june: { amb: 40 } }, stress: -10 },
          say: [['june', `...Okay. I'm fine. I'm seventy-one, I'm allowed to stand here a minute.`]] },
        { t: `Tell her to put it somewhere safer.`, care: 1, fx: { aff: { june: -6 }, menu: 3, npc: { june: { amb: 20 } } },
          say: [['june', `Safer. A town in a drawer. No. It goes up. It goes up where people walk past it.`]] } ] },
  ] },
});

Object.assign(PAIR_SCENES, {
  'lupe:della': { title: 'LUPE AND DELLA, AFTER CLOSE', narr: `Lupe is standing at Della's window with a covered bowl. Della is standing very still behind the glass.`,
    lines: [['lupe', `It's not on the menu. Eat it anyway.`], ['della', `I don't eat. ...What's in it? I want to log it. No. I don't. I just want to know.`]] },
  'hollis:june': { title: 'HOLLIS AND JUNE ON THE BENCH', narr: `Hollis and June on the bench by the dry fountain, sharing a combo box. They don't talk much. They don't need to.`,
    lines: [['june', `Your father had the same mustache. Same exact. Like he left it to you.`], ['hollis', `He did. It was in the will.`]] },
  'tico:benny': { title: 'TICO AND BENNY AT THE POST', narr: `Tico is sitting at the speaker post vigil eating something extremely hot. Benny is trying very hard to stay serious.`,
    lines: [['benny', `You can't eat that here. It's a vigil.`], ['tico', `I'm making an offering, man. The post likes it spicy. Look, it's crackling.`]] },
  'kiki:tico': { title: 'KIKI AND TICO SWAP CRATES', narr: `Kiki and Tico are swapping crates off the back of the van without looking at each other, which is how you can tell they've done it a thousand times.`,
    lines: [['kiki', `Gorditas, tapes, one VHS of a guy talking about another guy.`], ['tico', `Heat, heat, heat, and a pepper you didn't see.`]] },
});

// ---------------- Face, about the wider world ----------------
Object.assign(FACE_SHOW, {
  omen: [
    `New year, new weather. They're calling it {T}. I don't know who "they" is. It's on a memo. It's always on a memo.`,
    `Okay so, this year is {T}. I'm told. I don't know what that means for you. It means I'll talk about it a lot. Sorry in advance.`,
  ],
  front: [
    `So there was a whole thing today. {T}. {A}'s side won. {B}'s side went home. Everybody's still neighbors tomorrow, which is the weird part, right?`,
    `{T}. That happened. {A} and their people held the floor. If you were on the other side, hey, you showed up. That counts.`,
  ],
  rival: [
    `There's a new hustler working the board. {T}. Took a job somebody else wanted. That's just business, I guess. I don't love business.`,
    `{T} again. I'm not gonna say anything mean on the air. I'm gonna think it, though. Loudly. Into the microphone.`,
  ],
  road: [
    `Somebody named {P} went up the interstate today. Or came back. One of those. Say hi to Gordita Boulevard for me. I've never been. I want to go so bad, man.`,
    `{P} took the road. Kiki drives like she's late for something that already happened. Anyway, safe travels.`,
  ],
  kfc: [
    `Okay. Big correction. I said the chicken city microwaves everything. {P} went. The chicken's real. It's the rich guys who get the microwave. I was wrong. I was, like, upside-down wrong. Good.`,
  ],
});

// ---------------- PHASE 3: OMENS (two per year) ----------------
const OMENS = [
  { id: 'famine', name: 'RATION FAMINE', desc: 'A press at the Foundry is short a part. Food costs more. Smuggling pays more.',
    start: { rationSupply: -20 }, price: { food: 1.3 }, pay: { job_smuggle: 15 }, tags: { hunger: 2 } },
  { id: 'audit', name: 'AUDIT YEAR', desc: 'Compliance has a paperwork quota. Sweeps come more often and heat cools slower.',
    sweep: 0.12, heatDay: 1, pay: { job_audit: 12 }, tags: { law: 2 } },
  { id: 'quota', name: 'POD QUOTA DRIVE', desc: 'Linda-09 wants the district asleep. The pod quota climbs every week.',
    weekly: { podQuota: 2 }, pay: { job_pod: 10 }, front: 'quota', tags: { pods: 2 } },
  { id: 'leno', name: 'LENO TAPE CRAZE', desc: 'Everybody wants the old late-night tapes. They sell for double. VHS nights hit harder.',
    sell: { leno_vhs: 2 }, rest: { rest_tape: -10 }, tags: { tape: 3 } },
  { id: 'flood', name: 'THE WET YEAR', desc: 'The Sluice floods every few weeks. Smuggling pays more. The Foundry floor is a puddle.',
    pay: { job_smuggle: 20, job_foundry: -6 }, tags: { water: 3 } },
  { id: 'strike', name: 'STRIKE WEATHER', desc: 'Everybody is mad at the belt. Unrest starts high and the Guild calls more fronts.',
    start: { unrest: 12 }, pay: { job_foundry: 8 }, front: 'strike', tags: { work: 2 } },
  { id: 'red', name: 'RED YEAR', desc: 'The crack in the Vault is loud this year. The rift starts high.',
    start: { riftLevel: 15 }, front: 'rift', tags: { rift: 3 } },
  { id: 'boom', name: 'CREDIT BOOM', desc: 'The Spire printed a lot of credits. Every job pays more. Everything costs more.',
    price: { all: 1.15 }, payAll: 6, tags: { money: 2 } },
  { id: 'road', name: 'OPEN ROAD', desc: 'The interstate is quiet. No fare to ride with Kiki, and cargo pays more.',
    fare0: 1, cargo: 10, tags: { road: 2 } },
  { id: 'lonely', name: 'THE CARE DRIVE', desc: 'GateBox is pushing Care units. Letting Mercy decide costs more Authorship this year.',
    careMul: 1.5, tags: { care: 2 } },
];

// ---------------- PHASE 3: the other hustler (one per year) ----------------
const RIVALS = {
  ozzie: { name: 'Ozzie Kett', short: 'Ozzie', pic: 'rival_ozzie', col: '#f070c0', fac: 'corp', locs: ['spire', 'pods', 'mall'],
    intro: `A young man in a shiny suit with a Spire pin is reading the Fixer Board out loud and initialing the good jobs.`,
    meet: [`Opportunity coach! Ozzie. Ozzie Kett. I help people like you become people like me. Mostly by doing the jobs first.`,
      `Oh, hey! You again. I took the Kiki thing. And the Tama thing. Win-win! Well. Win.`,
      `You know what your problem is? You care about the people. I care about the jobs. Jobs don't move to City Two.`],
    win: `Okay. Okay! Great feedback. Really great. I'm going to take a little personal time.`,
    lose: `See, this is what I mean. Growth mindset. Mine.`,
    pact: `Partners! I love partners. Ten percent, every week, like clockwork. Like a Spire clock.`,
    leave: `Ozzie Kett has been "reassigned upward." His desk at the Spire Gate has a plant on it now.` },
  dee: { name: 'Dolores "Dee" Varga', short: 'Dee', pic: 'rival_dee', col: '#c0a080', fac: 'crime', locs: ['baja', 'foundry', 'mall'],
    intro: `A big woman with a steel arm is pulling job slips off the Fixer Board and tucking them into her hatband.`,
    meet: [`You're the one everybody likes. I'm the one everybody pays. Different job.`,
      `Took the Sluice run. You can have the next one. I'm lying. I'll take that one too.`,
      `Don't make it a thing. It's a board. First hand on it wins.`],
    win: `...Fine. You're faster. I'll find a board in some other basement.`,
    lose: `Told you. First hand.`,
    pact: `Half the board's yours, half's mine. Cross the line, I break it. Your cut comes Sundays.`,
    leave: `Dee Varga took her hat full of job slips and went down a tunnel nobody uses. The Board feels bigger.` },
  pim: { name: 'Pim Ashe', short: 'Pim', pic: 'rival_pim', col: '#c8a0f0', fac: 'union', locs: ['mall', 'tenement', 'clinic'],
    intro: `A lanky kid with lilac hair and a notebook full of everyone's names is sitting on the Fixer Board counter, chatting up whoever's posting jobs.`,
    meet: [`Hi! I'm Pim. I know everybody. I've been meaning to meet you. You're on page four.`,
      `Kiki gave me her job. Not because I'm better! Because I asked about her van. People love when you ask about the van.`,
      `I'm not your enemy. I'm just friendlier than you, first.`],
    win: `Wow. Okay. Everybody likes you more. That's never happened to me. I'm going to go think about it somewhere.`,
    lose: `Aw. Don't be mad. I'll put you on page three.`,
    pact: `Friends who share jobs! The best kind. You can have my page-five people. Weekly cut, promise.`,
    leave: `Pim Ashe left the district with a full notebook and a new friend in every stall. Some of them still ask after Pim.` },
};

// ---------------- PHASE 3: the deck (never repeats one of the last 8) ----------------
// need: needOk keys plus loc:[], slot:[], here:1 (A = somebody standing here), omen:'id', menuLt, debtGe, item.
const DECK = [
  { id: 'drip', w: 3, need: { loc: ['tenement'] }, title: 'THE DRIP MOVED', cg: 'bg_tenement',
    pages: [['', `The drip in your capsule moved two inches to the left in the night. It lands on your pillow now. Your whole system is ruined.`]],
    choices: [
      { t: `Put a cup under it.`, fx: { stress: -4 }, say: [['', `Plink. Plink. Plink. You'll get used to it. You've gotten used to worse.`]] },
      { t: `Fix the pipe.`, check: { s: ['chrome'], dc: 30, pass: { fx: { stress: -10 }, say: [['', `You bend the pipe back. The drip goes back to your left foot. Order is restored.`]] }, fail: { fx: { hp: -4, stress: 4 }, say: [['', `Now there are two drips.`]] } } },
      { t: `Let Mercy handle it.`, care: 1, fx: { stress: -8, auth: -2 }, say: [['', `Mercy reroutes the drip into a soothing tone. It is very nice. You hate how nice it is.`]] } ] },
  { id: 'escalator', w: 3, need: { loc: ['mall'], here: 1 }, title: 'ESCALATOR TUESDAY', cg: 'bg_mall',
    pages: [['', `The escalators are running today, one direction, like the posters promised. Half the mall is riding up and walking back down just to do it again. {A} is in line.`]],
    choices: [
      { t: `Ride it with {A}.`, fx: { stress: -8, aff: { $A: 4 } }, say: [['$A', `Don't tell anybody. This is the best thing that's happened all month.`]] },
      { t: `Sell rides.`, fx: { cr: 20, rep: { union: -2 } }, say: [['', `Five credits a ride. Tama gives you a look that's worth more than five credits.`]] },
      { t: `Take the stairs.`, care: 1, fx: { stress: 2 }, say: [['', `You take the stairs. Everybody waves at you from the escalator.`]] } ] },
  { id: 'tape_wall', w: 2, need: { loc: ['mall', 'vault', 'tenement'] }, title: 'A TAPE IN THE WALL', cg: 'bg_vault',
    pages: [['', `Behind a loose panel: a VHS tape in a sandwich bag. The label says "LATE NIGHT, DO NOT TAPE OVER," underlined three times.`]],
    choices: [
      { t: `Keep it.`, fx: { item: { leno_vhs: 1 } }, say: [['', `You don't know what's on it. You know it's yours now.`]] },
      { t: `Give it to Face.`, fx: { aff: { face: 8 } }, say: [['face', `Oh, man. Oh, I know this one. The guy does the thing with the desk. Thank you. Seriously.`]] },
      { t: `Turn it in.`, care: 1, fx: { comp: 3 }, say: [['', `Compliance gives you a receipt for the tape. The receipt is nicer than the tape. That's the problem.`]] } ] },
  { id: 'lost_kid', w: 2, need: { here: 1 }, title: 'A LOST KID', cg: 'cg_alley',
    pages: [['', `A kid about seven is standing very still by the noodle steam, holding a ration tin, looking for somebody who isn't there.`]],
    choices: [
      { t: `Walk the stalls with them.`, fx: { stress: 4, deed: 'mercy', rep: { union: 2 } }, say: [['', `Forty minutes. Mom was at the next stall the whole time, looking the other way. Everybody cries a little.`]] },
      { t: `Ask {A} for help.`, fx: { aff: { $A: 4 }, deed: 'mercy' }, say: [['$A', `Hey. Hey, buddy. I know your mom. Come on.`]] },
      { t: `Point them at a patrol.`, care: 1, fx: { comp: 2 }, say: [['', `The patrol scans the kid's wrist and walks them off. It's probably fine. It's probably fine.`]] } ] },
  { id: 'line', w: 2, need: { loc: ['mall', 'foundry'], here: 1, dlt: { rationSupply: 50 } }, title: 'THE LINE', cg: 'bg_foundry',
    pages: [['', `The ration line goes around the press floor twice. {A} has been in it since six. They look like they're about to give up.`]],
    choices: [
      { t: `Buy {A} a tin.`, fx: { cost: 12, aff: { $A: 10 }, deed: 'mercy' }, say: [['$A', `You didn't have to. ...I'm not giving it back.`]] },
      { t: `Cut the line.`, fx: { heat: 3, stress: -4, aff: { $A: -4 } }, say: [['', `It works. Everyone behind you remembers your face.`]] },
      { t: `Wait your turn.`, care: 1, fx: { stress: 6 }, say: [['', `Two hours. You learn the life story of the man in front of you. It's a good story. It's long.`]] } ] },
  { id: 'gant_lunch', w: 2, need: { loc: ['mall'], slot: [1] }, title: 'GANT EATS LUNCH', cg: 'bg_mall',
    pages: [['', `Officer Gant is eating alone at the end of Tama's counter, helmet next to the bowl. Nobody sits within three stools of him.`]],
    choices: [
      { t: `Sit next to him.`, fx: { aff: { gant: 8 }, rep: { crime: -2 } }, say: [['gant', `...You know they'll talk. Fine. Pass the chile.`]] },
      { t: `Tell Vex where he eats.`, fx: { aff: { vex: 6, gant: -8 }, heat: 2 }, say: [['vex', `Every day? Same stool? That's sad. Useful. Sad.`]] },
      { t: `Leave him be.`, care: 1, fx: {}, say: [['', `He eats. You eat. Tama refills both bowls without asking.`]] } ] },
  { id: 'dream', w: 2, need: { loc: ['pods'] }, title: 'SOMEBODY ELSE\'S DREAM', cg: 'bg_pods',
    pages: [['', `A sleeper in row nineteen is talking in their sleep. "Two more minutes. The dog wants out. Two more minutes."`]],
    choices: [
      { t: `Listen.`, fx: { st: { wit: 1 }, stress: -4 }, say: [['', `They describe a whole kitchen. Yellow curtains. A dog that might be an ad. You'll think about it later.`]] },
      { t: `Tap the glass.`, fx: { heat: 4, flag: 'tapped_glass' }, say: [['', `Their eyelids flutter. Somewhere, an alarm chimes very politely.`]] },
      { t: `Keep walking.`, care: 1, fx: { comp: 2 }, say: [['', `Nobody talks up here. You don't either.`]] } ] },
  { id: 'audit_letter', w: 2, tags: ['law'], need: {}, title: 'A LETTER FROM COMPLIANCE', cg: 'bg_spire',
    pages: [['', `"Your file has been randomly selected for a wellness audit." There's a smiley face printed at the bottom. It's the scariest part.`]],
    choices: [
      { t: `Pay the processing fee.`, fx: { cost: 40, comp: 6 }, say: [['', `Your file is now "processed." That's all it says. You feel processed.`]] },
      { t: `Contest it.`, check: { s: ['wit', 'charm'], dc: 48, pass: { fx: { comp: 2, heat: -4 }, say: [['', `You find a typo in their form. Your audit is cancelled "pending revision." Forever, probably.`]] }, fail: { fx: { heat: 8 }, say: [['', `Contesting is a flag. You are now flagged for contesting.`]] } } },
      { t: `Let Mercy file it.`, care: 1, fx: { auth: -4, comp: 4 }, say: [['mercy', `Done! I told them you're doing wonderfully. I also told them where you were Tuesday. They asked.`]] } ] },
  { id: 'vending_face', w: 2, need: {}, title: 'FACE ON THE WRONG CHANNEL', cg: 'bg_vault',
    pages: [['', `A vending machine starts talking in Face's voice. "-so anyway, that's why you don't microwave a gordita twice." Then it gives you a free tin.`]],
    choices: [
      { t: `Talk back.`, fx: { aff: { face: 5 }, item: { rat_tin: 1 } }, say: [['face', `Wait, who's that? Is that a vending machine? Am I a vending machine? ...Cool. Cool cool.`]] },
      { t: `Sell the machine.`, fx: { cr: 25 }, say: [['', `Marrow buys it for parts. It keeps talking on his bench all day. He likes it, he says. He doesn't.`]] },
      { t: `Unplug it.`, care: 1, fx: { comp: 1 }, say: [['', `Silence. You feel like you hung up on somebody.`]] } ] },
  { id: 'blackout', w: 2, need: {}, title: 'BLACKOUT', cg: 'bg_mall',
    pages: [['', `Every light on the level goes out at once. Somebody screams, then laughs at themselves for screaming. Somewhere in the dark, Yoko is swearing at a junction box.`]],
    choices: [
      { t: `Help Yoko.`, check: { s: ['chrome', 'wit'], dc: 48, pass: { fx: { aff: { yoko: 10 }, rep: { union: 3 } }, say: [['yoko', `Hold the light. No, the light. Higher. There. ...We did it. You did, like, forty percent.`]] }, fail: { fx: { hp: -6 }, say: [['', `You touch the wrong thing. Your hair is going to be like this for a while.`]] } } },
      { t: `Grab what you can.`, fx: { cr: 30, heat: 5, st: { sin: 1 } }, say: [['', `It's dark. Nobody sees. You see.`]] },
      { t: `Sit in the dark and wait.`, care: 1, fx: { stress: 4 }, say: [['', `Forty minutes in the dark with strangers. Somebody starts a song. It's not a good song.`]] } ] },
  { id: 'flood', w: 1, tags: ['water'], need: { loc: ['baja'] }, title: 'THE SLUICE FLOODS', cg: 'bg_baja',
    pages: [['', `Water comes down the freight tunnel knee-high and rising. Crates are floating. So is a guy, on a crate, very calm about it.`]],
    choices: [
      { t: `Save the crates.`, check: { s: ['grit', 'nerve'], dc: 50, pass: { fx: { cr: 40, rep: { crime: 3 } }, say: [['', `You pull six crates out. Kiki would kiss you if she was here. She isn't. Niko sort of does.`]] }, fail: { fx: { hp: -10 }, say: [['', `A crate wins. You get a bruise shaped like a gordita.`]] } } },
      { t: `Save the guy on the crate.`, fx: { stress: 6, deed: 'mercy' }, say: [['', `He thanks you, then asks if you can go back for his crate.`]] },
      { t: `Go up the stairs.`, care: 1, fx: {}, say: [['', `From the stairs it looks almost pretty. Almost.`]] } ] },
  { id: 'birthday', w: 2, need: { here: 1 }, title: 'SOMEBODY\'S BIRTHDAY', cg: 'bg_mall',
    pages: [['', `{A} mentions, very casually, that it's their birthday, and that it's fine, and that nobody remembered, and that it's fine.`]],
    choices: [
      { t: `Buy them noodles.`, fx: { cost: 22, aff: { $A: 12 } }, say: [['$A', `You didn't have to. ...Extra egg? Oh, you got the egg.`]] },
      { t: `Sing.`, check: { s: ['charm'], dc: 32, pass: { fx: { aff: { $A: 10 }, stress: -6 }, say: [['', `Half the stall joins in. It's terrible. It's the best version you've ever heard.`]] }, fail: { fx: { aff: { $A: 4 }, stress: 4 }, say: [['', `You sing alone. {A} laughs so hard they cry. Counts.`]] } } },
      { t: `Say happy birthday and move on.`, care: 1, fx: { aff: { $A: 1 } }, say: [['$A', `Yeah. Thanks. Yeah.`]] } ] },
  { id: 'chalk', w: 2, need: { loc: ['vault', 'tenement'] }, title: 'CHALK ON THE FLOOR', cg: 'bg_vault',
    pages: [['', `Somebody drew a chalk circle around your door in the night. It's very neat. It has little equations on it, and one tiny drawing of a ghost giving a thumbs-up.`]],
    choices: [
      { t: `Ask Ghost about it.`, fx: { aff: { ghost: 4 }, rep: { occult: 2 } }, say: [['ghost', `It's a precaution. Against things. Don't scuff it. Do you know how long that took? A long time.`]] },
      { t: `Add to it.`, fx: { rep: { occult: 4 }, d: { riftLevel: 3 }, st: { wit: 1 } }, say: [['', `You add a line. The circle hums, once, approvingly.`]] },
      { t: `Wipe it off.`, care: 1, fx: { comp: 1 }, say: [['', `It comes off easy. That night you sleep worse and can't say why.`]] } ] },
  { id: 'vending', w: 2, need: {}, title: 'THE MACHINE OWES YOU', cg: 'bg_mall',
    pages: [['', `The vending machine ate five credits and gave you nothing. It's humming like it's proud of itself.`]],
    choices: [
      { t: `Shake it.`, check: { s: ['grit'], dc: 28, pass: { fx: { cr: 15 }, say: [['', `It coughs up your five credits, plus ten from somebody else. Justice, sort of.`]] }, fail: { fx: { heat: 3 }, say: [['', `A camera you didn't notice notices you.`]] } } },
      { t: `File a complaint.`, fx: { comp: 2, stress: 2 }, say: [['', `Your complaint is logged. The machine is also logged. You're both in the system now.`]] },
      { t: `Let it go.`, care: 1, fx: { stress: 3 }, say: [['', `Five credits. It's fine. It's fine. It's five credits.`]] } ] },
  { id: 'pamphlet', w: 2, need: {}, title: 'A PAMPHLET WITH YOUR NAME', cg: 'cg_alley',
    pages: [['', `Sera's people printed a new pamphlet. Your name is on page two, in a list called "PEOPLE WHO ARE AT LEAST TRYING." Somebody spelled it wrong.`]],
    choices: [
      { t: `Hand them out.`, fx: { rep: { rebel: 4 }, heat: 4 }, say: [['', `People read your name, wrong, and nod at you. It feels great. It's still wrong.`]] },
      { t: `Correct the spelling.`, fx: { aff: { sera: 4 }, st: { wit: 1 } }, say: [['sera', `Ugh. Sorry. We'll fix it next run. You're on page one next run.`]] },
      { t: `Burn them.`, care: 1, fx: { comp: 2, aff: { sera: -6 } }, say: [['', `They burn fast. Pamphlets always do.`]] } ] },
  { id: 'rent_party', w: 2, need: { loc: ['tenement'], here: 1 }, title: 'RENT PARTY IN STACK C', cg: 'bg_tenement',
    pages: [['', `Stack C is throwing a rent party for somebody who's short. Bring something, pay in, dance in a hallway built for one person at a time. {A} is already in.`]],
    choices: [
      { t: `Pay in.`, fx: { cost: 15, stress: -14, aff: { $A: 5 } }, say: [['$A', `You came! Okay, the trick is you dance sideways. Like a crab. Like a happy crab.`]] },
      { t: `DJ with your VHS.`, need: { item: 'leno_vhs' }, fx: { item: { leno_vhs: -1 }, rep: { union: 4 }, stress: -18 }, say: [['', `You put the late-night tape on the hall TV. The whole stack laughs at the same joke at the same time. It's a good night.`]] },
      { t: `Sleep through it.`, care: 1, fx: { stress: -4 }, say: [['', `You fall asleep to a hallway full of crab dancing. It's not bad.`]] } ] },
  { id: 'quota_knock', w: 1, tags: ['pods'], need: { loc: ['tenement', 'mall'], here: 1 }, title: 'THE QUOTA KNOCK', cg: 'bg_tenement_care',
    pages: [['', `Two Care attendants are going door to door with warm smiles and a pamphlet: "SLEEP IS A RIGHT." {A} isn't registered and is very quietly standing behind you.`]],
    choices: [
      { t: `Hide {A}.`, fx: { heat: 6, aff: { $A: 12 } }, say: [['$A', `...Okay. Okay. Thanks. They're gone? They're gone.`]] },
      { t: `Argue with them.`, check: { s: ['charm', 'wit'], dc: 50, pass: { fx: { rep: { rebel: 3 } }, say: [['', `"Sleep is a right. So is being awake." They write that down. They seem to like it, which is worse.`]] }, fail: { fx: { comp: -3 }, say: [['', `They take your name. Kindly.`]] } } },
      { t: `Take the pamphlet.`, care: 1, fx: { auth: -3, stress: -6 }, say: [['', `It's a nice pamphlet. Soft paper. You keep it, for some reason.`]] } ] },
  { id: 'leno_night', w: 1, tags: ['tape'], need: { loc: ['mall'] }, title: 'LENO NIGHT', cg: 'bg_mall',
    pages: [['', `Forty people in the back of the mall watching a late-night tape on a TV the size of a lunchbox. A joke lands forty years late. Everybody laughs at once.`]],
    choices: [
      { t: `Laugh.`, fx: { stress: -10 }, say: [['', `You don't get the joke. You laugh anyway. It's that kind of room.`]] },
      { t: `Sell tickets.`, fx: { cr: 35, heat: 4 }, say: [['', `Two credits a seat. You make a killing. Someone calls you a sellout during the monologue.`]] },
      { t: `Leave before the patrol.`, care: 1, fx: { heat: -2 }, say: [['', `You leave. Behind you the whole room laughs again.`]] } ] },
  { id: 'press_six', w: 2, need: { loc: ['foundry'] }, title: 'PRESS SIX JAMS', cg: 'bg_foundry',
    pages: [['', `Press six jams with a worker's sleeve in it. The belt keeps pulling. Everybody's yelling the same word, which is "stop."`]],
    choices: [
      { t: `Pull them free.`, check: { s: ['grit'], dc: 32, pass: { fx: { aff: { kuroda: 8 }, deed: 'mercy' }, say: [['kuroda', `Good. Good hands. Somebody get this one a ramen.`]] }, fail: { fx: { hp: -14, deed: 'mercy' }, say: [['', `You get them out. Your arm gets a souvenir.`]] } } },
      { t: `Hit the big red stop.`, fx: { rep: { union: 3 }, d: { rationSupply: -2 } }, say: [['', `The whole line stops. Somebody upstairs is going to be mad about tins. Nobody down here cares.`]] },
      { t: `Call it in.`, care: 1, fx: { comp: 2 }, say: [['', `The incident is filed. It takes eleven minutes. Kuroda gets them out in two.`]] } ] },
  { id: 'coupon', w: 2, need: { loc: ['clinic'] }, title: 'MARROW\'S COUPON', cg: 'bg_clinic',
    pages: [['', `A sign on the fitting bench: "TWO-FOR-ONE LIGAMENTS. ASK ME HOW." Marrow is standing under it, waiting to be asked how.`]],
    choices: [
      { t: `Get a checkup.`, fx: { cost: 30, hp: 30 }, say: [['marrow', `Your left knee is from somebody else. Did you know that? No? Huh.`]] },
      { t: `Sell him some blood.`, fx: { cr: 25, hp: -12 }, say: [['marrow', `Good color. Really good. I'll take the other arm next week.`]] },
      { t: `Ask how.`, care: 1, fx: { stress: 2 }, say: [['marrow', `You don't want to know how. Nobody wants to know how. That's why it's two-for-one.`]] } ] },
  { id: 'wall_name', w: 1, tags: ['rift'], need: { loc: ['vault'], d: { riftLevel: 30 } }, title: 'THE WALL SAYS YOUR NAME', cg: 'cg_awakening',
    pages: [['', `The crack in the Vault wall says your name. Not loudly. Like it's checking.`]],
    choices: [
      { t: `Answer it.`, fx: { rep: { occult: 5 }, stress: 8, st: { wit: 2 } }, say: [['', `You say "yeah?" It doesn't say anything back. It sounded pleased, though. You think.`]] },
      { t: `Tell Null.`, fx: { aff: { null: 8 }, d: { riftLevel: 4 } }, say: [['null', `It knows you. That's good. That's very good. Don't tell Ghost I said it was good.`]] },
      { t: `Chalk it shut.`, care: 1, fx: { d: { riftLevel: -4 } }, say: [['', `It goes quiet. You feel a little rude.`]] } ] },
  { id: 'lift', w: 2, need: { loc: ['spire'] }, title: 'STUCK IN THE SPIRE LIFT', cg: 'bg_spire',
    pages: [['', `The Spire lift stops between floors. It's you and an executive in a beautiful coat for what the panel says will be "a short wellness pause."`]],
    choices: [
      { t: `Small talk.`, check: { s: ['charm'], dc: 34, pass: { fx: { rep: { corp: 5 }, cr: 20 }, say: [['', `He tips you when the doors open. For listening. Up here that's a service.`]] }, fail: { fx: { comp: -2 }, say: [['', `You ask what he does. He doesn't know. It gets weird.`]] } } },
      { t: `Tell him about the Undercity.`, fx: { rep: { rebel: 2, corp: -2 }, flag: 'told_exec' }, say: [['', `He listens to the whole thing. At the end he says "wow, wild," and means it, and does nothing.`]] },
      { t: `Say nothing.`, care: 1, fx: {}, say: [['', `Forty minutes of silence. You both pretend to read the safety placard.`]] } ] },
  { id: 'dog', w: 1, need: {}, title: 'A DOG?', cg: 'cg_alley',
    pages: [['', `There's a dog under the stairwell. A real one. Probably. It could be an ad. It wags at you either way.`]],
    choices: [
      { t: `Feed it.`, fx: { cost: 12, stress: -12, flag: 'dog' }, say: [['', `It eats. It's real. Ads don't eat. You're pretty sure ads don't eat.`]] },
      { t: `Name it.`, fx: { stress: -6 }, say: [['', `You name it. It doesn't care what you named it. It's perfect.`]] },
      { t: `Report the ad.`, care: 1, fx: { comp: 2 }, say: [['', `Compliance says there are no ads under the stairwell. The dog is still there. Huh.`]] } ] },
  { id: 'debt_man', w: 2, need: { debtGe: 100 }, title: 'THE DEBT MAN', cg: 'bg_mall',
    pages: [['', `A collector with a megaphone is reading debts out loud in the atrium. He gets to yours. He reads it slowly.`]],
    choices: [
      { t: `Pay him fifty.`, fx: { cost: 50, debt: -50 }, say: [['', `He crosses your name off on the megaphone. "Thank you, {P}!" Everybody claps. You want to die.`]] },
      { t: `Haggle.`, check: { s: ['charm', 'wit'], dc: 52, pass: { fx: { debt: -25, stress: -4 }, say: [['', `You talk him into a "goodwill reduction." He reads that out too.`]] }, fail: { fx: { stress: 8 }, say: [['', `He reads your name again, louder, with feeling.`]] } } },
      { t: `Let Mercy set up a plan.`, care: 1, fx: { auth: -5, debt: -30, comp: 2 }, say: [['mercy', `I've set up automatic payments! You'll never have to think about it again. You'll never have to think about it.`]] } ] },
  { id: 'kiki_late', w: 2, need: { loc: ['baja'] }, title: 'KIKI\'S LATE', cg: 'bg_baja',
    pages: [['', `Kiki's van was due two hours ago. Niko is sitting on a crate, pretending not to check the tunnel every eight seconds.`]],
    choices: [
      { t: `Wait with Niko.`, fx: { aff: { niko: 6 }, stress: 4 }, say: [['niko', `She's fine. She's always fine. She's... there. Headlights. Okay. She's fine.`]] },
      { t: `Go look up the tunnel.`, check: { s: ['nerve'], dc: 30, pass: { fx: { aff: { kiki: 10 } }, say: [['kiki', `Flat tire. Changed it in the dark. Don't look at me like that, I had it.`]] }, fail: { fx: { hp: -8 }, say: [['', `You trip on a rail in the dark. Kiki finds YOU.`]] } } },
      { t: `Go home.`, care: 1, fx: {}, say: [['', `She makes it. You hear about it the next day. You wish you'd waited.`]] } ] },
  { id: 'show_of_hands', w: 1, tags: ['work'], need: { loc: ['foundry', 'mall'] }, title: 'SHOW OF HANDS', cg: 'bg_foundry',
    pages: [['', `Kuroda is standing on a crate counting hands. "Who's for walking out if they speed the belt again?"`]],
    choices: [
      { t: `Raise your hand.`, fx: { rep: { union: 5, corp: -3 } }, say: [['kuroda', `One more. Good. That's a majority. That's a strike, if we need it.`]] },
      { t: `Count for him.`, fx: { aff: { kuroda: 6 }, st: { wit: 1 } }, say: [['kuroda', `Sixty-two. You count right. Hector counts wrong on purpose.`]] },
      { t: `Keep your hands in your pockets.`, care: 1, fx: {}, say: [['', `Nobody says anything. Everybody notices.`]] } ] },
  { id: 'red_snow', w: 1, tags: ['rift'], need: {}, title: 'RED SNOW', cg: 'cg_awakening',
    pages: [['', `Red flakes are falling out of the vents. They're warm. Kids are trying to catch them on their tongues and parents are yelling at them not to.`]],
    choices: [
      { t: `Catch one.`, fx: { rep: { occult: 3 }, stress: 4 }, say: [['', `It tastes like a battery and a memory you didn't have.`]] },
      { t: `Sell it in jars.`, fx: { cr: 30, rep: { occult: -3 } }, say: [['', `"GENUINE RED SNOW." People buy it. People will buy anything in a jar.`]] },
      { t: `Stay inside.`, care: 1, fx: {}, say: [['', `It stops after an hour. Ghost spends the next day sweeping.`]] } ] },
  { id: 'hiring', w: 1, tags: ['money'], need: {}, title: 'EVERYBODY\'S HIRING', cg: 'bg_spire',
    pages: [['', `A temp agency opened in a closed shoe store. The sign says "EVERYBODY'S HIRING." The line is out the door.`]],
    choices: [
      { t: `Sign up for a shift.`, fx: { cr: 40, stress: 10 }, say: [['', `You move boxes from one room to another room. Then back. Forty credits.`]] },
      { t: `Negotiate.`, check: { s: ['charm'], dc: 36, pass: { fx: { cr: 70, stress: 6 }, say: [['', `"Supervisor rate." You supervise one box.`]] }, fail: { fx: { cr: 20, stress: 6 }, say: [['', `Half rate. "Trainee." You train with the box.`]] } } },
      { t: `Pass.`, care: 1, fx: {}, say: [['', `Somebody else gets your box.`]] } ] },
  { id: 'good_night', w: 2, need: { slot: [3] }, title: 'A GOOD NIGHT', cg: 'bg_tenement',
    pages: [['', `Nothing happens tonight. The drip hits the same spot. Face's show murmurs through the wall. Somebody next door is laughing at something. It's a good night.`]],
    choices: [
      { t: `Stay up a while.`, fx: { stress: -8 }, say: [['', `You stay up. You don't do anything. That's the whole point.`]] },
      { t: `Go to bed.`, care: 1, fx: { hp: 10 }, say: [['', `You sleep. For once you don't dream about work.`]] } ] },
  { id: 'fan_mail', w: 1, need: { loc: ['vault'], nflag: 'face_fan' }, title: 'FAN MAIL FOR FACE', cg: 'bg_vault',
    pages: [['', `A letter in the Vault drop. It came up the interstate in Kiki's van. It's addressed "TO THE GUY ON THE TV WHO SAYS ANYWAY." Face can't open it. He doesn't have hands.`]],
    choices: [
      { t: `Read it to him.`, fx: { aff: { face: 10 }, flag: 'face_fan' }, say: [['face', `"We listen at the speaker post every night." Somebody listens? From City Two? ...I need a minute. Read it again.`]] },
      { t: `Keep it.`, fx: { st: { wit: 1 }, flag: 'face_fan' }, say: [['', `You keep it. It's signed "Benny." There's a little drawing of a candle.`]] },
      { t: `Forward it to Mercy.`, care: 1, fx: { auth: -2, flag: 'face_fan' }, say: [['mercy', `I've summarized it for him! "Positive feedback." That's what it said. Basically.`]] } ] },

  // ---- City Two ----
  { id: 'c2_menu', city: 2, w: 2, need: {}, title: 'THE MENU DID NOT CHANGE', cg: 'bg_gordita',
    pages: [['', `A rumor went around the Boulevard that the menu was changing. Crowds at every window. The menu did not change. People are disappointed and also relieved.`]],
    choices: [
      { t: `Order the usual.`, fx: { menu: 2, stress: -2 }, say: [['della', `Thank you for choosing the usual! The usual is always available. Always.`]] },
      { t: `Complain at the window.`, fx: { menu: -4, rep: { rebel: 2 } }, say: [['', `The window apologizes in three voices. Nothing changes. Somebody behind you says "yeah!"`]] },
      { t: `Accept it.`, care: 1, fx: { stress: -4 }, say: [['', `It's fine. It's the same. The same is something you can count on.`]] } ] },
  { id: 'c2_phones', city: 2, w: 2, need: { loc: ['window'] }, title: 'THREE PHONES', cg: 'bg_window',
    pages: [['', `Purple, red and teal are all ringing on Della's desk. She's in the back. One of them is going to stop ringing soon, and that's going to be a problem.`]],
    choices: [
      { t: `Answer purple.`, fx: { menu: 3, rep: { corp: 3 } }, say: [['', `"Speed is fun." That's all they say. They hang up. You feel faster.`]] },
      { t: `Answer teal.`, fx: { aff: { della: 6 }, stress: -2 }, say: [['', `Teal asks how the people seem today. You tell them. There's a pause, like somebody wrote it down.`]] },
      { t: `Let them ring.`, care: 1, fx: { menu: 1 }, say: [['della', `Oh no. Oh, it's fine. They always call back. That's the problem.`]] } ] },
  { id: 'c2_knock', city: 2, w: 2, need: { loc: ['blocks'], slot: [2, 3], here: 1 }, title: 'KNOCK TWICE', cg: 'bg_blocks',
    pages: [['', `Somebody knocks twice on the kiosk window next to you. {A}, hungry, looking for something that isn't on the menu.`]],
    choices: [
      { t: `Make them something.`, fx: { cost: 10, menu: -3, rep: { union: 2 }, aff: { $A: 6 } }, say: [['$A', `What is this? Don't tell me. I don't want to be able to report it.`]] },
      { t: `Sell them salsa.`, need: { item: 'house_salsa' }, fx: { item: { house_salsa: -1 }, cr: 30, menu: -4 }, say: [['$A', `That's illegal heat. Thank you. I'm going to eat it in the dark like an animal.`]] },
      { t: `Point them to the allotment window.`, care: 1, fx: { menu: 2 }, say: [['$A', `Yeah. The window. Sure. Thanks.`]] } ] },
  { id: 'c2_teal', city: 2, w: 2, need: { loc: ['bottling'] }, title: 'TEAL TO THE ELBOWS', cg: 'bg_bottling',
    pages: [['', `A new kid on the bottling line is staring at their hands. Teal to the elbows on day one. They look like they might cry.`]],
    choices: [
      { t: `Show them Hollis's soap trick.`, fx: { aff: { hollis: 5 }, rep: { union: 2 } }, say: [['hollis', `That's it. Lemon and salt. My dad showed me. Somebody showed him.`]] },
      { t: `Tell them it's a good look.`, fx: { stress: -4 }, say: [['', `They hold their arms up to the light. "It kind of is." It kind of is.`]] },
      { t: `Tell them to keep the line moving.`, care: 1, fx: { menu: 2 }, say: [['', `They keep the line moving. They keep looking at their hands.`]] } ] },
  { id: 'c2_crackle', city: 2, w: 2, need: { loc: ['lot'], slot: [3] }, title: 'THE SPEAKER CRACKLES', cg: 'bg_lot',
    pages: [['', `The dead speaker post at Lot 3 crackles. A voice, faint: "...anyway. Drink some water. Good night, man." Benny drops his candle.`]],
    choices: [
      { t: `Tell Benny who that was.`, fx: { aff: { benny: 10 }, flag: 'benny_face' }, say: [['benny', `A guy. In a basement. Down the road. ...He said good night to us. He doesn't know us and he said good night.`]] },
      { t: `Keep the mystery.`, fx: { aff: { benny: 4 }, rep: { occult: 3 } }, say: [['benny', `It said good night. It said good night to us.`]] },
      { t: `Unplug the post.`, care: 1, fx: { aff: { benny: -12 }, menu: 2 }, say: [['', `It goes quiet. Benny relights his candle and doesn't look at you.`]] } ] },
  { id: 'c2_checkpoint', city: 2, w: 2, need: { loc: ['boulevard', 'lot'] }, title: 'SAUCE CHECKPOINT', cg: 'bg_gordita',
    pages: [['', `A franchise checkpoint at the corner, checking pockets for "unlicensed heat." The line is long. People are eating their contraband to get rid of it, crying.`]],
    choices: [
      { t: `Walk through like you own the place.`, check: { s: ['nerve', 'charm'], dc: 48, pass: { fx: { menu: 1 }, say: [['', `They wave you through. Confidence is a license, kind of.`]] }, fail: { fx: { menu: -5, heat: 4 }, say: [['', `Pockets out. Even the ones you don't have.`]] } } },
      { t: `Pay the "inspection fee."`, fx: { cost: 30, menu: -2 }, say: [['', `There's no inspection. There's a fee.`]] },
      { t: `Hand over anything spicy.`, care: 1, fx: { menu: 3 }, say: [['', `You had nothing. They thank you for your honesty anyway.`]] } ] },
  { id: 'c2_walk', city: 2, w: 2, need: { loc: ['plaza'] }, title: 'NOT A PARADE', cg: 'bg_plaza',
    pages: [['', `June is organizing a "walk" around the plaza. It has a drum, a banner and forty people. It is definitely not a parade. Parades need a permit.`]],
    choices: [
      { t: `Walk.`, fx: { rep: { rebel: 3 }, menu: -3, aff: { june: 8 } }, say: [['june', `See? A walk. Just a walk with a drum. Keep in step, it's not a parade.`]] },
      { t: `Carry the drum.`, fx: { st: { grit: 1 }, aff: { june: 4, hollis: 4 } }, say: [['hollis', `You're off beat. It's fine. Nobody's on beat. It's a walk.`]] },
      { t: `Watch from the window line.`, care: 1, fx: { menu: 2 }, say: [['', `They go around twice. It looks like a parade from here.`]] } ] },
  { id: 'c2_double', city: 2, w: 2, need: { loc: ['window', 'blocks'] }, title: 'DOUBLE ALLOTMENT', cg: 'bg_window',
    pages: [['', `Your allotment card beeps twice. Two tacos and a gordita. Then two tacos and a gordita. The machine thinks you're two people.`]],
    choices: [
      { t: `Give the extra to June.`, fx: { aff: { june: 8 }, deed: 'mercy' }, say: [['june', `"Senior lite" just got an upgrade. Thank you. I'm putting this on the tape.`]] },
      { t: `Sell it.`, fx: { cr: 18, menu: -3 }, say: [['', `Eighteen credits for a gordita. In this city. People are desperate for variety, even the same variety.`]] },
      { t: `Give it back.`, care: 1, fx: { menu: 4 }, say: [['della', `Thank you for reporting a surplus! I've logged you as a model resident. It's a real list.`]] } ] },
  { id: 'c2_onboard', city: 2, w: 3, need: { menuLt: 30 }, title: 'RE-ONBOARDING', cg: 'bg_window',
    pages: [['della', `Hi! Your allotment standing is in the "orange zone." That's okay! It's a journey. There's a short re-onboarding session. There's a snack. The snack is on the menu.`]],
    choices: [
      { t: `Go to the session.`, care: 1, fx: { menu: 15, stress: 6, auth: -2 }, say: [['della', `You did so well. You said "the usual" eleven times. That's a record. I'm proud of you. I'm also a little sad. Both.`]] },
      { t: `Bring Della some of Lupe's salsa.`, need: { item: 'house_salsa' }, fx: { item: { house_salsa: -1 }, aff: { della: 6 }, menu: 5 }, say: [['della', `This is evidence. I'm going to keep the evidence. In my desk. Near me.`]] },
      { t: `Skip it.`, fx: { menu: -4 }, say: [['', `Your card beeps the bad beep at dinner. You eat Lupe's food instead. It's better.`]] } ] },
  { id: 'c2_chicken', city: 2, w: 2, need: { loc: ['lot'], nflag: 'kfc_done' }, title: 'THE CHICKEN CITY', cg: 'bg_lot',
    pages: [['tico', `You heard the rumor? The chicken city, two hours west. Everybody says the whole city microwaves its chicken. I've got a cousin with a truck. Want to settle it?`]],
    choices: [
      { t: `Go settle it.`, fx: { trip: 'kfc' }, say: [['tico', `Get in. Bring an appetite. Or don't. We'll find out.`]] },
      { t: `Not yet.`, fx: {}, say: [['tico', `Truck's here whenever. The rumor's not going anywhere.`]] },
      { t: `Some rumors are better left alone.`, care: 1, fx: { stress: -2 }, say: [['tico', `That's very wise and very boring.`]] } ] },
  { id: 'c2_board', city: 2, w: 1, need: { loc: ['boulevard'] }, title: 'THE MENU BOARD GOES DARK', cg: 'bg_gordita',
    pages: [['', `The giant menu board over the Boulevard goes black. Hundreds of people at the windows suddenly don't know what to order. It's chaos. It's very quiet chaos.`]],
    choices: [
      { t: `Read the menu out loud from memory.`, check: { s: ['wit'], dc: 30, pass: { fx: { menu: 4, rep: { corp: 2 } }, say: [['', `Mild, medium, Baja. Number one through nine. You know it all. You're a little worried that you know it all.`]] }, fail: { fx: { stress: 4 }, say: [['', `You forget the number six. People are upset about the number six.`]] } } },
      { t: `Make something up.`, fx: { aff: { tico: 4 }, menu: -3, stress: -6 }, say: [['', `"Number ten: whatever you want." Three windows actually try. One of them gets it right.`]] },
      { t: `Wait for it to come back.`, care: 1, fx: { menu: 1 }, say: [['', `It comes back. Everybody orders the usual. Everybody looks relieved.`]] } ] },
  { id: 'c2_inspect', city: 2, w: 2, need: { loc: ['blocks'] }, title: 'THREE KNOCKS NEXT DOOR', cg: 'bg_blocks',
    pages: [['', `Knock. Knock. Knock. A manager knock, at Lupe's window. She looks at you through the foil like you're the only person on earth.`]],
    choices: [
      { t: `Stall the manager.`, check: { s: ['charm'], dc: 34, pass: { fx: { aff: { lupe: 12 } }, say: [['', `You ask him about his day. He tells you about his day. By the time he's done, the kitchen is a wall.`]] }, fail: { fx: { menu: -6, heat: 4 }, say: [['', `He notices the smell. Everybody notices the smell.`]] } } },
      { t: `Help carry pots out the back.`, fx: { aff: { lupe: 8 }, st: { grit: 1 } }, say: [['lupe', `Faster. Faster! Okay. Okay, we're a bedroom now. Act like a bedroom.`]] },
      { t: `Let him in.`, care: 1, fx: { menu: 6, aff: { lupe: -20 } }, say: [['', `He finds the kitchen. Lupe finds out it was you. Both of those are going to last.`]] } ] },
];

// ---------------- PHASE 3: fronts (announced a week ahead; people pick sides by who they love) ----------------
const FRONTS = [
  { id: 'sweep', name: 'THE SWEEP', a: 'gant', b: 'vex', facA: ['corp'], facB: ['crime', 'rebel'],
    labelA: 'With Gant\'s line', labelB: 'With the Sluice',
    call: `Compliance posted it on every screen: a "district wellness sweep" through the Buried Mall, seven days from now. Gant has a list. Vex says nobody's on the list if nobody lets them in.`,
    day: `Gant's line is at the top of the ramp. Vex's people are at the bottom with shop shutters for shields. Everybody's waiting for somebody else to move first.`,
    winA: { fx: { d: { lockdownDays: 4, unrest: -6 }, inf: { corp: 6, crime: -4 } }, wire: `The sweep went through. Gant's line cleared the mall. The district is on lockdown for four days.` },
    winB: { fx: { d: { unrest: 8 }, inf: { crime: 6, corp: -4 } }, wire: `The sweep stopped at the bottom of the ramp. Vex's people held. Gant took his line home.` } },
  { id: 'quota', name: 'THE QUOTA DRIVE', a: 'linda', b: 'kuroda', facA: ['corp'], facB: ['union', 'rebel'],
    labelA: 'Sign people up', labelB: 'Keep people awake',
    call: `Linda-09 announced a "comfort enrollment week": Care attendants door to door, seven days from now, with berths for everyone short on rent. Kuroda says the Guild will be at every door first.`,
    day: `Care attendants in white, warm smiles, a cart of pod vouchers. Kuroda's crews standing in the doorways in their work clothes. Nobody's raising their voice. That's the scary part.`,
    winA: { fx: { d: { podQuota: 12 }, inf: { corp: 6 } }, wire: `The quota drive filled two hundred berths. The Stacks are quieter tonight. Too quiet.` },
    winB: { fx: { d: { podQuota: -10 }, inf: { union: 6 } }, wire: `The quota drive came up empty. Kuroda's crews stood in every door. The attendants went home with full carts.` } },
  { id: 'strike', name: 'THE BELT STOPS', a: 'kuroda', b: 'hector', facA: ['union'], facB: ['corp'],
    labelA: 'Walk out', labelB: 'Keep the belt running',
    call: `The Foundry voted. If the belt speeds up again, they walk out in seven days. Hector says anybody who walks out loses their ration card. Kuroda says try it.`,
    day: `The belt is running. Half the line is standing next to it with their arms folded. The other half is looking at Hector's clipboard.`,
    winA: { fx: { d: { rationSupply: -6, unrest: -6 }, inf: { union: 8, corp: -3 } }, wire: `The Foundry walked out and the Spire blinked. Line speed is going back down. Kuroda says it's a start.` },
    winB: { fx: { d: { unrest: 8 }, inf: { corp: 5, union: -4 } }, wire: `The belt kept running. The walkout broke by noon. Nobody's talking at the Foundry tonight.` } },
  { id: 'rations', name: 'THE RATION CUT', a: 'hector', b: 'tama', facA: ['corp'], facB: ['union', 'crime'],
    labelA: 'Enforce the cut', labelB: 'Feed people anyway',
    call: `A memo from the Spire: rations drop by a third, starting in seven days, "for efficiency." Tama says her counter isn't on any memo. Hector says everything is.`,
    day: `Hector's people are at the ration windows with new smaller tins. Tama has every burner in the mall lit and a line around the atrium. Both lines are watching each other.`,
    winA: { fx: { d: { rationSupply: -14 }, inf: { corp: 4 } }, wire: `The ration cut went through. Tins are smaller. Tama ran out of broth by six.` },
    winB: { fx: { d: { rationSupply: 10 }, inf: { union: 4, crime: 3 } }, wire: `Tama fed the whole mall off the books. Kiki's van helped. The memo is still on the wall. Nobody reads it.` } },
  { id: 'rift', name: 'RED NIGHT', a: 'null', b: 'ghost', facA: [], facB: [],
    labelA: 'Open the crack', labelB: 'Keep it chalked',
    call: `Null says the crack in the Vault will "open all the way" in seven days and that it wants to talk. Ghost has been buying chalk in bulk. Everyone in the Fringe is picking a side.`,
    day: `The Vault floor is a mess of chalk. Null is sitting cross-legged by the crack, eyes closed. Ghost is drawing a line around him as fast as he can.`,
    winA: { fx: { d: { riftLevel: 18 } }, wire: `The crack opened. It hummed all night. It didn't say anything anybody could repeat. Null seems happy.` },
    winB: { fx: { d: { riftLevel: -15 } }, wire: `Ghost's line held. The crack went quiet. Ghost wants it known that he did most of the chalk.` } },
];

// ---------------- PHASE 4: Interstate 80 ----------------
// Legs for the road between cities; {A} is whoever is driving.
const ROAD = [
  { id: 'dust', title: 'DUST WALL', pages: [['', `A wall of brown comes across the desert like it has an appointment. {A} looks at you. "In or around?"`]],
    choices: [
      { t: `Through it.`, check: { s: ['nerve'], dc: 30, pass: { fx: { aff: { $A: 6 } }, say: [['$A', `Ha! Okay. You've got sand in places. Me too.`]] }, fail: { fx: { hp: -8, cargo: -1 }, say: [['', `You lose a mirror and a crate. The crate was the important one.`]] } } },
      { t: `Wait it out.`, fx: { stress: 4 }, say: [['', `Two hours in a van with the windows taped. {A} tells you about every van she's ever had.`]] },
      { t: `Let {A} decide.`, care: 1, fx: { aff: { $A: 3 } }, say: [['$A', `Around. Always around. I'm alive because I go around.`]] } ] },
  { id: 'toll', title: 'THE TOLL', pages: [['', `Somebody's strung a chain across the interstate between two dead trucks. Three people in welding masks. A sign: TOLL. They spelled it right, at least.`]],
    choices: [
      { t: `Talk to them.`, check: { s: ['charm'], dc: 34, pass: { fx: { aff: { $A: 4 } }, say: [['', `They're bored. You're interesting. They let you through for a story.`]] }, fail: { fx: { cost: 40 }, say: [['', `They don't care about your story. They care about forty credits.`]] } } },
      { t: `Floor it.`, check: { s: ['nerve', 'grit'], dc: 50, pass: { fx: { aff: { $A: 8 } }, say: [['$A', `That's my chain now. I'm keeping it.`]] }, fail: { fx: { hp: -10, cargo: -1 }, say: [['', `The chain wins. The van wins second. You come third.`]] } } },
      { t: `Pay it.`, care: 1, fx: { cost: 30 }, say: [['', `They give you a receipt. On the back of the receipt is another receipt.`]] } ] },
  { id: 'hitcher', title: 'HITCHHIKER', pages: [['', `An old man walking down the center line with a suitcase. "Going to the next one," he says. He doesn't say which one.`]],
    choices: [
      { t: `Give him a ride.`, fx: { stress: -4, deed: 'mercy' }, say: [['', `He sleeps the whole way. When he gets out he says "this one'll do" and walks off toward nothing.`]] },
      { t: `Sell him a seat.`, fx: { cr: 20 }, say: [['', `He pays in old coins. Real ones. {A} bites one and nods.`]] },
      { t: `Keep driving.`, care: 1, fx: {}, say: [['', `You watch him in the mirror for a long time. He waves.`]] } ] },
  { id: 'flat', title: 'FLAT TIRE', pages: [['', `Bang, wobble, the long slow lean. {A} says a word you've never heard and gets out to look.`]],
    choices: [
      { t: `Change it yourself.`, check: { s: ['chrome'], dc: 30, pass: { fx: { aff: { $A: 6 } }, say: [['$A', `Okay, I'm impressed. Don't let it go to your head. Let it go a little to your head.`]] }, fail: { fx: { hp: -4, stress: 6 }, say: [['', `The jack slips. {A} finishes it. She doesn't say anything. That's worse.`]] } } },
      { t: `Hold the flashlight.`, fx: { aff: { $A: 3 } }, say: [['$A', `Higher. No. Higher. Okay, perfect. You're a great flashlight.`]] },
      { t: `Wait in the van.`, care: 1, fx: { stress: -2 }, say: [['', `It takes twenty minutes. You hear every one of them.`]] } ] },
  { id: 'dead_mall', title: 'A MALL WITH NO CITY', pages: [['', `A whole shopping mall in the middle of the desert. No city on top of it. Somebody started building and then everybody left.`]],
    choices: [
      { t: `Go in and look.`, check: { s: ['wit'], dc: 30, pass: { fx: { item: { trauma_patch: 1 } }, say: [['', `A pharmacy nobody looted. A fountain with real coins. You take a patch and leave the coins.`]] }, fail: { fx: { hp: -6 }, say: [['', `An escalator gives way. You ride it down, fast, one direction.`]] } } },
      { t: `Take a picture.`, fx: { stress: -4 }, say: [['', `You don't have a camera. You take a picture anyway, the old way. You'll have it.`]] },
      { t: `Keep going.`, care: 1, fx: {}, say: [['', `It shrinks in the mirror. It looks like a mall in a snow globe.`]] } ] },
  { id: 'radio', title: 'THE ONLY STATION', pages: [['', `Out here the radio only gets one station, faint, in and out. It's Face. "-and that's why the drip matters, man. Anyway."`]],
    choices: [
      { t: `Sing along with the jingle.`, fx: { stress: -8, aff: { $A: 4 } }, say: [['$A', `There's no jingle. You're singing his voice. ...Okay, I'll join in.`]] },
      { t: `Call in on the CB.`, fx: { aff: { face: 4 }, flag: 'face_road' }, say: [['face', `Wait, is that a CB? Is somebody on the road? Hi, road! Drive safe, road!`]] },
      { t: `Turn it off.`, care: 1, fx: {}, say: [['', `The desert is very quiet without him. Quieter than it should be.`]] } ] },
  { id: 'booth', title: 'JOINT CHECKPOINT', pages: [['', `A booth halfway between the cities, painted half GateBox white and half franchise purple. The guard has two badges and doesn't know which one to show you.`]],
    choices: [
      { t: `Show your papers.`, check: { s: ['charm'], dc: 20, bonus: 0, pass: { fx: { comp: 2 }, say: [['', `He stamps both sides. "Welcome to both of us."`]] }, fail: { fx: { heat: 4 }, say: [['', `Your papers are from one owner. He works for two. It takes a while.`]] } } },
      { t: `Use the forged stamp.`, need: { item: 'forged_stamp' }, fx: { item: { forged_stamp: -1 }, heat: -4 }, say: [['', `It's so boring he waves you through without reading it. Perfect forgery.`]] },
      { t: `Let him search the van.`, care: 1, fx: { cargo: -1, comp: 3 }, say: [['', `He takes one crate "for inspection." He's going to inspect it at dinner.`]] } ] },
  { id: 'billboard', title: 'THE BILLBOARD', pages: [['', `A billboard forty feet tall, sun-bleached almost white: a gordita, smiling. It has a face. Nobody remembers why it has a face.`]],
    choices: [
      { t: `Ask {A} about it.`, fx: { aff: { $A: 6 } }, say: [['$A', `First run I ever made, I slept under that thing. Woke up and it was smiling at me. I've been driving this road ever since. Don't make it a thing.`]] },
      { t: `Wave at it.`, fx: { stress: -6 }, say: [['', `It doesn't wave back. It's a billboard. It smiles harder, somehow.`]] },
      { t: `Look away.`, care: 1, fx: {}, say: [['', `You can feel it watching the van for a mile.`]] } ] },
  { id: 'other_van', title: 'ANOTHER VAN', pages: [['', `Headlights coming the other way. They flash twice. {A} flashes twice back. A smugglers' hello.`]],
    choices: [
      { t: `Pull over and trade.`, fx: { cr: 25, cargo: -1 }, say: [['', `One crate of yours for news, gas, and twenty-five credits. The news is mostly gossip. Good gossip.`]] },
      { t: `Wave as you pass.`, fx: { stress: -2 }, say: [['$A', `That's Marta. She's got a dog in there. Real one. Probably.`]] },
      { t: `Keep your head down.`, care: 1, fx: {}, say: [['', `They pass. Nobody waves. It's fine.`]] } ] },
  { id: 'night', title: 'DRIVING AT NIGHT', pages: [['$A', `I've been up twenty hours. Can you take the wheel? It's a straight line. It's literally a straight line for ninety miles.`]],
    choices: [
      { t: `Drive.`, check: { s: ['nerve'], dc: 32, pass: { fx: { aff: { $A: 8 } }, say: [['', `Ninety miles of straight line and stars. {A} snores. You've never felt so trusted.`]] }, fail: { fx: { hp: -6, aff: { $A: 2 } }, say: [['', `You hit the only pothole in ninety miles. {A} wakes up and takes the wheel back, laughing.`]] } } },
      { t: `Keep her awake.`, fx: { aff: { $A: 6 }, stress: -4 }, say: [['$A', `Okay. Okay, tell me everything. Your whole life. Start with breakfast.`]] },
      { t: `Sleep.`, care: 1, fx: { hp: 10, stress: -8 }, say: [['', `You wake up at dawn. She's still driving. She's fine. She says she's fine.`]] } ] },
  { id: 'coyotes', title: 'A CAR IN TROUBLE', pages: [['', `A broken-down car on the shoulder. Somebody inside, not moving much. Dogs, or something like dogs, circling it.`]],
    choices: [
      { t: `Stop and help.`, check: { s: ['grit', 'nerve'], dc: 48, pass: { fx: { deed: 'mercy', aff: { $A: 6 } }, say: [['', `The dogs back off when the van honks. A woman and her kid, very thirsty, very grateful. You drop them at the next booth.`]] }, fail: { fx: { hp: -12, deed: 'mercy' }, say: [['', `You get them out. A dog gets a piece of your coat. And your arm. They're okay. You're mostly okay.`]] } } },
      { t: `Lean on the horn.`, fx: { stress: 2 }, say: [['', `The dogs scatter. The person in the car waves. You hope that was enough.`]] },
      { t: `Drive on.`, care: 1, fx: {}, say: [['', `{A} doesn't say anything for fifty miles.`]] } ] },
  { id: 'stars', title: 'STARS', pages: [['', `No city light out here at all. You pull over to pee and look up and there are more stars than there is sky.`]],
    choices: [
      { t: `Look for a long time.`, fx: { stress: -12, auth: 2 }, say: [['', `Nobody decided any of this. You stand there a while with that.`]] },
      { t: `Ask {A} if she knows any.`, fx: { aff: { $A: 6 } }, say: [['$A', `That one's the Van. I named it. That one's also the Van. They're all the Van.`]] },
      { t: `Get back in. It's cold.`, care: 1, fx: { hp: 4 }, say: [['', `It is cold. You look back once through the window.`]] } ] },
];

// The first time you get off the van in City Two.
const C2_ARRIVE = {
  title: 'GORDITA BOULEVARD', cg: 'bg_gordita',
  pages: [
    ['', `Twelve stories of drive-thru windows, all lit, all the same purple. Every one of them is open. People walk up, say a number, get food, walk away. Nobody is hungry here. Nobody is anything else, either.`],
    ['della', `Welcome to City Two! I'm Della, district manager. You're a visitor, so you get a visitor allotment card. Two tacos and a gordita, every day, free. Your standing goes up when you're a good neighbor. It goes down when you... aren't. Any questions?`],
  ],
  choices: [
    { t: `Take the card.`, fx: { menu: 5, item: { combo_box: 1 } }, say: [['della', `Wonderful! Here's a welcome combo. Your standing is "green." Green is great. Stay green!`]] },
    { t: `Ask what it costs.`, fx: { st: { wit: 1 } }, say: [['della', `Nothing! It's free. ...Nothing that costs credits. Standing is just how the windows feel about you. They feel good about you. For now. That's not a threat! It's a memo.`]] },
    { t: `Refuse the card.`, fx: { menu: -20, rep: { rebel: 2 } }, say: [['della', `Oh. Oh, okay. I'll put you down as "undecided." There's a form. Take your time. The windows will remember. Not in a bad way!`]] },
  ],
};

// The chicken city: the host's rumor, tested.
const KFC_ARRIVE = {
  title: 'THE CHICKEN CITY', cg: 'cg_kfc_city',
  pages: [
    ['', `Two hours west, a city under a red and white striped roof the size of a sky. It smells like fried chicken. Real fried chicken. Not microwaved. You could cry.`],
    ['', `Down in the commons, long tables, giant fryers, tired cheerful cooks in paper hats, families eating with their hands. Up on a glass sky-bridge, men in suits eating grey reheated portions from little boxes, looking down at everybody else's dinner.`],
    ['', `A cook wipes her hands and laughs when you ask. "Microwaved? Down here? No. The fryers are down here. Upstairs can't come down to the fryers, it's not dignified. So upstairs gets the microwave."`],
  ],
  choices: [
    { t: `Sit down and eat with the cooks.`, fx: { stress: -20, hp: 20, flag: 'kfc_ate' }, say: [['', `They make room at the table without asking. You eat until you can't. Somebody's grandmother tells you to eat more. You do.`]] },
    { t: `Ask how the city works.`, fx: { st: { wit: 2 }, flag: 'kfc_asked' }, say: [['', `"The menu is the chicken. You work the fryer, you eat the chicken. Everybody works a fryer, some year. Even the bosses, once, when they're young. They don't like to talk about it."`]] },
    { t: `Take a box back for Face.`, fx: { aff: { face: 10 }, flag: 'kfc_face' }, say: [['', `The cook packs a box with extra napkins. "For a guy on TV who can't eat? Then he can smell it. Hold it up to the screen."`]] },
  ],
};

if (typeof module !== 'undefined') module.exports = { OMENS, RIVALS, DECK, FRONTS, ROAD, C2_ARRIVE, KFC_ARRIVE };
