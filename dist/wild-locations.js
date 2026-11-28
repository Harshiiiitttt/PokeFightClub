import {drawSilverSummit,drawSilverSnow} from './silver-summit.js?v=116';
import {arenaEffectVisibility} from './presentation-polish.js?v=116';
const info=(label,key,material)=>({name:label.toUpperCase(),label,image:key,mood:'wild-'+key,weather:'✦ '+label.toUpperCase()+' · NEUTRAL FIELD',weatherEffect:'stadium',terrain:null,boostTypes:[],weakenTypes:[],wild:true,material});
export const WILD_LOCATIONS={silver:info('Silver Summit','silver','ice'),crossing:info('Last Train Crossing','crossing','asphalt'),hollow:info("Giant’s Hollow",'hollow','earth'),cinder:info('Cinder Causeway','cinder','stone'),shipwreck:info('Frozen Shipwreck','shipwreck','ice')};
export const isWildLocation=key=>!!WILD_LOCATIONS[key];
const TAU=Math.PI*2,mod=(n,d)=>(n%d+d)%d;
function random(seed){let s=seed;return()=>{s=s*16807%2147483647;return s/2147483647;};}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function stone(c,x,y,size,color,light){poly(c,[[x-size,y],[x-size*.5,y-size*.5],[x+size*.6,y-size*.3],[x+size,y+size*.3],[x+size*.2,y+size*.55],[x-size*.7,y+size*.35]],color);c.strokeStyle=light;c.lineWidth=1;c.beginPath();c.moveTo(x-size*.85,y-1);c.lineTo(x-size*.4,y-size*.4);c.lineTo(x+size*.4,y-size*.2);c.stroke();}
export function drawWildLocation(c,view){
 if(drawSilverSummit(c,view))return true;
 const key=view.arena;if(!isWildLocation(key))return false;const rnd=random(3509+Object.keys(WILD_LOCATIONS).indexOf(key)*737),night=key==='crossing',hollow=key==='hollow',lava=key==='cinder';
 c.save();c.imageSmoothingEnabled=false;c.fillStyle=night?'#152732':hollow?'#102d2c':lava?'#301f29':'#274b5b';c.fillRect(0,0,540,960);
 if(night){
  c.fillStyle='#253b43';c.fillRect(59,0,422,960);c.fillStyle='#35494c';c.fillRect(78,0,384,960);
  for(let i=0;i<430;i++){const x=80+rnd()*378,y=rnd()*960;c.fillStyle=i%3?'#52626744':'#111f2b44';c.fillRect(x,y,1+rnd()*3,1);}
  // Rain-worn street markings are fragments, not a battle pitch.
  c.fillStyle='#b9b393';c.globalAlpha=.25;for(let y=0;y<960;y+=87){c.fillRect(264,y,3,24);c.fillRect(272,y+2,2,19);}c.globalAlpha=1;
  for(let i=0;i<18;i++){const x=96+rnd()*335,y=200+rnd()*620;ellipse(c,x,y,11+rnd()*23,3+rnd()*7,'#61727a25');}
  // Railway ballast, sleepers, parallel rails and a signal on one side.
  c.fillStyle='#3a3b39';c.fillRect(0,0,60,960);for(let y=0;y<960;y+=28){c.fillStyle='#665d4d';c.fillRect(2,y,52,7);c.fillStyle='#96948a';c.fillRect(8,y+1,3,3);c.fillRect(42,y+1,3,3);}for(const x of [13,43]){c.fillStyle='#1d2a2f';c.fillRect(x-3,0,7,960);c.fillStyle='#8b9b9c';c.fillRect(x,0,2,960);}
  // Shop backs, recessed doors, cable conduits, vents and narrow curbs.
  for(let row=0;row<8;row++){const y=row*130;c.fillStyle=row%2?'#203744':'#2d3b4c';c.fillRect(483,y,57,125);c.fillStyle='#607581';c.fillRect(483,y,3,125);c.fillStyle='#142a32';c.fillRect(493,y+37,33,60);c.fillStyle='#48606a';for(let i=0;i<6;i++)c.fillRect(495,y+40+i*8,29,1);c.fillStyle=row%2?'#ab8c6e':'#699da5';c.fillRect(492,y+13,37,12);c.fillStyle='#e6c98a';for(let i=0;i<4;i++)c.fillRect(496+i*8,y+17,4,4);}
  for(const x of [69,466]){c.fillStyle='#6f7770';c.fillRect(x,0,4,960);for(let y=0;y<960;y+=19){c.fillStyle='#222f34';c.fillRect(x,y,4,1);}}
  for(const [x,y] of [[91,390],[433,665]]){c.fillStyle='#192b32';c.fillRect(x,y,18,12);for(let i=0;i<5;i++){c.fillStyle='#627b7d';c.fillRect(x+2+i*3,y+2,1,8);}}
  c.fillStyle='#3d4b4c';c.fillRect(56,222,5,68);c.fillStyle='#111d28';c.fillRect(49,217,20,35);ellipse(c,59,225,3,3,'#b84648');ellipse(c,59,242,3,3,'#4d806d');
 }else if(hollow){
  poly(c,[[62,0],[458,0],[474,161],[480,324],[481,602],[465,960],[65,960],[58,680],[59,390],[67,181]],'#405449');
  for(let i=0;i<48;i++){const x=95+rnd()*348,y=100+rnd()*780;ellipse(c,x,y,10+rnd()*27,3+rnd()*11,i%2?'#6471523a':'#203e3538');}
  // Great roots run around the clearing, leaving the playable ground open.
  for(const side of [0,1]){const x=side?519:21;c.strokeStyle='#493e35';c.lineWidth=33;c.beginPath();c.moveTo(x,-20);c.bezierCurveTo(x+(side?-29:29),290,x+(side?-22:22),650,x+(side?17:-17),980);c.stroke();c.strokeStyle='#6b5b43';c.lineWidth=5;c.beginPath();c.moveTo(x-4,0);c.bezierCurveTo(x+(side?-23:23),290,x+(side?-16:16),650,x+1,960);c.stroke();for(let i=0;i<8;i++){const y=130+i*109;c.strokeStyle='#403e30';c.lineWidth=12;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(side?-36:36),y+10,x+(side?-50:50),y+61);c.stroke();}}
  for(let i=0;i<18;i++){const x=i%2?492+rnd()*40:9+rnd()*40,y=135+i*44;ellipse(c,x,y+19,7,3,'#102b2a');c.fillStyle='#8daca3';c.fillRect(x-2,y,4,19);ellipse(c,x,y,13+i%3*3,7,i%2?'#587f98':'#5f9b8a');ellipse(c,x-3,y-2,6,2,'#a2cdbb');}
  for(let i=0;i<12;i++){const x=i%2?468:72,y=178+i*61;for(let j=0;j<4;j++){c.strokeStyle='#426345';c.lineWidth=2;c.beginPath();c.moveTo(x,y+9);c.quadraticCurveTo(x+(j-1.5)*7,y-11,x+(j-1.5)*10,y-14);c.stroke();}}
  for(let i=0;i<38;i++){const x=79+rnd()*382,y=170+rnd()*670;c.strokeStyle='#738961';c.globalAlpha=.2;c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+17,y+6,x+26,y+18);c.stroke();c.globalAlpha=1;}
 }else if(lava){
  // An irregular basalt shelf hangs above open lava, without railings or field markings.
  poly(c,[[73,-10],[466,-10],[482,110],[472,227],[484,341],[477,481],[480,667],[469,796],[473,960],[63,960],[60,845],[68,687],[58,550],[64,407],[57,270],[66,132]],'#4b4447');
  c.fillStyle='#652d25';c.fillRect(0,0,53,960);c.fillRect(488,0,52,960);
  for(let row=0;row<27;row++)for(let col=0;col<11;col++){const x=81+col*35+(row%2)*9,y=row*37;poly(c,[[x-16,y],[x-8,y-12],[x+11,y-9],[x+18,y+4],[x+6,y+16],[x-12,y+12]],['#4e4749','#554b4b','#454047'][(col+row)%3]);c.strokeStyle='#2c2935';c.lineWidth=.8;c.beginPath();c.moveTo(x-13,y);c.lineTo(x-8,y-10);c.lineTo(x+9,y-7);c.stroke();}
  for(let i=0;i<20;i++){const x=i%2?476+rnd()*40:20+rnd()*48,y=60+i*47;stone(c,x,y,8+rnd()*10,'#322d35','#6d5251');}
  for(const [x,y] of [[119,387],[412,599],[171,709],[363,288]]){c.strokeStyle='#382c32';c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x+19,y+7);c.lineTo(x+24,y+21);c.lineTo(x+42,y+28);c.stroke();}
 }else{
  // Sea ice, frost drifts and broken timber; the safe sheet has no straight boundary.
  poly(c,[[69,0],[451,0],[479,112],[470,239],[487,392],[476,592],[482,716],[459,960],[65,960],[58,796],[68,643],[54,463],[66,278],[58,110]],'#7a9da8');
  for(let i=0;i<40;i++){const x=81+rnd()*374,y=70+rnd()*840;ellipse(c,x,y,9+rnd()*29,3+rnd()*8,i%2?'#d1e4e340':'#2b607533');}
  for(let i=0;i<24;i++){const x=84+rnd()*366,y=150+rnd()*650;c.strokeStyle=i%2?'#446c7b':'#bbd5d8';c.globalAlpha=.4;c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+9,y+5);c.lineTo(x+26,y+4);c.lineTo(x+34,y+14);c.stroke();c.globalAlpha=1;}
  // A wrecked hull and shattered mast sit beyond the combat sheet.
  for(const [x,y,angle] of [[22,350,-.17],[520,681,.15]]){c.save();c.translate(x,y);c.rotate(angle);poly(c,[[-31,-86],[25,-63],[33,68],[7,98],[-30,71]],'#4c4c45');c.strokeStyle='#918f76';c.lineWidth=2;for(let i=0;i<8;i++){c.beginPath();c.moveTo(-26,-66+i*20);c.lineTo(27,-55+i*17);c.stroke();}c.fillStyle='#b2c9ca';c.fillRect(-19,-77,32,5);c.fillRect(-24,62,47,4);c.fillStyle='#665f4d';c.fillRect(-3,-106,6,196);c.restore();}
  for(let i=0;i<20;i++){const x=i%2?491+rnd()*40:rnd()*48,y=80+i*44;stone(c,x,y,6+rnd()*12,'#b1cbce','#e0eded');}
 }
 const light=c.createRadialGradient(270,510,80,270,510,450);light.addColorStop(0,'rgba(6,17,25,0)');light.addColorStop(1,'rgba(6,13,24,.45)');c.fillStyle=light;c.fillRect(0,0,540,960);c.restore();return true;
}
export function drawWildAmbient(c,view){
 if(drawSilverSnow(c,view))return true;
 const key=view.arena;if(!isWildLocation(key))return false;const t=view.cinematic===false?0:view.clock||0;const visibility=arenaEffectVisibility(view);c.save();c.globalAlpha=visibility;
 if(key==='crossing'){
  // The train stays on the off-field railway. Window reflections slide across the wet street.
  const train=mod(t*43+800,1450)-1050;if(train<950){c.globalAlpha=1;c.fillStyle='#263f46';c.fillRect(0,train,54,650);for(let i=0;i<5;i++){const y=train+i*129;c.fillStyle='#547179';c.fillRect(3,y+3,47,120);c.fillStyle='#223943';c.fillRect(6,y+21,41,36);c.fillStyle='#d2b77f';for(let j=0;j<3;j++)c.fillRect(9+j*13,y+25,9,23);c.fillStyle='#243238';c.fillRect(2,y+115,50,6);c.globalAlpha=(.045)*visibility;c.fillStyle='#f2d292';c.beginPath();c.moveTo(55,y+25);c.lineTo(420,y+65);c.lineTo(390,y+82);c.lineTo(55,y+48);c.fill();c.globalAlpha=1;}}
  for(let i=0;i<56;i++){const x=mod(i*79+t*9,540),y=mod(i*137+t*155,960);c.globalAlpha=(.14)*visibility;c.strokeStyle='#aac6cf';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+12);c.stroke();}
  for(let i=0;i<13;i++){const q=mod(t*.6+i*.177,1),x=100+mod(i*83,335),y=325+mod(i*149,390);c.globalAlpha=((1-q)*.2)*visibility;c.strokeStyle='#b0ccd2';c.lineWidth=1;c.beginPath();c.ellipse(x,y,2+q*13,1+q*4,0,0,TAU);c.stroke();}
  for(const [x,y] of [[100,396],[442,671]])for(let i=0;i<3;i++){const q=mod(t*.4+i*.33,1);c.globalAlpha=((1-q)*.07)*visibility;ellipse(c,x+Math.sin(t+i)*5,y-q*32,7+q*11,3+q*4,'#c3d0cc');}
  for(let i=0;i<8;i++){c.globalAlpha=(.08+.025*Math.sin(t*2+i))*visibility;c.fillStyle=i%2?'#67b8b6':'#dda996';c.fillRect(110+i*42,383+i%3*101,2,18+Math.sin(t+i)*6);}
 }else if(key==='hollow'){
  // Luminous root networks pulse beneath the fighters, anchored to the ground.
  for(let i=0;i<9;i++){const x=100+i*41,y=315+(i*79)%420;c.globalAlpha=(.08+.045*Math.sin(t*1.2-i*.8))*visibility;c.strokeStyle=i%2?'#84c7b1':'#859ad0';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+16,y+8,x-7,y+22,x+15,y+35);c.lineTo(x+27,y+41);c.moveTo(x+7,y+26);c.lineTo(x-6,y+39);c.stroke();}
  for(let i=0;i<35;i++){const x=mod(i*73+Math.sin(t*.45+i)*17+540,540),y=mod(180+i*79-t*9,800)+80;c.globalAlpha=(.2+Math.sin(t+i*2)*.12)*visibility;ellipse(c,x,y,1.2,1.2,i%2?'#90dfb8':'#b1abe6');}
  for(const x of [26,514])for(let i=0;i<5;i++){const y=210+i*135,g=c.createRadialGradient(x,y,0,x,y,40);g.addColorStop(0,'#70c6aa');g.addColorStop(1,'rgba(60,130,126,0)');c.globalAlpha=(.09+.025*Math.sin(t*1.4+i))*visibility;c.fillStyle=g;c.fillRect(x-40,y-40,80,80);}
  c.globalAlpha=(.05)*visibility;c.fillStyle='#122c2d';for(let i=0;i<3;i++){const x=mod(t*5+i*211,750)-100;ellipse(c,x,390+i*153,100,14,'#092529');}
 }else if(key==='cinder'){
  for(const x of [0,489]){c.fillStyle='#b4502d';c.globalAlpha=(.35)*visibility;c.fillRect(x,0,51,960);for(let row=0;row<30;row++){const y=row*34+Math.sin(t*1.1+row)*4;c.strokeStyle=row%2?'#e5a355':'#e17839';c.lineWidth=2;c.globalAlpha=(.35+.1*Math.sin(t+row))*visibility;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+19,y+9,x+51,y-2);c.stroke();}}
  for(const [x,y] of [[119,387],[412,599],[171,709],[363,288]]){c.globalAlpha=(.12+.08*Math.sin(t*1.6+x))*visibility;c.strokeStyle='#f49a53';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+19,y+7);c.lineTo(x+24,y+21);c.lineTo(x+42,y+28);c.stroke();}
  for(let i=0;i<23;i++){const x=i%2?480+Math.sin(i+t)*25:35+Math.sin(i+t)*25,y=mod(i*83-t*21,960);c.globalAlpha=(.3)*visibility;c.fillStyle=i%2?'#f5bd77':'#db744b';c.fillRect(x,y,2,3);}
  for(let i=0;i<6;i++){const y=290+i*91;c.globalAlpha=(.025)*visibility;c.strokeStyle='#f5c1a4';c.lineWidth=1;c.beginPath();c.moveTo(100,y);c.quadraticCurveTo(260,y+Math.sin(t*2+i)*6,450,y);c.stroke();}
 }else{
  for(const x of [0,486])for(let i=0;i<23;i++){const y=mod(60+i*43+t*8,960);c.globalAlpha=(.24)*visibility;c.strokeStyle='#90bdc9';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+22,y+Math.sin(t+i)*4,x+54,y);c.stroke();}
  for(let i=0;i<9;i++){const x=95+i*42,y=325+(i*71)%400;c.globalAlpha=(.07+.035*Math.sin(t*.8+i))*visibility;c.strokeStyle='#e0f5f0';c.lineWidth=1;c.beginPath();for(let j=0;j<16;j++){const px=x+(j-8)*3,py=y+Math.sin(j*.7+t*.6+i)*4;j?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();}
  for(let i=0;i<44;i++){const x=mod(i*79+t*13+Math.sin(t+i)*5,540),y=mod(i*97+t*17,960);c.globalAlpha=(.3)*visibility;c.fillStyle='#e3eeed';c.fillRect(x,y,1+i%2,1+i%2);}
  for(let i=0;i<4;i++){const x=mod(t*8+i*159,690)-75,y=370+i*132;c.globalAlpha=(.035)*visibility;ellipse(c,x,y,92,9,'#d2e0df');}
 }
 c.restore();return true;
}
