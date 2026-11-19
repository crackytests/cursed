// Every Dino Island arena must be winnable with its real egg supply and ordinary controls.
const assert = require('assert');
const { load, G } = require('./c2xvm');
(async () => {
  const ctx = load(), r = s => G.R(ctx,s);
  r('present=()=>{}; worldScene.draw=()=>{};');
  const ids = JSON.parse(r(`JSON.stringify(LEVELS.filter(l=>l.camp==='smw2' && l.boss).map(l=>l.id))`));
  for (const id of ids) {
    r(`RUN.camp='smw2'; RUN.x={}; RUN.nerf={}; RUN.got={}; RUN.char='carl';
      loadLevel(LEVELS.find(l=>l.id==='${id}')); LV.finish=()=>{}; scene=worldScene; CUT=0;
      PL.x=(LV.def.boss.at+2)*16; PL.y=172; startArena();`);
    let appeared = false, spent = false, prevEggs = 0, shot = false;
    for (let f=0;f<3600 && !r('PL.dead');f++) {
      const s=r(`({eggs:PL.eggs|0,px:PL.x+5,face:PL.face,on:PL.on,cut:CUT,
        box:ENTS.find(e=>e.kind==='eggbox' && e.x>ARENA.x0 && e.x<ARENA.x1).x+8,
        boss:BOSS && {x:BOSS.x+15,dying:BOSS.dying},
        danger:SHOTS.some(q=>Math.abs(q.x-PL.x)<38 && Math.abs(q.y-PL.y-8)<20 && (q.x-PL.x)*q.vx<=0)})`);
      if (s.boss) appeared=true;
      if (s.eggs<prevEggs) spent=true; prevEggs=s.eggs;
      if (appeared && !s.boss && !s.cut) break;
      const k={};
      if (!s.cut && s.boss && !s.boss.dying) {
        if (!s.eggs) { if(Math.abs(s.box-s.px)>4)k[s.box>s.px?'right':'left']=1; }
        else {
          const dx=s.boss.x-s.px, d=Math.abs(dx), toward=dx>0?'right':'left';
          if(d>64)k[toward]=1;else if(d<48)k[dx>0?'left':'right']=1;else if((dx>0)!==(s.face>0))k[toward]=1;
          if(d<100 && (dx>0)===(s.face>0) && f%16===0)k.a=1;
          if(s.on && s.danger && f%24===0)k.b=1;
        }
      }
      r(`for(const k of ['up','down','left','right','a','b','c','start'])kb[k]=0;`);
      for(const key of Object.keys(k))r(`kb.${key}=1;`);
      await G.step(ctx,1);
      if (id === 'sw2a4' && !shot && r('BOSS && BOSS.hp< BOSS.max && PL.dino && !(PL.hurt&4)')) {
        r('camX=ARENA.x0; camY=0; worldDraw();'); G.png(ctx,'tools/shots/recovery_dino_supply.png',3); shot=true;
      }
    }
    assert(appeared && spent && r('!PL.dead && !BOSS && !CUT && LV.lock===null && !Object.keys(RUN.nerf).length'), id+' did not clear with eggs');
    assert(r('!BONG'), id+' leaked the base attack');
    console.log('PASS '+id+': normal egg attacks, refill, no deaths or difficulty reduction');
  }
  console.log('ALL '+ids.length+' DINO BOSS FIGHTS PASS');
})().catch(e=>{ console.error(e); process.exitCode=1; });
