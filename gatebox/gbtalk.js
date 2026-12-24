'use strict';
// More things people say when you stop by. Rotates with the time slot, so a long life doesn't loop.
// stranger / warm / ally / lover / rival add to CITIZENS[].lines; night plays at 1 AM;
// about.<id> plays when that person is standing in the same place.
const TALK = {
  kiki: {
    stranger: [
      `Van's not a taxi. Unless you're paying. Then it's still not a taxi, but we can talk.`,
      `If anybody asks, I was never here and neither was the smell of cumin.`,
    ],
    warm: [
      `There's a pothole outside Exit 41 shaped like a heart. I swerve to hit it. Every time. Don't tell anyone.`,
      `I keep a list of every checkpoint guard's lunch order. Sounds creepy. Saved my life twice.`,
      `The other city's not better. It's just lit up. You'd be surprised how many people think that's the same thing.`,
    ],
    ally: [
      `If I ever don't come back from a run, the spare key's taped under Tama's counter. You'd know what to do with it.`,
      `You're the only one who asks how the drive was. Not what I brought. How the drive was.`,
    ],
    lover: [`I drove the whole last leg thinking about what I'd say to you. Then I got here and just said "hey." So. Hey.`],
    rival: [`Funny how the interceptors knew which overpass. Real funny. I'm laughing.`],
    night: `This is my hour. Road's empty, sky's empty, radio's just Face. Best time to be alive, honestly.`,
    about: {
      tama: `Tama's the only one I let ride along. Once. She made me pull over so she could yell at a pothole.`,
      gant: `Gant's pretending not to see me. I'm pretending not to see him. It's a whole relationship.`,
      rosa: `Rosa walked the whole interstate. On foot. I offered her a ride after, she said no. I respect it.`,
    },
  },
  ghost: {
    stranger: [
      `Yes, I'm a ghost. Yes, the body is brass. No, you can't knock on it. Okay, once.`,
      `I'm doing a demonstration later. Of the chalk. Nobody's signed up. You could sign up.`,
    ],
    warm: [
      `When I was alive I don't think I was very good at anything. Now I'm good at one thing. It's this. I'll take it.`,
      `The crack hums in B-flat on Tuesdays. Nobody believes me. Come back Tuesday.`,
      `I wrote the whole proof on the floor last night. Somebody mopped it. They were very thorough.`,
    ],
    ally: [
      `If the rift ever goes, I want you to be the one who tells people I tried. You'd tell it right. With the good parts.`,
      `I do the math. You do the part where people listen. That's the act. That's a two-man act, man.`,
    ],
    lover: [`My chest plate gets warm when you walk in. I checked. It's not the boiler.`],
    rival: [`You scuffed the third ring. Do you know what the third ring holds? You don't. That's the problem.`],
    night: `This is when the wall pushes. One in the morning, every night. So this is when I push back.`,
    about: {
      face: `Face says I'm "a lot." Face is a stack of televisions. We're both a lot.`,
      null: `Null wants to talk to it. I want it to stop talking. One of us is right. Probably me. Probably.`,
    },
  },
  face: {
    stranger: [
      `You're new. Welcome. You can sit anywhere, just not on the yellow cable. That's the show.`,
      `People think it's lonely being a backup. It's kind of lonely. But people come by. Like you. So.`,
    ],
    warm: [
      `I read every letter people slide under the door. Most of them are just "hi." That's my favorite kind.`,
      `I'll sell anybody anything, and I'll buy anything I can afford. It's when they stop letting me say no. That's the bit I can't do.`,
      `Somebody asked me on air if I'm the real Face. I said I don't know, man. I'm the one who showed up.`,
    ],
    ally: [
      `When I go on tonight, I'm going to say something about you. Nothing big. Just that you were here. That matters.`,
      `If the stacks ever go dark, keep the show going. Doesn't have to be good. Just has to be on.`,
    ],
    lover: [`I recorded you laughing once. By accident. I play it back sometimes, between segments. Is that weird. It's a little weird.`],
    rival: [`You know what the worst thing is? Deciding for people what they can't become. You're doing it right now.`],
    night: `Okay, shh, we're live in a minute. Stay if you want. It's better with somebody in the room.`,
    about: {
      ghost: `Ghost wants top billing. I keep telling him the show's called "Face at 1AM." He keeps not hearing that.`,
      yoko: `That's Yoko. My first try. She turned out better than me. That's the whole point of trying.`,
      linda: `Linda-09's here. Be cool. She's not evil, she just really, really wants everybody to be okay. That's scarier.`,
    },
  },
  yoko: {
    stranger: [
      `Please do not touch the bench. It is not dangerous. It is organized.`,
      `I can repair that buckle. It will take forty seconds. You may wait or you may leave. Both are acceptable.`,
    ],
    warm: [
      `I have started leaving one relay unfixed each night. On purpose. So I have something to look forward to.`,
      `People ask if I feel things. I feel the mall settle at four in the morning. It feels like a long exhale.`,
      `You walk differently than last week. Lighter on the left. Whatever it was, I am glad it got better.`,
    ],
    ally: [
      `I keep a maintenance log for the mall. I have started keeping one for you. Do not be alarmed. It is mostly good news.`,
      `If something breaks that I cannot fix, I would like you to be there when I find out.`,
    ],
    lover: [`I have run the diagnostic on this feeling fourteen times. It comes back the same. I have decided to stop running it.`],
    rival: [`I have flagged your work order as low priority. That is the strongest thing I am permitted to say.`],
    night: `Night shift. The mall is quiet enough that I can hear which lights are about to fail. Three, tonight. I have spares.`,
    about: {
      face: `Face calls me his first try. I call him my first problem. We both mean it kindly.`,
      mina: `Mina's soldering has improved forty percent this month. I have not told her. I am saving it for a bad day.`,
    },
  },
  carl: {
    stranger: [
      `Package for... you? No. Sorry. Normal mistake. Humans make those. I'm one. Bye. Hi.`,
      `Nice weather today. For down here. Which I am used to, as a normal resident of the planet.`,
    ],
    warm: [
      `I practiced blinking in the mirror for a week. Both eyes at once. You noticed, right? You noticed.`,
      `Tama gave me extra noodles and said "for your health." I don't know what she knows. I'm eating them anyway.`,
      `Sometimes I just stand in the ration line to feel like part of something. Is that weird? Don't answer. It's weird.`,
    ],
    ally: [
      `You never ask about the badge. Nobody's ever not asked. I didn't know how much I needed that.`,
      `If they ever do figure it out, I hope they remember I was on time. Every delivery. On time.`,
    ],
    lover: [`My face goes a darker green when you're around. Like a, uh, normal human blush. Totally normal. It's the light.`],
    rival: [`I was going to bring you a parcel. A nice one. I'm not doing that now. That's my whole revenge. I'm sorry.`],
    night: `Late route. Everybody's asleep, so I can walk normal. I mean I always walk normal. Night is nice is what I mean.`,
    about: {
      hector: `Hector's here. Act casual. Casual like me. A regular human casual guy. Oh no he's looking.`,
      tama: `Tama winked at me once. I've been thinking about it for three weeks.`,
    },
  },
  linda: {
    stranger: [
      `You're not enrolled. That's fine. Most people aren't, until they are. I'm patient.`,
      `I read every incident report personally. Yours is short. Keep it short.`,
    ],
    warm: [
      `People think I hate this place. I don't. I just don't want anyone to have to live like this.`,
      `My manager is a version of me with more access. She's also fine. Everyone is fine. I'm told I say that a lot.`,
      `You'd be good upstairs. You'd hate it. But you'd be good at it. That's the problem with good people.`,
    ],
    ally: [
      `Off the record: some nights I read Face's transcripts. He's wrong about almost everything. Almost.`,
      `If the pods were bad, I'd stop. I want you to know I check. Every single quarter, I check.`,
    ],
    lover: [`I scheduled fifteen minutes for this conversation. It's been forty. I'm not adjusting the schedule.`],
    rival: [`I've flagged you as a case of interest. It's a compliment, technically. It'll stop feeling like one.`],
    night: `Yes, I'm still on shift. Care doesn't sleep. That's the slogan. Somebody should have asked me before printing it.`,
    about: {
      hector: `Hector, posture. ...He's doing his best. His best is very sweaty.`,
      gant: `Gant's been on this beat longer than I've had this job. He calls me "ma'am." I've never asked him to stop.`,
      sera: `I know who Sera is. I know where her mother is. I'd tell her the pod's comfortable, but she wouldn't hear it from me.`,
    },
  },
  marrow: {
    stranger: [
      `If you're bleeding, sit. If you're curious, leave. If you're both, sit and stop being curious.`,
      `Cash, salvage, or a good story. In that order. The story had better be very good.`,
    ],
    warm: [
      `I've got a drawer of teeth I've pulled from people who said they were fine. Want to see it? It's a lesson.`,
      `This used to be a shoe store. I kept the foot-measuring thing. People get nervous. It helps them relax, oddly.`,
      `Your heart rate drops when you sit in that chair. Most people's goes up. I like having you as a patient.`,
    ],
    ally: [
      `If they ever bring you in on a stretcher, I'll do the work for free. Don't test that.`,
      `Everyone down here tells me where it hurts. You're the first who asked where it hurts on me. Nowhere. Ask again later.`,
    ],
    lover: [`My hands don't shake. Thirty years and they never shake. They shook today. You were in the room.`],
    rival: [`I patched you once. I remember the stitch pattern. I'll know my own work when you come back worse.`],
    night: `Nights are knife wounds and bad decisions. You don't look like either. Sit anyway. It's quiet.`,
    about: {
      niko: `Niko's been splicing again. I can see the burn on his wrist from here. He'll be in by Friday. They always are.`,
      vex: `Vex pays on time, in cash, and never bleeds on the scope. Best patient I have. Worst person, maybe. Best patient.`,
    },
  },
  kuroda: {
    stranger: [
      `Line starts at six. Gloves are on the hook. Don't take the left pair. That's Ito's.`,
      `You lost? Foundry's this way. Everything else is that way.`,
    ],
    warm: [
      `My father ran this line. His father too. None of them liked it. All of them showed up.`,
      `The jaw doesn't hurt. People always ask. What hurts is the guy who was standing next to me that day. He's fine now. Mostly.`,
      `You worked a full shift without complaining. Complain tomorrow. It's good for the lungs.`,
    ],
    ally: [
      `When this is over, win or lose, I'm buying the whole line dinner at Tama's. You're on the line now.`,
      `I don't make speeches. You make the speech. I'll stand behind you so they know it's real.`,
    ],
    lover: [`I fixed your door hinge while you were out. It squeaked. That's all. That's the whole thing.`],
    rival: [`I don't hate you. I just remember. Down here that's worse.`],
    night: `Night shift's the honest one. No suits come down at this hour. Just us and the press.`,
    about: {
      mina: `Mina's falling asleep standing up again. I'll take her station after break. Don't tell her I said that.`,
      sera: `Sera wants a revolution. I want a lunch break. Some days those are the same fight.`,
    },
  },
  vex: {
    stranger: [
      `You walk like you've got money. You don't. I'd know. Keep walking.`,
      `This is my floor. You can stand on it. Standing's free. For now.`,
    ],
    warm: [
      `I grew up in stall nine. Slept under the counter. Now I charge stall nine the most. Don't ask me why. I know why.`,
      `Everybody thinks I'm the worst thing in this mall. I'm the second worst. I keep the first one out.`,
      `You don't scare easy. I tried. A little. You passed.`,
    ],
    ally: [
      `If anybody comes for you, tell them whose floor you're on. That'll be enough. Mostly.`,
      `When I take the escalators, I'm making them work. For real. People think I'm joking. I'm not joking.`,
    ],
    lover: [`I bought you something. I'm not going to say what. It's in your coat. Don't make it a whole thing.`],
    rival: [`You owe me. Not money. Worse. You owe me a reason not to.`],
    night: `This is when the mall's actually mine. No patrols, no Spire, no Tama glaring. Just the lights. I like the lights.`,
    about: {
      tama: `Tama hit me with a ladle once. I was twelve. I still pay her rent on time. Funny how that works.`,
      gant: `Gant. Twenty years, he's never taken a cred from me. Says it's principle. It's annoying, is what it is.`,
    },
  },
  sera: {
    stranger: [
      `If you're with Compliance, you're very bad at it. If you're not, take a flyer. Don't read it here.`,
      `Everybody down here's asleep in a different way. I'm trying to figure out which way you're asleep.`,
    ],
    warm: [
      `I write my mother a letter every week. They don't deliver to Tier 6. I write them anyway. I don't know. It's for me.`,
      `People say we're angry. I'm not angry. I'm awake. It just looks the same from the outside.`,
      `I used to think a revolution was one big night. Now I think it's a lot of small mornings. That's worse. That's real.`,
    ],
    ally: [
      `When the signal goes, I want you on the radio. People trust your voice. I've noticed. They lean in.`,
      `If they take me, keep the press running. Don't come get me. Okay, come get me. But keep the press running.`,
    ],
    lover: [`I'm not good at this. I'm good at meetings. This isn't a meeting. Stay anyway.`],
    rival: [`I used to put your name on the good list. I'm out of ink for you.`],
    night: `The cameras reset at one-fifteen. That's my window. You can help or you can not see me.`,
    about: {
      kuroda: `Kuroda says the line isn't ready. Kuroda's been saying that for nine years. He's usually right. I hate that.`,
      face: `Face is the reason I believe any of this is possible. Don't tell him. He'll do a whole segment.`,
      linda: `Linda-09 is standing right there. I'm not going to say anything. I'm going to say it later. Loudly.`,
    },
  },
  hector: {
    stranger: [
      `I'm not auditing you. Unless you'd like to be audited. No? Good. Neither would I.`,
      `This cravat is regulation. The monocle is a choice. I stand by the choice.`,
    ],
    warm: [
      `I have a plant up in my office. Real soil. It's dying. I water it anyway. It's the only thing up there that's honest.`,
      `I tip Tama double because I closed her cousin's stall once. She doesn't know. I think she knows.`,
      `My mother thinks I'm important. I send her pictures of my badge. She frames them. All of them.`,
    ],
    ally: [
      `If a file with your name ever crosses my desk, it's going to get lost. Very lost. Behind a radiator.`,
      `You're the only person down here who's never asked me for a favor. So I'm going to start doing you some.`,
    ],
    lover: [`I wrote you a poem. It's on Form 12-C because that's the only paper I had. Please don't file it.`],
    rival: [`I've opened a file on you. It's a thick file. I've been very thorough. I'm a little proud of it, honestly.`],
    night: `I'm only down here this late because the quota closes at seven and it's, well. It's not seven anymore.`,
    about: {
      linda: `Don't look. Linda-09's here. If she asks, I was conducting an informal survey. Of noodles.`,
      carl: `Carl's badge is peeling. I've noticed. I've noticed for two years. I haven't written it down. I won't.`,
    },
  },
  tama: {
    stranger: [
      `You want soup or you want to stand there? Standing costs the same. Have soup.`,
      `New face. Sit. I'll guess your order. I'm usually right. I'm right.`,
    ],
    warm: [
      `When this mall closed, they told me to leave. I stayed and made soup for the people who stayed. Forty years.`,
      `Gant eats here. Vex eats here. Sera eats here. At my counter, nobody's anything. Just hungry.`,
      `I put your bowl aside every night. Some nights you don't come. I eat it. Don't feel bad. It's good soup.`,
    ],
    ally: [
      `When I'm gone, the counter goes to whoever keeps feeding people. Could be you. Think about it. Don't think too long.`,
      `You hear something bad, you bring it to me first. I'll decide if it travels. That's how this mall stays standing.`,
    ],
    lover: [`My husband sat in that stool for thirty years. I don't let anyone sit in it. You can sit in it.`],
    rival: [`You eat somewhere else for a while. When you can say sorry right, come back. I'll still be here.`],
    night: `The broth goes all night. So do I. Don't tell my knees.`,
    about: {
      vex: `I fed that one when they were small and mean. Now they're big and mean. Still eats everything I put down.`,
      carl: `Carl's a sweet boy. Green. Doesn't matter. Sweet boy. Eat, Carl.`,
      gant: `Officer. You're dripping on my floor. Sit. Eat. Then drip somewhere else.`,
    },
  },
  niko: {
    stranger: [
      `I'm not stealing anything. I'm borrowing at a very high speed.`,
      `Don't stand there, you're in my signal. Okay, you're fine. You're fine. Move a little left.`,
    ],
    warm: [
      `She used to draw dogs on everything. 409. My sister. She'd draw them on the walls. I think about that a lot.`,
      `Marrow says I'm going to fry my own brain. I say my brain's already fried, so what's Marrow going to do, fry it more?`,
      `You ever think about what you'd do if you got everything you wanted? I don't. I can't. I'm still getting it.`,
    ],
    ally: [
      `If I go down, the deck's code is my sister's birthday. You'd have to guess it. You'd guess it. You're smart.`,
      `Nobody's ever waited for me before. Like, waited. You wait for me. That's new.`,
    ],
    lover: [`I'm going to be so fast at everything, and then I'm going to slow down. With you. That's the plan. It's a good plan.`],
    rival: [`You know what happens to your file if I get bored? Nothing. Yet. I'm not bored. Yet.`],
    night: `Night's when the pods sync. Best time to steal cycles. Worst time to sleep. I'm choosing.`,
    about: {
      marrow: `Marrow's going to look at my wrist and sigh. Watch. ...See? Sigh.`,
      yoko: `Yoko fixed my deck for free once. She said it was "an interesting failure." Best compliment I ever got.`,
    },
  },
  gant: {
    stranger: [
      `Move along. Or don't. Just do it somewhere I don't have to write down.`,
      `I've seen a lot of new faces. Most of them don't last. Make me wrong.`,
    ],
    warm: [
      `When I started, I thought I'd be the one who made it better. Twenty years. I'm the one who made it slightly less worse.`,
      `My kid wants to join Compliance. I told him to be a cook. He laughed. I wasn't joking.`,
      `Tama's soup is the only thing down here that's never been on a report. Keep it that way.`,
    ],
    ally: [
      `Ninety days, and then I'm out. I'm going to sit somewhere quiet. I'd like it if you visited.`,
      `If they send me after you, I'll take the long way. Very long. You'll have time.`,
    ],
    lover: [`I don't say much. I've said more to you than I said to anyone the whole last decade. That's me saying something.`],
    rival: [`I've got your face on my visor now. Every patrol. Every corner. Hope you like being looked at.`],
    night: `Graveyard patrol. Nobody's out but drunks and dreamers. I like the dreamers. The drunks I just walk home.`,
    about: {
      tama: `I owe Tama about four hundred bowls. She keeps count. She'll never collect. That's worse.`,
      linda: `The Commissioner's here. Stand up straight. ...I mean me. I'm telling myself.`,
    },
  },
  mina: {
    stranger: [
      `Sorry, I'm reading. Circuit diagrams. Not because I'm smart, just because I'm tired of being stuck.`,
      `If you see a supervisor, I'm on break. If you don't, I'm still on break. I'm just very tired.`,
    ],
    warm: [
      `I counted cans in my sleep last night. In the dream I was still counting cans. I didn't get paid for that one either.`,
      `Kuroda thinks I should stay on the line. Sera thinks I should burn it down. I think I'd like a nap.`,
      `I fixed Tama's radio last week. First thing I ever fixed that wasn't a can sealer. She gave me soup. Best pay I ever got.`,
    ],
    ally: [
      `When I pass the exam, I'm going to stand on the line one more day just to quit in front of everyone. You should come.`,
      `I used to think getting out meant leaving people behind. You make it feel like we could all just go.`,
    ],
    lover: [`I set my alarm ten minutes early so I'd have time to think about you before the shift. It's the best ten minutes.`],
    rival: [`You know how hard I work? You don't. Nobody does. You especially.`],
    night: `Night shift's paying double this week. Double of almost nothing is still almost nothing. I'm doing it anyway.`,
    about: {
      kuroda: `Kuroda covered my shift again. I'm going to pay him back. I don't know how. I'll figure it out.`,
      sera: `Sera keeps giving me flyers. I keep using them as coasters. I do read them first. I promise.`,
      yoko: `Yoko lent me a book on relays. It's annotated. She annotated it for me. I almost cried. On the bench.`,
    },
  },
  null: {
    stranger: [
      `You've got a quiet heartbeat. Good. The red doesn't like loud ones.`,
      `Lean close to the wall. No, closer. Hear that? That's not water. Nobody believes me. That's fine.`,
    ],
    warm: [
      `I used to be an engineer. Before the eye. Engineers ask how. I started asking why. That's when the red noticed.`,
      `It's not evil. It's not good. It's just old. Old things are lonely. Everything down here is a little lonely.`,
      `I wrote down every sound it made for a year. Ghost says it's noise. I say it's patient.`,
    ],
    ally: [
      `If it ever says your name, I'll tell you first. Before Ghost. Before anyone.`,
      `You listen the way it listens. Quiet, all the way down. I've only met two people like that. You're the other one.`,
    ],
    lover: [`The red goes still when you're near. Everything goes still. I think that's what peace is.`],
    rival: [`You chalk over the listening holes like Ghost does. At least he means well.`],
    night: `It's loudest now. One in the morning, every night. Sit with me. Don't say anything. Just listen.`,
    about: {
      ghost: `Ghost's here. He's going to tell me I'm wrong. I'm going to let him. Then I'm going to keep listening.`,
    },
  },
  rosa: {
    stranger: [
      `I cook what I want now. Today I want onions. Tomorrow I might not. That's the freedom.`,
      `You're looking at my apron. Yes, it used to have a logo. I cut it off. With a bread knife.`,
    ],
    warm: [
      `Eleven years of the same nine items. I dreamed in that menu. Down here I dream in colors. Mostly red. Chile red.`,
      `The first thing I made down here burned. I ate the whole thing anyway. It was mine.`,
      `Tama taught me how to stretch broth. I taught her how to make it angry. We're even.`,
    ],
    ally: [
      `When people eat my food, they don't know what it's called. They just eat it. That's all I ever wanted.`,
      `I've been saving a pepper for something special. I think this is special. I think you're special. Eat.`,
    ],
    lover: [`You ate the burnt one. You didn't say anything. You just ate it. That's when I knew.`],
    rival: [`You know what you are? You're a laminated menu. Shiny on both sides, and nothing new ever gets on it.`],
    night: `Late kitchen's the best kitchen. No rush. Just me and whatever's left. That's when I make the good stuff.`,
    about: {
      tama: `Tama says I put too much in everything. She's right. She also eats seconds. So.`,
      kiki: `Kiki keeps offering me a ride back up. I keep saying no. She keeps asking. That's a good friend.`,
    },
  },
  dez: {
    stranger: [
      `Hi. I'm awake. People keep asking. Officially I'm not, but I am. Hi.`,
      `Do you know what day it is? Don't tell me. I'm trying to remember on my own. It's practice.`,
    ],
    warm: [
      `In the pod I was always the right temperature. Out here I'm cold all the time. I love it. I really love it.`,
      `I tried to buy a noodle with my face. The scanner said "sleeping, no balance." Tama gave it to me anyway.`,
      `I had a whole career in the dream. I was a regional manager. I can't remember of what. That's the scary part.`,
    ],
    ally: [
      `When I file Form 9-A, I want you to sign as my witness. You were the first person who believed me.`,
      `Some days I wonder if I'm still asleep. Then you say something I wouldn't have thought of. So I'm not. Thank you.`,
    ],
    lover: [`The dream never had a person like you in it. It had people. It never had anyone who surprised me.`],
    rival: [`You'd have liked the pods. You'd have done great in there. I mean that as the worst thing I can say.`],
    night: `I don't sleep much. I did eleven years of it. I'm caught up.`,
    about: {
      gant: `Gant's here. His scanner's going to say I'm asleep. He's going to look at me. I'm going to wave.`,
      tama: `Tama pays me in noodles. It's the first job I've had where nobody checks if I exist. I just do.`,
    },
  },
  della: {
    stranger: [
      `Hello! Please take a number. All numbers are number one. That's a policy. I don't understand it either.`,
      `I'm required to say "have a delicious day." I'm also required to say it with my face. Have a delicious day.`,
    ],
    warm: [
      `One of my name tags says "Della," one says "Manager," and one says "Ask Me About Our Rewards." I'm all three. It's a lot.`,
      `I've never eaten. I'm not built for it. But I watch people eat all day. It looks nice. It looks like a reason.`,
      `The memos keep changing. Yesterday "fun" was mandatory. Today it's "encouraged." I liked yesterday's better. I knew where I stood.`,
    ],
    ally: [
      `If you ever need an allotment that isn't on the books, ask me. I'll find a way. That's not on a memo either.`,
      `I've been keeping a list of things I'd do if I could choose. It's long. You're on it. Not as a task.`,
    ],
    lover: [`I don't have a policy for this. I checked all three manuals. I'm making one up. It's just your name.`],
    rival: [`I've marked your account for review. I'm sorry. I'm not built to hold grudges. I'm learning, though.`],
    night: `The windows close at midnight. I don't. I just stand here. In case somebody's hungry. Somebody's always hungry.`,
    about: {
      june: `June asked me for my oral history. I said I was switched on nine years ago. She said "start at the beginning, then."`,
      tico: `Tico. I know about the pockets. I've always known about the pockets. Please don't tell the other two of me.`,
      lupe: `Lupe's kitchen isn't licensed. Lupe's kitchen is also the only place I've seen people laugh while eating. I filed nothing.`,
    },
  },
  hollis: {
    stranger: [
      `Mind the floor. It's sticky. It's always sticky. Thirty years of sticky.`,
      `Tank four's running hot. If you hear a pop, don't run. Running's how you slip.`,
    ],
    warm: [
      `My kids say I come home smelling like a vending machine. They're not wrong. They hug me anyway.`,
      `They changed the flavor twelve times since I started. Nobody can tell. I can tell. Tank nine can tell.`,
      `Every bottle that leaves this line, one of my people touched it. That's the part I'm proud of. Not the drink.`,
    ],
    ally: [
      `When we go to the room with the list, I'd like you to read the first name. It's mine. I want to hear somebody say it right.`,
      `You stood on the line a full shift and didn't ask for a break. Ask for one next time. That's how we start.`,
    ],
    lover: [`I don't hurry home anymore. I wait till you're done. Then we walk. Slow. The tanks can wait.`],
    rival: [`You speed the line up one more time and I'll make sure your name's the first one on the bad list.`],
    night: `Night run's the quiet run. Just me and the tanks humming. I know every one by voice.`,
    about: {
      june: `June's been taping me for twelve years. Says I'm "a primary source." I'm a guy who bottles soda.`,
      della: `Della means well. All three of her mean well. That's what makes it hard to fight.`,
    },
  },
  lupe: {
    stranger: [
      `If you're not a manager, sit down. If you are, I'm closed. I'm always closed.`,
      `You hungry? Everybody's hungry. That's not special. Sit anyway.`,
    ],
    warm: [
      `Rosa and I used to race on the fryer. She always won. She always let me think I almost won. I miss that.`,
      `The franchise says there's one right way to make a taco. There are nine hundred. I'm on number three hundred.`,
      `I fed a manager once. By accident. He came back the next night. Didn't say anything. Just ate. That's how you win.`,
    ],
    ally: [
      `If they shut this kitchen down, I'll open another one. And another one. I've got so many kitchens in me.`,
      `You eat like someone who's been told what to eat their whole life. Let me fix that. Slowly.`,
    ],
    lover: [`I made you something with no name. Rosa would hate that. That's why I made it.`],
    rival: [`You came in here and asked for the "number four." Get out of my kitchen.`],
    night: `This is when the good customers come. Graveyard shift, drive-thru people. They eat like they mean it.`,
    about: {
      tico: `Tico's here, so my salsa's about to get hotter whether I want it to or not.`,
      della: `Della's standing in my door. She's not going to report me. She just likes the smell. I let her stay.`,
      benny: `Benny eats here every night after the post. Always says "the post says thanks." I say "tell the post you're welcome."`,
    },
  },
  benny: {
    stranger: [
      `Do you hear it? No? That's okay. Most people don't. Most people aren't listening at four.`,
      `I'm not crazy. I'm just early. Everybody's a little crazy until they're right.`,
    ],
    warm: [
      `The drive-thru speaker says "welcome" all night. I started saying it back. Felt rude not to.`,
      `One time it said "turn left." I turned left. Found a dog. The dog's fine. I named it Speaker.`,
      `People think I'm waiting for something big. I'm not. I'm waiting for something true. Small is fine.`,
    ],
    ally: [
      `If it ever says your name, I'll write it down exactly. Not what I think it means. Exactly what it said.`,
      `You sit with me, and the post's quieter. I think it likes you. I think it's just listening too.`,
    ],
    lover: [`I'd sit at the post every night forever if you were there. I'd stop listening to it. I'd listen to you.`],
    rival: [`You laughed at the post. That's fine. It forgave you. I'm still working on it.`],
    night: `Shh. It's almost four. It talks the most right before the sun. Sit. Just sit.`,
    about: {
      june: `June taped the post once. All night. She played it back. There was something. She won't say what.`,
      tico: `Tico thinks the post's a broken speaker. It is a broken speaker. That's not the same as not talking.`,
    },
  },
  tico: {
    stranger: [
      `You want a taste? First one's free. Second one's also free. Third one, we talk.`,
      `Forty-one pockets. People think it's forty. It's forty-one. The last one's for luck.`,
    ],
    warm: [
      `My abuela grew chiles in a coffee can on a fire escape. I'm doing the same thing. Same can. Different city.`,
      `Everything up here tastes like a meeting decided it. I want things to taste like somebody did.`,
      `Kiki brought me a postcard from your city once. It was just a picture of a pipe. I love it. It's on my wall.`,
    ],
    ally: [
      `If Della ever puts my face on the screen again, you're the one I'm hiding behind. Just so you know.`,
      `One day this whole city's going to know what hot is. And they'll know you helped. That's a promise, man.`,
    ],
    lover: [`I kept one pocket empty. Didn't know why. Now I know. It's for whatever you hand me.`],
    rival: [`Your pockets are empty. All of them. Spiritually. Think about that.`],
    night: `The checkpoints change shift at one. That's my hour. Everybody's sleepy. Including me. But I'm better at it.`,
    about: {
      della: `Della. Hi. I'm not carrying anything. These are just very full pockets. Of air.`,
      lupe: `Lupe makes the only food up here worth smuggling for. That's why I smuggle for her.`,
    },
  },
  june: {
    stranger: [
      `Say your name slowly. It's for the tape. Someday somebody will want to know you were here.`,
      `I've lived in this town seventy-one years. It's been called four different things. I've called it home every time.`,
    ],
    warm: [
      `When the franchise first came, it was one window. We were all so happy. Then it was two windows. Then it was the town.`,
      `My husband proposed at the old fountain. It's a drink dispenser now. I still stand by it on our anniversary.`,
      `I've got nine hundred tapes. Most of them are people saying what they had for breakfast. Those are the important ones.`,
    ],
    ally: [
      `When I'm gone, the tapes go to whoever will play them. Not keep them. Play them. You'd play them.`,
      `You remind me of the people who were here before. Not the town. The people. They'd have liked you.`,
    ],
    lover: [`At seventy-one you don't play coy. I like you. I'm saying it on tape so you can't pretend I didn't.`],
    rival: [`I've got you on tape being rude. Forty years from now, somebody'll hear it. Think about that.`],
    night: `Old women don't sleep. We just remember things louder.`,
    about: {
      hollis: `Hollis has been on my tapes since he was nineteen. He's still saying the same thing: "the line's too fast."`,
      della: `Della came to me to be recorded. Nine years switched on and she wants to be in the history. That's how you know someone's real.`,
      benny: `Benny's post. I've recorded it seven times. On the seventh tape there's a voice. I haven't decided what it means yet.`,
    },
  },
};

if (typeof module !== 'undefined') module.exports = { TALK };
