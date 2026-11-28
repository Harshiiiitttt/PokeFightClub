import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas,Image as NativeImage} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {WORLD_MARGIN as M,EXTENDED_WORLD} from '../dist/world-geometry.js';
import {buildWorldScenery,drawWorldCanvas,clearWorldEffects} from '../dist/world-scenery.js';
import {cameraBoundsFor} from '../dist/arena-layout.js';
import {safeCameraPose,duelCameraFrame} from '../dist/trainer-camera.js';
import {arenaCatalog} from '../dist/arena-catalog.js';
import {createFighter,moves} from '../dist/engine.js';
import {duelBody} from '../dist/duel-clearance.js';
import {frontAttackers,applyAttackDepth} from '../dist/attack-depth.js';
import {trainerAttackStart} from '../dist/trainer-duel.js';
import {beamFrame,beamProfile,drawCinematicBeam} from '../dist/cinematic-beams.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),shots=[];
function setup(ids=[6,9]){view.pokemonOnly=false;const f=ids.map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true}));view.mount(f);view.referenceDuel=true;view.stage.querySelector('#intro-overlay').classList.add('hidden');view.stage.querySelector('#result').classList.add('hidden');return f;}
view.arena='forest';let [actor,target]=setup();
assert.equal(view.worldScenery.width,540+M*2);assert.equal(view.canvas.width,540+M*2);assert.equal(view.entranceCanvas.height,960+M*2);assert.equal(view.overlayCanvas.width,540,'HUD remains screen aligned');assert.equal(view.scenery.style.visibility,'hidden');
// A painted sentinel on the obsolete border must not survive in the extended natural map.
view.bg.fillStyle='#ff00ff';view.bg.fillRect(0,0,24,960);view.bg.fillRect(516,0,24,960);buildWorldScenery(view);
for(const x of [0,10,529,539]){const px=view.worldScenery.getContext('2d').getImageData(x+M,500+M,1,1).data;assert(!(px[0]===255&&px[1]===0&&px[2]===255),'Discard old side border');}
let poses=0;
for(const arena of Object.keys(arenaCatalog)){
 view.arena=arena;view.drawArena();assert.deepEqual(cameraBoundsFor(view),EXTENDED_WORLD);
 const pixels=view.worldScenery.getContext('2d').getImageData(0,0,540+2*M,960+2*M).data;for(let y=0;y<960+2*M;y+=29)for(let x=0;x<540+2*M;x+=31)assert.equal(pixels[(y*(540+2*M)+x)*4+3],255,arena+' has opaque scenery beyond every edge');
 for(const z of [.82,1,1.25,1.8])for(const x of [-999,999])for(const y of [-999,999]){
  const pose=safeCameraPose(z,x,y,16,-18,cameraBoundsFor(view)),cv=createCanvas(216,384),c=cv.getContext('2d');c.fillStyle='#ff00ff';c.fillRect(0,0,216,384);c.scale(.4,.4);c.translate(270+pose.panX+pose.shakeX,480+pose.panY+pose.shakeY);c.scale(pose.zoom,pose.zoom);c.translate(-270,-480);drawWorldCanvas(c,view.worldScenery,view);const d=c.getImageData(0,0,216,384).data;for(let py=0;py<384;py++)for(const px of [0,215]){const i=(py*216+px)*4;assert(!(d[i]===255&&d[i+1]===0&&d[i+2]===255),'No exposed preview strip');}poses++;
 }
 if(['forest','kalos-river','frost','volcano','battlegrounds','temple'].includes(arena)){const p=safeCameraPose(1.1,270,0,0,0,cameraBoundsFor(view));Object.assign(view,{_zoomNow:p.zoom,_panXNow:p.panX,_panNow:p.panY,cameraShakeX:0,cameraShakeY:0});view.draw(0);studio.renderCompositeFrame();const c=createCanvas(540,960);c.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push(c);}
}
view.arena='champion';[actor,target]=setup();actor.pos={x:450,y:560};target.pos={x:500,y:720};view.updateSprites();const move=moves.find(m=>m.name==='flamethrower');trainerAttackStart(view,{actor,target,move});const profile=beamProfile(move,actor),e={kind:'cinematic-beam',actor,target,aim:target.pos,profile,start:-.4,duration:1};view.effects=[e];applyAttackDepth(view);assert.equal(frontAttackers(view).size,0);assert(Number(actor.el.style.zIndex)<1000&&Number(target.el.style.zIndex)<1000,'Both sprites stay beneath beams');
const ray=beamFrame(view,e);assert(ray.end.x>EXTENDED_WORLD.right||ray.end.y>EXTENDED_WORLD.bottom,'Beams reach past expanded camera space');clearWorldEffects(view);drawCinematicBeam(view.ctx,e,.4,view);const outer=view.ctx.getImageData(540+M,M, M,960).data;assert(outer.some((v,i)=>i%4===3&&v>0),'Effects render beyond the old 540px boundary');
for(const id of [6,9,181,282,376]){const p={...createFighter(cache[id],0,0),trainerDuel:true,pos:{x:270,y:480},direction:0};const b=duelBody(p);for(const dest of [{x:270,y:700},{x:270,y:260},{x:470,y:480}]){const m=view.mouthBase(p,{pos:dest});assert(m.x>=b.x-b.w/2&&m.x<=b.x+b.w/2&&m.y>=b.y-b.h/2&&m.y<=b.y+b.h/2,'Mouth stays inside visible sprite anatomy');}p.aerialLift=35;const base=view.mouthBase(p,{pos:{x:270,y:700}}),lifted=view.mouth(p,{pos:{x:270,y:700}});assert.equal(base.y-lifted.y,35);}
const sheet=createCanvas(1620,480);shots.forEach((s,i)=>sheet.getContext('2d').drawImage(s,i*270,0,270,480));fs.writeFileSync('D:/pokemon-reference/wide-world-v106.png',sheet.toBuffer('image/png'));
const spread=[6,9,376,282].map((id,i)=>Object.assign(createFighter(cache[id],i%2,Math.floor(i/2)),{trainerDuel:true,trainerTag:true}));view.mount(spread);spread.forEach((p,i)=>p.pos={x:i%2?475:65,y:i<2?350:730});const frame=duelCameraFrame(view);assert(frame.zoom<1,'Wide exchanges may pull back into the expanded scenery');for(const p of spread){const b=duelBody(p),x=270+(b.x-270)*frame.zoom+frame.panX,y=480+(b.y-480)*frame.zoom+frame.panY;assert(x-b.w*frame.zoom/2>=4&&x+b.w*frame.zoom/2<=536&&y-b.h*frame.zoom/2>=140&&y+b.h*frame.zoom/2<=820,'All active bodies stay in frame');}
// Switching out of Trainer Duel returns the original canvas dimensions and rendering path.
view.mount([createFighter(cache[6],0,0),createFighter(cache[9],1,0)]);assert.equal(view.canvas.width,540);assert.equal(view.entranceCanvas.height,960);assert.equal(view.scenery.style.visibility,'');
console.log('PASS: '+poses+' rasterized camera edge poses, opaque expanded scenery on all maps, old painted side strips removed, expanded FX without beam clipping, anatomy-based mouth origins/elevation, both sprites below beams, fixed HUD size and classic-mode isolation.');
