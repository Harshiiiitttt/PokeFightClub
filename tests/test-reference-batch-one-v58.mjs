import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves} from '../dist/engine.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {TRAINER_PRESETS,trainerAttackStart} from '../dist/trainer-duel.js';
import {drawReferenceHeader} from '../dist/reference-header.js';
import {announceMove,drawTrainerMoveLane} from '../dist/move-labels.js';
import {drawSilverSummit,drawSilverSnow} from '../dist/silver-summit.js';
import {drawStadiumSurface} from '../dist/trainer-stadium.js';
import {drawGameEnvironment} from '../dist/game-environment.js';
import {trainerVisualExtent} from '../dist/trainer-scale.js';
import {decodeMatchURL} from '../dist/match-sharing.js';
import {duelBody} from '../dist/duel-clearance.js';

const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),preset=TRAINER_PRESETS[0],shots=[];
function setup(arena='silver'){
 const all=preset.teams.flatMap((ids,team)=>ids.map((id,i)=>Object.assign(createFighter(cache[id],team,0),{uid:`${team}-${i}`,reserve:i>0,benched:false,trainerDuel:true,rosterIndex:i})));
 view.arena=arena;view.mount(all);view.referenceDuel=true;view.cinematic=true;view.canLowHpMega=()=>false;view.canMidEvolve=()=>false;
 view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');
 const active=all.filter(p=>!p.reserve);for(const p of active){p.hp=p.max=1000;p.options=[];}active[0].pos={x:194,y:390};active[1].pos={x:330,y:660};return active;
}
const snap=label=>{view.draw(0);studio.renderCompositeFrame();const canvas=createCanvas(540,960);canvas.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push({label,canvas});};
const [actor,target]=setup();actor.heldItem='light-ball';
view.matchIntro={names:preset.names,lineups:preset.teams,start:0,duration:2};view.presentationTime=1.1;snap('01–09 · REFERENCE VS');view.matchIntro=null;snap('01–06 · SILVER SUMMIT');
assert(trainerVisualExtent({id:157})>trainerVisualExtent({id:25})*1.8,'Small/large Pokémon retain a clear scale hierarchy');
assert(trainerVisualExtent({id:815})<62,'Cinderace remains below the overworld trainer height');

const canvas=createCanvas(540,960),ctx=canvas.getContext('2d'),texts=[];
const spy=new Proxy(ctx,{get(o,k){if(k==='fillText')return(text,x,y,...args)=>{texts.push({text,x,y});o.fillText(text,x,y,...args);};const v=o[k];return typeof v==='function'?v.bind(o):v;},set(o,k,v){o[k]=v;return true;}});
view.duelBeat=1;view.duelStartedAt=0;view.clock=8;drawReferenceHeader(spy,view);
assert(texts.some(t=>t.text==='PIKACHU'&&t.y===25));assert(texts.some(t=>t.text==='PIDGEOT'&&t.y===25));assert(texts.some(t=>t.text==='LIGHT BALL'));assert(texts.some(t=>t.text==='0:08'));
assert(ctx.getImageData(495,850,1,1).data[3]>0,'Opponent HUD is restored to the bottom-right');assert.equal(ctx.getImageData(495,25,1,1).data[3],0,'Opponent no longer occupies the top-right');

const bolt=moves.find(m=>m.name==='thunderbolt'),slash=moves.find(m=>m.name==='slash');
trainerAttackStart(view,{actor,target,move:bolt});announceMove(view,actor,bolt);trainerAttackStart(view,{actor:target,target:actor,move:slash});announceMove(view,target,slash);
assert.equal(view.moveLabels.size,2,'One side announcing a move preserves the opposing banner');
const lane=createCanvas(540,960);drawTrainerMoveLane(lane.getContext('2d'),view);view._zoomNow=1.7;view._panNow=-100;view._panXNow=80;actor.pos.x+=50;target.pos.y-=70;
const moved=createCanvas(540,960);drawTrainerMoveLane(moved.getContext('2d'),view);assert(!lane.toBuffer('image/png').equals(moved.toBuffer('image/png')),'Move banners follow their actor after the requested position correction');
snap('06–07 · MIRRORED HUD + MOVE LANE');

const ground=createCanvas(540,960),repeat=createCanvas(540,960),v={arena:'silver',images:view.images,clock:0,cinematic:true};drawSilverSummit(ground.getContext('2d'),v);drawSilverSummit(repeat.getContext('2d'),v);assert(ground.toBuffer('image/png').equals(repeat.toBuffer('image/png')),'Snowbanks and rocks are stable');
const snow=createCanvas(540,960),snowLater=createCanvas(540,960);drawSilverSnow(snow.getContext('2d'),v);drawSilverSnow(snowLater.getContext('2d'),{...v,clock:1});assert(!snow.toBuffer('image/png').equals(snowLater.toBuffer('image/png')),'Snow drifts independently of the floor');
assert(drawGameEnvironment(ground.getContext('2d'),v),'Custom snow ground is not covered by the generic tile pass');
assert.equal(decodeMatchURL('http://localhost:4173/?mode=trainer&p1=red&p2=blue&arena=silver&seed=42').arena,'silver');
assert(fs.existsSync('dist/assets/arenas/silver.png'));

setup('champion');snap('08 · CHAMPION ROOM');
const champ=createCanvas(540,960);drawStadiumSurface(champ.getContext('2d'),{arena:'champion'});assert(champ.getContext('2d').getImageData(270,500,1,1).data[0]>120,'Gold emblem remains on the room floor');

const [a,b]=setup('silver');let contacts=0,nonOverlap=0,receipt=[];const wait=async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++){view.draw(1/60);if(view.duelContact){contacts++;const aa=duelBody(a),bb=duelBody(b);if(Math.abs(aa.x-bb.x)>=(aa.w+bb.w)/2-1||Math.abs(aa.y-bb.y)>=(aa.h+bb.h)/2-1)nonOverlap++;}}};
const audio={sfx(){},cry(){},duck(){},synth(){},dash(){},cue(){}};
await choreographTrainerExchange({actor:a,target:b,move:slash,damage:30,mult:1,crit:false,dodge:false},{view,audio,wait,valid:()=>true,rng:()=>.99,log(){},onDamage:n=>receipt.push(n)});
assert(contacts>0&&contacts===nonOverlap,'Contact movement closes the gap without sprite overlap');assert.equal(b.hp,970);assert.deepEqual(receipt,[30]);const end={...a.pos};snap('10 · CLOSE CONTACT + FOLLOW-THROUGH');
assert(Math.hypot(end.x-a.baseHome.x,end.y-a.baseHome.y)>25,'Fighters retain their new positions instead of returning to a slot');
await choreographTrainerExchange({actor:b,target:a,move:bolt,damage:20,mult:1,crit:false,dodge:false},{view,audio,wait,valid:()=>true,rng:()=>.99,log(){}});assert.equal(a.hp,980);snap('10 · REPOSITIONED RANGED EXCHANGE');
view.trainerTag=true;const tag=createCanvas(540,960);drawTrainerMoveLane(tag.getContext('2d'),view);assert.equal(tag.getContext('2d').getImageData(10,139,1,1).data[3],0,'Tag layout stays separate');view.trainerTag=false;

const montage=createCanvas(shots.length*270,510),mc=montage.getContext('2d');mc.fillStyle='#101a25';mc.fillRect(0,0,montage.width,montage.height);shots.forEach(({label,canvas},i)=>{mc.drawImage(canvas,i*270,30,270,480);mc.fillStyle='#f2dcac';mc.font='bold 10px sans-serif';mc.fillText(label,i*270+6,20,258);});fs.writeFileSync('D:/pokemon-reference/reference-batch-one-v58.png',montage.toBuffer('image/png'));
console.log('PASS: first ten reference sections, deterministic snowy composition/rocks, sprite hierarchy and native poses, mirrored top HUD/item/timer, actor-anchored dual move labels, champion architecture, VS intro, non-overlapping continuous contact/ranged movement, original damage and shareable arena.');
