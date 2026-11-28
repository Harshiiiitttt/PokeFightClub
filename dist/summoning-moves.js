export const isSummoningMove=move=>['hurricane','draco-meteor'].includes(move?.name);
export function queueSummonWindup(view,a,duration){
 if(!view.trainerMode||!isSummoningMove(a.move))return false;a.actor.summoningCast=true;
 view.addFx('summon-sky',a.target.pos,a.target.pos,a.move.name==='hurricane'?'#c0d6ee':'#e4bfed',duration,{summon:a.move.name});return true;
}
export function queueMeteorSummon(view,a,point,color){
 if(a.move.name!=='draco-meteor')return false;
 view.addFx('anime-meteors',{x:point.x,y:point.y-330},point,color,850,{moveName:a.move.name,summoned:true,miss:!!a.dodge});return true;
}
export function drawSummonEffect(c,e,t){
 if(e.kind!=='summon-sky')return false;if(t<0||t>=1)return true;
 const sky={x:e.to.x,y:Math.max(100,e.to.y-245)},alpha=Math.sin(t*Math.PI)*.45;c.save();c.globalAlpha=alpha;c.strokeStyle=e.color;c.fillStyle=e.color;c.lineWidth=1.2;
 for(let i=0;i<7;i++){const x=sky.x+Math.sin(i*2.4)*70,y=sky.y+Math.cos(i*2.4)*18;if(e.summon==='hurricane'){c.beginPath();c.ellipse(x,y,16+i%3*5,5+i%2*3,0,0,Math.PI*2);c.stroke();}else{c.fillRect(x,y,2,2);c.beginPath();c.moveTo(x-4,y-5);c.lineTo(x+2,y+7);c.stroke();}}
 c.restore();return true;
}
