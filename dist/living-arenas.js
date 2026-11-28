import {arenaEffectVisibility} from './presentation-polish.js?v=116';
import {WILD_LOCATIONS,drawWildLocation,drawWildAmbient} from './wild-locations.js?v=116';
import {DETAILED_ARENAS,drawDetailedArenaSurface,drawDetailedArenaAmbient} from './detailed-arenas.js?v=116';
import {drawSurfaceFinish} from './arena-detailing.js?v=116';
export const LIVING_ARENAS={
 ...DETAILED_ARENAS,...WILD_LOCATIONS,
 sakura:{name:'BLOSSOM SANCTUARY',label:'Blossom Sanctuary',image:'sakura',mood:'mist',weather:'✦ FALLING BLOSSOMS · NEUTRAL FIELD',weatherEffect:'stadium',boostTypes:[],weakenTypes:[]},
 harbor:{name:'LANTERN HARBOR',label:'Lantern Harbor',image:'harbor',mood:'tide',weather:'✦ SEA BREEZE · NEUTRAL FIELD',weatherEffect:'stadium',boostTypes:[],weakenTypes:[]},
 moonlit:{name:'MOONLIT RUINS',label:'Moonlit Ruins',image:'moonlit',mood:'aether',weather:'✦ MOONLIT MIST · NEUTRAL FIELD',weatherEffect:'stadium',boostTypes:[],weakenTypes:[]}
};
function tree(c,x,y,pink){c.fillStyle='#40372f';c.fillRect(x-3,y,6,30);for(let row=0;row<7;row++){const w=[20,32,42,48,44,34,20][row];c.fillStyle=pink?['#b46985','#da8da3','#f0b4bf'][row%3]:['#283a4c','#354b5b','#4c616d'][row%3];c.fillRect(x-w/2,y-32+row*6,w,7);for(let i=0;i<4;i++){c.fillStyle=pink?'#f6ccd0':'#70858b';c.fillRect(x-w/2+3+(i*13+row*7)%(w-5),y-30+row*6,3,1);}}}
function lantern(c,x,y){c.fillStyle='#4a3d37';c.fillRect(x-2,y,4,25);c.fillStyle='#b36939';c.fillRect(x-6,y-12,12,13);c.fillStyle='#f2cf7c';c.fillRect(x-4,y-10,8,9);c.fillStyle='#493d38';c.fillRect(x-7,y-14,14,3);}
export function drawLivingArenaSurface(c,view){
 if(drawWildLocation(c,view)||drawDetailedArenaSurface(c,view))return true;
 const kind=view.arena;if(!LIVING_ARENAS[kind])return false;
 const pink=kind==='sakura',harbor=kind==='harbor';c.save();c.imageSmoothingEnabled=false;
 c.fillStyle=harbor?'#284e60':pink?'#374b3e':'#172332';c.fillRect(0,0,540,960);
 c.fillStyle=harbor?'#a79873':pink?'#8f9c77':'#4b5363';c.fillRect(16,186,508,680);
 for(let row=0;row<34;row++)for(let col=0;col<28;col++){
  const x=16+col*19-(row%2)*9,y=186+row*20;
  if(!pink&&!harbor){c.fillStyle=['#4b5363','#424c5c','#535d6b','#485464'][(row*7+col*3)%4];c.fillRect(x+1,y+1,18,19);c.fillStyle='#68707a';c.fillRect(x+2,y+1,16,1);}
  else{c.globalAlpha=.2;c.fillStyle=(row+col)%2?'#e5d3a3':'#33463a';c.fillRect(x+(col*7%12),y+(row*3%15),2+col%3,1);c.globalAlpha=1;}
 }
 drawSurfaceFinish(c,view,{kind:pink?'grass':harbor?'sand':'stone'});
 if(pink){
  c.fillStyle='#8b8673';c.fillRect(229,190,82,670);for(let y=191;y<860;y+=18)for(let col=0;col<4;col++){c.fillStyle=(y+col)%3?'#b0aa93':'#979583';c.fillRect(231+col*20+(Math.floor(y/18)%2)*2,y,18,16);}
  for(let i=0;i<14;i++){tree(c,10,198+i*48,true);tree(c,530,198+i*48,true);}for(let i=0;i<10;i++){tree(c,43+i*49,179,true);tree(c,43+i*49,880,true);}
  c.fillStyle='#64756b';c.fillRect(22,490,39,56);c.fillStyle='#456b70';c.fillRect(26,494,31,48);c.fillStyle='#9aac98';c.fillRect(22,490,39,3);c.fillStyle='#84a37a';c.fillRect(33,504,9,4);c.fillRect(42,526,8,4);
  for(const y of [325,735]){c.fillStyle='#754d41';c.fillRect(40,y-10,5,32);c.fillRect(495,y-10,5,32);c.fillStyle='#b1755f';c.fillRect(32,y-12,21,5);c.fillRect(487,y-12,21,5);}
 }else if(harbor){
  for(const x of [10,530])for(let y=192;y<865;y+=23){c.fillStyle='#76868b';c.fillRect(x-9,y,18,20);c.fillStyle='#a1aaa4';c.fillRect(x-8,y,16,2);}
  for(let i=0;i<8;i++){const y=220+i*84;for(const x of [34,506]){c.fillStyle='#5c483b';c.fillRect(x-4,y,8,28);c.fillStyle='#a99169';c.fillRect(x-5,y-2,10,4);}}
  for(const [x,y] of [[60,310],[478,760]]){c.fillStyle='#765738';c.fillRect(x-11,y-9,22,19);c.strokeStyle='#b0986a';c.lineWidth=1;c.strokeRect(x-10,y-8,20,17);c.beginPath();c.moveTo(x-9,y-7);c.lineTo(x+9,y+7);c.moveTo(x+9,y-7);c.lineTo(x-9,y+7);c.stroke();}
  for(const [x,y] of [[7,420],[533,660]]){c.fillStyle='#6b4731';c.beginPath();c.moveTo(x-12,y-28);c.lineTo(x+12,y-28);c.lineTo(x+14,y+21);c.lineTo(x,y+32);c.lineTo(x-14,y+21);c.closePath();c.fill();c.strokeStyle='#b39966';c.lineWidth=2;c.stroke();c.fillStyle='#a48d60';c.fillRect(x-9,y-5,18,5);}
  c.fillStyle='#786d57';c.fillRect(20,520,500,36);for(let x=22;x<518;x+=20){c.fillStyle='#b6ab8b';c.fillRect(x,521,18,32);c.fillStyle='#76664c';c.fillRect(x+1,524,1,26);}
 }else{
  for(let i=0;i<9;i++)for(const x of [38,502]){const y=215+i*74;c.fillStyle='#2d3747';c.fillRect(x-13,y+27,26,7);c.fillStyle='#737a83';c.fillRect(x-9,y,18,28);c.fillStyle='#414b59';c.fillRect(x+4,y+2,5,25);c.fillStyle='#a0a5a4';c.fillRect(x-12,y-3,24,5);c.fillStyle='#546f62';c.fillRect(x-10,y+23,8,3);}
  c.strokeStyle='#8a97b4';c.lineWidth=1;for(let i=0;i<12;i++){const x=270+Math.cos(i*Math.PI/6)*108,y=530+Math.sin(i*Math.PI/6)*108;c.beginPath();c.moveTo(x-3,y-4);c.lineTo(x+3,y);c.lineTo(x-3,y+4);c.moveTo(x+3,y);c.lineTo(x+5,y-3);c.stroke();}
  c.strokeStyle='#8790ad';c.globalAlpha=.24;c.lineWidth=2;c.beginPath();c.arc(270,530,115,0,Math.PI*2);c.stroke();c.beginPath();c.arc(270,530,96,0,Math.PI*2);c.stroke();c.globalAlpha=1;
  for(let i=0;i<10;i++){tree(c,6,215+i*66,false);tree(c,534,215+i*66,false);}
 }
 for(const [x,y] of [[52,235],[488,820]])lantern(c,x,y);
 c.restore();return true;
}
export function drawLivingArenaAmbient(c,view){
 if(drawWildAmbient(c,view)||drawDetailedArenaAmbient(c,view))return;
 const kind=view.arena;if(!view.trainerMode||!LIVING_ARENAS[kind])return;
 const time=view.cinematic===false?0:view.clock;const visibility=arenaEffectVisibility(view);c.save();c.globalAlpha=visibility;c.beginPath();c.rect(0,180,540,700);c.clip();
 if(kind==='sakura')for(let i=0;i<35;i++){const x=(i*83+time*14+Math.sin(time+i)*13)%550,y=186+(i*107+time*19)%680;c.save();c.translate(x,y);c.rotate(i+time*.7);c.globalAlpha=(.6)*visibility;c.fillStyle=i%3?'#e9b0c1':'#fff0db';c.fillRect(-2,-1,5,2);c.fillRect(-1,-2,2,4);c.restore();}
 else if(kind==='harbor'){
  for(const side of [0,1]){const x=side?519:0;c.strokeStyle='#b7e5eb';c.globalAlpha=(.34)*visibility;c.lineWidth=1;for(let row=0;row<25;row++){const y=192+row*27+Math.sin(time*1.6+row)*4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+10,y+3,x+21,y);c.stroke();}}
  for(let i=0;i<10;i++){c.globalAlpha=(.2)*visibility;c.fillStyle='#ffdb88';c.fillRect(40+(i*57)%460,840-(time*13+i*41)%600,1.5,2);}
 }else{
  for(let i=0;i<5;i++){const x=40+((time*9+i*119)%530),y=280+i*112;c.globalAlpha=(.035)*visibility;c.fillStyle='#bfc5df';c.beginPath();c.ellipse(x,y,90,10,0,0,Math.PI*2);c.fill();}
  for(let i=0;i<20;i++){const x=50+i*23,y=210+(i*71-time*9+660)%640;c.globalAlpha=(.18+.13*Math.sin(time+i))*visibility;c.fillStyle='#a7bce8';c.fillRect(x,y,2,2);}
 }
 c.restore();
}
