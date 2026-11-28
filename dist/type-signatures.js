import {drawTypeMotif} from './attack-polish.js?v=116';
export const TYPE_SIGNATURES={normal:'Pressure rings',fire:'Spiral flame',water:'Turbulent pressure jet',electric:'Branching arcs',grass:'Leaf helix',ice:'Crystal lance',fighting:'Aura fist',poison:'Viscous venom',ground:'Traveling fissure',flying:'Cyclone blades',psychic:'Telekinetic orbit',bug:'Wingbeat swarm',rock:'Faceted stone barrage',ghost:'Spectral wisp',dragon:'Dragon helix',dark:'Void crescents',steel:'Metallic rail lance',fairy:'Starlight ribbon'};
const TAU=Math.PI*2,clamp=n=>Math.max(0,Math.min(1,n));
const PRESERVE=new Set(['ice-beam','rock-slide','vine-whip','power-whip','swift','hyper-voice','snarl','metal-sound','roar-of-time','pin-missile','hurricane']);
export function queueTypeFlight(view,a,from,to,color,travel=330){
 const m=a.move;if(!TYPE_SIGNATURES[m.type]||PRESERVE.has(m.name)||m.fx==='meteor'||(m.type==='water'&&m.fx==='wave')||(m.type==='electric'&&m.fx==='bolt'))return false;
 const duration=travel+220;view.addFx('type-flight',from,to,color,duration,{moveType:m.type,moveName:m.name,delivery:m.fx,arrival:travel/duration,power:m.power,behindFighters:m.type==='ground',jets:m.name==='hydro-pump'&&a.actor.id===9,caster:a.actor,...(!a.dodge?{victim:a.target}:{})});return true;
}
export function queueTypeCharge(view,a,duration,color){
 if(a.move.name==='muddy-water'||!TYPE_SIGNATURES[a.move.type])return;view.addFx('type-charge',a.actor.pos,a.actor.pos,color,duration,{fighter:a.actor,moveType:a.move.type});
}
function ring(c,x,y,rx,ry,color,width=1.5){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.stroke();}
function star(c,x,y,r,color,angle=0){c.fillStyle=color;c.beginPath();for(let i=0;i<10;i++){const a=angle+i*Math.PI/5,s=i%2?r*.4:r;i?c.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s):c.moveTo(x+Math.cos(a)*s,y+Math.sin(a)*s);}c.closePath();c.fill();}
function leaf(c,x,y,a,size=6){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#9de46e';c.beginPath();c.moveTo(-size,0);c.quadraticCurveTo(0,-size*.75,size,0);c.quadraticCurveTo(0,size*.75,-size,0);c.fill();c.strokeStyle='#eff7bf';c.lineWidth=.8;c.beginPath();c.moveTo(-size*.6,0);c.lineTo(size*.6,0);c.stroke();c.restore();}
function shard(c,x,y,a,size=9,metal=false){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=metal?'#7f9aa8':'#81cced';c.beginPath();c.moveTo(size,0);c.lineTo(-size*.6,-size*.45);c.lineTo(-size*.35,size*.5);c.closePath();c.fill();c.fillStyle=metal?'#eff8fd':'#e9ffff';c.beginPath();c.moveTo(size,0);c.lineTo(-size*.6,-size*.45);c.lineTo(-size*.1,0);c.closePath();c.fill();c.restore();}
function rock(c,x,y,a,size){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#8e795e';c.strokeStyle='#4c473d';c.lineWidth=1;c.beginPath();for(let i=0;i<7;i++){const q=i*TAU/7,r=size*(i%2?.76:1);i?c.lineTo(Math.cos(q)*r,Math.sin(q)*r):c.moveTo(Math.cos(q)*r,Math.sin(q)*r);}c.closePath();c.fill();c.stroke();c.fillStyle='#c4b18d';c.beginPath();c.moveTo(-size*.7,-size*.3);c.lineTo(-size*.1,-size*.8);c.lineTo(size*.55,-size*.2);c.lineTo(0,0);c.closePath();c.fill();c.restore();}
function earthSpire(c,x,y,w,h,magma=false){if(h<=1)return;const hw=w/2;c.save();c.fillStyle='#2a1d15';c.beginPath();c.moveTo(x-hw-1.5,y);c.lineTo(x-hw*.35,y-h*.55);c.lineTo(x,y-h-1.5);c.lineTo(x+hw*.4,y-h*.5);c.lineTo(x+hw+1.5,y);c.closePath();c.fill();c.fillStyle=magma?'#5e2b1d':'#735237';c.beginPath();c.moveTo(x,y-h);c.lineTo(x+hw*.35,y-h*.48);c.lineTo(x+hw,y);c.lineTo(x,y);c.closePath();c.fill();c.fillStyle=magma?'#d97a38':'#d8b377';c.beginPath();c.moveTo(x,y-h);c.lineTo(x-hw*.35,y-h*.52);c.lineTo(x-hw,y);c.lineTo(x,y);c.closePath();c.fill();c.fillStyle=magma?'#ffe38f':'#f5dfb0';c.beginPath();c.moveTo(x,y-h);c.lineTo(x-hw*.25,y-h*.56);c.lineTo(x-hw*.08,y-h*.3);c.closePath();c.fill();c.restore();}
function worldSpire(c,x,y,angle,w,h,magma=false){if(h<=1)return;c.save();c.translate(x,y);c.rotate(-angle);earthSpire(c,0,0,w,h,magma);c.restore();}
function stroke(c,len,color,width,wave=0,phase=0,offset=0){c.strokeStyle=color;c.lineWidth=width;c.beginPath();for(let i=0;i<=36;i++){const q=i/36,y=offset+Math.sin(q*18-phase)*wave*Math.sin(q*Math.PI);i?c.lineTo(len*q,y):c.moveTo(0,y);}c.stroke();}
export function drawTypeSignature(c,e,t,view={}){
 if(!['type-flight','type-charge'].includes(e.kind))return false;if(t<0||t>=1)return true;
 const type=e.moveType;if(!TYPE_SIGNATURES[type])return true;
 const dx=e.to.x-e.from.x,dy=e.to.y-e.from.y,d=Math.max(1,Math.hypot(dx,dy)),angle=Math.atan2(dy,dx),fade=Math.min(1,(1-t)*5),p=clamp(t/(e.arrival||.65)),x=d*p,phase=t*18,compact=view.cinematic===false;
 c.save();c.globalAlpha=fade;c.lineCap='round';c.lineJoin='round';
 if(e.kind==='type-charge'){const pos=e.fighter?.pos||e.from;c.translate(pos.x,pos.y-(e.fighter?.surfLift||0));c.scale(.45,.45);c.globalAlpha=Math.sin(t*Math.PI)*.55;drawTypeMotif(c,type,0,12,1,0,1,0,0,t,.55*Math.sin(t*Math.PI),e.color,true);c.restore();return true;}
 c.translate(e.from.x,e.from.y);c.rotate(angle);const beam=['beam','flame'].includes(e.delivery),count=compact?5:10;
 if(type==='normal'){
  for(let i=0;i<5;i++){const q=(t*1.8+i*.18)%1,px=x-q*48;if(px<0)continue;c.globalAlpha=fade*(1-q)*.7;ring(c,px,0,3+q*6,8+q*15,'#eee9d9',1.4);}
  c.globalAlpha=fade;if(beam){stroke(c,x,'#c9b5e5',13,1,phase);stroke(c,x,'#fff8ec',4,1,phase);}else{stroke(c,x,'#e9dfc6',2);star(c,x,0,10,'#fff6db',t*4);}
 }else if(type==='fire'){
  if(beam){stroke(c,x,'#e95a2b',19,3,phase);stroke(c,x,'#ffad42',10,2,phase);stroke(c,x,'#fff0a8',3,1,phase);}
  for(let i=0;i<count;i++){const q=(i/count+t*.8)%1,px=x*q,off=Math.sin(q*24-phase)*11;c.fillStyle=i%2?'#ff702a':'#ffd078';c.beginPath();c.moveTo(px+9,off);c.quadraticCurveTo(px-5,off-11,px-20,off-Math.sin(phase+i)*5);c.quadraticCurveTo(px-8,off+8,px+9,off);c.fill();}if(!beam){c.fillStyle='#fff0ae';c.beginPath();c.arc(x,0,9,0,TAU);c.fill();}
 }else if(type==='water'){
  for(const offset of e.jets?[-9,9]:[0]){stroke(c,x,'#357eae',14,3,phase,offset);stroke(c,x,'#79d5e8',7,4,phase,offset);stroke(c,x,'#e1fbff',2,3,phase,offset);}
  for(let i=0;i<count;i++){const q=(i/count+t)%1;c.globalAlpha=fade*.7;ring(c,x*q,Math.sin(q*30-phase)*10,2+i%3,2+i%3,'#c6f7fb',1);}if(e.delivery==='orb')ring(c,x,0,16,16,'#d1fcff',2.5);
 }else if(type==='electric'){
  for(let branch=0;branch<3;branch++){c.strokeStyle=branch?'#fff6ad':'#ffdc55';c.lineWidth=branch?1.5:4;c.beginPath();c.moveTo(0,0);for(let i=1;i<=16;i++){const q=i/16,j=i===16?0:Math.sin(i*3.71+Math.floor(t*18))*9;c.lineTo(x*q,j+Math.sin(q*Math.PI)*branch*8);}c.stroke();}ring(c,x,0,13,13,'#fff3a8',1.5);
 }else if(type==='grass'){
  if(beam){stroke(c,x,'#7cbd51',17,1,phase);stroke(c,x,'#dce990',8,1,phase);stroke(c,x,'#fffac8',3,0,phase);}
  for(let i=0;i<count;i++){const q=(i/count+t*.8)%1;leaf(c,x*q,Math.sin(q*20-phase)*15,phase+i,4+i%3);}if(!beam){c.fillStyle='#dbf29a';c.beginPath();c.arc(x,0,8,0,TAU);c.fill();}
 }else if(type==='ice'){
  stroke(c,x,'#7ac6e5',6,1,phase);stroke(c,x,'#efffff',2);for(let i=0;i<count;i++){const q=(i/count+t)%1;shard(c,x*q,Math.sin(i*2.4)*8,t*3+i,5+i%3);}shard(c,x,0,0,15);
 }else if(type==='fighting'){
  for(let i=0;i<4;i++){const q=(i*.25+t*2)%1;c.globalAlpha=fade*(1-q);ring(c,x-q*35,0,3+q*5,9+q*10,'#ffbc83',2);}
  c.globalAlpha=fade;c.save();c.translate(x,0);c.fillStyle='#d77d4b';c.strokeStyle='#ffe6b8';c.lineWidth=1.6;c.beginPath();c.moveTo(-11,-8);c.lineTo(-2,-11);c.lineTo(9,-8);c.lineTo(13,-2);c.lineTo(11,6);c.lineTo(3,9);c.lineTo(-7,7);c.lineTo(-12,1);c.closePath();c.fill();c.stroke();for(let i=0;i<3;i++){c.beginPath();c.moveTo(i*4-2,-7);c.lineTo(i*4-3,-2);c.stroke();}c.restore();
 }else if(type==='poison'){
  for(let i=0;i<count;i++){const q=(i/count+t*.7)%1,px=x*q,off=Math.sin(q*9+phase)*9;c.fillStyle=i%3?'#9b53be':'#adc966';c.beginPath();c.arc(px,off,3+i%3,0,TAU);c.fill();}
  c.fillStyle='#8550ab';c.beginPath();for(let i=0;i<20;i++){const a=i*TAU/20,r=13+Math.sin(a*3+phase)*2;i?c.lineTo(x+Math.cos(a)*r,Math.sin(a)*r):c.moveTo(x+Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();ring(c,x-3,-4,3,2,'#e9c7f4',1.5);
 }else if(type==='ground'){
  const mv=e.moveName||'',magma=/earth-power|precipice|tectonic|scorch|fissure/.test(mv),quake=/earthquake|bulldoze|magnitude/.test(mv),mud=/mud/.test(mv);
  const pts=[];for(let i=0;i<=20;i++){const q=i/20;if(q>p+.04)break;pts.push([d*q,16+Math.sin(i*4.7)*9*(1-q*.25)]);}
  if(pts.length>1){
   c.strokeStyle='#241913';c.lineWidth=magma?15:12;c.beginPath();pts.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.stroke();
   c.strokeStyle='#4f3827';c.lineWidth=7;c.stroke();
   for(let i=2;i<pts.length;i+=3){const [px,py]=pts[i],s=i%2?1:-1;c.lineWidth=2.6;c.strokeStyle='#241913';c.beginPath();c.moveTo(px,py);c.lineTo(px+s*20,py+s*15);c.lineTo(px+s*34,py+s*11);c.stroke();}
   c.strokeStyle=magma?'#ff9d3b':mud?'#967048':'#ffd987';c.lineWidth=magma?3.2:2.2;c.beginPath();pts.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.stroke();
  }
  for(let i=0;i<8;i++){
   const q=i/7;if(q>p)continue;const px=d*q,py=16+Math.sin(q*20*4.7)*4,local=clamp((p-q)*3.8),h=(34+(i%3)*12+(magma?12:0))*Math.sin(Math.min(1,local)*Math.PI);
   c.save();c.translate(px,py+2);c.rotate(-angle);c.globalAlpha=fade*.38;c.fillStyle=mud?'#6e4d32':'#c9b28a';c.beginPath();c.ellipse(0,0,11+local*12,4+local*4.5,0,0,TAU);c.fill();c.restore();
   c.globalAlpha=fade;
   if(mud){c.fillStyle='#5c3d24';c.beginPath();c.arc(px,py-h*.35,6+local*6,0,TAU);c.fill();c.fillStyle='#c9a370';c.beginPath();c.arc(px-2,py-h*.35,3.2,0,TAU);c.fill();}
   else worldSpire(c,px,py+2,angle,16+(i%2)*5,h,magma);
  }
  if(p>.52){
   const iq=clamp((p-.52)/.48),rx=18+iq*(quake?64:46);
   c.save();c.translate(x,18);c.rotate(-angle);
   c.globalAlpha=fade*(1-iq*.5)*.82;ring(c,0,0,rx,rx*.36,magma?'#ffbe63':'#f0cd89',quake?3.4:2.4);
   if(quake)ring(c,0,0,rx*.65,rx*.24,'#5e432b',2.6);
   if(magma){const mg=c.createRadialGradient(0,-14,2,0,-14,42);mg.addColorStop(0,'rgba(255,216,120,.55)');mg.addColorStop(1,'rgba(255,120,40,0)');c.globalAlpha=fade*Math.sin(iq*Math.PI);c.fillStyle=mg;c.fillRect(-44,-58,88,68);}
   c.globalAlpha=fade;
   for(let j=-2;j<=2;j++)earthSpire(c,j*11,4-Math.abs(j)*2,17-Math.abs(j)*2,(50-Math.abs(j)*9+(magma?10:0))*Math.sin(iq*Math.PI),magma);
   c.restore();
  }
  for(let i=0;i<6;i++){const a=i*1.1+t*4.5,rad=10+t*30;rock(c,x+Math.cos(a)*rad*.7,12+Math.sin(a)*rad*.4-Math.sin(t*Math.PI)*20,-t*4+i,5+i%3*1.5);}
 }else if(type==='flying'){
  for(let i=0;i<6;i++){const q=i/5,px=x-q*54;c.globalAlpha=fade*(1-q*.7);c.strokeStyle=i%2?'#b7d6e7':'#f0fbff';c.lineWidth=1.7;c.beginPath();c.ellipse(px,0,6+q*7,8+q*17,Math.sin(t*8+i)*.18,t*9+i,t*9+i+Math.PI*1.6);c.stroke();}for(let i=0;i<4;i++)shard(c,x-i*14,Math.sin(t*11+i)*13,-.5+i*.2,5);
 }else if(type==='psychic'){
  for(let i=0;i<3;i++){c.save();c.translate(x,0);c.rotate(phase*(i%2?1:-1)*.35+i);ring(c,0,0,18+i*3,5+i,'#ef9cd9',1.5);c.restore();}c.strokeStyle='#ffdbf2';c.lineWidth=1.5;c.save();c.translate(x,0);c.rotate(t*5);c.strokeRect(-8,-8,16,16);c.restore();for(let i=0;i<4;i++){const q=(i*.25+t)%1;ring(c,x*q,0,2+q*4,5+q*7,'#bd7bc8',1);}
 }else if(type==='bug'){
  for(let i=0;i<7;i++){const q=(i/7+t*.7)%1,px=x*q,off=Math.sin(q*19+phase+i)*16;c.fillStyle='#cee87a';c.beginPath();c.ellipse(px,off,4,2,0,0,TAU);c.fill();c.strokeStyle='#dff8ac';c.lineWidth=1;c.beginPath();c.ellipse(px-1,off-3,4,2,Math.sin(phase*2+i),0,TAU);c.ellipse(px-1,off+3,4,2,-Math.sin(phase*2+i),0,TAU);c.stroke();}if(e.delivery==='wave')for(let i=0;i<3;i++)ring(c,x-i*12,0,5,12+i*6,'#c9e46f',1);
 }else if(type==='rock'){
  for(let i=0;i<5;i++){const q=clamp(p*1.4-i*.09),px=d*q,off=Math.sin(i*2.4)*13-Math.sin(q*Math.PI)*12;rock(c,px,off,t*5+i,6+i%3*2);}
  }else if(type==='ghost'&&e.moveName==='shadow-ball'){
  for(let i=5;i>=1;i--){c.globalAlpha=fade*(1-i/6)*.55;c.fillStyle=i%2?'#8051bb':'#b68bdd';c.beginPath();c.ellipse(x-i*8,Math.sin(phase-i)*4,Math.max(2,12-i*1.5),Math.max(2,10-i),0,0,TAU);c.fill();}
  c.globalAlpha=fade;c.fillStyle='#25143d';c.beginPath();c.arc(x,0,14,0,TAU);c.fill();c.strokeStyle='#ba8eeb';c.lineWidth=2;c.stroke();c.fillStyle='#7243a8';c.beginPath();c.arc(x-1,-1,10,0,TAU);c.fill();c.strokeStyle='#debeff';c.lineWidth=1.8;c.beginPath();c.arc(x-2,-2,7,phase,phase+Math.PI*1.3);c.stroke();
 }else if(type==='ghost'){
  c.fillStyle='#7450b6';c.beginPath();c.moveTo(x+12,0);c.bezierCurveTo(x+8,-20,x-13,-20,x-25,-6);c.quadraticCurveTo(x-45,Math.sin(phase)*14,x-64,0);c.quadraticCurveTo(x-20,27,x+12,0);c.fill();c.fillStyle='#251436';c.beginPath();c.ellipse(x,0,10,12,0,0,TAU);c.fill();c.fillStyle='#e9cafa';c.fillRect(x+2,-6,4,2);c.fillRect(x+2,3,4,2);for(let i=0;i<5;i++){const q=i/5;c.globalAlpha=fade*(1-q)*.4;ring(c,x-q*55,Math.sin(q*9+phase)*8,4,5,'#ab83d5',1);}
 }else if(type==='dragon'){
  stroke(c,x,'#6d63ce',11,4,phase);for(const sign of [-1,1])stroke(c,x,sign>0?'#c2b4ff':'#97dbef',2,10,phase+sign*Math.PI/2);c.fillStyle='#b2a9f7';c.beginPath();c.moveTo(x+18,0);c.lineTo(x+6,-5);c.lineTo(x-1,-16);c.lineTo(x-4,-4);c.lineTo(x-14,-9);c.lineTo(x-8,4);c.lineTo(x,11);c.lineTo(x+7,4);c.closePath();c.fill();c.fillStyle='#fff5c8';c.fillRect(x+5,-3,3,2);
 }else if(type==='dark'){
  for(let i=0;i<3;i++){c.save();c.translate(x-i*11,0);c.rotate(phase*.5+i*2);c.fillStyle='#191222';c.strokeStyle='#af799b';c.lineWidth=1.4;c.beginPath();c.arc(0,0,13+i*2,-1.3,1.3);c.quadraticCurveTo(-4,0,4,-12);c.closePath();c.fill();c.stroke();c.restore();}for(let i=0;i<4;i++){const q=(i*.25+t)%1;c.fillStyle='#4a2c50';c.fillRect(x*q,Math.sin(q*13)*9,4,2);}
 }else if(type==='steel'){
  if(beam){stroke(c,x,'#7b9ca9',14,0,phase);stroke(c,x,'#e3f3f4',5,0,phase);}for(let i=0;i<6;i++){const q=(i/6+t)%1;shard(c,x*q,Math.sin(i*2.3)*5,0,7,true);}shard(c,x,0,0,19,true);for(let i=0;i<5;i++){const q=(t*1.7+i*.2)%1;c.strokeStyle='#fff8dd';c.lineWidth=1;c.beginPath();c.moveTo(x*q-5,9);c.lineTo(x*q+3,9);c.stroke();}
 }else if(type==='fairy'){
  for(const sign of [-1,1])stroke(c,x,sign>0?'#f1aacd':'#f6dbac',2,8,phase+sign);for(let i=0;i<6;i++){const q=(i/6+t*.7)%1;star(c,x*q,Math.sin(q*13+phase)*13,3+i%3,'#fff1bd',t*3+i);}star(c,x,0,12,'#f5b9de',t*3);star(c,x,0,5,'#fff8df',-t*3);
 }
 c.restore();return true;
}
