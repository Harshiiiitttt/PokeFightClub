import {duelCameraFrame} from './trainer-camera.js?v=116';
import {floodDirection,floodSeed,isFloodMove,carryFloodFighters,FLOOD_TRAVEL,FLOOD_DURATION,drawLayeredFlood} from './flood-motion.js?v=116';
import {duelBody} from './duel-clearance.js?v=116';
import {DUEL_FIELD,duelFieldFor} from './arena-layout.js?v=116';
import {trainerVisualScale} from './trainer-scale.js?v=116';
import {isContactMove} from './combat-feel.js?v=116';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),TAU=Math.PI*2;
export const referenceDuelEnabled=v=>v.trainerMode&&v.referenceDuel===true;
export const fieldPoint=(p,view)=>{const b=duelFieldFor(view);return{x:clamp(p.x,b.left,b.right),y:clamp(p.y,b.top,b.bottom)};};
export function splitHitDamage(damage,count){const n=Math.max(1,count|0),base=Math.floor(damage/n);return Array.from({length:n},(_,i)=>base+(i<damage%n?1:0));}
export function prepareReferenceAttack(input,{view,rng}){
 if(!referenceDuelEnabled(view)||input.blocked||input.dodge||input.mult<=0||!isContactMove(input.move)||input.damage<=1)return input;
 // Bracing is a real, seeded mitigation. Immunities, dodges and survival items keep their own rules.
 if(rng()>=.12)return input;
 return{...input,blocked:true,unblockedDamage:input.damage,damage:Math.max(1,Math.round(input.damage*.65))};
}
export function referenceWindup(view,a,duration){
 if(!referenceDuelEnabled(view))return;
 view.referenceShot={actor:a.actor,target:a.target,contact:isContactMove(a.move)};
 const {actor,target,move}=a,dx=target.pos.x-actor.pos.x,dy=target.pos.y-actor.pos.y,d=Math.max(1,Math.hypot(dx,dy)),side=(view.duelBeat%2?1:-1),stride=isContactMove(move)?28:42;
 const to=fieldPoint({x:target.pos.x-dy/d*side*stride,y:target.pos.y+dx/d*side*stride},view);
 view.move(target,to,Math.max(140,duration),0,side*8,'smooth');
 view.addFx('reference-footwork',target.pos,to,'#d2c3a4',duration,{behindFighters:true});
}
export function referenceRangedMotion(view,a,duration){
 if(carryFloodFighters(view,a,duration))return;
 if(!referenceDuelEnabled(view)||a.dodge)return;
 const {actor,target}=a,dx=target.pos.x-actor.pos.x,dy=target.pos.y-actor.pos.y,d=Math.max(1,Math.hypot(dx,dy)),side=view.duelBeat%2?1:-1;
 for(const [p,sign] of [[actor,1],[target,-1]]){if(p.conferenceRecharge)continue;
  const to=fieldPoint({x:p.pos.x-dy/d*side*sign*24,y:p.pos.y+dx/d*side*sign*24},view);
  view.move(p,to,duration,0,side*sign*9,'smooth');view.addFx('reference-footwork',p.pos,to,'#c8b99c',duration,{behindFighters:true});
 }
}
export function referenceTravel(move){if(isFloodMove(move))return FLOOD_TRAVEL;return ['beam','wave'].includes(move.fx)?(move.power>=100?650:480):['swift','hyper-voice','bug-buzz','snarl'].includes(move.name)?420:330;}
export function queueReferenceRanged(view,a,from,to,color){
 if(!view.trainerMode||(!referenceDuelEnabled(view)&&!isFloodMove(a.move)))return false;
 const {move,actor,target}=a;
 if(['flamethrower','sacred-fire'].includes(move.name))return false;
 if(move.name==='hyper-beam')color='#dca1ff';
 const style=move.name==='swift'?'stars':['hyper-voice','bug-buzz','snarl','metal-sound'].includes(move.name)?'sound':move.type==='water'&&move.fx==='wave'?'flood':move.type==='water'&&move.fx==='orb'?'pulse':move.fx==='beam'?'beam':null;
 if(!style)return false;
 const duration=referenceTravel(move)+240;
 view.addFx('reference-ranged',from,to,color,duration,{style,moveName:move.name,element:move.type,jets:move.name==='hydro-pump'&&actor.id===9,caster:actor,...(!a.dodge?{victim:target}:{}),miss:a.dodge,lockedTo:{...to}});
 if(style==='flood')view.addFx('reference-flood',from,to,color,FLOOD_DURATION,{behindFighters:true,muddy:move.name==='muddy-water',rider:actor,waveSeed:floodSeed(actor,move,view.duelBeat||0),flowDirection:floodDirection(actor.pos,target.pos)});
 return true;
}
export function referenceReadoutStyle(text){
 if(/FAINTED/.test(text))return{priority:90,size:22,duration:1.05};
 if(/COMBO|HIT .*TIMES|ROLLOUT/.test(text))return{priority:70,size:20,duration:.9};
 if(/CLASH/.test(text))return{priority:65,size:21,duration:.55};
 if(/CONFUSED|PARALYZ|BURN|STORM/.test(text))return{priority:55,size:15,duration:1.15};
 if(/MISS|BLOCK|ABSORB|EFFECT|IMMUNE/.test(text))return{priority:60,size:16,duration:.85};
 return{priority:20,size:16,duration:.72};
}
export function referenceReadout(view,p,text,color='#fff1c4',offset=15,xOffset=0){
 if(!referenceDuelEnabled(view))return;
 view.referenceReadouts??=[];view.referenceReadouts.push({p,text,color,start:view.noticeTime||0,...referenceReadoutStyle(text),offset,xOffset});view.referenceReadouts=view.referenceReadouts.slice(-12);
}
function cutout(p,fill){
 const source=p.el?.querySelector('canvas');if(!source?.width||typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;const c=canvas.getContext?.('2d');if(!c)return null;
 c.drawImage(source,0,0);c.globalCompositeOperation='source-in';c.fillStyle=fill;c.fillRect(0,0,canvas.width,canvas.height);return canvas;
}
export function referenceImpact(view,a,damage){
 if(!referenceDuelEnabled(view))return;
 const {actor,target,move,crit,blocked}=a;
 const heavyHit=!blocked&&(target.hp<=0||crit||damage>=target.max*.3||(move.power>=120&&damage>=target.max*.2));
 view.referenceGust={start:view.clock,power:heavyHit?1:.4};
 if(blocked){referenceReadout(view,target,'BLOCKED','#b6dfff',-34);view.addFx('reference-guard',actor.pos,target.pos,'#d6efff',280);}
 const cooldown=(view.noticeTime||0)-(view.lastMangaImpact??-99);
 if(view.cinematic!==false&&(cooldown>1.55||target.hp<=0)&&heavyHit){
  const invert=(view.duelBeat||0)%2===0,fill=invert?'#080a10':'#fff9e9';
  view.terrainAudio?.cue?.('impact-boom',.75);
  const hit=duelBody(target);view.mangaImpact={start:view.presentationTime,duration:.075,invert,target,center:{...hit,y:hit.y-(target.surfLift||0)-(target.aerialLift||0)},bodies:[actor,target].map(p=>({p,pos:{...p.pos},lift:(p.surfLift||0)+(p.aerialLift||0),lean:(p.lean||0)+(p.surfLean||0)+(p.clashLean||0),scale:trainerVisualScale(p),art:cutout(p,fill)}))};view.lastMangaImpact=view.noticeTime||0;
 }
}
export function referenceCamera(view){
 if(!referenceDuelEnabled(view)||!view.cinematic||view.matchIntro||view.referenceIntro||view.trainerOutro||view.trainerRecall||view.phaseTransition||view.ending)return false;
 const frame=duelCameraFrame(view);if(!frame)return false;
 view.cameraPhase=frame.phase;view.cameraZoom=frame.zoom;view.cameraPanX=frame.panX;view.cameraPanY=frame.panY;return true;
}
function line(c,a,b){c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
function star(c,x,y,r,angle){c.beginPath();for(let i=0;i<10;i++){const a=angle+i*Math.PI/5,s=i%2?r*.42:r;i?c.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s):c.moveTo(x+Math.cos(a)*s,y+Math.sin(a)*s);}c.closePath();c.fill();c.stroke();}
export function drawReferenceEffect(c,e,t){
 if(e.kind==='flood-stagger'){const pos=e.fighter?.pos||e.to;c.save();c.translate(pos.x,pos.y-10);c.globalAlpha=(1-t)*.9;c.fillStyle='#bd70e8';c.strokeStyle='#6e419c';c.lineWidth=1.5;star(c,0,0,22+t*8,.2);for(let i=0;i<9;i++){const a=i*2.399,r=15+t*28;c.fillStyle=e.muddy?'#c4a375':'#d6f9ff';c.fillRect(Math.cos(a)*r,Math.sin(a)*r*.65,2+i%2,3);}c.restore();return true;}

 if(e.kind==='reference-guard'){c.save();c.translate(e.to.x,e.to.y-10);c.rotate(Math.atan2(e.from.y-e.to.y,e.from.x-e.to.x));c.globalAlpha=(1-t)*.8;c.strokeStyle='#d5efff';c.lineWidth=3;c.beginPath();c.ellipse(0,0,17,29,0,-1.3,1.3);c.stroke();c.lineWidth=1;c.beginPath();c.ellipse(-5,0,20,34,0,-1.3,1.3);c.stroke();c.restore();return true;}

 if(e.kind==='reference-footwork'){
  c.save();c.globalAlpha=(1-t)*.28;c.fillStyle=e.color;for(let i=0;i<7;i++){const q=clamp(t-i*.08,0,1),x=e.from.x+(e.to.x-e.from.x)*q,y=e.from.y+(e.to.y-e.from.y)*q+25;c.fillRect(x+(i%2?4:-4),y,3,1);}c.restore();return true;
 }
 if(e.kind==='reference-flood')return drawLayeredFlood(c,e,t);
 if(e.kind!=='reference-ranged')return false;
 const from=e.from,to=e.miss?e.lockedTo:e.to,dx=to.x-from.x,dy=to.y-from.y,angle=Math.atan2(dy,dx),head=clamp(t*2.5,0,1),tip={x:from.x+dx*head,y:from.y+dy*head},fade=Math.min(1,t*10,(1-t)*5);c.save();c.globalAlpha=fade;c.lineCap='round';
 if(e.style==='beam'){
  for(const [width,color,alpha] of [[20,e.color,.17],[9,e.color,.85],[3,'#fffdec',1]]){c.globalAlpha=fade*alpha;c.strokeStyle=color;c.lineWidth=width;for(const offset of (e.jets?[-8,8]:[0]))line(c,{x:from.x-Math.sin(angle)*offset,y:from.y+Math.cos(angle)*offset},{x:tip.x-Math.sin(angle)*offset,y:tip.y+Math.cos(angle)*offset});}
  c.globalAlpha=fade*.8;c.strokeStyle='#fffdec';c.lineWidth=1.5;for(let i=0;i<4;i++){const q=(t*2+i*.25)%1;c.beginPath();c.ellipse(from.x+dx*q*head,from.y+dy*q*head,4,9,angle,0,TAU);c.stroke();}
  if(e.element==='ice'||e.element==='grass')for(let i=0;i<9;i++){const q=(i/9+t)%1,x=from.x+dx*q*head-Math.sin(angle)*Math.sin(i+t*12)*9,y=from.y+dy*q*head+Math.cos(angle)*Math.sin(i+t*12)*9;c.globalAlpha=fade*.8;c.fillStyle=e.element==='ice'?'#dfffff':'#c9ed83';c.save();c.translate(x,y);c.rotate(angle+i+t*4);c.fillRect(-2,-5,e.element==='ice'?3:5,9);c.restore();}
  else if(e.element==='dragon'||e.element==='psychic'){c.strokeStyle=e.element==='dragon'?'#dcd4ff':'#ffd6f6';c.lineWidth=2.2;c.beginPath();for(let i=0;i<=16;i++){const q=i/16*head,w=Math.sin(q*Math.PI*4-t*20)*(e.element==='dragon'?13:10);const px=from.x+dx*q-Math.sin(angle)*w,py=from.y+dy*q+Math.cos(angle)*w;i?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();}
  else if(e.element==='steel'||e.element==='rock'){for(let i=0;i<6;i++){const q=((i/6+t*1.2)%1)*head,px=from.x+dx*q,py=from.y+dy*q;c.fillStyle=e.element==='steel'?'#eefbff':'#e1c095';c.save();c.translate(px,py);c.rotate(angle+(e.element==='steel'?Math.PI/4:t*6+i));c.fillRect(-4,-4,8,8);c.restore();}}
  else if(e.element==='normal'||e.element==='electric'||e.element==='fire'||e.element==='bug'){for(let i=0;i<5;i++){const q=((i/5+t*1.4)%1)*head,px=from.x+dx*q,py=from.y+dy*q;c.fillStyle=e.element==='normal'?['#ff8878','#82d4ff','#ffe678'][i%3]:e.color;star(c,px,py,7,t*7+i);}}
 }else if(e.style==='stars'){
  for(let i=0;i<5;i++){const q=clamp(t*2.5-i*.105,0,1);if(q<=0)continue;const bend=Math.sin(q*Math.PI)*(i-2)*15;const x=from.x+dx*q-Math.sin(angle)*bend,y=from.y+dy*q+Math.cos(angle)*bend;c.globalAlpha=fade;c.fillStyle='#ffe16f';c.strokeStyle='#b99945';c.lineWidth=1.4;star(c,x,y,8+i%2*3,t*7+i);}
 }else if(e.style==='sound'){
  c.strokeStyle=e.color;c.lineWidth=3;for(let i=0;i<5;i++){const q=clamp(t*2-i*.15,0,1);if(q<=0)continue;c.globalAlpha=fade*(1-i*.13);c.beginPath();c.ellipse(from.x+dx*q,from.y+dy*q,8+q*10,15+q*17,angle,e.element==='dark'?-1.5:-1.15,e.element==='dark'?1.5:1.15);c.stroke();if(e.element==='bug'){c.strokeStyle='#efff96';c.lineWidth=1.5;c.strokeRect(from.x+dx*q-6,from.y+dy*q-6,12,12);c.strokeStyle=e.color;c.lineWidth=3;}}
 }else if(e.style==='pulse'){
  for(let i=3;i>=0;i--){c.globalAlpha=fade*(1-i*.2);c.fillStyle=i?'#498fd0':'#d6faff';c.beginPath();c.arc(tip.x-Math.cos(angle)*i*7,tip.y-Math.sin(angle)*i*7,Math.max(4,13-i*2),0,TAU);c.fill();}c.strokeStyle='#9cedff';c.lineWidth=2;c.beginPath();c.ellipse(tip.x,tip.y,21,10,angle+t*7,0,TAU);c.stroke();
 }
 c.restore();return true;
}
export function drawReferenceAtmosphere(c,view){
 if(!referenceDuelEnabled(view)||view.cinematic===false)return;
 const time=view.clock,gust=view.referenceGust?Math.max(0,1-(time-view.referenceGust.start)/1.1)*view.referenceGust.power:0,leafy=['autumn','forest'].includes(view.arena);
 c.save();c.beginPath();c.rect(25,245,490,590);c.clip();
 for(let i=0;i<(leafy?22:10);i++){const x=25+((i*83+time*(leafy?15:6)+gust*22)%490),y=250+((i*137+time*(leafy?12:4))%580);c.globalAlpha=leafy?.45:.14;c.fillStyle=leafy?(view.arena==='autumn'?['#c26135','#e6b857','#bd733b'][i%3]:'#b1cc78'):'#f6e7c0';c.save();c.translate(x,y);c.rotate(time*.8+i);c.fillRect(-2,-1,leafy?5:2,leafy?2:1);c.restore();}c.restore();
}
export function drawMangaImpact(c,view){
 if(!referenceDuelEnabled(view)||!view.cinematic||view.matchIntro||view.editedOutro||view.referenceIntro||view.trainerOutro)return;
 const s=view.mangaImpact;if(!s||view.presentationTime-s.start>s.duration)return;
 const bg=s.invert?'#fff8df':'#090a12',fg=s.invert?'#0c0e14':'#fff7e6',z=view._zoomNow||1,px=view._panXNow||0,py=view._panNow||0;
 const hit=s.center||duelBody(s.target),cx=270+(hit.x-270)*z+px+(view.cameraShakeX||0),cy=480+(hit.y-480)*z+py+(view.cameraShakeY||0),radius=s.target?Math.max(24,Math.min(54,Math.max(hit.w||40,hit.h||40)*z*.6)):32;
 c.save();c.beginPath();c.rect(0,0,540,960);c.clip();c.fillStyle=bg;c.fillRect(0,0,540,960);c.fillStyle=fg;c.strokeStyle=fg;
 for(let i=0;i<44;i++){const a=i*TAU/44+.027*(i%3),r=radius+(i%4)*4,spread=i%3===0?.042:.016;c.beginPath();c.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);c.lineTo(cx+Math.cos(a-spread)*1100,cy+Math.sin(a-spread)*1100);c.lineTo(cx+Math.cos(a+spread)*1100,cy+Math.sin(a+spread)*1100);c.closePath();c.fill();}
 c.translate(270+px+(view.cameraShakeX||0),480+py+(view.cameraShakeY||0));c.scale(z,z);c.translate(-270,-480);c.imageSmoothingEnabled=false;
 for(const body of s.bodies){if(!body.art)continue;const scale=body.scale||trainerVisualScale(body.p),pos=body.pos||body.p.pos;c.save();c.translate(pos.x,pos.y-(body.lift||0));if(body.lean)c.rotate(body.lean*Math.PI/180);c.drawImage(body.art.native||body.art,-96*scale,-112*scale,192*scale,224*scale);c.restore();}c.restore();
}
export function drawReferenceReadouts(c,view){
 if(!referenceDuelEnabled(view)||view.editedOutro||view.trainerOutro)return;
 view.referenceReadouts=(view.referenceReadouts||[]).filter(r=>(view.noticeTime||0)-r.start<r.duration);
 const occupied=[];const visible=[...view.referenceReadouts].sort((a,b)=>(b.priority||20)-(a.priority||20)||b.start-a.start);
 for(const r of visible){
  if(!r.p?.pos)continue;const z=view._zoomNow||1,x=clamp(270+(r.p.pos.x-270)*z+(view._panXNow||0)+(r.xOffset||0),100,440),size=r.size||16;
  let y=clamp(480+(r.p.pos.y-(r.p.aerialLift||0)-(r.p.surfLift||0)-42-480)*z+(view._panNow||0)+r.offset,168,786);
  if(occupied.filter(o=>o.p===r.p).length>=3)continue;
  for(let k=0;k<5&&occupied.some(o=>Math.abs(x-o.x)<180&&Math.abs(y-o.y)<size+4);k++)y=Math.max(168,y-size-7);
  if(occupied.some(o=>Math.abs(x-o.x)<180&&Math.abs(y-o.y)<size+4))continue;occupied.push({x,y,p:r.p});
  c.save();c.globalAlpha=Math.min(1,(r.duration-((view.noticeTime||0)-r.start))*5);c.textAlign='center';c.font='italic 800 '+size+'px "Space Grotesk",Inter,sans-serif';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#16202b';if(/CLASH/.test(r.text)){c.translate(x,y);c.rotate(-.12);c.strokeText(r.text,0,0,340);c.fillStyle=r.color;c.fillText(r.text,0,0,340);}else{c.strokeText(r.text,x,y,340);c.fillStyle=r.color;c.fillText(r.text,x,y,340);}c.restore();
 }
}
