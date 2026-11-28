import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {applySupportedRecoil,stampImpactCrater} from '../dist/impact-craters.js';
import {literalTravel} from '../dist/literal-attacks.js';
import {createFighter,moves} from '../dist/engine.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {floodSurfaceOffset,floodLayers,drawLayeredFlood,FLOOD_TRAVEL,FLOOD_DURATION,floodCrestAt} from '../dist/flood-motion.js';
import {trainerSpriteRect} from '../dist/trainer-duel.js';
import {trainerVisualScale} from '../dist/trainer-scale.js';
import {trainerNeedsShield,drawTrainerShields} from '../dist/trainer-shields.js';
assert(FLOOD_TRAVEL>=1300&&FLOOD_DURATION>=2300,'Water pacing should be slower than the previous short sweep');
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json','utf8')),audio={sfx(){},cry(){},duck(){},synth(){},dash(){}};
let actor,target,receipts=[],impact=null,jointDrift=0,waitingChecks=0,ridingChecks=0,pictures=[],captureWave=null;
function setup(){const fighters=[25,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true,reserve:false,benched:false}));view.mount(fighters);view.referenceDuel=true;view.arena='autumn';view.drawArena();view.cinematic=true;view.ending=false;view.phaseTransition=false;view.canLowHpMega=()=>false;view.canMidEvolve=()=>false;[actor,target]=fighters;actor.pos={x:180,y:470};target.pos={x:350,y:625};actor.hp=actor.max=target.hp=target.max=1000;target.options=[];receipts=[];impact=null;jointDrift=0;waitingChecks=0;ridingChecks=0;view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');return fighters;}
function capture(label){studio.renderCompositeFrame();const c=createCanvas(540,960);c.getContext('2d').drawImage(studio.canvas.native,0,0);pictures.push({label,canvas:c});}
async function wait(ms){for(let i=0;i<Math.ceil(ms/1000*60);i++){
 view.draw(1/60);const carry=view.floodCarry;
 if(carry){
 assert.equal(target.surfLift||0,0,'Defender is battered at the base, never raised onto the tide');
 const origin=carry.origins.find(r=>r.p===actor)?.pos,landing=carry.landings.find(r=>r.p===actor)?.pos;
 if(origin&&landing){const travelled=Math.abs(actor.pos.y-origin.y),remaining=Math.abs(actor.pos.y-landing.y);if(travelled>35&&remaining>55){assert(actor.surfLift>=20&&actor.surfLift<=24,'Attacker rides the gently raised main wave');const t=(view.clock-carry.wave.start)/carry.wave.duration;assert(Math.abs(floodCrestAt(carry.wave,t,actor.pos.x,1)+floodSurfaceOffset(carry.wave,t,1)-(actor.pos.y+20-actor.surfLift))<.01,'The existing full-width roller supports the surfing feet');const rect=trainerSpriteRect(actor);assert(Math.abs(rect.y-(actor.pos.y-112*trainerVisualScale(actor)-actor.surfLift))<.01,'Recording uses the same elevated sprite position');assert.equal(actor.el.classList.contains('surfing'),true);}}
 const offsets=carry.origins.map(({p,pos})=>(p.pos.y-pos.y)*carry.direction);assert(offsets.every(n=>n>=-.01),'Both riders must move downstream');jointDrift=Math.max(jointDrift,Math.min(...offsets));
  for(const {p,pos} of carry.origins){const crest=floodCrestAt(carry.wave,(view.clock-carry.wave.start)/carry.wave.duration,p.pos.x,0),frontDistance=carry.direction*(crest-(pos.y+20));if(frontDistance<=(p===carry.actor?90:0)){waitingChecks++;assert(Math.abs(p.pos.y-pos.y)<.1,'No forward movement before water pickup');}else if(Math.abs(p.pos.y-carry.endY)>1){ridingChecks++;assert(carry.direction*(p.pos.y+20-crest)<=.1,'Rider must remain behind the visible crest, never outrun it');}} }
 const flood=view.effects.find(e=>e.kind==='reference-flood');if(captureWave&&flood&&(view.clock-flood.start)/flood.duration>.52){capture(captureWave);captureWave=null;}
 for(const p of [actor,target]){assert(p.pos.x>=48&&p.pos.x<=492);assert(p.pos.y>=(p.floodEdge?216:274)-.1&&p.pos.y<=(p.floodEdge?836:780)+.1);}
}}
const ctx={view,audio,wait,valid:()=>true,rng:()=>.99,log(){},onDamage(n,a,t){receipts.push({n,p:t});impact={...t.pos};}};
setup();actor.pos={x:230,y:310};target.pos={x:310,y:310};actor.action='Attack';view.duelContact={actor,target};view.trainerExchange=true;view.trainerAttack={actor,target,until:99};
assert(trainerNeedsShield(view,0));assert(!trainerNeedsShield(view,1));for(let i=0;i<20;i++)view.draw(1/60);capture('FLAT HONEYCOMB SHIELD');
const probe=createCanvas(540,960),context=probe.getContext('2d');let ellipses=0,strokes=0;const spy=new Proxy(context,{get:(o,k)=>typeof o[k]==='function'?(...args)=>{if(k==='ellipse')ellipses++;if(k==='stroke')strokes++;return o[k](...args);}:o[k],set:(o,k,v)=>{o[k]=v;return true;}});drawTrainerShields(spy,view);assert.equal(ellipses,0);assert.equal(strokes,19,'Shield is a compact cluster of hexagons');
target.pos={x:330,y:650};assert(!trainerNeedsShield(view,0),'One close Pokémon must not activate a shield');view.effects=[{kind:'reference-flood',start:view.clock,duration:5,from:actor.pos,to:target.pos}];assert(!trainerNeedsShield(view,0),'A distant field wave alone must not activate a shield');
target.pos={x:280,y:315};view.trainerRecall={team:0};assert(!trainerNeedsShield(view,0));drawTrainerShields(context,view);assert.deepEqual(view.trainerShieldStates,[],'Tactical recalls clear shields immediately');view.trainerRecall=null;view.trainerExchange=false;assert(!trainerNeedsShield(view,0));
const e={from:{x:270,y:350},to:{x:270,y:680},muddy:true};assert.equal(floodLayers(e,.1).filter(l=>l.active).length,1);assert.equal(floodLayers(e,.23).filter(l=>l.active).length,2);const layers=floodLayers(e,.6);assert.equal(layers.filter(l=>l.active).length,4);assert(Math.abs(layers[0].head-layers[1].head)>30);assert(Math.abs(layers[1].head-layers[2].head)>30);
const brown=createCanvas(540,960);drawLayeredFlood(brown.getContext('2d'),e,.6);const data=brown.getContext('2d').getImageData(18,186,504,678).data;let sediment=0,cyan=0;for(let i=0;i<data.length;i+=4)if(data[i+3]>70){if(data[i]>data[i+1]&&data[i+1]>data[i+2])sediment++;if(data[i+2]>data[i]+25)cyan++;}assert(sediment>15000);assert.equal(cyan,0);
for(const name of ['surf','muddy-water']){
 setup();target.options=[moves.find(m=>m.name==='hyper-beam')];captureWave=name==='surf'?'SURF · SUCCESSIVE ROLLERS':'MUDDY WATER · BROWN ROLLERS';
 await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name===name),damage:40,mult:1,crit:false,dodge:false},{...ctx,rng:()=>0});
 const hit=view.effects.find(e=>e.kind==='element-impact');assert(hit&&Math.hypot(hit.to.x-impact.x,hit.to.y-impact.y)<.1,'The hit lands at the carried target position');
 assert(view.floodCarry,'Water continues after damage resolution');await wait(2500);
 assert.equal(actor.hp,1000,'Caster rides the wave without taking its damage');assert.equal(target.hp,960);assert.equal(receipts.length,3);assert(receipts.every(r=>r.p===target));assert.deepEqual(receipts.map(r=>r.n),[14,13,13]);assert(waitingChecks>10&&ridingChecks>10,'The sequence must include both waiting for the crest and riding it');assert(jointDrift>=28,'Both Pokémon visibly flow with the water');assert(actor.pos.y>=835&&target.pos.y>=835,'Both riders must land at the bottom edge');

}
setup();view.referenceDuel=false;await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name==='surf'),damage:20,mult:1,crit:false,dodge:false},ctx);assert.equal(actor.hp,1000);assert.equal(target.hp,980);assert(jointDrift>20,'Surf keeps the wave carry when reference choreography is off');
setup();actor.pos={x:180,y:625};target.pos={x:350,y:470};await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name==='surf'),damage:20,mult:1,crit:false,dodge:false},ctx);await wait(2500);assert(actor.pos.y<=217&&target.pos.y<=217,'An upward wave carries both riders to the top edge');assert.equal(actor.hp,1000);assert.equal(target.hp,980);
setup();let overlapping=false,waterCue=false;audio.cue=(name)=>{if(name==='surf-rush')waterCue=true;};
await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name==='surf'),damage:40,mult:1,crit:false,dodge:false},ctx);
assert(view.floodCarry);const waterStart=view.floodCarry.start;
await choreographTrainerExchange({actor:target,target:actor,move:moves.find(m=>m.name==='water-pulse'),damage:12,mult:1,crit:false,dodge:false},{...ctx,wait:async ms=>{if(view.floodCarry&&view.trainerAttack?.actor===target)overlapping=true;await wait(ms);}});
assert(overlapping,'A follow-up ranged attack starts while wave carry is active');assert(waterCue);assert.equal(actor.hp,988);assert.equal(target.hp,960);assert(view.clock>waterStart);await wait(2500);assert.equal(view.floodCarry,null);
setup();const ground=view.bg.getImageData(0,0,540,960).data.slice();stampImpactCrater(view,target.pos,1);const damaged=view.bg.getImageData(0,0,540,960).data;assert(Buffer.from(ground).equals(Buffer.from(damaged)),'Craters do not permanently alter the arena');assert(view.effects.some(e=>e.kind==='impact-crater'));view.draw(1/60);capture('HEAVY IMPACT · CRATER');
assert(literalTravel({name:'vine-whip'})<=200);
for(const [name,n] of [['flare-blitz',30],['wild-charge',22],['head-smash',45]]){actor.hp=1000;assert.equal(applySupportedRecoil(view,{actor,target,move:{name},mult:1,dodge:false},90,audio,()=>{}),n);assert.equal(actor.hp,1000-n);}
actor.hp=5;assert.equal(applySupportedRecoil(view,{actor,target,move:{name:'double-edge'},mult:1,dodge:false},90,audio,()=>{}),5);assert.equal(actor.hp,0,'Recoil can faint its user');
actor.hp=100;assert.equal(applySupportedRecoil(view,{actor,target,move:{name:'double-edge'},mult:0,dodge:false},90,audio,()=>{}),0);assert.equal(actor.hp,100);
for(const [dodge,mult,damage,expected] of [[true,1,40,0],[false,0,40,0],[false,1,2,2],[false,1,1,1]]){
 setup();let strikes=0;await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name==='muddy-water'),damage,mult,crit:false,dodge},{...ctx,onStrike(){strikes++;}});assert.equal(target.hp,1000-expected);assert.equal(actor.hp,1000);assert.equal(strikes,1,'Water pulses must share one attack/ability trigger');assert.equal(receipts.reduce((sum,r)=>sum+r.n,0),expected);
}
view.mount(view.fighters);assert.equal(view.floodCarry,null);assert(view.fighters.every(p=>p.surfLift===0&&p.surfLean===0),'Stop/mount clears riding pose');assert.deepEqual(view.trainerShieldStates,[]);
const sheet=createCanvas(2160,1010),c=sheet.getContext('2d');c.fillStyle='#111926';c.fillRect(0,0,2160,1010);pictures.forEach(({label,canvas},i)=>{c.drawImage(canvas,i*540,50);c.fillStyle='#ead2a0';c.font='bold 15px sans-serif';c.fillText(label,i*540+16,31);});fs.writeFileSync('D:/pokemon-reference/layered-water-v44.png',sheet.toBuffer('image/png'));
console.log('PASS: budgeted triple water hits, low-damage/miss/immunity and one-strike safety, rider on wave body/defender at front, flat 19-cell shield, strict close engaged-pair trigger, no recall/distant-wave activation, staggered wave layers, brown sediment, both riders carried, opponent-only damage, impact at carried position, bounds and reset.');
