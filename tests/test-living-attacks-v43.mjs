import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves,movesFor} from '../dist/engine.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {LIVING_ARENAS,drawLivingArenaSurface,drawLivingArenaAmbient} from '../dist/living-arenas.js';
import {floodSeed,floodCrestAt,floodLayers} from '../dist/flood-motion.js';
import {drawLiteralAttack,playDigApproach} from '../dist/literal-attacks.js';
import {encodeMatchURL,decodeMatchURL} from '../dist/match-sharing.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json','utf8')),shots=[],audio={sfx(){},cry(){},duck(){},synth(){},dash(){}};let actor,target,requested=null,seen=new Set(),burrowSeen=false,receipts=[];
function setup(){const fighters=[25,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true,reserve:false,benched:false}));view.mount(fighters);view.referenceDuel=true;view.cinematic=true;view.arena='sakura';view.drawArena();view.ending=false;view.phaseTransition=false;view.canLowHpMega=()=>false;view.canMidEvolve=()=>false;[actor,target]=fighters;actor.pos={x:190,y:460};target.pos={x:350,y:620};actor.hp=actor.max=target.hp=target.max=1000;target.options=[moves.find(m=>m.name==='hyper-beam')];view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');seen=new Set();burrowSeen=false;receipts=[];}
function capture(label){studio.renderCompositeFrame();const c=createCanvas(540,960);c.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push({label,canvas:c});}
async function wait(ms){for(let i=0;i<Math.ceil(ms/1000*60);i++){view.draw(1/60);if(actor.burrowing){burrowSeen=true;assert.equal(actor.el.style.visibility,'hidden');}for(const e of view.effects){seen.add(e.kind);if(requested===e.kind&&view.clock-e.start>(e.kind==='literal-ice-prison'?.3:.2)){capture(e.kind.replace('literal-','').toUpperCase());requested=null;}}}}
const ctx={view,audio,wait,valid:()=>true,rng:()=>.5,log(){},onDamage(n){receipts.push(n);}};
for(const [name,kind] of [['rock-slide','literal-rocks'],['dig','literal-dig'],['vine-whip','literal-vines'],['ice-beam','literal-ice-prison']]){
 setup();requested=kind;await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name===name),damage:30,mult:1,crit:false,dodge:false},ctx);assert.equal(target.hp,970);assert.equal(actor.hp,1000);assert.deepEqual(receipts,[30]);assert(seen.has(kind),'Missing literal animation '+name);if(name==='dig'){assert(burrowSeen);assert(!actor.burrowing);assert.equal(actor.el.style.visibility,'');assert(seen.has('literal-eruption'));}if(name==='ice-beam')assert(seen.has('literal-ice-beam'));
}
setup();await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name==='dig'),damage:0,mult:1,crit:false,dodge:true},ctx);assert.equal(target.hp,1000);assert.equal(receipts.length,0);const missedEruption=view.effects.find(e=>e.kind==='literal-eruption');assert(missedEruption&&Math.hypot(missedEruption.to.x-target.pos.x,missedEruption.to.y-target.pos.y)>30,'Dig eruption must stay at the vacated spot on a dodge');
setup();const visible=actor.el;assert.equal(await playDigApproach(view,{actor,target},target.pos,{audio,valid:()=>false,wait:async()=>{}}),false);assert.equal(visible.style.visibility,'');assert(!actor.burrowing);
const vine=moves.find(m=>m.name==='vine-whip');assert(vine&&vine.type==='grass'&&vine.category==='physical');assert(movesFor({...cache[3],moves:['vine-whip','solar-beam','sludge-bomb']}).some(m=>m.name==='vine-whip'));assert(!movesFor({...cache[25],moves:['tackle']}).some(m=>m.name==='vine-whip'));
const effect={from:{x:200,y:400},to:{x:300,y:650},waveSeed:floodSeed(actor,{name:'surf'},3)};const points=Array.from({length:25},(_,i)=>floodCrestAt(effect,.6,30+i*20));assert(Math.max(...points)-Math.min(...points)>25,'Wave front must have broad irregular contours');assert.notEqual(floodCrestAt(effect,.6,270),floodCrestAt({...effect,waveSeed:floodSeed(actor,{name:'surf'},4)},.6,270));assert.equal(floodCrestAt(effect,.6,270),floodCrestAt(effect,.6,270));assert.equal(floodLayers(effect,.65).filter(l=>l.active).length,4);
const arenas=createCanvas(Object.keys(LIVING_ARENAS).length*540,960),ac=arenas.getContext('2d');let col=0;
for(const key of Object.keys(LIVING_ARENAS)){
 const c=createCanvas(540,960);assert(drawLivingArenaSurface(c.getContext('2d'),{arena:key}));const same=createCanvas(540,960);drawLivingArenaSurface(same.getContext('2d'),{arena:key});assert(c.toBuffer('image/png').equals(same.toBuffer('image/png')));
 const ambient1=createCanvas(540,960),ambient2=createCanvas(540,960);drawLivingArenaAmbient(ambient1.getContext('2d'),{arena:key,trainerMode:true,cinematic:true,clock:1});drawLivingArenaAmbient(ambient2.getContext('2d'),{arena:key,trainerMode:true,cinematic:true,clock:2});assert(!ambient1.toBuffer('image/png').equals(ambient2.toBuffer('image/png')),'Arena surroundings animate');
 assert(fs.existsSync('dist/assets/arenas/'+key+'.png'));const link=encodeMatchURL('http://localhost/',{mode:'classic',teams:[[25],[9]],arena:key,seed:42});assert.equal(decodeMatchURL(link).arena,key);ac.drawImage(c,col++*540,0);
}
fs.writeFileSync('D:/pokemon-reference/living-arenas-v43.png',arenas.toBuffer('image/png'));
const montage=createCanvas(2160,1010),mc=montage.getContext('2d');mc.fillStyle='#111826';mc.fillRect(0,0,2160,1010);shots.slice(0,4).forEach(({label,canvas},i)=>{mc.drawImage(canvas,i*540,50);mc.fillStyle='#edd4a0';mc.font='bold 16px sans-serif';mc.fillText(label,i*540+20,31);});fs.writeFileSync('D:/pokemon-reference/literal-attacks-v43.png',montage.toBuffer('image/png'));
console.log('PASS: eleven detailed animated arenas/share links, seeded irregular four-layer water, Rock Slide/Dig/Vine Whip/Ice Beam, single damage application, hidden underground sprite, cancellation restoration and learned move eligibility.');
