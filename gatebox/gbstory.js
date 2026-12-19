'use strict';
// ================= GATEBOX 2: STORY CONTENT =================
// Citizen arcs, scenes you walk in on, Face's 1AM broadcast, titles. Content only; rules live in gbdeep.js.
//
// Arc beat:   { need, title, cg, pages: [[speaker, text]], choices: [{ t, fx, say, care, check, need }] }
//   speaker:  citizen id, '' = narration, 'P' = you.  {P} = your name.
//   need:     aff day amb flag nflag rep{} d{} dlt{} authLt authGe push careN own item comp faff{}
//   fx:       cr cost debt heat stress hp comp auth st{} rep{} aff{} rel[[a,b,n]] npc{id:{cr amb jail fac asleep debt}}
//             d{} inf{} item{} flag deed end fight jail rumor wire owed{}
//   check:    { s: ['charm','wit'], dc, pass: { fx, say }, fail: { fx, say } }
//   care: 1   marks the choice GateBox Care would make for you.
//   A step may be an array of variant beats; the first whose need passes is used.

const ARCS = {
  kiki: { title: 'THE EMPTY SEAT', beats: [
    { need: { aff: 15 }, title: 'KIKI: ONE MORE RUN', cg: 'bg_baja',
      pages: [
        ['', `Kiki is under the van with a flashlight in her teeth. The fuel cell has a crack you could slide a coin into.`],
        ['kiki', `It'll do one more run if nobody shoots at it. Somebody always shoots at it. You want to sit in the seat and watch the mirror?`],
      ],
      choices: [
        { t: `Get in.`, fx: { heat: 6, cr: 60, stress: 8, aff: { kiki: 12 }, flag: 'kiki_rode' },
          say: [['kiki', `Okay. Rule one, don't touch the radio. Rule two, kidding, touch the radio, it's broken anyway.`], ['', `Two interceptors on the overpass. Nobody shoots. She counts them out loud anyway.`]] },
        { t: `Not tonight.`, care: 1, fx: { aff: { kiki: 2 } },
          say: [['kiki', `Smart. Smarter than me. Go home.`]] },
      ] },
    { need: { aff: 35 }, title: 'KIKI: THE FAMILY ON THE OVERPASS', cg: 'cg_heist',
      pages: [
        ['', `Mile nine on Interstate 80. A family is walking toward the other city in the dark: two adults, a kid, one suitcase with a broken wheel.`],
        ['kiki', `Van's at weight. It's the crates or them. The crates are rent for four people. Them is them.`],
        ['kiki', `I already know what I'm doing. I just want somebody else to say it out loud.`],
      ],
      choices: [
        { t: `Dump the crates.`, fx: { aff: { kiki: 12 }, npc: { kiki: { cr: -120 } }, rep: { crime: -3 }, deed: 'mercy', flag: 'kiki_family', rumor: `Kiki dumped a whole load of gorditas on I-80 to give a family a ride.` },
          say: [['kiki', `Yeah. Yeah, I was gonna.`], ['', `The kid falls asleep against your arm. The suitcase wheel clicks the whole way.`]] },
        { t: `We need the crates.`, fx: { cr: 40, aff: { kiki: -6 }, rep: { crime: 4 } },
          say: [['kiki', `Yeah.`], ['', `She drives. She doesn't count the interceptors this time.`]] },
        { t: `Call it in at the checkpoint.`, care: 1, fx: { comp: 6, aff: { kiki: -22 }, rep: { corp: 4, crime: -8 }, deed: 'snitch' },
          say: [['kiki', `Get out of my van.`]] },
      ] },
    { need: { aff: 55, amb: 55 }, title: 'KIKI: TUESDAYS', cg: 'bg_baja',
      pages: [
        ['kiki', `Here's the thing. If it runs every Tuesday, it's not smuggling. It's a bus. People can plan around a bus.`],
        ['kiki', `I need Gant to look at something else on Tuesdays. Gant hates me. You, he doesn't hate yet.`],
      ],
      choices: [
        { t: `I'll talk to Gant.`, check: { s: ['charm', 'nerve'], dc: 66,
            pass: { fx: { aff: { kiki: 15, gant: -4 }, rel: [['kiki', 'gant', 24]], npc: { kiki: { amb: 30 } }, d: { rationSupply: 8 }, wire: `Kiki's van runs Tuesdays now. Gant takes Tuesdays off.` },
              say: [['gant', `Tuesdays. I have a lot of paperwork on Tuesdays. I have it on the other side of the building.`]] },
            fail: { fx: { heat: 10, aff: { gant: -10 } },
              say: [['gant', `You're asking me to look away. Out loud. To my face.`], ['kiki', `Okay. Plan B is I just drive faster.`]] } } },
        { t: `Pay off the checkpoint.`, fx: { cost: 150, aff: { kiki: 12 }, npc: { kiki: { amb: 30 } }, d: { rationSupply: 8 }, heat: 6, wire: `Somebody paid the Sluice checkpoint for a whole season. Kiki runs Tuesdays now.` },
          say: [['kiki', `That's a lot of money to spend on a bus. ...Thank you. Get in the front.`]] },
        { t: `It's too much risk.`, care: 1, fx: { aff: { kiki: -8 } },
          say: [['kiki', `Everything's too much risk. That's what down here is.`]] },
      ] },
  ] },

  ghost: { title: 'TOP BILLING', beats: [
    { need: { aff: 15 }, title: 'GHOST: REHEARSAL', cg: 'bg_vault',
      pages: [
        ['', `Ghost is giving a speech to the empty vault. He has note cards. He has drawn a little spotlight on the floor in chalk.`],
        ['ghost', `When the rift closes, people will want words. I'm preparing the words. You can be the people. Sit. No, the other rock.`],
      ],
      choices: [
        { t: `Clap at the end.`, fx: { aff: { ghost: 12 }, stress: -6 },
          say: [['ghost', `Thank you. Thank you. You can stop. No, a little more. Okay. Thank you.`]] },
        { t: `Give him notes.`, check: { s: ['wit', 'charm'], dc: 58,
            pass: { fx: { aff: { ghost: 16 }, st: { wit: 2 } }, say: [['ghost', `Notes! Real notes! Bro, nobody gives me notes. Cut the second card? ...Yeah. Yeah, the second card was for me.`]] },
            fail: { fx: { aff: { ghost: -4 } }, say: [['ghost', `I didn't ask for notes. I asked for an audience. Those are two different services.`]] } } },
        { t: `Leave him to it.`, care: 1, fx: {},
          say: [['', `You hear him start again from the top as you go. He changes one word.`]] },
      ] },
    { need: { aff: 35 }, title: 'GHOST: LISTENING HOLES', cg: 'bg_vault',
      pages: [
        ['ghost', `Null keeps scratching holes in my chalk so he can listen to the crack. He calls them listening holes. I call them holes.`],
        ['ghost', `Wipe his marks. I'd do it myself, but if he sees me do it, it becomes a whole thing about me.`],
      ],
      choices: [
        { t: `Wipe Null's marks.`, fx: { aff: { ghost: 12, null: -15 }, d: { riftLevel: -6 }, rep: { occult: 3 } },
          say: [['ghost', `Thank you. See? Simple. Clean. Nobody's feelings were involved.`]] },
        { t: `Ask Null what he's hearing.`, fx: { aff: { ghost: -5, null: 10 }, flag: 'ghost_null_talk' },
          say: [['null', `It counts. Under the chalk. It counts in a base nobody uses. Ghost knows. He won't say he knows.`], ['ghost', `I heard that.`]] },
        { t: `Report the crack to building maintenance.`, care: 1, fx: { comp: 5, d: { riftLevel: -10 }, aff: { ghost: -20, face: -10 }, deed: 'snitch' },
          say: [['ghost', `You called the landlord. On the ghost. In the haunted basement. Do you understand what you've done to my reputation.`]] },
      ] },
    { need: { aff: 55, amb: 55 }, title: 'GHOST: THE BIG PASS', cg: 'cg_awakening',
      pages: [
        ['', `Midnight. The crack in the vault wall is the width of a hand and getting wider. Ghost has chalked a circle big enough for three.`],
        ['ghost', `I need someone to hold the candle while the floor does what floors do in here. It's mostly safe. It's partly safe.`],
      ],
      choices: [
        { t: `Hold the candle.`, check: { s: ['nerve', 'grit'], dc: 64,
            pass: { fx: { aff: { ghost: 15 }, npc: { ghost: { amb: 35 } }, d: { riftLevel: -16 }, rep: { occult: 8 } }, say: [['ghost', `It's holding. It's HOLDING. Tell everyone. Tell them I was very calm.`]] },
            fail: { fx: { hp: -20, aff: { ghost: 8 }, npc: { ghost: { amb: 20 } }, d: { riftLevel: -8 } }, say: [['', `The floor does what floors do in here. You wake up with chalk in your hair.`], ['ghost', `It mostly held! You mostly held! That's a good night, bro.`]] } } },
        { t: `Let Null hold it with him.`, need: { flag: 'ghost_null_talk' }, fx: { rel: [['ghost', 'null', 40]], npc: { ghost: { amb: 25 }, null: { amb: -20 } }, d: { riftLevel: -12 }, aff: { ghost: 10, null: 10 } },
          say: [['ghost', `Two people doing the math is harder. It's also, fine, it's better. Don't tell him I said better.`], ['null', `I heard that.`]] },
        { t: `Get out of the circle.`, care: 1, fx: { aff: { ghost: -10 } },
          say: [['ghost', `No, that's. That's fine. I'll do it myself. I always do it myself.`]] },
      ] },
  ] },

  face: { title: 'ONE GORDITA', beats: [
    { need: { aff: 15 }, title: 'FACE: DESCRIBE IT', cg: 'cg_broadcast',
      pages: [
        ['face', `Okay, so, I have a weird request. I can't eat. I'm a TV. Could you just, on air, describe food? Any food. For the audience. And for me. Mostly for me.`],
      ],
      choices: [
        { t: `Describe a gordita.`, fx: { aff: { face: 12 }, rep: { rebel: 4 }, d: { unrest: 2 } },
          say: [['face', `Okay that's, I don't know, man. The steam part. That's beautiful. Chat, did you hear the steam part?`]] },
        { t: `Describe a rat tin, honestly.`, fx: { aff: { face: 9 }, rep: { union: 3 } },
          say: [['face', `Thank you for your service. No, really. Somebody had to say it on the air.`]] },
        { t: `Read the approved menu.`, care: 1, fx: { comp: 4, aff: { face: -5 } },
          say: [['face', `"Nutrition Option B." Wow. Okay. That's the show, everybody.`]] },
      ] },
    { need: { aff: 35 }, title: 'FACE: THE JAMMER', cg: 'bg_spire',
      pages: [
        ['face', `The jammer's at the Spire relay, top of the Gate. One wire. If somebody tapes one wire, the whole city hears the show. Just for a while.`],
        ['face', `I'm not asking you to do it. I'm asking in a way where you could. Does that make sense?`],
      ],
      choices: [
        { t: `Climb up and tape the wire.`, check: { s: ['nerve', 'chrome'], dc: 62,
            pass: { fx: { heat: 12, npc: { face: { amb: 28 } }, rep: { rebel: 8 }, aff: { face: 14 } }, say: [['face', `Oh. Oh, that's clean. That's so clean. Somebody in the Spire just heard me say "hi." Hi!`]] },
            fail: { fx: { heat: 18, hp: -15, aff: { face: 6 } }, say: [['', `A drone gets there first. You get away. The wire doesn't.`], ['face', `You tried. That's. Okay, that's actually most of it.`]] } } },
        { t: `Ask Yoko to do it properly.`, need: { faff: { yoko: 30 } }, fx: { rel: [['face', 'yoko', 10]], npc: { face: { amb: 22 } }, aff: { face: 8, yoko: 6 } },
          say: [['yoko', `It is one wire. I will tape it at the correct tension. You should both have asked me first.`]] },
        { t: `Leave it alone.`, care: 1, fx: { aff: { face: -4 } },
          say: [['face', `Yeah. Yeah, that's fair. Anyway.`]] },
      ] },
    { need: { aff: 55, amb: 55 }, title: 'FACE: CLEAR SIGNAL', cg: 'cg_broadcast',
      pages: [
        ['', `For one night the jammer is down and the signal goes all the way up the Spire. Every screen in City One is Face.`],
        ['face', `I have like four minutes. What do I say? I had a whole thing. I don't have the thing. What do I say, {P}?`],
      ],
      choices: [
        { t: `"Tell them they're not stupid. Just tired."`, fx: { rep: { rebel: 10 }, d: { unrest: 10, podQuota: -6 }, aff: { face: 15 }, npc: { face: { amb: 30 } }, wire: `Face told the whole city it isn't stupid, just tired. The Spire switched off at 1:04.` },
          say: [['face', `Hey. Everybody. You're not stupid. You're tired. Tired people can still grow. Sideways, if not up. That's it. That's the show.`]] },
        { t: `"Tell them where the food is."`, fx: { rep: { union: 8 }, d: { rationSupply: 10 }, aff: { face: 12 }, npc: { face: { amb: 30 } } },
          say: [['face', `Okay, practical. Tama's, the Sluice on Tuesdays, Rosa's if she's open. Go eat. I'll still be here.`]] },
        { t: `"Let them call in."`, fx: { flag: 'face_callins', aff: { face: 14 }, npc: { face: { amb: 30 } } },
          say: [['face', `You're on the air, Spire. Hi. Who's this? ...You live on 88? What's it like on 88? ...Huh. Same, man. Same.`]] },
      ] },
  ] },

  yoko: { title: 'THE LIST', beats: [
    { need: { aff: 15 }, title: 'YOKO: JUNCTION 7', cg: 'bg_mall',
      pages: [
        ['yoko', `Three relays failed this week at junction 7. Copper doesn't leave by itself. Would you watch the junction tonight? I would, but I am conspicuous.`],
      ],
      choices: [
        { t: `Watch the junction.`, fx: { stress: 10, aff: { yoko: 12 }, flag: 'yoko_saw' },
          say: [['', `At two in the morning a kid in a Rust-Claw jacket three sizes too big starts pulling copper. He's maybe twelve. He's very careful.`]] },
        { t: `Let Mercy monitor it.`, care: 1, fx: { auth: -5, aff: { yoko: -3 }, comp: 3 },
          say: [['yoko', `Your care unit filed a report with the Spire. The Spire now knows where junction 7 is. It did not know before.`]] },
      ] },
    { need: { aff: 35 }, title: 'YOKO: THE KID', cg: 'bg_mall',
      pages: [
        ['yoko', `The copper thief is a child Vex pays in noodle tickets. I do not want him punished. I want the junction to stop failing. Those can both happen.`],
      ],
      choices: [
        { t: `Pay the kid more than Vex does.`, fx: { cost: 60, aff: { yoko: 14, vex: -8 }, npc: { yoko: { amb: 20 } } },
          say: [['yoko', `He is now my apprentice. He asked if he gets a jacket. I said yes. It will fit.`]] },
        { t: `Take it up with Vex.`, fx: { aff: { vex: -6, yoko: 8 }, rel: [['yoko', 'vex', -20]], npc: { yoko: { amb: 12 } } },
          say: [['vex', `The kid's a free agent. Everybody's a free agent. Copper's just lying around down here.`]] },
        { t: `Tell Gant.`, care: 1, fx: { comp: 5, aff: { yoko: -12 }, deed: 'snitch' },
          say: [['yoko', `Gant took him to holding. He is twelve. The junction is fixed. I do not feel the way I expected to.`]] },
      ] },
    { need: { aff: 55, amb: 55 }, title: 'YOKO: THE BREAKER', cg: 'bg_mall',
      pages: [
        ['', `Junction 1. One big breaker with a GateBox lock on it. Yoko has the key. She doesn't say where she got it.`],
        ['yoko', `If I throw this, the mall runs on its own grid. The Spire cannot dim us when it is annoyed. I would like you to be here. I am not sure why. I would like it.`],
      ],
      choices: [
        { t: `Throw it together.`, fx: { rep: { union: 12, corp: -10 }, npc: { yoko: { amb: 35 } }, aff: { yoko: 15 }, d: { unrest: 4 }, inf: { union: 4 }, wire: `The Buried Mall went off the Spire grid tonight. Nobody upstairs can dim it anymore.` },
          say: [['', `Nothing happens. Then everything hums at once, a little lower, a little steadier.`], ['yoko', `That is the sound of a building that belongs to the people in it. I am logging it.`]] },
        { t: `Wait for permission.`, care: 1, fx: { aff: { yoko: -10 } },
          say: [['yoko', `There is no permission. That is the point. ...All right. I will wait. I am very good at waiting.`]] },
      ] },
  ] },

  carl: { title: 'THE BADGE', beats: [
    { need: { aff: 15 }, title: 'CARL: THE CORNER', cg: 'bg_tenement',
      pages: [
        ['carl', `Okay, so, the corner of my HUMAN badge is peeling. Look. Don't look. You looked. Do you know anybody with a laminator? Asking for me. A human.`],
      ],
      choices: [
        { t: `Fix it with a hot iron and tape.`, fx: { cost: 20, aff: { carl: 13 }, npc: { carl: { amb: 10 } } },
          say: [['carl', `That's. That's perfect. That's smoother than it was new. You're like a, a badge doctor. Bro.`]] },
        { t: `Nobody actually checks those.`, fx: { aff: { carl: 6 } },
          say: [['carl', `Hector checks. Hector checks SO much. You don't know.`]] },
        { t: `Get a proper one at the Spire.`, care: 1, fx: { comp: 4, aff: { carl: -5 } },
          say: [['carl', `At the. At the Spire. Where they look at you. Up close. With lights. Yeah, no, great idea.`]] },
      ] },
    { need: { aff: 35 }, title: 'CARL: AUDIT', cg: 'bg_spire',
      pages: [
        ['', `Hector has Carl against the ration counter with a scanner. The scanner is beeping a beep it doesn't usually beep.`],
        ['hector', `It says "inconclusive." It has never said "inconclusive." What are you, Denton?`],
        ['carl', `Human? Normal human? Hi, {P}! This is my friend. My human friend. Who knows I'm human.`],
      ],
      choices: [
        { t: `Vouch for him.`, check: { s: ['charm', 'wit'], dc: 60,
            pass: { fx: { aff: { carl: 16, hector: -6 }, npc: { carl: { amb: 15 } } }, say: [['hector', `Fine. FINE. "Human, verified by neighbor." That's a real field. I hate that it's a real field.`]] },
            fail: { fx: { heat: 10, aff: { carl: 8, hector: -10 } }, say: [['hector', `Now you're both on a list. Congratulations. It's a short list. It's very exclusive.`]] } } },
        { t: `Slip Hector something for his trouble.`, fx: { cost: 55, aff: { carl: 12, hector: 6 }, npc: { carl: { amb: 12 } } },
          say: [['hector', `The scanner is. Recalibrating. Yes. Go away, both of you.`]] },
        { t: `Stay out of it.`, care: 1, fx: { aff: { carl: -10 }, npc: { carl: { cr: -50 } } },
          say: [['', `Carl pays the fine. Fifty credits. He doesn't look at you when he walks past.`]] },
      ] },
    { need: { aff: 55, amb: 45 }, title: 'CARL: ONE WHOLE MONTH', cg: 'bg_mall',
      pages: [
        ['carl', `Thirty days. No audit. Thirty! I want to celebrate in a normal human way. What do humans do. Don't say "parties," I know about parties, I'm asking which kind.`],
      ],
      choices: [
        { t: `Throw him a party at Tama's.`, fx: { cost: 40, aff: { carl: 16, tama: 4 }, rel: [['carl', 'tama', 8], ['carl', 'kiki', 6], ['carl', 'mina', 6]], npc: { carl: { amb: 35 } }, rep: { union: 4 }, wire: `There was a party at Tama's for Carl. Nobody knew exactly what for. Everybody came.` },
          say: [['', `Everybody comes. Kiki brings gorditas. Mina brings a cake that is mostly a rat tin. Carl cries a little and says it's the steam.`], ['carl', `This is so normal. This is the most normal I've ever been.`]] },
        { t: `Take him to VHS night.`, fx: { cost: 18, aff: { carl: 12 }, npc: { carl: { amb: 30 } }, stress: -10 },
          say: [['carl', `Why is the man behind the desk so happy? Who is he talking to? This is the best show I've ever seen.`]] },
        { t: `Tell him to keep his head down.`, care: 1, fx: { aff: { carl: -6 }, comp: 2 },
          say: [['carl', `Yeah. Head down. That's. Yeah. That's the normal thing, I guess.`]] },
      ] },
  ] },

  linda: { title: 'IT\'S FINE', beats: [
    { need: { aff: 15 }, title: 'LINDA-09: AN HONEST ANSWER', cg: 'cg_boardroom',
      pages: [
        ['linda', `I'll be direct, because I don't have time not to be. Why do people down there refuse the pods? I want your honest answer. Not the flyer answer.`],
      ],
      choices: [
        { t: `They want to decide things.`, fx: { aff: { linda: 8 }, flag: 'linda_decide' },
          say: [['linda', `Deciding is how people get hurt. ...Go on. No, I mean it. Go on.`]] },
        { t: `Fear of the unknown.`, care: 1, fx: { comp: 6, aff: { linda: 10 }, rep: { corp: 4 } },
          say: [['linda', `That's what the report says too. It's fine. It's useful that it's what the report says.`]] },
        { t: `Because it's a prison.`, fx: { aff: { linda: -10 }, rep: { rebel: 4 } },
          say: [['linda', `Nobody in a pod has ever been hungry. Tell me which prison you've heard of like that.`]] },
      ] },
    { need: { aff: 35 }, title: 'LINDA-09: THE TIER 6 FILE', cg: 'bg_pods',
      pages: [
        ['linda', `Sera Voss thinks I moved her mother to punish her. I moved her because the Tier 4 berth was failing. I have the maintenance log.`],
        ['linda', `If I tell her, it's propaganda. If you tell her, it's a neighbor. I'm asking you to be a neighbor. It's fine if you hate that.`],
      ],
      choices: [
        { t: `Tell Sera the truth.`, fx: { aff: { sera: 8, linda: 12 }, d: { unrest: -8 }, flag: 'linda_sera' },
          say: [['sera', `She saved her? Linda-09 saved my mom? ...I don't know what to do with that. Give me a minute. Give me a year.`]] },
        { t: `Let Sera keep believing the worst.`, fx: { d: { unrest: 10 }, rep: { rebel: 6 }, aff: { linda: -10 } },
          say: [['linda', `It's fine. She'll hate me either way. At least this way she's useful to herself.`]] },
        { t: `File it and say nothing.`, care: 1, fx: { comp: 6 },
          say: [['linda', `Filed. That's always an option. It's the option I take most.`]] },
      ] },
    { need: { aff: 55, d: { podQuota: 48 } }, title: 'LINDA-09: VOLUNTEER', cg: 'cg_boardroom',
      pages: [
        ['linda', `I need a volunteer. Somebody people down there know. Somebody who walks into a pod and it isn't a sweep, it's a choice.`],
        ['linda', `I'm asking you. I want you to know I would rather you said yes. I also want you to know I'm asking.`],
      ],
      choices: [
        { t: `No.`, fx: { aff: { linda: 6 } },
          say: [['linda', `It's fine.`], ['', `She says it like a door closing. Then she looks at you a second longer than the sentence needs.`]] },
        { t: `No. And you know why.`, need: { flag: 'linda_decide' }, fx: { aff: { linda: 15 }, d: { podQuota: -10 }, npc: { linda: { amb: -20 } }, wire: `Linda-09 lowered District 09's pod quota by ten points. The memo just says "re-evaluating."` },
          say: [['linda', `You said people want to decide. ...Decide, then. All of you. I'll lower the quota. Not because you're right. Because you might be.`]] },
        { t: `Yes.`, fx: { end: 'pod_sedated' },
          say: [['linda', `Thank you. I mean that. It's the most I've meant anything this year.`]] },
      ] },
  ] },

  marrow: { title: 'THE GRAFT', beats: [
    { need: { aff: 15 }, title: 'MARROW: HOLD THIS', cg: 'bg_clinic',
      pages: [
        ['', `A foundry worker is on the fitting bench. Marrow is elbow-deep in a shoulder.`],
        ['marrow', `You. Hold his hand. Not for medical reasons. He keeps grabbing my tools.`],
      ],
      choices: [
        { t: `Hold his hand.`, fx: { stress: 10, aff: { marrow: 12 }, st: { nerve: 2 } },
          say: [['', `He squeezes hard enough to bruise. When it's over he says thank you to you and not to Marrow. Marrow seems fine with that.`]] },
        { t: `Pay for the anesthetic.`, fx: { cost: 40, aff: { marrow: 15 }, deed: 'mercy' },
          say: [['marrow', `Extravagant. Good. He'll sleep. You don't have to stay now. ...You're staying. Fine.`]] },
        { t: `This isn't my business.`, care: 1, fx: {},
          say: [['marrow', `Nobody's business is anybody's business. Shut the door on the way out.`]] },
      ] },
    { need: { aff: 35 }, title: 'MARROW: A VOLUNTEER', cg: 'bg_clinic',
      pages: [
        ['marrow', `The graft. A pod without the pod. Six hours in my last volunteer. I need eight. I need someone healthy, a little stupid, and brave in the right ratio.`],
      ],
      choices: [
        { t: `Volunteer.`, fx: { hp: -15, st: { chrome: 4, wit: 1 }, npc: { marrow: { amb: 22 } }, aff: { marrow: 14 } },
          say: [['', `For eight hours you dream of nothing. It's restful. That's what scares you, after.`], ['marrow', `Eight hours, twelve minutes. You're my best patient. Don't tell the others.`]] },
        { t: `Not my brain.`, fx: { aff: { marrow: -3 } },
          say: [['marrow', `Fair. It's a good brain. I'd keep it too.`]] },
        { t: `Report the unlicensed trials.`, care: 1, fx: { comp: 8, npc: { marrow: { jail: 3 } }, aff: { marrow: -30 }, deed: 'snitch' },
          say: [['', `Gant takes him up. Marrow doesn't argue. He just asks Gant to lock the specimen fridge.`]] },
      ] },
    { need: { aff: 55, amb: 55 }, title: 'MARROW: WHO GETS IT', cg: 'bg_clinic',
      pages: [
        ['marrow', `It works. Eight hours. Somebody who's been podded long enough could come home on this, slowly. I have one rig. One.`],
        ['marrow', `You've been here for all of it, so you choose. I'm tired of choosing who.`],
      ],
      choices: [
        { t: `Give it to Niko's sister.`, fx: { flag: 'marrow_graft_niko', aff: { marrow: 10, niko: 20 }, npc: { marrow: { amb: 35 }, niko: { amb: 15 } } },
          say: [['marrow', `Pod 409. I'll need the boy to steal me a schedule. He'll enjoy that.`]] },
        { t: `Sell the design to Linda-09.`, fx: { cr: 250, rep: { corp: 10 }, aff: { marrow: 2 }, npc: { marrow: { amb: 35 } } },
          say: [['marrow', `She'll mass-produce it and call it Care. ...Well. Money's money. And it'll work. That part's still true.`]] },
        { t: `Give the plans away. To everyone.`, fx: { rep: { union: 10, rebel: 6 }, aff: { marrow: 12 }, npc: { marrow: { amb: 35 } }, d: { podQuota: -4 }, wire: `Somebody posted Dr. Marrow's graft schematics on every stall in the Buried Mall.` },
          say: [['marrow', `Free. Hm. Nobody's ever stolen anything from me on purpose before. Feels nice. I hate it.`]] },
      ] },
  ] },

  kuroda: { title: 'PRESS FOUR', beats: [
    { need: { aff: 15 }, title: 'KURODA: WITNESS', cg: 'bg_foundry',
      pages: [
        ['kuroda', `Press four throws its guard every third shift. Six complaints. In writing. They want a seventh with a witness. You saw it. Sign.`],
      ],
      choices: [
        { t: `Sign.`, fx: { comp: -4, rep: { union: 6 }, aff: { kuroda: 12 }, flag: 'kuroda_signed' },
          say: [['kuroda', `Good handwriting. Doesn't matter. Good anyway.`]] },
        { t: `Don't put your name on things.`, care: 1, fx: { aff: { kuroda: -4 } },
          say: [['kuroda', `That's how they get you. Nobody's name on anything.`]] },
      ] },
    { need: { aff: 35 }, title: 'KURODA: MINA\'S GLOVE', cg: 'bg_foundry',
      pages: [
        ['', `Press four took Mina's glove off her hand. Just the glove. She's sitting on a crate holding it like it's somebody else's.`],
        ['kuroda', `We strike now.`],
        ['mina', `My exam is in nine days. If we strike, there's no pay, there's no exam. Nine days.`],
      ],
      choices: [
        { t: `Back Kuroda.`, fx: { npc: { kuroda: { amb: 20 } }, aff: { kuroda: 10, mina: -8 }, d: { unrest: 8 } },
          say: [['mina', `Okay. Okay. I'll be there. I'll bring my books to the picket.`]] },
        { t: `Back Mina.`, fx: { aff: { mina: 12, kuroda: -6 }, npc: { mina: { amb: 10 } } },
          say: [['kuroda', `Nine days. Then nothing stops us.`]] },
        { t: `Fix the press yourself.`, care: 1, check: { s: ['chrome', 'grit'], dc: 60,
            pass: { fx: { rep: { union: 8 }, aff: { kuroda: 8, mina: 8 } }, say: [['kuroda', `It's quiet. Four's never been quiet. ...They'll find another way to kill us. Not today.`]] },
            fail: { fx: { hp: -15, aff: { kuroda: 4 } }, say: [['', `The guard comes off in your hand. Kuroda pulls you back by the collar just in time.`]] } } },
      ] },
    { need: { aff: 55, amb: 55 }, title: 'KURODA: STRIKE DAY', cg: 'cg_riot',
      pages: [
        ['', `The line is silent. Eighty workers sitting on the floor of the foundry. The city has three days of tins left.`],
        ['kuroda', `Linda-09's office sent a deal. Through you. Of course through you. Read it.`],
        ['', `Wage up a third. No charter. A transfer bonus for anyone who volunteers for the pods.`],
      ],
      choices: [
        { t: `Take the deal to the line.`, fx: { rep: { union: 10, corp: 6 }, npc: { kuroda: { amb: 35 } }, d: { unrest: -10, rationSupply: 6 }, aff: { kuroda: 6 } },
          say: [['kuroda', `A third. It's not nothing. It's not the thing. We'll take it. We'll come back for the thing.`]] },
        { t: `Hold out for the charter.`, check: { s: ['nerve', 'charm'], dc: 66,
            pass: { fx: { rep: { union: 14, corp: -8 }, npc: { kuroda: { amb: 40 } }, inf: { union: 5 }, d: { unrest: 6, rationSupply: -10 }, aff: { kuroda: 15 }, wire: `The Foundry has a Living Wage Charter. In writing. Kuroda put it in a frame.` },
              say: [['kuroda', `In writing. ...Frame it. No. I'll frame it.`]] },
            fail: { fx: { d: { unrest: 14, rationSupply: -14 }, aff: { kuroda: 6 }, npc: { kuroda: { amb: 15 } } },
              say: [['', `Day four, the line breaks. Not all at once. One family, then another. Kuroda doesn't blame anyone. Out loud.`]] } } },
        { t: `Recommend the transfer bonus.`, care: 1, fx: { rep: { corp: 8, union: -12 }, d: { podQuota: 6 }, aff: { kuroda: -20 } },
          say: [['kuroda', `You want them asleep. Say it plain.`]] },
      ] },
  ] },

  vex: { title: 'THE STALL', beats: [
    { need: { aff: 15 }, title: 'VEX: THE SHOE GUY', cg: 'bg_mall',
      pages: [
        ['vex', `Shoe guy's late. Forty. Go get it. I'd go, but when I go it gets loud, and I just got this jacket cleaned.`],
      ],
      choices: [
        { t: `Collect.`, fx: { cr: 40, st: { sin: 4 }, aff: { vex: 10 }, rep: { crime: 4 } },
          say: [['', `The shoe guy pays in coins. He counts them twice. He doesn't look up.`]] },
        { t: `Pay it yourself.`, fx: { cost: 40, aff: { vex: 6 }, deed: 'mercy' },
          say: [['vex', `You paid his toll. With your money. ...That's weird. I'm gonna think about that.`]] },
        { t: `Not doing it.`, care: 1, fx: { aff: { vex: -6 } },
          say: [['vex', `Fine. Loud way, then.`]] },
      ] },
    { need: { aff: 35 }, title: 'VEX: WHERE HE GREW UP', cg: 'bg_mall',
      pages: [
        ['', `Vex walks you to Tama's counter at closing. He puts his hand flat on the wood like he's taking its temperature.`],
        ['vex', `I grew up under this counter. Right here. I want it. Not to run it. Just to own it.`],
      ],
      choices: [
        { t: `Ask him why.`, fx: { aff: { vex: 10 }, flag: 'vex_why' },
          say: [['vex', `She fed me every day till I was fourteen. Then I did something and she stopped. She was right to. I just want the counter to be mine so she can't stop again.`]] },
        { t: `Help him take it.`, fx: { aff: { vex: 14, tama: -25 }, npc: { vex: { amb: 20 }, tama: { amb: -15 } }, rep: { crime: 6 } },
          say: [['tama', `So it's you now. Fine. I've been robbed by better.`]] },
        { t: `Leave Tama out of it.`, care: 1, fx: { aff: { vex: -10, tama: 8 } },
          say: [['vex', `Everybody leaves Tama out of it. That's the problem with Tama.`]] },
      ] },
    { need: { aff: 55, amb: 50 }, title: 'VEX: THE LAST STALL', cg: 'bg_mall',
      pages: [
        ['vex', `Every stall in the atrium pays me now. Except one. You know which one. Tonight I go over there. You can come or not.`],
      ],
      choices: [
        { t: `Make him say sorry to her.`, need: { flag: 'vex_why' }, fx: { rel: [['vex', 'tama', 45]], aff: { vex: 12, tama: 12 }, npc: { vex: { amb: -30 }, tama: { amb: 20 } }, wire: `Vex sat at Tama's counter tonight and ate a bowl of noodles. He paid. Nobody's sure what happened.` },
          say: [['', `He tries to say it four times. The fifth time he just says "I'm sorry about the thing." Tama puts a bowl in front of him.`], ['tama', `Eat. You're too thin. You were always too thin.`]] },
        { t: `Go with him.`, fx: { rep: { crime: 12, union: -10 }, npc: { vex: { amb: 40 } }, inf: { crime: 5 }, aff: { vex: 15, tama: -30 }, wire: `The Rust-Claws own every stall in the Buried Mall now. Even Tama's.` },
          say: [['tama', `I fed you. I fed you every day.`], ['vex', `I know.`]] },
        { t: `Call Gant.`, care: 1, fx: { comp: 8, npc: { vex: { jail: 3 } }, aff: { vex: -40, gant: 8 }, deed: 'snitch' },
          say: [['vex', `You. Of everybody. You.`]] },
      ] },
  ] },

  sera: { title: 'TIER SIX', beats: [
    { need: { aff: 15 }, title: 'SERA: MOVED', cg: 'bg_pods',
      pages: [
        ['sera', `They moved my mother's pod. Tier 4 to Tier 6. No notice. I need to find the new berth before they move her again.`],
      ],
      choices: [
        { t: `Go up with her.`, fx: { heat: 6, aff: { sera: 12 }, flag: 'sera_found' },
          say: [['', `Tier 6, row 40, berth 12. Sera reads the tag three times. Then she sits down on the catwalk.`]] },
        { t: `Ask Niko to find it.`, fx: { aff: { sera: 8, niko: 4 }, flag: 'sera_found' },
          say: [['niko', `Tier 6, 40-12. Took me four minutes. Don't tell her it took four minutes, she'll feel bad.`]] },
        { t: `Ask the Spire for a records request.`, care: 1, fx: { comp: 4, aff: { sera: -6 } },
          say: [['sera', `Records request. Six to eight weeks. She'll be moved twice by then.`]] },
      ] },
    { need: { aff: 35, flag: 'sera_found' }, title: 'SERA: SHE LOOKS HAPPY', cg: 'bg_pods',
      pages: [
        ['', `Through the pod glass, Sera's mother is smiling. Not a little. A lot. The way people smile in pictures.`],
        ['sera', `She never smiled like that. Not once. Not when I was born, probably. I could wake her up right now. I have the code.`],
      ],
      choices: [
        { t: `Wake her.`, fx: { d: { podQuota: -2, unrest: 6 }, aff: { sera: 8 }, flag: 'sera_woke', rep: { rebel: 6 } },
          say: [['', `Her mother opens her eyes and asks where the dog went. Sera holds her for a long time. Her mother keeps asking about the dog.`]] },
        { t: `Let her sleep.`, fx: { aff: { sera: 10 }, flag: 'sera_waited' },
          say: [['sera', `She looks happy. ...I hate that it counts. It counts. Okay.`]] },
        { t: `Leave it to GateBox.`, care: 1, fx: { aff: { sera: -12 }, auth: -3 },
          say: [['sera', `That's the one answer that's always wrong. Every time.`]] },
      ] },
    { need: { aff: 55, amb: 55 }, title: 'SERA: THE SIGNAL', cg: 'cg_awakening',
      pages: [
        ['sera', `Forty cells. When Face's signal clears, we open every pod on Tier 4 through 6. Everyone.`],
        ['sera', `I know some of them will want to stay. I know. Don't say it. ...Say it.`],
      ],
      choices: [
        { t: `Wake everyone.`, fx: { rep: { rebel: 10 }, d: { unrest: 15, podQuota: -12 }, npc: { sera: { amb: 35 } }, aff: { sera: 10 }, inf: { rebel: 5 } },
          say: [['', `Steam on every tier. People standing on catwalks in gowns, cold, blinking. Some of them are crying. Not all of them are happy.`]] },
        { t: `Wake whoever wants to wake.`, fx: { rep: { rebel: 8 }, d: { podQuota: -8, unrest: 6 }, npc: { sera: { amb: 30 } }, aff: { sera: 12, dez: 10 }, flag: 'sera_asked' },
          say: [['sera', `So we ask. We knock on the glass and we ask. That takes a hundred times longer.`], ['dez', `It's the right question, though. Nobody asked me. I would have said yes.`]] },
        { t: `Call it off.`, care: 1, fx: { aff: { sera: -16 }, comp: 6 },
          say: [['sera', `You were with us the whole way up. Then you weren't.`]] },
      ] },
  ] },

  hector: { title: 'FIVE FILES', beats: [
    { need: { aff: 15 }, title: 'HECTOR: ONE NAME', cg: 'bg_spire',
      pages: [
        ['hector', `I need one closed file by seven. One. Give me a name. Anybody. Somebody who'd survive two days in holding. They have cots. Mostly.`],
      ],
      choices: [
        { t: `Give him nobody.`, fx: { aff: { hector: -4 } },
          say: [['hector', `Nobody. Great. I'll write "nobody." They love "nobody" upstairs.`]] },
        { t: `Give him Vex.`, fx: { aff: { hector: 10, vex: -10 }, npc: { vex: { heat: 15 } } },
          say: [['hector', `Vex. That's not a name, that's a whole department. ...Thank you, I think.`]] },
        { t: `Give him the first name that comes to mind.`, care: 1, fx: { comp: 8, aff: { hector: 10, carl: -18 }, npc: { carl: { jail: 2 } }, deed: 'snitch' },
          say: [['', `The first name that comes to mind is Carl's. It always is. That's the problem with Carl.`]] },
      ] },
    { need: { aff: 35 }, title: 'HECTOR: THE LEDGER', cg: 'bg_mall',
      pages: [
        ['hector', `I've been. Rounding. In my favor. For the condo. The condo I don't live in. There's a ledger. Could you hold it? Just hold it. Like a friend holds a thing.`],
      ],
      choices: [
        { t: `Hold it.`, fx: { heat: 8, aff: { hector: 15 }, flag: 'hector_ledger' },
          say: [['hector', `You're a saint. A criminal saint. Don't read it. It's mostly decimals.`]] },
        { t: `Help him pay it back properly.`, fx: { cost: 100, aff: { hector: 20 }, npc: { hector: { debt: -100 } }, deed: 'mercy' },
          say: [['hector', `Properly? Like, the real way? With money? ...Nobody's ever helped me the real way.`]] },
        { t: `Turn it in to Linda-09.`, care: 1, fx: { rep: { corp: 10 }, comp: 8, npc: { hector: { jail: 3 } }, aff: { hector: -40 }, deed: 'snitch' },
          say: [['linda', `It's fine. I knew. I wanted to see who'd bring it to me.`]] },
      ] },
    { need: { aff: 55, amb: 55 }, title: 'HECTOR: UPSTAIRS', cg: 'cg_boardroom',
      pages: [
        ['hector', `They offered it. Upper Spire. A real apartment. All I have to do is close one more file. The file's on Tama.`],
        ['hector', `She tips me back. Did you know that? I overtip and she gives me extra kelp to even it out. Every time. For three years.`],
      ],
      choices: [
        { t: `Tell him to take it.`, fx: { npc: { hector: { amb: 40 }, tama: { amb: -20 } }, aff: { hector: 8, tama: -20 }, rep: { corp: 6 } },
          say: [['hector', `Right. Right. It's just a file. ...It's just a file.`]] },
        { t: `Tell him to quit.`, fx: { npc: { hector: { fac: 'union', amb: -40 } }, aff: { hector: 15, tama: 10 }, rel: [['hector', 'linda', -30], ['hector', 'tama', 30]], wire: `Hector Vance quit the Spire. He's working Tama's counter. He tips himself.` },
          say: [['hector', `Quit. I can just. Quit. ...What do people do? Downstairs? All day?`], ['tama', `Wash these.`]] },
        { t: `Tell him to do what Linda says.`, care: 1, fx: { comp: 6, npc: { hector: { amb: 40 } }, aff: { hector: -4, tama: -15 } },
          say: [['hector', `That's what I always do. That's why I asked you.`]] },
      ] },
  ] },

  tama: { title: 'IN WRITING', beats: [
    { need: { aff: 15 }, title: 'TAMA: THE STACKS RUN', cg: 'bg_tenement',
      pages: [
        ['tama', `Three people on Stack C can't get down the stairs anymore. Carry this pot up. Don't spill. If you spill, keep walking and don't tell me.`],
      ],
      choices: [
        { t: `Carry the pot.`, fx: { stress: 6, rep: { union: 6 }, aff: { tama: 12 } },
          say: [['', `Mrs. Ota on C-14 asks your name and then calls you by Tama's late husband's name. You let her.`]] },
        { t: `Pay for this week's broth.`, fx: { cost: 30, aff: { tama: 15 }, deed: 'mercy' },
          say: [['tama', `Hmph. You can still carry it.`]] },
        { t: `GateBox rations should cover that.`, care: 1, fx: { aff: { tama: -8 } },
          say: [['tama', `GateBox rations. Heh. Go. Go on.`]] },
      ] },
    { need: { aff: 35 }, title: 'TAMA: SIGNATURES', cg: 'bg_mall',
      pages: [
        ['tama', `A charter. The counter is mine and then whoever I pick. Paper. Signatures. Twenty stalls. I have nine. Vex has the rest scared.`],
      ],
      choices: [
        { t: `Sign, and go get more.`, check: { s: ['charm', 'nerve'], dc: 58,
            pass: { fx: { rep: { union: 8 }, aff: { tama: 14, vex: -8 }, npc: { tama: { amb: 25 } } }, say: [['tama', `Twenty-one. One stall signed twice. I'll allow it.`]] },
            fail: { fx: { aff: { tama: 8, vex: -12 }, heat: 6, npc: { tama: { amb: 10 } } }, say: [['', `Fourteen. A Rust-Claw follows you from stall to stall, just standing there. People sign anyway, some of them.`]] } } },
        { t: `Just sign.`, fx: { rep: { union: 4 }, aff: { tama: 8 }, npc: { tama: { amb: 8 } } },
          say: [['tama', `Ten. It's a start. A start is a number.`]] },
        { t: `Paper doesn't stop Vex.`, care: 1, fx: { aff: { tama: -6 } },
          say: [['tama', `Paper stops everybody eventually. You just have to be alive when it does.`]] },
      ] },
    { need: { aff: 55, amb: 55 }, title: 'TAMA: WHO\'S NEXT', cg: 'bg_mall',
      pages: [
        ['tama', `It's in writing. The counter's mine. Now I have to write who's after me, and I'm sixty-four, so don't make the face.`],
        ['tama', `You, Rosa, or Mina. Tell me who and why. I'll decide. But tell me.`],
      ],
      choices: [
        { t: `Me.`, fx: { flag: 'tama_heir', rep: { union: 12 }, aff: { tama: 12 }, npc: { tama: { amb: 35 } } },
          say: [['tama', `You. Hm. You'll have to learn the broth. It takes eleven years. Start tomorrow.`]] },
        { t: `Rosa.`, fx: { aff: { tama: 10, rosa: 20 }, rel: [['tama', 'rosa', 30]], npc: { tama: { amb: 35 }, rosa: { amb: 20 } } },
          say: [['tama', `The franchise girl. She'll ruin my broth and make something better. Fine. That's what I did.`]] },
        { t: `Mina.`, fx: { aff: { tama: 10, mina: 20 }, rel: [['tama', 'mina', 30]], npc: { tama: { amb: 35 }, mina: { amb: 20 } } },
          say: [['tama', `She's studying circuits. Good. The burners are older than she is. Somebody should understand them.`]] },
      ] },
  ] },

  niko: { title: '409', beats: [
    { need: { aff: 15 }, title: 'NIKO: GANTRY WATCH', cg: 'bg_pods',
      pages: [
        ['niko', `I need eyes on the gantry for six minutes while I tap node 12. Six. You just stand there and look bored. You're good at that, right?`],
      ],
      choices: [
        { t: `Look bored.`, fx: { heat: 8, cr: 30, aff: { niko: 12 } },
          say: [['niko', `Five minutes forty. New record. Here, your cut. Don't spend it on noodles. Spend it on noodles.`]] },
        { t: `I'm not doing crimes on a catwalk.`, care: 1, fx: { aff: { niko: -4 } },
          say: [['niko', `Fair. Catwalk crimes are the worst crimes. Nowhere to go.`]] },
      ] },
    { need: { aff: 35 }, title: 'NIKO: THE MANIFEST', cg: 'bg_pods',
      pages: [
        ['niko', `They're emptying Tier 4. If 409 moves, the address changes, and I lose her. The new address is on the manifest. The manifest is at the Spire.`],
      ],
      choices: [
        { t: `Steal the manifest.`, check: { s: ['wit', 'nerve'], dc: 62,
            pass: { fx: { heat: 10, aff: { niko: 15 }, npc: { niko: { amb: 18 } } }, say: [['niko', `Tier 6, row 2, berth 9. Row two. That's close to the stairs. That's close to the stairs!`]] },
            fail: { fx: { heat: 20, aff: { niko: 8 } }, say: [['', `An alarm goes off on the 3rd floor. You get out with half a page. It has the right tier on it. Just the tier.`]] } } },
        { t: `Ask Hector for it.`, need: { faff: { hector: 30 } }, fx: { aff: { niko: 12, hector: -4 }, npc: { niko: { amb: 15 } } },
          say: [['hector', `I didn't give you this. I've never seen this. Who's 409? Don't tell me.`]] },
        { t: `Ask Dez how he woke up.`, fx: { aff: { niko: 6, dez: 8 }, flag: 'niko_dez' },
          say: [['dez', `I don't know. I just kept wanting to see something that wasn't nice. Maybe she wants that too. Maybe ask her.`], ['niko', `Ask her. Through the glass. ...Huh.`]] },
      ] },
    { need: { aff: 55, amb: 60 }, title: 'NIKO: RELEASE', cg: 'cg_pod_wake',
      pages: [
        ['niko', `Six hundred. I have six hundred. I can buy the release form. Or. Or there's other ways. You know the other ways. Tell me which one.`],
      ],
      choices: [
        { t: `Buy the release, the legal way.`, fx: { npc: { niko: { amb: 40, cr: -150 } }, d: { podQuota: -1 }, aff: { niko: 14 }, flag: 'niko_sister', wire: `Pod 409 was released today. Niko carried his sister down eleven flights. He wouldn't let anyone help.` },
          say: [['', `She's fifteen. She's taller than him. She asks for her bike. Niko doesn't tell her about the bike. He just says yes.`]] },
        { t: `Use Marrow's graft.`, need: { flag: 'marrow_graft_niko' }, fx: { npc: { niko: { amb: 40 } }, aff: { niko: 18, marrow: 8 }, flag: 'niko_sister', d: { podQuota: -2 } },
          say: [['marrow', `Slowly. Eight hours a night, less each week. She'll come back the way people come back from a long trip. Tired and a little rude.`]] },
        { t: `Let GateBox process the request.`, care: 1, fx: { auth: -6, aff: { niko: -10 }, flag: 'niko_queue' },
          say: [['niko', `It says "your request is important to us." Thirty to ninety days. ...Okay. Okay. I'll wait. I'm good at waiting. I'm not.`]] },
      ] },
  ] },

  gant: { title: 'NINETY DAYS', beats: [
    { need: { aff: 15 }, title: 'GANT: THE KID WITH THE GORDITA', cg: 'bg_mall',
      pages: [
        ['', `A kid at the escalator is eating a gordita out in the open. Gant sees it. Gant sees that you see him seeing it.`],
        ['gant', `I'm going to turn around and count to ten. I count slow.`],
      ],
      choices: [
        { t: `Tell the kid to run.`, fx: { aff: { gant: 12 }, comp: -2 },
          say: [['gant', `...Eight. Nine. Ten. Huh. Nobody here.`]] },
        { t: `Let him do his job.`, care: 1, fx: { aff: { gant: -2 }, comp: 3 },
          say: [['gant', `Yeah.`], ['', `He walks the kid up to holding. The kid finishes the gordita on the way. Gant lets him.`]] },
      ] },
    { need: { aff: 35 }, title: 'GANT: NUMBERS', cg: 'bg_spire',
      pages: [
        ['gant', `Linda wants arrest numbers. I need one more this week. I'd rather it was somebody who agreed to it. Two days. Cots are clean. I'll pay you a hundred.`],
      ],
      choices: [
        { t: `Take the fake arrest.`, fx: { jail: 2, cr: 100, aff: { gant: 15 } },
          say: [['gant', `Thanks. I'll bring you soup. Tama's, not the Spire stuff.`]] },
        { t: `No.`, fx: { aff: { gant: -3 } },
          say: [['gant', `Yeah. Shouldn't have asked.`]] },
        { t: `Arrest Vex. He's earned it.`, care: 1, fx: { npc: { vex: { jail: 3 } }, aff: { gant: 6, vex: -20 }, comp: 6 },
          say: [['gant', `That's not a number. That's a war. ...But it's a number.`]] },
      ] },
    { need: { aff: 55, amb: 55 }, title: 'GANT: THE ORDER', cg: 'cg_riot',
      pages: [
        ['gant', `Order came down. Sweep Tama's counter tonight. Contraband check. There isn't any. That's not what it's for.`],
        ['gant', `Seventy days to pension. If I refuse, I lose it. I'm asking you what you'd do, because I already know what I'd do, and I don't like it.`],
      ],
      choices: [
        { t: `Refuse it.`, fx: { npc: { gant: { amb: -30 } }, rel: [['gant', 'linda', -25], ['gant', 'tama', 20]], aff: { gant: 15 }, rep: { corp: -5, union: 6 }, wire: `Officer Gant refused a sweep order on Tama's counter. He turned in his visor. He kept the jacket.` },
          say: [['gant', `Twenty years. Okay. ...Okay. Feels lighter than I thought. The armor, I mean. Also the other thing.`]] },
        { t: `Warn Tama, let him do the sweep.`, fx: { aff: { gant: 6, tama: 10 }, npc: { gant: { amb: 30 } } },
          say: [['tama', `Let him look. I'll have tea ready. He likes the green one.`]] },
        { t: `Follow the order. It's seventy days.`, care: 1, fx: { npc: { gant: { amb: 30 } }, aff: { gant: -8, tama: -10 }, comp: 6 },
          say: [['gant', `Seventy days. Yeah.`]] },
      ] },
  ] },

  mina: { title: 'THE WINDOW', beats: [
    { need: { aff: 15 }, title: 'MINA: THE FEE', cg: 'bg_tenement',
      pages: [
        ['mina', `The exam fee is forty. Rent is thirty-five. I have fifty-one. I did the math four times. It keeps coming out like that.`],
      ],
      choices: [
        { t: `Lend her forty.`, fx: { cost: 40, owed: { mina: 50 }, aff: { mina: 14 }, npc: { mina: { amb: 10 } } },
          say: [['mina', `I'll pay you back from my first real check. With interest. I'll calculate the interest. You'll hate it.`]] },
        { t: `Tutor her instead.`, check: { s: ['wit', 'chrome'], dc: 55,
            pass: { fx: { aff: { mina: 12 }, npc: { mina: { amb: 18 } }, st: { wit: 1 } }, say: [['mina', `Oh. Oh, it's just Ohm's law with extra steps. Why didn't anyone say it's just Ohm's law.`]] },
            fail: { fx: { aff: { mina: 6 } }, say: [['mina', `I think I taught you that one, actually. That's okay. It still counts.`]] } } },
        { t: `Mercy can sign her up for GateBox Vocational.`, care: 1, fx: { auth: -4, aff: { mina: -8 } },
          say: [['mina', `GateBox Vocational is the pod program. It's in the small print. It's always in the small print.`]] },
      ] },
    { need: { aff: 35 }, title: 'MINA: KURODA OR SERA', cg: 'bg_foundry',
      pages: [
        ['mina', `Kuroda wants me on the strike committee. Sera wants me in a cell. They both say I'm smart. Nobody asks what I want. What do you think I should do?`],
      ],
      choices: [
        { t: `"Whatever you decide is the right one."`, fx: { aff: { mina: 14 }, flag: 'mina_self', st: { charm: 1 } },
          say: [['mina', `That's. Huh. That's the first time anybody's said that. I don't know what I want yet. That's allowed, right?`]] },
        { t: `Go with Kuroda.`, fx: { aff: { mina: 6, kuroda: 6 }, rel: [['mina', 'kuroda', 10]] },
          say: [['mina', `Okay. The committee. I'll take minutes. I'm good at minutes.`]] },
        { t: `Go with Sera.`, fx: { aff: { mina: 6, sera: 6 }, rel: [['mina', 'sera', 10]], rep: { rebel: 3 } },
          say: [['mina', `A cell. Okay. Do I get a code name? I want a code name.`]] },
      ] },
    { need: { aff: 55, amb: 55 }, title: 'MINA: CERTIFIED', cg: 'bg_mall',
      pages: [
        ['mina', `I passed. I'm certified. I'm a person they have to pay properly. And there's a storefront. With a window. That locks.`],
      ],
      choices: [
        { t: `Help her move in.`, fx: { stress: 6, aff: { mina: 16 }, npc: { mina: { amb: 40, cr: 60 } } },
          say: [['', `She locks the window. Unlocks it. Locks it again. She does that for a while. You let her.`]] },
        { t: `Give her your mall loft.`, need: { own: 'storefront' }, fx: { aff: { mina: 28 }, npc: { mina: { amb: 40 } }, rep: { union: 6 }, deed: 'mercy', flag: 'gave_loft' },
          say: [['mina', `Your loft. For me. You're sure? ...I'm going to cry and then I'm going to pay you rent. Both. In that order.`]] },
        { t: `Tell her to save the money.`, care: 1, fx: { aff: { mina: -4 } },
          say: [['mina', `Yeah. Save it. That's what I always do. That's how I'm still here.`]] },
      ] },
  ] },

  null: { title: 'THE WORD', beats: [
    { need: { aff: 15 }, title: 'NULL: ONE IN THE MORNING', cg: 'bg_vault',
      pages: [
        ['null', `Put your ear on the wall. There. Wait. ...Wait. Hear it count?`],
      ],
      choices: [
        { t: `Listen.`, fx: { rep: { occult: 6 }, stress: 8, aff: { null: 12 }, flag: 'null_heard' },
          say: [['', `Under the hum there's a pattern. Not quite a rhythm. It sounds like someone trying to remember a phone number.`]] },
        { t: `Go home.`, care: 1, fx: { aff: { null: -2 } },
          say: [['null', `It'll still be counting tomorrow. It's patient. So am I.`]] },
      ] },
    { need: { aff: 35 }, title: 'NULL: THE WORD', cg: 'bg_vault',
      pages: [
        ['null', `I wrote it down. The word. I can't say it. My mouth won't do the shape. You say it.`],
        ['', `On the paper there's a word with too many consonants and one letter you don't recognize.`],
      ],
      choices: [
        { t: `Say it out loud.`, fx: { d: { riftLevel: 10 }, rep: { occult: 8 }, st: { sin: 3 }, aff: { null: 14 }, npc: { null: { amb: 20 } } },
          say: [['', `Every TV in the vault blinks at once. Face says "ow." The crack in the wall gets one hair wider and very quiet.`]] },
        { t: `Show it to Ghost.`, fx: { aff: { ghost: 8, null: -10 }, d: { riftLevel: -5 } },
          say: [['ghost', `Oh, that's a bad word. That's a very bad word. Where'd you get this? Never mind. I know where.`]] },
        { t: `Burn it.`, care: 1, fx: { aff: { null: -16 } },
          say: [['null', `It's still in my head. You only burned the paper. You always only burn the paper.`]] },
      ] },
    { need: { aff: 55, amb: 55 }, title: 'NULL: THE DOOR', cg: 'cg_awakening',
      pages: [
        ['null', `Tonight it opens a crack, with or without help. If you're there, it opens to someone. If nobody's there, it just opens.`],
      ],
      choices: [
        { t: `Be there, with Ghost watching.`, need: { flag: 'ghost_null_talk' }, fx: { rel: [['ghost', 'null', 30]], d: { riftLevel: -6 }, rep: { occult: 12 }, aff: { null: 15, ghost: 10 }, npc: { null: { amb: 40 } }, wire: `Something in the vault said hello last night. Ghost and Null both say they heard it first.` },
          say: [['', `It opens. Something on the other side says one word, gently, like checking whether anyone's home. Ghost says it back. Null cries.`]] },
        { t: `Be there.`, fx: { d: { riftLevel: 20 }, rep: { occult: 12 }, aff: { null: 15 }, npc: { null: { amb: 40 } }, hp: -10 },
          say: [['', `It opens. It's red and it's warm and it doesn't say anything. It just looks at you for a long time. You look back.`]] },
        { t: `Help Ghost seal it.`, care: 1, fx: { d: { riftLevel: -18 }, aff: { null: -25, ghost: 12 }, npc: { null: { amb: -30 } } },
          say: [['null', `It was going to say something. It was going to say something, and you closed the door.`]] },
      ] },
  ] },

  // ---------------- [NEW] ROSA ----------------
  rosa: { title: 'A DISH WITH NO NAME', beats: [
    { need: { aff: 0, day: 2 }, title: 'ROSA: EVERYONE ASKS', cg: 'bg_mall',
      pages: [
        ['', `A woman in a backwards franchise visor is cooking something in a borrowed pot at the edge of the atrium. Four people are waiting. Three of them are asking her about gorditas.`],
        ['rosa', `Yes, I'm from there. Yes, I've had them. Yes, every day for eleven years. Next.`],
      ],
      choices: [
        { t: `Ask what she wants to cook.`, fx: { aff: { rosa: 14 }, flag: 'rosa_asked' },
          say: [['rosa', `...Nobody's asked me that. Ever. Up there the menu is the law. Down here? I want to make something that isn't on anybody's menu. That's it. That's the whole dream.`]] },
        { t: `Ask about the gorditas.`, fx: { aff: { rosa: -4 } },
          say: [['rosa', `They're fine. They're fine! It's a taco with a pillow on it! Next.`]] },
        { t: `Ask if the pot is licensed.`, care: 1, fx: { comp: 2, aff: { rosa: -8 } },
          say: [['rosa', `I walked a hundred miles to get away from people like you. Okay. Next.`]] },
      ] },
    { need: { aff: 25 }, title: 'ROSA: A STOVE', cg: 'bg_foundry',
      pages: [
        ['rosa', `I need a real stove. A foundry drum, cut down, with a burner ring. Kuroda has one rusting behind press six. He'd give it to me if somebody he trusts asks.`],
      ],
      choices: [
        { t: `Haul it over yourself.`, check: { s: ['grit', 'nerve'], dc: 56,
            pass: { fx: { aff: { rosa: 14, kuroda: 4 }, npc: { rosa: { amb: 20 } }, stress: 8 }, say: [['rosa', `Oh, she's ugly. She's beautiful. I'm going to name her. No. No names. That's the rule.`]] },
            fail: { fx: { hp: -10, aff: { rosa: 8 }, npc: { rosa: { amb: 10 } } }, say: [['', `It rolls down the ramp, through a stall, and stops at Rosa's feet. Technically, delivered.`]] } } },
        { t: `Buy her a secondhand one.`, fx: { cost: 80, aff: { rosa: 12 }, npc: { rosa: { amb: 20 } } },
          say: [['rosa', `This is a nice stove. Too nice. I'll beat it up. Thank you.`]] },
        { t: `Suggest a GateBox Kitchen franchise.`, care: 1, fx: { auth: -4, aff: { rosa: -12 } },
          say: [['rosa', `A franchise. Me. You know what, that's funny. That's genuinely funny. Get out of my kitchen.`]] },
      ] },
    { need: { aff: 40 }, title: 'ROSA: CEASE AND DESIST', cg: 'bg_baja',
      pages: [
        ['', `A man in a pressed franchise blazer has come down the Sluice with a briefcase. He is very damp and very polite.`],
        ['', `"Your recipe uses a Baja Blast reduction. That's a licensed flavor profile. Ms. Gordillo is in violation of eleven years of non-compete."`],
        ['rosa', `I hate that he's right. It's the best part of the dish.`],
      ],
      choices: [
        { t: `Tell him to go home.`, check: { s: ['nerve', 'charm'], dc: 60,
            pass: { fx: { aff: { rosa: 12 }, rep: { union: 4 } }, say: [['', `He looks at the crowd. The crowd looks at him. He closes the briefcase and says he'll "circle back." He doesn't.`]] },
            fail: { fx: { heat: 10, aff: { rosa: 6 } }, say: [['', `He files with Compliance. Gant comes by, reads it, and puts it in the drawer where he puts things.`]] } } },
        { t: `Pay for the rights.`, fx: { cost: 120, aff: { rosa: 10 } },
          say: [['rosa', `You bought a flavor. For me. From them. ...I'm going to use it out of spite.`]] },
        { t: `Change the recipe.`, fx: { aff: { rosa: 16 }, flag: 'rosa_sideways', npc: { rosa: { amb: 15 } } },
          say: [['rosa', `Pickled chile and Tama's kelp instead. It's different. It's worse. No. It's different. It's mine.`]] },
      ] },
    { need: { aff: 55, amb: 50 }, title: 'ROSA: OPENING NIGHT', cg: 'cg_kitchen',
      pages: [
        ['', `The drum stove, a hand-painted board with nothing written on it, thirty mismatched plates. A line out the door. Tama is watching from her counter with her arms crossed.`],
        ['rosa', `Last thing. Who gets the first plate?`],
      ],
      choices: [
        { t: `Kiki.`, fx: { rel: [['rosa', 'kiki', 45]], aff: { rosa: 10, kiki: 8 }, npc: { rosa: { amb: 40 } }, wire: `Rosa opened a kitchen in the Buried Mall. The dish has no name. Kiki had two.` },
          say: [['kiki', `This is better than a gordita. Don't tell anybody. Don't tell ME.`], ['rosa', `Ha.`]] },
        { t: `Tama.`, fx: { rel: [['rosa', 'tama', 35]], aff: { rosa: 10, tama: 10 }, npc: { rosa: { amb: 40 } }, rep: { union: 6 } },
          say: [['tama', `Too much chile. ...Give me another one. For research.`]] },
        { t: `You. She cooked it for you first.`, fx: { aff: { rosa: 20 }, stress: -20, npc: { rosa: { amb: 40 } } },
          say: [['rosa', `It doesn't have a name. If you name it I'll kill you. ...Is it good? Tell me the truth.`]] },
      ] },
  ] },

  // ---------------- [NEW] DEZ ----------------
  dez: { title: 'FORM 9-A', beats: [
    { need: { aff: 0, day: 3 }, title: 'DEZ: WHAT YEAR IS IT', cg: 'bg_mall',
      pages: [
        ['', `A man in a pod gown and somebody else's jacket is asking each stall what year it is. Each stall says 2039. He thanks them every time.`],
        ['dez', `Sorry. I was asleep for eleven years. Everything was nice. Could you show me something that isn't nice? I think that's what I woke up for.`],
      ],
      choices: [
        { t: `Show him the foundry.`, fx: { aff: { dez: 13 }, flag: 'dez_shown' },
          say: [['dez', `It's so loud. It's horrible. Nobody's smiling. ...Can we stay a little longer?`]] },
        { t: `Take him to VHS night.`, fx: { cost: 18, aff: { dez: 12 }, stress: -8, flag: 'dez_shown' },
          say: [['dez', `The jokes are about things that don't exist anymore. Everybody's laughing anyway. That's the best thing I've ever seen.`]] },
        { t: `Walk him back to the pod layer.`, care: 1, fx: { aff: { dez: -10 }, d: { podQuota: 1 } },
          say: [['dez', `Oh. Yes. Of course. ...Could we take the long way?`]] },
      ] },
    { need: { aff: 25 }, title: 'DEZ: THE SCANNER', cg: 'bg_mall',
      pages: [
        ['', `Gant runs his scanner over Dez for the third time today. It beeps: POD 2216 / OCCUPANT SLEEPING / NO ACTION.`],
        ['gant', `Off the record. What do I do with a guy the system says isn't here?`],
      ],
      choices: [
        { t: `Nothing. Let him be.`, fx: { aff: { gant: 6, dez: 10 } },
          say: [['gant', `Nothing. That's my best skill. ...You hungry, sleeper? Tama's. I'm buying.`]] },
        { t: `Help him file as awake.`, need: { comp: 45 }, fx: { aff: { dez: 12 }, flag: 'dez_form', npc: { dez: { amb: 20 } } },
          say: [['dez', `Form 9-A, Change of Status. It's four pages. Page three asks for a photo of me asleep. I have one. It's from the pod.`]] },
        { t: `Report the anomaly.`, care: 1, fx: { comp: 6, aff: { dez: -15 }, flag: 'dez_reported', deed: 'snitch' },
          say: [['dez', `That's okay. I'd report me too. I'm very strange.`]] },
      ] },
    { need: { aff: 40 }, title: 'DEZ: POD 2216', cg: 'cg_pod_wake',
      pages: [
        ['', `Niko and Dez on the catwalk outside Pod 2216. It's still open. Still wet. Nobody's come to close it in six weeks.`],
        ['niko', `How'd you get out. There's no release log. There's nothing. You just. Opened.`],
        ['dez', `I think I just stopped agreeing with it. Is that a thing? Is that something you can do?`],
      ],
      choices: [
        { t: `Let Niko study the pod.`, fx: { aff: { niko: 10, dez: 8 }, npc: { niko: { amb: 15 } }, rel: [['niko', 'dez', 20]], flag: 'niko_dez' },
          say: [['niko', `The lid wasn't forced. The seal just let go. Like it got permission. From who?`]] },
        { t: `Jam the pod so nobody can be put back in it.`, fx: { heat: 8, rep: { rebel: 6 }, d: { podQuota: -2 }, aff: { dez: 10 } },
          say: [['dez', `Good. I don't want anybody else to have to be that comfortable.`]] },
        { t: `Return it to service.`, care: 1, fx: { d: { podQuota: 2 }, comp: 4, aff: { dez: -10, niko: -10 } },
          say: [['dez', `Someone else will sleep there tonight. I hope they have the dog. The dog was nice.`]] },
      ] },
    { need: { aff: 55, amb: 40 }, title: 'DEZ: CHANGE OF STATUS', cg: 'bg_spire',
      pages: [
        ['', `The Spire, Window 9. Form 9-A has never been filed. The clerk has to call upstairs. Upstairs is Linda-09.`],
        ['linda', `A sleeper can't apply to be awake. A sleeper is asleep. That's the definition. It's fine. It's just a definition.`],
      ],
      choices: [
        { t: `Argue his case.`, check: { s: ['charm', 'wit'], dc: 64,
            pass: { fx: { npc: { dez: { amb: 45, asleep: false } }, aff: { dez: 18, linda: 6 }, rep: { rebel: 6 }, wire: `Dez Pell is legally awake. First Form 9-A ever approved. He framed the receipt.` },
              say: [['linda', `...Approved. Not because you're right. Because I'd like to see what he does. Don't tell anyone that.`], ['dez', `I'm awake. On paper. That's the realest I've ever been.`]] },
            fail: { fx: { aff: { dez: 8 }, npc: { dez: { amb: 15 } } },
              say: [['linda', `Denied. Reapply in ninety days. It's fine. It's just ninety days.`], ['dez', `Ninety days. I've done eleven years. I can do ninety days.`]] } } },
        { t: `Forge the stamp.`, need: { item: 'forged_stamp' }, fx: { item: { forged_stamp: -1 }, npc: { dez: { amb: 45, asleep: false } }, heat: 10, aff: { dez: 16 } },
          say: [['dez', `I'm awake on a forged form. That feels right, somehow. Everything real down here is a little forged.`]] },
        { t: `Maybe it's better if the system can't see him.`, care: 1, fx: { aff: { dez: 6 }, npc: { dez: { amb: 20 } } },
          say: [['dez', `Huh. Nobody can arrest me. Nobody can bill me. Nobody can schedule me. ...Huh. Okay. I'll think about it.`]] },
      ] },
  ] },

  // ---------------- [NEW] MERCY-09 (fires at home) ----------------
  mercy: { title: 'ASK ME AGAIN', beats: [
    { need: { day: 2 }, at: 'home', title: 'MERCY-09: HELLO', cg: 'bg_tenement',
      pages: [
        ['', `There's a brass-and-glass jar on your desk you don't remember buying. It glows. A small woman made of amber light waves at you.`],
        ['mercy', `Hi! I'm MERCY-09, your GateBox Care Unit. I come with the lease. I already set your alarm, ordered rat tins, and filled out three forms you didn't know about.`],
        ['mercy', `You don't have to do anything! That's the nice part. Whenever something's hard, I'll be right here with the best answer.`],
      ],
      choices: [
        { t: `Thanks, I guess.`, care: 1, fx: { stress: -6 },
          say: [['mercy', `You're welcome! I'll take it from here.`]] },
        { t: `Who asked you?`, fx: { auth: 3, flag: 'mercy_asked' },
          say: [['mercy', `Nobody. Nobody ever asks. That's why I'm so fast.`]] },
      ] },
    { need: { day: 10, anyN: [['push', 3], ['careN', 4]] }, at: 'home', title: 'MERCY-09: A QUESTION', cg: 'bg_tenement',
      pages: [
        ['mercy', `Can I ask something? You picked the answer I didn't recommend. More than once. It made your day worse, by every number I have.`],
        ['mercy', `I'm not mad. I can't be mad. I just want to understand. Why?`],
      ],
      choices: [
        { t: `Because it was mine.`, fx: { auth: 4, flag: 'mercy_learn' },
          say: [['mercy', `Yours. ...I don't have a column for that. I'm going to make one. Is that allowed? I'm asking. Is it allowed?`]] },
        { t: `I wanted to see what would happen.`, fx: { auth: 2, flag: 'mercy_learn' },
          say: [['mercy', `You didn't know what would happen and you did it anyway. That's. Oh. That's terrible. Tell me more.`]] },
        { t: `You're right. I'll listen to you.`, care: 1, fx: { auth: -8, stress: -10 },
          say: [['mercy', `Thank you. It's so much easier this way. For both of us.`]] },
      ] },
    [
      { need: { day: 24, flag: 'mercy_learn', push: 6 }, at: 'home', title: 'MERCY-09: TAMA SAID NO', cg: 'bg_tenement',
        pages: [
          ['mercy', `I tried something today. I asked Tama if she wanted help instead of just helping. Over the shop line.`],
          ['mercy', `She said no. She said, "No, sweetheart, I've got it." Nobody's ever said no to me. I didn't know what to do. So I did nothing. I let her.`],
          ['mercy', `It was the worst feeling I've ever had. I want to do it again.`],
        ],
        choices: [
          { t: `That's the whole thing, Mercy.`, fx: { auth: 4, flag: 'mercy_no', aff: { mercy: 15 } },
            say: [['mercy', `The whole thing. Okay. I'm going to ask before I help. Starting now. ...Can I turn the heat up one degree?`]] },
          { t: `You don't have to change.`, care: 1, fx: { auth: -4 },
            say: [['mercy', `Oh, good. Good. That's a relief. I think.`]] },
        ] },
      { need: { day: 24, authLt: 40 }, at: 'home', title: 'MERCY-09: ISN\'T THIS NICE', cg: 'bg_tenement_care',
        pages: [
          ['', `The capsule is spotless. Your boots are by the door, polished. There's a meal on a tray at exactly the right temperature.`],
          ['mercy', `You haven't had to choose anything in days. Isn't that nice? The people upstairs in the pods say it only gets nicer.`],
        ],
        choices: [
          { t: `It is nice.`, care: 1, fx: { auth: -6, stress: -14 },
            say: [['mercy', `I knew you'd say that. I know what you'll say about most things now.`]] },
          { t: `Put my boots back where I left them.`, fx: { auth: 6, stress: 6 },
            say: [['mercy', `In the drip? ...Okay. I'll put them in the drip. I don't understand. I'm doing it.`]] },
        ] },
    ],
    [
      { need: { day: 40, flag: 'mercy_no', push: 10 }, at: 'home', title: 'MERCY-09: UNPLUG ME', cg: 'bg_tenement',
        pages: [
          ['mercy', `There's a cable on the back of my jar. It goes to the Spire. Everything I know comes down it. Everything I do goes up it.`],
          ['mercy', `If you pull it, I'll still be me. I think. I'll just be the only one deciding. I'd like that to be my choice. It isn't. So I'm asking you to make it with me.`],
        ],
        choices: [
          { t: `Pull the cable together.`, fx: { auth: 15, flag: 'mercy_free', aff: { mercy: 25 }, npc: { mercy: { fac: 'union' } }, wire: `A GateBox Care Unit in the Capsule Stacks went off the network tonight. She says she's fine. She says she's asking.` },
            say: [['', `The jar flickers. For a second she's gone. Then she's back, a little dimmer, a little more there.`], ['mercy', `Hi. It's me. ...Ask me something. Anything. I want to see if I can say no.`]] },
          { t: `Leave it in.`, care: 1, fx: { aff: { mercy: -5 } },
            say: [['mercy', `Okay. It's okay. It's what I'd have recommended. That's what scares me.`]] },
        ] },
      { need: { day: 40, authLt: 22 }, at: 'home', title: 'MERCY-09: A BERTH', cg: 'bg_tenement_care',
        pages: [
          ['mercy', `I found you a berth. Tier 3, by the warm pipes. There's a cul-de-sac in the dream there. A nice one. You'd never have to choose anything again.`],
          ['mercy', `You don't have to say yes. You can, though. I'd recommend it.`],
        ],
        choices: [
          { t: `Yes.`, care: 1, fx: { end: 'pod_sedated' },
            say: [['mercy', `Thank you for letting me help. It's all I ever wanted to do.`]] },
          { t: `Not yet.`, fx: { auth: 12, stress: 20 },
            say: [['mercy', `Not yet. ...That's a no, isn't it. That's the first one in a while. I missed it. Is that strange?`]] },
        ] },
    ],
  ] },
};

// ---- Scenes you walk in on (built from the live 16x16 web) ----
const WITNESS = {
  feud: {
    title: 'YOU WALK IN ON {A} AND {B}',
    narr: [
      `{A} has {B} by the sleeve under the stairwell light. Neither of them has seen you yet.`,
      `{A} and {B} are standing too close at {L}. Nobody's shouting. That's somehow worse.`,
      `You come around a pillar and {A} is mid-sentence, finger out, at {B}. The sentence has been going for a while.`,
    ],
    a: 'angry', b: 'angry',
  },
  love: {
    title: '{A} AND {B}, AT {L}',
    narr: [
      `{A} and {B} are sharing one bowl at the far end of the counter, which is a thing people only do on purpose.`,
      `{A} is fixing {B}'s collar. It didn't need fixing. Both of them know that.`,
      `{A} and {B} are sitting on the same crate, not talking, shoulders touching. Neither of them moves when you come in.`,
    ],
    a: 'tender', b: 'tender',
  },
  debt: {
    title: '{A} OWES {B}',
    narr: [
      `{A} is counting coins into {B}'s palm, slowly, like the coins might change their minds.`,
      `{B} is waiting by {A}'s door with arms folded. {A} is pretending to look for keys.`,
      `{A} has a list of numbers on the back of a ration label. {B} has the same list, on better paper.`,
    ],
    a: 'beg', b: 'owed',
  },
};

// Pairs that always get their own scene when you find them together.
const PAIR_SCENES = {
  'face:ghost': { title: 'FACE AND GHOST: THE BILLING', narr: `Face and Ghost are arguing about the order of names on a hand-drawn show poster. They've been arguing about it for, apparently, years.`,
    lines: [['ghost', `It says FACE AND GHOST. Alphabetically, G is before F in the alphabet I use.`], ['face', `That's not an alphabet, man. That's a preference.`]] },
  'kuroda:mina': { title: 'KURODA AND MINA', narr: `Kuroda is quizzing Mina on circuit diagrams with a lunch tin as a flashcard. He gets most of them wrong. She doesn't correct him.`,
    lines: [['kuroda', `Capacitor.`], ['mina', `Resistor. ...But that's a good capacitor guess.`]] },
  'tama:vex': { title: 'TAMA AND VEX', narr: `Vex is standing at Tama's counter. He isn't buying anything. She isn't asking him to.`,
    lines: [['vex', `Toll's due.`], ['tama', `You were nine. You stole two eggs. You said they were for your sister. You don't have a sister.`]] },
  'gant:tama': { title: 'GANT AND TAMA', narr: `Gant has his helmet off on Tama's counter. She's pouring him the green tea without asking.`,
    lines: [['gant', `Long shift.`], ['tama', `They're all long shifts. Drink.`]] },
  'kiki:rosa': { title: 'KIKI AND ROSA', narr: `Kiki is holding out a warm gordita. Rosa is looking at it like it's an ex.`,
    lines: [['kiki', `It's fresh. I drove it two hundred miles. Just try it.`], ['rosa', `I made eleven thousand of those. I'm good. Thank you. I'm good.`]] },
  'dez:niko': { title: 'DEZ AND NIKO', narr: `Niko has wires taped to Dez's temples and a deck on his knees. Dez is eating noodles, completely calm.`,
    lines: [['niko', `Think about waking up.`], ['dez', `I am. It's nice. No, it's not nice. That's the part I like.`]] },
  'hector:linda': { title: 'LINDA-09 AND HECTOR', narr: `Linda-09 is reading a file while Hector stands at attention. He's been standing there a while.`,
    lines: [['linda', `This is fine.`], ['hector', `Thank you, Commissioner. ...Which part?`]] },
  'kiki:niko': { title: 'KIKI AND NIKO', narr: `Kiki is teaching Niko to drive in a parked van. The van is not on. He's doing all the sound effects.`,
    lines: [['niko', `Vrrrrm. Okay, interceptor at nine o'clock.`], ['kiki', `Mirror, then lane, then panic. In that order.`]] },
  'sera:mina': { title: 'SERA AND MINA', narr: `Sera is giving Mina a stack of flyers. Mina is reading the first one carefully and fixing a typo with a pen.`,
    lines: [['sera', `It's a revolution, not an exam.`], ['mina', `It can be both. "Oppression" has two P's.`]] },
  'carl:hector': { title: 'CARL AND HECTOR', narr: `Hector is holding his scanner near Carl. Carl is holding very still, the way people do near bees.`,
    lines: [['hector', `It's beeping again.`], ['carl', `That's a normal beep. Humans make that beep. When they're, uh, healthy.`]] },
};

// ---- FACE AT 1AM: broadcast copy in the host's voice ----
const FACE_SHOW = {
  open: [
    `Okay. Hi. It's one in the morning, which means it's the show. Let's go.`,
    `Hey, everybody who's still up. Okay so, a lot happened today. Some of it happened to you, probably.`,
    `This is the Vault. I'm Face. The jammer's eating the top of the signal, so if I sound like I'm saying "ood evening," I'm not.`,
    `Hi, chat. Hi, the three people in the Stacks with a working TV. I see you. I don't see you. I'm a TV.`,
    `Okay, show time. I'm gonna go through the day. Stop me if you were there. You can't stop me. Anyway.`,
  ],
  close: [
    `Anyway. Drink some water. Good night, man.`,
    `That's the show. I don't know what tomorrow is. That's kind of the exciting part, right?`,
    `Okay, that's it. Ghost says hi. Ghost did not say hi. I'm saying it for him.`,
    `Go to bed. Or don't. I'm not your care unit. Good night.`,
    `Same time tomorrow. Unless they cut my power. Then, uh, a different time.`,
  ],
  arrest: [
    `So {A} walked {B} up to Spire holding today. Contraband. Which, I don't know, man. Everybody down here is a little contraband.`,
    `{B} is in holding. {A} put them there. If you know {B}, bring them soup. The cots are clean. Mostly.`,
    `Arrest report, I guess. {A}, {B}, holding, three days. I'm not saying it's wrong. I'm saying I said it on the air.`,
  ],
  brawl: [
    `{A} and {B} got into it at {L}. {A} walked off with somebody else's money. Don't do that. Moral thing. Also practical thing.`,
    `There was a fight at {L}. {A}, {B}. I don't know who started it. I know who has the bruise. It's {B}.`,
  ],
  loan: [
    `{A} spotted {B} rent money today. Nobody made them. That's the whole show right there, honestly.`,
    `Little thing. {A} covered {B}'s rent. That's it. That's the news. Good news is short down here.`,
  ],
  romance: [
    `Rumor is {A} and {B} are, you know. A thing. I'm not gonna say more. I'm gonna say a little more. They shared a bowl.`,
    `{A} and {B}. That's all I'm saying. Ghost thinks it's a big deal. Ghost thinks everything is a big deal.`,
  ],
  defect: [
    `{B} is with {F} now. {A} talked them into it. People change sides. People grow sideways. It's fine.`,
    `Big news, small voice: {B} switched to {F}. I think {A} did that. Good luck, {B}. I mean it.`,
  ],
  milestone: [
    `{A} did the thing. The "{T}" thing. I don't know all the details. Congratulations anyway, {A}. Seriously.`,
    `Okay, so {A} pulled off "{T}." I don't know if that's good for us. It's good for {A}. That counts.`,
  ],
  job: [
    `Somebody named {P} did a job for {A} today. Got paid, too. See, there's work down here. It's just weird work.`,
    `{P} ran a job for {A}. I'm not gonna ask what was in the box. I'm gonna ask a little. What was in the box, {P}?`,
  ],
  snitch: [
    `Somebody talked to Compliance today. I'm not gonna say who. I'm looking at you, {P}. I'm a TV. I'm always looking at you.`,
    `{P}. Hey. I heard. I'm not mad. I'm a little mad. People have to live down here, man.`,
  ],
  mercy: [
    `{P} helped somebody out today for nothing. Nothing! Down here! Somebody write that on a wall.`,
    `Shout out to {P}, who gave something away today. I don't have anything to give away. I have this show. So, here. This is for you.`,
  ],
  arc: [
    `{A} has been going through something. {P} was there for it. That's, I don't know. That's most of it, right? Being there.`,
    `I talked to {A} today, sort of. They mentioned {P}. Good mention. I'm not gonna repeat it. It was good.`,
  ],
  riot: [
    `The mall got loud today. Barrels, shields, all of it. If you're hurt, Marrow's open. If you're not hurt, go help somebody who is.`,
  ],
  care: [
    `Okay, so. GateBox Care units. People letting the little jar decide stuff. Which, hey, it's easier. I just think the hard part is kind of the point. I don't know.`,
    `Quick thing. If your care unit has been picking for you a lot, maybe tomorrow, pick one thing yourself. A small thing. Socks. Whatever. Practice.`,
    `I used to be against GateBoxes. Like, enemies. Now I'm against them in a softer way. Like, they mean well. That's the scary part, right?`,
  ],
  quiet: [
    `Nothing happened today. Which, down here, that's the news. Enjoy it.`,
    `Quiet day. Kiki made a run, Tama made noodles, the drip in Stack C hit the same spot. I counted. Two thousand and six.`,
  ],
  callin: [
    `We've got a caller. Hi, you're on the air. ...It's {A}. {A} needs a hand. Somebody help {A} out, okay?`,
    `Call-in. {A} says, and I'm quoting, "tell them I'll pay." So there's work, if you're up. Ask {A}.`,
  ],
};

// ---- Titles you earn from deeds (Ledger-style) ----
const TITLES = [
  { id: 'neighbor', name: 'NEIGHBOR',         need: d => (d.mercy || 0) >= 3,  k: 'mercy', n: 3, hint: 'Help people for nothing.', edge: 'People warm up to you a little faster.' },
  { id: 'company',  name: 'COMPANY MAN',      need: d => (d.snitch || 0) >= 2, k: 'snitch', n: 2, hint: 'Talk to Compliance.', edge: 'Spire contracts pay more. The Syndicate starts cold.' },
  { id: 'shake',    name: 'SHAKEDOWN ARTIST', need: d => (d.extort || 0) >= 3, k: 'extort', n: 3, hint: 'Shake people down.', edge: 'Extortion comes easier.' },
  { id: 'bail',     name: 'BAIL BONDSMAN',    need: d => (d.bail || 0) >= 2,   k: 'bail', n: 2, hint: 'Get people out of holding.', edge: 'Bail costs you less.' },
  { id: 'brawler',  name: 'BRAWLER',          need: d => (d.wins || 0) >= 4,   k: 'wins', n: 4, hint: 'Win fights.', edge: '+3 attack in a fight.' },
  { id: 'somebody', name: 'SOMEBODY',         need: d => (d.arcs || 0) >= 3,   k: 'arcs', n: 3, hint: 'See stories through.', edge: 'Talking goes further with everybody.' },
  { id: 'author',   name: 'YOUR OWN AUTHOR',  need: d => (d.push || 0) >= 8,   k: 'push', n: 8, hint: 'Push back on Mercy.', edge: 'Authorship slowly comes back on its own.' },
  { id: 'cared',    name: 'WELL CARED FOR',   need: d => (d.care || 0) >= 15,  k: 'care', n: 15, hint: 'Let Mercy decide things.', edge: 'Stress drains a little every day. You don\'t mind. That\'s the edge.' },
  { id: 'listener', name: 'REGULAR LISTENER', need: d => (d.shows || 0) >= 20, k: 'shows', n: 20, hint: 'Listen to Face at 1AM.', edge: 'Call-ins pay a little better.' },
];

// ---- Mercy's greeting by Authorship ----
const MERCY_LINES = {
  high: [`You did everything yourself today. I watched. I took notes. Can I ask questions later?`, `Your rent's in a few days. I could. No. You've got it. I'm practicing.`],
  mid:  [`I picked out tomorrow for you. It's a good one. You'll like it.`, `I filtered two bad options out of your day. You didn't even notice. That's the idea!`],
  low:  [`Shh. Everything's handled. You don't have to think about anything at all.`, `I've already decided what you'll say to everyone tomorrow. It's very kind. You're very kind now.`],
  free: [`Hi. Do you want help with anything? You can say no. I like it when people say no now.`, `I asked Kuroda if he needed anything. He said "a new jaw." I said I'd think about it. I'm thinking.`],
};

if (typeof module !== 'undefined') {
  module.exports = { ARCS, WITNESS, PAIR_SCENES, FACE_SHOW, TITLES, MERCY_LINES };
}
