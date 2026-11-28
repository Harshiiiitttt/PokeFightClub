import {cameraBoundsFor} from './arena-layout.js?v=116';
import {duelBody} from './duel-clearance.js?v=116';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function duelCameraFrame(view){
 const active=view.fighters.filter(p=>p.el&&(p.hp>0||p.ashFaintPending||p.hp<=0&&view.clock<(p.faintAt||0)||(p.beamPush||view.activeHurricane?.target===p&&!view.activeHurricane.miss)&&view.clock<(p.faintAt||0))&&!p.reserve&&!p.benched);if(active.length<2)return null;
 const boxes=active.map(p=>{const b=duelBody(p),lift=(p.aerialLift||0)+(p.surfLift||0);return{left:b.x-b.w/2,right:b.x+b.w/2,top:b.y-lift-b.h/2,bottom:b.y-lift+b.h/2};});
 const storm=view.activeHurricane;
 if(storm?.center&&view.clock-storm.start<storm.duration*.83){
  const {x,y}=storm.center;
  boxes.push({left:x-69,right:x+69,top:y-210,bottom:y+30});
 }
 const left=Math.min(...boxes.map(b=>b.left))-24,right=Math.max(...boxes.map(b=>b.right))+24,top=Math.min(...boxes.map(b=>b.top))-34,bottom=Math.max(...boxes.map(b=>b.bottom))+28;
 const attack=view.trainerAttack,live=attack&&view.clock<attack.until,impact=live&&attack.impactAt!=null&&view.clock-attack.impactAt<.3,contact=live&&view.referenceShot?.contact;
 const impactAge=live&&attack.impactAt!=null?view.clock-attack.impactAt:Infinity,charge=live&&attack.actor.charge,recoil=impactAge>=.12&&impactAge<1.6||active.some(p=>p.beamPush),charging=charge?1.46+clamp((view.clock-attack.start)/.55,0,1)*.15:1.46;
 // Gradual shot changes: zoom tightly onto the two battling Pokémon, hold on impact, release slightly into knockback.
 const release=clamp((impactAge-.12)/.72,0,1),settle=release*release*(3-2*release);
 const closeSpan=Math.hypot(right-left,bottom-top)<290;
 const baseTrack=closeSpan?1.64:1.48,activeZoom=contact?1.76:impact?1.72:closeSpan?1.66:1.54;
 const desired=view.activeHurricane?1.44:view.duelBeamClash?1.44:view.trainerTag?1.28:view.floodCarry?1.32:recoil?(charge?1.28-settle*.14:1.33-.16*settle):charge?charging:live?activeZoom:baseTrack;
 let zoom=clamp(Math.min(desired,506/Math.max(1,right-left),642/Math.max(1,bottom-top)),.82,1.82);
 let cx=(left+right)/2,cy=(top+bottom)/2;
 if(live&&!view.trainerTag){
  const a=duelBody(attack.actor),b=duelBody(attack.target),lead=impact?.6:attack.actor.charge?.4:.5;
  const ax=a.x,ay=a.y-(attack.actor.aerialLift||0)-(attack.actor.surfLift||0),bx=b.x,by=b.y-(attack.target.aerialLift||0)-(attack.target.surfLift||0);
  cx=ax*(1-lead)+bx*lead;cy=ay*(1-lead)+by*lead;
 }
 // Anticipate committed movement a little, rather than chasing every footstep.
 const lead=active.reduce((v,p)=>{const m=p.motion;if(!m||m.flood)return v;const remaining=Math.max(.016,m.start+m.duration-view.clock),horizon=Math.min(.09,remaining);v.x+=clamp((m.to.x-p.pos.x)/remaining*horizon,-18,18)/active.length;v.y+=clamp((m.to.y-p.pos.y)/remaining*horizon,-18,18)/active.length;return v;},{x:0,y:0});
 cx+=lead.x;cy+=lead.y;
 // Ignore tiny pose-driven zoom changes; immediately widen when bodies need room.
 const prior=view._cameraLens;
 if(prior&&view.clock>=prior.at&&view.clock-prior.at<.12&&Math.abs(zoom-prior.zoom)<.025&&zoom>=prior.zoom)zoom=prior.zoom;
 view._cameraLens={zoom,at:view.clock};
 // Fit the visible bodies, including elevated poses, into the region between the two HUD corners.
 const minX=8-270-(left-270)*zoom,maxX=532-270-(right-270)*zoom,minY=154-480-(top-480)*zoom,maxY=814-480-(bottom-480)*zoom;
 const px=minX<=maxX?clamp((270-cx)*zoom,minX,maxX):(minX+maxX)/2,py=minY<=maxY?clamp(4+(480-cy)*zoom,minY,maxY):(minY+maxY)/2;
 if(impactAge<.12){let hold=view._cameraImpactHold;if(!hold||hold.attack!==attack||hold.at!==attack.impactAt)hold=view._cameraImpactHold={attack,at:attack.impactAt,zoom:view._zoomNow||zoom,x:view._panXNow??px,y:view._panNow??py};return{...safeCameraPose(Math.min(zoom,hold.zoom),clamp(hold.x,Math.min(minX,maxX),Math.max(minX,maxX)),clamp(hold.y,Math.min(minY,maxY),Math.max(minY,maxY)),0,0,cameraBoundsFor(view)),phase:'impact-hold',bounds:{left,right,top,bottom}};}
 return{...safeCameraPose(zoom,px,py,0,0,cameraBoundsFor(view)),phase:recoil?'knockback':charge?'charge':'track',bounds:{left,right,top,bottom}};
}
export function safeCameraPose(zoom,x,y,shakeX=0,shakeY=0,bounds={left:0,right:540,top:0,bottom:960}){
 // Subpixel overscan prevents a seam at the authored map edge during shake/scaling.
 const inset=.75;bounds={left:bounds.left+inset,right:bounds.right-inset,top:bounds.top+inset,bottom:bounds.bottom-inset};
 const minimum=Math.ceil(Math.max(bounds.left<0||bounds.top<0?.76:1,540/(bounds.right-bounds.left),960/(bounds.bottom-bounds.top))*10000)/10000,z=Number(Math.max(minimum,zoom||1).toFixed(4)),loX=270-(bounds.right-270)*z,hiX=-270-(bounds.left-270)*z,loY=480-(bounds.bottom-480)*z,hiY=-480-(bounds.top-480)*z;
 const panX=clamp(x||0,Math.min(loX,hiX),Math.max(loX,hiX)),panY=clamp(y||0,Math.min(loY,hiY),Math.max(loY,hiY));
 return{zoom:z,panX,panY,shakeX:clamp(panX+shakeX,Math.min(loX,hiX),Math.max(loX,hiX))-panX,shakeY:clamp(panY+shakeY,Math.min(loY,hiY),Math.max(loY,hiY))-panY};
}
export function constrainTrainerCamera(view){
 if(!view.trainerMode)return;
 const p=safeCameraPose(view._zoomNow,view._panXNow,view._panNow,view.cameraShakeX,view.cameraShakeY,cameraBoundsFor(view));
 view._zoomNow=p.zoom;view._panXNow=p.panX;view._panNow=p.panY;view.cameraShakeX=p.shakeX;view.cameraShakeY=p.shakeY;
}

// Percent translations preserve the logical camera at every preview/display size.
export function worldCameraTransform(view){const x=((view.cameraShakeX||0)+(view._panXNow||0))/540*100,y=((view.cameraShakeY||0)+(view._panNow||0))/960*100,z=view._zoomNow||1;return 'translate('+x.toFixed(6)+'%,'+y.toFixed(6)+'%)'+(Math.abs(z-1)<.0001?'':' scale('+z.toFixed(4)+')');}

// Follow Pikachu home without losing Ash above/below the HUD safe area.
export function ashRetreatCameraFrame(view){
 const s=view.ashPikachuRetreat;if(!s||!s.fighter?.el)return null;
 const p=s.fighter,b=duelBody(p),t=s.trainer.feet;
 const left=Math.min(b.x-b.w/2,t.x-20)-24,right=Math.max(b.x+b.w/2,t.x+20)+24;
 const top=Math.min(b.y-b.h/2,t.y-40)-18,bottom=Math.max(b.y+b.h/2,t.y)+22;
 const near=1-clamp(Math.hypot(p.pos.x-t.x,p.pos.y-t.y)/220,0,1),intent=1.4+near*.95;
 const z=clamp(Math.min(intent,500/(right-left),620/(bottom-top)),1,2.25);
 const cx=(left+right)/2,cy=(top+bottom)/2;
 return safeCameraPose(z,(270-cx)*z,4+(480-cy)*z,0,0,cameraBoundsFor(view));
}
