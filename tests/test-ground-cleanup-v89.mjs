import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves} from '../dist/engine.js';
import {arenaCatalog} from '../dist/arena-catalog.js';
import {stampThunderGroove,drawBeamGrooves,resetBeamGrooves} from '../dist/beam-ground-traces.js';
import {queueThunderCrawl,updateDynamicAttacks} from '../dist/dynamic-exchanges.js';
import {drawCleanImpact} from '../dist/clean-impact-fx.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),audio={sfx(){},synth(){},cry(){},duck(){},cue(){},dash(){}},shots=[];
for(const trainerMode of [false,true])for(const kind of ['conference-trench','conference-tracks','conference-x-scorch']){
 const canvas=createCanvas(540,960);assert(drawCleanImpact(canvas.getContext('2d'),{kind,from:{x:30,y:410},to:{x:510,y:410}},.5,{trainerMode}));assert(canvas.getContext('2d').getImageData(0,0,540,960).data.every(v=>v===0));
}
const f=[25,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true}));
for(const arena of Object.keys(arenaCatalog))for(const name of ['thunderbolt','thunder']){
 view.arena=arena;view.mount(f);view.referenceDuel=true;f[0].pos={x:190,y:350};f[1].pos={x:340,y:690};f[1].idleFlight=true;f[1].aerialLift=45;const a={actor:f[0],target:f[1],move:moves.find(m=>m.name===name),damage:31,mult:1,dodge:false};
 if(name==='thunderbolt'){
  queueThunderCrawl(view,a);const e=view.effects.at(-1),impact={...e.attack.groundImpact};f[1].pos={x:450,y:780};view.clock=e.start+.3;updateDynamicAttacks(view,.3);assert(e.grounded);assert(view.beamGrooves[0].paths.some(path=>Math.hypot(path[0].x-impact.x,path[0].y-impact.y)<1),'Delayed fracture remains at the impact, not the later skid position');
 }else stampThunderGroove(view,a);
 assert.equal(view.beamGrooves.length,1,arena+' '+name);const canvas=createCanvas(540,960),c=canvas.getContext('2d');drawBeamGrooves(c,view);const pixels=c.getImageData(0,0,540,960).data;let strong=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>150)strong++;assert(strong>50,arena+' '+name+' leaves visible dark branching cracks');
 const before=canvas.toBuffer('image/png');view.clock+=100;drawBeamGrooves(c,view);assert.equal(view.beamGrooves.length,1,'Cracks persist for the match');
}
for(const name of ['thunderbolt','thunder']){
 view.arena='champion';view.mount(f);view.referenceDuel=true;view.canLowHpMega=view.canMidEvolve=()=>false;for(const p of f){p.hp=p.max=1000;p.options=[];p.idleFlight=false;p.aerialLift=0;}f[0].pos={x:190,y:410};f[1].pos={x:345,y:630};view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');
 await choreographTrainerExchange({actor:f[0],target:f[1],move:moves.find(m=>m.name===name),damage:31,mult:1,dodge:false,crit:false},{view,audio,rng:()=>.99,valid:()=>true,log(){},wait:async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++)view.draw(1/60);}});for(let i=0;i<25;i++)view.draw(1/60);assert.equal(f[1].hp,969);assert.equal(view.beamGrooves.filter(m=>m.kind==='lightning').length,1);studio.renderCompositeFrame();const image=createCanvas(540,960);image.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push(image);
}
const gallery=createCanvas(1080,960);shots.forEach((s,i)=>gallery.getContext('2d').drawImage(s,i*540,0));fs.writeFileSync('D:/pokemon-reference/electric-ground-v89.png',gallery.toBuffer('image/png'));
console.log('PASS: obsolete flat tracks suppressed in every mode, 50 visible lightning scars across 25 maps, airborne ground projection, fixed impact position, persistent cracks and actual Thunderbolt/Thunder damage.');
