import {arenaEffectVisibility} from './presentation-polish.js?v=116';
import {drawSurfaceFinish} from './arena-detailing.js?v=116';
const arena=(label,mood,weather)=>({name:label.toUpperCase(),label,image:'',mood,weather:'✦ '+weather+' · NEUTRAL FIELD',weatherEffect:'stadium',boostTypes:[],weakenTypes:[]});
export const DETAILED_ARENAS={rainforest:{...arena('Rainforest Falls','mist','WATERFALL MIST'),image:'rainforest'},bamboo:{...arena('Bamboo River','fireflies','BAMBOO BREEZE'),image:'bamboo'},temple:{...arena('Sunlit Temple','dust','DESERT SUNSET'),image:'temple'},rooftop:{...arena('Neon Rooftop','storm','CITY LIGHTS'),image:'rooftop'}};
const palettes={rainforest:['#183e38','#4e6954','#73806b','#223f37','#a1b896'],bamboo:['#294d40','#86916a','#a4aa86','#506348','#c4c79f'],temple:['#6e5543','#aa8b61','#c9aa78','#6e604c','#e0c797'],rooftop:['#141f35','#344653','#4c5d68','#222e42','#8da5ad']};
function rand(seed){let s=seed;return()=>{s=s*16807%2147483647;return s/2147483647;};}
function stone(c,x,y,w,h,color,light){c.fillStyle='#17262c60';c.fillRect(x+2,y+3,w,h);c.fillStyle=color;c.fillRect(x,y,w,h);c.fillStyle=light;c.fillRect(x+1,y,w-2,1);c.fillStyle='#15202650';c.fillRect(x+w-2,y+1,2,h-1);}
function bush(c,x,y,color,light){for(let i=0;i<6;i++){c.fillStyle=i%2?color:light;c.fillRect(x-13+(i*11)%19,y-8+(i*7)%12,13,7);}c.fillStyle='#cfdbc130';c.fillRect(x-5,y-8,6,1);}
function pillar(c,x,y,temple){stone(c,x-11,y+22,22,6,temple?'#82694c':'#435b51',temple?'#cbb281':'#82967b');stone(c,x-7,y-13,14,37,temple?'#a88b61':'#627d64',temple?'#e1c795':'#a0b48f');stone(c,x-10,y-16,20,5,temple?'#b49b73':'#758d73',temple?'#e4cea1':'#adc19b');c.strokeStyle=temple?'#6b5944':'#344d42';c.lineWidth=1;for(let i=0;i<3;i++){c.beginPath();c.moveTo(x-3,y-7+i*8);c.lineTo(x+3,y-4+i*8);c.lineTo(x-2,y-1+i*8);c.stroke();}}
function lantern(c,x,y){c.fillStyle='#574f3c';c.fillRect(x-2,y-8,4,29);c.fillRect(x-8,y-10,16,3);c.fillStyle='#b68b56';c.fillRect(x-5,y-6,10,10);c.fillStyle='#e5d39c';c.fillRect(x-3,y-5,6,8);c.fillStyle='#786047';c.fillRect(x-6,y+4,12,2);}
export function drawDetailedArenaSurface(c,view){
 const kind=view.arena;if(!DETAILED_ARENAS[kind])return false;const [outside,base,tile,shadow,paint]=palettes[kind],r=rand(7349+Object.keys(DETAILED_ARENAS).indexOf(kind)*219);
 c.save();c.imageSmoothingEnabled=false;c.fillStyle=outside;c.fillRect(0,0,540,960);c.fillStyle=shadow;c.fillRect(10,180,520,690);c.fillStyle=base;c.fillRect(16,188,508,674);
 // Worn interlocking tiles and compact earth share the same clear combat footprint.
 c.save();c.beginPath();c.rect(16,188,508,674);c.clip();
 for(let row=0;row<31;row++)for(let col=0;col<20;col++){const x=col*29-(row%2)*14,y=188+row*23;if(kind==='temple'||kind==='rooftop'){c.fillStyle=r()<.5?tile:base;c.globalAlpha=.3;c.fillRect(x+1,y+1,27,21);c.globalAlpha=.18;c.fillStyle=paint;c.fillRect(x+2,y+1,24,1);}else{c.globalAlpha=.16;c.fillStyle=tile;c.fillRect(x+4+r()*14,y+3+r()*12,2+r()*4,1);}}
 c.globalAlpha=1;drawSurfaceFinish(c,view,{kind:kind==='bamboo'?'grass':kind==='rainforest'?'wet':'stone'});
 if(kind==='rainforest'){
  // An ancient broken causeway lies flush in the earth, not above the Pokémon.
  for(let y=200;y<855;y+=33)for(let i=0;i<3;i++){const x=222+i*32+(Math.floor(y/33)%2)*4;c.globalAlpha=.72;stone(c,x,y,29,28,'#71806b','#98a18a');c.globalAlpha=.45;c.fillStyle='#405f45';c.fillRect(x+4,y+22,13,4);c.globalAlpha=1;}
  for(let i=0;i<14;i++){const x=65+r()*410,y=210+r()*620;c.fillStyle='#314f3b55';c.beginPath();c.ellipse(x,y,13+r()*12,4+r()*4,0,0,Math.PI*2);c.fill();}
 }else if(kind==='bamboo'){
  c.globalAlpha=.14;c.fillStyle='#e5d1a1';for(let i=0;i<21;i++)c.fillRect(198+Math.sin(i*.3)*22,190+i*33,126,33);c.globalAlpha=1;
  for(let i=0;i<11;i++)stone(c,243+(i%2)*6,210+i*61,42,15,'#8b9278','#b9bea0');
 }else if(kind==='temple'){
  c.globalAlpha=.23;c.strokeStyle='#654e36';c.lineWidth=2;c.strokeRect(72,216,396,612);c.strokeRect(80,224,380,596);c.globalAlpha=.32;for(let i=0;i<12;i++){const a=i*Math.PI/6,x=270+Math.cos(a)*84,y=525+Math.sin(a)*84;c.beginPath();c.moveTo(x-3,y-5);c.lineTo(x+4,y-2);c.lineTo(x-2,y+5);c.stroke();}c.globalAlpha=1;
 }else{
  for(const x of [72,460])for(let y=210;y<850;y+=31){c.fillStyle='#182a35';c.fillRect(x,y,8,20);c.fillStyle='#60747b';for(let i=0;i<5;i++)c.fillRect(x+1,y+i*4,6,1);}
  for(let i=0;i<20;i++){const x=88+r()*360,y=215+r()*610;c.globalAlpha=.25;c.fillStyle=i%2?'#719dac':'#617595';c.beginPath();c.ellipse(x,y,10+r()*22,3+r()*4,.1,0,Math.PI*2);c.fill();}c.globalAlpha=1;
 }
 c.strokeStyle=paint;c.globalAlpha=.16;c.lineWidth=1.5;c.beginPath();c.arc(270,525,78,0,Math.PI*2);c.moveTo(192,525);c.lineTo(348,525);c.stroke();c.beginPath();c.arc(270,525,13,0,Math.PI*2);c.stroke();c.restore();
 // Border features remain outside the fighter's movement lane.
 for(const x of [14,516])for(let y=184;y<870;y+=27)stone(c,x,y,10,25,shadow,tile);
 for(const y of [184,862])for(let x=24;x<516;x+=29)stone(c,x,y,27,7,shadow,tile);
 if(kind==='rainforest'){
  for(const x of [22,498]){c.fillStyle='#2f7378';c.fillRect(x,196,20,656);c.fillStyle='#75aa9c';for(let i=0;i<16;i++)c.fillRect(x+3+(i%3)*5,206+i*39,2,23);}
  for(const x of [30,510])for(const y of [325,525,725])bush(c,x,y,'#254b32','#436f40');
  for(let i=0;i<16;i++){bush(c,10,204+i*42,'#193d2b','#315c39');bush(c,530,204+i*42,'#193d2b','#315c39');}for(const x of [48,492])for(const y of [240,395,655,810]){pillar(c,x,y,false);bush(c,x-3,y+24,'#284c34','#547444');}
  for(const y of [196,866])for(let x=34;x<516;x+=39)bush(c,x,y,'#214831','#3e663b');
  for(const x of [28,504]){c.strokeStyle='#5b7850';c.lineWidth=2;c.beginPath();c.moveTo(x,192);for(let i=0;i<12;i++)c.lineTo(x+Math.sin(i)*6,192+i*59);c.stroke();}
 }else if(kind==='bamboo'){
  for(const x of [24,498]){c.fillStyle='#416c6b';c.fillRect(x,196,18,658);for(const y of [336,705]){c.fillStyle='#675a3c';c.fillRect(x-5,y,28,27);for(let i=0;i<6;i++){c.fillStyle='#b8a477';c.fillRect(x-4,y+i*4,26,2);}}}
  for(const side of [0,1])for(let i=0;i<18;i++){const x=side?520+(i%3)*7:2+(i%3)*8,y=204+i*36,h=42+i%4*9;c.fillStyle='#6b8f4d';c.fillRect(x,y-h,4,h);c.fillStyle='#acb773';for(let j=0;j<4;j++)c.fillRect(x,y-h+j*17,4,2);c.strokeStyle='#38613c';c.lineWidth=2;c.beginPath();c.moveTo(x+2,y-h+10);c.lineTo(x-9,y-h+3);c.moveTo(x+2,y-h+17);c.lineTo(x+12,y-h+8);c.stroke();}
  for(const x of [52,488])for(const y of [270,455,635,815])lantern(c,x,y);
  for(const y of [192,866])for(let x=42;x<516;x+=38)bush(c,x,y,'#46613c','#81915b');
 }else if(kind==='temple'){
  for(const x of [48,492])for(const y of [240,445,625,810])pillar(c,x,y,true);
  for(const x of [46,494])for(const y of [335,725]){stone(c,x-8,y+6,16,7,'#6c5946','#b09a6c');c.fillStyle='#614739';c.fillRect(x-4,y-9,8,16);c.fillStyle='#c6a370';c.fillRect(x-9,y-10,18,4);}
  for(const side of [0,1])for(let i=0;i<14;i++){const x=side?520:0,y=204+i*48;c.fillStyle='#ad885c';c.fillRect(x,y,20,26);c.fillStyle='#c6a174';c.fillRect(x+3,y,17,2);}
  for(const y of [192,860])for(let x=44;x<508;x+=39){c.fillStyle='#967447';c.fillRect(x,y,21,7);c.fillStyle='#d2b27c';c.fillRect(x+2,y,16,1);}
 }else{
  for(const side of [0,1])for(let i=0;i<16;i++){const x=side?520:0,y=194+i*43;c.fillStyle='#0b1429';c.fillRect(x,y,20,40);for(let j=0;j<6;j++){c.fillStyle=j%3?'#d3a96a':'#7497b9';c.globalAlpha=.4;c.fillRect(x+3+(j%2)*9,y+5+Math.floor(j/2)*10,3,5);}c.globalAlpha=1;}
  for(const x of [32,504]){c.fillStyle='#68bfbd';c.fillRect(x,200,2,652);c.fillStyle='#2f5760';c.fillRect(x+2,200,3,652);}
  for(const x of [50,490])for(const y of [275,775]){stone(c,x-9,y-14,18,34,'#253747','#8a7c9d');c.fillStyle='#71aeb4';c.fillRect(x-6,y-10,12,17);c.fillStyle='#133440';c.fillRect(x-4,y-8,8,13);c.fillStyle='#a29ac3';c.fillRect(x-4,y+11,8,2);}
  for(const y of [194,852]){c.strokeStyle='#506774';c.lineWidth=1;c.beginPath();c.moveTo(30,y);c.lineTo(509,y);c.stroke();for(let x=42;x<502;x+=22){c.fillStyle='#bcac73';c.fillRect(x,y-2,8,3);}}
 }
 const vignette=c.createRadialGradient(270,525,180,270,525,490);vignette.addColorStop(0,'rgba(5,16,24,0)');vignette.addColorStop(1,'rgba(5,16,24,.12)');c.fillStyle=vignette;c.fillRect(0,0,540,960);c.restore();return true;
}
export function drawDetailedArenaAmbient(c,view){
 const kind=view.arena;if(!view.trainerMode||!DETAILED_ARENAS[kind])return false;const t=view.cinematic===false?0:view.clock;const visibility=arenaEffectVisibility(view);c.save();c.globalAlpha=visibility;c.beginPath();c.rect(0,180,540,690);c.clip();
 if(kind==='rainforest'){
  for(const x of [24,500]){c.strokeStyle='#c8e4d3';c.lineWidth=1;c.globalAlpha=(.45)*visibility;for(let i=0;i<21;i++){const y=192+(i*37+t*96)%660;c.beginPath();c.moveTo(x+3+i%3*5,y);c.lineTo(x+3+i%3*5,y+10+i%3*4);c.stroke();}}
  for(let i=0;i<7;i++){c.globalAlpha=(.045)*visibility;c.fillStyle='#d3e4d3';c.beginPath();c.ellipse(50+(i*97+t*12)%450,240+i*85,64,7,0,0,Math.PI*2);c.fill();}
  for(let i=0;i<14;i++){const y=210+(i*49+t*17)%620,x=28+(i*87+Math.sin(t*.7+i)*16)%485;c.globalAlpha=(.25)*visibility;c.fillStyle='#99be6c';c.fillRect(x,y,3,1);}
 }else if(kind==='bamboo'){
  for(const x of [28,500]){c.globalAlpha=(.3)*visibility;c.strokeStyle='#c1d2af';for(let i=0;i<26;i++){const y=198+(i*26+t*18)%650;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+7,y+2,x+12,y);c.stroke();}}
  for(let i=0;i<24;i++){const x=(i*79+t*21)%550,y=196+(i*61+t*12+Math.sin(t+i)*9)%650;c.save();c.translate(x,y);c.rotate(i+t*.7);c.globalAlpha=(.42)*visibility;c.fillStyle=i%2?'#abb67a':'#596c39';c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(0,-3,5,0);c.quadraticCurveTo(0,2,-4,0);c.fill();c.restore();}
 }else if(kind==='temple'){
  for(const x of [46,494])for(const y of [335,725]){const f=2+Math.sin(t*10+x)*1.5;c.globalAlpha=(.17)*visibility;const g=c.createRadialGradient(x,y-13,1,x,y-13,23+f);g.addColorStop(0,'#ffd393');g.addColorStop(1,'rgba(255,184,78,0)');c.fillStyle=g;c.fillRect(x-28,y-40,56,50);c.globalAlpha=(.9)*visibility;c.fillStyle='#dd8a45';c.beginPath();c.moveTo(x-5,y-8);c.quadraticCurveTo(x-7,y-18,x+f,y-25);c.quadraticCurveTo(x+8,y-11,x+3,y-8);c.fill();c.fillStyle='#ffe0a0';c.fillRect(x-1,y-17,3,8);}
  for(let i=0;i<24;i++){const x=(i*79+t*29)%555,y=210+(i*53)%620;c.globalAlpha=(.15)*visibility;c.fillStyle='#edcfa2';c.fillRect(x,y,4+i%4,1);}
 }else{
  for(let i=0;i<48;i++){const x=(i*73+t*14)%550,y=192+(i*89+t*92)%670;c.globalAlpha=(.12)*visibility;c.strokeStyle='#b7d6e2';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x-2,y+9);c.stroke();}
  for(const x of [34,504]){c.globalAlpha=(.2+Math.sin(t*2+x)*.08)*visibility;c.fillStyle='#80e6df';c.fillRect(x-3,200,7,652);}
  for(let i=0;i<8;i++){const x=104+i*48,y=270+(i*63)%480;c.globalAlpha=(.1+.04*Math.sin(t*2+i))*visibility;c.fillStyle=i%2?'#ca9bc6':'#88c8cf';c.beginPath();c.ellipse(x,y,14,3,0,0,Math.PI*2);c.fill();}
 }
 c.restore();return true;
}
