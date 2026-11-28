import {sampleTrainerHealth,trainerHudVisibility} from './presentation-polish.js?v=116';
import {trainerPortrait} from './trainer-rosters.js?v=116';
import {ensureTrainerPortrait} from './trainer-portraits.js?v=116';
import {drawHUDPortrait,drawRosterBall} from './trainer-hud-art.js?v=116';
import {colors,title} from './engine.js?v=116';

export const REFERENCE_HEADER={bottom:120,rightY:826,moveY:139,timerY:102};
const outlined=(c,text,x,y,max)=>{c.strokeStyle='#111722';c.lineWidth=4;c.lineJoin='round';c.strokeText(text,x,y,max);c.fillText(text,x,y,max);};
export function drawReferenceHeader(c,view){
 const opacity=trainerHudVisibility(view);if(opacity<=0)return;
 c.save();c.globalAlpha=opacity;c.imageSmoothingEnabled=false;
 for(const team of [0,1]){
  const roster=view.fighters.filter(p=>p.team===team),p=roster.find(p=>!p.reserve&&!p.benched&&p.hp>0)||roster.filter(p=>!p.reserve&&!p.benched).at(-1);if(!p)continue;
  const right=team===1,x=right?480:4,edge=right?472:68,bx=right?280:68,bw=192,accent=right?'#9acbe9':'#efb0a2';
  c.save();if(right)c.translate(0,REFERENCE_HEADER.rightY);
  const shade=c.createLinearGradient(0,0,0,125);shade.addColorStop(0,'rgba(0,0,0,.2)');shade.addColorStop(.72,'rgba(0,0,0,.15)');shade.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=shade;c.fillRect(right?270:0,0,270,125);
  c.fillStyle='#172333';c.beginPath();c.roundRect(x,6,56,62,4);c.fill();c.strokeStyle=accent;c.lineWidth=1.5;c.stroke();drawHUDPortrait(c,ensureTrainerPortrait(view,p),x+2,9,52);
  c.textAlign=right?'right':'left';c.fillStyle='#fff9ef';c.font='900 21px "Space Grotesk",Inter,sans-serif';
  const displayName=(p.nickname||title(p.name)).toUpperCase(),font=Math.max(13,Math.min(21,21*192/Math.max(192,c.measureText(displayName).width)));c.font=`900 ${font}px "Space Grotesk",Inter,sans-serif`;outlined(c,displayName,edge,25,192);
  let offset=0;const pills=[];
  if(p.status){const sc=p.status==='burn'?'#ee7f3b':p.status==='poison'?'#b85ce6':p.status==='paralysis'?'#e6c03c':p.status==='sleep'?'#8ba4be':'#d87aa8',st=p.status==='burn'?'BRN':p.status==='poison'?'PSN':p.status==='paralysis'?'PAR':p.status==='sleep'?'SLP':p.status.slice(0,3).toUpperCase();pills.push({text:st,color:sc,darkText:p.status==='paralysis'});}
  const STAT_TAGS=['HP','ATK','DEF','SPA','SPD','SPE'];
  if(Array.isArray(p.stages)){for(let si=1;si<6;si++){const sv=p.stages[si]||0;if(sv!==0)pills.push({text:`${STAT_TAGS[si]}${sv>0?'+'+sv:sv}`,color:sv>0?'#4b5b78':'#6b3c48',lightText:true});}}
  for(const type of p.types)pills.push({text:type.toUpperCase(),color:colors[type]||colors.normal});
  if(p.heldItem&&!p.itemSpent)pills.push({text:title(p.heldItem).toUpperCase(),color:'#e9dc9c'});
  c.font='800 8px Inter,sans-serif';
  for(const pill of pills){const w=Math.max(28,c.measureText(pill.text).width+9);if(offset+w>192)break;const px=right?edge-offset-w:edge+offset;c.fillStyle=pill.color;c.beginPath();c.roundRect(px,31,w,12,4);c.fill();c.textAlign='center';c.fillStyle=pill.lightText?'#fff6df':'#16202b';c.fillText(pill.text,px+w/2,40);offset+=w+4;}
  const h=sampleTrainerHealth(view,p),filled=bw*h.value,trail=bw*h.trail;
  c.fillStyle='#0a101d';c.beginPath();c.roundRect(bx-2,48,bw+4,22,4);c.fill();c.strokeStyle='#798b9b';c.lineWidth=1;c.stroke();
  c.save();c.beginPath();c.rect(bx,50,bw,18);c.clip();c.fillStyle='#27303e';c.fillRect(bx,50,bw,18);c.fillStyle='#c2a76e';c.fillRect(right?bx+bw-trail:bx,50,trail,18);c.fillStyle=p.hp/p.max>.5?'#78cf90':p.hp/p.max>.25?'#e3bd56':'#e47578';c.fillRect(right?bx+bw-filled:bx,50,filled,18);c.fillStyle='#ffffff3b';c.fillRect(right?bx+bw-filled:bx,50,filled,2);c.restore();
  c.font='800 13px Inter,sans-serif';c.textAlign=right?'right':'left';c.fillStyle='#fff8db';outlined(c,view.pokemonOnly?Math.max(0,p.hp)+' / '+p.max:String(Math.max(0,p.hp)),right?bx+bw-5:bx+5,64,view.pokemonOnly?112:76);
  if(p.status||p.confused){const stLabel=p.status==='burn'?'BRN':p.status==='paralysis'?'PAR':p.status==='poison'?'PSN':p.status==='sleep'?'SLP':p.status?p.status.toUpperCase():'CNF';c.font='900 9px Inter,sans-serif';c.fillStyle=p.status==='poison'?'#e5b3ff':p.status==='burn'?'#ffb884':'#ffe6a2';c.textAlign=right?'left':'right';outlined(c,stLabel,right?bx+5:bx+bw-5,63,65);}
  if(!view.pokemonOnly){const tx=right?498:8;c.fillStyle='#101c2c';c.fillRect(tx-1,74,36,36);c.strokeStyle=accent;c.lineWidth=1;c.strokeRect(tx-1,74,36,36);drawHUDPortrait(c,trainerPortrait(view,team),tx,75,34,true);
  c.font='800 8px Inter,sans-serif';c.textAlign='center';c.fillStyle=accent;outlined(c,view.teamName(team),tx+17,121,54);}
  for(const [i,mon] of roster.slice(0,6).entries()){const active=mon.hp>0&&!mon.reserve&&!mon.benched,incoming=view.trainerRecall?.team===team&&view.trainerRecall.next===mon;drawRosterBall(c,right?460-i*22:80+i*22,84,mon.hp<=0?'fainted':'ready',active,'#edcf72',incoming,(view.noticeTime||0)-(view.trainerRecall?.start||0));}
  c.restore();
 }
 const elapsed=view.duelBeat>0?Math.max(0,view.clock-(view.duelStartedAt??view.clock)):0,seconds=Math.floor(elapsed),timer=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
 c.fillStyle='#080e18';c.beginPath();c.roundRect(239,94,62,23,11);c.fill();c.strokeStyle='#8ba0b177';c.lineWidth=1;c.stroke();c.fillStyle='#fff9e9';c.font='900 16px Inter,sans-serif';c.textAlign='center';c.fillText(timer,270,111);
 c.restore();
}
