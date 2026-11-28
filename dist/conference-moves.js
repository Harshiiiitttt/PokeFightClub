import {trainerVisualScale} from './trainer-scale.js?v=116';
import {addLandedRocks,terrainObstacles,sendTerrainWaves,strikeTerrain,drawTerrainRock} from './terrain-interaction.js?v=116';
import {duelBody} from './duel-clearance.js?v=116';
import {DUEL_FIELD,duelFieldFor} from './arena-layout.js?v=116';
import {referenceReadout,splitHitDamage,referenceImpact} from './reference-duel.js?v=116';
import {trainerRecallPause} from './trainer-recall.js?v=116';
import {effectiveness} from './engine.js?v=116';
import {title,colors} from './engine.js?v=116';
import {directionToward} from './pmd-animation.js?v=116';
const TAU=Math.PI*2,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export const CONFERENCE_MOVES=new Set(['earthquake','magnitude','rock-slide','rollout','hyper-beam','horn-attack','take-down','body-slam','fury-attack','extreme-speed','quick-attack','headbutt','double-kick','rock-smash','close-combat','megahorn','flamethrower','fire-spin','steel-wing','metal-claw','ice-punch']);
export const conferenceRanged=m=>['earthquake','magnitude','rock-slide','hyper-beam','flamethrower','fire-spin'].includes(m.name);
const field=(p,v)=>{const b=duelFieldFor(v);return{x:clamp(p.x,b.left,b.right),y:clamp(p.y,b.top,b.bottom)};};
function bodyPoint(p){const b=duelBody(p);return{x:b.x,y:b.y-(p.aerialLift||0)-(p.surfLift||0)};}
function fx(v,style,from,to,ms=400,extra={}){v.addFx('conference-'+style,from,to,'#e4cfa5',ms,extra);}
function floor(v,style,from,to,extra={}){
 // Legacy flat tracks are superseded by textured grooves and local impact scars.
 if(['tracks','trench','x-scorch'].includes(style))return;
 // World overlays survive exchanges, but are bounded and cleared by mount/replay.
 const old=v.effects.filter(e=>e.conferenceScar);if(old.length>=42){const remove=new Set(old.slice(0,old.length-41));v.effects=v.effects.filter(e=>!remove.has(e));}
 if(style==='rock-clutter'){addLandedRocks(v,to);extra.terrainManaged=true;}
 fx(v,style,from,to,600000,{behindFighters:true,conferenceScar:true,seed:(v.duelBeat||1)*43+Math.round(from.x+to.y),...extra});
}
function shake(v,n=6){if(v.cinematic===false)return;v.shake=n;v.shakeDuration=.19;v.shakeRemaining=.19;}
function dust(v,p,heavy=false){fx(v,'dust',p,p,heavy?480:260,{heavy,behindFighters:true});}
function move(v,p,to,ms,curve=0){v.move(p,field(to,v),ms,0,curve,'strike');p.direction=directionToward(p.pos,to);}
export function conferencePathCurve(v,p,to){
 if(!v.trainerMode)return 0;
 const dx=to.x-p.pos.x,dy=to.y-p.pos.y,len2=dx*dx+dy*dy;if(len2<900)return 0;
 const obstacles=[...terrainObstacles(v).map(r=>({...r,y:r.y-28*trainerVisualScale(p)})),...v.effects.flatMap(e=>e.kind==='conference-ice-spires'&&v.clock-e.start<1.2?[e.to]:[])];
 for(const rock of obstacles){const q=((rock.x-p.pos.x)*dx+(rock.y-p.pos.y)*dy)/len2;if(q<.15||q>.85)continue;const x=p.pos.x+dx*q,y=p.pos.y+dy*q;if(Math.hypot(x-rock.x,y-rock.y)<Math.max(25,(rock.radius||10)+16)){const side=dx*(rock.y-y)-dy*(rock.x-x)>0?-1:1,d=Math.sqrt(len2);return{x:-dy/d*side*34,y:dx/d*side*34};}}
 return 0;
}
export function conferenceCast(v,a,ms){
 if(!v.trainerMode||!CONFERENCE_MOVES.has(a.move.name))return;
 if(a.move.name==='hyper-beam')fx(v,'charge',a.actor.pos,a.target.pos,ms,{fighter:a.actor,violet:a.actor.id%2===0});
 if(a.move.name==='magnitude')fx(v,'callout',a.actor.pos,a.actor.pos,1100,{text:'MAGNITUDE 8!',screen:true});
}
export async function conferenceSwitch(v,a,{wait,valid,audio,rng}){
 const old=a.target;
 if(!v.animeOptions?.depth||a.preview||a.dodge||a.intercepted||a.move.fx!=='beam'||a.move.power<100||old.hp>old.max*.45||old.switchedIn||rng()>=.22)return null;
 const next=v.fighters.find(p=>p.team===old.team&&p.reserve&&p.hp>p.max*.25&&effectiveness(a.move.type,p.types)<effectiveness(a.move.type,old.types));if(!next)return null;
 referenceReadout(v,old,'TACTICAL SWITCH!','#ffdca3',-28);old.motion=null;old.action=null;old.charge=false;old.switchedOutAt=v.clock;
 audio.synth?.('recall_beam',.65);const point=bodyPoint(old);
 if(!await trainerRecallPause(v,old.team,next,wait,valid,point,'switch',old))return null;
 old.conferenceTrap=null;old.switchedOutAt=undefined;old.benched=true;old.el?.remove();old.el=null;next.slot=old.slot;next.switchedIn=true;
 await v.spawnReinforcement(next,wait,valid);if(!valid())return null;return next;
}
export async function conferenceContact(v,a,point,{wait,valid,audio,aim:committedTarget}){
 if(v.trainerMode&&a.move.name==='close-combat')fx(v,'brawl',bodyPoint(a.target),bodyPoint(a.target),720);
 if(!v.trainerMode||!CONFERENCE_MOVES.has(a.move.name)||conferenceRanged(a.move)||['double-kick','close-combat','ice-punch'].includes(a.move.name))return false;
 const p=a.actor,name=a.move.name,from={...p.pos},aim={...point},dx=aim.x-from.x,dy=aim.y-from.y,d=Math.max(1,Math.hypot(dx,dy)),nx=dx/d,ny=dy/d;
 audio.dash?.(.7);audio.sfx?.(a.move.type,'attack',.55,a.move);
 const rush=['quick-attack','extreme-speed','rollout'].includes(name),duration=rush?170:name==='take-down'?240:160;
 p.lean=clamp(nx*15,-15,15);
 if(name==='body-slam'){
  p.aerialMotion={from:p.aerialLift||0,to:48,start:v.clock,duration:.16,ease:'out'};move(v,p,aim,300,8);await wait(160);if(!valid())return true;
  p.aerialMotion={from:48,to:0,start:v.clock,duration:.14,ease:'in'};await wait(140);if(!valid())return true;dust(v,p.pos,true);fx(v,'landing',p.pos,p.pos,300,{behindFighters:true});
 }else{
  if(name==='rollout'){p.conferenceRolling=true;fx(v,'roll',from,aim,600,{fighter:p});p.rolloutCombo=p.lastConferenceMove==='rollout'?Math.min(5,(p.rolloutCombo||1)+1):1;referenceReadout(v,p,'ROLLOUT x'+p.rolloutCombo,'#ffe0a1',-28);}
  if(name==='quick-attack'||name==='extreme-speed'){
   const canvas=p.el?.querySelector('canvas');let snapshot=null;
   if(canvas){snapshot=document.createElement('canvas');snapshot.width=canvas.width;snapshot.height=canvas.height;const sc=snapshot.getContext('2d');sc.drawImage(canvas,0,0);sc.globalCompositeOperation='source-atop';sc.globalAlpha=.38;sc.fillStyle=p.id===212?'#d64550':colors[p.types?.[0]]||'#b4ceda';sc.fillRect(0,0,snapshot.width,snapshot.height);}
   fx(v,'afterimages',from,aim,310,{snapshot,fighter:p,tint:colors[p.types?.[0]]||'#b4ceda',curve:18});
  }
  if(name==='take-down'){fx(v,'charge-smoke',from,aim,500,{behindFighters:true});floor(v,'tracks',from,aim,{dual:true});}
  if(name==='megahorn'||name==='horn-attack')fx(v,'thrust',from,aim,280,{fighter:p,green:name==='megahorn'});
  if(name==='steel-wing')fx(v,'wing',from,aim,340,{fighter:p});
  move(v,p,aim,duration,rush?18:0);await wait(duration);if(!valid())return true;
  if(rush){
   const target=committedTarget||a.target.pos,side=(v.duelBeat||1)%2?1:-1;
   // Pass beside the defender's silhouette, then brake beyond it; no body overlap.
   const pass=field({x:target.x+nx*42-ny*side*58,y:target.y+ny*42+nx*side*58},v);
   if(name==='extreme-speed'){const cross=field({x:target.x-nx*42+ny*side*58,y:target.y-ny*42-nx*side*58},v);floor(v,'x-scorch',target,target);move(v,p,cross,100,-side*14);await wait(100);if(!valid())return true;fx(v,'burst',a.dodge?target:bodyPoint(a.target),a.dodge?target:bodyPoint(a.target),160);}
   const brake={...p.pos};move(v,p,pass,name==='rollout'?240:130,-side*12);floor(v,'tracks',brake,pass);dust(v,pass);await wait(name==='rollout'?240:130);if(!valid())return true;
  }
 }
 p.conferenceRolling=false;p.lastConferenceMove=name;p.lean=0;
 if(a.dodge){fx(v,'landing',aim,aim,240,{behindFighters:true});return true;}
 const hit=bodyPoint(a.target);
 if(['horn-attack','headbutt','megahorn','rock-smash'].includes(name))fx(v,'burst',hit,hit,220,{green:name==='megahorn',shatter:name==='rock-smash'});
 if(name==='metal-claw')fx(v,'claws',hit,hit,250);
 if(name==='fury-attack')fx(v,'jabs',hit,hit,330);
 return true;
}
export async function conferenceRelease(v,a,{wait,valid,audio,hit,anticipate,aim:committedAim}){
 const {actor:p,target,move:m}=a;if(!v.trainerMode||!conferenceRanged(m))return false;
 const origin={...p.pos},aim={...(committedAim||target.pos)},miss=a.dodge||a.mult<=0;
 audio.sfx(m.type,'attack',.7,m);
 if(m.name==='earthquake'||m.name==='magnitude'){
  p.aerialMotion={from:p.aerialLift||0,to:24,start:v.clock,duration:.13,ease:'out'};await wait(130);if(!valid())return true;
  p.aerialMotion={from:24,to:0,start:v.clock,duration:.1,ease:'in'};await wait(100);if(!valid())return true;
  p.aerialLift=0;p.aerialMotion=null;floor(v,'fracture',origin,origin);dust(v,origin,true);shake(v,8);
  if(m.name==='magnitude')floor(v,'faults',origin,aim,{growth:.85});
  fx(v,m.name==='earthquake'?'quake':'fault-rise',origin,aim,1000,{behindFighters:true});sendTerrainWaves(v,origin,audio);
  for(let i=0;i<3;i++){await wait(i?200:270);if(!valid())return true;if(!miss){if(a.damage>=target.hp&&!await anticipate())return true;hit(i,3);if(!target.idleFlight&&!(target.aerialLift>18))floor(v,'fracture',target.pos,target.pos,{small:true});shake(v,5+i);dust(v,target.pos);if(target.hp<=0)break;}}
 }else if(m.name==='rock-slide'){
  fx(v,'rocks',origin,aim,1000,{behindFighters:false});await wait(miss?180:680);if(!valid())return true;
  // Falling rocks land at their committed aim even if the opponent dodges away.
  floor(v,'rock-clutter',aim,aim);dust(v,aim,true);shake(v,6);
 }else if(m.name==='hyper-beam'){
  const fixed={x:aim.x,y:aim.y+duelBody(target).y-target.pos.y-(target.aerialLift||0)-(target.surfLift||0)};
  fx(v,'beam',v.mouth(p,target),fixed,930,{fighter:p,target:!a.dodge?target:null,aim:fixed,violet:p.id%2===0});
  const intercept=!miss&&target.options?.some(x=>x.name==='steel-wing')&&(v.duelBeat%3===0);
  if(intercept){audio.sfx('steel','impact',.65);target.action='Attack';referenceImpact(v,{...a,crit:true,blocked:false},0);fx(v,'wing',target.pos,p.pos,300,{fighter:target});referenceReadout(v,target,'CLASH!','#ffe0a1',-25);fx(v,'burst',bodyPoint(target),bodyPoint(target),240);move(v,p,{x:p.pos.x+(p.pos.x-target.pos.x)*.1,y:p.pos.y+(p.pos.y-target.pos.y)*.1},150);shake(v,9);}
  for(let i=0;i<5;i++){
   await wait(i?130:160);if(!valid())return true;
   const from=v.mouth(p,target),to=a.dodge?aim:bodyPoint(target);floor(v,'trench',from,to);strikeTerrain(v,{point:to,strength:.8,radius:11,trace:{from,to},type:'fire',audio});
   if(!miss){if(splitHitDamage(a.damage,5)[i]>=target.hp&&!await anticipate())return true;hit(i,5);const dx=target.pos.x-p.pos.x,dy=target.pos.y-p.pos.y,d=Math.max(1,Math.hypot(dx,dy));move(v,target,{x:target.pos.x+dx/d*10,y:target.pos.y+dy/d*10},125);shake(v,4);if(target.hp<=0)break;}
  }
  p.conferenceRecharge=false;
 }else if(m.name==='flamethrower'){
  fx(v,'flame',v.mouth(p,target),a.dodge?aim:bodyPoint(target),680,{fighter:p,target:!a.dodge?target:null});await wait(a.dodge?180:500);if(!valid())return true;
  fx(v,'embers',aim,aim,1200,{behindFighters:true});
 }else if(m.name==='fire-spin'){
  fx(v,'fire-orb',v.mouth(p,target),aim,400);await wait(a.dodge?180:350);if(!valid())return true;
 }
 return true;
}
export function conferenceImpact(v,a,rng=()=>.5){
 if(!v.trainerMode||a.dodge||a.mult<=0||!CONFERENCE_MOVES.has(a.move.name))return;
 const {actor:p,target,move:m}=a,hit=bodyPoint(target);
 if(m.category==='physical'&&m.power>=100&&!target.idleFlight&&(target.aerialLift||0)<18)floor(v,'fracture',target.pos,target.pos,{small:true});
 if(m.name==='close-combat')fx(v,'brawl',hit,hit,430);
 if(m.name==='ice-punch'){fx(v,'ice-hit',hit,hit,220);fx(v,'ice-spires',target.pos,target.pos,1750,{behindFighters:true});}
 if(m.name==='fire-spin'&&target.hp>0){
  v.effects=v.effects.filter(e=>!(e.kind==='conference-fire-vortex'&&e.fighter===target));target.conferenceTrap={source:p,turns:4,createdAt:v.duelBeat};fx(v,'fire-vortex',target.pos,target.pos,600000,{fighter:target});referenceReadout(v,target,title(target.name).toUpperCase()+' IS TRAPPED IN THE FIRE!','#ffb763',-38);
 }
 if(v.animeOptions?.depth){
  const change=(who,index,n,text)=>{who.stages??=[0,0,0,0,0,0];const before=who.stages[index];who.stages[index]=clamp(before+n,-6,6);if(before!==who.stages[index])referenceReadout(v,who,text,'#ffe2a8',-40);};
  if(m.name==='close-combat'){change(p,2,-1,'DEFENSE FELL!');change(p,4,-1,'SP. DEFENSE FELL!');}
  if(m.name==='rock-smash'&&target.hp>0&&rng()<.5)change(target,2,-1,title(target.name).toUpperCase()+"'S DEFENSE FELL!");
  if(m.name==='steel-wing'&&rng()<.1)change(p,2,1,title(p.name).toUpperCase()+"'S DEFENSE ROSE!");
  if(m.name==='headbutt'&&target.hp>0&&rng()<.3){target.conferenceFlinch=true;referenceReadout(v,target,'FLINCHED!','#fff1c9',-25);}
 }
}
export async function conferenceRest(v,p,{wait,valid,audio}){
 p.conferenceRecharge=false;
 if(!p.conferenceFlinch)return false;
 p.motion=null;p.action=null;p.charge=false;v.duelBeat=(v.duelBeat||0)+1;
 referenceReadout(v,p,'FLINCHED!','#ffe0a0',-28);audio.sfx('normal','charge',.22);
 await wait(260);if(valid())p.conferenceFlinch=false;return true;
}
export function tickConferenceTraps(v,ctx){
 if(!v.trainerMode)return;
 for(const p of v.fighters){const trap=p.conferenceTrap;if(!trap)continue;
  if(p.hp<=0||p.reserve||p.benched){p.conferenceTrap=null;continue;}
  if(trap.createdAt===v.duelBeat)continue;
  const damage=Math.min(p.hp,Math.max(1,Math.floor(p.max/32)));p.hp-=damage;v.updateHP(p);v.damage(p,'FIRE SPIN −'+damage);ctx.onDamage?.(damage,trap.source,p);ctx.audio.sfx('fire','impact',.25);trap.turns--;
  if(p.hp<=0){p.faintAt=v.clock;v.onReplayImpact?.();}
  if(trap.turns<=0||p.hp<=0){p.conferenceTrap=null;if(p.hp>0)referenceReadout(v,p,title(p.name).toUpperCase()+' BROKE FREE!','#ffcf8c',-34);}
 }
}
function stroke(c,points,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();}
function boulder(c,x,y,r,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.fillStyle='#80705b';c.strokeStyle='#423d33';c.lineWidth=1.4;c.beginPath();for(let i=0;i<7;i++){const a=i*TAU/7,rr=r*(i%2?.86:1);i?c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr*.85):c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr*.85);}c.closePath();c.fill();c.stroke();c.fillStyle='#b9a98b';c.beginPath();c.moveTo(-r*.8,-r*.2);c.lineTo(-r*.1,-r*.8);c.lineTo(r*.65,-r*.3);c.lineTo(0,r*.1);c.closePath();c.fill();c.restore();}
function burst(c,x,y,r,color='#fff5dc'){c.fillStyle=color;c.beginPath();for(let i=0;i<16;i++){const a=i*TAU/16,rr=r*(i%2?.3:1);i?c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):c.moveTo(x+rr,y);}c.closePath();c.fill();}
export function drawConferenceEffect(c,e,t,v){
 if(!e.kind.startsWith('conference-'))return false;
 const k=e.kind.slice(11),age=t*e.duration,fade=clamp((1-t)*4),seed=e.seed||19,r=i=>{const n=Math.sin(seed+i*93.7)*43758.54;return n-Math.floor(n);},from=e.from,to=e.to;
 if(k==='rock-clutter'&&e.terrainManaged)return true;
 if(k==='recharge'||e.screen||k==='fire-vortex'&&!e.fighter?.conferenceTrap)return true;
 c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=e.conferenceScar?.8:fade;
 if(e.conferenceScar){c.beginPath();c.rect(22,270,496,535);c.clip();}
 if(k==='fracture'){
  const radius=e.small?14:24;c.strokeStyle='#493e32';c.lineWidth=1.4;
  for(let i=0;i<9;i++){const a=i*TAU/9,rr=radius*(.75+r(i)*.4);stroke(c,[{x:from.x,y:from.y+15},{x:from.x+Math.cos(a)*rr*.5,y:from.y+15+Math.sin(a)*rr*.3},{x:from.x+Math.cos(a+.13)*rr,y:from.y+15+Math.sin(a+.13)*rr*.58}],'#4c4135',1.2);}
 }else if(k==='quake'){
  for(let ring=0;ring<3;ring++){const q=clamp((age-ring*.18)/.63);if(q<=0||q>=1)continue;const radius=q*235;c.globalAlpha=(1-q)*.9;
   for(let i=0;i<24;i++){const a=i*TAU/24,x=from.x+Math.cos(a)*radius,y=from.y+18+Math.sin(a)*radius*.7;boulder(c,x,y-Math.sin(q*Math.PI)*10,4+(i%3)*2,a);c.fillStyle='#c9b28a';c.beginPath();c.ellipse(x,y+6,6+q*8,3+q*5,0,0,TAU);c.fill();}}
 }else if(k==='faults'||k==='fault-rise'){
  const growth=k==='faults'?clamp(age/.85):clamp(age/.7),a0=Math.atan2(to.y-from.y,to.x-from.x);
  for(let branch=0;branch<4;branch++){const pts=[];const a=a0+(branch-1.5)*.72;for(let i=0;i<=22*growth;i++){const d=i*9,x=from.x+Math.cos(a)*d+Math.sin(i*.7+branch)*i*.8,y=from.y+16+Math.sin(a)*d+Math.cos(i*.8+branch)*i*.6;pts.push({x,y});if(i%2&&k==='fault-rise')boulder(c,x,y,6+i%3*.8,i);}
   if(pts.length){stroke(c,pts,'#39372f',7);stroke(c,pts,'#6a5b48',3);if(k==='faults')for(let i=2;i<pts.length;i+=3)boulder(c,pts[i].x,pts[i].y,3.5+r(i)*2,i);for(let i=5;i<pts.length;i+=5)stroke(c,[pts[i],{x:pts[i].x+Math.cos(a+.9)*22,y:pts[i].y+Math.sin(a+.9)*22}],'#3e392f',2);}}
 }else if(k==='rocks'||k==='rock-clutter'){
  for(let i=0;i<6;i++){const q=k==='rock-clutter'?1:clamp((age-i*.065)/.36),x=to.x+[-39,31,-11,42,-28,8][i],floorY=to.y+[0,7,27,31,43,-12][i],radius=11+i%3*3;
   c.globalAlpha=(k==='rocks'?fade:1)*.24;c.fillStyle='#1d201d';c.beginPath();c.ellipse(x,floorY+11,radius*(.4+q*.6),radius*.33,0,0,TAU);c.fill();c.globalAlpha=k==='rocks'?fade:.86;drawTerrainRock(c,v,x,floorY+10-(1-q*q)*(220+i%2*40),radius,i%4,v.terrainState?.rocks?.[0]?.material||'earth',i*.2*(1-q));}
 }else if(['tracks','trench','x-scorch'].includes(k)){
  if(k==='x-scorch'){for(const sign of [-1,1])stroke(c,[{x:to.x-45,y:to.y+sign*36},{x:to.x+45,y:to.y-sign*36}],'#3b352e',5);}
  else{const dx=to.x-from.x,dy=to.y-from.y,d=Math.max(1,Math.hypot(dx,dy));for(const sign of e.dual?[-1,1]:[0]){const pts=Array.from({length:16},(_,i)=>({x:from.x+dx*i/15-dy/d*sign*5+(r(i)-.5)*3,y:from.y+dy*i/15+dx/d*sign*5+18+(r(i+30)-.5)*3}));stroke(c,pts,k==='trench'?'#332f2c':'#514838',k==='trench'?8:2);if(k==='trench')stroke(c,pts,'#584637',2);}}
 }else if(['dust','charge-smoke','brawl','embers'].includes(k)){
  const moving=k==='charge-smoke',x=moving?from.x+(to.x-from.x)*t:to.x,y=moving?from.y+(to.y-from.y)*t:to.y;
  for(let i=0;i<(k==='brawl'?14:10);i++){const a=i*2.4,d=8+t*(e.heavy?42:28),px=x+Math.cos(a)*d,py=y+15+Math.sin(a)*d*.4-t*9;c.globalAlpha=fade*(k==='embers'?.7:.27);c.fillStyle=k==='embers'?(i%2?'#eeab4e':'#ed6b36'):moving?'#4a453e':'#ceb58c';c.beginPath();c.ellipse(px,py,k==='embers'?1.5:5+t*6,k==='embers'?2:3+t*4,0,0,TAU);c.fill();}
  if(k==='brawl')for(let i=0;i<5;i++){const a=i*1.3+age*6;c.strokeStyle='#fff3dc';c.globalAlpha=fade*.8;c.lineWidth=2;c.beginPath();c.arc(x,y,16+i*3,a,a+.7);c.stroke();}
 }else if(k==='charge'||k==='beam'||k==='flame'){
  const p=e.fighter,target=e.target,start=p?v.mouth(p,target||{pos:e.to}):from,end=target?bodyPoint(target):e.aim||to,dx=end.x-start.x,dy=end.y-start.y,d=Math.max(1,Math.hypot(dx,dy)),angle=Math.atan2(dy,dx),violet=e.violet;
  c.translate(start.x,start.y);c.rotate(angle);
  if(k==='charge'){const rr=4+Math.sin(t*Math.PI/2)*14;c.fillStyle=violet?'#d4a1ed':'#ffce66';c.shadowColor=c.fillStyle;c.shadowBlur=12;c.beginPath();c.arc(0,0,rr,0,TAU);c.fill();c.shadowBlur=0;for(let i=0;i<10;i++){const a=i*TAU/10+age;c.strokeStyle=violet?'#e8beff':'#ffe297';c.lineWidth=1.3;c.beginPath();c.moveTo(Math.cos(a)*(rr+4),Math.sin(a)*(rr+4));c.lineTo(Math.cos(a)*(rr+14),Math.sin(a)*(rr+14));c.stroke();}}
  else if(k==='beam'){
   const growth=clamp(age/.13),width=(12+Math.sin(age*45)*1.5)*clamp((1-t)*8);c.shadowColor=violet?'#e997fa':'#ffb13f';c.shadowBlur=12;
   for(const [w,color] of [[width+7,violet?'#bc66d3':'#eea443'],[width+2,violet?'#f0b1ff':'#ffdf8a'],[width*.65,'#fff9e3']]){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(0,0);for(let i=1;i<=30;i++)c.lineTo(d*growth*i/30,Math.sin(i*1.7-age*32)*1.4);c.stroke();}c.shadowBlur=0;c.strokeStyle='#fff5ce';c.lineWidth=2;c.beginPath();c.ellipse(2,0,8,22+Math.sin(age*22)*3,0,0,TAU);c.stroke();
  }else{
   for(const [scale,color] of [[1,'#dc6232'],[.7,'#f19a39'],[.35,'#ffe49b']]){c.fillStyle=color;c.beginPath();c.moveTo(0,0);for(let i=1;i<=25;i++){const q=i/25;c.lineTo(d*q,(-4-q*18+Math.sin(q*23-age*34)*4)*scale);}for(let i=25;i>=1;i--){const q=i/25;c.lineTo(d*q,(4+q*18+Math.cos(q*25-age*30)*4)*scale);}c.closePath();c.fill();}}
 }else if(k==='fire-vortex'){
  const p=e.fighter;if(p.reserve||p.benched||p.hp<=0){c.restore();return true;}const b=bodyPoint(p);for(let i=0;i<16;i++){const a=i*TAU/16+age*3,x=b.x+Math.cos(a)*30,y=b.y+duelBody(p).h/2+Math.sin(a)*13,h=55+Math.sin(age*13+i)*12;c.globalAlpha=Math.sin(a)>0?.8:.35;stroke(c,[{x,y},{x:x+Math.sin(age*8+i)*5,y:y-h*.55},{x:x-3,y:y-h}],i%2?'#f5bd4d':'#e86a32',4);}
 }else if(k==='ice-hit'){burst(c,to.x,to.y,11,'#edffff');for(let i=0;i<9;i++){const a=i*TAU/9,d=7+t*23;stroke(c,[{x:to.x+Math.cos(a)*d*.5,y:to.y+Math.sin(a)*d*.5},{x:to.x+Math.cos(a)*d,y:to.y+Math.sin(a)*d}],'#a9e6ef',2);}
 }else if(k==='fire-orb'){
  for(let i=5;i>=0;i--){const q=clamp(t*1.2-i*.045),x=from.x+(to.x-from.x)*q+Math.sin(q*Math.PI)*27,y=from.y+(to.y-from.y)*q-Math.sin(q*Math.PI)*13;c.globalAlpha=fade*(1-i/7)*.85;c.fillStyle=i%2?'#e97935':'#ffd778';c.beginPath();c.arc(x,y,Math.max(2,8-i),0,TAU);c.fill();}
 }else if(k==='ice-spires'){
  const growth=clamp(age/.16),shatter=clamp((age-1.1)/.6);for(let i=0;i<6;i++){const x=to.x+(i-2.5)*8+(i%2)*3,y=to.y+18+Math.sin(i*2)*5,h=(17+i%3*10)*growth*(1-shatter),w=7;c.globalAlpha=fade*.88;c.fillStyle=i%2?'#8dcbdc':'#c4e9ed';c.beginPath();c.moveTo(x-w,y);c.lineTo(x-w*.5-shatter*8,y-h);c.lineTo(x+2,y-h-7);c.lineTo(x+w,y);c.closePath();c.fill();stroke(c,[{x,y},{x:x+2,y:y-h-5}],'#efffff',1);if(shatter>0){c.fillStyle='#c2e9ed';c.fillRect(x+Math.sin(i*2)*shatter*24,y-shatter*18,2,3);}}
 }else if(k==='afterimages'){
  const p=e.fighter,snapshot=e.snapshot;
  if(snapshot&&p.hp>0&&(p.hitUntil||0)<=v.clock&&!p.entranceHidden){
   const b=duelBody(p),s=trainerVisualScale(p),gap=Math.max(20,Math.max(b.w,b.h)*.8),placed=[],dx=to.x-from.x,dy=to.y-from.y;
   for(let i=0;i<5;i++){
    const q=clamp(t*1.6-i*.13);if(q<=0)continue;
    const x=from.x+dx*q+Math.sin(q*Math.PI)*(e.curve||0),y=from.y+dy*q;
    if(Math.hypot(x-p.pos.x,y-p.pos.y)<gap||(x-p.pos.x)*dx+(y-p.pos.y)*dy>0||placed.some(at=>Math.hypot(at.x-x,at.y-y)<gap))continue;
    placed.push({x,y});c.globalAlpha=Math.max(.04,.2-i*.035)*fade;c.drawImage(snapshot.native||snapshot,x-96*s,y-112*s,192*s,224*s);stroke(c,[{x:x-9,y:y+3},{x:x-20,y:y+9}],'#eef4e7',1);
   }
  }
 }else if(k==='roll'){
  const p=e.fighter;if(p.conferenceRolling){const b=bodyPoint(p);boulder(c,b.x,b.y,18,age*20);}}
 else if(['burst','landing','thrust','wing','claws','jabs'].includes(k)){
  const p=e.fighter,b=p?bodyPoint(p):to;
  if(k==='burst') {burst(c,to.x,to.y,(e.shatter?27:21)*(1-t*.4),e.green?'#eff9ba':'#fff5dc');if(e.shatter)for(let i=0;i<8;i++)boulder(c,to.x+Math.cos(i*2.4)*t*40,to.y+Math.sin(i*2.4)*t*30,3,i);}
  else if(k==='landing'){c.strokeStyle='#d9c8a7';c.lineWidth=2;c.beginPath();c.ellipse(to.x,to.y+16,12+t*29,4+t*11,0,0,TAU);c.stroke();}
  else if(k==='thrust'){const angle=Math.atan2(to.y-from.y,to.x-from.x);c.translate(b.x,b.y);c.rotate(angle);c.strokeStyle=e.green?'#e8f7ac':'#fff3e0';c.lineWidth=3;for(let i=-1;i<=1;i++)stroke(c,[{x:-12,y:i*5},{x:16,y:i*2}],c.strokeStyle,2);}
  else if(k==='wing'||k==='claws'){for(let i=0;i<(k==='claws'?2:1);i++){c.strokeStyle=i?'#c4d2d5':'#fff9e8';c.lineWidth=i?3:5;c.beginPath();c.ellipse(b.x,b.y,24+i*7,11+i*4,-.7,.3+t,2.8+t);c.stroke();}}
  else for(let i=0;i<4;i++)burst(c,to.x+(i%2?9:-9),to.y+(i-1.5)*7,8*(1-t*.4));
 }else if(k==='callout'){
  const b=e.fighter?bodyPoint(e.fighter):from,text=e.text,x=e.screen?270:b.x,y=e.screen?180:b.y-42;c.textAlign='center';c.font=(e.screen?'italic 900 27px':'800 13px')+' Inter,sans-serif';c.strokeStyle='#302a25';c.lineWidth=4;c.strokeText(text,x,y,460);c.fillStyle='#ffe393';c.fillText(text,x,y,460);
 }
 c.restore();return true;
}
export function drawConferenceCallouts(c,v){
 if(!v.trainerMode)return;
 for(const e of v.effects.filter(e=>e.screen&&e.kind==='conference-callout')){const age=v.clock-e.start;if(age<0||age>=e.duration)continue;c.save();c.globalAlpha=clamp((e.duration-age)*4);c.textAlign='center';c.font='italic 900 27px Inter,sans-serif';c.strokeStyle='#302a25';c.lineWidth=5;c.strokeText(e.text,270,179,460);c.fillStyle='#ffe393';c.fillText(e.text,270,179,460);c.restore();}
}
