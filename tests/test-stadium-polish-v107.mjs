import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {STADIUM_VENUES,stadiumSeats,drawSteppedCrowd,drawStadiumLive,isStadiumArena} from '../dist/stadium-venues.js';
import {terrainPatches} from '../dist/terrain-continuity.js';
import {createFighter} from '../dist/engine.js';
import {arenaCatalog} from '../dist/arena-catalog.js';
import {updateTrainerCamera} from '../dist/trainer-duel.js';
import {buildWorldScenery} from '../dist/world-scenery.js';
const cache=JSON.parse(fs.readFileSync('dist/pokemon.json')),shots=[];
function setup(arena){view.arena=arena;view.pokemonOnly=false;const f=[6,9].map((id,team)=>Object.assign(createFighter(cache[id],team,0),{trainerDuel:true}));view.mount(f);view.referenceDuel=true;f[0].pos={x:90,y:450};f[1].pos={x:165,y:610};view.updateSprites();return f;}
assert(stadiumSeats().length>750,'Dense continuous spectator terraces');for(const s of stadiumSeats())assert(s.x<43||s.x>497||s.y<190||s.y>866,'Spectators stay off the court');
for(const id of ['battlegrounds','champion',...Object.keys(STADIUM_VENUES)]){
 setup(id);assert(isStadiumArena(id));const c=view.worldScenery.getContext('2d');let grass=0;
 for(let y=-130;y<1110;y+=27)for(let x=-130;x<690;x+=23){if(x>43&&x<497&&y>190&&y<866)continue;const p=c.getImageData(x+160,y+160,1,1).data;if(p[1]>p[0]*1.3&&p[1]>p[2]*1.2)grass++;}assert.equal(grass,0,id+' has stands, not grass outskirts');
 let crowd=0;const cv=createCanvas(860,1280),ctx=cv.getContext('2d'),spy=new Proxy(ctx,{get:(o,k)=>k==='drawImage'?(...args)=>{crowd++;o.drawImage(...args);}:typeof o[k]==='function'?o[k].bind(o):o[k],set:(o,k,v)=>(o[k]=v,true)});view._zoomNow=.82;view._panXNow=view._panNow=0;drawSteppedCrowd(spy,view);assert(crowd>300,'Wide view has a populated bowl');
 if(STADIUM_VENUES[id]){assert(arenaCatalog[id]);assert(fs.existsSync('dist/assets/arenas/previews/'+id+'.png'));const a=createCanvas(540,960),b=createCanvas(540,960);view.clock=.3;drawStadiumLive(a.getContext('2d'),view);view.clock=1.1;view.arenaReactions=[{start:1.05,power:1}];drawStadiumLive(b.getContext('2d'),view);assert(!a.toBuffer('image/png').equals(b.toBuffer('image/png')),'Venue lights react and animate');assert.equal(arenaCatalog[id].boostTypes.length,0);}
 view._zoomNow=1.1;view._panXNow=200;view._panNow=0;view.draw(0);studio.renderCompositeFrame();const out=createCanvas(540,960);out.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push(out);
}
for(const arena of ['forest','temple','frost','kalos-river']){setup(arena);assert(terrainPatches(view).length>0);if(arena!=='kalos-river'){view.bg.fillStyle='#ff00ff';view.bg.fillRect(200,300,100,200);buildWorldScenery(view);const pixel=view.worldScenery.getContext('2d').getImageData(400,550,1,1).data;assert(!(pixel[0]===255&&pixel[1]===0&&pixel[2]===255),'Natural terrain must not paste a rectangular floor panel');view.drawArena();}view._zoomNow=1.1;view._panXNow=200;view._panNow=0;view.draw(0);studio.renderCompositeFrame();const out=createCanvas(540,960);out.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push(out);}
setup('battlegrounds');view.noticeTime=5;view.presentationTime=50;view._zoomNow=1.72;view._panXNow=80;view._panNow=-20;const from={zoom:1.72,panX:80,panY:-20};view.faintTrainerFocus={team:0,start:5,timeBase:'notice',duration:4,from};updateTrainerCamera(view);assert.equal(view.cameraPanY,from.panY);view.presentationTime=100;updateTrainerCamera(view);assert.equal(view.cameraPanY,from.panY,'Playback clock must not shorten the trainer transition');view.faintTrainerFocus={team:0,start:10,duration:2.15,from};view.presentationTime=10;updateTrainerCamera(view);assert.equal(view.cameraZoom,from.zoom);assert.equal(view.cameraPanX,from.panX);assert.equal(view.cameraPanY,from.panY);
let previous={z:view.cameraZoom,x:view.cameraPanX,y:view.cameraPanY},max=0;for(let i=1;i<=90;i++){view.presentationTime=10+i/60;updateTrainerCamera(view);max=Math.max(max,Math.hypot(view.cameraPanX-previous.x,view.cameraPanY-previous.y));assert(Math.abs(view.cameraZoom-previous.z)<.015);previous={z:view.cameraZoom,x:view.cameraPanX,y:view.cameraPanY};}assert(max<15,'No abrupt trainer camera target jumps');assert(Math.abs(view.cameraPanY-from.panY)>100,'Still reaches the trainer');setup('forest');assert.equal(view.faintTrainerFocus,null,'Stop/new match clears the transition');
const sheet=createCanvas(1080,1920);shots.forEach((s,i)=>sheet.getContext('2d').drawImage(s,(i%3)*360,Math.floor(i/3)*640,360,640));fs.writeFileSync('D:/pokemon-reference/stadium-polish-v107.png',sheet.toBuffer('image/png'));
console.log('PASS: dense tiered spectator bowls without grass on five venues, three new animated neutral stadiums and assets, continuous natural terrain without rectangular floor panels, and gradual faint-to-trainer camera targets/reset.');
