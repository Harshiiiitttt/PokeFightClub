import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves} from '../dist/engine.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {prepareReferenceAttack,splitHitDamage,drawMangaImpact,queueReferenceRanged,referenceCamera} from '../dist/reference-duel.js';
import {duelBody} from '../dist/duel-clearance.js';
import {safeCameraPose} from '../dist/trainer-camera.js';
import {initAnimeBattle,animeStatusTurn,animeStat} from '../dist/anime-mechanics.js';
import {encodeMatchURL,decodeMatchURL} from '../dist/match-sharing.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json','utf8')),audio={sfx(){},cry(){},duck(){},synth(){},dash(){}};
let actor,target,captures=[],strikeCalls=0,receipts=[],tracked=0,travel=0,minGap=Infinity,seenSound=false;
function setup(){
 const fighters=[25,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true,reserve:false,benched:false}));
 view.mount(fighters);view.referenceDuel=true;view.cinematic=true;view.arena='autumn';view.drawArena();view.ending=false;view.phaseTransition=false;view.canLowHpMega=()=>false;view.canMidEvolve=()=>false;view.trainerMode=true;view.trainerTag=false;
 [actor,target]=fighters;actor.pos={x:190,y:470};target.pos={x:350,y:625};actor.hp=actor.max=1000;target.hp=target.max=1000;target.options=[];
 view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');strikeCalls=0;receipts=[];tracked=0;travel=0;minGap=Infinity;seenSound=false;return fighters;
}
function save(label){studio.renderCompositeFrame();const c=createCanvas(540,960);c.getContext('2d').drawImage(studio.canvas.native,0,0);captures.push({label,canvas:c});}
let shot=null;
async function wait(ms){for(let i=0;i<Math.ceil(ms/1000*60);i++){
 seenSound ||= view.effects.some(e=>e.style==='sound');
 const before={...target.pos};view.draw(1/60);travel+=Math.hypot(target.pos.x-before.x,target.pos.y-before.y);
 const a=duelBody(actor),b=duelBody(target),gx=Math.abs(a.x-b.x)-(a.w+b.w)/2,gy=Math.abs(a.y-b.y)-(a.h+b.h)/2;minGap=Math.min(minGap,Math.max(gx,gy));
 assert(Math.max(gx,gy)>=2.5,'Physical bodies must remain separated');
 for(const p of [actor,target]){assert(p.pos.x>=48&&p.pos.x<=492);assert(p.pos.y>=(p.floodEdge?216:274)-.1&&p.pos.y<=(p.floodEdge?836:780)+.1);}
 const pose=safeCameraPose(view._zoomNow,view._panXNow,view._panNow,view.cameraShakeX,view.cameraShakeY);assert(Math.abs(pose.panX-view._panXNow)<.01);
 const beam=view.effects.find(e=>['reference-ranged','type-flight'].includes(e.kind)&&e.victim);if(beam){tracked++;assert(Math.abs(beam.to.x-target.pos.x)<.01);assert(Math.abs(beam.to.y-target.pos.y)<.01);}
 if(shot==='manga'&&view.mangaImpact&&view.presentationTime-view.mangaImpact.start<.09){const debug=createCanvas(540,960);drawMangaImpact(debug.getContext('2d'),view);assert.equal(debug.getContext('2d').getImageData(10,200,1,1).data[3],255);assert.equal(view.overlayCtx.getImageData(10,200,1,1).data[3],255,'Manga cut must survive all live overlay layers');save('MANGA CONTACT');shot=null;}
 if(shot==='flood'&&view.effects.some(e=>e.kind==='reference-flood'&&(view.clock-e.start)>.5)){save('MUDDY WATER');shot=null;}
 if(shot==='beam'&&beam&&(view.clock-beam.start)>.4){save('TRACKING BEAM');shot=null;}
 if(shot==='combo'&&view.referenceReadouts.length>=3){save('REAL MULTI-HIT');shot=null;}
}}
const ctx={view,audio,wait,valid:()=>true,rng:()=>.99,log(){},onStrike(){strikeCalls++;},onDamage(n){receipts.push(n);}};
function attack(name,damage=21,extra={}){return{actor,target,move:moves.find(m=>m.name===name),damage,mult:1,crit:false,dodge:false,...extra};}
assert.deepEqual(splitHitDamage(21,2),[11,10]);assert.deepEqual(splitHitDamage(2,3),[1,1,0]);
setup();let a=attack('double-kick',100);const guarded=prepareReferenceAttack(a,{view,rng:()=>0});assert(guarded.blocked);assert.equal(guarded.damage,65);assert.equal(prepareReferenceAttack(guarded,{view,rng:()=>0}),guarded);assert.equal(prepareReferenceAttack({...a,dodge:true},{view,rng:()=>{throw Error('Dodge must not roll guard');}}).damage,100);
shot='combo';await choreographTrainerExchange(attack('double-kick'),ctx);assert.equal(target.hp,979);assert.deepEqual(receipts,[11,10]);assert.equal(strikeCalls,1);assert(view.referenceReadouts.some(r=>r.text==='2 HIT COMBO!'));assert(minGap<15,'Physical attacks must visibly reach the opponent');
setup();await choreographTrainerExchange(attack('water-shuriken',23),ctx);assert.equal(target.hp,977);assert.deepEqual(receipts,[8,8,7]);assert.equal(strikeCalls,1);
setup();shot='manga';await choreographTrainerExchange(attack('metal-claw',30,{crit:true}),ctx);assert.equal(target.hp,970);assert(captures.some(s=>s.label==='MANGA CONTACT'));assert(travel>30,'Defender must reposition');
setup();shot='flood';await choreographTrainerExchange(attack('muddy-water',35),ctx);assert.equal(target.hp,965);assert.equal(strikeCalls,1);assert(captures.some(s=>s.label==='MUDDY WATER'));
setup();shot='beam';await choreographTrainerExchange(attack('hyper-beam',35),ctx);assert.equal(target.hp,965);assert.equal(view.mangaImpact,null,'Non-heavy hits must not trigger manga impact cut');assert(tracked>8);assert(travel>45);assert(captures.some(s=>s.label==='TRACKING BEAM'));
setup();const original={...target.pos};await choreographTrainerExchange(attack('swift',0,{dodge:true}),ctx);assert.equal(target.hp,1000);const missed=view.effects.find(e=>e.kind==='reference-ranged'&&e.miss);assert(missed);assert(!missed.victim);assert(Math.hypot(missed.lockedTo.x-target.pos.x,missed.lockedTo.y-target.pos.y)>30);
setup();await choreographTrainerExchange(prepareReferenceAttack(attack('tackle',100),{view,rng:()=>0}),ctx);assert.equal(target.hp,935);assert(view.referenceReadouts.some(r=>r.text==='BLOCKED'));
setup();target.hp=5;await choreographTrainerExchange(attack('double-kick',21),ctx);assert.equal(target.hp,0);assert.deepEqual(receipts,[5]);assert(!view.referenceReadouts.some(r=>r.text==='2 HIT COMBO!'),'No phantom second hit after a KO');
setup();initAnimeBattle(view,{depth:true});const before=animeStat(target,4);await animeStatusTurn({actor,target,move:{name:'metal-sound',type:'steel',category:'status',power:0,fx:'sound'}},{...ctx,rng:()=>0});assert.equal(target.stages[4],-2);assert(animeStat(target,4)<before);assert(seenSound);
setup();view.cinematic=false;await choreographTrainerExchange(attack('tackle',30,{crit:true}),ctx);assert.equal(view.mangaImpact,null);view.referenceDuel=false;assert.equal(referenceCamera(view),false);assert.equal(queueReferenceRanged(view,attack('surf'),actor.pos,target.pos,'#9ee'),true,'Layered Surf remains available with reference choreography off');
const url=encodeMatchURL('http://localhost/',{mode:'trainer-duel',teams:[[25,6,3,9,131,143],[18,65,112,103,130,59]],arena:'autumn',seed:42,referenceDuel:false});assert.equal(decodeMatchURL(url).arena,'autumn');assert.equal(decodeMatchURL(url).referenceDuel,false);
const sheet=createCanvas(2160,1010),c=sheet.getContext('2d');c.fillStyle='#121824';c.fillRect(0,0,2160,1010);captures.slice(0,4).forEach((s,i)=>{c.drawImage(s.canvas,i*540,50);c.fillStyle='#efd4a0';c.font='bold 16px sans-serif';c.fillText(s.label,i*540+20,31);});fs.writeFileSync('D:/pokemon-reference/reference-duel-v38.png',sheet.toBuffer('image/png'));
console.log('PASS: real split damage and one strike callback, physical clearance, moving beam endpoints, full-field muddy water, true dodge/guard/KO results, manga cuts, Metal Sound stat reduction, bounded camera, reduced motion and shared Autumn arena settings.');
