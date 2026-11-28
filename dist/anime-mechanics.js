import {beginMoveStance,beginMoveRelease} from './move-interaction.js?v=116';
import {queueReferenceRanged} from './reference-duel.js?v=116';
import {queueBattlegroundsStatusVfx} from './battlegrounds-vfx.js?v=116';
import {chooseAttack,attackDodgeChance,effectiveness,title,colors} from './engine.js?v=116';
import {arenaMoveMultiplier} from './arena-catalog.js?v=116';
import {trainerFor} from './trainer-rosters.js?v=116';
import {triggerTrainerCutIn} from './duel-showcase.js?v=116';
export const liveTrainer=p=>p.hp>0&&!p.reserve&&!p.benched;
export const STATUS_MOVES=[
 {name:'metal-sound',type:'steel',category:'status',power:0,fx:'sound'},
 {name:'stealth-rock',type:'rock',category:'status',power:0,fx:'hazard'},
 {name:'spikes',type:'ground',category:'status',power:0,fx:'hazard'},
 {name:'will-o-wisp',type:'fire',category:'status',power:0,fx:'status'},
 {name:'thunder-wave',type:'electric',category:'status',power:0,fx:'status'},
 {name:'confuse-ray',type:'ghost',category:'status',power:0,fx:'status'},
 {name:'leech-seed',type:'grass',category:'status',power:0,fx:'status'},
 {name:'poison-gas',type:'poison',category:'status',power:0,fx:'status'},
 {name:'sleep-powder',type:'grass',category:'status',power:0,fx:'status'},
 {name:'calm-mind',type:'psychic',category:'status',power:0,fx:'boost'},
 {name:'belly-drum',type:'normal',category:'status',power:0,fx:'boost'},
 {name:'double-team',type:'normal',category:'status',power:0,fx:'boost'},
 {name:'lock-on',type:'normal',category:'status',power:0,fx:'boost'}
];
const ABILITIES={130:'intimidate',59:'intimidate',373:'intimidate',398:'intimidate',727:'intimidate',208:'sturdy',306:'sturdy',227:'sturdy',76:'sturdy',232:'sturdy',553:'moxie',214:'moxie',804:'beast-boost',793:'beast-boost',794:'beast-boost',795:'beast-boost',796:'beast-boost',797:'beast-boost',798:'beast-boost',799:'beast-boost'};
const Z_NAMES={electric:'gigavolt-havoc',fire:'inferno-overdrive',water:'hydro-vortex',grass:'bloom-doom',ice:'subzero-slammer',normal:'breakneck-blitz',dragon:'devastating-drake',ghost:'never-ending-nightmare',fighting:'all-out-pummeling',psychic:'shattered-psyche',fairy:'twinkle-tackle',poison:'acid-downpour',ground:'tectonic-rage',flying:'supersonic-skystrike',bug:'savage-spin-out',rock:'continental-crush',dark:'black-hole-eclipse',steel:'corkscrew-crash'};
export function initAnimeBattle(view,options={}){
 view.animeOptions={depth:!!options.depth,showcase:options.showcase||'off',tag:!!options.tag,replay:!!options.replay};
 view.animeState={hazards:[{rocks:false,spikes:0},{rocks:false,spikes:0}],showcaseUsed:[false,false],turn:0};view.animePills=[];view.animeEmotes=[];
 for(const p of view.fighters){p.stages=[0,0,0,0,0,0];p.status=null;p.ability=options.depth?(p.ability||ABILITIES[p.id]||null):null;p.heldItem=options.depth?([25,658,461,94].includes(p.id)?'focus-sash':null):null;p.itemSpent=false;p.pendingSurvival=null;p.entryCount=0;p.teraType=null;p.originalTypes=null;}
}
export function animePill(view,p,text,color='#ffe3a0'){
 view.animePills??=[];view.animePills.push({p,text,color,start:view.clock,until:view.clock+1.5});view.animePills=view.animePills.slice(-8);
 view.animeEmotes??=[];view.animeEmotes.push({team:p.team,kind:/HP|BURN|PARAL|HAZARD/.test(text)?'sweat':'fist',start:view.clock,until:view.clock+1});view.onHighlight?.(text,'ability');
}
const stageScale=s=>s>=0?(2+s)/2:2/(2-s);
export function animeStat(p,index){let value=p.stats[index]*stageScale(p.stages?.[index]||0);if(index===5&&p.status==='paralysis')value*=.5;return value;}
export function animeDamage(actor,target,move,rng=()=>.5,crit=false,arena){
 const mult=move.name==='struggle'?1:effectiveness(move.type,target.types);if(!mult||!move.power)return 0;
 const physical=move.category==='physical',atk=animeStat(actor,physical?1:3),def=animeStat(target,physical?2:4),original=actor.originalTypes||actor.types;
 const stab=actor.teraType===move.type?(original.includes(move.type)?2:1.5):original.includes(move.type)?1.5:1;
 return Math.max(1,Math.floor(((22*move.power*atk/Math.max(1,def)/50)+2)*stab*mult*arenaMoveMultiplier(arena,move.type)*(crit?1.55:1)*(.82+rng()*.32)*(physical&&actor.status==='burn'?.5:1)));
}
export function chooseAnimeAttack(view,rng,cfg){
 if(!view.animeOptions?.depth){const a=chooseAttack(view.fighters,rng,cfg);if(a?.actor.teraType){const potential=(!a.dodge||a.sweepDamage!==undefined)?animeDamage(a.actor,a.target,a.move,rng,a.crit,view.arena):0;a.damage=a.dodge?0:potential;if(a.sweepDamage!==undefined)a.sweepDamage=potential;}return a;}
 const speeds=view.fighters.map(p=>p.stats),previousMoves=new Map(view.fighters.map(p=>[p.uid,p.lastMove]));let a;
 try{for(const p of view.fighters)p.stats=p.stats.map((v,i)=>i===5?animeStat(p,5):v);a=chooseAttack(view.fighters,rng,cfg);}finally{view.fighters.forEach((p,i)=>p.stats=speeds[i]);}
 if(!a)return null;const {actor,target}=a,state=view.animeState,baseMove=a.move.name;
 const candidates=STATUS_MOVES.filter(m=>actor.moves?.includes(m.name)&&(m.name!==actor.lastStatusMove||state.turn-(actor.statusTurn||0)>3)&&(
  m.name==='stealth-rock'?!state.hazards[target.team].rocks:
  m.name==='spikes'?state.hazards[target.team].spikes<3:
  m.name==='metal-sound'?view.referenceDuel&&target.stages[4]>-6:
  m.name==='confuse-ray'?!target.confused:
  m.name==='leech-seed'?!target.seeded&&!target.types.includes('grass'):
  m.name==='calm-mind'?(actor.stages[3]<4||actor.stages[4]<4):
  m.name==='belly-drum'?(actor.hp>actor.max*.55&&actor.stages[1]<6):
  m.name==='double-team'?!actor.evasionBoosted:
  m.name==='lock-on'?!actor.lockedOn:
  !target.status
 ));
 if(candidates.length&&rng()<.24){a.move=candidates[Math.floor(rng()*candidates.length)];a.damage=0;delete a.sweepDamage;a.dodge=false;a.crit=false;actor.lastStatusMove=a.move.name;actor.statusTurn=state.turn;}
 else{if(actor.moves?.includes('scald')&&previousMoves.get(actor.uid)!=='scald'&&rng()<.16){a.move={name:'scald',type:'water',power:80,category:'special',fx:'beam'};a.dodge=rng()<attackDodgeChance(a.move,cfg);}const beam=a.move.fx==='beam'&&a.move.category!=='physical'&&a.move.power>0,potential=(!a.dodge||beam)?animeDamage(actor,target,a.move,rng,a.crit,view.arena):0;a.damage=a.dodge?0:potential;if(a.dodge&&beam)a.sweepDamage=potential;else delete a.sweepDamage;}
 actor.lastMove=a.move.name;actor.recentMoves=[a.move.name,...(actor.recentMoves||[]).filter(n=>n!==a.move.name&&n!==baseMove)].slice(0,2);a.mult=a.move.name==='struggle'?1:effectiveness(a.move.type,target.types);return a;
}
export function survivingDamage(view,target,damage,defer=false){
 if(!view.animeOptions?.depth||damage<target.hp||target.hp!==target.max)return damage;
 if(target.ability==='sturdy'){if(defer)target.pendingSurvival={label:'STURDY · 1 HP'};else animePill(view,target,'STURDY · 1 HP');return Math.max(0,target.hp-1);}
 if(target.heldItem==='focus-sash'&&!target.itemSpent){if(defer)target.pendingSurvival={label:'FOCUS SASH · 1 HP',item:true};else{target.itemSpent=true;animePill(view,target,'FOCUS SASH · 1 HP');}return Math.max(0,target.hp-1);}
 return damage;
}
export function inflictAnimeStatus(view,p,status){
 if(p.hp<=0||p.status||status==='burn'&&p.types.includes('fire')||status==='paralysis'&&p.types.includes('electric')||status==='poison'&&(p.types.includes('poison')||p.types.includes('steel'))||status==='sleep'&&p.types.includes('grass'))return false;
 p.status=status;const lbl=status==='burn'?'WAS BURNED!':status==='paralysis'?'IS PARALYZED!':status==='poison'?'WAS POISONED!':status==='sleep'?'FELL ASLEEP!':status.toUpperCase();const col=status==='burn'?'#ffad69':status==='paralysis'?'#ffe777':status==='poison'?'#d88cff':'#a8d8ff';animePill(view,p,lbl,col);return true;
}
export function applyEntryHazards(view,p){
 if(!view.animeOptions?.depth)return 0;const h=view.animeState.hazards[p.team];
 const rocks=h.rocks?p.max/8*effectiveness('rock',p.types):0,spikes=!p.types.includes('flying')&&h.spikes?p.max*[0,1/8,1/6,1/4][h.spikes]:0,damage=Math.min(p.hp,Math.floor(rocks+spikes));
 if(damage>0){p.hp-=damage;view.updateHP?.(p);view.damage?.(p,'HAZARDS −'+damage);animePill(view,p,'ENTRY HAZARDS','#d8bea0');}return damage;
}
export async function animeEntry(view,p,wait,valid){
 if(!view.animeOptions?.depth||!valid())return;p.entryCount=(p.entryCount||0)+1;applyEntryHazards(view,p);
 if(p.hp>0&&p.ability==='intimidate'){
  animePill(view,p,'INTIMIDATE!');view.addFx('shockwave',p.pos,p.pos,'#c9d4ed',450,{behindFighters:true});for(const q of view.fighters.filter(q=>q.team!==p.team&&liveTrainer(q))){q.stages[1]=Math.max(-6,q.stages[1]-1);animePill(view,q,title(q.name).toUpperCase()+"'S ATTACK FELL!");}
 }
 if(p.hp<=0){p.faintAt=view.clock;await wait(230);}
}
export async function animeStatusTurn(a,ctx){
 const {view,wait,valid,audio,log,rng}=ctx,{actor,target,move}=a;view.duelBeat=(view.duelBeat||0)+1;view.trainerAttack=null;view.announce(actor,move,1200);audio.sfx(move.type,'charge');
 beginMoveStance(view,a,280);view.addFx('gather',actor.pos,actor.pos,colors[move.type],260);await wait(280);if(!valid())return;beginMoveRelease(view,a);
 if(move.name==='metal-sound'){queueReferenceRanged(view,a,view.mouth(actor,target),target.pos,colors.steel);await wait(420);if(!valid())return;}
 else{const vfxMs=queueBattlegroundsStatusVfx(view,a,audio);if(vfxMs>280){await wait(vfxMs-120);if(!valid())return;}}
 const tName=(target.nickname||title(target.name)).toUpperCase(),aName=(actor.nickname||title(actor.name)).toUpperCase();
 if(move.fx==='hazard'){const h=view.animeState.hazards[target.team];if(move.name==='stealth-rock')h.rocks=true;else h.spikes=Math.min(3,h.spikes+1);animePill(view,target,title(move.name)+' SET','#d8bea0');}
 else if(move.name==='metal-sound'){if(rng()<.85){target.stages[4]=Math.max(-6,target.stages[4]-2);animePill(view,target,'SP. DEF ↓↓',colors.steel);}else animePill(view,target,'MISSED');}
 else if(move.name==='confuse-ray'){target.confused=true;target.confuseTurns=3;animePill(view,target,`${tName} BECAME CONFUSED!`,'#df8fff');}
 else if(move.name==='leech-seed'){if(!target.types.includes('grass')){target.seeded=true;animePill(view,target,`${tName} WAS SEEDED!`,'#95f279');}else animePill(view,target,'NO EFFECT');}
 else if(move.name==='poison-gas'){if(rng()<.9){if(!inflictAnimeStatus(view,target,'poison'))animePill(view,target,'NO EFFECT');}else animePill(view,target,'MISSED');}
 else if(move.name==='sleep-powder'){if(rng()<.78){if(!inflictAnimeStatus(view,target,'sleep'))animePill(view,target,'NO EFFECT');else target.sleepTurns=2;}else animePill(view,target,'MISS');}
 else if(move.name==='calm-mind'){actor.stages[3]=Math.min(6,(actor.stages[3]||0)+1);actor.stages[4]=Math.min(6,(actor.stages[4]||0)+1);animePill(view,actor,`${aName}'S SP. ATK & SP. DEF ROSE!`,'#ffe680');}
 else if(move.name==='belly-drum'){if(actor.hp>actor.max*.5){const cut=Math.floor(actor.max*.5);actor.hp=Math.max(1,actor.hp-cut);actor.stages[1]=6;view.updateHP?.(actor);animePill(view,actor,`${aName} CUT ITS OWN HP AND MAXIMIZED ATTACK!`,'#ffb37a');}else animePill(view,actor,'FAILED');}
 else if(move.name==='double-team'){actor.evasionBoosted=true;animePill(view,actor,'EVASION ROSE!','#cfe5ff');}
 else if(move.name==='lock-on'){actor.lockedOn=true;animePill(view,target,'LOCKED ON!','#ff8090');}
 else if(move.name==='thunder-wave'&&effectiveness('electric',target.types)===0)animePill(view,target,'NO EFFECT');
 else if(rng()<(move.name==='will-o-wisp'?.85:.9)){if(!inflictAnimeStatus(view,target,move.name==='will-o-wisp'?'burn':'paralysis'))animePill(view,target,'NO EFFECT');}
 else animePill(view,target,'MISSED');
 log((actor.nickname||title(actor.name))+' uses '+title(move.name)+'!');view.onHighlight?.(title(move.name),'status');await wait(320);
}
export async function prepareAnimeShowcase(a,ctx){
 const {view,wait,valid,audio}=ctx,mode=view.animeOptions?.showcase,actor=a.actor;
 if(!mode||mode==='off'||view.animeState.showcaseUsed[actor.team]||actor.mega||actor.ashGreninja||a.move.category==='status'||a.dodge||a.mult===0||actor.hp>actor.max*.62&&view.duelBeat<4)return;
 const kind=mode==='auto'?(trainerFor(view,actor.team).region==='Alola'?'z':'tera'):mode;view.animeState.showcaseUsed[actor.team]=true;
 if(kind==='z'){const power=Math.max(140,Math.min(200,Math.round(a.move.power*1.55))),name=actor.id===25&&a.move.type==='electric'&&trainerFor(view,actor.team).id.startsWith('ash')?'10-million-volt-thunderbolt':Z_NAMES[a.move.type];a.damage=Math.max(1,Math.round(a.damage*power/a.move.power));a.move={...a.move,name,power,fx:a.move.type==='electric'?'bolt':'beam'};a.zMove=true;}
 else{actor.originalTypes=[...actor.types];actor.teraType=a.move.type;actor.types=[actor.teraType];a.damage=Math.round(a.damage*(actor.originalTypes.includes(a.move.type)?4/3:1.5));view.drawHUD?.();}
 triggerTrainerCutIn(view,{team:actor.team,title:kind==='z'?'Z-MOVE · FULL POWER!':'TERASTALLIZE!',subtitle:title(actor.name).toUpperCase(),color:colors[a.move.type],duration:1.05});
 view.addFx('gather',actor.pos,actor.pos,colors[a.move.type],700);view.addFx('shockwave',actor.pos,actor.pos,colors[a.move.type],700);audio.sfx(a.move.type,'charge');audio.cry?.(actor.id,!!actor.bundled);view.onHighlight?.(kind==='z'?'Z-Move: '+title(a.move.name):'Terastal: '+title(actor.name),'showcase');await wait(view.cinematic?750:120);return valid();
}
export function finishAnimeTurn(a,ctx){
 const {view,rng}=ctx;if(!view.animeOptions?.depth)return;
 const {actor,target,move}=a;
 if(!a.dodge&&a.mult>0&&target.hp>0&&move.name==='scald'&&rng()<.3)inflictAnimeStatus(view,target,'burn');
 if(target.hp<=0&&a.damage>0)boostAnimeKO(view,a.koOwner||actor);
 if(actor.status==='burn'&&actor.hp>0){const damage=Math.min(actor.hp,Math.max(1,Math.floor(actor.max/16)));actor.hp-=damage;view.updateHP?.(actor);view.damage?.(actor,'BURN −'+damage);if(actor.hp<=0)actor.faintAt=view.clock;}
 else if(actor.status==='poison'&&actor.hp>0){const damage=Math.min(actor.hp,Math.max(1,Math.floor(actor.max/12)));actor.hp-=damage;view.updateHP?.(actor);view.damage?.(actor,'PSN −'+damage);if(actor.hp<=0)actor.faintAt=view.clock;}
 if(actor.seeded&&actor.hp>0&&target.hp>0){const drain=Math.min(actor.hp,Math.max(1,Math.floor(actor.max/10)));actor.hp-=drain;target.hp=Math.min(target.max,target.hp+drain);view.updateHP?.(actor);view.updateHP?.(target);if(actor.pos&&target.pos)view.addFx?.('bg-leech-seed',actor.pos,target.pos,'#7ae868',480,{drainOnly:true});view.damage?.(target,'+'+drain);if(actor.hp<=0)actor.faintAt=view.clock;}
 if(actor.confused&&actor.hp>0){actor.confuseTurns=(actor.confuseTurns||1)-1;if(actor.confuseTurns<=0){actor.confused=false;animePill(view,actor,`${(actor.nickname||title(actor.name)).toUpperCase()} SNAPPED OUT OF IT!`,'#e8d8ff');}}
}

export function boostAnimeKO(view,actor){
 if(!view.animeOptions?.depth||!['moxie','beast-boost'].includes(actor.ability))return;const index=actor.ability==='moxie'?1:actor.stats.reduce((best,v,i)=>i>0&&v>actor.stats[best]?i:best,1);actor.stages[index]=Math.min(6,actor.stages[index]+1);animePill(view,actor,title(actor.ability).toUpperCase()+' · '+['HP','ATK','DEF','SPA','SPD','SPE'][index]+' ↑');
}

export function activateSurvival(view,p){const pending=p.pendingSurvival;if(!pending)return;if(pending.item)p.itemSpent=true;animePill(view,p,pending.label);p.pendingSurvival=null;}
