import {EXTENDED_WORLD} from './world-geometry.js?v=116';
import {surfaceBoundsFor} from './arena-layout.js?v=116';
import {FLOOR_STYLES,PROP_KIT} from './game-environment-data.js?v=116';
const keys=Object.keys(FLOOR_STYLES),wild=new Set(['crossing','hollow','cinder','shipwreck']);
function terrain(c,img,key,variant,x,y,size=32){const row=keys.indexOf(key);c.drawImage(img,(variant%3)*16,row*16,16,16,x,y,size,size);}
export function drawGameProp(c,img,name,x,feet,scale=2){const rect=PROP_KIT[name];if(!img||!rect)return false;const [sx,sy,w,h]=rect;c.drawImage(img,sx,sy,w,h,Math.round(x-w*scale/2),Math.round(feet-h*scale),w*scale,h*scale);return true;}
export function drawGameEnvironment(c,view){
 if(view.arena==='champion'||view.arena==='silver'||view.arena==='battlegrounds')return true;
 const img=view.images?.['game-kit'],style=FLOOR_STYLES[view.arena];if(!img?.width||!style)return false;const key=view.arena,[base,kind,decor]=style,isWorld=wild.has(key),bounds=view.extendedTerrain?EXTENDED_WORLD:surfaceBoundsFor(view),left=view.extendedTerrain?bounds.left:isWorld?0:bounds.left,right=view.extendedTerrain?bounds.right:isWorld?540:bounds.right,top=view.extendedTerrain?bounds.top:isWorld?0:bounds.top,bottom=view.extendedTerrain?bounds.bottom:isWorld?960:bounds.bottom;
 c.save();c.imageSmoothingEnabled=false;c.beginPath();c.rect(left,top,right-left,bottom-top);c.clip();
 c.fillStyle=base;c.fillRect(left,top,right-left,bottom-top);
 // Real game pixels replace the large blurred ground patches. Native colors are matched to each location.
 for(let y=top,row=0;y<bottom;y+=32,row++)for(let x=left,col=0;x<right;x+=32,col++)terrain(c,img,key,(row*7+col*11)%3,x,y);
 const path=(x,y,w=32,h=32,tone='moonlit')=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();for(let yy=y;yy<y+h;yy+=32)for(let xx=x;xx<x+w;xx+=32){terrain(c,img,tone,(Math.floor(xx/32)+Math.floor(yy/32))%3,xx,yy);c.fillStyle='#d5d2ad26';c.fillRect(xx+2,yy+1,27,1);c.fillStyle='#182d2f35';c.fillRect(xx+31,yy,1,32);c.fillRect(xx,yy+31,32,1);}c.restore();};
 if(key==='autumn'){for(let i=0;i<16;i++)path(24+i*32,380+Math.floor(i*.5)*32,32,48,'harbor');}
 if(key==='sakura'||key==='rainforest')for(let y=top+10,i=0;y<bottom-10;y+=32,i++)path(238+(key==='rainforest'?(i%3===0?0:4):0),y,64,30,key==='rainforest'?'forest':'harbor');
 if(key==='bamboo')for(let y=214,i=0;y<840;y+=64,i++)path(244+(i%2)*5,y,44,18,'harbor');
 if(key==='temple'||['spear','temporal','moonlit','eclipse','crystal'].includes(key)){
  c.strokeStyle='#101d2f22';c.lineWidth=1;for(let y=top;y<bottom;y+=32){c.beginPath();c.moveTo(left,y);c.lineTo(right,y);c.stroke();for(let x=left+((y/32|0)%2)*32;x<right;x+=64){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+32);c.stroke();}}
  for(let i=0;i<10;i++){const x=54+(i*97)%420,y=230+(i*73)%580;c.strokeStyle='#17283945';c.beginPath();c.moveTo(x,y);c.lineTo(x+5,y+5);c.lineTo(x+3,y+10);c.stroke();}
 }
 if(key==='crossing'){
  c.globalAlpha=.27;c.fillStyle='#b9b393';for(let y=0;y<960;y+=88){c.fillRect(264,y,2,24);c.fillRect(273,y+3,2,19);}c.globalAlpha=1;
  for(const [x,y] of [[52,390],[470,665]]){c.fillStyle='#152a32';c.fillRect(x,y,18,12);c.fillStyle='#657c80';for(let i=0;i<5;i++)c.fillRect(x+2+i*3,y+2,1,8);}
 }
 if(key==='rooftop'){
  c.strokeStyle='#a4bac122';c.lineWidth=1;for(let y=top;y<bottom;y+=48){c.beginPath();c.moveTo(left,y);c.lineTo(right,y);c.stroke();for(let x=left;x<right;x+=64)c.strokeRect(x+2,y+2,60,44);}
 }
 if(key==='shipwreck'||key==='cinder')for(let i=0;i<15;i++){
  const x=55+(i*83)%420,y=210+(i*117)%630;c.strokeStyle=key==='shipwreck'?(i%2?'#c7dfe26b':'#456d7952'):'#302b384d';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+12,y+5);c.lineTo(x+23,y+3);c.lineTo(x+29,y+12);c.stroke();
 }
 if(key==='cinder')for(const [x,y] of [[80,387],[450,599],[140,709],[400,288]]){c.strokeStyle='#352a31';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+19,y+7);c.lineTo(x+24,y+21);c.lineTo(x+42,y+28);c.stroke();}
 if(kind==='grass')for(let i=0;i<16;i++){const x=48+(i*109)%440,y=235+(i*83)%570;if(x>180&&x<360)continue;c.globalAlpha=.5;drawGameProp(c,img,i%4===0?'flower':'grass',x,y,1);c.globalAlpha=1;}
 c.restore();
 if(view.extendedTerrain)return true;
 // Native overworld foliage and props sit beyond the movement lane, at coherent pixel scales.
 c.save();c.imageSmoothingEnabled=false;
 if(['tree','autumn','pink','frost','night'].includes(decor)){
  const tree=decor==='tree'?'tree':decor;
  if(!isWorld){for(const side of [0,1]){const x=side?528:12;for(let y=224,i=0;y<bottom-4;y+=58,i++)drawGameProp(c,img,tree,x+(i%2?2:-2),y,1.35);}}
  else for(const x of [32,508])for(const y of [320,540,760])drawGameProp(c,img,'night',x,y,1.4);
  for(const x of [40,500])for(let i=0;i<9;i++){const y=250+i*68;drawGameProp(c,img,i%3?'grass':'flower',x,y,1.15);}
 }else if(decor==='shrub'){
  for(const x of [40,500])for(const y of [290,520,760]){drawGameProp(c,img,'shrub',x,y,1.3);drawGameProp(c,img,'grass',x+4,y+8,1);}
 }else if(decor==='city'){
  for(const x of key==='crossing'?[504]:[40,500])for(const y of [295,755])drawGameProp(c,img,'planter',x,y,1.3);
 }else{
  const rock=decor==='frost'||decor==='wreck'?'iceRock':decor==='basalt'?'basalt':'rock';
  for(const side of [0,1])for(let i=0;i<8;i++){const x=side?502+(i%2)*6:38-(i%2)*6,y=250+i*74;drawGameProp(c,img,rock,x,y,i%3===0?1.35:.95);if(['coast','ruins','temple'].includes(decor)&&i%3===0){c.globalAlpha=.55;drawGameProp(c,img,'grass',x+(side?-10:10),y+5,1);c.globalAlpha=1;}}
 }
 if(['forest','sakura','autumn','bamboo','rainforest'].includes(key))drawGameProp(c,img,'sign',42,420,1.35);
 if(key==='champion'){
  c.strokeStyle='#b3cdb58c';c.lineWidth=1.5;c.strokeRect(36,198,468,644);c.beginPath();c.moveTo(36,520);c.lineTo(504,520);c.stroke();c.beginPath();c.arc(270,520,92,0,Math.PI*2);c.stroke();c.beginPath();c.arc(270,520,19,0,Math.PI*2);c.stroke();
 }
 c.restore();return true;
}
