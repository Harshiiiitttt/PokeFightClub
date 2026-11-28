import {trainerVisualScale} from './trainer-scale.js?v=116';
import {title,colors} from './engine.js?v=116';
export function announceMove(view,p,move,duration=1800){
 view.moveLabels??=new Map();
 const label={p,text:title(move.name),type:move.type,color:colors[move.type]||colors.normal,until:view.clock+duration/1000};
 view.moveLabels.set(p.uid,label);return label;
}
// Keep the new type-colored typography, anchored above the actual user of the move.
export function trainerMoveAnchor(view,p,width=150){
 const scale=trainerVisualScale(p),top=(Number(p.el?.querySelector('canvas')?.dataset?.bodyTop)||-55)*scale,lift=(p.surfLift||0)+(p.aerialLift||0),z=view._zoomNow||1;
 const rawX=270+(p.pos.x-270)*z+(view._panXNow||0)+(view.cameraShakeX||0),rawY=480+(p.pos.y-lift+top-480)*z+(view._panNow||0)+(view.cameraShakeY||0)-20;
 const x=Math.max(width/2+8,Math.min(532-width/2,rawX)),ceiling=x-width/2<270?152:30,floor=x+width/2>270?800:930;
 return{x,y:Math.max(ceiling,Math.min(floor,rawY)),rawX,rawY};
}
export function drawTrainerMoveLane(c,view){
 if(!view.trainerMode||view.trainerTag||!view.moveLabels||view.matchIntro||view.trainerOutro||view.editedOutro)return;
 c.save();c.font='italic 900 17px "Space Grotesk",Inter,sans-serif';c.textBaseline='middle';c.textAlign='center';const occupied=[];
 for(const [uid,l] of view.moveLabels){
  const p=l.p;if(!p.pos||p.hp<=0||p.reserve||p.benched||p.retiredAt!==undefined||view.clock>=l.until){view.moveLabels.delete(uid);continue;}
  const text=l.text+'!',w=Math.min(230,Math.max(94,c.measureText(text).width+24)),a=trainerMoveAnchor(view,p,w);let {x,y}=a;
  if(occupied.some(r=>Math.abs(x-r.x)<(w+r.w)/2+4&&Math.abs(y-r.y)<32))y=Math.max(152,y-34);occupied.push({x,y,w});
  c.fillStyle=l.color;c.beginPath();c.roundRect(x-w/2-2,y-15,w+4,30,12);c.fill();c.fillStyle='#fffbed';c.beginPath();c.roundRect(x-w/2,y-13,w,26,10);c.fill();c.fillStyle='#16202b';c.fillText(text,x,y+1,w-20);
 }
 c.restore();
}
export function drawMoveLabels(c,view){
 if(!view.moveLabels||view.trainerMode&&!view.trainerTag)return;
 const occupied=[];c.save();c.font=view.trainerMode?'italic 700 12px "Space Grotesk",Inter,sans-serif':'bold 10px monospace';c.textAlign='center';c.textBaseline='middle';
 for(const [uid,l] of view.moveLabels){
  const p=l.p;if(view.clock>=l.until||p.hp<=0||p.retiredAt!==undefined||!p.pos){view.moveLabels.delete(uid);continue;}
  const bodyTop=(Number(p.el?.querySelector('canvas')?.dataset?.bodyTop)||-55)*(p.trainerDuel?trainerVisualScale(p):1),width=Math.min(190,c.measureText(l.text).width+20),anchor={x:p.pos.x,y:p.pos.y-(p.surfLift||0)+bodyTop-17};
  let x=Math.max(width/2+8,Math.min(532-width/2,anchor.x)),y=Math.max(143,Math.min(820,anchor.y)),found=false;
  for(const offset of [0,22,44,66,88,110]){for(const shift of [0,-85,85]){const cx=Math.max(width/2+8,Math.min(532-width/2,anchor.x+shift)),cy=Math.max(143,Math.min(820,anchor.y-offset));if(!occupied.some(r=>Math.abs(r.x-cx)<(r.width+width)/2+4&&Math.abs(r.y-cy)<22)){x=cx;y=cy;found=true;break}}if(found)break}
  occupied.push({x,y,width});
  if(Math.abs(x-anchor.x)>8||Math.abs(y-anchor.y)>8){c.globalAlpha=.7;c.strokeStyle=l.color;c.lineWidth=1;c.beginPath();c.moveTo(x,y+10);c.lineTo(anchor.x,anchor.y+10);c.stroke();c.globalAlpha=1;}
  c.fillStyle='#101523f0';c.strokeStyle=l.color;c.lineWidth=1.5;c.beginPath();c.roundRect(x-width/2,y-10,width,20,4);c.fill();c.stroke();c.fillStyle=l.color;c.fillText(l.text,x,y+.5,width-12);
 }
 c.restore();
}
