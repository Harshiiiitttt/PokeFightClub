import {electricBoltPaths} from './lightning-path.js?v=116';
const line=(c,points)=>{c.beginPath();for(const [i,p] of points.entries())i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y);c.stroke();};
export function drawDuelAnimeFX(c,e,t,images={}){
 if(!['anime-electric','anime-meteors'].includes(e.kind))return false;
 c.save();const fade=Math.min(1,(1-t)*5),dx=e.to.x-e.from.x,dy=e.to.y-e.from.y,d=Math.max(1,Math.hypot(dx,dy)),nx=dx/d,ny=dy/d;
 if(e.kind==='anime-electric'){
  const progress=Math.min(1,t*2.25);if(progress===1)e.strikeTick??=Math.floor(t*22);const tick=e.strikeTick??Math.floor(t*22),paths=electricBoltPaths(e.from,e.to,tick,progress),points=paths[0];
  e.strikePaths=paths;
  c.globalAlpha=fade*.15;c.strokeStyle='#ffcb3c';c.lineWidth=18;line(c,points);c.globalAlpha=fade*.85;c.strokeStyle='#30250d';c.lineWidth=9;line(c,points);c.globalAlpha=fade;c.strokeStyle='#ffdf63';c.lineWidth=5.8;line(c,points);c.strokeStyle='#fffef0';c.lineWidth=2.6;line(c,points);
  c.strokeStyle='#fae99d';c.lineWidth=2.2;for(const path of paths.slice(1))line(c,path);
  if(t>.44&&!e.miss){const f=Math.min(1,(t-.34)*8),cx=e.to.x,cy=e.to.y-12;
   c.globalAlpha=fade*.9;c.strokeStyle='#fff6b8';c.lineWidth=2.5;
   for(let i=0;i<4;i++){const a=i*1.57+t*10,r=36+i*8;line(c,[{x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r},{x:cx+Math.cos(a+.45)*(r+16)*f,y:cy+Math.sin(a+.45)*(r+16)*f},{x:cx+Math.cos(a+.9)*r,y:cy+Math.sin(a+.9)*r}]);}
   if(t>.44&&t<.8){const top={x:cx-42,y:Math.max(96,cy-220)};c.strokeStyle='#ffdf68';c.lineWidth=7;c.globalAlpha=fade*.35;line(c,[top,{x:cx+8,y:cy-135},{x:cx-22,y:cy-105},{x:cx+4,y:cy}]);c.strokeStyle='#ffffff';c.lineWidth=3.2;c.globalAlpha=fade;line(c,[top,{x:cx+8,y:cy-135},{x:cx-22,y:cy-105},{x:cx+4,y:cy}]);}
   c.globalAlpha=fade*.45;c.strokeStyle='#ffe77a';c.lineWidth=2;c.beginPath();c.ellipse(cx,cy+37,22+f*52,6+f*17,0,0,Math.PI*2);c.stroke();
  }
 }else{
  for(let i=0;i<7;i++){
   const delay=[0,.08,.035,.12,.045,.16,.09][i],q=Math.max(0,Math.min(1,(t-delay)*2.1)),end={x:e.to.x+[-52,36,-24,0,61,-42,18][i],y:e.to.y+[8,-22,33,0,18,-13,30][i]},start={x:end.x+[-105,-45,40,-75,50,-20,-50][i],y:Math.max(110,end.y-290-(i%3)*33)},px=start.x+(end.x-start.x)*q,py=start.y+(end.y-start.y)*q,size=i===3?42:22+i%3*5;
   if(t<delay)continue;
   if(q<1){const angle=Math.atan2(end.y-start.y,end.x-start.x);c.save();c.translate(px,py);c.rotate(angle);c.globalAlpha=fade*.68;c.fillStyle=e.color;c.beginPath();c.moveTo(-115,0);c.lineTo(-4,-size*.7);c.lineTo(size*.34,0);c.lineTo(-4,size*.7);c.closePath();c.fill();c.globalAlpha=fade*.94;c.fillStyle='#ffdf8e';c.beginPath();c.moveTo(-72,0);c.lineTo(-3,-size*.36);c.lineTo(size*.34,0);c.lineTo(-3,size*.36);c.closePath();c.fill();c.restore();
    c.globalAlpha=fade;c.strokeStyle='#ffd08a';c.lineWidth=2.5;c.beginPath();c.arc(px,py,size*.56,0,Math.PI*2);c.stroke();
    if(images.rock2)c.drawImage(images.rock2,px-size/2,py-size/2,size,size);else{c.fillStyle='#a28f8f';c.beginPath();for(let j=0;j<7;j++){const a=j*Math.PI/3.5,r=size*(j%2?.44:.53);j?c.lineTo(px+Math.cos(a)*r,py+Math.sin(a)*r):c.moveTo(px+Math.cos(a)*r,py+Math.sin(a)*r);}c.closePath();c.fill();}
    c.fillStyle='#ffe7ab';c.globalAlpha=fade*.8;c.fillRect(px-size*.25,py-size*.28,size*.2,size*.17);
   }else{const hit=Math.min(1,(t-delay-.476)*4);if(hit<0)continue;c.globalAlpha=(1-hit)*fade*.75;c.strokeStyle=e.color;c.lineWidth=2.6;c.beginPath();c.ellipse(end.x,end.y+21,14+hit*48,4+hit*16,0,0,Math.PI*2);c.stroke();for(let j=0;j<8;j++){const a=j*2.4;c.fillStyle=j%2?'#e0c9a4':e.color;c.fillRect(end.x+Math.cos(a)*hit*46,end.y+18+Math.sin(a)*hit*16-Math.sin(hit*Math.PI)*24,3.5,3.5);}}
  }
 }
 c.restore();return true;
}
