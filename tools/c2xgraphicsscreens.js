// Render native game assets/states for visual review; the sheet is a fixture, not a campaign screenshot.
const {load,G}=require('./c2xvm');
const path=require('path');
const c=load();
G.R(c,`RUN.camp='smb2';RUN.outfit='classic';RUN.x={};RUN.char='carl';RUN.got={};loadLevel(LEVELS.find(l=>l.id==='sm2a1'));camX=camY=0;BONG=null;frame=0;cls(hex('#123649'));
 const samples=[['HELD VEG','veg'],['HELD BOMB','bomb'],['HELD KEY','dreamkey'],['POTION','potion'],['HELD FOE','shelmon'],['SHELMON','enemy'],['BUNNY CAP','bunnycap'],['TAIL SUIT','tailsuit'],['BUNNY POWER','bunny'],['SPIN JUMP','spin'],['STATUE','statue'],['SNOWBOARD','board']];
 for(let i=0;i<samples.length;i++){
   const [label,kind]=samples[i],x=i%4*80,y=Math.floor(i/4)*74;
   RUN.outfit='classic';RUN.x={};RULES={};Object.assign(PL,{x:x+33,y:y+39,h:20,on:true,hurt:0,face:1,vx:0,vy:0,hang:null,rope:null,climb:0,glide:0,flaming:0,throwT:0,carry:null,ball:0,roll:0,loop:null,crouch:0,spin:0,statue:0,board:0,dino:0,puff:0,big:0,fire:0,shield:null,super:0,insta:0,tldr:0,tldrFlash:0,charge:0,star:0});
   rectF(x+3,y+4,74,65,hex('#0a2436'));
   if(['veg','bomb','dreamkey','potion','shelmon'].includes(kind))PL.carry=kind;
   if(kind==='bunnycap'||kind==='tailsuit')RUN.outfit=kind;
   if(kind==='bunny'){RULES={sml2:1};RUN.x.bunny=1;}
   if(kind==='spin')PL.spin=1;
   if(kind==='statue')PL.statue=90;
   if(kind==='board')PL.board=1;
   if(kind==='enemy')drawFoe(makeFoe('4',0,0),x+33,y+35);else drawCarl();
   text(label,x+40-label.length*3,y+60,WHITE);
 }
`);
G.png(c,path.join(__dirname,'shots/cart_graphics_repairs.png'),3);
for(const phase of ['slam','slam2']) {
 G.R(c,`RUN.camp='son1';RUN.outfit='hog';RUN.x={};RUN.char='carl';loadLevel(LEVELS.find(l=>l.id==='son1p3'));ARENA={x0:LV.def.boss.at*TS,x1:(LV.def.boss.at+20)*TS,saved:[]};camX=ARENA.x0;camY=0;PL.x=ARENA.x0+60;PL.y=172;PL.hurt=0;BOSS=BOSSES.gatebar();BOSS.st=${JSON.stringify(phase)};BOSS.t=19;BOSS.dir=-1;BOSS.update();worldDraw();`);
 G.png(c,path.join(__dirname,'shots/gatebar_'+phase+'.png'),3);
}
console.log('Rendered repair sheet and native Gate Bar attack captures');
