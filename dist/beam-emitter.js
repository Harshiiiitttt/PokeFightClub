import {duelBody} from './duel-clearance.js?v=116';
import {trainerVisualScale} from './trainer-scale.js?v=116';
// Normalized mouth heights within the visible body, independent of transparent sheet padding.
export const MOUTH_PROFILES={
 3:[.71,.23,.52,.24],6:[.29,.18,.27,.30],9:[.36,.23,.32,.22],25:[.37,.22,.31,.23],
 94:[.56,.27,.42,.21],130:[.24,.18,.24,.28],149:[.28,.2,.27,.25],150:[.27,.2,.25,.2],
 181:[.31,.2,.28,.25],248:[.27,.2,.27,.25],254:[.25,.19,.24,.27],257:[.23,.18,.23,.22],
 260:[.38,.25,.34,.23],282:[.22,.18,.22,.16],373:[.3,.2,.29,.3],376:[.57,.28,.44,.24],
 382:[.41,.22,.34,.3],383:[.35,.24,.32,.27],384:[.29,.2,.28,.29],445:[.28,.2,.27,.25],
 448:[.26,.19,.25,.23],483:[.31,.19,.28,.27],484:[.28,.19,.26,.25],487:[.31,.2,.29,.23],
 658:[.26,.19,.25,.23],724:[.26,.19,.25,.18],890:[.26,.2,.26,.26]
};
export function spriteMouthBase(view,p,target){
 const b=duelBody(p),dx=target.pos.x-p.pos.x,dy=target.pos.y-p.pos.y,n=Math.max(1,Math.hypot(dx,dy)),nx=dx/n,ny=dy/n;
 const [front,back,side,reach]=MOUTH_PROFILES[p.id]||[.31,.21,.28,.22],v=((ny>=0?front:back)*Math.abs(ny)+side*Math.abs(nx))/Math.max(.001,Math.abs(nx)+Math.abs(ny));
 const x=b.x+nx*b.w*reach,y=b.y-b.h/2+b.h*v;
 const scale=trainerVisualScale(p),pivot={x:p.pos.x,y:p.pos.y+13.44*scale},rx=(x-pivot.x)*(p.reactX||1),ry=(y-pivot.y)*(p.reactY||1),angle=((p.lean||0)+(p.surfLean||0)+(p.clashLean||0)+(p.hitLean||0))*Math.PI/180;
 return{x:pivot.x+rx*Math.cos(angle)-ry*Math.sin(angle),y:pivot.y+rx*Math.sin(angle)+ry*Math.cos(angle)};
}
