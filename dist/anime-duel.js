import {tickConferenceTraps} from './conference-moves.js?v=116';
import {beginHitReaction} from './move-interaction.js?v=116';
import {prepareReferenceAttack} from './reference-duel.js?v=116';
import {choreographTrainerExchange} from './trainer-combat.js?v=116';
import {animePill,animeDamage,boostAnimeKO,liveTrainer,survivingDamage,activateSurvival,animeStatusTurn,prepareAnimeShowcase,finishAnimeTurn} from './anime-mechanics.js?v=116';
import {duelBody} from './duel-clearance.js?v=116';
import {trainerRecallPause} from './trainer-recall.js?v=116';
import {colors,title} from './engine.js?v=116';
const SPREAD=new Set(['earthquake','surf','heat-wave','rock-slide','blizzard','discharge','dazzling-gleam','muddy-water','hyper-voice']);
export async function ensureTrainerActives(view,ctx){
 const count=view.animeOptions?.tag?2:1;
 for(const team of [0,1])for(let tries=0;tries<12&&ctx.valid();tries++){
  const active=view.fighters.filter(p=>p.team===team&&liveTrainer(p));if(active.length>=count)break;
  const next=view.fighters.find(p=>p.team===team&&p.hp>0&&(p.reserve||p.benched));if(!next)break;
  const fallen=view.fighters.find(p=>p.team===team&&p.hp<=0&&!p.ashRetreatDone&&p.el&&!p.reserve&&!p.benched);
  const body=fallen?duelBody(fallen):null,from=body?{x:body.x,y:body.y}:fallen?.pos?{x:fallen.pos.x,y:fallen.pos.y-18}:null;
  if(fallen){view.retireFainted(fallen);ctx.log?.(title(fallen.name)+' fainted!','ko');}
  next.slot=[...Array(count).keys()].find(i=>!active.some(p=>p.slot===i))??0;
  if(!await trainerRecallPause(view,team,next,ctx.wait,ctx.valid,from,'ko'))return false;
  await view.spawnReinforcement(next,ctx.wait,ctx.valid);
 }
 return ctx.valid();
}
export async function runAnimeExchange(input,ctx){
 const {view,audio,wait,valid,rng,log}=ctx,opts=view.animeOptions;input=prepareReferenceAttack(input,ctx);
 if(!opts?.depth&&!opts?.tag&&(!opts?.showcase||opts.showcase==='off')){await choreographTrainerExchange(input,ctx);if(valid()){tickConferenceTraps(view,ctx);await ensureTrainerActives(view,ctx);}return;}
 const a={...input,move:{...input.move}};view.animeState.turn++;
 if(opts.depth&&a.actor.status==='sleep'){a.actor.sleepTurns=(a.actor.sleepTurns??1)-1;if(a.actor.sleepTurns>=0){animePill(view,a.actor,'FAST ASLEEP!','#a8d8ff');log((a.actor.nickname||title(a.actor.name))+' is fast asleep!');await wait(440);finishAnimeTurn({...a,damage:0},ctx);await ensureTrainerActives(view,ctx);return;}a.actor.status=null;animePill(view,a.actor,'WOKE UP!','#e8f7ff');}
 if(opts.depth&&a.actor.status==='paralysis'&&rng()<.25){a.actor.paralysisUntil=view.clock+.55;animePill(view,a.actor,'FULLY PARALYZED!','#ffe777');audio.sfx('electric','charge');log((a.actor.nickname||title(a.actor.name))+' cannot move!');await wait(480);finishAnimeTurn({...a,damage:0},ctx);await ensureTrainerActives(view,ctx);return;}
 if(opts.depth&&a.actor.confused&&rng()<.25){const selfDmg=Math.min(a.actor.hp-1,Math.max(4,Math.floor(a.actor.max*.08)));if(selfDmg>0){a.actor.hp-=selfDmg;view.updateHP?.(a.actor);view.damage?.(a.actor,'−'+selfDmg);}animePill(view,a.actor,'HURT IN CONFUSION!','#df8fff');audio.sfx('normal','impact',.35);await wait(440);finishAnimeTurn({...a,damage:0},ctx);await ensureTrainerActives(view,ctx);return;}
 if(a.actor.lockedOn){a.dodge=false;delete a.sweepDamage;a.actor.lockedOn=false;}else if(a.target.evasionBoosted&&!a.dodge&&a.move.category!=='status'&&rng()<.14){a.dodge=true;a.damage=0;}
 if(a.move.category==='status'){await animeStatusTurn(a,ctx);if(!valid())return;finishAnimeTurn(a,ctx);tickConferenceTraps(view,ctx);await ensureTrainerActives(view,ctx);return;}
 await prepareAnimeShowcase(a,ctx);if(!valid())return;
 const spread=opts.tag&&SPREAD.has(a.move.name),otherFoes=spread?view.fighters.filter(p=>p.team!==a.actor.team&&p!==a.target&&liveTrainer(p)):[];
 if(spread)a.damage=Math.floor(a.damage*.75);
 const plannedDamage=a.damage;a.damage=survivingDamage(view,a.target,a.damage,true);
 const ally=opts.tag?view.fighters.find(p=>p.team===a.actor.team&&p!==a.actor&&liveTrainer(p)):null;
 if(opts.tag){for(const p of view.fighters.filter(p=>liveTrainer(p)&&p!==a.actor&&p!==a.target)){const phase=view.animeState.turn*1.3+p.slot*2;view.move(p,{x:Math.max(82,Math.min(458,p.pos.x+Math.sin(phase)*14)),y:Math.max(390,Math.min(700,p.pos.y+Math.cos(phase)*8))},260);}}
 const comboMove=ally?.options.find(m=>m.power>0&&m.category==='special');const combo=ally&&comboMove&&!a.dodge&&a.mult>0&&rng()<.24;let impact=false;
 if(combo){ally.action='Shoot';view.addFx('gather',ally.pos,ally.pos,colors[comboMove.type],440,{behindFighters:true});animePill(view,ally,'PARTNER COMBO!',colors[ally.types[0]]);view.onHighlight?.('Partner Combo','combo');}
 try{
  await choreographTrainerExchange(a,{...ctx,onStrike:()=>{if(a.dodge)return;activateSurvival(view,a.target);const actor=a.actor;if(a.zMove){view.addFx('shockwave',a.target.pos,a.target.pos,colors[a.move.type],650);view.burst?.(a.target.pos,colors[a.move.type],32);view.shakeRemaining=.4;view.shakeDuration=.4;view.shake=18;}
   for(const p of otherFoes.filter(liveTrainer)){
    let dmg=Math.floor(animeDamage(actor,p,a.move,rng,a.crit,view.arena)*.75);dmg=survivingDamage(view,p,dmg);if(dmg<=0){animePill(view,p,'NO EFFECT');continue;}
    p.hp=Math.max(0,p.hp-dmg);p.faintAt=view.clock+.2;view.updateHP(p);beginHitReaction(view,{...a,target:p});view.impact(p,colors[a.move.type],.5);view.damage(p,'−'+dmg);view.addFx(a.move.fx==='ground'?'ground':'wave',actor.pos,p.pos,colors[a.move.type],400);ctx.onDamage?.(dmg,actor,p);if(p.hp<=0){boostAnimeKO(view,actor);view.onReplayImpact?.();}
   }
  },onDamage:(damage,actor,target)=>{
   ctx.onDamage?.(damage,actor,target);if(impact||target!==a.target)return;impact=true;
   if(combo&&liveTrainer(ally)){
    view.addFx('beam',view.mouth(ally,target),target.pos,colors[ally.types[0]],320,{wide:false});audio.sfx(ally.types[0],'attack');
    if(target.hp>0){const partnerMove=comboMove,extra=survivingDamage(view,target,Math.floor(animeDamage(ally,target,partnerMove,rng,false,view.arena)*.35));target.hp=Math.max(0,target.hp-extra);view.updateHP(target);view.damage(target,'COMBO −'+extra);ctx.onDamage?.(extra,ally,target);if(target.hp<=0){a.koOwner=ally;view.onReplayImpact?.();}}
   }
  }});
 }finally{a.target.pendingSurvival=null;if(ally)ally.action=null;}
 if(!valid())return;finishAnimeTurn(a,ctx);await ensureTrainerActives(view,ctx);
}
