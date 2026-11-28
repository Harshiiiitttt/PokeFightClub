import {duelFieldFor} from './arena-layout.js?v=116';
import {stampBattleMark} from './battle-ground-marks.js?v=116';
const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{const q=clamp(n);return q*q*(3-2*q);};
export function beamClashPose(s,view){
 const t=clamp((view.clock-s.start)/s.duration),a=view.mouth(s.actor,s.target),b=view.mouth(s.target,s.actor),q=smooth((t-.15)/.57);
 const struggle=.5+Math.sin(q*Math.PI*3)*.12*Math.sin(q*Math.PI)+Math.sin(q*Math.PI)*.025;
 const push=t<.72?struggle:struggle+(1-struggle)*smooth((t-.72)/.28),meet={x:a.x+(b.x-a.x)*push,y:a.y+(b.y-a.y)*push};
 return{t,a,b,meet,push,launch:smooth(t/.14),pressure:Math.sin(clamp((t-.14)/.7)*Math.PI)};
}
export function drawTrainerBeamClash(c,view){
 const s=view.duelBeamClash;if(!s)return;const p=beamClashPose(s,view);if(p.t>=1)return;
 const {a,b,meet,launch,pressure}=p,dx=b.x-a.x,dy=b.y-a.y,d=Math.max(1,Math.hypot(dx,dy)),nx=dx/d,ny=dy/d,age=view.clock-s.start;
 c.save();c.lineCap='round';
 const beam=(from,color,width,side)=>{const end={x:from.x+(meet.x-from.x)*launch,y:from.y+(meet.y-from.y)*launch},length=Math.hypot(end.x-from.x,end.y-from.y);if(length<1)return;
  for(const [w,alpha,col] of [[width*2,.16,color],[width,.86,color],[width*.32,.95,'#f5ffff']]){c.globalAlpha=alpha;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(from.x,from.y);for(let i=1;i<=22;i++){const q=i/22,j=Math.sin(q*Math.PI)*Math.sin(q*33-age*34+side)*1.8;c.lineTo(from.x+(end.x-from.x)*q-ny*j,from.y+(end.y-from.y)*q+nx*j);}c.stroke();}
  for(let i=0;i<7;i++){const q=(i/7+age*side*1.8+20)%1,x=from.x+(end.x-from.x)*q,y=from.y+(end.y-from.y)*q;c.globalAlpha=.65;c.strokeStyle='#ffffff';c.lineWidth=1;c.beginPath();c.moveTo(x-nx*side*8-ny*width*.22,y-ny*side*8+nx*width*.22);c.lineTo(x+nx*side*3-ny*width*.22,y+ny*side*3+nx*width*.22);c.stroke();}
 };
 beam(a,s.colorA,18+pressure*4+(p.t>.72?6:0),1);beam(b,s.colorB,18+pressure*4-(p.t>.72?smooth((p.t-.72)/.28)*9:0),-1);
 if(p.t>=.14){const fade=1-smooth((p.t-.94)/.06),r=9+pressure*6+Math.sin(age*42)*1.5;c.globalAlpha=fade;const glow=c.createRadialGradient(meet.x,meet.y,1,meet.x,meet.y,r*2.4);glow.addColorStop(0,'#ffffff');glow.addColorStop(.3,s.colorA);glow.addColorStop(.65,s.colorB);glow.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=glow;c.beginPath();c.arc(meet.x,meet.y,r*2.4,0,Math.PI*2);c.fill();c.strokeStyle='#fff8d4';c.lineWidth=1.5;
  for(let i=0;i<10;i++){const angle=i*2.399+age*5,travel=(age*2+i*.137)%1,rad=r+travel*27;c.globalAlpha=fade*(1-travel);c.beginPath();c.moveTo(meet.x+Math.cos(angle)*rad,meet.y+Math.sin(angle)*rad);c.lineTo(meet.x+Math.cos(angle)*(rad+7),meet.y+Math.sin(angle)*(rad+7));c.stroke();}
  c.globalAlpha=fade*.65;c.beginPath();c.ellipse(meet.x,meet.y,r*1.6,r*.55,Math.atan2(dy,dx)+Math.PI/2,0,Math.PI*2);c.stroke();
 }
 c.restore();
}
export async function playTrainerBeamClash(a,{view,audio,wait,valid,anticipate}){
 const {actor,target}=a,counter=target.options.find(m=>['beam','bolt'].includes(m.fx)),s={actor,target,colorA:a.color,colorB:a.counterColor,start:view.clock,duration:1.9};
 view.duelBeamClash=s;view.announce?.(target,counter,2200);view.onHighlight?.('Beam Clash','clash');audio.sfx(a.move.type,'beam');audio.sfx(counter.type,'beam');audio.synth?.('riser',.55);
 const dx=target.pos.x-actor.pos.x,dy=target.pos.y-actor.pos.y,d=Math.max(1,Math.hypot(dx,dy)),nx=dx/d,ny=dy/d;
 const field=duelFieldFor(view);
 const brace=(p,sign,amount)=>{
  const from={...p.pos};
  const to={
   x:Math.max(field.left,Math.min(field.right,from.x+nx*sign*amount)),
   y:Math.max(field.top,Math.min(field.bottom,from.y+ny*sign*amount))
  };
  view.move(p,to,300,0,0,'recoil');p.clashLean=sign*5;
  view.addFx('skid-ground',from,to,'#c7bb9f',430,{behindFighters:true});
  stampBattleMark(view,from,to,'skid',.58,p);
 };
 try{
  await wait(270);if(!valid())return false;audio.cue?.('crack',.35);view.shake=3;view.shakeDuration=.2;view.shakeRemaining=.2;
  brace(actor,-1,9);brace(target,1,12);await wait(480);if(!valid())return false;audio.sfx(a.move.type,'beam',.4);audio.cue?.('electric',.3);
  brace(actor,-1,5);brace(target,1,8);view.shake=4;view.shakeDuration=.25;view.shakeRemaining=.25;await wait(620);if(!valid())return false;
  const before=view.clock;if(a.finisher&&!await anticipate())return false;s.duration+=view.clock-before;audio.synth?.('zap',.5);brace(target,1,13);await wait(530);if(!valid())return false;
  const hit=view.mouth(target,actor);view.burst?.(hit,s.colorA,18);audio.synth?.('impact',.8);return true;
 }finally{actor.clashLean=0;target.clashLean=0;if(view.duelBeamClash===s)view.duelBeamClash=null;}
}
