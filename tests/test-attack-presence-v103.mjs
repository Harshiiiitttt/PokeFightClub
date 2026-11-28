import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {queueAttackPresence,drawAttackPresence,attackCameraKick} from '../dist/attack-presence.js';
import {createFighter,moves,colors} from '../dist/engine.js';
import {duelBody} from '../dist/duel-clearance.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json'));
function setup(){view.arena='champion';view.pokemonOnly=false;const f=[6,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true}));view.mount(f);view.referenceDuel=true;view.canLowHpMega=view.canMidEvolve=()=>false;f[0].pos={x:220,y:460};f[1].pos={x:310,y:560};for(const p of f)p.hp=p.max=1000;view.updateSprites();return f;}
let [actor,target]=setup();const hp=target.hp,from={...actor.pos},to={...target.pos},a={actor,target,move:moves.find(m=>m.name==='flamethrower'),damage:34,mult:1,dodge:false,crit:false};
assert(queueAttackPresence(view,a,'windup',200));assert(queueAttackPresence(view,a,'release'));assert(queueAttackPresence(view,a,'hit'));assert(!queueAttackPresence(view,a,'hit'),'Deduplicate simultaneous hit callbacks');
assert.equal(target.hp,hp);assert.deepEqual(actor.pos,from);assert.deepEqual(target.pos,to);assert(!view.craterMarks.length&&!view.groundScratches.length,'Body effects never add ground damage');
assert(!queueAttackPresence(view,{...a,dodge:true},'hit'));assert(!queueAttackPresence(view,{...a,mult:0},'hit'));view.cinematic=false;assert(!queueAttackPresence(view,a,'release'));view.cinematic=true;
const kick=attackCameraKick(view);view.presentationTime+=.07;const half=attackCameraKick(view);assert(Math.hypot(half.x,half.y)<Math.hypot(kick.x,kick.y));view.presentationTime+=.1;assert.deepEqual(attackCameraKick(view),{x:0,y:0});
const sheet=createCanvas(960,480),g=sheet.getContext('2d');let cells=0;const fingerprints=new Set();
for(const type of Object.keys(colors)){
 const move=moves.find(m=>m.type===type&&m.power>0);if(!move)continue;view.clock+=1;queueAttackPresence(view,{...a,move},'hit');const e=view.effects.at(-1),c=createCanvas(160,160),ctx=c.getContext('2d');
 ctx.save();ctx.translate(80-e.point.x,72-e.point.y);assert(drawAttackPresence(ctx,e,.3,view));ctx.restore();const pixels=ctx.getImageData(0,0,160,160).data;assert(pixels.some((v,i)=>i%4===3&&v>0),type+' impact must be visible');fingerprints.add(Buffer.from(pixels).toString('base64'));
 g.fillStyle='#1a2635';g.fillRect((cells%6)*160,Math.floor(cells/6)*160,160,160);g.drawImage(c,(cells%6)*160,Math.floor(cells/6)*160);g.fillStyle='#f4e7cf';g.font='bold 12px sans-serif';g.fillText(type.toUpperCase(),(cells%6)*160+10,Math.floor(cells/6)*160+145);cells++;
}
assert(fingerprints.size>=14,'Different types have distinct body impact renders');fs.writeFileSync('D:/pokemon-reference/attack-impacts-v103.png',sheet.toBuffer('image/png'));
const shots=[];for(const name of ['flamethrower','thunderbolt','slash','close-combat']){
 [actor,target]=setup();let captured=false,phases=new Set(),heals=target.hp;
 const advance=async ms=>{
  for(let i=0;i<Math.ceil(ms/1000*60);i++){view.draw(1/60);assert(target.hp<=heals);heals=target.hp;
   for(const e of view.effects.filter(e=>e.kind==='attack-presence'&&view.clock>=e.start&&view.clock<e.start+e.duration)){phases.add(e.phase);if(!captured&&e.phase==='hit'&&view.clock-e.start>.08){studio.renderCompositeFrame();const c=createCanvas(540,960);c.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push(c);captured=true;}}
  }
 };
 await choreographTrainerExchange({actor,target,move:moves.find(m=>m.name===name),damage:34,mult:1,dodge:false,crit:false},{view,audio:{sfx(){},synth(){},cry(){},dash(){},duck(){}},rng:()=>.5,valid:()=>true,log(){},wait:advance});await advance(220);
 assert.deepEqual([...phases].sort(),['hit','release','windup']);assert.equal(target.hp,966,'Presentation keeps the original damage budget');assert(captured,name+' hits visibly');
}
const gallery=createCanvas(1080,480);shots.forEach((s,i)=>gallery.getContext('2d').drawImage(s,i*270,0,270,480));fs.writeFileSync('D:/pokemon-reference/attack-scenes-v103.png',gallery.toBuffer('image/png'));
console.log('PASS: body-centered type effects, visible anticipation/release/hits for four live attacks, bounded camera kick, no effects on misses/immunity/reduced motion, no repositioning/ground scars from presentation, and exact damage.');
