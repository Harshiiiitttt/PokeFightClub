import {colors,title} from './engine.js?v=116';
import {trainerVisualScale} from './trainer-scale.js?v=116';
import {trainerStancesFor} from './arena-layout.js?v=116';
export function drawAnimeGround(c,view){
 if(!view.trainerMode||!view.animeState)return;c.save();
 for(const team of [0,1]){const h=view.animeState.hazards[team],y=team?705:370;c.globalAlpha=.75;
  if(h.rocks)for(let i=0;i<5;i++){const x=124+i*73;c.fillStyle='#968b91';c.strokeStyle='#d2bec0';c.lineWidth=1;c.beginPath();c.moveTo(x-5,y+4);c.lineTo(x-3,y-8);c.lineTo(x+4,y-4);c.lineTo(x+6,y+5);c.closePath();c.fill();c.stroke();}
  for(let layer=0;layer<h.spikes;layer++)for(let i=0;i<6;i++){const x=112+i*62;c.fillStyle='#bdcbd1';c.beginPath();c.moveTo(x-4,y+14+layer*6);c.lineTo(x,y+7+layer*6);c.lineTo(x+4,y+14+layer*6);c.closePath();c.fill();}
 }
 c.restore();
}
export function drawAnimeFighters(c,view){
 if(!view.trainerMode)return;const time=view.cinematic?view.clock:0;c.save();
 for(const p of view.fighters.filter(p=>p.hp>0&&!p.reserve&&!p.benched&&!p.entranceHidden)){
  const scale=trainerVisualScale(p),body=p.el?.querySelector('canvas')?.dataset,top=p.pos.y+(Number(body?.bodyTop)||-60)*scale;
  if(p.status==='burn'){for(let i=0;i<4;i++){const q=(time*1.5+i*.23)%1;c.globalAlpha=(1-q)*.7;c.fillStyle=i%2?'#ffd080':'#f77a4c';c.fillRect(p.pos.x+Math.sin(i*2.4+time)*15,top+25-q*22,2,3);}}
  if(p.status==='paralysis'){c.globalAlpha=p.paralysisUntil>view.clock?.85:.4;c.strokeStyle='#ffe47a';c.lineWidth=1.5;for(const side of [-1,1]){const x=p.pos.x+side*18;c.beginPath();c.moveTo(x,top+8);c.lineTo(x+side*5,top+15);c.lineTo(x-side*3,top+20);c.lineTo(x+side*4,top+27);c.stroke();}}
  if(p.teraType){const color=colors[p.teraType]||'#d3f9ff';c.save();c.globalAlpha=.65;c.strokeStyle=color;c.lineWidth=1.5;
   const y=top-12;c.beginPath();c.moveTo(p.pos.x-15,y);c.lineTo(p.pos.x-12,y-15);c.lineTo(p.pos.x-5,y-8);c.lineTo(p.pos.x,y-22);c.lineTo(p.pos.x+5,y-8);c.lineTo(p.pos.x+12,y-15);c.lineTo(p.pos.x+15,y);c.closePath();c.stroke();c.fillStyle=color;c.globalAlpha=.23;c.fill();
   c.globalAlpha=.35;for(let i=0;i<4;i++){const angle=i*Math.PI/2+time*.65,x=p.pos.x+Math.cos(angle)*22,yy=top+20+Math.sin(angle)*14;c.beginPath();c.moveTo(x-3,yy);c.lineTo(x,yy-6);c.lineTo(x+3,yy);c.lineTo(x,yy+6);c.closePath();c.stroke();}c.restore();
  }
 }
 view.animePills=(view.animePills||[]).filter(s=>view.clock<s.until);
 for(const [i,s] of view.animePills.entries()){const p=s.p;if(!p.pos)continue;c.globalAlpha=Math.min(1,(s.until-view.clock)*3);c.font='800 10px "Space Grotesk",Inter,sans-serif';c.textAlign='center';const w=Math.min(200,c.measureText(s.text).width+16),x=Math.max(w/2+8,Math.min(532-w/2,p.pos.x)),y=Math.min(p.pos.y+42+(i%2)*17,view.trainerTag?720:760);c.fillStyle='#0a1723ed';c.fillRect(x-w/2,y-9,w,17);c.strokeStyle=s.color;c.lineWidth=1;c.strokeRect(x-w/2,y-9,w,17);c.fillStyle=s.color;c.fillText(s.text,x,y+3,w-6);}
 if(view.animeOptions?.depth&&view.duelBeat>0&&!view.trainerOutro){for(const team of [0,1])if(view.fighters.filter(p=>p.team===team&&p.hp>0).length===1){const b=trainerStancesFor(view)[team];c.globalAlpha=.75;c.fillStyle='#a8e7ff';c.beginPath();c.ellipse(b.feet.x+20,b.feet.y-36+(view.cinematic?Math.sin(time*3)*2:0),2,4,-.2,0,Math.PI*2);c.fill();}}
 const cut=view.trainerCutIn;if(cut?.capFlip&&view.cinematic){const q=Math.max(0,Math.min(1,(view.presentationTime-cut.start)/cut.duration)),b=trainerStancesFor(view)[cut.team];c.save();c.translate(b.feet.x+q*23,b.feet.y-43-Math.sin(q*Math.PI)*21);c.rotate(q*5);c.globalAlpha=1-q*.5;c.fillStyle='#e7584c';c.fillRect(-5,-4,10,5);c.fillStyle='#fff0d5';c.fillRect(-6,0,13,2);c.restore();}
 view.animeEmotes=(view.animeEmotes||[]).filter(s=>view.clock<s.until);
 for(const s of view.pokemonOnly?[]:view.animeEmotes){const b=trainerStancesFor(view)[s.team],x=b.feet.x+22,y=b.feet.y-38;c.globalAlpha=Math.min(1,(s.until-view.clock)*3);c.fillStyle=s.kind==='sweat'?'#9cdbff':'#ffe293';c.font='900 18px Inter,sans-serif';c.fillText(s.kind==='sweat'?'!':'↑',x,y);}
 c.restore();
}
export function drawTagHUD(c,view){
 if(!view.trainerTag||view.matchIntro||view.trainerOutro)return;c.save();
 for(const team of [0,1]){const active=view.fighters.filter(p=>p.team===team&&p.hp>0&&!p.reserve&&!p.benched).sort((a,b)=>a.slot-b.slot);if(active.length<2)continue;const p=active[1],x=team?288:14,y=team?738:132;c.fillStyle='#0a1727e8';c.fillRect(x,y,238,34);c.strokeStyle=team?'#9acbe9':'#efb0a2';c.lineWidth=1;c.strokeRect(x,y,238,34);c.textAlign='left';c.fillStyle='#e9f2ec';c.font='800 11px "Space Grotesk",Inter,sans-serif';c.fillText('PARTNER · '+title(p.name).toUpperCase()+(p.status?(p.status==='burn'?' · BRN':' · PAR'):''),x+7,y+13,221);c.fillStyle='#28423c';c.fillRect(x+7,y+21,158,7);c.fillStyle='#7bd69c';c.fillRect(x+7,y+21,158*p.hp/p.max,7);c.font='700 9px Inter,sans-serif';c.textAlign='right';c.fillStyle='#e6f2e9';c.fillText(p.hp+'/'+p.max,x+230,y+28);}
 c.restore();
}

export function applyAnimeSprite(p,view){
 if(!p.teraType&&!(p.paralysisUntil>view.clock))return;const canvas=p.el?.querySelector('canvas');if(!canvas)return;const c=canvas.getContext('2d');c.save();c.globalCompositeOperation='source-atop';
 if(p.teraType){c.globalAlpha=.12;c.fillStyle=colors[p.teraType]||'#bdeeff';c.fillRect(0,0,canvas.width,canvas.height);c.globalAlpha=.2;c.strokeStyle='#efffff';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(45+i*25,60);c.lineTo(75+i*25,160);c.lineTo(40+i*25,125);c.stroke();}}
 if(view.cinematic&&p.paralysisUntil>view.clock&&Math.floor(view.clock*6)%2){c.globalAlpha=.35;c.fillStyle='#fff084';c.fillRect(0,0,canvas.width,canvas.height);}c.restore();
}
