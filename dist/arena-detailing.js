export function drawSurfaceFinish(c,view,p){
 c.save();c.beginPath();c.rect(32,197,476,648);c.clip();
 let seed=13829;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
 // Broad irregular patches break up the flat striping without turning the floor into noise.
 for(let i=0;i<28;i++){const x=42+rnd()*456,y=210+rnd()*620,r=16+rnd()*42;c.globalAlpha=.065;c.fillStyle=i%2?'#f2e0b6':'#0f2422';c.beginPath();c.ellipse(x,y,r,r*.38,rnd()*.4,0,Math.PI*2);c.fill();}
 c.globalAlpha=.24;
 if(p.kind==='grass')for(let i=0;i<200;i++){const x=38+rnd()*464,y=205+rnd()*630;c.strokeStyle=i%3?'#163b2a':'#88ad69';c.lineWidth=1;c.beginPath();c.moveTo(x-2,y);c.lineTo(x-3,y-3);c.moveTo(x,y);c.lineTo(x,y-4);c.moveTo(x+2,y);c.lineTo(x+3,y-2);c.stroke();}
 else if(p.kind==='stone')for(let i=0;i<55;i++){const x=40+rnd()*460,y=207+rnd()*626;c.fillStyle=i%2?'#cad0c8':'#1c2733';c.fillRect(x,y,4+rnd()*7,1);c.strokeStyle='#293143';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+4,y+5);c.lineTo(x+2,y+10);c.stroke();}
 else if(p.kind==='sand')for(let i=0;i<55;i++){const x=42+rnd()*456,y=210+rnd()*620;c.strokeStyle='#d5c39b';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+13,y-3,x+28,y);c.stroke();}
 else for(let i=0;i<20;i++){const x=48+rnd()*444,y=218+rnd()*600;c.fillStyle=p.kind==='ice'?'#d9eff0':'#132f40';c.beginPath();c.ellipse(x,y,8+rnd()*20,3+rnd()*4,.1,0,Math.PI*2);c.fill();}
 // Worn approach areas stay flush with the terrain beneath the trainers.
 for(const y of [248,846]){const g=c.createRadialGradient(270,y,4,270,y,54);g.addColorStop(0,p.kind==='grass'?'rgba(170,151,96,.2)':'rgba(220,207,170,.12)');g.addColorStop(1,'rgba(180,170,140,0)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(212,y-30,116,60);}c.restore();
}
export function drawArenaMargins(c,view){
 if(['champion','rainforest','bamboo','temple','rooftop'].includes(view.arena))return;
 const cold=view.arena==='frost',stone=['volcano','spear','temporal','eclipse','crystal','temple','rooftop'].includes(view.arena),autumn=view.arena==='autumn';
 c.save();for(const side of [0,1])for(let i=0;i<11;i++){
  const x=side?514:24,y=222+i*60;c.globalAlpha=.8;
  if(stone||cold){c.fillStyle=cold?'#b2c9cf':view.arena==='temple'?'#947e59':'#414c58';c.fillRect(x-5,y,10,6);c.fillRect(x-3,y-3,6,3);c.fillStyle=cold?'#e5f2ef':view.arena==='temple'?'#cab58b':'#8a9394';c.fillRect(x-3,y-2,5,1);}
  else{c.fillStyle=autumn?'#684a2e':'#233f30';c.fillRect(x-6,y+1,12,4);c.fillStyle=autumn?'#bc813e':'#5b7b45';for(let j=-2;j<=2;j++){c.fillRect(x+j*3,y-Math.abs(j)%2*2,2,5);c.fillRect(x+j*3-1,y-2,3,2);}if(i%3===0){c.fillStyle=autumn?'#efc06b':'#dbc788';c.fillRect(x-2,y-4,3,3);}}
 }c.restore();
}
