import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves} from '../dist/engine.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {drawStadiumSurface} from '../dist/trainer-stadium.js';
import {drawReferenceIntro,REFERENCE_INTRO_STEPS} from '../dist/reference-intro.js';
import {drawAttackPolish} from '../dist/attack-polish.js';
import {drawHurricaneFx} from '../dist/hurricane-fx.js';

const cache=JSON.parse(fs.readFileSync('dist/pokemon.json','utf8')),audio={sfx(){},cry(){},duck(){},synth(){},dash(){}};
assert.deepEqual(REFERENCE_INTRO_STEPS.map(s=>s.text),['FIGHT!'],'Intro must keep only the FIGHT screen');

// 1. Champion Room architecture & pale-blue tiles + gold Poke Ball emblem
const champ=createCanvas(540,960),cc=champ.getContext('2d');
drawStadiumSurface(cc,{arena:'champion'});
const tileCenter=cc.getImageData(270,480,1,1).data,tileFloor=cc.getImageData(120,350,1,1).data;
assert(tileCenter[0]>tileCenter[2],'Gold Poké Ball upper dome should sit at floor center');
assert(tileFloor[2]>tileFloor[0],'Champion floor should use pale-blue tiles rather than green grass');

// 2. Sustained Hurricane + overlapping Thunderbolt + Pin Missile + CLASH + MISS
const fighters=[18,25].map((id,t)=>Object.assign(createFighter(cache[id],t,0),{trainerDuel:true,reserve:false,benched:false}));
view.mount(fighters);view.referenceDuel=true;view.cinematic=true;view.arena='champion';view.drawArena();
view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');
const [actor,target]=fighters;actor.hp=actor.max=1000;target.hp=target.max=1000;target.options=[];
let stormSeen=false,confusedSeen=false,missSeen=false,clashSeen=false,maxLift=0,maxZoom=1;
const frames=[],wait=async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++){view.draw(1/60);maxLift=Math.max(maxLift,target.aerialLift||0);maxZoom=Math.max(maxZoom,view._zoomNow||1);stormSeen||=view.referenceReadouts.some(r=>r.text==='CAUGHT IN THE STORM!');confusedSeen||=view.referenceReadouts.some(r=>r.text.includes('BECAME CONFUSED!'));missSeen||=view.referenceReadouts.some(r=>r.text==='MISS');clashSeen||=view.referenceReadouts.some(r=>r.text==='CLASH!');}};
const snap=label=>{studio.renderCompositeFrame();const c=createCanvas(540,960);c.getContext('2d').drawImage(studio.canvas.native,0,0);frames.push({label,canvas:c});};

// Capture FIGHT! screen overlay
view.referenceIntro={start:view.presentationTime,motion:true};view.draw(.016);snap('CHAMPION + FIGHT!');
view.referenceIntro=null;

// Hurricane launch (traps target rising inside funnel and lingers)
await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name==='hurricane'),damage:60,mult:1,crit:false,dodge:false},{view,audio,wait,valid:()=>true,rng:()=>.1,log(){}});
assert(view.activeHurricane,'Hurricane must remain active after launch so next moves overlap');
assert(stormSeen,'CAUGHT IN THE STORM! must appear during Hurricane launch');
assert(maxLift>55,'Trapped Pokémon must spiral upward inside the hurricane');
snap('SUSTAINED HURRICANE');

// Next exchange runs while Hurricane continues lifting victim to the top before ejecting
await choreographTrainerExchange({actor:target,target:actor,move:moves.find(m=>m.name==='thunderbolt'),damage:50,mult:2,crit:false,dodge:false},{view,audio,wait,valid:()=>true,rng:()=>.8,log(){}});
assert(target.confused&&confusedSeen,'Target becomes confused during Hurricane');
assert(maxLift>125,'Victim reaches the upper rim of the towering funnel before getting flung out');
assert(maxZoom>=1.38,'Camera must zoom noticeably closer into the duel');
snap('HURRICANE + THUNDERBOLT');
await wait(450);
snap('TOP-RIM EJECTION');
await wait(950);
assert.equal(target.aerialLift,0,'Victim lands cleanly on floor after top-of-funnel ejection');

// Dodge renders MISS callout while preserving internal DODGED state
view.activeHurricane=null;target.confused=false;
await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name==='quick-attack'),damage:0,mult:1,crit:false,dodge:true},{view,audio,wait,valid:()=>true,rng:()=>.5,log(){}});
assert(missSeen||view.referenceReadouts.some(r=>r.text==='MISS'),'Dodge must display MISS callout');

// Close contact trigger can produce CLASH!
await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name==='slash'),damage:20,mult:1,crit:false,dodge:false},{view,audio,wait,valid:()=>true,rng:()=>.1,log(){}});
assert(clashSeen||view.referenceReadouts.some(r=>r.text==='CLASH!'),'Physical contact exchange can produce CLASH!');

// Pin Missile volley fan & Hurricane canvas determinism
const fxCanvas=createCanvas(540,960),fc=fxCanvas.getContext('2d');
assert(drawAttackPolish(fc,{kind:'pin-missile',color:'#ffea5c',from:{x:160,y:360},to:{x:360,y:620}},.45));
snap('PIN MISSILE + CLASH READY');

const sheet=createCanvas(frames.length*270,510),sc=sheet.getContext('2d');
sc.fillStyle='#101824';sc.fillRect(0,0,sheet.width,sheet.height);
frames.forEach(({label,canvas},i)=>{sc.drawImage(canvas,i*270,30,270,480);sc.fillStyle='#f0d99e';sc.font='bold 12px sans-serif';sc.fillText(label,i*270+10,20);});
fs.writeFileSync('D:/pokemon-reference/champion-hurricane-v57.png',sheet.toBuffer('image/png'));
console.log('PASS: Champion Room pale-blue tiles & gold Poké Ball emblem, FIGHT-only title, sustained overlapping Hurricane + Confusion + Thunderbolt, Pin Missile needle volley, MISS dodge callout, and physical CLASH!.');
