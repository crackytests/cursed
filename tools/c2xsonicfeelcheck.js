// Player-feedback checks: node tools/c2xsonicfeelcheck.js
const assert=require('assert');
const {load,G}=require('./c2xvm');

(async()=>{
  const ctx=load(),r=s=>G.R(ctx,s);
  r(`present=()=>{}; worldScene.draw=()=>{}; RUN.camp='son1'; RUN.nerf={}; RUN.bux=10;
    loadLevel(LEVELS.find(l=>l.id==='son1g3')); scene=worldScene; CUT=0; LV.finish=()=>{};
    ARENA={x0:3520,x1:3840,saved:[]}; LV.lock=3520; camX=3520; camY=0; BOSS=BOSSES.wrecker();
    PL.x=BOSS.x-15; PL.y=172; PL.on=true; const hit=BOSS.hit;
    BOSS.hit=function(b){const hp=this.hp;hit.call(this,b);if(b&&b.bump&&this.hp<hp)DBG.bumps=(DBG.bumps||0)+1;};`);
  let shotSaved=false;
  for(let f=0;f<1800 && r('!!BOSS && !PL.dead');f++){
    const s=r('({px:PL.x+5,bx:BOSS.x+15,vx:PL.vx})'),dx=s.bx-15-s.px;
    const k={b:f%60<30};
    if(Math.abs(dx)>10)k[dx>0?'right':'left']=1;
    else if(Math.abs(s.vx)>.2)k[s.vx>0?'left':'right']=1;
    r(`kb.left=${k.left?1:0};kb.right=${k.right?1:0};kb.b=${k.b?1:0};`);
    await G.step(ctx,1);
    if(!shotSaved && r('DBG.bumps===1 && !PL.dead && !(PL.hurt&4) && !(BOSS.flash&2)')) { r('worldDraw();'); G.png(ctx,'tools/shots/sonic_firstboss_jump.png',3); shotSaved=true; }
  }
  await G.step(ctx,40);
  assert(r('!BOSS && !PL.dead && !CUT && LV.lock===null && DBG.bumps===6 && !Object.keys(RUN.nerf).length'));
  console.log('PASS first boss: six normal jumps win without throws, deaths, or difficulty reduction');

  const stats=JSON.parse(r(`JSON.stringify(cartOf('son2').order(RUN).map(id=>{
    const l=LEVELS.find(l=>l.id===id),g=l.build().g; loadLevel(l);
    const count=ch=>g.reduce((n,row)=>n+row.filter(t=>t===ch).length,0);
    return {id,wet:swimming(),water:l.water,roof:g.slice(0,9).reduce((n,row)=>n+row.filter(t=>t==='#').length,0),
      lava:count('^'),conveyors:count('}')+count('{'),bumpers:count('*'),ropes:count('R'),platforms:count('='),
      voids:g[13].filter(t=>t==='.').length,signature:g.map(row=>row.join('')).join('/'),
      badItems:Object.keys(l.items||{}).filter(k=>{const [x,y]=k.split(',').map(Number);return g[y][x]!=='M';})};
  }))`));
  assert.equal(stats.length,20); assert.equal(new Set(stats.map(s=>s.signature)).size,20);
  assert(stats.every(s=>!s.wet && !s.badItems.length));
  const of=id=>stats.find(s=>s.id===id);
  assert(of('son2d').conveyors>40 && of('son2d2').water===10);
  assert(of('son2aq1').platforms>100 && of('son2aq2').water===9);
  assert(of('son2b').bumpers>=8 && of('son2b2').bumpers>=6 && !of('son2b').voids && !of('son2b2').voids);
  assert(of('son2ht1').lava>30 && of('son2ht2').lava>30 && of('son2ht2').roof>150);
  assert(of('son2mv1').ropes>0 && of('son2mv2').roof>200);
  assert(of('son2oo1').water===10 && of('son2oo2').water===10);
  assert(of('son2e').conveyors>70 && of('son2e2').platforms>100 && of('son2e3').roof>250);
  assert(of('son2wf1').voids>80 && of('son2sk1').voids>100);
  console.log('PASS all 20 courses have distinct geometry, dry starts, and correctly placed monitor rewards');
  console.log('PASS zone identities: factory tunnels, ruin bridges, bumper galleries, lava hills, caves, oil decks and gantries');

  for(const [id,mode] of [['son1a','rotor'],['son2a','halfpipe']]){
    const c=load(),cr=s=>G.R(c,s);
    cr(`present=()=>{};worldScene.draw=()=>{};RUN.camp='${id.startsWith('son1')?'son1':'son2'}';RUN.x={};RUN.bux=50;
      loadLevel(LEVELS.find(l=>l.id==='${id}'));scene=worldScene;CUT=0;LV.finish=()=>{};
      const gate=BONUS_ENTS.J(PL.x+7,PL.y+22);gate.upd(gate);`);
    await G.step(c,40);
    assert.equal(cr('DBG.mode'),mode);
  }
  r(`RUN.camp='son2';RUN.x={em:127};RUN.bux=50;loadLevel(LEVELS.find(l=>l.id==='son2a'));scene=worldScene;CUT=0;ENTS=[];`);
  await G.step(ctx,20);r('kb.c=1;');await G.step(ctx,1);
  assert(r('RULES.son2 && PL.super===1 && RUN.bux===50 && !PL.flaming'));
  console.log('PASS real cart gates choose their own trials and Hedgecarl 2 activates Super');
})().catch(e=>{console.error(e);process.exitCode=1;});
