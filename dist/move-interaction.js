import {queueAttackPresence} from './attack-presence.js?v=116';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const REACTION_PROFILES={normal:[8,.26,'recoil'],fire:[7,.29,'flinch'],water:[6,.32,'push'],electric:[4,.28,'stutter'],grass:[7,.25,'lash'],ice:[3,.34,'shiver'],fighting:[10,.26,'recoil'],poison:[4,.32,'shudder'],ground:[9,.34,'settle'],flying:[8,.3,'buffet'],psychic:[5,.32,'sway'],bug:[5,.23,'lash'],rock:[9,.32,'settle'],ghost:[5,.3,'sway'],dragon:[10,.34,'recoil'],dark:[8,.25,'flinch'],steel:[7,.22,'lash'],fairy:[4,.3,'sway']};
export function beginMoveStance(view,a,duration){
 if(!view.trainerMode||view.cinematic===false)return;
 const sign=a.target.pos.x>=a.actor.pos.x?1:-1;
 a.actor.movePose={kind:'anticipate',start:view.clock,duration:Math.max(.05,duration/1000),sign,type:a.move.type,physical:a.move.category==='physical',weight:clamp(a.move.power/120,.4,1)};
 queueAttackPresence(view,a,'windup',duration);
 if(!a.dodge)a.target.movePose={kind:'brace',start:view.clock,duration:Math.max(.05,duration/1000),sign:-sign,type:a.move.type};
}
export function beginMoveRelease(view,a){if(!view.trainerMode||view.cinematic===false)return;a.actor.movePose={kind:'release',start:view.clock,duration:.16,sign:a.target.pos.x>=a.actor.pos.x?1:-1,type:a.move.type,physical:a.move.category==='physical'};queueAttackPresence(view,a,'release');}
export function beginHitReaction(view,a){
 if(!view.trainerMode||view.cinematic===false||a.dodge||a.mult<=0)return;
 queueAttackPresence(view,a,'hit');
 const profile=REACTION_PROFILES[a.move.type]||REACTION_PROFILES.normal;
 if(a.target.hp>0&&a.target.hp/a.target.max<=.25)a.target.clutchRecoverAt=view.clock+profile[1];
 a.target.movePose={kind:'hit',start:view.clock,duration:profile[1],sign:a.target.pos.x>=a.actor.pos.x?1:-1,type:a.move.type,weight:clamp(a.move.power/110,.35,1)};
}
function clutchPose(view,p){
 if(!view.trainerMode||view.cinematic===false||p.hp<=0||p.hp/p.max>.25||p.charge||p.action||p.motion||p.burrowing||(p.aerialLift||0)>18||(p.surfLift||0)>1)return;
 const weight=1-p.hp/p.max/.25,breath=Math.sin(view.clock*5+(p.slot||0));p.reactY=1+breath*(.008+weight*.012);p.reactX=1-breath*.004;p.hitLean=breath*weight*.65;
 if(p.clutchRecoverAt!=null){const age=view.clock-p.clutchRecoverAt;if(age>=0&&age<.34){const q=Math.sin(age/.34*Math.PI);p.reactY-=q*.035;p.hitLean+=q*1.8;}else if(age>=.34)p.clutchRecoverAt=null;}
}
export function updateMovePose(view,p){
 p.hitLean=0;p.reactX=p.reactY=1;const pose=p.movePose;
 if(!pose){clutchPose(view,p);return;}
 const t=(view.clock-pose.start)/pose.duration;
 if(t>=1||p.hp<=0&&!p.ashFaintPending&&view.clock>=(p.faintAt||0)||!view.trainerMode||view.cinematic===false){p.movePose=null;clutchPose(view,p);return;}
 if(t<0||(p.aerialLift||0)>30||(p.surfLift||0)>10)return;
 const q=Math.max(0,t),envelope=Math.sin(q*Math.PI);
 if(pose.kind==='anticipate'){p.hitLean=-pose.sign*(pose.physical?6:3.5)*envelope;p.reactY=1+envelope*(pose.physical?-.045:.018);p.reactX=1-envelope*.018;return;}
 if(pose.kind==='brace'){p.hitLean=-pose.sign*2*envelope;return;}
 if(pose.kind==='release'){p.hitLean=pose.sign*(pose.physical?8:5)*envelope;p.reactX=1+envelope*.025;p.reactY=1-envelope*.025;return;}
 const [angle,,style]=REACTION_PROFILES[pose.type]||REACTION_PROFILES.normal,fall=(1-q)**1.6;
 const wave=style==='stutter'?Math.sin(q*Math.PI*10):['shiver','shudder','buffet','sway'].includes(style)?Math.sin(q*Math.PI*3):Math.sin(Math.min(1,q*2)*Math.PI)*.8+.2;
 p.hitLean=pose.sign*angle*1.35*pose.weight*wave*fall;
 const compression=['recoil','settle','lash'].includes(style)?Math.sin(Math.min(1,q*3)*Math.PI)*.07*pose.weight:0;
 p.reactX=1+compression*.65;p.reactY=1-compression;
}
