import {duelBody} from './duel-clearance.js?v=116';
import {trainerFor} from './trainer-rosters.js?v=116';
import {trainerStancesFor} from './arena-layout.js?v=116';
import {directionToward} from './pmd-animation.js?v=116';

export function ashPikachuCanRetreat(view,p){
 return !!view.trainerMode&&!view.pokemonOnly&&p.id===25&&trainerFor(view,p.team)?.id?.startsWith('ash');
}
export function holdAshFaint(view,p){
 if(p.hp<=0&&ashPikachuCanRetreat(view,p)&&!p.ashRetreatDone)p.ashFaintPending=true;
}
export function ashPikachuRestPoint(view,p){
 const feet=trainerStancesFor(view)[p.team].feet,b=duelBody(p);
 // Place the visible body beside Ash's feet, accounting for transparent sprite padding.
 return{x:feet.x+18+Math.min(14,b.w/2),y:feet.y-8-(b.y-p.pos.y)};
}
export async function playAshPikachuRetreat(view,p,{wait,valid}){
 if(!ashPikachuCanRetreat(view,p)||p.hp>0||p.ashRetreatDone||!p.el)return valid();
 const trainer=trainerStancesFor(view)[p.team],to=ashPikachuRestPoint(view,p),from={...p.pos};
 const duration=Math.max(620,Math.min(1450,Math.hypot(to.x-from.x,to.y-from.y)/.31));
 const state={fighter:p,trainer,from,to,start:view.clock,duration:duration/1000};
 view.ashPikachuRetreat=state;p.ashFaintPending=true;p.ashRetreatRunning=true;
 p.hitUntil=0;p.charge=false;p.action='Walk';p.aerialLift=0;p.surfLift=0;p.lean=0;
 p.direction=directionToward(from,to);p.presentationFacing=to.y<from.y?'back':'front';
 if(!p.mega&&!p.transformed)view.sprite(p.el.querySelector('img'),p.id,true,to.y<from.y);
 try{
  // A zero-HP presentation move, never a heal or an extra combat turn.
  view.move(p,to,duration,0,0,'linear');const motion=p.motion;
  await wait(duration);if(!valid()){if(p.motion===motion)p.motion=null;return false;}
  p.pos={...to};p.motion=null;p.ashRetreatRunning=false;p.ashFaintPending=false;p.ashRetreatDone=true;
  p.action=null;p.faintAt=view.clock;p.hitUntil=0;view.updateSprites();
  await wait(180);return valid();
 }finally{
  p.ashRetreatRunning=false;p.ashFaintPending=false;p.action=null;delete p.presentationFacing;
  if(view.ashPikachuRetreat===state)view.ashPikachuRetreat=null;
 }
}
