// Placement inspection per cart. Flooding is an upper bound; connected does not prove a jump is possible.
const {load,G}=require('./c2xvm');
const cart=process.argv[2];
if(!cart)throw Error('Select one cart ID');
const ctx=load();
const result=JSON.parse(G.R(ctx,`JSON.stringify(LEVELS.filter(l=>l.camp===${JSON.stringify(cart)}).map(l=>{
  RUN.got={};RUN.camp=l.camp;RUN.char='carl';RUN.x={};loadLevel(l);
  const open=(x,y)=>!boxHit(x,y,10,20,solidAt), seen=new Set(), queue=[];
  const add=(x,y)=>{const k=x+','+y;if(x<0||x>=LV.w*2||y<0||y>=LV.h*2||seen.has(k)||!open(x*8+3,y*8+4))return;seen.add(k);queue.push([x,y]);};
  const seed=(px,py)=>{const x=Math.round((px-3)/8),y=Math.round((py-4)/8);for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)add(x+dx,y+dy);};
  seed(PL.x,PL.y);
  for(const dest of Object.values(l.pipes||{}))if(Array.isArray(dest))seed(dest[0]*16+3,dest[1]*16+16-20);
  if(l.vineTop)seed(l.vineTop[0]*16+3,l.vineTop[1]*16+16-20);
  if(l.potion)seed(l.potion[0]*16+3,l.potion[1]*16+16-20);
  for(let i=0;i<queue.length;i++){const[x,y]=queue[i];for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]])add(x+dx,y+dy);}
  const issues=[];
  for(let y=0;y<LV.h;y++)for(let x=0;x<LV.w;x++)if(typeof LV.g[y][x]!=='string' || LV.g[y][x].length!==1 || !('.=|D '+SOLID+(RULES.speed?'5':'')).includes(LV.g[y][x]))issues.push({kind:'map marker',x,y,issue:'invalid or unregistered marker: '+String(LV.g[y][x])});
  for(const pos of Object.keys(l.pipes||{})){
    const [x,y]=pos.split(',').map(Number);
    if(tileAt(x,y)!=='P'||tileAt(x,y-1)!=='.')issues.push({kind:'pipe',x,y,issue:'entrance is not a pipe top'});
  }
  for(const [pos,item] of Object.entries(l.items||{}))if(item==='X'&&!OUTFITS.some(o=>o.id===LV.outfit)){
    const [x,y]=pos.split(',').map(Number);issues.push({kind:'outfit block',x,y,issue:'missing outfit reward'});
  }
  for(const e of ENTS){
    if(e.kind==='post'&&l.boss&&e.x>=l.boss.at*16&&e.x<(l.boss.at+20)*16)issues.push({kind:e.kind,x:e.x/16,issue:'checkpoint inside sealed boss arena'});
    if(e.kind==='goal' && !e.warp && !solidAt(Math.floor((e.x+e.w/2)/16),Math.floor((e.y+e.h+1)/16)) && tileAt(Math.floor((e.x+e.w/2)/16),Math.floor((e.y+e.h+1)/16))!=='=')issues.push({kind:e.kind,x:Math.floor(e.x/16),y:Math.floor((e.y+e.h-1)/16),issue:'exit has no supporting terrain'});
    if(!e.w||!e.h||e.kind==='goal'||e.kind==='lift')continue;
    const x=Math.floor(e.x/16),y=Math.floor((e.y+e.h-1)/16);
    const walking=e.walk || ['shelmon','spark','keyguard'].includes(e.kind);
    if(walking&&!solidAt(Math.floor((e.x+e.w/2)/16),Math.floor((e.y+e.h+1)/16))&&tileAt(Math.floor((e.x+e.w/2)/16),Math.floor((e.y+e.h+1)/16))!=='=')issues.push({kind:e.kind,x,y,issue:'unsupported walker'});
    if(e.foe&&['ghost','medusa','sandghost'].includes(e.kind))continue;
    if(boxHit(e.x+1,e.y+1,e.w-2,e.h-2,solidAt))issues.push({kind:e.kind,x,y,issue:'inside solid terrain'});
    if(e.kind==='box'&&!OUTFITS.some(o=>o.id===LV.outfit))issues.push({kind:e.kind,x,y,issue:'missing outfit reward'});
    if(['bux','pretzel','box','oneup','monitor','capsule','post','bigring'].includes(e.kind)){
      let reachable=false;
      for(let cy=Math.floor((e.y-20)/8);cy<=Math.ceil((e.y+e.h)/8);cy++)for(let cx=Math.floor((e.x-10)/8);cx<=Math.ceil((e.x+e.w)/8);cx++)if(seen.has(cx+','+cy)&&overlap({x:cx*8+3,y:cy*8+4,w:10,h:20},e))reachable=true;
      if(!reachable)issues.push({kind:e.kind,x,y,issue:'no open-body route (inspect secrets/abilities)'});
    }
  }
  return{id:l.id,issues};
}))`));
if(!result.length)throw Error('Cart has no playable stages: '+cart);
for(const l of result)for(const e of l.issues)console.log(l.id,JSON.stringify(e));
console.log(cart+': inspected '+result.length+' stages; '+result.reduce((n,l)=>n+l.issues.length,0)+' placements need review');
