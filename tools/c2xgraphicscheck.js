// Graphics audit fixtures. These exercise rendering, not campaign completion or difficulty.
// node tools/c2xgraphicscheck.js
const {load,G,FILES}=require('./c2xvm');
const fs=require('fs'),path=require('path'),assert=require('assert');
const ROOT=path.join(__dirname,'..');
const results={references:0,carts:[],bosses:[],foes:[],states:[],scenes:[],ui:[],issues:[],errors:[],draws:0};
function audited(tag) {
  const ctx=load();
  ctx.console=Object.assign({},console,{error:(...a)=>results.errors.push({tag,error:a.map(String).join(' ')})});
  G.R(ctx,`const GFX={tag:${JSON.stringify(tag)},issues:[],seen:new Set(),pairs:new WeakMap(),names:new WeakMap(),draws:0};
    function gfxIssue(kind,detail){const key=GFX.tag+'|'+kind+'|'+detail;if(!GFX.seen.has(key)){GFX.seen.add(key);GFX.issues.push({tag:GFX.tag,kind,detail});}}
    function gfxNames(o,name){if(!o||typeof o!=='object')return;if(o.d && o.w){GFX.names.set(o,name);return;}for(const[k,v]of Object.entries(o))gfxNames(v,name+'.'+k);}
    gfxNames(XS,'XS');gfxNames(TILES2,'TILES2');
    function gfxSprite(s,P,x,y){
      GFX.draws++;const name=s&&GFX.names.get(s)||'dynamic sprite';
      if(!s||!s.d||!Number.isInteger(s.w)||!Number.isInteger(s.h)||s.d.length!==s.w*s.h){gfxIssue('sprite',name+': missing or malformed frame');return false;}
      if(!Number.isFinite(x)||!Number.isFinite(y)){gfxIssue('coordinates',name+': non-finite draw position');return false;}
      if(!P){gfxIssue('palette',name+': missing palette');return false;}
      let palettes=GFX.pairs.get(s);if(!palettes){palettes=new Set();GFX.pairs.set(s,palettes);}if(palettes.has(P))return true;palettes.add(P);
      const colors=[...new Set(s.d)].filter(c=>c!==0);
      if(!colors.length)gfxIssue('sprite',name+': empty frame');
      for(const c of colors)if(!Number.isFinite(P[c])||(P[c]>>>24)!==255)gfxIssue('palette',name+': undefined/non-opaque color '+c);
      return true;
    }
    const gfxDraw=draw;draw=function(s,x,y,P,...rest){if(gfxSprite(s,P,x,y))return gfxDraw(s,x,y,P,...rest);};
    const gfxScaled=drawScaled;drawScaled=function(s,x,y,P,...rest){if(gfxSprite(s,P,x,y))return gfxScaled(s,x,y,P,...rest);};
    function gfxShots(){for(const s of SHOTS)if(!s.dead && !s.spr && !s.ch && !s.wave && !s.bar)gfxIssue('projectile','active shot has no sprite or custom wave/letter/bar renderer');}
    function gfxChanged(before,x,y,w,h){let n=0;for(let yy=Math.max(0,Math.floor(y));yy<Math.min(H,y+h);yy++)for(let xx=Math.max(0,Math.floor(x));xx<Math.min(W,x+w);xx++){const i=yy*W+xx;if(FB[i]!==before[i]&&(FB[i]>>>24)===255&&(FB[i]&0xffffff)!==0)n++;}return n;}
    const gfxBaseDrawFX=drawFX;drawFX=function(){gfxShots();return gfxBaseDrawFX();};
    const gfxKinds=new Set(['ring','rope','vent','bux','pretzel','box','post','goal','sign','cage']);
    function gfxEntities(){for(const e of ENTS)if(!e.dead&&!e.foe&&!e.draw&&!gfxKinds.has(e.kind))gfxIssue('entity',e.kind+': no drawing path');}
    function gfxTag(s){GFX.tag=s;}
    present=()=>{};anyKey=true;
  `);
  return ctx;
}
function take(ctx) {
  const s=JSON.parse(G.R(ctx,'JSON.stringify({issues:GFX.issues,draws:GFX.draws})'));
  results.issues.push(...s.issues);results.draws+=s.draws;
}
function setup(ctx,id,char='carl') {
  G.R(ctx,`RUN.got={};RUN.x={};RUN.char=${JSON.stringify(char)};RUN.outfit='classic';RUN.nerf={};RUN.bux=60;RUN.lives=5;var gfxDef=LEVELS.find(l=>l.id===${JSON.stringify(id)});if(!gfxDef)throw Error('Unknown graphics fixture stage');RUN.camp=gfxDef.camp;loadLevel(gfxDef);LV.finish=()=>{};scene=worldScene;CUT=0;PL.hurt=0;`);
}
async function pump(ctx,frames,keys=()=>({})) {
  for(let f=0;f<frames;f++) {
    const k=keys(f,ctx);
    G.R(ctx,['up','down','left','right','a','b','c','start'].map(n=>'kb.'+n+'='+(k[n]?1:0)).join(';'));
    await G.step(ctx,1);
  }
}
(async()=>{
  const ctx=audited('self-check');
  G.R(ctx,`draw(undefined,10,10,XP.foe);draw(XS.fireball,10,10,[]);SHOTS=[{x:10,y:10,w:8,h:8}];gfxShots();`);
  const caught=G.R(ctx,'GFX.issues.map(i=>i.kind)');
  assert(caught.includes('sprite')&&caught.includes('palette')&&caught.includes('projectile'),'audit must catch missing frames, colors and invisible shots');
  G.R(ctx,'GFX.issues=[];GFX.seen.clear();SHOTS=[];');
  const refs=new Set();
  for(const f of FILES.filter(f=>f.startsWith('c2x/')))for(const m of fs.readFileSync(path.join(ROOT,f+'.js'),'utf8').matchAll(/\b(XS|XP|TILES2)\.([A-Za-z_][A-Za-z0-9_]*)/g))refs.add(m[0]);
  results.references=refs.size;
  for(const name of refs)if(!G.R(ctx,'typeof '+name+'!=="undefined"'))results.issues.push({tag:'references',kind:'missing',detail:name});
  const carts=JSON.parse(G.R(ctx,'JSON.stringify(CATALOG.filter(c=>c.ready).map(c=>({id:c.id,chars:c.chars||["carl"],levels:LEVELS.filter(l=>l.camp===c.id).map(l=>l.id)})))'));
  const enemyCases=new Map(),bossCases=new Map();
  for(const cart of carts) {
    let views=0;
    for(const char of cart.chars)for(const id of cart.levels) {
      setup(ctx,id,char);G.R(ctx,`gfxTag(${JSON.stringify(cart.id+'/'+id+'/'+char)});gfxNames(TILES,'theme tiles');gfxEntities();
        for(const e of ENTS)if(e.foe){const pair=Object.entries(FOES).find(([k,v])=>v.kind===e.kind);if(pair)window.__foes=window.__foes||[];if(pair)window.__foes.push({camp:RUN.camp,id:LV.def.id,c:pair[0],kind:e.kind});}`);
      const cases=JSON.parse(G.R(ctx,'JSON.stringify(window.__foes||[])'));
      for(const e of cases)enemyCases.set(e.camp+'/'+e.kind,e);G.R(ctx,'window.__foes=[];');
      const boss=JSON.parse(G.R(ctx,'JSON.stringify(LV.def.boss||null)'));
      if(boss)bossCases.set(boss.id,{id,boss:boss.id,camp:cart.id});
      views+=G.R(ctx,`(()=>{let n=0;for(const phase of [0,17,65,137]){frame=phase;FX=[];for(const e of ENTS){if(e.foe){e.t=phase;e.flash=0;}if(e.kind==='post')e.lit=phase?1:0;if(e.kind==='capsule'){e.used=phase?1:0;e.holo=1;}if(e.kind==='goal'){e.spin=phase%70;e.done=phase===137;e.op=phase%48;}}
        for(let cy=0;cy<LV.h*TS;cy+=H)for(let cx=0;cx<LV.w*TS;cx+=W){camX=cx;camY=cy;FX=[];worldDraw();n++;}}
        return n;})()`);
    }
    results.carts.push({id:cart.id,stages:cart.levels.length,characters:cart.chars,views});
    console.log('MAPS '+cart.id+': '+cart.levels.length+' definitions, '+cart.chars.length+' character variants, '+views+' views');
  }
  // Every outfit's actual frame array, including ball and puff, with its own palette.
  G.R(ctx,`gfxTag('player outfits');for(const outfit of OUTFITS){const S=carlSet(outfit);gfxNames(S,'outfit '+outfit.id);for(const pose of [...POSES,'ball'])for(const sprite of S[pose])draw(sprite,100,100,S.P);draw(S.puff,100,100,S.P);}`);
  G.R(ctx,`for(const outfit of OUTFITS.filter(o=>o.acc)){const plain=carlSide('stand',0),accessory=carlSide('stand',0,outfit.acc);if(!accessory.d.some((p,i)=>p!==plain.d[i]))gfxIssue('accessory',outfit.id+': declared accessory has no appearance');}`);
  // Reward and equipment graphics that only appear after interaction.
  for(const cart of carts) {
    setup(ctx,cart.id==='smw'?'sxa1':cart.levels[0],cart.chars[0]);
    G.R(ctx,`gfxTag(${JSON.stringify(cart.id+'/rewards and equipment')});ENTS=[];camX=camY=0;PL.x=40;PL.y=172;
      for(const item of ['$', '+','1','vine','bunny','veg','potion','dream','X','*','F'])spawnItem(item,160,112);
      for(const frameN of [0,8,16,32]){frame=frameN;gfxEntities();worldDraw();}
      for(const shield of ['+','bubble','fire','zap']){PL.shield=shield;PL.insta=12;PL.super=1;PL.hurt=0;worldDraw();}
      PL.shield=null;PL.super=PL.insta=0;PL.hang=null;PL.rope=null;PL.x=150;PL.y=130;ENTS=[];FX=[];
      for(const kind of ['veg','bomb','dreamkey','potion','maskman','shelmon','spark']){PL.carry=null;worldDraw();const before=FB.slice();PL.carry=kind;worldDraw();const pixels=gfxChanged(before,PL.x-32,PL.y-48,80,40);if((RULES.smb2||RULES.smwx)&&!pixels)gfxIssue('carried item',kind+': no held-object graphic');}
      PL.carry=null;`);
  }
  // Named state fixtures check actual pixels after the existing action hooks engage.
  function stateCheck(id,name,activate,region,prepare="") {
    setup(ctx,id);G.R(ctx,`gfxTag(${JSON.stringify(name)});ENTS=[];SHOTS=[];FX=[];BONG=null;camX=camY=0;frame=0;PL.x=140;PL.y=140;PL.on=false;PL.hurt=0;PL.face=1;PL.vy=1;PL.fire=PL.star=PL.shield=PL.carry=0;for(const k of ['up','down','left','right','a','b','c','start'])held[k]=pressed[k]=false;${prepare};cls(BLACK);drawCarl();var gfxBefore=FB.slice(),gfxX=PL.x,gfxY=PL.y;${activate};PL.x=gfxX;PL.y=gfxY;cls(BLACK);drawCarl();`);
    const pixels=G.R(ctx,`gfxChanged(gfxBefore,${region.join(',')})`);
    if(!pixels)results.issues.push({tag:name,kind:'player state',detail:'active state has no visible change'});
    results.states.push({name,pixels});
  }
  stateCheck('sm2int','Land 2 bunny power','saveBunny({x:140,y:140})',[130,100,40,38]);
  stateCheck('sm2int','Land 2 spin','held.down=true;pressed.b=true;sm2Post(0)',[130,130,40,35]);
  stateCheck('sxa1','World spin','pressed.b=true;smwxPost(0)',[130,130,40,35]);
  stateCheck('s301','Tanuki statue',"held.down=true;pressed.b=true;smb3Post(0)",[130,130,40,35],"PL.on=true;RUN.char=PL.char='tanuki'");
  for(const id of ['hc3e1','s3e1'])stateCheck(id,id+' snowboard','hedgeBoard(0)',[26,58,4,6],'PL.x=PL.cx;PL.y=PL.cy;PL.on=true');
  // Force each native Gate Bar attack phase; count the damage bar's own pixels.
  setup(ctx,'son1p3');
  G.R(ctx,`gfxTag('Gate Bar low/high attacks');ENTS=[];FX=[];PL.x=LV.def.boss.at*TS+40;PL.y=172;ARENA={x0:LV.def.boss.at*TS,x1:(LV.def.boss.at+20)*TS,saved:[]};camX=ARENA.x0;camY=0;BOSS=BOSSES.gatebar();`);
  for(const phase of ['slam','slam2']) {
    const pixels=G.R(ctx,`(()=>{SHOTS=[];BOSS.st=${JSON.stringify(phase)};BOSS.t=19;BOSS.dir=-1;BOSS.update();const s=SHOTS.find(s=>s.bar);if(!s)throw Error('Gate Bar failed to emit');cls(BLACK);const before=FB.slice();drawFX();return gfxChanged(before,s.x-camX,s.y-camY,s.w,s.h);})()`);
    assert(pixels>=300,'Gate Bar '+phase+' must visibly fill its active bounds');results.states.push({name:'Gate Bar '+phase,pixels});
  }
  G.R(ctx,`PL.spin=1;PL.spinT=26;PL.statue=90;respawnState();if(PL.spin||PL.spinT||PL.statue)throw Error('Temporary power poses leaked through respawn');`);
  console.log('PLAYER/ATTACK STATES '+results.states.length+' visible-pixel checks');
  // Native enemy updates exercise hidden/attack frames, emitted shots and death effects.
  G.R(ctx,'const gfxPlayerUpdate=playerUpdate;playerUpdate=()=>{};const gfxOuch=ouch;ouch=()=>{};const gfxGoalSeq=goalSeq;goalSeq=()=>{};worldScene.draw=()=>{if(frame%8===0)worldDraw();};');
  for(const e of enemyCases.values()) {
    setup(ctx,e.id);
    G.R(ctx,`gfxTag(${JSON.stringify(e.camp+'/enemy '+e.kind)});ENTS=[makeFoe(${JSON.stringify(e.c)},160,11*16)];PL.x=60;PL.y=172;PL.vy=0;PL.ball=PL.star=0;ARENA={x0:0,x1:320,saved:[]};camX=camY=0;`);
    await pump(ctx,320);
    G.R(ctx,`for(const e of ENTS)if(e.foe){e.guard=null;hitFoe(e,99,'graphics fixture');}gfxEntities();worldDraw();`);
    results.foes.push(e.camp+'/'+e.kind);
  }
  console.log('ENEMIES '+results.foes.length+' cart/enemy cases');
  for(const b of bossCases.values()) {
    const states=new Set();let emitted=0;
    for(const health of [1,.45]) {
      setup(ctx,b.id);
      G.R(ctx,`gfxTag(${JSON.stringify(b.camp+'/boss '+b.boss)});ENTS=ENTS.filter(e=>!e.foe&&e.kind!=='axe'&&e.kind!=='goal'&&e.kind!=='bigring');ARENA={x0:LV.def.boss.at*TS,x1:(LV.def.boss.at+20)*TS,saved:[]};LV.lock=ARENA.x0;BOSS=BOSSES[LV.def.boss.id]();BOSS.hp=Math.max(1,Math.round(BOSS.max*${health}));PL.x=ARENA.x0+50;PL.y=172;PL.on=true;PL.ball=PL.star=0;PL.vy=0;camX=ARENA.x0;camY=0;`);
      for(let f=0;f<640;f++) {
        if(f%100===0)G.R(ctx,`PL.x=ARENA.x0+${(f/100|0)%2?245:50};PL.y=${f%300===200?90:172};`);
        await pump(ctx,1);
        if(f%8===0){G.R(ctx,'gfxShots();gfxEntities();');const s=JSON.parse(G.R(ctx,'JSON.stringify({state:BOSS&&(BOSS.st||BOSS.mode||BOSS.ph||"active"),shots:SHOTS.length})'));states.add(s.state);emitted=Math.max(emitted,s.shots);}
      }
    }
    results.bosses.push({id:b.boss,states:[...states],maxActiveShots:emitted});
    if(results.bosses.length%10===0)console.log('BOSSES '+results.bosses.length+'/'+bossCases.size);
  }
  G.R(ctx,'playerUpdate=gfxPlayerUpdate;ouch=gfxOuch;goalSeq=gfxGoalSeq;worldScene.draw=worldDraw;');
  take(ctx);
  // Real scene loops cover vehicles, special trials, title/card and ending presentation.
  const scenes=[['sub','sml6','smlShooter("sub")',4000],['plane','sml12','smlShooter("plane")',2000],['rotor','son1g3','rotorSpecial(5)',1100],['half-pipe','hc3a1','hcSpecial(6,0,1)',1100],['shrine','s3a1','hcSpecial(6,1,0)',1100],['blue plate','hc3a1','hcSpecial(6,0,0)',1100],['UFO','cda1','ufoSpecial(6)',6500],['Doomsday','s3m2','hcDoomsday()',1600]];
  for(const[name,id,call,cap]of scenes) {
    const c=audited('scene '+name);setup(c,id);
    G.R(c,`CUT=1;let gfxSceneDone=false;${call}.then(()=>gfxSceneDone=true);`);
    for(let f=0;f<cap&&!G.R(c,'gfxSceneDone');f++) {
      await pump(c,1,()=>({a:f%12===0,b:f%40<20,left:f%160<35,right:f%160>=80&&f%160<115,up:f%140<25,down:f%140>=70&&f%140<95}));
    }
    const finished=G.R(c,'gfxSceneDone');results.scenes.push({name,finished});if(!finished)results.issues.push({tag:name,kind:'coverage',detail:'scene fixture did not finish within frame cap'});take(c);console.log('SCENE '+name);
  }
  for(const cart of carts) {
    const c=audited('UI '+cart.id);setup(c,cart.levels[0],cart.chars[0]);G.R(c,'var gfxUiDone=false;');
    for(const call of [`cartTitle(cartOf(${JSON.stringify(cart.id)}))`,`CARDS[LV.def.card||'nes'](LV.def)`,`cartOutro(cartOf(${JSON.stringify(cart.id)}),false)`]){
      G.R(c,`gfxUiDone=false;${call}.then(()=>gfxUiDone=true);`);
      for(let f=0;f<650&&!G.R(c,'gfxUiDone');f++)await pump(c,1,()=>({a:f%24<2}));
      const finished=G.R(c,'gfxUiDone');results.ui.push({cart:cart.id,call,finished});if(!finished)results.issues.push({tag:'UI '+cart.id,kind:'coverage',detail:call+' did not finish within frame cap'});
    }
    take(c);
  }
  const unique=new Map(results.issues.map(i=>[i.tag+'|'+i.kind+'|'+i.detail,i]));results.issues=[...unique.values()];
  fs.writeFileSync(path.join(__dirname,'_cart_graphics_results.json'),JSON.stringify(results,null,2));
  for(const issue of results.issues)console.log('ISSUE '+JSON.stringify(issue));
  for(const error of results.errors)console.log('ERROR '+JSON.stringify(error));
  console.log(results.issues.length||results.errors.length?'GRAPHICS CHECK FAILED':'ALL GRAPHICS CHECKS PASS');
  console.log('References '+results.references+'; carts '+results.carts.length+'; definitions '+results.carts.reduce((n,c)=>n+c.stages,0)+'; bosses '+results.bosses.length+'; draw calls '+results.draws);
  process.exitCode=results.issues.length||results.errors.length?1:0;
})().catch(e=>{fs.writeFileSync(path.join(__dirname,'_cart_graphics_results.json'),JSON.stringify(results,null,2));console.error(e);process.exitCode=1;});
