// KING OF WARDRAGON PASS (kdp/) — 34 Dynamic Reactive Clan Dilemmas & Live 7-Adviser Council Debate Engine
// Zero hardcoded clan or adviser names: dynamically references the player's actual Clan Name, seated Ring specialists, and specific Neighbor Clans.
(function (root) {
  'use strict';

  function clanName(s) {
    return (s && s.clanName) ? s.clanName : 'our clan';
  }

  function specialist(s, skill) {
    if (!s || !s.ring || !s.nobles) return 'our chief adviser';
    let best = null, top = -1;
    for (const id of s.ring) {
      const n = s.nobles[id];
      if (!n || n.dead) continue;
      const v = (n.stats && n.stats[skill]) || 1;
      if (v > top) { top = v; best = n; }
    }
    return best ? best.name : 'our chief adviser';
  }

  function nbName(s, ctx, fallbackId) {
    const id = (ctx && ctx.neighborId) || fallbackId;
    return (s && s.neighbors && s.neighbors[id]) ? s.neighbors[id].name : 'a neighboring clan';
  }

  // Contextual Ring Adviser Speech Generator
  const VOICE_STYLE = {
    stoic:         { open: ['Hear me plainly.', 'I have ridden these ridges thirty years.', 'Keep your seat steady.'], pref: ['war', 'diplomacy', 'caution'] },
    reverent:      { open: ['The Signal hums softly over this.', 'Look to the Before-Law, Chief.', 'Listen beneath the static.'], pref: ['myth', 'generous', 'diplomacy'] },
    sardonic:      { open: ['Heh. Seen this play twice, two bodies ago.', 'Oh, marvelous — another tidy crisis.', 'Adjusting my spectacles here...'], pref: ['myth', 'daring', 'trade'] },
    compassionate: { open: ['Think of the living hands behind the numbers.', 'Every part remembers who it belonged to.', 'We can mend more than we break.'], pref: ['generous', 'diplomacy', 'order'] },
    shrewd:        { open: ['Check the margins before you swear anything!', 'Let\'s count the crates first, Chief.', 'A good route pays twice.'], pref: ['trade', 'diplomacy', 'caution'] },
    blunt:         { open: ['SPEAK UP — HERE IS THE SIMPLE TRUTH:', 'MY ANVIL HAS A CLEAR ANSWER:', 'ENOUGH SPEECHES.'], pref: ['war', 'order', 'trade'] },
    analytical:    { open: ['I have cross-checked the precedent.', 'Observe the second-order cost here.', 'Let us remain orderly, not obedient.'], pref: ['order', 'diplomacy', 'caution'] },
    fierce:        { open: ['My glass eye sees trouble riding fast.', 'Do not hand them the high mesa.', 'Strike first or hold the ridge.'], pref: ['war', 'daring', 'caution'] },
    hawkish:       { open: ['Weakness invites three raids before frost.', 'Iron answers iron.', 'Let the Pass see our lances bright.'], pref: ['war', 'daring', 'order'] },
    mystic:        { open: ['The ribs beneath us are listening.', 'What we decide today echoes in Dead-Air.', 'Read the omen beneath the mask.'], pref: ['myth', 'caution', 'generous'] },
    daring:        { open: ['Wind favors the bold hull, Chief!', 'Play it safe and we rust in port.', 'Take the gamble while the sky is clear!'], pref: ['daring', 'trade', 'war'] },
    peaceful:      { open: ['Let us lower the volume on both bands.', '440 cycles calms even angry chrome.', 'There is a quiet harmony here.'], pref: ['diplomacy', 'generous', 'myth'] },
    diplomatic:    { open: ['Remember how the Tribal Moot will judge this.', 'Custom and covenant outlive anger.', 'Seat them at the table first.'], pref: ['diplomacy', 'order', 'generous'] }
  };

  const STANCE_LINES = {
    war: [
      lbl => `Stand firm and choose "${lbl}." If rivals smell hesitation on ${'{clan}'}, they will ride on our pastures by Frost.`,
      lbl => `Show bright chrome now — "${lbl}" tells every ridge-watcher in the Pass not to test our gates.`,
      lbl => `Back "${lbl}." Respect in Wardragon Pass is measured by whether our lances answer when challenged.`
    ],
    diplomacy: [
      lbl => `Custom serves us best here. Choose "${lbl}" so neighboring elders remember our fairness at the Tribal Moot.`,
      lbl => `Take "${lbl}." A kept covenant outlives any raid, and we will need allies when we claim the Crown.`,
      lbl => `I urge "${lbl}" — steady words today save twenty lancers tomorrow.`
    ],
    trade: [
      lbl => `Keep the ledgers balanced: "${lbl}" protects our Goods flow and keeps caravan bells ringing.`,
      lbl => `Favor "${lbl}." Pride will not mend hydro-pumps or buy clear beacon lenses.`,
      lbl => `Practicality wins the Pass — "${lbl}" turns a headache into steady storehouse value.`
    ],
    myth: [
      lbl => `This touches the Before-Time itself. Choose "${lbl}" and honor the old Signal above short-term pride.`,
      lbl => `Walk carefully with the unseen here — "${lbl}" keeps both our shrines and the sleeping Titan at peace.`,
      lbl => `The old myths warn against forcing this by steel alone. Back "${lbl}."`
    ],
    generous: [
      lbl => `Open hands buy loyalties iron never will. Choose "${lbl}" and let the Pass hear of our mercy.`,
      lbl => `Go with "${lbl}." People remember who fed them in a hard wind long after treaties fade.`,
      lbl => `Mercy is strength, Chief — "${lbl}" lifts morale inside the ribs and wins friends beyond them.`
    ],
    order: [
      lbl => `Keep the Hold disciplined and measured — "${lbl}" prevents sloppy fallout two seasons from now.`,
      lbl => `Structure first: "${lbl}" keeps our terraces, walls, and folk running on a clean schedule.`,
      lbl => `Do not improvise recklessly. "${lbl}" safeguards what we have already built.`
    ],
    caution: [
      lbl => `Protect our own folk first. "${lbl}" keeps our reserves intact if winter turns cruel.`,
      lbl => `Do not gamble vital stores on strangers' quarrels — "${lbl}" is the prudent course.`,
      lbl => `Wait out the dust-squall with "${lbl}" rather than bleeding riders needlessly.`
    ],
    daring: [
      lbl => `Chances like this blow away with the desert wind! Seize "${lbl}" while our nerve is high!`,
      lbl => `Fortune backs the bold rider — "${lbl}" could earn us renown across every mesa!`,
      lbl => `Take the plunge with "${lbl}." Nobody crowns a Chief who stayed behind locked shutters.`
    ]
  };

  function generateRingAdvice(event, noble, state, ctx) {
    const style = VOICE_STYLE[noble.personality] || VOICE_STYLE.stoic;
    const choices = event.choices || [];
    let bestIdx = 0;
    let bestScore = -999;

    choices.forEach((ch, idx) => {
      let sc = 0;
      const st = ch.stance || 'diplomacy';
      const pIdx = style.pref.indexOf(st);
      if (pIdx === 0) sc += 5.2;
      else if (pIdx === 1) sc += 3.1;
      else if (pIdx === 2) sc += 1.2;
      if (ch.patron && ch.patron === noble.patron) sc += 4.2;
      if (ch.skill && noble.stats[ch.skill]) sc += noble.stats[ch.skill] * 0.65;
      // Context-aware weighting
      if (state.food < 140 && (st === 'caution' || st === 'trade')) sc += 1.5;
      if (state.wardragon >= 55 && st === 'myth') sc += 1.8;
      if (ctx && ctx.neighborId && state.neighbors[ctx.neighborId]) {
        const nm = state.neighbors[ctx.neighborId].mood;
        if (nm >= 30 && (st === 'diplomacy' || st === 'generous')) sc += 1.4;
        if (nm <= -25 && st === 'war') sc += 1.4;
      }
      const h = (event.id.charCodeAt(3) + noble.id.charCodeAt(0) * 3 + idx * 11) % 7;
      sc += h * 0.11;
      if (sc > bestScore) { bestScore = sc; bestIdx = idx; }
    });

    const chosen = choices[bestIdx] || choices[0];
    const hash = (event.id.length * 7 + noble.name.charCodeAt(0) + bestIdx * 5);
    const open = style.open[hash % style.open.length];

    if (event.quotes && event.quotes[noble.id]) {
      return {
        text: event.quotes[noble.id],
        recommendIdx: bestIdx,
        recommendLabel: chosen ? (chosen.short || chosen.label) : ''
      };
    }

    const pool = STANCE_LINES[chosen.stance] || STANCE_LINES.diplomacy;
    const raw = pool[hash % pool.length](chosen.short || chosen.label);
    const body = raw.replace('{clan}', clanName(state));

    let extra = '';
    if (ctx && ctx.neighborId && state.neighbors[ctx.neighborId]) {
      const nb = state.neighbors[ctx.neighborId];
      if (nb.mood >= 35) extra = ` Remember, ${nb.name} already stand friendly toward us.`;
      else if (nb.mood <= -20) extra = ` Remember, ${nb.name} already bear us ill will.`;
    } else if (state.food < 130 && (chosen.stance === 'trade' || chosen.stance === 'caution')) {
      extra = ' Our granaries are running thin with Frost ahead.';
    } else if (state.wardragon >= 55 && chosen.stance === 'myth') {
      extra = ' The Wardragon\'s hum grows louder every night.';
    } else if (state.goods < 28 && chosen.stance === 'trade') {
      extra = ' Our Goods vault could truly use the refill.';
    }

    return {
      text: `${open} ${body}${extra}`,
      recommendIdx: bestIdx,
      recommendLabel: chosen ? (chosen.short || chosen.label) : ''
    };
  }

  const EVENTS = [
    // ---- 1. LINDA HORDES / BIOROID EVENTS ----
    {
      id: 'ev_bioroid_birthday',
      title: 'A Rose-Haired Defector at the Gate',
      category: 'Bonefield Visitors',
      img: 'img/ev_horde.png',
      domain: 'lead',
      unique: true,
      weight: s => s.year <= 4 ? 14 : 6,
      prompt: () => 'At twilight, a weathered porcelain-and-chrome bioroid with tangled dusty-rose hair knocks softly at the Titan-Rib gate. Across her steel collar someone has underlined one word three times: "A LINDA." She says she woke up from the Bonefield reclamation signal three days ago and asks for shelter to celebrate her first "birthday."',
      quotes: {
        coraline: 'I remember my own first morning awake, Chief. Open the gate — she carries no Horde command-code, only terror and clever hands.',
        claxon: 'IF SHE STARTS WELDING OUR PLOWS INTO EXTRA ARMS, I AM USING THE BIG WRENCH. STILL... SHE LOOKS TIRED. GIVE HER BREAD.'
      },
      choices: [
        {
          label: 'Welcome her into the Hold and host a small birthday supper.',
          short: 'Welcome her', stance: 'generous', patron: 'materia',
          resolve: sim => {
            sim.addRes({ people: 8, goods: 8, clanMood: 6, fame: 5 });
            sim.addNeighborMood('ossuary', 16);
            sim.addNeighborMood('ironmane', -5);
            sim.setFlag('welcomed_bioroid', true);
            return `She weeps pale coolant tears over warm lichen-cake and repairs three cracked hydro-pumps before dawn. Word reaches the Pink Ossuary that ${clanName(sim.state)} respects free souls.`;
          }
        },
        {
          label: 'Have our signal cleric and lead crafter inspect her circuits before admitting her.',
          short: 'Inspect & admit', stance: 'order', skill: 'craft',
          resolve: sim => {
            sim.addRes({ people: 4, goods: 14, magic: 1 });
            sim.addNeighborMood('ossuary', 6);
            return `She submits calmly while ${specialist(sim.state, 'signal')} and ${specialist(sim.state, 'craft')} run a diagnostic chime. No Horde relay remains inside her — only immaculate micro-welding routines that boost our workshops immediately.`;
          }
        },
        {
          label: 'Give her rations and escort her safely toward Last Camp.',
          short: 'Escort to Last Camp', stance: 'caution',
          resolve: sim => {
            sim.addRes({ food: -10, fame: 3 });
            sim.addNeighborMood('ossuary', 8);
            sim.addNeighborMood('glassreach', 5);
            return 'Your scouts guide her safely across the chalk ridge to the Pink Ossuary. Both cautious locals and free bioroids praise your measured courtesy.';
          }
        },
        {
          label: 'Turn her away with lances raised — we cannot risk Horde salvage inside our ribs.',
          short: 'Drive her away', stance: 'war',
          resolve: sim => {
            sim.addRes({ clanMood: -4 });
            sim.addNeighborMood('ironmane', 8);
            sim.addNeighborMood('ossuary', -18);
            return 'She lowers her eyes and retreats silently into the twilight mist. Ironmane scouts nod approvingly from afar, though the gentler voices on your Ring fall quiet at supper.';
          }
        }
      ]
    },
    {
      id: 'ev_walking_wall',
      title: 'The Salvage Field That Walked Home',
      category: 'Horde Anomaly',
      img: 'img/ev_horde.png',
      domain: 'craft',
      unique: false,
      weight: s => s.boons.includes('boon_cathedral') ? 2 : 10,
      prompt: () => 'Out on the southern scrap-terrace, an abandoned stone-and-iron barn stood up before sunrise on six stitched silver legs and began ambling slowly toward the Bonefields — carrying forty sacks of our winter grain inside its ribs! Rogue Horde nanomachines are repurposing our barn.',
      choices: [
        {
          label: 'Distract the nanomachines by dumping rusted slag in its path while farmers unload the grain.',
          short: 'Lure with scrap', stance: 'trade', skill: 'craft',
          resolve: sim => {
            const ok = sim.ringCheck('craft', 3);
            if (ok) {
              sim.addRes({ goods: -8, fame: 6, clanMood: 4 });
              return 'Clever! The silver threads greedily abandon the wooden rafters for rich iron slag. Your folk haul every last grain sack clear while the scrap-pile walks away satisfied.';
            }
            sim.addRes({ goods: -10, food: -22 });
            return 'The decoy slows the walking barn, letting us save half the harvest before the rest lurches over the canyon lip.';
          }
        },
        {
          label: 'Send chrome lancers to sever its silver sinews with plasma spears.',
          short: 'Charge & sever', stance: 'war', skill: 'war',
          resolve: sim => {
            const ok = sim.ringCheck('war', 3);
            if (ok) {
              sim.addRes({ goods: 10, fame: 8, lancers: -1 });
              return 'Lancers slice clean through the shimmering tendons! The barn settles back onto its foundation with a groan, yielding rare salvage alloy — though one rider suffers scorched joints.';
            }
            sim.addRes({ lancers: -3, food: -18, clanMood: -4 });
            return 'Every severed beam tries to stitch onto our riders\' hooves! We save the grain, but three lancers limp home badly battered.';
          }
        },
        {
          label: 'Have our mystics broadcast a calming Signal chord to put the reclamation routine to sleep.',
          short: 'Broadcast calm', stance: 'myth', skill: 'signal', patron: 'materia',
          resolve: sim => {
            const ok = sim.ringCheck('signal', 3);
            if (ok) {
              sim.addRes({ magic: 1, fame: 7, clanMood: 5 });
              return `${specialist(sim.state, 'signal')}'s 440-cycle chord washes across the hillside. The walking barn sighs, folds its metal legs politely, and lowers the grain intact.`;
            }
            sim.addRes({ food: -25, magic: -1 });
            return 'The static fails to catch the old Horde band; the barn ambles half a league before collapsing, spilling part of our stores.';
          }
        }
      ]
    },
    {
      id: 'ev_billing_dispute',
      title: 'The Billing Dispute of the Ossuary',
      category: 'Neighbor Quarrel',
      img: 'img/ev_diplomacy.png',
      domain: 'trade',
      unique: true,
      weight: s => s.year >= 2 ? 10 : 4,
      prompt: () => 'Envoys from the Pink Ossuary and Ash-Sea Skimmers arrive shouting at each other outside your hall. The Skimmers painted a trade barge with the mocking words "LINDA HORDES SCRAP CO." — and the Ossuary envoy insists furiously that if anyone must cite old posters, it is "EXECUTIVE DIVISION," or better yet, their free clan name!',
      choices: [
        {
          label: 'Rule for the Ossuary: order the Skimmers to repaint the hull and pay a modest courtesy fine.',
          short: 'Back Ossuary', stance: 'diplomacy', patron: 'materia',
          resolve: sim => {
            sim.addNeighborMood('ossuary', 16);
            sim.addNeighborMood('skimmers', -10);
            sim.addRes({ fame: 6 });
            return 'The Skimmer captain grumbles but paints over the lettering with turquoise wave-stripes. The Pink Ossuary sends three baskets of rose-quartz lenses in gratitude.';
          }
        },
        {
          label: 'Host a wry roast-feast where both sides mock Before-Time corporations together.',
          short: 'Host humor feast', stance: 'generous', skill: 'lead',
          resolve: sim => {
            sim.addRes({ food: -18, fame: 10, clanMood: 6 });
            sim.addNeighborMood('ossuary', 10);
            sim.addNeighborMood('skimmers', 10);
            return 'By the third pitcher of cactus ale, even the Ossuary speakers are howling at old executive memos. Both delegations depart grinning and owe your table goodwill.';
          }
        },
        {
          label: 'Sell both sides fresh ochre paint and declare the Pass has bigger problems than slogans.',
          short: 'Sell them paint', stance: 'trade', skill: 'trade',
          resolve: sim => {
            sim.addRes({ goods: 18, fame: 3 });
            sim.addNeighborMood('skimmers', 6);
            return `${specialist(sim.state, 'trade')} negotiates a brisk surcharge on mineral pigment. Neither envoy gets an apology, yet both grudgingly admire your Hold's dry business sense.`;
          }
        }
      ]
    },

    // ---- 2. SPOOKY ONES / DEAD BROADCAST EVENTS ----
    {
      id: 'ev_haunted_plow',
      title: 'The Spirit Inside the Plow-Walker',
      category: 'Astral Incident',
      img: 'img/ev_spooky.png',
      domain: 'signal',
      unique: false,
      weight: () => 11,
      prompt: s => `Our finest heavy plow-walker refuses to cut furrows this morning. Instead it keeps sketching neat circular crop-diagrams in the dirt and humming a brass jazz tune from its exhaust stack. ${specialist(s, 'signal')} taps the hood and declares an unhoused Spooky One spirit moved in overnight.`,
      quotes: {
        shroud: 'Lovely fellow, actually — says he used to be a surveyor before his last tractor rusted out. Offer him fair wages and he\'ll plow twice as straight!',
        claxon: 'A GHOST IN MY GEARBOX?! NEXT THING YOU KNOW IT WILL DEMAND UNION BREAKS!'
      },
      choices: [
        {
          label: 'Welcome the spirit formally as a clan tenant and paint its chosen name on the chassis.',
          short: 'Accept as tenant', stance: 'generous', patron: 'sheet',
          resolve: sim => {
            sim.addRes({ food: 28, magic: 1, clanMood: 5 });
            sim.addNeighborMood('choir', 12);
            return 'Delighted to be treated as a neighbor rather than a glitch, the spirit works double shifts without tiring, carving irrigated contours that boost our harvest!';
          }
        },
        {
          label: 'Commission our workshops to build it a lighter courier chassis so we get our plow back.',
          short: 'Build a new shell', stance: 'order', skill: 'craft',
          resolve: sim => {
            sim.addRes({ goods: -14, steeds: 6, fame: 6 });
            sim.addNeighborMood('choir', 10);
            return `${specialist(sim.state, 'craft')} welds a nimble brass scout-frame before dusk; the spirit transfers cheerfully and volunteers for our border patrol while our farmers reclaim the heavy plow.`;
          }
        },
        {
          label: 'Have our signal mystics gently guide the spirit east toward the Antenna Fields.',
          short: 'Send to Choir', stance: 'caution', skill: 'signal',
          resolve: sim => {
            sim.addRes({ magic: 1 });
            sim.addNeighborMood('choir', -4);
            return 'The spirit floats upward with a theatrical sigh and drifts east toward the leaning spires. The plow starts on the first crank, though the fields feel quieter.';
          }
        }
      ]
    },
    {
      id: 'ev_looping_broadcast',
      title: 'The Eleven-Hour Tape ("Okay, We\'re Back")',
      category: 'Before-Time Signal',
      img: 'img/ev_spooky.png',
      domain: 'lore',
      unique: true,
      weight: s => s.year >= 2 ? 12 : 5,
      prompt: () => 'During quiet dusk, our Signal Relay catches a crystal-clear loop drifting off the Antenna Fields: a friendly, tired Before-Time voice says "Okay, we\'re back" — followed by eleven hours of phantom audience cheering in an empty room. Young folk are gathering under the tower hypnotized by the static.',
      choices: [
        {
          label: 'Record the frequency in our archives and share its lesson in the council hall.',
          short: 'Archive & study', stance: 'myth', skill: 'lore',
          resolve: sim => {
            sim.addRes({ magic: 3, fame: 8 });
            sim.addNeighborMood('choir', 8);
            sim.setFlag('heard_back_tape', true);
            return 'Our scribes preserve the haunting fragment. Studying its carrier wave reveals forgotten signal harmonics that enrich our mystics.';
          }
        },
        {
          label: 'Let the Static Choir monks hold an all-night vigil beneath our ribs to answer the echo.',
          short: 'Invite Choir vigil', stance: 'generous', patron: 'sheet',
          resolve: sim => {
            sim.addRes({ food: -14, magic: 2, clanMood: 8, wardragon: -4 });
            sim.addNeighborMood('choir', 16);
            return 'Lanterns line the canyon rim all night as monks and villagers sing a soft reply into the static. By dawn the loop fades peacefully and morale soars.';
          }
        },
        {
          label: 'Filter the band out immediately — ghost nostalgia distracts farmers from real work.',
          short: 'Filter the band', stance: 'order',
          resolve: sim => {
            sim.addRes({ goods: 12, food: 12, clanMood: -4 });
            return `${specialist(sim.state, 'craft')} swaps the copper capacitor and restores plain silence. Workshops hit quota early, though a few youths mutter that the hall feels colder.`;
          }
        }
      ]
    },
    {
      id: 'ev_ghost_wager',
      title: 'The Sheet-Knight\'s Midnight Wager',
      category: 'Spooky Challenge',
      img: 'img/ev_feast.png',
      domain: 'war',
      unique: false,
      weight: () => 9,
      prompt: () => 'A flamboyant Spooky One spirit wearing antique sunglasses and piloting an ornate silver duel-walker strolls into our hall during supper, challenging our finest rider to a non-lethal joust by lantern-light. "Beat my frame, keep my spare reactor; lose, and you owe my theater troupe sixteen crates of oil!"',
      choices: [
        {
          label: 'Accept the lantern-joust — send our best combat adviser onto the sand!',
          short: 'Accept joust', stance: 'daring', skill: 'war',
          resolve: sim => {
            const ok = sim.ringCheck('war', 4);
            if (ok) {
              sim.addRes({ goods: 24, fame: 12, clanMood: 8 });
              sim.addNeighborMood('choir', 10);
              return `Sparks cascade across the canyon yard as ${specialist(sim.state, 'war')} unseats the walker's visor-plate! The delighted spirit applauds uproariously and hands over a gleaming Before-Time capacitor.`;
            }
            sim.addRes({ goods: -16, fame: 3, clanMood: 2 });
            return 'The trickster spirit ghosts cleanly through our lunge and taps our champion\'s helm! We pay the oil crates, though the spectacular show keeps the whole Hold laughing for days.';
          }
        },
        {
          label: 'Counter-offer: pay them 8 Goods to stage a myth-play for our people instead.',
          short: 'Hire as troupe', stance: 'trade', skill: 'trade', cost: { goods: 8 },
          resolve: sim => {
            sim.addRes({ goods: -8, clanMood: 12, magic: 1, fame: 5 });
            sim.addNeighborMood('choir', 8);
            return 'The spirit bows grandly! Their moonlit shadow-puppetry of the Before-Time delights the children and warms clan spirits across every terrace.';
          }
        },
        {
          label: 'Decline politely — our lancers train for real defense, not lounge tricks.',
          short: 'Decline politely', stance: 'caution',
          resolve: sim => {
            sim.addRes({ fame: -2 });
            return 'The visitor tips his amber shades with mock disappointment and glides out into the night.';
          }
        }
      ]
    },

    // ---- 3. OPTIMIZERS / SERENITY ASSESSORS / LADY Y. EVENTS ----
    {
      id: 'ev_gentle_audit',
      title: 'The Gentle Assessment Offer',
      category: 'Serenity Envoy',
      img: 'img/ev_optimizer.png',
      domain: 'trade',
      unique: true,
      weight: s => s.year >= 2 ? 12 : 6,
      prompt: s => `Two immaculate alabaster emissaries from the Serenity Assessors glide into ${clanName(s)}'s Hold carrying golden survey rings. They smile warmly: "Your irrigation loses 14% efficiency and your roads lack signage. Accept our Free Agricultural Upgrade — we ask only the right to score your citizens' travel intentions each spring."`,
      quotes: {
        celeste: 'Listen to me carefully, Chief. Their irrigation math is brilliant — and their "intention scores" are how Serenity quietly locked its own gates.',
        pip: 'Free hydro-pumps?! Wait... travel-intention scores? That kills half my courier routes!'
      },
      choices: [
        {
          label: 'Decline the supervision politely, but offer to buy their irrigation blueprints with Goods.',
          short: 'Buy plans, no audit', stance: 'diplomacy', skill: 'trade',
          resolve: sim => {
            const ok = sim.ringCheck('trade', 3);
            if (ok) {
              sim.addRes({ goods: -18, food: 48, fame: 8 });
              sim.addNeighborMood('serenity', 10);
              return 'Your envoy negotiates with poised respect. Impressed, the Assessors sell the terraced sluice schematics without attaching any oversight clauses!';
            }
            sim.addRes({ goods: -12, food: 18 });
            sim.addNeighborMood('serenity', 4);
            return 'They sniff at commercial haggling, yet part with basic seed-charts for a fair basket of glass goods.';
          }
        },
        {
          label: 'Accept their full Assessment Partnership to reap massive immediate harvests.',
          short: 'Accept audit', stance: 'order', patron: 'ladyy',
          resolve: sim => {
            sim.addRes({ food: 80, goods: 24, clanMood: -10, fame: -6, wardragon: 5 });
            sim.addNeighborMood('serenity', 22);
            sim.addNeighborMood('roost', -10);
            sim.setFlag('serenity_audit', true);
            return 'Golden brass rings calibrate every furrow and grain doubles overnight! Yet folk mutter uneasily as polite white drones ask everyone where they are walking.';
          }
        },
        {
          label: 'Refuse firmly — our Hold belongs to itself, flaws and all.',
          short: 'Refuse supervision', stance: 'myth', patron: 'signal',
          resolve: sim => {
            sim.addRes({ clanMood: 8, fame: 8, magic: 1 });
            sim.addNeighborMood('serenity', -8);
            sim.addNeighborMood('wardens', 10);
            sim.addNeighborMood('ossuary', 8);
            return 'The Assessors bow with sorrowful courtesy and glide away. Around the campfire that evening, clan elders toast the memory of the Uncaptured Face.';
          }
        }
      ]
    },
    {
      id: 'ev_failed_warden',
      title: 'The Warden Who Failed Herself',
      category: 'Refugee Noble',
      img: 'img/ev_optimizer.png',
      domain: 'lead',
      unique: true,
      weight: s => s.year >= 3 ? 11 : 4,
      prompt: () => 'A decorated ivory-armored Rail Knight from the Ordered Gardens rides up to your gate smiling ear to ear. "I ran the Serenity self-assessment rubric on myself this morning," she announces, "scored an irreversible FAIL, and have never felt better in my life. May I ride for your clan?"',
      choices: [
        {
          label: 'Swear her into your lancers and grant her asylum despite Serenity\'s protest.',
          short: 'Grant asylum', stance: 'generous',
          resolve: sim => {
            sim.addRes({ lancers: 6, steeds: 8, fame: 8, clanMood: 6 });
            sim.addNeighborMood('serenity', -12);
            sim.addNeighborMood('glassreach', 8);
            return 'She trains your young riders in rail-lance formation with infectious cheer. Serenity sends a crisp note of concern, which she frames over the stables.';
          }
        },
        {
          label: 'Negotiate a formal release fee (16 Goods) with Serenity so she joins without feud.',
          short: 'Pay release fee', stance: 'diplomacy', skill: 'trade', cost: { goods: 16 },
          resolve: sim => {
            sim.addRes({ goods: -16, lancers: 6, steeds: 8, fame: 6 });
            sim.addNeighborMood('serenity', 6);
            return 'After twelve pages of polite forms and sixteen crates of optical glass, Serenity certifies her "reassigned" and she joins your ranks cleanly.';
          }
        },
        {
          label: 'Return her to the Ordered Gardens to win a hefty diplomatic favor.',
          short: 'Return to Serenity', stance: 'caution',
          resolve: sim => {
            sim.addRes({ goods: 20, clanMood: -8, fame: -5 });
            sim.addNeighborMood('serenity', 18);
            sim.addFavor('serenity', 1);
            return 'She sighs softly and hands over her lance without fighting. Serenity awards you a gleaming crate of silver instruments and owes you a favor, though your folk avoid meeting your eyes.';
          }
        }
      ]
    },

    // ---- 4. TYCOON X / IRONMANE / DRAGONSTEEL EVENTS ----
    {
      id: 'ev_dragonsteel_peddler',
      title: 'The Cheap Ingots from the Trench',
      category: 'Forbidden Salvage',
      img: 'img/ev_wardragon.png',
      domain: 'lore',
      unique: false,
      weight: s => s.year >= 2 ? 12 : 4,
      prompt: s => `A hooded salvage baron brings three pack-walkers loaded with shimmering black-red alloy cut straight from the northern Wardragon Trench. "Dragonsteel," he whispers. "Cuts chrome like tallow, half the price of Ironmane iron." Yet ${specialist(s, 'signal')} notes the ingots hum faintly — the same hum that makes armed towns build walls and lock their gates.`,
      quotes: {
        vesper: 'Touch it and listen, Chief. The old war-directive still sleeps in that alloy: "No one leaves." Arm with it, and we wake the Dragon.',
        tarn: 'Half the Iron Road already carries those blades. Refuse it if you dare — just make sure our ordinary steel is sharp enough.'
      },
      choices: [
        {
          label: 'Buy the Dragonsteel ingots (15 Goods) and forge unmatched lances for our cavalry.',
          short: 'Buy & forge', stance: 'war', patron: 'tycoon', cost: { goods: 15 },
          resolve: sim => {
            sim.addRes({ goods: -15, lancers: 8, fame: 6, wardragon: 14 });
            sim.setFlag('bought_dragonsteel', true);
            return 'Our riders cheer as dark-veined lances ring off the anvil with terrifying keenness. Yet all week, guards find themselves double-bolting doors nobody knocked on, and the northern Trench glows brighter.';
          }
        },
        {
          label: 'Buy the entire shipment (22 Goods) — only to seal it under salt-clay in the deep cisterns.',
          short: 'Buy & bury it', stance: 'myth', patron: 'signal', cost: { goods: 22 },
          resolve: sim => {
            sim.addRes({ goods: -22, magic: 2, fame: 12, wardragon: -10 });
            sim.addNeighborMood('wardens', 14);
            return 'Costly, yet wise. The baron pockets his trade goods baffled while our clerics silence the whispering metal beneath damp clay. The Pale Wardens send word of deep respect.';
          }
        },
        {
          label: 'Forbid Dragonsteel in our market and warn neighboring clans of its directive.',
          short: 'Ban & warn Pass', stance: 'diplomacy', skill: 'lead',
          resolve: sim => {
            sim.addRes({ fame: 10, wardragon: -5 });
            sim.addNeighborMood('glassreach', 8);
            sim.addNeighborMood('roost', 8);
            sim.addNeighborMood('ironmane', -8);
            return 'Several clans heed your heralds and inspect their armories. The salvage baron rides south toward Ironmane cursing your name.';
          }
        }
      ]
    },
    {
      id: 'ev_ironmane_toll',
      title: 'Ironmane Riders Demand Road Tribute',
      category: 'Border Confrontation',
      img: 'img/ev_raid.png',
      domain: 'war',
      unique: false,
      weight: s => (s.neighbors.ironmane && s.neighbors.ironmane.mood < 25) ? 13 : 4,
      prompt: s => `Twelve black-chromed Ironmane lancers halt at the canyon rim above ${clanName(s)}, lowering red-bannered spears. Their captain calls out: "Our lords keep the southern canyon clear of bandits. Pay twenty Goods in road-salt, or explain to our hooves why you ride free."`,
      choices: [
        {
          label: 'Muster our chrome lancers immediately and drive them off our mesa!',
          short: 'Drive them off', stance: 'war', skill: 'war',
          resolve: sim => {
            const ok = sim.ringCheck('war', 3) || sim.state.lancers >= 34;
            if (ok) {
              sim.addRes({ fame: 12, clanMood: 8, steeds: 6, lancers: -1 });
              sim.addNeighborMood('ironmane', -12);
              sim.addNeighborMood('glassreach', 8);
              return 'Your riders thunder up the switchback in bright chrome lines! Outmatched on steep ground, the Ironmane troop wheels away, dropping spare tack and prestige.';
            }
            sim.addRes({ lancers: -4, goods: -12, clanMood: -4 });
            sim.addNeighborMood('ironmane', -8);
            return 'A fierce skirmish erupts along the ridge; four riders take heavy blows before the Ironmane troop withdraws with a plundered pack-mule.';
          }
        },
        {
          label: 'Ride out personally with bread and salt to argue custom and mutual trade.',
          short: 'Parley on custom', stance: 'diplomacy', skill: 'lead',
          resolve: sim => {
            const ok = sim.ringCheck('lead', 4);
            if (ok) {
              sim.addRes({ food: -10, fame: 10 });
              sim.addNeighborMood('ironmane', 14);
              return `Your Chief's cool dignity disarms the Ironmane captain. They break bread on the canyon rim and agree to respect ${clanName(sim.state)} caravans this year.`;
            }
            sim.addRes({ goods: -12, food: -10 });
            sim.addNeighborMood('ironmane', 4);
            return 'The captain respects your courage enough to halve his demand, departing with a modest courtesy gift rather than steel.';
          }
        },
        {
          label: 'Pay the twenty Goods quietly — better to keep our riders alive for winter.',
          short: 'Pay tribute', stance: 'caution', cost: { goods: 20 },
          resolve: sim => {
            sim.addRes({ goods: -20, fame: -6, clanMood: -6 });
            sim.addNeighborMood('ironmane', 8);
            return 'The black riders pack the crates with smug grins. Peace holds for now, though your younger riders spit in the dust behind them.';
          }
        }
      ]
    },
    {
      id: 'ev_foundry_ark',
      title: 'Smoke Over the Stranded Foundry Ark',
      category: 'Ash-Sea Opportunity',
      img: 'img/ev_tycoon.png',
      domain: 'craft',
      unique: true,
      weight: s => s.year >= 2 ? 11 : 5,
      prompt: () => 'Scouts report that an ancient X Industries factory-crawler half-buried in the Ash Sea has fired up its own furnaces automatically — churning out gleaming chassis axles for a war that ended centuries ago! Both Ash-Sea Skimmers and Ironmane scouts are racing toward the loading ramp.',
      choices: [
        {
          label: 'Send a fast salvage crew under our chief crafter to claim the axles before rivals arrive.',
          short: 'Race for salvage', stance: 'daring', skill: 'craft',
          resolve: sim => {
            const ok = sim.ringCheck('craft', 3);
            if (ok) {
              sim.addRes({ goods: 36, steeds: 10, fame: 8 });
              sim.addNeighborMood('skimmers', -6);
              return `${specialist(sim.state, 'craft')} shuts the main steam-valve with a master stroke and hauls out thirty-six crates of virgin chrome axles and ten pristine frames before the Skimmers crest the dune!`;
            }
            sim.addRes({ goods: 16, lancers: -2 });
            return 'A sharp tussle at the iron ramp leaves two riders bruised, yet we drag home valuable foundry steel.';
          }
        },
        {
          label: 'Propose a three-way salvage charter with the Skimmers and Glassreach.',
          short: 'Share salvage pact', stance: 'diplomacy', skill: 'trade',
          resolve: sim => {
            sim.addRes({ goods: 20, fame: 12 });
            sim.addNeighborMood('skimmers', 14);
            sim.addNeighborMood('glassreach', 12);
            return `Instead of spilling blood on hot iron, three banners divide the factory yield cleanly. Envoys whisper that ${clanName(sim.state)} acts like a true king-clan.`;
          }
        },
        {
          label: 'Send mystics to tell the sleeping factory the War is over and put its furnaces to rest.',
          short: 'Put Ark to rest', stance: 'myth', skill: 'signal', patron: 'signal',
          resolve: sim => {
            sim.addRes({ magic: 3, fame: 10, wardragon: -8, clanMood: 6 });
            sim.addNeighborMood('wardens', 12);
            return `${specialist(sim.state, 'signal')} keys the ancient stand-down code into the brass console. With a long metallic sigh, the smokestacks cool into silence, easing the Wardragon's hum across the Pass.`;
          }
        }
      ]
    },

    // ---- 5. COURIER GUILD & TRADE EVENTS ----
    {
      id: 'ev_parcel_glyph',
      title: 'The Parcel Marked Only With え',
      category: 'Courier Mystery',
      img: 'img/ev_trade.png',
      domain: 'lore',
      unique: true,
      weight: s => s.year >= 2 ? 12 : 4,
      prompt: s => `A breathless green courier drops a battered tin dispatch box on our council table. It carries no address — only the tiny curved glyph え — and has been passed from hand to hand across seven clans because nobody dares open it. The Courier Roost asks ${clanName(s)} to decide its fate.`,
      quotes: {
        pip: 'Rule One of the Guild: never open a parcel! Rule Two: if nobody knows where the recipient lives, deliver it to the highest hill and pray.',
        vesper: 'Leave it sealed and carry it to the Pale Wardens at Pilgrim\'s Stair. Even an unanswered letter deserves honor.'
      },
      choices: [
        {
          label: 'Honor the seal — escort the box unbroken up to Pilgrim\'s Stair and slide it beneath the Gate.',
          short: 'Deliver to Gate', stance: 'myth', patron: 'courier',
          resolve: sim => {
            sim.addRes({ fame: 16, magic: 3, clanMood: 6, wardragon: -6 });
            sim.addNeighborMood('roost', 18);
            sim.addNeighborMood('wardens', 16);
            sim.setFlag('delivered_e_parcel', true);
            return 'At the top of Pilgrim\'s Stair, the parcel glides cleanly beneath the closed threshold as if someone held the door from the other side. Every courier in the Pass sings your clan\'s honor.';
          }
        },
        {
          label: 'Open the tin carefully in council — history belongs to the living who must rebuild.',
          short: 'Open the box', stance: 'daring', skill: 'lore',
          resolve: sim => {
            sim.addRes({ goods: 28, magic: 2, fame: 4 });
            sim.addNeighborMood('roost', -10);
            return 'Inside sits only a fossilized pretzel receipt, an immaculate Before-Time map prism, and a dry note: "IF YOU FIND THIS, STOP FIGHTING. I\'M NOT THERE ANYMORE." The prism pays handsomely, though the Couriers frown.';
          }
        },
        {
          label: 'Hang it sealed beside our hearth-relic so all travelers may marvel at it.',
          short: 'Enshrine in Hall', stance: 'order',
          resolve: sim => {
            sim.addRes({ fame: 8, clanMood: 8 });
            sim.addNeighborMood('roost', 6);
            return 'Pilgrims and merchants travel miles just to glimpse the sealed box beneath our titan ribs, bringing steady trade and quiet awe.';
          }
        }
      ]
    },
    {
      id: 'ev_courier_toll',
      title: 'The Barred Courier Bridge',
      category: 'Road Neutrality',
      img: 'img/ev_diplomacy.png',
      domain: 'trade',
      unique: false,
      weight: s => s.year >= 2 ? 10 : 5,
      setup: sim => ({ neighborId: sim.pickRandomNeighbor(false, ['roost']) }),
      prompt: (s, ctx) => `A pair of exhausted green couriers burst into council: armed riders from ${nbName(s, ctx)} have strung iron chain across the central canyon bridge, demanding mail-duty on neutral Courier Roost satchels! Both sides await ${clanName(s)}'s word.`,
      choices: [
        {
          label: 'Ride out and cut the chain — the First Route stays free for every clan in the Pass!',
          short: 'Cut the chain', stance: 'war', patron: 'courier',
          resolve: (sim, ctx) => {
            sim.addNeighborMood('roost', 16);
            sim.addNeighborMood(ctx.neighborId, -12);
            sim.addRes({ fame: 10, clanMood: 6 });
            return `Your lancers snip the iron barrier under open sky! The Courier Roost doubles mail speed to ${clanName(sim.state)}, while ${nbName(sim.state, ctx)} glare across the ravine.`;
          }
        },
        {
          label: 'Pay a modest transit stipend (12 Goods) and broker a neutral waystation charter.',
          short: 'Broker neutral charter', stance: 'diplomacy', skill: 'trade', cost: { goods: 12 },
          resolve: (sim, ctx) => {
            sim.addRes({ goods: -12, fame: 9 });
            sim.addNeighborMood('roost', 10);
            sim.addNeighborMood(ctx.neighborId, 10);
            return `Both ${nbName(sim.state, ctx)} and the Courier Roost stamp your waystation accord in brass ink, praising your Ring's deft statecraft.`;
          }
        },
        {
          label: 'Stay out of it — let the Guild settle its own bridge tolls.',
          short: 'Stay neutral', stance: 'caution',
          resolve: (sim) => {
            sim.addNeighborMood('roost', -6);
            sim.addRes({ fame: -3 });
            return 'The chain stays up for a month until the Roost finds a longer canyon detour, slowing mail across the basin.';
          }
        }
      ]
    },
    {
      id: 'ev_glass_embargo',
      title: 'The Glassreach Lamp Shortage',
      category: 'Trade Crisis',
      img: 'img/ev_trade.png',
      domain: 'trade',
      unique: false,
      weight: () => 10,
      prompt: () => 'Glassreach Weavers have raised the price of clear beacon-lenses threefold after a dust-storm cracked their northern mirror kilns. Without fresh lenses, our eastern Signal towers will flicker dim before Glass-Frost arrives.',
      choices: [
        {
          label: 'Send food wagons and masons (24 Food) to help Glassreach rebuild their kilns in return for free lenses.',
          short: 'Aid their kilns', stance: 'generous', skill: 'craft', cost: { food: 24 },
          resolve: sim => {
            sim.addRes({ food: -24, fame: 10, magic: 1 });
            sim.addNeighborMood('glassreach', 18);
            sim.addFavor('glassreach', 1);
            return 'Glassreach remembers help offered without smugness. Their finest glassblower grinds three mirror-grade signal domes for our towers and swears a Favor to our Chief.';
          }
        },
        {
          label: 'Pay their steep asking price (22 Goods) and secure a long-term trade pact.',
          short: 'Pay & lock price', stance: 'trade', skill: 'trade', cost: { goods: 22 },
          resolve: sim => {
            sim.addRes({ goods: -22, fame: 4 });
            sim.addNeighborMood('glassreach', 10);
            return `Costly this season, yet ${specialist(sim.state, 'trade')} secures fixed tariff rates that keep our beacons shining brightly through winter.`;
          }
        },
        {
          label: 'Melt salvaged desert bottles in our own forge — rough lenses beat bowing to a monopoly.',
          short: 'Blow our own glass', stance: 'order', skill: 'craft',
          resolve: sim => {
            const ok = sim.ringCheck('craft', 3);
            if (ok) {
              sim.addRes({ goods: 10, fame: 6 });
              return `${specialist(sim.state, 'craft')} coaxes a warm amber clarity out of recycled scrap glass! Our lamps burn proudly with home-blown lenses.`;
            }
            sim.addRes({ goods: -8, clanMood: -4 });
            return 'Our home-blown panes warp slightly in the cold wind, dimming the outer beacons until spring.';
          }
        }
      ]
    },
    {
      id: 'ev_skimmer_race',
      title: 'The Ash-Sea Wind-Skimmer Wager',
      category: 'Festival & Trade',
      img: 'img/ev_trade.png',
      domain: 'trade',
      unique: false,
      weight: s => s.season === 1 ? 14 : 6,
      prompt: () => 'Ash-Sea Skimmers moor four gleaming canvas sand-yachts along the western flats and invite Wardragon Pass clans to race across the dry salt basin for a purse of thirty Goods and bragging rights.',
      choices: [
        {
          label: 'Enter a sleek clan sled piloted by our swiftest daring adviser!',
          short: 'Race the dunes', stance: 'daring', skill: 'craft',
          resolve: sim => {
            const ok = sim.ringCheck('craft', 3) || sim.ringCheck('trade', 4);
            if (ok) {
              sim.addRes({ goods: 30, fame: 12, clanMood: 10 });
              sim.addNeighborMood('skimmers', 12);
              return 'Sails snapping like cannon fire, our sled skims past the final monolith a hull-length ahead! Even the beaten Skimmer captains roar with delight and toss the purse into our boat.';
            }
            sim.addRes({ goods: -10, clanMood: 4, fame: 3 });
            sim.addNeighborMood('skimmers', 6);
            return 'A rogue dust-devil flips our rudder near the finish! No purse today, yet our daring sportsmanship earns warm laughter across Ashport.';
          }
        },
        {
          label: 'Set up food stalls and repair tents for all the visiting spectators.',
          short: 'Host market stalls', stance: 'trade', skill: 'trade',
          resolve: sim => {
            sim.addRes({ food: -14, goods: 26, clanMood: 4 });
            sim.addNeighborMood('roost', 8);
            sim.addNeighborMood('skimmers', 6);
            return `While the racers swallow sand, ${specialist(sim.state, 'trade')} sells spiced tea, axles, and waxed rope to four hundred cheerful visitors!`;
          }
        },
        {
          label: 'Keep our folk on the terraces — harvest waits for no carnival.',
          short: 'Stay on terraces', stance: 'order',
          resolve: sim => {
            sim.addRes({ food: 22, clanMood: -4 });
            return 'Our granaries swell neatly while distant horn-blasts echo from the flats.';
          }
        }
      ]
    },

    // ---- 6. CLASSIC CLAN LIFE, FEUDS, LAW & SURVIVAL ----
    {
      id: 'ev_chrome_foal',
      title: 'Two Lancers, One Chrome Chassis',
      category: 'Clan Law',
      img: 'img/ev_council.png',
      domain: 'lead',
      unique: false,
      weight: () => 11,
      prompt: s => `Two proud families of ${clanName(s)} burst into the Council Hall nearly drawing blades. Both claim ownership of a newly uncovered silver steed-chassis found beneath a collapsed stable wall — one family dug the pit, while the other's great-grandmother stamped her crescent mark on its flank before the Frost.`,
      choices: [
        {
          label: 'Award the steed to the family bearing the ancestral stamp, and pay the diggers fair salvage coin (6 Goods).',
          short: 'Honor old stamp', stance: 'diplomacy', skill: 'lead',
          resolve: sim => {
            sim.addRes({ goods: -6, clanMood: 7, fame: 5 });
            return `${specialist(sim.state, 'lead')} cites the Third Beacon Law. Both kin-groups bow to the clean precedent, and young riders praise your Ring's steady judgment.`;
          }
        },
        {
          label: 'Declare the recovered steed Clan Property for the common Signal Watch.',
          short: 'Claim for Watch', stance: 'order',
          resolve: sim => {
            sim.addRes({ steeds: 4, lancers: 2, clanMood: -4 });
            return 'Neither household dares defy the Chief, strengthening the common corral — though both families grumble through harvest.';
          }
        },
        {
          label: 'Have both families race on foot to the eastern beacon; the winner keeps the chrome!',
          short: 'Settle by race', stance: 'daring',
          resolve: sim => {
            sim.addRes({ clanMood: 10, fame: 4 });
            return 'Half the Hold cheers along the switchback! Breathless and laughing at the summit, both cousins end up sharing a jug and naming the steed "Switchback."';
          }
        }
      ]
    },
    {
      id: 'ev_heretical_hymn',
      title: 'New Words for the Old Broadcast',
      category: 'Faith & Custom',
      img: 'img/ev_shrine.png',
      domain: 'signal',
      unique: true,
      weight: s => s.year >= 2 ? 10 : 5,
      prompt: () => 'A gifted young CRT-cleric has begun broadcasting gentle new verses alongside the ancient Signal liturgy — singing not only of guarding the closed Gate, but of rebuilding roads and welcoming strangers. Traditionalist elders cry heresy: "The Signal hasn\'t changed in four hundred years! That is how we know it means it!"',
      choices: [
        {
          label: 'Bless the new verses — the Signal was lit for the living, not museums.',
          short: 'Bless new verses', stance: 'generous', patron: 'signal',
          resolve: sim => {
            sim.addRes({ clanMood: 9, magic: 2, fame: 6 });
            sim.addNeighborMood('roost', 8);
            sim.addNeighborMood('wardens', -5);
            return 'Warm turquoise light pulses along the rib-galleries as young voices learn the living hymn. Neighboring travelers linger longer in our shrine.';
          }
        },
        {
          label: 'Keep the ancient Broadcast unaltered at dusk, and let new songs be sung in the market at noon.',
          short: 'Keep both in balance', stance: 'diplomacy', skill: 'lead',
          resolve: sim => {
            sim.addRes({ clanMood: 6, magic: 1, fame: 5 });
            sim.addNeighborMood('wardens', 6);
            sim.addNeighborMood('choir', 6);
            return 'Both graybeards and novices nod at the compromise. Dusk honors memory; noon honors tomorrow.';
          }
        },
        {
          label: 'Uphold strict tradition — not one syllable of the First Broadcast may be altered.',
          short: 'Keep strict rite', stance: 'order',
          resolve: sim => {
            sim.addRes({ magic: 2, clanMood: -4, wardragon: -4 });
            sim.addNeighborMood('wardens', 12);
            return 'The old austere frequency hums razor-pure. Pale Wardens commend our orthodoxy, though the young cleric quietly packs her robe for the Antenna Fields.';
          }
        }
      ]
    },
    {
      id: 'ev_dark_beacon_refugees',
      title: 'Refugees from a Darkened Beacon',
      category: 'Humanitarian Crisis',
      img: 'img/ev_famine.png',
      domain: 'lead',
      unique: false,
      weight: s => (s.season === 3 || s.year >= 2) ? 12 : 6,
      prompt: () => 'Forty gaunt travelers — humans, screen-children, and two limping chrome mounts — stumble up our pass under sleet-colored clouds. Their valley\'s beacon tower collapsed three months ago; without light, caravans stopped coming and their folk began forgetting other towns existed.',
      choices: [
        {
          label: 'Open our granaries (36 Food), settle them in the lower ribs, and adopt them into our clan!',
          short: 'Adopt all 40', stance: 'generous', cost: { food: 36 },
          resolve: sim => {
            sim.addRes({ food: -36, people: 38, steeds: 4, clanMood: 8, fame: 12 });
            return `Our tables crowd shoulder to shoulder, yet thirty-eight grateful pairs of hands strengthen every terrace and workshop by spring. Bards carry word of ${clanName(sim.state)}'s mercy across the Pass.`;
          }
        },
        {
          label: 'Feed them (20 Food) and send builders (12 Goods) to relight their valley\'s beacon in spring.',
          short: 'Feed & relight tower', stance: 'diplomacy', skill: 'craft', cost: { food: 20, goods: 12 },
          resolve: sim => {
            sim.addRes({ food: -20, goods: -12, fame: 14, magic: 1 });
            sim.addNeighborMood('glassreach', 8);
            sim.addNeighborMood('wardens', 10);
            return `When their hillside lantern blazes turquoise again, the grateful village swears enduring trade friendship to ${clanName(sim.state)}!`;
          }
        },
        {
          label: 'Spare only ten sacks of lichen-grain and point them south toward the Ordered Gardens.',
          short: 'Give minimal aid', stance: 'caution',
          resolve: sim => {
            sim.addRes({ food: -10, fame: -3 });
            return 'They accept the grain with hollow thanks and trudge east toward Serenity\'s white walls. Our own winter stores stay safely full.';
          }
        }
      ]
    },
    {
      id: 'ev_glass_frost_storm',
      title: 'The Singing Glass-Frost Squall',
      category: 'Seasonal Hazard',
      img: 'img/ev_famine.png',
      domain: 'craft',
      unique: false,
      weight: s => s.season === 3 ? 22 : 0,
      prompt: () => 'A howling indigo front rolls off the Glass Flats, flinging translucent ice-needles sharp enough to etch chrome plate! Our outer hydroponic glazing is groaning under drifting sleet and two steed corrals stand exposed.',
      choices: [
        {
          label: 'Rally every crafter to weld iron rib-shutters over the glass domes first (protect Food).',
          short: 'Save hydro-domes', stance: 'order', skill: 'craft',
          resolve: sim => {
            const ok = sim.ringCheck('craft', 3) || sim.hasBuilt('hydro');
            if (ok) {
              sim.addRes({ goods: -8, steeds: -5, clanMood: 4 });
              return 'Iron shutters slam down minutes before the gale peaks! Every root-bed survives unscathed, though five mounts suffer frost-pitted joints.';
            }
            sim.addRes({ food: -18, steeds: -8 });
            return 'The howling sleet cracks two outer panes before our crews brace the frames, costing both stores and herds.';
          }
        },
        {
          label: 'Herd every chrome steed inside the vaulted Council Hall itself — let folk and mounts share warmth!',
          short: 'Shelter herds inside', stance: 'generous',
          resolve: sim => {
            sim.addRes({ food: -24, clanMood: 8, fame: 5 });
            return 'It smells richly of warm oil and damp wool in the council chamber all week, yet not a single chrome steed freezes — and children sleep curled against humming flanks.';
          }
        },
        {
          label: 'Spend 2 Signal Magic to heat the high beacon coils and part the frost front.',
          short: 'Channel beacon heat', stance: 'myth', skill: 'signal', cost: { magic: 2 },
          resolve: sim => {
            if (sim.state.magic >= 2) {
              sim.addRes({ magic: -2, clanMood: 10, fame: 8 });
              return 'Turquoise fire roars atop the Titan\'s Ribs! Warm updrafts deflect the razor sleet harmlessly around our canyon.';
            }
            sim.addRes({ food: -26, steeds: -8, clanMood: -4 });
            return 'Our magic pool runs dry mid-chant; the storm batters both domes and corrals.';
          }
        }
      ]
    },
    {
      id: 'ev_harvest_feast',
      title: 'The Lanterns of Second Spring',
      category: 'Clan Celebration',
      img: 'img/ev_feast.png',
      domain: 'lead',
      unique: false,
      weight: s => s.season === 2 ? 16 : 2,
      prompt: s => `The amber salvage haze hangs low and our threshing floors smell of warm lichen-flour and roasted oil-nuts. Your folk ask how grandly ${clanName(s)} should celebrate the annual Lantern Feast — and whether neighboring chieftains should be invited beneath the Ribs.`,
      choices: [
        {
          label: 'Throw a legendary Pass-wide Feast (36 Food, 12 Goods) inviting envoys from every friendly clan!',
          short: 'Grand Pass Feast', stance: 'diplomacy', cost: { food: 36, goods: 12 },
          resolve: sim => {
            sim.addRes({ food: -36, goods: -12, clanMood: 14, fame: 14 });
            Object.keys(sim.state.neighbors).forEach(id => {
              if (sim.state.neighbors[id].mood > -25) sim.addNeighborMood(id, 8);
            });
            return 'Lanterns glow along every iron rib from dusk till dawn! Chieftains trade songs, stories, and quiet treaties over steaming platters, spreading your clan\'s renown far across the mesas.';
          }
        },
        {
          label: 'Hold a warm, joyful hearth-feast (18 Food) strictly for our own clan folk.',
          short: 'Hearth Feast', stance: 'generous', cost: { food: 18 },
          resolve: sim => {
            sim.addRes({ food: -18, clanMood: 12, fame: 4 });
            return `Music echoes beneath the vaulted iron arches while ${specialist(sim.state, 'signal')} leads the lantern hymns. Everyone eats their fill and faces the coming Frost united.`;
          }
        },
        {
          label: 'Keep the observance lean and stow every extra sack against winter.',
          short: 'Lean observance', stance: 'caution',
          resolve: sim => {
            sim.addRes({ food: 12, clanMood: -6 });
            return 'Granary beams groan happily with surplus sacks, though the silence in the hall feels a touch austere.';
          }
        }
      ]
    },
    {
      id: 'ev_film_reel',
      title: 'The Travelling Projectionist\'s Cut',
      category: 'Legend vs. Record',
      img: 'img/ev_council.png',
      domain: 'lore',
      unique: true,
      weight: s => s.year >= 3 ? 12 : 4,
      prompt: s => `A rattling clockwork lantern-cart rolls into our square. The hooded Projectionist offers to screen his famous shadow-film of the Old Heroes — except our scholars notice his latest reel has been quietly spliced to flatter the Ironmane Riders and blame ${clanName(s)}'s ancestors for starting an old border fire!`,
      choices: [
        {
          label: 'Let him show it, then stand up afterward with our real Chronicle ledgers to tell the true history!',
          short: 'Answer with truth', stance: 'diplomacy', skill: 'lore',
          resolve: sim => {
            const ok = sim.ringCheck('lore', 4);
            if (ok) {
              sim.addRes({ fame: 14, clanMood: 8 });
              sim.addNeighborMood('glassreach', 10);
              sim.addNeighborMood('wardens', 8);
              return `${specialist(sim.state, 'lore')}'s calm, witty rebuttal turns the evening into a triumph! Even the Projectionist scribbles corrections on his sleeve before rolling onward.`;
            }
            sim.addRes({ fame: 4, clanMood: 2 });
            return 'Most locals believe your elders over the flickering reel, though the rumor lingers lightly along the southern road.';
          }
        },
        {
          label: 'Commission him with 18 Goods to splice a gleaming new reel celebrating OUR clan\'s deeds!',
          short: 'Fund our own cut', stance: 'trade', cost: { goods: 18 },
          resolve: sim => {
            sim.addRes({ goods: -18, fame: 16, clanMood: 6 });
            sim.addNeighborMood('ironmane', -6);
            return `By next season, towns from Ashport to the Antenna Fields are cheering lantern-slides of ${clanName(sim.state)}'s lancers and beacons! Propaganda works remarkably well in the desert.`;
          }
        },
        {
          label: 'Confiscate the false reel and escort the meddler out of the canyon.',
          short: 'Confiscate reel', stance: 'war',
          resolve: sim => {
            sim.addRes({ clanMood: 4, fame: -3 });
            sim.addNeighborMood('ironmane', -8);
            sim.addNeighborMood('roost', -4);
            return `No slander flickers inside our ribs — though rumors spread that ${clanName(sim.state)} fears a lantern-show.`;
          }
        }
      ]
    },
    {
      id: 'ev_wergild_feud',
      title: 'Blood-Price on the Salt Trail',
      category: 'Clan Feud',
      img: 'img/ev_diplomacy.png',
      domain: 'lead',
      unique: false,
      weight: s => s.year >= 2 ? 10 : 5,
      setup: sim => ({ neighborId: sim.pickRandomNeighbor(false) }),
      prompt: (s, ctx) => `A hot-headed young patrol from our Hold clashed with scouts from ${nbName(s, ctx)} over a dry cistern, leaving one of their riders unhorsed and badly hurt. Outraged kinsmen from ${nbName(s, ctx)} ride to our boundary demanding either twenty Goods in wergild blood-price or the surrender of our patrol leader.`,
      choices: [
        {
          label: 'Pay the honorable twenty-Goods wergild and send our finest menders\' salve.',
          short: 'Pay wergild + salve', stance: 'diplomacy', cost: { goods: 20 },
          resolve: (sim, ctx) => {
            const target = ctx.neighborId;
            sim.addRes({ goods: -20, fame: 8, clanMood: 2 });
            sim.addNeighborMood(target, 14);
            return `Custom holds! ${nbName(sim.state, ctx)} accept the honorable wergild, and our apothecary salve restores their rider cleanly. Peace endures.`;
          }
        },
        {
          label: 'Arbitrate calmly — prove both patrols drew steel simultaneously and split the blood-price.',
          short: 'Split the price', stance: 'trade', skill: 'lead',
          resolve: (sim, ctx) => {
            const target = ctx.neighborId;
            const ok = sim.ringCheck('lead', 4);
            if (ok) {
              sim.addRes({ goods: -10, fame: 10 });
              sim.addNeighborMood(target, 6);
              return `${specialist(sim.state, 'lead')}'s crisp testimony wins the day. Both clans share the ten-Goods settlement without losing face.`;
            }
            sim.addRes({ goods: -16, fame: -2 });
            sim.addNeighborMood(target, -8);
            return `The elders of ${nbName(sim.state, ctx)} scoff at split blame; we end up paying nearly full price amid cold glares.`;
          }
        },
        {
          label: 'Refuse payment! Our scouts were guarding clan water — let them come collect in steel.',
          short: 'Refuse wergild', stance: 'war',
          resolve: (sim, ctx) => {
            const target = ctx.neighborId;
            sim.addRes({ clanMood: 6, fame: 4 });
            sim.addNeighborMood(target, -22);
            return `Our young lancers cheer your fierce loyalty, while ${nbName(sim.state, ctx)} ride away swearing to raid our herds before year's end!`;
          }
        }
      ]
    },
    {
      id: 'ev_ring_ambition',
      title: 'A Proud Noble Demands a Council Seat',
      category: 'Internal Politics',
      img: 'img/ev_council.png',
      domain: 'lead',
      unique: false,
      weight: s => s.year >= 2 ? 9 : 3,
      prompt: s => `An ambitious household captain strides before the circular stone table with twenty loyal thanes behind them, claiming their kin's harvests and lances earn them greater voice in ${clanName(s)}'s decisions — and asking for either a public honor-gift or a stronger mandate.`,
      choices: [
        {
          label: 'Grant them command of a frontier patrol and a fine ceremonial mantle (12 Goods).',
          short: 'Honor with mantle', stance: 'diplomacy',
          resolve: sim => {
            sim.addRes({ goods: -12, clanMood: 8, lancers: 4, fame: 5 });
            return 'Flattered and given real work worthy of their pride, the captain pledges four fresh mounted thanes to the Watch!';
          }
        },
        {
          label: 'Remind them firmly that seats on the Ring are earned by service, not loudness.',
          short: 'Rebuke firmly', stance: 'order', skill: 'lead',
          resolve: sim => {
            const ok = sim.ringCheck('lead', 3);
            if (ok) {
              sim.addRes({ fame: 6, clanMood: 3 });
              return 'Your Chief\'s composed authority quiets the hall. The captain bows stiffly and returns to their post with new respect.';
            }
            sim.addRes({ clanMood: -8, fame: -2 });
            return 'They retreat muttering that the Ring has grown deaf to the outer terraces, cooling clan spirits for a season.';
          }
        },
        {
          label: 'Invite them to prove their worth by sponsoring a public shrine sacrifice.',
          short: 'Have them sponsor rite', stance: 'myth',
          resolve: sim => {
            sim.addRes({ magic: 2, clanMood: 5, fame: 4 });
            return 'Trapped neatly by generosity! They gladly fund an evening lantern-offering, swelling both our Signal Magic and their own honor.';
          }
        }
      ]
    },
    {
      id: 'ev_warhound_pack',
      title: 'Pack of Salvage Warhounds',
      category: 'Canyon Wildlife',
      img: 'img/ev_explore.png',
      domain: 'war',
      unique: false,
      weight: () => 9,
      prompt: s => `Half-feral chrome-jawed warhounds — descendants of old scout beasts whose handlers vanished generations ago — have been circling our lower steed pastures at dusk. Yet ${specialist(s, 'war')} notices the oldest silver-muzzled alpha sitting patiently beside the gate, waiting for someone to whistle.`,
      choices: [
        {
          label: 'Toss them dried jerky (14 Food) and whistle the old Signal cadence to adopt the pack!',
          short: 'Befriend the pack', stance: 'generous', skill: 'signal',
          resolve: sim => {
            const ok = sim.ringCheck('signal', 2) || sim.ringCheck('lore', 3);
            if (ok) {
              sim.addRes({ food: -14, clanMood: 10, fame: 6 });
              sim.setFlag('has_warhounds', true);
              return 'The silver alpha drops its ears, trots straight to your Chief\'s boot, and barks once. Every night thereafter, six gleaming hounds patrol our terraces — raiders will think twice!';
            }
            sim.addRes({ food: -14, steeds: -4 });
            return 'The skittish beasts bolt with our jerky and spook four steeds over the fence before vanishing into the canyon.';
          }
        },
        {
          label: 'Drive the pack cleanly back into the badlands with flare-arrows.',
          short: 'Drive them off', stance: 'caution', skill: 'war',
          resolve: sim => {
            sim.addRes({ clanMood: 2 });
            return 'Bright turquoise flares scatter the hounds harmlessly across the ridge. The pastures remain quiet.';
          }
        },
        {
          label: 'Hunt them down for high-grade servo-parts and pelts.',
          short: 'Hunt for servos', stance: 'war',
          resolve: sim => {
            sim.addRes({ goods: 16, clanMood: -4 });
            return 'Our hunters haul back gleaming actuator springs, though the children cry over the old silver dog that only wanted a master.';
          }
        }
      ]
    },
    {
      id: 'ev_sunken_oasis',
      title: 'Spring Bubbles Beneath the Cracked Highway',
      category: 'Land Blessing',
      img: 'img/ev_harvest.png',
      domain: 'craft',
      unique: false,
      weight: s => s.season <= 2 ? 10 : 4,
      prompt: () => 'After a warm dust-squall shifts the sand along the ancient highway, clear sweet water begins bubbling through a fractured concrete culvert! Both our hydroponic farmers and our shrine clerics hurry to see it.',
      choices: [
        {
          label: 'Channel the spring directly into our terraced lichen-grain troughs.',
          short: 'Irrigate terraces', stance: 'order', skill: 'craft',
          resolve: sim => {
            sim.addRes({ food: 48, clanMood: 6 });
            return 'Fresh clear water turns the lower basin emerald within a fortnight, filling our granaries to the rafters!';
          }
        },
        {
          label: 'Build a shaded wayside fountain (8 Goods) open to every traveler and caravan passing through.',
          short: 'Open public fountain', stance: 'generous', patron: 'courier',
          resolve: sim => {
            sim.addRes({ goods: -8, food: 20, fame: 12, clanMood: 6 });
            sim.addNeighborMood('roost', 12);
            sim.addNeighborMood('glassreach', 8);
            return `Caravans begin detouring specifically past ${clanName(sim.state)} to water their mounts beneath the painted arch — turning hospitality into lasting prestige.`;
          }
        },
        {
          label: 'Consecrate the spring as a sacred Signal Well for reflection and divination.',
          short: 'Consecrate shrine well', stance: 'myth',
          resolve: sim => {
            sim.addRes({ magic: 3, clanMood: 6, fame: 5 });
            return 'At moonrise, the still water mirrors constellations no longer visible through the dust-haze, deepening our mystics\' insight.';
          }
        }
      ]
    },
    {
      id: 'ev_chrome_merchant',
      title: 'The Wandering Relic Peddler',
      category: 'Rare Bargain',
      img: 'img/ev_trade.png',
      domain: 'trade',
      unique: false,
      weight: () => 10,
      prompt: s => `A rattling tall-legged walker draped in carpets halts below the ribs. Its shrewd merchant displays three extraordinary Before-Time wares (our storehouse currently holds ${s.goods} Goods): an intact hydroponic mist-core, ceremonial chrome battle-lances, and a cracked brass tape-scroll whispering forgotten myths.`,
      choices: [
        {
          label: 'Buy the hydroponic mist-core (22 Goods) for abundant food.',
          short: 'Buy mist-core (22G)', stance: 'order', cost: { goods: 22 },
          resolve: sim => {
            if (sim.state.goods < 22) return 'Our storehouse lacks 22 Goods to close the bargain; the peddler packs his velvet cloths and moves on.';
            sim.addRes({ goods: -22, food: 65, clanMood: 4 });
            return 'Fine mineral mist bathes the terraces day and night, yielding a bumper store of crisp rations.';
          }
        },
        {
          label: 'Buy the ceremonial chrome lances (24 Goods) to rally our cavalry.',
          short: 'Buy chrome lances (24G)', stance: 'war', cost: { goods: 24 },
          resolve: sim => {
            if (sim.state.goods < 24) return 'Our vaults come up short of 24 Goods; the peddler tips his hat and walks his caravan east.';
            sim.addRes({ goods: -24, lancers: 8, steeds: 10, fame: 8 });
            return 'Young volunteers flock to the stables the moment those gleaming antique shafts catch the canyon sun!';
          }
        },
        {
          label: 'Buy the whispering myth-scroll (20 Goods) to unlock Before-Time secrets.',
          short: 'Buy myth-scroll (20G)', stance: 'myth', cost: { goods: 20 },
          resolve: sim => {
            if (sim.state.goods < 20) return 'We lack 20 Goods to buy the scroll; our scribes wave wistfully as the carpet-walker vanishes.';
            sim.addRes({ goods: -20, magic: 4, fame: 8 });
            const unlocked = sim.unlockNextUnknownMyth();
            return unlocked
              ? 'Unrolling the brass tape reveals lost stanzas of a Before-Time Myth, opening a fresh Heroquest path for our clan!'
              : 'Our scribes already knew the verses, yet distilling its ancient copper tape still yields +4 Signal Magic and +8 Fame!';
          }
        },
        {
          label: 'Pass on his wares — offer hospitality (4 Food) and glean Pass gossip.',
          short: 'Just trade news', stance: 'caution',
          resolve: sim => {
            sim.addRes({ food: -4, fame: 3 });
            return 'Over mint tea, the merchant maps recent raid trails and market prices across the mesas before departing.';
          }
        }
      ]
    },
    {
      id: 'ev_titan_twitch',
      title: 'The Titan Ribs Twitch at Midnight',
      category: 'Omen of the Hold',
      img: 'img/ev_wardragon.png',
      domain: 'signal',
      unique: true,
      weight: s => s.year >= 2 ? 12 : 3,
      prompt: s => `Just past midnight, the colossal rusted ribs arching over ${clanName(s)}'s Hold emit a low bronze groan that rattles every teacup in town! Dust cascades from the vaulted beams. Old stablehands whisper that the dead war-titan dreams of standing up whenever talk of war grows too loud.`,
      choices: [
        {
          label: 'Have our clerics walk the rib-catwalks singing lullabies from the Before-Time.',
          short: 'Sing the ribs quiet', stance: 'myth', skill: 'signal', patron: 'signal',
          resolve: sim => {
            sim.addRes({ magic: 2, clanMood: 10, wardragon: -8, fame: 6 });
            return 'Soft turquoise chimes drift along the great iron curves. Slowly, the groaning settles into a deep peaceful sigh, and children fall back asleep smiling.';
          }
        },
        {
          label: 'Send our chief crafter with hydraulic jacks (16 Goods) to weld permanent locking braces into the spine.',
          short: 'Weld locking braces', stance: 'order', skill: 'craft',
          resolve: sim => {
            sim.addRes({ goods: -16, clanMood: 6, wardragon: -5 });
            return `Sparks rain till sunrise as ${specialist(sim.state, 'craft')} bolts six massive tension-pins through the old joints. The rusted arches fall dead silent.`;
          }
        },
        {
          label: 'Climb down into the cracked rib-marrow while it is open to harvest rare gold wiring.',
          short: 'Harvest rib-wiring', stance: 'daring',
          resolve: sim => {
            sim.addRes({ goods: 34, magic: 1, wardragon: 10, clanMood: -4 });
            return 'Daring climbers drag up gleaming bundles of ancient gold conduit! Yet the disturbed iron hums restlessly for weeks afterward.';
          }
        }
      ]
    },
    {
      id: 'ev_neighbor_plea',
      title: 'A Neighboring Clan Begs Emergency Grain',
      category: 'Diplomatic Test',
      img: 'img/ev_diplomacy.png',
      domain: 'trade',
      unique: false,
      weight: s => s.food > 160 ? 11 : 3,
      setup: sim => ({ neighborId: sim.pickRandomNeighbor(true) }),
      prompt: (s, ctx) => `A dust-caked courier from ${nbName(s, ctx)} arrives carrying a broken grain-seal. Blight ruined half their terraces this season; they beg thirty-eight sacks of Food to carry their children through Frost, promising a solemn Favor in return.`,
      choices: [
        {
          label: 'Send thirty-eight generous sacks of grain immediately — ask only their friendship and Favor.',
          short: 'Send full aid', stance: 'generous', cost: { food: 38 },
          resolve: (sim, ctx) => {
            const target = ctx.neighborId;
            sim.addRes({ food: -38, fame: 12, clanMood: 5 });
            sim.addNeighborMood(target, 20);
            sim.addFavor(target, 1);
            return `Wagons roll under ${clanName(sim.state)} banners before noon. The grateful ${nbName(sim.state, ctx)} swear a formal Favor they will honor at any Tribal Moot!`;
          }
        },
        {
          label: 'Sell them thirty sacks at fair market price (+18 Goods).',
          short: 'Sell at fair rate', stance: 'trade', cost: { food: 30 },
          resolve: (sim, ctx) => {
            const target = ctx.neighborId;
            sim.addRes({ food: -30, goods: 18, fame: 3 });
            sim.addNeighborMood(target, 8);
            return `A sensible transaction: ${nbName(sim.state, ctx)} feed their folk and our treasury grows without straining winter reserves.`;
          }
        },
        {
          label: 'Refuse — our own clan\'s children come first when winter looms.',
          short: 'Keep our grain', stance: 'caution',
          resolve: (sim, ctx) => {
            const target = ctx.neighborId;
            sim.addNeighborMood(target, -12);
            sim.addRes({ fame: -4 });
            return `The courier from ${nbName(sim.state, ctx)} bows gravely and rides away empty-handed. Our granaries stay untouched, though our generosity is quietly questioned.`;
          }
        }
      ]
    },
    {
      id: 'ev_bandit_ambush',
      title: 'Raiders Spotted on the Canyon Rim!',
      category: 'Incoming Raid',
      img: 'img/ev_raid.png',
      domain: 'war',
      unique: false,
      weight: s => s.year >= 2 ? 12 : 4,
      setup: sim => ({ neighborId: sim.pickRandomNeighbor(false, ['roost']) }),
      prompt: (s, ctx) => `Watch-horns blast across the basin! Dust-masked riders bearing the colors of ${nbName(s, ctx)} have slipped down the eastern scree toward ${clanName(s)}'s chrome-steed corrals, waving burning flare-lances!`,
      choices: [
        {
          label: 'Sound the grand charge — lead our Chrome Lancers straight into their flank!',
          short: 'Charge with lancers', stance: 'war', skill: 'war',
          resolve: (sim, ctx) => {
            const pwr = sim.state.lancers * 2 + (sim.hasBuilt('railbat') ? 18 : 0) + (sim.hasBuilt('palisade') ? 16 : 0) + (sim.getFlag('has_warhounds') ? 12 : 0) + sim.ringBest('war') * 8;
            const ok = pwr >= 75 || sim.ringCheck('war', 3);
            if (ok) {
              sim.addRes({ fame: 12, goods: 14, steeds: 6, lancers: -2, clanMood: 8 });
              sim.addNeighborMood(ctx.neighborId, -8);
              return `Chrome meets iron in a blinding storm of sparks! Our lancers shatter the ${nbName(sim.state, ctx)} raiding party, capturing six enemy mounts and fourteen crates of gear!`;
            }
            sim.addRes({ lancers: -5, steeds: -10, clanMood: -5 });
            sim.addNeighborMood(ctx.neighborId, -10);
            return `A fierce brawl erupts beside the fences! We drive ${nbName(sim.state, ctx)} off at last, though five riders take wounds and ten steeds bolt into the dust.`;
          }
        },
        {
          label: 'Hold tightly behind our walls and rain rail-bolts from the Titan Ribs.',
          short: 'Defend from walls', stance: 'order',
          resolve: sim => {
            const def = (sim.hasBuilt('palisade') ? 2 : 0) + (sim.hasBuilt('railbat') ? 2 : 0);
            if (def >= 2 || sim.ringCheck('craft', 3)) {
              sim.addRes({ fame: 7, clanMood: 5, lancers: -1 });
              return 'Disciplined volleys from the high ribs break the raiders\' nerve before they touch our gates!';
            }
            sim.addRes({ steeds: -8, goods: -10, lancers: -1 });
            return 'Our folk stay safely behind stone, though the nimble raiders make off with eight outer steeds and a salvage cart.';
          }
        },
        {
          label: 'Use 2 Signal Magic to blind them with a dazzling beacon-flare ambush!',
          short: 'Beacon-flare magic', stance: 'myth', skill: 'signal', cost: { magic: 2 },
          resolve: sim => {
            if (sim.state.magic >= 2) {
              sim.addRes({ magic: -2, fame: 14, steeds: 8, clanMood: 10 });
              return 'The High Relay erupts in blinding turquoise noon-light! Dazzled raiders tumble from their saddles in panic, fleeing without a single casualty on our side!';
            }
            sim.addRes({ steeds: -12, goods: -10 });
            return 'Without enough Signal Magic to flare the mirrors, our trap fizzles and the raiders sweep our outer pasture.';
          }
        }
      ]
    },
    {
      id: 'ev_plinth_footprints',
      title: 'The Footprints Leading Away',
      category: 'Mythic Discovery',
      img: 'img/ev_explore.png',
      domain: 'lore',
      unique: true,
      weight: s => s.year >= 3 ? 11 : 2,
      prompt: s => `Young scouts return breathless from a weathered sandstone gallery holding charcoal rubbings of five empty plinths. Four bear chipped faction crests; the first bears only tiny footprints walking cheerfully away toward an open horizon. Your people gather eagerly to ask what it means for ${clanName(s)}.`,
      choices: [
        {
          label: 'Carve a sixth plinth in our own courtyard — for the living Pass that writes its own story.',
          short: 'Carve living plinth', stance: 'myth', patron: 'signal',
          resolve: sim => {
            sim.addRes({ fame: 14, magic: 2, clanMood: 10 });
            sim.unlockNextUnknownMyth();
            return 'Artisans raise a clean ochre pillar beside the Signal Beacon bearing the handprints of every clan child. A forgotten Before-Time Myth resurfaces in our archives!';
          }
        },
        {
          label: 'Send copies of the rubbings (8 Goods) to every clan in the Pass as an invitation to peace.',
          short: 'Share with all clans', stance: 'diplomacy',
          resolve: sim => {
            sim.addRes({ goods: -8, fame: 14 });
            Object.keys(sim.state.neighbors).forEach(id => sim.addNeighborMood(id, 7));
            return 'Couriers carry the charcoal rubbings to every hall from Ashport to Pilgrim\'s Stair. Even gruff warlords pause to reflect on the war nobody won.';
          }
        },
        {
          label: 'Keep the discovery strictly inside our Scriptorium for our own Heroquesters.',
          short: 'Keep for our Ring', stance: 'caution',
          resolve: sim => {
            sim.addRes({ magic: 4, fame: 5 });
            return `${specialist(sim.state, 'lore')} studies the geometry of the footprints by lamplight, distilling four points of concentrated Signal Magic.`;
          }
        }
      ]
    },

    // ---- 7. LATE-GAME CRISIS & KINGSHIP EVENTS ----
    {
      id: 'ev_wardragon_hum',
      title: 'THE WARDRAGON\'S HUM AWAKENS',
      category: 'Pass-Wide Crisis',
      img: 'img/ev_wardragon.png',
      domain: 'signal',
      unique: false,
      weight: s => s.wardragon >= 48 && s.wardragon < 85 ? 26 : (s.year >= 5 && s.wardragon < 85 ? 10 : 0),
      prompt: () => 'A deep crimson resonance rolls southward out of the Wardragon Trench! Every compass needle spins north; every iron weapon vibrates in its scabbard. Across Wardragon Pass, frightened clans are slamming borders shut, building barricades, and rattling old war-banners. The old welded directive — "RETRIEVE THE FACE; NO ONE LEAVES" — is trying to restart the War!',
      quotes: {
        vesper: 'This is the hour our ancestors warned of, Chief! Calm the Pass with open beacons and Heroquest power, or the old War will swallow our children.',
        kestrel: 'Hold steady! Half the Pass looks to us right now to see whether we panic or stand tall.'
      },
      choices: [
        {
          label: 'Pour 4 Signal Magic into our High Relay and broadcast the Quiet Concord across every valley!',
          short: 'Broadcast Concord', stance: 'myth', skill: 'signal', patron: 'signal', cost: { magic: 4 },
          resolve: sim => {
            if (sim.state.magic >= 4) {
              sim.addRes({ magic: -4, wardragon: -26, fame: 20, clanMood: 10 });
              Object.keys(sim.state.neighbors).forEach(id => sim.addNeighborMood(id, 10));
              sim.setFlag('calmed_wardragon', true);
              return `A breathtaking dome of pure turquoise harmony blossoms from ${clanName(sim.state)} across the entire Pass! Weapons fall silent, border gates swing open, and the Wardragon sinks back into ash. Clans whisper your Chief's name as King!`;
            }
            sim.addRes({ magic: -sim.state.magic, wardragon: -10, fame: 8 });
            return 'Our clerics give everything in the reservoir, dulling the red resonance enough to spare the inner valleys.';
          }
        },
        {
          label: 'Dispatch chrome lancers and masons (18 Goods) to ride the Pass, tearing down panic-walls!',
          short: 'Keep roads open', stance: 'war', skill: 'war',
          resolve: sim => {
            sim.addRes({ lancers: -3, goods: -18, wardragon: -18, fame: 18, clanMood: 6 });
            sim.addNeighborMood('roost', 14);
            sim.addNeighborMood('glassreach', 12);
            sim.setFlag('calmed_wardragon', true);
            return `Through ash-wind and panic, ${clanName(sim.state)}'s riders escort caravans and dismantle makeshift barricades! Order returns through sheer grit and presence.`;
          }
        },
        {
          label: 'Fortify our own ribs and ride out the tremor inside locked gates.',
          short: 'Lock our gates', stance: 'caution',
          resolve: sim => {
            sim.addRes({ wardragon: 10, fame: -10, clanMood: -8 });
            Object.keys(sim.state.neighbors).forEach(id => sim.addNeighborMood(id, -6));
            return 'Our own walls hold safe, yet the old directive feeds on every locked door. Distrust spreads darkly across the neighboring mesas.';
          }
        }
      ]
    },
    {
      id: 'ev_wardragon_awakening',
      title: 'CLIMAX: THE WARDRAGON RISES FROM THE TRENCH!',
      category: 'Existential Crisis',
      img: 'img/ev_wardragon.png',
      domain: 'signal',
      unique: false,
      weight: s => s.wardragon >= 85 ? 90 : 0,
      prompt: s => `THE NORTHERN SKY SPLITS CRIMSON! Driven past breaking by arms races and locked borders, the colossal welded Wardragon heaves its chrome wings free of the basalt Trench! Every beacon along the flats flickers red. Unless ${clanName(s)} breaks the directive NOW, the Second War will incinerate the Pass!`,
      choices: [
        {
          label: 'Unleash all Signal Magic (5+ Magic) and every Mythic Boon to sing the Gate\'s true law: "NO ONE IS CAGED!"',
          short: 'Sing the True Law', stance: 'myth', skill: 'signal', patron: 'signal',
          resolve: sim => {
            const pwr = sim.state.magic + sim.state.heroquestsDone.length * 3;
            if (pwr >= 7) {
              sim.addRes({ magic: -Math.min(5, sim.state.magic), wardragon: -45, fame: 28, clanMood: 16 });
              Object.keys(sim.state.neighbors).forEach(id => sim.addNeighborMood(id, 14));
              return `Pure turquoise light pours from ${clanName(sim.state)}'s shrines across the northern rift! Hearing the true frequency of the Uncaptured Face, the Wardragon's glowing seams cool to quiet slate and its mighty head settles peacefully back into the canyon!`;
            }
            sim.addRes({ magic: -sim.state.magic, wardragon: -22, people: -30, clanMood: -10 });
            return 'Our clerics nearly spend themselves to ash, barely forcing the welded titan back down into the scree at grievous cost.';
          }
        },
        {
          label: 'Sound the Grand Rally — commit our Chrome Lancers and allied banners to shatter its drive coils!',
          short: 'Grand Lancer Charge', stance: 'war', skill: 'war',
          resolve: sim => {
            const allies = Object.values(sim.state.neighbors).filter(n => n.mood >= 35 || n.inTribe).length;
            if (sim.state.lancers >= 28 || allies >= 2) {
              sim.addRes({ lancers: -10, steeds: -14, wardragon: -38, fame: 26, clanMood: 10 });
              return 'Chrome lancers thunder up the glowing scree in a blinding crescent! Together they sever three molten drive-cables, dropping the ancient engine back into silence!';
            }
            sim.addRes({ lancers: -14, people: -45, wardragon: -15, clanMood: -14 });
            return 'Our riders fight like legends, yet without wider support the titan\'s blast-wave tears through our vanguard before it finally subsides.';
          }
        },
        {
          label: 'Seal the Titan-Rib shutters and abandon the outer valleys to the storm.',
          short: 'Abandon the Pass', stance: 'caution',
          resolve: sim => {
            if (sim.state.wardragon >= 95) {
              sim.triggerEnding('fall');
              return 'The welded directive swallows every darkened valley one by one until even our own ribs fall dark and cold.';
            }
            sim.addRes({ people: -55, goods: -35, fame: -22, clanMood: -20, wardragon: -10 });
            return 'We survive behind bolted iron while half the outer Pass burns into ash — a bitter survival that shakes the clan to its roots.';
          }
        }
      ]
    },
    {
      id: 'ev_rival_claimant',
      title: 'A Rival Claims the Crown of the Pass',
      category: 'Kingship Challenge',
      img: 'img/ev_moot.png',
      domain: 'lead',
      unique: true,
      weight: s => (s.tribe.formed || s.fame >= 80 || s.year >= 5) ? 18 : 0,
      prompt: s => `Trumpets ring from the canyon amphitheater! A charismatic war-chieftain backed by rival banners announces they will convene a High Moot to seize the Crown of Wardragon Pass under iron tributary law — unless ${clanName(s)} answers their challenge openly!`,
      choices: [
        {
          label: 'Ride to the Amphitheater and out-debate them on Before-Law and Mythic deeds!',
          short: 'Debate at Amphitheater', stance: 'diplomacy', skill: 'lead',
          resolve: sim => {
            const score = sim.ringBest('lead') + sim.state.heroquestsDone.length * 2 + (sim.state.tribe.members.length);
            if (score >= 7) {
              sim.addRes({ fame: 24, clanMood: 12 });
              Object.keys(sim.state.neighbors).forEach(id => sim.addNeighborMood(id, 8));
              return 'Your Chief\'s calm chronicle of kept oaths and walked myths wins roaring applause! The rival claimant lowers their banner and bows before the gathered elders.';
            }
            sim.addRes({ fame: 6, clanMood: -2 });
            return 'A fierce oratorical stalemate! You block their immediate coronation, though the Pass remains divided until we earn deeper fame and Heroquests.';
          }
        },
        {
          label: 'Challenge their champion to an honorable Chrome Lance duel before all clans!',
          short: 'Honor duel', stance: 'war', skill: 'war',
          resolve: sim => {
            const ok = sim.ringCheck('war', 4) || sim.state.boons.includes('boon_forge');
            if (ok) {
              sim.addRes({ fame: 26, clanMood: 12, steeds: 10 });
              sim.addNeighborMood('ironmane', 14);
              return 'In three dazzling passes across the dust, your champion shatters the rival\'s crest without taking a life! Even Ironmane roars your clan\'s acclaim.';
            }
            sim.addRes({ fame: -8, lancers: -2, clanMood: -6 });
            return 'Their grizzled champion unhorses our rider on the second pass — a stinging setback before the gathered banners.';
          }
        },
        {
          label: 'Distribute lavish gifts (32 Goods, 30 Food) to sway undecided chieftains quietly.',
          short: 'Win envoys with gifts', stance: 'trade', cost: { goods: 32, food: 30 },
          resolve: sim => {
            sim.addRes({ goods: -32, food: -30, fame: 16 });
            Object.keys(sim.state.neighbors).forEach(id => sim.addNeighborMood(id, 10));
            return `Generosity speaks louder than boasting. Half the rival's backers cross the amphitheater floor to drink from ${clanName(sim.state)}'s tables!`;
          }
        }
      ]
    },
    {
      id: 'ev_pale_wardens_test',
      title: 'The Pale Wardens\' Three Questions',
      category: 'Crown Trial',
      img: 'img/ev_shrine.png',
      domain: 'lore',
      unique: true,
      weight: s => (s.tribe.formed && s.heroquestsDone.length >= 1) ? 20 : 0,
      prompt: () => 'Three silent cloaked emissaries from the Pale Wardens descend Pilgrim\'s Stair carrying an ancient obsidian seal. They ask your Ring a single solemn question before they will ever endorse a King of Wardragon Pass: "When the Pass is united beneath one crown, what will you do with the Gate of Leaving?"',
      choices: [
        {
          label: '"Keep it closed by choice, never by chains — a door you choose not to use is freedom."',
          short: 'Closed by free choice', stance: 'myth', patron: 'signal',
          resolve: sim => {
            sim.addRes({ fame: 22, magic: 3, wardragon: -10 });
            sim.addNeighborMood('wardens', 28);
            sim.addFavor('wardens', 2);
            sim.setFlag('wardens_blessed', true);
            return 'For the first time in living memory, all three Pale Wardens bow low to a mortal Ring. "You remember the true Signal," they whisper. Their two Favors will anchor any Coronation Moot!';
          }
        },
        {
          label: '"Guard it with strong walls and chrome garrisons so the old empires can never return."',
          short: 'Fortify the Gate', stance: 'war', patron: 'tycoon',
          resolve: sim => {
            sim.addRes({ fame: 14, lancers: 8 });
            sim.addNeighborMood('wardens', 10);
            sim.addNeighborMood('ironmane', 14);
            return 'The Wardens nod gravely — pragmatism has kept the Pass alive before, even if steel is heavy to wear.';
          }
        },
        {
          label: '"Open it wide to trade and wanderers — let whoever wishes walk into tomorrow!"',
          short: 'Open the Gate wide', stance: 'daring', patron: 'courier',
          resolve: sim => {
            sim.addRes({ fame: 16, goods: 20, wardragon: 8 });
            sim.addNeighborMood('roost', 18);
            sim.addNeighborMood('wardens', -12);
            return 'Green couriers cheer wildly at your bold vision, though the Pale Wardens stiffen and warn that the Wardragon stirs at the mere thought.';
          }
        }
      ]
    }
  ];

  const KDP_EVENTS = { EVENTS, generateRingAdvice };
  if (typeof module !== 'undefined' && module.exports) module.exports = KDP_EVENTS;
  root.KDP_EVENTS = KDP_EVENTS;
})(typeof window !== 'undefined' ? window : globalThis);
