import {stadiumCourtPath} from './stadium-architecture.js?v=116';
import {paintContinuousTerrain} from './terrain-continuity.js?v=116';
import {drawSteppedStands,isStadiumArena} from './stadium-venues.js?v=116';
import {WORLD_MARGIN,EXTENDED_WORLD} from './world-geometry.js?v=116';
import {FLOOR_STYLES} from './game-environment-data.js?v=116';
import {drawGameProp,drawGameEnvironment} from './game-environment.js?v=116';
import {ARENA_IDENTITIES,isNaturalArena,drawArenaIdentity} from './arena-identities.js?v=116';
import {riverCenter,riverHalfWidth} from './river-battlefield.js?v=116';
const hash=s=>[...s].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
const random=(seed,i)=>{const x=Math.sin(seed*.013+i*71.17)*43758.5453;return x-Math.floor(x);};
function place(canvas,m){Object.assign(canvas.style,{position:'absolute',inset:'auto',left:-m/540*100+'%',top:-m/960*100+'%',width:(540+2*m)/540*100+'%',height:(960+2*m)/960*100+'%',pointerEvents:'none'});}
export function configureWorldLayers(view){
 const m=view.trainerMode?WORLD_MARGIN:0;
 if(view.worldMargin!==m){
  view.worldMargin=m;
  for(const canvas of [view.canvas,view.entranceCanvas]){canvas.width=540+2*m;canvas.height=960+2*m;place(canvas,m);}
  view.ctx=view.canvas.getContext('2d');view.entranceCtx=view.entranceCanvas.getContext('2d');
 }
 if(!view.trainerMode){if(view.worldScenery)view.worldScenery.style.display='none';view.scenery.style.visibility='';return;}
 if(!view.worldScenery){const cv=document.createElement('canvas');cv.id='world-scenery';cv.width=540+2*m;cv.height=960+2*m;cv.style.zIndex='0';cv.setAttribute('aria-hidden','true');view.stage.querySelector('#battle-world').insertBefore(cv,view.scenery);view.worldScenery=cv;}
 place(view.worldScenery,m);view.worldScenery.style.display='block';view.scenery.style.visibility='hidden';
}
function river(c){
 for(const [extra,color] of [[15,'#8e9272'],[8,'#b2b291'],[1,'#355f66'],[-4,'#437a7c']]){c.beginPath();for(const side of [-1,1])for(let i=0;i<=86;i++){const x=side<0?-160+i*10:700-i*10,y=riverCenter(x)+side*(riverHalfWidth(x)+extra);if(side<0&&i===0)c.moveTo(x,y);else c.lineTo(x,y);}c.closePath();c.fillStyle=color;c.fill();}
}
export function buildWorldScenery(view){
 configureWorldLayers(view);if(!view.trainerMode)return;
 const c=view.worldScenery.getContext?.('2d');if(!c){view.worldScenery.style.display='none';view.scenery.style.visibility='';return;}const m=WORLD_MARGIN,key=view.arena,kit=view.images['game-kit'],natural=!isStadiumArena(key)&&isNaturalArena(key);
 const floor=FLOOR_STYLES[key]?key:key==='silver'?'frost':key==='kalos-river'?'forest':'champion',row=Object.keys(FLOOR_STYLES).indexOf(floor),style=FLOOR_STYLES[floor],seed=hash(key);
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,540+2*m,960+2*m);c.translate(m,m);c.imageSmoothingEnabled=false;c.fillStyle=natural?style[0]:key==='battlegrounds'?'#172039':'#344653';c.fillRect(-m,-m,540+2*m,960+2*m);
 const tileOffset=natural&&key!=='kalos-river'&&!['crossing','hollow','cinder','shipwreck'].includes(key)?10:0,tileStart=Math.floor((-m-tileOffset)/32)*32+tileOffset;
 const continuous=natural&&key==='kalos-river'&&paintContinuousTerrain(c,view,seed,random);
 if(natural&&key==='kalos-river'&&!continuous&&kit?.width)for(let y=-m;y<960+m;y+=32)for(let x=tileStart;x<540+m;x+=32){const v=Math.floor(random(seed,Math.floor(x/32)*73+Math.floor(y/32))*3);c.drawImage(kit,v*16,row*16,16,16,x,y,32,32);}
 if(natural&&key!=='kalos-river'){drawGameEnvironment(c,{...view,arena:key==='silver'?'frost':key,extendedTerrain:true});drawArenaIdentity(c,view);}
 if(!natural)drawSteppedStands(c,view);
 if(key==='kalos-river')river(c);
 if(natural&&key==='kalos-river'){
  // Discard the narrow old stone frame; the usable terrain continues into the wider world.
  view.worldCenter??=document.createElement('canvas');const center=view.worldCenter;center.width=540;center.height=960;const cc=center.getContext?.('2d');
  if(cc){cc.drawImage(view.scenery,0,0);cc.globalCompositeOperation='destination-in';const gx=cc.createLinearGradient(0,0,540,0);for(const [q,a] of [[0,0],[24/540,0],[64/540,1],[476/540,1],[516/540,0],[1,0]])gx.addColorStop(q,'rgba(0,0,0,'+a+')');cc.fillStyle=gx;cc.fillRect(0,0,540,960);const gy=cc.createLinearGradient(0,0,0,960);for(const [q,a] of [[0,0],[160/960,0],[196/960,1],[892/960,1],[928/960,0],[1,0]])gy.addColorStop(q,'rgba(0,0,0,'+a+')');cc.fillStyle=gy;cc.fillRect(0,0,540,960);c.drawImage(center,0,0);}else c.drawImage(view.scenery,24,160,492,768,24,160,492,768);
 }else if(!natural){c.save();stadiumCourtPath(c,key);c.clip();c.drawImage(view.scenery,43,190,454,676,43,190,454,676);c.restore();}
 const prop=ARENA_IDENTITIES[key]?.prop||(['forest','kalos-river'].includes(key)?'tree':'rock');
 if(natural&&kit?.width){
  const points=[];
  for(let i=0;i<180&&points.length<64;i++){
   const x=-m+20+random(seed,i*3)*(540+2*m-40),y=-m+40+random(seed,i*3+1)*(960+2*m-60);
   if(x>34&&x<506&&y>206&&y<880)continue;
   if(x>200&&x<340&&(Math.abs(y-218)<70||Math.abs(y-894)<70))continue;
   if(key==='kalos-river'&&Math.abs(y-riverCenter(x))<riverHalfWidth(x)+32)continue;
   if(points.some(p=>Math.hypot(p.x-x,p.y-y)<45))continue;points.push({x,y});
   const name=i%5===0?'grass':i%7===0?'flower':prop;c.save();c.globalAlpha=.95;drawGameProp(c,kit,name,x,y,name==='grass'||name==='flower'?1.2:1.25+random(seed,i+600)*.65);c.restore();
  }
 }
 view.worldSceneryKey=key;c.setTransform(1,0,0,1,0,0);
}
export function clearWorldEffects(view){
 const m=view.worldMargin||0;for(const c of [view.ctx,view.entranceCtx]){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,540+2*m,960+2*m);c.translate(m,m);}
}
export function drawWorldCanvas(c,canvas,view){const m=view.worldMargin||0;c.drawImage(canvas.native||canvas._native||canvas,-m,-m,540+2*m,960+2*m);}
export function worldSceneryBounds(){return{...EXTENDED_WORLD};}
