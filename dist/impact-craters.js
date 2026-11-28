import {surfaceBoundsFor} from './arena-layout.js?v=116';
import {arenaSurface} from './arena-materials.js?v=116';
import {trainerVisualExtent} from './trainer-scale.js?v=116';
import {arenaCatalog} from './arena-catalog.js?v=116';
export function craterMaterialFor(arena){return arenaCatalog[arena]?.material||({champion:'stone','aurora-dome':'stone','storm-dome':'stone','ember-colosseum':'sand',silver:'ice',frost:'ice',rooftop:'asphalt',temple:'sand',stadium:'sand',harbor:'sand',coast:'sand',moonlit:'stone',spear:'stone',temporal:'stone',eclipse:'stone',crystal:'stone',volcano:'stone'})[arena]||'earth';}

const rand=(seed,i)=>{const n=Math.sin(seed*1.31+i*17.73)*43758.5453;return n-Math.floor(n);};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function resetCraters(view){view.craterMarks=[];view.groundScratches=[];view.craterLayer=null;view.craterDirty=true;view.craterAssetKey='';}
export function stampImpactCrater(view,point,strength=1,fighter){
 if(arenaSurface(view.arena,point.x,point.y+20)==='water')return;
 if(!view.bg||fighter?.idleFlight||((fighter?.aerialLift||0)+(fighter?.surfLift||0)>18))return;
 view.craterMarks??=[];const area=surfaceBoundsFor(view),open=view.trainerMode&&area.top<188;
 const x=clamp(point.x,24,516),y=clamp(point.y+20,view.trainerMode?(open?area.top+14:202):24,view.trainerMode?(open?area.bottom-14:844):936),power=clamp(Number(strength)||0,0,1),seed=(view.duelBeat||0)*71+Math.round(x)*3+Math.round(y),width=clamp((43+(fighter?trainerVisualExtent(fighter)*.3:14)+power*22)*(.74+rand(seed,5)*.58),44,110),height=width*(.49+rand(seed,2)*.19);
 let soil=[93,85,64];try{const pixel=view.bg.getImageData(Math.round(x),Math.round(y),1,1).data;if(pixel[3])soil=[...pixel].slice(0,3);}catch{}
 const old=view.craterMarks.find(m=>Math.hypot(m.x-x,m.y-y)<9);
 if(old){if(width<=old.width)return;Object.assign(old,{width,height,power});old.stamp=null;view.craterDirty=true;return old;}
 const mark={x,y,width,height,rx:width/2,ry:height/2,seed,soil,power,material:craterMaterialFor(view.arena),surface:arenaSurface(view.arena,x,y),variant:seed%3,born:view.clock||0};view.craterMarks.push(mark);view.craterDirty=true;return mark;
}
export function stampGroundScratch(view,from,to,kind='scuff',strength=.5,fighter){
 if(arenaSurface(view.arena,to.x,to.y+20)==='water')return;
 if(!view.trainerMode||!view.bg||fighter?.idleFlight||(fighter?.aerialLift||0)+(fighter?.surfLift||0)>18)return;
 const seed=(view.duelBeat||0)*131+Math.round(to.x*7+to.y*11),angle=Math.atan2(to.y-from.y,to.x-from.x)+(rand(seed,2)-.5)*.22,length=kind==='skid'?clamp(Math.hypot(to.x-from.x,to.y-from.y),8,42):12+rand(seed,3)*23,power=clamp(strength,0,1),x=to.x,y=to.y+20;let soil=[100,95,75];try{soil=[...view.bg.getImageData(Math.round(x),Math.round(y),1,1).data].slice(0,3);}catch{}
 view.groundScratches??=[];view.groundScratches.push({x,y,seed,angle,length,power,soil,kind,surface:arenaSurface(view.arena,x,y)});view.craterDirty=true;
}
function drawGroundScratch(c,m){
 c.save();c.translate(m.x,m.y);c.rotate(m.angle);c.lineCap='round';const count=m.kind==='slash'?3:2+Math.floor(rand(m.seed,8)*2);
 for(let i=0;i<count;i++){const len=m.length*(.55+rand(m.seed,i+10)*.45),x=-len*.65+(rand(m.seed,i+20)-.5)*5,y=(i-(count-1)/2)*(2+rand(m.seed,i+30)*1.7),points=[];for(let j=0;j<5;j++)points.push({x:x+len*j/4,y:y+(rand(m.seed,i*7+j+40)-.5)*1.7});
  for(let j=1;j<5;j++){const soil=m.surface==='wet'?[70,57,39]:m.surface==='snow'?[131,156,169]:m.soil;c.strokeStyle='rgb('+soil.map(v=>Math.round(v*.33)).join(',')+')';c.globalAlpha=(.42+m.power*.14)*(1-j*.12);c.lineWidth=((m.surface==='wet'?2.3:1.2)+rand(m.seed,i+80)*.6)*(1-j*.14);c.beginPath();c.moveTo(points[j-1].x,points[j-1].y);c.lineTo(points[j].x,points[j].y);c.stroke();if(j<4&&rand(m.seed,i*9+j+90)>.35){c.strokeStyle='rgb('+m.soil.map(v=>Math.min(255,Math.round(v*1.2))).join(',')+')';c.globalAlpha=.23;c.lineWidth=.6;c.beginPath();c.moveTo(points[j-1].x,points[j-1].y+1);c.lineTo(points[j].x,points[j].y+1);c.stroke();}}
 }
 c.restore();
}
function craterStamp(view,m){
 const noise=view?.images?.['terrain-noise'],canvas=document.createElement('canvas');canvas.width=64;canvas.height=48;const c=canvas.getContext?.('2d'),sample=document.createElement('canvas');sample.width=64;sample.height=48;const sc=sample.getContext?.('2d');if(!c||!sc)return null;if(noise?.width)sc.drawImage(noise,0,0,64,48);const grain=sc.getImageData(0,0,64,48).data,pixels=c.createImageData(64,48);
 const hard=['stone','asphalt','ice'].includes(m.material),hole=(!hard||m.power>.84),rx=hole?(hard?8:13)+rand(m.seed,12)*5:5,ry=hole?6+rand(m.seed,13)*3:3;
 // An uneven depression with a shaded inner wall and discontinuous exposed lip.
 // Pixel grain follows the local ground; no smooth bowl, outline ring, or detached rubble.
 for(let y=9;y<39;y++)for(let x=10;x<55;x++){
  const dx=(x-32)/rx,dy=(y-24)/ry,a=Math.atan2(dy,dx),edge=1+Math.sin(a*5+m.seed)*.13+Math.sin(a*9+m.seed*.7)*.08,d=Math.hypot(dx,dy),i=(y*64+x)*4,g=noise?.width?grain[i]/255:rand(m.seed,x+y*64),jitter=rand(m.seed,x+y*64),inside=d<edge;
  if(!inside&&!(d<edge+.18&&jitter>.52))continue;
  const lip=!inside,wall=inside&&y<22&&d>.53,shade=lip?(y>24?1.23:.62):wall?.28:.43+g*.28;
  for(let k=0;k<3;k++)pixels.data[i+k]=clamp(Math.round((m.surface==='grass'||m.surface==='wet'?([75,58,35][k]*.72+m.soil[k]*.28):m.surface==='snow'?[151,175,187][k]:m.soil[k])*(m.surface==='snow'&&lip?1.28:shade)),0,255);
  pixels.data[i+3]=lip?75+jitter*40:wall?205:145+g*35;
 }
 c.putImageData(pixels,0,0);
 // Small displaced material follows the hole's irregular lip.
 for(let i=0;i<6;i++){const x=17+rand(m.seed,i+201)*29,y=27+rand(m.seed,i+211)*5;c.globalAlpha=.25+rand(m.seed,i+221)*.2;c.fillStyle=m.surface==='grass'?'#788958':m.surface==='snow'?'#e1eef2':m.surface==='wet'?'#5b4b35':m.surface==='stone'?'#9a9990':'#a58a64';if(m.surface==='grass'){c.fillRect(x,y-2,1,4);c.fillRect(x+2,y-1,1,3);}else c.fillRect(x,y,m.surface==='snow'?3:1.8,m.surface==='snow'?1.5:1);}
 c.globalAlpha=1;
 // Few asymmetric stress fractures, with crooked tapered branches, rather than radial spokes.
 const tone=(scale)=>'rgb('+m.soil.map(v=>Math.round(v*scale)).join(',')+')',count=hard?3:2;
 for(let b=0;b<count;b++){
  const sign=b%2?-1:1,points=[],baseX=32+sign*(rx*.6),baseY=24+(rand(m.seed,b+40)-.5)*ry,angle=(sign<0?Math.PI:0)+(rand(m.seed,b+43)-.5)*1.6;
  let x=baseX,y=baseY;points.push({x,y});for(let j=0;j<4;j++){const len=2+rand(m.seed,b*9+j+50)*3,turn=angle+(rand(m.seed,b*12+j+70)-.5)*1.3;x=clamp(x+Math.cos(turn)*len,3,61);y=clamp(y+Math.sin(turn)*len*.65,4,44);points.push({x,y});}
  for(let j=1;j<points.length;j++){c.globalAlpha=.65-j*.08;c.strokeStyle=tone(.33);c.lineWidth=1.35-j*.22;c.beginPath();c.moveTo(points[j-1].x,points[j-1].y);c.lineTo(points[j].x,points[j].y);c.stroke();if(j===2){c.globalAlpha=.28;c.lineWidth=.55;c.beginPath();c.moveTo(points[j].x,points[j].y);c.lineTo(points[j].x+sign*2.5,points[j].y-2-rand(m.seed,b+90)*3);c.stroke();}}
 }
 c.globalAlpha=1;return canvas;
}
export function drawPersistentCraters(c,view){
 const marks=view.craterMarks||[],scratches=view.groundScratches||[];if(!marks.length&&!scratches.length)return;
 const key=['crater-basin','crater-rubble','terrain-noise','terrain-rocks'].map(k=>view.images?.[k]?.width||0).join('-');
 if(!view.craterLayer){view.craterLayer=document.createElement('canvas');view.craterLayer.width=540;view.craterLayer.height=960;view.craterDirty=true;}
 if(key!==view.craterAssetKey){view.craterDirty=true;view.craterAssetKey=key;for(const m of marks)m.stamp=null;}
 if(view.craterDirty){const layer=view.craterLayer.getContext?.('2d');if(!layer){view.craterDirty=false;return;}layer.clearRect(0,0,540,960);layer.save();layer.beginPath();const box=view.trainerMode?surfaceBoundsFor(view):{left:0,right:540,top:0,bottom:960};layer.rect(box.left,box.top,box.right-box.left,box.bottom-box.top);layer.clip();for(const m of scratches)drawGroundScratch(layer,m);for(const m of marks){m.stamp??=craterStamp(view,m);if(m.stamp)layer.drawImage(m.stamp.native||m.stamp,m.x-m.width/2,m.y-m.height/2,m.width,m.height);}layer.restore();view.craterDirty=false;}
 c.drawImage(view.craterLayer.native||view.craterLayer,0,0);
}
export function drawImpactCrater(c,e,t,view){
 if(e.kind!=='impact-crater')return false;if(t<0||t>=1)return true;const old=e.crater,m={...old,width:old.width||old.rx*2,height:old.height||old.ry*2};m.stamp=craterStamp(view,m);c.drawImage(m.stamp.native||m.stamp,m.x-m.width/2,m.y-m.height/2,m.width,m.height);return true;
}
export function applySupportedRecoil(view,a,actualDamage,audio,log){
 const fraction={'volt-tackle':1/3,'flare-blitz':1/3,'brave-bird':1/3,'double-edge':1/3,'wild-charge':1/4,'wood-hammer':1/3,'take-down':1/4,'head-smash':1/2,'struggle':.25}[a.move.name];
 if(!fraction||a.dodge||a.mult<=0||actualDamage<=0||a.actor.hp<=0)return 0;
 const p=a.actor,damage=Math.min(p.hp,Math.max(1,Math.floor((a.move.name==='struggle'?p.max:actualDamage)*fraction)));p.hp-=damage;p.hitUntil=view.clock+.28;view.updateHP(p);view.damage(p,'HURT BY RECOIL −'+damage,true);view.addFx('impact',p.pos,p.pos,'#ffad79',200);audio.sfx('normal','impact',.35);log?.(p.name+' is hurt by recoil! '+damage+' damage.');
 if(p.hp<=0){p.faintAt=view.clock+.3;view.onReplayImpact?.();audio.sfx('normal','collapse');log?.(p.name+' fainted from recoil!','ko');}return damage;
}
