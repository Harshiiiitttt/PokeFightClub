import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseHTML} from 'linkedom';
import {createCanvas} from '@napi-rs/canvas';
import {isAerialDiveMove,choreographTrainerExchange} from '../dist/trainer-combat.js';
import {drawAttackPolish} from '../dist/attack-polish.js';
import {trainerSpriteRect} from '../dist/trainer-duel.js';
import {BattleView} from '../dist/battle-view.js';
import {createFighter} from '../dist/engine.js';

const {window}=parseHTML('<!doctype html><html><body><div id="stage"><canvas id="scenery"></canvas><canvas id="entrance-effects"></canvas><div id="fighters"></div><canvas id="effects"></canvas><canvas id="hud-overlay"></canvas><div id="hud-top"></div><div id="hud-bottom"></div></div></body></html>');
globalThis.window=window;globalThis.document=window.document;globalThis.HTMLElement=window.HTMLElement;
globalThis.HTMLCanvasElement=window.HTMLCanvasElement;globalThis.Image=class{set src(_){}};

// 1. Move classification & recording sprite rect lift
assert(isAerialDiveMove({name:'brave-bird',fx:'dive'}));
assert(isAerialDiveMove({name:'dragon-ascent',fx:'rush'}));
assert(isAerialDiveMove({name:'fly',fx:'strike'}));
assert(!isAerialDiveMove({name:'tackle',fx:'strike'}));

const dummy={id:18,pos:{x:270,y:450},aerialLift:0,surfLift:0};
const groundRect=trainerSpriteRect(dummy);
dummy.aerialLift=82;
const airRect=trainerSpriteRect(dummy);
assert.equal(airRect.y,groundRect.y-82,'trainerSpriteRect must lift sprite by aerialLift');

// 2. DOM shadow separation & tween in BattleView.updateSprites
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json','utf8'));
const p0=createFighter(cache[18],0,0,{trainerDuel:true}),p1=createFighter(cache[25],1,0,{trainerDuel:true});
const stage=document.querySelector('#stage');
for(const c of stage.querySelectorAll('canvas'))c.getContext=()=>createCanvas(540,960).getContext('2d');
const view=new BattleView(stage,()=>'');
view.mount([p0,p1]);
p0.aerialMotion={from:0,to:82,start:0,duration:0.15,ease:'out'};
view.clock=0.15;
view.updateSprites();
assert.equal(Math.round(p0.aerialLift),82,'aerialMotion must reach apex 82px');
const shadow=p0.el.querySelector('i');
assert(shadow.style.transform.includes('translateY(82.0px)'),'Ground shadow must stay anchored on the turf');
assert(shadow.style.transform.includes('scale('),'Ground shadow must shrink when lifted');
assert(Number(shadow.style.opacity)<0.5,'Ground shadow must soften at apex');

// 3. Full Brave Bird exchange triggers lift, apex, dive-bomb, dust ring, and resets aerialLift
const fxSeen=[];
view.clock=1;
view.addFx=(kind,from,to,color,dur,extra)=>{fxSeen.push({kind,from,to,color,dur,extra});};
view.move=(p,to)=>{p.pos={...to};};
view.burst=()=>{};view.scar=()=>{};view.damage=()=>{};view.updateHP=()=>{};view.impact=()=>{};
let maxLiftSeen=0;
const wait=async ms=>{view.clock+=ms/1000;view.updateSprites();maxLiftSeen=Math.max(maxLiftSeen,p0.aerialLift||0);};
const audio={sfx:()=>{},cue:()=>{},synth:()=>{},cry:()=>{}};
await choreographTrainerExchange({
 actor:p0,target:p1,move:{name:'brave-bird',type:'flying',power:120,category:'physical',fx:'dive'},
 damage:60,mult:1,crit:false,dodge:false
},{view,audio,wait,valid:()=>true,rng:()=>0.9,log:()=>{}});

assert(maxLiftSeen>=80,`Expected aerial dive to reach >=80px lift, got ${maxLiftSeen}`);
assert.equal(p0.aerialLift,0,'aerialLift must reset to 0 after landing');
assert(fxSeen.some(e=>e.kind==='shockwave'&&e.color==='#dfd5bc'),'Dive-bomb landing must emit a dust shockwave ring');
assert(p1.hp<p1.max,'Aerial dive must deal real damage');

// 4. Fly signature high-altitude sequence (fly-launch -> fly-shadow -> fly-dive)
const flyFx=[];
view.addFx=(kind,from,to,color,dur,extra)=>{flyFx.push({kind,from,to,color,dur,extra});};
let flyMaxLift=0,sawHidden=false;
const waitFly=async ms=>{view.clock+=ms/1000;view.updateSprites();flyMaxLift=Math.max(flyMaxLift,p0.aerialLift||0);if(p0.flyingHigh)sawHidden=true;};
await choreographTrainerExchange({
 actor:p0,target:p1,move:{name:'fly',type:'flying',power:90,category:'physical',fx:'dive'},
 damage:45,mult:1,crit:false,dodge:false
},{view,audio,wait:waitFly,valid:()=>true,rng:()=>0.9,log:()=>{}});
assert(flyMaxLift>=255,`Expected Fly to reach high-altitude >=255px lift, got ${flyMaxLift}`);
assert(sawHidden,'Fly must briefly hide sprite high off-screen while shadow tracks');
assert.equal(p0.flyingHigh,false,'flyingHigh must reset after Fly');
assert.equal(p0.el.style.visibility,'','Sprite visibility must be restored after Fly');
assert(flyFx.some(e=>e.kind==='fly-launch'),'Fly must emit fly-launch slipstream');
assert(flyFx.some(e=>e.kind==='fly-shadow'),'Fly must emit tracking fly-shadow');
assert(flyFx.some(e=>e.kind==='fly-dive'),'Fly must emit supersonic fly-dive');
const fc=createCanvas(540,960).getContext('2d');
for(const kind of ['fly-launch','fly-shadow','fly-dive'])assert(drawAttackPolish(fc,{kind,from:{x:200,y:300},to:{x:270,y:450},color:'#9cd2f7'},.45));

console.log('PASS: true aerial shadow separation, apex lift, Fly high-altitude dive, dust ring, and clean reset.');
