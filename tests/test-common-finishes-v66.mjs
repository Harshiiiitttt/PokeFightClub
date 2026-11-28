import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves} from '../dist/engine.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {COMMON_MOVE_FINISHES,queueCommonFinish,drawCommonFinish} from '../dist/common-move-aftermath.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),audio={sfx(){},cry(){},duck(){},synth(){},dash(){},cue(){}},shots=[];
function setup(arena='champion'){
 const f=[6,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true,reserve:false,benched:false}));view.arena=arena;view.mount(f);view.referenceDuel=true;view.cinematic=true;view.canLowHpMega=()=>false;view.canMidEvolve=()=>false;
 for(const p of f){p.hp=p.max=1000;p.options=[];}f[0].pos={x:170,y:415};f[1].pos={x:345,y:635};view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');view.draw(0);return f;
}
const snap=label=>{studio.renderCompositeFrame();const c=createCanvas(540,960);c.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push({label,canvas:c});};
assert.equal(Object.keys(COMMON_MOVE_FINISHES).length,30);
for(const name of Object.keys(COMMON_MOVE_FINISHES)){
 const [actor,target]=setup(),move=moves.find(m=>m.name===name),a={actor,target,move,damage:31,mult:1,crit:false,dodge:false};let captured=false;const receipts=[];const ground=view.bg.getImageData(0,0,540,960).data;
 const wait=async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++){view.draw(1/60);const e=view.effects.find(e=>e.kind==='move-aftermath'&&e.layer==='floor');if(e&&!captured&&view.clock-e.start>(name==='ice-beam'?.65:.3)){snap(name.toUpperCase());captured=true;}}};
 await choreographTrainerExchange(a,{view,audio,wait,valid:()=>true,rng:()=>.99,log(){},onDamage:n=>receipts.push(n)});await wait(700);
 assert(captured,'Missing aftermath for '+name);assert.equal(target.hp,969);assert.equal(receipts.reduce((n,v)=>n+v,0),31,'Aftermath cannot add damage');assert.deepEqual(view.bg.getImageData(0,0,540,960).data,ground,'Aftermath cannot paint permanent scenery');assert(!view.effects.some(e=>e.kind==='ground-decal'),'Generic post-hit floor rings are replaced');assert.equal(view.arenaReactions.length,0,'Generic environment shockwaves cannot duplicate the dedicated response');
}
const [actor,target]=setup('silver'),move=moves.find(m=>m.name==='hydro-pump'),a={actor,target,move,damage:20,mult:1,dodge:false};
view.effects=[];assert(queueCommonFinish(view,a));const e=view.effects.find(e=>e.kind==='move-aftermath'&&e.layer==='floor');const c=createCanvas(540,960);drawCommonFinish(c.getContext('2d'),e,.25,view);const before=c.toBuffer('image/png');const c2=createCanvas(540,960);drawCommonFinish(c2.getContext('2d'),e,.25,view);assert(before.equals(c2.toBuffer('image/png')));c.getContext('2d').clearRect(0,0,540,960);drawCommonFinish(c.getContext('2d'),e,1,view);assert(c.getContext('2d').getImageData(0,0,540,960).data.every(n=>n===0),'Aftermath fades completely');
view.effects=[];assert(!queueCommonFinish(view,{...a,dodge:true}));assert(!queueCommonFinish(view,{...a,mult:0}));assert.equal(view.effects.length,0);target.aerialLift=70;queueCommonFinish(view,a);assert(view.effects.every(e=>!e.grounded),'Airborne hits cannot generate floating runoff on the ground');
view.effects=[];view.cinematic=false;queueCommonFinish(view,a);assert.equal(view.effects.length,0,'Reduced motion adds no secondary aftermath');view.trainerMode=false;assert(!queueCommonFinish(view,a),'Classic modes are unchanged');
const montage=createCanvas(5*270,Math.ceil(shots.length/5)*510),mc=montage.getContext('2d');mc.fillStyle='#111b26';mc.fillRect(0,0,montage.width,montage.height);shots.forEach(({label,canvas},i)=>{const x=i%5*270,y=Math.floor(i/5)*510;mc.drawImage(canvas,x,y+30,270,480);mc.fillStyle='#f0d9a9';mc.font='bold 11px sans-serif';mc.fillText(label,x+8,y+20,254);});fs.writeFileSync('D:/pokemon-reference/common-finishes-v69.png',montage.toBuffer('image/png'));
console.log('PASS: 30 common moves with dedicated body/floor aftermath, original HP budget and pace, no duplicate generic floor/environment rings, pristine scenery, truthful miss/immunity, grounded runoff, deterministic fade and reduced-motion/classic isolation.');
