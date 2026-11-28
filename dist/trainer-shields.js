import {duelBody} from './duel-clearance.js?v=116';
import {trainerStancesFor} from './arena-layout.js?v=116';
import {beamFrame} from './cinematic-beams.js?v=116';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function closest(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,q=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/Math.max(1,dx*dx+dy*dy),0,1);return{x:a.x+dx*q,y:a.y+dy*q};}
export function trainerShieldThreat(view,team){
 if(view.pokemonOnly||!view.trainerMode||view.ending||view.matchIntro||view.referenceIntro||view.phaseTransition)return null;
 const feet=trainerStancesFor(view)[team].feet,center={x:feet.x,y:feet.y-29},now=view.clock||0,attack=view.trainerAttack;
 if(attack&&now<attack.until){const pair=[attack.actor,attack.target].filter(p=>p?.el&&!p.reserve&&!p.benched),engaged=view.duelContact||pair.some(p=>p.charge||['Attack','Shoot','SpAttack','Charge'].includes(p.action))||attack.impactAt!=null&&now-attack.impactAt<.35;
  if(engaged){const bodies=pair.map(duelBody),near=bodies.find(p=>Math.hypot(p.x-center.x,p.y-center.y)<122);if(near)return{point:near,weight:attack.impactAt!=null&&now-attack.impactAt<.2?.9:.45,source:'nearby-combat'};}
 }
 for(const e of view.effects||[]){if(now<e.start||now>e.start+e.duration)continue;let from=e.from,to=e.to,width=12;
  if(e.kind==='cinematic-beam'){const ray=beamFrame(view,e);from=ray.from;to=ray.end;width=e.profile.width*(e.profile.flame?1.8:.65);}
  else if(['beam','bolt','anime-electric','type-flight','reference-ranged','conference-hyper','flame','element-water'].includes(e.kind)){if(e.victim||e.target){const p=e.victim||e.target;to=duelBody(p);}width=e.kind==='flame'?25:12;}
  else if(['anime-meteors','literal-rock-slide','conference-rocks','dynamic-thunder-crawl'].includes(e.kind)){const victim=e.target||e.victim||(e.kind==='dynamic-thunder-crawl'?e.fighter:null),p=victim?duelBody(victim):to;if(p&&Math.hypot(p.x-center.x,p.y-center.y)<84)return{point:p,weight:1,source:'impact'};continue;}
  else continue;
  if(!from||!to)continue;const p=closest(center,from,to);if(Math.hypot(p.x-center.x,p.y-center.y)<43+width)return{point:p,weight:.9,source:'attack-path'};
 }
 const flood=view.floodCarry;if(flood?.riders?.some(p=>Math.hypot(p.pos.x-center.x,p.pos.y-center.y)<118))return{point:center,weight:.8,source:'wave'};
 const storm=view.activeHurricane;if(storm?.target&&Math.hypot(storm.target.pos.x-center.x,storm.target.pos.y-center.y)<130)return{point:storm.target.pos,weight:.75,source:'storm'};
 return null;
}
export const trainerNeedsShield=(view,team)=>!!trainerShieldThreat(view,team);
export function updateTrainerShields(view){
 if(view.pokemonOnly||!view.trainerMode)return;view.trainerShieldStates??=[];const now=view.clock||0;
 for(let team=0;team<2;team++){const threat=trainerShieldThreat(view,team);let s=view.trainerShieldStates[team];if(threat){if(!s||now-s.last>.4)s=view.trainerShieldStates[team]={start:now,last:now,hitAt:now};if(now-(s.hitAt??-99)>.38){s.hitAt=now;view.terrainAudio?.synth?.('el_psychic',.085);}s.last=now;s.point=threat.point;s.weight=threat.weight;s.source=threat.source;}}
}
export function drawTrainerShields(c,view){
 if(view.pokemonOnly||!view.trainerMode||view.trainerRecall||view.matchIntro||view.referenceIntro||view.phaseTransition||view.ending)return;
 for(const [team,stance] of trainerStancesFor(view).entries()){const s=view.trainerShieldStates?.[team];if(!s)continue;const now=view.clock||0,alpha=Math.min(1,(now-s.start+.02)/.09)*clamp(1-Math.max(0,now-s.last-.08)/.34,0,1);if(!alpha)continue;const x=stance.feet.x,y=stance.feet.y-29,r=11,pulse=clamp(1-(now-s.hitAt)/.34,0,1);c.save();
  for(let row=-2;row<=2;row++)for(let col=-2;col<=2;col++){if(Math.abs(col+row)>2)continue;const hx=x+Math.sqrt(3)*r*(col+row/2),hy=y+1.5*r*row,near=clamp(1-Math.hypot(hx-(s.point?.x||x),hy-(s.point?.y||y))/65,0,1),glow=pulse*(.2+near*.65);c.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;i?c.lineTo(hx+Math.cos(a)*r,hy+Math.sin(a)*r):c.moveTo(hx+Math.cos(a)*r,hy+Math.sin(a)*r);}c.closePath();c.fillStyle='#9addeb';c.globalAlpha=alpha*(.035+glow*.12);c.fill();c.globalAlpha=alpha*(.4+glow*.5);c.strokeStyle=glow>.5?'#f0fcff':'#a0d9ed';c.lineWidth=glow>.5?1.5:.85;c.stroke();}
  c.restore();
 }
}
