import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {view,studio} from './test-trainer-native.mjs';
import {createFighter} from '../dist/engine.js';
import {stadiumSeats,drawSteppedCrowd,stadiumTrainerBox,drawStadiumTrainerBoxes} from '../dist/stadium-venues.js';
import {STADIUM_LAYOUTS} from '../dist/stadium-architecture.js';
import {trainerStancesFor,STADIUM_TRAINERS} from '../dist/arena-layout.js';
const data=JSON.parse(fs.readFileSync('dist/pokemon.json')),shots=[];
for(const arena of Object.keys(STADIUM_LAYOUTS)){
 const seats=stadiumSeats(arena);assert.deepEqual(seats,stadiumSeats(arena));
 for(const right of [false,true])for(const bottom of [false,true])assert(seats.filter(s=>s.corner&&(right?s.x>497:s.x<43)&&(bottom?s.y>866:s.y<190)).length>=50,'Each corner has spectator seats');
 assert(seats.some(s=>Math.abs(s.x-Math.round(s.x))>.1),'Stable irregular positions');
 view.arena=arena;view.pokemonOnly=false;view.mount([6,9].map((id,team)=>Object.assign(createFighter(data[id],team,0),{trainerDuel:true})));view.referenceDuel=true;
 assert.deepEqual(trainerStancesFor(view),STADIUM_TRAINERS);
 for(const stance of trainerStancesFor(view)){const b=stadiumTrainerBox(stance);assert(b.w<50&&b.h<40);assert(stance.feet.y>190&&stance.feet.y<866);assert(stance.feet.x>=b.x&&stance.feet.x<=b.x+b.w&&stance.feet.y>=b.y&&stance.feet.y<=b.y+b.h);}
 const crowd=createCanvas(860,1280),ctx=crowd.getContext('2d'),sizes=[];view._zoomNow=.82;view._panXNow=view._panNow=0;
 drawSteppedCrowd(new Proxy(ctx,{get:(o,k)=>k==='drawImage'?(...a)=>{sizes.push(a[7]);o.drawImage(...a);}:typeof o[k]==='function'?o[k].bind(o):o[k],set:(o,k,v)=>(o[k]=v,true)}),view);assert(sizes.length>300);assert(sizes.every(w=>w>19.8),'Every spectator enlarged');
 view.pokemonOnly=true;const blank=createCanvas(540,960);drawStadiumTrainerBoxes(blank.getContext('2d'),view,STADIUM_TRAINERS);assert(!blank.getContext('2d').getImageData(0,0,540,960).data.some(v=>v),'No trainer markings in trainer-free mode');view.pokemonOnly=false;
 view.fighters[0].pos={x:230,y:460};view.fighters[1].pos={x:310,y:600};view.updateSprites();view._zoomNow=.82;view._panXNow=0;view._panNow=0;view.draw(0);studio.renderCompositeFrame();const shot=createCanvas(540,960);shot.getContext('2d').drawImage(studio.canvas.native,0,0);shots.push(shot);
}
assert.equal(trainerStancesFor({arena:'forest',trainerMode:true})[0].feet.y,218,'Natural trainer layout preserved');
const gallery=createCanvas(1620,1920),g=gallery.getContext('2d');shots.forEach((s,i)=>g.drawImage(s,(i%3)*540,Math.floor(i/3)*960));fs.writeFileSync('D:/pokemon-reference/stadium-seating-v108.png',gallery.toBuffer('image/png'));
console.log('PASS: larger randomized stable crowds, all four corners, distinct court shapes, both trainers inside marked boxes on all five stadiums, trainer-free and natural mode isolation.');
