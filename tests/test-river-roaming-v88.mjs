import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves} from '../dist/engine.js';
import {riverTreeLayout,riverCenter,riverHalfWidth,drawRiverBattlefield} from '../dist/river-battlefield.js';
import {duelFormation,choreographTrainerExchange} from '../dist/trainer-combat.js';
import {duelFieldFor} from '../dist/arena-layout.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),trees=riverTreeLayout(),audio={sfx(){},synth(){},cue(){},cry(){},duck(){},dash(){}},shots=[];
assert.equal(trees.length,7,'Seven scattered trees replace the eighteen-tree border');
assert.deepEqual(trees,riverTreeLayout(),'No frame-to-frame random tree flicker');
assert.notDeepEqual(trees,riverTreeLayout(4173));
for(const p of trees){assert(p.x<16||p.x>524);assert(Math.abs(p.y-riverCenter(p.x))>riverHalfWidth(p.x)+55);}
const gaps=trees.slice(1).map((p,i)=>Math.round(p.y-trees[i].y));assert(new Set(gaps).size>4,'Irregular placement');
function setup(arena='kalos-river'){view.arena=arena;const f=[6,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true}));view.mount(f);view.referenceDuel=true;view.canLowHpMega=view.canMidEvolve=()=>false;for(const p of f){p.hp=p.max=1000;p.options=[];}view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');view.draw(0);return f;}
let [a,b]=setup();const tackle=moves.find(m=>m.name==='tackle'),beam=moves.find(m=>m.name==='ice-beam');
// Free movement does not silently impose the previous 150..390 / 345..710 midpoint box.
a.pos={x:65,y:330};b.pos={x:130,y:425};let p=duelFormation(a,b,()=>.5,true,1,tackle);assert((p.actor.x+p.target.x)/2<150);
a.pos={x:410,y:660};b.pos={x:470,y:750};p=duelFormation(a,b,()=>0,true,1,tackle);assert((p.actor.x+p.target.x)/2>390);
for(const arena of ['kalos-river','champion']){[a,b]=setup(arena);const f=duelFieldFor(view);for(let i=0;i<250;i++){a.pos={x:f.left+(i*31)%(f.right-f.left),y:f.top+(i*83)%(f.bottom-f.top)};b.pos={x:f.left+(i*113)%(f.right-f.left),y:f.top+(i*67)%(f.bottom-f.top)};const plan=duelFormation(a,b,()=>((i*79)%251)/251,i%2===0,i,i%2?tackle:beam);for(const q of [plan.actor,plan.target])assert(q.x>=f.left&&q.x<=f.right&&q.y>=f.top&&q.y<=f.bottom,'Reflected steps stay within the full field');assert(Math.hypot(plan.actor.x-plan.target.x,plan.actor.y-plan.target.y)>=plan.reach+12-.001);}}
[a,b]=setup();a.pos={x:410,y:380};b.pos={x:460,y:530};let walkFrames=0;const centers=[];
for(let turn=0;turn<8;turn++){const actor=turn%2?b:a,target=turn%2?a:b;await choreographTrainerExchange({actor,target,move:turn%3===2?beam:tackle,damage:17,mult:1,dodge:false,crit:false},{view,audio,valid:()=>true,rng:()=>.5,log(){},wait:async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++){view.draw(1/60);if(view.fighters.some(p=>p.motion&&!p.charge&&!p.action))walkFrames++;}}});centers.push({x:(a.pos.x+b.pos.x)/2,y:(a.pos.y+b.pos.y)/2});if(turn%2===0){studio.renderCompositeFrame();const c=createCanvas(540,960);c.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push(c);}}
assert(walkFrames>100);assert(Math.max(...centers.map(p=>p.x))-Math.min(...centers.map(p=>p.x))>80,'Exchanges travel to new spaces');assert.equal(a.hp+b.hp,2000-8*17,'Walking adds no damage');
const overview=createCanvas(540,960);drawRiverBattlefield(overview.getContext('2d'),view);fs.writeFileSync('dist/assets/arenas/kalos-river.png',overview.toBuffer('image/png'));
fs.writeFileSync('dist/assets/arenas/previews/kalos-river.png',view.scenery.native.toBuffer('image/png'));
fs.writeFileSync('D:/pokemon-reference/river-trees-v88.png',overview.toBuffer('image/png'));
const gallery=createCanvas(shots.length*270,480);shots.forEach((c,i)=>gallery.getContext('2d').drawImage(c,i*270,0,270,480));fs.writeFileSync('D:/pokemon-reference/free-roaming-v88.png',gallery.toBuffer('image/png'));
console.log('PASS: seven stable scattered side trees, open river banks, 500 bounded formation cases, off-center fights, visible walking across fresh spaces, exact damage and updated river preview.');
