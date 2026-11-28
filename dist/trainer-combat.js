import {queueAdaptiveAttack} from './adaptive-projectiles.js?v=116';
import {holdAshFaint,playAshPikachuRetreat} from './ash-pikachu-retreat.js?v=116';
import {survivingDamage,activateSurvival} from './anime-mechanics.js?v=116';
import {queueArenaReaction} from './environment-life.js?v=116';
import {pursuePhysicalCombo,queueThunderCrawl} from './dynamic-exchanges.js?v=116';
import {stampThunderGroove} from './beam-ground-traces.js?v=116';
import {isSummoningMove,queueSummonWindup,queueMeteorSummon} from './summoning-moves.js?v=116';
import {isCinematicBeam,queueBeamCharge,playBeamRelease,beamRecharge,holdBeamFaint} from './cinematic-beams.js?v=116';
import {strikeTerrain} from './terrain-interaction.js?v=116';
import {CONFERENCE_MOVES,conferenceCast,conferenceContact,conferenceRelease,conferenceRanged,conferenceImpact,conferenceRest,conferenceSwitch,conferencePathCurve} from './conference-moves.js?v=116';
import {isAirMartial,airMotionProfile,queueAirMartialCast,queueAirMartialFlight,queueAirMartialContact,queueAirMartialImpact} from './air-martial-moves.js?v=116';
import {hasCommonFinish,queueCommonFinish} from './common-move-aftermath.js?v=116';
import {beginMoveStance,beginMoveRelease,beginHitReaction} from './move-interaction.js?v=116';
import {stampBattleHit,stampBattleMark} from './battle-ground-marks.js?v=116';
import {queueTypeFlight,queueTypeCharge} from './type-signatures.js?v=116';
import {playTrainerBeamClash} from './duel-beam-clash.js?v=116';
import {stampImpactCrater,applySupportedRecoil} from './impact-craters.js?v=116';
import {queueLiteralAttack,literalTravel,literalRangedMove,literalImpact,playDigApproach} from './literal-attacks.js?v=116';
import {DRAIN_MOVES,queueBattlegroundsAttackVfx} from './battlegrounds-vfx.js?v=116';
import {startHurricane,isHurricaneTrapping,holdHurricaneFaint,finishHurricaneMotion} from './hurricane-fx.js?v=116';
import {isFloodMove,FLOOD_TRAVEL,floodContactDelay} from './flood-motion.js?v=116';
import {referenceDuelEnabled,referenceWindup,referenceRangedMotion,queueReferenceRanged,referenceTravel,referenceImpact,referenceReadout,splitHitDamage} from './reference-duel.js?v=116';
import {DUEL_FIELD,duelFieldFor} from './arena-layout.js?v=116';
import {duelDashSound,playDuelAction} from './duel-actions.js?v=116';
import {duelContactPoint,duelBody} from './duel-clearance.js?v=116';
import {trainerRecallPause} from './trainer-recall.js?v=116';
import {startDuelDrama,endDuelDrama} from './duel-drama.js?v=116';
import {trainerVisualScale} from './trainer-scale.js?v=116';
import {title,colors,moves,movesFor,effectiveness} from './engine.js?v=116';
import {isContactMove,hitStrength} from './combat-feel.js?v=116';
import {directionToward} from './pmd-animation.js?v=116';
import {spriteExtent} from './sprite-layout.js?v=116';
import {beforeFinishingHit} from './finishing-hit.js?v=116';
import {trainerAttackStart,trainerAttackResult} from './trainer-duel.js?v=116';
import {trainerFor} from './trainer-rosters.js?v=116';
import {triggerTrainerCutIn,setDuelWeather,noteKoStreakAndMomentum,isClutchState} from './duel-showcase.js?v=116';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const AERIAL_DIVE_MOVES=new Set(['brave-bird','dragon-ascent','fly','bounce','acrobatics','aerial-ace','sky-attack','sky-drop','high-jump-kick','jump-kick']);
export const isAerialDiveMove=move=>!!move&&(move.fx==='dive'||AERIAL_DIVE_MOVES.has(move.name)||!!airMotionProfile(move));
async function playFlyApproach(view,a,hitPoint,{audio,wait,valid,color,anticipate,finisher}){
 const {actor}=a,launch={...actor.pos},element=actor.el;
 duelDashSound(audio,.82);
 view.addFx('attack-dust',launch,launch,'#d8cfb8',240,{behindFighters:true});
 view.addFx('fly-launch',launch,launch,color,280);
 actor.lean=-12;actor.aerialMotion={from:0,to:260,start:view.clock,duration:.18,ease:'in'};
 try{
  await wait(180);if(!valid())return false;
  actor.flyingHigh=true;if(element)element.style.visibility='hidden';
  actor.aerialLift=260;actor.aerialMotion=null;actor.lean=0;
  view.addFx('fly-shadow',launch,hitPoint,color,270,{behindFighters:true});
  step(view,actor,hitPoint,240,'smooth',0);
  await wait(255);if(!valid())return false;
  actor.flyingHigh=false;if(actor.el===element&&element)element.style.visibility='';
  actor.lean=18;
  view.addFx('fly-dive',{x:hitPoint.x,y:hitPoint.y-260},hitPoint,color,210);
  actor.aerialMotion={from:260,to:0,start:view.clock,duration:.165,ease:'in'};
  await wait(85);if(!valid())return false;
  if(finisher&&!await anticipate())return false;
  await wait(80);if(!valid())return false;
  actor.aerialLift=0;actor.aerialMotion=null;actor.lean=0;
  view.addFx('shockwave',hitPoint,hitPoint,'#dfd5bc',360,{behindFighters:true});
  view.addFx('attack-dust',hitPoint,hitPoint,'#d8cfb8',340,{behindFighters:true});
  await wait(playDuelAction(view,actor,'Attack',110));return valid();
 }finally{
  actor.flyingHigh=false;if(actor.el===element&&element)element.style.visibility='';
 }
}
async function playAerialDiveApproach(view,a,hitPoint,{audio,wait,valid,color,anticipate,finisher}){
 const {actor,move}=a,profile=airMotionProfile(move)||{height:82,hold:105},height=profile.height,launch={...actor.pos},mid={x:launch.x+(hitPoint.x-launch.x)*.28,y:launch.y+(hitPoint.y-launch.y)*.28};
 duelDashSound(audio,.72);view.addFx('attack-dust',launch,launch,'#d8cfb8',260,{behindFighters:true});
 actor.lean=-9;actor.aerialMotion={from:0,to:height,start:view.clock,duration:.15,ease:'out'};
 step(view,actor,mid,150,'strike',0);await wait(150);if(!valid())return false;
 actor.aerialLift=height;actor.aerialMotion=null;actor.lean=0;
 if(move.name==='dragon-ascent')view.addFx('gather',{x:actor.pos.x,y:actor.pos.y-height},{x:actor.pos.x,y:actor.pos.y-height},color,140);
 if(profile.hold)await wait(profile.hold);if(!valid())return false;
 actor.lean=move.name==='acrobatics'?28:12;view.addFx('speed',{x:actor.pos.x,y:actor.pos.y-height},hitPoint,color,180);
 actor.aerialMotion={from:height,to:0,start:view.clock,duration:.145,ease:'in'};
 step(view,actor,hitPoint,145,'strike',0,move.name==='acrobatics'?22:move.name==='aerial-ace'?12:0);
 await wait(75);if(!valid())return false;
 if(finisher&&!await anticipate())return false;
 await wait(70);if(!valid())return false;
 actor.aerialLift=0;actor.aerialMotion=null;actor.lean=0;
 if(move.type!=='fighting'&&move.power>=110)view.addFx('shockwave',hitPoint,hitPoint,'#dfd5bc',320,{behindFighters:true});
 view.addFx('attack-dust',hitPoint,hitPoint,'#d8cfb8',320,{behindFighters:true});
 await wait(playDuelAction(view,actor,'Attack',move.power>=100?135:95));return valid();
}
const field=(p,source)=>{const b=duelFieldFor(source);return{x:clamp(p.x,b.left,b.right),y:clamp(p.y,b.top,b.bottom)};};
export const duelReach=(a,b)=>Math.max(56,(spriteExtent(a.id)*trainerVisualScale(a)+spriteExtent(b.id)*trainerVisualScale(b))*.5+10);
export function faceDuelOpponent(view,p){
 if(!view.trainerMode||view.ending||view.matchIntro||view.phaseTransition||p.reserve||p.hp<=0||p.presentationFacing)return;
 const attack=view.trainerAttack,preferred=attack?.actor===p?attack.target:attack?.target===p?attack.actor:null;const other=preferred&&preferred.hp>0&&!preferred.reserve&&!preferred.benched?preferred:view.fighters.filter(q=>q.team!==p.team&&!q.reserve&&!q.benched&&q.hp>0).sort((a,b)=>Math.hypot(a.pos.x-p.pos.x,a.pos.y-p.pos.y)-Math.hypot(b.pos.x-p.pos.x,b.pos.y-p.pos.y))[0];if(!other)return;
 p.direction=directionToward(p.pos,other.pos);
 // Classic fallback sheets have front/back views; native sheets use all eight directions.
 if((view.style==='gba'&&!p.mega&&!p.transformed)||!view.pmd?.[p.formKey||p.id]?.anims?.Idle){const img=p.el?.querySelector('img'),back=other.pos.y<p.pos.y-8;if(img&&img.dataset.facing!==(back?'back':'front'))view.sprite(img,p.id,true,back);}
}
export function duelFormation(actor,target,rng,contact,beat=0,move){
 const DUEL_FIELD=duelFieldFor(actor);
 const dx=target.pos.x-actor.pos.x,dy=target.pos.y-actor.pos.y,angle=Math.atan2(dy,dx)+(rng()-.5)*.44;
 const reach=duelReach(actor,target),longRange=move&&(move.power>=100||['beam','bolt','meteor'].includes(move.fx)),gap=contact?reach+12+rng()*12:isFloodMove(move)?Math.min(185,Math.max(155,reach+85)):Math.min(266,Math.max(188,reach+110)+(longRange?32:0)+rng()*14),half=gap/2;
 const ex=Math.abs(Math.cos(angle)*half),ey=Math.abs(Math.sin(angle)*half);
 const midX=(actor.pos.x+target.pos.x)/2,midY=(actor.pos.y+target.pos.y)/2;
 // Favor midfield through the next approach, never by moving a committed attack.
 // Keep the current facing/order and return gradually after a dodge or knockback.
 const heading=rng()*Math.PI*2+beat*.19,stride=8+rng()*8;
 const center={x:(DUEL_FIELD.left+DUEL_FIELD.right)/2,y:(DUEL_FIELD.top+DUEL_FIELD.bottom)/2};
 const dxCenter=center.x-midX,dyCenter=center.y-midY,distance=Math.hypot(dxCenter,dyCenter),pull=Math.min(32,Math.max(0,distance-45)*.28);
 const driftX=distance>0?dxCenter/distance*pull:0,driftY=distance>0?dyCenter/distance*pull:0;
 const bounce=(v,lo,hi)=>{if(hi<=lo)return(lo+hi)/2;const span=hi-lo,q=((v-lo)%(2*span)+2*span)%(2*span);return lo+(q<=span?q:2*span-q);};
 const cx=bounce(midX+driftX+Math.cos(heading)*stride,DUEL_FIELD.left+12+ex,DUEL_FIELD.right-12-ex);
 let cy=bounce(midY+driftY+Math.sin(heading)*stride*.85,DUEL_FIELD.top+12+ey,DUEL_FIELD.bottom-12-ey);
 if(isFloodMove(move))cy=clamp(cy,DUEL_FIELD.top+ey+(Math.sin(angle)<0?70:0),DUEL_FIELD.bottom-ey-(Math.sin(angle)>=0?70:0));
 return{actor:{x:cx-Math.cos(angle)*half,y:cy-Math.sin(angle)*half},target:{x:cx+Math.cos(angle)*half,y:cy+Math.sin(angle)*half},reach};
}
function step(view,p,to,ms,style='smooth',arc=0,curve=0){p.action=null;p.charge=false;const detour=!curve&&style==='smooth'?conferencePathCurve(view,p,to):null;if(detour)curve=detour.x;view.move(p,field(to,view),ms,arc,curve,style);if(detour&&p.motion)p.motion.curveY=detour.y;if(p.motion&&(style==='strike'||style==='recoil'))p.motion.lean=clamp((to.x-p.pos.x)*.08,-10,10);}
function resetPose(p){p.animKey=null;p.gbaAnimKey=null;}
function live(p){return p.hp>0&&!p.reserve&&!p.benched;}
function facePoint(view,p,point){
 p.direction=directionToward(p.pos,point);
 if((view.style==='gba'&&!p.mega&&!p.transformed)||!view.pmd?.[p.formKey||p.id]?.anims?.Idle){
  const img=p.el?.querySelector('img'),back=point.y<p.pos.y-8;
  if(img&&img.dataset.facing!==(back?'back':'front'))view.sprite?.(img,p.id,true,back);
 }
}
function halfStroll(p,phase,dist=40){const DUEL_FIELD=duelFieldFor(p);
 const minY=p.team?565:DUEL_FIELD.top+16,maxY=p.team?DUEL_FIELD.bottom-16:515;
 const baseY=clamp(p.pos.y,minY,maxY),baseX=clamp(p.pos.x,DUEL_FIELD.left+30,DUEL_FIELD.right-30);
 return field({x:clamp(baseX+Math.cos(phase)*dist,DUEL_FIELD.left+30,DUEL_FIELD.right-30),y:clamp(baseY+Math.sin(phase)*.65*dist,minY,maxY)},p);
}
async function repositionDuringRecall(view,fallenTeam,wait,valid,fainted=null){
 const recall=view.trainerRecall;
 const survivors=view.fighters?.filter(p=>p.team!==fallenTeam&&live(p)&&p.el)||[];
 if(!recall)return;
 for(const [i,p] of survivors.entries()){
  const phase=(view.duelBeat||1)*2.1+i*2.3+p.team*1.7;
  const walk1=halfStroll(p,phase,38);
  facePoint(view,p,walk1);step(view,p,walk1,820,'smooth');
 }
 await wait(120);
 if(valid()&&fainted&&fainted.hp<=0&&fainted.el&&fainted.retiredAt===undefined)view.retireFainted(fainted);
 await wait(560);
 if(recall.kind==='switch'||!valid()||view.trainerRecall!==recall)return;
 for(const [i,p] of survivors.entries()){
  if(!live(p)||!p.el)continue;
  const phase=(view.duelBeat||1)*2.1+i*2.3+p.team*1.7+2.2;
  const walk2=halfStroll(p,phase,34);
  if(Math.hypot(walk2.x-p.pos.x,walk2.y-p.pos.y)>8){facePoint(view,p,walk2);step(view,p,walk2,800,'smooth');}
 }
}
const MULTI_HITS={'dual-wingbeat':2,'double-kick':2,'rock-blast':3,'pin-missile':3,'water-shuriken':3,'scale-shot':3,'close-combat':3,'fury-attack':2,'metal-claw':2,'quick-attack':2};
async function activateAshGreninja(view,p,audio,w,valid,log){
 if(!p||p.id!==658||p.ashGreninja||!live(p))return;
 p.ashGreninja=true;p.name='Ash-Greninja';p.stats=[72,145,67,153,71,132];p.options=movesFor(p);
 if(!p.options.some(m=>m.name==='water-shuriken')){const ws=moves.find(m=>m.name==='water-shuriken');if(ws)p.options[0]=ws;}
 audio.sfx('water','charge');audio.synth?.('mega',.85);audio.cry?.(658,!!p.bundled);
 view.addFx('gather',p.pos,p.pos,'#4cd6ff',550);view.addFx('shockwave',p.pos,p.pos,'#ff5a6e',450);
 view.burst?.(p.pos,'#57d4ff',26);view.message('Ash-Greninja! Battle Bond!',1100,true);view.drawHUD();
 view.onHighlight?.('Ash-Greninja','perk');
 log?.('Ash and Greninja sync through the Bond Phenomenon — Ash-Greninja emerges!');
 await w(650);
}
export async function choreographTrainerExchange(a,{view,audio,wait:w,valid,rng,log,onDamage,onStrike}){
 let {actor,target,move,damage,mult,crit,dodge}=a;if(!live(actor)||!live(target)||!valid())return;view.faintTrainerFocus=null;
 view.terrainAudio=audio;
 if(await conferenceRest(view,actor,{wait:w,valid,audio}))return;a.beamDisplaced=false;a.comboPursuit=false;a.comboSkid=null;
 const contact=isContactMove(move)&&!['vine-whip','power-whip'].includes(move.name),heavy=move.power>=100||crit,c=move.name==='muddy-water'?'#91633c':colors[move.type]||colors.normal;
 let finisher=!dodge&&mult>0&&damage>=target.hp;const conference=CONFERENCE_MOVES.has(move.name),summoned=isSummoningMove(move),beamMove=isCinematicBeam(move),performance=isAirMartial(move)||beamMove||move.name==='hurricane',commonFinish=hasCommonFinish(a),reference=referenceDuelEnabled(view);let appliedMulti=false,notifiedStrike=false,shownPressureKO=false,actualMulti=0,actualMultiHits=0;
 const fastFollowup=!!view.duelDodgeFollowup;view.duelDodgeFollowup=false;
 let hpBefore=target.hp;let drama=null,contactState=null;const serious=heavy||finisher||move.fx==='bolt'||move.fx==='meteor';
 view.duelStartedAt??=view.clock;view.trainerExchange=true;view.duelBeat=(view.duelBeat||0)+1;view.focus(null,null);
 try{
  if(fastFollowup&&view.floodCarry&&contact){for(const p of view.floodCarry.riders)if(p.motion?.flood)p.motion=null;view.floodCarry=null;}
  if(view.floodCarry&&contact){await w(Math.max(0,(view.floodCarry.start+view.floodCarry.duration-view.clock)*1000)+20);if(!valid()||!live(actor)||!live(target))return;}
  // Both fighters move into range and change their angle before the move is committed.
  const plan=fastFollowup?{actor:{...actor.pos},target:{...target.pos},reach:duelReach(actor,target)}:duelFormation(actor,target,rng,contact,view.duelBeat,move),approach=contact?Math.hypot(actor.pos.x-plan.actor.x,actor.pos.y-plan.actor.y)>80?260:180:clamp(Math.max(Math.hypot(actor.pos.x-plan.actor.x,actor.pos.y-plan.actor.y),Math.hypot(target.pos.x-plan.target.x,target.pos.y-plan.target.y))*4.5,240,440);
  target.conferenceRecharge=false;
  const retreating=!contact&&Math.hypot(plan.actor.x-plan.target.x,plan.actor.y-plan.target.y)>Math.hypot(actor.pos.x-target.pos.x,actor.pos.y-target.pos.y)+24;
  const closing=contact&&(Math.hypot(actor.pos.x-target.pos.x,actor.pos.y-target.pos.y)-Math.hypot(plan.actor.x-plan.target.x,plan.actor.y-plan.target.y)>24||Math.hypot(actor.pos.x-plan.actor.x,actor.pos.y-plan.actor.y)>28),curve=contact&&move.fx==='slash'?(view.duelBeat%2?10:-10):0;
  if(retreating){view.addFx('approach-sweep',actor.pos,plan.actor,c,approach,{fighter:actor,easing:'recoil',behindFighters:true});duelDashSound(audio,.32);}
  if(closing)duelDashSound(audio,.38);
  if(closing)view.addFx('approach-sweep',actor.pos,plan.actor,c,approach,{fighter:actor,slash:move.fx==='slash',easing:'strike',curve,arc:curve?5:0,behindFighters:true});
  if(closing)view.addFx('dash-scuffs',actor.pos,plan.actor,'#242c3a',1900,{behindFighters:true});
  step(view,actor,plan.actor,approach,retreating?'recoil':closing?'strike':'smooth',curve?5:0,curve);if(!isHurricaneTrapping(view,target))step(view,target,plan.target,approach);
  if(!fastFollowup)await w(approach);if(!valid()||!live(actor)||!live(target))return;
  trainerAttackStart(view,a);view.announce(actor,move,1800);log(`${title(actor.name)} uses ${title(move.name)} on ${title(target.name)}!`);
  let dx=target.pos.x-actor.pos.x,dy=target.pos.y-actor.pos.y,dist=Math.max(1,Math.hypot(dx,dy)),nx=dx/dist,ny=dy/dist;
  const side=view.duelBeat%2?1:-1,source={...actor.pos};
  const sidestep=field({x:target.pos.x-ny*side*24,y:target.pos.y+nx*side*24},view);
  if(!isHurricaneTrapping(view,target))step(view,target,sidestep,heavy?180:110);
  step(view,actor,{x:source.x-nx*(heavy?15:8),y:source.y-ny*(heavy?15:8)},heavy?160:100);
  actor.charge=serious;actor.aura=c;
  let windup=finisher?560:heavy?330:serious?240:140;
  const finalFoe=finisher&&view.fighters.filter(f=>f.team===target.team&&f.hp>0).length===1;
  if(!fastFollowup&&finisher&&heavy&&(finalFoe||(crit&&!view.finishingCutInUsed))){view.finishingCutInUsed=true;triggerTrainerCutIn(view,{team:actor.team,title:'FINISHING BLOW!',subtitle:`${title(actor.name).toUpperCase()} · ${title(move.name).toUpperCase()}`,color:c,duration:.8});audio.synth?.('impact',.55);if(view.cinematic)windup=Math.max(windup,800);}
  if(fastFollowup)windup=55;
  if(serious){drama=startDuelDrama(view,{...a,color:c,finisher});if(!performance&&!summoned)view.addFx('gather',source,source,c,windup);audio.sfx(move.type,'charge');}
  if(!beamMove)conferenceCast(view,a,windup);beginMoveStance(view,a,windup);referenceWindup(view,a,windup);if(summoned)queueSummonWindup(view,a,windup);else if(beamMove)queueBeamCharge(view,a,windup);else if(!queueAirMartialCast(view,a,windup))queueTypeCharge(view,a,windup,c);
  const incoming=await conferenceSwitch(view,a,{wait:w,valid,audio,rng});
  if(incoming){const before=target;target=incoming;mult=effectiveness(move.type,target.types);damage=mult===0?0:Math.max(1,Math.round(damage/Math.max(.25,a.mult)*mult*before.stats[move.category==='physical'?2:4]/Math.max(1,target.stats[move.category==='physical'?2:4])));a.target=target;a.mult=mult;a.damage=damage;a.intercepted=true;if(a.sweepDamage!==undefined)a.sweepDamage=mult===0?0:Math.max(1,Math.round(a.sweepDamage/Math.max(.25,effectiveness(move.type,before.types))*mult*before.stats[move.category==='physical'?2:4]/Math.max(1,target.stats[move.category==='physical'?2:4])));if(drama)drama.target=target;if(view.referenceShot)view.referenceShot.target=target;hpBefore=target.hp;finisher=!dodge&&mult>0&&damage>=target.hp;trainerAttackStart(view,a);view.announce(actor,move,1800);}
  await w(windup);if(!valid()||!live(actor)||!live(target))return;
  actor.charge=false;beginMoveRelease(view,a);if(drama)drama.phase='release';
  const dest={...target.pos};dx=dest.x-actor.pos.x;dy=dest.y-actor.pos.y;dist=Math.max(1,Math.hypot(dx,dy));nx=dx/dist;ny=dy/dist;
  const launch={...actor.pos};
  let hitPoint=contact?duelContactPoint(actor,target):{x:dest.x-nx*plan.reach,y:dest.y-ny*plan.reach};
  // An evaded lunge commits through the old target position and brakes beyond it.
  const passThrough=dodge&&contact&&move.name!=='dig'&&move.fx!=='bite';
  if(passThrough){
   const overrun=heavy?38:26;
   hitPoint=field({x:dest.x+nx*overrun,y:dest.y+ny*overrun},view);
  }
  if(dodge){
   const alternatives=[1,-1].map(sign=>field({x:dest.x-ny*sign*90,y:dest.y+nx*sign*90},view));
   const evade=alternatives.sort((p,q)=>Math.hypot(q.x-dest.x,q.y-dest.y)-Math.hypot(p.x-dest.x,p.y-dest.y))[0];
   step(view,target,evade,180,'recoil');view.addFx('speed',dest,evade,'#dbeeff',210);view.addFx('approach-sweep',dest,evade,'#dbeeff',180,{fighter:target,easing:'recoil',behindFighters:true});duelDashSound(audio,.55);
  }else{target.action=a.blocked?'Attack':heavy?'Charge':null;target.charge=false;if(heavy){resetPose(target);view.addFx('brace-ground',dest,dest,c,280,{behindFighters:true});}}
  const anticipate=()=>beforeFinishingHit(view,[{target,damage,protected:mult===0||dodge}],{wait:w,valid,audio,color:c});
  const recoverSweep=()=>{
   const budget=Math.max(0,a.sweepDamage??damage);if(!dodge||mult<=0||budget<=0||target.hp<=0)return false;
   damage=survivingDamage(view,target,budget,true);dodge=false;a.dodge=false;a.damage=damage;a.sweepHit=true;finisher=damage>=target.hp;
   activateSurvival(view,target);referenceReadout(view,target,'SWEEP HIT!',c,-25);return true;
  };
  const commitMultiHit=(i,count)=>{
   if((!reference&&!isFloodMove(move)&&!conference&&!beamMove&&!summoned)||count<2||dodge||mult<=0)return false;
   if(!notifiedStrike){onStrike?.(a);notifiedStrike=true;}
   const taken=Math.min(target.hp,splitHitDamage(damage,count)[i]);target.hp=Math.max(0,target.hp-taken);holdAshFaint(view,target);holdHurricaneFaint(view,target);holdBeamFaint(view,target);appliedMulti=true;actualMulti+=taken;
   view.updateHP(target);
   if(taken>0)beginHitReaction(view,a);
   if(taken>0&&target.hp<=0&&(beamMove||move.name==='hurricane')){
    shownPressureKO=true;
    view.onReplayImpact?.();
    referenceImpact(view,a,taken);
   }if(taken>0){actualMultiHits++;onDamage?.(taken,actor,target);}if(taken>0||beamMove||move.name==='hurricane')referenceReadout(view,target,String(taken||splitHitDamage(damage,count)[i]||'HIT'),'#fff4cf',15,(i-(count-1)/2)*32);audio.sfx(move.type,'impact',.3,move);const b=duelBody(target);view.burst?.({x:b.x,y:b.y-(target.aerialLift||0)-(target.surfLift||0)},c,7);return true;
  };
  if(!summoned)view.addFx('attack-dust',launch,launch,'#c7bb9f',260,{behindFighters:true});
  if(contact){
   contactState={actor,target};view.duelContact=contactState;
   if(await conferenceContact(view,a,hitPoint,{audio,wait:w,valid,aim:dest})){if(!valid())return;if(finisher&&!await anticipate())return;}
   else if(move.name==='dig'){if(!await playDigApproach(view,a,hitPoint,{audio,wait:w,valid,aim:dest}))return;if(finisher&&!await anticipate())return;await w(playDuelAction(view,actor,'Attack',110));if(!valid())return;}
   else if(move.name==='fly'){if(!await playFlyApproach(view,a,hitPoint,{audio,wait:w,valid,color:c,anticipate,finisher}))return;}
   else if(isAerialDiveMove(move)){if(!await playAerialDiveApproach(view,a,hitPoint,{audio,wait:w,valid,color:c,anticipate,finisher}))return;}else{
   const swingCurve=move.fx==='slash'?side*(passThrough?24:14):0;
   view.addFx('approach-sweep',launch,hitPoint,c,heavy?210:150,{fighter:actor,slash:move.fx==='slash',easing:'strike',curve:swingCurve,arc:move.fx==='dive'?27:move.fx==='kick'?10:0,behindFighters:true});view.addFx('dash-scuffs',launch,hitPoint,'#242c3a',2200,{behindFighters:true});view.addFx('speed',launch,hitPoint,c,heavy?230:170);duelDashSound(audio,.72);
   step(view,actor,hitPoint,heavy?210:150,'strike',move.fx==='dive'?27:move.fx==='kick'?10:0,swingCurve);
   await w(heavy?110:75);if(!valid())return;
   if(finisher&&!await anticipate())return;
   await w(heavy?100:75);if(!valid())return;
   await w(playDuelAction(view,actor,'Attack',heavy?140:85));if(!valid())return;
   }
   if(passThrough){
    const brakeFrom=field({x:hitPoint.x-nx*16,y:hitPoint.y-ny*16},view);
    stampBattleMark(view,brakeFrom,hitPoint,'skid',heavy?.7:.4,actor);
    view.addFx('skid-ground',brakeFrom,hitPoint,'#cbbd9b',290,{behindFighters:true});
   }
   const physicalClash=!dodge&&mult>0&&!finisher&&!a.blocked&&move.power>=70&&rng()<.25;
   if(physicalClash){
    view.addFx('physical-clash',actor.pos,target.pos,'#ffe588',260);audio.cue?.('clash-clang',.72);referenceImpact(view,{...a,crit:true,blocked:false},0);
    step(view,actor,{x:actor.pos.x-nx*24,y:actor.pos.y-ny*24},140,'recoil');
    referenceReadout(view,{pos:{x:(actor.pos.x+target.pos.x)/2,y:(actor.pos.y+target.pos.y)/2}},'CLASH!','#ffe588',-14);
    view.burst?.({x:(actor.pos.x+target.pos.x)/2,y:(actor.pos.y+target.pos.y)/2},'#ffe588',14);
   }
   if(!passThrough)queueBattlegroundsAttackVfx(view,a,hitPoint,dest,c);
   const kind=move.name==='close-combat'?'punch':['crunch','bite','fire-fang','ice-fang','thunder-fang','psychic-fangs'].includes(move.name)?'bite':['slash','bite','punch','kick','tail'].includes(move.fx)?move.fx:'impact';
   if(!performance&&move.fx==='slash')view.addFx('claw-followthrough',hitPoint,dest,c,240);
   const count=MULTI_HITS[move.name]||(move.type==='fighting'?1:move.fx==='kick'?2:1);
   for(let i=0;i<count;i++){
    if(i>0){if(dodge)break;if(reference)await w(80);if(!valid())return;await w(playDuelAction(view,actor,'Attack',65));if(!valid())return;}
    if(move.name==='double-kick'&&i===0&&!dodge&&rng()<.15){referenceReadout(view,target,'MISS','#d9eeff',-25);continue;}
    if(!passThrough&&(!conference||performance)&&!queueAirMartialContact(view,a,hitPoint,dest,i)){
    view.addFx('strike-arc',hitPoint,dest,c,150,{flip:i%2,moveName:move.name,moveType:move.type});view.addFx(kind,hitPoint,{x:dest.x+(i%2?7:-7),y:dest.y},c,130,{moveName:move.name,moveType:move.type});
    view.addFx('type-attack',hitPoint,dest,c,300,{moveName:move.name,moveType:move.type,contact:true});
    }
    if(commitMultiHit(i,count)){if(target.hp<=0)break;}else if(i>0&&!dodge&&mult>0){audio.sfx(move.type,'impact',.3,move);view.burst?.(dest,c,8);view.damage(target,`${i+1} HITS!`,i===count-1);}
   }
  }else{
   const counter=!dodge&&mult>0&&(move.power>=85||['beam','bolt','wave','orb'].includes(move.fx))?target.options?.find(m=>!isContactMove(m)&&['beam','bolt'].includes(m.fx)):null;
   const beamClash=!!(!conference&&!fastFollowup&&!view.floodCarry&&['beam','bolt'].includes(move.fx)&&!isFloodMove(move)&&counter&&view.cinematic&&view.clock-(view.lastBeamClashAt??-99)>6.5&&(finisher||rng()<.22));
   if(beamClash){view.lastBeamClashAt=view.clock;
    target.direction=directionToward(target.pos,actor.pos);
    await Promise.all([w(playDuelAction(view,actor,'Shoot',130)),w(playDuelAction(view,target,'Shoot',130))]);if(!valid())return;
    if(!await playTrainerBeamClash({...a,color:c,counterColor:colors[counter.type]||'#9acbe9',finisher},{view,audio,wait:w,valid,anticipate}))return;
    if(beamMove&&!await playBeamRelease(view,a,{wait:w,valid,audio,hit:commitMultiHit,anticipate,recoverSweep,aim:target.pos}))return;
    dest.x=target.pos.x;dest.y=target.pos.y;dx=dest.x-actor.pos.x;dy=dest.y-actor.pos.y;dist=Math.max(1,Math.hypot(dx,dy));nx=dx/dist;ny=dy/dist;
   }else{
    await w(playDuelAction(view,actor,summoned?'Charge':'Shoot',heavy?150:85));if(!valid())return;
    const mouth=view.mouth(actor,target),kind=move.name==='flamethrower'||move.name==='sacred-fire'?'flame':move.fx==='slash'?'slash-wave':move.fx==='burst'?'orb':move.fx;
    const effectStart=view.effects?.length||0;
    const duration=reference?referenceTravel(move)+240:heavy?430:290;if(!summoned)view.addFx('muzzle',mouth,dest,c,160,{moveName:move.name,moveType:move.type});audio.sfx(move.type,'attack');
    if(move.name==='shadow-force')view.addFx('rift',dest,dest,c,350);
    const travel=literalTravel(move)??(isFloodMove(move)?FLOOD_TRAVEL:reference?referenceTravel(move):move.fx==='meteor'?500:move.fx==='bolt'?300:move.type==='water'||move.type==='ice'?320:move.type==='grass'?(move.fx==='beam'?360:290):heavy?280:185);
    let typedRelease=false;
    const multiCount=!contact?MULTI_HITS[move.name]:0;
    if(await playBeamRelease(view,a,{wait:w,valid,audio,hit:commitMultiHit,anticipate,recoverSweep,aim:dest})){typedRelease=true;if(!valid())return;}
    else if(await conferenceRelease(view,a,{wait:w,valid,audio,hit:commitMultiHit,anticipate,recoverSweep,aim:dest})){typedRelease=true;if(!valid())return;}
    else if(move.name==='hurricane'){
     typedRelease=true;startHurricane(view,a,{aim:dest,confuse:!dodge&&mult>0&&rng()<.35,totalDamage:damage,referenceReadout});
     await w(dodge?100:260);if(!valid())return;
     const count=!dodge&&mult>0?5:0;
     for(let i=0;i<count;i++){
      if(i){await w(350);if(!valid())return;}
      dest.x=target.pos.x;dest.y=target.pos.y;
      if(count===1)break;
      commitMultiHit(i,count);target.hitUntil=view.clock+.14;
      if(view.cinematic){view.shake=4+i;view.shakeDuration=.15;view.shakeRemaining=.15;}
      // Continue wind impacts while the fainted sprite is carried.
     }
     if(finisher||target.hp<=0){if(!await finishHurricaneMotion(view,target,{wait:w,valid}))return;dest.x=target.pos.x;dest.y=target.pos.y;}
    }else if(queueMeteorSummon(view,a,dest,c)){typedRelease=true;}
    else if(multiCount&&dodge){
     view.addFx(move.name==='pin-missile'?'pin-missile':kind,mouth,dest,c,760,{moveName:move.name,moveType:move.type,miss:true});
    }else if(move.name==='pin-missile'&&reference){
     view.addFx('pin-missile',mouth,dest,c,760,{caster:actor,victim:target,moveName:move.name,moveType:move.type,volleyCount:multiCount});
     for(let i=0;i<multiCount;i++){
      await w(i?160:250);if(!valid())return;dest.x=target.pos.x;dest.y=target.pos.y-(target.aerialLift||0)-(target.surfLift||0);
      if(finisher&&splitHitDamage(damage,multiCount)[i]>=target.hp&&!await anticipate())return;
      if(commitMultiHit(i,multiCount)){target.hitUntil=view.clock+.085;if(target.hp<=0)break;}
     }
    }else if(multiCount){
     if(move.name==='pin-missile')view.addFx('pin-missile',mouth,{x:dest.x,y:dest.y},c,460,{caster:actor,...(!dodge?{victim:target}:{})});
     for(let i=0;i<multiCount;i++){
      if(i>0){await w(105);if(!valid())return;audio.sfx(move.type,'attack');}
      if(move.name!=='pin-missile')view.addFx(kind,mouth,{x:dest.x+(i%2?8:-8),y:dest.y},c,240,{moveName:move.name,moveType:move.type});
      if(reference){await w(140);if(!valid())return;if(finisher&&splitHitDamage(damage,multiCount)[i]>=target.hp&&!await anticipate())return;if(commitMultiHit(i,multiCount)&&target.hp<=0)break;}
      if(!reference&&i>0&&!dodge&&mult>0){view.burst?.(dest,c,8);view.damage(target,`${i+1} HITS!`,i===multiCount-1);}
     }
    }else if(typedRelease=queueAdaptiveAttack(view,a,mouth,dest,c,travel)){}
    else if(typedRelease=queueAirMartialFlight(view,a,mouth,dest,travel)){}
    else if(typedRelease=queueBattlegroundsAttackVfx(view,a,mouth,dest,c)){}
    else if(queueLiteralAttack(view,a,mouth,dest,c)){}
    else if(typedRelease=queueTypeFlight(view,a,mouth,dest,c,travel)){}
    else if(queueReferenceRanged(view,a,mouth,dest,c)){}
    else if(move.fx==='bolt'){view.addFx('anime-electric',mouth,dest,c,550,{miss:!!dodge});}
    else if(move.fx==='meteor'){view.addFx('anime-meteors',mouth,dest,c,750);}
    else if(['water','ice','grass'].includes(move.type)){view.addFx('element-'+move.type,mouth,dest,c,move.type==='ice'?550:move.type==='grass'&&move.fx==='beam'?580:520,{variant:move.name==='hydro-pump'?'hydro-pump':move.fx});}
    else if(move.fx==='ground'){view.addFx('fissure',launch,dest,c,250);view.addFx('ground',launch,dest,c,duration,{hero:heavy,moveName:move.name,moveType:move.type});}
    else if(move.name==='hydro-pump'&&actor.id===9){for(const offset of [-10,10])view.addFx('beam',{x:mouth.x+offset,y:mouth.y},dest,c,duration,{wide:heavy,moveName:move.name,moveType:move.type});}
    else view.addFx(kind,mouth,dest,c,duration,{wide:heavy,moveName:move.name,moveType:move.type});
    if(!summoned&&!conference&&!isFloodMove(move)&&!typedRelease)view.addFx('type-attack',mouth,dest,c,duration,{moveName:move.name,moveType:move.type,contact:false});
    if(!dodge)for(const e of (view.effects||[]).slice(effectStart))if(['beam','bolt','flame','element-water','element-ice','element-grass','anime-electric','type-attack'].includes(e.kind)){e.caster=actor;e.victim=target;}
    if(!beamMove&&!conferenceRanged(move))referenceRangedMotion(view,a,travel);
    if(isFloodMove(move)&&view.floodCarry){view.floodCarry.audio=audio;audio.cue?.(move.name==='muddy-water'?'mud-rush':'surf-rush',.7);}
    const resolveTravel=beamMove||conferenceRanged(move)||move.name==='hurricane'?0:dodge?Math.min(180,travel):isFloodMove(move)?floodContactDelay(view.floodCarry):move.name==='pin-missile'&&reference?0:travel;
    await w(Math.round(resolveTravel*.48));if(!valid())return;if(finisher&&!await anticipate())return;
    await w(Math.round(resolveTravel*.52));if(!valid())return;
    if(isFloodMove(move)&&!dodge&&mult>0){
     // Three small crest impacts share one damage budget and one attack/ability trigger.
     const count=Math.min(3,Math.max(1,damage));
     for(let i=0;i<count;i++){
      if(i){await w(190);if(!valid())return;}
      dest.x=target.pos.x;dest.y=target.pos.y;
      if(count===1)break;
      commitMultiHit(i,count);target.hitUntil=view.clock+.14;
      view.addFx('flood-stagger',target.pos,target.pos,c,170,{fighter:target,muddy:move.name==='muddy-water'});
      if(view.cinematic){view.shake=3+i;view.shakeDuration=.13;view.shakeRemaining=.13;}
      if(target.hp<=0)break;
     }
    }
   }
  }
  if(isFloodMove(move)){dest.x=target.pos.x;dest.y=target.pos.y;dx=dest.x-actor.pos.x;dy=dest.y-actor.pos.y;dist=Math.max(1,Math.hypot(dx,dy));nx=dx/dist;ny=dy/dist;}
  actor.charge=false;target.charge=false;
  if(actualMultiHits>1)referenceReadout(view,target,move.name==='fury-attack'?'HIT '+actualMultiHits+' TIMES!':actualMultiHits+' HIT COMBO!','#ffe1a1',40);
  // The preselected dodge and actual type multiplier determine the outcome, not the animation.
  if(!notifiedStrike)onStrike?.(a);trainerAttackResult(view,a);
  if(dodge){
   if(beamMove)beamRecharge(view,a);
   audio.sfx(move.type,'miss');
   if(target.id===445&&trainerFor(view,target.team)?.id==='cynthia'){view.burst?.(dest,'#e2c48c',16);view.damage(target,'SAND VEIL!');}
   else if(!reference)view.damage(target,'MISS');
   else referenceReadout(view,target,'MISS','#d9eeff',-26);
   log(title(target.name)+' dodges!');view.duelDodgeFollowup=true;return;
  }
  else if(mult===0){audio.synth?.('immune_null',.68);if(!reference)view.damage(target,'IMMUNE');log('It has no effect on '+title(target.name)+'.');}
  else{
   if(!finisher&&!await anticipate())return;
   if(!appliedMulti)target.hp=Math.max(0,target.hp-damage);holdAshFaint(view,target);if(target.hp<=0&&!shownPressureKO)view.onReplayImpact?.();target.faintAt=view.clock+(finisher?.58:.19);holdHurricaneFaint(view,target);if(drama)drama.phase='impact';
   const strength=hitStrength({move,damage,target,crit,finisher});strikeTerrain(view,{point:{x:target.pos.x,y:target.pos.y+28*trainerVisualScale(target)},strength:move.name==='rock-smash'?Math.max(.85,strength):strength,type:move.type,audio,fighter:target});queueArenaReaction(view,target.pos,c,strength);stampBattleHit(view,a,strength);beginHitReaction(view,a);if(move.name!=='hurricane'||finisher)view.impact(target,c,strength,{environment:!commonFinish&&!performance&&!conference,compact:(performance||conference)&&contact&&!finisher});queueCommonFinish(view,a);queueAirMartialImpact(view,a);view.updateHP(target);if(!appliedMulti)onDamage?.(damage,actor,target);if(!shownPressureKO)referenceImpact(view,a,appliedMulti?actualMulti:damage);literalImpact(view,a);conferenceImpact(view,a,rng);if(!queueThunderCrawl(view,a))stampThunderGroove(view,a);if(heavy||a.beamDisplaced||strength>=.85||['ground','rock'].includes(move.type))stampImpactCrater(view,target.pos,strength,target);
   if(!appliedMulti){if(reference)referenceReadout(view,target,String(damage),crit?'#ffe2a1':'#fff4cf');else view.damage(target,(crit?'CRIT ':'')+'−'+damage,crit);}if(!commonFinish&&!performance&&!conference)view.addFx('element-impact',dest,dest,c,500,{element:move.name==='muddy-water'?'mud':move.type});if(!summoned&&(!conference&&!commonFinish||crit||finisher)&&!contact&&(move.name==='shadow-ball'||finisher||crit||move.power>=110))view.addFx('ranged-detonate',dest,dest,c,380,{moveName:move.name,moveType:move.type,wide:heavy||crit||mult>=2});if(!conference&&!performance&&(crit||mult>=2)&&!heavy&&view.cinematic)view.addFx('shockwave',dest,dest,c,420);if(view.trainerMode){if(!commonFinish&&!performance&&!conference)view.addFx('ground-decal',dest,dest,c,2600,{element:move.name==='muddy-water'?'mud':move.type,behindFighters:true});setDuelWeather(view,move);noteKoStreakAndMomentum(view,actor,target,mult,damage,target.hp<=0);if(!view.clutchCuePlayed&&isClutchState(view)){view.clutchCuePlayed=true;audio.synth?.('clutch',.75);}}audio.sfx(move.type,'impact',strength,move);if(crit)audio.synth?.('crit_snap',.55);if(mult>1)audio.synth?.('super_hit',.46,.03);else if(mult<1)audio.synth?.('resisted',.4,.02);
   if(move.name==='ice-beam'){await w(480);if(!valid())return;}
   if(contact&&!finisher){await w(75);if(!valid())return;}
   const skid=field({x:dest.x+nx*(finisher?41:heavy?32:19),y:dest.y+ny*(finisher?41:heavy?32:19)},view);a.comboSkid=skid;if(!a.beamDisplaced&&!isHurricaneTrapping(view,target)){stampBattleMark(view,dest,skid,'skid',strength,target);view.addFx('skid-ground',dest,skid,'#cbbd9b',finisher?500:360,{behindFighters:true});step(view,target,skid,finisher?280:150,'recoil');}
   if(finisher&&view.cinematic){view.slowRemaining=.36;view.timeScale=.35;audio.duck?.(1100);}
   if(finisher){await w(300);if(!valid())return;}
   if(['fire','water','ice','electric'].includes(move.type))view.scar(dest,move.name==='muddy-water'?'mud':move.type);
   applySupportedRecoil(view,a,hpBefore-target.hp,audio,log);
   if(DRAIN_MOVES.has(move.name)&&hpBefore>target.hp&&actor.hp>0&&actor.hp<actor.max){const healed=Math.min(actor.max-actor.hp,Math.max(1,Math.round((hpBefore-target.hp)*.35)));actor.hp+=healed;view.updateHP(actor);referenceReadout(view,actor,'+'+healed,'#8ef5a2',-28);}
   if(actor.wildfireActive&&target.hp>1){const burn=Math.min(target.hp-1,12);target.hp-=burn;view.updateHP(target);view.damage(target,'WILDFIRE −'+burn);}
   log(`${appliedMulti?actualMulti:damage} damage.${crit?' Critical hit!':''}${mult>1?' Super effective!':mult<1?' Not very effective.':''}`);
  }
  if(beamMove)beamRecharge(view,a);
  actor.action=null;target.action=null;
  // Stay in the fight. Recover sideways from the impact rather than returning to starting slots.
  if(isFloodMove(move))step(view,actor,{x:actor.pos.x-nx*9,y:actor.pos.y},heavy?180:120);
  else if(!pursuePhysicalCombo(view,a,a.comboSkid||target.pos,contact))step(view,actor,{x:actor.pos.x+ny*side*(reference?40:19)-nx*9,y:actor.pos.y-nx*side*(reference?40:19)-ny*9},heavy?180:120);
  await w(heavy?145:95);if(!valid())return;
  if(target.hp<=0){
   if(!await finishHurricaneMotion(view,target,{wait:w,valid}))return;
   if(!await playAshPikachuRetreat(view,target,{wait:w,valid}))return;
   referenceReadout(view,target,(target.nickname||title(target.name)).toUpperCase()+' FAINTED!','#ffe5a1',-46);
   if(!view.pokemonOnly&&view.cinematic)view.faintTrainerFocus={team:target.team,start:view.noticeTime??view.presentationTime,timeBase:'notice',duration:4,from:{zoom:view._zoomNow||1,panX:view._panXNow||0,panY:view._panNow||0}};
   audio.sfx('normal','collapse');audio.cry(target.id,!!target.bundled);log((target.nickname||title(target.name))+' fainted!','ko');const next=view.fighters.find(p=>p.team===target.team&&p.reserve&&p.hp>0)||view.fighters.find(p=>p.team===target.team&&p.benched&&p.hp>0);await w(next?500:820);if(!valid())return;
   const recallBody=target.el?duelBody(target):null,liftOff=(target.surfLift||0)+(target.aerialLift||0),recallFrom=recallBody?{x:recallBody.x,y:recallBody.y-liftOff}:{x:target.pos.x,y:target.pos.y-18-liftOff};
   if(!next){view.duelFinalDefeat=target;view.onHighlight?.('Final KO','ko');}
   if(next){endDuelDrama(view,drama);if(!target.ashRetreatDone){audio.synth?.('recall_beam',.65,.12);audio.synth?.('ball_snap',.55,.78);}const pause=trainerRecallPause(view,target.team,next,w,valid,recallFrom,'ko',target);repositionDuringRecall(view,target.team,w,valid,target);if(!await pause)return;if(target.el&&target.retiredAt===undefined)view.retireFainted(target);next.slot=view.trainerTag?target.slot:0;log(title(next.name)+' enters as reinforcement for '+view.teamName(target.team)+'!');await view.spawnReinforcement(next,w,valid);}
   if(valid()&&live(actor)&&actor.id===658&&!actor.ashGreninja&&trainerFor(view,actor.team)?.id?.startsWith('ash'))await activateAshGreninja(view,actor,audio,w,valid,log);
  }else{
   if(target.id===658&&!target.ashGreninja&&target.hp<=target.max*.58&&trainerFor(view,target.team)?.id?.startsWith('ash'))await activateAshGreninja(view,target,audio,w,valid,log);
   if(target.id===6&&!target.wildfireActive&&target.hp<=target.max*.52&&trainerFor(view,target.team)?.id==='leon'){target.wildfireActive=true;view.message('G-MAX WILDFIRE!',1000,true);view.burst?.(target.pos,'#ff6e2e',24);audio.sfx('fire','attack');view.onHighlight?.('G-Max Wildfire','perk');log('Leon\'s Charizard ignites the stadium with G-Max Wildfire!');}
   if(valid()&&view.canLowHpMega?.(target)&&target.hp<=target.max*.58)await view.triggerLowHpMega?.(target,w,valid);
   if(valid()&&live(target)&&mult>=2&&target.hp<=target.max*.48&&!target.switchedIn&&rng()<.35){
    const counter=view.fighters.find(p=>p.team===target.team&&p.reserve&&p.hp>0&&actor.types.every(t=>effectiveness(t,p.types)<=1));
    if(counter){
     if(!reference)view.message('TACTICAL SWITCH!',850,true);view.onHighlight?.('Tactical Switch','switch');
     log(`${view.teamName(target.team)} recalls ${title(target.name)} for a tactical switch!`);audio.synth?.('recall_beam',.65);audio.synth?.('ball_snap',.55,.36);
     target.switchedOutAt=view.clock;
     const swBody=target.el?duelBody(target):null,swFrom=swBody?{x:swBody.x,y:swBody.y}:{x:target.pos.x,y:target.pos.y-18};
     const pause=trainerRecallPause(view,target.team,counter,w,valid,swFrom,'switch',target);repositionDuringRecall(view,target.team,w,valid);if(!await pause)return;
     target.switchedOutAt=undefined;target.benched=true;target.el?.remove();target.el=null;counter.slot=view.trainerTag?target.slot:0;counter.switchedIn=true;
     await view.spawnReinforcement(counter,w,valid);
    }
   }
  }
  if(valid()&&live(actor)&&view.canLowHpMega?.(actor)&&actor.hp<=actor.max*.58)await view.triggerLowHpMega?.(actor,w,valid);
  if(valid()&&live(actor)&&view.canMidEvolve?.(actor))await view.tryMidBattleEvolution?.(actor,w,valid);
 }finally{
  endDuelDrama(view,drama);view.duelBeamClash=null;if(view.duelContact===contactState)view.duelContact=null;view.trainerExchange=false;for(const p of [actor,target]){const trapped=isHurricaneTrapping(view,p);if(!valid()){p.ashFaintPending=false;p.ashRetreatRunning=false;}p.charge=false;p.action=null;p.duelAnimRate=1;if(!trapped){p.aerialLift=0;p.lean=0;}p.summoningCast=false;p.lastConferenceMove=p===actor?move.name:p.lastConferenceMove;p.conferenceRolling=false;p.aerialMotion=null;p.flyingHigh=false;if(p.el)p.el.style.visibility='';if(valid()&&!trapped)faceDuelOpponent(view,p);}
 }
}
