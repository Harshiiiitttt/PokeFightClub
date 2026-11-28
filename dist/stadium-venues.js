import {stadiumOutline,stadiumCourtPath,drawVenueArchitecture,nearStadiumFeature} from './stadium-architecture.js?v=116';
import {crowdPose} from './crowd-motion.js?v=116';
import {stadiumPulse} from './trainer-arena-life.js?v=116';
export const STADIUM_VENUES={
 'aurora-dome':{name:'Aurora Dome',base:'#334f68',tile:'#3c5a72',stand:'#1b2944',seat:'#485d8d',accent:'#93e5e2',kind:'aurora'},
 'ember-colosseum':{name:'Ember Colosseum',base:'#856349',tile:'#907056',stand:'#362d36',seat:'#72514b',accent:'#efbe77',kind:'ember'},
 'storm-dome':{name:'Storm Circuit Dome',base:'#354b55',tile:'#3c555f',stand:'#172c3a',seat:'#345f70',accent:'#94d4ed',kind:'storm'}
};
export const isStadiumArena=key=>key==='battlegrounds'||key==='champion'||!!STADIUM_VENUES[key];
const palette=key=>STADIUM_VENUES[key]||(key==='champion'?{stand:'#263344',seat:'#4a5870',accent:'#dfc38a'}:{stand:'#17213a',seat:'#354773',accent:'#87b7e5'});
const random=n=>{const v=Math.sin(n*91.71+17.3)*43758.5453;return v-Math.floor(v);};
const COURT={left:43,right:497,top:190,bottom:866},TAU=Math.PI*2;
export function drawSteppedStands(c,view){
 const p=palette(view.arena);c.save();c.fillStyle=p.stand;c.fillRect(-160,-160,860,1280);
 for(let tier=12;tier>=0;tier--){const d=12+tier*28,x=COURT.left-d,y=COURT.top-d,w=COURT.right-COURT.left+2*d,h=COURT.bottom-COURT.top+2*d;c.fillStyle=tier%2?p.stand:p.seat;stadiumOutline(c,view.arena,x,y,w,h,d);c.fill();c.strokeStyle='#9ba9bc45';c.lineWidth=2;c.stroke();stadiumOutline(c,view.arena,x+3,y+4,w-6,h-8,d);c.strokeStyle='#080e2059';c.lineWidth=4;c.stroke();}
 // Stair aisles remain clearly separate from spectator rows.
 c.fillStyle='#586478';for(const x of [148,266,384])for(const [top,bottom] of [[-160,190],[866,1120]]){c.fillRect(x,top,9,bottom-top);c.fillStyle='#aeb9c14f';for(let y=top;y<bottom;y+=9)c.fillRect(x,y,9,1);c.fillStyle='#586478';}
 for(const y of [340,526,712])for(const [left,right] of [[-160,43],[497,700]]){c.fillStyle='#586478';c.fillRect(left,y,right-left,9);c.fillStyle='#aeb9c14f';for(let x=left;x<right;x+=9)c.fillRect(x,y,1,9);}
 c.fillStyle='#111b2d';stadiumOutline(c,view.arena,35,182,470,692,0,true);c.fill();c.strokeStyle=p.accent;c.lineWidth=2;stadiumOutline(c,view.arena,38,185,464,686,0,true);c.stroke();drawVenueArchitecture(c,view,p);c.restore();
}
const seats=new Map();
export function stadiumSeats(arena='battlegrounds'){
 if(seats.has(arena))return seats.get(arena);const list=[];let id=0;
 for(let y=-136,row=0;y<1110;y+=32,row++)for(let x=-142+(row%2)*12;x<690;x+=24){
  if(x>30&&x<510&&y>185&&y<900)continue;
  const zone=y<190?0:y>866?1:x<43?2:3;
  if(zone<2&&[152,270,388].some(v=>Math.abs(x-v)<17))continue;
  if(zone>=2&&[344,530,716].some(v=>Math.abs(y-v)<23))continue;
  if(nearStadiumFeature(x,y))continue;
  const n=id++;list.push({x:x+(random(n+17)-.5)*4,y:y+(random(n+811)-.5)*4,zone,id:n,tier:row,corner:(x<43||x>497)&&(y<190||y>866)});
 }
 seats.set(arena,list);return list;
}
export function drawSteppedCrowd(c,view){
 const p=palette(view.arena),pulse=stadiumPulse(view),z=view._zoomNow||1,px=view._panXNow||0,py=view._panNow||0;
 const visible={left:270+(-270-px)/z-40,right:270+(270-px)/z+40,top:480+(-480-py)/z-12,bottom:480+(480-py)/z+52};
 const pool=['boy','lass','cooltrainer_m','cooltrainer_f','gentleman','sitting_boy','black_belt','beauty','rocker','sailor','picnicker','camper'];
 const seed=[...view.arena].reduce((n,x)=>n+x.charCodeAt(0),view.crowdSeed||0);
 c.save();c.imageSmoothingEnabled=false;
 for(const s of stadiumSeats(view.arena)){
  if(s.x<visible.left||s.x>visible.right||s.y<visible.top||s.y>visible.bottom)continue;
  c.fillStyle='#0b112a';c.fillRect(Math.round(s.x-10),Math.round(s.y-12),20,16);c.fillStyle=p.seat;c.fillRect(Math.round(s.x-9),Math.round(s.y-10),18,5);c.fillRect(Math.round(s.x-9),Math.round(s.y+2),18,3);
  if(random(s.id*3+seed)<.09)continue;
  const pose=crowdPose(view,s.id,s.zone,pulse),image=view.images['npc-'+pool[pose.type%pool.length]]||view.images['npc-boy'];if(!image?.width)continue;
  const scale=1.28+(random(s.id+seed+901)-.5)*.08,frame=Math.min(pose.frame,Math.floor(image.width/16)-1);c.save();c.translate(Math.round(s.x+pose.sway),Math.round(s.y-pose.hop));c.rotate(pose.tilt);if(s.zone===2)c.scale(-1,1);
  c.globalAlpha=.9;c.drawImage(image,frame*16,0,16,32,-8*scale,-32*scale,16*scale,32*scale);c.restore();
 }
 c.restore();
}
export function stadiumTrainerBox(box){return{x:box.feet.x-22,y:box.feet.y-24,w:44,h:32};}
export function drawStadiumTrainerBoxes(c,view,stances){
 if(view.pokemonOnly||!isStadiumArena(view.arena))return;c.save();
 stances.forEach((stance,team)=>{const b=stadiumTrainerBox(stance);c.fillStyle='#10202b24';c.fillRect(b.x,b.y,b.w,b.h);c.lineWidth=1.5;c.strokeStyle=team?'#91c6e6a8':'#e6a39da8';c.strokeRect(b.x,b.y,b.w,b.h);c.fillStyle=c.strokeStyle;c.fillRect(b.x+18,b.y+b.h-1,8,2);});c.restore();
}
export function drawNewStadiumFloor(c,view){
 const p=STADIUM_VENUES[view.arena];if(!p)return false;
 c.save();c.fillStyle=p.stand;c.fillRect(0,0,540,960);stadiumCourtPath(c,view.arena);c.clip();c.fillStyle=p.base;c.fillRect(43,190,454,676);
 if(p.kind==='aurora'){
  for(let y=192,row=0;y<880;y+=36,row++)for(let x=36+(row%2)*21;x<520;x+=42){c.beginPath();for(let i=0;i<6;i++){const t=i*TAU/6;c.lineTo(x+24*Math.cos(t),y+24*Math.sin(t));}c.closePath();c.fillStyle=(row+Math.floor(x/42))%3?'#3c5a72':'#45697d';c.fill();c.strokeStyle='#b8e6e314';c.lineWidth=1;c.stroke();}
  c.strokeStyle='#b3ece78a';c.lineWidth=3;stadiumCourtPath(c,view.arena,16);c.stroke();
 }else if(p.kind==='ember'){
  for(let y=190,row=0;y<880;y+=24,row++)for(let x=20+(row%2)*24;x<520;x+=48){c.fillStyle=(row+Math.floor(x/48))%3?'#8d6952':'#98785c';c.fillRect(x+1,y+1,46,22);}
  c.fillStyle='#b99a6b';c.beginPath();c.ellipse(270,528,195,262,0,0,TAU);c.fill();c.strokeStyle='#ead5a07a';c.lineWidth=6;c.stroke();
  for(let i=0;i<900;i++){const x=75+random(i+100)*390,y=266+random(i+1700)*524;if(((x-270)/190)**2+((y-528)/256)**2<1){c.fillStyle=i%2?'#604a3720':'#f3d9a22c';c.fillRect(x,y,2,1);}}
  
 }else{
  for(let y=190,row=0;y<880;y+=64,row++)for(let x=43;x<510;x+=76){c.fillStyle=row%2?'#3c555f':'#30434c';c.fillRect(x+2,y+2,72,60);c.strokeStyle='#a6b7bc26';c.lineWidth=1;c.strokeRect(x+5,y+5,66,54);for(const dx of [8,65]){c.fillStyle='#8b9ba35c';c.fillRect(x+dx,y+8,2,2);c.fillRect(x+dx,y+53,2,2);}}
  c.strokeStyle='#a2d3df89';c.lineWidth=3;stadiumCourtPath(c,view.arena,17);c.stroke();
 }
 // Familiar painted Poké Ball emblem, shared across stadium floor materials.
 const radius=106,button=19;c.strokeStyle=p.kind==='ember'?'#f5e4b9b8':'#d5eee6b3';c.lineWidth=3;c.beginPath();c.arc(270,528,radius,0,TAU);c.moveTo(270-radius,528);c.lineTo(270-button,528);c.moveTo(270+button,528);c.lineTo(270+radius,528);c.moveTo(270+button,528);c.arc(270,528,button,0,TAU);c.stroke();c.lineWidth=1.5;c.beginPath();c.arc(270,528,11,0,TAU);c.stroke();
 c.restore();return true;
}
export function drawStadiumLive(c,view){
 const p=STADIUM_VENUES[view.arena];if(!p||view.cinematic===false)return;const t=view.clock,pulse=stadiumPulse(view);c.save();
 for(let i=0;i<18;i++)for(const side of [0,1]){const y=214+i*36,wave=Math.max(0,Math.sin(t*(p.kind==='storm'?4.5:2.8)-i*.65));c.globalAlpha=.22+wave*.42+pulse*.25;c.fillStyle=p.accent;c.fillRect(side?501:35,y,3,16);}
 if(p.kind==='aurora'){c.globalAlpha=.06+pulse*.045;c.strokeStyle='#b9e9f2';c.lineWidth=7;for(const side of [-1,1]){c.beginPath();c.moveTo(270+side*190,210);c.bezierCurveTo(270+side*(90+Math.sin(t*.7)*30),400,270-side*80,660,270+side*190,845);c.stroke();}}
 if(p.kind==='ember')for(const [x,y] of [[29,235],[511,235],[29,835],[511,835]])for(let i=0;i<3;i++){const h=9+Math.sin(t*9+i*2+x)*3;c.globalAlpha=.6;c.fillStyle=i%2?'#ffb859':'#eb8245';c.beginPath();c.moveTo(x-3+i,y);c.quadraticCurveTo(x-5,y-h*.5,x+Math.sin(t*6+i)*2,y-h);c.quadraticCurveTo(x+6,y-h*.3,x+3,y);c.fill();}
 if(p.kind==='storm'){const q=(t*.7)%1;c.globalAlpha=(1-q)*.15;c.strokeStyle=p.accent;c.lineWidth=1.2;for(const [x,y] of [[96,350],[430,700],[95,740]]){c.beginPath();c.ellipse(x,y,3+q*15,1+q*5,0,0,TAU);c.stroke();}}
 c.restore();
}
export function installStadiumChoices(document){
 const host=document.querySelector('.arena-option')?.parentElement;if(!host)return;
 for(const [id,p] of Object.entries(STADIUM_VENUES)){if(host.querySelector('[data-arena="'+id+'"]'))continue;const button=document.createElement('button'),art=document.createElement('span'),label=document.createElement('strong');button.type='button';button.className='arena-option';button.dataset.arena=id;button.title=p.name+' · Animated stadium';art.className='arena-art';art.style.backgroundImage="url('assets/arenas/previews/"+id+".png?v=116')";label.textContent=p.name;button.append(art,label);host.append(button);}
}
