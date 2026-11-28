const mod=(n,d)=>(n%d+d)%d;
const stroke=(c,points)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
export function queueArenaReaction(view,pos,color,strength){
 if(!view.cinematic)return;
 const power=typeof strength==='boolean'?(strength?1:.3):strength;
 if(power<.5)return;
 const list=view.arenaReactions||(view.arenaReactions=[]),now=view.clock||0;
 // Swarm hits within the same patch share a ground response.
 if(list.some(e=>now-e.start<.15&&Math.hypot(e.x-pos.x,e.y-pos.y)<65))return;
 list.push({x:pos.x,y:pos.y+26,color,power,start:now});
 if(list.length>12)list.shift();
}
export function drawEnvironmentLife(c,mood,time,enabled=true,reactions=[],naturalGround=false){
 if(!enabled)return;
 c.save();
 const forest=mood==='fireflies',water=mood==='tide',cold=mood==='snow',hot=mood==='embers',magic=['aether','eclipse','crystal'].includes(mood);
 // Low ground haze at the margins; the centre and HUD remain readable.
 for(const side of [0,1])for(let i=0;i<4;i++){
  const x=side?505:35,y=230+i*158+Math.sin(time*.35+i)*17;
  c.globalAlpha=.09+.03*Math.sin(time*.7+i);c.fillStyle=cold?'#d3f2ff':hot?'#dc845c':forest?'#a4c8ae':'#c3ccda';
  c.beginPath();c.ellipse(x+Math.sin(time*.4+i)*22,y,64+Math.sin(time*.5+i)*16,16,0,0,Math.PI*2);c.fill();
 }
 if(forest){
  for(let i=0;i<20;i++){
   const x=mod(i*137+time*(20+i%3*5)+Math.sin(time+i)*16,540),y=160+mod(i*91+time*(15+i%4),650);
   c.save();c.translate(x,y);c.rotate(Math.sin(time*1.3+i)*.95+i);c.globalAlpha=.62;c.fillStyle=i%3?'#9dc862':'#e4ca6e';
   c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(0,-6,7,0);c.quadraticCurveTo(0,5,-6,0);c.fill();c.restore();
  }
  c.strokeStyle='#78ab74';c.lineWidth=2.4;c.globalAlpha=.55;
  for(const x of [31,509])for(let i=0;i<8;i++){const y=195+i*79,bend=Math.sin(time*2.1+i)*5.5;stroke(c,[[x-4,y],[x+bend-2,y-13],[x,y],[x+bend+6,y-11]]);}
 }else if(water){
  c.strokeStyle='#ccfaff';c.lineWidth=2.5;
  for(const side of naturalGround?[0]:[0,1])for(let i=0;i<6;i++){const phase=mod(time*.27+i*.18,1),x=side?508-phase*26:32+phase*26,y=195+i*122;
   c.globalAlpha=Math.sin(phase*Math.PI)*.46;c.beginPath();for(let j=0;j<9;j++){const yy=y+j*9,xx=x+Math.sin(j*.8+time*2.6+i)*5;j?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.stroke();}
 }else if(hot){
  c.strokeStyle='#ffc078';c.lineWidth=1.5;
  for(const x of [38,502])for(let i=0;i<6;i++){c.globalAlpha=.22;c.beginPath();for(let j=0;j<10;j++){const y=220+i*112-j*6,xx=x+Math.sin(time*3.6+j*.9+i)*6.5;j?c.lineTo(xx,y):c.moveTo(xx,y);}c.stroke();}
  for(let i=0;i<14;i++){const q=mod(time*.45+i*.19,1),x=(i%2?495:45)+Math.sin(time*4+i)*12,y=800-q*560;c.globalAlpha=Math.sin(q*Math.PI)*.6;c.fillStyle=i%2?'#ffdf78':'#ff7338';c.fillRect(x,y,2.5,3.5);}
 }else if(magic){
  c.strokeStyle=mood==='eclipse'?'#efc7ff':'#c4efff';c.lineWidth=1.5;
  for(const x of [48,492])for(let i=0;i<7;i++){const y=190+i*98+Math.sin(time*1.1+i)*9,pulse=Math.max(0,Math.sin(time*1.8+i));c.globalAlpha=.14+pulse*.48;
   stroke(c,[[x-6,y],[x,y-8],[x+6,y],[x,y+8],[x-6,y]]);}
 }else if(mood==='crowd'){
  for(const side of [0,1]){c.globalAlpha=.075;c.fillStyle='#dff0ff';const x=side?520:20,sweep=Math.sin(time*.55+(side?2:0))*85;
   c.beginPath();c.moveTo(x,155);c.lineTo(x-48+sweep,810);c.lineTo(x+48+sweep,810);c.closePath();c.fill();}
 }else{
  c.strokeStyle=cold?'#e8fbff':'#e6d5ad';c.lineWidth=1.4;
  for(let i=0;i<14;i++){const x=mod(i*113+time*(cold?36:58),640)-50,y=190+i*48;
   c.globalAlpha=.28;stroke(c,[[x,y],[x+26,y-3],[x+48,y]]);}
 }
 for(const e of naturalGround?[]:reactions){
  const age=time-e.start;if(age<0||age>4.5)continue;
  const t=Math.min(1,age/1.15),fade=1-t,heavy=e.power>=.75;
  if(t<1){const light=c.createRadialGradient(e.x,e.y,8,e.x,e.y,heavy?170:105);light.addColorStop(0,e.color);light.addColorStop(1,'#00000000');c.fillStyle=light;c.globalAlpha=fade*(heavy?.28:.18);c.fillRect(e.x-170,e.y-170,340,340);}
  if(heavy&&!water){
   c.globalAlpha=Math.max(0,1-age/4.5)*.45;c.strokeStyle=cold?'#e6f9ff':'#1b1624';c.lineWidth=2;
   for(let i=0;i<7;i++){const a=i*1.9+.3,r=22+Math.min(1,age*5)*34;
    stroke(c,[[e.x,e.y],[e.x+Math.cos(a)*r*.52,e.y+Math.sin(a)*r*.26],[e.x+Math.cos(a+.18)*r,e.y+Math.sin(a+.18)*r*.5]]);}
  }
  if(t>=1)continue;
  c.strokeStyle=water?'#d4ffff':cold?'#ebfcff':e.color;c.lineWidth=2.2;c.globalAlpha=fade*.58;
  c.beginPath();c.ellipse(e.x,e.y,22+t*(heavy?152:90),6+t*(heavy?46:28),0,0,Math.PI*2);c.stroke();
  if(heavy){c.strokeStyle='#ffffff';c.lineWidth=1.4;c.globalAlpha=fade*.42;c.beginPath();c.ellipse(e.x,e.y,14+t*105,4+t*32,0,0,Math.PI*2);c.stroke();}
  for(let i=0;i<(heavy?18:10);i++){const a=i*2.1,r=14+t*(32+(i%5)*16),x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r*.42-Math.sin(t*Math.PI)*(18+i%4*7);
   c.globalAlpha=fade*.72;c.fillStyle=water?'#c6f6ff':cold?'#efffff':forest?'#a6c166':hot?'#ffb86b':'#cdb797';
   c.fillRect(Math.round(x),Math.round(y),i%3+2.5,water?6:3.5);
  }
 }
 c.restore();
}
