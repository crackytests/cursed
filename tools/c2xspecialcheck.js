// Play the Sonic special scenes with real inputs: node tools/c2xspecialcheck.js
const assert = require('assert');
const { load, G } = require('./c2xvm');

async function play(call, keys, cap = 6500) {
  const ctx = load();
  const r = s => G.R(ctx, s);
  r(`present=()=>{}; anyKey=true; RUN.x={}; RUN.char='carl'; loadLevel(LEVELS.find(l=>l.id==='hc3a1')); LV.finish=()=>{}; CUT=1;
    let result; ${call}.then(v=>result=v);`);
  let last = null;
  for (let f=0; f<cap; f++) {
    const s = JSON.parse(r('JSON.stringify(DBG.special || null)'));
    if (s) last = s;
    let k = s ? keys(s,f) : {};
    if(s && s.maze) k=rotorDodge(s,k);
    r(['up','down','left','right','a','b','c'].map(n=>`kb.${n}=${k[n]?1:0}`).join(';'));
    await G.step(ctx,1);
    if (r('typeof result') !== 'undefined') { assert(r('post.fade===0 && !CUT && scene===worldScene'),'visible world restored'); return { won:r('result'), state:last, ctx }; }
  }
  throw new Error(call+' did not resolve');
}

function plate(s,f) {
  const ri=Math.floor((s.z-60)/24)+1, row=s.rows[ri];
  if (!row || !row.bux.length) return {};
  const lane=row.bux.reduce((a,b)=>Math.abs(a-s.lane)<Math.abs(b-s.lane)?a:b);
  return f%2 ? {} : lane<s.lane ? {left:1} : lane>s.lane ? {right:1} : {};
}

function ufo(s) {
  const targets=s.buxs.filter(b=>b.y>0 && Math.abs(b.x-s.x)/2.6 < (205-b.y)/1.6);
  const b=targets.sort((a,b)=>(b.y-Math.abs(b.x-s.x)*.3)-(a.y-Math.abs(a.x-s.x)*.3))[0];
  return !b ? {} : {left:b.x<s.x-2,right:b.x>s.x+2,b:Math.abs(b.x-s.x)<12 && b.y>125 && b.y<170 && s.on};
}

function doom(s,f) {
  const y=110+Math.sin((s.pod.t+38)*.02)*70;
  return {b:s.y>y,a:f%5===0};
}

function rotorDodge(s,k) {
  const spike=s.spikes.map(sp=>[s.t%240>=230?(sp[0]>=17?1:sp[0]+1):sp[0],sp[1]]);
  const score=key=>{const x=s.gx+.14*((!!key.right)-(!!key.left)),y=s.gy+.14*((!!key.down)-(!!key.up));
    if([[.35,.35],[.65,.65],[.35,.65],[.65,.35]].some(([dx,dy])=>!s.maze[Math.floor(y+dy)]||s.maze[Math.floor(y+dy)][Math.floor(x+dx)])) return -1;
    return Math.min(...spike.map(sp=>Math.max(Math.abs(x-sp[0]),Math.abs(y-sp[1]))));};
  if(score(k)>.65) return k;
  return [{up:1},{down:1},{left:1},{right:1},{}].sort((a,b)=>score(b)-score(a))[0];
}

function rotor(s) {
  const start=[Math.round(s.gx),Math.round(s.gy)], q=[[...start,[]]], seen=new Set([start.join(',')]);
  const targets=s.buxs.length?s.buxs:[[9,9]];
  while(q.length) {
    const [x,y,path]=q.shift();
    if(targets.some(b=>b[0]===x&&b[1]===y)) {
      const [tx,ty]=path[0]||[x,y];
      if(!s.buxs.length && !path.length) return {down:1};
      return {left:tx<s.gx-.035,right:tx>s.gx+.035,up:ty<s.gy-.035,down:ty>s.gy+.035};
    }
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx=x+dx,ny=y+dy,k=nx+','+ny;
      if(nx<1||nx>17||ny<1||ny>9||s.maze[ny][nx]||seen.has(k)||s.spikes.some(sp=>Math.abs(sp[0]-nx)<.8&&Math.abs(sp[1]-ny)<.8)) continue;
      seen.add(k); q.push([nx,ny,path.concat([[nx,ny]])]);
    }
  }
  return {};
}

(async()=>{
  for(let n=0;n<6;n++) {
    const out=await play(`rotorSpecial(${n})`,rotor);
    assert(out.won,`rotator ${n+1}: ${JSON.stringify(out.state)}`);
    console.log(`PASS playable rotator ${n+1}`);
  }
  for (const mode of ['plate','half-pipe','shrine']) for (let n=0;n<7;n++) {
    const out=await play(`hcSpecial(${n},${mode==='shrine'?1:0},${mode==='half-pipe'})`,plate);
    assert(out.won,`trial ${n+1} (${mode})`);
    console.log(`PASS playable ${mode} ${n+1}`);
  }
  for (let n=0;n<7;n++) {
    const out=await play(`ufoSpecial(${n})`,ufo);
    assert(Number.isFinite(out.state.x) && out.won,`UFO ${n+1}`);
    console.log(`PASS playable UFO ${n+1}`);
  }
  const chase=await play('hcDoomsday()',doom);
  assert(chase.won,'Doomsday can be won with real steering/shots');
  console.log('PASS playable Doomsday');
  const exit=await play('ufoSpecial(0)',()=>({c:1}),200);
  assert.equal(exit.won,false);
  console.log('PASS UFO cancel returns to the game');
  const ctx=load();
  G.R(ctx, `present=()=>{}; RUN.camp='soncd'; RUN.x={stones:63}; RUN.bux=60;
    loadLevel(LEVELS.find(l=>l.id==='cda1')); scene=worldScene; CUT=0;
    ufoSpecial=async()=>true; const gate=BONUS_ENTS.J(PL.x+7,PL.y+22); gate.upd(gate);`);
  await G.step(ctx,70);
  assert(G.R(ctx,'RUN.x.stones===127 && !RUN.x.em'));
  assert.equal(JSON.parse(ctx.__LS.c2x_cart_saves).carts.soncd.x.stones,127);
  console.log('PASS Time Stone award/save uses the correct completion field');
  for (const [id,em,key] of [['s3a1',0,'em'],['s3k1',127,'sem']]) {
    const c=load();
    G.R(c, `present=()=>{}; RUN.camp='son3'; RUN.x={em:${em}}; RUN.bux=60;
      loadLevel(LEVELS.find(l=>l.id==='${id}')); scene=worldScene; CUT=0;
      hcSpecial=async()=>true; const gate=BONUS_ENTS.J(PL.x+7,PL.y+22); gate.upd(gate);`);
    await G.step(c,70);
    assert(G.R(c,`RUN.x.${key}===1 && ${key==='em'?'!RUN.x.sem':'RUN.x.em===127'}`));
    console.log(`PASS ${id} awards ${key==='em'?'normal':'Super'} emeralds`);
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
