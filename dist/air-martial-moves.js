import {duelBody} from './duel-clearance.js?v=116';
const TAU=Math.PI*2,clamp=n=>Math.max(0,Math.min(1,n));
export const AIR_MARTIAL_STYLES={
 'air-slash':'air-blade','air-cutter':'air-fan','aeroblast':'pressure-tunnel','hurricane':'hurricane','fly':'high-dive','bounce':'spring','brave-bird':'wing-dive','dragon-ascent':'sky-ascent','aerial-ace':'air-cross','acrobatics':'tumble','drill-peck':'peck','wing-attack':'wing','dual-wingbeat':'wing-pair',
 'close-combat':'combo','mach-punch':'jab','drain-punch':'drain-fist','dynamic-punch':'power-fist','sky-uppercut':'uppercut','force-palm':'palm','double-kick':'kick-pair','high-jump-kick':'jump-kick','low-sweep':'sweep','brick-break':'chop','cross-chop':'cross-chop','superpower':'body-force','aura-sphere':'aura','focus-blast':'focus','vacuum-wave':'vacuum'
};
export const isAirMartial=m=>!!AIR_MARTIAL_STYLES[m.name]&&['flying','fighting'].includes(m.type)&&m.name!=='hurricane';
export function airMotionProfile(move){
 const style=AIR_MARTIAL_STYLES[move.name];return({wing:{height:23,hold:0},'wing-pair':{height:28,hold:20},peck:{height:22,hold:0},'air-cross':{height:30,hold:0},tumble:{height:62,hold:30},'wing-dive':{height:78,hold:65},'sky-ascent':{height:112,hold:100},spring:{height:118,hold:75},'jump-kick':{height:48,hold:25}})[style]||null;
}
function body(p){const b=duelBody(p);return{...b,y:b.y-(p.aerialLift||0)-(p.surfLift||0)};}
function meta(a){return{style:AIR_MARTIAL_STYLES[a.move.name],type:a.move.type,attacker:a.actor,defender:a.target,moveName:a.move.name,miss:!!a.dodge};}
export function queueAirMartialCast(view,a,duration){if(!isAirMartial(a.move))return false;view.addFx('air-martial',a.actor.pos,a.target.pos,'#e5f3ee',duration,{...meta(a),role:'cast'});return true;}
export function queueAirMartialFlight(view,a,from,to,travel){
 if(!isAirMartial(a.move)||a.move.category==='physical')return false;
 const b=body(a.target),locked={x:to.x,y:to.y+b.y-a.target.pos.y};view.addFx('air-martial',from,locked,'#d6edf1',travel+180,{...meta(a),role:'flight',arrival:travel/(travel+180)});return true;
}
export function queueAirMartialContact(view,a,from,to,index=0){
 if(!isAirMartial(a.move)||a.move.category!=='physical')return false;
 const b=body(a.target);view.addFx('air-martial',from,{x:to.x,y:to.y+b.y-a.target.pos.y},'#f5e7ca',190,{...meta(a),role:'contact',index});return true;
}
export function queueAirMartialImpact(view,a){if(!isAirMartial(a.move)||a.dodge||a.mult<=0)return;view.addFx('air-martial',a.actor.pos,a.target.pos,'#f3e7ce',260,{...meta(a),role:'impact'});}
function path(c,pts,color,width=1,alpha=1){c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function crescent(c,x,y,r,color,angle=0,width=2){c.save();c.translate(x,y);c.rotate(angle);c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(0,0,r,-1.1,1.1);c.stroke();c.restore();}
function sphere(c,x,y,r,color,core){c.fillStyle='#233449';c.beginPath();c.arc(x,y,r+1.5,0,TAU);c.fill();c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.fillStyle=core;c.beginPath();c.arc(x-2,y-2,r*.55,0,TAU);c.fill();}
export function drawAirMartial(c,e,t,view){
 if(e.kind!=='air-martial')return false;if(t<0||t>=1)return true;
 const a=e.attacker,b=e.defender;if(!a?.pos||!b?.pos)return true;
 const ab=body(a),bb=e.miss?{...e.to,w:22,h:22}:body(b),source=e.miss&&e.role==='flight'?e.from:view.mouth(a,b),dx=bb.x-source.x,dy=bb.y-source.y,d=Math.max(1,Math.hypot(dx,dy)),nx=dx/d,ny=dy/d,angle=Math.atan2(dy,dx),fade=Math.min(1,(1-t)*4),style=e.style,flying=e.type==='flying';
 c.save();c.lineCap='round';c.lineJoin='round';
 if(e.role==='cast'){
  if(['aura','focus'].includes(style)){
   const r=4+t*(style==='focus'?13:9),color=style==='focus'?'#d79449':'#71bbd6';c.globalAlpha=Math.sin(t*Math.PI)*.8;sphere(c,source.x+nx*5,source.y+ny*5,r,color,'#e6f8ef');
  }else if(flying){for(const side of [-1,1]){c.globalAlpha=Math.sin(t*Math.PI)*.55;crescent(c,ab.x+side*(ab.w*.4+5),ab.y,8+t*6,'#dcece8',side<0?Math.PI:0,1.5);}}
  else{const y=a.pos.y+15;path(c,[[a.pos.x-10,y],[a.pos.x-16,y+3]],'#c7ba9c',1,fade*.4);path(c,[[a.pos.x+10,y],[a.pos.x+16,y+3]],'#c7ba9c',1,fade*.4);}
  c.restore();return true;
 }
 if(e.role==='flight'){
  const q=clamp(t/(e.arrival||.65)),x=source.x+dx*q,y=source.y+dy*q;c.globalAlpha=fade;
  if(style==='aura'||style==='focus'){
   const r=style==='focus'?17:12,color=style==='focus'?'#dd9a51':'#64b6d4';for(let i=3;i>=1;i--){c.globalAlpha=fade*(.35-i*.07);sphere(c,x-nx*i*7,y-ny*i*7,r*(1-i*.19),color,'#c9e4df');}c.globalAlpha=fade;sphere(c,x,y,r,color,'#e5f6e8');c.strokeStyle=style==='focus'?'#ffe4ae':'#cbf7ff';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,r*1.2,r*.4,angle+t*8,0,TAU);c.stroke();
  }else if(style==='vacuum'){
   for(let i=0;i<3;i++){c.globalAlpha=fade*(1-i*.25);crescent(c,x-nx*i*9,y-ny*i*9,10+i*2,'#e8ece5',angle,2-i*.4);}
  }else if(style==='pressure-tunnel'){
   for(let j=0;j<4;j++){const pts=[];for(let i=0;i<=20;i++){const u=i/20*q,off=Math.sin(u*TAU*2-t*22+j*TAU/4)*(6+u*9);pts.push([source.x+dx*u-ny*off,source.y+dy*u+nx*off]);}path(c,pts,j%2?'#e8f3eb':'#9ab9c2',j%2?1.5:2.5,fade*.75);}
   for(let i=0;i<3;i++){const u=((t*1.6+i/3)%1)*q;c.globalAlpha=fade*.45;c.strokeStyle='#d4e8e6';c.lineWidth=1;c.beginPath();c.ellipse(source.x+dx*u,source.y+dy*u,3,8+u*8,angle,0,TAU);c.stroke();}
  }else{
   for(let i=0;i<(style==='air-fan'?3:1);i++){const side=(i-1)*7,px=x-ny*side,py=y+nx*side;c.globalAlpha=fade;crescent(c,px,py,style==='air-fan'?12:23,'#708f96',angle,4);crescent(c,px+nx,py+ny,style==='air-fan'?11:22,'#ecf9ed',angle,2);path(c,[[px-nx*23-ny*3,py-ny*23+nx*3],[px-nx*8,py-ny*8]],'#bbd5d0',1.1,fade*.65);}
  }
  c.restore();return true;
 }
 if(e.role==='impact'){
  const r=8+t*18;for(let i=0;i<(flying?4:5);i++){const at=angle+(i-2)*.55,x=bb.x+Math.cos(at)*(r+5),y=bb.y+Math.sin(at)*(r+5);path(c,[[bb.x+Math.cos(at)*r*.6,bb.y+Math.sin(at)*r*.6],[x,y]],flying?'#d7eeec':'#edd8b2',i%2?1:2,fade*.7);}c.restore();return true;
 }
 // Contact cues stay attached to the attacking body and stop at the defender's visible surface.
 const q=clamp(1-t*1.2),start={x:ab.x+nx*ab.w*.28,y:ab.y+ny*ab.h*.2},end={x:bb.x-nx*bb.w*.3,y:bb.y-ny*bb.h*.3};
 if(style==='sweep')end.y=bb.y+bb.h*.35;
 const x=start.x+(end.x-start.x)*q,y=start.y+(end.y-start.y)*q-(style==='uppercut'?Math.sin(t*Math.PI)*15:0);
 if(flying){
  if(style==='peck'){for(let i=0;i<3;i++){const at=t*14+i*TAU/3;c.globalAlpha=fade*.7;c.strokeStyle='#deefea';c.lineWidth=1.3;c.beginPath();c.ellipse(x,y,5+i*3,3+i,angle+at,0,Math.PI*1.4);c.stroke();}}
  else for(const side of [-1,1]){const bend=side*(14+q*10);path(c,[[start.x-ny*bend,start.y+nx*bend],[x-nx*8-ny*bend*.5,y-ny*8+nx*bend*.5],[end.x,end.y]],'#d7ece8',1.7,fade*.8);}
 }else if(['chop','cross-chop','palm','body-force'].includes(style)){
  for(const side of style==='cross-chop'?[-1,1]:[1])path(c,[[start.x-ny*side*10,start.y+nx*side*10],[x-ny*side*4,y+nx*side*4],[end.x,end.y]],'#fbf0d9',style==='palm'?4:3,fade*.9);
 }else{
  const kick=['kick-pair','jump-kick','sweep'].includes(style)||(style==='combo'&&e.index===2),image=view.images[kick?'foot':'fist'],size=Math.min(23,Math.max(15,ab.w*.42)),offset=(e.index%2?1:-1)*4;
  path(c,[[start.x-ny*offset,start.y+nx*offset],[x,y]],'#f2e6cc',2,fade*.7);
  if(image?.width){c.save();c.translate(x,y);c.rotate(angle+Math.PI/2);c.globalAlpha=fade;c.drawImage(image.native||image,-size/2,-size/2,size,size);c.restore();}
 }
 c.restore();return true;
}
