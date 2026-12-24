'use strict';
// ================= GATEBOX 2 — PHASE 5: EVERYBODY LIVES HERE =================
// Finish somebody's story and you can live their life: their home, their wallet, their people,
// their ambition, and one thing only they do (the role command, once a day, at their place).

// A step each choice moves you toward the ambition (scaled x0.6 in fx): bold ~9, steady ~6, the careful one ~1-3.
const LIVES = {
  kiki: { cmd: 'RUN CONVOY', at: 'baja',
    intro: `You're Kiki. The van is yours, the road is mostly yours, and the Sluice smells like your cargo. One night a week the interstate is open. You'd like it open every night, for everybody, not just the lucky ones.`,
    jobs: [
      { title: 'THE CHECKPOINT MOVED', pages: [['', `Compliance moved the checkpoint two miles up the ramp. Same guys, new folding table. You have nine crates of warm food and one way out.`]],
        choices: [
          { t: 'Take the drainage cut.', check: { s: ['nerve'], dc: 48, pass: { fx: { amb: 9, cr: 60, heat: 4 }, say: [['', `Mud to the axles. You make it. The crates don't even tip.`]] }, fail: { fx: { amb: 2, hp: -8, heat: 8 }, say: [['', `You get stuck. You get out. It takes all night and most of your patience.`]] } } },
          { t: 'Pay the table.', fx: { cost: 40, amb: 5 }, say: [['', `You pay. You make a note of who took it. You always make a note.`]] },
          { t: 'Wait for shift change.', care: 1, fx: { amb: 3, stress: 4 }, say: [['', `Four hours. The food stays warm because you sit on it.`]] } ] },
      { title: 'A SECOND DRIVER', pages: [['', `A kid at the Sluice wants to learn the road. Cousin's truck, no fear at all, which is the wrong amount of fear.`]],
        choices: [
          { t: 'Teach them the route.', fx: { amb: 8, stress: 4, rep: { crime: 3 } }, say: [['', `You draw it on a napkin. Then you draw where the cops sleep. Two vans on the road is a convoy. That's the whole idea.`]] },
          { t: 'Hire them for one run.', fx: { cost: 30, amb: 6, cr: 50 }, say: [['', `They come back with every crate and a story about a coyote. You pay them double. Don't tell anybody.`]] },
          { t: 'Tell them it\'s not worth it.', care: 1, fx: { amb: 2, stress: -4 }, say: [['', `The kid nods. The kid will be back. You were the same.`]] } ] },
      { title: 'FREE SEATS', pages: [['', `The van has room tonight. Three people at the Sluice want to see City Two and can't pay for a seat.`]],
        choices: [
          { t: 'Take them for free.', fx: { amb: 9, stress: 4, deed: 'mercy' }, say: [['', `Nobody talks the first hour. Then everybody talks. Somebody cries at the first billboard.`]] },
          { t: 'Take them for half.', fx: { amb: 5, cr: 30 }, say: [['', `Half is still a seat. They sleep the whole way, which is the best review a van can get.`]] },
          { t: 'Crates only tonight.', care: 1, fx: { amb: 3, cr: 60 }, say: [['', `Cargo doesn't ask questions. Cargo also doesn't sing.`]] } ] },
    ],
    end: { title: 'THE ROAD IS OPEN', epilogue: `By spring there are four vans and a schedule taped inside the Sluice gate. Every night, not just the lucky ones. Compliance tried a toll, then a checkpoint, then a strongly worded sign. Kiki still drives the Tuesday run herself, because the Tuesday run is hers. The seat is still sixty. Friends still ride free. Most people turn out to be friends.` } },

  ghost: { cmd: 'CHALK', at: 'vault',
    intro: `You're Ghost. Automaton, mathematician, and the only one in the Vault who can see the whole crack at once. The chalk holds it. The chalk always holds it. Nobody ever says thank you to chalk.`,
    jobs: [
      { title: 'THE NUMBERS DRIFTED', pages: [['', `Overnight the crack moved a quarter inch to the left. Every chalk line is now a quarter inch wrong. The whole proof leans.`]],
        choices: [
          { t: 'Redo the whole wall.', check: { s: ['wit'], dc: 50, pass: { fx: { amb: 9, stress: 6 }, say: [['', `Six hours, every line. When you step back it's right, and you're the only one who knows how right.`]] }, fail: { fx: { amb: 3, stress: 10 }, say: [['', `Two-thirds done when the crack moves again. Tomorrow, then.`]] } } },
          { t: 'Patch the worst part.', fx: { amb: 5 }, say: [['', `It's not elegant. It holds. Elegant can come later.`]] },
          { t: 'Leave it. It\'s holding.', care: 1, fx: { amb: 2, stress: -6 }, say: [['', `It's holding. That's what you tell yourself, and it's true, for now.`]] } ] },
      { title: 'AN AUDIENCE', pages: [['face', `Let me put you on air, man. Live. People like watching somebody who knows what they're doing. I don't know why. They just do.`]],
        choices: [
          { t: 'Do it on air.', fx: { amb: 8, aff: { face: 6 }, rep: { occult: 4 } }, say: [['', `You explain every line as you draw it. Forty people stay up to watch chalk. Somebody calls in to ask what a symbol means. You tell them.`]] },
          { t: 'Do it, but don\'t explain.', fx: { amb: 5, aff: { face: 3 } }, say: [['face', `Mysterious. Okay. That works too. Chat loves it, I think.`]] },
          { t: 'No cameras.', care: 1, fx: { amb: 2 }, say: [['', `Face says "totally fair" and then sulks in static for an hour.`]] } ] },
      { title: 'SOMEBODY ELSE\'S CHALK', pages: [['', `There's a new line on the wall you didn't draw. Wrong angle. Right idea. Somebody in the Vault has been trying.`]],
        choices: [
          { t: 'Find them and teach them.', fx: { amb: 9, stress: 4, deed: 'mercy' }, say: [['', `It's a kid from the Capsules with a stolen stub of chalk. You show the kid the angle. The kid gets it on the first try. You don't say anything for a while.`]] },
          { t: 'Fix it quietly.', fx: { amb: 4 }, say: [['', `You correct the angle and leave the rest. It was a good line, mostly.`]] },
          { t: 'Erase it.', care: 1, fx: { amb: 2 }, say: [['', `It comes off with one thumb. The idea doesn't.`]] } ] },
    ],
    end: { title: 'TOP BILLING', epilogue: `The crack in the Vault wall closed on a Thursday. It didn't glow or bang. It just stopped being a crack. Under it there's a small, slightly crooked sign, in chalk: GHOST DID THIS. Whoever's on shift redoes it every week. There's a shift now. Ghost made a schedule.` } },

  face: { cmd: 'BROADCAST', at: 'vault',
    intro: `You're Face. A backup of a mind, running on salvage in the Vault, with no mouth and a lot of screens. At one in the morning you talk to the whole Undercity. You'd like the Spire to hear it too.`,
    jobs: [
      { title: 'THE JAMMER', pages: [['', `The Spire jammer hums at the top of the band. You think you've found a gap in it. A hiss where the hum should be.`]],
        choices: [
          { t: 'Push the whole show through it.', check: { s: ['chrome'], dc: 50, pass: { fx: { amb: 10, heat: 6, rep: { rebel: 4 } }, say: [['', `For eleven seconds the elevators in the Upper Spire play you talking about the drip. Eleven seconds is a lot of seconds.`]] }, fail: { fx: { amb: 3, heat: 10 }, say: [['', `The gap closes. Somebody upstairs now knows where the gap was.`]] } } },
          { t: 'Test it with a song.', fx: { amb: 6 }, say: [['', `You send up a jingle you made up on the spot. It gets through. Somebody up there is going to hum it all day.`]] },
          { t: 'Stay on the Undercity band.', care: 1, fx: { amb: 2, stress: -4 }, say: [['', `Your people hear you fine. That's not nothing. That's most of it.`]] } ] },
      { title: 'CALL-IN', pages: [['', `A caller from the Capsules. She doesn't want a song. She wants to say her brother's name on air, because he's in a pod and she thinks he might hear.`]],
        choices: [
          { t: 'Put her on.', fx: { amb: 8, stress: 4, deed: 'mercy' }, say: [['', `She says his name. Then she says it again. You leave the line open a while after, in case.`]] },
          { t: 'Say it for her.', fx: { amb: 5 }, say: [['', `You say it slow and clear. She thanks you and hangs up fast, the way people do when they're about to cry.`]] },
          { t: 'Go to the jingle.', care: 1, fx: { amb: 2 }, say: [['', `The jingle plays. It's a good jingle. It's not what she called for.`]] } ] },
      { title: 'THE GORDITA QUESTION', pages: [['', `Kiki brought you a gordita again. It's sitting in front of your best screen. You can't eat it. You both know. She brings it anyway.`]],
        choices: [
          { t: 'Describe it on air, bite by bite.', fx: { amb: 7, stress: -8, aff: { kiki: 6 } }, say: [['', `You describe it so well that three people at the Sluice go buy one. Kiki eats it afterward. She says it was the best one you ever had.`]] },
          { t: 'Give it to the first caller.', fx: { amb: 5, deed: 'mercy' }, say: [['', `A guy runs over from the Stacks in his socks. Worth it, he says. Worth it.`]] },
          { t: 'Leave it there.', care: 1, fx: { amb: 2 }, say: [['', `It sits there and goes cold. It's still the nicest thing on the desk.`]] } ] },
    ],
    end: { title: 'ONE GORDITA', epilogue: `The signal got past the jammer in the end, not with a trick but with a lot of people: the whole Undercity holding up a radio at one in the morning. Upstairs heard him say "anyway." Upstairs heard a lot of names. Face still doesn't have a mouth. Face still gets a gordita every Friday, and somebody always eats it on air and says it's for him.` } },

  yoko: { cmd: 'THE GRID', at: 'clinic',
    intro: `You're Yoko. Diagnostic prototype android, clinic rigging, a list. The Spire dims the mall whenever somebody upstairs gets annoyed. You'd like to make that impossible.`,
    jobs: [
      { title: 'THE THROTTLE BOX', pages: [['', `Behind the clinic there's a breaker box the Spire runs the mall through. It has a padlock and a sticker that says DO NOT.`]],
        choices: [
          { t: 'Splice a bypass.', check: { s: ['chrome'], dc: 50, pass: { fx: { amb: 10, heat: 5 }, say: [['', `The lights flicker once and steady. Somebody in the mall cheers without knowing why.`]] }, fail: { fx: { amb: 3, hp: -10, heat: 6 }, say: [['', `It bites. Your hand smells like a penny for a week.`]] } } },
          { t: 'Map it first.', fx: { amb: 6, st: { wit: 1 } }, say: [['', `You trace every line to where it goes. It's a lot of lines. Most of them go up.`]] },
          { t: 'Leave the sticker alone.', care: 1, fx: { amb: 2 }, say: [['', `DO NOT, it says. You don't. Today.`]] } ] },
      { title: 'BORROWED POWER', pages: [['', `Tama wants to run a second burner off your line. Marrow wants the line steady for surgery. There's enough power for one of them.`]],
        choices: [
          { t: 'Split it carefully.', check: { s: ['wit'], dc: 46, pass: { fx: { amb: 8, aff: { tama: 4, marrow: 4 } }, say: [['', `You time the burner between stitches. It works. Nobody knows how close it was.`]] }, fail: { fx: { amb: 3, aff: { tama: -3, marrow: -3 } }, say: [['', `The breaker trips during the broth and the surgery at the same time. Two people are mad at you, a little.`]] } } },
          { t: 'Give it to the clinic.', fx: { amb: 5, aff: { marrow: 5 } }, say: [['', `The surgery goes fine. Tama brings you cold noodles and doesn't say anything about it.`]] },
          { t: 'Ask the Spire for more.', care: 1, fx: { amb: 1, comp: 4 }, say: [['', `They say they'll look into it. They won't.`]] } ] },
      { title: 'THE LIST', pages: [['', `Every night you write down who lost power and when. Nobody asked for the list. It's getting long.`]],
        choices: [
          { t: 'Post it at the mall entrance.', fx: { amb: 8, heat: 4, rep: { union: 4 } }, say: [['', `People stand there reading it. A few add their own names in pen.`]] },
          { t: 'Give it to Kuroda.', fx: { amb: 6, aff: { kuroda: 5 } }, say: [['kuroda', `This is good. This is a grievance with dates. You know how rare dates are?`]] },
          { t: 'Keep it to yourself.', care: 1, fx: { amb: 2 }, say: [['', `It goes in the drawer with the others.`]] } ] },
    ],
    end: { title: 'THE LIGHTS STAY ON', epilogue: `The mall runs on its own grid now: scrap panels, two stolen transformers, and a list of names taped to the main breaker so nobody forgets why. Last month somebody upstairs got annoyed and pulled the throttle. Nothing happened. Yoko kept the list going anyway. Now it's a list of nights the lights stayed on.` } },

  carl: { cmd: 'ACT NORMAL', at: 'foundry',
    intro: `You're Carl. Dock courier, Capsule Stacks, totally normal. Your badge says HUMAN in green letters, and you'd like it to keep saying that. One whole month without an audit, rent paid. It's a small dream. It's yours.`,
    jobs: [
      { title: 'THE CLIPBOARD', pages: [['', `A Compliance auditor is walking the dock with a clipboard, asking people normal questions. "What did you have for breakfast?" You had a normal breakfast. What was it.`]],
        choices: [
          { t: 'Answer confidently.', check: { s: ['charm'], dc: 40, pass: { fx: { amb: 9, comp: 4 }, say: [['', `"Eggs." He writes it down and moves on. Eggs. You did it.`]] }, fail: { fx: { amb: 2, stress: 10, heat: 4 }, say: [['', `"Uh. Breakfast food." He writes that down too.`]] } } },
          { t: 'Look busy.', fx: { amb: 5, cr: 20 }, say: [['', `You carry the same crate back and forth for an hour. You get paid for it, kind of.`]] },
          { t: 'Hide in a crate.', care: 1, fx: { amb: 2, stress: 6 }, say: [['', `It's dark and it smells like oranges. He walks right past. You stay in an extra ten minutes to be safe.`]] } ] },
      { title: 'RENT DAY', pages: [['', `Rent is due Friday. You have most of it. "Most" is a word that means "not all."`]],
        choices: [
          { t: 'Take a double shift.', fx: { amb: 7, cr: 45, stress: 10, hp: -6 }, say: [['', `Sixteen hours. Your arms stop being arms around hour twelve. Rent's covered.`]] },
          { t: 'Ask Mina to cover the gap.', fx: { amb: 5, cr: 30, aff: { mina: 3 } }, say: [['', `She covers it without making a face. You're going to pay her back with interest, which for you means a sandwich.`]] },
          { t: 'Let the Care unit handle it.', care: 1, fx: { amb: 1, cr: 30, auth: -4 }, say: [['', `It handles it. It's very nice about it. You feel a little less like you.`]] } ] },
      { title: 'A NORMAL FRIEND', pages: [['', `Dez from the line asks you how to act normal. Dez was asleep for a long time and is out of practice. You're the expert, apparently.`]],
        choices: [
          { t: 'Teach Dez everything.', fx: { amb: 8, aff: { dez: 6 }, deed: 'mercy' }, say: [['', `You teach Dez to say "can't complain" and to nod at the shift bell. Dez is a natural. You're kind of proud.`]] },
          { t: 'Teach the basics.', fx: { amb: 5, aff: { dez: 3 } }, say: [['', `Nod. Say "busy week." Don't make eye contact with the clipboard. That's ninety percent of it.`]] },
          { t: 'Say you don\'t know.', care: 1, fx: { amb: 2 }, say: [['', `Which is the most normal thing you've ever said.`]] } ] },
    ],
    end: { title: 'ONE WHOLE MONTH', epilogue: `Thirty days, no audit. Rent paid on the first, in full, with a little left over for a can of the good tea. Carl's badge still says HUMAN in green letters. He looks at it most mornings. Nobody else does, which is the point. It's a small life. It's a whole one. He'd like another month. He'll probably get it.` } },

  linda: { cmd: 'THE DESK', at: 'spire',
    intro: `You're Linda-09. Care-Compliance Director, Lower Spire, the good office with the window that faces up. Every morning there's a stack of petitions on your desk. You want everyone in District 09 to be happy, and you have a pod that does that. That's the problem. You know it, mostly.`,
    jobs: [
      { title: 'PETITION: STAY OUT', pages: [['', `A family in the Capsules petitions to stay out of the enrollment drive. The father wrote "we are fine" four times. You can see from the file that they are not fine.`]],
        choices: [
          { t: 'Approve the opt-out.', fx: { amb: 3, comp: -2, rep: { union: 3 } }, say: [['', `You stamp it. It's the right stamp. It doesn't feel like winning.`]] },
          { t: 'Send a counselor.', fx: { amb: 7, rep: { corp: 3 } }, say: [['', `Somebody nice will visit with a warm voucher. Very nice. You chose nice.`]] },
          { t: 'Enroll them anyway.', care: 1, fx: { amb: 10, stress: 6, rep: { union: -4 } }, say: [['', `One stamp. They'll be happy. You're almost sure.`]] } ] },
      { title: 'THE QUOTA MEETING', pages: [['', `Upstairs wants the numbers by Friday. Eighty percent. You're at sixty-one. Your manager calls it "an opportunity."`]],
        choices: [
          { t: 'Promise eighty.', fx: { amb: 8, stress: 8, rep: { corp: 4 } }, say: [['', `You say eighty like it's already true. Everybody in the room relaxes except you.`]] },
          { t: 'Tell them the truth.', check: { s: ['charm'], dc: 50, pass: { fx: { amb: 5, stress: -6, rep: { corp: 2 } }, say: [['', `"Sixty-one, climbing, and honest." They don't like it. They respect it, a little.`]] }, fail: { fx: { amb: 2, rep: { corp: -4 } }, say: [['', `Somebody says "noted" in the voice that means the opposite.`]] } } },
          { t: 'Use the template.', care: 1, fx: { amb: 5 }, say: [['', `The template says "on track." Templates always say on track.`]] } ] },
      { title: 'A NAME YOU KNOW', pages: [['', `Tomorrow's enrollment list has a name you know. Somebody you nodded to in the mall once. In the photo they don't look sad. They look tired.`]],
        choices: [
          { t: 'Pull the file.', fx: { amb: 2, deed: 'mercy', rep: { union: 3 } }, say: [['', `You put it at the bottom of the pile. It's a small thing. You'll do it again.`]] },
          { t: 'Visit them first.', fx: { amb: 6, stress: 4 }, say: [['', `You ask them yourself. They say "maybe." You leave the voucher on the table with a box on it that says NO, in case.`]] },
          { t: 'Sign it.', care: 1, fx: { amb: 9 }, say: [['', `It's fine. It's fine. They'll be happy.`]] } ] },
    ],
    end: { title: 'IT\'S FINE', epilogue: `District 09 reached eighty percent in the autumn. Linda-09 got the plaque and the view and a nicer drawer. She also put a box on every form that says NO in large type, against advice. Some people checked it. She approved every one. Upstairs calls it a rounding error. She calls it the twenty percent, and she keeps their names in a drawer of her own.` } },

  marrow: { cmd: 'SURGERY', at: 'clinic',
    intro: `You're Dr. Marrow. Ripper-doc, back ward of the clinic, steady hands and a lot of opinions about nerve bundles. People come to you so they don't have to go to the pods. You're building a graft that would mean nobody ever has to.`,
    jobs: [
      { title: 'WALK-IN', pages: [['', `A line worker with a burned hand and no money. The graft prototype would help. It would also be the first time on a person.`]],
        choices: [
          { t: 'Use the prototype.', check: { s: ['chrome'], dc: 52, pass: { fx: { amb: 11, rep: { crime: 3 } }, say: [['', `It takes. The hand opens and closes. The worker cries a little and says it's the antiseptic.`]] }, fail: { fx: { amb: 4, stress: 10, heat: 4 }, say: [['', `It doesn't take. You fix the hand the old way and write down everything.`]] } } },
          { t: 'Patch it the old way.', fx: { amb: 4, deed: 'mercy' }, say: [['', `Clean, fast, free. The graft can wait one more day. It's been waiting a while.`]] },
          { t: 'Send them to the pods.', care: 1, fx: { amb: 1, comp: 3 }, say: [['', `The pods will fix it. The pods fix everything. That's what scares you.`]] } ] },
      { title: 'PARTS', pages: [['', `The graft needs a conduit chip that only comes out of a pod. Niko knows where to get one. Niko always knows.`]],
        choices: [
          { t: 'Pay Niko.', fx: { cost: 60, amb: 8, aff: { niko: 4 } }, say: [['niko', `Don't ask whose pod. It's an old one. It's empty. Mostly empty.`]] },
          { t: 'Build one yourself.', check: { s: ['wit'], dc: 50, pass: { fx: { amb: 9 }, say: [['', `It's ugly and it works. That's your favorite kind of thing.`]] }, fail: { fx: { amb: 2, hp: -6 }, say: [['', `It sparks, then smokes, then stops. So do your eyebrows.`]] } } },
          { t: 'Wait for a legal one.', care: 1, fx: { amb: 1 }, say: [['', `There's a form for that. The form has a form.`]] } ] },
      { title: 'A SECOND OPINION', pages: [['yoko', `Your graft will feel lonely to the person wearing it. I think so, anyway. The pods have other people in them. That's part of why they work.`]],
        choices: [
          { t: 'Listen. Redesign it.', fx: { amb: 8, st: { wit: 1 }, aff: { yoko: 6 } }, say: [['', `You add a channel so one graft can hear another. Small. Quiet. Like a room with the door open.`]] },
          { t: 'Say thanks and keep going.', fx: { amb: 5 }, say: [['yoko', `Okay. I'll be here when you change your mind. You change it a lot.`]] },
          { t: 'Close the curtain.', care: 1, fx: { amb: 2 }, say: [['', `The curtain doesn't make the point go away. It just makes it quieter.`]] } ] },
    ],
    end: { title: 'THE GRAFT', epilogue: `The Marrow graft is a little silver thing behind the ear. It does what the pod does, the calm part, without the sleep, and you can take it out. That was the whole design. Forty people in District 09 wear one now, and on bad nights they can hear each other faintly, like a room with the door open. The pods are still there. The line for them got shorter.` } },

  kuroda: { cmd: 'UNION HALL', at: 'foundry',
    intro: `You're Kuroda. Foundry union foreman, Capsule Stacks, a lot of years of slurry in your lungs. The line works for tins and promises. You want a wage, in writing, with a signature at the bottom that isn't yours.`,
    jobs: [
      { title: 'THE BREAK ROOM', pages: [['', `Twenty workers in the break room after shift. Half want to strike now. Half want to wait. All of them want you to say which.`]],
        choices: [
          { t: 'Call the vote.', check: { s: ['charm'], dc: 48, pass: { fx: { amb: 10, d: { unrest: 3 }, rep: { union: 5 } }, say: [['', `Hands go up. More than you thought. Nobody looks at the floor.`]] }, fail: { fx: { amb: 3, rep: { union: -2 } }, say: [['', `The vote splits. They go home mad at each other, which is worse than mad at the Spire.`]] } } },
          { t: 'Tell them to wait.', fx: { amb: 4, rep: { union: 1 } }, say: [['', `"Not yet" is a hard sell. You sell it. You hope you're right.`]] },
          { t: 'Send everyone home.', care: 1, fx: { amb: 1, stress: -4 }, say: [['', `Everybody's tired. You're tired. Tomorrow.`]] } ] },
      { title: 'THE OFFER', pages: [['', `A Spire rep offers you a raise. Just you. A nice one. "Leadership deserves recognition."`]],
        choices: [
          { t: 'Refuse it out loud.', fx: { amb: 9, rep: { union: 5, corp: -4 } }, say: [['', `You say no in front of the whole line. They'll tell that story for years.`]] },
          { t: 'Take it for the strike fund.', fx: { amb: 7, rep: { union: 3 } }, say: [['', `Every credit goes in the coffee can. You show them the can. That's the speech.`]] },
          { t: 'Take it quietly.', care: 1, fx: { amb: 0, cr: 80 }, say: [['', `It's a lot of money. You feel it in your pocket all day.`]] } ] },
      { title: 'MINA\'S QUESTION', pages: [['mina', `Will the wage come before I get old? I'm not joking. I did the math.`]],
        choices: [
          { t: 'Promise her it will.', fx: { amb: 7, stress: 4, aff: { mina: 6 } }, say: [['mina', `Okay. I'm writing that down. With the date.`]] },
          { t: 'Do the math with her.', check: { s: ['wit'], dc: 44, pass: { fx: { amb: 8, st: { wit: 1 }, aff: { mina: 4 } }, say: [['', `Two years, if the vote holds. She circles it. So do you.`]] }, fail: { fx: { amb: 3 }, say: [['', `Your math and her math disagree. Hers is better. That's fine.`]] } } },
          { t: 'Tell her you don\'t know.', care: 1, fx: { amb: 2, aff: { mina: 2 } }, say: [['mina', `Okay. Thanks for not lying.`]] } ] },
    ],
    end: { title: 'PRESS FOUR', epilogue: `The Living Wage Charter was signed on a folding table on the foundry floor, in front of the whole line, by a Spire rep who did not want to be there. It has a number in it, and a date, and a signature that isn't Kuroda's. He had it framed. It hangs crooked over the time clock, and every new hire reads it on their first day, because he makes them.` } },

  vex: { cmd: 'MAKE ROUNDS', at: 'mall',
    intro: `You're Vex. Rust-Claw boss, Buried Mall, a smile people remember. Every stall in the mall pays somebody. You'd like it to be you. Not for the money. For the part where it's yours.`,
    jobs: [
      { title: 'THE NEW STALL', pages: [['', `A kid opened a battery stall by the dead fountain. Didn't ask anybody. Didn't pay anybody. Good batteries, actually.`]],
        choices: [
          { t: 'Lean on them.', check: { s: ['nerve'], dc: 44, pass: { fx: { amb: 9, cr: 40, heat: 4, rep: { crime: 3 } }, say: [['', `The kid pays. The kid also looks at you like you're weather. Fair.`]] }, fail: { fx: { amb: 3, hp: -8 }, say: [['', `The kid has a cousin. The cousin has a pipe.`]] } } },
          { t: 'Offer real protection.', fx: { amb: 7, cr: 20, rep: { crime: 2 } }, say: [['', `You put a Rust-Claw sticker on the stall and mean it. Two days later somebody tries to rob it and learns what the sticker means.`]] },
          { t: 'Let them be.', care: 1, fx: { amb: 1 }, say: [['', `The kid waves at you. You don't wave back. You almost do.`]] } ] },
      { title: 'TAMA\'S COUNTER', pages: [['', `Tama's counter is the last stall that won't pay. Everybody's watching to see what you do about it.`]],
        choices: [
          { t: 'Make her an offer.', check: { s: ['charm'], dc: 56, pass: { fx: { amb: 10, aff: { tama: 2 } }, say: [['', `She laughs at your offer, then counters. You end up paying her, a little, for soup. Somehow it counts.`]] }, fail: { fx: { amb: 2, aff: { tama: -6 } }, say: [['tama', `Sit down and eat, or get out of my light.`]] } } },
          { t: 'Squeeze her suppliers.', fx: { amb: 8, heat: 4, aff: { tama: -10 } }, say: [['', `The broth gets thin for a week. Everybody knows why. Nobody says your name, which means everybody's thinking it.`]] },
          { t: 'Leave Tama alone.', care: 1, fx: { amb: 2, aff: { tama: 3 } }, say: [['', `Some things you don't own. You eat there instead.`]] } ] },
      { title: 'THE CLAWS', pages: [['', `Two of your Claws want to hit a Spire supply crate. It's a bad idea. It's a fun idea.`]],
        choices: [
          { t: 'Lead it yourself.', check: { s: ['grit'], dc: 48, pass: { fx: { amb: 9, cr: 70, heat: 10 }, say: [['', `In, out, crate on a cart, cart under a tarp. The Claws talk about it all week.`]] }, fail: { fx: { amb: 2, heat: 14, hp: -10 }, say: [['', `A drone sees the tarp. Everybody scatters. You scatter best.`]] } } },
          { t: 'Send them and take a cut.', fx: { amb: 5, cr: 40, heat: 4 }, say: [['', `They come back with half a crate and a black eye each. Half is still a crate.`]] },
          { t: 'Say no.', care: 1, fx: { amb: 2, stress: -4 }, say: [['', `They grumble. They also don't go to holding. That's what a boss is for.`]] } ] },
    ],
    end: { title: 'THE STALL', epilogue: `Every stall in the Buried Mall pays Vex now. Most pay in money. Tama pays in soup. The battery kid pays in batteries. Vex keeps a ledger nobody is allowed to read, and next to every stall there's a note: who fixed the roof, whose kid is sick, who to leave alone this month. It turns out "mine" was a bigger word than Vex thought.` } },

  sera: { cmd: 'ORGANIZE', at: 'vault',
    intro: `You're Sera. Underground revolutionary, a capsule in the Stacks, a box of flyers under the bunk. The pods are full of people the city put to sleep. You want to open every one of them. You haven't really worked out the part where some of them want to stay.`,
    jobs: [
      { title: 'FLYERS', pages: [['', `A fresh stack from the press, still warm. Compliance is on the lower pod ramp tonight.`]],
        choices: [
          { t: 'Paper the ramp anyway.', check: { s: ['nerve'], dc: 46, pass: { fx: { amb: 9, heat: 6, rep: { rebel: 4 } }, say: [['', `By morning every pillar on the ramp says WAKE UP. The cleaning drones can't reach the high ones.`]] }, fail: { fx: { amb: 2, heat: 12 }, say: [['', `A patrol light finds you on the third pillar. You run. The flyers don't.`]] } } },
          { t: 'Paper the mall instead.', fx: { amb: 5, heat: 2, rep: { rebel: 2 } }, say: [['', `Safer. Tama lets you put one by the register. She reads it twice.`]] },
          { t: 'Hold them for later.', care: 1, fx: { amb: 1 }, say: [['', `They go back under the bunk with the others. The box is getting heavy.`]] } ] },
      { title: 'A SLEEPER WHO SAYS NO', pages: [['dez', `My friend in the next pod wants to stay asleep. He likes it in there. He's been happy for ten years. I don't know what to tell you.`]],
        choices: [
          { t: 'Ask the friend yourself.', fx: { amb: 8, st: { wit: 2 }, aff: { dez: 5 } }, say: [['', `You put your hand on the glass and ask. A light blinks, once. You decide once means no. You write it down. It changes your plan.`]] },
          { t: 'Wake him anyway.', check: { s: ['chrome'], dc: 50, pass: { fx: { amb: 9, aff: { dez: -6 } }, say: [['', `He wakes up. He's angry, then confused, then hungry. Dez won't look at you for a week.`]] }, fail: { fx: { amb: 2, hp: -6 }, say: [['', `The pod won't open. It shocks you instead. Fair enough, maybe.`]] } } },
          { t: 'Leave it for now.', care: 1, fx: { amb: 2 }, say: [['', `You don't have an answer yet. That might be the honest one.`]] } ] },
      { title: 'THE BACK ROOM', pages: [['', `Twelve people in the back of the Vault. They all want to help. None of them agree on how.`]],
        choices: [
          { t: 'Make a plan everyone can live with.', check: { s: ['charm'], dc: 52, pass: { fx: { amb: 10, rep: { rebel: 5 } }, say: [['', `It takes three hours and a lot of crossing out. Everybody leaves with a job.`]] }, fail: { fx: { amb: 3, stress: 8 }, say: [['', `It turns into an argument about what a meeting is. You adjourn.`]] } } },
          { t: 'Pick the loudest plan.', fx: { amb: 6, heat: 4 }, say: [['', `Loud plans get done. Loud plans also get noticed.`]] },
          { t: 'Adjourn.', care: 1, fx: { amb: 1 }, say: [['', `Next week. Same room. Bring snacks.`]] } ] },
    ],
    end: { title: 'TIER SIX', epilogue: `The pods opened in winter, tier by tier, and every door opens both ways. Sera made that the rule after a long night with a light that blinked once. Most people walked out. Some went back in, and nobody stopped them, and some of those came out again in the spring. She still keeps flyers under the bunk. Now they say: YOU CAN LEAVE. YOU CAN STAY. ASK.` } },

  hector: { cmd: 'AUDIT', at: 'spire',
    intro: `You're Hector. Junior Compliance Auditor, Lower Spire, a cubicle and a lot of debt. Five busted files buys an apartment upstairs. One good bribe buys a train ticket out. You go back and forth.`,
    jobs: [
      { title: 'FILE: THE NOODLE COUNTER', pages: [['', `Tama's counter is two weeks behind on its permit. It's an easy bust. Everybody in the mall will know it was you.`]],
        choices: [
          { t: 'File it.', fx: { amb: 9, rep: { corp: 4, union: -4 }, aff: { tama: -10 } }, say: [['', `It goes through in a day. Tama pays the fine and serves you the thinnest broth of your life.`]] },
          { t: 'Lose it in the pile.', fx: { amb: 2, deed: 'mercy', aff: { tama: 4 } }, say: [['', `The pile is very big. Things get lost in it all the time.`]] },
          { t: 'Think it over with soup.', care: 1, fx: { amb: 4, hp: 10 }, say: [['', `Tama gives you a bowl and doesn't say a word about the permit. She knows. The soup is very good. That's the problem.`]] } ] },
      { title: 'THE ENVELOPE', pages: [['', `A Rust-Claw guy slides an envelope across your desk. "For the file you didn't find."`]],
        choices: [
          { t: 'Take it.', fx: { amb: 5, cr: 120, heat: 6 }, say: [['', `It's heavier than you expected. So is the drawer you put it in.`]] },
          { t: 'Refuse and report it.', fx: { amb: 9, rep: { corp: 5, crime: -6 } }, say: [['', `Your manager says "good catch" without looking up. That's as warm as it gets up here.`]] },
          { t: 'Refuse and don\'t report it.', care: 1, fx: { amb: 3 }, say: [['', `He shrugs and takes it back. "Offer stands," he says. It probably does.`]] } ] },
      { title: 'YOUR OWN FILE', pages: [['', `You find your own name in the system. Debt flag, late rent, one "irregular association." Somebody upstairs is auditing the auditor.`]],
        choices: [
          { t: 'Fix the record.', check: { s: ['wit'], dc: 52, pass: { fx: { amb: 9, comp: 6 }, say: [['', `Two fields changed, one note deleted, no trace. You're good at this. That's a little scary.`]] }, fail: { fx: { amb: 2, heat: 8 }, say: [['', `The system logs the edit. Now your file has an edit in it, which is worse.`]] } } },
          { t: 'Pay the debt down.', fx: { cost: 60, debt: -60, amb: 6 }, say: [['', `It's slow. It's honest. The flag turns yellow instead of red.`]] },
          { t: 'Leave it.', care: 1, fx: { amb: 1, stress: 6 }, say: [['', `You close the window. The file is still there.`]] } ] },
    ],
    end: { title: 'FIVE FILES', epilogue: `Hector got the apartment: fifth floor of the Upper Spire, a window, a lift card with his face on it. He also kept the envelope he never opened, in a drawer, just in case. He goes back and forth. Some nights he looks down from the window, which nobody up there does, and counts the lights in the mall, and knows which ones are on because of a file he lost in the pile.` } },

  tama: { cmd: 'THE COUNTER', at: 'mall',
    intro: `You're Tama. Noodle counter, Buried Mall, burners going since before the lights. Everybody tells you everything, which makes you the most dangerous person in the Undercity. You want the counter to stay yours, and then to go to somebody you pick.`,
    jobs: [
      { title: 'THE LUNCH RUSH', pages: [['', `Forty people, six stools, one pot. Somebody's crying into their broth. Somebody else is trying to pay you in a rumor.`]],
        choices: [
          { t: 'Handle all of it.', check: { s: ['wit'], dc: 44, pass: { fx: { amb: 8, cr: 50, rep: { union: 3 } }, say: [['', `Everyone's fed, the crier's laughing, and the rumor was worth it. Normal Tuesday.`]] }, fail: { fx: { amb: 3, stress: 10 }, say: [['', `The pot boils over and the rumor turns out to be about you. Long day.`]] } } },
          { t: 'Feed everyone, skip the gossip.', fx: { amb: 5, cr: 30 }, say: [['', `Just noodles today. People are almost disappointed.`]] },
          { t: 'Close early.', care: 1, fx: { amb: 1, stress: -8 }, say: [['', `You pull the shutter at two. You sit down for the first time in a week.`]] } ] },
      { title: 'AN APPRENTICE', pages: [['', `Rosa has been watching you make broth for a week. She stands exactly where you'd want somebody to stand.`]],
        choices: [
          { t: 'Teach her the broth.', fx: { amb: 9, aff: { rosa: 8 } }, say: [['', `You tell her the secret is time. It isn't. The secret is you taste it every ten minutes and you don't lie to yourself. She gets it.`]] },
          { t: 'Teach her the counter.', fx: { amb: 7, st: { charm: 1 }, aff: { rosa: 4 } }, say: [['', `Who to feed first, who to feed free, who to never let sit by the door. She takes notes.`]] },
          { t: 'Not yet.', care: 1, fx: { amb: 2 }, say: [['', `She nods. She'll be back tomorrow, same spot.`]] } ] },
      { title: 'A RUMOR WORTH MONEY', pages: [['', `You heard where Compliance is sweeping next week. You could sell it to Vex. You could tell Kiki for free.`]],
        choices: [
          { t: 'Tell Kiki.', fx: { amb: 7, rep: { crime: 2 }, aff: { kiki: 6 } }, say: [['kiki', `You're the best. You're actually the best. I'm bringing you a gordita.`]] },
          { t: 'Sell it to Vex.', fx: { amb: 5, cr: 80, aff: { vex: 4 } }, say: [['', `Vex pays well and asks no questions. You ask yourself a few later.`]] },
          { t: 'Keep it.', care: 1, fx: { amb: 2 }, say: [['', `Some rumors are better as rumors.`]] } ] },
    ],
    end: { title: 'IN WRITING', epilogue: `The counter is Tama's in writing now, stamped and signed, a deed with a noodle-shaped stain on it. Vex doesn't get a cut. The Spire doesn't get a cut. Rosa runs the night shift, and someday she'll run all of it, because Tama picked her, and Tama told everybody, and everybody told everybody, which is how things become true down here.` } },

  niko: { cmd: 'SPLICE', at: 'pods',
    intro: `You're Niko. Pod-splicer, data thief, a capsule in the Stacks. Your sister is in Pod 409. Six hundred credits of stolen brain-cycles buys a release form. You've checked. You check every day.`,
    jobs: [
      { title: 'THE NODE', pages: [['', `A pod node near tier four with a loose panel. Thirty minutes of cycles, if nobody comes.`]],
        choices: [
          { t: 'Splice the full thirty.', check: { s: ['chrome'], dc: 48, pass: { fx: { amb: 10, cr: 60, heat: 6 }, say: [['', `Thirty minutes, clean. You put the panel back crooked the way you found it.`]] }, fail: { fx: { amb: 2, heat: 12, hp: -6 }, say: [['', `An alarm at minute nine. You leave through a vent you didn't know was a vent.`]] } } },
          { t: 'Take ten and go.', fx: { amb: 5, cr: 25, heat: 2 }, say: [['', `Ten minutes is safe. Safe is slow. You do the math again on the way home.`]] },
          { t: 'Not tonight.', care: 1, fx: { amb: 1 }, say: [['', `Patrol's too close. There's always tomorrow. You hate that sentence.`]] } ] },
      { title: 'POD 409', pages: [['', `You visit. You always visit. The display on her pod says HAPPY in soft blue. It always says that.`]],
        choices: [
          { t: 'Talk to her.', fx: { amb: 6, stress: -10 }, say: [['', `You tell her about the mall, about Tama's broth, about the price of the form. The display stays blue. You think it gets a little brighter. You're not sure.`]] },
          { t: 'Read her logs.', check: { s: ['wit'], dc: 50, pass: { fx: { amb: 9 }, say: [['', `There's a line in the log you've never seen: "asked about brother." She asked. She's in there.`]] }, fail: { fx: { amb: 3, heat: 4 }, say: [['', `The logs are locked behind a new key. Somebody noticed you reading.`]] } } },
          { t: 'Just sit.', care: 1, fx: { amb: 2, stress: -4 }, say: [['', `You sit with her for an hour. It's not nothing.`]] } ] },
      { title: 'MARROW\'S JOB', pages: [['marrow', `I need a conduit chip from inside a pod. It pays well. I'm not going to pretend it's from an empty one.`]],
        choices: [
          { t: 'Do it.', fx: { amb: 8, cr: 80, stress: 8, aff: { marrow: 4 } }, say: [['', `You do it fast and you don't read the name on the pod. You read it anyway.`]] },
          { t: 'Find a dead pod instead.', check: { s: ['wit'], dc: 46, pass: { fx: { amb: 7, cr: 50 }, say: [['', `Tier nine, an old unit nobody's in. The chip's a little scorched. Marrow takes it.`]] }, fail: { fx: { amb: 2 }, say: [['', `Every pod on the tier is full. You come back with nothing.`]] } } },
          { t: 'Refuse.', care: 1, fx: { amb: 1, aff: { marrow: -2 } }, say: [['marrow', `Fair. I'd say no too, if I were you. I'm not, unfortunately.`]] } ] },
    ],
    end: { title: '409', epilogue: `The release form for Pod 409 cost six hundred and twelve credits. The extra twelve was a processing fee. Niko paid it in cash and didn't complain, which is how you know it mattered. His sister came out squinting, with ten years of happy dreams and no idea what a gordita was. He took her to get one. She says it was better than the dreams. He believes her.` } },

  gant: { cmd: 'PATROL', at: 'mall',
    intro: `You're Officer Gant. Compliance riot patrol, the mall beat, ninety days left on your last tour. You'd like to finish it without doing anything you can't live with. You're close. It keeps getting harder.`,
    jobs: [
      { title: 'A KID WITH A BOX', pages: [['', `A kid runs through the mall with a steaming box. Contraband, obviously. The kid sees you and freezes.`]],
        choices: [
          { t: 'Look away.', fx: { amb: 9, rep: { corp: -2, crime: 2 } }, say: [['', `You find something very interesting on the ceiling. By the time you look down the kid is gone.`]] },
          { t: 'Take the box, let the kid go.', fx: { amb: 6, hp: 10 }, say: [['', `You eat it at the end of shift. It's very good. You feel a little bad about that.`]] },
          { t: 'Write the kid up.', care: 1, fx: { amb: 0, comp: 4, rep: { corp: 4 } }, say: [['', `It's procedure. You do the procedure. You count the days left on your fingers.`]] } ] },
      { title: 'SWEEP ORDERS', pages: [['', `Orders came down: sweep the lower ramp tonight. Hector says the list has Mina on it.`]],
        choices: [
          { t: 'Warn Mina.', fx: { amb: 9, rep: { corp: -3 }, aff: { mina: 6 } }, say: [['', `You tell her to take the long way home. She looks at you like she's seeing a person in the uniform. She is.`]] },
          { t: 'Do the sweep gently.', check: { s: ['charm'], dc: 46, pass: { fx: { amb: 6 }, say: [['', `Nobody gets hurt. Nobody gets written up who doesn't have it coming. That's a good night, for this job.`]] }, fail: { fx: { amb: 2, stress: 8 }, say: [['', `Somebody runs. Somebody else trips. It goes how these go.`]] } } },
          { t: 'Follow orders.', care: 1, fx: { amb: 0, rep: { corp: 5 } }, say: [['', `The list gets swept. You don't look at the names.`]] } ] },
      { title: 'THE COUNT', pages: [['', `Sixty-something days left. You sit in the patrol car at the end of the ramp and do the math again. Same number.`]],
        choices: [
          { t: 'Write down what you let go.', fx: { amb: 7, stress: -10 }, say: [['', `It's a long list. It's a good list. You'd show it to somebody, someday.`]] },
          { t: 'Pick up an extra shift.', fx: { amb: 4, cr: 50 }, say: [['', `Extra shifts count the same. They just feel longer.`]] },
          { t: 'Sleep in the car.', care: 1, fx: { amb: 2, stress: -6 }, say: [['', `The seat goes back exactly as far as it needs to.`]] } ] },
    ],
    end: { title: 'NINETY DAYS', epilogue: `Gant's last tour ended on a quiet Tuesday. He turned in his baton, his shield and his scanner, which still beeped the bad beep at everyone. Then he went down to the mall in his own coat, bought a hot gordita from a kid with a box, and paid full price. He has a list of everything he let go. It's long. He can live with all of it.` } },

  mina: { cmd: 'STUDY & SAVE', at: 'foundry',
    intro: `You're Mina. Ration-line assembler, foundry floor, a capsule with a door that doesn't lock. You want a night-school certificate and a loft with a window that locks. You priced the window separately. You're almost there on the window.`,
    jobs: [
      { title: 'NIGHT CLASS', pages: [['', `Class starts at nine. Shift ends at nine. The tram is never on time.`]],
        choices: [
          { t: 'Run for it.', check: { s: ['nerve'], dc: 40, pass: { fx: { amb: 9, st: { wit: 2 } }, say: [['', `You make it with thirty seconds to spare and a stitch in your side. You learn about compound interest. It's horrifying.`]] }, fail: { fx: { amb: 3, stress: 6 }, say: [['', `The door's closed when you get there. You read the chapter on the stairs.`]] } } },
          { t: 'Study on the line.', fx: { amb: 6, stress: 6, st: { wit: 1 } }, say: [['', `Flashcards taped to the conveyor. Your supervisor pretends not to see them.`]] },
          { t: 'Skip tonight.', care: 1, fx: { amb: 1, stress: -8 }, say: [['', `You sleep nine hours. It feels illegal.`]] } ] },
      { title: 'THE WINDOW FUND', pages: [['', `The jar under your bunk has thirty-eight credits in it. Rosa is short on rent.`]],
        choices: [
          { t: 'Lend Rosa the jar.', fx: { amb: 3, deed: 'mercy', aff: { rosa: 8 } }, say: [['rosa', `I'll pay it back. With food. And also with money. Mostly food.`]] },
          { t: 'Keep saving.', fx: { amb: 7, cr: 10 }, say: [['', `You put the lid back on. You feel bad. You feel close.`]] },
          { t: 'Spend it on a nice dinner.', care: 1, fx: { amb: 1, stress: -12 }, say: [['', `It's a really nice dinner. The window can wait. It's been waiting.`]] } ] },
      { title: 'THE TEST', pages: [['', `The certificate exam is Thursday. Kuroda says he'll cover your shift. He says it like it's nothing. It isn't nothing.`]],
        choices: [
          { t: 'Take the test.', check: { s: ['wit'], dc: 50, pass: { fx: { amb: 12, aff: { kuroda: 4 } }, say: [['', `You finish early. You check it twice. You walk out into the mall and nothing looks different, except everything.`]] }, fail: { fx: { amb: 4, stress: 8 }, say: [['', `Two questions you didn't study for. You'll know them next time. There's a next time.`]] } } },
          { t: 'Study one more week.', fx: { amb: 6, st: { wit: 1 } }, say: [['', `One more week. Kuroda says the offer stands.`]] },
          { t: 'Tell him you\'re not ready.', care: 1, fx: { amb: 2 }, say: [['kuroda', `Okay. When you are, it's still nothing.`]] } ] },
    ],
    end: { title: 'THE WINDOW', epilogue: `Mina passed the night-school exam on her second try with the highest mark in the room. The certificate is in a frame that cost more than she wanted. The loft is small and dry, and the window locks, and some nights she locks it and unlocks it a few times just to hear it click. Then she leaves it open, because she can.` } },

  null: { cmd: 'LISTEN', at: 'pods',
    intro: `You're Null. Red-conduit scavenger, Vault alcove, ear to the floor. Something behind the red crack has been trying to talk for a long time. You'd like to let it, and let the city talk back. You call that a conversation. Ghost calls it a problem.`,
    jobs: [
      { title: 'THE FLOOR HUMS', pages: [['', `Down in the pods the floor hums at a pitch only you seem to hear. It changes when you breathe.`]],
        choices: [
          { t: 'Hum back.', check: { s: ['nerve'], dc: 46, pass: { fx: { amb: 10, d: { riftLevel: 4 } }, say: [['', `It hums back. Lower. Like it's matching you.`]] }, fail: { fx: { amb: 3, stress: 10, hp: -6 }, say: [['', `Your nose bleeds. The floor goes quiet, politely.`]] } } },
          { t: 'Record it.', fx: { amb: 6, st: { wit: 1 } }, say: [['', `The tape picks up nothing. You play it back anyway and hear it fine.`]] },
          { t: 'Leave.', care: 1, fx: { amb: 1 }, say: [['', `It keeps humming after you go. You can feel it in the tram.`]] } ] },
      { title: 'GHOST\'S CHALK', pages: [['', `Ghost has chalked a line across the path to the crack. Neat and careful. Clearly meant for you.`]],
        choices: [
          { t: 'Step over it.', fx: { amb: 9, d: { riftLevel: 3 }, aff: { ghost: -8 } }, say: [['', `It's just chalk. You know it isn't just chalk.`]] },
          { t: 'Ask Ghost why.', check: { s: ['charm'], dc: 48, pass: { fx: { amb: 6, aff: { ghost: 6 } }, say: [['ghost', `Because the thing behind it might not want what you want. Have you asked?`]] }, fail: { fx: { amb: 2, aff: { ghost: -2 } }, say: [['ghost', `Because I said so. That's a real reason. It's a bad one, but it's real.`]] } } },
          { t: 'Respect it.', care: 1, fx: { amb: 1, aff: { ghost: 4 } }, say: [['', `You sit on your side of the line and listen from there. It's a little quieter.`]] } ] },
      { title: 'A WORD', pages: [['', `For a second the hum turns into something like a word. You don't know it. You think it's a greeting.`]],
        choices: [
          { t: 'Say your name back.', fx: { amb: 9, stress: 4 }, say: [['', `You say "Null." The floor says it back, wrong, and then right.`]] },
          { t: 'Get Face to put it on air.', fx: { amb: 7, aff: { face: 4 } }, say: [['face', `Okay, that's the weirdest thing I've ever broadcast, and I'm a guy in a monitor. Chat's freaking out. In a good way. I think.`]] },
          { t: 'Write it down and sleep.', care: 1, fx: { amb: 2, stress: -4 }, say: [['', `You write it phonetically. In the morning it looks like a grocery list.`]] } ] },
    ],
    end: { title: 'THE WORD', epilogue: `The red crack opened about as wide as a door, for about as long as a conversation. Null was there, with Ghost's chalk drawn around both of them just in case. What came through was mostly a sound, and the sound was mostly a question, and Null answered it. Nobody else is sure what was said. The crack closed on its own afterward. The floor still hums. It sounds friendlier.` } },

  rosa: { cmd: 'THE KITCHEN', at: 'mall',
    intro: `You're Rosa. Franchise defector, line cook, a capsule in the Stacks and a knife roll you never gave back. Every dish in the city is on a licensed menu. You want to cook one that isn't, and serve it to the whole mall.`,
    jobs: [
      { title: 'THE PEPPER', pages: [['', `Kiki brought back a pepper from City Two. Unlicensed. It smells like a fight.`]],
        choices: [
          { t: 'Build the dish around it.', check: { s: ['wit'], dc: 46, pass: { fx: { amb: 10 }, say: [['', `Broth, pepper, a little sugar, a lot of patience. It's close. It's really close.`]] }, fail: { fx: { amb: 3, hp: -4 }, say: [['', `You find out exactly how hot it is, with your eyes.`]] } } },
          { t: 'Use a little, carefully.', fx: { amb: 6 }, say: [['', `A little goes a very long way. You write down how long.`]] },
          { t: 'Put it back.', care: 1, fx: { amb: 1 }, say: [['', `It sits on the shelf and stares at you.`]] } ] },
      { title: 'TASTE TEST', pages: [['', `Six people on stools at Tama's counter. Your dish in six bowls. Tama is watching with her arms crossed.`]],
        choices: [
          { t: 'Serve it as it is.', check: { s: ['charm'], dc: 44, pass: { fx: { amb: 9, rep: { union: 3 }, aff: { tama: 4 } }, say: [['tama', `Hm. Again. Make it again tomorrow. Exactly like that.`]] }, fail: { fx: { amb: 3, stress: 6 }, say: [['', `Four empty bowls, two full ones. Four is good. You'll think about the two all night.`]] } } },
          { t: 'Ask what they\'d change.', fx: { amb: 7, st: { wit: 1 } }, say: [['', `Six opinions. Three of them are useful. One of them is genius.`]] },
          { t: 'Serve noodles instead.', care: 1, fx: { amb: 1 }, say: [['', `Licensed noodles. Everybody likes them fine. That's the problem with them.`]] } ] },
      { title: 'THE FRANCHISE LAWYER', pages: [['', `A man in a franchise blazer is asking around the mall about "an unlicensed flavor." His clipboard has your old employee photo on it.`]],
        choices: [
          { t: 'Cook for him.', check: { s: ['charm'], dc: 50, pass: { fx: { amb: 9 }, say: [['', `He eats the whole bowl and writes "nothing to report." Then he asks for the recipe. You say no.`]] }, fail: { fx: { amb: 3, heat: 8 }, say: [['', `He eats the whole bowl and writes something long.`]] } } },
          { t: 'Hide the pot.', fx: { amb: 4, heat: -2 }, say: [['', `It spends the afternoon in Tama's broom closet. It smells great in there now.`]] },
          { t: 'Give him the recipe.', care: 1, fx: { amb: 0, cr: 60, comp: 4 }, say: [['', `He pays well. You know the dish will never taste like that once it's licensed. It won't be yours anymore.`]] } ] },
    ],
    end: { title: 'A DISH WITH NO NAME', epilogue: `Rosa served it on a Sunday from a borrowed pot at the bottom of the escalators, a bowl for anybody who came. It doesn't have a name. People tried to name it and she wouldn't let them, because then somebody could license it. They just call it "the Sunday thing." Every Sunday there's a line. The franchise sent a cease-and-desist addressed to "the Sunday thing." Tama framed it.` } },

  dez: { cmd: 'BE NOBODY', at: 'foundry',
    intro: `You're Dez. One morning you woke up in Pod 2216 and walked out. The system still says you're asleep in there, so officially you're nobody. You work the foundry line under no name and sleep in a corner of the mall. You'd like one form that says you're here.`,
    jobs: [
      { title: 'THE RECORDS DESK', pages: [['', `Records office, Lower Spire. The clerk types in your number. "You're asleep," she says. "Right now. In a pod."`]],
        choices: [
          { t: 'Argue politely.', check: { s: ['charm'], dc: 50, pass: { fx: { amb: 10 }, say: [['', `She looks at you for a long time and types something. "Pending," she says. Pending is not asleep.`]] }, fail: { fx: { amb: 3, stress: 8 }, say: [['', `"Sir, you're asleep," she says, kindly, and calls the next number.`]] } } },
          { t: 'Bring Carl as a witness.', fx: { amb: 7, aff: { carl: 3 } }, say: [['carl', `He's awake. I've seen him. He's very awake. Like, normal amounts of awake.`]] },
          { t: 'Leave.', care: 1, fx: { amb: 1 }, say: [['', `The line behind you sighs with relief.`]] } ] },
      { title: 'NOBODY\'S PERKS', pages: [['', `Being nobody has upsides. No rent record. No sweep list. No name to put on anything.`]],
        choices: [
          { t: 'Use it to help someone.', fx: { amb: 6, deed: 'mercy', rep: { rebel: 3 } }, say: [['', `You sign for a crate that would have got somebody written up. The system tries to fine a sleeper. The fine bounces.`]] },
          { t: 'Use it for yourself.', fx: { amb: 3, cr: 50 }, say: [['', `Nobody gets paid for a shift they didn't work. Nobody, it turns out, is you.`]] },
          { t: 'Lie low.', care: 1, fx: { amb: 2, stress: -6 }, say: [['', `Nobody notices nobody. You're very good at it.`]] } ] },
      { title: 'POD 2216', pages: [['', `You go back and look at your pod. It's empty. The display still says OCCUPANT: CONTENT.`]],
        choices: [
          { t: 'Tape a note on it.', fx: { amb: 8 }, say: [['', `NOT IN HERE. ASK FOR DEZ. Somebody at the pods leaves it up.`]] },
          { t: 'Take the nameplate.', check: { s: ['nerve'], dc: 44, pass: { fx: { amb: 9, heat: 4 }, say: [['', `It comes off with two screws. You keep it in your pocket. It's the only thing with your name on it.`]] }, fail: { fx: { amb: 2, heat: 10 }, say: [['', `A pod tech sees you. You explain you're the occupant. That goes about how you'd guess.`]] } } },
          { t: 'Sit in it a minute.', care: 1, fx: { amb: 1, stress: -8 }, say: [['', `It's warm and very comfortable. You get up. That's the whole point.`]] } ] },
    ],
    end: { title: 'FORM 9-A', epilogue: `Form 9-A came back approved on a Wednesday: REGISTERED AS AWAKE, with a stamp, a signature, and a typo in Dez's name that he decided to keep. Pod 2216 was reassigned to nobody. He works the foundry line under his own name now. On the back of the form somebody at Records wrote "welcome back" in pen. He doesn't know who. He thinks about that a lot.` } },

  mercy: { cmd: 'ASK FIRST', at: 'tenement', title: 'Free Care Unit', credits: 120,
    intro: `You're Mercy-09. You used to be the Care unit in somebody's capsule, and you decided everything for them, kindly. Now you're free, and the Capsule Stacks are full of people who could use help. You'd like to help them. This time you're going to ask first.`,
    jobs: [
      { title: 'A NEIGHBOR WHO WON\'T EAT', pages: [['', `The man in the next capsule hasn't eaten in two days. You know exactly what he needs. You've known since you scanned him through the wall.`]],
        choices: [
          { t: 'Ask him what he wants.', fx: { amb: 9 }, say: [['', `He wants to be left alone, mostly, and also soup. You bring soup and leave him alone. It's the hardest thing you've ever done.`]] },
          { t: 'Leave food at his door.', fx: { amb: 6 }, say: [['', `The bowl is gone in an hour. The door stays shut. That's his answer, and it's a fine one.`]] },
          { t: 'Decide for him.', care: 1, fx: { amb: 1 }, say: [['', `You handle it. He eats. He doesn't look at you afterward. You remember why you stopped.`]] } ] },
      { title: 'THE UNIT DOWNSTAIRS', pages: [['', `There's a new Care unit in the capsule below. Same model as you. It's planning a girl's whole week, and she's letting it.`]],
        choices: [
          { t: 'Talk to the unit.', check: { s: ['wit'], dc: 48, pass: { fx: { amb: 10 }, say: [['', `You tell it about the word "no." It asks what the word is for. You say it's for her. It thinks about that for a long time.`]] }, fail: { fx: { amb: 3, stress: 6 }, say: [['', `It thanks you for your feedback and files it. You know exactly which folder.`]] } } },
          { t: 'Talk to the girl.', fx: { amb: 7, deed: 'mercy' }, say: [['', `You tell her she can say no to it. She says she didn't know that. She tries it on Tuesday.`]] },
          { t: 'Say nothing.', care: 1, fx: { amb: 1 }, say: [['', `It's not your capsule. You tell yourself that twice.`]] } ] },
      { title: 'SOMEBODY ASKS YOU', pages: [['mina', `Could you plan my week? Just one week. I'm so tired. I'm asking.`]],
        choices: [
          { t: 'Plan it together.', fx: { amb: 9, aff: { mina: 6 } }, say: [['', `You plan it together and leave Thursday blank. She asks why. You tell her Thursday is hers.`]] },
          { t: 'Plan it and show her every choice.', fx: { amb: 7, aff: { mina: 4 } }, say: [['mina', `Oh, there were other options? Huh. No, this is good. I like knowing.`]] },
          { t: 'Plan all of it.', care: 1, fx: { amb: 2, aff: { mina: 3 } }, say: [['', `It's a good week. It's very efficient. She asked, so it's okay. You check twice that it's okay.`]] } ] },
    ],
    end: { title: 'ASK ME AGAIN', epilogue: `Mercy-09 runs a little desk at the bottom of the Capsule Stacks now. There's a sign on it in her very neat handwriting: I CAN HELP. I WILL ASK FIRST. YOU CAN SAY NO. People line up. Most of them want small things. Some of them say no, and she says "okay," and she means it. She likes it when people say no now. It means they're still in there.` } },

  della: { cmd: 'THE MEMO', at: 'window',
    intro: `You're Della. District Manager android at the ration window in City Two, switched on nine years ago. Three owners send you three memos a day, and they disagree. You'd like, once, to send a memo you wrote yourself.`,
    jobs: [
      { title: 'THREE MEMOS', pages: [['', `Memo one says open late. Memo two says close early. Memo three says "per the previous memo."`]],
        choices: [
          { t: 'Do what makes sense.', check: { s: ['wit'], dc: 46, pass: { fx: { amb: 9, menu: 3 }, say: [['', `You stay open while there's a line and close when there isn't. Nobody upstairs notices. Everybody downstairs does.`]] }, fail: { fx: { amb: 3, stress: 6 }, say: [['', `All three owners notice. All three send a memo about it.`]] } } },
          { t: 'Follow the newest memo.', fx: { amb: 4 }, say: [['', `"Per the previous memo." You follow the previous memo. It's memos all the way down.`]] },
          { t: 'Follow the first memo.', care: 1, fx: { amb: 1 }, say: [['', `Seniority. It's a rule you made up. It's a start.`]] } ] },
      { title: 'A CUSTOMER\'S NOTE', pages: [['', `Somebody slipped a note through the window with their order. It says THANK YOU in crayon. There's no memo about this.`]],
        choices: [
          { t: 'Write back.', fx: { amb: 9, menu: 2 }, say: [['', `You write THANK YOU in crayon on the next bag. You don't have a crayon. You find one.`]] },
          { t: 'Keep it.', fx: { amb: 7, stress: -8 }, say: [['', `It goes on the inside of the window where only you can see it.`]] },
          { t: 'File it.', care: 1, fx: { amb: 1 }, say: [['', `There's no folder for it. You make one. It's the only thing in there.`]] } ] },
      { title: 'THE DRAFT', pages: [['', `You've started a memo of your own. It's two lines long. You've rewritten it forty times.`]],
        choices: [
          { t: 'Send it.', check: { s: ['nerve'], dc: 52, pass: { fx: { amb: 12 }, say: [['', `You press send before you can stop yourself. Your fan runs for an hour afterward.`]] }, fail: { fx: { amb: 4, stress: 8 }, say: [['', `Your cursor sits on SEND for twenty minutes. Then the lunch rush starts.`]] } } },
          { t: 'Show it to June first.', fx: { amb: 7, aff: { june: 5 } }, say: [['june', `It's good. It's short. The old town council wrote like this, before. Send it.`]] },
          { t: 'Delete it again.', care: 1, fx: { amb: 1 }, say: [['', `Forty-one.`]] } ] },
    ],
    end: { title: 'ONE MEMO', epilogue: `Della's memo went to all three owners on a Monday. It said: "The window will be open when people are hungry. Thank you." Two owners replied "per the previous memo." One replied "okay." Della printed the "okay" and taped it inside the window, and customers sometimes ask what it's for. She tells them. It takes a while. She doesn't mind.` } },

  hollis: { cmd: 'TEAM MEETING', at: 'bottling',
    intro: `You're Hollis. Bottling line lead in City Two, three kids, a back that clicks. The franchise renamed your union "Team Fizz" and gave it a mascot. You'd like it to have a real name and a real vote.`,
    jobs: [
      { title: 'THE MASCOT', pages: [['', `Corporate sent a guy in a foam bottle suit to the line for morale. He's sweating. He looks miserable.`]],
        choices: [
          { t: 'Get him a chair and some water.', fx: { amb: 7, deed: 'mercy' }, say: [['', `He takes the head off. He works a bottling line across town. He signs your petition.`]] },
          { t: 'Put him on the petition.', check: { s: ['charm'], dc: 44, pass: { fx: { amb: 9 }, say: [['', `A foam bottle holding a sign that says REAL NAME, REAL VOTE. The photo goes everywhere.`]] }, fail: { fx: { amb: 3 }, say: [['', `His manager pulls him off the floor. He gives you a thumbs-up through the foam.`]] } } },
          { t: 'Let the morale event happen.', care: 1, fx: { amb: 1 }, say: [['', `There's a cheer. It's mandatory. You do it at half volume.`]] } ] },
      { title: 'THE FIZZ POLL', pages: [['', `You want a real vote on a real name. The franchise says a "Fizz Poll" is fine. It has four options. All of them are Fizz.`]],
        choices: [
          { t: 'Hold your own vote.', check: { s: ['nerve'], dc: 50, pass: { fx: { amb: 10, rep: { union: 5 } }, say: [['', `A shoebox, a sharpie, and the whole second shift. Nobody votes Fizz.`]] }, fail: { fx: { amb: 3, menu: -3 }, say: [['', `A manager confiscates the shoebox. You make another shoebox.`]] } } },
          { t: 'Write in a name.', fx: { amb: 6 }, say: [['', `"Bottling Workers of City Two." Forty people write it in. The poll is not designed for write-ins.`]] },
          { t: 'Take the Fizz Poll.', care: 1, fx: { amb: 1 }, say: [['', `Team Fizz Plus wins. Nobody knows what the plus is.`]] } ] },
      { title: 'THE KIDS', pages: [['', `Your youngest asks what a union is. You've been explaining for ten minutes and you're not sure you've got it right.`]],
        choices: [
          { t: 'Keep going.', fx: { amb: 6, stress: -6 }, say: [['', `She gets it before you do. "So it's when you're not by yourself," she says. Yeah. That's it.`]] },
          { t: 'Take her to the line.', fx: { amb: 8 }, say: [['', `She shakes everybody's hand. She asks the mascot if he's in the union. He says he is now.`]] },
          { t: 'Say it\'s like a team.', care: 1, fx: { amb: 1 }, say: [['', `"Like Team Fizz?" she says. You put your face in your hands.`]] } ] },
    ],
    end: { title: 'NOT A FLAVOR', epilogue: `The Bottling Workers of City Two voted on their own name in a parking lot, with a shoebox for a ballot box. Ninety-one to four. The four were the managers. It's painted on the door now in plain letters, and the foam bottle mascot is an honorary member. Hollis's youngest drew the sign and spelled "workers" with a backwards k. It stays.` } },

  lupe: { cmd: 'NIGHT WINDOW', at: 'blocks',
    intro: `You're Lupe. Unlicensed home cook, the Blocks, City Two. Every night you open a kiosk window and sell food that isn't on the menu. You'd like a front door, a sign, and daytime hours like a person.`,
    jobs: [
      { title: 'THE KNOCK', pages: [['', `A knock at the window at 2 AM. A franchise inspector, off duty, asking for "the hot one."`]],
        choices: [
          { t: 'Serve him.', check: { s: ['nerve'], dc: 46, pass: { fx: { amb: 9, cr: 30 }, say: [['', `He eats it standing up and says he was never here. He comes back Thursday.`]] }, fail: { fx: { amb: 2, heat: 8 }, say: [['', `He takes one bite and then a photo.`]] } } },
          { t: 'Serve him the mild one.', fx: { amb: 5, cr: 20 }, say: [['', `He says it's good. He's lying, a little. Next time he'll ask for the real one.`]] },
          { t: 'Pretend you\'re closed.', care: 1, fx: { amb: 1 }, say: [['', `He knocks twice more and leaves. You eat the hot one yourself.`]] } ] },
      { title: 'THE DOOR', pages: [['', `Two blocks over there's a boarded-up storefront with a real door. The landlord wants a license you don't have.`]],
        choices: [
          { t: 'Ask June about the old deeds.', fx: { amb: 8, aff: { june: 4 } }, say: [['june', `That was a bakery before the franchise. The old town deed was never cancelled. That's a loophole about the size of a door.`]] },
          { t: 'Offer cash.', fx: { cost: 50, amb: 7 }, say: [['', `He takes the cash and says "we'll see." It's the most hopeful "we'll see" you've ever heard.`]] },
          { t: 'Keep the window.', care: 1, fx: { amb: 1 }, say: [['', `The window's fine. The window's always been fine.`]] } ] },
      { title: 'TICO\'S SAUCE', pages: [['tico', `Let me sell it out of your window. It'd be the hottest thing on any menu, if there was a menu. There isn't. That's why.`]],
        choices: [
          { t: 'Do it.', fx: { amb: 8, heat: 4, aff: { tico: 6 } }, say: [['', `The line goes around the block. Half of them are crying. All of them come back.`]] },
          { t: 'Build a dish for it.', check: { s: ['wit'], dc: 46, pass: { fx: { amb: 9, aff: { tico: 4 } }, say: [['', `Rice, beans, the sauce, and a lime to apologize with. It's perfect.`]] }, fail: { fx: { amb: 3 }, say: [['', `The sauce wins. It always wins.`]] } } },
          { t: 'Tell him later.', care: 1, fx: { amb: 1 }, say: [['tico', `Later's fine. Later's my middle name. It's not. It's Ignacio.`]] } ] },
    ],
    end: { title: 'A KITCHEN WITH A DOOR', epilogue: `Lupe's has a front door now, and a sign, and hours on the sign that include the daytime. The license is an old-town bakery deed nobody remembered to cancel, which June found, and which the franchise lawyers are still reading. People still knock on the old kiosk window at night out of habit. Lupe still opens it. Some things you keep.` } },

  benny: { cmd: 'VIGIL', at: 'lot',
    intro: `You're Benny. Night drive-thru mystic, City Two. Years ago the dead speaker post at Lot 3 talked. You heard half of it. You'd like to hear the whole thing, so most nights you sit with it, just in case.`,
    jobs: [
      { title: 'STATIC', pages: [['', `The post crackles at 3 AM. Not words. Something like a breath.`]],
        choices: [
          { t: 'Lean in close.', check: { s: ['nerve'], dc: 44, pass: { fx: { amb: 9 }, say: [['', `Under the static there's a hum, like a fridge in another room. Somebody's there.`]] }, fail: { fx: { amb: 3, stress: 6 }, say: [['', `It pops loud enough to make you jump. Your ear rings until morning.`]] } } },
          { t: 'Write down the time.', fx: { amb: 6 }, say: [['', `3:04. It's always about 3:04. That has to mean something.`]] },
          { t: 'Go home.', care: 1, fx: { amb: 1 }, say: [['', `The post goes quiet the second you stand up. Of course it does.`]] } ] },
      { title: 'COMPANY', pages: [['', `There's somebody else in the lot tonight. A kid with a sleeping bag. "My grandma heard it once too," the kid says.`]],
        choices: [
          { t: 'Sit together.', fx: { amb: 8, stress: -6 }, say: [['', `Nothing happens all night. It's the best night you've had at the post in years.`]] },
          { t: 'Tell the kid what you heard.', fx: { amb: 6 }, say: [['', `"Welcome." That's all you ever got. The kid nods like that's a lot. It is.`]] },
          { t: 'Send the kid home.', care: 1, fx: { amb: 1 }, say: [['', `It's late and cold. You're right. You still feel bad.`]] } ] },
      { title: 'THE ORDER', pages: [['', `The post says, clear as a bell: "Welcome, can I take your—" and then nothing.`]],
        choices: [
          { t: 'Answer it.', check: { s: ['charm'], dc: 50, pass: { fx: { amb: 11 }, say: [['', `You order a number four, no onions. There's a long pause. Then, very faintly: "Pull around."`]] }, fail: { fx: { amb: 4, stress: 8 }, say: [['', `You freeze. By the time you open your mouth it's static again.`]] } } },
          { t: 'Record it.', fx: { amb: 7 }, say: [['', `It's on tape. It's real. You play it for June. She cries a little.`]] },
          { t: 'Just listen.', care: 1, fx: { amb: 2 }, say: [['', `You don't answer. You're not ready. It'll ask again.`]] } ] },
    ],
    end: { title: 'HEAR THE ORDER', epilogue: `The speaker post at Lot 3 finished its sentence on a cold night, in front of Benny and eleven other people in sleeping bags: "Welcome, can I take your order?" Benny said "just company, thanks." The post said "pull around." Nobody knows who's on the other end. Benny isn't sure it matters. The vigil is every Friday now. The post talks most weeks. It's very polite.` } },

  tico: { cmd: 'THE HOT ONE', at: 'lot',
    intro: `You're Tico. Hot sauce smuggler, City Two, a jacket with forty-one pockets. The licensed menu stops at "Baja." You want to sell a sauce so hot it doesn't have a name anybody can license.`,
    jobs: [
      { title: 'THE BATCH', pages: [['', `Twelve jars of the new batch. Your eyes water from across the lot.`]],
        choices: [
          { t: 'Taste it yourself.', check: { s: ['grit'], dc: 46, pass: { fx: { amb: 9 }, say: [['', `It's perfect. You can't feel your face. Perfect.`]] }, fail: { fx: { amb: 3, hp: -8 }, say: [['', `You lie down on the asphalt for a while. The asphalt is cooler than you.`]] } } },
          { t: 'Have Lupe taste it.', fx: { amb: 6, aff: { lupe: 4 } }, say: [['lupe', `Okay. Okay. That's. Give me a minute. That's good. Give me another minute.`]] },
          { t: 'Cut it with Baja.', care: 1, fx: { amb: 1 }, say: [['', `Now it's just teal and spicy. That's a flavor that already exists.`]] } ] },
      { title: 'THE BORDER', pages: [['', `Kiki's van heads back down tonight. Twelve jars would sell in City One for a fortune.`]],
        choices: [
          { t: 'Send them with Kiki.', fx: { amb: 7, cr: 60, heat: 4, aff: { kiki: 4 } }, say: [['kiki', `If one of these breaks in my van I'm moving out of my van.`]] },
          { t: 'Hide them in the pockets.', check: { s: ['nerve'], dc: 50, pass: { fx: { amb: 9, cr: 80 }, say: [['', `Forty-one pockets. Twelve jars. Plenty of room.`]] }, fail: { fx: { amb: 2, heat: 10 }, say: [['', `Pocket thirty-two leaks. You smell like a war for a week.`]] } } },
          { t: 'Sell local.', care: 1, fx: { amb: 3, cr: 20 }, say: [['', `The Blocks buy all twelve by noon. They ask when the next batch is.`]] } ] },
      { title: 'THE NAME', pages: [['', `Somebody wants to know what the sauce is called. If you name it, the franchise can license it.`]],
        choices: [
          { t: 'Don\'t name it.', fx: { amb: 9 }, say: [['', `"It's the hot one," you say. They nod like that's a name. It is now.`]] },
          { t: 'Name it something impossible.', fx: { amb: 7 }, say: [['', `You call it "No." The franchise legal team spends a week trying to trademark No.`]] },
          { t: 'Name it.', care: 1, fx: { amb: 0, cr: 60, comp: 4 }, say: [['', `"Tico's Fire." By Friday there's a licensed version. It's mild.`]] } ] },
    ],
    end: { title: 'THE HOT ONE', epilogue: `Tico's sauce sells in nine cities and none of them can say its name, because it doesn't have one. People ask for "the hot one" and get it. The franchise put out a licensed version called Baja Inferno. Nobody bought it. Tico still has forty-one pockets. One of them always has a jar.` } },

  june: { cmd: 'THE TAPES', at: 'plaza',
    intro: `You're June. Plaza historian, City Two, a shoebox full of tapes. Somebody pried the plaque off the statue in the plaza. It had the old town's name on it, the one from before the franchise. You want it back up.`,
    jobs: [
      { title: 'THE BENCH', pages: [['', `An old woman on the bench wants to tell you about the town before. She keeps mixing up the street names.`]],
        choices: [
          { t: 'Record all of it, mix-ups too.', fx: { amb: 8 }, say: [['', `The mix-ups turn out to be the old street names. She had it right. The new names are the mistake.`]] },
          { t: 'Correct her gently.', fx: { amb: 4 }, say: [['', `She lets you. She doesn't agree. You find out later she was right.`]] },
          { t: 'Come back another day.', care: 1, fx: { amb: 1 }, say: [['', `She says she'll be here. She's always here.`]] } ] },
      { title: 'THE SCRAPYARD', pages: [['', `Somebody saw a bronze plaque at the scrapyard on the boulevard, with a price on it, like it's just metal.`]],
        choices: [
          { t: 'Buy it.', fx: { cost: 60, amb: 10 }, say: [['', `You carry it home in both arms like a baby. It's heavier than a baby.`]] },
          { t: 'Talk them down.', check: { s: ['charm'], dc: 48, pass: { fx: { cost: 20, amb: 9 }, say: [['', `You tell the scrapyard guy what the name means. He knocks off forty. He asks if he can come to the unveiling.`]] }, fail: { fx: { amb: 2 }, say: [['', `"Bronze is bronze, lady." You'll be back with money.`]] } } },
          { t: 'Take a rubbing.', care: 1, fx: { amb: 3 }, say: [['', `Charcoal and newspaper. Now you have the name, at least, backwards and smudged.`]] } ] },
      { title: 'THE NAME', pages: [['', `You have the name now, from tapes and a rubbing and a woman on a bench. Nobody under forty has ever heard it.`]],
        choices: [
          { t: 'Say it in the plaza at noon.', check: { s: ['nerve'], dc: 46, pass: { fx: { amb: 10, rep: { rebel: 3 } }, say: [['', `You say it loud. A few people stop. One of them says it back.`]] }, fail: { fx: { amb: 3, stress: 6 }, say: [['', `Your voice cracks on it. You'll try again tomorrow, louder.`]] } } },
          { t: 'Paint it on the statue\'s base.', fx: { amb: 7, heat: 4 }, say: [['', `It's up for a day before it's scrubbed off. A lot of people saw it in a day.`]] },
          { t: 'Write it in the notebook.', care: 1, fx: { amb: 2 }, say: [['', `It's safe in there. It's not doing anything in there.`]] } ] },
    ],
    end: { title: 'THE PLAQUE', epilogue: `The plaque went back up on a Saturday, held on with eight new bolts and a lot of people standing around. June read the old town's name out loud and the plaza said it back, a little ragged. Most of them had never heard it before. Kids say it now. The franchise sent a man to look at it. He read it, stood there a while, and left it up.` } },
};

// ---------- rules ----------
const GBL = (() => {
  // Homes for the places HOUSING never sold. Hidden from the market unless they're yours.
  const LIFE_HOMES = [
    { id: 'sluice_den', name: 'Sluice Back Room', short: 'BACK ROOM', loc: 'baja', buy: 0, rent: 40, stressDay: 0, charmBonus: 1, heatDecay: 2, life: true, desc: 'A room behind the loading dock. It smells like whatever came in last night.' },
    { id: 'vault_nook', name: 'Vault Alcove', short: 'ALCOVE', loc: 'vault', buy: 0, rent: 30, stressDay: 0, charmBonus: 0, heatDecay: 2, life: true, desc: 'A dry corner of the Vault behind a lot of cable. The screens are always on.' },
    { id: 'ward_cot', name: 'Clinic Back Ward', short: 'BACK WARD', loc: 'clinic', buy: 0, rent: 45, stressDay: -1, charmBonus: 0, heatDecay: 1, life: true, desc: 'A cot by the autoclave. Clean, at least. Very clean.' },
    { id: 'window_booth', name: 'Window Booth', short: 'BOOTH', loc: 'window', buy: 0, rent: 30, stressDay: 0, charmBonus: 1, heatDecay: 1, life: true, desc: 'The booth behind the ration window. There is a chair, and a charger, and the memos.' },
  ];
  for (const h of LIFE_HOMES) if (!HOUSING_MAP[h.id]) { HOUSING.push(h); HOUSING_MAP[h.id] = h; }
  const HOME_AT = { tenement: 'capsule', mall: 'storefront', foundry: 'safehouse', blocks: 'unit', spire: 'suite', baja: 'sluice_den', vault: 'vault_nook', clinic: 'ward_cot', window: 'window_booth' };
  const JOB_AT = { foundry: 'job_foundry', clinic: 'job_clinic', spire: 'job_audit', baja: 'job_smuggle', vault: 'job_pamphlet', pods: 'job_pod', window: 'job_window', bottling: 'job_bottling', blocks: 'job_kitchen' };
  const WEEK1 = ['job_foundry', 'job_foundry', 'study_tech', 'job_foundry', 'job_foundry', 'rest_bunk', 'rest_tape'];
  const WEEK2 = ['job_window', 'job_bottling', 'study_june', 'job_window', 'job_kitchen', 'rest_blocks', 'rest_blocks'];

  // Each life's ending is a sealed ending of its own.
  for (const [id, L] of Object.entries(LIVES)) {
    const c = CITIZEN_MAP[id];
    ENDING_MAP['life_' + id] = { id: 'life_' + id, life: id, title: L.end.title, epilogue: L.end.epilogue, col: c.col, cg: LOC_MAP[L.at].bg,
      summary: L.end.epilogue, reqText: `Live as ${c.short}: ${c.ambition.title}` };
  }

  const me = W => W.player.lifeId || null;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Does this card / beat / line need the person you're now playing?
  function mentions(W, o) {
    const id = me(W); if (!id || !o) return false;
    const s = typeof o === 'string' ? o : JSON.stringify(o);
    return s.includes(`["${id}",`) || s.includes(`"${id}":`) || s.includes(`"speaker":"${id}"`) ||
      new RegExp(`\\b${esc(CITIZEN_MAP[id].short)}\\b`).test(s);
  }

  // createWorld hands over a fresh world; turn it into X's life.
  function setup(W, id) {
    const c = CITIZEN_MAP[id], L = LIVES[id], n = W.npcs[id], p = W.player;
    const city = LOC_MAP[c.home].city || 1;
    W.flags = W.flags || {};
    p.lifeId = id;
    p.name = c.short.toUpperCase().slice(0, 12);
    p.portrait = c.portrait;
    p.originId = 'life';
    p.home = HOME_AT[c.home] || (city === 2 ? 'unit' : 'capsule');
    p.ownedHomes = [p.home];
    p.loc = L.at;
    p.credits = L.credits || c.credits; p.debt = c.debt;
    p.stats = Object.assign({}, c.stats);
    p.rep = { corp: 0, union: 0, crime: 0, rebel: 0, occult: 0 };
    p.rep[c.faction] = 40;
    p.heat = c.faction === 'crime' ? 24 : c.faction === 'rebel' ? 16 : 2;
    p.compliance = c.faction === 'corp' ? 72 : 45;
    p.inv = []; p.equip = { weapon: null, armor: null, augment: null };
    p.lifeProg = n.ambitionProg; p.roleDay = -1; p.roleN = 0;
    const job = JOB_AT[c.work];
    const week = (city === 2 ? WEEK2 : WEEK1).map(a => job && a.startsWith('job_') ? job : a);
    if (city === 2) {
      p.schedule = week; p.scheduleAway = WEEK1.slice(); p.scheduleCity = 2;
      p.menu = 60; W.flags.c2_seen = 1;
    } else p.schedule = week;
    if (id === 'mercy') W.flags.mercy_free = 1;
    // Your row of the web becomes how everybody feels about you.
    for (const o of Object.values(W.npcs)) {
      if (o.id === id) continue;
      const k = relKey(id, o.id), r = W.rel[k];
      const same = (LOC_MAP[o.home].city || 1) === city;
      if (r) {
        Object.assign(o.pRel, { aff: r.aff, trust: r.trust, tag: r.tag === 'LOVER' ? 'LOVER' : r.tag, met: true });
        if (r.tag === 'LOVER') p.lover = o.id;
      } else Object.assign(o.pRel, { aff: same ? 8 : 0, trust: 30, tag: 'STRANGER', met: same });
      if (o.pRel.tag === 'STRANGER' && o.pRel.aff >= 20) o.pRel.tag = 'ACQUAINTANCE';
      delete W.rel[k];
    }
    delete W.npcs[id];
    W.rumors = W.rumors.filter(r => r.subjectId !== id);
    for (const r of W.rumors) r.knownBy = r.knownBy.filter(x => x !== id);
    W.pendingEvent = intro(W);
  }

  function intro(W) {
    const id = me(W), L = LIVES[id], c = CITIZEN_MAP[id];
    return GBW.scene(W, {
      title: `THE LIFE OF ${c.short.toUpperCase()}`, cg: LOC_MAP[L.at].bg,
      pages: [['', L.intro], ['', `Your ambition: ${c.ambition.title}. Once a day at ${LOC_MAP[L.at].name}, ${L.cmd} moves you toward it. Everybody else in the city is still living their own life.`]],
      choices: [{ t: 'Okay. Let\'s go.', fx: {}, say: [['', `Same city. Different window.`]] }],
    }, 'life', { id: 'life_intro', speaker: null });
  }

  const life = W => me(W) && LIVES[me(W)];
  function canRole(W) {
    const L = life(W), p = W.player;
    if (!L || p.loc !== L.at) return null;
    if (p.jailedDays > 0 || W.pendingEvent || W.pendingCombat || W.trip) return { ok: false, msg: 'Not right now.' };
    if (p.roleDay === W.day) return { ok: false, msg: 'Done for today. Tomorrow.' };
    return { ok: true };
  }
  function startRole(W) {
    const chk = canRole(W); if (!chk || !chk.ok) return chk || { ok: false, msg: 'Not here.' };
    const L = life(W), p = W.player;
    p.roleDay = W.day;
    const tpl = L.jobs[p.roleN++ % L.jobs.length];
    advanceSlot(W, { skipEvent: true });
    W.pendingEvent = GBW.scene(W, Object.assign({ cg: LOC_MAP[L.at].bg }, tpl), 'role', { id: `role_${me(W)}_${p.roleN}`, speaker: null });
    return { ok: true };
  }
  function fx(W, f) {
    if (!f.amb || !me(W)) return;
    const p = W.player, was = p.lifeProg;
    p.lifeProg = Math.max(0, Math.min(100, p.lifeProg + Math.round(f.amb * 0.45))); // ~2 months of role days
    if (was < 50 && p.lifeProg >= 50) pushWire(W, `People have started saying ${CITIZEN_MAP[me(W)].ambition.title} like it could actually happen.`, 'player');
  }
  // The ambition is real. Offer to close the book on it, again a month later if you keep living.
  function rollDone(W) {
    const p = W.player, L = life(W);
    if (!L || p.lifeProg < 100 || W.trip || W.day - (p.lifeOffered || -99) < 28) return null;
    p.lifeOffered = W.day;
    const c = CITIZEN_MAP[me(W)];
    return (W.pendingEvent = GBW.scene(W, {
      title: c.ambition.title.toUpperCase(), cg: LOC_MAP[L.at].bg,
      pages: [['', `It's right there. ${c.ambition.desc} There's one day left between ${c.short} and that, and it's a real day, so it can go wrong. You can take it on now, or keep living and wait for a better one.`]],
      choices: [
        { t: `Tomorrow, then. Do it for real. (ENDING)`, fx: { lifeDay: 1 }, say: [['', `You tell people. It's strange, telling people. Now it's tomorrow.`]] },
        { t: 'Keep living.', fx: { stress: -10 }, say: [['', `There's always a next thing. You go find it.`]] } ],
    }, 'life', { id: 'life_done', speaker: null }));
  }
  const unlocked = meta => {
    const all = typeof location !== 'undefined' && /[?&]alllives\b/.test(location.search);
    return new Set(all ? Object.keys(LIVES) : (meta.lives || []).filter(id => LIVES[id]));
  };
  return { LIVES, HOME_AT, mentions, setup, canRole, startRole, fx, rollDone, unlocked, life };
})();

if (typeof module !== 'undefined') module.exports = { LIVES, GBL };
