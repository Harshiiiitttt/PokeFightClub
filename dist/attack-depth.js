// Lightning stays behind both silhouettes; ordinary outgoing attacks cover both
// fighters. Surf alone keeps its rider on the water's surface.
export function effectBehindFighters(e){
 if(e.kind==='reference-flood')return false;
 const electric=e.kind==='anime-electric'||e.kind==='dynamic-thunder-crawl'||e.kind==='bolt'||e.kind==='attack-presence'&&e.type==='electric'&&!e.contact;
 return !!e.behindFighters||electric;
}
export function frontAttackers(view){
 const front=new Set();if(!view.trainerMode||view.matchIntro||view.trainerOutro||view.ending||view.phaseTransition)return front;
 for(const e of view.effects||[])if(e.kind==='reference-flood'&&view.clock>=e.start&&view.clock<e.start+e.duration&&e.rider?.el&&!e.rider.reserve&&!e.rider.benched)front.add(e.rider);
 return front;
}
export function applyAttackDepth(view){
 if(!view.trainerMode)return;const front=frontAttackers(view);
 for(const p of view.fighters)if(p.el)p.el.style.zIndex=front.has(p)?'1001':String(Math.round(p.pos?.y||0));
}
