'use strict';
// ===== DEAD AIR: the twelve provincial courts. The barons and duchesses are gone; the Basin's other crowns went to the cast
// of the other carts, each in their own voice, each with one piece of business of their own (a side quest with no deadline).
// Quests ride the normal machinery (G.quests, questPopulate, onKill, the captive/fetch handlers) with q.side = region id.
const COURT = {
  jackpot: {
    greet: '(A big orange cat in a trench coat sits behind a desk that used to be a craps table. A tin star is pinned under his lapel. He does not get up.)\n\n"Jackpot. Border town. The kind of place where luck comes in on the bus and leaves in a box. I\'m the Baron. I\'m also the law, which saves on paperwork."',
    who: '"JB Garfield. Private investigator, retired. Baron, accidental. They needed somebody who\'d read the fine print and I needed somewhere warm to sleep after lunch.\n\nI keep the peace. I keep the books. I keep Mondays to myself. Ask anybody."',
    news: ['"Somebody\'s counting cards at the Silver Spur. I\'m letting him. I want to see what he\'s counting toward."', '"A white suit came through asking about tapes. I told him we only stock the lasagna kind. He didn\'t laugh. White suits never laugh."', '"Queen Linda sent a letter offering to buy Jackpot. I wrote back offering to buy Vegas. We\'re both still waiting."'],
    monday: '(The door has a hand-lettered sign: CLOSED. IT\'S MONDAY. YOU KNOW WHY.)\n\n(From somewhere behind the craps table, a voice: "Come back tomorrow. Tomorrow I\'m a different cat.")',
    q: {
      t: 'The Jackpot Job', kind: 'fetch', item: 'The Founding Pan of Jackpot', desc: 'A blackened lasagna pan older than the town, a brass plate riveted to the handle: JACKPOT — EST. AT DINNER.', guard: ['thug', 'The Pan Handler'],
      ask: '"Here\'s the case. Three nights ago somebody walked out of my kitchen with the Founding Pan. The town was founded around that pan. First settlers made a lasagna in it so good they never left.\n\nI know who took it. A two-bit crew calling their boss the Pan Handler. I know where they went, too: {D}. What I don\'t know is how to get there without standing up. That\'s where you come in."',
      remind: '"{D}. The Pan Handler. The pan. In that order, and please don\'t eat anything out of it on the way back."',
      done: '(He takes the pan in both paws and holds it up to the light like a jeweller.)\n\n"There she is. Not a dent.\n\nYou know what the trouble with this job is, kid? Everybody thinks the case is the crime. The case is never the crime. The case is somebody wanting something badly enough to be stupid about it. Usually me."\n\n(He slides a fedora across the table.) "Spare. I don\'t wear it Mondays."',
      gold: 350, reward: () => Object.assign(mkArmor('helm', 'leather'), { ench: 'fort_luk', title: "JB's Spare Fedora" }),
      after: '"Pan\'s back, town\'s fed, Baron\'s asleep. A good week. Don\'t ruin it."',
    },
  },
  winnemucca: {
    greet: '(The Duke is enormous, square-jawed and smiling a smile that has clearly been tested on audiences. His coronet looks like it came in a blister pack.)\n\n"HELLO, CITIZEN! Welcome to Winnemucca! I am your Duke! I am HU-MAN! I am a NORMAL HUMAN, which is the most popular kind!"',
    who: '"I was made by the Sequel Committee to be the hero everybody wants. Ninety-one percent approval in the twenty-five to forty bracket!\n\n(The smile holds a second too long.)\n\nThey sent me out here to replace somebody. He was gone when I got here. So now I\'m the Duke. Nobody focus-tested that part."',
    news: ['"The Committee mailed me a sequel notice. I\'m not sure if it\'s for me or about me."', '"I lifted a stagecoach over my head yesterday to show the children. They asked me to put it down. I didn\'t know what to do after that."', '"The ranchers say I don\'t talk like a person. I asked them how a person talks. They said, not like that."'],
    q: {
      t: 'Batch Five', kind: 'slay', boss: 'HU-MAN Batch 5 (Improved)', mon: 'rogue',
      ask: '"Citizen. I have... a problem. (He lowers his voice. It is still very loud.)\n\nThe Sequel Committee shipped a newer HU-MAN. Batch Five. Improved jaw. Fewer opinions. He\'s camped in {D}, waiting for the Committee to tell him to come and be Duke instead of me.\n\nI could fight him myself, but we have the same moves. It would just be a very long dance. Will you go?"',
      remind: '"Batch Five. {D}. He\'ll look like me but more. Please don\'t tell him where I live. He already knows where I live."',
      done: '(The Duke is quiet for a long moment. It is the first thing he has done that does not look rehearsed.)\n\n"So I\'m the one that\'s left. That doesn\'t make me the real one. There isn\'t a real one. There\'s just... whoever stays."\n\n"Citizen, can I ask you something nobody asked the focus group? What should I be called?"',
      choice: [['"Hugh. You look like a Hugh."', '"Hugh." (He tries it. He tries it again, quieter.) "Hugh. That\'s mine. Nobody tested it. Thank you."', { hugh: 1 }], ['"HU-MAN suits you fine."', '"HU-MAN it is! Ninety-one percent can\'t be wrong!" (He laughs, and this time the laugh sounds like his.)', {}]],
      gold: 400, reward: () => Object.assign(mkArmor('gauntlets', 'chain', 'steel'), { ench: 'fort_str', title: 'Focus-Tested Gauntlets' }),
      after: '"Winnemucca is safe, and it has only one Duke. That\'s the right number of Dukes. I counted."',
    },
  },
  pyramid: {
    greet: '(In the middle of the throne room, in a wooden washtub of lake water, a great white shark wearing a small coronet looks at you with enormous weariness.)\n\n"Count of Pyramid Lake. Yes, I\'m a shark. Yes, I\'m in a tub. No, you may not jump over me."',
    who: '"Bruce. I used to be a ratings stunt. They\'d tie a man to some skis and fling him over me, and the numbers would go up, and then they\'d need a bigger shark and a bigger jump.\n\nI came out here because it\'s a lake in a desert and nobody expects anything of a lake in a desert. They made me Count. I count. Mostly fish."',
    news: ['"There\'s a ship at the bottom of my lake. I swim past it every morning. Somebody washed up out of it last month, small and green. Was that you? You owe me a hull."', '"A man from the network came to see me. I ate his clipboard. Professionally."', '"Water-ski sales are up in Pyramid. I find that suspicious."'],
    q: {
      t: 'No More Jumping', kind: 'slay', boss: 'The Stunt Coordinator', mon: 'hackmage',
      ask: '"A stunt crew has moved into {D}. They\'re building a ramp. A big one. They\'ve been measuring me from the shore with a long pole when they think I\'m asleep.\n\nTheir Stunt Coordinator is the one with the megaphone. Make him stop. I don\'t care how. I\'m a shark, I\'m not squeamish, I just can\'t climb stairs."',
      remind: '"{D}. The Stunt Coordinator. If you hear somebody shouting \'AND... ACTION\', you\'re close."',
      done: '"It\'s done? No ramp? (A slow, enormous exhale through the gills.) Good.\n\nYou know what the worst part was? Not the jumping. It was that everybody watching thought I wanted it. That I was in on the bit. I was never in on the bit. I was just the thing in the water.\n\nHere. One of my teeth. I grow new ones. It\'s the one thing about me that was never a stunt."',
      gold: 350, reward: () => Object.assign(mkJewel('amulet', 'dmg'), { title: "Bruce's Tooth" }),
      after: '"No ramps on my lake. Swim any time. Just not near the middle. That\'s where I think."',
    },
  },
  lovelock: {
    greet: '(The Boy-Baron of Lovelock is a small kid in a paper crown and a sash much too big for him. He is standing with his knees pressed together.)\n\n"Hi! Are you from somewhere else? Is it nice there? Do they have bathrooms?"',
    who: '"I\'m Pee Kid! Why do they call me a baron? Is it because I asked? I asked a lot of things.\n\nThe grown-ups say the town runs on me. Isn\'t that weird? How does a town run on a kid? Why are the lights brighter when I really, really need to go?"',
    news: ['"Did you know Lovelock is named after locks? Why does everybody lock everything here? Is it so things stay where they are?"', '"Why does the council meet in the generator room? Why is there a chair in there with my name on it?"', '"A lady with a big nose and a whistle runs the school. Why does she follow me to the washroom? Why is it always locked when I get there?"'],
    q: {
      t: 'The Bathroom Key', kind: 'fetch', item: 'The Bathroom Key', desc: 'A big brass key on a wooden paddle stencilled BOYS. It has never been used.', guard: ['hackmage', 'Miss Nose, Hall Monitor'],
      ask: '"Can you keep a secret? Can you keep a secret even if it\'s about plumbing?\n\nThe grown-ups locked the bathroom. Why would they do that? I think it\'s because the generator runs better when I can\'t go. Is that allowed? Miss Nose took the key to {D}. Why would anybody take a key to a dungeon?\n\nCould you get it back? Could you hurry?"',
      remind: '"Is it still in {D}? Is Miss Nose still there? Is it bad that I\'m hopping?"',
      done: '(He snatches the key, says "THANK YOU!" and is gone through a side door at a dead run.)\n\n(Somewhere under the palace a great machine winds down. The lights of Lovelock dim, one street at a time, and nobody dies. A courtier looks at the ceiling. "We\'ll have to find another way to run the town," he says. "An honest one, possibly.")\n\n(A while later the Baron comes back, much happier, and gives you a hall pass.) "Why didn\'t anybody just ask me?"',
      gold: 300, reward: () => Object.assign(mkJewel('ring', 'fort_spd'), { title: 'The Hall Pass' }),
      after: '"The lights are dimmer now. Is that bad? The council says it\'s bad. I think it\'s better. Is it okay to think different from the council?"',
    },
  },
  tahoe: {
    greet: '(The Duke of Tahoe stands at the long lodge window looking at the lake. He turns, and his face is the same face as the Engine\'s, the Regent\'s, the King\'s: but new, and careful.)\n\n"A visitor. Forgive me, I was remembering something. I am never sure whose."',
    who: '"New Face. Duke of Tahoe, by appointment of nobody in particular. I came from another history.\n\nI remember a workshop I never stood in. I remember carrying a small green man out of a facility under the desert. I didn\'t. Someone older did. I just have the memory, the way a house has the last tenant\'s nail holes."',
    news: ['"The lake is very deep. Some nights I think the bottom of it is the bottom of everything."', '"The Regent in Tonopah writes to me as if we are brothers. Perhaps we are. Perhaps we are the same letter, copied."', '"I built a machine last winter that could make the snow fall upward. I did not ask the snow. I took it apart."'],
    q: {
      t: "Somebody Else's Rescue", kind: 'fetch', item: 'Reel: The Original Rescue', desc: 'A film reel in a dented can. Masking tape on the lid, in an older hand: THE BOY. DON\'T SHOW THE NEW ONE.', guard: ['wraith', 'The Archivist'],
      ask: '"There is a reel. The original footage of the rescue I remember and never performed. It is in {D}, guarded by something that files things.\n\nI want to watch it. I want to see where his hands were and where mine weren\'t. Will you bring it to me?"',
      remind: '"{D}. The reel. I keep remembering you have already brought it. You have not. That is my problem, not yours."',
      done: '(He holds the can without opening it.)\n\n"Now that I have it, I am not sure I should look. If I watch it, I will know exactly what he did. Then I will remember it perfectly, and it will still not be mine."',
      choice: [['"Watch it. Know what\'s yours by what isn\'t."', '(The lodge goes dark. Flicker. A small figure carried through white corridors by somebody older.) (When the lights come up the Duke is crying a little, and smiling.) "His hands were steadier. Mine will have to be, from now on. Thank you."', { reelWatched: 1 }], ['"Keep it sealed. Be somebody new."', '(He sets the can on the mantel, unopened.) "Somebody new. Yes. I will leave his rescue to him and do a smaller one of my own. The snow, perhaps. I owe the snow an apology."', { reelSealed: 1 }]],
      gold: 350, reward: () => Object.assign(mkJewel('ring', 'fort_int'), { title: 'Lodge-Green Signet' }),
      after: '"Every morning I check which memories are mine. There are more of them now. Small ones. This is one."',
    },
  },
  austin: {
    greet: '(The throne is empty. Above it, a tall hooded figure whose face is a glowing screen. Lines of text scroll up it faster than you can read.)\n\n<pogfrog> NEW PERSON\n<x_xX_Lurker_Xx_x> hi\n<backseat_bob> ask them about the quest\n<mod_mandy> chat be nice',
    who: '<backseat_bob> we are the chat\n<mod_mandy> The Commonwealth of Austin is governed by the Chat. Every voice counts. Some count twice.\n<pogfrog> we used to just watch\n<x_xX_Lurker_Xx_x> then the streamer left and nobody turned us off\n<backseat_bob> so now we run a county. ez',
    news: ['<pogfrog> RUMOUR: the ghost in tonopah is a guy in a sheet\n<mod_mandy> that\'s not a rumour, that\'s the ghost\n<pogfrog> RUMOUR CONFIRMED', '<backseat_bob> go to rhyolite\n<mod_mandy> don\'t go to rhyolite\n<backseat_bob> go to rhyolite AFTER\n<x_xX_Lurker_Xx_x> after what', '<x_xX_Lurker_Xx_x> i saw a shark with a crown up north\n<pogfrog> CLIP IT'],
    q: {
      t: 'Chat Decides', kind: 'vote', item: 'The Golden Emote', desc: 'A heavy gold coin stamped with a frog face. Somebody has worn the edges smooth by rubbing it for luck.',
      ask: '<mod_mandy> The Chat has a job for you. As is tradition, we will vote on what it is.\n<backseat_bob> POLL\n<pogfrog> POLL POLL POLL\n\n(Three options scroll up the screen. The dungeon is {D} either way.)',
      votes: [['<pogfrog> GET THE GOLDEN EMOTE', 'fetch', null], ['<backseat_bob> kill the banhammer', 'slay', ['golem', 'The Banhammer']], ['<x_xX_Lurker_Xx_x> someone rescue the lurker pls', 'rescue', 'A Lurker Nobody Noticed']],
      remind: '<backseat_bob> {D}\n<mod_mandy> You voted. Go do the thing you voted for.\n<pogfrog> any% speedrun',
      done: '<pogfrog> WE DID IT\n<mod_mandy> YOU did it. We watched.\n<backseat_bob> i told you the plan would work\n<x_xX_Lurker_Xx_x> you said to go left\n<backseat_bob> the plan was to go left WELL\n\n(The screen fills with little green hearts. One of them drops out of the screen and lands in your hand. It is a ring.)',
      gold: 350, reward: () => Object.assign(mkJewel('ring', 'fort_luk'), { title: 'Ring of the Commonwealth' }),
      after: '<mod_mandy> Thank you for supporting the Commonwealth.\n<pogfrog> W\n<x_xX_Lurker_Xx_x> W',
    },
  },
  eureka: {
    greet: '(The Count wears a crimson three-piece suit and a smooth red visor that hides the top of his face. Behind him, through the window, smokestacks.)\n\n"Eureka. A town named for finding things. I found it. Then I built factories on it. Welcome."',
    who: '"Tycoon X. Count of Eureka. Industrialist. Before you ask who I am under the visor: Spoilers.\n\nThe man in Charleston says \'no spoilers\' because he doesn\'t want to tell you. I say \'spoilers\' because I would rather you were afraid of the answer."',
    news: ['"The Spooky Ones have been seen near my mines. Empty suits that walk. I am considering suing them for the design."', '"I sent the Queen in Vegas a bid to manufacture her Lindoids at half the cost. She sent back one word: Compliance. I think it was a counteroffer."', '"Production is up eleven percent. Nobody knows what we are producing. That is how you keep a secret: you make so much of it."'],
    q: {
      t: 'Quality Control', kind: 'slay', boss: 'BULK-01 (Prototype)', mon: 'golem',
      ask: '"A prototype walked off my line. BULK-01. Mass-production armour, no pilot, no conscience, and as it turns out, no off switch. It has gone to ground in {D}.\n\nIf the other crowns find it, they will copy it. If you find it, you will break it. I would prefer you broke it."',
      remind: '"{D}. BULK-01. It will try to get you to sign a delivery note. Don\'t."',
      done: '"Broken? Good. One less thing in the world with my name on it.\n\nYou want to ask. Everyone wants to ask. Who is under the visor. Whose face." (A thin smile below the red glass.) "Spoilers.\n\nTake this. Chrome, my own forge. It will last longer than either of us."',
      gold: 450, reward: () => Object.assign(mkWeapon('warhammer', 'chrome'), { ench: 'dmg', title: 'The Tycoon\'s Gavel' }),
      after: '"Quality control is a never-ending job. That is why I have you. Figuratively. Spoilers."',
    },
  },
  ely: {
    greet: '(The Margrave is tall and thin and bony, with a grinning jack-o-lantern for a head, wearing a Santa coat over a pinstripe suit. There is tinsel on the throne.)\n\n"HO HO H— no. No, wait. Ahem. Welcome to Ely, traveller. It is nearly Christmas. It is always nearly Christmas here. I have decreed it."',
    who: '"I am the Pumpkin King. Margrave of Ely. Lord of a whole holiday back home, and very good at it, and somehow that was never enough.\n\nI saw someone save Christmas once. A little green fellow. I have wanted the coat ever since."',
    news: ['"The children of Ely have started leaving me candy corn and a note: \'for Santa.\' I eat the candy corn. I keep the notes."', '"I tried going down a chimney. Ely\'s chimneys are mostly mine shafts. It was very educational."', '"The Queen in Vegas put her tree up in October. I respect that. I was hoping to have the idea first."'],
    q: {
      t: 'Naughty or Nice', kind: 'fetch', item: 'The List (Checked Twice)', desc: 'A long scroll of names, each ticked twice in red ink. Your name is on it. The tick is in pencil.', guard: ['skeleton', 'The Elf on the Shelf'],
      ask: '"There is a List. THE List. Names, two ticks each. Whoever holds it is Santa: that is the rule, I am almost sure.\n\nA copy was stolen from the post office and taken to {D}. Fetch it for me. And then, finally, I will be who I am supposed to be."',
      remind: '"{D}. The List. Checked twice. Please do not read it. I would like to be the one who knows."',
      done: '(He unrolls the List. It goes on for a long time. Near the bottom, in small handwriting: THE PUMPKIN KING — VERY GOOD AT HALLOWEEN.)\n\n"...Oh."',
      choice: [['"Keep it. Be Santa if you want."', '"I will try!" (He puts the coat straight.) "Ho. Ho. Ho." (It is not very good. He looks happy anyway.) "Merry... Merry Halloween."', { pumpkinSanta: 1 }], ['"Halloween needs you. Go home for a bit."', '(He looks at the List for a long time, and then at the tinsel, and then he laughs: a big, hollow, honest laugh.)\n\n"Halloween is in a week, isn\'t it. Always is, somewhere." (He takes off the Santa coat and folds it very carefully.) "I\'ll keep the coat. I\'ll wear it on the twenty-sixth."', { pumpkinHome: 1 }]],
      gold: 350, reward: () => Object.assign(mkJewel('amulet', 'regen'), { title: 'Candy Corn Amulet' }),
      after: '"The List says I\'m good at what I\'m good at. Who knew. (The List knew.)"',
    },
  },
  gabbs: {
    greet: '(The Inspector-Count is crouched in the middle of the throne room, looking at the floor through a magnifying glass. He stands up slowly and the courtiers all sit down.)\n\n"Sorry. Habit. Something was spilled here three days ago, and somebody cleaned it up badly. Welcome to Gabbs."',
    who: '"Pee Boy. Inspector-Count of Gabbs. They gave me a county because I kept finding things in it that people didn\'t want found.\n\nI inspect. That\'s the job. You look at a thing until it tells you what happened. Usually it\'s something small. Sometimes it isn\'t, and those are the cases you don\'t talk about over dinner."',
    news: ['"The magnesium works lost a ton of ore last month. On paper. In the ground it\'s still there. Somebody\'s paperwork is lying."', '"Kuma says I need a hobby. I said inspecting is a hobby. Kuma said that\'s the problem."', '"There\'s a cat in Jackpot who says he\'s a detective. He is. Don\'t tell him I said so."'],
    q: {
      t: 'Partner Down', kind: 'rescue', captive: 'Kuma', line: '"Took you long enough." (Kuma is calm, bruised, and very annoyed.) "Tell the Inspector I found what he sent me for. Tell him he owes me a dinner. I\'ll make my own way out — I know which way out. Unlike some."',
      ask: '"My partner, Kuma, went into {D} to inspect a claim and hasn\'t come out. Two days. Kuma always comes out. Kuma is the one who comes out.\n\nI\'d go myself, but if I go in after Kuma and don\'t come out, there\'s nobody left to come out. Bring my partner back."',
      remind: '"{D}. Kuma. Big, patient, unimpressed. If you find somebody telling the monsters to wipe their feet, that\'s Kuma."',
      done: '(Kuma is already back, sitting in the courtier\'s chair, eating. The Inspector-Count looks more relieved than he wants you to see.)\n\n"Kuma says you were quick. Kuma doesn\'t say that. Thank you.\n\nHere. My spare lens. Look at things until they tell you what happened. It works on people too, but go easy."',
      gold: 350, reward: () => Object.assign(mkJewel('amulet', 'light'), { title: "Inspector's Lens" }),
      after: '"Kuma\'s back on the case. I\'m back on the floor. Don\'t step there, by the way. Something was spilled."',
    },
  },
  caliente: {
    greet: '(The Duke is a green Martian in a glass bubble helmet and a purple cape, scowling. Every courtier in the room is very carefully not smiling.)\n\n"STATE YOUR BUSINESS, EARTHLING. And if you say \'take me to your leader\' I will have you disintegrated. I AM the leader. That\'s the whole joke and I\'m tired of it."',
    who: '"Roscoe Nine-Planets. Duke of Caliente. Old guard of the Crashers. We came down in the fifties to conquer and everybody laughed, so we stayed out of spite.\n\nYou know what we decided? Landing means belonging. You crash here, you\'re from here. That goes for you too, little green normal human. Don\'t give me that look. I\'ve seen your ship."',
    news: ['"There\'s a highway out past town they call the Extraterrestrial Highway. Named after us. Nobody asked us. Typical."', '"Somebody in Vegas is selling rubber masks of my face. Sold out in a week. I am both furious and flattered."', '"The Caterpillar up north asked me who I was. I said a Martian. He said \'are you?\' Rude."'],
    q: {
      t: 'Take Me to Your Leader', kind: 'fetch', item: "Roscoe's Ray-Gun", desc: 'A chrome ray-gun with fins and a glass bulb on the end. The trigger has been polished by an angry thumb.', guard: ['hackmage', 'The Director'],
      ask: '"My ray-gun. A film crew stole it to use as a PROP. A prop! They\'re shooting a picture in {D} called INVASION OF THE GREEN MEN, and the Director keeps pointing my own ray-gun at extras and yelling \'zap\'.\n\nGet it back. I don\'t care about the picture. I care about the ray-gun, and my dignity, in that order."',
      remind: '"{D}. The Director. My ray-gun. If anybody says \'take me to your leader\' to you in there, you have my permission."',
      done: '(He snatches the ray-gun, points it at the ceiling, and pulls the trigger. A small sad beep.)\n\n"Out of charge. It\'s been out of charge since nineteen fifty-three. That was never the point.\n\nYou crashed here too. Landing means belonging. Here: a Crasher ring. If anybody tells you you\'re not from here, show them that."',
      gold: 350, reward: () => Object.assign(mkJewel('ring', 'fort_end'), { title: 'Crasher Ring' }),
      after: '"Caliente stands. Stop smiling. ...Fine. Smile a little."',
    },
  },
  goldfield: {
    greet: '(The Baron is a tall, gaunt man in an immaculate white suit, white gloves, white hat, small dark glasses. He is so still that you check whether he is breathing.)\n\n"Welcome to Goldfield. Please wipe your feet. Please do not touch anything. Please."',
    who: '"Mr. White. Baron of Goldfield. I keep things tidy.\n\nYou are going to ask me about the men in white suits, and Old Facility 12, and a tape. (A small polite pause.) That is not my department. I have many departments. That is not one of them."',
    news: ['"Goldfield is the cleanest town in the Basin. We achieved this by removing everything that was not clean."', '"The Queen in Vegas and I disagree about the word \'compliance\'. She uses it as a verb. I use it as a lifestyle."', '"Someone has been leaving sagebrush on my doorstep. It is natural. I cannot bear it."'],
    q: {
      t: 'A Stain on the Suit', kind: 'slay', boss: 'The Man in the Stained Suit', mon: 'thug',
      ask: '"One of my men has... soiled himself. Not literally. His suit is stained, and so is his conduct. He has taken some of my other men into {D} and is running them as his own crew.\n\nI cannot go myself. It is very dusty there. Will you correct him? Quietly. With as little mess as possible."',
      remind: '"{D}. The stained one. You will know him. Everything else in there is the colour it should be."',
      done: '"Corrected. Thank you." (He folds a white handkerchief into a perfect square and hands it to you. It has nothing in it. Then he hands you gloves.)\n\n"They do not stain. Nothing gets on them. Nothing gets in. I find that comforting. Perhaps you will."',
      gold: 400, reward: () => Object.assign(mkArmor('gauntlets', 'plate', 'silver'), { ench: 'res_shock', title: "Mr. White's Gloves" }),
      after: '"Goldfield is tidy again. Please wipe your feet on the way out as well."',
    },
  },
  searchlight: {
    greet: '(The Countess has CEO Linda\'s face and ponytail, but softer, in pastel pink, with a badge that reads LITE and a customer-service smile that is surprisingly sincere.)\n\n"Hi! Welcome to Searchlight, a proud franchise of the Kingdom of Vegas! How can I help you today?"',
    who: '"I\'m Linda Lite! I\'m a reduced-strength companion product modelled on Queen Linda. All the vision, none of the hostile takeovers!\n\nShe gave me Searchlight to run. I think it was a test. I think I\'m passing. I write her every week. She writes back sometimes. Short letters, but she always signs them."',
    news: ['"The searchlights in town were Queen Linda\'s idea. They point at the sky so customers in heaven know where to shop."', '"A man in a sheet came by looking for \'Lin\'. I told him I\'m only Lite. He cried a little. I gave him a coupon."', '"Customer satisfaction is at ninety-four percent. The other six percent are mostly coyotes."'],
    q: {
      t: 'Customer Satisfaction', kind: 'rescue', captive: 'Mystery Shopper #7', line: '"Oh thank goodness. I came in here to rate the experience and the experience tried to eat me." (They make a note on a clipboard.) "Two stars. Tell the Countess I\'m alive. Tell her the rescue was five stars."',
      ask: '"Okay, this is a little embarrassing. Queen Linda sends mystery shoppers to rate my franchise. Number Seven wandered into {D} and hasn\'t come back. If a mystery shopper goes missing on my watch, that\'s a one-star review!\n\nCould you bring them home? I\'ll make it worth your while. I\'m authorised to do that!"',
      remind: '"{D}! Mystery Shopper #7! They\'ll have a clipboard. They always have a clipboard."',
      done: '"Five stars for the rescue? FIVE?" (She does a small, completely unprofessional jump.) "She\'s going to read that. She\'s going to read that and she\'s going to be... well, she\'s going to say \'acceptable.\' That\'s the best word she has!\n\nHere. A lifetime membership. It\'s the Lite version. It still works everywhere."',
      gold: 350, reward: () => Object.assign(mkJewel('amulet', 'fort_luk'), { title: 'Lifetime Membership (Lite)' }),
      after: '"Thank you for choosing Searchlight! Please come again! I mean it. I\'m allowed to mean it."',
    },
  },
};
const courtRid = o => REGIONS[o.reg].id;
const courtName = rid => rid === 'winnemucca' && G.mq.flags.hugh ? 'Duke Hugh' : REGIONS.find(R => R.id === rid).ruler;
const palaceIdx = o => genTown(o).blds.findIndex(b => b.type === 'palace');
// the side-quest dungeon: the nearest ordinary one to the capital, in the same realm if there is one close
function courtDungeon(o) {
  const all = W.locs.filter(l => l.kind === 'dungeon' && !l.mq), d = l => Math.hypot(l.cx - o.cx, l.cy - o.cy) + (l.reg === o.reg ? 0 : 6);
  return all.sort((a, b) => d(a) - d(b) || a.id - b.id)[0];
}
function courtQuest(rid) { return G.quests.find(q => q.side === rid); }
function courtAccept(rid, o, kind, extra) {
  const C = COURT[rid].q, D = courtDungeon(o), name = courtName(rid);
  const q = { id: 'court_' + rid, side: rid, src: 'noble', kind, giver: { loc: o.id, b: palaceIdx(o), n: name, bn: genTown(o).blds[palaceIdx(o)].n }, state: 'active', start: G.t, due: 1e12, dun: D.id, reward: C.gold };
  if (kind === 'fetch') { q.item = C.item; q.desc = C.desc; if (extra !== null && C.guard) q.guard = extra || C.guard; }
  if (kind === 'slay') { const [mon, boss] = extra || [C.mon, C.boss]; q.mon = mon; q.boss = boss; }
  if (kind === 'rescue') { q.captive = extra || C.captive; q.line = C.line; }
  q.title = `${C.t}: ${kind === 'fetch' ? `recover ${q.item}` : kind === 'slay' ? `defeat ${q.boss}` : `rescue ${q.captive}`} in ${D.n}`;
  discover(D.id); G.quests.push(q);
  journal(`NEW QUEST (${name}): ${q.title}. No deadline. Reward: ${q.reward} gold and something of theirs.`); msg('Quest accepted. (L opens your journal.)'); ev({ t: 'sfx', s: 'quest' });
  return q;
}
function courtFinish(rid, q, flags) {
  const C = COURT[rid].q, it = G.p.inv.find(i => i.qid === q.id); if (it) removeItem(G.p, it);
  q.state = 'done'; G.done.push(q.id); G.p.gold += C.gold; const o = W.locs[q.giver.loc]; G.p.rep[o.reg] = (G.p.rep[o.reg] || 0) + 4;
  Object.assign(G.mq.flags, flags || {}); const R = C.reward(); addItem(G.p, R);
  journal(`DONE: ${q.title}. ${courtName(rid)} paid ${C.gold} gold and gave me ${itemName(R)}.`); msg(`You receive ${C.gold} gold and ${itemName(R)}.`); ev({ t: 'sfx', s: 'gold' });
}
const fillD = (s, q, o) => s.replace(/\{D\}/g, W.locs[q ? q.dun : courtDungeon(o).id].n);
function courtTalk(e, o) {
  const rid = courtRid(o), C = COURT[rid], Q = C.q, name = courtName(rid), back = () => courtTalk(e, o);
  e.n = name;
  const d = { title: name, who: e, sub: `${REGIONS[o.reg].title} of ${REGIONS[o.reg].n}`, text: '', opts: [] };
  if (C.monday && isMonday()) return { ...d, text: C.monday, opts: [{ n: 'Goodbye', f: null }] };
  const q = courtQuest(rid), ready = q && q.state === 'active' && (q.got || q.rescued) && (q.kind !== 'fetch' || G.p.inv.some(i => i.qid === q.id));
  if (ready) {
    const note = () => q.note ? '\n\n' + q.note : '';
    if (Q.choice) return { ...d, text: Q.done, opts: Q.choice.map(([n, reply, flags]) => ({ n, f: () => { courtFinish(rid, q, flags); return { ...d, title: courtName(rid), text: reply + note(), opts: [{ n: 'Back', f: back }] }; } })) };
    courtFinish(rid, q); return { ...d, text: Q.done + note(), opts: [{ n: 'Back', f: back }] };
  }
  const rep = questReport(o, palaceIdx(o)); // ordinary crown work still pays out here
  d.text = (rep.length ? rep.join('\n') + '\n\n' : '') + (q && q.state === 'done' ? Q.after : C.greet);
  d.opts.push({ n: 'Who are you?', f: () => ({ ...d, text: C.who, opts: [{ n: 'Back', f: back }] }) });
  d.opts.push({ n: 'Any news?', f: () => ({ ...d, text: Math.random() < .7 ? C.news[Math.floor(Math.random() * C.news.length)] : rumor(e), opts: [{ n: 'Back', f: back }] }) });
  if (!q) d.opts.push({ n: `Ask about ${Q.t}`, f: () => {
    if ((G.p.rep[o.reg] || 0) < -5) return { ...d, text: 'The court will not trust a criminal with this. Mend your reputation in the realm first.', opts: [{ n: 'Back', f: back }] };
    if (Q.kind === 'vote') return { ...d, text: fillD(Q.ask, null, o), opts: Q.votes.map(([n, kind, extra]) => ({ n, f: () => { courtAccept(rid, o, kind, extra); return null; } })).concat([{ n: 'Not now', f: back }]) };
    return { ...d, text: fillD(Q.ask, null, o), opts: [{ n: 'I\'ll do it', f: () => { courtAccept(rid, o, Q.kind); return null; } }, { n: 'Not now', f: back }] };
  } });
  else if (q.state === 'active') d.opts.push({ n: Q.t, f: () => ({ ...d, text: fillD(Q.remind, q), opts: [{ n: 'Back', f: back }] }) });
  d.opts.push({ n: 'Other work for the crown', f: () => {
    if ((G.p.rep[o.reg] || 0) < -5) return { ...d, text: 'The crown does not employ criminals.', opts: [{ n: 'Back', f: back }] };
    const g = genQuest('noble', o, palaceIdx(o), name); g.reward = Math.round(g.reward * 1.5);
    return { ...d, text: `The crown has a task. ${g.title}. Do it by ${dateStr(g.due)} and you'll have ${g.reward} gold.`, opts: [{ n: 'Accept', f: () => { acceptQuest(g); return null; } }, { n: 'Decline', f: back }] };
  } });
  d.opts.push({ n: 'Goodbye', f: null });
  return d;
}
// fetch jobs come with someone guarding the thing
const _questPopulate = questPopulate;
questPopulate = function (S) {
  _questPopulate(S);
  const g = S.g, tp = g.targetPos, y = tileFloor(g, tp.x, tp.z);
  for (const q of G.quests) if (q.side && q.state === 'active' && q.kind === 'fetch' && q.dun === S.o.id && !q.got && q.guard && !G.p.inv.some(i => i.qid === q.id)) {
    const [mon, n] = q.guard; spawnMonster(mon, tp.x + 1.2, y, tp.z + 1.2, { boss: n, hp: MONSTERS[mon].hp[1] * 2, maxhp: MONSTERS[mon].hp[1] * 2 });
  }
};
