import {STADIUM_VENUES} from './stadium-venues.js?v=116';
import {drawGameProp} from './game-environment.js?v=116';
import {drawRiverBattlefield,drawRiverCurrent} from './river-battlefield.js?v=116';
export const ARENA_IDENTITIES={
 ...Object.fromEntries(Object.keys(STADIUM_VENUES).map(id=>[id,{feature:'terraced-stadium',motion:'stadium-lights',prop:'rock',crowd:true}])),
 battlegrounds:{feature:'led-dot-court',motion:'neon-pulse',prop:'rock',crowd:true},rainforest:{feature:'waterfall-gorge',motion:'fall-spray',prop:'tree'},bamboo:{feature:'reed-crossing',motion:'bamboo-wind',prop:'shrub'},temple:{feature:'eroded-steps',motion:'sand-drift',prop:'rock'},rooftop:{feature:'roof-services',motion:'neon-pulse',prop:'planter'},silver:{feature:'snow-ridge-trail',motion:'summit-spindrift',prop:'iceRock'},crossing:{feature:'worn-crosswalk',motion:'signal-reflection',prop:'planter'},hollow:{feature:'exposed-roots',motion:'cave-spores',prop:'night'},cinder:{feature:'cooling-faults',motion:'lava-pulse',prop:'basalt'},shipwreck:{feature:'broken-deck',motion:'salt-spray',prop:'rock'},sakura:{feature:'petal-path',motion:'petal-eddies',prop:'pink'},harbor:{feature:'weathered-pier',motion:'tide-glints',prop:'rock'},moonlit:{feature:'fallen-stoneway',motion:'moon-shaft',prop:'rock'},autumn:{feature:'leaf-heaps',motion:'leaf-gust',prop:'autumn'},spear:{feature:'sanctuary-steles',motion:'cloud-shadow',prop:'rock'},coast:{feature:'eroded-shore',motion:'shore-break',prop:'rock'},eclipse:{feature:'shattered-court',motion:'eclipse-shadow',prop:'basalt'},champion:{feature:'champion-inlay',motion:'gold-gleam',prop:'rock',crowd:true},stadium:{feature:'dry-wash',motion:'sand-wisps',prop:'rock'},forest:{feature:'root-clearing',motion:'canopy-light',prop:'tree'},volcano:{feature:'basalt-vents',motion:'vent-embers',prop:'basalt'},frost:{feature:'glacier-shelf',motion:'ice-sheen',prop:'iceRock'},storm:{feature:'rain-pools',motion:'rain-ripples',prop:'night'},temporal:{feature:'offset-slabs',motion:'time-glints',prop:'rock'},crystal:{feature:'quartz-seams',motion:'facet-sparkle',prop:'iceRock'},'kalos-river':{feature:'river-ford',motion:'flowing-current',prop:'tree'}
};
const polygon=(c,pts,color)=>{c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
function stone(c,x,y,w,h,color='#7a8177'){c.fillStyle='#111f2845';c.fillRect(x+2,y+3,w,h);c.fillStyle=color;c.fillRect(x,y,w,h);c.fillStyle='#d2d6bb40';c.fillRect(x+1,y,w-2,1);}
function path(c,pts,color,width){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
export function drawArenaIdentity(c,view){
 const p=ARENA_IDENTITIES[view.arena];if(!p)return;if(drawRiverBattlefield(c,view))return;
 const kit=view.images?.['game-kit'];c.save();c.beginPath();c.rect(18,188,504,676);c.clip();c.imageSmoothingEnabled=false;
 switch(view.arena){
 case 'rainforest':path(c,[[35,245],[50,345],[85,405],[64,510],[35,630]],'#8a9b7a',38);path(c,[[35,245],[50,345],[85,405],[64,510],[35,630]],'#3d7475',24);for(let i=0;i<8;i++)stone(c,88+(i%2)*9,306+i*49,17,7,'#687d67');break;
 case 'bamboo':path(c,[[496,250],[465,355],[492,485],[453,620],[485,790]],'#5a817b',31);for(let i=0;i<8;i++)stone(c,190+i%3*16,300+i*60,20,10,'#a4a68a');for(const x of [45,61,479,495])for(let y=250;y<800;y+=28){c.fillStyle='#6a7e51';c.fillRect(x,y,5,24);c.fillStyle='#c0c28c';c.fillRect(x,y,5,2);}break;
 case 'temple':for(let i=0;i<6;i++)stone(c,26+i*9,340+i*10,57-i*3,18,'#ac956f');for(const x of [60,465])for(let j=0;j<3;j++){stone(c,x,570+j*42,15,30,'#a48b68');stone(c,x-3,568+j*42,21,4,'#c1a983');}break;
 case 'rooftop':for(const [x,y] of [[60,360],[425,680]]){stone(c,x,y,45,28,'#52666d');for(let i=0;i<6;i++){c.fillStyle='#203541';c.fillRect(x+5+i*6,y+5,2,17);}}for(let y=330;y<740;y+=67){c.fillStyle='#a6b6b13d';c.fillRect(200,y,29,3);c.fillRect(200,y,3,16);}break;
 case 'silver':for(let i=0;i<17;i++){const x=170+Math.sin(i*.55)*26,y=285+i*31;c.fillStyle='#627b8a55';c.fillRect(x+(i%2?7:-7),y,4,2);}for(const [x,y] of [[72,410],[446,690]]){drawGameProp(c,kit,'iceRock',x,y,1.8);c.fillStyle='#d9e6e6';c.fillRect(x-8,y-17,13,3);}break;
 case 'crossing':for(let i=0;i<7;i++){c.fillStyle=i%2?'#afbab37a':'#bbc4b27a';c.fillRect(140+i*39,476,22,96);c.fillStyle='#354f5360';c.fillRect(142+i*39,500+(i%3)*13,17,5);}for(const x of [51,476])stone(c,x,690,16,34,'#293c43');break;
 case 'hollow':for(const side of [0,1])for(let i=0;i<4;i++){const x=side?498:42,y=295+i*140;path(c,[[x,y],[x+(side?-22:22),y+27],[x+(side?-14:14),y+57]],'#394737',5);drawGameProp(c,kit,'shrub',x,y+33,1.15);}break;
 case 'cinder':case 'volcano':for(const [x,y] of (view.arena==='cinder'?[[52,370],[463,590],[90,760]]:[[40,320],[482,450],[66,710]])){polygon(c,[[x-15,y],[x+7,y-9],[x+23,y+8],[x+13,y+24],[x-10,y+19]],'#2b2d31');path(c,[[x-8,y+2],[x+7,y+5],[x+11,y+16]],view.arena==='cinder'?'#a76743':'#c78549',2);drawGameProp(c,kit,'basalt',x+17,y+3,1.2);}break;
 case 'shipwreck':for(let i=0;i<12;i++){const x=150+(i%3)*49,y=340+i*29;polygon(c,[[x,y],[x+92,y+8],[x+85,y+21],[x-4,y+12]],i%2?'#7c7963':'#6b705f');path(c,[[x+6,y+6],[x+75,y+12]],'#c0b48b55',1);}break;
 case 'sakura':for(let i=0;i<11;i++)stone(c,160+Math.sin(i*.46)*66,310+i*42,42,22,i%2?'#9eaa8c':'#b2b39b');for(let i=0;i<35;i++){c.fillStyle='#ddaab650';c.fillRect(110+i*43%320,335+i*71%420,3,1);}break;
 case 'harbor':for(let i=0;i<16;i++){stone(c,30,306+i*30,92,28,i%2?'#8b8c73':'#7a806a');c.fillStyle='#b6a989';c.fillRect(35,309+i*30,3,2);}for(const y of [340,520,740]){stone(c,126,y,8,23,'#5f6a59');path(c,[[130,y],[135,y+75]],'#b6b392',1);}break;
 case 'moonlit':for(let i=0;i<9;i++){const x=200+Math.sin(i*.7)*49,y=320+i*48;stone(c,x,y,57,25,'#667583');if(i%3===0)stone(c,x+62,y+15,18,12,'#536775');}break;
 case 'autumn':for(const [x,y] of [[110,370],[415,610],[126,765]])for(let i=0;i<19;i++){c.fillStyle=['#aa7145','#c38a4b','#a98b4c'][i%3];c.fillRect(x+(i*17)%43-20,y+(i*11)%19-9,3,2);}break;
 case 'spear':for(const x of [48,470])for(let i=0;i<4;i++){stone(c,x,305+i*123,17,42,'#77828b');stone(c,x-3,301+i*123,23,5,'#a6aaa1');path(c,[[x+4,316+i*123],[x+11,325+i*123],[x+5,335+i*123]],'#404f5b',1);}break;
 case 'coast':polygon(c,[[18,240],[57,270],[89,420],[62,580],[98,740],[18,850]],'#4b7e83');path(c,[[53,280],[80,420],[54,580],[90,740]],'#c2c6a178',4);for(let i=0;i<9;i++)drawGameProp(c,kit,'rock',108+i%2*13,300+i*54,.7);break;
 case 'eclipse':for(let i=0;i<12;i++){const x=145+(i*73)%260,y=300+i*41;polygon(c,[[x,y],[x+35,y-4],[x+42,y+14],[x+5,y+21]],i%2?'#454653':'#545163');}break;
 case 'champion':for(const x of [39,492])for(const y of [295,730]){c.fillStyle='#d6bc6b';c.fillRect(x,y,9,21);c.fillStyle='#fff0b7';c.fillRect(x+2,y+2,5,2);}break;
 case 'stadium':path(c,[[60,540],[170,570],[265,543],[360,595],[481,569]],'#605d4a40',34);path(c,[[60,540],[170,570],[265,543],[360,595],[481,569]],'#b8a37d35',18);for(let i=0;i<20;i++){c.fillStyle='#55584b60';c.fillRect(80+i*67%390,550+i*13%45,2,1);}break;
 case 'forest':path(c,[[65,380],[143,420],[185,505],[160,620],[88,720]],'#777d5557',24);for(const [x,y] of [[70,380],[478,630],[80,760]]){path(c,[[x-15,y],[x+5,y+7],[x+22,y+28]],'#43543a',4);drawGameProp(c,kit,'grass',x+12,y+14,1.1);}break;
 case 'frost':polygon(c,[[45,460],[174,413],[220,426],[87,486]],'#9ab3bb55');for(const [x,y] of [[108,390],[395,670]])path(c,[[x,y],[x+19,y+16],[x+13,y+35],[x+29,y+48]],'#4d748b88',1.2);break;
 case 'storm':for(const [x,y] of [[110,375],[395,450],[160,700],[420,760]])polygon(c,[[x-26,y],[x-7,y-8],[x+27,y-2],[x+30,y+8],[x+5,y+13],[x-22,y+7]],'#183c4955');break;
 case 'temporal':for(let i=0;i<10;i++)stone(c,146+(i%3)*72+(i%2)*9,315+i*43,51,21,i%2?'#7e7d91':'#6d7188');break;
 case 'crystal':for(const [x,y] of [[48,390],[479,630],[61,760]])for(let j=0;j<3;j++){const xx=x+(j-1)*12;polygon(c,[[xx-7,y],[xx-5,y-20-j*4],[xx,y-32-j*5],[xx+7,y-13],[xx+6,y+2]],j%2?'#82b7bd':'#638f9f');path(c,[[xx,y-28-j*4],[xx+1,y-1]],'#c3e6da88',1);}break;
 }
 c.restore();
}
export function drawArenaSignature(c,view){
 if(!view.trainerMode)return;if(view.arena==='kalos-river'){drawRiverCurrent(c,view);return;}const p=ARENA_IDENTITIES[view.arena];if(!p||!view.cinematic)return;const t=view.clock;c.save();c.beginPath();c.rect(20,200,500,640);c.clip();
 if(['canopy-light','moon-shaft','eclipse-shadow','cloud-shadow'].includes(p.motion)){const x=80+Math.sin(t*.16)*35;c.globalAlpha=p.motion==='eclipse-shadow'?.08:.035;c.fillStyle=p.motion.includes('shadow')?'#0c1325':p.motion==='moon-shaft'?'#bcd5ea':'#e5d69b';polygon(c,[[x,210],[x+50,210],[x+240,830],[x+140,830]],c.fillStyle);}
 else for(let i=0;i<5;i++){const q=((t*(p.motion==='time-glints'?-.24:.32)+i*.23)%1+1)%1,x0=45+(i*109)%450,y0=290+(i*131)%500,x=['neon-pulse','signal-reflection','bamboo-wind'].includes(p.motion)?(i%2?487:53):p.motion==='fall-spray'?48+i%2*22:p.motion==='tide-glints'?35+i%2*60:p.motion==='facet-sparkle'?[48,479,61,479,48][i]:x0,y=p.motion==='facet-sparkle'?[366,606,736,615,375][i]:y0;c.globalAlpha=Math.sin(q*Math.PI)*.28;c.fillStyle=['vent-embers','lava-pulse'].includes(p.motion)?'#e2a16c':p.motion==='petal-eddies'?'#d8a3b2':p.motion==='cave-spores'?'#9cc19b':p.motion.includes('neon')||p.motion.includes('signal')?'#91c4cd':p.motion==='leaf-gust'?'#b89455':'#bdd4cf';
  if(['shore-break','tide-glints','fall-spray','salt-spray'].includes(p.motion)){c.fillRect(p.motion==='shore-break'?45+q*28:x,y+q*12,7+q*8,1);}
  else if(p.motion==='bamboo-wind'){path(c,[[x,y],[x+4+Math.sin(t+i)*3,y-15]],'#adc59c',.8);}
  else if(p.motion==='rain-ripples'){c.fillRect(x-q*7,y,3,1);c.fillRect(x+q*7,y+1,3,1);}
  else if(['facet-sparkle','gold-gleam','ice-sheen','neon-pulse','signal-reflection'].includes(p.motion)){c.fillRect(x,y,2+q*6,1);c.fillRect(x+2,y-2,1,4);}
  else c.fillRect(x+Math.sin(q*4+i)*7,y+(p.motion.includes('embers')?-1:1)*q*17,p.motion.includes('leaf')?4:2,1.5);
 }
 c.restore();
}
export function isNaturalArena(arena){return !ARENA_IDENTITIES[arena]?.crowd;}
