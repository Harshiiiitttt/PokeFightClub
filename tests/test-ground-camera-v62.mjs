import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves} from '../dist/engine.js';
import {stampBattleMark,drawBattleMark} from '../dist/battle-ground-marks.js';
import {stampImpactCrater,drawImpactCrater,craterMaterialFor} from '../dist/impact-craters.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {duelCameraFrame} from '../dist/trainer-camera.js';
import {drawReferenceHeader} from '../dist/reference-header.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),audio={sfx(){},cry(){},duck(){},synth(){},dash(){},cue(){}},shots=[];
function setup(){const f=[6,25].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true,reserve:false,benched:false}));view.arena='champion';view.mount(f);view.referenceDuel=true;view.cinematic=true;view.canLowHpMega=()=>false;view.canMidEvolve=()=>false;for(const p of f){p.hp=p.max=1000;p.options=[];}f[0].pos={x:220,y:455};f[1].pos={x:325,y:610};view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');view.draw(0);return f;}
let [a,b]=setup();const before=view.bg.getImageData(0,0,540,960).data;
for(const kind of ['slash','scuff','broken','skid'])stampBattleMark(view,{x:190,y:440},{x:260,y:500},kind,.8,b);
assert.equal(view.effects.filter(e=>e.kind==='battle-mark').length,4);assert.deepEqual(view.bg.getImageData(0,0,540,960).data,before,'Marks must not permanently paint the scenery');
const hashes=new Set();for(const e of view.effects.filter(e=>e.kind==='battle-mark')){
 const c=createCanvas(540,960);drawBattleMark(c.getContext('2d'),e,.3);hashes.add(c.toBuffer('image/png').toString('base64'));const same=createCanvas(540,960);drawBattleMark(same.getContext('2d'),e,.3);assert(c.toBuffer('image/png').equals(same.toBuffer('image/png')));
 const total=canvas=>canvas.getContext('2d').getImageData(0,0,540,960).data.reduce((n,v,i)=>n+(i%4===3?v:0),0),full=total(c);c.getContext('2d').clearRect(0,0,540,960);drawBattleMark(c.getContext('2d'),e,.95);assert(total(c)<full*.3);c.getContext('2d').clearRect(0,0,540,960);drawBattleMark(c.getContext('2d'),e,1);assert.equal(total(c),0);
}assert.equal(hashes.size,4,'Slash, scuff, broken patches and skid trails have distinct shapes');
const length=view.effects.length;b.aerialLift=40;stampBattleMark(view,a.pos,b.pos,'broken',1,b);assert.equal(view.effects.length,length,'Airborne hits cannot tear up the floor');b.aerialLift=0;
for(let i=0;i<50;i++){view.duelBeat=i;stampBattleMark(view,a.pos,{x:220+i%8*11,y:500+i%5*17},'slash',.6,b);}assert.equal(view.effects.filter(e=>e.kind==='battle-mark').length,32,'Aftermath has a bounded effect budget');
assert.equal(craterMaterialFor('champion'),'stone');assert.equal(craterMaterialFor('silver'),'ice');

[a,b]=setup();const receipts=[];const wait=async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++)view.draw(1/60);};
const base=view.bg.getImageData(0,0,540,960).data;
for(const name of ['slash','body-slam'])await choreographTrainerExchange({actor:a,target:b,move:moves.find(m=>m.name===name),damage:20,mult:1,crit:false,dodge:false},{view,audio,wait,valid:()=>true,rng:()=>.99,log(){},onDamage:n=>receipts.push(n)});
assert.equal(b.hp,960);assert.deepEqual(receipts,[20,20]);assert(view.effects.some(e=>e.kind==='battle-mark'&&e.mark.kind==='slash'));assert(view.effects.some(e=>e.kind==='battle-mark'&&e.mark.kind==='skid'));assert.deepEqual(view.bg.getImageData(0,0,540,960).data,base);
const point=view.effects.find(e=>e.kind==='battle-mark').mark;const position=[point.x,point.y];a.pos.x+=30;view.draw(.016);assert.deepEqual([point.x,point.y],position,'Damage stays attached to the world instead of following a Pokémon');studio.renderCompositeFrame();const fight=createCanvas(540,960);fight.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push({label:'TRACKED EXCHANGE + AFTERMATH',canvas:fight});

// Framing uses body extents and full airborne lift, while the HUD renderer never inherits the camera transform.
const close=duelCameraFrame(view);assert(close&&close.zoom>=1&&close.zoom<=1.65);b.pos={x:400,y:760};a.pos={x:135,y:300};const wide=duelCameraFrame(view);assert(wide.zoom<close.zoom,'Pull back when the fighters spread out');b.aerialLift=160;const lifted=duelCameraFrame(view);assert(lifted.bounds.bottom<wide.bounds.bottom,'Airborne presentation changes the framed body bounds');
const hud1=createCanvas(540,960),hud2=createCanvas(540,960);drawReferenceHeader(hud1.getContext('2d'),view);view._zoomNow=1.65;view._panNow=-150;view._panXNow=90;drawReferenceHeader(hud2.getContext('2d'),view);assert(hud1.toBuffer('image/png').equals(hud2.toBuffer('image/png')),'HUD positions and fonts stay fixed under world-camera motion');

const detail=createCanvas(540,300),dc=detail.getContext('2d');dc.fillStyle='#849bad';dc.fillRect(0,0,540,300);
for(const [i,kind] of ['slash','scuff','broken','skid'].entries()){
 view.effects=[];stampBattleMark(view,{x:200,y:480},{x:260,y:500},kind,.9,b={id:25,aerialLift:0,surfLift:0});const e=view.effects[0],tile=createCanvas(540,960),tc=tile.getContext('2d');tc.drawImage(view.scenery.native,0,0);drawBattleMark(tc,e,.3);dc.drawImage(tile,175,460,140,90,i*135,20,135,240);dc.fillStyle='#172433';dc.font='bold 12px sans-serif';dc.fillText(kind.toUpperCase(),i*135+8,285);
}
fs.writeFileSync('D:/pokemon-reference/ground-marks-v62.png',detail.toBuffer('image/png'));
const sheet=createCanvas(540,960);sheet.getContext('2d').drawImage(shots[0].canvas,0,0);fs.writeFileSync('D:/pokemon-reference/ground-camera-v62.png',sheet.toBuffer('image/png'));
console.log('PASS: varied deterministic ground aftermath, directional trails, finite fade and bounded budget, no airborne floor damage, pristine scenery and original HP, body-aware camera pullback/elevation and camera-independent split HUD.');
