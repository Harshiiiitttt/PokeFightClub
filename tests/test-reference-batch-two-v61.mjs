import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves} from '../dist/engine.js';
import {choreographTrainerExchange} from '../dist/trainer-combat.js';
import {trainerMoveAnchor,announceMove,drawTrainerMoveLane} from '../dist/move-labels.js';
import {dashTrailPoint,drawDuelApproach} from '../dist/duel-approach.js';
import {startHurricane,isHurricaneTrapping,updateHurricane} from '../dist/hurricane-fx.js';
import {referenceImpact,drawMangaImpact,referenceReadout,referenceReadoutStyle,drawReferenceReadouts} from '../dist/reference-duel.js';
import {trainerNeedsShield} from '../dist/trainer-shields.js';
import {trainerRecallPause,drawTrainerRecallCaption} from '../dist/trainer-recall.js';

const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),audio={sfx(){},cry(){},duck(){},synth(){},dash(){},cue(){}},shots=[];
function setup(){
 const all=[6,25].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true,reserve:false,benched:false}));view.arena='champion';view.mount(all);view.referenceDuel=true;view.cinematic=true;view.canLowHpMega=()=>false;view.canMidEvolve=()=>false;
 for(const p of all){p.hp=p.max=1000;p.options=[];}all[0].pos={x:170,y:400};all[1].pos={x:345,y:640};view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');view.draw(0);return all;
}
const snap=label=>{studio.renderCompositeFrame();const canvas=createCanvas(540,960);canvas.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push({label,canvas});};
const advance=ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++)view.draw(1/60);};
const attack=(a,b,name,extra={})=>({actor:a,target:b,move:moves.find(m=>m.name===name),damage:30,mult:1,crit:false,dodge:false,...extra});
async function exchange(a,observer=()=>{},extra={}){await choreographTrainerExchange(a,{view,audio,wait:async ms=>{for(let i=0;i<Math.ceil(ms/1000*60);i++){view.draw(1/60);observer();}},valid:()=>true,rng:()=>.99,log(){},...extra});}

// Move names follow the actual actor through camera movement and airborne/surfing lifts.
let [a,b]=setup();announceMove(view,b,moves.find(m=>m.name==='earth-power'));const initial=trainerMoveAnchor(view,b);b.pos.x-=60;b.aerialLift=45;const moved=trainerMoveAnchor(view,b);assert(moved.x<initial.x&&moved.y<initial.y);view._zoomNow=1.3;view._panXNow=22;view._panNow=-30;const zoomed=trainerMoveAnchor(view,b);assert.notDeepEqual(zoomed,moved);view.draw(0);snap('MOVE ABOVE ITS USER');
const labels=createCanvas(540,960);drawTrainerMoveLane(labels.getContext('2d'),view);assert(labels.toBuffer('image/png').length>2000);

// 11: dash echoes and dust use the same curved, eased trajectory as the sprite.
const dash={kind:'approach-sweep',from:{x:150,y:400},to:{x:330,y:580},fighter:a,curve:24,arc:16,easing:'strike',slash:true};
assert.deepEqual(dashTrailPoint(dash,0),dash.from);assert(Math.abs(dashTrailPoint(dash,1).x-dash.to.x)<.001);const middle=dashTrailPoint(dash,.5);assert(middle.x>150&&middle.y<580);
const d1=createCanvas(540,960),d2=createCanvas(540,960);drawDuelApproach(d1.getContext('2d'),dash,.5,view);drawDuelApproach(d2.getContext('2d'),dash,.5,view);assert(d1.toBuffer('image/png').equals(d2.toBuffer('image/png')));

// 12–13: a missed storm must stay at the vacated location without moving or confusing its target.
[a,b]=setup();const miss=startHurricane(view,attack(a,b,'hurricane',{dodge:true}),{confuse:true});const before={...b.pos};assert(miss.miss);assert(!isHurricaneTrapping(view,b));view.clock+=.35;updateHurricane(view,.35);assert.deepEqual(b.pos,before);assert.equal(b.aerialLift,0);assert(!b.confused);view.clock+=.4;updateHurricane(view,.4);assert.equal(view.activeHurricane,null);
for(const name of ['hurricane','pin-missile']){
 [a,b]=setup();await exchange(attack(a,b,name,{dodge:true}));assert.equal(b.hp,1000);assert(view.duelDodgeFollowup);assert(!isHurricaneTrapping(view,b));let began=null;const end=view.clock;
 await exchange(attack(b,a,'tackle'),()=>{}, {log:t=>{if(t.includes(' uses '))began??=view.clock;}});assert.equal(began,end,'Dodge follow-up has no formation delay');assert.equal(a.hp,970);
}

// 13/15: sustained layered Hurricane and a live moving-target Thunderbolt coexist.
[a,b]=setup();let stormShot=false,boltShot=false;
await exchange(attack(a,b,'hurricane'),()=>{if(!stormShot&&view.activeHurricane&&b.aerialLift>65){snap('LAYERED HURRICANE');stormShot=true;}},{rng:()=>.1});assert(stormShot&&view.activeHurricane);assert.equal(b.hp,970);
await exchange(attack(b,a,'thunderbolt'),()=>{const e=view.effects.find(e=>e.kind==='anime-electric'&&e.victim);if(e&&!boltShot&&view.activeHurricane&&view.clock-e.start>.15){assert(Math.abs(e.to.y-(a.pos.y-(a.aerialLift||0)))<.001);snap('STORM + THUNDERBOLT');boltShot=true;}});assert(boltShot);assert.equal(a.hp,970);

// 14: Bite closes the distance and creates its own jaw-contact effect.
[a,b]=setup();let jaw=false,dashSeen=false;await exchange(attack(a,b,'bite'),()=>{jaw||=view.effects.some(e=>e.kind==='bite');dashSeen||=view.effects.some(e=>e.kind==='approach-sweep');});assert(jaw&&dashSeen);assert.equal(b.hp,970);

// 16: three visible needle groups arrive at the three real damage ticks, sharing one budget.
[a,b]=setup();const hits=[];let volleyStart=null,pinShot=false;
await exchange(attack(a,b,'pin-missile',{damage:31}),()=>{const e=view.effects.find(e=>e.kind==='pin-missile');if(e){volleyStart??=e.start;if(!pinShot&&view.clock-e.start>.12){snap('THREE NEEDLE VOLLEYS');pinShot=true;}}},{onDamage:n=>hits.push({n,t:view.clock})});
assert.deepEqual(hits.map(h=>h.n),[11,10,10]);assert.equal(b.hp,969);assert(Math.abs(hits[0].t-volleyStart-.25)<.025);for(let i=1;i<hits.length;i++)assert(Math.abs(hits[i].t-hits[i-1].t-.16)<.025);
for(const [name,kind,label] of [['shadow-ball','type-flight','COMPACT SHADOW BALL'],['rock-slide','conference-rocks','FALLING ROCK SLIDE']]){
 [a,b]=setup();let captured=false;await exchange(attack(a,b,name),()=>{const e=view.effects.find(e=>e.kind===kind);if(e&&!captured&&(view.clock-e.start)/e.duration>.3){snap(label);captured=true;}});assert(captured);assert.equal(b.hp,970);
}

// 17: shields appear only for a real close exchange beside the trainer, then fade.
[a,b]=setup();a.pos={x:232,y:300};b.pos={x:310,y:300};a.action='Attack';view.trainerExchange=true;view.duelContact={actor:a,target:b};view.trainerAttack={...attack(a,b,'slash'),until:99,impactAt:view.clock};assert(trainerNeedsShield(view,0));assert(!trainerNeedsShield(view,1));advance(80);snap('SITUATIONAL HEX SHIELD');a.pos.y=b.pos.y=520;assert(!trainerNeedsShield(view,0));advance(250);

// 18: strong messages get readable lanes instead of a pile of same-sized text.
assert(referenceReadoutStyle('PIKACHU FAINTED!').size>referenceReadoutStyle('12').size);
view.referenceReadouts=[];for(const text of ['10','11','12','3 HIT COMBO!'])referenceReadout(view,b,text,'#ffe1a1',15);const rcan=createCanvas(540,960);drawReferenceReadouts(rcan.getContext('2d'),view);assert(rcan.toBuffer('image/png').length>1000);

// 19: recalling a living Pokémon keeps its HP and uses a distinct outgoing/incoming caption.
const hp=b.hp;await trainerRecallPause(view,1,a,async()=>{assert.equal(view.trainerRecall.kind,'switch');assert.equal(view.trainerRecall.departing,b);const texts=[],c=createCanvas(540,960).getContext('2d');const proxy=new Proxy(c,{get(o,k){if(k==='fillText')return t=>texts.push(t);const v=o[k];return typeof v==='function'?v.bind(o):v;},set(o,k,v){o[k]=v;return true;}});drawTrainerRecallCaption(proxy,view);assert(texts.some(t=>t.includes('come back!')));},()=>true,{...b.pos},'switch',b);assert.equal(b.hp,hp);assert.equal(view.trainerRecall,null);

// 20: the ~70 ms manga frame freezes its exact impact pose and remains underneath colored HUDs.
[a,b]=setup();b.aerialLift=34;view.draw(0);referenceImpact(view,attack(a,b,'slash',{crit:true}),30);const state=view.mangaImpact;assert(state&&state.duration===.07);assert(state.center.y<b.pos.y);const m1=createCanvas(540,960);drawMangaImpact(m1.getContext('2d'),view);b.pos.x+=70;b.pos.y+=40;const m2=createCanvas(540,960);drawMangaImpact(m2.getContext('2d'),view);assert(m1.toBuffer('image/png').equals(m2.toBuffer('image/png')),'Impact pose and focal point cannot drift');b.pos={...state.bodies[1].pos};view.draw(0);studio.renderCompositeFrame();snap('70 MS IMPACT · HUD ABOVE');const pix=studio.canvas.native.getContext('2d').getImageData(0,0,260,120).data;let color=0;for(let i=0;i<pix.length;i+=4)if(Math.max(pix[i],pix[i+1],pix[i+2])-Math.min(pix[i],pix[i+1],pix[i+2])>60)color++;assert(color>200);view.presentationTime=state.start+.071;const empty=createCanvas(540,960);drawMangaImpact(empty.getContext('2d'),view);assert.equal(empty.getContext('2d').getImageData(1,1,1,1).data[3],0);

const sheet=createCanvas(5*270,Math.ceil(shots.length/5)*510),c=sheet.getContext('2d');c.fillStyle='#111b27';c.fillRect(0,0,sheet.width,sheet.height);shots.forEach(({label,canvas},i)=>{const x=i%5*270,y=Math.floor(i/5)*510;c.drawImage(canvas,x,y+30,270,480);c.fillStyle='#f0d6a5';c.font='bold 11px sans-serif';c.fillText(label,x+6,y+20,258);});fs.writeFileSync('D:/pokemon-reference/reference-batch-two-v61.png',sheet.toBuffer('image/png'));
console.log('PASS: actor-anchored move names; sections 11–20; curved dash tracking, instant dodges, harmless missed storms, layered Hurricane/Thunderbolt overlap, Bite jaws, synchronized Pin Missile damage, Shadow Ball/Rock Slide, proximity shields, feedback hierarchy, live recall and frozen 70 ms manga frame below HUD.');
