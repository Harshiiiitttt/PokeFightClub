import {duelBody} from './duel-clearance.js?v=116';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const ADAPTIVE_MOVES={
 'shadow-ball':['shadow',34,0,13],'energy-ball':['leaves',28,0,12],'electro-ball':['electric',21,0,11],
 'aura-sphere':['aura',40,0,13],'focus-blast':['aura',32,16,17],'moonblast':['moon',-28,30,14],
 'sludge-bomb':['sludge',12,45,12],'gunk-shot':['sludge',18,62,16],'venoshock':['sludge',22,22,11],
 'water-pulse':['water',26,0,14],'dark-pulse':['dark',27,0,15],'fire-blast':['fire',18,0,17],
 'razor-leaf':['leaf-volley',35,0,9],'leaf-storm':['leaf-volley',43,0,11],'petal-blizzard':['petals',34,0,10],
 'seed-bomb':['seed',20,40,11],'swift':['stars',33,0,10]
};
const hitPoint=p=>{const b=duelBody(p);return{x:b.x,y:b.y-(p.aerialLift||0)-(p.surfLift||0)};};
export function queueAdaptiveAttack(view,a,from,to,color,travel){
 const profile=ADAPTIVE_MOVES[a.move.name];if(!view.trainerMode||!profile)return false;
 const target=a.dodge?null:a.target,b=hitPoint(a.target),goal=target?b:{x:to.x,y:to.y+b.y-a.target.pos.y};
 view.addFx('adaptive-projectile',from,goal,color,travel+230,{actor:a.actor,target,origin:{...from},goal:{...goal},profile,travel:travel/1000,miss:!!a.dodge,seed:(view.duelBeat||0)*71+a.actor.id,moveName:a.move.name,side:(view.duelBeat||0)%2?1:-1});
 return true;
}
export function updateAdaptiveAttack(view,e,dt){
 if(e.kind!=='adaptive-projectile'||!e.target?.el||e.target.ashRetreatRunning)return;
 const q=(view.clock-e.start)/e.travel;if(q>=1)return;
 const p=hitPoint(e.target),homing=['shadow','aura','leaves','electric','moon'].includes(e.profile[0]);
 if(q<.72||homing){const follow=1-Math.exp(-Math.max(0,dt)*(homing?16:10));e.goal.x+=(p.x-e.goal.x)*follow;e.goal.y+=(p.y-e.goal.y)*follow;}
}
export function adaptivePoint(e,q,lane=0){
 const [style,curve,arch]=e.profile,p=clamp(q),t=style==='electric'?p*p*(2-p):p;
 const dx=e.goal.x-e.origin.x,dy=e.goal.y-e.origin.y,d=Math.max(1,Math.hypot(dx,dy)),bend=curve*e.side+lane*17;
 const wave=Math.sin(Math.PI*t),curl=style==='shadow'?Math.sin(t*TAU)*7:style==='leaf-volley'||style==='petals'?Math.sin(t*TAU*1.5+lane)*9:0;
 return{x:e.origin.x+dx*t-dy/d*(wave*bend+curl),y:e.origin.y+dy*t+dx/d*(wave*bend+curl)-wave*arch};
}
function line(c,pts,color,w,alpha=1){c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();}
function star(c,r,color,angle=0){c.fillStyle=color;c.beginPath();for(let i=0;i<10;i++){const a=angle+i*Math.PI/5,d=i%2?r*.4:r;i?c.lineTo(Math.cos(a)*d,Math.sin(a)*d):c.moveTo(Math.cos(a)*d,Math.sin(a)*d);}c.closePath();c.fill();}
function orb(c,r,outer,inner,core){c.fillStyle=outer;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.fillStyle=inner;c.beginPath();c.arc(-r*.07,-r*.07,r*.72,0,TAU);c.fill();c.fillStyle=core;c.beginPath();c.ellipse(-r*.25,-r*.26,r*.32,r*.21,-.6,0,TAU);c.fill();}
function leaf(c,r,color,angle){c.save();c.rotate(angle);c.fillStyle=color;c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r*.7,r,0);c.quadraticCurveTo(0,r*.6,-r,0);c.fill();c.strokeStyle='#edf8c4';c.lineWidth=.8;c.beginPath();c.moveTo(-r*.65,0);c.lineTo(r*.65,0);c.stroke();c.restore();}
export function drawAdaptiveAttack(c,e,t,view){
 if(e.kind!=='adaptive-projectile')return false;if(t<0||t>=1)return true;
 const age=view.clock-e.start,q=clamp(age/e.travel),[style,,,radius]=e.profile,reduced=view.cinematic===false;
 const at=adaptivePoint(e,q),prev=adaptivePoint(e,Math.max(0,q-.025)),angle=Math.atan2(at.y-prev.y,at.x-prev.x),after=clamp((age-e.travel)/.23),fade=q<1?1:1-after;
 c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=fade;
 // Each projectile leaves a sampled curved wake, never an origin-to-target guide line.
 if(!reduced)for(let i=4;i>=0;i--){const end=Math.max(0,q-i*.055),start=Math.max(0,end-.09);if(end<=0)continue;const pts=Array.from({length:5},(_,j)=>adaptivePoint(e,start+(end-start)*j/4));line(c,pts,e.color,(5-i)*.8+1,(1-i/5)*fade*.36);}
 c.globalAlpha=fade;c.translate(at.x,at.y);
 const pulse=reduced?1:1+Math.sin(age*27)*.055,r=radius*pulse*(q<1?1:1+after*.8);
 if(style==='leaf-volley'||style==='petals'||style==='stars'){
  c.translate(-at.x,-at.y);const n=reduced?3:7;
  for(let i=0;i<n;i++){const p=adaptivePoint(e,clamp(q-i*.018),(i-(n-1)/2)*.65);c.save();c.translate(p.x,p.y);c.globalAlpha=fade*(.7+i%2*.25);if(style==='stars'){c.rotate(age*5+i);star(c,r*(i%2?.7:1),'#fff1a7');}else leaf(c,r*(i%3?.7:1),style==='petals'?'#efa7cf':i%2?'#a8dc71':'#d9efa0',angle+Math.sin(age*12+i)*.6);c.restore();}
 }else if(style==='shadow'){
  orb(c,r,'#251734','#713a9b','#ddc0f1');for(let i=0;i<3;i++){const a=age*8+i*TAU/3;c.strokeStyle=i%2?'#ad6dd2':'#392044';c.lineWidth=3;c.beginPath();c.ellipse(0,0,r*1.1,r*.5,a,0,2.4);c.stroke();}
 }else if(style==='aura'){
  orb(c,r,e.moveName==='focus-blast'?'#b45b21':'#197eaa',e.color,'#effaff');c.strokeStyle='#d5faff';c.lineWidth=1.5;for(let i=0;i<2;i++){c.beginPath();c.ellipse(0,0,r*1.2,r*.45,age*8+i*1.5,0,TAU);c.stroke();}
 }else if(style==='electric'){
  orb(c,r,'#b78014','#ffe352','#fffbc7');for(let i=0;i<4;i++){const a=age*9+i*TAU/4;line(c,[{x:Math.cos(a)*r,y:Math.sin(a)*r},{x:Math.cos(a+.3)*(r+8),y:Math.sin(a+.3)*(r+8)},{x:Math.cos(a)*(r+15),y:Math.sin(a)*(r+15)}],'#fff0a2',1.8,fade);}
 }else if(style==='leaves'||style==='seed'){
  orb(c,r,style==='seed'?'#536737':'#226443',style==='seed'?'#a6b361':'#7cdd83','#e8ffd5');for(let i=0;i<4;i++){const a=age*9+i*TAU/4;c.save();c.translate(Math.cos(a)*r*1.25,Math.sin(a)*r*.85);leaf(c,4.5,'#c1eb98',a);c.restore();}
 }else if(style==='sludge'){
  for(let i=0;i<5;i++){const a=i*2.4+age*5;c.fillStyle=i%2?'#964cb7':'#c47bdd';c.beginPath();c.arc(Math.cos(a)*r*.4,Math.sin(a)*r*.35,r*(.5+Math.sin(age*16+i)*.06),0,TAU);c.fill();}c.fillStyle='#e4b7e9';c.beginPath();c.ellipse(-r*.3,-r*.25,r*.25,r*.12,-.5,0,TAU);c.fill();
  if(!reduced)for(let i=0;i<4;i++){c.fillStyle='#a462bd';c.beginPath();c.arc(-Math.cos(angle)*(r+4+i*5),-Math.sin(angle)*(r+4+i*5)+Math.sin(age*12+i)*8,2.5,0,TAU);c.fill();}
 }else if(style==='water'){
  orb(c,r,'#327fad','#82dbed','#e8ffff');for(let i=0;i<3;i++){c.strokeStyle=i%2?'#c5f7ff':'#69cce9';c.lineWidth=1.4;c.beginPath();c.ellipse(0,0,r*(.8+i*.3),r*.7,angle+age*3+i*.6,0,TAU);c.stroke();}
 }else if(style==='moon'){
  orb(c,r,'#cb5f9f','#f5acd9','#fff2d2');c.fillStyle='#fff1be';c.beginPath();c.arc(-r*.25,-r*.1,r*.57,-1.8,1.8);c.quadraticCurveTo(r*.08,-r*.1,-r*.25+Math.cos(-1.8)*r*.57,-r*.1+Math.sin(-1.8)*r*.57);c.fill();for(let i=0;i<3;i++){c.save();c.translate(Math.cos(age*4+i*2.4)*(r+8),Math.sin(age*4+i*2.4)*(r+8));star(c,3.5,'#fff4c4');c.restore();}
 }else if(style==='dark'){
  c.rotate(angle);for(let i=0;i<4;i++){c.globalAlpha=fade*(1-i*.15);c.strokeStyle=i%2?'#ab87c3':'#281734';c.lineWidth=i%2?2:6;c.beginPath();c.ellipse(-i*9,0,r*(.6+i*.13),r*(.9+i*.15),age*2,.3,5.4);c.stroke();}
 }else if(style==='fire'){
  c.rotate(age*.6);for(let i=0;i<5;i++){const a=i*TAU/5;c.save();c.rotate(a);c.fillStyle='#ec6427';c.beginPath();c.moveTo(-r*.3,0);c.quadraticCurveTo(-r*.6,-r*.9,0,-r*1.5);c.quadraticCurveTo(r*.5,-r*.6,r*.3,0);c.fill();c.fillStyle='#ffe487';c.beginPath();c.moveTo(-r*.16,0);c.lineTo(0,-r);c.lineTo(r*.16,0);c.fill();c.restore();}orb(c,r*.55,'#f49b38','#ffe27e','#fff5cf');
 }
 c.restore();return true;
}
