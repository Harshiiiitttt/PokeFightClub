// One real-time anticipation beat shared by simultaneous lethal hits.
export async function beforeFinishingHit(view,hits,{wait,valid,audio,color='#fff0c2'}){
 const fatal=hits.filter(h=>h.target.hp>0&&h.damage>=h.target.hp&&!h.protected);
 if(!fatal.length||!view.cinematic)return valid();
 if(view.finisherBeat){const beat=view.finisherBeat;for(const h of fatal)if(!beat.targets.includes(h.target))beat.targets.push(h.target);await beat.promise;return valid();}
 const beat={targets:fatal.map(h=>h.target),color,start:view.clock};
 view.finisherBeat=beat;view.timeScale=.22;audio.duck?.(700);
 beat.promise=(async()=>{try{await (view.waitForFinisher||wait)(460);}finally{if(view.finisherBeat===beat){view.finisherBeat=null;view.timeScale=1;}}})();
 await beat.promise;
 return valid();
}
export function drawFinishingHit(ctx,view){
 if(!view.finisherBeat)return;
 ctx.save();ctx.globalAlpha=.08;ctx.fillStyle='#0c101a';ctx.fillRect(0,0,540,960);ctx.restore();
}
