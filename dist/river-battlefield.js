import {trainerStancesFor} from './arena-layout.js?v=116';
import {drawGameProp} from './game-environment.js?v=116';
import {FLOOR_STYLES} from './game-environment-data.js?v=116';
export const riverCenter=x=>472+x*.19+Math.sin(x*.017)*28;
export const riverHalfWidth=x=>40+Math.sin(x*.021+1)*7;
export function isRiverWater(arena,x,y){return arena==='kalos-river'&&Math.abs(y-riverCenter(x))<riverHalfWidth(x)-3;}
// Stable seeded scatter: fewer trees, clear fight space, and no repeating border rows.
export function riverTreeLayout(seed=4821){
 let state=seed>>>0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;},trees=[];
 for(let attempt=0;trees.length<7&&attempt<300;attempt++){
  const side=trees.length%2,x=side?525+random()*13:2+random()*13,y=165+random()*725,size=1.35+random()*.25;
  if(Math.abs(y-riverCenter(x))<riverHalfWidth(x)+55||trees.some(p=>Math.abs(p.x-x)<35&&Math.abs(p.y-y)<92))continue;
  trees.push({x,y,size});
 }
 return trees.sort((a,b)=>a.y-b.y);
}
const riverTrees=riverTreeLayout();
function strip(c,extra){c.beginPath();for(let side=-1;side<=1;side+=2)for(let j=0;j<=46;j++){const x=side<0?j/46*540:540-j/46*540,y=riverCenter(x)+side*(riverHalfWidth(x)+extra)+(j%3-1)*1.4;j===0&&side<0?c.moveTo(x,y):c.lineTo(x,y);}c.closePath();}
export function drawRiverBattlefield(c,view){
 if(view.arena!=='kalos-river')return false;const kit=view.images?.['game-kit'];c.save();c.imageSmoothingEnabled=false;c.fillStyle='#203d32';c.fillRect(0,0,540,960);
 if(kit?.width){const row=Object.keys(FLOOR_STYLES).indexOf('forest');for(let y=0;y<960;y+=32)for(let x=0;x<540;x+=32)c.drawImage(kit,((x/32+y/32)%3)*16,row*16,16,16,x,y,32,32);}else{c.fillStyle='#5b7751';c.fillRect(0,0,540,960);}
 for(let i=0;i<145;i++){const x=(i*137)%540,y=(i*211)%960;c.globalAlpha=.18;c.fillStyle=i%3?'#a3af72':'#254936';c.fillRect(x,y,2+i%2,1);}c.globalAlpha=1;
 for(const stance of trainerStancesFor(view)){const y=stance.feet.y,cx=stance.feet.x;c.fillStyle='#8f8c64';c.beginPath();for(let i=0;i<13;i++){const a=i*Math.PI*2/13,r=29+(i*7)%9,x=cx+Math.cos(a)*r,yy=y-8+Math.sin(a)*r*.45;i?c.lineTo(x,yy):c.moveTo(x,yy);}c.closePath();c.fill();}
 strip(c,15);c.fillStyle='#8e9272';c.fill();strip(c,8);c.fillStyle='#b2b291';c.fill();strip(c,1);c.fillStyle='#355f66';c.fill();strip(c,-4);c.fillStyle='#437a7c';c.fill();
 c.save();strip(c,-5);c.clip();for(let i=0;i<100;i++){const x=(i*97)%540,y=riverCenter(x)-35+(i*29)%70;c.fillStyle=i%3?'#78a89c34':'#214d6260';c.fillRect(x,y,8+i%9,1);}
 c.strokeStyle='#88b7ac50';c.lineWidth=1;for(let side=-1;side<=1;side+=2){c.beginPath();for(let x=0;x<=540;x+=10){const y=riverCenter(x)+side*(riverHalfWidth(x)-6);x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}c.restore();
 if(kit?.width){for(const {x,y,size} of riverTrees)drawGameProp(c,kit,'tree',x,y,size);
  for(let i=0;i<21;i++){const x=28+(i*83)%490,side=i%2?1:-1,y=riverCenter(x)+side*(riverHalfWidth(x)+15+(i%3)*6);drawGameProp(c,kit,i%4?'rock':'grass',x,y,.8+(i%3)*.25);}
  for(const [x,dy,size] of [[217,-31,1.25],[241,-14,1.3],[269,3,1.5],[298,22,1.25],[322,36,1.1]])drawGameProp(c,kit,'rock',x,riverCenter(x)+dy,size);
  for(const [x,y] of [[65,330],[450,730],[95,790],[420,285]])drawGameProp(c,kit,'grass',x,y,1.4);
 }
 c.restore();return true;
}
export function drawRiverCurrent(c,view){
 if(view.arena!=='kalos-river'||!view.trainerMode)return;const t=view.cinematic?view.clock:0;c.save();strip(c,-4);c.clip();c.lineWidth=.9;
 for(let i=0;i<22;i++){const x=((i*71+t*(18+i%3*4))%580)-20,y=riverCenter(x)-29+(i*23)%58;c.globalAlpha=.16+(i%3)*.035;c.strokeStyle=i%3?'#b3d1bf':'#d3e0cc';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+7,y-2,x+15,y-.5);c.stroke();}
 for(const p of view.fighters||[]){if(!p.el||p.reserve||p.hp<=0||p.idleFlight||(p.aerialLift||0)+(p.surfLift||0)>10||!isRiverWater(view.arena,p.pos.x,p.pos.y+20))continue;const x=p.pos.x,y=p.pos.y+22,q=(t*2+(p.team||0)*.4)%1;c.globalAlpha=.3*(1-q);c.strokeStyle='#b8d5c4';c.beginPath();c.ellipse(x,y,9+q*10,3+q*3,0,.15,2.8);c.stroke();if(p.motion)for(let j=0;j<3;j++){c.fillStyle='#bfd7c6';c.globalAlpha=.3;c.fillRect(x+(j-1)*7,y-Math.sin(q*Math.PI)*5-j%2*2,1.5,2);}}
 c.restore();
}
