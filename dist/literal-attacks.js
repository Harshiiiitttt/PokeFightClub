import {trainerVisualScale} from './trainer-scale.js?v=116';
import {duelBody} from './duel-clearance.js?v=116';
const clamp=n=>Math.max(0,Math.min(1,n)),TAU=Math.PI*2;
export const literalRangedMove=m=>['rock-slide','vine-whip','power-whip','ice-beam'].includes(m.name);
export const literalTravel=m=>m.name==='rock-slide'?680:['vine-whip','power-whip'].includes(m.name)?190:m.name==='ice-beam'?480:null;
export function queueLiteralAttack(view,a,from,to,color){
 if(!view.trainerMode||!literalRangedMove(a.move))return false;
 const kind=a.move.name==='rock-slide'?'literal-rocks':a.move.name==='ice-beam'?'literal-ice-beam':'literal-vines';
 view.addFx(kind,from,to,color,kind==='literal-vines'?320:literalTravel(a.move)+350,{caster:a.actor,...(!a.dodge?{victim:a.target}:{}),miss:a.dodge});
 if(kind==='literal-rocks')view.addFx('literal-cracks',to,to,'#66503a',2200,{behindFighters:true});
 return true;
}
export function literalImpact(view,a){
 if(view.trainerMode&&a.move.name==='ice-beam'&&!a.dodge&&a.mult>0)view.addFx('literal-ice-prison',a.target.pos,a.target.pos,'#a7e8ff',850,{fighter:a.target,body:duelBody(a.target),frost:freezeMask(a.target)});
}
function freezeMask(p){
 const source=p.el?.querySelector('canvas');if(!source)return null;const mask=document.createElement('canvas');mask.width=source.width;mask.height=source.height;const c=mask.getContext?.('2d');if(!c)return null;c.drawImage(source,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#b4edff';c.fillRect(0,0,mask.width,mask.height);return mask;
}
export async function playDigApproach(view,a,point,{audio,wait,valid,aim}){
 const p=a.actor,element=p.el,from={...p.pos};p.burrowing=true;if(element)element.style.visibility='hidden';
 view.addFx('literal-dig',from,point,'#a38c63',720,{behindFighters:true});audio.sfx('ground','charge');view.move(p,point,520,0,0,'smooth');
 try{await wait(540);if(!valid())return false;p.burrowing=false;if(p.el===element)element.style.visibility='';view.addFx('literal-eruption',aim||a.target.pos,aim||a.target.pos,'#ad9164',450);audio.sfx('ground','impact',.65);await wait(110);return valid();}
 finally{p.burrowing=false;if(p.el===element&&element)element.style.visibility='';}
}
function rock(c,x,y,r,rotation){c.save();c.translate(x,y);c.rotate(rotation);c.fillStyle='#827363';c.strokeStyle='#493e36';c.lineWidth=2;c.beginPath();for(let i=0;i<7;i++){const a=i*TAU/7,s=r*(i%2?.83:1);i?c.lineTo(Math.cos(a)*s,Math.sin(a)*s):c.moveTo(Math.cos(a)*s,Math.sin(a)*s);}c.closePath();c.fill();c.stroke();c.fillStyle='#b1a18a';c.beginPath();c.moveTo(-r*.7,-r*.2);c.lineTo(-r*.1,-r*.8);c.lineTo(r*.5,-r*.4);c.lineTo(0,0);c.closePath();c.fill();c.restore();}
function dirt(c,x,y,t,count=12){for(let i=0;i<count;i++){const a=i*2.399,r=t*(15+i%4*12);c.globalAlpha=(1-t)*.75;c.fillStyle=i%3?'#8a6c46':'#c6a971';c.fillRect(x+Math.cos(a)*r,y+Math.sin(a)*r*.35-Math.sin(t*Math.PI)*(12+i%3*8),3+i%3,3);}}
export function drawLiteralAttack(c,e,t){
 if(!e.kind.startsWith('literal-'))return false;c.save();const fade=Math.min(1,(1-t)*5),dx=e.to.x-e.from.x,dy=e.to.y-e.from.y;
 if(e.kind==='literal-rocks'){
  for(let i=0;i<7;i++){const delay=i*.045,q=clamp((t-delay)*1.85);if(t<delay)continue;const x=e.to.x+[-35,27,-12,40,-25,5,18][i],ground=e.to.y+[-7,3,17,18,28,-15,35][i],size=11+i%3*4;
   c.globalAlpha=fade*.22;c.fillStyle='#241d19';c.beginPath();c.ellipse(x,ground+19,size*(.4+q*.6),size*.35,0,0,TAU);c.fill();
   const bounce=q>=1?Math.sin(clamp((t-delay-.54)*3)*Math.PI)*13:0,y=q<1?ground-(1-q*q)*(190+i%3*25):ground-bounce;
   c.globalAlpha=fade;rock(c,x,y,size,t*4+i);if(q>=1)dirt(c,x,ground,clamp((t-delay-.54)*3),6);
  }
 }else if(e.kind==='literal-cracks'){
  c.globalAlpha=fade*.55;c.strokeStyle='#3f3c35';c.lineWidth=1.5;for(let i=0;i<7;i++){const a=i*.9,r=15+i%3*9;c.beginPath();c.moveTo(e.to.x,e.to.y+20);c.lineTo(e.to.x+Math.cos(a)*r*.6,e.to.y+20+Math.sin(a)*r*.27);c.lineTo(e.to.x+Math.cos(a+.12)*r,e.to.y+20+Math.sin(a+.12)*r*.45);c.stroke();}
 }else if(e.kind==='literal-dig'){
  const q=clamp(t*1.38),x=e.from.x+dx*q,y=e.from.y+dy*q+20;
  c.globalAlpha=fade*.86;c.fillStyle='#241b14';c.beginPath();c.ellipse(e.from.x,e.from.y+20,28,10,0,0,TAU);c.fill();c.strokeStyle='#caa770';c.lineWidth=2;c.stroke();
  c.strokeStyle='#3d2e21';c.lineWidth=12;c.lineCap='round';c.beginPath();c.moveTo(e.from.x,e.from.y+20);
  for(let i=1;i<=12;i++){const s=i/12*q,wx=Math.sin(i*2.4)*7;c.lineTo(e.from.x+dx*s+wx,e.from.y+dy*s+20);}
  c.stroke();
  for(let i=0;i<12;i++){const p=i/12;if(p>q)continue;const mx=e.from.x+dx*p+Math.sin(i*2.7)*6,my=e.from.y+dy*p+19,rad=12+((i*3)%6);c.globalAlpha=fade*(p>q-.2?.95:.65);c.fillStyle=i%2?'#9e7d52':'#664e36';c.beginPath();c.ellipse(mx,my,rad,rad*.5,0,0,TAU);c.fill();c.fillStyle='#e5c88e';c.fillRect(mx-rad*.45,my-rad*.32,rad*.55,2.5);if(p>q-.14)rock(c,mx+(i%2?8:-8),my-10,6,t*7+i);}
  if(q>.56){const rq=(q-.56)/.44;c.globalAlpha=fade*(1-rq*.35)*.82;c.strokeStyle='#ffdc94';c.lineWidth=2.6;c.beginPath();c.ellipse(e.to.x,e.to.y+20,18+rq*34,7+rq*12,0,0,TAU);c.stroke();}
  dirt(c,x,y,(t*3.2)%1,16);
 }else if(e.kind==='literal-eruption'){
  const burst=Math.sin(Math.min(1,t*1.35)*Math.PI);
  c.globalAlpha=fade*.86;c.fillStyle='#231912';c.beginPath();c.ellipse(e.to.x,e.to.y+22,36+t*16,13+t*6,0,0,TAU);c.fill();
  c.strokeStyle='#ffe19c';c.lineWidth=2.8;c.beginPath();c.ellipse(e.to.x,e.to.y+22,16+t*78,6+t*26,0,0,TAU);c.stroke();
  c.strokeStyle='#2c1e15';c.lineWidth=2.6;for(let k=0;k<8;k++){const a=k*.78+.2,r=26+t*44;c.beginPath();c.moveTo(e.to.x,e.to.y+22);c.lineTo(e.to.x+Math.cos(a)*r,e.to.y+22+Math.sin(a)*r*.38);c.stroke();}
  for(let i=-3;i<=3;i++){const sx=e.to.x+i*12,sy=e.to.y+22-Math.abs(i)*2,sh=(62-Math.abs(i)*9)*burst,hw=9;if(sh<=1)continue;c.globalAlpha=fade;c.fillStyle='#2a1d14';c.beginPath();c.moveTo(sx-hw-1.5,sy);c.lineTo(sx,sy-sh-1.5);c.lineTo(sx+hw+1.5,sy);c.closePath();c.fill();c.fillStyle='#6c4c31';c.beginPath();c.moveTo(sx,sy-sh);c.lineTo(sx+hw,sy);c.lineTo(sx,sy);c.closePath();c.fill();c.fillStyle='#ebd092';c.beginPath();c.moveTo(sx,sy-sh);c.lineTo(sx-hw,sy);c.lineTo(sx,sy);c.closePath();c.fill();}
  for(let i=0;i<7;i++){const a=i*.92+.4,dist=16+t*52,rx=e.to.x+Math.cos(a)*dist,ry=e.to.y+18+Math.sin(a)*dist*.38-Math.sin(Math.min(1,t*1.2)*Math.PI)*(42+(i%2)*16);rock(c,rx,ry,7+i%3*2,t*6+i);}
  dirt(c,e.to.x,e.to.y+18,t,26);
 }else if(e.kind==='literal-vines'){
  const reach=t<.55?clamp(t/.55):1-clamp((t-.7)/.3),angle=Math.atan2(dy,dx);
  for(const side of [-1,1]){const end={x:e.from.x+dx*reach,y:e.from.y+dy*reach},bend=side*(25+Math.sin(t*Math.PI)*24);for(const [width,color] of [[5,'#2a603c'],[2,'#a5d571']]){c.strokeStyle=color;c.lineWidth=width;c.globalAlpha=fade;c.beginPath();c.moveTo(e.from.x,e.from.y);c.bezierCurveTo(e.from.x+dx*.32-Math.sin(angle)*bend,e.from.y+dy*.32+Math.cos(angle)*bend,end.x-dx*.2-Math.sin(angle)*bend,end.y-dy*.2+Math.cos(angle)*bend,end.x,end.y);c.stroke();}}
 }else if(e.kind==='literal-ice-beam'){
  const q=clamp(t*2.4),end={x:e.from.x+dx*q,y:e.from.y+dy*q};for(const [w,col,a] of [[15,'#55b6df',.22],[6,'#9be7ff',.9],[2,'#f1ffff',1]]){c.strokeStyle=col;c.lineWidth=w;c.globalAlpha=fade*a;c.beginPath();c.moveTo(e.from.x,e.from.y);c.lineTo(end.x,end.y);c.stroke();}for(let i=0;i<10;i++){const p=(i/10+t)%1*q;c.save();c.translate(e.from.x+dx*p,e.from.y+dy*p);c.rotate(t*4+i);c.globalAlpha=fade*.8;c.fillStyle='#c7f7ff';c.fillRect(-2,-5,3,10);c.restore();}
 }else if(e.kind==='literal-ice-prison'){
  const b=e.fighter?.el?duelBody(e.fighter):e.body,x=b.x,y=b.y-(e.fighter?.aerialLift||0)-(e.fighter?.surfLift||0),w=b.w*.5+3,h=b.h*.5+3;
  if(t<.65){const grow=clamp(t*7);c.save();c.beginPath();c.rect(x-w-10,y+h-(h*2+20)*grow,w*2+20,h*2+20);c.clip();if(e.frost&&e.fighter){const p=e.fighter,s=trainerVisualScale(p);c.globalAlpha=.6*grow;c.drawImage(e.frost,p.pos.x-96*s,p.pos.y-(p.aerialLift||0)-(p.surfLift||0)-112*s,192*s,224*s);}for(let i=0;i<11;i++){const a=i*2.4;c.globalAlpha=.7*grow;c.strokeStyle='#dcfbff';c.lineWidth=1.5;c.beginPath();const px=x+Math.cos(a)*w*.7,py=y+Math.sin(a)*h*.7;c.moveTo(px-4,py+3);c.lineTo(px,py-7);c.lineTo(px+3,py+4);c.stroke();}c.restore();if(t>.3){c.globalAlpha=clamp((t-.3)*3);c.strokeStyle='#3e91b6';c.lineWidth=1;c.beginPath();c.moveTo(x,y-h);c.lineTo(x-6,y-4);c.lineTo(x+8,y+7);c.lineTo(x+2,y+h);c.moveTo(x-6,y-4);c.lineTo(x-w*.7,y);c.stroke();}
  }else{const burst=(t-.65)/.35;for(let i=0;i<14;i++){const a=i*2.4;c.save();c.translate(x+Math.cos(a)*burst*(w+25),y+Math.sin(a)*burst*(h+18));c.rotate(i+burst*5);c.globalAlpha=1-burst;c.fillStyle=i%2?'#d6fbff':'#74bddb';c.beginPath();c.moveTo(0,-7);c.lineTo(4,2);c.lineTo(-3,6);c.closePath();c.fill();c.restore();}}
 }
 c.restore();return true;
}
