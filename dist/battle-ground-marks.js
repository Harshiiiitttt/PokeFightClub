import {craterMaterialFor,stampGroundScratch} from './impact-craters.js?v=116';
import {trainerVisualScale} from './trainer-scale.js?v=116';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function stampBattleMark(view,from,to,kind='slash',power=.5,fighter){
 if(view.trainerMode){stampGroundScratch(view,from,to,kind,power,fighter);return;}
 if(!view.trainerMode||!view.bg||fighter?.idleFlight||((fighter?.aerialLift||0)+(fighter?.surfLift||0)>18))return;
 const feet=fighter?28*trainerVisualScale(fighter):20,x=to.x,y=to.y+feet,material=craterMaterialFor(view.arena),seed=(view.duelBeat||0)*131+Math.round(x*7+y*11),angle=Math.atan2(to.y-from.y,to.x-from.x);
 let soil=[110,115,110];try{const pixel=view.bg.getImageData(Math.round(x),Math.round(y),1,1).data;if(pixel[3])soil=[...pixel].slice(0,3);}catch{}
 // Timed world-space overlays preserve the terrain and let old exchanges fade naturally.
 const old=(view.effects||[]).filter(e=>e.kind==='battle-mark');if(old.length>=32){const remove=new Set(old.slice(0,old.length-31));view.effects=view.effects.filter(e=>!remove.has(e));}
 view.addFx('battle-mark',from,to,'#766e60',kind==='skid'?9000:7500,{behindFighters:true,mark:{x,y,from:{x:from.x,y:from.y+feet},angle,seed,kind,power:clamp(power,0,1),material,soil}});
}
export function stampBattleHit(view,a,strength){
 if(a.dodge||a.mult<=0)return;
 const kind=a.move.fx==='slash'?'slash':a.move.power>=95||a.crit?'broken':'scuff';
 if(a.move.category==='physical'||kind==='broken')stampBattleMark(view,a.actor.pos,a.target.pos,kind,strength,a.target);
}
export function drawBattleMark(c,e,t){
 if(e.kind!=='battle-mark')return false;if(t<0||t>=1)return true;
 const m=e.mark,{x,y,seed,soil,material,kind,power}=m,r=i=>{const n=Math.sin(seed+i*37.73)*43758.5453;return n-Math.floor(n);},tone=(scale,alpha)=>`rgba(${soil.map(n=>clamp(Math.round(n*scale),0,255)).join(',')},${alpha})`,fade=Math.min(1,(1-t)*5),age=t*(e.duration||7.5);
 c.save();c.beginPath();c.rect(18,196,504,654);c.clip();c.globalAlpha=fade;c.lineCap='round';
 if(kind==='skid'){
  const q=Math.min(1,age/.2),sx=m.from.x,sy=m.from.y,dx=x-sx,dy=y-sy,d=Math.max(1,Math.hypot(dx,dy)),nx=-dy/d,ny=dx/d;
  for(let i=0;i<3;i++){const off=(i-1)*3;c.strokeStyle=tone(i===1?.36:.6,i===1?.42:.28);c.lineWidth=i===1?1.2:.65;c.beginPath();c.moveTo(sx+nx*off,sy+ny*off);c.lineTo(sx+dx*q+nx*off,sy+dy*q+ny*off);c.stroke();}
 }else{
  c.translate(x,y);c.rotate(m.angle+(r(1)-.5)*.25);
  if(kind==='slash'||kind==='scuff'){
   for(let i=0;i<(kind==='slash'?3:2);i++){const len=7+r(i+8)*(kind==='slash'?13:8),sx=-len*.5+(r(i+2)-.5)*5,sy=(i-1)*3;c.strokeStyle=tone(.32,.52);c.lineWidth=.8+r(i+4)*.55;c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+len*.4,sy-.8);c.lineTo(sx+len,sy+(r(i+6)-.5)*2);c.stroke();c.strokeStyle=tone(1.18,.25);c.lineWidth=.6;c.beginPath();c.moveTo(sx+1,sy+1);c.lineTo(sx+len*.85,sy+1);c.stroke();}
  }else{
   // Uneven displaced fragments retain their material grain; no continuous dark rim.
   for(let i=0;i<6;i++){const a=r(i+4)*Math.PI*2,d=3+r(i+10)*10,px=Math.cos(a)*d,py=Math.sin(a)*d*.45,s=2+r(i+20)*(2+power*2);c.fillStyle=tone(i%2?.46:.77,.4);c.beginPath();c.moveTo(px-s,py);c.lineTo(px,py-s*.45);c.lineTo(px+s*.7,py+.8);c.lineTo(px+s*.2,py+s*.3);c.closePath();c.fill();c.strokeStyle=material==='ice'?'#c6e1e2aa':tone(1.2,.35);c.lineWidth=.6;c.beginPath();c.moveTo(px-s,py);c.lineTo(px,py-s*.45);c.stroke();}
  }
  for(let i=0;i<13;i++){const a=r(i+50)*Math.PI*2,d=2+r(i+70)*15;c.fillStyle=tone(i%2?.58:1.2,.25);c.fillRect(Math.cos(a)*d,Math.sin(a)*d*.4,1+r(i+90),.6+r(i+110));}
 }
 c.restore();return true;
}
