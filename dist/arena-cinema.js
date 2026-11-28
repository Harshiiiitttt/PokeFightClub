import {isStadiumArena} from './stadium-venues.js?v=116';
import {surfaceBoundsFor} from './arena-layout.js?v=116';
import {ARENA_IDENTITIES} from './arena-identities.js?v=116';
import {arenaSurface} from './arena-materials.js?v=116';
import {drawGameProp} from './game-environment.js?v=116';
import {duelBody} from './duel-clearance.js?v=116';
const mod=(n,d)=>(n%d+d)%d,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const foliage=new Set(['forest','rainforest','sakura','autumn','bamboo','hollow','storm','kalos-river']);
export function drawArenaDepth(c,view,front=false){if(front&&isStadiumArena(view.arena))return;
 if(!view.trainerMode)return;const t=view.cinematic?view.clock:0,surface=arenaSurface(view.arena),kit=view.images?.['game-kit'];c.save();
 if(!front&&!isStadiumArena(view.arena)){const m=view.worldMargin||0,g=c.createRadialGradient(270,520,150,270,520,850);g.addColorStop(0,'#070e1900');g.addColorStop(1,'#070e1933');c.fillStyle=g;c.fillRect(-m,-m,540+2*m,960+2*m);c.restore();return;}
 if(!front){const bounds=surfaceBoundsFor(view);c.fillStyle='#070e19';c.globalAlpha=.16;c.fillRect(0,0,540,bounds.top);c.fillRect(0,bounds.bottom,540,960-bounds.bottom);c.globalAlpha=.1;c.fillRect(0,184,24,684);c.fillRect(516,184,24,684);c.restore();return;}
 const px=clamp(-(view._panXNow||0)*.1,-7,7),py=clamp(-(view._panNow||0)*.075,-7,7);c.beginPath();c.rect(0,200,540,640);c.clip();c.imageSmoothingEnabled=false;
 const prop=ARENA_IDENTITIES[view.arena]?.prop||(foliage.has(view.arena)?(view.arena==='autumn'?'autumn':view.arena==='sakura'?'pink':'tree'):surface==='snow'?'iceRock':['volcano','cinder'].includes(view.arena)?'basalt':'rock');
 for(const [x,y,size] of (view.arena==='kalos-river'?[[2,305,1.35],[538,820,1.45]]:[[8,350,1.9],[532,688,2.1],[15,780,1.6]])){c.globalAlpha=.84;drawGameProp(c,kit,prop,x+px,y+py,size);}
 c.globalAlpha=1;
 const snow=surface==='snow',rain=surface==='wet'&&['storm','rainforest'].includes(view.arena),ash=['volcano','cinder'].includes(view.arena),leaf=foliage.has(view.arena);
 if(view.cinematic&&(snow||ash||leaf))for(let i=0;i<6;i++){const x=mod(i*113+t*(snow?13:ash?7:16),580)-20,y=205+mod(i*139+t*(ash?-9:snow?19:15),625);c.globalAlpha=snow?.45:ash?.24:.42;c.fillStyle=snow?'#dbeaf0':ash?'#a6a0a1':view.arena==='autumn'?'#b57942':view.arena==='sakura'?'#d8a4b7':'#80a46c';c.save();c.translate(x,y);c.rotate(t*.5+i);c.fillRect(-2,-1,snow?2.5:5,snow?2.5:2);c.restore();}
 if(view.cinematic&&rain)for(let i=0;i<7;i++){const q=mod(t*1.2+i*.19,1),x=60+(i*79)%420,y=320+(i*127)%450;c.globalAlpha=(1-q)*.24;c.strokeStyle='#a8c4c7';c.lineWidth=.8;c.beginPath();c.moveTo(x-2-q*5,y);c.lineTo(x-1-q*2,y-1);c.moveTo(x+1+q*2,y-1);c.lineTo(x+2+q*5,y);c.stroke();}
 if(view.cinematic&&view.arena==='moonlit')for(const [x,y] of [[10,400],[390,670]]){const dx=Math.sin(t*.22+y)*15,g=c.createLinearGradient(x,0,x+140,0);g.addColorStop(0,'#b4cfdd00');g.addColorStop(.5,'#b4cfdd12');g.addColorStop(1,'#b4cfdd00');c.fillStyle=g;c.fillRect(x+dx,y,140,28);}
 c.restore();
}
export function drawArenaReactions(c,view){
 if(!view.trainerMode)return;const surface=arenaSurface(view.arena),kit=view.images?.['game-kit'],t=view.cinematic?view.clock:0;const box=surfaceBoundsFor(view);c.save();c.beginPath();c.rect(box.left,box.top,box.right-box.left,box.bottom-box.top);c.clip();
 if(surface==='grass')for(let i=0;i<8;i++){const x=i%2?478:62,y=340+Math.floor(i/2)*133;let bend=Math.sin(t*1.1+i)*1.5;for(const e of view.arenaReactions||[]){const age=view.clock-e.start,d=Math.hypot(x-e.x,y-e.y);if(age<1.1&&d<190)bend+=(x-e.x)/Math.max(1,d)*Math.sin(age*Math.PI)*e.power*11;}c.save();c.translate(x,y);c.transform(1,0,bend*.035,1,0,0);c.globalAlpha=.65;drawGameProp(c,kit,'grass',0,0,.8);c.restore();}
 for(const e of view.arenaReactions||[]){const age=view.clock-e.start;if(age<0||age>1.25)continue;const fade=1-age/1.25;for(let i=0;i<6;i++){const a=i*2.399+e.x*.01,d=8+age*(18+i*4)*e.power,x=e.x+Math.cos(a)*d,y=e.y+Math.sin(a)*d*.45-Math.sin(age/1.25*Math.PI)*6;c.globalAlpha=fade*(surface==='wet'?.28:.42);c.fillStyle=surface==='grass'?(i%2?'#7f9a58':'#b3a16e'):surface==='snow'?'#d6e6ed':surface==='wet'?'#698b91':'#8a8580';c.save();c.translate(x,y);c.rotate(a+age);c.fillRect(-1,-1,surface==='grass'?4:2.5,surface==='grass'?1.5:2);c.restore();}
  if(surface==='wet'){c.globalAlpha=fade*.23;c.strokeStyle='#9ebdc2';c.lineWidth=.8;for(const side of [-1,1]){c.beginPath();c.ellipse(e.x,e.y,9+age*24,3+age*8,0,side<0?Math.PI:0,side<0?Math.PI*1.7:Math.PI*.7);c.stroke();}}
 }
 c.restore();
}
export function drawAttackLighting(c,view){
 if(!view.trainerMode||!view.cinematic||view.matchIntro||view.ending)return;const attack=view.trainerAttack;if(!attack||view.clock>attack.until)return;const type=attack.type||attack.move?.type||attack.actor?.movePose?.type;
 let element=type;const live=view.effects.filter(e=>view.clock>=e.start&&view.clock<e.start+e.duration);if(!element){const beam=live.find(e=>e.kind==='cinematic-beam');element=beam?.profile.type;}
 const color={fire:[255,153,64],electric:[241,226,135],ice:[130,200,231]}[element];if(!color)return;
 const impact=attack.impactAt!=null&&view.clock-attack.impactAt<.2,charge=attack.actor?.charge,strength=impact?.14:charge?.055:.085;c.save();c.globalCompositeOperation='screen';
 for(const [p,mult] of [[attack.actor,charge?1:.6],[attack.target,charge?.3:1]]){if(!p?.el)continue;const b=duelBody(p),g=c.createRadialGradient(b.x,b.y,4,b.x,b.y,125);g.addColorStop(0,'rgba('+color.join(',')+','+strength*mult+')');g.addColorStop(1,'rgba('+color.join(',')+',0)');c.fillStyle=g;c.fillRect(b.x-125,b.y-125,250,250);}
 if(element==='electric'&&(impact||live.some(e=>['anime-electric','dynamic-thunder-crawl','bolt'].includes(e.kind)&&view.clock-e.start<.16))){c.globalAlpha=.035;c.fillStyle='#f4ecc1';c.fillRect(0,184,540,684);}c.restore();
}
