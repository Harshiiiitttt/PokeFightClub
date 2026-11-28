import {spriteKey} from './sprite-form.js?v=116';
// Posture tags apply to sprite assets, not to every Pokémon that has the Flying type.
// Grounded idle poses such as Charizard, Pidgeot, Dragonite, Noctowl and Rowlet stay planted.
const NATIVE_AIRBORNE=new Set([41,42,130,142,144,145,146,169,193,207,226,227,249,250,267,278,284,291,334,373,384,414,415,416,425,426,468,472,479,527,528,561,587,641,642,645,663,666,714,715,717,774,797,905,993]);
const CLASSIC_AIRBORNE=new Set([...NATIVE_AIRBORNE,17,279,333,567,581,628,630,823]);
export function hasAirborneIdle(view,p){
 if(!p.types?.includes('flying'))return false;
 const form=spriteKey(p),entry=view.pmd?.[form],override=entry?.idleFlight;
 if(typeof override==='boolean')return override;
 if(form==='mega-6')return true;
 if(/landorus.*therian/i.test(p.name||'')||/therian.*645|645.*therian/i.test(form))return false;
 const idle=entry?.anims?.Idle,native=view.style!=='gba'&&idle&&view.images?.['pmd-'+form+'-'+idle.name]?.width;
 return (native?NATIVE_AIRBORNE:CLASSIC_AIRBORNE).has(p.id);
}
export function updateIdleFlight(view,p){
 const previous=p._idleHoverValue||0,owned=previous>0&&Math.abs((p.aerialLift||0)-previous)<.01;
 const controlled=!!p.aerialMotion||p.flyingHigh||p.burrowing||(view.activeHurricane?.target===p&&!view.activeHurricane.miss)||((p.aerialLift||0)>0&&!owned);
 p.idleFlight=false;
 if(controlled){p._idleHoverValue=0;return;}
 const wet=view.floodCarry?.riders?.includes(p),allowed=view.trainerMode&&(p.hp>0||p.beamPush)&&!p.reserve&&!p.benched&&!p.entranceHidden&&p.retiredAt===undefined&&!wet&&hasAirborneIdle(view,p);
 if(!allowed){if(owned)p.aerialLift=0;p._idleHoverValue=0;return;}
 const phase=(p.id||0)*.61+(p.slot||0),lift=12+(view.cinematic===false?0:Math.sin((view.clock||0)*2.1+phase)*1.15);
 p.aerialLift=lift;p._idleHoverValue=lift;p.idleFlight=true;
}
export function flightShadow(p){
 if(p.idleFlight)return{scale:.56,opacity:.52};
 const lift=p.aerialLift||0;return{scale:Math.max(.32,1-lift/115),opacity:Math.max(.26,1-lift/105)};
}
