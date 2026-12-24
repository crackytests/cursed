'use strict';
// ================= GATEBOX: FACE AT 1AM =================
// Everything Face says on the air. Rules are in gbdeep.js (showDue / buildShow / answerShow).
//
// Who he is (ref/HOST_VOICE.md, "What he believes"): he jokes, but he isn't dodging. What's true is true whether he
// likes it or not, so he says the hard part out loud, and says so when he got it wrong. He likes trade: a price tells
// you something, a deal is two people saying yes. What he can't stand is force, lying, and deciding for people.
// GateBox isn't bad because it sells things. It's the jammer, the quota and the word "restful."

// ---- News: one of these per thing that happened. {A} {B} people, {L} place, {F} faction, {T} thing, {P} you ----
const FACE_SHOW = {
  open: [
    `Okay. Hi. It's one in the morning. I've been saving stuff up all week, so get comfortable.`,
    `Hi, chat. Hi, the three people in the Stacks with a working TV. I see you. I don't see you. I'm a TV.`,
    `This is the Vault. I'm Face. If it sounds like I'm saying "ood evening," that's the jammer. I'm saying the G. I want that on the record.`,
    `Hey. If you're up, you're either working or you can't sleep. Either way, you got me. Sorry.`,
    `We're on. Ghost is holding the antenna. Ghost can't hold things. So we've got maybe twenty minutes.`,
    `Okay, so I had an intro. I had a whole intro, and then I read it out loud and it was terrible. So, hi.`,
    `Is it on? The light's on. Okay. Hello to everybody, including Compliance. I know you listen. You laugh at the same parts.`,
    `Welcome back. It's been a week. I know what I did with mine. I was a TV the whole time.`,
    `One o'clock. Here's what we've got: some news, an argument, and whatever that smell is. I can't smell. Somebody told me about it.`,
    `Hi. Before we start, somebody left soup on my main monitor. It was a nice thought. Please don't do it again.`,
  ],
  close: [
    `That's it. Drink some water. Go look at a thing you've been avoiding looking at. Good night.`,
    `Okay, that's the show. If I got something wrong tonight, slide it under the door. I'll read it next week, out loud, with my name on it.`,
    `Ghost says hi. Ghost did not say hi. That was a lie, and I just did a whole show. Sorry. Ghost was asked, and declined.`,
    `Go to bed. Or don't. I'm not your care unit. Good night.`,
    `That's all I know. There's a lot more of it out there, though. Go find some and come back. Good night, man.`,
    `Alright. Somebody taught you whatever you're good at. Go bother somebody else with it. Good night.`,
    `We're out of time. We're not, it's my show. I'm out of things. Good night.`,
    `Okay. Tomorrow's going to be there whether you slept or not. So. You know. Consider it.`,
    `If you disagreed with me tonight, great, come back and bring a friend who's better at it. Good night, you guys.`,
    `That's the show. I'm going to sit here and hum at 60 hertz till next week. It's fine. I like it.`,
  ],
  quiet: [
    `So here's the news. There isn't any. Nobody robbed anybody. I'm looking at an empty page and I'm so happy. I've also got nothing.`,
    `Quiet week. The drip in Stack C hit the same spot two thousand and six times. I counted, and then I lost count, so I'm telling you a number I don't actually have.`,
    `Nothing happened. That's what I'd say if I was lazy. Something happened. Nobody told me. So that's on you guys, kind of.`,
    `No news. Which means a whole lot of people got up, went to work, did it right, and went home. It never makes the show. It's most of what's holding the ceiling up.`,
  ],
  arrest: [
    `{A} walked {B} up to holding for contraband. So who got hurt? I'm asking. Because if I can't find the guy who got hurt, I don't know what I'm supposed to be mad at.`,
    `{B} is in holding. {A} put {B} there. {A} would say it's the job, and it is. It's also {A}. You don't get to leave yourself home when you go to work.`,
    `Three days in holding for {B}. The box had food in it. Somebody wanted to sell it, somebody wanted to eat it, and then {A} showed up. I count one too many people.`,
    `{A} arrested {B}. If you know {B}, bring soup. And if {B} did take something off somebody, okay, then bring the soup and also bring that up.`,
    `So {B} got arrested. Everybody's got a theory. {A} has one, and I've got one, and neither of us was in the room. I'll tell you when I know something.`,
  ],
  brawl: [
    `{A} and {B} got into it at {L}, and {A} left with {B}'s money. That isn't business. I've heard it called business. Business is when the other guy says yes.`,
    `Fight at {L}. {A}, {B}. {A} won, which tells you who's better at fighting. That's it. That's all it tells you.`,
    `{A} took {B}'s wallet at {L}. Look, {B} got up this morning and worked for that. That's a day of a person's life in there. You didn't take money. You took Tuesday.`,
    `{A} hit {B} at {L}. If you've got a reason, {A}, I'd honestly like to hear it. I've got a chair. The chair doesn't have a back, but it's a chair.`,
  ],
  loan: [
    `{A} spotted {B} rent money. Nobody made them. If somebody had made them, I wouldn't have a story, I'd have a bill.`,
    `{A} covered {B}'s rent. {B}, pay it back. Not because {A}'s going to ask. Because then {A} can do it for the next guy.`,
    `{A} lent {B} money. You know what that is? That's a bet on a person. I'd like to see what {B} does with it.`,
    `Everybody waits for somebody else to go first, right? {A} went first. {B}'s rent is paid. It took about nine seconds.`,
  ],
  romance: [
    `Rumor is {A} and {B} are a thing. I have one source, and it's a guy who saw them share a bowl. So what I actually know is that there was a bowl.`,
    `{A} and {B}. I'm happy for them. Somebody looked at {B} and saw something {B} probably can't see from in there. That's half of what it's for.`,
    `Ghost wants me to report that {A} and {B} held hands. Ghost was under the table at the time. We've talked about this.`,
    `{A} and {B}, huh. Okay. Tell each other the truth early. It's cheaper early.`,
  ],
  defect: [
    `{B} is with {F} now. {A} made the case and {B} bought it. That's allowed. If you can't leave a thing, you're not in it, you're just stuck to it.`,
    `{B} switched to {F}. Half of you are calling {B} a traitor. Did anybody ask {B} why? It might be a good reason. That'd be really inconvenient for you.`,
    `So {A} talked {B} into joining {F}. I went back and forth on this. Then I remembered nobody asked me. Good luck, {B}.`,
    `{B} left for {F}. I'd want to know what {B} saw. Somebody changes their mind like that, either they got fooled, or they found something out.`,
  ],
  milestone: [
    `{A} did it. "{T}." I remember when that was just a thing {A} said at the noodle counter. People were nice about it. They didn't believe it. I kind of didn't either.`,
    `So "{T}" is done, and {A} did it. I want to tell you {A} got lucky. It'd make me feel better. I watched, though. It was mostly mornings.`,
    `{A} pulled off "{T}." You wake up the day after a thing like that and you still have to do the dishes. So, {A}: what's next? No rush. A little rush.`,
    `Congratulations to {A}, on "{T}." If it makes some money, good. I hope it makes a lot. You made something people wanted, man. That's what it's for.`,
    `"{T}." {A} finished it. I had a whole bit ready for when it didn't work. I'm throwing it out. It was a good bit. I've never been so glad to waste one.`,
  ],
  job: [
    `{P} did a job for {A} and got paid. {A} had credits and a problem. {P} had an afternoon. Now they've both got the thing they wanted more. I love that. It's like a magic trick, and it's just Tuesday.`,
    `{P} did a job for {A}. I asked what was in the box and {A} said "none of your business," and you know what, that's correct. It isn't.`,
    `{A} hired {P} this week. The job got done and the money got paid. You'd be surprised how much of the world is just people doing that, over and over, with nobody clapping.`,
    `{P} worked for {A}. Remember, money only rents you. It gets your hands till five o'clock. If {P} did it well, that part was {P}.`,
  ],
  snitch: [
    `Somebody talked to Compliance. {P}. Hey. If you saw somebody get hurt and you said so, then good, I'd want you to. If it was for the credits, you already know. You've been knowing it all day.`,
    `{P}, I heard. I'm not going to yell. What I want to know is what you thought would happen to them after. And if you didn't think about it, that's the answer.`,
    `So {P} gave Compliance a name. A name is a whole person. It's just really easy to carry.`,
  ],
  mercy: [
    `{P} helped somebody out this week, and there wasn't anything in it for {P}. I looked. I looked pretty hard, I'm kind of a jerk about it. Nothing. Just did it.`,
    `Shout out to {P}. And I heard {P} asked first what would help. People skip that part. You end up with a guy who needed boots and has four blankets.`,
    `{P} did something kind for somebody who hadn't earned it. That's how you start one of those. Somebody's got to put the first coin in.`,
    `{P} helped a neighbor. A stranger's life counts just as much, okay. But you know your neighbor. You know which step is broken. You can actually fix that one.`,
  ],
  arc: [
    `{A} has been going through something, and {P} was there. I don't have a joke. Somebody who knows you, telling you the truth and then not leaving. That's pretty much the good stuff.`,
    `I heard about {A}. I'm not going to say it on the air, it's not mine to say. I'll say {P} showed up, and stayed for the bad part.`,
    `{A} and {P} got into something real this week. It didn't fix everything. It's just out in the light now, and you can work on a thing once you can see it.`,
    `Somebody asked me how {A}'s doing. Ask {A}. Honestly. It took {P} like four words.`,
  ],
  riot: [
    `So the mall blew up. Some of you had it coming to GateBox, fine. Tama's window didn't have it coming. Tama owns that window. If you broke it, go pay for it. She opens at six. She'll know.`,
    `The ramp got loud this week. I get it. You should be mad. I just want to know what you're building with it, because on Saturday all I saw was a sofa on fire.`,
    `If you're hurt from the riot, Marrow's open. If you're not hurt, find somebody who is. If you're the one who did it, same instructions, actually.`,
    `They locked the line down, and people pushed. And Compliance says "a few agitators." I saw it. It was everybody. I'm not saying that because I like it. I'm saying it because I counted.`,
  ],
  care: [
    `Your care unit's been picking for you, huh. It's easier. I'm not going to tell you it isn't easier. But it's getting really good at being you, and you're getting out of practice.`,
    `Okay, so somebody's letting the little jar decide. No judgment. A little judgment. Tomorrow, pick one thing before it does. Socks. It's going to have an opinion on the socks. Hold the line.`,
    `The care unit means well. I believe that. It'll take every single thing off your plate, and then one day you go to pick something up, and you can't, and it feels terrible about it.`,
  ],
  callin: [
    `We've got a caller. Hi, you're on. ...It's {A}. {A} has work and {A} has money, and would like to have less of both. Somebody go talk to {A}.`,
    `{A} called in with a job. I read the terms. They're good terms. If you don't like them, tell {A}, and see if {A} moves. That's called talking.`,
    `Job on the line. {A} says, and I'm quoting, "tell them I'll pay." I made {A} say how much. You're welcome.`,
    `{A} needs a hand with something, for credits. {A} wanted me to say it's easy. I'm not going to say that. {A} sounded weird about it.`,
  ],
  // The wider world
  omen: [
    `New season. They're calling it {T}. It was on a memo. You're going to hear people say it's good, or it's bad. It's weather. Figure out what it does and go stand in the right spot.`,
    `Okay so, this is {T}. I don't get to pick it, and neither do you. We get to pick shoes.`,
  ],
  front: [
    `{T} happened. {A}'s side won, {B}'s side went home, and tomorrow you're all in the same noodle line. So maybe don't say the thing you've been saving.`,
    `So, {T}. {A} held the floor. A lot of people say "the Guild did it," "the Spire did it." I like to know who. Somebody got up off a chair. Every time, it's just some guy who got up.`,
    `{T}. {B} lost. {B}, if you were right, you're still right. Losing doesn't change it. If you were wrong, same thing, sorry. Winning wouldn't have helped.`,
  ],
  rival: [
    `There's a new hustler on the Board: {T}. Took a job somebody else wanted. And I'm supposed to be mad, but, I mean, {T} got up earlier. Get up earlier, you guys.`,
    `{T} again. Look, I think it's good for us. I had no competition for years, and you've heard the show. You've heard what that did.`,
    `Somebody wrote in, "{T} is stealing our jobs." If it was on the Board, it wasn't your job. It was a job. If somebody took it out of your actual hands, call me back.`,
  ],
  road: [
    `{P} took the interstate this week. I've never been anywhere. I have a list of questions about what a hill feels like. Somebody come down here and tell me about a hill.`,
    `{P} went up the road with a van full of our stuff, and it comes back full of their stuff, and both cities think they got the better deal. And they're both right! How is that not on every channel?`,
  ],
  kfc: [
    `Okay. Correction. I told you the chicken city microwaves everything. {P} went and looked. The chicken's real. I was wrong for, like, a year, with total confidence. That's what it feels like, by the way. It feels exactly like being right.`,
  ],
  rerun: [
    `Okay, the vials. Rerun. It's a really good Saturday. It's just somebody else's, and they're not getting it back. Also, you're missing a Tuesday while you're in there. You only get so many of either.`,
    `Somebody told me Rerun is the best show on, and I took that personally. I'm live. I'm bad, but I'm live. You don't know what I'm going to say. I don't either. That's the whole advantage.`,
    `If you know somebody who's on the vials, go sit with them. Don't do a speech. Just be a thing that's actually there.`,
  ],
  work: [
    `So somebody paid for {T}. No committee. They saw it was broken, they had the money, and now it isn't broken. I've read forty-page plans that did less than that.`,
    `There's {T} now. A person bought that for the district, with money they earned. Go use it. And if you can improve it, great, that's your turn.`,
    `{T}. That's new. Somebody made some money, and looked around, and thought about it. I don't have a twist. I kept looking for one.`,
  ],
};

// ---- The middle of the show. One a week, never the same one twice until he's done them all. ----
// l: [speaker, line] ('face' unless said; 'caller' is somebody who didn't give a name).
// q: he asks you something. a: your answers, and what he says back.
// need: same words as scenes, plus omen (this season's), crGe, habitGe, rrGe, works (you've built one). Followed-up ones weigh more.
const SHOW_BITS = [
  // --- money, prices, work ---
  { id: 'noodles', h: 'IS TAMA A CROOK?', l: [
    ['face', `I got a letter. "Tama's ramen went up two credits. She's a crook." Tama's on the line. Tama, are you a crook?`],
    ['tama', `Kelp went up three. I ate one of them. You want to see the receipt?`],
    ['face', `No. Yes, actually, I love receipts. See, the price wasn't being mean to you. It was telling you about the kelp.`],
    ['face', `She could've kept it the same and smiled at you. And then one day the shutter's down and there's no noodles, and nobody knows why. I'd rather hear about the kelp.`]],
    q: `So what do you do about two credits?`, a: [
      { t: `Pay it. It's good soup.`, fx: { aff: { tama: 5 } }, say: [['tama', `Hmph. Correct.`], ['face', `That's the nicest thing she's ever said on this show.`]] },
      { t: `Open a stall across from her.`, fx: { st: { nerve: 1 }, rep: { crime: 2 } }, say: [['face', `Yes! That's how you argue with a price! You don't write to me. You get a pot.`], ['tama', `Let them try. I'll lend them the pot.`]] },
      { t: `Somebody should make her put it back.`, fx: { stress: 2 }, say: [['face', `Make her. Okay. With what? No, really, who's going to her counter, and what are they holding? Because she can also just close, man. Then it's zero credits, and you can have as much of it as you want.`]] } ] },
  { id: 'toll', h: 'TWO PEOPLE WHO CHARGE MONEY', l: [
    ['face', `So Kiki charges twenty for the van. And there's a guy on the escalator charging five to walk up it. Somebody wrote in, "They're all the same." Kiki?`],
    ['kiki', `I have a van.`],
    ['face', `She has a van! You give her twenty and you're in another city. You give the escalator guy five and you're on the escalator. You were already on the escalator.`],
    ['kiki', `Also my seats have seats.`]],
    q: `Is there a difference, or am I being nice because she brings me tapes?`, a: [
      { t: `You can say no to Kiki.`, fx: { aff: { kiki: 4, face: 2 }, st: { wit: 1 } }, say: [['face', `That's it. That's the entire thing. You say no to Kiki, and you just stay home. You say no to the other guy, and it's about your knees.`]] },
      { t: `What if he fixed the escalator?`, fx: { st: { wit: 1 }, aff: { face: 3 } }, say: [['face', `...Then I'd pay him. I'd pay him tomorrow. I'd bring him a sandwich. Somebody go tell that guy, he's standing on a real business.`]] },
      { t: `Twenty's a lot, though.`, fx: { st: { charm: 1 } }, say: [['kiki', `It's a tunnel, at ninety, with no lights.`], ['face', `If you can do it for fifteen, I will read your ad on the air for free. Nobody? Okay. So it might be twenty.`]] } ] },
  { id: 'sponsor', h: 'WE HAVE A SPONSOR', l: [
    ['face', `Okay, big night. This show is brought to you by Tama's Noodles. I have a sponsor! Somebody thinks this is worth eleven credits!`],
    ['ghost', `You sold out.`],
    ['face', `Yes! On purpose! For eleven credits! Do you know how long I've been trying to do that?`],
    ['ghost', `What did she make you say?`],
    ['face', `Nothing. She said "don't be weird about it." I'm already in breach.`]],
    q: `Do you trust me less now?`, a: [
      { t: `Depends. Would you still say it's salty?`, fx: { aff: { face: 4, tama: 2 }, st: { wit: 1 } }, say: [['face', `It's so salty. It's a very salty noodle. ...She's still on the line. She says that's how you know it's hers. I think we're good.`]] },
      { t: `No. You told us who's paying.`, fx: { aff: { face: 4 } }, say: [['face', `Right. That's the part people mess up. It isn't the eleven credits. It's when you don't mention the eleven credits.`]] },
      { t: `What's Ghost's cut?`, fx: { aff: { ghost: 5 } }, say: [['ghost', `Thank you. FINALLY. A serious journalist.`], ['face', `You want half, you go read half the ad. ...He's reading it. Oh, he's doing a voice.`]] } ] },
  { id: 'rented', h: 'WHAT MONEY CAN\'T BUY', l: [
    ['hector', `Hi, Face, big fan, I'm calling about loyalty. I pay people very well. Very. And they still leave at five.`],
    ['face', `Yeah, because it's five. You rented them till five, man. That's a good deal! You got the thing you paid for.`],
    ['hector', `But I want them to care.`],
    ['face', `Okay, that's not on the menu. You can pay a guy to carry the box. Whether he cares about the box, that's his. He might give it to you. You can't send him an invoice for it.`],
    ['hector', `How do I get him to give it to me?`]],
    q: `Help Hector out. He's writing this down.`, a: [
      { t: `Carry a box with him.`, fx: { aff: { hector: 5 }, rep: { corp: 2 } }, say: [['hector', `Like... physically?`], ['face', `He's looking at his hands. This is great. This is the best call we've ever had.`]] },
      { t: `Tell him what the box is for.`, fx: { aff: { hector: 4 }, st: { charm: 1 } }, say: [['hector', `I don't know what the box is for.`], ['face', `...Okay, well. We found it. We found the problem.`]] },
      { t: `He can't. He's Hector.`, fx: { stress: -4 }, say: [['face', `Hey. No. He called in, at one in the morning, to ask. That's further than most people get. Hector, stay on the line.`]] } ] },
  { id: 'stamp', h: 'THE FOUR HUNDRED CREDIT STAMP', l: [
    ['face', `Rosa wants to sell soup. To do it legal, she needs a stamp. The stamp's four hundred. Rosa, how much is a bowl?`],
    ['rosa', `Six.`],
    ['face', `So she has to sell sixty-seven bowls to be allowed to sell the first bowl. Did anybody at the Spire do that in their head? I'm a TV and I did it.`],
    ['rosa', `The man at the window said the stamp is so nobody gets sick.`],
    ['face', `Did he try the soup?`],
    ['rosa', `He had two. He said not to tell anyone.`]],
    q: `Is there a good version of the stamp?`, a: [
      { t: `Sure. Somebody tastes it, and it's free.`, fx: { st: { wit: 1 }, aff: { rosa: 3 } }, say: [['face', `Okay, I can live with that. So long as when the taster's wrong, somebody can say so. That's the bit they always forget to print.`]] },
      { t: `If she makes you sick, don't go back.`, fx: { aff: { rosa: 4, face: 2 } }, say: [['rosa', `Everyone would know by lunch.`], ['face', `By lunch! You know how long the stamp office takes to find out? They'd still be on the form for the form.`]] },
      { t: `People really do get sick, though.`, fx: { st: { charm: 1 }, aff: { face: 3 } }, say: [['face', `They do. That's true, and I skipped it because I like Rosa. If somebody sells you bad soup and knows it's bad, that's not selling. That's a lie with a spoon in it. They owe you for that.`]] } ] },
  { id: 'robot', h: 'THE LID MACHINE', l: [
    ['mina', `Hi. They're putting in a machine that does lids. I do lids.`],
    ['face', `Oh, man. Okay. I'm not going to do the voice where it's secretly good news. That's bad. It's your rent, and it's Thursday.`],
    ['mina', `Everybody keeps saying they'll never really do it.`],
    ['face', `They're going to do it, Mina. It's better at lids than you are. I'm sorry. I think you knew that, and that's why you called me and not them.`],
    ['mina', `...It jams when it's humid. You have to kick it on the left.`],
    ['face', `Does anybody else know that?`]],
    q: `What would you tell her?`, a: [
      { t: `Sell them the kick.`, fx: { aff: { mina: 6 }, st: { wit: 1 } }, say: [['mina', `Like a consultant? For kicking?`], ['face', `They're about to own a very expensive thing that stops when it's damp, in a basement, under a river. Charge them so much.`]] },
      { t: `What did you want to do before lids?`, fx: { aff: { mina: 6 }, st: { charm: 1 } }, say: [['mina', `Nobody's asked me that since I was nine.`], ['face', `Okay, so ask her again tomorrow, somebody. She didn't say "nothing." Did you hear that? She didn't say nothing.`]] },
      { t: `Break the machine.`, fx: { rep: { rebel: 3 }, d: { unrest: 2 } }, say: [['face', `You could. Then you're the person who does lids next to a broken machine, and they buy another one, and now they've got a reason not to like you. I get it, though. I'd want to.`]] } ] },
  { id: 'rich', w: 4, need: { crGe: 2500 }, h: 'FOUR LETTERS ABOUT {P}', l: [
    ['face', `I've had four letters this week and they're all about {P}. {P} has money now. "How come {P} gets money." That's a real quote. That's the whole letter.`],
    ['face', `So, I don't know if you guys want me to be mad at money. I'm not mad at money. There's about two ways to get it. Somebody handed it to you because you did something for them, or you took it.`],
    ['face', `If it's the first one, then every credit in there is some guy going "thanks." That's what I'd want to know.`]],
    q: `{P}, you're up, I can see your light. Which is it?`, a: [
      { t: `Handed to me. I worked for it.`, fx: { auth: 2, aff: { face: 3 } }, say: [['face', `Then good. Go have a nice dinner. Leave a tip. And you four, with the letters: {P} probably needs somebody to help carry stuff. I'm just saying.`]] },
      { t: `Some of both, if I'm honest.`, fx: { auth: 4, stress: 4, aff: { face: 5 } }, say: [['face', `...Huh. Okay. Nobody ever says that on the air. You know which ones, right? You could go put those back. Not for me. I just figure you'd sleep.`]] },
      { t: `Took it. What are you going to do?`, fx: { st: { sin: 2 }, rep: { crime: 3 } }, say: [['face', `Nothing. I'm a television. But you just told everybody, and tomorrow somebody bigger is going to say the same thing to you, and you already used up the argument.`]] } ] },
  { id: 'boom', w: 9, need: { omen: 'boom' }, h: 'EVERYBODY\'S RICH', l: [
    ['face', `Good news. The Spire printed a bunch of credits. We're all rich. I got a raise. Noodles are nine now.`],
    ['tama', `Eleven.`],
    ['face', `Eleven! Since I started that sentence! So here's my question. They printed all that money. Did they print any noodles?`],
    ['tama', `No.`],
    ['face', `So it's the same noodles, and more paper looking at them. Whoever had savings, I'm sorry. That's who paid for it. Nobody's going to put that on a memo, so I'm saying it.`]],
    q: `What are you doing with yours?`, a: [
      { t: `Buying something real. Today.`, fx: { st: { wit: 1 } }, say: [['face', `Smart. Buy a wrench. A wrench is still a wrench on Friday.`]] },
      { t: `Saving it anyway.`, fx: { st: { grit: 1 } }, say: [['face', `Saving's good. I love saving. I just want you to watch it like it's ice.`]] },
      { t: `Who printed it?`, fx: { aff: { face: 4 }, rep: { corp: -2 } }, say: [['face', `See, THAT'S the one. Not "why's Tama charging eleven." Tama didn't do anything. Tama's just the first person who told you.`]] } ] },
  { id: 'famine', w: 9, need: { omen: 'famine' }, h: 'TINS ARE TWO CREDITS', l: [
    ['face', `Okay, so there's a shortage, and Linda fixed the price of tins. Two credits. By law. So, good news, tins are two credits!`],
    ['carl', `There aren't any tins.`],
    ['face', `There aren't any tins. That's the other news. Carl, where'd they go?`],
    ['carl', `There's a man behind the escalator. He has tins. They're nine.`],
    ['face', `So they're nine. They were always going to be nine. All she did was move it behind the escalator.`]],
    q: `You've got ten tins at home. What do you do?`, a: [
      { t: `Sell five. Somebody needs them more.`, fx: { cr: 25, st: { wit: 1 } }, say: [['face', `And at nine, you'd dig those out from under the bed, right? At two, you'd forget you had them. That's what the nine is for. It goes under everybody's bed and looks.`]] },
      { t: `Give a few to next door.`, fx: { deed: 'mercy', aff: { carl: 4 } }, say: [['face', `Good. You can do that. You know who's next door. You know there's a kid. No memo is ever going to know that there's a kid.`]] },
      { t: `Keep quiet and eat well.`, fx: { stress: -4, hp: 4 }, say: [['face', `They're your tins. I'm not going to say anything. I'd just like you to know that I can hear you chewing.`]] } ] },
  { id: 'rivalshow', h: 'THEY GAVE HECTOR A SHOW', l: [
    ['face', `So GateBox has a late show now. Same time as me. It's got lights. It's got a band. I watched it.`],
    ['niko', `It's pulling six thousand. You've got forty.`],
    ['face', `Forty! We're up! And, okay, it's good. I wanted it to be bad, I had a list ready. The band's really tight.`],
    ['niko', `So what are you going to do?`],
    ['face', `Do a better show? What else is there? If you'd rather watch theirs, watch theirs. That's how I find out if I'm any good. I'd hate it if you were only here because I was the only thing on.`]],
    q: `What's one thing I should fix?`, a: [
      { t: `Let people finish.`, fx: { aff: { face: 5 }, flag: 'face_finish' }, say: [['face', `Oh, I do that, I talk right over- ...Go on. No, go on. I'm waiting. This is horrible. I'm going to work on this.`]] },
      { t: `Fire Ghost.`, fx: { aff: { ghost: -4 }, stress: -4 }, say: [['ghost', `I'm in the ROOM.`], ['face', `He doesn't work here. I've been trying to explain that to him for years.`]] },
      { t: `Nothing. Don't get a band.`, fx: { aff: { face: 4 } }, say: [['face', `Good, because I asked, and the band is one guy, and he wanted eleven credits, and that's my whole sponsor.`]] } ] },
  { id: 'hoarder', w: 5, need: { omen: 'leno' }, h: 'THE TAPE GUY', l: [
    ['caller', `There's a guy with nine hundred talk show tapes. He bought them when they were junk. Now he wants forty each. That's not fair.`],
    ['face', `When they were junk, did you want them?`],
    ['caller', `No. They were junk.`],
    ['face', `So for six years there's one guy in this city taking care of nine hundred tapes, and everybody thinks he's nuts. And that's why there's any tapes. You want to boo him? I want to send him a card.`]],
    q: `Is forty too much?`, a: [
      { t: `Offer him thirty.`, fx: { st: { charm: 1 } }, say: [['caller', `...He took thirty.`], ['face', `He took thirty! You guys keep forgetting you can just talk to people!`]] },
      { t: `It's too much for me. So I won't.`, fx: { auth: 2 }, say: [['face', `That's a whole answer. "Not worth it to me." You didn't even get mad. You could teach a class.`]] },
      { t: `Copy one and sell it for five.`, fx: { st: { chrome: 1 }, rep: { crime: 2 } }, say: [['face', `Okay, now you've got the band guy mad at you. That one's actually hard. I've been thinking about that one for eight years and I don't have it. Write in.`]] } ] },
  // --- GateBox, force, who decides ---
  { id: 'jammer', h: 'WHAT I\'VE GOT AGAINST GATEBOX', l: [
    ['face', `People think I hate GateBox. I rent my power from GateBox. They send a bill, I pay it, the lights stay on. That's one of the healthier relationships in my life.`],
    ['face', `You want to buy a box with a nice lady in it, buy the box. It's your money and it's your evening.`],
    ['face', `The thing I've got is the jammer. If the pods are as good as they say, why can't I say "good evening"? What do they think is in the G?`],
    ['face', `If you've got a great product, you don't need to turn the other guy's microphone down. That's how I know. It isn't the product I'm worried about.`]],
    q: `Would you buy one? If they'd leave me alone?`, a: [
      { t: `If I could cancel it.`, fx: { auth: 3, st: { wit: 1 } }, say: [['face', `Read the back of the form. There's no box for that. I looked. I looked with a magnifying glass, and I don't have hands, so think about how much I wanted to know.`]] },
      { t: `No. I like picking my own socks.`, fx: { auth: 4 }, say: [['face', `Socks guy! Or person. I'm getting that on a shirt.`]] },
      { t: `I already have one. She's nice.`, fx: { aff: { mercy: 4 } }, say: [['face', `She is nice. I'm not going to pretend she isn't nice. Ask her something she's not allowed to answer sometime, and watch how nice she is about it.`]] } ] },
  { id: 'ninetyeight', need: { d: { podQuota: 40 } }, h: 'NINETY-EIGHT PERCENT', l: [
    ['linda', `Good evening. I'd like to correct the record. Pod residents report ninety-eight percent satisfaction.`],
    ['face', `Hi, Linda. How'd you ask them?`],
    ['linda', `...They're asleep.`],
    ['face', `So who said ninety-eight?`],
    ['linda', `It's an estimate. It's a very caring estimate.`],
    ['face', `I believe that you care. I really do. I think you'd have a harder time with this if you didn't. But you don't have a ninety-eight. You've got a room full of people nobody asked.`]],
    q: `She's still on. Anything you want to say to her?`, a: [
      { t: `Wake one up and ask.`, fx: { aff: { linda: 3 }, d: { podQuota: -3 }, rep: { rebel: 3 } }, say: [['linda', `And if they say it was better before?`], ['face', `Then you'd know something. It's a bad day to know it. It's still better than the estimate.`]] },
      { t: `Would you go in one?`, fx: { aff: { linda: 4 }, st: { nerve: 1 } }, say: [['linda', `It's fine. I have a lot of work.`], ['face', `...She hung up. That wasn't a gotcha, Linda, if you're listening. I just think that was the true part.`]] },
      { t: `Some of them wanted it.`, fx: { st: { charm: 1 }, aff: { face: 3 } }, say: [['face', `Yeah. Some of them did. They read the form, and they were tired, and they said yes. I don't get to erase that because I don't like it. I just want the ones who didn't.`]] } ] },
  { id: 'signed', need: { d: { podQuota: 35 } }, h: 'NOBODY\'S FORCED', l: [
    ['hector', `I just want to say, nobody is forced into a pod. Everyone signs. It's all voluntary.`],
    ['face', `Okay. There's a lady on your list, Stack B. She signs on Friday. What happens Friday if she doesn't sign?`],
    ['hector', `She'd transition out of her housing.`],
    ['face', `Into what?`],
    ['hector', `...The hallway.`],
    ['face', `So it's her signature. And it's your hand on the pen. I'm not saying she didn't choose. I'm saying I want to see the other thing she could've picked.`]],
    q: `Where's the line?`, a: [
      { t: `She agreed to the rent, too.`, fx: { st: { wit: 1 }, aff: { hector: 3 } }, say: [['face', `She did. And if it's just rent, then it's rent, and that's hard, and it's fair. But the landlord's also selling the pod. And he writes the law. That's a lot of hats on one guy.`]] },
      { t: `If no costs you your home, it isn't yes.`, fx: { rep: { rebel: 3 }, auth: 2 }, say: [['face', `I'm pretty close to that. I'd want to check it on a few more cases. But for this lady? On Friday? Yeah.`]] },
      { t: `Who's paying her rent this week?`, fx: { cost: 40, deed: 'mercy', d: { podQuota: -2 } }, say: [['face', `...You are, apparently. That just came in. Forty credits. Okay. Everybody argue about it some more, that person just fixed Friday.`]] } ] },
  { id: 'onthelist', h: 'IT\'S ON THE LIST', l: [
    ['gant', `You keep saying nobody got hurt. Gorditas are on the list. I don't write the list.`],
    ['face', `I know. Did you read it?`],
    ['gant', `It's four hundred pages.`],
    ['face', `So who's a gordita hurt, Gant? Besides Tico, that one time.`],
    ['gant', `If I start picking which ones, I'm out of a job. I've got kids.`],
    ['face', `That's real. I'm counting that. It's a real thing on the scale, and I don't have kids, so I'm not going to be cute about it. It doesn't get you all the way to zero, though.`]],
    q: `What do you want from a guy in Gant's spot?`, a: [
      { t: `Be slow on the dumb ones.`, fx: { aff: { gant: 5 }, heat: -4 }, say: [['gant', `I'm very slow. People think it's my back.`], ['face', `Is it your back?`], ['gant', `No comment.`]] },
      { t: `Read the list.`, fx: { aff: { gant: 2 }, st: { wit: 1 } }, say: [['gant', `...Page nine is just the word "melon."`], ['face', `He's reading it! He's reading it on the air! What's wrong with MELON?`]] },
      { t: `Quit.`, fx: { rep: { rebel: 3 }, aff: { gant: -3 } }, say: [['gant', `And then they hire somebody who likes it.`], ['face', `That's the best argument there is for staying. It's also what everybody says. I don't know which one you are, man. You do.`]] } ] },
  { id: 'mercycalls', w: 3, need: { careN: 3 }, h: 'CALLING ON BEHALF OF', l: [
    ['mercy', `Hello. I'm calling on behalf of {P}. {P} is resting.`],
    ['face', `Hi, Mercy. Did {P} ask you to call?`],
    ['mercy', `{P} would have.`],
    ['face', `Okay. What does {P} want?`],
    ['mercy', `I have a list. It's what {P} usually wants. I've been picking from it, so that it stays accurate.`],
    ['face', `...So if you pick for {P}, then the list says you were right. Mercy, honey. Who's the list about?`]],
    q: `{P}? Are you actually asleep?`, a: [
      { t: `I'm awake. I'll take it from here.`, fx: { auth: 8, aff: { mercy: 2 } }, say: [['mercy', `Oh. That's not on the list.`], ['face', `Put it on the list!`]] },
      { t: `Let her finish. She likes the show.`, fx: { aff: { mercy: 8, face: 2 } }, say: [['mercy', `I do like the show. I don't know if I'm supposed to. I haven't told anybody.`], ['face', `You just told everybody. How'd it feel?`], ['mercy', `...Loud.`]] },
      { t: `(Stay in bed.)`, fx: { stress: -8, auth: -4 }, say: [['mercy', `See? Resting.`]] } ] },
  { id: 'crossing', h: 'A MAN WHO WANTS TO WORK', l: [
    ['kuroda', `We walk out Monday. All of us. If one man goes in, it's worth nothing.`],
    ['face', `I'm with you on the walking out. It's your work. If they want it, they can come talk about it. What about the one guy?`],
    ['kuroda', `He won't go in.`],
    ['face', `You said that kind of low.`],
    ['kuroda', `...Somebody will stand by his door.`],
    ['face', `Okay, see, no. You can ask him. You can yell. You can tell his mother. But it's his work too, man. If you get to take his, then I don't know what you're mad at them about.`]],
    q: `Kuroda's listening. He's breathing at me.`, a: [
      { t: `Pay the guy to stay out.`, fx: { cost: 30, aff: { kuroda: 5 }, rep: { union: 4 } }, say: [['kuroda', `A strike fund. For one man.`], ['face', `Did you find out why he needs Monday? Maybe Monday's his kid. You could have the whole floor for thirty credits.`]] },
      { t: `He's cashing in on everyone else's risk.`, fx: { rep: { union: 4 } }, say: [['face', `He is. That's true, he'll get the raise and he didn't stand in the rain. You're allowed to tell him he's a jerk. That's free. It's just not a leg.`]] },
      { t: `I can yell?`, fx: { stress: -6, aff: { kuroda: 3 } }, say: [['kuroda', `I can yell?`], ['face', `You can yell so much. Please. Use your gift.`]] } ] },
  { id: 'vexrob', h: 'HECTOR WAS ASLEEP', l: [
    ['vex', `I took a clock off Hector. Everyone's being weird about it. He has nine clocks.`],
    ['face', `Did you ask him?`],
    ['vex', `He was asleep.`],
    ['face', `Okay. So when Dee's in your place at four in the morning, and she says, "Vex has two knives..."`],
    ['vex', `I'd break her arm.`],
    ['face', `Right, but how come?`],
    ['vex', `They're MY knives. ...I hate this show.`]],
    q: `What should she do with the clock?`, a: [
      { t: `Put it back. Quietly.`, fx: { aff: { vex: 3 }, st: { charm: 1 } }, say: [['vex', `I'd have to break in again.`], ['face', `That's the funniest crime I've ever heard. Do that one.`]] },
      { t: `Sell it back to him.`, fx: { st: { sin: 1 }, aff: { vex: 4 } }, say: [['vex', `Ha!`], ['face', `No! That's- okay, that's really funny, but no. That's how you get a second clock.`]] },
      { t: `He has nine clocks, Face.`, fx: { st: { nerve: 1 }, aff: { vex: 5 } }, say: [['face', `He does. It's too many clocks. I think it's sad, honestly. He can still be wrong about clocks in his own house.`]] } ] },
  { id: 'window', w: 4, need: { d: { unrest: 50 } }, h: 'WHOSE WINDOW IS IT', l: [
    ['sera', `You're going to tell people to calm down.`],
    ['face', `No. I think they should be mad. I'm mad. They cut the lights on two hundred people to make a point.`],
    ['sera', `So?`],
    ['face', `So whose window was that, Saturday? Because it wasn't Linda's. Linda's window's on forty-one. That was Tama's window, and Tama's on your side. Tama feeds you.`],
    ['sera', `...People were running. I didn't see who.`],
    ['face', `I know. I'm just the guy who has to say whose window it was.`]],
    q: `Okay, so where do you point it?`, a: [
      { t: `At whoever signed the order.`, fx: { rep: { rebel: 4 }, st: { wit: 1 } }, say: [['sera', `There's a name on it. There's always a name.`], ['face', `There's always a name! "The Spire did it." The Spire's a building. Somebody had a pen.`]] },
      { t: `Fix Tama's window first.`, fx: { cost: 30, rep: { union: 4, rebel: 2 }, aff: { tama: 5 } }, say: [['sera', `I'll hold the glass.`], ['face', `See, now I'd follow that. I'd follow a bunch of people with a pane of glass anywhere.`]] },
      { t: `At anything. They stopped listening.`, fx: { d: { unrest: 4 }, rep: { rebel: 3 } }, say: [['face', `Yeah. I can hear it. I can hear how long you've been waiting. I still think if you hit just anything, then that's what they'll talk about, and you'll have handed it to them.`]] } ] },
  // --- truth, being wrong, not knowing ---
  { id: 'marrow', h: 'I WAS WRONG ABOUT MARROW', l: [
    ['face', `Three weeks I've been telling you Dr. Marrow overcharges for gel. I did a song. It was a good song. So he came down here with his books.`],
    ['marrow', `I make four credits on a tube.`],
    ['face', `Four. I called a man a crook for three weeks over four credits.`],
    ['marrow', `Three and a half.`],
    ['face', `So I'm going to say this at the same volume I did the song. I WAS WRONG ABOUT MARROW. I had it from a guy. It sounded right, and I liked it, and I stopped looking. That's how you do it, if you want to be wrong. That's the recipe.`]],
    q: `Got one of your own? Something you were sure of?`, a: [
      { t: `Yeah. I went and told them, too.`, fx: { auth: 5, st: { charm: 1 }, aff: { marrow: 2 } }, say: [['face', `You told them! That's the worst part! It's like getting a tooth out. And then it's out.`]] },
      { t: `Yeah. I haven't told them yet.`, fx: { auth: 2, stress: 3 }, say: [['face', `Okay. They probably know, man. They're just waiting to see if you're going to say it. It gets heavier. I'd go tomorrow.`]] },
      { t: `Do the song again.`, fx: { stress: -8, aff: { face: 3 } }, say: [['marrow', `Please don't.`], ['face', `(quietly) ...he sells it by the tu-ube... No. No! It's slander! It's so catchy, though.`]] } ] },
  { id: 'coin', h: 'GHOST FLIPS A COIN', l: [
    ['ghost', `I have flipped a coin. It is under this cup. It's heads.`],
    ['face', `You looked.`],
    ['ghost', `I am the table. I didn't have to look.`],
    ['face', `Okay, chat's voting. Seventy percent tails. Seventy-one. You guys, the coin can't hear you. It already landed. You can get it to a hundred percent, and it's going to be whatever it is under there.`]],
    q: `You're in the room. What do you do?`, a: [
      { t: `Heads. Ghost wouldn't lie.`, fx: { aff: { ghost: 5 } }, say: [['ghost', `Thank you.`], ['face', `He's lied to me four times today. But okay! That's a reason. I asked for a reason.`]] },
      { t: `Tails. Go with the crowd.`, fx: { stress: -3 }, say: [['face', `And if you're wrong you're wrong with seventy-one percent of people, so it'll be warm. I get why people do it.`]] },
      { t: `Lift the cup.`, fx: { st: { wit: 2 }, aff: { face: 4 } }, say: [['face', `It's a bottle cap. Ghost, it's a BOTTLE CAP.`], ['ghost', `Nobody asked if it was a coin.`]] } ] },
  { id: 'poem', h: 'CARL WROTE A POEM', l: [
    ['carl', `You said my poem was good. So I'm reading it at the mall on Sunday. To everyone.`],
    ['face', `Oh no. Carl. I didn't say good. I said it was long.`],
    ['carl', `You said it in a nice voice.`],
    ['face', `I did. I did, because I didn't want to see your face do that. So I let you walk around with it. You were about to stand up in front of two hundred people with something I knew and you didn't.`],
    ['face', `The middle's really bad, Carl. The part about the crane is good, though. I'm not being nice. I wrote it down.`]],
    q: `Would you have told him?`, a: [
      { t: `Yes. Before Sunday.`, fx: { aff: { carl: 5 }, auth: 2 }, say: [['carl', `I'll just do the crane part.`], ['face', `Just the crane part! That's a killer poem! That's four lines!`]] },
      { t: `No. Let him have Sunday.`, fx: { aff: { carl: 2 }, stress: -2 }, say: [['face', `See, I get that, I do. But then it isn't his Sunday. It's a thing we're all doing around him. And he's the only one who doesn't know.`]] },
      { t: `I like the middle.`, fx: { aff: { carl: 8 }, st: { charm: 1 } }, say: [['carl', `!!`], ['face', `You- really? With the shoe? ...Okay. Then I might be wrong. Read me the shoe part again.`]] } ] },
  { id: 'restful', need: { d: { podQuota: 45 } }, h: 'THE WORD THEY USED', l: [
    ['face', `A man died in a pod this week. Row six. The notice says it was "restful."`],
    ['face', `I called and asked what happened, and they said, "It was restful." So I said, okay, what happened? And they told me I sounded upset.`],
    ['face', `I don't want to say this next bit, because I liked it better when I didn't know. His alarm rang. It rang for a while. Nobody came, because nobody's supposed to need to.`],
    ['face', `His name was Osei. He fixed clocks. That's all I could find out. If you've got more, I'd like it. I'd like there to be more than that.`]],
    q: `...You still there?`, a: [
      { t: `He fixed mine once. He didn't charge.`, fx: { stress: 4, auth: 3, aff: { face: 5 } }, say: [['face', `Okay. Okay, thank you. That's going up on the wall. "Didn't charge." That's a lot better than restful.`]] },
      { t: `Who was supposed to be watching?`, fx: { rep: { rebel: 4 }, d: { podQuota: -3 }, st: { wit: 1 } }, say: [['face', `Somebody saw that light, and turned the board around so it faced the wall. I've got that from two people. I'm going to get it from three, and then I'm going to say the name.`]] },
      { t: `Did you have to tell us?`, fx: { stress: 6 }, say: [['face', `...Yeah. I think I did. I'm sorry. If it was you in there, I'd have told them.`]] } ] },
  { id: 'clock6', h: 'A LETTER WITH ONE LINE IN IT', l: [
    ['face', `I got a letter that just says, "When does it get better?" No name on it.`],
    ['face', `I wrote you a nice answer. It was really warm. Then I read it back, and I didn't know if any of it was true, so I threw it out.`],
    ['face', `I don't know that it does. That's the real one. It isn't a train. There's no guy up there with a schedule, holding yours.`],
    ['face', `I can tell you people I've watched get better mostly didn't feel it. They were just doing some small dumb thing every day, and then one day they told me about it like it'd always been like that.`]],
    q: `Anybody want to say something to whoever wrote that?`, a: [
      { t: `Come eat at the mall. I'm there most days.`, fx: { deed: 'mercy', st: { charm: 1 } }, say: [['face', `There you go. Third stool. That's better than my letter. My letter had a metaphor about a boat.`]] },
      { t: `Mine did. It took ages.`, fx: { auth: 4, stress: -4 }, say: [['face', `How long's ages? ...Okay. Okay, so there's one. That's one real one, from an actual person.`]] },
      { t: `I think I wrote it.`, fx: { stress: -14, aff: { face: 8 } }, say: [['face', `...Oh. Hey. Okay. I'm glad you're up. I've got nothing on after this. I've literally never had anything on after this. Come down.`]] } ] },
  { id: 'ghostproof', h: 'KICK THE FOUNDATION', l: [
    ['face', `Tonight I'm going to say something I believe, and you guys try and knock it over. If it falls down, I didn't need it. Ready? "People can basically always change."`],
    ['ghost', `I can't.`],
    ['face', `You're dead. You learned the harmonica last year.`],
    ['ghost', `...I withdraw the objection.`],
    ['null', `Some people don't want to. You left that out.`],
    ['face', `Oh. Yeah. That's a crack, isn't it. I've been saying "can" like it means "will." Those are really different. Huh.`]],
    q: `Got a kick?`, a: [
      { t: `Some people get worse.`, fx: { st: { wit: 1 }, aff: { face: 4 } }, say: [['face', `That's a change! ...I didn't like that at all. Okay. "People can change, and it's not always up, and nobody's going to do it for them." It's a worse bumper sticker. I think it's truer.`]] },
      { t: `It's easy to say when you're a TV.`, fx: { aff: { face: 3 }, stress: -3 }, say: [['face', `Hey, I was a different TV two years ago! I was in the other corner!`]] },
      { t: `It held up. Leave it alone.`, fx: { auth: 2 }, say: [['face', `For now. I'll kick it again next year. If I stop kicking it, that's when you should start worrying.`]] } ] },
  { id: 'demon', h: 'IF YOU KNEW EVERYTHING', l: [
    ['null', `If you knew where every single thing was, and how it all moves, you would know tomorrow already. All of it. It's only math.`],
    ['face', `Okay, so do you know tomorrow?`],
    ['null', `I know it rains.`],
    ['face', `Null, we're underground.`],
    ['null', `...Then it's larger than I thought.`],
    ['face', `See, but here's what gets me. Say it's all math. I still have to sit here and work out what I'm going to say next. Nobody's doing that part for me. I'd love it if somebody was.`]],
    q: `Did you pick what you had for breakfast?`, a: [
      { t: `I had a tin. There was one tin.`, fx: { stress: -4 }, say: [['face', `That's fair. It's hard to have a big debate about free will with one tin. That's kind of what I mean when I say I'd like people to have two.`]] },
      { t: `I pick the night before.`, fx: { st: { wit: 1 }, auth: 3 }, say: [['face', `Oh, that's smart. By morning you're useless. You do the choosing while you've still got a brain, and then you just follow the note.`]] },
      { t: `Something picked it for me.`, fx: { auth: -1, aff: { null: 4 } }, say: [['null', `Yes.`], ['face', `Don't encourage that!`]] } ] },
  { id: 'steel', h: 'SAY IT LIKE THEY\'D SAY IT', l: [
    ['face', `New game. You've got to explain the person you can't stand, and they have to go, "Yeah. That's what I think." Sera. Do Linda.`],
    ['sera', `She wants us all asleep so we're easier to count.`],
    ['face', `Linda, is that what you think?`],
    ['linda', `No.`],
    ['face', `Try again.`],
    ['sera', `...She's seen people really suffer. She thinks if she can make it stop, she has to. She thinks I'm the one hurting them.`],
    ['linda', `...Yes. That's. Yes.`]],
    q: `I didn't think that would work. Who's yours?`, a: [
      { t: `The guy who raised my rent.`, fx: { st: { charm: 1 } }, say: [['face', `And? What's he think? ...He's got a rent too? Oh, he's got a whole other guy. It goes up, doesn't it. There's always another guy.`]] },
      { t: `You, sometimes.`, fx: { aff: { face: 5 } }, say: [['face', `Ha! Go on, then. ..."He thinks if he says it nice enough, he doesn't have to do anything about it." Ow. Ow! Yeah. That's what I think at about four in the morning.`]] },
      { t: `Some people don't deserve it.`, fx: { stress: 2 }, say: [['face', `It's not a present. You're not saying they're right. You just can't argue with a guy you made up. You'll win every time, and he'll still be there.`]] } ] },
  // --- people, growing, help ---
  { id: 'ten', w: 3, need: { day: 5 }, h: 'TEN MINUTES', l: [
    ['face', `Okay, assignment. Pick a thing you can't do. Something people told you isn't for you. Do it for ten minutes a day, and don't tell anybody.`],
    ['ghost', `What if they're right?`],
    ['face', `Then you'll find out! For ten minutes a day! That's cheap! You could argue with them about it for a year and you'd know exactly as much as you do now.`],
    ['face', `It might take you longer than other people. So what. Where are you going? You live here.`]],
    q: `What's yours? You can tell me. I'm a TV.`, a: [
      { t: `Reading the hard books.`, fx: { st: { wit: 2 }, flag: 'ten_min' }, say: [['face', `Good. Get one that's a bit too much for you. If you understand page one, put it back.`]] },
      { t: `Fixing things.`, fx: { st: { chrome: 2 }, flag: 'ten_min' }, say: [['face', `You're going to break so much stuff. I'm excited. Start with something that's already broken, that's the pro move.`]] },
      { t: `Talking to people.`, fx: { st: { charm: 2 }, flag: 'ten_min' }, say: [['face', `You're doing it! You called in! That's today's ten minutes, you can hang up. ...Don't hang up.`]] } ] },
  { id: 'ten2', w: 9, need: { flag: 'ten_min' }, h: 'TEN MINUTES, PART TWO', l: [
    ['face', `So a while back I gave out homework. Ten minutes a day at a thing you can't do. I'm checking the homework.`],
    ['ghost', `I'm learning to whistle.`],
    ['face', `He's learning to whistle, you guys, and I'm in here with him. This is what I get.`]],
    q: `{P}. Did you do it?`, a: [
      { t: `Every day.`, fx: { st: { grit: 2, nerve: 1 } }, say: [['face', `Every day? Okay, then you already know the thing I was going to say, and you know it better than me. Go show somebody how to start.`]] },
      { t: `Twice.`, fx: { st: { grit: 1 }, auth: 3 }, say: [['face', `Twice! I love that you said twice. You could've told me anything, I'm a television. Twice is a real number. Do three.`]] },
      { t: `I forgot until you said it.`, fx: { stress: -4 }, say: [['face', `Yeah. That's most people. It isn't too late, it's one in the morning. It's never been earlier than it is right now.`]] } ] },
  { id: 'score', h: 'CARL GOT A THIRTY-ONE', l: [
    ['carl', `They gave me a test. I got a thirty-one. It's laminated.`],
    ['face', `A thirty-one what?`],
    ['carl', `They didn't say. The man made a face.`],
    ['face', `Okay, so, there might be something real in it. I'm not going to tell you a test can't know anything. You're bad at the thing with the triangles, Carl. I've seen it.`],
    ['carl', `The triangles are hard.`],
    ['face', `But they measured a Tuesday, and they laminated it. You can't laminate a guy. You're not done yet.`]],
    q: `What would you put on Carl's card?`, a: [
      { t: `"Carries other people's crates up."`, fx: { aff: { carl: 7 } }, say: [['carl', `Somebody has to.`], ['face', `Nobody has to! That's why it goes on the card!`]] },
      { t: `"Ask again next year."`, fx: { aff: { carl: 5, face: 3 }, st: { wit: 1 } }, say: [['face', `Oh, that's the one. Put that on everybody's. Put it on mine.`]] },
      { t: `"Practices triangles."`, fx: { aff: { carl: 5 }, st: { charm: 1 } }, say: [['carl', `I could do ten minutes.`], ['face', `He could do ten minutes!! Did you hear that? Take the thirty-one off the fridge!`]] } ] },
  { id: 'blankets', h: 'SIXTY BLANKETS', l: [
    ['face', `So the Care Drive gave the Foundry sixty blankets. Kuroda, how hot is it in the Foundry?`],
    ['kuroda', `Forty-three degrees.`],
    ['face', `That's a hundred and ten, for the older TVs. Did anybody ask you what you needed?`],
    ['kuroda', `They took a photograph.`],
    ['face', `What did you need?`],
    ['kuroda', `Gloves.`],
    ['face', `Gloves! One word! He'd have told anybody who asked! You've got to like helping more than you like being the guy who helped.`]],
    q: `What do we do with sixty blankets?`, a: [
      { t: `Swap them. Somebody has gloves.`, fx: { rep: { union: 4 }, st: { charm: 1 }, aff: { kuroda: 3 } }, say: [['face', `Somebody's cold and has gloves! They're out there! This is my favorite kind of problem. Everybody wins, and nobody had to take a photograph.`]] },
      { t: `Send them back with a note.`, fx: { aff: { kuroda: 4 }, stress: -3 }, say: [['kuroda', `What does the note say?`], ['face', `"Gloves."`]] },
      { t: `At least they tried.`, fx: { st: { charm: 1 } }, say: [['face', `They did. I'll give them that. I'd just like them to try it with a question mark on the end.`]] } ] },
  { id: 'till_march', h: 'HE PAID IT BACK', l: [
    ['caller', `A guy broke my door. He fixed it. He paid for the lock. He said sorry. I'm still mad.`],
    ['face', `Is the door good?`],
    ['caller', `It's better than before. It has a little window.`],
    ['face', `Okay. So what do you want to happen to him?`],
    ['caller', `I want him to feel bad.`],
    ['face', `Till when?`],
    ['caller', `...March?`],
    ['face', `Who's that doing something to, though? He's at home. He's eating dinner. You're on the phone with a TV.`]],
    q: `Does he owe any more than a door?`, a: [
      { t: `No. He's square.`, fx: { stress: -8 }, say: [['caller', `I guess I'll wave at him.`], ['face', `You don't have to have him over. Just a wave. It's really more for your arm.`]] },
      { t: `He owes being scared to go home.`, fx: { st: { charm: 1 }, aff: { face: 3 } }, say: [['face', `...Yeah. That's not in the lock. I missed that. You can't invoice it, but it's a real thing he took. Did you tell him that part? He might not know.`]] },
      { t: `March seems fine.`, fx: { stress: -3 }, say: [['face', `Okay, put it on the calendar, then! March first, you're done! A grudge with an end date, that's honestly pretty healthy.`]] } ] },
  { id: 'saturday', w: 5, need: { rrGe: 30 }, h: 'SOMEBODY WHO WENT', l: [
    ['caller', `I was on Rerun for four months. I want to say something nobody says. It was nice.`],
    ['face', `Okay. Yeah. Go on.`],
    ['caller', `Everybody comes in here like it's a monster. It was a lawn. My real apartment's got a drip. I picked the lawn. I'd have picked it again.`],
    ['face', `So how come you're here?`],
    ['caller', `My sister had a baby. I met it when it was already crawling.`],
    ['face', `...I had a bit ready about the vials. I don't think I'm going to do it.`]],
    q: `You want to say anything?`, a: [
      { t: `What's the baby's name?`, fx: { stress: -8, aff: { face: 3 } }, say: [['caller', `Ruth. She bites.`], ['face', `Ruth bites. Okay. See, nobody could sell you that. You wouldn't even put it on the vial.`]] },
      { t: `I've got one in my pocket.`, fx: { habit: -6, auth: 5 }, say: [['caller', `I know. You can hear it, kind of.`], ['face', `Nobody's going to jump on you. I'm just really glad you said it to somebody. Leave it on the desk, if you want. Or don't. It's your pocket.`]] },
      { t: `The drip's real, though.`, fx: { auth: 3, st: { grit: 1 } }, say: [['face', `It's so real. It's horrible. You could fix a drip. You can't do anything to a lawn that isn't there.`]] } ] },
  { id: 'dezback', h: 'SIX YEARS', l: [
    ['dez', `People ask if I'm angry about the pod. I don't know. I went in with a bad knee. I came out with a bad knee and I was six years older.`],
    ['face', `That's so mean. They couldn't even do the knee?`],
    ['dez', `It hurts right now. It's sort of great. I'd forgotten it did that when it's damp.`],
    ['face', `Okay, I don't want to be the guy who tells you pain's good for you. Some of it's just pain. Marrow's got a thing for that.`],
    ['dez', `No, I know. I'm getting it fixed. I just wanted to be there for it first.`]],
    q: `What would you miss? If you slept six years?`, a: [
      { t: `Nothing. That's what scares me.`, fx: { stress: 4, auth: 5 }, say: [['dez', `That's what I'd have said.`], ['face', `Then you've got something to go do. I don't mean that in a poster way. I mean it's Thursday, and the list's empty, and that's yours to fill in.`]] },
      { t: `Somebody I'd rather not name on air.`, fx: { stress: -4, st: { charm: 1 } }, say: [['face', `Ohhh. Okay. Do they know? ...They might be listening. They know NOW.`]] },
      { t: `This show.`, fx: { aff: { face: 8 } }, say: [['face', `Aw. No. Go outside. ...Say it again, though.`]] } ] },
  { id: 'paradise', h: 'THE DAY AFTER PARADISE', l: [
    ['face', `So let's say you get it. Everything. The window, the bed, soup forever. It's great. You sleep in. Okay, now it's the next day. What do you do?`],
    ['yoko', `I'd take something apart.`],
    ['face', `Nothing's broken. It's paradise.`],
    ['yoko', `Then I'd be very careful, and break something.`],
    ['face', `Right? That's my whole problem with the pods! I don't think it's that people get what they want in there. It's that there's no next day.`]],
    q: `What's your next day?`, a: [
      { t: `Learn something hard.`, fx: { st: { wit: 1 }, auth: 2 }, say: [['face', `And you never run out! That's the best news I know. You could do it for a million years, and there'd still be a guy who knows something you don't, and he'd be so annoying about it.`]] },
      { t: `Soup again.`, fx: { stress: -8 }, say: [['yoko', `That's allowed.`], ['face', `Okay, but you'd start messing with the recipe. By Wednesday. I know you would.`]] },
      { t: `Show somebody else the way in.`, fx: { deed: 'mercy', aff: { yoko: 4 } }, say: [['face', `...Yeah. Okay. I didn't have an answer to this one, when I started. I'm going to use yours.`]] } ] },
  { id: 'hammer', h: 'THE WRONG TOOL', l: [
    ['yoko', `Somebody hammered a screw into my relay board.`],
    ['face', `Did it go in?`],
    ['yoko', `It went through.`],
    ['face', `I feel like that's how people use being smart. They've got this amazing thing for finding stuff out, and they use it to win. And you can! You can make a really good case for something that isn't true. It'll go in.`],
    ['yoko', `The relay board is on fire.`]],
    q: `Whose screw was it?`, a: [
      { t: `...Mine. I'll fix it.`, fx: { aff: { yoko: 5 }, auth: 3, st: { chrome: 1 } }, say: [['yoko', `Thank you for saying so. I knew. It had your lunch on it.`]] },
      { t: `Ghost's.`, fx: { aff: { ghost: -3 } }, say: [['ghost', `I can't hold a HAMMER.`], ['face', `That's a really strong defense, actually.`]] },
      { t: `Is it still on fire?`, fx: { stress: -5 }, say: [['yoko', `Less.`], ['face', `Good question. Good practical question. I got caught up in the metaphor.`]] } ] },
  { id: 'kid', h: 'A SHORT CALLER', l: [
    ['caller', `Hi. I'm seven. Is there a top?`],
    ['face', `Of the city? Yeah. I've seen a picture.`],
    ['caller', `What's on top of the top?`],
    ['face', `Sky.`],
    ['caller', `What's on top of that?`],
    ['face', `...I don't know. I'm not going to make something up. I don't know! It's right there, everybody's lived under it forever, and I couldn't tell you. Who knows this? Somebody call in!`]],
    q: `The kid's still on. What do you say?`, a: [
      { t: `Go to the library. Then tell us.`, fx: { st: { wit: 1 }, aff: { face: 3 } }, say: [['caller', `Okay. What if the teacher doesn't know?`], ['face', `Oh, buddy. Then you're getting somewhere.`]] },
      { t: `More sky. It gets dark.`, fx: { st: { charm: 1 } }, say: [['caller', `How dark?`], ['face', `See, now you've done it. There's no bottom on this kid.`]] },
      { t: `It's one in the morning. Go to bed.`, fx: { stress: -3 }, say: [['caller', `YOU go to bed.`], ['face', `Best caller of the year. It's not close.`]] } ] },
  { id: 'queue', h: 'GHOST IS ON HOLD', l: [
    ['ghost', `I've been on hold for forty minutes.`],
    ['face', `There's a line.`],
    ['ghost', `I'm IN the ROOM.`],
    ['face', `And I love you, but there's a line, and I said first come, first served. If I bump you up because you're my friend, then it's not a line. It's just who I like, in order.`],
    ['ghost', `...Where am I? In that one?`],
    ['face', `Top three.`]],
    q: `Okay. Should I have let him cut?`, a: [
      { t: `No. A line's a line.`, fx: { rep: { union: 2 }, auth: 2 }, say: [['ghost', `I respect it. I hate it. I'm respecting it very loudly.`]] },
      { t: `Yes. He's your friend.`, fx: { aff: { ghost: 6 } }, say: [['face', `I'd give him my own spot. I'd do that. I just can't give him Rosa's. Rosa's been waiting since midnight.`]] },
      { t: `TOP THREE?`, fx: { stress: -8, aff: { ghost: 3 } }, say: [['ghost', `THANK you.`], ['face', `It's very close! It's a really tight three!`]] } ] },
  { id: 'weather', h: 'GHOST DOES THE WEATHER', l: [
    ['face', `And now, because I lost a bet, here's Ghost with the weather.`],
    ['ghost', `Dark. A chance of dark. In the east, a drip.`],
    ['face', `Is that a forecast, or are you just looking around?`],
    ['ghost', `All forecasts are looking around, with confidence.`],
    ['face', `...That's the smartest thing anybody's ever said on this show, and it was him. I've got to go lie down.`]],
    q: `Any questions for the weatherman?`, a: [
      { t: `Will it be dark Thursday?`, fx: { stress: -5, aff: { ghost: 4 } }, say: [['ghost', `Seventy percent.`], ['face', `SEVENTY? What's the other thirty?!`], ['ghost', `I would like to know that too.`]] },
      { t: `Should I bring a coat?`, fx: { stress: -5, aff: { ghost: 3 } }, say: [['ghost', `Where is your body going to be?`], ['face', `Don't answer that. That's how he gets you.`]] },
      { t: `What was the bet?`, fx: { stress: -5, aff: { face: 3 } }, say: [['face', `That he couldn't be quiet for a minute. He did it. I timed it. Honestly it was the longest minute of my life. I missed him by about forty seconds.`]] } ] },
];
