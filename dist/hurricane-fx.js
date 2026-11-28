import {DUEL_FIELD,duelFieldFor} from './arena-layout.js?v=116';
import {trainerVisualScale} from './trainer-scale.js?v=116';
import {stampImpactCrater} from './impact-craters.js?v=116';
import {title} from './engine.js?v=116';
const TAU=Math.PI*2,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));

function spineX(cx,age,u){
 return cx+Math.sin(age*6.8-u*4.6)*(18*Math.sin(u*Math.PI));
}

function funnelHalfWidth(u,funnelW,bulge=0){
 const trumpet=9+18*u+68*Math.pow(u,2.25);
 const throatBulge=bulge*Math.sin(Math.pow(u,1.6)*Math.PI)*24;
 return (trumpet+throatBulge)*funnelW;
}

// Cinematic 5-stage Hurricane (2.95s):
// 1. Inward vacuum capture  2. 3D-wrapped sinuous trumpet funnel & anvil storm cloud
// 3. Throat compression & cloud-breach flash  4. Cloud-rim tangential whip ejection w/ vapor cones & ghosts
// 5. Crater impact slam + double skip-bounce & pale dissolving spiral release
export function startHurricane(view,a,{aim,confuse=false,totalDamage=0,referenceReadout=null}={}){
 if(!view.trainerMode)return null;const DUEL_FIELD=duelFieldFor(view);
 const previous=view.activeHurricane;if(previous?.target&&previous.target!==a.target){previous.target.aerialLift=0;previous.target.lean=0;}
 const miss=!!a.dodge||a.mult===0;
 const p=a.target,side=(p.pos.x>=270?-1:1),dySign=(p.pos.y>=515?-1:1);
 const landing={
  x:clamp(p.pos.x+side*(86+Math.abs(Math.sin(p.pos.y))*44),DUEL_FIELD.left+24,DUEL_FIELD.right-24),
  y:clamp(p.pos.y+dySign*(58+Math.abs(Math.cos(p.pos.x))*38),DUEL_FIELD.top+24,DUEL_FIELD.bottom-24)
 };
 const bounce={
  x:clamp(landing.x+side*28,DUEL_FIELD.left+14,DUEL_FIELD.right-14),
  y:clamp(landing.y+dySign*16,DUEL_FIELD.top+14,DUEL_FIELD.bottom-14)
 };
 const state={
  actor:a.actor,target:p,miss,
  center:miss&&aim?{...aim}:{x:p.pos.x,y:p.pos.y},
  landing,bounce,
  side,dySign,
  apexPos:null,curveCtrl:null,
  burstFired:false,breached:false,slammed:false,
  ghosts:[],
  start:view.clock,duration:miss?.7:2.95,
  maxLift:162,
  confuse,confusedAnnounced:false,totalDamage,
  referenceReadout
 };
 view.activeHurricane=state;
 if(referenceReadout&&!miss&&a.mult>0)referenceReadout(view,p,'CAUGHT IN THE STORM!','#d7d9ff',-42);
 return state;
}

export function isHurricaneTrapping(view,p){
 const s=view.activeHurricane;
 if(!s||s.miss||s.target!==p)return false;
 const q=(view.clock-s.start)/s.duration;
 return q>=0&&q<.97;
}

export function holdHurricaneFaint(view,p){
 const s=view.activeHurricane;
 if(s&&!s.miss&&s.target===p&&p.hp<=0)p.faintAt=Math.max(p.faintAt||0,s.start+s.duration*.97+.08);
}

export async function finishHurricaneMotion(view,p,{wait,valid}){
 // A lethal wind tick must not bypass the orbit, ejection or landing.
 while(valid()&&isHurricaneTrapping(view,p)){
  const s=view.activeHurricane,remaining=(s.start+s.duration*.97-view.clock)*1000;
  await wait(Math.max(16,Math.min(100,remaining)));
 }
 return valid();
}

export function updateHurricane(view,dt){
 const DUEL_FIELD=duelFieldFor(view);
 const s=view.activeHurricane;if(!s)return;
 const age=view.clock-s.start,q=age/s.duration;
 const p=s.target;
 if(s.miss){if(age>=s.duration||view.ending||view.phaseTransition)view.activeHurricane=null;return;}
 if(age<0||q>=1||view.ending||view.phaseTransition){
  if(p){p.lean=0;p.aerialLift=0;}
  view.activeHurricane=null;return;
 }
 if(!p||p.reserve||p.benched){
  if(p&&p.aerialLift>0)p.aerialLift=Math.max(0,p.aerialLift-dt*440);
  if(q>=.95)view.activeHurricane=null;
  return;
 }
 holdHurricaneFaint(view,p);
 if(q<.96&&p.motion&&!p.motion.flood)p.motion=null;

 if(q<.12){
  // Stage 1: Vacuum pull inward off the floor
  const u=q/.12;
  p.pos.x+=(s.center.x-p.pos.x)*Math.min(1,dt*12);
  p.pos.y+=(s.center.y-p.pos.y)*Math.min(1,dt*12);
  p.aerialLift=28*u*u;
  p.lean=Math.sin(age*24)*12;
  p.direction=Math.floor(age*12)%8;
 }else if(q<.69){
  // Stage 2: Rising orbit inside the swaying trumpet funnel toward the cloud throat
  const u=clamp((q-.12)/.57),rise=Math.pow(u,.82);
  const sx=spineX(s.center.x,age,rise);
  const radius=11+Math.pow(rise,1.2)*38,ang=age*13.2;
  p.pos.x=clamp(sx+Math.cos(ang)*radius,DUEL_FIELD.left+12,DUEL_FIELD.right-12);
  p.pos.y=clamp(s.center.y+Math.sin(ang)*radius*.34,DUEL_FIELD.top+16,DUEL_FIELD.bottom-16);
  p.aerialLift=28+(s.maxLift-28)*rise;
  p.direction=Math.floor(age*16)%8;
  p.lean=Math.sin(age*26)*26;
  if(view.cinematic&&Math.floor(age*13)!==Math.floor((age-dt)*13))p.hitUntil=Math.max(p.hitUntil||0,view.clock+.065);
 }else if(q<.76){
  // Stage 3: Throat compression & violent eye buildup right inside the cloud belly
  const u=clamp((q-.69)/.07);
  const sx=spineX(s.center.x,age,.97);
  const tight=15*(1-u*.58);
  p.pos.x=clamp(sx+Math.cos(age*19)*tight,DUEL_FIELD.left+12,DUEL_FIELD.right-12);
  p.pos.y=clamp(s.center.y+Math.sin(age*19)*tight*.35,DUEL_FIELD.top+16,DUEL_FIELD.bottom-16);
  p.aerialLift=s.maxLift+u*14;
  p.lean=s.side*(24+u*28);
  p.direction=Math.floor(age*20)%8;
  if(!s.burstFired){
   s.burstFired=true;
   view.addFx('shockwave',{x:p.pos.x,y:p.pos.y-p.aerialLift*.82},{x:p.pos.x,y:p.pos.y-p.aerialLift*.82},'#d9efff',340);
  }
 }else if(q<.90){
  // Stage 4: Tangential cloud-breach slingshot fling out of the upper anvil rim w/ corkscrew, ghosts & vapor cones
  const u=clamp((q-.76)/.14);
  if(!s.apexPos){
   s.apexPos={x:p.pos.x,y:p.pos.y,lift:p.aerialLift};
   s.curveCtrl={
    x:clamp((s.apexPos.x+s.landing.x)*.5+s.side*62,DUEL_FIELD.left+14,DUEL_FIELD.right-14),
    y:clamp((s.apexPos.y+s.landing.y)*.5-s.dySign*48,DUEL_FIELD.top+14,DUEL_FIELD.bottom-14)
   };
   s.breached=true;
   const breachPos={x:s.apexPos.x,y:s.apexPos.y-s.apexPos.lift*.72};
   view.addFx('shockwave',breachPos,breachPos,'#ffffff',360);
   view.addFx('speed',{x:s.apexPos.x,y:s.apexPos.y-s.apexPos.lift*.62},{x:s.landing.x,y:s.landing.y},'#ffffff',380);
   if(view.cinematic){view.shake=5.5;view.shakeDuration=.22;view.shakeRemaining=.22;}
  }
  const inv=1-u,spiral=Math.sin(u*Math.PI*3)*10*(1-u);
  p.pos.x=clamp(inv*inv*s.apexPos.x+2*inv*u*s.curveCtrl.x+u*u*s.landing.x+spiral,DUEL_FIELD.left+12,DUEL_FIELD.right-12);
  p.pos.y=clamp(inv*inv*s.apexPos.y+2*inv*u*s.curveCtrl.y+u*u*s.landing.y,DUEL_FIELD.top+14,DUEL_FIELD.bottom-14);
  p.aerialLift=Math.max(0,s.apexPos.lift*(1-Math.pow(u,1.75))+Math.sin(u*Math.PI*.78)*36);
  p.lean=s.side*(36+u*720);
  p.direction=Math.floor(age*24)%8;
  s.ghosts.push({x:p.pos.x,y:p.pos.y,lift:p.aerialLift,lean:p.lean,born:view.clock});
  if(s.ghosts.length>9)s.ghosts.shift();
 }else if(q<.97){
  // Stage 5: Hard crater slam + twin tumbling skip-bounces along exit vector
  const u=clamp((q-.90)/.07);
  if(!s.slammed){
   s.slammed=true;
   stampImpactCrater(view,s.landing,1.0,{...p,aerialLift:0,surfLift:0});
   view.addFx('skid-ground',s.landing,s.bounce,'#414c61',540,{behindFighters:true});
   view.terrainAudio?.sfx?.('flying','impact',.52);
   view.addFx('attack-dust',s.landing,s.landing,'#d2c4a5',440,{behindFighters:true});
   if(view.cinematic){view.shake=9.5;view.shakeDuration=.34;view.shakeRemaining=.34;}
  }
  p.pos.x=s.landing.x+(s.bounce.x-s.landing.x)*u;
  p.pos.y=s.landing.y+(s.bounce.y-s.landing.y)*u;
  const b1=u<.65?Math.sin((u/.65)*Math.PI)*26:0,b2=u>=.65?Math.sin(((u-.65)/.35)*Math.PI)*9:0;
  p.aerialLift=b1+b2;
  p.lean=s.side*(24*(1-u))*Math.cos(u*Math.PI*1.5);
 }else{
  p.aerialLift=0;p.lean=0;
 }
 if(p.hp>0&&s.confuse&&!s.confusedAnnounced&&age>=.65){
  s.confusedAnnounced=true;p.confused=true;
  if(s.referenceReadout)s.referenceReadout(view,p,`${title(p.name).toUpperCase()} BECAME CONFUSED!`,'#d8b3ff',-56);
 }
}

export function drawHurricaneFx(c,view,layer='front'){
 const s=view.activeHurricane;if(!s)return;
 const age=view.clock-s.start,q=clamp(age/s.duration);if(q<=0||q>=1)return;
 const cx=s.center.x,cy=s.center.y;
 const arrival=clamp(age/.20),release=q>.78?clamp((q-.78)/.22):0,alpha=(1-release)*.96;
 const bulge=q>=.68&&q<=.82?Math.sin(clamp((q-.68)/.14)*Math.PI):0;
 const baseY=cy+24,cloudY=cy-198;
 const funnelW=(1-release*.80)*arrival;
 c.save();

 if(layer==='behind'){
  // Storm atmosphere dip (kept translucent so floor landmarks & fighters read cleanly)
  c.globalAlpha=alpha*.24;c.fillStyle='#0c081c';c.fillRect(0,0,540,960);

  // Stage 1-3: Inward ground-suction air streams & churning debris collar around vortex foot
  const footX=spineX(cx,age,.04);
  const ringR=(34+Math.sin(age*12)*4)*(1-release*.55);
  c.globalAlpha=alpha*.54;c.fillStyle='#171124';
  c.beginPath();c.ellipse(footX,baseY,ringR*1.55,ringR*.46,0,0,TAU);c.fill();
  for(let i=0;i<10;i++){
   const ang=age*4.4+i*TAU/10,outer=ringR*(2.05+((age*2+i*.3)%1)*0.45),inner=ringR*.48;
   c.globalAlpha=alpha*(.38-release*.2);c.strokeStyle=i%2?'#e2eeff':'#9db4d8';c.lineWidth=1.4;
   c.beginPath();c.moveTo(footX+Math.cos(ang)*outer,baseY+Math.sin(ang)*outer*.34);
   c.quadraticCurveTo(footX+Math.cos(ang+.35)*(outer*.55),baseY+Math.sin(ang+.35)*(outer*.55)*.34,footX+Math.cos(ang+.7)*inner,baseY+Math.sin(ang+.7)*inner*.34);
   c.stroke();
  }
  for(let i=0;i<5;i++){
   const rr=16+i*15+((age*58)%18),spin=age*(9+i*2.5);
   c.globalAlpha=alpha*(.48-i*.08);
   c.strokeStyle=i%2?'#eef6ff':'#a5b9de';c.lineWidth=2.3-i*.2;
   c.beginPath();c.ellipse(footX,baseY,rr*(1-release*.4),rr*.33*(1-release*.4),0,spin,spin+Math.PI*1.3);c.stroke();
  }
  for(let i=0;i<14;i++){
   const a=age*5.4+i*TAU/14,orbit=(18+(i%4)*13)*(1-release*.4);
   c.globalAlpha=alpha*.44;c.fillStyle=i%3?'#d1c6b0':'#8b8075';
   c.beginPath();c.arc(footX+Math.cos(a)*orbit,baseY+Math.sin(a)*orbit*.36,6.5+(i%3)*3,0,TAU);c.fill();
  }

  // Translucent tornado cone body behind the trapped fighter
  const segs=22,leftPts=[],rightPts=[];
  for(let i=0;i<=segs;i++){
   const u=i/segs,sx=spineX(cx,age,u),y=baseY-(baseY-cloudY-16)*u,hw=funnelHalfWidth(u,funnelW,bulge);
   leftPts.push([sx-hw,y]);rightPts.push([sx+hw,y]);
  }
  const grad=c.createLinearGradient(0,cloudY+16,0,baseY);
  grad.addColorStop(0,'rgba(68,58,108,0.68)');
  grad.addColorStop(.48,'rgba(128,144,190,0.34)');
  grad.addColorStop(1,'rgba(222,236,254,0.46)');
  c.globalAlpha=alpha;c.fillStyle=grad;
  c.beginPath();leftPts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  for(let i=segs;i>=0;i--)c.lineTo(rightPts[i][0],rightPts[i][1]);
  c.closePath();c.fill();

  // Back half of 3D wrapping ribbons (drawn BEHIND the trapped Pokémon!)
  for(let r=0;r<18;r++){
   const u=((r/18+age*.68)%1),sx=spineX(cx,age,u),y=baseY-(baseY-cloudY-20)*u;
   const hw=funnelHalfWidth(u,funnelW,bulge),spin=age*(14.5-u*4)+r*1.1;
   c.globalAlpha=alpha*(.42-release*.2);c.strokeStyle='#433966';c.lineWidth=3.4-u*.6;
   c.beginPath();c.ellipse(sx,y,Math.max(2,hw),Math.max(1.5,hw*.24),-.18,spin+Math.PI,spin+TAU);c.stroke();
  }
  c.restore();return;
 }

 // Creative Top-Rim Ejection Slingshot Whip, Ghost Afterimages & Mach Vapor Cones
 if(s.ghosts.length&&s.target){
  const body=s.target.el?.querySelector('canvas'),scale=trainerVisualScale(s.target);
  if(s.apexPos){
   const ejectT=clamp((q-.76)/.14);
   c.save();c.strokeStyle='#bfe4ff';c.lineWidth=18*(1-release);c.lineCap='round';c.globalAlpha=.24*(1-release);
   c.beginPath();c.moveTo(s.apexPos.x,s.apexPos.y-s.apexPos.lift);
   c.quadraticCurveTo(s.curveCtrl.x,s.curveCtrl.y-(s.apexPos.lift*.52),s.target.pos.x,s.target.pos.y-(s.target.aerialLift||0));
   c.stroke();
   c.strokeStyle='#ffffff';c.lineWidth=4.5*(1-release);c.globalAlpha=.76*(1-release);c.stroke();
   // Trailing wind-whip helix around the slingshot trajectory
   if(ejectT<.92){
    const mx=s.target.pos.x,my=s.target.pos.y-(s.target.aerialLift||0);
    for(let ring=0;ring<2;ring++){
     const rr=18+ring*11,ang=Math.atan2(s.landing.y-s.apexPos.y,s.landing.x-s.apexPos.x)+Math.PI/2;
     c.globalAlpha=(.65-ring*.22)*(1-ejectT*.5);c.strokeStyle=ring?'#c9e9ff':'#ffffff';c.lineWidth=2.2;
     c.beginPath();c.ellipse(mx,my,rr,rr*.42,ang,0,TAU);c.stroke();
    }
   }
   c.restore();
  }
  for(const g of s.ghosts){
   const ageG=view.clock-g.born;if(ageG>.30||!body)continue;
   const ga=(1-ageG/.30)*.38;
   c.save();c.globalAlpha=ga;c.translate(g.x,g.y-g.lift);c.rotate(g.lean*Math.PI/180);
   c.drawImage(body,-96*scale,-112*scale,192*scale,224*scale);c.restore();
  }
 }

 // Front half of 3D wrapping ribbons (passes IN FRONT OF the trapped Pokémon!)
 for(let r=0;r<18;r++){
  const u=((r/18+age*.68)%1),sx=spineX(cx,age,u),y=baseY-(baseY-cloudY-20)*u;
  const hw=funnelHalfWidth(u,funnelW,bulge)*1.04,spin=age*(14.5-u*4)+r*1.1;
  c.globalAlpha=alpha*(.88-release*.38)*(1-u*.1);c.strokeStyle=r%4===0?'#ffffff':r%2?'#eef6ff':'#b8dcff';
  c.lineWidth=(2.4-u*.5)*(1-release*.35);
  c.beginPath();c.ellipse(sx,y,Math.max(2,hw),Math.max(1.5,hw*.25),-.18,spin,spin+Math.PI*1.12);c.stroke();
 }

 // Ascending pressure-wave condensation collars climbing the funnel
 for(let cIdx=0;cIdx<2;cIdx++){
  const cu=(age*.9+cIdx*.5)%1,sx=spineX(cx,age,cu),cyRing=baseY-(baseY-cloudY-24)*cu;
  const ch=funnelHalfWidth(cu,funnelW,bulge)*1.18;
  c.globalAlpha=alpha*Math.sin(cu*Math.PI)*.42;c.strokeStyle='#ffffff';c.lineWidth=3.0;
  c.beginPath();c.ellipse(sx,cyRing,Math.max(4,ch),Math.max(2,ch*.24),0,0,TAU);c.stroke();
 }

 // Sweeping diagonal wind-sheath S-bands climbing the cone silhouette (thinning & pale on release)
 for(let b=0;b<5;b++){
  const phase=(age*2.3+b*.20)%1;
  c.globalAlpha=alpha*Math.sin(phase*Math.PI)*(release>.2?.42:.58);
  c.strokeStyle=release>.2?'#e8f3ff':(b%2?'#ffffff':'#b5d4ff');c.lineWidth=release>.2?1.8:2.8;c.lineCap='round';
  c.beginPath();
  for(let k=0;k<=8;k++){
   const u=k/8,sx=spineX(cx,age,u),y=baseY-(baseY-cloudY-22)*u,hw=funnelHalfWidth(u,funnelW,bulge);
   const x=sx+Math.sin(u*6.8-age*13+b*1.35)*hw*.92;
   k?c.lineTo(x,y):c.moveTo(x,y);
  }
  c.stroke();
 }

 // Fast orbiting cyclone shards & sparks
 for(let p=0;p<30;p++){
  const u=((p/30+age*1.4)%1),sx=spineX(cx,age,u),py=baseY-(baseY-cloudY-22)*u;
  const rad=funnelHalfWidth(u,funnelW,bulge)*.96,ang=age*15.5+p*1.65;
  c.globalAlpha=alpha*(.88-u*.2);c.fillStyle=p%4===0?'#ffffff':p%4===1?'#bce8ff':p%4===2?'#99a7cf':'#d4c7a8';
  c.save();c.translate(sx+Math.cos(ang)*rad,py+Math.sin(ang)*rad*.25);c.rotate(ang);
  c.fillRect(-2.5,-1,p%3===0?5.5:3.5,2);c.restore();
 }

 // Sculpted Anvil Storm Cloud canopy w/ throat swirl eye, backlit core & forked lightning
 if(arrival>.08){
  const ca=clamp((arrival-.08)/.24)*(1-release),topX=spineX(cx,age,.97),cw=Math.max(.55,funnelW)*(1+bulge*.16);
  const under=[[-66,14,34,'#2b2240'],[-24,18,36,'#33294a'],[24,18,36,'#33294a'],[66,13,33,'#2b2240']];
  const mid=[[-82,0,30,'#493e66'],[80,1,29,'#493e66'],[-50,-14,36,'#625582'],[48,-13,35,'#5d507c'],[0,-26,45,'#786c9a'],[-22,-4,34,'#988db5'],[22,-3,33,'#aca2c7']];
  const crown=[[-34,-18,22,'#c7bfd9'],[30,-16,21,'#c7bfd9'],[0,-14,28,'#ded7ee']];
  for(const [ox,oy,rad,col] of [...under,...mid,...crown]){
   c.globalAlpha=ca*.92;c.fillStyle=col;
   c.beginPath();c.arc(topX+ox*cw,cloudY+oy+Math.sin(age*5.0+ox)*1.4,rad*cw,0,TAU);c.fill();
  }
  // Swirling throat eye ellipse connecting funnel mouth cleanly into the cloud belly
  c.globalAlpha=ca*.58;c.strokeStyle='#dce8ff';c.lineWidth=2.4;
  c.beginPath();c.ellipse(topX,cloudY+14,52*cw,15*cw,0,age*5,age*5+Math.PI*1.65);c.stroke();
  c.globalAlpha=ca*.48;c.fillStyle='#f2eeff';
  c.beginPath();c.ellipse(topX,cloudY-6,38*cw,14*cw,0,0,TAU);c.fill();
  // Forked cloud-to-funnel lightning arcs
  if(Math.sin(age*22)>0.12){
   c.globalAlpha=ca*.92;c.strokeStyle='#fff8c4';c.lineWidth=2.3;
   const lx=topX+Math.sin(age*35)*44*cw,ly=cloudY-4;
   c.beginPath();c.moveTo(lx,ly);c.lineTo(lx-13,ly+16);c.lineTo(lx+8,ly+25);c.lineTo(lx-9,ly+44);
   c.moveTo(lx-13,ly+16);c.lineTo(lx-26,ly+26);c.stroke();
  }
  // Explosive upper-rim breach flash + radiating wind shards on Stage 4 launch
  if(q>=.71&&q<=.84){
   const fq=1-Math.abs((q-.77)/.065);
   c.globalAlpha=fq*.86;c.fillStyle='#f2f9ff';
   c.beginPath();c.arc(topX+s.side*26*cw,cloudY+26,32*Math.max(.35,fq),0,TAU);c.fill();
   c.strokeStyle='#ffffff';c.lineWidth=2.2;
   for(let j=0;j<6;j++){
    const ra=(s.side>0?-.5:2.6)+(j-2.5)*.28,r1=18*fq,r2=48*fq;
    c.beginPath();c.moveTo(topX+Math.cos(ra)*r1,cloudY+24+Math.sin(ra)*r1);
    c.lineTo(topX+Math.cos(ra)*r2,cloudY+24+Math.sin(ra)*r2);c.stroke();
   }
  }
 }
 c.restore();
}
