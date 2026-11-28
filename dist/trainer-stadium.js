import {drawLivingArenaSurface} from './living-arenas.js?v=116';
import {drawSurfaceFinish} from './arena-detailing.js?v=116';
import {drawAutumnCourtyard} from './autumn-courtyard.js?v=116';
import {drawBattlegroundsSurface} from './battlegrounds-arena.js?v=116';
export const STADIUM_SURFACES={
 battlegrounds:{base:'#1a1838',stripe:'#211f45',edge:'#1e356e',paint:'#dce6fa',accent:'#7bb4ff',kind:'battlegrounds'},
 champion:{base:'#7b95ab',stripe:'#85a0b7',edge:'#453463',paint:'#d4e4f2',accent:'#e2be5a',kind:'champion'},
 forest:{base:'#36593d',stripe:'#3b6142',edge:'#223729',paint:'#b2c69b',accent:'#bfce86',kind:'grass'},
 storm:{base:'#29494e',stripe:'#2d5155',edge:'#192f38',paint:'#9bbfbe',accent:'#a9cfe1',kind:'wet'},
 coast:{base:'#466a73',stripe:'#4c7179',edge:'#273f4f',paint:'#b3d9d1',accent:'#9edbdc',kind:'wet'},
 frost:{base:'#688795',stripe:'#6c8c9b',edge:'#3b5569',paint:'#d0e7e7',accent:'#d4eff4',kind:'ice'},
 volcano:{base:'#58484a',stripe:'#5d4c4e',edge:'#342d38',paint:'#bea392',accent:'#e9a06d',kind:'stone'},
 stadium:{base:'#7b7060',stripe:'#807565',edge:'#494338',paint:'#d0c6ab',accent:'#e5c38b',kind:'sand'},
 spear:{base:'#585f70',stripe:'#5d6476',edge:'#333d50',paint:'#c2c6d0',accent:'#b5ccf0',kind:'stone'},
 temporal:{base:'#605d78',stripe:'#65627d',edge:'#37384f',paint:'#c1b9d5',accent:'#d5b6e6',kind:'stone'},
 eclipse:{base:'#49495e',stripe:'#4e4e64',edge:'#2b2b40',paint:'#ada8c7',accent:'#c9a7e1',kind:'stone'},
 crystal:{base:'#4f6675',stripe:'#546d7c',edge:'#2d3d51',paint:'#afc9d2',accent:'#b4e7e6',kind:'stone'}
};
export function drawStadiumSurface(c,view={}){
 if(view.arena==='battlegrounds'){drawBattlegroundsSurface(c,view);return;}
 if(drawLivingArenaSurface(c,view))return;
 if(view.arena==='autumn'){drawAutumnCourtyard(c);return;}
 const p=STADIUM_SURFACES[view.arena]||STADIUM_SURFACES.champion;c.save();c.imageSmoothingEnabled=false;
 c.fillStyle='#101c2b';c.fillRect(0,0,540,960);
 // Terraced seating and aisles are part of the world, leaving clear space behind the HUD.
 for(let row=0;row<2;row++){const y=126+row*26;c.fillStyle=row%2?'#202e3c':'#233240';c.fillRect(0,y,540,25);c.fillStyle='#4b5660';c.fillRect(0,y+23,540,2);}
 for(const x of [91,267,443]){c.fillStyle='#283a46';c.fillRect(x,126,7,54);for(let y=127;y<179;y+=8){c.fillStyle='#5c6870';c.fillRect(x,y,7,1);}}
 c.fillStyle='#223440';c.fillRect(0,178,540,12);c.fillRect(0,866,540,48);
 for(let y=180;y<189;y+=4){c.fillStyle='#2b414a';c.fillRect(0,y,540,1);}
 // Raised infield lip and a recessed runoff lane around the battle markings.
 c.fillStyle='#0b1823';c.fillRect(14,188,512,678);c.fillStyle=p.edge;c.fillRect(17,190,506,670);
 c.fillStyle=p.kind==='champion'?'#d8af4c':'#73858b';c.fillRect(18,191,504,2);c.fillStyle=p.kind==='champion'?'#5f487a':'#344c55';c.fillRect(18,854,504,5);
 if(p.kind==='champion'){
  c.fillStyle='#533f74';c.fillRect(18,193,504,10);c.fillStyle='#d8af4c';c.fillRect(18,202,504,2);
  c.fillStyle='#34244d';for(const x of [17,515])c.fillRect(x,192,8,666);
  c.fillStyle='#d8af4c';for(const x of [23,515])c.fillRect(x,192,2,666);
 }else{
  c.fillStyle=p.base;c.fillRect(18,192,504,664);
  for(const x of [21,511])for(let y=204;y<846;y+=12){c.fillStyle='#101f29';c.fillRect(x,y,8,4);c.fillStyle='#4d6466';c.fillRect(x,y,8,1);}
 }
 if(p.kind==='champion'){c.fillStyle=p.base;c.fillRect(32,196,476,650);}
 let seed=8127;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 if(p.kind==='champion'){
  // Pale blue square tile grid with visible grout lines.
  const ts=34;
  for(let y=196,row=0;y<846;y+=ts,row++)for(let x=32,col=0;x<508;x+=ts,col++){
   const w=Math.min(ts-1,508-x),h=Math.min(ts-1,846-y);
   c.fillStyle=['#7e99b0','#88a3ba','#7691a8','#829cb3'][(row*7+col*5)%4];c.fillRect(x,y,w,h);
   c.fillStyle='#a6c0d4';c.fillRect(x,y,w,1);c.fillStyle='#566e84';c.fillRect(x+w,y,1,h+1);c.fillRect(x,y+h,w+1,1);
  }
  // Gray stepped upper architecture + central red carpet stair strip with gold piping.
  for(let s=0;s<3;s++){c.fillStyle=['#758492','#657482','#536170'][s];c.fillRect(46+s*4,196+s*11,448-s*8,10);c.fillStyle='#aebcc9';c.fillRect(46+s*4,196+s*11,448-s*8,1.5);}
  c.fillStyle='#a3353b';c.fillRect(236,184,68,68);c.fillStyle='#c4484d';c.fillRect(240,184,60,68);
  c.fillStyle='#e2be5a';c.fillRect(236,184,3,68);c.fillRect(301,184,3,68);for(let sy=196;sy<248;sy+=11){c.fillStyle='#4f191d44';c.fillRect(239,sy+8,62,3);}
  // Blue recessed side strips/panels and white-edged angled corners.
  for(const [sx,rx] of [[34,37],[497,500]]){c.fillStyle='#1d3b5c';c.fillRect(sx,238,9,572);c.fillStyle='#2e5e8d';c.fillRect(rx,242,4,564);c.fillStyle='#6da2cf';c.fillRect(rx+1,244,1.5,560);}
  for(const [cx,cy,dx,dy] of [[32,196,1,1],[508,196,-1,1],[32,846,1,-1],[508,846,-1,-1]]){
   c.fillStyle='#3d2c59';c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+dx*34,cy);c.lineTo(cx,cy+dy*34);c.closePath();c.fill();
   c.strokeStyle='#e4eff7';c.lineWidth=2.5;c.beginPath();c.moveTo(cx+dx*34,cy);c.lineTo(cx,cy+dy*34);c.stroke();
  }
  // Scratches, small pits, and skid marks anchored to the tile floor.
  for(let i=0;i<26;i++){const x=66+rnd()*408,y=246+rnd()*565,len=8+rnd()*14,a=(rnd()-.5)*.9;c.globalAlpha=.26;c.strokeStyle=i%3?'#3b4b5c':'#b6cbdc';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len);c.stroke();}
  for(let i=0;i<14;i++){const x=72+rnd()*396,y=254+rnd()*550;c.globalAlpha=.28;c.fillStyle='#2b3847';c.beginPath();c.ellipse(x,y,2+rnd()*2,1.2,0,0,Math.PI*2);c.fill();c.strokeStyle='#b4c6d6';c.lineWidth=.8;c.beginPath();c.arc(x,y,2.5,.2,2.6);c.stroke();}
  for(let i=0;i<8;i++){const x=90+rnd()*360,y=290+rnd()*470;c.globalAlpha=.16;c.fillStyle='#222b38';c.beginPath();c.ellipse(x,y,9+rnd()*10,2.2,(rnd()-.5)*.8,0,Math.PI*2);c.fill();}
  c.globalAlpha=1;
  // Large gold Poke Ball floor emblem + short outer gold arc segments.
  c.save();c.globalAlpha=.86;c.fillStyle='#d8ab43';c.beginPath();c.arc(270,520,86,Math.PI,0);c.closePath();c.fill();
  c.fillStyle='#dcd2b6';c.beginPath();c.arc(270,520,86,0,Math.PI);c.closePath();c.fill();
  c.strokeStyle='#5a4522';c.lineWidth=4;c.beginPath();c.arc(270,520,86,0,Math.PI*2);c.moveTo(184,520);c.lineTo(356,520);c.stroke();
  c.strokeStyle='#f2d57c';c.lineWidth=2;c.beginPath();c.arc(270,520,84,Math.PI+.2,-.2);c.stroke();
  c.fillStyle='#d8ab43';c.beginPath();c.arc(270,520,21,0,Math.PI*2);c.fill();c.strokeStyle='#5a4522';c.lineWidth=3.5;c.stroke();
  c.fillStyle='#f7e39c';c.beginPath();c.arc(270,520,10,0,Math.PI*2);c.fill();
  c.strokeStyle='#e4be5c';c.lineWidth=3;for(let i=0;i<8;i++){const a=i*Math.PI/4+.16;c.beginPath();c.arc(270,520,102,a,a+.42);c.stroke();}
  c.restore();
  // Dark lamp bases with warm glowing tops at the four corners.
  for(const [lx,ly] of [[52,216],[488,216],[52,832],[488,832]]){
   c.fillStyle='#1f2633';c.fillRect(lx-8,ly-6,16,14);c.fillStyle='#3b4557';c.fillRect(lx-6,ly-10,12,8);
   const lg=c.createRadialGradient(lx,ly-9,1,lx,ly-9,22);lg.addColorStop(0,'rgba(255,222,118,.48)');lg.addColorStop(1,'rgba(255,222,118,0)');c.fillStyle=lg;c.fillRect(lx-22,ly-31,44,44);
   c.fillStyle='#ffd86e';c.fillRect(lx-4,ly-12,8,6);c.fillStyle='#fff6c8';c.fillRect(lx-2,ly-11,4,3);
  }
 }else{
  for(let i=0;i<16;i++){c.fillStyle=i%2?p.stripe:p.base;c.fillRect(33,197+i*40.5,474,40.5);}
  // Fixed-seed surface detail stays still when the camera moves or an attack hits.
  c.globalAlpha=.12;
  for(let i=0;i<1200;i++){const x=36+Math.floor(rnd()*468),y=200+Math.floor(rnd()*640);c.fillStyle=i%3?'#bbd5bd':'#071820';c.fillRect(x,y,1+Math.floor(rnd()*3),1);}
  if(p.kind==='stone'){
   c.strokeStyle='#1a2638';c.lineWidth=1;c.globalAlpha=.16;
   for(let y=206;y<840;y+=37)for(let x=36+(Math.floor(y/37)%2)*21;x<500;x+=43){c.beginPath();c.moveTo(x,y);c.lineTo(x+35,y);c.lineTo(x+39,y+13);c.moveTo(x+35,y);c.lineTo(x+32,y-19);c.stroke();}
  }else if(p.kind==='ice'||p.kind==='wet'){
   c.strokeStyle=p.paint;c.lineWidth=1;c.globalAlpha=p.kind==='ice'?.16:.08;
   for(let i=0;i<22;i++){const x=48+rnd()*444,y=215+rnd()*610;c.beginPath();c.moveTo(x,y);c.lineTo(Math.min(502,x+15+rnd()*30),y-5);c.stroke();}
  }else if(p.kind==='sand'){
   c.fillStyle='#e4d3ac';c.globalAlpha=.12;for(let i=0;i<50;i++){const x=45+rnd()*445,y=210+rnd()*620;c.fillRect(x,y,8+rnd()*12,1);}
  }
 }
 c.globalAlpha=1;if(p.kind!=='champion')drawSurfaceFinish(c,view,p);
 const light=c.createRadialGradient(270,521,20,270,521,420);light.addColorStop(0,'#ddf5cf08');light.addColorStop(1,'#071c2400');c.fillStyle=light;c.fillRect(0,0,540,960);
 if(p.kind!=='champion'){
  c.strokeStyle=p.paint;c.globalAlpha=.58;c.lineWidth=2;c.strokeRect(36,198,468,644);
  c.beginPath();c.moveTo(36,520);c.lineTo(504,520);c.stroke();c.beginPath();c.arc(270,520,92,0,Math.PI*2);c.stroke();
  c.lineWidth=1;c.globalAlpha=.22;c.beginPath();c.arc(270,520,98,0,Math.PI*2);c.stroke();
  c.globalAlpha=.5;c.beginPath();c.arc(270,520,19,0,Math.PI*2);c.stroke();c.fillStyle=p.base;c.beginPath();c.arc(270,520,10,0,Math.PI*2);c.fill();c.stroke();
  // Painted team approach lanes and short touchline ticks anchor the arena in a real stadium.
  for(const [y,color] of [[256,'#e4a08d'],[782,'#9abedc']]){c.globalAlpha=.15;c.fillStyle=color;c.fillRect(246,y,48,3);c.fillRect(252,y+6,36,2);}
  c.globalAlpha=.45;c.fillStyle=p.accent;for(const x of [36,501])for(const y of [332,704])c.fillRect(x,y,3,12);
 }
 c.restore();
}
