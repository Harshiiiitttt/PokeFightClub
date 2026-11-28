import {isStadiumArena,drawSteppedCrowd,drawStadiumLive,drawStadiumTrainerBoxes} from './stadium-venues.js?v=116';
import {crowdPose} from './crowd-motion.js?v=116';
import {isNaturalArena,drawArenaSignature} from './arena-identities.js?v=116';
import {isWildLocation} from './wild-locations.js?v=116';
import {drawLivingArenaAmbient} from './living-arenas.js?v=116';
import {drawArenaMargins} from './arena-detailing.js?v=116';
import {stadiumPulse} from './trainer-arena-life.js?v=116';
import {trainerFor,trainerPortrait} from './trainer-rosters.js?v=116';
import {visibleBounds} from './sprite-layout.js?v=116';
import {drawArenaAtmosphere} from './arena-atmosphere.js?v=116';
import {trainerStancesFor} from './arena-layout.js?v=116';
import {drawChannelBoards} from './channel-boards.js?v=116';
import {drawArenaBarricades} from './arena-barricades.js?v=116';
import {drawBattlegroundsCrowd,drawBattlegroundsLiveLEDs,drawSleepingFurretCompanion} from './battlegrounds-arena.js?v=116';
function drawRecallBall(c,x,y,t,color){
 c.save();c.translate(x,y);
 const gleam=.55+.45*Math.sin(t*10);
 c.globalAlpha=.28*gleam;c.fillStyle=color;c.beginPath();c.arc(0,0,9.5,0,Math.PI*2);c.fill();
 c.globalAlpha=1;c.rotate(Math.sin(t*6.5)*.45);
 c.fillStyle='#f7f3e8';c.beginPath();c.arc(0,0,5.5,0,Math.PI*2);c.fill();
 c.fillStyle='#e84a45';c.beginPath();c.arc(0,0,5.5,Math.PI,Math.PI*2);c.fill();
 c.strokeStyle='#141c28';c.lineWidth=1.3;c.beginPath();c.arc(0,0,5.5,0,Math.PI*2);c.moveTo(-5.5,0);c.lineTo(5.5,0);c.stroke();
 c.fillStyle='#f7f3e8';c.beginPath();c.arc(0,0,1.9,0,Math.PI*2);c.fill();c.stroke();
 if(gleam>.78){c.strokeStyle='#ffffff';c.lineWidth=1.2;const gx=4,gy=-5;c.beginPath();c.moveTo(gx-2.5,gy);c.lineTo(gx+2.5,gy);c.moveTo(gx,gy-2.5);c.lineTo(gx,gy+2.5);c.stroke();}
 c.restore();
}
function drawRecallEffects(c,view){
 const state=view.trainerRecall;if(!state||state.noRecall)return;
 const box=trainerStancesFor(view)[state.team],y=box.y-8,t=(view.noticeTime??view.presentationTime)-state.start,isSwitch=state.kind==='switch';
 if(view.cinematic&&state.from){
  const hx=box.hand.x,hy=box.hand.y,fx=state.from.x,fy=state.from.y;
  if(isSwitch&&t<.42){
   const q=t/.42,alpha=Math.sin(q*Math.PI);
   c.save();
   if(t<.26){const bq=t/.26;c.globalAlpha=(1-bq)*.72;c.fillStyle='#ffc5d0';for(let i=-1;i<=1;i++){c.fillRect(fx-26-bq*14,fy+i*9-1.5,52+bq*28,3);}}
   c.globalAlpha=alpha*.88;c.strokeStyle='#ff4d6d';c.lineWidth=7*(1-q*.45);c.lineCap='round';c.beginPath();c.moveTo(hx,hy);c.lineTo(fx,fy);c.stroke();
   c.strokeStyle='#fff0f2';c.lineWidth=2.6*(1-q*.45);c.beginPath();c.moveTo(hx,hy);c.lineTo(fx,fy);c.stroke();
   c.fillStyle='#ffb5c5';c.beginPath();c.arc(fx+(hx-fx)*q,fy+(hy-fy)*q,5.5*(1-q*.35),0,Math.PI*2);c.fill();
   c.restore();
  }else if(!isSwitch&&t<.92){
   c.save();
   if(t<.12){
    const dq=t/.12;c.globalAlpha=.42*(1-dq*.4);c.fillStyle='#190710';c.beginPath();c.ellipse(fx,fy+12,24-dq*6,9-dq*2,0,0,Math.PI*2);c.fill();
    c.strokeStyle='#ff4d6d';c.lineWidth=2;c.beginPath();c.arc(fx,fy,18*(1-dq*.5),0,Math.PI*2);c.stroke();
   }else{
    const q=(t-.12)/.8,alpha=Math.sin(q*Math.PI);
    c.globalAlpha=alpha*.45;c.fillStyle='#ff335a';c.beginPath();c.ellipse(fx,fy+10,22*(1-q*.6),8*(1-q*.6),0,0,Math.PI*2);c.fill();
    c.strokeStyle='#ff6b86';c.lineWidth=2;c.beginPath();c.arc(fx,fy,Math.max(4,24*(1-q*.75)),0,Math.PI*2);c.stroke();
    c.globalAlpha=alpha*.82;c.strokeStyle='#ff4d6d';c.lineWidth=9*(1-q*.5);c.lineCap='round';c.beginPath();c.moveTo(hx,hy);c.lineTo(fx,fy);c.stroke();
    c.strokeStyle='#ffe4ea';c.lineWidth=3.2*(1-q*.5);c.beginPath();c.moveTo(hx,hy);c.lineTo(fx,fy);c.stroke();
    c.fillStyle='#ff94a1';c.beginPath();c.arc(fx+(hx-fx)*q,fy+(hy-fy)*q,6.5*(1-q*.4),0,Math.PI*2);c.fill();
    if(q>.82){const rq=(q-.82)/.18;c.globalAlpha=(1-rq)*.85;c.strokeStyle='#ffe4ea';c.lineWidth=2;c.beginPath();c.arc(hx,hy,4+rq*11,0,Math.PI*2);c.stroke();}
   }
   c.restore();
  }
 }
 drawRecallBall(c,box.hand.x+(state.team?-12:12),box.hand.y-4,t,isSwitch?'#ff8ea9':state.team?'#9acbe9':'#f49f96');
 for(let i=0;i<3;i++){c.globalAlpha=t*2.5>i?1:.25;c.fillStyle=isSwitch?'#8ff2ff':state.team?'#bad7f1':'#efb0a3';c.beginPath();c.arc(260+i*10,y,2.5,0,Math.PI*2);c.fill();}
 c.globalAlpha=1;
}
export const TRAINER_SPRITE_SCALE=1.95;
export const NPC_NAMES=['red_normal','blue','boy','lass','cooltrainer_m','cooltrainer_f','gentleman','sitting_boy','cameraman','gym_guy','old_man_1','woman_1','woman_2','beauty','black_belt','hiker','scientist','rocker','sailor','picnicker','camper','lorelei','bruno','agatha','ash','ash-johto','ash-hoenn','ash-sinnoh','ash-unova','ash-kalos','ash-alola','ash-capbackward','misty-gen3','brock-gen3','lance','steven-gen6','cynthia','iris-gen5bw2','diantha','alain','kukui','leon','jaiden','alpharad','pchal','wolfey','theodd1sout','ludwig','smallant','flygonhg','ethan','silver','brendan-gen3','may-gen3','dawn','n','hilbert','hilda','giovanni-gen3','wallace-gen3','guzma','marnie','nemona-s','raihan','lusamine','ghetsis'];
function npc(c,image,x,feet,frame=0,scale=1,mirror=false,tilt=0){if(!image)return;c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(feet));c.rotate(tilt);if(mirror)c.scale(-1,1);c.drawImage(image,Math.min(frame,Math.floor(image.width/16)-1)*16,0,16,32,-8*scale,-32*scale,16*scale,32*scale);c.restore();}
export function drawOverworldArena(c,view){
 if(!view.trainerMode)return;c.save();const time=view.cinematic?view.clock:0,pulse=stadiumPulse(view),names=NPC_NAMES.slice(2,8);
 const isBg=view.arena==='battlegrounds';
 const wild=isNaturalArena(view.arena);
 if(isStadiumArena(view.arena)){
  if(isBg)drawBattlegroundsLiveLEDs(c,view);
  drawStadiumLive(c,view);drawSteppedCrowd(c,view);
 }else if(!wild){
 c.save();c.beginPath();c.rect(0,125,540,59);c.clip();
 for(let row=0;row<2;row++)for(let i=0;i<25;i++){const pose=crowdPose(view,i+row*25,0,pulse),x=12+i*21.5,y=152+row*26,image=view.images['npc-'+names[pose.type%names.length]];
  if(![4,12,20].includes(i))npc(c,image,x+pose.sway,y-pose.hop,pose.frame,.96,false,pose.tilt);}
 if(view.cinematic){const flashes=view.trainerOutro||pulse>.35?10:6;for(let i=0;i<flashes;i++){const q=Math.max(0,Math.sin(time*(view.trainerOutro?2.4:1.6)+i*2.1))**24;c.globalAlpha=q*.65;c.fillStyle='#eef8ff';c.fillRect(28+i*51,134+(i*7)%36,3,3);}c.globalAlpha=1;}
 c.restore();
 for(let i=0;i<20;i++){const p=crowdPose(view,i,1,pulse);npc(c,view.images['npc-'+names[p.type%names.length]],22+i*26+p.sway,954-p.hop,p.frame,1.02,false,p.tilt);}
 // Audience falls into shadow while the trainers remain on the arena surface.
 c.fillStyle='#050b18';c.globalAlpha=.48;c.fillRect(0,125,540,59);c.fillRect(0,916,540,44);c.globalAlpha=1;
 c.fillStyle='#1d303a';c.fillRect(0,178,540,12);
 drawArenaBarricades(c,view);
 drawChannelBoards(c,view);drawArenaAtmosphere(c,view);drawArenaMargins(c,view);}
 drawLivingArenaAmbient(c,view);drawArenaSignature(c,view);
 drawStadiumTrainerBoxes(c,view,trainerStancesFor(view));
 for(const [team,box] of (view.pokemonOnly?[]:trainerStancesFor(view)).entries()){const person=trainerFor(view,team);if(!isBg&&(person?.id==='jaiden'||person?.companion==='furret'))drawSleepingFurretCompanion(c,view,box,team);c.save();c.globalAlpha=.22;c.fillStyle='#101b20';c.beginPath();c.ellipse(box.feet.x,box.feet.y,17,5,0,0,Math.PI*2);c.fill();c.restore();const art=trainerPortrait(view,team),sheet=person.npc&&view.images['npc-'+person.npc],recallAge=view.trainerRecall?.team===team?(view.noticeTime??view.presentationTime)-view.trainerRecall.start:99,acting=view.cinematic&&(view.trainerRecall?.team===team||view.effects?.some(e=>e.kind==='trainer-sendout'&&Math.abs((e.from?.y??0)-box.hand.y)<12)||(view.trainerAttack?.actor?.team===team&&!view.trainerAttack.result));const outro=view.trainerOutro,cheer=view.cinematic&&outro&&outro.winner===team&&view.presentationTime-outro.start>2.6,atk=view.trainerAttack,hitAge=atk?.impactAt!=null?view.clock-atk.impactAt:99,recallFlinch=view.cinematic&&view.trainerRecall?.team===team&&view.trainerRecall?.kind!=='switch'&&recallAge>=0&&recallAge<.28?Math.sin((recallAge/.28)*Math.PI)*(team?2.8:-2.8):0,flinch=(view.cinematic&&hitAge>=0&&hitAge<.42&&atk.target?.team===team?(1-hitAge/.42)*(team?3:-3):0)+recallFlinch,atkHop=view.cinematic&&hitAge>=0&&hitAge<.35&&atk.actor?.team===team?Math.sin(hitAge/.35*Math.PI)*3.5:0,hop=(cheer?Math.abs(Math.sin((view.presentationTime-outro.start)*5.5))*6:0)+atkHop;const superHit=view.cinematic&&hitAge>=0&&hitAge<.65&&atk.actor?.team===team&&atk.mult>1;if(sheet)npc(c,sheet,box.feet.x,box.feet.y-hop+flinch-(superHit?Math.sin(hitAge/.65*Math.PI)*3:0),acting||cheer||superHit?(team?5:3):(team?1:0),TRAINER_SPRITE_SCALE);else if(art){const targetH=Math.round(32*TRAINER_SPRITE_SCALE),b=visibleBounds(art,{x:0,y:0,width:art.width,height:art.height}),scale=targetH/b.height;c.drawImage(art,b.x,b.y,b.width,b.height,box.feet.x-b.width*scale/2,box.feet.y-targetH,b.width*scale,targetH);}
  // Trainer sprite only — no mid-battle court text chatter
 }
 if(!wild&&!isBg&&!view.pokemonOnly){npc(c,view.images['npc-cameraman'],28,526,2,1.35,true);npc(c,view.images['npc-gym_guy'],512,526,2,1.35);}
 drawRecallEffects(c,view);
 c.restore();
}
