import {duelBody} from './duel-clearance.js?v=116';
import {trainerVisualScale} from './trainer-scale.js?v=116';
import {craterMaterialFor} from './impact-craters.js?v=116';
const TAU=Math.PI*2,clamp=n=>Math.max(0,Math.min(1,n));
export const COMMON_MOVE_FINISHES={
 'flamethrower':{style:'embers',duration:1.15},'hydro-pump':{style:'runoff',duration:1.25},'ice-beam':{style:'frost',duration:1.4},
 'thunderbolt':{style:'static',duration:.65},'energy-ball':{style:'leaves',duration:1.15},'shadow-ball':{style:'wisps',duration:1.0},
 'earthquake':{style:'settle',duration:1.3},'rock-slide':{style:'chips',duration:1.4},'slash':{style:'claw',duration:.65},'close-combat':{style:'dust',duration:.8},
 'fire-blast':{style:'fireburst',duration:1.25},'flare-blitz':{style:'embers',duration:1.1,trail:true},'water-pulse':{style:'bubbles',duration:1.0},'scald':{style:'steam',duration:1.2},
 'leaf-blade':{style:'leaf-cut',duration:.85},'solar-beam':{style:'solar',duration:1.1},'dragon-pulse':{style:'echo',duration:1.0},'draco-meteor':{style:'meteor',duration:1.4},'dark-pulse':{style:'eddies',duration:.9},'iron-tail':{style:'metal',duration:.8},
 'fire-punch':{style:'embers',duration:.8},'blizzard':{style:'frost',duration:1.35},'ice-punch':{style:'frost',duration:.9},'discharge':{style:'static',duration:.7},'volt-tackle':{style:'static',duration:.8,trail:true},
 'razor-leaf':{style:'leaves',duration:1.0},'psychic':{style:'mind',duration:1.0},'shadow-claw':{style:'ghost-cut',duration:.85},'crunch':{style:'bite-dust',duration:.7},'flash-cannon':{style:'metal',duration:.9}
};
export const hasCommonFinish=a=>!!COMMON_MOVE_FINISHES[a.move.name];
export function queueCommonFinish(view,a){
 const profile=COMMON_MOVE_FINISHES[a.move.name];if(!view.trainerMode||!profile||a.dodge||a.mult<=0||a.damage<=0)return false;
 if(view.cinematic===false)return true;
 const p=a.target,scale=trainerVisualScale(p),b=duelBody(p),point={x:p.pos.x,y:p.pos.y+28*scale},lift=(p.surfLift||0)+(p.aerialLift||0),dx=p.pos.x-a.actor.pos.x,dy=p.pos.y-a.actor.pos.y,d=Math.max(1,Math.hypot(dx,dy));
 const seed=(view.duelBeat||0)*173+Math.round(point.x+point.y),extra={style:profile.style,fighter:p,attacker:profile.trail?a.actor:null,seed,flow:{x:dx/d,y:dy/d},grounded:lift<20,material:craterMaterialFor(view.arena),arena:view.arena,bodySize:Math.min(30,Math.max(b.w,b.h)*.5)};
 const old=(view.effects||[]).filter(e=>e.kind==='move-aftermath');if(old.length>=12){const remove=new Set(old.slice(0,old.length-11));view.effects=view.effects.filter(e=>!remove.has(e));}
 view.addFx('move-aftermath',point,point,'#d7c6a8',profile.duration*1000,{...extra,behindFighters:true,layer:'floor'});
 if(!['frost','settle','chips','dust','meteor'].includes(profile.style))view.addFx('move-aftermath',point,point,'#fff1ce',Math.min(.6,profile.duration)*1000,{...extra,layer:'body'});
 return true;
}
function line(c,points,color,width=1,alpha=1){c.strokeStyle=color;c.lineWidth=width;c.globalAlpha=alpha;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function chip(c,x,y,size,color){c.fillStyle=color;c.beginPath();c.moveTo(x-size,y);c.lineTo(x-size*.2,y-size*.8);c.lineTo(x+size,y-size*.2);c.lineTo(x+size*.3,y+size*.5);c.closePath();c.fill();}
export function drawCommonFinish(c,e,t,view){
 if(e.kind!=='move-aftermath')return false;if(t<0||t>=1)return true;
 const r=i=>{const n=Math.sin(e.seed+i*91.7)*43758.5453;return n-Math.floor(n);},age=t*e.duration,fade=(1-t)**1.3,flow=e.flow,style=e.style;
 c.save();c.lineCap='round';
 if(e.layer==='body'){
  const p=e.fighter;if(!p?.el||p.reserve||p.retiredAt!==undefined){c.restore();return true;}const b=duelBody(p),x=b.x,y=b.y-(p.aerialLift||0)-(p.surfLift||0),radius=Math.min(28,Math.max(b.w,b.h)*.46);
  if(['claw','leaf-cut','ghost-cut'].includes(style)&&age<.16){for(let i=0;i<3;i++){const sx=x-8+i*6,sy=y-9;c.globalAlpha=(1-age/.16)*.65;line(c,[[sx-5,sy-4],[sx+3,sy+4],[sx+8,sy+13]],style==='ghost-cut'?'#c3a9d4':style==='leaf-cut'?'#c9df9a':i===1?'#fff3cd':'#c8d6dd',1.2,c.globalAlpha);}}
  else if(style==='static'&&age>.14&&age<.38){const f=(1-(age-.14)/.24)*.7;for(let i=0;i<2;i++){const a=i*Math.PI+Math.floor(age*16)*.35,sx=x+Math.cos(a)*radius,sy=y+Math.sin(a)*radius;line(c,[[sx,sy],[sx+4,sy-6],[sx+1,sy-9]],'#ffe5a2',1.1,f);}}
  else if(['embers','fireburst'].includes(style))for(let i=0;i<5;i++){const x0=x+(r(i)-.5)*radius*1.4,y0=y+(r(i+6)-.5)*radius-age*(15+r(i+12)*13);c.globalAlpha=fade*.7;c.fillStyle=i%2?'#e9a45e':'#e7d28c';c.fillRect(x0+Math.sin(age*6+i)*3,y0,2.1,2.1);}
  else if(style==='runoff')for(let i=0;i<6;i++){const x0=x+(r(i)-.5)*radius*1.7+flow.x*t*11,y0=y+(r(i+7)-.5)*radius+t*14;c.globalAlpha=fade*.7;c.fillStyle='#a5dce5';c.fillRect(x0,y0,1.7,3.5);}
  else if(style==='leaves')for(let i=0;i<4;i++){const a=i*2.4+age*2,x0=x+Math.cos(a)*(radius*.6+t*12),y0=y+Math.sin(a)*radius*.4+t*8;c.save();c.translate(x0,y0);c.rotate(a);c.globalAlpha=fade*.6;c.fillStyle=i%2?'#9bb878':'#d0d9a2';c.beginPath();c.ellipse(0,0,4,1.5,0,0,TAU);c.fill();c.restore();}
  else if(style==='wisps')for(let i=0;i<3;i++){const sx=x+(i-1)*radius*.4,sy=y+radius*.3-age*18;line(c,[[sx,sy+6],[sx+Math.sin(age*6+i)*5,sy],[sx+2,sy-7]],'#a28db4',3,fade*.4);}
  if(style==='bubbles')for(let i=0;i<4;i++){const q=clamp((t-i*.06)*1.2),r=2+q*4,px=x+(i-1.5)*7+Math.sin(q*4+i)*2,py=y-q*18;c.globalAlpha=(1-q)*.65;c.strokeStyle='#bbdfe4';c.lineWidth=1;c.beginPath();c.arc(px,py,r,0,TAU);c.stroke();if(q>.75)line(c,[[px-r,py],[px-r-3,py-2]],'#e4eded',.7,(1-q)*.7);}
  else if(style==='steam')for(let i=0;i<3;i++){const sx=x+(i-1)*7,sy=y+radius*.3-age*27;line(c,[[sx,sy+8],[sx+Math.sin(age*4+i)*5,sy],[sx-1,sy-9]],'#d9e4dc',3,fade*.23);}
  else if(style==='solar')for(let i=0;i<5;i++){const a=i*2.4,px=x+Math.cos(a)*(radius*.5+t*9),py=y+Math.sin(a)*radius*.5-age*12;c.globalAlpha=fade*.6;c.fillStyle=i%2?'#e4dba3':'#d4dea9';c.fillRect(px,py,1.7,1.7);}
  else if(style==='echo'||style==='eddies'||style==='mind')for(let i=0;i<2;i++){const r=(radius*.7+3)*(1-t*.45),a=i*Math.PI+age*4;c.globalAlpha=fade*.42;c.strokeStyle=style==='mind'?'#c4a9d5':style==='echo'?'#b9b5df':'#8b789e';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,r,r*.45,a,.1,1.9);c.stroke();}
  else if(style==='metal')for(let i=0;i<4;i++){const a=i*2.4,px=x+Math.cos(a)*(radius*.5+t*12),py=y+Math.sin(a)*(radius*.4+t*8);line(c,[[px,py],[px+Math.cos(a)*5,py+Math.sin(a)*5]],i%2?'#e2eeee':'#a3b9c5',1.3,fade*.8);}
  if(style==='bite-dust'&&age<.18){const gap=(1-age/.18)*7;for(const side of [-1,1])line(c,[[x-7,y+side*(5+gap)],[x-3,y+side*(2+gap)],[x,y+side*(5+gap)],[x+3,y+side*(2+gap)],[x+7,y+side*(5+gap)]],'#e8dfcd',1.3,fade*.55);}
  if(e.attacker?.el){const a=duelBody(e.attacker),ay=a.y-(e.attacker.aerialLift||0);for(let i=0;i<3;i++){c.globalAlpha=fade*.55;c.fillStyle=style==='static'?'#e2d08e':'#dba96a';c.fillRect(a.x+(i-1)*6,ay+t*6-i*4,1.8,1.8);}}
  c.restore();return true;
 }
 if(!e.grounded){c.restore();return true;}
 const x=e.to.x,y=e.to.y,ice=e.material==='ice',stone=['stone','asphalt'].includes(e.material);c.beginPath();c.rect(18,196,504,654);c.clip();
 if(style==='embers'||style==='fireburst'){
  for(let i=0;i<8;i++){const q=clamp((t-r(i)*.15)/.85),px=x+(r(i+10)-.5)*37+Math.sin(age*4+i)*3,py=y+(r(i+20)-.5)*11-q*(14+r(i+30)*15);c.globalAlpha=(1-q)*.48;c.fillStyle=i%3?'#d1a16a':'#8b8278';c.fillRect(px,py,1.4,1.3);}
  for(let i=0;i<2;i++){const sx=x+(i-.5)*12;line(c,[[sx,y-age*4],[sx+Math.sin(age*5+i)*3,y-8-age*4],[sx+1,y-14-age*4]],ice?'#deeceb':'#9b9a93',2,fade*.15);}
 }else if(style==='runoff'){
  // Broken, narrow runoff follows the jet direction; it never becomes another Surf wave.
  for(let i=0;i<5;i++){const ox=(r(i)-.5)*23,oy=(r(i+5)-.5)*7,len=10+r(i+10)*15,endX=x+ox+flow.x*len*t,endY=y+oy+flow.y*len*t*.45;line(c,[[x+ox,y+oy],[endX-flow.y*3,endY],[endX+flow.y*2,endY+1]],i%2?'#a1d6df':'#76a5b4',1.3,fade*.48);}
  for(let i=0;i<6;i++){c.globalAlpha=fade*.55;c.fillStyle='#d4e8e8';c.fillRect(x+(r(i+20)-.5)*36,y+(r(i+30)-.5)*12-Math.sin(t*Math.PI)*5,1.5,1);}
 }else if(style==='frost'){
  const settle=clamp((age-.52)/.45);for(let i=0;i<10;i++){const a=r(i)*TAU,d=9+r(i+10)*16,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.34-Math.sin(settle*Math.PI)*4;c.globalAlpha=fade*.55;chip(c,px,py,1.1+r(i+20),'#c8e0e2');}
  for(let i=0;i<2;i++){const sx=x+(i-.5)*16;line(c,[[sx-4,y+3],[sx+Math.sin(age*2+i)*4,y-1],[sx+8,y-4]],'#dbe8e7',2,fade*.12);}
 }else if(style==='leaves'||style==='leaf-cut'){
  for(let i=0;i<5;i++){const a=i*2.4+age*1.8,d=8+t*18,px=x+Math.cos(a)*d+flow.x*t*8,py=y+Math.sin(a)*d*.28-Math.sin(t*Math.PI)*6;c.save();c.translate(px,py);c.rotate(a);c.globalAlpha=fade*.6;c.fillStyle=i%2?'#8ba46c':'#bccb91';c.beginPath();c.ellipse(0,0,3.5,1.3,0,0,TAU);c.fill();c.restore();}
 }else if(style==='wisps'||style==='ghost-cut'){
  for(let i=0;i<3;i++){const sx=x+(i-1)*11;line(c,[[sx,y+2],[sx+Math.sin(age*5+i)*6,y-5-t*7],[sx+3,y-12-t*8]],'#8c7b9d',3.5,fade*.27);}
 }else if(style==='settle'||style==='chips'||style==='dust'||style==='claw'||style==='bite-dust'){
  const count=style==='chips'?9:style==='settle'?10:5;
  for(let i=0;i<count;i++){const a=r(i)*TAU,rad=7+t*(12+r(i+10)*14),px=x+Math.cos(a)*rad+flow.x*t*8,py=y+Math.sin(a)*rad*.3-Math.sin(Math.min(1,t*2)*Math.PI)*(2+r(i+20)*5);c.globalAlpha=fade*(style==='chips'?.65:.38);if(style==='chips')chip(c,px,py,1.4+r(i+30)*2,ice?'#bcd6dc':stone?'#8a9197':'#a19177');else{c.fillStyle=ice?'#d0e2e5':stone?'#9aa2a4':'#b7a88e';c.fillRect(px,py,1.5+r(i+30)*2,1);}}
 }
 if(style==='bubbles')for(let i=0;i<4;i++){const px=x+(i-1.5)*8,py=y+(i%2?3:-2),r=2+t*5;c.globalAlpha=fade*.4;c.strokeStyle='#bddce2';c.lineWidth=.9;c.beginPath();c.ellipse(px,py,r,r*.4,0,.2,4.6);c.stroke();}
 else if(style==='steam')for(let i=0;i<3;i++){const sx=x+(i-1)*10;line(c,[[sx,y],[sx+Math.sin(age*4+i)*4,y-8-age*7],[sx-2,y-16-age*8]],'#dae5df',3.5,fade*.22);}
 else if(style==='solar'){const g=c.createRadialGradient(x,y,1,x,y,29);g.addColorStop(0,'#e7dea9');g.addColorStop(1,'rgba(231,222,169,0)');c.globalAlpha=fade*.12;c.fillStyle=g;c.fillRect(x-30,y-30,60,60);for(let i=0;i<6;i++){c.globalAlpha=fade*.5;c.fillStyle='#ddd69e';c.fillRect(x+(i-2.5)*6,y+Math.sin(age*4+i)*3-t*5,1.6,1);}}
 else if(style==='echo'||style==='eddies'||style==='mind')for(let i=0;i<3;i++){const r=(9+i*4)*(1-t*.55);c.globalAlpha=fade*.25;c.strokeStyle=style==='echo'?'#a6afce':'#8b7f9f';c.lineWidth=1;c.beginPath();c.ellipse(x+(i-1)*4,y,r,r*.3,0,age*3+i,age*3+i+1.6);c.stroke();}
 else if(style==='meteor'||style==='metal')for(let i=0;i<(style==='meteor'?10:6);i++){const a=r(i)*TAU,d=8+t*(14+r(i+10)*18),px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.35-Math.sin(Math.min(1,t*2)*Math.PI)*4;c.globalAlpha=fade*.55;if(style==='meteor'&&i%3===0){c.fillStyle='#d5b781';c.fillRect(px,py-t*8,1.8,1.8);}else chip(c,px,py,1+r(i+20)*1.7,style==='metal'?'#a9b9bf':stone?'#8e9195':'#a9967a');}
 // A small edge response only when the impact is close enough to nearby foliage or snow.
 const edge=x<145?36:x>395?504:null,leafy=['forest','sakura','autumn','rainforest','bamboo','hollow'].includes(e.arena);
 if(edge!=null&&(leafy||ice)&&t<.7)for(let i=0;i<3;i++){const px=edge+(edge<270?1:-1)*t*22,py=y+(i-1)*13-t*7;c.globalAlpha=fade*.33;c.fillStyle=ice?'#deeceb':e.arena==='autumn'?'#bfa06a':'#9aa87a';c.fillRect(px,py,ice?1.5:3,1.2);}
 c.restore();return true;
}
