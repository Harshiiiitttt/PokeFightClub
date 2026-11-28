import {electricBoltPaths} from './lightning-path.js?v=116';
import {groundBoundsFor} from './arena-layout.js?v=116';
import {isRiverWater} from './river-battlefield.js?v=116';
import {trainerVisualScale} from './trainer-scale.js?v=116';
import {beamWidthAt} from './beam-identities.js?v=116';
export function resetBeamGrooves(view){view.beamGrooves=[];view.beamGrooveLayer=null;view.beamGrooveDirty=true;}
export function stampBeamGroove(view,e,ground){
 if(!ground)return;view.beamGrooves??=[];
 if(!e.groove){const {from,to}=ground;let soil=[90,85,70];try{soil=[...view.bg.getImageData(Math.round((from.x+to.x)/2),Math.round((from.y+to.y)/2),1,1).data].slice(0,3);}catch{}
  e.groove={bounds:groundBoundsFor(view),arena:view.arena,profile:e.profile,soil,samples:[],seed:(view.duelBeat||0)*79};view.beamGrooves.push(e.groove);
 }
 const m=e.groove,last=m.samples.at(-1),{from,to,frame}=ground;
 if(last&&Math.hypot(last.from.x-from.x,last.from.y-from.y)<3&&Math.hypot(last.to.x-to.x,last.to.y-to.y)<5)return;
 m.samples.push({from:{...from},to:{...to},contact:frame.contactDistance,bend:ground.bend||0,bendLength:ground.bendLength||0});m.stamp=null;view.beamGrooveDirty=true;
}
const noise=(seed,i)=>{const n=Math.sin(seed*1.7+i*19.31)*43758.5453;return n-Math.floor(n);};
export function stampThunderGroove(view,a){
 const {move,actor,target}=a;
 if(!view.trainerMode||a.dodge||a.mult<=0||move.type!=='electric'||!(move.power>0)||move.fx==='beam'||move.category==='physical'&&(target.idleFlight||(target.aerialLift||0)+(target.surfLift||0)>18))return;
 const at=a.groundImpact||{x:target.pos.x,y:target.pos.y+28*trainerVisualScale(target)},seed=(view.duelBeat||0)*79+Math.round(at.x+at.y),paths=[];
 const sky=move.name==='thunder',contact=move.category==='physical',from=a.groundSource||{x:actor.pos.x,y:actor.pos.y+28*trainerVisualScale(actor)},pointOnly=contact||actor.idleFlight||move.name==='discharge';
 const strike=a.electricEffect||(view.effects||[]).findLast(e=>e.kind==='anime-electric'&&e.caster===actor&&e.victim===target);
 if(!pointOnly)paths.push(...electricBoltPaths(from,at,strike?.strikeTick??9));
 for(let b=0;b<(sky?5:3);b++){const angle=noise(seed,b+20)*Math.PI*2,length=(sky?22:10)+noise(seed,b+30)*(sky?30:18),path=[{...at}];for(let j=1;j<=4;j++){const q=j/4,turn=angle+(noise(seed,b*5+j+40)-.5)*.55;path.push({x:at.x+Math.cos(turn)*length*q,y:at.y+Math.sin(turn)*length*q*.6});}paths.push(path);}
 let soil=[90,85,70];try{soil=[...view.bg.getImageData(Math.round(at.x),Math.round(at.y),1,1).data].slice(0,3);}catch{}
 view.beamGrooves??=[];view.beamGrooves.push({kind:'lightning',bounds:groundBoundsFor(view),arena:view.arena,soil,seed,paths,samples:[]});view.beamGrooveDirty=true;return view.beamGrooves.at(-1);
}
function lightningFootprint(c,m){
 c.lineCap='round';c.lineJoin='round';c.strokeStyle='#fff';for(const path of m.paths)for(let j=1;j<path.length;j++){c.lineWidth=Math.max(1.1,4.8-j/path.length*3);c.beginPath();c.moveTo(path[j-1].x,path[j-1].y);c.lineTo(path[j].x,path[j].y);c.stroke();}
}
function footprint(c,m,s){
 const dx=s.to.x-s.from.x,dy=s.to.y-s.from.y,len=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);c.save();c.translate(s.from.x,s.from.y);c.rotate(angle);
 for(const off of m.profile.jets?[-8,8]:[0]){c.beginPath();for(const sign of [-1,1])for(let j=0;j<=32;j++){const q=sign<0?j/32:1-j/32,x=14+(len-14)*q,w=beamWidthAt(m.profile,x,s.contact)*(m.profile.jets?.65:1),edge=Math.sin(j*2.8+m.seed)*1.25+Math.sin(j*.9+m.seed)*.8;c.lineTo(x,off+Math.sin(x/Math.max(1,s.bendLength||len)*Math.PI)*(s.bend||0)+sign*(w*.5+edge));}c.closePath();c.fill();}c.restore();
}
function grooveStamp(view,m){
 const cv=document.createElement('canvas');cv.width=540;cv.height=960;const c=cv.getContext('2d');c.fillStyle='#fff';if(m.kind==='lightning')lightningFootprint(c,m);else for(const s of m.samples)footprint(c,m,s);
 const image=c.getImageData(0,0,540,960),a=image.data,mask=new Uint8ClampedArray(a),soil=m.soil;
 // A textured shallow channel with a dark broken inner wall and sunlit displaced edge.
 const box=m.bounds||{left:22,right:518,top:274,bottom:812};for(let y=box.top;y<=box.bottom;y++)for(let x=box.left;x<=box.right;x++){const i=(y*540+x)*4;if(!mask[i+3])continue;if(isRiverWater(m.arena,x,y)){a[i+3]=0;continue;}const grain=Math.sin(x*12.9898+y*78.233+m.seed)*43758.5453,g=grain-Math.floor(grain),edgeTop=!mask[((y-2)*540+x)*4+3]||!mask[(y*540+x-2)*4+3],edgeBottom=!mask[((y+2)*540+x)*4+3]||!mask[(y*540+x+2)*4+3],strata=Math.sin(x*.67+y*.23)*Math.sin(x*.14-y*.39),shade=edgeTop?.28+g*.16:edgeBottom?1.15+g*.12:.38+g*.24+strata*.08;
  for(let k=0;k<3;k++)a[i+k]=Math.round(soil[k]*(m.kind==='lightning'?Math.min(shade,.26+g*.15):shade));a[i+3]=mask[i+3]*(m.kind==='lightning'?.76+g*.16:edgeTop?.56+g*.14:edgeBottom?.28+g*.16:.35+g*.17);if((edgeTop||edgeBottom)&&g<.13)a[i+3]*=.3;
 }
 c.putImageData(image,0,0);return cv;
}
export function drawBeamGrooves(c,view){
 if(!view.beamGrooves?.length)return;
 if(!view.beamGrooveLayer){view.beamGrooveLayer=document.createElement('canvas');view.beamGrooveLayer.width=540;view.beamGrooveLayer.height=960;view.beamGrooveDirty=true;}
 if(view.beamGrooveDirty){const layer=view.beamGrooveLayer.getContext?.('2d');if(!layer){view.beamGrooveDirty=false;return;}layer.clearRect(0,0,540,960);layer.save();layer.beginPath();const box=groundBoundsFor(view);layer.rect(box.left,box.top,box.right-box.left,box.bottom-box.top);layer.clip();for(const m of view.beamGrooves){m.stamp??=grooveStamp(view,m);if(m.stamp)layer.drawImage(m.stamp.native||m.stamp,0,0);}layer.restore();view.beamGrooveDirty=false;}
 c.drawImage(view.beamGrooveLayer.native||view.beamGrooveLayer,0,0);
}
