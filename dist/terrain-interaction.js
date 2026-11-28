import {groundBoundsFor} from './arena-layout.js?v=116';
import {craterMaterialFor} from './impact-craters.js?v=116';
import {trainerVisualScale} from './trainer-scale.js?v=116';
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const CROPS=[[6,0,43,32],[4,32,55,30],[65,4,31,25],[65,40,30,23]],tiles=new WeakMap();
const rand=(seed,i)=>{const n=Math.sin(seed*1.17+i*93.7)*43758.54;return n-Math.floor(n);};
export function initTerrain(view){
 view.terrainAudio=null;view.terrainState={rocks:[],waves:[],serial:0};
 if(!view.trainerMode)return;
 const seed=[...(view.arena||'stadium')].reduce((n,ch)=>n*31+ch.charCodeAt(0),7)>>>0;
 for(const [i,p] of [[100,353],[435,400],[92,632],[438,710]].entries())addRock(view,{x:p[0]+Math.round(rand(seed,i)*14-7),y:p[1]+Math.round(rand(seed,i+7)*20-10),radius:11+i%2*3,variant:i,seed:seed+i});
}
function addRock(view,p){const s=view.terrainState;if(!s)return;const rock={id:++s.serial,material:craterMaterialFor(view.arena),hp:2,state:'solid',born:view.clock,...p};s.rocks.push(rock);if(s.rocks.length>48)s.rocks.splice(0,s.rocks.length-48);return rock;}
export function addLandedRocks(view,point){
 if(!view.trainerMode)return;
 if(!view.terrainState)initTerrain(view);const bounds=groundBoundsFor(view);
 return [-39,31,-11,42,-28,8].map((x,i)=>addRock(view,{x:clamp(point.x+x,bounds.left+6,bounds.right-6),y:clamp(point.y+[0,7,27,31,43,-12][i]+10,bounds.top+6,bounds.bottom-7),radius:11+i%3*3,variant:i%4,seed:(view.duelBeat||1)*61+i}));
}
export function terrainObstacles(view){return(view.terrainState?.rocks||[]).filter(r=>r.state!=='rubble');}
function breakRock(view,rock,power,direction={x:0,y:-1}){
 if(rock.state==='rubble')return false;
 rock.hp-=power>=.65?2:1;rock.crackedAt=view.clock;rock.state=rock.hp<=0?'rubble':'cracked';
 if(rock.state==='rubble')rock.brokenAt=view.clock;
 rock.push={x:clamp(direction.x,-1,1),y:clamp(direction.y,-1,1)};
 // This effect owns airborne fragments; the persistent object owns the settled chips.
 view.addFx('terrain-fragments',rock,rock,'#c3ad86',rock.state==='rubble'?820:300,{terrainRock:{...rock},power,behindFighters:false});
 return true;
}
function lineDistance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,q=l?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l,0,1):0;return Math.hypot(p.x-a.x-dx*q,p.y-a.y-dy*q);}
export function strikeTerrain(view,{point,strength=.4,radius,trace,type='normal',audio,fighter}){
 if(!view.trainerMode||!point||fighter?.idleFlight||(fighter?.aerialLift||0)+(fighter?.surfLift||0)>18)return 0;
 const reach=radius??(strength>=.8?48:strength>=.5?34:23);let count=0;
 for(const rock of terrainObstacles(view)){
  if(count>=4)break;
  const distance=trace?lineDistance(rock,trace.from,trace.to):Math.hypot(rock.x-point.x,rock.y-point.y);
  if(distance>reach+rock.radius*.5)continue;
  const dx=rock.x-point.x,dy=rock.y-point.y,d=Math.max(1,Math.hypot(dx,dy));
  if(rock.crackedAt!==undefined&&view.clock-rock.crackedAt<.11)continue;
  if(type==='fire')rock.scorched=true;
  if(breakRock(view,rock,strength,{x:dx/d,y:dy/d}))count++;
 }
 if(count){audio?.sfx?.('rock','impact',Math.min(.43,.22+count*.04));view.onHighlight?.('Arena debris shattered','terrain');}
 return count;
}
export function sendTerrainWaves(view,origin,audio){
 if(!view.trainerMode)return;
 const state=view.terrainState;if(!state)return;
 for(let i=0;i<3;i++)state.waves.push({origin:{...origin},start:view.clock+i*.18,duration:.63,radius:235,touched:new Set(),audio});
}
export function updateTerrain(view){
 const s=view.terrainState;if(!view.trainerMode||!s)return;
 for(const wave of s.waves){const t=(view.clock-wave.start)/wave.duration;if(t<0||t>1)continue;const radius=t*wave.radius;let changed=0;
  for(const rock of terrainObstacles(view)){if(wave.touched.has(rock.id))continue;const distance=Math.hypot(rock.x-wave.origin.x,(rock.y-wave.origin.y-18)/.7);if(radius>=distance){wave.touched.add(rock.id);const d=Math.max(1,distance);if(breakRock(view,rock,.45,{x:(rock.x-wave.origin.x)/d,y:(rock.y-wave.origin.y)/d}))changed++;}}
  if(changed)wave.audio?.sfx?.('rock','impact',.2);
 }
 s.waves=s.waves.filter(w=>view.clock-w.start<w.duration);
 // A knocked-back fighter can physically smash a rock along its skid, without extra HP damage.
 for(const p of view.fighters){const feet={x:p.pos?.x||0,y:(p.pos?.y||0)+28*trainerVisualScale(p)},previous=p._terrainFeet;p._terrainFeet=feet;
  if(!previous||p.reserve||p.benched||p.hp<=0||p.idleFlight||(p.aerialLift||0)+(p.surfLift||0)>18||view.matchIntro||view.ending||view.trainerRecall)continue;
  if(!p.conferenceRolling&&!(p.hitUntil>view.clock&&p.motion))continue;
  if(Math.hypot(feet.x-previous.x,feet.y-previous.y)<.5)continue;
  strikeTerrain(view,{point:feet,strength:.8,radius:9,trace:{from:previous,to:feet},fighter:p,audio:view.terrainAudio});
 }
 s.rocks=s.rocks.filter(r=>r.state!=='rubble'||view.clock-r.brokenAt<14);
}
function tile(view,variant,material){
 const image=view?.images?.['terrain-rocks'];if(!image?.width)return null;
 let cache=tiles.get(image);if(!cache){cache=new Map();tiles.set(image,cache);}const key=variant%4+'-'+material;if(cache.has(key))return cache.get(key);
 const [x,y,w,h]=CROPS[variant%4],canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const c=canvas.getContext('2d');c.drawImage(image,x,y,w,h,0,0,w,h);
 c.globalCompositeOperation='source-atop';c.globalAlpha=.24;c.fillStyle=material==='ice'?'#b8e2e9':material==='sand'?'#bea276':material==='stone'?'#8b929c':'#9b8a6a';c.fillRect(0,0,w,h);cache.set(key,canvas);return canvas;
}
export function drawTerrainRock(c,view,x,y,radius,variant=0,material='earth',angle=0){
 const sprite=tile(view,variant,material);c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle);c.imageSmoothingEnabled=false;
 const width=radius*2,height=radius*(variant%4<2?1.55:1.2);
 if(sprite)c.drawImage(sprite.native||sprite._native||sprite,-width/2,-height,width,height);
 else{c.fillStyle=material==='ice'?'#a0c8d1':'#958670';c.strokeStyle='#504b43';c.lineWidth=1;c.beginPath();c.moveTo(-radius,0);c.lineTo(-radius*.8,-height*.7);c.lineTo(radius*.1,-height);c.lineTo(radius,-height*.35);c.lineTo(radius*.7,0);c.closePath();c.fill();c.stroke();}
 c.restore();
}
export function drawTerrain(c,view){
 if(!view.trainerMode||!view.terrainState)return;
 const bounds=groundBoundsFor(view);c.save();c.beginPath();c.rect(bounds.left,bounds.top,bounds.right-bounds.left,bounds.bottom-bounds.top);c.clip();
 for(const rock of view.terrainState.rocks){const r=i=>rand(rock.seed,i),age=view.clock-(rock.brokenAt??view.clock),fade=rock.state==='rubble'?Math.min(1,(14-age)/3):1;c.globalAlpha=fade;
  if(rock.state==='rubble'){
   for(let i=0;i<8;i++){const a=i*2.4,x=rock.x+Math.cos(a)*(4+r(i)*rock.radius*1.35)+(rock.push?.x||0)*7,y=rock.y+Math.sin(a)*(3+r(i+8)*rock.radius*.55)+(rock.push?.y||0)*4;drawTerrainRock(c,view,x,y,1.5+r(i+16)*2.3,(i+rock.variant)%4,rock.material,i*.7);}
   c.globalAlpha=fade*.28;c.fillStyle=rock.material==='ice'?'#d6e8e9':'#514a3e';c.fillRect(rock.x-7,rock.y-1,14,2);
  }else{
   c.save();c.globalAlpha=.2;c.fillStyle='#151d22';c.beginPath();c.ellipse(rock.x,rock.y+1,rock.radius*.82,rock.radius*.26,0,0,TAU);c.fill();c.restore();
   const jolt=view.cinematic!==false&&rock.crackedAt!==undefined?Math.sin((view.clock-rock.crackedAt)*65)*Math.max(0,1-(view.clock-rock.crackedAt)/.18)*1.5:0;
   const tremor=view.cinematic===false?0:(view.arenaReactions||[]).reduce((sum,e)=>{const a=view.clock-e.start,d=Math.hypot(rock.x-e.x,rock.y-e.y);return sum+(a>=0&&a<.42&&d<170?Math.sin(a*27)*Math.max(0,1-a/.42)*(1-d/170)*e.power*3:0);},0);drawTerrainRock(c,view,rock.x+jolt+tremor,rock.y-Math.abs(tremor)*.25,rock.radius,rock.variant,rock.material);
   if(rock.state==='cracked'){c.strokeStyle='#302e2a';c.lineWidth=1.2;c.beginPath();c.moveTo(rock.x-3,rock.y-rock.radius*1.3);c.lineTo(rock.x+1,rock.y-rock.radius*.85);c.lineTo(rock.x-2,rock.y-rock.radius*.5);c.lineTo(rock.x+3,rock.y-2);c.stroke();}
  }
 }
 c.restore();
}
export function drawTerrainFragments(c,e,t,view){
 if(e.kind!=='terrain-fragments')return false;
 const rock=e.terrainRock,broken=rock.state==='rubble',count=broken?8:3,age=t*e.duration,fade=Math.min(1,(1-t)*5),motion=view.cinematic===false?.2:1;
 c.save();for(let i=0;i<count;i++){const a=i*2.4+rand(rock.seed,i)*.6,travel=(12+rand(rock.seed,i+8)*26)*motion,q=Math.min(1,age/.55),x=rock.x+Math.cos(a)*travel*q+(rock.push?.x||0)*q*8,y=rock.y+Math.sin(a)*travel*.48*q+(rock.push?.y||0)*q*6,z=Math.abs(Math.sin(q*Math.PI*(q<.65?1:2)))*(9+i%3*5)*(1-q)*motion;c.globalAlpha=fade;drawTerrainRock(c,view,x,y-z,broken?2+i%3:1.6,(i+rock.variant)%4,rock.material,q*(i%2?4:-4));}
 for(let i=0;i<5;i++){const a=i*2.4,r=(6+t*20)*motion;c.globalAlpha=fade*(1-t)*.2;c.fillStyle=rock.material==='ice'?'#cce4e7':'#c9b28d';c.beginPath();c.ellipse(rock.x+Math.cos(a)*r,rock.y+Math.sin(a)*r*.35-t*6,4+t*5,2+t*3,0,0,TAU);c.fill();}c.restore();return true;
}
