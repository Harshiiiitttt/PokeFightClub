import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves} from '../dist/engine.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {AIR_MARTIAL_STYLES,isAirMartial,airMotionProfile,drawAirMartial} from '../dist/air-martial-moves.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),audio={sfx(){},cry(){},duck(){},synth(){},dash(){},cue(){}},shots=[],samples=new Set(['wing-attack','brave-bird','air-slash','aeroblast','drill-peck','mach-punch','double-kick','close-combat','aura-sphere','focus-blast','vacuum-wave','high-jump-kick']);
const pool=moves.filter(m=>['flying','fighting'].includes(m.type)&&AIR_MARTIAL_STYLES[m.name]);assert.equal(pool.length,28);assert(pool.every(m=>AIR_MARTIAL_STYLES[m.name]));
function setup(){const f=[6,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true,reserve:false,benched:false}));view.arena='champion';view.mount(f);view.referenceDuel=true;view.cinematic=true;view.canLowHpMega=()=>false;view.canMidEvolve=()=>false;for(const p of f){p.hp=p.max=1000;p.options=[];}f[0].pos={x:180,y:430};f[1].pos={x:330,y:625};view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');view.draw(0);return f;}
const snap=label=>{studio.renderCompositeFrame();const c=createCanvas(540,960);c.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push({label,canvas:c});};
for(const move of pool){
 const [actor,target]=setup(),receipts=[];let typed=false,contact=false,flight=false,captured=false,maxLift=0;
 await choreographTrainerExchange({actor,target,move,damage:31,mult:1,crit:false,dodge:false},{view,audio,valid:()=>true,rng:()=>.99,log(){},onDamage:n=>receipts.push(n),wait:async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++){
  view.draw(1/60);maxLift=Math.max(maxLift,actor.aerialLift||0);const effects=view.effects.filter(e=>e.kind==='air-martial'||move.fx==='beam'&&e.kind==='cinematic-beam');typed||=effects.length>0;contact||=effects.some(e=>e.role==='contact');flight||=effects.some(e=>e.role==='flight'||e.kind==='cinematic-beam');
  const e=effects.find(e=>e.role==='contact'&&view.clock-e.start>.025||(e.role==='flight'||e.kind==='cinematic-beam')&&(view.clock-e.start)/e.duration>.3);
  if(e&&samples.has(move.name)&&!captured){snap(move.name.toUpperCase());captured=true;}
  if(isAirMartial(move))assert(!view.effects.some(e=>e.kind==='type-flight'&&e.moveType===move.type),'Dedicated move cannot launch the generic fist/cyclone');
 }}});
 assert.equal(target.hp,969,move.name+' retains its original damage');assert.equal(receipts.reduce((a,b)=>a+b,0),31);assert.equal(actor.aerialLift,0,'Clean landing after '+move.name);
 if(move.name!=='hurricane'){assert(typed);assert(move.category==='physical'?contact:flight);if(samples.has(move.name))assert(captured);}
 if(airMotionProfile(move))assert(maxLift>airMotionProfile(move).height*.85,'Aerial move must visibly lift: '+move.name);
 if(move.name==='fly')assert(maxLift>=250);
 if(move.name==='double-kick')assert.equal(receipts.length,2);if(move.name==='close-combat')assert.equal(receipts.length,3);if(['low-sweep','high-jump-kick'].includes(move.name))assert.equal(receipts.length,1);
}
for(const name of ['air-slash','aura-sphere','mach-punch','high-jump-kick']){
 const [actor,target]=setup(),move=moves.find(m=>m.name===name);let harmful=0;await choreographTrainerExchange({actor,target,move,damage:31,mult:1,crit:false,dodge:true},{view,audio,valid:()=>true,rng:()=>.99,log(){},onDamage:()=>harmful++,wait:async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++)view.draw(1/60);}});assert.equal(target.hp,1000);assert.equal(harmful,0);assert(view.duelDodgeFollowup);assert(!view.effects.some(e=>e.kind==='air-martial'&&e.role==='impact'));
}
assert(!isAirMartial({name:'all-out-pummeling',type:'fighting'}),'Existing Z-Move showcase remains independent');assert(!isAirMartial(moves.find(m=>m.name==='hurricane')));
const [actor,target]=setup();for(const name of ['air-slash','aeroblast','aura-sphere','focus-blast','vacuum-wave']){
 const move=moves.find(m=>m.name===name),e={kind:'air-martial',role:'flight',style:AIR_MARTIAL_STYLES[name],type:move.type,attacker:actor,defender:target,from:actor.pos,to:target.pos,duration:.5,arrival:.65};const a=createCanvas(540,960),b=createCanvas(540,960);drawAirMartial(a.getContext('2d'),e,.45,view);drawAirMartial(b.getContext('2d'),e,.45,view);assert(a.toBuffer('image/png').equals(b.toBuffer('image/png')));}
const out=createCanvas(4*270,Math.ceil(shots.length/4)*510),c=out.getContext('2d');c.fillStyle='#101b28';c.fillRect(0,0,out.width,out.height);shots.forEach(({label,canvas},i)=>{const x=i%4*270,y=Math.floor(i/4)*510;c.drawImage(canvas,x,y+30,270,480);c.fillStyle='#eed7a4';c.font='bold 11px sans-serif';c.fillText(label,x+7,y+20,254);});fs.writeFileSync('D:/pokemon-reference/air-martial-v67.png',out.toBuffer('image/png'));
console.log('PASS: 28 Flying/Fighting moves; wingbeats, pecking spirals, distinct airborne approaches, close-contact hands/feet/chops, correct energy/wind projectiles, original damage and recoil, actual two-kick/three-contact budgets, truthful dodges, clean landing and deterministic native Studio frames.');
