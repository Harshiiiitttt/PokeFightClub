import {WORLD_MARGIN} from './world-geometry.js?v=116';
import {DUEL_FIELD,FLOOD_FIELD,duelFieldFor,floodFieldFor,surfaceBoundsFor} from './arena-layout.js?v=116';
const clamp=n=>Math.max(0,Math.min(1,n));
export const isFloodMove=move=>move?.type==='water'&&move.fx==='wave';
export const FLOOD_TRAVEL=1750,FLOOD_DURATION=2400;
export function floodDirection(a,b){return a.y>650&&b.y>650?-1:a.y<440&&b.y<440?1:b.y>=a.y?1:-1;}
export function floodSeed(actor,move,beat){let seed=2166136261;for(const ch of String(actor.uid||actor.id)+move.name+beat)seed=Math.imul(seed^ch.charCodeAt(0),16777619);return seed>>>0;}
function noise(seed,x){const i=Math.floor(x),f=x-i,q=f*f*(3-2*f),sample=n=>{let k=Math.imul((n|0)^(seed|0),1597334677);k^=k>>>13;k=Math.imul(k,2246822519);return(k>>>0)/4294967295*2-1;};return sample(i)*(1-q)+sample(i+1)*q;}
const WAVE_DELAYS=[0,.16,.34,.52];
function layerHead(effect,t,index){const delay=WAVE_DELAYS[index],seed=effect.waveSeed||0,down=effect.flowDirection!=null?effect.flowDirection>0:effect.to.y>=effect.from.y,rate=1.38/(1-delay*.7)*(1+(index?noise(seed+index*31,2)*.055:0)),q=clamp((t-delay)*rate);return down?180+q*830:875-q*805;}
export function floodLayers(effect,t){
 const down=effect.flowDirection!=null?effect.flowDirection>0:effect.to.y>=effect.from.y;
 return WAVE_DELAYS.map((delay,index)=>{const head=layerHead(effect,t,index);return{index,active:t>=delay,head,tail:head+(down?-(index?135:210):(index?135:210)),down,alpha:Math.min(1,Math.max(0,(t-delay)*12),Math.max(0,(1-t)*5))};});
}
export function floodCrestAt(effect,t,x,index=0){
 const head=layerHead(effect,t,index),seed=(effect.waveSeed||0)+index*103;
 return head+noise(seed,x/78+t*.15)*30+noise(seed+731,x/29-t*.17)*10+Math.sin(x*.014-t*3+seed%19)*8+Math.sin(x*.073+t*5+index)*3;
}
export function floodTailAt(effect,t,x,index=0){
 const down=effect.flowDirection!=null?effect.flowDirection>0:effect.to.y>=effect.from.y,depth=(index?135:210)+noise((effect.waveSeed||0)+index*173+41,x/73+t*.12)*16+noise((effect.waveSeed||0)+617,x/31)*5;
 return floodCrestAt(effect,t,x,index)+(down?-depth:depth);
}
export function floodRiderPose(state,p,clock){
 const origin=state.origins.find(r=>r.p===p)?.pos,landing=state.landings.find(r=>r.p===p)?.pos;if(!origin||!landing)return null;
 const age=Math.max(0,clock-state.start),lane=clamp(age/.28),ease=lane*lane*(3-2*lane),change=state.laneChanges?.get(p),cq=change?clamp((clock-change.start)/.22):0,x=change?change.from+(change.to-change.from)*cq:origin.x+(landing.x-origin.x)*ease;
 const t=(clock-state.wave.start)/state.wave.duration,layer=0,crest=floodCrestAt(state.wave,t,x,layer),footOffset=20,wakeGap=p===state.actor?90:0;
 const pushed=Math.max(0,state.direction*(crest-(origin.y+footOffset))-wakeGap),distance=Math.abs(landing.y-origin.y),advance=Math.min(distance,pushed);
 return{x,y:origin.y+state.direction*advance,crest,advance,landed:advance>=distance-.01&&lane>=1};
}
export function redirectFloodMove(view,p,to){
 const FLOOD_FIELD=floodFieldFor(view);
 const state=view.floodCarry;if(!state||view.ending||view.phaseTransition||view.clock>=state.start+state.duration||!state.riders.includes(p)||p.hp<=0)return false;
 const landing=state.landings.find(r=>r.p===p).pos,side=Math.sign(landing.x-(state.landings.reduce((sum,r)=>sum+r.pos.x,0)/state.landings.length));
 const x=side<0?Math.min(to.x,landing.x):side>0?Math.max(to.x,landing.x):to.x;
 state.laneChanges.set(p,{from:p.pos.x,to:Math.max(FLOOD_FIELD.left,Math.min(FLOOD_FIELD.right,x)),start:view.clock});
 p.motion={from:{...p.pos},to:{x,y:state.endY},start:view.clock,duration:state.duration,arc:0,curve:0,easing:'smooth',flood:true};return true;
}
export function floodContactDelay(state){
 if(!state?.riders.includes(state.target))return 650;
 for(let ms=0;ms<=state.duration*1000;ms+=10){if(floodRiderPose(state,state.target,state.start+ms/1000).advance>.5)return ms;}return state.duration*1000;
}
export function updateSurfPresentation(view,p){
 const state=view.floodCarry;
 p.surfLift=0;p.surfLean=0;
 if(!state||state.actor!==p||p.hp<=0||view.ending||view.clock>=state.start+state.duration)return;
 const pose=floodRiderPose(state,p,view.clock);if(!pose)return;
 const origin=state.origins.find(r=>r.p===p).pos,landing=state.landings.find(r=>r.p===p).pos;
 const weight=clamp(pose.advance/30)*clamp((Math.abs(landing.y-origin.y)-pose.advance)/48);
 p.surfLift=(22+Math.sin((view.clock-state.start)*9)*2)*weight;
 p.surfLean=Math.sin((view.clock-state.start)*7)*7*weight;
}
export function updateFloodRider(view,p){
 const state=view.floodCarry;if(!state||!p.motion?.flood)return false;
 const pose=floodRiderPose(state,p,view.clock);if(!pose)return false;
 p.pos.x=pose.x;p.pos.y=pose.y;
 if(p===state.target&&pose.advance>0&&!pose.landed){
  if(!state.splashed){state.splashed=true;state.audio?.sfx('water','impact',.65);if(view.cinematic){view.shake=5;view.shakeDuration=.22;view.shakeRemaining=.22;}view.addFx('flood-stagger',p.pos,p.pos,state.wave.muddy?'#c5a06d':'#bcefff',650,{fighter:p});}
  if(!p.charge&&!['Attack','Shoot','SpAttack'].includes(p.action)&&Math.sin((view.clock-state.start)*20)>.1)p.hitUntil=view.clock+.1;
 }
 if(pose.landed){p.motion=null;if(p===state.target&&!state.boundaryHit){state.boundaryHit=true;state.audio?.cue?.('heavy',.5);if(view.cinematic){view.shake=9;view.shakeDuration=.28;view.shakeRemaining=.28;}}}
 if(view.clock>=state.start+state.duration)view.floodCarry=null;return true;
}
export function carryFloodFighters(view,a,duration=FLOOD_TRAVEL){
 const DUEL_FIELD=duelFieldFor(view),FLOOD_FIELD=floodFieldFor(view);
 if(!view.trainerMode||!isFloodMove(a.move))return false;
 const direction=floodDirection(a.actor.pos,a.target.pos);
 const riders=(a.dodge?[a.actor]:[a.actor,a.target]).filter(p=>p.el&&p.hp>0&&!p.reserve&&!p.benched);
 const endY=direction>0?FLOOD_FIELD.bottom:FLOOD_FIELD.top,gap=100;
 const midpoint=Math.max(DUEL_FIELD.left+gap/2,Math.min(DUEL_FIELD.right-gap/2,(a.actor.pos.x+a.target.pos.x)/2)),actorSide=a.actor.pos.x<=a.target.pos.x?-1:1;
 const origins=riders.map(p=>({p,pos:{...p.pos}}));
 const landings=riders.map(p=>({p,pos:{x:riders.length>1?midpoint+(p===a.actor?actorSide:-actorSide)*gap/2:p.pos.x,y:endY}}));
 const wave=view.effects?.findLast(e=>e.kind==='reference-flood'&&Math.abs(e.start-view.clock)<.1)||{from:{...a.actor.pos},to:{...a.target.pos},start:view.clock,duration:FLOOD_DURATION/1000};
 for(const {p,pos} of landings){view.move(p,pos,duration,0,0,'smooth');p.motion.flood=true;p.floodEdge=true;}
 const distance=Math.max(0,...origins.map(({pos})=>Math.abs(endY-pos.y)));
 view.floodCarry={actor:a.actor,target:a.target,riders,origins,landings,wave,endY,direction,distance,laneChanges:new Map(),start:view.clock,duration:wave.duration};
 return true;
}
export function floodSurfaceOffset(e,t,index){
 if(index!==1||!e.rider?.surfLift)return 0;
 const p=e.rider,blend=clamp(p.surfLift/12);
 return (p.pos.y+20-p.surfLift-floodCrestAt(e,t,p.pos.x,index))*blend;
}
export function floodEdgeFade(y){return clamp((y-186)/32)*clamp((864-y)/32);}
function floodGradient(c,rear,front,muddy){
 const gradient=c.createLinearGradient(0,rear,0,front),positions=[0,.2,.5,.8,1];for(const y of [186,218,832,864]){const q=(y-rear)/(front-rear);if(q>0&&q<1)positions.push(q);}
 const rgb= muddy?[[66,43,28],[91,59,34],[69,45,28]]:[[34,108,148],[48,141,171],[70,164,188]];
 for(const q of positions.sort((a,b)=>a-b)){const u=q<.5?q*2:(q-.5)*2,a=rgb[q<.5?0:1],b=rgb[q<.5?1:2],color=a.map((n,i)=>Math.round(n+(b[i]-n)*u)),opacity=(q<.5?(muddy?.68:.4)*q*2:(muddy?.68:.4)+((muddy?.92:.62)-(muddy?.68:.4))*(q-.5)*2)*floodEdgeFade(rear+(front-rear)*q);gradient.addColorStop(q,'rgba('+color.join(',')+','+opacity+')');}
 return gradient;
}
export function drawLayeredFlood(c,e,t){
 const original=e.rider?surfaceBoundsFor(e.rider):{left:18,right:522,top:186,bottom:864},margin=e.rider?.trainerDuel?WORLD_MARGIN:0,bounds={...original,left:margin?-margin:original.left,right:margin?540+margin:original.right},left=bounds.left,right=bounds.right;c.save();c.beginPath();c.rect(bounds.left,bounds.top,bounds.right-bounds.left,bounds.bottom-bounds.top);c.clip();
 const muddy=e.muddy;
 for(const layer of floodLayers(e,t)){
  if(!layer.active||layer.alpha<=0)continue;
  const {index,alpha,down}=layer,shift=floodSurfaceOffset(e,t,index),edge=x=>floodCrestAt(e,t,x,index)+shift;
  // Curved, fully transparent rear boundaries cannot leave a rectangular blue strip.
  const points=[];for(let x=left;x<=right;x+=6)points.push({x,front:edge(x),back:floodTailAt(e,t,x,index)+shift});
  const rear=down?Math.max(...points.map(p=>p.back))+8:Math.min(...points.map(p=>p.back))-8,front=down?Math.max(...points.map(p=>p.front)):Math.min(...points.map(p=>p.front));
  const gradient=floodGradient(c,rear,front,muddy);
  c.globalAlpha=alpha;c.fillStyle=gradient;c.beginPath();c.moveTo(points[0].x,points[0].back);
  for(const p of points)c.lineTo(p.x,p.front);for(let i=points.length-1;i>=0;i--)c.lineTo(points[i].x,points[i].back);c.closePath();c.fill();
  for(const [offset,width,color] of [[0,9,muddy?'#9d7a4d':'#6fc9de'],[down?-3:3,3,muddy?'#d0b17d':'#e1fbff']]){
   c.strokeStyle=color;c.lineWidth=width;c.globalAlpha=alpha*.86;c.beginPath();for(let x=left;x<=right;x+=6){const y=edge(x)+offset;x===left?c.moveTo(x,y):c.lineTo(x,y);}c.stroke();
  }
  for(let row=1;row<=4;row++){
   c.strokeStyle=muddy?'#ab895b':'#9de4f0';c.lineWidth=1;c.globalAlpha=alpha*.3;c.beginPath();let gap=true;for(let x=left;x<=right;x+=6){const y=edge(x)+(down?-1:1)*(row*21+noise((e.waveSeed||0)+row,x/47)*9)+Math.sin(x*.04+row+t*6)*2;if(noise((e.waveSeed||0)+row*31,x/35+t*.2)<-.15){gap=true;continue;}gap?c.moveTo(x,y):c.lineTo(x,y);gap=false;}c.stroke();
  }
  for(let curl=0;curl<Math.ceil((right-left)/58);curl++){const x=left+16+curl*58+(index%2)*11,y=edge(x)+(down?-1:1)*(14+curl%3*9);c.globalAlpha=alpha*.45;c.strokeStyle=muddy?'#c1a172':'#daf7ff';c.lineWidth=1.4;c.beginPath();c.arc(x,y,4+curl%3*2,t+curl,t+curl+Math.PI*1.25);c.stroke();}
  for(let i=0;i<(muddy?38:23);i++){
   const x=left+4+(i*79+index*43+t*24)%(right-left-8),y=edge(x)+(down?-1:1)*(8+(i*31)%100);
   c.globalAlpha=alpha*(muddy?.56:.38);c.fillStyle=muddy?(i%3?'#422c1d':'#b49562'):'#c3f4fb';c.fillRect(x,y,muddy?3+i%4:2,2+i%2);
  }
 }
 c.restore();return true;
}
