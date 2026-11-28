import {arenaSurface} from './arena-materials.js?v=116';
import {duelBody} from './duel-clearance.js?v=116';
import {colors} from './engine.js?v=116';
import {isContactMove} from './combat-feel.js?v=116';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
const noise=n=>{const v=Math.sin(n*91.71+17.3)*43758.5453;return v-Math.floor(v);};
function body(p){const b=duelBody(p);return{x:b.x,y:b.y-(p.aerialLift||0)-(p.surfLift||0),size:clamp(Math.max(b.w,b.h)*.5,14,34)};}
export function queueAttackPresence(view,a,phase,duration=250){
 if(!view.trainerMode||view.cinematic===false||!a.actor?.el||!a.target?.el||!(a.move.power>0))return false;
 if(phase==='hit'&&(a.dodge||a.mult<=0||a.damage<=0))return false;
 const p=phase==='hit'?a.target:a.actor,now=view.clock;
 if(phase==='hit'&&now-(p.lastBodyImpact??-99)<.11)return false;
 if(phase==='hit')p.lastBodyImpact=now;
 const from=body(a.actor),to=body(a.target),contact=isContactMove(a.move),type=a.move.type;
 view.addFx('attack-presence',from,to,colors[type]||'#d8dce4',phase==='hit'?320:phase==='release'?200:duration,{phase,actor:a.actor,target:a.target,point:phase==='hit'?to:from,angle:Math.atan2(to.y-from.y,to.x-from.x),type,moveName:a.move.name,contact,seed:(view.duelBeat||0)*71+p.id,weight:clamp(a.move.power/130+(a.crit?.2:0),.35,1),slash:/slash|claw|blade|cut|wing|tail/.test(a.move.name),beam:a.move.fx==='beam'||a.move.name==='flamethrower'});
 if(phase==='hit'){
  const foot={x:to.x,y:liveFloor(p,to)};
  const material=arenaSurface(view.arena,foot.x,foot.y);
  view.addFx('attack-floor-light',foot,foot,colors[type]||'#d8dce4',260,{
   behindFighters:true,material,size:to.size,seed:now,contact
  });
  p.hitUntil=Math.max(p.hitUntil||0,now+.14);
  // The stream keeps flowing; discrete blows get one short contact hold.
  if(a.move.fx!=='beam'&&a.move.name!=='hurricane')view.hitStop=Math.max(view.hitStop||0,.022+Math.min(.028,a.move.power/5000));
  const angle=Math.atan2(to.y-from.y,to.x-from.x),kick=contact?3:1.6;
  view.attackKick={start:view.presentationTime||0,x:-Math.cos(angle)*kick,y:-Math.sin(angle)*kick};
  if(contact)view.terrainAudio?.synth?.('contact_snap',.28);
 }
 return true;
}
export function attackCameraKick(view){
 const s=view.attackKick,age=(view.presentationTime||0)-(s?.start||0);
 if(!s||view.cinematic===false||age<0||age>.14)return{x:0,y:0};
 const decay=(1-age/.14)**2;
 return{x:s.x*decay,y:s.y*decay};
}
function stroke(c,points,color,width,alpha=1){c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function flame(c,x,y,r,angle,color,alpha){c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();c.moveTo(-r*.3,0);c.bezierCurveTo(-r*.8,-r*.5,-r*.25,-r*1.1,0,-r*1.7);c.bezierCurveTo(r*.2,-r*.5,r*.9,-r*.4,r*.3,0);c.closePath();c.fill();c.restore();}
function slash(c,r,t,color,alpha){
 c.save();c.rotate(-.65+t*.35);for(let i=0;i<3;i++){c.globalAlpha=alpha*(1-i*.13);c.lineWidth=i===1?3.6:2.2;c.strokeStyle=i===1?'#fff9e7':color;c.beginPath();c.ellipse((i-1)*6,0,r*.45,r*(.7+i*.08),-.3,-2.4+t*.5,1.0+t*.3);c.stroke();}c.restore();
}
function liveFloor(fighter,point){
 return point.y+(fighter.aerialLift||0)+(fighter.surfLift||0)+point.size*.75;
}
function drawFloorLight(c,e,t){
 const {x,y}=e.from,radius=e.size*(1.4+t*.65),fade=(1-t)**2;
 c.save();c.translate(x,y);c.scale(1,.42);
 const light=c.createRadialGradient(0,0,0,0,0,radius);
 light.addColorStop(0,e.color);light.addColorStop(1,e.color+'00');
 c.globalAlpha=fade*(e.contact?.18:.34);c.fillStyle=light;
 c.fillRect(-radius,-radius,radius*2,radius*2);c.restore();
 if(!e.contact)return;
 const wet=e.material==='water'||e.material==='wet';
 const grit=wet?'#a7ccdb':e.material==='snow'?'#d9eaf0':e.material==='stone'?'#a1a4a7':'#bda37e';
 c.save();c.globalAlpha=(1-t)*.56;c.fillStyle=grit;
 for(let i=0;i<8;i++){
  const angle=i*2.399+e.seed,distance=(5+t*radius)*(.5+noise(i+e.seed)*.5);
  const rise=Math.sin(t*Math.PI)*(wet?8:4);
  c.fillRect(x+Math.cos(angle)*distance,y+Math.sin(angle)*distance*.35-rise,wet?1:2,2);
 }
 c.restore();
}
export function drawAttackPresence(c,e,t,view){
 if(e.kind==='attack-floor-light'){
  if(t>=0&&t<1&&view.cinematic!==false)drawFloorLight(c,e,t);
  return true;
 }
 if(e.kind!=='attack-presence')return false;if(t<0||t>=1||view.cinematic===false)return true;
 const age=t*e.duration,hit=e.phase==='hit',p=hit?e.target:e.actor;
 if(!p?.el||p.reserve||p.benched||p.retiredAt!==undefined||p.ashRetreatRunning)return true;
 const live=body(p),point=hit?{x:e.point.x+(live.x-e.point.x)*clamp(1-age/.1),y:e.point.y+(live.y-e.point.y)*clamp(1-age/.1)}:live;
 const r=e.point.size*(.9+e.weight*.35),fade=(1-t)**1.2,color=e.color,seed=e.seed;
 c.save();c.translate(point.x,point.y);c.lineCap='round';c.lineJoin='round';
 if(e.phase==='windup'){
  const gather=clamp(t*2),envelope=Math.sin(t*Math.PI)*.65;
  if(e.contact){c.rotate(e.angle);for(let i=0;i<3;i++){const y=(i-1)*r*.38;stroke(c,[[-r-13-gather*8,y],[-r*.4,y*.7]],'#fff4db',1.3,envelope);}}
  else for(let i=0;i<5;i++){const a=i*2.4+seed,d=r*(1.6-gather*.85);stroke(c,[[Math.cos(a)*d,Math.sin(a)*d],[Math.cos(a)*(d-4),Math.sin(a)*(d-4)]],color,1.8,envelope);}
 }else if(e.phase==='release'){
  c.rotate(e.angle);const travel=t*(e.contact?20:13),alpha=fade*.75;
  if(e.contact&&e.slash)slash(c,r*.85,t,color,alpha);
  else for(let i=0;i<4;i++){const y=(i-1.5)*r*.3;stroke(c,[[-r*.6+travel,y],[r*.45+travel,y*.45]],i%2?color:'#fff7dc',i===1?2.4:1.3,alpha);}
 }else{
  // A brief white-hot contact core gives way to the move's own material.
  c.rotate(e.angle);const flash=clamp(1-age/.12);
  const glow=c.createRadialGradient(0,0,1,0,0,r*1.8);glow.addColorStop(0,'#fff4d6');glow.addColorStop(.3,color);glow.addColorStop(1,color+'00');c.globalAlpha=fade*.27;c.fillStyle=glow;c.fillRect(-r*1.8,-r*1.8,r*3.6,r*3.6);
  if(flash>0){c.globalAlpha=flash*.95;c.fillStyle='#fffbed';c.beginPath();for(let i=0;i<16;i++){const a=i*TAU/16,d=(i%2?r*.28:r*(1.05+noise(seed+i)*.4));i?c.lineTo(Math.cos(a)*d,Math.sin(a)*d):c.moveTo(d,0);}c.closePath();c.fill();}
  if(e.contact&&e.slash)slash(c,r*1.15,t,color,fade);
  else if(e.type==='fire'){
   c.rotate(-e.angle);for(let i=0;i<7;i++){const a=i*2.4+seed,d=6+t*(r*.6+noise(seed+i)*14);flame(c,Math.cos(a)*d,Math.sin(a)*d*.55-t*14,(8+noise(seed+i+9)*7)*(1-t*.55),Math.sin(a)*.8,i%2?'#ff9d35':'#ffe08a',fade*.95);}
  }else if(e.type==='electric'){
   for(let i=0;i<5;i++){const a=i*TAU/5+Math.floor(age*23)*.4,d=r*(.6+t*.8);const points=[[Math.cos(a)*8,Math.sin(a)*8],[Math.cos(a+.25)*d*.65,Math.sin(a+.25)*d*.65],[Math.cos(a-.12)*d,Math.sin(a-.12)*d]];stroke(c,points,'#ffe246',3.5,fade*.85);stroke(c,points,'#fffbea',1.3,fade);}
  }else if(e.type==='water'||e.type==='ice'){
   for(let i=0;i<11;i++){const a=(noise(seed+i)-.5)*4.8,d=7+t*(r+18),x=Math.cos(a)*d,y=Math.sin(a)*d-t*8;c.globalAlpha=fade*.95;
    if(e.type==='ice'){c.fillStyle=i%2?'#a8e2f6':'#edfaff';c.beginPath();c.moveTo(x-4,y+4);c.lineTo(x+1,y-12);c.lineTo(x+5,y+1);c.closePath();c.fill();}
    else stroke(c,[[x-Math.cos(a)*9,y-Math.sin(a)*9],[x,y]],i%3?'#b7f4ff':'#ffffff',i%2?3.5:2,fade*.95);
   }
  }else if(e.type==='grass'||e.type==='bug'){
   for(let i=0;i<7;i++){const a=i*2.4+seed,d=8+t*(r+8);c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d-t*5);c.rotate(a+t*4);c.globalAlpha=fade*.85;c.fillStyle=i%2?'#a8e579':'#e6f6af';c.beginPath();c.ellipse(0,0,5,1.7,0,0,TAU);c.fill();c.restore();}
  }else if(['psychic','ghost','dark','poison','fairy','dragon'].includes(e.type)){
   for(let i=0;i<6;i++){const a=i*TAU/6+t*1.4,d=r*(.5+t*.7);stroke(c,[[Math.cos(a-.3)*d*.7,Math.sin(a-.3)*d*.7],[Math.cos(a)*d,Math.sin(a)*d],[Math.cos(a+.2)*d*1.2,Math.sin(a+.2)*d*1.2]],i%2?color:'#eee2ff',i%2?3:1.2,fade*.7);}
  }else{
   // Directional contact streaks read as a punch/ram, rather than a floor explosion.
   for(let i=0;i<7;i++){const a=(noise(seed+i)-.5)*4,d=r*.5+t*(r+12);stroke(c,[[Math.cos(a)*d*.4,Math.sin(a)*d*.4],[Math.cos(a)*d,Math.sin(a)*d]],i%3?color:'#fff7df',i%2?3.2:1.8,fade*.95);}
  }
 }
 c.restore();return true;
}
