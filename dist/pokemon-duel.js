import {title,colors} from './engine.js?v=116';
import {ensureTrainerPortrait} from './trainer-portraits.js?v=116';
export function drawPokemonVS(c,view){
 const s=view.matchIntro;if(!s)return;const age=s.holding?0:view.presentationTime-s.start,fade=Math.min(1,Math.max(0,(s.duration-age)/.25));c.save();c.globalAlpha=fade;
 for(const team of [0,1]){const p=view.fighters.find(p=>p.team===team);if(!p)continue;const x=team?364:176,y=team?650:320,art=view.images['pokemon-vs-'+p.id]||ensureTrainerPortrait(view,p);c.fillStyle=team?'#356bb4e8':'#b44934e8';c.beginPath();c.moveTo(team?205:-20,y-130);c.lineTo(team?560:335,y-130);c.lineTo(team?560:275,y+132);c.lineTo(team?145:-20,y+132);c.closePath();c.fill();
  if(art){c.imageSmoothingEnabled=false;c.drawImage(art,x-82,y-108,164,164);}c.font='italic 900 26px "Space Grotesk",Inter,sans-serif';c.textAlign='center';c.strokeStyle='#111825';c.lineWidth=5;c.strokeText(title(p.name).toUpperCase(),x,y+92,245);c.fillStyle='#fff5df';c.fillText(title(p.name).toUpperCase(),x,y+92,245);c.font='700 11px Inter,sans-serif';c.fillStyle='#f2dec0';c.fillText('1,000 HP · '+p.types.join(' / ').toUpperCase(),x,y+116,245);
 }
 c.textAlign='center';c.font='italic 900 112px "Space Grotesk",Inter,sans-serif';c.lineWidth=14;c.strokeStyle='#121724';c.strokeText('VS',270,515);c.fillStyle='#ffdc74';c.fillText('VS',270,515);c.restore();
}
export async function enterPokemonDuel(view,audio,wait,valid){
 for(const p of view.fighters){p.entranceHidden=false;if(p.el){p.el.style.visibility='visible';p.el.style.opacity='1';}view.burst(p.pos,colors[p.types[0]],14);audio.cry?.(p.id,!!p.bundled);}view.draw(0);await wait(220);return valid();
}
export function drawPokemonVictory(c,view){
 const s=view.trainerOutro;if(!s)return;const p=view.fighters.find(p=>p.team===s.winner),age=view.presentationTime-s.start;if(!p||age<2.5)return;c.save();c.globalAlpha=Math.min(1,(age-2.5)/.4);c.textAlign='center';c.font='italic 900 34px "Space Grotesk",Inter,sans-serif';c.lineWidth=7;c.strokeStyle='#101a26';const text=title(p.name).toUpperCase()+' WINS!';c.strokeText(text,270,290,495);c.fillStyle='#ffe49a';c.fillText(text,270,290,495);c.font='700 15px Inter,sans-serif';c.fillStyle='#e9f2e9';c.fillText(Math.max(0,p.hp)+' HP REMAINING',270,322);c.restore();
}
