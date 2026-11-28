import assert from 'node:assert/strict';
import fs from 'node:fs';
import {view} from './test-trainer-native.mjs';
import {createFighter,moves} from '../dist/engine.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json','utf8')),audio={sfx(){},cry(){},duck(){},synth(){},dash(){},cue(){}};
for(const missMove of ['thunderbolt','surf','tackle'])for(const nextMove of ['tackle','water-pulse']){
 const fighters=[25,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true,reserve:false,benched:false}));view.mount(fighters);view.referenceDuel=true;view.cinematic=true;view.canLowHpMega=()=>false;view.canMidEvolve=()=>false;for(const p of fighters){p.hp=p.max=1000;p.options=[];}const [actor,target]=fighters;let dodgeTime=null,nextStart=null,damageCalls=0;const waits=[];
 const ctx={view,audio,valid:()=>true,rng:()=>.99,log(text){if(text.endsWith('dodges!'))dodgeTime=view.clock;if(text.includes(' uses ')&&dodgeTime!==null)nextStart=view.clock;},onDamage(){damageCalls++;},wait:async ms=>{waits.push({at:view.clock,ms});for(let i=0;i<Math.ceil(ms/1000*60);i++)view.draw(1/60);}};
 await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name===missMove),damage:40,mult:1,crit:false,dodge:true},ctx);
 assert.equal(target.hp,1000);assert.equal(damageCalls,0);assert.equal(view.duelDodgeFollowup,true);assert.equal(view.clock,dodgeTime,'No recovery pause after dodge outcome');
 const finish=view.clock;await choreographTrainerExchange({actor:target,target:actor,move:moves.find(m=>m.name===nextMove),damage:20,mult:1,crit:false,dodge:false},ctx);
 assert.equal(nextStart,finish,'Next attack begins immediately without formation delay');assert.equal(actor.hp,980);assert.equal(target.hp,1000);assert.equal(view.duelDodgeFollowup,false,'Follow-up shortcut is consumed once');
 view.mount(fighters);assert.equal(view.duelDodgeFollowup,false,'Stop/replay clears the shortcut');
}
console.log('PASS: immediate follow-up after physical/projectile/Surf dodge, both next actors and move ranges, no miss damage, one-shot pacing flag and reset.');
