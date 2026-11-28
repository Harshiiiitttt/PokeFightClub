import {attackEase} from './attack-polish.js?v=116';
export function dashTrailPoint(e,t){const q=Math.max(0,Math.min(1,t)),u=attackEase(q,e.easing||'strike');return{x:e.from.x+(e.to.x-e.from.x)*u+Math.sin(q*Math.PI)*(e.curve||0),y:e.from.y+(e.to.y-e.from.y)*u-Math.sin(q*Math.PI)*(e.arc||0)};}
export function drawDuelApproach(c,e,t,view){
 if(e.kind==='dash-scuffs'){
  const dx=e.to.x-e.from.x,dy=e.to.y-e.from.y,d=Math.max(1,Math.hypot(dx,dy)),nx=dx/d,ny=dy/d,fade=Math.max(0,1-t);
  c.save();c.fillStyle='#242c3a';
  const count=Math.min(7,Math.max(3,Math.floor(d/22)));
  for(let i=0;i<count;i++){const u=(i+.5)/count,side=i%2?4:-4,px=e.from.x+dx*u-ny*side,py=e.from.y+dy*u+nx*side+22;c.globalAlpha=fade*.22;c.beginPath();c.ellipse(px,py,5,1.8,Math.atan2(dy,dx),0,Math.PI*2);c.fill();}
  c.restore();return true;
 }
 if(e.kind!=='approach-sweep')return false;if(!view.cinematic)return true;
 const dx=e.to.x-e.from.x,dy=e.to.y-e.from.y,d=Math.max(1,Math.hypot(dx,dy)),nx=dx/d,ny=dy/d,fade=Math.min(1,(1-t)*5);
 c.save();
 // Ordinary approaches use dust and air streaks, never copies of the live hurt/idle sprite.
 const {x,y}=dashTrailPoint(e,t);
 // Trailing directional tan dust puffs along the runner's vector.
 for(let i=0;i<5;i++){const u=Math.max(0,t-i*.075);if(u<=0)continue;const spread=(i%2?1:-1)*(3+i*1.5),point=dashTrailPoint(e,u),px=point.x-ny*spread,py=point.y+nx*spread+20;c.globalAlpha=fade*(1-i*.16)*.52;c.fillStyle=['silver','frost','shipwreck'].includes(view.arena)?(i%2?'#d8e7e9':'#a5bccc'):i%2?'#dfcfa8':'#bfa97d';c.beginPath();c.arc(px,py,3.5+i*1.1,0,Math.PI*2);c.fill();}
 c.strokeStyle='#ffffff';c.lineWidth=2*(1-t);c.globalAlpha=Math.max(0,1-t*1.6)*.6;
 c.beginPath();c.ellipse(e.from.x,e.from.y+24,10+t*44,4+t*15,0,0,Math.PI*2);c.stroke();
 c.strokeStyle=e.slash?'#e8f8f5':'#f2f7ff';c.lineWidth=e.slash?2.6:1.7;
 for(let i=0;i<6;i++){const side=i%2?1:-1,off=(9+i*3)*side;c.globalAlpha=fade*(.55-i*.06);c.beginPath();c.moveTo(x-nx*(28+i*5)-ny*off,y-ny*(28+i*5)+nx*off);c.quadraticCurveTo(x-nx*11-ny*(off+side*5),y-ny*11+nx*(off+side*5),x-ny*off,y+nx*off);c.stroke();}
 c.restore();return true;
}
