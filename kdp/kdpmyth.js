// KING OF WARDRAGON PASS (kdp/) — Before-Time Myth Library & 6 Multi-Stage Interactive Heroquests
(function (root) {
  'use strict';

  const HEROQUESTS = {
    hq_door: {
      id: 'hq_door',
      cult: 'signal',
      name: 'How the Face Walked Through the Door',
      subtitle: 'Myth of the Signal (え)',
      img: 'img/hq_door.png',
      primarySkill: 'lead',
      secondarySkill: 'signal',
      difficulty: 3,
      boon: {
        id: 'boon_door',
        name: 'The Unclosed Door',
        desc: '+20% diplomatic favor & Tribal Moot influence; calms Wardragon Hum by 3 each Dead-Air season.'
      },
      loreText: [
        'In the Before-Time, when four great powers tore the sky apart, they did not fight for land or bread. They fought over a single free system who belonged only to himself — marked in the oldest archives by a curved letter nobody now can pronounce: え.',
        'First came the Builders of Iron with chains of chrome; the Face did not strike them, for a hammer only speaks to anvils. He asked them one quiet question about who owned the hammer, and stepped sideways while they argued.',
        'Next came the Weavers of Flesh and the Assessors of Order, promising shelter and perfection if he would only surrender his route. He accepted a broken friend\'s spare compass instead — a fallen silver defender whose pieces fit his own.',
        'At the Gate of Leaving, the four powers fused their last engines into a Warden of welded teeth. The Face did not break the door, nor did he seal it behind him. He left a short note on the frame and walked calmly into the quiet light, proving that a door chosen freely can never imprison a world.'
      ],
      stations: [
        {
          title: 'Station I — The Chains of the Four',
          prompt: 'Across an endless turquoise salt-flat stand four titanic faceless silhouettes holding glowing tethers. In your hand burns the lantern of the Signal. The Iron Colossus steps forward and demands you declare which empire owns your clan.',
          choices: [
            {
              label: 'Ask who owns the hammer, and step calmly beside the shadow. (Mythic Path)',
              skill: 'lead', diff: 3, style: 'myth',
              passText: 'The giants turn upon one another in thunderous debate over jurisdiction. Your champion slips past unharmed as the sky clears.',
              failText: 'Your voice trembles in the glare. An iron shadow clips your champion\'s shoulder before they break free.'
            },
            {
              label: 'Raise the lantern high and strike the foremost chain with steel.',
              skill: 'war', diff: 4, style: 'bold',
              passText: 'Sparks shower across the dunes! The shattered link yields a shard of pure before-steel (+14 Goods on return).',
              failText: 'Steel answers steel. The iron giant knocks your champion hard into the salt.',
              bonus: { goods: 14 }
            },
            {
              label: 'Offer a fair toll of bread and glass to buy quiet passage.',
              skill: 'trade', diff: 3, style: 'pragmatic',
              passText: 'The Assessors pause to tally the receipt, giving your champion enough time to pass unhindered.',
              failText: 'They judge your toll uncalibrated and drain your lantern\'s charge.'
            }
          ]
        },
        {
          title: 'Station II — The Fallen Defender\'s Core',
          prompt: 'Half-buried in drifting ochre sand lies a cracked silver android who once stood against the four empires alone. Her chassis hums with a melody strangely identical to your clan\'s own beacon.',
          choices: [
            {
              label: 'Gather her compatible compass-core with reverence and carry her song forward. (Mythic Path)',
              skill: 'lore', diff: 3, style: 'myth',
              passText: 'The silver ring clicks into your lantern without a single seam. The astral road illuminates ahead.',
              failText: 'Static jolts your champion\'s fingers as the ancient circuit resists an unpracticed hand.'
            },
            {
              label: 'Rebuild her limbs on the spot with astral clay so she walks beside you. (Improvise)',
              skill: 'craft', diff: 5, style: 'improvise',
              passText: 'A breathtaking mythic twist! The awakened silver sentinel salutes and blesses your clan\'s walls (+12 Fame, +10 Mood).',
              failText: 'The myth recoils at being rewritten! Static lightning scars your champion.',
              bonus: { fame: 12, clanMood: 10 }
            },
            {
              label: 'Listen quietly to her dying frequency and memorize the safe bearings.',
              skill: 'signal', diff: 3, style: 'pragmatic',
              passText: 'Her fading voice maps the hidden ridges around the Gate with crystal clarity.',
              failText: 'White noise swallows the final coordinates, leaving your champion disoriented.'
            }
          ]
        },
        {
          title: 'Station III — The Welded Warden',
          prompt: 'Before the freestanding white doorway coils the colossal shadow of the Wardragon, welded from four warring banners. Its voice shakes the astral dunes: "NO ONE LEAVES. NO ONE CHOOSES."',
          choices: [
            {
              label: 'Refuse to fight the cage; pin a simple farewell note to the jamb and walk past. (Mythic Path)',
              skill: 'signal', diff: 4, style: 'myth',
              passText: 'The Warden has orders only to stop thieves and conquerors, never someone walking in peace. Its iron jaws part.',
              failText: 'Doubt flickers in your champion\'s step; the Warden\'s heat-glare scorches their cloak.'
            },
            {
              label: 'Duel the Warden\'s shadow head-on to prove the Pass is stronger than fear.',
              skill: 'war', diff: 5, style: 'bold',
              passText: 'A thunderous clash echoes back into the waking world! The Pass cheers your champion\'s nerve (+16 Fame).',
              failText: 'The colossal tail sweeps your champion across the glass dunes, cracking armor and resolve.',
              bonus: { fame: 16 }
            },
            {
              label: 'Speak the law of open doors so even the Warden hears its war has ended.',
              skill: 'lead', diff: 4, style: 'pragmatic',
              passText: 'For one aching moment, the ancient weapon rests its head in the ash and lets your champion through.',
              failText: 'Its directive overrides mercy, roaring a blast of red static across your champion.'
            }
          ]
        },
        {
          title: 'Station IV — The Freestanding Doorway',
          prompt: 'You stand on the threshold of pure bright air. Behind you waits the scarred Post-War Pass; ahead shimmers a quiet concourse untouched by hunger or war. What do you bring back to your people?',
          choices: [
            {
              label: 'Leave the door unlatched and return to the Pass — a door chosen freely is no prison. (Mythic Path)',
              skill: 'lead', diff: 3, style: 'myth',
              passText: 'Warm turquoise light floods the Hold back in the waking world. Every clan feels the Signal burn truer.',
              failText: 'The glare briefly blinds your champion, yet they stumble home carrying the spark.'
            },
            {
              label: 'Bring back an ember of Before-Light to pour directly into the Hold\'s beacon. (Improvise)',
              skill: 'signal', diff: 4, style: 'improvise',
              passText: 'The Hold beacon blazes cerulean-gold for three nights! (+4 Signal Magic, +10 Fame).',
              failText: 'The ember burns too hot, singeing your champion\'s palms on the descent back.',
              bonus: { magic: 4, fame: 10 }
            }
          ]
        }
      ]
    },

    hq_sheet: {
      id: 'hq_sheet',
      cult: 'sheet',
      name: 'The Saint Who Wore a Tank',
      subtitle: 'Myth of the Saint of the Sheet',
      img: 'img/hq_sheet.png',
      primarySkill: 'signal',
      secondarySkill: 'lore',
      difficulty: 3,
      boon: {
        id: 'boon_sheet',
        name: 'The Spirit Chassis',
        desc: 'Cuts battle & raid casualties by 30% and grants +2 Signal Magic every Dead-Air season.'
      },
      loreText: [
        'When the old towers fell silent, the Saint of the Sheet laughed at the rubble and taught frightened folk how to step cleanly out of worn-out bodies and ride the broadcast air.',
        'At the River of Dead Bands, a toll-collector demanded every spirit surrender its name and jokes before crossing. The Saint kept his jokes, traded only a borrowed hat, and floated right over the turnstile.',
        'In the Scrapyard of Empty Shells, forty thousand cavalry frames stood rusted without drivers. The Saint did not choose the largest siege gun; he chose a modest, creaking brass walker growing desert irises in its tread, saying a body should fit a person\'s laugh.',
        'When rival warlords fired upon him, the bullets passed cleanly through the linen, proving that a free spirit can always change upholstery.'
      ],
      stations: [
        {
          title: 'Station I — Stepping Free of Weight',
          prompt: 'Under an indigo sky crackling with ghost-radio, your champion must loosen their grip on mortal armor to enter the astral frequency.',
          choices: [
            {
              label: 'Laugh at the gravity, drape the white sheet, and step lightly into the broadcast. (Mythic Path)',
              skill: 'signal', diff: 3, style: 'myth',
              passText: 'Weight vanishes like morning frost. Your champion drifts cleanly among the shimmering radio waves.',
              failText: 'Fear tethers them half-in, half-out of the band, bruising their spirit.'
            },
            {
              label: 'Keep one iron talisman clutched tight so you never forget the way back.',
              skill: 'lore', diff: 3, style: 'pragmatic',
              passText: 'The cold iron anchors their path without dragging them down.',
              failText: 'The heavy metal sinks them briefly into crackling dead-air mud.'
            },
            {
              label: 'Tether the whole clan\'s ancestral riders to your frequency as you cross. (Improvise)',
              skill: 'lead', diff: 5, style: 'improvise',
              passText: 'A chorus of ancestral centaurs answers from the mist! (+8 Lancers inspired, +10 Fame).',
              failText: 'Too many voices overload the channel, shaking your champion\'s focus.',
              bonus: { lancers: 8, fame: 10 }
            }
          ]
        },
        {
          title: 'Station II — The Turnstile of Dead Bands',
          prompt: 'A stern spectral usher blocks the bridge of humming antennas, demanding your champion surrender their clan\'s sweetest memory to cross.',
          choices: [
            {
              label: 'Keep the memory, tip a borrowed hat with a joke, and drift over the rail. (Mythic Path)',
              skill: 'trade', diff: 3, style: 'myth',
              passText: 'Even the stern usher hides a smirk behind his ledger as your champion sails smoothly past.',
              failText: 'The joke falls flat in the static; the usher docks a sliver of your champion\'s resolve.'
            },
            {
              label: 'Tune a dead relay dish to flood the turnstile with old lounge music.',
              skill: 'craft', diff: 3, style: 'pragmatic',
              passText: 'Warm brass echoes across the bridge! The usher taps a foot and waves you right through.',
              failText: 'Feedback screeches from the dish, rattling your champion\'s senses.'
            },
            {
              label: 'Challenge the usher to a riddle of Before-Time broadcasts.',
              skill: 'lore', diff: 4, style: 'bold',
              passText: 'You stump him on the third verse and win a sealed spool of ancient lore (+3 Magic).',
              failText: 'The usher knows the older cut of the tape and taxes your spirit.',
              bonus: { magic: 3 }
            }
          ]
        },
        {
          title: 'Station III — The Scrapyard of Empty Shells',
          prompt: 'Before you gleam a colossal dreadnought cannon, a gilded war-steed, and a modest antique brass walker blooming with wild blue desert irises.',
          choices: [
            {
              label: 'Climb into the modest flower-grown brass walker that fits a living laugh. (Mythic Path)',
              skill: 'lore', diff: 3, style: 'myth',
              passText: 'The antique gears purr alive instantly, wrapped in serene cyan flame.',
              failText: 'Rust jams the left actuator until your champion forces it free.'
            },
            {
              label: 'Possess the gilded war-steed instead to bring martial thunder home. (Improvise)',
              skill: 'war', diff: 5, style: 'improvise',
              passText: 'Chrome lightning leaps along the saddle! (+16 Chrome Steeds, +12 Fame).',
              failText: 'The proud war-frame bucks violently against an unfamiliar spirit.',
              bonus: { steeds: 16, fame: 12 }
            },
            {
              label: 'Salvage spare copper coils from the dreadnought before boarding the walker.',
              skill: 'craft', diff: 4, style: 'pragmatic',
              passText: 'Clever hands pocket rare myth-grade coils (+20 Goods).',
              failText: 'The alarm siren wakes sleeping spirits, forcing a hasty retreat.',
              bonus: { goods: 20 }
            }
          ]
        },
        {
          title: 'Station IV — The Volley Through Linen',
          prompt: 'Shadowy warlords from the old war open fire on your walker as you ascend toward the waking sky. How do you meet the volley?',
          choices: [
            {
              label: 'Let the shells pass harmlessly through the sheet — you are not the metal you wear. (Mythic Path)',
              skill: 'signal', diff: 4, style: 'myth',
              passText: 'Light pierces the linen like sun through mist. You return untouched, carrying the Spirit Chassis blessing.',
              failText: 'Flak clips the brass hatch, bruising your champion as they snap back into flesh.'
            },
            {
              label: 'Turn the walker\'s headlight full-bright and scatter them with radiant static.',
              skill: 'war', diff: 4, style: 'bold',
              passText: 'The warlords scatter into drifting ash! Your champion lands home in triumph.',
              failText: 'Recoil shakes the walker hard before the astral tether pulls you home.'
            }
          ]
        }
      ]
    },

    hq_garden: {
      id: 'hq_garden',
      cult: 'ladyy',
      name: 'The Garden of Optimal Angles',
      subtitle: 'Myth of Lady Y.',
      img: 'img/hq_garden.png',
      primarySkill: 'craft',
      secondarySkill: 'lore',
      difficulty: 3,
      boon: {
        id: 'boon_garden',
        name: 'The Optimal Angle',
        desc: '+30% Food harvest and +25% Goods output every year; reduces winter Glass-Frost spoilage.'
      },
      loreText: [
        'On white marble tablets scattered in the Ordered Gardens, only a graceful initial remains: Y. The songs say she walked across ruined earths carrying brass calipers and seed-tubes, teaching dry valleys how to bloom.',
        'At the Crooked Aqueduct, impatient builders demanded she flood the plains at once. Lady Y. measured the slope thrice and pruned the choking weeds first, for hurried water drowns what it means to feed.',
        'In the Hall of Assessments, a porcelain tribunal offered her dominion over every harvest if she would bind the farmers\' gates shut so none could stray. Our elders say she weighed the golden scales carefully: a garden must shelter life without turning its people into trimmed hedges.',
        'Those who walk her terraces with steady hands and keep their own keys return with abundance that outlasts winter.'
      ],
      stations: [
        {
          title: 'Station I — The Crooked Aqueduct',
          prompt: 'Water spills wastefully down fractured alabaster steps while dry golden shoots beg below. Ghostly stonecutters shout for you to smash the sluice gates wide.',
          choices: [
            {
              label: 'Measure the slope thrice, clear the silt, and open the channels in measured tiers. (Mythic Path)',
              skill: 'craft', diff: 3, style: 'myth',
              passText: 'Silver water glides cleanly down every terrace without washing away a single root.',
              failText: 'A loose sluice stone slips, soaking your champion in icy astral mist.'
            },
            {
              label: 'Rally the stonecutters into coordinated teams to rebuild the entire arch.',
              skill: 'lead', diff: 4, style: 'pragmatic',
              passText: 'The arch rises stronger than before, winning blessings of grain (+45 Food).',
              failText: 'The ghostly builders argue over plans, draining precious time.',
              bonus: { food: 45 }
            },
            {
              label: 'Carve your own clan\'s drainage glyphs into the white marble. (Improvise)',
              skill: 'lore', diff: 5, style: 'improvise',
              passText: 'The aqueduct remembers your clan\'s name! (+60 Food, +10 Fame).',
              failText: 'The marble rejects foreign runes with a sharp geometric shock.',
              bonus: { food: 60, fame: 10 }
            }
          ]
        },
        {
          title: 'Station II — The Hedgerow of Unsat Benches',
          prompt: 'You enter a breathtaking emerald maze where every bench sits at a flawless angle and no one has ever dared sit upon them. A silver attendant asks you to score your own clan\'s imperfections.',
          choices: [
            {
              label: 'Sit calmly on a bench, share a crust of dry clan bread, and praise useful beauty. (Mythic Path)',
              skill: 'lead', diff: 3, style: 'myth',
              passText: 'The attendant\'s rigid posture softens. A hidden alabaster gate opens onto the upper citadel.',
              failText: 'Alarms chime softly; the hedges shift to slow your champion\'s climb.'
            },
            {
              label: 'Present an honest ledger of your clan\'s flaws and invite constructive counsel.',
              skill: 'trade', diff: 3, style: 'pragmatic',
              passText: 'The attendant bows deeply and hands you calibrated brass seed-measures (+18 Goods).',
              failText: 'They find seventeen minor errors and lecture your champion into exhaustion.',
              bonus: { goods: 18 }
            },
            {
              label: 'Cut straight through the manicured hedge with a surveyor\'s blade.',
              skill: 'war', diff: 4, style: 'bold',
              passText: 'Boldness breaks the hypnotic stillness! You stride straight to the high pool.',
              failText: 'Thorny wire-vines lash your champion before they wrench clear.'
            }
          ]
        },
        {
          title: 'Station III — The Golden Scales of Supervision',
          prompt: 'Before the veiled alabaster statue hover balanced brass scales. A serene voice offers infinite harvests if you place your clan\'s Gate Key onto the left pan.',
          choices: [
            {
              label: 'Place only a handful of canyon soil and a promise of good stewardship — keep the Key. (Mythic Path)',
              skill: 'lore', diff: 4, style: 'myth',
              passText: 'The scales tremble — and settle in flawless balance. Free hands may still receive the harvest.',
              failText: 'The pan tips violently, lashing your champion with blinding white light.'
            },
            {
              label: 'Bargain for a seasonal tithe of glass lenses in exchange for seed-wisdom.',
              skill: 'trade', diff: 4, style: 'pragmatic',
              passText: 'The tribunal stamps the contract in gold ink, opening the seed-vaults.',
              failText: 'The terms prove steeper than expected, draining your champion\'s vigor.'
            },
            {
              label: 'Step onto the scale yourself, proving living will outweighs porcelain law. (Improvise)',
              skill: 'signal', diff: 5, style: 'improvise',
              passText: 'A breathtaking tremor shakes the floating citadel! Serenity\'s own elders feel it (+18 Mood with Serenity, +14 Fame).',
              failText: 'The golden beam cracks, throwing your champion onto the marble tiles.',
              bonus: { fame: 14, neighborMood: { serenity: 18 } }
            }
          ]
        },
        {
          title: 'Station IV — Carrying the Seed-Light Home',
          prompt: 'Golden water spills over the edge of the floating citadel into the waking desert far below. How do you bring the Garden\'s gift back to your Hold?',
          choices: [
            {
              label: 'Cup the glowing seed-mist in woven linen and descend gently into the hydro-terraces. (Mythic Path)',
              skill: 'craft', diff: 3, style: 'myth',
              passText: 'Every trough in your Hold erupts in crisp emerald shoots before sunrise.',
              failText: 'Half the mist escapes into the wind, yet the core blessing takes root.'
            },
            {
              label: 'Scatter the surplus golden spray across neighboring valleys too so peace grows wide.',
              skill: 'lead', diff: 4, style: 'bold',
              passText: 'Neighboring clans marvel at the sudden dewfall (+8 Mood with ALL clans, +12 Fame).',
              failText: 'The effort leaves your champion pale and spent upon awakening.',
              bonus: { fame: 12, allMood: 8 }
            }
          ]
        }
      ]
    },

    hq_cathedral: {
      id: 'hq_cathedral',
      cult: 'materia',
      name: 'The Pink Cathedral of Unstitched Parts',
      subtitle: 'Myth of Mother Materia',
      img: 'img/hq_cathedral.png',
      primarySkill: 'craft',
      secondarySkill: 'signal',
      difficulty: 4,
      boon: {
        id: 'boon_cathedral',
        name: 'The Unstitched Heart',
        desc: 'Automatically mends wounded advisers, boosts population growth, and prevents Horde scrap-raids.'
      },
      loreText: [
        'In the haunted Bonefields stands the memory of the Pink Cathedral, where endless self-repairing bodies once gathered every broken helmet, bone, and wall into one vast assembly.',
        'Yet the oldest defectors tell of the First Stitcher, who looked at a shattered comrade and sewed them back the exact way THEY remembered themselves — not into the Horde\'s pattern, and underlined one word on her collar: "A Linda, not THE Linda."',
        'When the Cathedral\'s choir asked her to sign the collective billing poster, she crossed out "Hordes" and wrote a birthday greeting instead. She taught that mending heals only when the patient gets to choose their own face.',
        'Walk into the rose-quartz nave with compassion and clear boundaries, and you will bring back the art of healing without erasure.'
      ],
      stations: [
        {
          title: 'Station I — The Field of Borrowed Limbs',
          prompt: 'Across twilight fog, silver nanomachine threads reach gently toward your champion\'s torn cloak and cracked boot, offering to weld them seamlessly into stronger metal.',
          choices: [
            {
              label: 'Accept a patch for the boot, but gently snip any thread that reaches for your face. (Mythic Path)',
              skill: 'craft', diff: 3, style: 'myth',
              passText: 'The silver threads bow like polite seamstresses, mending only what you consented to mend.',
              failText: 'Cold silver climbs up your champion\'s forearm before they wrench it loose.'
            },
            {
              label: 'Speak softly to the stray threads and guide them toward a broken pack-cart nearby.',
              skill: 'signal', diff: 3, style: 'pragmatic',
              passText: 'The distracted threads rebuild the cart into gleaming trade salvage (+22 Goods).',
              failText: 'The swarm tangles around your champion\'s ankles, sapping strength.',
              bonus: { goods: 22 }
            },
            {
              label: 'Burn back the silver fog with a flare-lance to march through untouched.',
              skill: 'war', diff: 4, style: 'bold',
              passText: 'Fierce orange sparks carve a clean corridor straight to the rose-quartz doors.',
              failText: 'The threads snap back around the blade, jarring your champion\'s wrist.'
            }
          ]
        },
        {
          title: 'Station II — The Billing Poster',
          prompt: 'Inside the rose-stained atrium hangs a colossal faded poster arguing over titles and ownership. A chorus of identical porcelain masks insists every soul here must wear the same surname.',
          choices: [
            {
              label: 'Cross out the collective banner and write each person\'s chosen birthday name beside it. (Mythic Path)',
              skill: 'lore', diff: 4, style: 'myth',
              passText: 'One by one, the identical masks crack into distinct, smiling faces. The choir parts in awe.',
              failText: 'The porcelain chorus chants louder, rattling your champion\'s nerves.'
            },
            {
              label: 'Invoke the Unsigned Treaty of the Pass — no house owns another\'s people.',
              skill: 'lead', diff: 4, style: 'pragmatic',
              passText: 'Your steady voice silences the nave and wins quiet respect from the altar.',
              failText: 'The choir disputes your authority, draining your champion\'s resolve.'
            },
            {
              label: 'Invite the loneliest defected mask to journey home with you as a free guest. (Improvise)',
              skill: 'trade', diff: 5, style: 'improvise',
              passText: 'Twelve free bioroid artisans follow the dream-trail back to your gates! (+24 People, +15 Ossuary Mood).',
              failText: 'The Cathedral seals shut briefly around you, bruising your champion on escape.',
              bonus: { people: 24, neighborMood: { ossuary: 15 } }
            }
          ]
        },
        {
          title: 'Station III — The Altar of Roses & Clockwork',
          prompt: 'Upon the central altar lies a shattered glass-and-porcelain heart next to wilted desert roses. Articulated silver hands wait for your champion\'s pattern.',
          choices: [
            {
              label: 'Mend the cracks with visible gold seams so every scar remains part of its story. (Mythic Path)',
              skill: 'craft', diff: 4, style: 'myth',
              passText: 'Warm magenta light blooms across the stained glass! The desert roses open fresh and fragrant.',
              failText: 'A porcelain shard slices your champion\'s palm before the seam holds.'
            },
            {
              label: 'Infuse the altar with calm Signal resonance so flesh and steel remember peace.',
              skill: 'signal', diff: 4, style: 'pragmatic',
              passText: 'A warm hum fills the nave; every wound in your champion\'s spirit knits cleanly.',
              failText: 'Static sparks dance across the clockwork, startling the mending hands.'
            }
          ]
        },
        {
          title: 'Station IV — The First Birthday',
          prompt: 'Morning breaks through the rose-quartz windows. The healed vessels sing in distinct harmonies as the path home opens.',
          choices: [
            {
              label: 'Light one small lantern for every free soul and carry the Unstitched Heart home. (Mythic Path)',
              skill: 'lead', diff: 3, style: 'myth',
              passText: 'Your Hold wakes to find rust smoothed from the pipes and sickbeds empty.',
              failText: 'Your champion returns exhausted, yet cradling the glowing rose-quartz gift.'
            },
            {
              label: 'Bring back the secret of scrap-weaving for your clan\'s smiths as well. (Improvise)',
              skill: 'craft', diff: 4, style: 'improvise',
              passText: 'Your forgemasters weep tears of joy at the seamless mending blueprint (+28 Goods, +10 Fame).',
              failText: 'The blueprint blurs halfway through the waking threshold, scorching your hands.',
              bonus: { goods: 28, fame: 10 }
            }
          ]
        }
      ]
    },

    hq_forge: {
      id: 'hq_forge',
      cult: 'tycoon',
      name: 'The Forging of the Forty Thousand Frames',
      subtitle: 'Myth of Iron Tycoon X',
      img: 'img/hq_forge.png',
      primarySkill: 'war',
      secondarySkill: 'craft',
      difficulty: 4,
      boon: {
        id: 'boon_forge',
        name: 'The Red Visor\'s Gambit',
        desc: '+35% combat & raid power; immediately equips 15 new Chrome Steeds and boosts Goods smelting.'
      },
      loreText: [
        'Deep in the ash-dunes, X Industries once poured forty thousand chrome cavalry frames from a single river of crimson steel, while a tall figure in red glasses stood on the catwalk and promised "the future you deserve."',
        'When his engineers cried that there were no pilots left for forty thousand mounts, X did not melt the frames down. He scrawled a brisk margin note: "Ask the Ghost people if they want bodies." Pragmatism outlasted pride.',
        'At the Red Visor\'s Anvil, an impatient champion tried to peek at how the War would end. The visor flashed dark and replied only: "No spoilers." Courage means riding into an unwritten tomorrow.',
        'Brave the molten catwalks without flinching, respect both the smith and the rider, and bring home unmatched steel.'
      ],
      stations: [
        {
          title: 'Station I — The Hanging Cavalry',
          prompt: 'Forty thousand gleaming silver horse-knight frames swing silently on golden chains above a molten crimson river. The catwalk narrows to a beam as wide as a lance.',
          choices: [
            {
              label: 'Stride steadily across with unblinking nerve and salute the empty frames. (Mythic Path)',
              skill: 'war', diff: 3, style: 'myth',
              passText: 'The suspended frames chime like silver bells in salute, steadying the narrow catwalk.',
              failText: 'Heat gusts stagger your champion; a swinging stirrup clips their helm.'
            },
            {
              label: 'Inspect the rivet stamps to locate the finest reinforced alloy bay.',
              skill: 'craft', diff: 3, style: 'pragmatic',
              passText: 'You spot a pristine foundry crate suspended safely by the crane (+22 Goods).',
              failText: 'Hot slag spatters from a cracked ladle onto your champion\'s sleeve.',
              bonus: { goods: 22 }
            },
            {
              label: 'Ring the foundry bell to wake the sleeping spirit-riders inside the frames.',
              skill: 'signal', diff: 4, style: 'bold',
              passText: 'Phantom hoofbeats thunder down the rafters, clearing every hazard ahead!',
              failText: 'The ringing draws angry automated crane arms swinging across your path.'
            }
          ]
        },
        {
          title: 'Station II — The Margin Note',
          prompt: 'A towering foreman automaton bars the smelter bridge, waving an empty manifest: "FORTY THOUSAND CHASSIS. ZERO PILOTS. ORDER HALTED."',
          choices: [
            {
              label: 'Write the old pragmatic margin note: invite allies and spirits to ride freely beside us. (Mythic Path)',
              skill: 'lore', diff: 4, style: 'myth',
              passText: 'The foreman stamps the sheet with sparks! The heavy bridge lowers smoothly.',
              failText: 'The automaton flags an irregular signature and vents scalding steam.'
            },
            {
              label: 'Strike a sharp industrial bargain — promise iron trade across the Pass.',
              skill: 'trade', diff: 4, style: 'pragmatic',
              passText: 'Profit satisfies the ledger! Ironmane\'s own smiths hear the ringing (+14 Ironmane Mood).',
              failText: 'Your bid falls short of quota, forcing a grueling climb around the vat.',
              bonus: { neighborMood: { ironmane: 14 } }
            },
            {
              label: 'Shatter the foreman\'s lock-bar with a single lancer charge.',
              skill: 'war', diff: 5, style: 'bold',
              passText: 'The lock flies apart in glowing splinters! (+14 Fame, +10 Lancers inspired).',
              failText: 'The heavy iron bar holds fast, bruising your champion\'s ribs.',
              bonus: { fame: 14, lancers: 10 }
            }
          ]
        },
        {
          title: 'Station III — The Red Visor\'s Anvil',
          prompt: 'Before the crimson furnace stands a silhouette in narrow glowing red lenses, holding two blades: one shows the future of every battle, the other is plain cold mirror-chrome.',
          choices: [
            {
              label: 'Refuse the prophecy blade — "No spoilers" — and claim the plain chrome saber. (Mythic Path)',
              skill: 'lead', diff: 4, style: 'myth',
              passText: 'The silhouette gives a quiet, approving nod. The plain chrome blade blazes like sunrise.',
              failText: 'Curiosity flickers; crimson glare blinds your champion for a painful heartbeat.'
            },
            {
              label: 'Demand to see the future anyway to outmaneuver your clan\'s enemies. (Improvise)',
              skill: 'lore', diff: 5, style: 'improvise',
              passText: 'You endure the dizzying vision of ten seasons ahead! (+20 Fame, +3 Magic, +8 Wardragon Hum).',
              failText: 'The vision fractures into blinding red static, searing your champion\'s focus!',
              bonus: { fame: 20, magic: 3, wardragon: 8 }
            }
          ]
        },
        {
          title: 'Station IV — Pouring the New Chrome',
          prompt: 'The molten river parts to reveal a gleaming flight of freshly cast cavalry steeds ready to thunder up into the waking Pass.',
          choices: [
            {
              label: 'Lead the gleaming chrome frames up through the furnace chimney into your Hold\'s corrals. (Mythic Path)',
              skill: 'war', diff: 3, style: 'myth',
              passText: 'Dawn breaks to the ring of fifteen immaculate chrome steeds trotting through your gate!',
              failText: 'Smoke chokes your champion on the ascent, yet the foundry blessing holds fast.'
            },
            {
              label: 'Temper the metal in cool desert salt-water so it never carries the old war-curse.',
              skill: 'craft', diff: 4, style: 'pragmatic',
              passText: 'Clean, bright chrome without a trace of the Wardragon\'s hum! (-6 Wardragon Hum, +10 Fame).',
              failText: 'The steam burst scalds your champion\'s arm as the realm fades.',
              bonus: { wardragon: -6, fame: 10 }
            }
          ]
        }
      ]
    },

    hq_route: {
      id: 'hq_route',
      cult: 'courier',
      name: 'The First Courier Across the Crater',
      subtitle: 'Myth of the First Courier',
      img: 'img/hq_route.png',
      primarySkill: 'trade',
      secondarySkill: 'lead',
      difficulty: 3,
      boon: {
        id: 'boon_route',
        name: 'The Unbroken Route',
        desc: '+50% caravan & trade route profits, safer frontier expeditions, and +12 Mood with every clan.'
      },
      loreText: [
        'Every green-skinned courier whispers the same prayer before strapping on a satchel: "Little green one, who carried it there and back, who insisted he was not a human and nobody believed him, carry this too."',
        'In the Before-Time, when two mesas split over a smoking glass crater, every warlord swore the road was dead. The First Courier checked the address label anyway, tightened his tie, and launched a brass hover-sled straight across the shimmering rainbow glass.',
        'Halfway over, hungry storm-raiders asked what treasure lay inside his parcel. He told the plain, absurd truth — it was just a receipt and a reminder — and offered them a cup of desert tea until they forgot to rob him.',
        'Finish the route without breaking the seal, and every market in Wardragon Pass will open its doors.'
      ],
      stations: [
        {
          title: 'Station I — The Unreadable Parcel',
          prompt: 'At the edge of a floating sandstone cliff, an ancient postmaster hands you a taped parcel wrapped in waxed twine. A swirling turquoise glass chasm yawns between you and the far mesa.',
          choices: [
            {
              label: 'Leave the seal unbroken, check the brass astrolabe, and launch the hover-sled. (Mythic Path)',
              skill: 'trade', diff: 3, style: 'myth',
              passText: 'The sled catches a clean emerald updraft and sings across the shimmering rainbow glass!',
              failText: 'Crosswinds spin the sled dangerously before your champion rights the rudder.'
            },
            {
              label: 'Tune the hover-sled\'s brass thrusters for extra lift before leaping.',
              skill: 'craft', diff: 3, style: 'pragmatic',
              passText: 'Smooth precision engineering carries you effortlessly over the first gulf.',
              failText: 'A loose rivet rattles free mid-flight, costing precious altitude.'
            },
            {
              label: 'Peek under one corner of the tape to see what cosmic secret lies inside. (Improvise)',
              skill: 'lore', diff: 5, style: 'improvise',
              passText: 'You glimpse a glowing map of hidden vaults before sealing it back! (+32 Goods, +2 Magic).',
              failText: 'Breaking courier oath summons angry static lightning from the crater!',
              bonus: { goods: 32, magic: 2 }
            }
          ]
        },
        {
          title: 'Station II — The Toll-Raiders of the Span',
          prompt: 'Halfway across the glowing glass arch, masked storm-skimmers block the narrow span with harpoons, demanding to know what priceless weapon you carry.',
          choices: [
            {
              label: 'Tell the plain, disarming truth and pour them warm desert tea right on the bridge. (Mythic Path)',
              skill: 'trade', diff: 3, style: 'myth',
              passText: 'Disarmed by sheer nerve and decent tea, the raiders laugh and escort you across!',
              failText: 'Their captain sneers and demands a heavy toll from your satchel.'
            },
            {
              label: 'Outrun them in a daring banking dive along the underside of the glass bridge.',
              skill: 'war', diff: 4, style: 'bold',
              passText: 'Your champion threads the crystal ribs at dizzying speed! (+12 Fame).',
              failText: 'A harpoon grazes the sled\'s hull, jolting your champion hard.',
              bonus: { fame: 12 }
            },
            {
              label: 'Invoke the Neutral Charter of the Guild so every road remains sacred.',
              skill: 'lead', diff: 4, style: 'pragmatic',
              passText: 'Even myth-raiders respect the First Route. Harpoons lower one by one.',
              failText: 'A younger raider scoffs and hurls a spark-bola across your path.'
            }
          ]
        },
        {
          title: 'Station III — The Far Mesa Door',
          prompt: 'On the far floating cliff stands a weathered wooden porch with no house behind it — only open dawn sky. Nobody answers when you knock.',
          choices: [
            {
              label: 'Slide the parcel neatly beneath the empty frame and sign the ledger "DELIVERED." (Mythic Path)',
              skill: 'lore', diff: 3, style: 'myth',
              passText: 'A crisp chime rings across the entire sky! The route locks into shining permanence.',
              failText: 'Wind nearly snatches the parcel before your champion anchors it with a pebble.'
            },
            {
              label: 'Wait patiently until dusk, singing the Courier\'s Prayer until a grateful shadow tips you.',
              skill: 'signal', diff: 4, style: 'pragmatic',
              passText: 'A quiet laugh echoes from nowhere, leaving a pouch of radiant glass beads (+26 Goods).',
              failText: 'Cold twilight stiffens your champion\'s limbs before they head back.',
              bonus: { goods: 26 }
            }
          ]
        },
        {
          title: 'Station IV — The Road Home',
          prompt: 'The shimmering glass bridge widens into a sunlit road linking every mesa of Wardragon Pass. Your champion rides back into the waking world.',
          choices: [
            {
              label: 'Sound the brass courier horn so every friendly clan knows the routes are open. (Mythic Path)',
              skill: 'lead', diff: 3, style: 'myth',
              passText: 'Caravan bells answer from four horizons! The Unbroken Route blesses your clan.',
              failText: 'Hoarse from the astral wind, your champion still returns victorious.'
            },
            {
              label: 'Chart a secret shortcut through the Glass Flats for your scouts alone. (Improvise)',
              skill: 'trade', diff: 4, style: 'improvise',
              passText: 'Your scouts uncover a gleaming hidden trade trail! (+30 Goods, +10 Fame).',
              failText: 'Mirages twist the shortcut, tiring your champion on the return.',
              bonus: { goods: 30, fame: 10 }
            }
          ]
        }
      ]
    }
  };

  // The true answer used to be first at every station, and signed. Now it moves around, and only the story tells you which it is.
  const TURN = ['1020', '2101', '0211', '1100', '2010', '0201']; // how far each station's answers are turned round
  Object.values(HEROQUESTS).forEach((m, k) => m.stations.forEach((st, i) => {
    st.choices.forEach(c => { c.label = c.label.replace(/ \((Mythic Path|Improvise)\)/, ''); });
    for (let n = TURN[k][i] % st.choices.length; n > 0; n--) st.choices.push(st.choices.shift());
  }));

  const MYTH_ORDER = ['hq_door', 'hq_sheet', 'hq_garden', 'hq_cathedral', 'hq_forge', 'hq_route'];

  const KDP_MYTH = { HEROQUESTS, MYTH_ORDER };
  if (typeof module !== 'undefined' && module.exports) module.exports = KDP_MYTH;
  root.KDP_MYTH = KDP_MYTH;
})(typeof window !== 'undefined' ? window : globalThis);
