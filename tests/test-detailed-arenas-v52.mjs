import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {DETAILED_ARENAS,drawDetailedArenaSurface,drawDetailedArenaAmbient} from '../dist/detailed-arenas.js';
import {arenaCatalog,arenaMoveMultiplier} from '../dist/arena-catalog.js';
import {encodeMatchURL,decodeMatchURL} from '../dist/match-sharing.js';
import {view,studio} from './test-trainer-native.mjs';
const montage=createCanvas(2160,1000),mc=montage.getContext('2d');mc.fillStyle='#101a23';mc.fillRect(0,0,2160,1000);let col=0;
for(const [key,a] of Object.entries(DETAILED_ARENAS)){
 assert.equal(arenaCatalog[key].label,a.label);assert(fs.existsSync('dist/assets/arenas/'+key+'.png'));assert(fs.readFileSync('dist/index.html','utf8').includes('data-arena="'+key+'"'));for(const type of ['fire','water','grass','electric'])assert.equal(arenaMoveMultiplier(key,type),1,'New arenas preserve match balance');
 const link=encodeMatchURL('http://localhost/',{mode:'trainer-duel',trainers:['red','blue'],teams:[[25,3,6,9,143,131],[18,59,65,103,112,130]],arena:key,seed:42});assert.equal(decodeMatchURL(link).arena,key);
 const c=createCanvas(540,960),ctx=c.getContext('2d');assert(drawDetailedArenaSurface(ctx,{arena:key}));const same=createCanvas(540,960);drawDetailedArenaSurface(same.getContext('2d'),{arena:key});assert(c.toBuffer('image/png').equals(same.toBuffer('image/png')),'Ground is deterministic and cannot flicker between redraws');
 const one=createCanvas(540,960),two=createCanvas(540,960);drawDetailedArenaAmbient(one.getContext('2d'),{arena:key,trainerMode:true,cinematic:true,clock:1});drawDetailedArenaAmbient(two.getContext('2d'),{arena:key,trainerMode:true,cinematic:true,clock:2});assert(!one.toBuffer('image/png').equals(two.toBuffer('image/png')),'Surroundings animate');
 one.getContext('2d').clearRect(0,0,540,960);two.getContext('2d').clearRect(0,0,540,960);drawDetailedArenaAmbient(one.getContext('2d'),{arena:key,trainerMode:true,cinematic:false,clock:1});drawDetailedArenaAmbient(two.getContext('2d'),{arena:key,trainerMode:true,cinematic:false,clock:2});assert(one.toBuffer('image/png').equals(two.toBuffer('image/png')),'Reduced motion freezes ambient effects');
 view.arena=key;view.mount(view.fighters);view.referenceDuel=true;view.drawArena();view.draw(1/60);studio.renderCompositeFrame();mc.drawImage(studio.canvas.native,col*540,40);mc.fillStyle='#e9d2a4';mc.font='bold 16px sans-serif';mc.fillText(a.name,col*540+18,27);col++;
}
fs.writeFileSync('D:/pokemon-reference/detailed-arenas-v52.png',montage.toBuffer('image/png'));
console.log('PASS: four selectable arenas, bundled classic backgrounds, native trainer/Studio rendering, seeded surfaces, animated surroundings, reduced motion, share links and neutral balance.');
