const tones={fire:'#35100b',water:'#071e32',electric:'#16152e',grass:'#0b2519',ice:'#0c2635',ghost:'#180d29',dark:'#100d1e',dragon:'#19132d',psychic:'#2b102b',ground:'#251a11',rock:'#251e18',steel:'#15202a',fairy:'#291426'};
export function startDuelDrama(view,a){
 if(!view.cinematic)return null;
 const state={actor:a.actor,target:a.target,type:a.move.type,physical:a.move.category==='physical',color:a.color||'#e9d7aa',start:view.clock,weight:a.finisher?1:a.crit||a.move.power>=110?.9:.65,phase:'charge'};view.duelDrama=state;return state;
}
export function endDuelDrama(view,state){if(state&&view.duelDrama===state){state.phase='recover';state.releaseAt=view.clock;}}
export function drawDuelDrama(c,view){
 if(!view.trainerMode||!view.cinematic)return;const margin=view.worldMargin||0;const s=view.duelDrama;if(!s)return;
 const fade=s.phase==='recover'?Math.max(0,1-(view.clock-s.releaseAt)/.34):Math.min(1,(view.clock-s.start)/.18);
 if(!fade){if(s.phase==='recover')view.duelDrama=null;return;}
 if(s.physical&&['flying','fighting'].includes(s.type)){c.save();c.globalAlpha=fade*(s.phase==='charge'?.12:.08);c.fillStyle='#0e1721';c.fillRect(-margin,-margin,540+2*margin,960+2*margin);c.restore();return;}
 c.save();c.globalAlpha=fade*(s.weight??.85)*(s.phase==='charge'?.58:s.phase==='impact'?.5:.64);c.fillStyle=tones[s.type]||'#0c1320';c.fillRect(-margin,-margin,540+2*margin,960+2*margin);
 // Dual spotlight halos behind fighters + ground charge ring
 for(const [i,p] of [s.actor,s.target].entries()){
  const rad=i?135:175,g=c.createRadialGradient(p.pos.x,p.pos.y+20,10,p.pos.x,p.pos.y+20,rad);g.addColorStop(0,s.color);g.addColorStop(.55,s.color+'44');g.addColorStop(1,'#00000000');c.globalAlpha=fade*(i?(s.phase==='impact'?.24:.12):.24);c.fillStyle=g;c.fillRect(p.pos.x-rad,p.pos.y-rad,rad*2,rad*2);
 }
 if(s.phase==='charge'){
  c.strokeStyle=s.color;c.lineWidth=2;
  for(let i=0;i<12;i++){const a=i*1.9+view.clock*3.2,q=(view.clock*1.5-s.start+i*.09)%1,r=14+(1-q)*(46+(i%3)*14);c.globalAlpha=fade*Math.sin(q*Math.PI)*.62;c.fillStyle=i%3?'#ffffff':s.color;c.fillRect(s.actor.pos.x+Math.cos(a)*r,s.actor.pos.y+18+Math.sin(a)*r*.45-q*28,i%4?2.5:3.5,i%4?2.5:4);}
 }else if(s.phase==='impact'){
  const cx=s.target.pos.x,cy=s.target.pos.y;
 }
 c.restore();
}
