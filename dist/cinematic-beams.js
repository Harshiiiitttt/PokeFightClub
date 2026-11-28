import {queueBeamResidue} from './dynamic-exchanges.js?v=116';
import {stampBeamGroove} from './beam-ground-traces.js?v=116';
import {BEAM_IDENTITIES,beamWidthAt,drawBeamIdentity} from './beam-identities.js?v=116';
import {duelBody} from './duel-clearance.js?v=116';
import {DUEL_FIELD,duelFieldFor,groundBoundsFor,cameraBoundsFor} from './arena-layout.js?v=116';
import {trainerVisualScale} from './trainer-scale.js?v=116';
import {colors} from './engine.js?v=116';
import {strikeTerrain} from './terrain-interaction.js?v=116';
import {isHurricaneTrapping} from './hurricane-fx.js?v=116';
import {referenceImpact,referenceReadout,splitHitDamage} from './reference-duel.js?v=116';
const BEAM_TIMING={'flame-cone':[1,64],'hydraulic-jet':[.96,48],'solar-lance':[1.12,52],'crystal-stream':[.9,42],'pressure-vortex':[1.04,66],'dragon-helix':[1.02,58],'chrono-rail':[1.22,46],'metal-rail':[.74,36],'plasma-cannon':[1.12,72],'star-cannon':[1.06,62],'void-rift':[1.26,64],'holy-rings':[1.12,48],'hex-stream':[1.08,62],'steam-jet':[.94,42],'cryogenic':[.86,38],'aurora-ribbon':[1.02,48],'psychic-rings':[.94,42],'signal-twin':[.84,46],'gem-prism':[.82,38],'dragon-breath':[.84,52],'mirror-laser':[.68,34],'tri-lanes':[1.04,52]};
const TAU=Math.PI*2,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export const isCinematicBeam=m=>m?.fx==='beam'&&m.category!=='physical'&&m.power>0;
const PALETTES={poison:['#9862b8','#d2afe2','#f7f0ff'],ground:['#b28b58','#e4c892','#fff2d1'],fighting:['#ad6c4e','#e4b68d','#fff2dc'],normal:['#c49adf','#f4c9fb','#fff9e8'],fire:['#e86632','#ffc15d','#fff2b6'],water:['#398bb8','#8adce8','#efffff'],ice:['#76b9dc','#b9edf4','#f4ffff'],grass:['#77b84f','#d7e694','#fffacb'],flying:['#8ba9bd','#d1e4e8','#fbffff'],psychic:['#bd82cf','#e7b1dd','#fff0fb'],bug:['#78c5ba','#e1dd98','#fff8dd'],rock:['#b78db3','#ecd4df','#fff9f2'],dragon:['#7f77d0','#c5b6ed','#fff5ff'],steel:['#718eaa','#b9d3e1','#f8ffff'],electric:['#dfb851','#ffec99','#ffffe4'],ghost:['#795caa','#b6a0db','#f5ecff'],dark:['#67517f','#ab90b4','#eee1f3'],fairy:['#d58bba','#f2c3de','#fff4fd']};
export function beamProfile(move,actor={}){
 const style=BEAM_IDENTITIES[move.name]||move.type+'-energy',timing=BEAM_TIMING[style],power=move.power||80,heavy=power>=100,palette=move.name==='hyper-beam'?(actor.id%2===0?PALETTES.normal:['#e6a044','#ffda85','#fff9de']):move.name==='judgment'?['#c9a455','#f7e4ac','#fffdf0']:move.name==='core-enforcer'?PALETTES.grass:move.name==='eternabeam'?['#bc549e','#f09ad6','#fff0fa']:move.name==='roar-of-time'?['#558ab8','#b7d4ed','#f3f7ff']:PALETTES[move.type]||PALETTES.normal;
 return{style,palette,width:clamp(18+(power-60)*.14,19,35),duration:timing?.[0]||(heavy?1.08:.82),strafe:timing?.[1]||(heavy?72:38),heavy,type:move.type,name:move.name,jets:actor.id===9&&move.name==='hydro-pump',flame:move.name==='flamethrower',rainbow:['signal-beam','aurora-beam','tri-attack'].includes(move.name)};
}
function body(p){const b=duelBody(p);return{x:b.x,y:b.y-(p.aerialLift||0)-(p.surfLift||0)};}
export function beamFrame(view,e){
 const from=view.mouth(e.actor,e.target||{pos:e.aim}),hit=e.target?body(e.target):e.aim,dx=hit.x-from.x,dy=hit.y-from.y,d=Math.max(1,Math.hypot(dx,dy)),nx=Math.hypot(dx,dy)<1?0:dx/d,ny=Math.hypot(dx,dy)<1?1:dy/d;
 // Track the actual victim; the caster's lateral movement makes the ray sweep the field.
 const reach=rayExitDistance(from,nx,ny,cameraBoundsFor(view))+100,end={x:from.x+nx*reach,y:from.y+ny*reach};
 return{from,hit,end,nx,ny,length:Math.hypot(end.x-from.x,end.y-from.y),contactDistance:d};
}
// Contact is measured against the visible ray, before locking onto a caught defender.
export function beamSweepContact(view,e){
 const target=e.trackingTarget;if(!target||target.hp<=0)return false;
 const f=beamFrame(view,e),at=body(target),b=duelBody(target),dx=at.x-f.from.x,dy=at.y-f.from.y,along=dx*f.nx+dy*f.ny;
 const radius=Math.min(24,Math.max(8,Math.min(b.w||24,b.h||24)*.3));
 const distance=Math.abs(dx*f.ny-dy*f.nx);
 return along>0&&along<=f.length&&distance<=beamWidthAt(e.profile,along,f.contactDistance)*.5+radius;
}
export function rayExitDistance(from,nx,ny,rect){
 const tx=Math.abs(nx)<1e-7?Infinity:((nx>0?rect.right:rect.left)-from.x)/nx,ty=Math.abs(ny)<1e-7?Infinity:((ny>0?rect.bottom:rect.top)-from.y)/ny;
 return Math.max(0,Math.min(tx,ty));
}
export function beamGroundFrame(view,e){
 if((e.actor.aerialLift||0)+(e.actor.surfLift||0)>20||(e.target?.aerialLift||0)+(e.target?.surfLift||0)>20)return null;
 const ground=groundBoundsFor(view),f=beamFrame(view,e),from={x:clamp(e.actor.pos.x,ground.left,ground.right),y:clamp(e.actor.pos.y+28*trainerVisualScale(e.actor),ground.top,ground.bottom)},distance=rayExitDistance(from,f.nx,f.ny,ground);
 return{from,to:{x:from.x+f.nx*distance,y:from.y+f.ny*distance},frame:f,bend:e.profile.flame?(e.bend||0):0,bendLength:f.length};
}
export function queueBeamCharge(view,a,duration){
 if(!view.trainerMode||!isCinematicBeam(a.move))return false;
 view.addFx('beam-charge',a.actor.pos,a.target.pos,colors[a.move.type],duration,{actor:a.actor,target:a.target,profile:beamProfile(a.move,a.actor)});return true;
}
function trailStyle(p){return['water','ice','grass','flying'].includes(p.type)?p.type:p.type==='fire'||['hyper-beam','eternabeam','dynamax-cannon','core-enforcer'].includes(p.name)?'scorch':p.type;}
function addTrace(view,e){
 const ground=beamGroundFrame(view,e);if(!ground)return;const {from,to,frame:f}=ground;queueBeamResidue(view,e,ground);stampBeamGroove(view,e,ground);
 if(!e.trail){const old=view.effects.filter(x=>x.kind==='beam-aftermath');if(old.length>=12){const remove=new Set(old.slice(0,old.length-11));view.effects=view.effects.filter(x=>!remove.has(x));}
  view.addFx('beam-aftermath',from,to,e.profile.palette[0],e.profile.type==='water'?3300:6500,{behindFighters:true,samples:[],style:trailStyle(e.profile),seed:(view.duelBeat||0)*73,profile:e.profile});e.trail=view.effects[view.effects.length-1];}
 const last=e.trail.samples.at(-1);if(!last||Math.hypot(last.from.x-from.x,last.from.y-from.y)>4||Math.hypot(last.to.x-to.x,last.to.y-to.y)>7)e.trail.samples.push({from,to});if(e.trail.samples.length>7)e.trail.samples.shift();
 strikeTerrain(view,{point:to,strength:e.profile.heavy?.8:.5,radius:Math.min(34,beamWidthAt(e.profile,f.contactDistance,f.contactDistance)*.42),trace:{from,to},type:e.profile.type,audio:e.audio});
}
export function beamRecharge(view,a){a.actor.conferenceRecharge=false;}
export function beamPushDestination(actor,target,direction){
 const DUEL_FIELD=duelFieldFor(actor),ground=groundBoundsFor(actor);
 const dx=target.pos.x-actor.pos.x,dy=target.pos.y-actor.pos.y,d=Math.max(1,Math.hypot(dx,dy)),nx=direction?.nx??dx/d,ny=direction?.ny??dy/d,b=duelBody(target),margin=Math.min(36,b.w*.35),rect={left:Math.max(DUEL_FIELD.left,22+margin),right:Math.min(DUEL_FIELD.right,518-margin),top:DUEL_FIELD.top,bottom:Math.min(DUEL_FIELD.bottom,ground.bottom-28*trainerVisualScale(target)-6)},distance=rayExitDistance(target.pos,nx,ny,rect);
 return{x:clamp(target.pos.x+nx*distance,rect.left,rect.right),y:clamp(target.pos.y+ny*distance,rect.top,rect.bottom),rect};
}
export function holdBeamFaint(view,p){if(p.hp<=0&&p.beamPush)p.faintAt=Math.max(p.faintAt||0,p.beamPush.end+.08);}
export async function playBeamRelease(view,a,{wait,valid,audio,hit,anticipate,recoverSweep,aim}){
 if(!view.trainerMode||!isCinematicBeam(a.move))return false;
 const DUEL_FIELD=duelFieldFor(view);const p=a.actor,target=a.target,profile=beamProfile(a.move,p),bounds=duelBody(target),fixed={x:aim.x,y:aim.y+bounds.y-target.pos.y-(target.aerialLift||0)-(target.surfLift||0)};let miss=a.dodge||a.mult<=0;
 const e={actor:p,target:a.dodge?null:target,trackingTarget:a.dodge?target:null,aim:{...fixed},profile,audio,start:view.clock,duration:profile.duration};
 view.addFx('cinematic-beam',view.mouth(p,target),fixed,profile.palette[0],profile.duration*1000,e);const effect=view.effects.at(-1);p.beamCast=effect;
 const priorLean=p.clashLean||0,sweep=view.cinematic!==false&&!view.floodCarry&&!isHurricaneTrapping(view,p),travel=profile.strafe,destination={x:clamp(p.pos.x+travel,DUEL_FIELD.left+22,DUEL_FIELD.right-22),y:p.pos.y};let pressure=null;
 if(sweep){if(destination.x-p.pos.x<12)destination.x=clamp(p.pos.x-travel,DUEL_FIELD.left+22,DUEL_FIELD.right-22);view.move(p,destination,profile.duration*870,0,0,'smooth');p.clashLean=destination.x>=p.pos.x?-3:3;}
 p.action='Shoot';audio.sfx(a.move.type,'beam',.65,a.move);
 try{
  const intercept=!miss&&a.move.name==='hyper-beam'&&target.options?.some(m=>m.name==='steel-wing')&&view.duelBeat%3===0;
  if(intercept){target.action='Attack';view.addFx('conference-wing',target.pos,p.pos,'#eef8f8',300,{fighter:target});referenceReadout(view,target,'CLASH!','#ffe0a1',-25);referenceImpact(view,{...a,crit:true,blocked:false},0);audio.sfx('steel','impact',.6);}
  if(a.dodge){
   const sign=view.duelBeat%2?1:-1,dx=target.pos.x-p.pos.x,dy=target.pos.y-p.pos.y,d=Math.max(1,Math.hypot(dx,dy));
   if(view.cinematic!==false)view.move(target,{x:clamp(target.pos.x-dy/d*sign*38,DUEL_FIELD.left+12,DUEL_FIELD.right-12),y:clamp(target.pos.y+dx/d*sign*38,DUEL_FIELD.top+10,DUEL_FIELD.bottom-10)},profile.duration*700,0,sign*12,'smooth');
   let caught=false;
   for(let j=0;j<5;j++){
    await wait(profile.duration*120);if(!valid())return true;addTrace(view,effect);
    if(j>=1&&beamSweepContact(view,effect)&&recoverSweep?.()){
     effect.target=target;effect.trackingTarget=null;miss=false;caught=true;break;
    }
   }
   if(!caught)return true;
  }
  const count=a.sweepHit?3:profile.heavy?5:3,remaining=Math.max(220,(effect.start+effect.duration-view.clock)*1000-110),first=a.sweepHit?35:170,interval=Math.max(45,(remaining-first)/(count-1));
  for(let i=0;i<count;i++){
   await wait(i?Math.round(interval):first);if(!valid())return true;
   aim.x=target.pos.x;aim.y=target.pos.y;
   if(!miss&&target.hp>0&&splitHitDamage(a.damage,count)[i]>=target.hp){const duration=effect.duration,before=view.clock;effect.duration+=1;if(!await anticipate())return true;effect.duration=duration+view.clock-before;}
   addTrace(view,effect);
   if(!miss){
    if(!pressure&&!isHurricaneTrapping(view,target)&&!view.floodCarry){const to=beamPushDestination(p,target,beamFrame(view,effect)),from={...target.pos},end=effect.start+effect.duration*.96,ms=Math.max(100,(end-view.clock)*1000);pressure={from,to,end:view.clock+ms/1000};target.beamPush=pressure;a.beamDisplaced=true;view.move(target,{x:to.x,y:to.y},ms,0,0,'pressure');if(target.motion)target.motion.beamPressure=pressure;view.addFx('beam-pressure',from,to,profile.palette[1],ms,{fighter:target,profile,behindFighters:true});}
    hit(i,count);holdBeamFaint(view,target);target.hitUntil=view.clock+.14;
    if(view.cinematic!==false){view.shake=profile.heavy?3.8:2;view.shakeDuration=.1;view.shakeRemaining=.1;}
   }
  }
  while(valid()&&pressure&&view.clock<pressure.end){await wait(Math.max(16,Math.min(60,(pressure.end-view.clock)*1000)));}
  if(!valid())return true;aim.x=target.pos.x;aim.y=target.pos.y;
  if(valid()){const f=beamFrame(view,effect);view.addFx('beam-release',f.hit,f.hit,profile.palette[1],550,{profile,miss:a.mult<=0});}
  return true;
 }finally{
  // Release the held ray promptly on a dodge/KO/Stop, rather than tracking the next exchange.
  effect.duration=Math.min(effect.duration,Math.max(.15,view.clock-effect.start+.12));if(p.beamCast===effect)p.beamCast=null;if(target.beamPush===pressure){target.beamPush=null;if(!valid()&&target.motion?.beamPressure===pressure)target.motion=null;}p.clashLean=priorLean;if(!valid())effect.duration=0;
 }
}
function line(c,from,to,color,width){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(from.x,from.y);c.lineTo(to.x,to.y);c.stroke();}
function ribbon(c,len,width,color,age,wave=1,profile=null,contact=250){
 c.fillStyle=color;c.beginPath();for(let side=-1;side<=1;side+=2){for(let i=0;i<=36;i++){const q=side<0?i/36:1-i/36,x=len*q,taper=profile?beamWidthAt(profile,x,contact)/profile.width:.8+Math.sin(q*Math.PI)*.2,y=side*(width*.5*taper+Math.sin(q*45-age*38)*wave*Math.min(1,taper));if(side<0&&i===0)c.moveTo(x,y);else if(side>0&&i===0)c.quadraticCurveTo(len+width*.35,0,x,y);else c.lineTo(x,y);}}c.closePath();c.fill();
}
function beamBody(c,profile,length,contact,age,envelope,reduced=false){
 const {palette,width,type,jets}=profile,positions=jets?[-8,8]:[0],w=width*(jets?.65:1)*envelope;
 for(const offset of positions){c.save();c.translate(0,offset);
  // Two translucent halos supply glow without washing out the sprites or floor.
  c.globalAlpha=.06;ribbon(c,length,w+20,palette[0],age,2,profile,contact);c.globalAlpha=.16;ribbon(c,length,w+9,palette[1],age,1.5,profile,contact);
  c.globalAlpha=.9;
  if(!drawBeamIdentity(c,profile,length,contact,age,w,reduced,'body')){
   const wave=['metal-rail','mirror-laser','chrono-rail'].includes(profile.style)?.15:profile.flame?3:1.3;
   c.globalAlpha=profile.style==='pressure-vortex'?.38:.92;ribbon(c,length,w,palette[0],age,wave,profile,contact);ribbon(c,length,w*.64,palette[1],age,wave*.55,profile,contact);ribbon(c,length,w*.26,palette[2],age,.25,profile,contact);
  }
  drawBeamIdentity(c,profile,length,contact,age,w,reduced);
  const n=reduced?3:profile.heavy?8:6;for(let i=0;i<n;i++){const q=(i/n+age*(reduced?.25:1.6))%1,x=q*length,y=Math.sin(i*2.4+age*8)*(w*.55+5);c.globalAlpha=(1-q*.4)*.72;
   if(type==='water'){c.strokeStyle=palette[2];c.lineWidth=1;c.beginPath();c.ellipse(x,y,2.5,1.5,0,0,TAU);c.stroke();}
   else if(type==='ice'||type==='steel'||type==='rock'){c.fillStyle=i%2?palette[1]:palette[2];c.beginPath();c.moveTo(x+5,y);c.lineTo(x-3,y-2.5);c.lineTo(x-1,y+2.5);c.closePath();c.fill();}
   else if(type==='grass'){c.fillStyle=palette[1];c.beginPath();c.ellipse(x,y,4,1.5,i,0,TAU);c.fill();}
   else line(c,{x:x-5,y},{x:x+3,y:y-1},i%3?palette[1]:palette[2],i%3?1:1.7);
  }
  c.restore();
 }
}
function curvedFlame(c,e,length,contact,age,envelope){
 const surface=e.flameSurface??=document.createElement('canvas'),w=Math.ceil(length+50),h=260;if(surface.width!==w)surface.width=w;if(surface.height!==h)surface.height=h;const s=surface.getContext('2d');s.clearRect(0,0,w,h);s.save();s.translate(0,h/2);beamBody(s,e.profile,length,contact,age,envelope,false);s.restore();
 const bend=e.bend||0;for(let x=0;x<length;x+=18){const width=Math.min(19,length-x),q=x/Math.max(1,length),offset=Math.sin(q*Math.PI)*bend,slope=Math.cos(q*Math.PI)*Math.PI*bend/Math.max(1,length);c.save();c.translate(x,offset);c.rotate(Math.atan(slope));c.drawImage(surface.native||surface,x,0,width,h,0,-h/2,width,h);c.restore();}
}
export function drawCinematicBeam(c,e,t,view){
 if(!['cinematic-beam','beam-charge','beam-aftermath','beam-release','beam-pressure'].includes(e.kind))return false;if(!Number.isFinite(t)||t<0||t>=1)return true;
 const age=view.clock-e.start,profile=e.profile,{palette,width,type}=profile,fade=clamp((1-t)*5),reduced=view.cinematic===false;c.save();c.lineCap='round';c.lineJoin='round';
 if(e.kind==='beam-pressure'){
  const p=e.fighter;if(!p.idleFlight&&(p.aerialLift||0)+(p.surfLift||0)<18){const feet=28*trainerVisualScale(p),from={x:e.from.x,y:e.from.y+feet},to={x:p.pos.x,y:p.pos.y+feet};if(!reduced)for(let i=0;i<4;i++){const q=(age*5+i*.25)%1;c.globalAlpha=(1-q)*fade*.2;c.fillStyle='#d1bd98';c.beginPath();c.ellipse(to.x+Math.sin(i*2.4)*q*13,to.y-q*5,2+q*4,1+q*2,0,0,TAU);c.fill();}}
 }else if(e.kind==='beam-aftermath'){
  const box=groundBoundsFor(view);c.beginPath();c.rect(box.left,box.top,box.right-box.left,box.bottom-box.top);c.clip();c.globalAlpha=fade*.22;
  const last=e.samples.at(-1);if(last)for(let i=0;i<7;i++){c.globalAlpha=fade*.25;c.fillStyle=e.style==='water'?'#b6d9df':e.style==='ice'?'#dceff4':'#a59783';c.fillRect(last.to.x+Math.sin(i*2.7)*14,last.to.y+Math.cos(i*3.2)*5-Math.min(12,age*4),1.5,1.5);}
 }else if(e.kind==='beam-charge'){
  const at=view.mouth(e.actor,e.target),r=4+Math.sin(t*Math.PI/2)*width*.28;c.translate(at.x,at.y);c.globalAlpha=Math.sin(t*Math.PI)*.85;c.fillStyle=palette[1];c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.fillStyle=palette[2];c.beginPath();c.arc(0,0,r*.45,0,TAU);c.fill();for(let i=0;i<(reduced?4:9);i++){const a=i*2.4+age*4,rr=r+3+(1-t)*20;line(c,{x:Math.cos(a)*rr,y:Math.sin(a)*rr},{x:Math.cos(a)*(rr+6),y:Math.sin(a)*(rr+6)},palette[i%3],1.1);}
 }else if(e.kind==='beam-release'){
  if(!e.miss){c.globalAlpha=fade*.65;for(let i=0;i<8;i++){const a=i*2.4,x=e.to.x+Math.cos(a)*(6+t*20),y=e.to.y+Math.sin(a)*(5+t*12)-t*(type==='water'||type==='fire'?11:4);c.fillStyle=palette[i%3];c.fillRect(x,y,1.5+i%2,2);}}
 }else{
  const f=beamFrame(view,e),growth=clamp(age/.13),envelope=Math.min(1,clamp((e.duration-age)/.13));c.translate(f.from.x,f.from.y);c.rotate(Math.atan2(f.end.y-f.from.y,f.end.x-f.from.x));const halo=c.createRadialGradient(0,0,2,0,0,width*1.35);halo.addColorStop(0,palette[1]+'aa');halo.addColorStop(1,palette[1]+'00');c.globalAlpha=reduced?.12:.25;c.fillStyle=halo;c.fillRect(-width*1.4,-width*1.4,width*2.8,width*2.8);c.globalAlpha=fade;if(profile.flame&&!reduced)curvedFlame(c,e,f.length*growth,f.contactDistance,age,envelope);else beamBody(c,profile,f.length*growth,f.contactDistance,age,envelope,reduced);
  // Expanding muzzle collars and outward shooting particles, aligned to the live ray.
  for(let i=0;i<2;i++){const q=(age*4+i*.5)%1;c.globalAlpha=(1-q)*.62*envelope;c.strokeStyle=palette[2];c.lineWidth=1.5;c.beginPath();c.ellipse(4+q*14,0,3+q*3,width*.55+q*9,0,0,TAU);c.stroke();}
  for(let i=0;i<(reduced?3:8);i++){const q=(age*3+i*.13)%1,angle=(i-3.5)*.15;c.globalAlpha=(1-q)*envelope*.75;line(c,{x:3+q*28,y:Math.sin(angle)*q*35},{x:8+q*33,y:Math.sin(angle)*q*42},palette[i%3],1.1);}
 }
 c.restore();return true;
}
