import assert from 'node:assert/strict';
import fs from 'node:fs';import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves} from '../dist/engine.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {startHurricane,updateHurricane,holdHurricaneFaint} from '../dist/hurricane-fx.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),audio={sfx(){},cry(){},duck(){},synth(){},dash(){},cue(){}},shots=[];
function setup(hp=1){const f=[6,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true,reserve:false,benched:false}));view.mount(f);view.referenceDuel=true;view.cinematic=true;view.canLowHpMega=()=>false;view.canMidEvolve=()=>false;for(const p of f){p.hp=p.max=1000;p.options=[];}f[1].hp=hp;view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');view.draw(0);return f;}
for(const initial of [1,9]){
 const [actor,target]=setup(initial),receipts=[],seen=new Set();let maxLift=0,storm=null,airborneKO=false,spied=false,announcedAt=null;
 const snap=label=>{studio.renderCompositeFrame();const c=createCanvas(540,960);c.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push({label,canvas:c});};
 const wait=async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++){
  view.draw(1/60);const s=view.activeHurricane;if(!s)continue;storm=s;const q=(view.clock-s.start)/s.duration;maxLift=Math.max(maxLift,target.aerialLift||0);
  if(target.hp<=0&&q>.2&&q<.9){airborneKO=true;assert(!target.el.classList.contains('fainted'),'No collapsed sprite inside the tornado');assert(!view.stage.classList.contains('faint-active'),'No premature faint notification while airborne');assert(target.faintAt>=s.start+s.duration*.97);}
  if(initial===1){const phase=q>.9?'LANDING':q>.77?'EJECTION':q>.5?'ORBIT':null;if(phase&&!seen.has(phase)){seen.add(phase);snap(phase);}}
  if(!spied&&target.hp<=0&&q>.35&&q<.7){const wc=studio.workCanvas,original=wc.getContext,ctx=original.call(wc,'2d'),alphas=[],source=target.el.querySelector('canvas');wc.getContext=()=>new Proxy(ctx,{get(o,k){if(k==='drawImage')return(...args)=>{if(args[0]===source||args[0]===source.native)alphas.push(o.globalAlpha);return o.drawImage(...args);};return o[k];},set(o,k,v){o[k]=v;return true;}});try{studio.renderCompositeFrame();}finally{wc.getContext=original;}assert(alphas.some(n=>n>.99),'Studio retains full sprite opacity until the actual faint');spied=true;}
 }};
 await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name==='hurricane'),damage:60,mult:1,crit:false,dodge:false},{view,audio,wait,valid:()=>true,rng:()=>.99,log:line=>{if(line.includes('fainted'))announcedAt=view.clock;},onDamage:n=>receipts.push(n)});
 assert(airborneKO,'KO victim keeps moving through the storm');assert(maxLift>=170,'Full climb reaches the cloud throat');assert(storm?.breached&&storm?.slammed,'Victim is ejected and lands');assert(announcedAt>=storm.start+storm.duration*.97,'Faint announcement follows the landing');assert.equal(receipts.reduce((a,b)=>a+b,0),initial,'No extra damage or duplicate lethal hit');assert.equal(target.hp,0);assert.equal(target.aerialLift,0);assert.equal(target.lean,0);assert(target.el.classList.contains('fainted'));assert(spied);if(initial===1){snap('FAINT AFTER LANDING');assert.equal(seen.size,3);}
}
// Another move can KO a Pokémon already caught in a nonlethal Hurricane.
let [actor,target]=setup(1000);const storm=startHurricane(view,{actor,target,dodge:false,mult:1});view.clock=storm.start+1;updateHurricane(view,1/60);target.hp=0;holdHurricaneFaint(view,target);for(let i=0;i<125;i++)view.draw(1/60);assert(storm.breached&&storm.slammed);assert.equal(target.aerialLift,0);assert.equal(target.lean,0);
[actor,target]=setup();const missed=startHurricane(view,{actor,target,dodge:true,mult:1});target.hp=0;const before={...target.pos};holdHurricaneFaint(view,target);updateHurricane(view,.1);assert.deepEqual(target.pos,before);assert(!target.faintAt,'A missed storm cannot hold a faint');
const gallery=createCanvas(1080,510),g=gallery.getContext('2d');g.fillStyle='#172532';g.fillRect(0,0,1080,510);shots.forEach((s,i)=>{g.drawImage(s.canvas,i*270,30,270,480);g.fillStyle='#e8d7ae';g.font='bold 12px sans-serif';g.fillText(s.label,i*270+8,21);});fs.writeFileSync('D:/pokemon-reference/hurricane-ko-v72.png',gallery.toBuffer('image/png'));
console.log('PASS: 1/9-HP victims keep orbiting after lethal damage, reach the full apex, eject/bounce/land before fainting, Studio stays opaque until collapse, exact HP budget, overlapping KO motion, clean lift/lean reset and harmless misses.');
