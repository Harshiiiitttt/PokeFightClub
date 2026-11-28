import assert from 'node:assert/strict';
import fs from 'node:fs';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter,moves} from '../dist/engine.js';
import {effectBehindFighters,frontAttackers,applyAttackDepth} from '../dist/attack-depth.js';
import {trainerAttackStart} from '../dist/trainer-duel.js';
import {triggerTrainerCutIn,drawTrainerCutIn} from '../dist/duel-showcase.js';
import {trainerSpriteRect} from '../dist/trainer-duel.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json'));
view.pokemonOnly=false;view.arena='champion';const f=[6,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true}));view.mount(f);view.referenceDuel=true;view._zoomNow=1;view._panXNow=view._panNow=view.cameraShakeX=view.cameraShakeY=0;
f[0].pos={x:180,y:410};f[1].pos={x:360,y:610};view.updateSprites();view.overlayCtx.clearRect(0,0,540,960);
for(const [p,color] of [[f[0],'#ed2635'],[f[1],'#27d65c']]){const c=p.el.querySelector('canvas'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.fillStyle=color;g.fillRect(0,0,c.width,c.height);}
function colorAt(p){const r=trainerSpriteRect(p);return [...studio.ctx.getImageData(Math.round(r.x+r.width/2),Math.round(r.y+r.height*.5),1,1).data].slice(0,3);}
for(const actor of f){const target=f.find(p=>p!==actor);trainerAttackStart(view,{actor,target,move:moves.find(m=>m.name==='flamethrower')});view.effects=[{kind:'cinematic-beam',actor,start:view.clock,duration:1}];applyAttackDepth(view);
 assert(Number(actor.el.style.zIndex)<1000&&Number(target.el.style.zIndex)<1000);assert.equal(frontAttackers(view).size,0);
 view.entranceCtx.clearRect(0,0,540,960);view.ctx.fillStyle='#244fed';view.ctx.fillRect(0,0,540,960);studio.renderCompositeFrame();
 assert.deepEqual(colorAt(actor),[36,79,237],'Recorded caster is beneath its beam from either side');assert.deepEqual(colorAt(target),[36,79,237],'Recorded defender is below the beam');
}
trainerAttackStart(view,{actor:f[0],target:f[1],move:moves.find(m=>m.name==='thunder')});view.effects=[{kind:'anime-electric',caster:f[0],victim:f[1],start:view.clock,duration:1}];applyAttackDepth(view);assert.equal(frontAttackers(view).size,0);assert(Number(f[0].el.style.zIndex)<1000);
assert(effectBehindFighters(view.effects[0]));assert(effectBehindFighters({kind:'dynamic-thunder-crawl'}));assert(!effectBehindFighters({kind:'cinematic-beam'}));assert(!effectBehindFighters({kind:'reference-flood',behindFighters:true}));
view.ctx.clearRect(0,0,540,960);view.entranceCtx.fillStyle='#244fed';view.entranceCtx.fillRect(0,0,540,960);studio.renderCompositeFrame();assert.deepEqual(colorAt(f[0]),[237,38,53]);assert.deepEqual(colorAt(f[1]),[39,214,92]);
view.clock+=2;applyAttackDepth(view);assert.equal(frontAttackers(view).size,0,'Restore normal depth after effects expire');
view.trainerCutIn=null;triggerTrainerCutIn(view,{title:'10,000,000 VOLT!',duration:5});assert.equal(view.trainerCutIn,null);triggerTrainerCutIn(view,{title:'TERASTALLIZE!'});assert.equal(view.trainerCutIn,null);
for(const title of ['FINAL ACE!','FINISHING BLOW!']){triggerTrainerCutIn(view,{title,duration:4});assert.equal(view.trainerCutIn.duration,.8);view.presentationTime+=.801;drawTrainerCutIn(view.overlayCtx,view);assert.equal(view.trainerCutIn,null);}
console.log('PASS: Thunder below both fighters, both fighters below beams in either direction in live DOM and actual recording pixels, Surf depth, expired-layer cleanup, only two cut-ins lasting exactly 0.8s.');
