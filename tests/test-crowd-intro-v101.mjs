import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {crowdPose} from '../dist/crowd-motion.js';
import {pickBattleArena} from '../dist/arena-random.js';
import {safeCameraPose} from '../dist/trainer-camera.js';
import {cameraBoundsFor} from '../dist/arena-layout.js';
import {arenaCatalog} from '../dist/arena-catalog.js';
import {SYNTH} from '../dist/battle-audio.js';
import {drawDuelWorldExtras} from '../dist/duel-showcase.js';
import {drawDramaticTrainerIntro} from '../dist/trainer-intro.js';
import {drawBattlegroundsCrowd} from '../dist/battlegrounds-arena.js';
import {view,studio} from './test-trainer-native.mjs';
const keys=Object.keys(arenaCatalog),counts=new Map();
for(let seed=1;seed<=4000;seed++){const a=pickBattleArena(keys,seed,'stadium');assert(keys.includes(a)&&a!=='stadium');assert.equal(a,pickBattleArena(keys,seed,'stadium'));counts.set(a,(counts.get(a)||0)+1);}
assert.equal(counts.size,keys.length-1,'Every other arena is reachable');
const crowd={cinematic:true,clock:.5,crowdSeed:827};let moving=new Set(),types=new Set();
for(let t=0;t<12;t+=.1){crowd.clock=t;for(let i=0;i<80;i++){const p=crowdPose(crowd,i,0,.3);types.add(p.type);if(p.hop>.1)moving.add(i);assert(p.hop>=0&&p.hop<5&&Math.abs(p.tilt)<=.06&&p.frame<=5);assert.deepEqual(p,crowdPose(crowd,i,0,.3));}}
assert(moving.size>70&&types.size>16);crowd.cinematic=false;assert.equal(crowdPose(crowd,4).hop,0);
for(const arena of keys)for(const z of [1,1.2,1.9,2.25])for(const x of [-999,999])for(const y of [-999,999]){
 const b=cameraBoundsFor({arena,trainerMode:true}),p=safeCameraPose(z,x,y,22,-24,b);
 const left=270+(-270-p.panX-p.shakeX)/p.zoom,right=270+(270-p.panX-p.shakeX)/p.zoom;
 const top=480+(-480-p.panY-p.shakeY)/p.zoom,bottom=480+(480-p.panY-p.shakeY)/p.zoom;
 assert(left>=b.left+.749&&right<=b.right-.749&&top>=b.top+.749&&bottom<=b.bottom-.749,'Overscan includes shake at map boundaries');
}
let frameBorders=0;const cv=createCanvas(540,960),ctx=cv.getContext('2d'),spy=new Proxy(ctx,{get:(o,k)=>k==='strokeRect'?()=>frameBorders++:typeof o[k]==='function'?o[k].bind(o):o[k],set:(o,k,v)=>(o[k]=v,true)});
drawDuelWorldExtras(spy,{trainerMode:true,cinematic:true,duelBeat:1,presentationTime:1,fighters:[{hp:1,wildfireActive:true,pos:{x:270,y:480}}]});assert.equal(frameBorders,0,'Wildfire must never draw the old rectangular ground border');
const events=[],param=()=>({setValueAtTime(){},exponentialRampToValueAtTime(){}}),node=()=>({frequency:param(),gain:param(),Q:{},connect(){},start:t=>events.push(t),stop(){}}),audio={sampleRate:128,createOscillator:node,createGain:node,createBiquadFilter:node,createBufferSource:node,createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)})};
for(const name of ['intro_score','intro_sweep','intro_stamp'])SYNTH[name](audio,node(),0);assert(events.length>20&&events.every(t=>t>=0&&t<2.6));
const shots=[];view.trainerOutro=null;view.ending=false;view.phaseTransition=false;view.pokemonOnly=false;view.crowdSeed=827;view.arena='battlegrounds';view.drawArena();
for(const age of [0,.36,.82,1.65]){view.matchIntro={names:['RED','BLUE'],lineups:[[25],[9]],start:0,duration:2.6,instant:true};view.presentationTime=age;view.draw(0);studio.renderCompositeFrame();const image=createCanvas(540,960);image.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push(image);}
view.matchIntro=null;let text=0;const silent=new Proxy(ctx,{get:(o,k)=>k==='fillText'||k==='strokeText'?()=>text++:typeof o[k]==='function'?o[k].bind(o):o[k],set:(o,k,v)=>(o[k]=v,true)});drawBattlegroundsCrowd(silent,view);assert.equal(text,0,'Audience cheering has no messages');
const gallery=createCanvas(1080,480);shots.forEach((s,i)=>gallery.getContext('2d').drawImage(s,i*270,0,270,480));fs.writeFileSync('D:/pokemon-reference/intro-polish-v101.png',gallery.toBuffer('image/png'));
console.log('PASS: varied silent crowd, deterministic arena shuffle without immediate repeats, camera edge overscan including shake on all maps, removed Wildfire rectangle, scheduled intro score/SFX, and rendered intro frames.');
