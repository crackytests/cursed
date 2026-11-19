// Sonic campaign regressions: node tools/c2xhedgecheck.js
const assert = require('assert');
const { load, G } = require('./c2xvm');

function runner(saved = {}) {
  const ctx = load({ c2x_cart_saves: JSON.stringify({ v: 1, carts: saved }) });
  G.R(ctx, `
    const visited = [];
    cartTitle = bigCard = cartOutro = async () => {};
    playLevel = async i => { visited.push(LEVELS[i].id); return 'clear'; };
  `);
  return { ctx, r: s => G.R(ctx, s), visits: () => JSON.parse(G.R(ctx, 'JSON.stringify(visited)')) };
}

(async () => {
  {
    const t = runner();
    await t.r(`playCart(cartOf('son3'), 'start', 'knux')`);
    assert.equal(t.visits().at(-1), 's3l1');
    assert(!t.visits().includes('s3m1'));
    console.log('PASS Knucklehead ends at Sky Sanctuary');
  }
  {
    const t = runner({ son3: { lv: 's3k1', bux: 20, lives: 3, x: { char: 'carl', em: 127 } } });
    await t.r(`playCart(cartOf('son3'), 'continue')`);
    assert.equal(t.visits()[0], 's3k1');
    console.log('PASS shrine resume loads emeralds before choosing the route');
  }
  {
    const t = runner();
    t.r(`playLevel = async i => { visited.push(LEVELS[i].id); if (LEVELS[i].id === 's3j2') RUN.x.em = 127; return 'clear'; };`);
    await t.r(`playCart(cartOf('son3'), 'start', 'carl')`);
    assert(t.visits().includes('s3k1'));
    console.log('PASS emeralds earned during play open Hidden Palace');
  }
  {
    const t = runner({ hc3: { lv: null, x: { em: 127 } } });
    t.r(`RUN.x = { sem: 127 }; playLevel = async i => { visited.push(LEVELS[i].id); if (RUN.x.em !== 127 || RUN.x.sem) throw new Error('cart state leak'); return 'quit'; };`);
    await t.r(`playCart(cartOf('hc3'), 'replay', 'carl')`);
    console.log('PASS replay retains its own emeralds and isolates other carts');
  }
  {
    const t = runner();
    t.r(`cartOf('son3').epilogue = async () => {
      if (!XMETA.carts.son3 || !XMETA.got.hyper || cartRunOf('son3').lv) throw new Error('clear not banked');
      throw new Error('interrupted optional chase');
    }; RUN.lv = 2; RUN.bux = 17; RUN.words = 12; RUN.deaths = 3; RUN.nerf = { lake: 1 };`);
    await assert.rejects(t.r(`playCart(cartOf('son3'), 'start', 'carl')`), /interrupted optional chase/);
    assert.deepEqual(JSON.parse(t.r('JSON.stringify({lv:RUN.lv,bux:RUN.bux,words:RUN.words,deaths:RUN.deaths,nerf:RUN.nerf,camp:RUN.camp})')),
      { lv: 2, bux: 17, words: 12, deaths: 3, nerf: { lake: 1 }, camp: null });
    assert.equal(t.r('RULES.c3k || 0'), 0);
    console.log('PASS optional chase interruption preserves clear/reward and restores base state');
  }
  {
    const ctx = load();
    G.R(ctx, `present = () => {}; RUN.camp = 'son1'; loadLevel(LEVELS.find(l => l.id === 'son1b')); scene = worldScene; CUT = 0;
      const pickups = ENTS.filter(e => e.kind === 'bux').length;
      ENTS = ENTS.filter(e => e.kind !== 'bux'); PL.cx = 108 * TS + 3; PL.cy = 12 * TS - PL.h;
      LV.finish = () => { throw new Error('wrong finisher'); }; const finisher = LV.finish;
      RUN.bux = 30; die('pit');`);
    await G.step(ctx, 130);
    assert.equal(G.R(ctx, 'ENTS.filter(e => e.kind === "bux").length'), G.R(ctx, 'pickups'));
    assert(G.R(ctx, 'LV.finish === finisher && PL.cx === 108 * TS + 3 && !PL.dead && RUN.bux === 0'));
    console.log('PASS death restores rings while preserving checkpoint and stage finisher');
  }
  {
    const ctx=load();
    G.R(ctx, `present=()=>{}; RUN.camp='hc3'; RUN.char='carl'; loadLevel(LEVELS.find(l=>l.id==='hc3f1'));
      scene=worldScene; CUT=0; ENTS=[]; LV.finish=()=>{};
      ARENA={x0:3200,x1:3520,saved:[]}; BOSS=BOSSES.crane(); BOSS.update=()=>{};
      PL.x=BOSS.hitbox().x-87; PL.y=172; PL.on=true; PL.face=1; kb.b=1;`);
    await G.step(ctx,14); G.R(ctx,'kb.up=1; kb.a=1;'); await G.step(ctx,23);
    assert.equal(G.R(ctx,'BOSS.hp'),6);
    console.log('PASS unpowered Carl can jump and hook-throw at the ceiling crane');
  }
  {
    const ctx=load();
    G.R(ctx, `present=()=>{}; RUN.camp='hc3'; loadLevel(LEVELS.find(l=>l.id==='hc3f2'));
      scene=worldScene; CUT=0; ENTS=[]; LV.finish=()=>{}; ARENA={x0:2880,x1:3200,saved:[]};
      BOSS=BOSSES.launchegg(); BOSS.hp=6; BOSS.phase=3; BOSS.st='count'; BOSS.t=0;
      PL.x=BOSS.x-60; PL.y=172; PL.on=true; PL.face=1;`);
    for(let f=0;f<1800;f++) { G.R(ctx,`kb.a=${f%6===0?1:0}`); await G.step(ctx,1); if(G.R(ctx,'!BOSS')) break; }
    await G.step(ctx,40);
    assert(G.R(ctx,'!BOSS && !CUT && LV.lock===null && !PL.dead'));
    console.log('PASS ordinary throws finish the Launch Egg countdown phase');
  }
  {
    const ctx = load();
    G.R(ctx, `present = () => {}; RUN.camp = 'soncd'; RUN.char = 'carl'; RUN.x = {};
      loadLevel(LEVELS.find(l => l.id === 'cdd3')); LV.finish = () => {}; CUT = 0; scene = worldScene;
      ARENA = {x0:LV.def.boss.at * TS,x1:(LV.def.boss.at+20)*TS,saved:[]};
      BOSS = BOSSES.shatter(); PL.x = BOSS.x - 45; PL.y = 12*TS-PL.h; PL.face = 1; kb.a = 1;`);
    await G.step(ctx, 8);
    assert(G.R(ctx, 'BOSS.hp < BOSS.max && BOSS.broken > 0'));
    console.log('PASS an ordinary throw cracks the previously unhittable Shatter boss');
  }
  {
    const ctx = load();
    G.R(ctx, `present=()=>{}; loadLevel(LEVELS.find(l=>l.id==='son1a')); scene=worldScene; LV.finish=()=>{};
      ARENA={x0:0,x1:320,saved:[]}; BOSS={x:20,y:100,w:10,h:10,hp:0,draw(){},update(){}};
      bossDown(BOSS,async()=>{DBG.ghost=1;openArena();});`);
    await G.step(ctx,8);
    G.R(ctx,'resetBoss();');
    await G.step(ctx,150);
    assert(G.R(ctx,'!DBG.ghost && !CUT && !BOSS && !ARENA'));
    console.log('PASS canceled boss victory cannot open a replaced arena or freeze input');
  }
  {
    const ctx=load();
    G.R(ctx, `present=()=>{}; RUN.camp='hc3'; RUN.char='carl'; RUN.x={em:127}; RUN.bux=50;
      loadLevel(LEVELS.find(l=>l.id==='hc3a1')); scene=worldScene; CUT=0; ENTS=[]; LV.finish=()=>{};`);
    await G.step(ctx,20);
    G.R(ctx,'kb.c=1;'); await G.step(ctx,1);
    assert(G.R(ctx,'PL.super===1 && RUN.bux>49'));
    G.R(ctx,'kb.c=0;'); await G.step(ctx,60);
    assert(G.R(ctx,'PL.super===1 && RUN.bux>48 && RUN.bux<50'));
    assert(G.R(ctx,'Number.isInteger(RUN.bux)'));
    G.R(ctx,'const superLives=RUN.lives; addBux(1);');
    assert(G.R(ctx,'RUN.bux===50 && RUN.lives===superLives+1'));
    G.R(ctx,'RUN.bux=1;'); await G.step(ctx,60);
    assert(G.R(ctx,'!PL.super && RUN.bux===0'));
    console.log('PASS 50 rings sustain Super instead of being spent on activation');
    console.log('PASS Super uses whole rings, retains extra-life thresholds and expires at zero');
  }
  {
    const ctx=load();
    G.R(ctx, `present=()=>{}; RUN.camp='hc3'; RUN.char='carl'; RUN.x={}; loadLevel(LEVELS.find(l=>l.id==='hc3a1'));
      scene=worldScene; CUT=0; ENTS=[]; LV.finish=()=>{}; PL.shield='zap';`);
    const jump=async()=>{G.R(ctx,'kb.b=1;');await G.step(ctx,10);G.R(ctx,'kb.b=0;');await G.step(ctx,3);G.R(ctx,'kb.b=1;');await G.step(ctx,1);};
    await G.step(ctx,20); await jump(); assert(G.R(ctx,'PL.zapup===1'));
    G.R(ctx,'kb.b=0;'); await G.step(ctx,80); assert.equal(G.R(ctx,'PL.zapup'),0);
    await jump(); assert(G.R(ctx,'PL.zapup===1 && PL.vy<0'));
    console.log('PASS lightning shield can boost again after landing');
    G.R(ctx,'kb.b=0;'); await G.step(ctx,1);
    G.R(ctx, `PL.shield='bubble'; PL.y=120; PL.vy=2; PL.on=false; PL.jumped=1; PL.coyote=0; PL.jbuf=0;`);
    G.R(ctx,'kb.b=1;'); await G.step(ctx,1); assert.equal(G.R(ctx,'PL.bubA'),1);
    G.R(ctx,'kb.b=0;');
    let bounced=false;
    for(let f=0;f<30;f++){await G.step(ctx,1);if(G.R(ctx,'!PL.bubA && PL.vy<-5 && !PL.on')){bounced=true;break;}}
    assert(bounced);
    console.log('PASS bubble drop bounces on landing');
  }
  {
    const ctx=load();
    G.R(ctx, `present=()=>{}; RUN.camp='son2'; RUN.char='carl'; RUN.x={}; loadLevel(LEVELS.find(l=>l.id==='son2ht2'));
      scene=worldScene; CUT=0; const goal=ENTS.find(e=>e.kind==='goal'); ENTS=[goal];
      ARENA={x0:LV.def.boss.at*TS,x1:(LV.def.boss.at+20)*TS,saved:[]}; LV.lock=ARENA.x0; BOSS=BOSSES.dipper(); BOSS.x=ARENA.x0+32;
      LV.finish=r=>{DBG.result=r;}; PL.x=goal.x; PL.y=12*TS-PL.h;`);
    await G.step(ctx,1); assert(G.R(ctx,'!LV.done && !DBG.result'));
    G.R(ctx,'BOSS=null; LV.lock=null; PL.x=goal.x; PL.y=12*TS-PL.h; PL.vx=PL.vy=0; PL.dead=0; PL.hp=3;'); await G.step(ctx,130);
    assert.equal(G.R(ctx,'DBG.result'),'clear');
    console.log('PASS goals inside an arena require the boss defeat');
    assert(G.R(ctx,`LEVELS.filter(l=>l.camp==='soncd'&&l.boss).every(l=>l.build().g.every(row=>!row.slice(0,l.boss.at+20).includes('E')))`));
    console.log('PASS CD boss exits remain reachable after the arena opens');
  }
  {
    const ctx=load();
    G.R(ctx, `present=()=>{}; RUN.camp='son1'; loadLevel(LEVELS.find(l=>l.id==='son1a')); scene=worldScene; CUT=1;
      let resumePause, selections=0; choose=async()=>++selections===1?1:new Promise(r=>resumePause=r);
      bigCard=async lines=>{DBG.controls=lines;}; run(pauseMenu);`);
    await G.step(ctx,5);
    assert(G.R(ctx,'scene!==worldScene && CUT && DBG.controls===cartOf("son1").howto'));
    const x=G.R(ctx,'PL.x'); G.R(ctx,'kb.right=1;'); await G.step(ctx,10); assert.equal(G.R(ctx,'PL.x'),x);
    G.R(ctx,'resumePause(0);'); await G.step(ctx,2); assert(G.R(ctx,'scene===worldScene && !CUT'));
    console.log('PASS cart-specific help returns to a frozen pause screen');
  }
  console.log('ALL SONIC REGRESSIONS PASS');
})().catch(e => { console.error(e); process.exitCode = 1; });
