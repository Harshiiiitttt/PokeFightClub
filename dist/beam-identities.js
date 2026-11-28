const TAU=Math.PI*2;
export const BEAM_IDENTITIES={
 'flamethrower':'flame-cone','hydro-pump':'hydraulic-jet','solar-beam':'solar-lance','ice-beam':'crystal-stream','aeroblast':'pressure-vortex','dragon-pulse':'dragon-helix','roar-of-time':'chrono-rail','flash-cannon':'metal-rail','hyper-beam':'plasma-cannon','dynamax-cannon':'star-cannon','eternabeam':'void-rift','judgment':'holy-rings','core-enforcer':'hex-stream','scald':'steam-jet','freeze-dry':'cryogenic','aurora-beam':'aurora-ribbon','psybeam':'psychic-rings','signal-beam':'signal-twin','power-gem':'gem-prism','dragon-breath':'dragon-breath','mirror-shot':'mirror-laser','tri-attack':'tri-lanes'
};
export function beamWidthAt(profile,distance,contactDistance){
 const q=Math.max(0,Math.min(1.2,distance/Math.max(80,contactDistance)));
 if(profile.style==='flame-cone')return profile.width*(.12+2.95*Math.pow(q,1.24));
 if(profile.style==='steam-jet')return profile.width*(.4+1.15*q);
 if(profile.style==='dragon-breath')return profile.width*(.5+.75*q);
 return profile.width;
}
function stroke(c,len,color,width,fn){c.strokeStyle=color;c.lineWidth=width;c.beginPath();for(let i=0;i<=48;i++){const x=len*i/48,y=fn(x,i/48);i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
function ring(c,x,y,rx,ry,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.stroke();}
function polygon(c,x,y,r,sides,color,angle=0){c.strokeStyle=color;c.lineWidth=1.2;c.beginPath();for(let i=0;i<sides;i++){const a=i*TAU/sides+angle;i?c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r):c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}c.closePath();c.stroke();}
function star(c,x,y,r,color){c.fillStyle=color;c.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8,rr=i%2?r*.22:r;i?c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):c.moveTo(x+rr,y);}c.closePath();c.fill();}
export function drawBeamIdentity(c,p,length,contact,age,w,reduced=false,phase='overlay'){
 const style=p.style,a=p.palette,n=reduced?4:9;
 if(phase==='body'){
  if(style==='flame-cone'&&!reduced){
   for(const [scale,color] of [[1,a[0]],[.64,a[1]],[.24,a[2]]]){c.fillStyle=color;c.beginPath();for(const side of [-1,1])for(let i=0;i<=64;i++){const q=side<0?i/64:1-i/64,x=length*q,wide=beamWidthAt(p,x,contact)*scale*.5,turbulence=(Math.sin(x*.07-age*23)+Math.sin(x*.17-age*31)*.5)*.12;const y=side*wide*(1+turbulence)+Math.sin(x*.045-age*14)*Math.min(3,x*.025);if(side<0&&i===0)c.moveTo(x,y);else c.lineTo(x,y);}c.closePath();c.fill();}
   return true;
  }
  if(style==='tri-lanes'){for(let i=0;i<3;i++){const off=(i-1)*w*.35;stroke(c,length,['#ee8b58','#f3dc7b','#8dcfe8'][i],w*.34,x=>off+Math.sin(x*.04-age*12+i)*1.8);stroke(c,length,'#fff5df',w*.09,x=>off+Math.sin(x*.04-age*12+i)*1.8);}return true;}
  if(style==='signal-twin'){for(let i=0;i<2;i++){stroke(c,length,i?'#e5a6d4':'#9ae0b3',w*.38,x=>Math.sin(x*.055-age*13+i*Math.PI)*w*.34);stroke(c,length,'#f6fff1',w*.09,x=>Math.sin(x*.055-age*13+i*Math.PI)*w*.34);}return true;}
  if(style==='aurora-ribbon'){for(let i=0;i<4;i++){c.globalAlpha=.55;stroke(c,length,['#88dfd3','#b1d2f2','#d8b0e4','#ecf0c5'][i],w*.36,x=>Math.sin(x*.018-age*4+i*.9)*w*.37+(i-1.5)*w*.15);}c.globalAlpha=.85;stroke(c,length,'#f2ffff',2,x=>Math.sin(x*.018-age*4)*w*.2);return true;}
  return false;
 }
 c.save();c.globalAlpha=.78;
 if(style==='flame-cone'){
  for(let i=0;i<n+4;i++){const q=(i/(n+4)+age*.8)%1,x=q*length,r=beamWidthAt(p,x,contact)*.46,side=i%2?1:-1,y=side*r;c.fillStyle=i%3?'#ff9b44':'#ffe895';c.beginPath();c.moveTo(x+10,y*.9);c.quadraticCurveTo(x-5,y-side*9,x-20,y+side*3);c.quadraticCurveTo(x-7,y+side*10,x+10,y*.9);c.fill();}
 }else if(style==='hydraulic-jet'){
  for(let i=0;i<n;i++){const q=(i/n+age*1.6)%1,x=q*length;c.globalAlpha=(1-q*.3)*.65;ring(c,x,0,3,w*.52,'#e9ffff',1.3);for(const side of [-1,1]){c.fillStyle='#b4eaf1';c.fillRect(x-4,side*(w*.52+Math.sin(i*2)*4),5,1.5);}}
 }else if(style==='steam-jet'){
  for(let i=0;i<n;i++){const q=(i/n+age*.7)%1,x=q*length,y=Math.sin(i*2.4+age*3)*beamWidthAt(p,x,contact)*.45;c.globalAlpha=.16;c.strokeStyle='#e5eeee';c.lineWidth=4;c.beginPath();c.arc(x,y,4+q*5,age+i,age+i+2.7);c.stroke();}
 }else if(style==='crystal-stream'){
  for(let i=0;i<n;i++){const q=(i/n+age*1.1)%1,x=q*length,side=i%2?1:-1;c.fillStyle=i%2?'#e8ffff':'#91d6e9';c.beginPath();c.moveTo(x+12,side*w*.25);c.lineTo(x-5,side*(w*.75+3));c.lineTo(x-1,side*w*.2);c.closePath();c.fill();}
 }else if(style==='cryogenic'){
  stroke(c,length,'#91c7f2',1.5,x=>Math.sin(Math.floor(x/8)*2.7-age*9)*w*.42);
  for(let i=0;i<n;i++){const x=((i/n+age*.6)%1)*length,y=Math.sin(i*2)*w*.6;for(let j=0;j<3;j++){const a=j*Math.PI/3;c.strokeStyle='#e7fbff';c.lineWidth=.9;c.beginPath();c.moveTo(x-Math.cos(a)*4,y-Math.sin(a)*4);c.lineTo(x+Math.cos(a)*4,y+Math.sin(a)*4);c.stroke();}}
 }else if(style==='pressure-vortex'){
  for(let i=0;i<n;i++){const x=((i/n+age*1.9)%1)*length;c.globalAlpha=.55;ring(c,x,0,5,w*.75,'#eefaff',1.5);c.save();c.translate(x,0);stroke(c,Math.min(40,length-x),'#a9c4d5',1.2,(xx,q)=>Math.sin(q*Math.PI)*w*.6);c.restore();}
 }else if(style==='dragon-helix'){
  for(let i=0;i<2;i++)stroke(c,length,i?'#f0d6ff':'#a98de6',2.8,x=>Math.sin(x*.065-age*19+i*Math.PI)*w*.63);
 }else if(style==='dragon-breath'){
  for(let i=0;i<n;i++){const x=((i/n+age*1.4)%1)*length,r=beamWidthAt(p,x,contact)*.55;c.globalAlpha=.5;ring(c,x,0,5,r,'#dbc4f3',2);c.fillStyle='#edbbdb';c.beginPath();c.moveTo(x+10,-r*.5);c.lineTo(x-8,-r);c.lineTo(x-2,0);c.closePath();c.fill();}
 }else if(style==='chrono-rail'){
  for(let i=0;i<n;i++){const x=((i/n+age*.85)%1)*length;c.strokeStyle='#d9f1ff';c.lineWidth=1.4;c.strokeRect(x-4,-w*.62,8,w*1.24);c.fillStyle='#7ca7d8';c.fillRect(x+8,-w*.38,2,w*.76);}
 }else if(style==='metal-rail'){
  for(const side of [-1,1])stroke(c,length,'#e3f5ff',1,x=>side*w*.35);for(let i=0;i<n;i++){const x=((i/n+age*2.1)%1)*length;star(c,x,(i%2?1:-1)*w*.48,3.7,'#efffff');}
 }else if(style==='mirror-laser'){
  for(let i=0;i<n;i++){const x=((i/n+age*1.7)%1)*length,y=(i%2?1:-1)*w*.45;c.fillStyle=i%2?'#f4ffff':'#90c0d5';c.beginPath();c.moveTo(x+7,y);c.lineTo(x,y-4);c.lineTo(x-7,y);c.lineTo(x,y+4);c.closePath();c.fill();}stroke(c,length,'#ffffff',1,x=>Math.sin(x*.02-age*5)*w*.25);
 }else if(style==='plasma-cannon'){
  for(let i=0;i<n;i++){const x=((i/n+age*2.3)%1)*length;c.globalAlpha=.7;ring(c,x,0,2.5,w*.55,a[1],2);star(c,x,(i%2?1:-1)*w*.58,2.5,a[2]);}
 }else if(style==='star-cannon'){
  for(let i=0;i<n;i++){const x=((i/n+age*1.8)%1)*length,y=Math.sin(i*2.4+age*8)*w*.55;star(c,x,y,5,a[2]);polygon(c,x,y,7,4,a[1],age+i);}
 }else if(style==='void-rift'){
  for(const side of [-1,1])stroke(c,length,side>0?'#ffabe8':'#d661c5',2,x=>side*w*.6+Math.sin(Math.floor(x/9)*3.7+age*14)*4);for(let i=0;i<n;i++){const x=((i/n+age*1.3)%1)*length;c.strokeStyle='#7c336f';c.lineWidth=2;c.beginPath();c.moveTo(x-5,-w*.22);c.lineTo(x+3,0);c.lineTo(x-3,w*.25);c.stroke();}
 }else if(style==='holy-rings'){
  for(let i=0;i<n;i++){const x=((i/n+age*.6)%1)*length;ring(c,x,0,4,w*.7,'#fff0b0',1.5);for(const side of [-1,1])star(c,x+5,side*w*.75,3,'#fff9df');}
 }else if(style==='hex-stream'){
  for(let i=0;i<n;i++){const x=((i/n+age*1.3)%1)*length;polygon(c,x,(i%2?1:-1)*w*.26,7,6,'#d2f5b0',age*.5);c.fillStyle='#82ce73';c.fillRect(x-2,-w*.1,4,4);}
 }else if(style==='solar-lance'){
  stroke(c,length,'#fff8c0',2,x=>Math.sin(x*.035-age*7)*w*.45);for(let i=0;i<n;i++){const x=((i/n+age*1.2)%1)*length,y=Math.sin(x*.05-age*9)*w*.64;c.fillStyle='#d7eb95';c.beginPath();c.ellipse(x,y,5,1.6,age+i,0,TAU);c.fill();if(i%3===0)star(c,x,-y,3,'#fff4a7');}
 }else if(style==='psychic-rings'){
  for(let i=0;i<n;i++){const x=((i/n+age*.85)%1)*length,r=w*(.4+Math.sin(i+age*4)*.15);ring(c,x,0,4,r,'#f4c8ef',1.5);ring(c,x+7,0,2,r*.67,'#bf8edb',1);}
 }else if(style==='gem-prism'){
  for(let i=0;i<n;i++){const x=((i/n+age*1.6)%1)*length,y=Math.sin(i*2.4)*w*.25;polygon(c,x,y,6,4,['#f0c1e7','#b9ddf0','#edd9a9'][i%3],0);c.fillStyle='#fff4ff';c.beginPath();c.moveTo(x+6,y);c.lineTo(x,y-6);c.lineTo(x,y);c.closePath();c.fill();}
 }else if(style==='aurora-ribbon'||style==='signal-twin'||style==='tri-lanes'){
  for(let i=0;i<n;i++){const x=((i/n+age)*1%1)*length;star(c,x,Math.sin(i*2.4+age*3)*w*.66,2.3,['#e6f6ff','#ffe0c0','#c7f3cf'][i%3]);}
 }
 c.restore();return false;
}
