import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves,chooseAttack} from '../dist/engine.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {drawDuelWeather} from '../dist/duel-showcase.js';
import {arenaCatalog} from '../dist/arena-catalog.js';
import {beamSweepContact,beamProfile} from '../dist/cinematic-beams.js';
import {chooseAnimeAttack,initAnimeBattle} from '../dist/anime-mechanics.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),audio={sfx(){},synth(){},cue(){},cry(){},duck(){},dash(){}},shots=[];
function setup(){view.arena='kalos-river';const f=[6,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true}));view.mount(f);view.referenceDuel=true;view.cinematic=true;view.canLowHpMega=view.canMidEvolve=()=>false;initAnimeBattle(view,{depth:false});for(const p of f){p.hp=p.max=1000;p.options=[];}f[0].pos={x:175,y:420};f[1].pos={x:350,y:620};view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');view.draw(0);return f;}
// Draw the actual weather renderer for every map. No long axis lines may return.
let arcs=0,sparks=0,previous;
const context=new Proxy({},{get:(_,key)=>key==='moveTo'?(x,y)=>{previous={x,y};}:key==='lineTo'?(x,y)=>{assert(previous);assert(Math.hypot(x-previous.x,y-previous.y)<60,'No map-wide electric grid');previous={x,y};arcs++;}:key==='fillRect'?()=>{sparks++;}:()=>{},set:()=>true});
for(const arena of Object.keys(arenaCatalog))for(const clock of [1,1.1,1.3])drawDuelWeather(context,{trainerMode:true,cinematic:true,arena,clock,duelWeather:{kind:'electric',start:0,until:10,intensity:1}});
assert(arcs>0&&sparks>75,'Localized electric arcs and sparks remain');
const pool=moves.filter(m=>m.fx==='beam'&&m.category!=='physical'&&m.power>0);
for(const move of pool){const [actor,target]=setup(),ticks=[],a={actor,target,move,damage:0,sweepDamage:31,mult:1,crit:false,dodge:true};let caught=false,sawMiss=false,shake=false;
 await choreographTrainerExchange(a,{view,audio,valid:()=>true,rng:()=>.99,log(){},onDamage:n=>ticks.push(n),wait:async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++){view.draw(1/60);const e=view.effects.find(e=>e.kind==='cinematic-beam');if(e){sawMiss ||= !e.target;if(e.target){caught=true;shake ||= view.shake>0;assert.equal(e.target,target);if(move.name==='hyper-beam'&&shots.length===0){studio.renderCompositeFrame();const c=createCanvas(540,960);c.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push(c);}}}}}});
 assert(sawMiss&&caught&&a.sweepHit&&!a.dodge,move.name+' catches its moving defender');assert.equal(target.hp,969,move.name);assert.equal(ticks.reduce((a,b)=>a+b,0),31);assert.equal(ticks.length,3);assert(shake);assert(!target.beamPush&&!actor.beamCast);assert.equal(actor.hp,1000);
}
// Geometry excludes a ray passing beside the body, behind the caster, or below an airborne target.
{const [actor,target]=setup(),e={actor,trackingTarget:target,aim:{x:actor.pos.x,y:800},profile:beamProfile(pool[0],actor)};assert(!beamSweepContact(view,e));target.pos={x:actor.pos.x,y:650};assert(beamSweepContact(view,e));target.aerialLift=350;assert(!beamSweepContact(view,e));target.aerialLift=0;target.pos.y=300;assert(!beamSweepContact(view,e));}
// Immunity and cancellation remain damage-free; a second evade outside the ray stays safe.
for(const scenario of ['immune','cancel','evade','one-hp','sturdy','sash']){const [actor,target]=setup(),a={actor,target,move:pool.find(m=>m.name==='hyper-beam'),damage:0,sweepDamage:1031,mult:scenario==='immune'?0:1,crit:false,dodge:true},ticks=[];let active=true,held=false;
 if(scenario==='one-hp')target.hp=1;if(scenario==='sturdy'||scenario==='sash'){view.animeOptions.depth=true;target.ability=scenario==='sturdy'?'sturdy':null;target.heldItem=scenario==='sash'?'focus-sash':null;}
 await choreographTrainerExchange(a,{view,audio,valid:()=>active,rng:()=>.99,log(){},onDamage:n=>ticks.push(n),wait:async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++){view.draw(1/60);const e=view.effects.find(e=>e.kind==='cinematic-beam');if(e&&scenario==='cancel')active=false;if(e&&scenario==='evade'){target.motion=null;target.pos={x:450,y:350};e.aim={x:70,y:800};}if(target.hp===0&&target.beamPush){assert(target.faintAt>=target.beamPush.end);held=true;}}}});
 if(['immune','cancel','evade'].includes(scenario)){assert.equal(target.hp,1000);assert.equal(ticks.length,0);assert(!a.sweepHit);}else if(scenario==='one-hp'){assert.equal(target.hp,0);assert.equal(ticks.reduce((a,b)=>a+b,0),1);assert(held);}else{assert.equal(target.hp,1);assert.equal(ticks.reduce((a,b)=>a+b,0),999);if(scenario==='sash')assert(target.itemSpent);}
 assert(!actor.beamCast&&!target.beamPush);
}
// The engine retains damage only for Trainer Duel beam misses, including anime-depth/Tera paths.
for(const cfg of [{trainer:true},{},{bossRaid:true}]){const f=setup();for(const p of f){p.options=[pool[0]];p.moves=[pool[0].name];}const a=chooseAttack(f,()=>.2,cfg);if(cfg.trainer){assert(a.dodge&&a.damage===0&&a.sweepDamage>0);}else assert.equal(a.sweepDamage,undefined);}
for(const depth of [false,true]){const f=setup();for(const p of f){p.options=[pool[0]];p.moves=[pool[0].name];p.teraType='normal';}view.animeOptions.depth=depth;const a=chooseAnimeAttack(view,()=>.2,{trainer:true});assert(a.dodge&&a.damage===0&&a.sweepDamage>0);}
if(shots[0])fs.writeFileSync('D:/pokemon-reference/beam-sweep-v87.png',shots[0].toBuffer('image/png'));
console.log('PASS: electric grid removed across 25 maps; all '+pool.length+' beam sweeps catch moving targets, exact 3-pulse budgets, shake/knockback, real ray geometry, immunity, second dodge, Stop, 1-HP carry, Sturdy/Sash and engine/anime reserves.');
