import {updateAdaptiveAttack} from './adaptive-projectiles.js?v=116';
import {duelBody} from './duel-clearance.js?v=116';
import {trainerVisualScale} from './trainer-scale.js?v=116';
import {spriteExtent} from './sprite-layout.js?v=116';
import {DUEL_FIELD,duelFieldFor} from './arena-layout.js?v=116';
import {stampThunderGroove} from './beam-ground-traces.js?v=116';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
const body=p=>{const b=duelBody(p);return{x:b.x,y:b.y-(p.aerialLift||0)-(p.surfLift||0),w:b.w,h:b.h};};
export function updateDynamicAttacks(view,dt){
 if(!view.trainerMode)return;
 for(const e of view.effects){const age=view.clock-e.start;if(age<0||age>e.duration)continue;
  if(e.kind==='adaptive-projectile'){updateAdaptiveAttack(view,e,dt);}
  else if(e.kind==='cinematic-beam'){
   if(e.trackingTarget){const target=body(e.trackingTarget),q=1-Math.exp(-dt*6);e.aim.x+=(target.x-e.aim.x)*q;e.aim.y+=(target.y-e.aim.y)*q;}
   const prev=e.lastCaster||e.actor.pos,velocity=dt>0?(e.actor.pos.x-prev.x)/dt:0;e.bend=(e.bend||0)+(clamp(velocity*.12,-28,28)-(e.bend||0))*(1-Math.exp(-dt*8));e.lastCaster={...e.actor.pos};
  }else if(e.kind==='dynamic-beam-residue'&&e.type==='ice'){
   for(const n of e.nodes)if(n.crackedAt===undefined&&(Math.hypot(n.x-e.target.pos.x,n.y-(e.target.pos.y+28*trainerVisualScale(e.target)))>11||view.clock-n.born>.48)){n.crackedAt=view.clock;e.audio?.synth?.('el_ice',.1);}
  }else if(e.kind==='dynamic-thunder-crawl'&&!e.grounded&&age>=.26){e.grounded=true;stampThunderGroove(view,{...e.attack,electricEffect:e.electricEffect});}
 }
}
export function queueBeamResidue(view,e,ground){
 if(!e.target||!['ice','fire'].includes(e.profile.type))return;
 if(!e.residue){view.addFx('dynamic-beam-residue',ground.from,ground.to,e.profile.palette[1],2800,{behindFighters:true,type:e.profile.type,target:e.target,nodes:[],audio:e.audio});e.residue=view.effects.at(-1);}
 const r=e.residue,p=e.target,at={x:p.pos.x,y:p.pos.y+28*trainerVisualScale(p)};
 if(r.nodes.every(n=>Math.hypot(n.x-at.x,n.y-at.y)>7)){r.nodes.push({...at,born:view.clock,seed:r.nodes.length*7});r.duration=view.clock-r.start+2.3;}
 if(e.profile.type==='ice'){view.addFx('dynamic-frost-coat',p.pos,p.pos,'#a9e7ef',420,{fighter:p});}
}
export function queueThunderCrawl(view,a){
 if(!view.trainerMode||a.move.name!=='thunderbolt'||a.dodge||a.mult<=0)return false;
 view.addFx('dynamic-thunder-crawl',a.target.pos,a.target.pos,'#ffe58a',660,{fighter:a.target,attack:{move:a.move,actor:a.actor,target:a.target,mult:a.mult,dodge:false,groundImpact:{x:a.target.pos.x,y:a.target.pos.y+28*trainerVisualScale(a.target)},groundSource:{x:a.actor.pos.x,y:a.actor.pos.y+28*trainerVisualScale(a.actor)}},electricEffect:view.effects.findLast(e=>e.kind==='anime-electric'&&e.caster===a.actor&&e.victim===a.target),grounded:false});return true;
}
export function pursuePhysicalCombo(view,a,skid,contact){
 if(!contact||a.dodge||a.mult<=0||a.target.hp<=0||view.floodCarry||a.actor.burrowing||a.actor.flyingHigh)return false;
 const DUEL_FIELD=duelFieldFor(view);const p=a.actor,t=a.target,dx=skid.x-p.pos.x,dy=skid.y-p.pos.y,d=Math.max(1,Math.hypot(dx,dy)),gap=Math.max(56,(spriteExtent(p.id)*trainerVisualScale(p)+spriteExtent(t.id)*trainerVisualScale(t))*.5+10)+9,side=view.duelBeat%2?1:-1,to={x:clamp(skid.x-dx/d*gap,DUEL_FIELD.left,DUEL_FIELD.right),y:clamp(skid.y-dy/d*gap,DUEL_FIELD.top,DUEL_FIELD.bottom)};
 if(Math.hypot(to.x-p.pos.x,to.y-p.pos.y)<5)return false;
 view.addFx('approach-sweep',p.pos,to,'#d7e3eb',170,{fighter:p,easing:'strike',curve:side*11,arc:0,slash:a.move.fx==='slash',behindFighters:true});view.move(p,to,170,0,side*11,'strike');p.direction=Math.round(Math.atan2(t.pos.y-to.y,t.pos.x-to.x)*4/Math.PI+6+8)%8;a.comboPursuit=true;return true;
}
function stroke(c,points,color,width,alpha=1){c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();}
export function drawDynamicAttack(c,e,t,view){
 if(!['dynamic-beam-residue','dynamic-frost-coat','dynamic-thunder-crawl'].includes(e.kind))return false;if(t<0||t>=1)return true;c.save();
 if(e.kind==='dynamic-beam-residue')for(const n of e.nodes){const age=view.clock-n.born,fade=clamp((2.3-age)/.7,0,1);if(age<0||fade<=0)continue;
  if(e.type==='fire'){for(let i=0;i<(view.cinematic?5:2);i++){const q=(age*1.3+i*.17)%1,x=n.x+Math.sin(i*2.7+n.seed)*12,y=n.y-q*12;c.globalAlpha=fade*(1-q)*.65;c.fillStyle=i%2?'#ef8b35':'#ffc77d';c.fillRect(x,y,1.5,2.1);}continue;}
  const broken=n.crackedAt!==undefined,phase=broken?clamp((view.clock-n.crackedAt)/.65,0,1):0;
  for(let i=0;i<4;i++){const x=n.x+(i-1.5)*7+Math.sin(i+n.seed)*2+(broken?Math.sin(i*2.4)*phase*13:0),y=n.y+Math.cos(i*2.4)*3-(broken?Math.sin(phase*Math.PI)*9:0),w=5-i%2;c.globalAlpha=fade*(broken?(1-phase)*.6:.42);c.fillStyle=i%2?'#b1dce7':'#d5f0f3';c.beginPath();c.moveTo(x-w,y);c.lineTo(x-2,y-4);c.lineTo(x+w,y-2);c.lineTo(x+w*.5,y+3);c.lineTo(x-w*.6,y+2);c.closePath();c.fill();if(!broken)stroke(c,[{x:x-w*.6,y:y+1},{x:x-1,y:y-1},{x:x+2,y:y+1}],'#658ea6',.75,.5);}
 }else if(e.kind==='dynamic-frost-coat'){
  const b=body(e.fighter),fade=Math.sin(t*Math.PI);for(let i=0;i<5;i++){const x=b.x+Math.sin(i*2.4)*b.w*.35,y=b.y+Math.cos(i*2.4)*b.h*.3;c.globalAlpha=fade*.64;c.fillStyle='#d4f3f6';c.fillRect(x,y,2,3);}
 }else{
  const b=body(e.fighter),age=view.clock-e.start,ground=e.fighter.pos.y+28*trainerVisualScale(e.fighter),sink=clamp((age-.22)/.3,0,1),fade=clamp((.66-age)/.18,0,1);
  for(let branch=0;branch<(view.cinematic?4:2);branch++){const points=[];for(let j=0;j<7;j++){const q=j/6,x=b.x+Math.sin(q*11+branch*2.3+age*32)*b.w*.3*(1-sink),y=b.y-b.h*.35+q*b.h*.7+(ground-b.y)*sink;points.push({x,y});}stroke(c,points,'#e9aa31',2.5,fade*.65);stroke(c,points,'#fff1b5',1,fade*.9);}
 }
 c.restore();return true;
}

