import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {ADAPTIVE_MOVES,queueAdaptiveAttack,updateAdaptiveAttack,adaptivePoint,drawAdaptiveAttack} from '../dist/adaptive-projectiles.js';
import {stampImpactCrater} from '../dist/impact-craters.js';
import {stampThunderGroove} from '../dist/beam-ground-traces.js';
import {createFighter,moves} from '../dist/engine.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {ashPikachuRestPoint} from '../dist/ash-pikachu-retreat.js';
import {trainerStancesFor} from '../dist/arena-layout.js';
import {duelBody} from '../dist/duel-clearance.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),audio={sfx(){},cue(){},synth(){},cry(){},duck(){},dash(){}},shots=[];
function setup(ids=[6,9]){view.arena='champion';view.pokemonOnly=false;const f=ids.map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true}));view.mount(f);view.referenceDuel=true;view.canLowHpMega=view.canMidEvolve=()=>false;f[0].pos={x:180,y:420};f[1].pos={x:360,y:600};for(const p of f)p.hp=p.max=1000;view.updateSprites();return f;}
function snap(){studio.renderCompositeFrame();const c=createCanvas(540,960);c.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push(c);}
let [actor,target]=setup();
for(const name of Object.keys(ADAPTIVE_MOVES)){
 const move=moves.find(m=>m.name===name);if(!move)continue;const beforeHP=[actor.hp,target.hp],from={x:180,y:400};queueAdaptiveAttack(view,{actor,target,move,dodge:false},from,target.pos,'#a8b8e8',330);const e=view.effects.at(-1),p=adaptivePoint(e,.5),straight={x:(e.origin.x+e.goal.x)/2,y:(e.origin.y+e.goal.y)/2};
 assert(Math.hypot(p.x-straight.x,p.y-straight.y)>5,name+' has meaningful curvature');
 assert.deepEqual(adaptivePoint(e,0),e.origin);const end=adaptivePoint(e,1);assert(Math.hypot(end.x-e.goal.x,end.y-e.goal.y)<.001);
 const goal={...e.goal};view.clock=e.start+.1;target.pos.x+=15;updateAdaptiveAttack(view,e,1/60);assert(e.goal.x>goal.x,'Adapts to defender footwork');target.pos.x-=15;
 const c=createCanvas(540,960);assert(drawAdaptiveAttack(c.getContext('2d'),e,.3,view));assert(c.getContext('2d').getImageData(0,0,540,960).data.some((v,i)=>i%4===3&&v>0));assert.deepEqual([actor.hp,target.hp],beforeHP);
 queueAdaptiveAttack(view,{actor,target,move,dodge:true},from,target.pos,'#a8b8e8',330);const miss=view.effects.at(-1),locked={...miss.goal};target.pos.x+=60;updateAdaptiveAttack(view,miss,1/60);assert.deepEqual(miss.goal,locked,'A miss never becomes a homing hit');target.pos.x-=60;
}
// These are tested in the actual world render, rather than drawing the scar helpers alone.
[actor,target]=setup();view.draw(0);const before=Buffer.from(view.entranceCtx.getImageData(0,0,540,960).data);
stampImpactCrater(view,{x:270,y:490},1,target);stampThunderGroove(view,{actor,target,move:moves.find(m=>m.name==='thunder'),dodge:false,mult:1});view.draw(0);
assert(view.craterLayer&&view.beamGrooveLayer,'Both persistent world layers are mounted');assert(!Buffer.from(view.entranceCtx.getImageData(0,0,540,960).data).equals(before),'Scars alter the live world render');
assert(view.craterLayer.getContext('2d').getImageData(0,0,540,960).data.some((v,i)=>i%4===3&&v>0));assert(view.beamGrooveLayer.getContext('2d').getImageData(0,0,540,960).data.some((v,i)=>i%4===3&&v>0));snap();
const retained=view.craterMarks.length;view.clock+=40;view.draw(0);assert.equal(view.craterMarks.length,retained,'Scars last through the match');
for(const name of ['shadow-ball','aura-sphere','sludge-bomb','energy-ball','fire-blast']){
 [actor,target]=setup();let captured=false;
 await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name===name),damage:29,mult:1,dodge:false,crit:false},{view,audio,rng:()=>.5,valid:()=>true,log(){},wait:async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++){view.draw(1/60);const e=view.effects.findLast(e=>e.kind==='adaptive-projectile');if(!captured&&e&&(view.clock-e.start)/e.travel>.45&&(view.clock-e.start)/e.travel<.8){snap();captured=true;}}}});
 assert(captured,name+' uses the adaptive projectile in the live battle');assert.equal(target.hp,971);
}
[actor,target]=setup();await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name==='hyper-beam'),damage:29,mult:1,dodge:false,crit:false},{view,audio,rng:()=>.5,valid:()=>true,log(){},wait:async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++)view.draw(1/60);}});assert(view.beamGrooves.some(m=>m.samples.length>0));assert(view.beamGrooveLayer);snap();
const f=setup([25,9]),rest=ashPikachuRestPoint(view,f[0]),feet=trainerStancesFor(view)[0].feet,b=duelBody(f[0]);assert(rest.x>feet.x+20&&rest.x<feet.x+35);assert(Math.abs(rest.y+b.y-f[0].pos.y-(feet.y-8))<.001,'Visible body, not padded image box, sits beside Ash');
const gallery=createCanvas(1080,960);shots.forEach((s,i)=>gallery.getContext('2d').drawImage(s,(i%4)*270,Math.floor(i/4)*480,270,480));fs.writeFileSync('D:/pokemon-reference/adaptive-ground-v104.png',gallery.toBuffer('image/png'));
console.log('PASS: curved/adaptive typed trajectories, misses stay misses, five live projectile integrations, persistent crater/lightning/beam layers actually render, exact damage, and Pikachu rests beside Ash by visible body bounds.');
