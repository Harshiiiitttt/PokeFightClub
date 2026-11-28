import {DUEL_FIELD,FLOOD_FIELD,duelFieldFor,floodFieldFor} from './arena-layout.js?v=116';
import {trainerVisualScale} from './trainer-scale.js?v=116';
export function duelBody(p){const d=p.el?.querySelector('canvas')?.dataset,s=trainerVisualScale(p);return{x:p.pos.x,y:p.pos.y+(Number(d?.bodyTop)||-60)*s+(Number(d?.bodyHeight)||65)*s/2,w:(Number(d?.bodyWidth)||65)*s,h:(Number(d?.bodyHeight)||65)*s};}
export const duelClearanceMargin=view=>view.duelContact?3:7;
export function duelContactPoint(actor,target){
 const a=duelBody(actor),b=duelBody(target),dx=target.pos.x-actor.pos.x,dy=target.pos.y-actor.pos.y,d=Math.max(1,Math.hypot(dx,dy)),nx=dx/d,ny=dy/d;
 let lo=0,hi=d;
 // Approach along the actual body bounds, rather than stopping at a generic sprite radius.
 for(let i=0;i<24;i++){const t=(lo+hi)/2,overlap=Math.abs(a.x+nx*t-b.x)<(a.w+b.w)/2+3&&Math.abs(a.y+ny*t-b.y)<(a.h+b.h)/2+3;if(overlap)hi=t;else lo=t;}
 return{x:actor.pos.x+nx*lo,y:actor.pos.y+ny*lo};
}
function shift(p,axis,amount,view){const bounds=p.floodEdge?floodFieldFor(view):duelFieldFor(view),min=axis==='x'?bounds.left:bounds.top,max=axis==='x'?bounds.right:bounds.bottom,delta=Math.max(min,Math.min(max,p.pos[axis]+amount))-p.pos[axis];p.pos[axis]+=delta;if(p.motion){p.motion.from[axis]+=delta;p.motion.to[axis]+=delta;}return delta;}
export function keepDuelSeparation(view){
 if(!view.trainerMode||view.matchIntro||view.ending||view.phaseTransition)return;
 const fighters=view.fighters.filter(p=>!p.reserve&&!p.benched&&!p.burrowing&&p.hp>0&&p.el);if(fighters.length<2)return;
 for(let pass=0;pass<(fighters.length>2?6:1);pass++)for(let i=0;i<fighters.length;i++)for(let j=i+1;j<fighters.length;j++){
 const a=fighters[i],b=fighters[j],aa=duelBody(a),bb=duelBody(b);if(a.idleFlight)aa.y-=a.aerialLift||0;if(b.idleFlight)bb.y-=b.aerialLift||0;const dx=bb.x-aa.x,dy=bb.y-aa.y;
 const contact=view.duelContact,margin=contact&&((contact.actor===a&&contact.target===b)||(contact.actor===b&&contact.target===a))?3:7,needX=(aa.w+bb.w)/2+margin-Math.abs(dx),needY=(aa.h+bb.h)/2+margin-Math.abs(dy);if(needX<=0||needY<=0)continue;
 const axis=needX<needY?'x':'y',amount=axis==='x'?needX:needY,sign=(axis==='x'?dx:dy)>=0?1:-1;
 const movedA=Math.abs(shift(a,axis,-sign*amount/2,view)),movedB=Math.abs(shift(b,axis,sign*(amount-movedA),view));if(movedA+movedB<amount)shift(a,axis,-sign*(amount-movedA-movedB),view);
 }
 for(const p of fighters){p.el.style.left=p.pos.x/540*100+'%';p.el.style.top=(p.pos.y-(p.surfLift||0)-(p.aerialLift||0))/960*100+'%';}
}
