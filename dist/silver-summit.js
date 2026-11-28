import {drawGameProp} from './game-environment.js?v=116';
import {arenaEffectVisibility} from './presentation-polish.js?v=116';
const TAU=Math.PI*2;
const hash=(x,y)=>{const v=Math.sin(x*127.1+y*311.7+197)*43758.5453;return v-Math.floor(v);};
function noise(x,y){const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy,s=u*u*(3-2*u),t=v*v*(3-2*v);return(hash(ix,iy)*(1-s)+hash(ix+1,iy)*s)*(1-t)+(hash(ix,iy+1)*(1-s)+hash(ix+1,iy+1)*s)*t;}
export function drawSilverSummit(c,view){
 if(view.arena!=='silver')return false;
 c.save();c.imageSmoothingEnabled=false;c.fillStyle='#84939e';c.fillRect(0,0,540,960);
 // Coherent snowbanks and exposed rock at game-pixel resolution; no moving texture underneath the fighters.
 for(let y=0;y<960;y+=4)for(let x=0;x<540;x+=4){const n=noise(x/92,y/102)*.72+noise(x/28,y/31)*.28,edge=x<32||x>508;
  c.fillStyle=edge?['#525f70','#626f7e','#73818d'][Math.floor(n*2.99)]:n>.56?'#d1dce0':n>.49?'#bcccd5':n>.4?'#a7bac7':n>.3?'#90a5b4':'#7c909f';c.fillRect(x,y,4,4);
 }
 for(let i=0;i<1500;i++){const x=Math.floor(hash(i,2)*538),y=Math.floor(hash(i,3)*960);c.globalAlpha=.28;c.fillStyle=i%4?'#e8f0ee':'#435866';c.fillRect(x,y,i%3===0?2:1,1);}c.globalAlpha=1;
 // Worn paint disappears under snow in short pieces instead of a perfect boxed stadium.
 c.strokeStyle='#e7eeeb';c.lineWidth=2;c.globalAlpha=.45;c.setLineDash([21,8,5,11]);c.strokeRect(46,286,448,514);c.beginPath();c.arc(270,713,106,.12,TAU-.2);c.stroke();c.setLineDash([]);c.globalAlpha=1;
 // Asymmetric snow-capped outcrops sit outside the duel's movement envelope.
 for(const [x,y,w,h] of [[69,190,39,28],[146,214,28,23],[409,186,43,27],[482,232,32,24],[22,460,19,30],[520,652,18,26],[69,910,38,24],[442,920,32,29]]){
  c.fillStyle='#34465855';c.beginPath();c.ellipse(x+4,y+8,w,h*.35,0,0,TAU);c.fill();
  c.fillStyle='#384551';c.beginPath();c.moveTo(x-w,y-h*.55);c.lineTo(x-w*.6,y-h);c.lineTo(x+w*.65,y-h*.9);c.lineTo(x+w,y-h*.3);c.lineTo(x+w*.7,y+3);c.lineTo(x-w*.65,y+6);c.closePath();c.fill();
  c.fillStyle='#778592';c.beginPath();c.moveTo(x-w+3,y-h*.5);c.lineTo(x,y-h*.17);c.lineTo(x+w-3,y-h*.35);c.lineTo(x+w*.65,y);c.lineTo(x-w*.6,y+3);c.closePath();c.fill();
  c.fillStyle='#e0e9e8';c.beginPath();c.moveTo(x-w+3,y-h*.6);c.lineTo(x-w*.54,y-h+2);c.lineTo(x+w*.6,y-h*.9+2);c.lineTo(x+w-3,y-h*.4);c.lineTo(x+w*.2,y-h*.24);c.lineTo(x-w*.28,y-h*.33);c.closePath();c.fill();
  c.fillStyle='#f3f6ee';c.fillRect(x-w*.4,y-h+3,w*.56,2);
 }
 const kit=view.images?.['game-kit'];if(kit)for(const [x,y] of [[16,343],[523,387],[16,719],[522,812]])drawGameProp(c,kit,'frost',x,y,1.45);
 for(let i=0;i<90;i++){const x=41+hash(i,5)*457,y=268+hash(i,6)*565;if(x>180&&x<365&&y<660)continue;c.fillStyle='#516475';c.globalAlpha=.35;for(let j=0;j<3;j++)c.fillRect(x+j*3,y-j%2,1,3);}
 c.globalAlpha=1;c.restore();return true;
}
export function drawSilverSnow(c,view){
 if(view.arena!=='silver')return false;if(view.cinematic===false)return true;
 const t=view.clock||0,visibility=arenaEffectVisibility(view);c.save();
 for(let i=0;i<47;i++){const speed=10+i%4*4,x=((hash(i,8)*570+t*(6+i%3*2)+Math.sin(t*.7+i)*6)%570)-15,y=(hash(i,9)*980+t*speed)%980-10;c.globalAlpha=(.18+i%3*.09)*visibility;c.fillStyle='#f3f6f2';c.fillRect(x,y,i%4===0?2:1,i%4===0?2:1);}
 c.restore();return true;
}
