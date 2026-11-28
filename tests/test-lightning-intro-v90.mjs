import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {electricBoltPaths} from '../dist/lightning-path.js';
import {drawDuelAnimeFX} from '../dist/duel-anime-fx.js';
import {stampThunderGroove,resetBeamGrooves} from '../dist/beam-ground-traces.js';
import {drawDramaticTrainerIntro} from '../dist/trainer-intro.js';
import {shuffledOrder,movedOrder} from '../dist/team-order.js';
import {createFighter,moves} from '../dist/engine.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),canvas=createCanvas(540,960),c=canvas.getContext('2d');
const original=[25,6,9,3,131,143];for(let seed=0;seed<50;seed++){let n=seed;const shuffled=shuffledOrder(original,()=>((n=Math.imul(n+1,1664525)>>>0)/4294967296));assert.notDeepEqual(shuffled,original);assert.deepEqual([...shuffled].sort((a,b)=>a-b),[...original].sort((a,b)=>a-b));}assert.deepEqual(movedOrder(original,0,5),[6,9,3,131,143,25]);assert.equal(original[0],25);
view.arena='champion';const fighters=[25,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true}));view.mount(fighters);const [actor,target]=fighters;actor.pos={x:170,y:380};target.pos={x:350,y:660};view.referenceDuel=true;
for(const name of ['thunderbolt','thunder']){resetBeamGrooves(view);const e={kind:'anime-electric',caster:actor,victim:target,from:view.mouth(actor,target),to:{...target.pos},duration:.55,start:0};drawDuelAnimeFX(c,e,.6);assert.equal(e.strikePaths.length,6);const a={actor,target,move:moves.find(m=>m.name===name),mult:1,dodge:false,electricEffect:e};const mark=stampThunderGroove(view,a);const expected=electricBoltPaths({x:actor.pos.x,y:actor.pos.y+28*(mark.paths[0][0].y-actor.pos.y)/28},{x:mark.paths[0].at(-1).x,y:mark.paths[0].at(-1).y},e.strikeTick);assert.deepEqual(mark.paths.slice(0,6),expected,'Electric cracks share the exact bolt bends and branch junctions');}
// Neither trainer intro variant should paint a dark full-screen rectangle.
for(const tag of [false,true]){view.trainerTag=tag;view.matchIntro={start:view.presentationTime-.95,duration:3,names:['RED','BLUE'],lineups:[[25,6,9,3,131,143],[9,6,3,25,143,131]]};let dark=0;const proxy=new Proxy(c,{get:(o,k)=>k==='fillRect'?(x,y,w,h)=>{if(w>=540&&h>=860&&/^#(07|0d|1f)/.test(o.fillStyle))dark++;return o.fillRect(x,y,w,h);}:typeof o[k]==='function'?o[k].bind(o):o[k],set:(o,k,v)=>{o[k]=v;return true;}});drawDramaticTrainerIntro(proxy,view);assert.equal(dark,0);}
view.trainerTag=false;view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');view.draw(0);studio.renderCompositeFrame();fs.writeFileSync('D:/pokemon-reference/intro-bright-v90.png',studio.canvas.native.toBuffer('image/png'));view.matchIntro=null;
console.log('PASS: shared lightning/crack geometry for Thunderbolt and Thunder, preserved team membership, and both intro variants without dark full-screen overlays.');
