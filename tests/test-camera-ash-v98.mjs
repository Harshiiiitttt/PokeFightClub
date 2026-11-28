import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves} from '../dist/engine.js';
import {setTrainerIdentity} from '../dist/trainer-rosters.js';
import {trainerStancesFor,cameraBoundsFor} from '../dist/arena-layout.js';
import {ashPikachuCanRetreat,holdAshFaint,playAshPikachuRetreat,ashPikachuRestPoint} from '../dist/ash-pikachu-retreat.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {duelCameraFrame} from '../dist/trainer-camera.js';
import {arenaCatalog} from '../dist/arena-catalog.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),shots=[];
function setup(team=0,arena='kalos-river'){
 view.arena=arena;view.pokemonOnly=false;setTrainerIdentity(view,team?['blue','ash-kalos']:['ash-kalos','blue']);
 const f=[team?9:25,team?25:9].map((id,t)=>Object.assign(createFighter(cache[id],t,0),{trainerDuel:true}));view.mount(f);view.referenceDuel=true;view.canLowHpMega=view.canMidEvolve=()=>false;
 view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');return f;
}
function advance(ms,observe=()=>{}){for(let i=0;i<Math.ceil(ms/1000*60);i++){view.draw(1/60);observe();}}
function snap(){studio.renderCompositeFrame();const c=createCanvas(540,960);c.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push(c);}
for(const arena of ['kalos-river','champion'])for(const team of [0,1]){
 const f=setup(team,arena),p=f[team];assert(ashPikachuCanRetreat(view,p));assert(!ashPikachuCanRetreat(view,f[1-team]));
 view.pokemonOnly=true;assert(!ashPikachuCanRetreat(view,p));view.pokemonOnly=false;
 p.hp=0;holdAshFaint(view,p);const rest=ashPikachuRestPoint(view,p);let walked=0;const start={...p.pos};
 await playAshPikachuRetreat(view,p,{valid:()=>true,wait:async ms=>advance(ms,()=>{if(p.ashRetreatRunning){walked++;assert.equal(p.hp,0);assert(!p.el.classList.contains('fainted'));assert.equal(p.action,'Walk');assert(p.gbaAnimKey?.includes('Walk')||p.animKey?.startsWith('Walk'));if(walked===24)snap();}})});
 assert(walked>20);assert(Math.hypot(p.pos.x-start.x,p.pos.y-start.y)>10);assert.equal(p.pos.x,rest.x);
 assert.equal(p.pos.y,rest.y);assert(p.ashRetreatDone);assert(p.el.classList.contains('fainted'));assert.equal(view.ashPikachuRetreat,null);snap();
}
// A real lethal exchange must finish its effects before running home, without reviving HP.
let [p,a]=setup();p.hp=1;let runningFrames=0;
await choreographTrainerExchange({actor:a,target:p,move:moves.find(m=>m.name==='hyper-beam'),damage:90,mult:1,crit:false,dodge:false},{view,audio:{sfx(){},synth(){},cry(){},duck(){},dash(){}},rng:()=>.5,valid:()=>true,log(){},wait:async ms=>advance(ms,()=>{if(p.ashRetreatRunning){runningFrames++;assert.equal(p.hp,0);assert(!p.beamPush);}})});
assert(runningFrames>20);assert(p.ashRetreatDone);assert.equal(p.hp,0);
// Normal trainers keep the existing faint animation; cancellation clears the special shot.
[p]=setup();setTrainerIdentity(view,['red','blue']);assert(!ashPikachuCanRetreat(view,p));p.hp=0;await playAshPikachuRetreat(view,p,{valid:()=>true,wait:async()=>assert.fail('Non-Ash Pikachu must not retreat')});
[p]=setup();p.hp=0;let valid=true;await playAshPikachuRetreat(view,p,{valid:()=>valid,wait:async ms=>{advance(ms/3);valid=false;}});assert(!p.ashRetreatRunning&&!p.ashFaintPending&&!p.motion&&!view.ashPikachuRetreat);
// Live pair framing remains within the authored world on every existing map.
for(const arena of Object.keys(arenaCatalog)){
 const f=setup(0,arena);f[0].pos={x:96,y:340};f[1].pos={x:420,y:700};
 const shot=duelCameraFrame(view),bounds=cameraBoundsFor(view);
 const worldLeft=270+(-270-shot.panX)/shot.zoom,worldRight=270+(270-shot.panX)/shot.zoom;
 const worldTop=480+(-480-shot.panY)/shot.zoom,worldBottom=480+(480-shot.panY)/shot.zoom;
 assert(worldLeft>=bounds.left-.01&&worldRight<=bounds.right+.01);
 assert(worldTop>=bounds.top-.01&&worldBottom<=bounds.bottom+.01);
}
const c=createCanvas(1080,960),g=c.getContext('2d');shots.forEach((s,i)=>g.drawImage(s,(i%4)*270,Math.floor(i/4)*480,270,480));
fs.writeFileSync('D:/pokemon-reference/ash-retreat-v98.png',c.toBuffer('image/png'));
console.log('PASS: Ash-only eligibility, both field sides, two arena layouts, animated zero-HP retreat before collapse, lethal beam completion, non-Ash exclusion, cancellation, and camera world bounds across all arenas.');
