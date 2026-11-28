import {visibleBounds} from './sprite-layout.js?v=116';
const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
export const SMOKE_DURATION=4000,TEASE_DURATION=3800;
export const CHALLENGERS=[
 {id:150,color:'#c796ff',shape:'narrow'}, {id:94,color:'#ff546d',shape:'slant'},
 {id:384,color:'#ffd568',shape:'slant'}, {id:445,color:'#ffd56b',shape:'narrow'},
 {id:890,color:'#ff4eaa',shape:'diamond'}, {id:25,color:'#f7eeb6',shape:'round'}
];
export function challengerFor(seed,requested='auto',fighters=[]){
 const chosen=CHALLENGERS.find(p=>String(p.id)===String(requested));if(chosen)return chosen;
 const used=new Set(fighters.map(p=>p.id)),pool=CHALLENGERS.filter(p=>!used.has(p.id));
 const choices=pool.length?pool:CHALLENGERS;return choices[(Number(seed)>>>0)%choices.length];
}
function heroArt(view,p){
 const source=p.el?.querySelector('canvas')||p.el?.querySelector('img');
 if(!source?.width||!source?.height)return null;
 const copy=document.createElement('canvas');copy.width=source.width;copy.height=source.height;
 const copyContext=copy.getContext?.('2d');if(!copyContext)return null;copyContext.drawImage(source,0,0);const b=visibleBounds(copy,{x:0,y:0,width:copy.width,height:copy.height});
 const art=document.createElement('canvas');art.width=192;art.height=220;
 const c=art.getContext('2d'),scale=Math.min(170/b.width,195/b.height);c.imageSmoothingEnabled=false;
 c.drawImage(copy,b.x,b.y,b.width,b.height,(192-b.width*scale)/2,210-b.height*scale,b.width*scale,b.height*scale);
 const silhouette=document.createElement('canvas');silhouette.width=192;silhouette.height=220;
 const sc=silhouette.getContext('2d');sc.drawImage(art,0,0);sc.globalCompositeOperation='source-in';sc.fillStyle='#03050a';sc.fillRect(0,0,192,220);
 return{art,silhouette,id:p.id,hp:p.hp};
}
export async function playSmokeReveal({view,audio,winner,wait,valid}){
 const heroes=view.fighters.filter(p=>p.team===winner&&p.hp>0&&p.el&&!p.reserve&&!p.benched).slice(0,3);
 if(!heroes.length)return true;
 const state={kind:'smoke',start:view.presentationTime,heroes:[],motion:view.cinematic!==false};
 const previousTransition=view.phaseTransition;view.editedOutro=state;view.phaseTransition=true;view.ending=true;
 view.moveLabels?.clear();view.trainerAttack=null;view.label=null;view.focus?.(null,null);
 for(const p of view.fighters){p.motion=null;p.charge=false;p.action=null;}
 for(const p of heroes){p.direction=0;p.presentationFacing='front';p.animKey=null;p.gbaAnimKey=null;if(!p.mega&&!p.transformed){const image=p.el.querySelector('img');if(image)view.sprite?.(image,p.id,true,false);}}
 audio.background(false);audio.synth?.('thud',.6);
 try{
  await wait(200);if(!valid())return false;
  state.heroes=heroes.map(p=>heroArt(view,p)).filter(Boolean);
  await wait(1100);if(!valid())return false;audio.hush?.();
  await wait(1100);if(!valid())return false;audio.synth?.('whoosh',.3);audio.synth?.('sparkle',.25);
  await wait(1600);return valid();
 }finally{if(view.editedOutro===state){view.editedOutro=null;view.phaseTransition=previousTransition;}}
}
export async function playChallengerTease({view,audio,challenger,wait,valid}){
 const state={kind:'tease',start:view.presentationTime,challenger,motion:view.cinematic!==false};
 const previousTransition=view.phaseTransition;view.editedOutro=state;view.phaseTransition=true;
 audio.hush?.();
 try{
  await wait(650);if(!valid())return false;audio.cry?.(challenger.id,true);
  await wait(TEASE_DURATION-650);return valid();
 }finally{if(view.editedOutro===state){view.editedOutro=null;view.phaseTransition=previousTransition;}}
}
function eye(c,x,y,side,shape){
 c.beginPath();if(shape==='round')c.ellipse(x,y,7,10,0,0,Math.PI*2);
 else if(shape==='diamond'){c.moveTo(x-16,y);c.lineTo(x,y-7);c.lineTo(x+16,y);c.lineTo(x,y+7);c.closePath();}
 else{c.moveTo(x-19,y-(shape==='slant'?side*5:1));c.lineTo(x+18,y+(shape==='slant'?side*5:1));c.lineTo(x+8,y+7);c.lineTo(x-10,y+6);c.closePath();}c.fill();
}
export function drawEditedOutro(c,view){
 const s=view.editedOutro;if(!s)return false;
 const age=Math.max(0,(view.presentationTime||0)-s.start);c.save();c.textAlign='center';
 if(s.kind==='tease'){
  c.fillStyle='#000';c.fillRect(0,0,540,960);
  const a=smooth((age-.65)/.55)*(1-smooth((age-2.8)/.6));
  c.globalAlpha=a;c.fillStyle=s.challenger.color;c.shadowColor=s.challenger.color;c.shadowBlur=s.motion?18:0;
  eye(c,232,425,-1,s.challenger.shape);eye(c,308,425,1,s.challenger.shape);c.shadowBlur=0;
  c.fillStyle='#e9e5e0';c.font='600 18px "Space Grotesk",Inter,sans-serif';c.fillText('NEXT IN THE ARENA…',270,561,460);
  c.fillStyle='#7c7f89';c.font='500 9px Inter,sans-serif';c.fillText('POKEFIGHTCLUB',270,590);
 }else{
  const clear=smooth((age-2.35)/1.2),end=1-smooth((age-3.5)/.5);
  c.globalAlpha=end;c.fillStyle=`rgba(9,13,21,${.76-clear*.48})`;c.fillRect(0,0,540,960);
  // A light source behind the silhouette establishes shape before revealing color.
  const glow=c.createRadialGradient(270,510,5,270,510,320);glow.addColorStop(0,`rgba(174,188,200,${.12+clear*.14})`);glow.addColorStop(1,'rgba(8,12,20,0)');c.fillStyle=glow;c.fillRect(0,160,540,690);
  const emerge=smooth((age-.8)/1),count=s.heroes.length;
  s.heroes.forEach((hero,i)=>{
   const scale=count>1?.73:1,x=270+(i-(count-1)/2)*(count>2?145:190),y=535+(count===3&&i===1?25:0);
   c.save();c.globalAlpha=end*emerge;c.imageSmoothingEnabled=false;
   c.drawImage(hero.silhouette,x-96*scale,y-180*scale,192*scale,220*scale);
   c.globalAlpha=end*emerge*clear;c.drawImage(hero.art,x-96*scale,y-180*scale,192*scale,220*scale);c.restore();
  });
  // Deterministic layered billows. Reduced motion keeps the composition still.
  for(let layer=0;layer<3;layer++)for(let i=0;i<9;i++){
   const motion=s.motion?age:1,drift=motion*(layer%2?26:-20),x=((i*89+layer*37+drift)%760+760)%760-110;
   const y=470+layer*78+Math.sin(i*2.1+motion*.55)*30-(s.motion?clear*90:0),r=95+((i*17+layer*29)%55);
   const puff=c.createRadialGradient(x,y,0,x,y,r);puff.addColorStop(0,`rgba(106,116,132,${(1-clear)*(.26+layer*.04)})`);puff.addColorStop(1,'rgba(28,36,48,0)');c.fillStyle=puff;c.fillRect(x-r,y-r,r*2,r*2);
  }
  if(age<.16&&s.motion){c.globalAlpha=end*(1-age/.16)*.55;c.fillStyle='#fff2dc';c.fillRect(0,0,540,960);}

 }
 c.restore();return true;
}
