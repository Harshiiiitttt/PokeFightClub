const HIDDEN=new Set(['impact','hit-shards','shockwave','ground-decal','element-impact','ranged-detonate','brace-ground','literal-cracks','conference-fracture','conference-tracks','conference-trench','conference-x-scorch','conference-landing']);
// Hide obsolete flat effect stamps; textured scars are drawn by the persistent world layers.
const GROUND_MARKS=new Set(['impact-crater','battle-mark','attack-dust','skid-ground','ground-decal','conference-trench','conference-tracks','conference-x-scorch','conference-fracture','literal-cracks','brace-ground']);
export function drawCleanImpact(c,e,t,view){
 if(GROUND_MARKS.has(e.kind))return true;
 // Suppress obsolete straight floor tracks in every mode; textured ground damage is drawn separately.
 if(['conference-trench','conference-tracks','conference-x-scorch'].includes(e.kind))return true;
 if(!view.trainerMode)return false;
 if(HIDDEN.has(e.kind)||e.kind==='type-attack'&&e.contact)return true;
 if(e.kind==='battle-mark'&&e.mark?.kind==='skid')return true;
 if(e.kind!=='skid-ground')return false;
 // Local granular dust follows the feet; no floor rings or start-to-end guide lines.
 c.save();const q=Math.min(1,t*1.8),x=e.from.x+(e.to.x-e.from.x)*q,y=e.from.y+(e.to.y-e.from.y)*q+20;
 for(let i=0;i<7;i++){c.globalAlpha=(1-t)*.28;c.fillStyle=i%2?'#c6b18b':'#8e806a';c.fillRect(x+Math.sin(i*2.4)*t*16,y+Math.cos(i*2.4)*t*5-t*4,1.4+i%2,1.2);}
 c.restore();return true;
}
