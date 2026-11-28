// Bounded, deterministic anime-style pixel & vector effects.
export function attackEase(t,style='smooth'){
 t=Math.max(0,Math.min(1,t));
 return style==='pressure'?t:style==='strike'?t*t:style==='recoil'?1-(1-t)**3:t*t*(3-2*t);
}
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const line=(c,x1,y1,x2,y2)=>{c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();};
function star4(c,x,y,r,w=r*.24,rot=0){
 c.save();c.translate(x,y);c.rotate(rot);c.beginPath();
 for(let i=0;i<8;i++){const a=i*Math.PI/4,rad=i%2?w:r;i?c.lineTo(Math.cos(a)*rad,Math.sin(a)*rad):c.moveTo(Math.cos(a)*rad,Math.sin(a)*rad);}
 c.closePath();c.fill();c.restore();
}
function crescent(c,x,y,r,thick,angle,span=1.35){
 c.save();c.translate(x,y);c.rotate(angle);c.beginPath();
 c.arc(0,0,r,-span,span);
 c.arc(-thick,0,Math.max(2,r-thick*.55),span,-span,true);
 c.closePath();c.fill();c.restore();
}
function hex(c,x,y,r,rot=0){
 c.beginPath();
 for(let i=0;i<6;i++){const a=rot+i*Math.PI/3;i?c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r):c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}
 c.closePath();
}
export function drawTypeMotif(c,tp,cx,cy,dx,dy,nx,ny,ang,t,fade,col,contact=false){
 const r=contact?18+t*26:20+t*24;c.save();c.globalAlpha=fade;
 if(tp==='fire'){
  for(let i=0;i<6;i++){const a=i*Math.PI/3+t*7,pr=6+(i%2)*4,px=cx+Math.cos(a)*r*.75,py=cy+Math.sin(a)*r*.65;c.globalAlpha=fade*.82;c.fillStyle=i%2?'#ff6b26':'#ffbf48';c.beginPath();c.arc(px,py,pr*(1-t*.3),0,Math.PI*2);c.fill();}
  c.fillStyle='#fff6b8';star4(c,cx,cy,r*.9,r*.2,t*5);
 }else if(tp==='water'){
  c.strokeStyle='#9beeff';c.lineWidth=2.2;c.beginPath();c.ellipse(cx,cy+10,r*1.05,r*.4,0,0,Math.PI*2);c.stroke();
  for(let i=0;i<7;i++){const a=i*.9+t*5,px=cx+Math.cos(a)*r*.85,py=cy+Math.sin(a)*r*.6-Math.sin(t*Math.PI)*10;c.fillStyle=i%2?'#e0fbff':'#4cb8eb';c.beginPath();c.arc(px,py,3.2-t*1.2,0,Math.PI*2);c.fill();}
 }else if(tp==='electric'){
  c.strokeStyle='#fff48a';c.lineWidth=2.2;
  c.beginPath();for(let i=0;i<=4;i++){const a=i*Math.PI*2/4+t*9,px=cx+Math.cos(a)*r,py=cy+Math.sin(a)*r*.75;i?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();
  for(let i=0;i<4;i++){const a=i*1.57+t*6;line(c,cx+Math.cos(a)*6,cy+Math.sin(a)*6,cx+Math.cos(a+.3)*r*1.1,cy+Math.sin(a+.3)*r*.9);}
 }else if(tp==='grass'){
  for(let i=0;i<6;i++){const a=i*Math.PI/3+t*6.5,px=cx+Math.cos(a)*r*.85,py=cy+Math.sin(a)*r*.65;c.save();c.translate(px,py);c.rotate(a+t*8);c.fillStyle=i%2?'#8de25f':'#c8f782';c.beginPath();c.moveTo(-7,0);c.quadraticCurveTo(0,-4.5,7,0);c.quadraticCurveTo(0,4.5,-7,0);c.fill();c.restore();}
 }else if(tp==='ice'){
  c.strokeStyle='#e8ffff';c.lineWidth=2;
  for(let i=0;i<3;i++){const a=i*Math.PI/3+t*1.5;line(c,cx-Math.cos(a)*r,cy-Math.sin(a)*r*.8,cx+Math.cos(a)*r,cy+Math.sin(a)*r*.8);}
  c.fillStyle='#ffffff';star4(c,cx,cy,r*.55,3,t*2);
 }else if(tp==='fighting'){
  c.strokeStyle='#ffd4a3';c.lineWidth=3*(1-t*.4);c.beginPath();c.ellipse(cx,cy,r*.95,r*.55,ang,0,Math.PI*2);c.stroke();
  c.fillStyle='#ff8e47';crescent(c,cx,cy,r*.95,8,ang,1.1);
  c.fillStyle='#fff6dc';star4(c,cx,cy,r*.75,r*.22,ang);
 }else if(tp==='poison'){
  for(let i=0;i<7;i++){const a=i*.9+t*2,dist=8+t*r*.95,px=cx+Math.cos(a)*dist,py=cy+Math.sin(a)*dist*.7-t*14,br=4.5+(i%3)*2;c.globalAlpha=fade*.86;c.fillStyle=i%2?'#c762ff':'#7bd959';c.beginPath();c.arc(px,py,br,0,Math.PI*2);c.fill();c.fillStyle='#f8e4ff';c.beginPath();c.arc(px-1.2,py-1.2,br*.3,0,Math.PI*2);c.fill();}
 }else if(tp==='ground'){
  const pop=Math.sin(Math.min(1,t*1.25)*Math.PI),rad=24+t*36;
  c.globalAlpha=fade*(1-t*.75)*.78;c.strokeStyle='#7a5330';c.lineWidth=3.5;c.beginPath();c.ellipse(cx,cy+20,rad,rad*.36,0,0,Math.PI*2);c.stroke();
  c.strokeStyle='#ffd68a';c.lineWidth=1.5;c.beginPath();c.ellipse(cx,cy+20,rad*.72,rad*.25,0,0,Math.PI*2);c.stroke();
  c.globalAlpha=fade*.85;c.strokeStyle='#2c1d14';c.lineWidth=2.5;
  for(let k=0;k<6;k++){const a=k*1.05+.3,r1=18+t*26;c.beginPath();c.moveTo(cx,cy+20);c.lineTo(cx+Math.cos(a)*r1*.6,cy+20+Math.sin(a)*r1*.24);c.lineTo(cx+Math.cos(a+.22)*r1,cy+20+Math.sin(a+.22)*r1*.38);c.stroke();}
  c.globalAlpha=fade;
  for(let i=-3;i<=3;i++){const px=cx+i*11,h=(38-Math.abs(i)*6.5)*pop,hw=7+Math.max(0,3-Math.abs(i))*1.4,py=cy+21;if(h<=1)continue;c.fillStyle='#2a1d14';c.beginPath();c.moveTo(px-hw-1.5,py);c.lineTo(px,py-h-1.5);c.lineTo(px+hw+1.5,py);c.closePath();c.fill();c.fillStyle='#6e4d32';c.beginPath();c.moveTo(px,py-h);c.lineTo(px+hw,py);c.lineTo(px,py);c.closePath();c.fill();c.fillStyle='#dfb97b';c.beginPath();c.moveTo(px,py-h);c.lineTo(px-hw,py);c.lineTo(px,py);c.closePath();c.fill();c.fillStyle='#fff0be';c.beginPath();c.moveTo(px,py-h);c.lineTo(px-hw*.45,py-h*.45);c.lineTo(px-hw*.1,py-h*.35);c.closePath();c.fill();}
  for(let i=0;i<8;i++){const a=i*.85+t*2,dist=14+t*36,bx=cx+Math.cos(a)*dist,by=cy+16+Math.sin(a)*dist*.36-Math.sin(t*Math.PI)*24;c.fillStyle=i%2?'#c79e63':'#694a30';c.fillRect(bx-2.5,by-2.5,5,4);}
 }else if(tp==='flying'){
  c.strokeStyle='#e8f8ff';c.lineWidth=2.4;
  for(let i=0;i<3;i++){c.beginPath();c.ellipse(cx,cy+10-i*12,r*(.9-i*.15),8+i*2,t*8+i*.6,0,Math.PI*1.45);c.stroke();}
 }else if(tp==='psychic'){
  for(let i=0;i<2;i++){c.strokeStyle=i?'#ffffff':'#ff8ae2';c.lineWidth=2.2;c.save();c.translate(cx,cy);c.rotate((i?1:-1)*t*5+i*.78);c.strokeRect(-r*.55,-r*.55,r*1.1,r*1.1);c.restore();}
  c.strokeStyle='#ffd4f6';c.lineWidth=1.8;c.beginPath();c.ellipse(cx,cy,r*.9,r*.35,0,0,Math.PI*2);c.stroke();
 }else if(tp==='bug'){
  c.strokeStyle='#d4f056';c.lineWidth=2;
  for(let i=0;i<3;i++){const ox=(i-1)*14,oy=(i%2?8:-8);hex(c,cx+ox,cy+oy,8+t*11,t*3+i);c.stroke();}
  for(let i=0;i<5;i++){const a=i*1.25+t*9;c.fillStyle='#f3ff9c';c.fillRect(cx+Math.cos(a)*r*.9,cy+Math.sin(a)*r*.7,3,3);}
 }else if(tp==='rock'){
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5+t*4,px=cx+Math.cos(a)*r*.85,py=cy+Math.sin(a)*r*.65;c.fillStyle=i%2?'#c7a274':'#8a6d49';c.beginPath();for(let v=0;v<5;v++){const va=v*Math.PI*2/5+a,vr=v%2?7:5;v?c.lineTo(px+Math.cos(va)*vr,py+Math.sin(va)*vr):c.moveTo(px+Math.cos(va)*vr,py+Math.sin(va)*vr);}c.closePath();c.fill();}
 }else if(tp==='ghost'){
  for(let i=0;i<4;i++){const a=i*Math.PI/2+t*6,px=cx+Math.cos(a)*r*.8,py=cy+Math.sin(a)*r*.65-t*10;c.fillStyle=i%2?'#ba7bff':'#2b0d4a';c.beginPath();c.arc(px,py,7-t*2,0,Math.PI*2);c.fill();c.fillStyle='#f4e6ff';c.fillRect(px-1.5,py-1.5,2.5,2.5);}
 }else if(tp==='dragon'){
  c.strokeStyle='#918aff';c.lineWidth=3;c.beginPath();for(let i=0;i<=12;i++){const q=i/12,a=q*Math.PI*3+t*10,px=cx+Math.cos(a)*r*(1-q*.3),py=cy+Math.sin(a)*r*.55-q*22;i?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();
  c.fillStyle='#e1dbff';star4(c,cx,cy-6,r*.8,r*.18,-t*5);
 }else if(tp==='dark'){
  c.strokeStyle='#c79eff';c.lineWidth=3.2;line(c,cx-r*.9,cy-r*.65,cx+r*.9,cy+r*.65);line(c,cx+r*.9,cy-r*.65,cx-r*.9,cy+r*.65);
  c.strokeStyle='#241536';c.lineWidth=5;c.globalAlpha=fade*.65;line(c,cx-r*.75,cy-r*.5,cx+r*.75,cy+r*.5);
 }else if(tp==='steel'){
  c.strokeStyle='#e6fbff';c.lineWidth=2.6;c.save();c.translate(cx,cy);c.rotate(t*6);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;c.fillStyle=i%2?'#d6eef2':'#8da6b2';c.fillRect(Math.cos(a)*r*.75-3,Math.sin(a)*r*.75-3,6,6);}
  c.restore();c.fillStyle='#ffffff';star4(c,cx,cy,r*1.05,3.2,Math.PI/4);
 }else if(tp==='fairy'){
  c.fillStyle='#ffc9f1';crescent(c,cx-4,cy,r*.75,7,t*4-1,1.45);
  c.fillStyle='#fff4b8';for(let i=0;i<4;i++){const a=i*1.57+t*5;star4(c,cx+Math.cos(a)*r*.9,cy+Math.sin(a)*r*.7,7,1.8,t*8+i);}
 }else{
  c.strokeStyle=col||'#fff5d6';c.lineWidth=2.2;
  for(let i=0;i<3;i++){c.beginPath();c.arc(cx,cy,r*(.45+i*.25),0,Math.PI*2);c.stroke();}
  c.fillStyle='#ffffff';star4(c,cx,cy,r*.8,r*.2,t*4);
 }
 c.restore();
}
export function drawAttackPolish(c,e,t){
 if(t<0||t>1)return false;
 const dx=e.to.x-e.from.x,dy=e.to.y-e.from.y,d=Math.max(1,Math.hypot(dx,dy)),nx=dx/d,ny=dy/d,ang=Math.atan2(dy,dx);
 const fade=Math.min(1,(1-t)*5),phase=t*28,head=Math.min(1,t*1.65);
 if(e.kind==='attack-dust'){
  for(let i=0;i<12;i++){
   const side=i%2?1:-1,q=i/12,j=hash(i*3.1);
   c.globalAlpha=(1-t)*.46*(.7+j*.4);
   c.fillStyle=i%3?'#d6c9aa':'#f5ebd0';
   const rx=5.5+t*(10+j*7),ry=rx*.58,px=e.to.x+side*(8+t*(22+q*28)+j*5),py=e.to.y+28-t*(14+j*9)+Math.sin(i*2.7)*5;
   c.beginPath();c.ellipse(px,py,rx,ry,side*.25,0,Math.PI*2);c.fill();
  }
  for(let i=0;i<6;i++){
   const side=i%2?1:-1,j=hash(i*8.7),px=e.to.x+side*(6+t*(26+j*16)),py=e.to.y+26-Math.sin(Math.min(1,t*1.2)*Math.PI)*(12+j*12);
   c.globalAlpha=(1-t)*.55;c.fillStyle='#bda882';c.fillRect(px,py,2.5,2.5);
  }return true;
 }
 if(e.kind==='strike-arc'){
  const swing=e.flip?1.22-t*2.25:-1.22+t*2.25;
  c.save();c.translate(e.to.x,e.to.y);c.rotate(ang+swing*.36);
  c.globalAlpha=fade*.42;c.fillStyle=e.color;crescent(c,0,0,41,16,0,1.32);
  c.globalAlpha=fade*.94;crescent(c,2,0,35,10,0,1.22);
  c.globalAlpha=fade;c.fillStyle='#fffbe8';crescent(c,4,0,31,5,0,1.06);
  c.globalAlpha=fade*.55;c.fillStyle=e.color;crescent(c,-6,0,26,5.5,Math.PI*.12,.85);
  for(let i=0;i<4;i++){const a=(i-1.5)*.45,r=30+t*14;c.globalAlpha=fade*.8;c.fillStyle=i%2?'#ffffff':e.color;c.fillRect(Math.cos(a)*r,Math.sin(a)*r,3,2);}
  c.restore();return true;
 }
 if(e.kind==='hit-shards'){
  // Asymmetric tapered impact spikes + high-energy anime hit-star + shock-ring
  c.globalAlpha=fade*.55;c.strokeStyle=e.color;c.lineWidth=2.5*(1-t*.6);c.beginPath();c.arc(e.to.x,e.to.y,10+t*31,0,Math.PI*2);c.stroke();
  c.globalAlpha=fade;c.fillStyle='#fffbe6';star4(c,e.to.x,e.to.y,18*(1-t*.38),4.8,t*1.4);
  c.globalAlpha=fade*.65;c.fillStyle=e.color;star4(c,e.to.x,e.to.y,25*(1-t*.3),6.8,t*1.4+.38);
  for(let i=0;i<12;i++){
   const j1=hash(i*5.3),j2=hash(i*9.7),a=i*.523+(j1-.5)*.4,r=9+t*(35+j2*30),len=8+(1-t)*(12+j1*10);
   const px=e.to.x+Math.cos(a)*r,py=e.to.y+Math.sin(a)*r*.78,tx=px+Math.cos(a)*len,ty=py+Math.sin(a)*len*.78;
   const sx=-Math.sin(a)*(2+j1*1.6),sy=Math.cos(a)*(2+j1*1.6);
   c.globalAlpha=fade*(1-t*.8);c.fillStyle=i%2?e.color:'#fff9e0';
   c.beginPath();c.moveTo(px-sx,py-sy);c.lineTo(tx,ty);c.lineTo(px+sx,py+sy);c.closePath();c.fill();
  }return true;
 }
 if(e.kind==='muzzle'){
  c.save();c.globalAlpha=fade*.9;
  c.strokeStyle=e.color;c.lineWidth=2.4;c.beginPath();c.ellipse(e.from.x,e.from.y,8+Math.sin(t*Math.PI)*18,5+Math.sin(t*Math.PI)*11,ang+Math.PI/2,0,Math.PI*2);c.stroke();
  c.globalAlpha=fade*.45;c.fillStyle=e.color;c.beginPath();c.moveTo(e.from.x,e.from.y);c.lineTo(e.from.x+Math.cos(ang-.35)*28*(1-t*.3),e.from.y+Math.sin(ang-.35)*28*(1-t*.3));c.lineTo(e.from.x+Math.cos(ang+.35)*28*(1-t*.3),e.from.y+Math.sin(ang+.35)*28*(1-t*.3));c.closePath();c.fill();
  c.globalAlpha=fade;c.fillStyle=e.color;star4(c,e.from.x,e.from.y,18*(1-t*.35),4.5,ang);
  c.fillStyle='#fffce8';star4(c,e.from.x,e.from.y,11*(1-t*.25),2.6,ang+.4);
  c.restore();return true;
 }
 if(e.kind==='fly-launch'){
  c.save();c.globalAlpha=(1-t)*.82;
  c.strokeStyle='#e8fbff';c.lineWidth=2.5;
  c.beginPath();c.ellipse(e.from.x,e.from.y+18,14+t*36,5+t*13,0,0,Math.PI*2);c.stroke();
  for(let i=-1;i<=1;i++){
   const px=e.from.x+i*12,topY=e.from.y-50-t*210,botY=e.from.y+8-t*70;
   c.strokeStyle=i===0?'#ffffff':'#9eeeff';c.lineWidth=i===0?4:2.2;
   line(c,px,botY,px+i*3,topY);
  }
  c.restore();return true;
 }
 if(e.kind==='fly-shadow'){
  const q=t*t*(3-2*t),sx=e.from.x+dx*q,sy=e.from.y+dy*q+26;
  c.save();
  c.globalAlpha=.28*(.6+.4*Math.sin(t*Math.PI));c.fillStyle='#09101a';
  c.beginPath();c.ellipse(sx,sy,13,4.5,0,0,Math.PI*2);c.fill();
  c.globalAlpha=.55*Math.sin(t*Math.PI);c.strokeStyle='#bdf4ff';c.lineWidth=1.5;
  c.beginPath();c.ellipse(e.to.x,e.to.y+24,22-q*8,7.5-q*2.5,0,t*8,t*8+Math.PI*1.3);c.stroke();
  c.restore();return true;
 }
 if(e.kind==='fly-dive'){
  const headY=e.from.y+dy*Math.min(1,t*1.35);
  c.save();c.globalAlpha=fade*.85;
  c.fillStyle='#99ecff';c.beginPath();c.moveTo(e.to.x,headY+14);c.lineTo(e.to.x-22,headY-120);c.lineTo(e.to.x+22,headY-120);c.closePath();c.fill();
  c.fillStyle='#ffffff';c.beginPath();c.moveTo(e.to.x,headY+10);c.lineTo(e.to.x-8,headY-95);c.lineTo(e.to.x+8,headY-95);c.closePath();c.fill();
  for(let i=-1;i<=1;i+=2){
   c.strokeStyle='#dcfaff';c.lineWidth=2;
   line(c,e.to.x+i*16,headY-18,e.to.x+i*24,headY-105);
  }
  c.restore();return true;
 }
 if(e.kind==='ranged-detonate'){
  const m=e.moveName||'',tp=e.moveType||'normal',r=(e.wide?46:34)*Math.sin(Math.min(1,t*1.25)*Math.PI*.55);
  c.save();
  if(m!=='shadow-ball'&&tp!=='fire'){drawTypeMotif(c,tp,e.to.x,e.to.y,dx,dy,nx,ny,ang,t,fade,e.color,false);c.restore();return true;}
  if(m==='shadow-ball'||tp==='ghost'||tp==='dark'){
   c.globalAlpha=fade*.35;c.fillStyle='#6c22e6';c.beginPath();c.arc(e.to.x,e.to.y,r*1.22,0,Math.PI*2);c.fill();
   c.globalAlpha=fade*.72;c.fillStyle='#120520';c.beginPath();c.arc(e.to.x,e.to.y,r*.92,0,Math.PI*2);c.fill();
   c.globalAlpha=fade*.95;c.strokeStyle='#d694ff';c.lineWidth=3.5*(1-t*.45);c.beginPath();c.arc(e.to.x,e.to.y,r,0,Math.PI*2);c.stroke();
   c.beginPath();c.ellipse(e.to.x,e.to.y+18,r*1.18,r*.42,0,0,Math.PI*2);c.stroke();
   for(let i=0;i<8;i++){const a=i*Math.PI/4+t*4.2,w=12+r*.92;c.globalAlpha=fade*.88;c.strokeStyle=i%2?'#f5e2ff':'#9b45ff';c.lineWidth=2.6;c.beginPath();c.moveTo(e.to.x+Math.cos(a)*6,e.to.y+Math.sin(a)*6);c.quadraticCurveTo(e.to.x+Math.cos(a+.48)*w*.62,e.to.y+Math.sin(a+.48)*w*.62,e.to.x+Math.cos(a)*w,e.to.y+Math.sin(a)*w);c.stroke();}
   star4(c,e.to.x,e.to.y,r*.65,r*.14,t*5);
  }else if(tp==='fire'){
   c.globalAlpha=fade*.35;c.fillStyle='#ff2e0f';c.beginPath();c.arc(e.to.x,e.to.y,r*1.25,0,Math.PI*2);c.fill();
   c.globalAlpha=fade*.75;c.fillStyle='#ff5e1f';c.beginPath();c.arc(e.to.x,e.to.y,r*.95,0,Math.PI*2);c.fill();
   c.globalAlpha=fade*.96;c.fillStyle='#ffeb85';star4(c,e.to.x,e.to.y,r*1.25,r*.28,t*4.5);
   c.fillStyle='#ffffff';star4(c,e.to.x,e.to.y,r*.7,r*.16,t*4.5+.4);
   c.strokeStyle='#ffa844';c.lineWidth=3;c.beginPath();c.ellipse(e.to.x,e.to.y+18,r*1.25,r*.44,0,0,Math.PI*2);c.stroke();
  }else if(tp==='psychic'||tp==='fairy'){
   for(let i=0;i<4;i++){const rt=Math.max(0,Math.min(1,t*1.45-i*.12));c.globalAlpha=fade*(1-rt)*.9;c.strokeStyle=i%2?'#ffffff':e.color;c.lineWidth=3;c.beginPath();c.ellipse(e.to.x,e.to.y,14+rt*r*1.22,7+rt*r*.6,i*.45,0,Math.PI*2);c.stroke();}
   c.globalAlpha=fade;c.fillStyle='#fff6ff';star4(c,e.to.x,e.to.y,r*.9,5,t*5.5);
  }else{
   c.globalAlpha=fade*.55;c.fillStyle=e.color;c.beginPath();c.arc(e.to.x,e.to.y,r*.95,0,Math.PI*2);c.fill();
   c.globalAlpha=fade*.95;c.strokeStyle='#ffffff';c.lineWidth=3;c.beginPath();c.arc(e.to.x,e.to.y,r*1.08,0,Math.PI*2);c.stroke();
   c.strokeStyle=e.color;c.lineWidth=2.5;c.beginPath();c.ellipse(e.to.x,e.to.y+18,r*1.15,r*.4,0,0,Math.PI*2);c.stroke();
   c.fillStyle='#fff9e2';star4(c,e.to.x,e.to.y,r*1.1,r*.24,t*4.5);
  }
  if(e.moveType)drawTypeMotif(c,e.moveType,e.to.x,e.to.y,dx,dy,nx,ny,ang,t,fade*.9,e.color,false);
  c.restore();return true;
 }
 if(e.kind==='type-attack'){
  const cx=e.contact?e.to.x:e.from.x+dx*head,cy=e.contact?e.to.y:e.from.y+dy*head;
  drawTypeMotif(c,e.moveType||'normal',cx,cy,dx,dy,nx,ny,ang,t,fade,e.color,!!e.contact);
  return true;
 }
 if(!['beam','bolt','flame','orb','burst','wave','pin-missile','physical-clash'].includes(e.kind))return false;
 const x=e.from.x+dx*head,y=e.from.y+dy*head;
 c.globalAlpha=fade;c.lineCap='round';
 if(e.kind==='physical-clash'){
  const mx=(e.from.x+e.to.x)/2,my=(e.from.y+e.to.y)/2,r=18+t*36;
  c.save();c.globalAlpha=(1-t)*.95;c.fillStyle='#fffbe2';star4(c,mx,my,r*1.1,r*.28,t*6);
  c.strokeStyle='#ffe26b';c.lineWidth=2.5;c.beginPath();c.arc(mx,my,10+t*32,0,Math.PI*2);c.stroke();
  for(let i=0;i<10;i++){const a=i*Math.PI/5+.3,dr=12+t*(28+(i%3)*12);c.fillStyle=i%2?'#ffd97d':'#ffffff';c.fillRect(mx+Math.cos(a)*dr-1.5,my+Math.sin(a)*dr-1.5,3,3);}
  c.restore();return true;
 }
 if(e.kind==='pin-missile'){
  // Volley fan of narrow sharp yellow projectiles between combatants.
  for(let i=0;i<9;i++){
   const age=t*(e.duration||.76),delay=Math.floor(i/3)*.16,q=Math.max(0,Math.min(1,(age-delay)/.25));if(q<=0||q>=1)continue;
   const spread=(i-4)*6.5,sx=e.from.x-ny*spread*.35,sy=e.from.y+nx*spread*.35,tx=e.to.x-ny*spread*.2,ty=e.to.y+nx*spread*.2;
   const px=sx+(tx-sx)*q,py=sy+(ty-sy)*q;
   c.save();c.translate(px,py);c.rotate(Math.atan2(ty-sy,tx-sx));c.globalAlpha=fade*(1-Math.max(0,(q-.85)/.15));
   c.fillStyle='#3d2e08';c.beginPath();c.moveTo(13,0);c.lineTo(-9,-3.2);c.lineTo(-6,0);c.lineTo(-9,3.2);c.closePath();c.fill();
   c.fillStyle='#ffea5c';c.beginPath();c.moveTo(11,0);c.lineTo(-7,-2);c.lineTo(-4.5,0);c.lineTo(-7,2);c.closePath();c.fill();
   c.fillStyle='#ffffff';c.fillRect(-1,-.7,8,1.4);c.restore();
  }
  return true;
 }
 if(e.kind==='beam'){
  const water=e.color==='#7fd6ff',ice=e.color==='#a8f7ff',width=e.wide?24:14;
  c.strokeStyle=e.color;c.lineWidth=width+14;c.globalAlpha=fade*.28;line(c,e.from.x,e.from.y,x,y);
  c.globalAlpha=fade*.88;c.lineWidth=width*(.9+Math.sin(phase)*.1);line(c,e.from.x,e.from.y,x,y);
  c.strokeStyle=ice?'#e4ffff':'#ffffff';c.lineWidth=water?6.5:4.8;c.globalAlpha=fade*.98;line(c,e.from.x,e.from.y,x,y);
  // Expanding shock-rings traveling along the beam shaft
  for(let i=0;i<4;i++){
   const q=((i/4+t*1.6)%1)*head,px=e.from.x+dx*q,py=e.from.y+dy*q,rr=width*(.85+Math.sin(q*Math.PI)*.55);
   c.globalAlpha=fade*(1-q*.35)*.78;c.strokeStyle='#f2ffff';c.lineWidth=2.2;
   c.beginPath();c.ellipse(px,py,rr*.45,rr,ang,0,Math.PI*2);c.stroke();
  }
  if(e.moveName==='dragon-pulse'||e.moveType==='dragon'){
   c.globalAlpha=fade*.9;c.strokeStyle='#dfd0ff';c.lineWidth=2.8;
   c.beginPath();for(let i=0;i<=18;i++){const q=i/18*head,w=Math.sin(q*Math.PI*4-t*22)*(width*1.05);i?c.lineTo(e.from.x+dx*q-ny*w,e.from.y+dy*q+nx*w):c.moveTo(e.from.x,e.from.y);}c.stroke();
  }
  if(e.wide){c.globalAlpha=fade*.85;c.strokeStyle='#ffffff';c.lineWidth=2.5;c.beginPath();c.ellipse(x,y,width*.65,width*1.55,ang,0,Math.PI*2);c.stroke();}
  c.globalAlpha=fade*.95;c.fillStyle=e.color;star4(c,e.from.x,e.from.y,width*1.15,width*.32,ang);
  c.fillStyle='#ffffff';star4(c,x,y,width*1.3,width*.38,ang+t*5);
 }else if(e.kind==='bolt'){
  const tick=Math.floor(t*22),pts=[{x:e.from.x,y:e.from.y}];
  for(let i=1;i<=16;i++){
   const q=i/16,j=i===16?0:(hash(i*7.13+tick*3.7)-.5)*46*Math.sin(q*Math.PI);
   pts.push({x:e.from.x+dx*q*head-ny*j,y:e.from.y+dy*q*head+nx*j});
  }
  c.lineJoin='miter';
  c.strokeStyle='#2c2308';c.lineWidth=9;c.globalAlpha=fade*.78;
  c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();
  for(let pass=0;pass<2;pass++){
   c.globalAlpha=fade;c.lineWidth=pass?2.3:5.6;c.strokeStyle=pass?'#fffde4':'#ffde42';
   c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();
  }
  for(let i=2;i<15;i+=3){
   const p=pts[i],side=i%2?1:-1,bx=p.x-ny*side*26+nx*11,by=p.y+nx*side*26+ny*11;
   c.globalAlpha=fade*.78;c.strokeStyle='#2c2308';c.lineWidth=3.6;line(c,p.x,p.y,bx,by);
   c.globalAlpha=fade*.92;c.strokeStyle='#ffde42';c.lineWidth=2.2;
   line(c,p.x,p.y,bx,by);line(c,bx,by,bx-ny*side*15-nx*5,by+nx*side*15-ny*5);
   c.strokeStyle='#fffde4';c.lineWidth=1;line(c,p.x,p.y,bx,by);
  }
  c.globalAlpha=fade*.38;c.fillStyle='#ffe468';c.beginPath();c.arc(x,y,24,0,Math.PI*2);c.fill();
  c.globalAlpha=fade;c.fillStyle='#fffde8';star4(c,x,y,19,4.5,t*7);
 }else if(e.kind==='flame'){
  // Organic layered flame plumes + trailing ember sparks
  for(let i=0;i<22;i++){
   const q=i/22;if(q>head)break;
   const j=hash(i*4.7),wobble=Math.sin(i*2.1-phase+j*3)*(4+q*14),r=(5.5+q*16)*(.84+j*.38);
   const px=e.from.x+dx*q-ny*wobble,py=e.from.y+dy*q+nx*wobble;
   c.globalAlpha=fade*.46;c.fillStyle='#d93418';c.beginPath();c.arc(px,py,r*1.25,0,Math.PI*2);c.fill();
   c.globalAlpha=fade*.86;c.fillStyle=i%3?'#ff802e':'#ff541e';c.beginPath();c.ellipse(px,py,r*1.2,r*.82,ang+wobble*.03,0,Math.PI*2);c.fill();
   c.globalAlpha=fade*.98;c.fillStyle='#ffec8f';c.beginPath();c.arc(px+nx*r*.2,py+ny*r*.2,r*.48,0,Math.PI*2);c.fill();
  }
  for(let i=0;i<10;i++){
   const q=((i/10+t*1.3)%1)*head,j=hash(i*11.3),sp=(j-.5)*34;
   c.globalAlpha=fade*.85;c.fillStyle='#fff39e';c.beginPath();c.arc(e.from.x+dx*q-ny*sp,e.from.y+dy*q+nx*sp,2.2,0,Math.PI*2);c.fill();
  }
 }else if(e.kind==='wave'){
  for(let i=0;i<4;i++){
   c.globalAlpha=fade*(.85-i*.18);c.fillStyle=i%2?'#eefcff':e.color;
   crescent(c,x-nx*i*14,y-ny*i*14,31+i*7,8.5-i*1.6,ang,1.3);
  }
  if(e.moveType)drawTypeMotif(c,e.moveType,x,y,dx,dy,nx,ny,ang,t,fade*.95,e.color,false);
 }else{
  const m=e.moveName||'',tp=e.moveType||'';
  if(m==='shadow-ball'||tp==='ghost'||tp==='dark'){
   // Swirling void core, counter-rotating shadow tendrils & trailing wisp rings
   for(let i=1;i<=4;i++){const bq=Math.max(0,head-i*.08),bx=e.from.x+dx*bq,by=e.from.y+dy*bq;c.globalAlpha=fade*(.64-i*.12);c.strokeStyle=i%2?'#d694ff':'#a048ff';c.lineWidth=2.8;c.beginPath();c.ellipse(bx,by,9+i*3.5,16+i*4.5,ang,0,Math.PI*2);c.stroke();}
   c.save();c.translate(x,y);
   c.globalAlpha=fade*.54;c.fillStyle='#8c3df5';c.beginPath();c.arc(0,0,26,0,Math.PI*2);c.fill();
   for(let i=0;i<4;i++){const a=i*Math.PI/2+t*13;c.globalAlpha=fade*.92;c.strokeStyle=i%2?'#ecd1ff':'#b465ff';c.lineWidth=3.4;c.beginPath();c.arc(0,0,21,a,a+1.15);c.stroke();}
   c.globalAlpha=fade*.98;c.fillStyle='#0e041a';c.beginPath();c.arc(0,0,15.5,0,Math.PI*2);c.fill();
   c.strokeStyle='#e5bcff';c.lineWidth=2.4;c.beginPath();c.arc(0,0,16,0,Math.PI*2);c.stroke();
   c.fillStyle='#f9ecff';star4(c,-4,-4,9,2.2,t*8);c.restore();
  }else if(m==='fire-blast'){
   c.save();c.translate(x,y);c.rotate(t*9);
   c.globalAlpha=fade*.58;c.fillStyle='#ff4818';c.beginPath();c.arc(0,0,27,0,Math.PI*2);c.fill();
   c.globalAlpha=fade*.96;c.fillStyle='#ff8e32';
   for(let i=0;i<5;i++){const a=i*Math.PI*2/5;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a-.36)*13,Math.sin(a-.36)*13);c.lineTo(Math.cos(a)*31,Math.sin(a)*31);c.lineTo(Math.cos(a+.36)*13,Math.sin(a+.36)*13);c.closePath();c.fill();}
   c.fillStyle='#fff6b0';c.beginPath();c.arc(0,0,11,0,Math.PI*2);c.fill();c.restore();
  }else if(m==='aura-sphere'||m==='focus-blast'){
   c.save();c.translate(x,y);
   c.globalAlpha=fade*.48;c.fillStyle=e.color;c.beginPath();c.arc(0,0,25,0,Math.PI*2);c.fill();
   c.globalAlpha=fade*.95;c.strokeStyle='#ffffff';c.lineWidth=2.4;
   c.beginPath();c.ellipse(0,0,26,9.5,t*10,0,Math.PI*2);c.stroke();
   c.beginPath();c.ellipse(0,0,26,9.5,-t*10+1.1,0,Math.PI*2);c.stroke();
   c.fillStyle='#ffffff';c.beginPath();c.arc(0,0,11.5,0,Math.PI*2);c.fill();
   star4(c,0,0,24,4.4,t*7);c.restore();
  }else if(m==='moonblast'){
   c.save();c.translate(x,y);
   c.globalAlpha=fade*.5;c.fillStyle='#ff9be5';c.beginPath();c.arc(0,0,25,0,Math.PI*2);c.fill();
   c.globalAlpha=fade*.96;c.fillStyle='#fff2fa';crescent(c,0,0,20,8,ang+t*4.5,1.6);
   c.fillStyle='#ffe89e';star4(c,-14,-7,9.5,2.3,t*8);star4(c,12,10,7,1.8,-t*8);c.restore();
  }else if(tp){
   drawTypeMotif(c,tp,x,y,dx,dy,nx,ny,ang,t,fade,e.color,false);
  }else{
   // Comet-tapered energy orb with 4-point star flare
   c.save();c.translate(x,y);c.rotate(ang);
   c.globalAlpha=fade*.5;c.fillStyle=e.color;
   c.beginPath();c.moveTo(-58,0);c.quadraticCurveTo(-16,-19,12,0);c.quadraticCurveTo(-16,19,-58,0);c.fill();
   c.globalAlpha=fade*.94;c.fillStyle=e.color;c.beginPath();c.arc(0,0,15.5,0,Math.PI*2);c.fill();
   c.globalAlpha=fade;c.fillStyle='#fff8f0';c.beginPath();c.arc(2,0,8.5,0,Math.PI*2);c.fill();
   star4(c,2,0,21,4.2,t*6);c.restore();
  }
 }
 return true;
}
