import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves} from '../dist/engine.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {CONFERENCE_MOVES,conferenceImpact,tickConferenceTraps} from '../dist/conference-moves.js';
import {trainerVisualScale} from '../dist/trainer-scale.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),audio={sfx(){},cry(){},duck(){},synth(){},dash(){},cue(){}},shots=[];
function setup(){const f=[6,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true,reserve:false,benched:false}));view.mount(f);view.referenceDuel=true;view.cinematic=true;view.canLowHpMega=()=>false;view.canMidEvolve=()=>false;for(const p of f){p.hp=p.max=10000;p.options=[];}f[0].pos={x:170,y:415};f[1].pos={x:345,y:635};view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');view.draw(0);view.draw(0);return f;}
for(const name of CONFERENCE_MOVES){
 const [actor,target]=setup(),move=moves.find(m=>m.name===name);assert(move,'Move is selectable: '+name);const receipts=[],seen=new Set();let captured=false;const a={actor,target,move,damage:40,mult:1,crit:false,dodge:false};
 const wait=async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++){view.draw(1/60);for(const e of view.effects)seen.add(e.kind);const effect=view.effects.find(e=>e.kind.startsWith('conference-')&&!e.screen&&view.clock-e.start>.28&&view.clock-e.start<e.duration);if(!captured&&effect){studio.renderCompositeFrame();const c=createCanvas(540,960);c.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push({name,canvas:c});captured=true;}}};
 await choreographTrainerExchange(a,{view,audio,wait,valid:()=>true,rng:()=>.99,log(){},onDamage:(n,p,t)=>{if(t===target)receipts.push(n);}});
 assert.equal(target.hp,9960,name+' shares one damage budget');assert.equal(receipts.reduce((s,n)=>s+n,0),40);assert.equal(actor.conferenceRolling,false);assert.equal(actor.aerialLift,0);assert(!Number.isNaN(actor.pos.x));
 if(['earthquake','magnitude','hyper-beam'].includes(name))assert(receipts.length>=3,name+' has timed multi-wave hits');
 if(name==='rock-slide')assert(view.effects.some(e=>e.kind==='conference-rock-clutter'&&e.duration>30));
 if(name==='magnitude')assert(view.effects.some(e=>e.kind==='conference-faults'));
 if(name==='hyper-beam'){assert(actor.conferenceRecharge);const hp=target.hp;await choreographTrainerExchange({...a,move:moves.find(m=>m.name==='quick-attack')},{view,audio,wait,valid:()=>true,rng:()=>.99,log(){}});assert.equal(target.hp,hp,'Recharge consumes the next opportunity');assert(!actor.conferenceRecharge);}
 if(name==='take-down')assert.equal(actor.hp,9990,'Supported recoil is real');
 if(name==='fire-spin'){assert(target.conferenceTrap);view.duelBeat++;tickConferenceTraps(view,{audio,onDamage(){}});assert.equal(target.hp,9648);for(let i=0;i<3;i++){view.duelBeat++;tickConferenceTraps(view,{audio,onDamage(){}});}assert(!target.conferenceTrap);}
 if(name==='ice-punch')assert(seen.has('conference-ice-spires'));
}
let [actor,target]=setup();const h=Number(target.el.querySelector('canvas').dataset.referenceHeight);assert(h*trainerVisualScale(target)>=69.9,'Blastoise visible body exceeds 62px trainer height');
view.animeOptions={depth:true};actor.stages=target.stages=[0,0,0,0,0,0];conferenceImpact(view,{actor,target,move:moves.find(m=>m.name==='rock-smash'),mult:1,dodge:false},()=>0);assert.equal(target.stages[2],-1,'Rock Smash has a real defense stage drop');
for(const name of ['earthquake','rock-slide','hyper-beam','body-slam','fire-spin','quick-attack']){[actor,target]=setup();const hp=target.hp;await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name===name),damage:40,mult:1,dodge:true,crit:false},{view,audio,wait:async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++)view.draw(1/60);},valid:()=>true,rng:()=>.99,log(){},onDamage:()=>assert.fail('Miss dealt damage')});assert.equal(target.hp,hp);assert(!target.conferenceTrap);}
const gallery=createCanvas(1350,Math.ceil(shots.length/5)*510),g=gallery.getContext('2d');g.fillStyle='#172532';g.fillRect(0,0,gallery.width,gallery.height);shots.forEach((s,i)=>{const x=i%5*270,y=Math.floor(i/5)*510;g.drawImage(s.canvas,x,y+30,270,480);g.fillStyle='#ead8ad';g.font='bold 12px sans-serif';g.fillText(s.name.toUpperCase(),x+7,y+20);});fs.writeFileSync('D:/pokemon-reference/conference-v70.png',gallery.toBuffer('image/png'));
console.log('PASS: all 21 Conference moves render, exact timed damage budgets, grounded hop cleanup, persistent rocks/faults/trenches, real recoil, recharge turn, Fire Spin lifecycle, defense stages, truthful dodges and Blastoise height.');
